import { Command, Component, UiSchema } from '@effect/ui';
import { Html, HtmlSubscription } from '@effect/ui/html';
import { Effect, Schema } from 'effect';

import { trackEvent } from '../lib/analytics.ts';
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogTitle,
} from './ui-elements.ts';

const Frame = Schema.Struct({
  url: Schema.String,
  pathname: Schema.String,
  alt: Schema.String,
});

const FramesLightboxMessage = UiSchema.TaggedEnum({
  ClickedClose: {},
  ClickedStep: { by: Schema.Number },
  ClickedDownload: {},
});

export const FramesLightboxEvents = UiSchema.TaggedEnum({
  RequestedClose: {},
  RequestedStep: { by: Schema.Number },
});

const DownloadFrame = Command.make(
  'DownloadFrame',
  { args: { url: Schema.String, pathname: Schema.String } },
  ({ url, pathname }) =>
    Effect.promise(async () => {
      trackEvent('frame-download', { frame: pathname });
      try {
        const blobUrl = URL.createObjectURL(
          await (await fetch(url, { mode: 'cors' })).blob(),
        );
        const a = document.createElement('a');
        a.download = pathname.split('/').pop() ?? 'frame.jpg';
        a.href = blobUrl;
        document.body.append(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(blobUrl);
      } catch {
        window.open(url, '_blank');
      }
      return Component.noop;
    }),
);

const control =
  'z-10 flex items-center justify-center border border-border text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground';

/** A full-screen viewer, controlled by the page: `index` is the open frame, null when closed. */
export const FramesLightbox = Html.component({
  name: 'FramesLightbox',
  props: Schema.Struct({
    images: Schema.Array(Frame),
    index: Schema.NullOr(Schema.Number),
  }),
  model: Schema.Null,
  message: FramesLightboxMessage,
  events: FramesLightboxEvents,
  restore: false,
}).make({
  init: () => null,
  update: {
    ClickedClose: ($) => $.emit(FramesLightboxEvents.RequestedClose()),
    ClickedStep: ($, { by }) =>
      $.emit(FramesLightboxEvents.RequestedStep({ by })),
    ClickedDownload: ($) => {
      const image =
        $.props.index === null ? undefined : $.props.images[$.props.index];
      return image === undefined
        ? $.model
        : $.run(
            DownloadFrame.make({ url: image.url, pathname: image.pathname }),
          );
    },
  },
  subscriptions: ({ props }) => [
    props.index !== null &&
      HtmlSubscription.onDocument('keydown', ({ key }) =>
        key === 'ArrowLeft'
          ? FramesLightboxMessage.ClickedStep({ by: -1 })
          : key === 'ArrowRight'
            ? FramesLightboxMessage.ClickedStep({ by: 1 })
            : undefined,
      ),
  ],
  view: (h) => {
    const { images, index } = h.props;
    const current = index === null ? undefined : images[index];
    const icon = (size: number, d: string) =>
      h.svg
        .attrs({
          width: String(size),
          height: String(size),
          viewBox: `0 0 ${size} ${size}`,
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '2',
        })
        .children(h.path.attr('d', d));
    return Dialog(h)
      .open(index !== null)
      .on('openchange', ({ value }) =>
        value ? undefined : FramesLightboxMessage.ClickedClose(),
      )
      .children(
        DialogBackdrop(h).attr('hidden', ''),
        DialogContent(h)
          .attr('hidden', '')
          .class('fixed inset-0 flex items-center justify-center')
          .children(
            DialogTitle(h).class('sr-only').children('Frames'),
            h.div
              .attr('aria-hidden', 'true')
              .class('absolute inset-0 bg-background/90')
              .on('click', FramesLightboxMessage.ClickedClose()),
            current !== undefined &&
              index !== null &&
              h.div.children(
                h.button
                  .attrs({ type: 'button', 'aria-label': 'Close' })
                  .class(control, 'absolute top-4 right-4 h-9 w-9')
                  .on('click', FramesLightboxMessage.ClickedClose())
                  .children(icon(14, 'M1 1l12 12M13 1L1 13')),
                h.button
                  .attrs({ type: 'button', 'aria-label': 'Previous' })
                  .class(control, 'absolute left-4 h-10 w-10')
                  .on('click', FramesLightboxMessage.ClickedStep({ by: -1 }))
                  .children(icon(16, 'M10 2L4 8l6 6')),
                h.button
                  .attrs({ type: 'button', 'aria-label': 'Next' })
                  .class(control, 'absolute right-4 h-10 w-10')
                  .on('click', FramesLightboxMessage.ClickedStep({ by: 1 }))
                  .children(icon(16, 'M6 2l6 6-6 6')),
                h.button
                  .attrs({ type: 'button', 'aria-label': 'Download' })
                  .class(
                    control,
                    'absolute right-4 bottom-4 h-9 gap-1.5 px-3 font-mono text-xs',
                  )
                  .on('click', FramesLightboxMessage.ClickedDownload())
                  .children(icon(12, 'M6 1v8M2 6l4 4 4-4M1 11h10'), 'download'),
                h.div
                  .class(
                    'absolute bottom-4 left-4 z-10 font-mono text-xs text-muted-foreground',
                  )
                  .children(
                    h.span.children(`${index + 1} / ${images.length}`),
                    current.alt !== ''
                      ? h.span
                          .class('ml-3 text-muted-foreground/70 italic')
                          .children(current.alt)
                      : null,
                  ),
                h.img
                  .attrs({ src: current.url, alt: current.alt })
                  .class('relative max-h-[90vh] max-w-[90vw] object-contain'),
              ),
          ),
      );
  },
});
