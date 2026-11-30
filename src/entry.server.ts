import { layerHttp } from '@effect/ui/html/HtmlServerHttp';
import { Effect, Layer } from 'effect';
import { HttpRouter, HttpServerResponse } from 'effect/http';
import { document } from 'virtual:@effect/ui/document';

import { App } from './App.ts';
import { allPosts, postHref, projects } from './lib/posts.ts';
import { routeExists } from './lib/routes-content.ts';
import { lessons } from './data/javascript-lessons.ts';
import { AppRoute } from './routes.ts';

// The pages: HtmlServerVite renders them in `vite dev` and prerenders the
// `prerender` paths below into dist/ in `vite build`.
const Pages = layerHttp(App, {
  routes: AppRoute,
  document,
  status: (route) => (routeExists(route) ? 200 : 404),
});

// The feeds, sitemaps and `.md` pages are files in a build (scripts/postbuild.ts
// writes them from the same module); in `vite dev` the server answers them.
const filePaths: ReadonlyArray<`/${string}`> = [
  '/rss.xml',
  '/sitemap-0.xml',
  '/sitemap-index.xml',
  '/robots.txt',
  '/search.json',
  '/design.md',
  '/index.md',
  ...allPosts.map((post): `/${string}` => `/writing/${post.slug}.md`),
];

const Files = import.meta.env.DEV
  ? filePaths
      .map((path) =>
        HttpRouter.add(
          'GET',
          path,
          Effect.promise(async () => {
            const { endpoints } = await import('./lib/endpoints.ts');
            const file = endpoints().find(
              (candidate) => candidate.path === path,
            );
            return file === undefined
              ? HttpServerResponse.empty({ status: 404 })
              : HttpServerResponse.text(file.body, { contentType: file.type });
          }),
        ),
      )
      .reduce((all, one) => Layer.merge(all, one), Layer.empty)
  : Layer.empty;

export default Layer.mergeAll(Pages, Files);

export const prerender = [
  AppRoute.print(AppRoute.Home()),
  AppRoute.print(AppRoute.About()),
  AppRoute.print(AppRoute.Contact()),
  AppRoute.print(AppRoute.Privacy()),
  AppRoute.print(AppRoute.Frames({ search: {} })),
  AppRoute.print(AppRoute.Projects()),
  AppRoute.print(AppRoute.Writing()),
  AppRoute.print(AppRoute.Snippets()),
  AppRoute.print(AppRoute.Learn()),
  ...projects.map((p) =>
    AppRoute.print(AppRoute.Project({ params: { slug: p.slug } })),
  ),
  ...allPosts.map((p) => postHref(p)),
  ...lessons.map((l) =>
    AppRoute.print(AppRoute.Lesson({ params: { slug: l.slug } })),
  ),
  // Answers 404, which HtmlServerVite writes to 404.html.
  '/404',
];
