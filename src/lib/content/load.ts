import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { Schema } from 'effect';
import { parse } from 'yaml';

import { PostFrontmatter, ProjectFrontmatter } from './schema.ts';

export const CONTENT_DIR = resolve(import.meta.dirname, '../../content');

export interface RawEntry<F> {
  readonly slug: string;
  readonly file: string;
  readonly frontmatter: F;
  /** The Markdown after the frontmatter. */
  readonly body: string;
}

const split = (source: string) => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (match === null) return { data: {}, body: source };
  return {
    data: (parse(match[1] ?? '') ?? {}) as unknown,
    body: source.slice(match[0].length),
  };
};

const read = <F>(
  dir: string,
  extension: string,
  decode: ((data: unknown) => F) | undefined,
): ReadonlyArray<RawEntry<F>> =>
  readdirSync(join(CONTENT_DIR, dir))
    .filter((name) => name.endsWith(extension))
    .toSorted()
    .map((name) => {
      const file = join(CONTENT_DIR, dir, name);
      const { data, body } = split(readFileSync(file, 'utf8'));
      try {
        return {
          slug: name.slice(0, -extension.length),
          file,
          frontmatter: decode === undefined ? (data as F) : decode(data),
          body,
        };
      } catch (error) {
        throw new Error(`Invalid frontmatter in ${file}: ${String(error)}`, {
          cause: error,
        });
      }
    });

export interface RawContent {
  readonly blog: ReadonlyArray<RawEntry<PostFrontmatter>>;
  readonly snippets: ReadonlyArray<RawEntry<PostFrontmatter>>;
  readonly projects: ReadonlyArray<RawEntry<ProjectFrontmatter>>;
  readonly javascript: ReadonlyArray<RawEntry<unknown>>;
}

const post = Schema.decodeUnknownSync(PostFrontmatter);
const project = Schema.decodeUnknownSync(ProjectFrontmatter);

/** Reads and validates every Markdown source under src/content. */
export const readContent = (): RawContent => ({
  blog: read('blog', '.mdx', post),
  snippets: read('snippets', '.mdx', post),
  projects: read('projects', '.mdx', project),
  javascript: read('javascript', '.md', undefined),
});

export const readDesignMarkdown = () =>
  readFileSync(join(CONTENT_DIR, 'design.md'), 'utf8');
