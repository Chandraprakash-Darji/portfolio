import { layerHttp } from '@effect/ui/html/HtmlServerHttp';
import { document } from 'virtual:@effect/ui/document';

import { App } from './App.ts';
import { AppRoute } from './routes.ts';

// The pages: HtmlServerVite renders them in `vite dev` and prerenders the
// `prerender` paths below into dist/ in `vite build`.
export default layerHttp(App, {
  routes: AppRoute,
  document,
  status: (route) => (route._tag === 'NotFound' ? 404 : 200),
});

export const prerender = [
  AppRoute.print(AppRoute.Home()),
  AppRoute.print(AppRoute.About()),
  AppRoute.print(AppRoute.Contact()),
  AppRoute.print(AppRoute.Privacy()),
  // Answers 404, which HtmlServerVite writes to 404.html.
  '/404',
];
