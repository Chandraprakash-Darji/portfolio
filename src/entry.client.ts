import { Router } from '@effect/ui';
import { BrowserRouter, HtmlHydrate } from '@effect/ui/html';
import { Effect } from 'effect';

import { App } from './App.ts';
import { preloadRoute } from './pages/lazy.ts';
import { AppRoute } from './routes.ts';

// Every page arrives as prerendered HTML. Hydration adopts those nodes and
// the server's state instead of rebuilding the page.
const hydrate = Effect.gen(function* () {
  // A lazy page or document must be loaded before hydration, or the server's nodes
  // would be replaced by its fallback until the chunk arrives.
  const route = AppRoute.parse(location.pathname + location.search);
  if (route._tag === 'Some') {
    yield* Effect.promise(async () => preloadRoute(route.value));
  }
  const state = JSON.parse(
    document.getElementById('state')?.textContent ?? '{}',
  );
  const root = yield* HtmlHydrate.hydrateEffect(
    App,
    Router.props(AppRoute),
    document.getElementById('app')!,
    state,
  );
  yield* root.adopted;
  // The @ui-sdk/web elements are about 230 kB: they only matter once the visitor
  // reaches for the command bar, a menu or a tooltip, so define them on the
  // first pointer, key, touch or focus event.
  yield* Effect.promise(
    async () =>
      new Promise<void>((resolve) => {
        const events = [
          'pointerover',
          'pointerdown',
          'keydown',
          'touchstart',
          'focusin',
        ] as const;
        const load = () => {
          for (const event of events) removeEventListener(event, load, true);
          resolve(import('./components/register.ts').then(() => undefined));
        };
        for (const event of events)
          addEventListener(event, load, { capture: true, passive: true });
      }),
  );
  return yield* Effect.never;
}).pipe(
  Effect.scoped,
  Effect.provide(BrowserRouter.layer({ routes: AppRoute })),
);

Effect.runFork(hydrate);
