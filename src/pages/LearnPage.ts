import { Subscription, UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Schema, Stream } from 'effect';

import { Icon } from '../components/icons.ts';
import { Playground } from '../components/Playground.ts';
import { chapters, glossary, lessons } from '../data/javascript-lessons.ts';
import { learnStyles, ogImage, pageHead } from '../lib/seo.ts';

const LearnMessage = UiSchema.TaggedEnum({
  RestoredLastLesson: { slug: Schema.String },
  UpdatedGlossaryQuery: { query: Schema.String },
});

const furtherReading = [
  {
    href: 'https://www.udemy.com/course/the-complete-javascript-course/',
    label:
      'The Complete JavaScript Course by Jonas Schmedtmann (the course these notes follow)',
  },
  {
    href: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
    label: 'MDN JavaScript Guide',
  },
  { href: 'https://javascript.info/', label: 'The Modern JavaScript Tutorial' },
];

export const LearnPage = Html.component({
  name: 'LearnPage',
  model: Schema.Struct({
    last: Schema.NullOr(Schema.String),
    query: Schema.String,
  }),
  message: LearnMessage,
  restore: false,
}).make({
  init: () => ({ last: null, query: '' }),
  update: {
    RestoredLastLesson: ($, { slug }) => $.evolve({ last: slug }),
    UpdatedGlossaryQuery: ($, { query }) => $.evolve({ query }),
  },
  subscriptions: () => [
    // The reader's last chapter lives in localStorage, so only the browser knows it.
    Subscription.make(
      'last-lesson',
      Stream.suspend(() => {
        try {
          const slug = localStorage.getItem('js-recap-last');
          return slug === null
            ? Stream.empty
            : Stream.make(LearnMessage.RestoredLastLesson({ slug }));
        } catch {
          return Stream.empty;
        }
      }),
    ),
  ],
  head: () => [
    ...pageHead({
      title: 'Learn JavaScript, an interactive guide · JS Recap',
      description:
        'A hands-on JavaScript guide. Explore values, closures, objects, the DOM, prototypes, and async execution.',
      path: '/learn/javascript',
      image: ogImage('learn/javascript'),
    }),
    learnStyles,
  ],
  view: (h, { last, query }) => {
    const resume = lessons.find((lesson) => lesson.slug === last);
    const needle = query.trim().toLowerCase();
    const shown = glossary.filter((item) =>
      `${item.term} ${item.definition}`.toLowerCase().includes(needle),
    );
    return h.div.class('js-guide').children(
      h.a
        .class('js-skip')
        .attr('href', '#guide-content')
        .children('Skip to guide content'),
      h.div
        .class('js-book')
        .attr('id', 'guide-content')
        .children(
          h.h1
            .class('js-sr-only')
            .children('Learn JavaScript: an interactive guide to the language'),
          h.div.class('js-home-grid').children(
            h.aside.class('js-cover-sidebar').children(
              h.div
                .class('js-cover')
                .children(
                  h.span
                    .class('js-cover-symbol')
                    .attr('aria-hidden', 'true')
                    .children('[js-recap]'),
                  h.div.children(
                    h.h2.children('Learn', h.br, 'JavaScript'),
                    h.p.children('THE LANGUAGE,', h.br, 'ONE IDEA AT A TIME'),
                  ),
                ),
              h.nav
                .class('js-cover-actions')
                .attr('aria-label', 'Guide resources')
                .children(
                  h.a
                    .class('js-primary')
                    .attrs({
                      id: 'js-continue',
                      href: `/learn/javascript/${resume?.slug ?? 'basis-of-js'}`,
                    })
                    .children(
                      Icon(h, 'play', 'size-3.5'),
                      ' ',
                      h.span.children(
                        resume === undefined
                          ? 'Start reading'
                          : `Continue ${resume.number}`,
                      ),
                    ),
                  h.a
                    .attr('href', '#glossary')
                    .children(Icon(h, 'bookA', 'size-3.5'), ' Glossary'),
                  h.a
                    .attr('href', '#further-reading')
                    .children(
                      Icon(h, 'library', 'size-3.5'),
                      ' Further reading',
                    ),
                ),
            ),
            h.div.class('js-home-content').children(
              h.section
                .class('js-intro')
                .children(
                  h.h2.children('Understand what your code does'),
                  h.p.children(
                    'JavaScript is easy to start and surprisingly easy to misread. A copied object still changes. A function remembers a variable. A promise runs before a timer. The interesting part is understanding why.',
                  ),
                  h.p.children(
                    'A chapter-by-chapter JavaScript reference, from primitive values and operators to promises and modules. Read the notes, follow the code examples, and explore the interactive experiments.',
                  ),
                ),
              h.section
                .class('js-sample')
                .children(
                  h.h2.children('Try one'),
                  h.p.children(
                    'Four lines of code, one surprising order. Step through them and watch where each callback waits before it runs.',
                  ),
                  h.figure.children(
                    Playground(h, { props: { kind: 'async' } }),
                    h.figcaption.children(
                      h.strong.children('Figure 1. Execution order.'),
                      ' Normal code runs first. Then promise callbacks (microtasks). Then timer callbacks (tasks).',
                    ),
                  ),
                ),
              h.section
                .class('js-chapters')
                .attr('id', 'chapters')
                .children(
                  h.h2.class('js-sr-only').children('Chapters'),
                  chapters.map((chapter, c) =>
                    h.div
                      .class('js-chapter-group')
                      .attr('id', `chapter-${chapter.slug}`)
                      .children(
                        h.p.class('js-eyebrow').children(`CHAPTER ${c + 1}`),
                        h.h3.children(
                          h.a
                            .attr(
                              'href',
                              `/learn/javascript/${chapter.sections[0]?.slug ?? ''}`,
                            )
                            .children(chapter.title),
                        ),
                        h.p
                          .class('js-chapter-summary')
                          .children(chapter.summary),
                        h.div
                          .class('js-chapter-links')
                          .children(
                            chapter.sections.map((section, s) =>
                              h.a
                                .attr(
                                  'href',
                                  `/learn/javascript/${section.slug}`,
                                )
                                .children(
                                  h.span
                                    .class('js-row-icon')
                                    .children(Icon(h, 'play', 'size-3.5')),
                                  h.span
                                    .class('js-number')
                                    .children(`${c + 1}.${s + 1}`),
                                  section.title,
                                ),
                            ),
                          ),
                      ),
                  ),
                ),
              h.section
                .class('js-resource')
                .attr('id', 'glossary')
                .children(
                  h.h2.children('Glossary'),
                  h.input
                    .class('js-glossary-search')
                    .attrs({
                      type: 'search',
                      placeholder: 'Every term, defined once',
                      'aria-label': 'Search the glossary',
                    })
                    .value(query)
                    .on('input', ({ value }) =>
                      LearnMessage.UpdatedGlossaryQuery({ query: value }),
                    ),
                  h.dl.children(
                    shown.map((item) =>
                      h.div
                        .key(item.term)
                        .children(
                          h.dt.children(item.term),
                          h.dd.children(item.definition),
                        ),
                    ),
                  ),
                  shown.length === 0 &&
                    h.p
                      .class('js-glossary-empty')
                      .children('No matching term.'),
                ),
              h.section
                .class('js-resource')
                .attr('id', 'further-reading')
                .children(
                  h.h2.children('Further reading'),
                  h.div
                    .class('js-chapter-links')
                    .children(
                      furtherReading.map((link) =>
                        h.a
                          .attr('href', link.href)
                          .children(
                            h.span
                              .class('js-row-icon')
                              .children(Icon(h, 'arrowUpRight', 'size-3.5')),
                            link.label,
                          ),
                      ),
                    ),
                ),
            ),
          ),
        ),
    );
  },
});
