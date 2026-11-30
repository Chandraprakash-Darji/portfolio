import { Command, Component, Subscription, UiSchema } from '@effect/ui';
import { Html, HtmlSubscription } from '@effect/ui/html';
import { Effect, Schema, Stream } from 'effect';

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
  alt: Schema.optional(Schema.String),
});

const FramesLightboxMessage = UiSchema.TaggedEnum({
  OpenedAt: { index: Schema.Number },
  Closed: {},
  Stepped: { by: Schema.Number },
  ClickedDownload: {},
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

export const FramesLightbox = Html.component({
  name: 'FramesLightbox',
  props: Schema.Struct({ images: Schema.Array(Frame) }),
  model: Schema.Struct({ open: Schema.Boolean, index: Schema.Number }),
  message: FramesLightboxMessage,
}).make({
  init: () => ({ open: false, index: 0 }),
  update: {
    OpenedAt: ($, { index }) => $.evolve({ open: true, index }),
    Closed: ($) => $.evolve({ open: false }),
    Stepped: ($, { by }) =>
      $.evolve({
        index:
          ($.model.index + by + $.props.images.length) % $.props.images.length,
      }),
    ClickedDownload: ($) => {
      const img = $.props.images[$.model.index];
      return img
        ? $.run(DownloadFrame.make({ url: img.url, pathname: img.pathname }))
        : $.model;
    },
  },
  subscriptions: ({ model, props }) => [
    // Frame buttons and the ?photoId= deep link ask for a frame by event / URL.
    HtmlSubscription.onCustomEvent('open-frames-lightbox', ({ detail }) =>
      typeof detail === 'number'
        ? FramesLightboxMessage.OpenedAt({ index: detail })
        : undefined,
    ),
    Subscription.make(
      'deep-link',
      Stream.suspend(() => {
        const id = Number(
          new URLSearchParams(location.search).get('photoId') ?? NaN,
        );
        return Number.isInteger(id)
          ? Stream.make(FramesLightboxMessage.OpenedAt({ index: id }))
          : Stream.empty;
      }),
    ),
    model.open &&
      props.images.length > 0 &&
      HtmlSubscription.onDocument('keydown', ({ key }) =>
        key === 'ArrowLeft'
          ? FramesLightboxMessage.Stepped({ by: -1 })
          : key === 'ArrowRight'
            ? FramesLightboxMessage.Stepped({ by: 1 })
            : undefined,
      ),
  ],
  view: (h, { open, index }) => {
    const { images } = h.props;
    const current = images[index];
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
      .open(open)
      .on('openchange', ({ value }) =>
        value ? undefined : FramesLightboxMessage.Closed(),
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
              .on('click', FramesLightboxMessage.Closed()),
            current &&
              h.div.children(
                h.button
                  .attrs({ type: 'button', 'aria-label': 'Close' })
                  .class(control, 'absolute right-4 top-4 h-9 w-9')
                  .on('click', FramesLightboxMessage.Closed())
                  .children(icon(14, 'M1 1l12 12M13 1L1 13')),
                h.button
                  .attrs({ type: 'button', 'aria-label': 'Previous' })
                  .class(control, 'absolute left-4 h-10 w-10')
                  .on('click', FramesLightboxMessage.Stepped({ by: -1 }))
                  .children(icon(16, 'M10 2L4 8l6 6')),
                h.button
                  .attrs({ type: 'button', 'aria-label': 'Next' })
                  .class(control, 'absolute right-4 h-10 w-10')
                  .on('click', FramesLightboxMessage.Stepped({ by: 1 }))
                  .children(icon(16, 'M6 2l6 6-6 6')),
                h.button
                  .attrs({ type: 'button', 'aria-label': 'Download' })
                  .class(
                    control,
                    'absolute bottom-4 right-4 h-9 gap-1.5 px-3 font-mono text-xs',
                  )
                  .on('click', FramesLightboxMessage.ClickedDownload())
                  .children(icon(12, 'M6 1v8M2 6l4 4 4-4M1 11h10'), 'download'),
                h.div
                  .class(
                    'absolute bottom-4 left-4 z-10 font-mono text-xs text-muted-foreground',
                  )
                  .children(
                    h.span.children(`${index + 1} / ${images.length}`),
                    current.alt
                      ? h.span
                          .class('ml-3 italic text-muted-foreground/70')
                          .children(current.alt)
                      : null,
                  ),
                h.img
                  .attrs({ src: current.url, alt: current.alt ?? '' })
                  .class('relative max-h-[90vh] max-w-[90vw] object-contain'),
              ),
          ),
      );
  },
});
