import { Component } from '@effect/ui';

import { bodyKeyOf } from '../lib/routes-content.ts';
import type { AppRoute } from '../routes.ts';

// Pages that most visits never open, each in a chunk of its own. The import()
// is the only reference to the page's module.
export const FramesPage = Component.lazy('FramesPage', () =>
  import('./FramesPage.ts').then((m) => m.FramesPage),
);
export const LearnPage = Component.lazy('LearnPage', () =>
  import('./LearnPage.ts').then((m) => m.LearnPage),
);
export const LessonPage = Component.lazy('LessonPage', () =>
  import('./LessonPage.ts').then((m) => m.LessonPage),
);
export const PostPage = Component.lazy('PostPage', () =>
  import('./PostPage.ts').then((m) => m.PostPage),
);
export const ProjectPage = Component.lazy('ProjectPage', () =>
  import('./ProjectPage.ts').then((m) => m.ProjectPage),
);

/**
 * Loads a route's chunks ahead of hydration: a lazy component would otherwise
 * be replaced by its fallback until the chunk arrives, wiping the server's nodes.
 */
export const preloadRoute = async (route: AppRoute): Promise<void> => {
  const key = bodyKeyOf(route);
  await Promise.all([
    (() => {
      switch (route._tag) {
        case 'Frames':
          return FramesPage.preload();
        case 'Learn':
          return LearnPage.preload();
        case 'Lesson':
          return LessonPage.preload();
        case 'Post':
          return PostPage.preload();
        case 'Project':
          return ProjectPage.preload();
        default:
          return undefined;
      }
    })(),
    key === undefined
      ? undefined
      : import('../components/ContentBody.ts').then((m) => m.preloadBody(key)),
  ]);
};
