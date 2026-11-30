import { lessons } from '../data/javascript-lessons.ts';
import { AppRoute } from '../routes.ts';
import { bodyKey, findPost, findProject } from './posts.ts';

/** The content document a route draws, if any (`blog/<slug>`, `projects/<slug>`...). */
export const bodyKeyOf = (route: AppRoute): string | undefined => {
  switch (route._tag) {
    case 'Post': {
      const post = findPost(route.params.slug);
      return post === undefined ? undefined : bodyKey(post);
    }
    case 'Project':
      return findProject(route.params.slug) === undefined
        ? undefined
        : `projects/${route.params.slug}`;
    case 'Lesson':
      return lessons.some((l) => l.slug === route.params.slug)
        ? `javascript/${route.params.slug}`
        : undefined;
    default:
      return undefined;
  }
};

/** Whether a route points at something that exists: unknown slugs are 404s. */
export const routeExists = (route: AppRoute): boolean =>
  route._tag === 'NotFound'
    ? false
    : route._tag === 'Post' ||
        route._tag === 'Project' ||
        route._tag === 'Lesson'
      ? bodyKeyOf(route) !== undefined
      : true;
