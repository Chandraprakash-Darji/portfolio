import rehypeShiki from '@shikijs/rehype';
import type { Element, Nodes, Root } from 'hast';
import { toString } from 'hast-util-to-string';
import { find, html } from 'property-information';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import remarkSmartypants from 'remark-smartypants';
import { unified } from 'unified';

import type { Heading, HNode } from './types.ts';

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkSmartypants)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeSlug)
  .use(rehypeAutolinkHeadings, { behavior: 'append' })
  .use(rehypeShiki, {
    themes: { light: 'github-light', dark: 'github-dark' },
    defaultColor: false,
    fallbackLanguage: 'text',
    transformers: [
      {
        pre(node) {
          node.properties['data-language'] = this.options.lang;
        },
      },
    ],
  });

const attribute = (
  key: string,
  value: unknown,
): [string, string] | undefined => {
  if (value === null || value === undefined || value === false)
    return undefined;
  const info = find(html, key);
  if (value === true) return [info.attribute, ''];
  if (Array.isArray(value)) {
    return [info.attribute, value.join(info.commaSeparated ? ', ' : ' ')];
  }
  return [info.attribute, String(value)];
};

// Whitespace between the children of these is layout, not content.
const blockTags = new Set([
  'ul',
  'ol',
  'table',
  'thead',
  'tbody',
  'tr',
  'blockquote',
]);

const convert = (node: Nodes, parent = 'root'): ReadonlyArray<HNode> => {
  switch (node.type) {
    case 'text':
      return /^\s*$/.test(node.value) &&
        (parent === 'root' || blockTags.has(parent))
        ? []
        : [node.value];
    case 'element': {
      const p = Object.fromEntries(
        Object.entries(node.properties).flatMap(([key, value]) => {
          const entry = attribute(key, value);
          return entry === undefined ? [] : [entry];
        }),
      );
      const c = node.children.flatMap((child) => convert(child, node.tagName));
      return [
        {
          t: node.tagName,
          ...(Object.keys(p).length > 0 ? { p } : {}),
          ...(c.length > 0 ? { c } : {}),
        },
      ];
    }
    case 'root':
      return node.children.flatMap((child) => convert(child));
    default:
      // comments, doctypes and raw nodes carry nothing to show
      return [];
  }
};

const collectHeadings = (root: Root): ReadonlyArray<Heading> =>
  root.children
    .filter(
      (node): node is Element =>
        node.type === 'element' && /^h[1-6]$/.test(node.tagName),
    )
    .map((node) => ({
      depth: Number(node.tagName.slice(1)),
      slug: String(node.properties['id'] ?? ''),
      // The autolink appends an empty icon span, so the text is the title.
      text: toString(node),
    }));

export interface Rendered {
  readonly hast: ReadonlyArray<HNode>;
  readonly headings: ReadonlyArray<Heading>;
  /** The tree before conversion, for transforms that need hast. */
  readonly tree: Root;
}

/** Markdown to an HTML tree: GFM, smart quotes, raw HTML, heading anchors, Shiki. */
export const renderMarkdown = async (
  source: string,
  transform?: (tree: Root) => Promise<void> | void,
): Promise<Rendered> => {
  const tree = (await processor.run(processor.parse(source))) as Root;
  await transform?.(tree);
  return { hast: convert(tree), headings: collectHeadings(tree), tree };
};
