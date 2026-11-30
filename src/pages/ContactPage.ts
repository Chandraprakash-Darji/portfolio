import { Html } from '@effect/ui/html';
import { Schema } from 'effect';

import { pageHead } from '../lib/seo.ts';

export const ContactPage = Html.component({
  name: 'ContactPage',
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  head: () =>
    pageHead({
      title: 'Contact Chandraprakash Darji, freelance TypeScript developer',
      description:
        'email me@elregaldo.com or book a 15 minute call about freelance typescript and backend work, a project, or a post.',
      path: '/contact',
    }),
  view: (h) =>
    h.div
      .class('layout space-y-6 py-20')
      .children(
        h.h1.class('text-2xl font-medium tracking-tight').children('Contact'),
        h.div
          .class('prose dark:prose-invert max-w-none text-muted-foreground')
          .children(
            h.p.children(
              'For questions about a project, a technical article, or freelance software engineering work, email ',
              h.a
                .attr('href', 'mailto:me@elregaldo.com')
                .children('me@elregaldo.com'),
              '. Include the relevant page or repository, what you are trying to build, and any constraints on scope or timing. This helps me understand the request before discussing next steps.',
            ),
            h.p.children(
              'You can also find my code on ',
              h.a
                .attr('href', 'https://github.com/Chandraprakash-Darji')
                .children('GitHub'),
              ' or reach me on ',
              h.a
                .attr('href', 'https://twitter.com/chandra_7852')
                .children('X'),
              '. To discuss a potential engagement, ',
              h.a
                .attr('href', 'https://cal.com/chandra-prakash/15min')
                .children('book a call'),
              '. Availability and project terms are agreed directly; submitting a message or booking a call does not establish an engagement.',
            ),
          ),
      ),
});
