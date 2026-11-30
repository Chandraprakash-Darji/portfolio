import { Html } from '@effect/ui/html';
import { Schema } from 'effect';

import { pageHead } from '../lib/seo.ts';
import { siteConfig } from '../site.config.ts';

const linkClass = 'underline underline-offset-4 hover:text-foreground';
const external = { target: '_blank', rel: 'noopener noreferrer' } as const;

export const HomePage = Html.component({
  name: 'HomePage',
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  head: () =>
    pageHead({
      title: 'Chandraprakash Darji, TypeScript and backend developer in India',
      description:
        'chandraprakash (chandra prakash) darji, software engineer in india. typescript, react and go, backends and devops. projects, writing, and js recap, a free javascript guide.',
      path: '/',
    }),
  view: (h) =>
    h.div.class('layout tui-home space-y-14 py-20').children(
      h.section.class('space-y-4 leading-relaxed').children(
        h.h1
          .class('sr-only')
          .children('Chandraprakash Darji, software engineer'),
        h.p.children(
          "i'm chandra, a software engineer in india. i build ",
          h.strong
            .class('font-medium text-foreground')
            .children('backends that hold under load'),
          " and pick the tool that fits the actual scale, not the one everyone's writing about.",
        ),
        h.p
          .class('text-muted-foreground')
          .children(
            "i write about the decisions that don't make it into the readme: the architecture calls, the cost mistakes, the things you only figure out by shipping.",
          ),
        h.p.class('text-muted-foreground').children(
          'dms are open on ',
          h.a
            .class(linkClass)
            .attrs({
              href: siteConfig.author.twitterUrl,
              ...external,
              'data-umami-event': 'social-click',
              'data-umami-event-name': 'twitter',
            })
            .children('x'),
          ', code is on ',
          h.a
            .class(linkClass)
            .attrs({
              href: 'https://github.com/Chandraprakash-Darji',
              ...external,
              'data-umami-event': 'social-click',
              'data-umami-event-name': 'github',
            })
            .children('github'),
          ', or ',
          h.a
            .class(linkClass)
            .attrs({
              href: 'mailto:me@elregaldo.com',
              'data-umami-event': 'hero-link',
              'data-umami-event-name': 'email',
            })
            .children('email me'),
          '. ',
          siteConfig.availableForWork && [
            'open to freelance work, ',
            h.a
              .class(linkClass)
              .attrs({
                href: siteConfig.calLink,
                ...external,
                'data-umami-event': 'cta-click',
                'data-umami-event-name': 'book-a-call',
              })
              .children('book a call'),
            '.',
          ],
        ),
      ),
    ),
});
