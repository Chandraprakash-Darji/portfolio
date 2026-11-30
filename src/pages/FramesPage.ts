import { Subscription, UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Schema, Stream } from 'effect';

import { FramesLightbox } from '../components/FramesLightbox.ts';
import { frames } from '../data/frames.ts';
import { ogImage, pageHead } from '../lib/seo.ts';
import { siteConfig } from '../site.config.ts';

const FramesMessage = UiSchema.TaggedEnum({
  ClickedFrame: { index: Schema.Number },
  OpenedFromLink: { index: Schema.Number },
  ClosedLightbox: {},
  SteppedLightbox: { by: Schema.Number },
});

const images = frames.map(({ url, pathname, alt }) => ({ url, pathname, alt }));

/** `?photoId=3` opens the lightbox on frame 3. */
const deepLink = (photoId: string | undefined) => {
  const index = Number(photoId ?? NaN);
  return Number.isInteger(index) && index >= 0 && index < frames.length
    ? index
    : null;
};

export const FramesPage = Html.component({
  name: 'FramesPage',
  props: Schema.Struct({ photoId: Schema.UndefinedOr(Schema.String) }),
  model: Schema.Struct({ open: Schema.NullOr(Schema.Number) }),
  message: FramesMessage,
  restore: false,
}).make({
  init: () => ({ open: null }),
  update: {
    ClickedFrame: ($, { index }) => $.evolve({ open: index }),
    OpenedFromLink: ($, { index }) => $.evolve({ open: index }),
    ClosedLightbox: ($) => $.evolve({ open: null }),
    SteppedLightbox: ($, { by }) =>
      $.evolve({
        open: (open) =>
          open === null ? null : (open + by + frames.length) % frames.length,
      }),
  },
  // The page is prerendered without a search, so the link is read in the browser.
  subscriptions: ({ props }) => [
    Subscription.make('deep-link', props.photoId ?? '', () => {
      const index = deepLink(props.photoId);
      return index === null
        ? Stream.empty
        : Stream.make(FramesMessage.OpenedFromLink({ index }));
    }),
  ],
  head: () =>
    pageHead({
      title: `Frames, photos by ${siteConfig.author.name}`,
      description: 'photos i capture. full quality, no recompression.',
      path: '/frames',
      image: ogImage('frames'),
    }),
  view: (h, { open }) =>
    h.div.class('layout py-20').children(
      h.div
        .class('mb-4 flex items-center justify-between')
        .children(
          h.span
            .class(
              'font-mono text-xs tracking-widest text-muted-foreground uppercase',
            )
            .children('Frames'),
          h.span
            .class('font-mono text-xs text-muted-foreground')
            .children(
              `${frames.length} frame${frames.length === 1 ? '' : 's'}`,
            ),
        ),
      frames.length === 0
        ? h.p
            .class('font-mono text-sm text-muted-foreground')
            .children('no frames yet. upload some to vercel blob.')
        : h.div
            .class(
              'columns-1 gap-4 sm:columns-2 lg:columns-3 [&>button]:mb-4 [&>button]:block',
            )
            .children(
              frames.map((img, i) =>
                h.button
                  .key(img.pathname)
                  .class(
                    'w-full break-inside-avoid border border-border bg-cover bg-center bg-no-repeat text-left transition-colors hover:border-foreground/30',
                  )
                  .attrs({
                    type: 'button',
                    'data-umami-event': 'frame-open',
                    'data-umami-event-frame': img.pathname,
                  })
                  .style({ backgroundImage: `url(${img.blurDataUrl})` })
                  .on('click', FramesMessage.ClickedFrame({ index: i }))
                  .children(
                    h.img.class('block h-auto w-full').attrs({
                      src: img.gridUrl,
                      alt: img.alt,
                      width: String(img.gridWidth),
                      height: String(img.gridHeight),
                      loading: 'lazy',
                      decoding: 'async',
                    }),
                  ),
              ),
            ),
      FramesLightbox(h, {
        props: { images, index: open },
        onEmit: {
          RequestedClose: () => FramesMessage.ClosedLightbox(),
          RequestedStep: ({ by }) => FramesMessage.SteppedLightbox({ by }),
        },
      }),
    ),
});
