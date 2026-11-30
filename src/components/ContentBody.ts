import { Component, type View } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Schema } from 'effect';
import { bodies } from 'virtual:content-bodies';

import type { HNode } from '../lib/content/types.ts';
import { LessonNotes } from './LessonNotes.ts';
import { renderNodes } from './Prose.ts';

const proseClass =
  'lg:prose-md prose dark:prose-invert relative w-full max-w-none py-4 prose-a:no-underline';

const Body = (key: string, nodes: ReadonlyArray<HNode>) =>
  Html.component({
    name: 'ContentBody',
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      key.startsWith('javascript/')
        ? LessonNotes(h, renderNodes(h, nodes))
        : h.article.class(proseClass).children(renderNodes(h, nodes)),
  });

// One chunk per document: its tree lives in `virtual:content-body/<key>`.
const lazyBodies = Object.fromEntries(
  Object.entries(bodies).map(([key, load]) => [
    key,
    Component.lazy<ReturnType<typeof Body>>('ContentBody', () =>
      load().then((module) => Body(key, module.default)),
    ),
  ]),
);

/**
 * Draws document `key` (`blog/<slug>`, `javascript/<slug>`...) under the
 * child key `slug`, with a loading line while its chunk arrives.
 */
export const ContentDocument = <M>(
  h: Html.H<M>,
  key: string,
  slug: string,
  loadingClass = 'py-4 text-muted-foreground',
): View.Content<M, never> | false => {
  const Lazy = lazyBodies[key];
  return (
    Lazy !== undefined &&
    (Lazy(h, {
      key: slug,
      fallback: () => h.p.class(loadingClass).children('Loading…'),
    }) as unknown as View.Content<M, never>)
  );
};

/** Loads a document's chunk ahead of hydration, so the server's HTML is adopted, not replaced. */
export const preloadBody = (key: string) => lazyBodies[key]?.preload();
