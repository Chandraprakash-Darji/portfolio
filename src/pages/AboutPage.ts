import { Html } from '@effect/ui/html';
import { Schema } from 'effect';

import { Code, Brand } from '../components/icons.ts';
import { pageHead, ogImage } from '../lib/seo.ts';
import { siteConfig } from '../site.config.ts';

const profileLinks = [
  {
    name: 'github',
    href: 'https://github.com/Chandraprakash-Darji',
    icon: 'github',
  },
  {
    name: 'twitter',
    href: 'https://twitter.com/chandra_7852',
    icon: 'twitter',
  },
  {
    name: 'dotfiles',
    href: 'https://github.com/Chandraprakash-Darji/dotfiles',
    icon: 'code',
  },
] as const;

export const AboutPage = Html.component({
  name: 'AboutPage',
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  head: () =>
    pageHead({
      title: 'About Chandraprakash Darji (@chandra_7852), software engineer',
      description:
        'chandra prakash darji, @chandra_7852 on x and Chandraprakash-Darji on github. software engineer in india working on typescript backends, architecture, devops and distributed systems.',
      path: '/about',
      image: ogImage('about'),
    }),
  view: (h) =>
    h.div.class('layout space-y-12 py-20').children(
      h.section.class('space-y-6').children(
        h.img.class('rounded-full').attrs({
          src: 'https://github.com/Chandraprakash-Darji.png',
          alt: siteConfig.author.name,
          width: '72',
          height: '72',
        }),
        h.div.children(
          h.h1
            .class('text-2xl font-medium tracking-tight')
            .children(siteConfig.author.name),
          h.p
            .class('mt-1 font-mono text-sm text-muted-foreground')
            .children(
              'software systems designer. architecture, devops & distributed systems.',
            ),
        ),
      ),
      h.section
        .class(
          'prose dark:prose-invert max-w-none space-y-4 text-muted-foreground',
        )
        .children(
          h.blockquote
            .class('not-italic')
            .children(
              h.p
                .class('font-mono text-sm')
                .children(
                  '"Simplicity is prerequisite for reliability." — Edsger W. Dijkstra',
                ),
            ),
          h.p.children(
            "infrastructure doesn't negotiate. it works or it doesn't. the middle ground is just a failure you haven't found yet.",
          ),
          h.p.children(
            "i don't follow the hype cycle. new tool drops, everyone rewrites, half the teams regret it six months later. i've watched this loop enough times to just wait. boring tech is reliable tech: postgres over the exotic store, queues before microservices, observability before you think you need it.",
          ),
          h.p.children(
            "i run marathons. the pacing carries over: you don't sprint the whole race, and a bad mile doesn't mean you quit. a broken deploy is the same. you fix it and go again.",
          ),
          h.p.children(
            "i write about pipelines i've built, scaled, and occasionally broken. the goal is to understand failures well enough not to repeat them. postmortems are more useful than perfect systems. perfect systems don't exist.",
          ),
          h.p.children(
            "what i've built is in ",
            h.a.attr('href', '/projects').children('projects'),
            ', starting with ',
            h.a.attr('href', '/projects/brick').children('brick'),
            ', my typescript backend framework. the notes are in ',
            h.a.attr('href', '/writing').children('writing'),
            ', and ',
            h.a.attr('href', '/learn/javascript').children('js recap'),
            ' is a javascript guide on this site. for freelance work, see ',
            h.a.attr('href', '/contact').children('contact'),
            '.',
          ),
        ),
      h.section
        .class('flex flex-wrap gap-4 border-t border-border pt-8')
        .children(
          profileLinks.map((link) =>
            h.a
              .class(
                'inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground',
              )
              .attrs({
                href: link.href,
                target: '_blank',
                rel: 'noopener noreferrer',
                'data-umami-event': 'about-link',
                'data-umami-event-name': link.name,
              })
              .children(
                link.icon === 'code'
                  ? Code(h)
                  : Brand(h, link.icon, 'h-3.5 w-3.5'),
                link.name,
              ),
          ),
        ),
    ),
});
