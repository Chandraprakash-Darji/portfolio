import { Html } from '@effect/ui/html';
import { Schema } from 'effect';

import {
  BlogCards,
  type CardItem,
  TuiPageHeader,
} from '../components/Cards.ts';
import {
  blogPosts,
  formatPostDate,
  postHref,
  projects,
  snippetPosts,
} from '../lib/posts.ts';
import type { PostMeta } from '../lib/content/types.ts';
import { ogImage, pageHead } from '../lib/seo.ts';

const postCards = (
  posts: ReadonlyArray<PostMeta>,
  collection: 'blog' | 'snippets',
): ReadonlyArray<CardItem> =>
  posts.map((post) => ({
    href: postHref(post),
    slug: post.slug,
    collection,
    title: post.title,
    date: formatPostDate(post.publishedAt),
    categories: post.categories.map((c) => c.name),
    description: '',
  }));

const listPage = (options: {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly path: string;
  readonly og: string;
  readonly heading: string;
  readonly subheading: string;
  readonly items: () => ReadonlyArray<CardItem>;
}) =>
  Html.component({
    name: options.name,
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    head: () =>
      pageHead({
        title: options.title,
        description: options.description,
        path: options.path,
        image: ogImage(options.og),
      }),
    view: (h) =>
      h.div
        .class('layout tui-home space-y-10 py-16')
        .children(
          TuiPageHeader(h, {
            title: options.heading,
            description: options.subheading,
          }),
          BlogCards(h, options.items()),
        ),
  });

export const WritingPage = listPage({
  name: 'WritingPage',
  title: 'Writing on TypeScript, backends and DevOps | Chandraprakash Darji',
  description:
    'posts on typescript and go backends, kubernetes, terraform, queues and ci costs, from projects i shipped.',
  path: '/writing',
  og: 'writing',
  heading: 'Writing',
  subheading: 'notes on software, systems, and the craft of building things',
  items: () => postCards(blogPosts, 'blog'),
});

export const SnippetsPage = listPage({
  name: 'SnippetsPage',
  title: 'Code snippets | Chandraprakash Darji',
  description:
    'short css and vim snippets i reuse, each small enough to copy into a project.',
  path: '/snippet',
  og: 'snippet',
  heading: 'Snippets',
  subheading: 'short code snippets i find useful',
  items: () => postCards(snippetPosts, 'snippets'),
});

export const ProjectsPage = listPage({
  name: 'ProjectsPage',
  title: 'Projects and case studies | Chandraprakash Darji',
  description:
    'open-source projects by chandraprakash darji, including brick, a typescript backend framework for bun, and the decisions behind each one.',
  path: '/projects',
  og: 'projects',
  heading: 'Projects',
  subheading: 'case studies — what i built and the decisions behind it',
  items: () =>
    projects.map((project) => ({
      href: `/projects/${project.slug}`,
      slug: project.slug,
      collection: 'projects' as const,
      title: project.title,
      date: project.year,
      categories: [],
      description: project.description,
    })),
});
