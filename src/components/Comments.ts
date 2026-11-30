import { Component, Mount } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Effect, Schema, Stream } from 'effect';

import { ThemeProvider } from './ThemeProvider.ts';

const giscusTheme = (dark: boolean) => (dark ? 'dark_dimmed' : 'light');

/**
 * GitHub Discussions comments via giscus, one thread per page path. The
 * script loads once the container comes near the viewport (it can take
 * seconds), and the iframe follows the site's theme.
 */
const LoadGiscus = Mount.makeStream(
  'LoadGiscus',
  { args: { dark: Schema.Boolean } },
  (node: HTMLElement, _args, changes) =>
    Stream.callback<never>(
      Effect.fnUntraced(function* () {
        let dark = _args.dark;
        const load = () => {
          const script = document.createElement('script');
          script.src = 'https://giscus.app/client.js';
          const attrs: Record<string, string> = {
            'data-repo': 'Chandraprakash-Darji/portfolio',
            'data-repo-id': 'R_kgDOLTT4QA',
            'data-category': 'General',
            'data-category-id': 'DIC_kwDOLTT4QM4CdTNt',
            'data-mapping': 'pathname',
            'data-strict': '0',
            'data-reactions-enabled': '1',
            'data-emit-metadata': '0',
            'data-input-position': 'bottom',
            'data-theme': giscusTheme(dark),
            'data-lang': 'en',
            'data-loading': 'lazy',
          };
          for (const [name, value] of Object.entries(attrs))
            script.setAttribute(name, value);
          script.crossOrigin = 'anonymous';
          script.async = true;
          node.append(script);
        };
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            const observer = new IntersectionObserver(
              (entries, self) => {
                if (!entries.some((entry) => entry.isIntersecting)) return;
                self.disconnect();
                load();
              },
              { rootMargin: '600px' },
            );
            observer.observe(node);
            return observer;
          }),
          (observer) => Effect.sync(() => observer.disconnect()),
        );
        yield* Stream.runForEach(changes, (next) =>
          Effect.sync(() => {
            dark = next.dark;
            node
              .querySelector<HTMLIFrameElement>('iframe.giscus-frame')
              ?.contentWindow?.postMessage(
                { giscus: { setConfig: { theme: giscusTheme(dark) } } },
                'https://giscus.app',
              );
          }),
        ).pipe(Effect.forkScoped);
      }),
    ),
);

export const Comments = Html.component({
  name: 'Comments',
  props: Schema.Struct({ className: Schema.String }),
  model: Schema.Null,
  message: Schema.Never,
  reads: { theme: ThemeProvider },
  restore: false,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div
      .class(h.props.className)
      .attr('id', 'giscus-container')
      .onMount(
        LoadGiscus({ dark: h.reads.theme.theme === 'dark' }).pipe(
          Mount.map((): never => Component.noop as never),
        ),
      ),
});
