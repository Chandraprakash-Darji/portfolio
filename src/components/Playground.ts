import { UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Schema } from 'effect';

import { ArrowRight } from './icons.ts';

export const PlaygroundKind = Schema.Literals([
  'async',
  'closures',
  'references',
  'events',
  'prototypes',
  'values',
]);
export type PlaygroundKind = typeof PlaygroundKind.Type;

const PlaygroundMessage = UiSchema.TaggedEnum({
  ClickedNextStep: {},
  ClickedReset: {},
  ClickedCallA: {},
  ClickedCallB: {},
  ClickedIncrement: {},
  ClickedToggleCopy: {},
  ClickedInnerButton: {},
  ClickedPanel: {},
  ChangedScore: { score: Schema.Number },
});

const code = [
  "console.log('A');",
  "setTimeout(() => console.log('timer'), 0);",
  "Promise.resolve().then(() => console.log('promise'));",
  "console.log('B');",
];

// Each step: highlighted line (-1 = none), what sits where, console so far, and why.
const steps = [
  {
    line: -1,
    stack: [],
    micro: [],
    tasks: [],
    out: [],
    note: 'Guess the order the four logs will print, then press Next step.',
  },
  {
    line: 0,
    stack: ['main script'],
    micro: [],
    tasks: [],
    out: ['A'],
    note: "console.log('A') is ordinary code, so it runs immediately.",
  },
  {
    line: 1,
    stack: ['main script'],
    micro: [],
    tasks: ['timer callback'],
    out: ['A'],
    note: 'setTimeout does not run its callback. It parks it in the task queue, even with a 0 ms delay.',
  },
  {
    line: 2,
    stack: ['main script'],
    micro: ['promise callback'],
    tasks: ['timer callback'],
    out: ['A'],
    note: '.then() parks its callback too, but in the microtask queue, which has priority.',
  },
  {
    line: 3,
    stack: ['main script'],
    micro: ['promise callback'],
    tasks: ['timer callback'],
    out: ['A', 'B'],
    note: "console.log('B') runs immediately. The script is now finished.",
  },
  {
    line: 2,
    stack: ['promise callback'],
    micro: [],
    tasks: ['timer callback'],
    out: ['A', 'B', 'promise'],
    note: 'The call stack is empty, so JavaScript first empties the microtask queue: "promise" prints.',
  },
  {
    line: 1,
    stack: ['timer callback'],
    micro: [],
    tasks: [],
    out: ['A', 'B', 'promise', 'timer'],
    note: 'Only now does the event loop take the next task: "timer" prints last, even though it was scheduled first.',
  },
] as const;

