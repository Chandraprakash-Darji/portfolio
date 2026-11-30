import { Command, Component, Subscription, UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Effect, Schema, Stream } from 'effect';

import { trackEvent } from '../lib/analytics.ts';

export const Theme = Schema.Literals(['dark', 'light']);
export type Theme = typeof Theme.Type;

export const ThemeMessage = UiSchema.TaggedEnum({
  ToggledTheme: {},
  ObservedTheme: { theme: Theme, pixel: Schema.Boolean },
  TypedCheatCode: {},
});

const ApplyTheme = Command.make(
  'ApplyTheme',
  { args: { theme: Theme } },
  ({ theme }) =>
    Effect.sync(() => {
      document.documentElement.classList.toggle('dark', theme === 'dark');
      try {
        localStorage.setItem('theme', theme);
      } catch {
        // Private mode: the theme still applies for this visit.
      }
      trackEvent('theme-toggle', { theme });
      return Component.noop;
    }),
);

const ApplyPixel = Command.make(
  'ApplyPixel',
  { args: { enabled: Schema.Boolean } },
  ({ enabled }) =>
    Effect.sync(() => {
      document.documentElement.classList.toggle('pixel', enabled);
      try {
        localStorage.setItem('pixel-theme', enabled ? 'pixel' : 'normal');
      } catch {
        // Private mode: the theme still applies for this visit.
      }
      trackEvent('pixel-toggle', { enabled: String(enabled), source: 'cheat' });
      return Component.noop;
    }),
);

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
    target.isContentEditable);

/**
 * Owns the light/dark theme and the pixel easter egg (type "rega") and shares
 * them with everything below it. Readers send `ToggledTheme`.
 */
export const ThemeProvider = Html.component({
  name: 'ThemeProvider',
  model: Schema.Struct({ theme: Theme, pixel: Schema.Boolean }),
  message: ThemeMessage,
  shares: {
    value: ({ model }) => ({ theme: model.theme, pixel: model.pixel }),
    receives: ['ToggledTheme'],
  },
  restore: false,
}).make({
  // The server and the first client render agree on dark; the subscription
  // below then reports what the inline script in index.html applied.
  init: () => ({ theme: 'dark' as const, pixel: false }),
  update: ($, message) =>
    ThemeMessage.match(message, {
      ObservedTheme: ({ theme, pixel }) => $.evolve({ theme, pixel }),
      ToggledTheme: () => {
        const next = $.model.theme === 'dark' ? 'light' : 'dark';
        return $.evolve({ theme: next }).run(ApplyTheme.make({ theme: next }));
      },
      TypedCheatCode: () =>
        $.evolve({ pixel: !$.model.pixel }).run(
          ApplyPixel.make({ enabled: !$.model.pixel }),
        ),
    }),
  subscriptions: () => [
    Subscription.make(
      'observed-theme',
      Stream.suspend(() =>
        Stream.succeed(
          ThemeMessage.ObservedTheme({
            theme: document.documentElement.classList.contains('dark')
              ? 'dark'
              : 'light',
            pixel: document.documentElement.classList.contains('pixel'),
          }),
        ),
      ),
    ),
    Subscription.make(
      'cheat-code',
      Stream.suspend(() => {
        let buffer = '';
        return Stream.fromEventListener<KeyboardEvent>(
          document,
          'keydown',
        ).pipe(
          Stream.filter(
            (e) =>
              !e.metaKey &&
              !e.ctrlKey &&
              !e.altKey &&
              e.key.length === 1 &&
              !isTyping(e.target),
          ),
          Stream.filter((e) => {
            buffer = (buffer + e.key.toLowerCase()).slice(-4);
            if (buffer !== 'rega') return false;
            buffer = '';
            return true;
          }),
          Stream.map(() => ThemeMessage.TypedCheatCode()),
        );
      }),
    ),
  ],
});
