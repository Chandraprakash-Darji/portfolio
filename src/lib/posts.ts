import { content } from 'virtual:content';

import type { PostMeta, ProjectMeta } from './content/types.ts';

const byDateDesc = (a: PostMeta, b: PostMeta) =>
  (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '');

export const blogPosts = content.blog.toSorted(byDateDesc);
export const snippetPosts = content.snippets.toSorted(byDateDesc);
export const allPosts = [...content.blog, ...content.snippets];

export const projects = content.projects.toSorted(
  (a, b) =>
    Number(b.featured) - Number(a.featured) || b.year.localeCompare(a.year),
);

export const findPost = (slug: string): PostMeta | undefined =>
  allPosts.find((post) => post.slug === slug);

export const findProject = (slug: string): ProjectMeta | undefined =>
  projects.find((project) => project.slug === slug);

export const postHref = (post: PostMeta) => `/writing/${post.slug}`;

/** The newer post is `previous`, the older one `next`, within one collection. */
export const neighbors = (post: PostMeta) => {
  const list = post.kind === 'snippets' ? snippetPosts : blogPosts;
  const index = list.findIndex((item) => item.slug === post.slug);
  return {
    previous: index > 0 ? list[index - 1] : undefined,
    next: index >= 0 && index < list.length - 1 ? list[index + 1] : undefined,
  };
};

export const relatedPosts = (post: PostMeta) => {
  const mine = new Set(
    post.categories.flatMap((c) => (c.slug === undefined ? [] : [c.slug])),
  );
  return allPosts
    .filter(
      (other) =>
        other.slug !== post.slug &&
        other.categories.some((c) => c.slug !== undefined && mine.has(c.slug)),
    )
    .toSorted(byDateDesc)
    .slice(0, 2);
};

export const projectOf = (post: PostMeta) =>
  projects.find((project) => project.postSlugs.includes(post.slug));

export const formatPostDate = (value?: string) => {
  if (!value) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
  );
  const month = date.toLocaleString('en-US', { month: 'short' });
  return `${date.getDate()} ${month}, ${date.getFullYear()}`;
};

/** The body key `virtual:content-bodies` uses for a post. */
export const bodyKey = (post: PostMeta) => `${post.kind}/${post.slug}`;
