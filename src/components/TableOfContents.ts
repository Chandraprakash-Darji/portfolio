import { Command, Component, Subscription, UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Effect, Queue, Schema, Stream } from 'effect';

const dashWidth = (depth: number) =>
  ({ 1: 'w-10', 2: 'w-6', 3: 'w-3' })[depth] ?? 'w-3';

const TableOfContentsMessage = UiSchema.TaggedEnum({
  Appeared: {},
  Entered: {},
  Left: {},
  Closed: {},
  HoveredDash: { slug: Schema.String },
  Reached: { slug: Schema.String },
  ClickedDash: { slug: Schema.String },
  ClickedLink: {},
});

const ScrollTo = Command.make(
  'ScrollTo',
  { args: { slug: Schema.String } },
  ({ slug }) =>
    Effect.sync(() =>
      document.getElementById(slug)?.scrollIntoView({ behavior: 'smooth' }),
    ).pipe(Effect.as(Component.noop)),
);

const after = (
  name: string,
  ms: number,
  message: typeof TableOfContentsMessage.Type,
) =>
  Subscription.make(
    name,
    Stream.fromEffect(Effect.sleep(ms).pipe(Effect.as(message))),
  );

// Follows the heading nearest the top of the viewport.
const observe = (slugs: ReadonlyArray<string>) =>
  Subscription.make('headings', slugs.join(), () =>
    Stream.callback<typeof TableOfContentsMessage.Type>(
      Effect.fnUntraced(function* (queue) {
        const observer = yield* Effect.acquireRelease(
          Effect.sync(
            () =>
              new IntersectionObserver(
                (entries) => {
                  for (const e of entries)
                    if (e.isIntersecting)
                      Queue.offerUnsafe(
                        queue,
                        TableOfContentsMessage.Reached({ slug: e.target.id }),
                      );
                },
                { rootMargin: '-80px 0px -60% 0px', threshold: 0 },
              ),
          ),
          (o) => Effect.sync(() => o.disconnect()),
        );
        for (const slug of slugs) {
          const el = document.getElementById(slug);
          if (el) observer.observe(el);
        }
      }),
    ),
  );

export const TableOfContents = Html.component({
  name: 'TableOfContents',
  props: Schema.Struct({
    headings: Schema.Array(
      Schema.Struct({
        slug: Schema.String,
        depth: Schema.Number,
        text: Schema.String,
      }),
    ),
  }),
  model: Schema.Struct({
    active: Schema.String,
    hovered: Schema.String,
    open: Schema.Boolean,
    closing: Schema.Boolean,
    visible: Schema.Boolean,
  }),
  message: TableOfContentsMessage,
}).make({
  init: () => ({
    active: '',
    hovered: '',
    open: false,
    closing: false,
    visible: false,
  }),
  update: {
    Appeared: ($) => $.evolve({ visible: true }),
    Entered: ($) => $.evolve({ open: true, closing: false }),
    Left: ($) => $.evolve({ closing: true }),
    Closed: ($) => $.evolve({ open: false, closing: false, hovered: '' }),
    HoveredDash: ($, { slug }) => $.evolve({ hovered: slug }),
    Reached: ($, { slug }) => $.evolve({ active: slug }),
    ClickedDash: ($, { slug }) => $.run(ScrollTo.make({ slug })),
    ClickedLink: ($) => $.evolve({ open: false }),
  },
  subscriptions: ({ model, props }) => [
    !model.visible && after('appear', 200, TableOfContentsMessage.Appeared()),
    model.closing && after('close', 150, TableOfContentsMessage.Closed()),
    props.headings.length > 0 && observe(props.headings.map((h) => h.slug)),
  ],
  view: (h, { active, hovered, open, visible }) => {
    const { headings } = h.props;
    if (headings.length === 0) return h.div;
    return h.div
      .attrs({ role: 'navigation', 'aria-label': 'Table of contents' })
      .class('fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 lg:block')
      .on('pointerenter', TableOfContentsMessage.Entered())
      .on('pointerleave', TableOfContentsMessage.Left())
      .children(
        h.div.class('flex flex-col items-end gap-[5px] py-0.5').children(
          ...headings.map((hd, i) =>
            h.button
              .key(hd.slug)
              .attrs({ type: 'button', 'aria-label': hd.text })
              .on(
                'click',
                TableOfContentsMessage.ClickedDash({ slug: hd.slug }),
              )
              .on(
                'pointerenter',
                TableOfContentsMessage.HoveredDash({ slug: hd.slug }),
              )
              .class(
                'block h-px cursor-pointer rounded-full p-0 transition-[opacity,transform] duration-300',
                active === hd.slug || hovered === hd.slug
                  ? 'h-[2px] bg-primary'
                  : 'bg-muted-foreground/50 hover:bg-foreground',
                dashWidth(hd.depth),
                visible
                  ? 'translate-x-0 opacity-100'
                  : 'translate-x-4 opacity-0',
              )
              .style({ transitionDelay: `${i * 50}ms` }),
          ),
        ),
        open &&
          h.div
            .class(
              'absolute right-full top-1/2 mr-3 min-w-48 max-w-64 -translate-y-1/2 rounded border border-border bg-background py-2 shadow-lg',
            )
            .children(
              h.ul.children(
                ...headings.map((hd) =>
                  h.li.key(hd.slug).children(
                    h.a
                      .attr('href', `#${hd.slug}`)
                      .on('click', TableOfContentsMessage.ClickedLink())
                      .class(
                        'block border-l-2 py-1 pr-4 text-xs transition-colors',
                        active === hd.slug
                          ? 'border-primary font-medium text-foreground'
                          : 'border-transparent text-muted-foreground hover:border-muted-foreground hover:text-foreground',
                      )
                      .style({ paddingLeft: `${12 + (hd.depth - 1) * 12}px` })
                      .children(hd.text),
                  ),
                ),
              ),
            ),
      );
  },
});
