import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';

import { homeMarkdown, endpoints } from '../src/lib/endpoints.ts';
import { readContent } from '../src/lib/content/load.ts';
import { renderMarkdown } from '../src/lib/content/render.ts';
import { PostFrontmatter } from '../src/lib/content/schema.ts';
import type { HNode } from '../src/lib/content/types.ts';

const text = (nodes: ReadonlyArray<HNode>): string =>
  nodes.map((n) => (typeof n === 'string' ? n : text(n.c ?? []))).join('');

const find = (
  nodes: ReadonlyArray<HNode>,
  tag: string,
): Array<HNode & object> =>
  nodes.flatMap((n) =>
    typeof n === 'string'
      ? []
      : [...(n.t === tag ? [n] : []), ...find(n.c ?? [], tag)],
  );

describe('frontmatter', () => {
  it('defaults published to true and rejects a missing title', () => {
    const post = Schema.decodeUnknownSync(PostFrontmatter)({ title: 'x' });
    expect(post.published).toBe(true);
    expect(() => Schema.decodeUnknownSync(PostFrontmatter)({})).toThrow();
  });

  it('accepts every file under src/content', () => {
    const content = readContent();
    expect(content.blog.length).toBeGreaterThan(0);
    expect(content.javascript).toHaveLength(28);
  });
});

describe('markdown rendering', () => {
  it('gives headings ids and anchors, GFM tables, raw HTML and smart quotes', async () => {
    const { hast, headings } = await renderMarkdown(
      '## Hello there\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\npress <kbd>⌥</kbd> and "quote"\n',
    );
    expect(headings).toEqual([
      { depth: 2, slug: 'hello-there', text: 'Hello there' },
    ]);
    expect(find(hast, 'table')).toHaveLength(1);
    expect(find(hast, 'kbd')).toHaveLength(1);
    expect(text(hast)).toContain('“quote”');
    const [h2] = find(hast, 'h2');
    expect(find(h2?.c ?? [], 'a')[0]?.p?.['href']).toBe('#hello-there');
  });

  it('highlights code with both Shiki themes and tags the language', async () => {
    const { hast } = await renderMarkdown('```ts\nconst a = 1;\n```\n');
    const [pre] = find(hast, 'pre');
    expect(pre?.p?.['data-language']).toBe('ts');
    expect(JSON.stringify(pre)).toContain('--shiki-dark');
  });
});

describe('endpoints', () => {
  const files = new Map(endpoints().map((file) => [file.path, file]));

  it('writes a valid sitemap with no markdown URLs, and the feeds', () => {
    const sitemap = files.get('/sitemap-0.xml')?.body ?? '';
    expect(sitemap).toContain('<loc>https://www.elregaldo.com</loc>');
    expect(sitemap).not.toContain('.md<');
    expect(files.get('/robots.txt')?.body).toContain('sitemap-index.xml');
    expect(files.get('/rss.xml')?.body).toContain('<rss version="2.0">');
    expect(
      JSON.parse(files.get('/search.json')?.body ?? '[]').length,
    ).toBeGreaterThan(10);
  });

  it('serves each post as Markdown under its title', () => {
    const md = files.get('/writing/stop-reaching-for-kafka.md');
    expect(md?.body.startsWith('# Kafka is not a job queue\n')).toBe(true);
  });

  it('answers the home page for agents', () => {
    expect(homeMarkdown()).toContain('# Chandraprakash Darji');
    expect(homeMarkdown()).toContain('[Agent guidance](/llms.txt)');
  });
});

describe('vercel.json', () => {
  const config = JSON.parse(
    readFileSync(resolve(import.meta.dirname, '../vercel.json'), 'utf8'),
  );

  it('keeps URLs without a trailing slash and redirects /snippet/:slug', () => {
    expect(config.trailingSlash).toBe(false);
    expect(config.cleanUrls).toBe(true);
    expect(config.redirects).toContainEqual(
      expect.objectContaining({
        source: '/snippet/:slug',
        destination: '/writing/:slug',
        statusCode: 301,
      }),
    );
  });

  it('sends Markdown clients on the home page to /index.md', () => {
    const rule = config.redirects.find(
      (r: { source: string; has?: unknown }) => r.has,
    );
    const accept = new RegExp(rule.has[0].value);
    expect(accept.test('text/markdown')).toBe(true);
    expect(accept.test('text/html,application/xhtml+xml')).toBe(false);
    expect(rule.destination).toBe('/index.md');
  });
});
