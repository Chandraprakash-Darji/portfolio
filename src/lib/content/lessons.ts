import type { Element, Root, Text } from 'hast';
import { toString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';
import { visitParents } from 'unist-util-visit-parents';

import { glossary } from '../../data/javascript-lessons.ts';
import { logsCleanly } from '../learn/runnable.ts';

const skip = new Set([
  'pre',
  'code',
  'a',
  'button',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
]);

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const termNodes = (word: string, item: (typeof glossary)[number]) => {
  const id = `term-${item.term.toLowerCase().replace(/\s+/g, '-')}`;
  return [
    {
      type: 'element',
      tagName: 'button',
      properties: { type: 'button', className: ['js-term'], popovertarget: id },
      children: [{ type: 'text', value: word }],
    },
    {
      type: 'element',
      tagName: 'span',
      properties: { id, className: ['js-term-pop'], popover: 'auto' },
      children: [
        {
          type: 'element',
          tagName: 'strong',
          properties: {},
          children: [{ type: 'text', value: item.term }],
        },
        { type: 'text', value: ` ${item.definition}` },
      ],
    },
  ] satisfies Array<Element>;
};

/** The first mention of each glossary term becomes a button with a native popover. */
const linkTerms = (tree: Root) => {
  const pending = new Map(
    glossary.map((item) => [item.term.toLowerCase(), item]),
  );
  visitParents(tree, 'text', (node: Text, ancestors) => {
    const parent = ancestors.at(-1);
    if (parent === undefined) return;
    if (ancestors.some((a) => a.type === 'element' && skip.has(a.tagName)))
      return;
    const index = parent.children.indexOf(node);
    const out: Array<Element | Text> = [];
    let rest = node.value;
    while (pending.size > 0) {
      const terms = [...pending.values()]
        .map((item) => escape(item.term))
        .join('|');
      const match = new RegExp(`\\b(${terms})(?:e?s)?\\b`, 'i').exec(rest);
      if (match === null) break;
      const key = (match[1] ?? '').toLowerCase();
      const item = pending.get(key);
      if (item === undefined) break;
      pending.delete(key);
      out.push({ type: 'text', value: rest.slice(0, match.index) });
      out.push(...termNodes(match[0], item));
      rest = rest.slice(match.index + match[0].length);
    }
    if (out.length === 0) return;
    out.push({ type: 'text', value: rest });
    parent.children.splice(index, 1, ...out);
    return index + out.length;
  });
};

/** Marks JS blocks that print something without throwing: only those get a Run button. */
const markRunnable = async (tree: Root) => {
  const blocks: Array<Element> = [];
  visit(tree, 'element', (node: Element) => {
    const language = node.properties['data-language'];
    if (
      node.tagName === 'pre' &&
      (language === 'js' || language === 'javascript')
    ) {
      blocks.push(node);
    }
  });
  const flags = await Promise.all(
    blocks.map((pre) => logsCleanly(toString(pre))),
  );
  blocks.forEach((pre, index) => {
    if (flags[index] === true) pre.properties['data-runnable'] = 'true';
  });
};

export const prepareLesson = async (tree: Root) => {
  await markRunnable(tree);
  linkTerms(tree);
};
