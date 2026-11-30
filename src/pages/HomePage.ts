import { Html } from '@effect/ui/html';
import { Schema } from 'effect';

import {
  blogPosts,
  formatPostDate,
  postHref,
  projects,
  snippetPosts,
} from '../lib/posts.ts';
import { pageHead } from '../lib/seo.ts';
import { siteConfig } from '../site.config.ts';

const linkClass = 'underline underline-offset-4 hover:text-foreground';
interface Row {
  readonly href: string;
  readonly title: string;
  readonly meta: string;
  readonly umami: Readonly<Record<string, string>>;
}

const sections: () => ReadonlyArray<{
  readonly label: string;
  readonly all: {
    readonly href: string;
    readonly text: string;
    readonly event: string;
  };
  readonly rows: ReadonlyArray<Row>;
}> = () => [
  {
    label: 'learn',
    all: {
      href: '/learn/javascript',
      text: 'open the guide →',
      event: 'learn javascript',
    },
    rows: [
      {
        href: '/learn/javascript',
        title: 'JS Recap · an interactive JavaScript guide',
        meta: '28 chapters',
        umami: { 'data-umami-event': 'learn-javascript' },
      },
    ],
  },
  {
    label: 'work',
    all: { href: '/projects', text: 'all projects →', event: 'all projects' },
    rows: projects.map((p) => ({
      href: `/projects/${p.slug}`,
      title: p.title,
      meta: p.year,
      umami: {
        'data-umami-event': 'project-open',
        'data-umami-event-slug': p.slug,
      },
    })),
  },
  {
    label: 'writing',
    all: { href: '/writing', text: 'all posts →', event: 'all posts' },
    rows: blogPosts.slice(0, 5).map((p) => ({
      href: postHref(p),
      title: p.title,
      meta: formatPostDate(p.publishedAt),
      umami: {
        'data-umami-event': 'card-click',
        'data-umami-event-collection': 'blog',
        'data-umami-event-slug': p.slug,
      },
    })),
  },
  {
    label: 'snippets',
    all: { href: '/snippet', text: 'all snippets →', event: 'all snippets' },
    rows: snippetPosts.slice(0, 3).map((p) => ({
      href: postHref(p),
      title: p.title,
      meta: formatPostDate(p.publishedAt),
      umami: {
        'data-umami-event': 'card-click',
        'data-umami-event-collection': 'snippets',
        'data-umami-event-slug': p.slug,
      },
    })),
  },
];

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
      sections().map((s) =>
        h.section.children(
          h.h2
            .class(
              'mb-4 flex items-baseline justify-between text-sm text-muted-foreground',
            )
            .children(
              h.span.children(s.label),
              h.a
                .class('hover:text-foreground')
                .attrs({
                  href: s.all.href,
                  'data-umami-event': 'nav-click',
                  'data-umami-event-link': s.all.event,
                })
                .children(s.all.text),
            ),
          h.ul.class('space-y-3').children(
            s.rows.map((r) =>
              h.li.children(
                h.a
                  .class('flex items-baseline gap-3')
                  .attrs({ href: r.href, ...r.umami })
                  .children(
                    h.span
                      .class('min-w-0 truncate text-foreground')
                      .children(r.title),
                    h.span
                      .class(
                        'ml-auto shrink-0 text-sm text-muted-foreground/60',
                      )
                      .children(r.meta),
                  ),
              ),
            ),
          ),
        ),
      ),
    ),
});
