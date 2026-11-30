import { Html, HtmlHead } from '@effect/ui/html';
import { Schema } from 'effect';

import type { PostMeta } from '../lib/content/types.ts';
import { Comments } from '../components/Comments.ts';
import { ContentDocument } from '../components/ContentBody.ts';
import { Calendar, Clock, Pencil, ArrowRight } from '../components/icons.ts';
import { PostHeader } from '../components/PostHeader.ts';
import { ReadingProgress } from '../components/ReadingProgress.ts';
import { TableOfContents } from '../components/TableOfContents.ts';
import {
  bodyKey,
  findPost,
  formatPostDate,
  neighbors,
  postHref,
  projectOf,
  relatedPosts,
} from '../lib/posts.ts';
import { ogImage, pageHead } from '../lib/seo.ts';
import { siteConfig } from '../site.config.ts';
import { NotFoundContent } from './NotFoundPage.ts';

const pick = (p: PostMeta | undefined) =>
  p === undefined ? null : { slug: p.slug, title: p.title };

export const PostPage = Html.component({
  name: 'PostPage',
  props: Schema.Struct({ slug: Schema.String }),
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  head: ({ props }) => {
    const post = findPost(props.slug);
    if (post === undefined) {
      return pageHead({
        title: 'Page not found',
        description: 'The requested page could not be found.',
        path: '/404',
        noindex: true,
      });
    }
    const path = postHref(post);
    const url = `${siteConfig.url}${path}`;
    const image = ogImage(`writing/${post.slug}`);
    return [
      ...pageHead({
        title: post.title,
        description: post.description ?? siteConfig.description,
        path,
        image,
        type: 'article',
        markdown: `${path}.md`,
      }),
      HtmlHead.jsonLd({
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        '@id': `${url}#post`,
        headline: post.title,
        description: post.description,
        url,
        mainEntityOfPage: url,
        image,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt ?? post.publishedAt,
        author: { '@id': `${siteConfig.url}/#person` },
        publisher: { '@id': `${siteConfig.url}/#person` },
        isPartOf: { '@id': `${siteConfig.url}/#website` },
      }),
    ];
  },
  view: (h) => {
    const post = findPost(h.props.slug);
    if (post === undefined) return NotFoundContent(h);
    const snippet = post.kind === 'snippets';
    const { previous, next } = neighbors(post);
    const folder = snippet ? 'snippets' : 'blog';
    const githubUrl = `https://github.com/Chandraprakash-Darji/portfolio/blob/main/src/content/${folder}/${post.slug}.mdx`;
    const project = projectOf(post);
    const related = relatedPosts(post);
    return h.div.children(
      ReadingProgress(h, {}),
      h.div.class('mx-auto w-11/12 max-w-2xl py-10').children(
        PostHeader(h, {
          props: {
            markdownPath: `${postHref(post)}.md`,
            githubUrl,
            postPath: postHref(post),
            postTitle: post.title,
            backHref: snippet ? '/snippet' : '/writing',
            backLabel: snippet ? 'snippets' : 'writing',
            previous: pick(previous),
            next: pick(next),
          },
        }),
        h.section
          .class('flex flex-col gap-3 pt-4')
          .children(
            h.h1
              .class('text-2xl leading-snug font-medium tracking-tight')
              .children(post.title),
            h.div
              .class(
                'flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-xs text-muted-foreground',
              )
              .children(
                h.span
                  .class('flex items-center gap-1')
                  .children(
                    Calendar(h),
                    formatPostDate(post.updatedAt ?? post.publishedAt),
                  ),
                h.span.attr('aria-hidden', 'true').children('·'),
                h.span
                  .class('flex items-center gap-1')
                  .children(Clock(h), `${post.readingTime} min`),
                post.categories.length > 0 && [
                  h.span.attr('aria-hidden', 'true').children('·'),
                  h.div
                    .class('flex flex-wrap gap-1.5')
                    .children(
                      post.categories.map((c) =>
                        h.span
                          .class(
                            'rounded border border-border px-1.5 py-0.5 text-xs text-muted-foreground',
                          )
                          .children(c.name),
                      ),
                    ),
                ],
              ),
          ),
        post.description !== undefined &&
          h.p.class('mt-4 text-muted-foreground').children(post.description),
        post.image !== undefined &&
          h.img
            .class(
              'mt-6 aspect-video w-full rounded-lg border border-border bg-white object-cover',
            )
            .attrs({ src: post.image, alt: '' }),
        TableOfContents(h, { props: { headings: post.headings } }),
        ContentDocument(h, bodyKey(post), post.slug),
        h.footer
          .class(
            'mt-10 pt-6 text-right font-mono text-sm text-muted-foreground',
          )
          .children(`— ${siteConfig.author.name}`),
        h.hr.class('mt-10 border-border'),
        h.div.class('mt-6 flex flex-col gap-6').children(
          h.a
            .class(
              'inline-flex w-fit items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground',
            )
            .attr('href', githubUrl)
            .children(Pencil(h), 'edit on github'),
          project !== undefined &&
            h.a
              .class(
                'mt-6 block font-mono text-xs text-muted-foreground transition-colors hover:text-foreground',
              )
              .attr('href', `/projects/${project.slug}`)
              .children(`project: ${project.title} →`),
          related.length > 0 &&
            h.div.class('mt-6').children(
              h.span
                .class(
                  'font-mono text-xs tracking-widest text-muted-foreground/60 uppercase',
                )
                .children('read next'),
              h.div.class('mt-3 flex flex-col gap-2').children(
                related.map((p) =>
                  h.a
                    .class(
                      'group -mx-1 flex items-center justify-between gap-4 rounded border-b border-border px-1 py-2 font-mono text-xs text-muted-foreground transition-colors last:border-0 hover:bg-muted/40 hover:text-foreground',
                    )
                    .attr('href', postHref(p))
                    .children(
                      h.span
                        .class('min-w-0 truncate')
                        .children(
                          h.span
                            .class('text-muted-foreground/60')
                            .children(formatPostDate(p.publishedAt)),
                          ' ',
                          p.title,
                        ),
                      ArrowRight(
                        h,
                        'h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-100',
                      ),
                    ),
                ),
              ),
            ),
          Comments(h, { props: { className: 'mt-8' } }),
        ),
      ),
    );
  },
});
