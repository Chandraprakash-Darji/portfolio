import type { View } from '@effect/ui';
import type { Html } from '@effect/ui/html';

import type { HNode } from '../lib/content/types.ts';
import { CustomLink } from './Link.ts';

const voidTags = new Set(['img', 'hr', 'br', 'input', 'wbr', 'col']);

interface Builder {
  attr(name: string, value: string): Builder;
  class(...tokens: ReadonlyArray<string>): Builder;
  children(...children: ReadonlyArray<unknown>): View.Content<never>;
}

/** Draws a rendered Markdown tree with the page's `h`. */
export const renderNodes = <M>(
  h: Html.H<M>,
  nodes: ReadonlyArray<HNode>,
): View.Children<M, never> =>
  nodes.map((node) => renderNode(h, node)) as View.Children<M, never>;

const renderNode = <M>(
  h: Html.H<M>,
  node: HNode,
): View.Content<M, any> | string => {
  if (typeof node === 'string') return node;
  const { t, p = {}, c = [] } = node;
  const children = renderNodes(h, c);
  // Markdown links get the site's link style. Raw HTML links that bring
  // their own classes (buttons) are left as written.
  if (t === 'a' && p['class'] === undefined && p['href'] !== undefined) {
    const { href, class: _class, ...attrs } = p;
    return CustomLink(h, { href, attrs, children });
  }
  let builder = (h as unknown as Record<string, Builder>)[t] as Builder;
  for (const [name, value] of Object.entries(p)) {
    builder =
      name === 'class' ? builder.class(value) : builder.attr(name, value);
  }
  return (
    voidTags.has(t) ? builder : builder.children(children)
  ) as View.Content<M>;
};
