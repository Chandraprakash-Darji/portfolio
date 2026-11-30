import type { View } from '@effect/ui';
import type { Html } from '@effect/ui/html';

/** The wrapper of a lesson's rendered notes (interactions are added in phase 3). */
export const LessonNotes = <M>(
  h: Html.H<M>,
  children: View.Children<M, never>,
) => h.div.class('js-notes').children(children);
