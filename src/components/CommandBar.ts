import { Command as Cmd, Component, UiSchema } from '@effect/ui';
import { Html, HtmlSubscription } from '@effect/ui/html';
import { Effect, Schema } from 'effect';

import { trackEvent } from '../lib/analytics.ts';

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogTitle,
} from './ui-elements.ts';

const SearchItem = Schema.Struct({
  type: Schema.String,
  title: Schema.String,
  description: Schema.optional(Schema.String),
  categories: Schema.optional(Schema.Array(Schema.String)),
  image: Schema.optional(Schema.String),
  href: Schema.String,
});

const GROUPS: Record<string, string> = {
  page: 'Pages',
  writings: 'Writing',
  snippets: 'Snippet',
  projects: 'Projects',
  frames: 'Frames',
};

const CommandBarMessage = UiSchema.TaggedEnum({
  ToggledSearch: {},
  ChangedOpen: { open: Schema.Boolean },
  LoadedItems: { items: Schema.Array(SearchItem) },
  TypedQuery: { query: Schema.String },
  PressedTab: {},
  FilteredBy: { type: Schema.String },
  ClearedFilter: {},
  RanItem: { href: Schema.String },
});

const OpenSearch = Cmd.make(
  'OpenSearch',
  { args: { fetch: Schema.Boolean } },
  ({ fetch: load }) =>
    Effect.promise(async () => {
      trackEvent('search-open');
      if (!load) return null;
      try {
        return (await (
          await fetch('/search.json')
        ).json()) as (typeof SearchItem.Type)[];
      } catch {
        return null; // search stays empty, as before
      }
    }).pipe(
      Effect.map((items) =>
        items ? CommandBarMessage.LoadedItems({ items }) : Component.noop,
      ),
    ),
);

// Tab filters to the group of the highlighted item.
const PickHighlighted = Cmd.make('PickHighlighted', {}, () =>
  Effect.sync(() => {
    const type = document.querySelector<HTMLElement>(
      'ui-command-item[data-highlighted]',
    )?.dataset.type;
    return type && type in GROUPS
      ? CommandBarMessage.FilteredBy({ type })
      : Component.noop;
  }),
);

const Visit = Cmd.make('Visit', { args: { href: Schema.String } }, ({ href }) =>
  Effect.sync(() => {
    trackEvent('search-select', { href });
    window.location.assign(href);
  }).pipe(Effect.as(Component.noop)),
);

export const CommandBar = Html.component({
  name: 'CommandBar',
  model: Schema.Struct({
    open: Schema.Boolean,
    fetched: Schema.Boolean,
    items: Schema.Array(SearchItem),
    filter: Schema.NullOr(Schema.String),
    query: Schema.String,
  }),
  message: CommandBarMessage,
}).make({
  init: () => ({
    open: false,
    fetched: false,
    items: [],
    filter: null,
    query: '',
  }),
  update: {
    ToggledSearch: ($) =>
      $.model.open
        ? $.evolve({ open: false, query: '', filter: null })
        : $.evolve({ open: true, fetched: true }).run(
            OpenSearch.make({ fetch: !$.model.fetched }),
          ),
    ChangedOpen: ($, { open }) =>
      open
        ? $.evolve({ open: true, fetched: true }).run(
            OpenSearch.make({ fetch: !$.model.fetched }),
          )
        : $.evolve({ open: false, query: '', filter: null }),
    LoadedItems: ($, { items }) => $.evolve({ items }),
    TypedQuery: ($, { query }) => $.evolve({ query }),
    PressedTab: ($) => $.run(PickHighlighted.make()),
    FilteredBy: ($, { type }) =>
      $.evolve({ filter: $.model.filter === type ? null : type, query: '' }),
    ClearedFilter: ($) => $.evolve({ filter: null }),
    RanItem: ($, { href }) =>
      $.evolve({ open: false, query: '', filter: null }).run(
        Visit.make({ href }),
      ),
  },
  subscriptions: ({ model }) => [
    HtmlSubscription.onCustomEvent('open-command-bar', () =>
      model.open ? undefined : CommandBarMessage.ToggledSearch(),
    ),
    HtmlSubscription.onDocument(
      'keydown',
      ({ ctrl, meta, key }) =>
        (ctrl || meta) && key === 'k'
          ? CommandBarMessage.ToggledSearch()
          : model.open && key === 'Tab'
            ? CommandBarMessage.PressedTab()
            : undefined,
      { preventDefault: true },
    ),
  ],
  view: (h, { open, items, filter, query }) => {
    const shown = filter ? items.filter((i) => i.type === filter) : items;
    return h.div.children(
      Dialog(h)
        .open(open)
        .attr('dismissible', String(filter === null))
        .on('openchange', ({ value }) =>
          CommandBarMessage.ChangedOpen({ open: value }),
        )
        .on('dismissattempt', CommandBarMessage.ClearedFilter())
        .children(
          DialogBackdrop(h).attr('hidden', '').class('command-backdrop'),
          DialogContent(h)
            .attr('hidden', '')
            .class('command-dialog')
            .children(
              DialogTitle(h).class('sr-only').children('Command search'),
              // contains: markup items keep their order, so a fuzzy match would highlight the first loose hit.
              Command(h)
                .attr('filter', 'contains')
                .query(query)
                .on('querychange', ({ value }) =>
                  CommandBarMessage.TypedQuery({ query: value }),
                )
                .on('action', ({ value }) =>
                  CommandBarMessage.RanItem({ href: value }),
                )
                .children(
                  CommandInput(h).children(
                    h.input.attrs({
                      'aria-label': 'Command search',
                      placeholder: filter
                        ? `search ${(GROUPS[filter] ?? filter).toLowerCase()}...`
                        : 'search...',
                    }),
                  ),
                  filter !== null &&
                    h.div
                      .class(
                        'flex items-center gap-2 border-b border-border px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground',
                      )
                      .children(
                        h.span.children(
                          `filtered: ${GROUPS[filter] ?? filter}`,
                        ),
                        h.button
                          .attrs({
                            type: 'button',
                            'aria-label': 'Clear filter',
                          })
                          .class(
                            'ml-auto text-muted-foreground hover:text-foreground',
                          )
                          .on('click', CommandBarMessage.ClearedFilter())
                          .children('clear'),
                      ),
                  CommandEmpty(h).children('no results.'),
                  CommandList(h).children(
                    ...Object.keys(GROUPS)
                      .filter((type) => shown.some((i) => i.type === type))
                      .map((type) =>
                        CommandGroup(h)
                          .key(type)
                          .children(
                            CommandGroupLabel(h).children(GROUPS[type]!),
                            ...shown
                              .filter((i) => i.type === type)
                              .map((item) =>
                                CommandItem(h)
                                  .key(item.href)
                                  .attrs({
                                    value: item.href,
                                    'data-type': item.type,
                                    keywords: (item.categories ?? []).join(','),
                                  })
                                  .children(
                                    item.image
                                      ? h.div
                                          .class('flex items-center gap-3')
                                          .children(
                                            h.img
                                              .attrs({
                                                src: item.image,
                                                alt: '',
                                              })
                                              .class('frame-thumb'),
                                            h.span
                                              .class('item-description')
                                              .children(item.description ?? ''),
                                          )
                                      : [
                                          h.span.children(item.title),
                                          item.description
                                            ? h.span
                                                .class('item-description')
                                                .children(item.description)
                                            : null,
                                        ],
                                  ),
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
