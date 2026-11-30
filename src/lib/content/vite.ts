import type { Plugin } from 'vite';

import { CONTENT_DIR, readContent } from './load.ts';
import { prepareLesson } from './lessons.ts';
import { renderMarkdown } from './render.ts';
import type { Content, HNode, PostMeta, ProjectMeta } from './types.ts';

const META = 'virtual:content';
const BODIES = 'virtual:content-bodies';
const BODY = 'virtual:content-body/';

interface Built {
  readonly content: Content;
  /** `<kind>/<slug>` to its rendered document. */
  readonly bodies: ReadonlyMap<string, ReadonlyArray<HNode>>;
}

const words = (text: string) => text.split(/\s+/).length;

const build = async (): Promise<Built> => {
  const raw = readContent();
  const bodies = new Map<string, ReadonlyArray<HNode>>();

  const posts = (kind: 'blog' | 'snippets') =>
    Promise.all(
      raw[kind]
        .filter((entry) => entry.frontmatter.published)
        .map(async (entry): Promise<PostMeta> => {
          const { hast, headings } = await renderMarkdown(entry.body);
          bodies.set(`${kind}/${entry.slug}`, hast);
          const f = entry.frontmatter;
          return {
            kind,
            slug: entry.slug,
            title: f.title,
            ...(f.description === undefined
              ? {}
              : { description: f.description }),
            ...(f.image === undefined ? {} : { image: f.image }),
            ...(f.publishedAt === undefined
              ? {}
              : { publishedAt: f.publishedAt }),
            ...(f.updatedAt === undefined ? {} : { updatedAt: f.updatedAt }),
            categories: f.categories ?? [],
            readingTime: Math.max(1, Math.round(words(entry.body) / 200)),
            headings,
          };
        }),
    );

  const [blog, snippets] = await Promise.all([
    posts('blog'),
    posts('snippets'),
  ]);

  const projects = await Promise.all(
    raw.projects
      .filter((entry) => entry.frontmatter.published)
      .map(async (entry): Promise<ProjectMeta> => {
        const { hast } = await renderMarkdown(entry.body);
        bodies.set(`projects/${entry.slug}`, hast);
        const f = entry.frontmatter;
        return {
          slug: entry.slug,
          title: f.title,
          description: f.description,
          year: f.year,
          status: f.status,
          stack: f.stack,
          ...(f.repo === undefined ? {} : { repo: f.repo }),
          ...(f.live === undefined ? {} : { live: f.live }),
          featured: f.featured,
          ...(f.seoTitle === undefined ? {} : { seoTitle: f.seoTitle }),
          postSlugs: f.postSlugs,
        };
      }),
  );

  await Promise.all(
    raw.javascript.map(async (entry) => {
      const { hast } = await renderMarkdown(entry.body, prepareLesson);
      bodies.set(`javascript/${entry.slug}`, hast);
    }),
  );

  return {
    content: { blog, snippets, projects },
    bodies,
  };
};

/**
 * The content layer: validates src/content frontmatter, renders Markdown to
 * HTML trees at build time and serves them as virtual modules.
 *
 * `virtual:content` is the listing metadata, small enough for every page.
 * `virtual:content-bodies` maps `<kind>/<slug>` to a dynamic import of
 * `virtual:content-body/<kind>/<slug>`, one chunk per document.
 */
export const content = (): Plugin => {
  let built: Promise<Built> | undefined;
  const get = () => (built ??= build());

  return {
    name: 'portfolio-content',
    resolveId(source) {
      if (source === META || source === BODIES || source.startsWith(BODY)) {
        return `\0${source}`;
      }
      return undefined;
    },
    async load(id) {
      if (!id.startsWith('\0virtual:content')) return undefined;
      const { content: meta, bodies } = await get();
      if (id === `\0${META}`) {
        return `export const content = ${JSON.stringify(meta)}`;
      }
      if (id === `\0${BODIES}`) {
        const entries = [...bodies.keys()].map(
          (key) =>
            `${JSON.stringify(key)}: () => import(${JSON.stringify(BODY + key)})`,
        );
        return `export const bodies = {${entries.join(',\n')}}`;
      }
      const key = id.slice(`\0${BODY}`.length);
      const body = bodies.get(key);
      if (body === undefined) throw new Error(`No content document ${key}`);
      return `export default ${JSON.stringify(body)}`;
    },
    configureServer(server) {
      server.watcher.add(CONTENT_DIR);
      server.watcher.on('change', (file) => {
        if (!file.startsWith(CONTENT_DIR)) return;
        built = undefined;
        for (const environment of Object.values(server.environments)) {
          for (const [id] of environment.moduleGraph.idToModuleMap) {
            if (id.startsWith('\0virtual:content')) {
              const module = environment.moduleGraph.getModuleById(id);
              if (module !== undefined)
                environment.moduleGraph.invalidateModule(module);
            }
          }
        }
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
};
