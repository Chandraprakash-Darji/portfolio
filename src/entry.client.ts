import { Router } from '@effect/ui';
import { BrowserRouter, HtmlHydrate } from '@effect/ui/html';
import { Effect } from 'effect';

import { App } from './App.ts';
import { preloadBody } from './components/ContentBody.ts';
import { bodyKeyOf } from './lib/routes-content.ts';
import { AppRoute } from './routes.ts';

// Every page arrives as prerendered HTML. Hydration adopts those nodes and
// the server's state instead of rebuilding the page.
const hydrate = Effect.gen(function* () {
  // A lazy document must be loaded before hydration, or the server's nodes
  // would be replaced by its fallback until the chunk arrives.
  const route = AppRoute.parse(location.pathname + location.search);
  if (route._tag === 'Some') {
    const key = bodyKeyOf(route.value);
    if (key !== undefined) yield* Effect.promise(async () => preloadBody(key));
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
  // The @ui-sdk/web elements are about 250 kB: define them once the page is live.
  yield* Effect.promise(() => import('./components/register.ts'));
  return yield* Effect.never;
}).pipe(
  Effect.scoped,
  Effect.provide(BrowserRouter.layer({ routes: AppRoute })),
);

Effect.runFork(hydrate);
