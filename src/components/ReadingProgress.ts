import { Subscription, UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Schema, Stream } from 'effect';

const ReadingProgressMessage = UiSchema.TaggedEnum({
  Scrolled: { completion: Schema.Number },
});

const completion = () => {
  const scrollHeight = document.body.scrollHeight - window.innerHeight;
  return scrollHeight
    ? Number((window.scrollY / scrollHeight).toFixed(2)) * 100
    : 0;
};

export const ReadingProgress = Html.component({
  name: 'ReadingProgress',
  model: Schema.Struct({ completion: Schema.Number }),
  message: ReadingProgressMessage,
}).make({
  init: () => ({ completion: 0 }),
  update: { Scrolled: ($, { completion }) => $.evolve({ completion }) },
  subscriptions: () => [
    Subscription.make(
      'scroll',
      Stream.suspend(() => Stream.fromEventListener(window, 'scroll')).pipe(
        Stream.map(() =>
          ReadingProgressMessage.Scrolled({ completion: completion() }),
        ),
      ),
    ),
  ],
  view: (h, model) =>
    h.div
      .class('sticky top-0 z-50 h-1 w-full bg-primary/80')
      .style({ transform: `translateX(${model.completion - 100}%)` }),
});
