import { Html } from '@effect/ui/html';
import { Schema } from 'effect';

import { pageHead } from '../lib/seo.ts';

export const NotFoundContent = <M>(h: Html.H<M>) =>
  h.div
    .class('layout flex flex-col items-center justify-center py-32 text-center')
    .children(
      h.h1
        .class('font-mono text-6xl font-medium text-muted-foreground')
        .children('404'),
      h.p.class('mt-4 text-muted-foreground').children('Page not found.'),
      h.a
        .class(
          'mt-8 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground',
        )
        .attr('href', '/')
        .children('← home'),
    );

export const NotFoundPage = Html.component({
  name: 'NotFoundPage',
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  head: () =>
    pageHead({
      title: 'Page not found',
      description: 'The requested page could not be found.',
      path: '/404',
      noindex: true,
    }),
  view: (h) => NotFoundContent(h),
});
