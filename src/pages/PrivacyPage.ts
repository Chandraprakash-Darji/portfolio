import { Html } from '@effect/ui/html';
import { Schema } from 'effect';

import { pageHead } from '../lib/seo.ts';

export const PrivacyPage = Html.component({
  name: 'PrivacyPage',
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  head: () =>
    pageHead({
      title: 'Privacy | Chandraprakash Darji',
      description:
        'what elregaldo.com loads and stores: umami analytics, google fonts, and your theme choice in local storage.',
      path: '/privacy',
    }),
  view: (h) =>
    h.div
      .class('layout space-y-6 py-20')
      .children(
        h.h1.class('text-2xl font-medium tracking-tight').children('Privacy'),
        h.div
          .class('prose dark:prose-invert max-w-none text-muted-foreground')
          .children(
            h.p.children(
              'This personal portfolio publishes my projects and technical writing. It loads Umami analytics from unami.rega.run to measure page visits and interactions such as opening a project or following a contact link. The site also loads fonts from Google Fonts. Requests to these services expose connection information to their operators.',
            ),
            h.p.children(
              "Your theme preferences are stored in your browser using local storage so the site can remember your chosen appearance. Contact links open email, social networks, GitHub, or Cal.com; those services handle information under their own policies. If you email me, your email provider and mine process that correspondence. Avoid sending passwords, access tokens, or other secrets. For questions about this site's data handling, email ",
              h.a
                .attr('href', 'mailto:me@elregaldo.com')
                .children('me@elregaldo.com'),
              '.',
            ),
          ),
      ),
});
