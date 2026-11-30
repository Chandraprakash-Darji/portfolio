import type { View } from '@effect/ui';
import type { Html } from '@effect/ui/html';

import { ArrowLeft, ArrowRight } from './icons.ts';

/** The corner-and-dotted-edge frame of the TUI cards. */
export const TuiCard = <M, C extends View.Input<M, any>>(
  h: Html.H<M>,
  options: {
    readonly href: string;
    readonly ariaLabel: string;
    readonly className: string;
    readonly attrs?: Readonly<Record<string, string>>;
    readonly children: C;
  },
) =>
  h.a
    .attrs({
      href: options.href,
      'aria-label': options.ariaLabel,
      ...options.attrs,
    })
    .class('corner-card group focus-me relative', options.className)
    .children(
      [
        'corner tl',
        'corner tr',
        'corner bl',
        'corner br',
        'edge edge-top',
        'edge edge-bottom',
        'edge edge-left',
        'edge edge-right',
      ].map((name) => h.span.class(name).attr('aria-hidden', 'true')),
      options.children,
    );

export const TuiPageHeader = <M>(
  h: Html.H<M>,
  options: { readonly title: string; readonly description: string },
) =>
  h.section.children(
    h.div
      .class('pt-5')
      .children(
        h.a
          .class(
            'flex w-fit items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground',
          )
          .attrs({
            href: '/',
            'data-umami-event': 'nav-click',
            'data-umami-event-link': 'home',
          })
          .children(ArrowLeft(h), 'home'),
        h.h1
          .class('mt-6 text-2xl font-bold tracking-tight')
          .children(options.title),
        h.p
          .class(
            'mt-2 font-mono text-xs tracking-widest text-muted-foreground uppercase',
          )
          .children(options.description),
      ),
  );

export interface CardItem {
  readonly href: string;
  readonly slug: string;
  readonly collection: 'blog' | 'snippets' | 'projects';
  readonly title: string;
  readonly date: string;
  readonly categories: ReadonlyArray<string>;
  readonly description: string;
}

export const BlogCards = <M>(h: Html.H<M>, items: ReadonlyArray<CardItem>) =>
  h.div.class('flex flex-col gap-2').children(
    items.map((item) =>
      TuiCard(h, {
        href: item.href,
        ariaLabel: `Read ${item.title}`,
        className:
          'flex flex-col p-3 text-card-foreground transition-colors hover:bg-muted/30',
        attrs: {
          'data-umami-event': 'card-click',
          'data-umami-event-collection': item.collection,
          'data-umami-event-slug': item.slug,
        },
        children: h.div
          .class('flex items-center justify-between gap-4')
          .children(
            h.div
              .class('min-w-0')
              .children(
                item.categories.length > 0 &&
                  h.div
                    .class('mb-1 flex flex-wrap gap-1.5')
                    .children(
                      item.categories
                        .slice(0, 2)
                        .map((name) =>
                          h.span
                            .class(
                              'font-mono text-[10px] tracking-widest text-muted-foreground/60 uppercase',
                            )
                            .children(name),
                        ),
                    ),
                h.h3
                  .class(
                    'truncate text-sm leading-snug font-medium text-foreground',
                  )
                  .children(item.title),
                item.description !== '' &&
                  h.p
                    .class('mt-1 line-clamp-2 text-xs text-muted-foreground')
                    .children(item.description),
              ),
            h.div
              .class('flex shrink-0 items-center gap-3')
              .children(
                h.span
                  .class('font-mono text-[10px] text-muted-foreground/50')
                  .children(item.date),
                ArrowRight(
                  h,
                  'h-3 w-3 transition-transform group-hover:translate-x-0.5',
                ),
              ),
          ),
      }),
    ),
  );
