import { Route } from '@effect/ui';
import { Schema } from 'effect';

// Typed routes. Links are always printed with AppRoute.print(...).
export const AppRoute = Route.union({
  Home: Route.make('/'),
  About: Route.make('/about'),
  Contact: Route.make('/contact'),
  Privacy: Route.make('/privacy'),
  Frames: Route.make('/frames', {
    search: { photoId: Schema.optional(Schema.String) },
  }),
  Projects: Route.make('/projects'),
  Project: Route.make('/projects/:slug', { params: { slug: Schema.String } }),
  Writing: Route.make('/writing'),
  Post: Route.make('/writing/:slug', { params: { slug: Schema.String } }),
  Snippets: Route.make('/snippet'),
  Learn: Route.make('/learn/javascript'),
  Lesson: Route.make('/learn/javascript/:slug', {
    params: { slug: Schema.String },
  }),
  NotFound: Route.make('/*'),
});
export type AppRoute = typeof AppRoute.Type;
