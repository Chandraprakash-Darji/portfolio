import { Subscription, UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Schema, Stream } from 'effect';

import { Comments } from '../components/Comments.ts';
import { ContentDocument } from '../components/ContentBody.ts';
import { Icon } from '../components/icons.ts';
import { Playground, PlaygroundKind } from '../components/Playground.ts';
import { chapters, lessons } from '../data/javascript-lessons.ts';
import { learnStyles, ogImage, pageHead } from '../lib/seo.ts';
import { NotFoundContent } from './NotFoundPage.ts';

const demos: Record<string, PlaygroundKind> = {
  'basis-of-js': 'values',
  functions: 'closures',
  objects: 'references',
  'dom-manipulation': 'events',
  oops: 'prototypes',
  'what-are-promises': 'async',
};

const LessonMessage = UiSchema.TaggedEnum({
  Scrolled: { read: Schema.Number },
});

const readProgress = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  return max > 0 ? Math.min(100, (scrollY / max) * 100) : 100;
};

const current = (flag: boolean) =>
  flag ? { 'aria-current': 'page' as const } : {};

export const lessonBySlug = (slug: string) =>
  lessons.find((lesson) => lesson.slug === slug);

export const LessonPage = Html.component({
  name: 'LessonPage',
  props: Schema.Struct({ slug: Schema.String }),
  model: Schema.Struct({ read: Schema.Number }),
  message: LessonMessage,
  restore: false,
}).make({
  init: () => ({ read: 0 }),
  update: { Scrolled: ($, { read }) => $.evolve({ read }) },
  subscriptions: ({ props }) => [
    // Remembers the last opened chapter, for the guide's "Continue" button.
    Subscription.make('save-progress', props.slug, () =>
      Stream.suspend(() => {
        try {
          localStorage.setItem('js-recap-last', props.slug);
        } catch {
          // Storage is optional.
        }
        return Stream.empty;
      }),
    ),
    Subscription.make(
      'read-progress',
      Stream.concat(
        Stream.make(LessonMessage.Scrolled({ read: 0 })),
        Stream.suspend(() =>
          Stream.fromEventListener(window, 'scroll', { passive: true }),
        ).pipe(
          Stream.map(() => LessonMessage.Scrolled({ read: readProgress() })),
        ),
      ),
    ),
  ],
  head: ({ props }) => {
    const lesson = lessonBySlug(props.slug);
    if (lesson === undefined) {
      return pageHead({
        title: 'Page not found',
        description: 'The requested page could not be found.',
        path: '/404',
        noindex: true,
      });
    }
    return [
      ...pageHead({
        title: `${lesson.title} · JS Recap`,
        description: `${lesson.number} ${lesson.title}, from chapter ${lesson.chapterNumber}: ${lesson.chapter.title}. ${lesson.chapter.summary}`,
        path: `/learn/javascript/${lesson.slug}`,
        image: ogImage(`learn/javascript/${lesson.slug}`),
      }),
      learnStyles,
    ];
  },
  view: (h, { read }) => {
    const index = lessons.findIndex((lesson) => lesson.slug === h.props.slug);
    const lesson = lessons[index];
    if (lesson === undefined) return NotFoundContent(h);
    const previous = lessons[index - 1];
    const next = lessons[index + 1];
    const demo = demos[lesson.slug];
    return h.div.class('js-guide').children(
      h.a
        .class('js-skip')
        .attr('href', '#guide-content')
        .children('Skip to guide content'),
      h.div
        .class('js-book')
        .attr('id', 'guide-content')
        .children(
          h.header
            .class('js-readbar')
            .style({ '--read': `${read}%` })
            .children(
              h.a
                .class('js-readbar-home')
                .attr('href', '/learn/javascript')
                .children('[js] recap'),
              h.div.class('js-readbar-title').children(
                h.strong.children(
                  `Chapter ${lesson.chapterNumber} · ${lesson.chapter.title}`,
                ),
                h.span.children(lesson.title),
                h.nav
                  .class('js-readbar-segments')
                  .attr(
                    'aria-label',
                    `Sections in chapter ${lesson.chapterNumber}`,
                  )
                  .children(
                    lesson.chapter.sections.map((section, i) =>
                      h.a
                        .attrs({
                          href: `/learn/javascript/${section.slug}`,
                          title: `${lesson.chapterNumber}.${i + 1} ${section.title}`,
                          'aria-label': `${lesson.chapterNumber}.${i + 1} ${section.title}`,
                          ...current(i + 1 === lesson.position),
                        })
                        .class(
                          i + 1 < lesson.position && 'is-done',
                          i + 1 === lesson.position && 'is-current',
                        )
                        .children(h.i),
                    ),
                  ),
              ),
              h.button
                .attrs({
                  type: 'button',
                  popovertarget: 'js-toc',
                  'aria-label': 'Book contents',
                })
                .children(
                  Icon(h, 'menu', 'size-3.5'),
                  ' ',
                  h.span.children('Contents'),
                ),
            ),
          h.div
            .class('js-toc-drawer')
            .attrs({ id: 'js-toc', popover: '' })
            .children(
              h.p.class('js-eyebrow').children('CONTENTS'),
              h.nav.attr('aria-label', 'Book contents').children(
                chapters.map((chapter, c) =>
                  h.div.class('js-toc-chapter').children(
                    h.p.children(`${c + 1}. ${chapter.title}`),
                    chapter.sections.map((item, i) =>
                      h.a
                        .attrs({
                          href: `/learn/javascript/${item.slug}`,
                          ...current(item.slug === lesson.slug),
                        })
                        .children(`${c + 1}.${i + 1} ${item.title}`),
                    ),
                  ),
                ),
              ),
            ),
          h.div.class('js-reading').children(
            h.article.attr('data-lesson', lesson.slug).children(
              h.header.children(
                h.nav
                  .class('js-crumbs')
                  .attr('aria-label', 'Breadcrumb')
                  .children(
                    h.a.attr('href', '/learn/javascript').children('Contents'),
                    ' › ',
                    h.a
                      .attr(
                        'href',
                        `/learn/javascript#chapter-${lesson.chapter.slug}`,
                      )
                      .children(
                        `Chapter ${lesson.chapterNumber} · ${lesson.chapter.title}`,
                      ),
                    ' ',
                    h.span.children(
                      `${lesson.position} of ${lesson.chapter.sections.length}`,
                    ),
                  ),
                h.p.class('js-eyebrow').children(lesson.number),
                h.h1.children(lesson.title),
              ),
              h.p
                .class('js-hint')
                .children(
                  'Examples with a Run button are editable. Underlined terms open a short definition.',
                ),
              ContentDocument(
                h,
                `javascript/${lesson.slug}`,
                lesson.slug,
                'js-hint',
              ),
              demo !== undefined &&
                h.section
                  .attr('id', 'experiment')
                  .children(
                    h.h2.children('Explore the idea'),
                    Playground(h, { props: { kind: demo } }),
                  ),
              h.p
                .class('js-storage')
                .children(
                  'Your last opened chapter is saved in this browser when local storage is available.',
                ),
              h.nav
                .class('js-pagination')
                .attr('aria-label', 'Chapter navigation')
                .children(
                  previous !== undefined
                    ? h.a
                        .attr('href', `/learn/javascript/${previous.slug}`)
                        .children(
                          h.small.children(
                            Icon(h, 'arrowLeft', 'size-3.5'),
                            ' Previous',
                          ),
                          `${previous.number} ${previous.title}`,
                        )
                    : h.a
                        .attr('href', '/learn/javascript')
                        .children(
                          h.small.children(
                            Icon(h, 'arrowLeft', 'size-3.5'),
                            ' Back',
                          ),
                          'Contents',
                        ),
                  next !== undefined
                    ? h.a
                        .class('is-next')
                        .attr('href', `/learn/javascript/${next.slug}`)
                        .children(
                          h.small.children(
                            'Next ',
                            Icon(h, 'arrowRight', 'size-3.5'),
                          ),
                          `${next.number} ${next.title}`,
                        )
                    : h.a
                        .class('is-next')
                        .attr('href', '/learn/javascript')
                        .children(
                          h.small.children(
                            'Finished ',
                            Icon(h, 'arrowRight', 'size-3.5'),
                          ),
                          'Back to the guide',
                        ),
                ),
              h.section
                .class('js-discussion')
                .attr('aria-labelledby', 'discussion-title')
                .children(
                  h.h2
                    .attr('id', 'discussion-title')
                    .children('Discuss this section'),
                  h.p.children(
                    'Questions, corrections or a better example? Comments use GitHub Discussions.',
                  ),
                  Comments(h, { props: { className: '' } }),
                ),
            ),
          ),
        ),
    );
  },
});