export const Playground = Html.component({
  name: 'Playground',
  props: Schema.Struct({ kind: PlaygroundKind }),
  model: Schema.Struct({
    step: Schema.Number,
    count: Schema.Number,
    second: Schema.Number,
    copied: Schema.Boolean,
  }),
  message: PlaygroundMessage,
  restore: false,
}).make({
  init: () => ({ step: 0, count: 0, second: 0, copied: false }),
  update: {
    ClickedNextStep: ($) =>
      $.evolve({ step: (step) => Math.min(step + 1, steps.length - 1) }),
    ClickedReset: ($) =>
      $.props.kind === 'async'
        ? $.evolve({ step: 0 })
        : $.evolve({ count: 0, second: 0 }),
    ClickedCallA: ($) => $.evolve({ count: (n) => n + 1 }),
    ClickedCallB: ($) => $.evolve({ second: (n) => n + 1 }),
    ClickedIncrement: ($) => $.evolve({ count: (n) => n + 1 }),
    ClickedToggleCopy: ($) =>
      $.props.kind === 'references'
        ? $.evolve({ copied: !$.model.copied, count: 0 })
        : $.evolve({ copied: !$.model.copied }),
    ClickedInnerButton: ($) => $.evolve({ count: (n) => n + 1 }),
    ClickedPanel: ($) => $.evolve({ second: (n) => n + 1 }),
    ChangedScore: ($, { score }) => $.evolve({ count: score - 10 }),
  },
  view: (h, { step, count, second, copied }) => {
    const button = (
      label: string,
      message: typeof PlaygroundMessage.Type,
      disabled = false,
    ) =>
      h.button
        .attr('type', 'button')
        .disabled(disabled)
        .on('click', message)
        .children(label);
    const current = steps[step] ?? steps[0];
    const kind = h.props.kind;
    const body =
      kind === 'async'
        ? [
            h.pre
              .class('js-loop-code')
              .children(
                code.map((line, index) =>
                  h.code
                    .class(index === current.line && 'js-loop-active')
                    .children(line),
                ),
              ),
            h.p
              .class('js-loop-note')
              .attr('aria-live', 'polite')
              .children(`Step ${step} of ${steps.length - 1}: ${current.note}`),
            h.div.class('js-loop-boxes').children(
              (
                [
                  ['Call stack', 'running now', current.stack],
                  ['Microtask queue', 'promises, runs first', current.micro],
                  ['Task queue', 'timers, runs after', current.tasks],
                ] as const
              ).map(([title, hint, items]) =>
                h.div.children(
                  h.strong.children(title),
                  h.small.children(hint),
                  items.length > 0
                    ? items.map((item) => h.span.children(item))
                    : h.em.children('empty'),
                ),
              ),
            ),
            h.div
              .class('js-loop-console')
              .children(
                h.strong.children('Console'),
                h.ol.children(current.out.map((line) => h.li.children(line))),
              ),
            h.button
              .attr('type', 'button')
              .disabled(step === steps.length - 1)
              .on('click', PlaygroundMessage.ClickedNextStep())
              .children('Next step ', ArrowRight(h, 'size-3.5')),
            button('Reset', PlaygroundMessage.ClickedReset()),
          ]
        : kind === 'closures'
          ? [
              h.p.children(
                'Two calls to makeCounter(). Two independent environments.',
              ),
              h.div
                .class('js-queues')
                .attr('aria-live', 'polite')
                .children(
                  h.span.children(`Counter A: ${count}`),
                  h.span.children(`Counter B: ${second}`),
                ),
              button('Call A', PlaygroundMessage.ClickedCallA()),
              button('Call B', PlaygroundMessage.ClickedCallB()),
              button('Reset', PlaygroundMessage.ClickedReset()),
            ]
          : kind === 'references'
            ? [
                h.p.children(
                  copied
                    ? 'The outer object was copied. Its score can change independently.'
                    : 'Both names point to the same object.',
                ),
                h.div
                  .class('js-queues')
                  .attr('aria-live', 'polite')
                  .children(
                    h.span.children(
                      `original.score = ${copied ? 10 : 10 + count}`,
                    ),
                    h.span.children(
                      `${copied ? 'copy' : 'alias'}.score = ${10 + count}`,
                    ),
                  ),
                button('Increment score', PlaygroundMessage.ClickedIncrement()),
                button(
                  copied ? 'Use an alias' : 'Use a spread copy',
                  PlaygroundMessage.ClickedToggleCopy(),
                ),
              ]
            : kind === 'events'
              ? [
                  h.p.children(
                    'Click the inner button. Its event bubbles to the surrounding panel.',
                  ),
                  h.div
                    .class('js-queues')
                    .on('click', PlaygroundMessage.ClickedPanel())
                    .children(
                      button(
                        'Inner button',
                        PlaygroundMessage.ClickedInnerButton(),
                      ),
                    ),
                  h.output
                    .attr('aria-live', 'polite')
                    .children(
                      `Button listener: ${count} · Panel listener: ${second}`,
                    ),
                ]
              : kind === 'prototypes'
                ? [
                    h.p.children(
                      'Property lookup checks the instance before the prototype.',
                    ),
                    h.div
                      .class('js-queues')
                      .attr('aria-live', 'polite')
                      .children(
                        h.span.children(
                          `instance.label: ${copied ? '"own"' : 'missing'}`,
                        ),
                        h.span.children('prototype.label: "shared"'),
                        h.span.children(
                          `Result: ${copied ? '"own"' : '"shared"'}`,
                        ),
                      ),
                    button(
                      copied ? 'Delete own property' : 'Add own property',
                      PlaygroundMessage.ClickedToggleCopy(),
                    ),
                  ]
                : [
                    h.p.children(
                      'previous was assigned score’s primitive value before the reassignment.',
                    ),
                    h.label.children(
                      'Reassign score: ',
                      h.input
                        .attrs({ type: 'range', min: '0', max: '100' })
                        .value(String(count + 10))
                        .on('input', ({ value }) =>
                          PlaygroundMessage.ChangedScore({
                            score: Number(value),
                          }),
                        ),
                    ),
                    h.div
                      .class('js-queues')
                      .attr('aria-live', 'polite')
                      .children(
                        h.span.children(`score = ${count + 10}`),
                        h.span.children('previous = 10'),
                      ),
                  ];
    return h.div
      .class('js-demo')
      .children(
        body,
        h.small.children(
          'Illustrative model. The controls step through the behavior described above.',
        ),
      );
  },
});
