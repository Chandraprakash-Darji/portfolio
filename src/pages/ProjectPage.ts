import { Html } from '@effect/ui/html';
import { Schema } from 'effect';

import { ContentDocument } from '../components/ContentBody.ts';
import { ArrowLeft, Brand, ExternalLink } from '../components/icons.ts';
import { findPost, findProject } from '../lib/posts.ts';
import { ogImage, pageHead } from '../lib/seo.ts';
import { NotFoundContent } from './NotFoundPage.ts';

const linkClass =
  'inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground';
const chip = 'rounded border border-border px-1.5 py-0.5';

export const ProjectPage = Html.component({
  name: 'ProjectPage',
  props: Schema.Struct({ slug: Schema.String }),
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  head: ({ props }) => {
    const project = findProject(props.slug);
    if (project === undefined) {
      return pageHead({
        title: 'Page not found',
        description: 'The requested page could not be found.',
        path: '/404',
        noindex: true,
      });
    }
    return pageHead({
      title: `${project.seoTitle ?? project.title} | case study`,
      description: project.description,
      path: `/projects/${project.slug}`,
      image: ogImage(`projects/${project.slug}`),
    });
  },
  view: (h) => {
    const project = findProject(h.props.slug);
    if (project === undefined) return NotFoundContent(h);
    const posts = project.postSlugs.flatMap((slug) => {
      const post = findPost(slug);
      return post?.kind === 'blog' ? [post] : [];
    });
    return h.div.class('mx-auto w-11/12 max-w-2xl py-10').children(
      h.a
        .class(`mb-8 ${linkClass}`)
        .attr('href', '/projects')
        .children(ArrowLeft(h), 'projects'),
      h.section
        .class('flex flex-col gap-3 pt-4')
        .children(
          h.h1
            .class('text-2xl leading-snug font-medium tracking-tight')
            .children(project.title),
          h.div
            .class(
              'flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-xs text-muted-foreground',
            )
            .children(
              h.span.children(project.year),
              h.span.attr('aria-hidden', 'true').children('·'),
              h.span.class(chip).children(project.status),
              project.stack.length > 0 && [
                h.span.attr('aria-hidden', 'true').children('·'),
                h.div
                  .class('flex flex-wrap gap-1.5')
                  .children(
                    project.stack.map((tech) =>
                      h.span.class(chip).children(tech),
                    ),
                  ),
              ],
            ),
        ),
      project.description !== '' &&
        h.p.class('mt-4 text-muted-foreground').children(project.description),
      ContentDocument(h, `projects/${project.slug}`, project.slug),
      posts.length > 0 &&
        h.section
          .class('mt-10')
          .children(
            h.h2
              .class(
                'font-mono text-xs tracking-widest text-muted-foreground/60 uppercase',
              )
              .children(`writing about ${project.title}`),
            h.ul
              .class('mt-3 space-y-2')
              .children(
                posts.map((post) =>
                  h.li.children(
                    h.a
                      .class(
                        'text-muted-foreground transition-colors hover:text-foreground',
                      )
                      .attr('href', `/writing/${post.slug}`)
                      .children(post.title),
                  ),
                ),
              ),
          ),
      (project.repo !== undefined || project.live !== undefined) &&
        h.div
          .class('mt-10 flex flex-wrap gap-4 border-t border-border pt-6')
          .children(
            project.repo !== undefined &&
              h.a
                .class(linkClass)
                .attrs({
                  href: project.repo,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  'data-umami-event': 'project-link',
                  'data-umami-event-type': 'repo',
                  'data-umami-event-project': project.slug,
                })
                .children(Brand(h, 'github', 'h-3.5 w-3.5'), 'source'),
            project.live !== undefined &&
              h.a
                .class(linkClass)
                .attrs({
                  href: project.live,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  'data-umami-event': 'project-link',
                  'data-umami-event-type': 'live',
                  'data-umami-event-project': project.slug,
                })
                .children(ExternalLink(h), 'live site'),
          ),
    );
  },
});
