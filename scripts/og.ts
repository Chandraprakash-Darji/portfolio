// Open Graph images, one per page and post, rendered at build time with
// canvaskit (the generator astro-og-canvas used, vendored in og/vendor).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

import { lessons } from '../src/data/javascript-lessons.ts';
import { readContent } from '../src/lib/content/load.ts';
import { siteConfig } from '../src/site.config.ts';
import { generateOpenGraphImage } from './og/vendor/generateOpenGraphImage.js';

const here = import.meta.dirname;
const signature = `— ${siteConfig.author.name}`;

interface Page {
  readonly title: string;
  readonly description: string;
}

/** `og/<name>.webp` to what the image says. */
export const ogPages = (): ReadonlyMap<string, Page> => {
  const content = readContent();
  const pages = new Map<string, Page>([
    [
      'home',
      {
        title: 'Chandraprakash Darji',
        description:
          'Full-stack developer. I build things and write about them.',
      },
    ],
    [
      'writing',
      {
        title: 'Writing',
        description:
          'Notes on software, systems, and the craft of building things.',
      },
    ],
    [
      'snippet',
      { title: 'Snippets', description: 'Short code snippets I find useful.' },
    ],
    [
      'projects',
      {
        title: 'Projects',
        description: 'case studies — what i built and the decisions behind it',
      },
    ],
    [
      'about',
      {
        title: 'About',
        description:
          'Software systems designer. Architecture, DevOps & distributed systems.',
      },
    ],
    [
      'frames',
      {
        title: 'Frames',
        description: 'photos i capture. full quality, no recompression.',
      },
    ],
  ]);
  for (const entry of [...content.blog, ...content.snippets]) {
    if (!entry.frontmatter.published) continue;
    pages.set(`writing/${entry.slug}`, {
      title: entry.frontmatter.title,
      description: entry.frontmatter.description || signature,
    });
  }
  for (const entry of content.projects) {
    if (!entry.frontmatter.published) continue;
    pages.set(`projects/${entry.slug}`, {
      title: entry.frontmatter.title,
      description: entry.frontmatter.description || signature,
    });
  }
  pages.set('learn/javascript', {
    title: 'Learn JavaScript',
    description:
      'An interactive guide: runnable examples, 7 chapters, one idea at a time.',
  });
  for (const lesson of lessons) {
    pages.set(`learn/javascript/${lesson.slug}`, {
      title: `${lesson.number} ${lesson.title}`,
      description: `JS Recap · Chapter ${lesson.chapterNumber}: ${lesson.chapter.title}`,
    });
  }
  return pages;
};

export const writeOgImages = async (dist: string) => {
  const pages = ogPages();
  await Promise.all(
    [...pages].map(async ([name, page]) => {
      const image = await generateOpenGraphImage({
        format: 'WEBP',
        quality: 90,
        title: page.title,
        description: page.description,
        // Frame, dot grid and footer are baked into the background; the top label is the "logo".
        bgImage: {
          path: resolve(here, 'og/_images/background.png'),
          fit: 'cover',
        },
        padding: 80,
        logo: { path: resolve(here, 'og/_images/logo.png'), size: [212] },
        font: {
          title: {
            color: [250, 250, 250],
            size: 64,
            families: ['Geist'],
            weight: 'Medium',
            lineHeight: 1.1,
          },
          description: {
            color: [163, 163, 163],
            size: 26,
            families: ['Geist Mono'],
            weight: 'Normal',
            lineHeight: 1.4,
          },
        },
        fonts: [
          resolve(here, 'og/_fonts/geist-400.ttf'),
          resolve(here, 'og/_fonts/geist-500.ttf'),
          resolve(here, 'og/_fonts/geist-mono-400.ttf'),
        ],
      });
      const target = join(dist, 'og', `${name}.webp`);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(
        target,
        new Uint8Array(await new Response(image).arrayBuffer()),
      );
    }),
  );
  return pages.size;
};
