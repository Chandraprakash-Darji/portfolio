import type { Html } from '@effect/ui/html';

import { brand, stroke } from './icon-data.ts';

type Paint = 'stroke' | 'fill';

const svg = <M>(h: Html.H<M>, className: string, paint: Paint) =>
  h.svg.class(className).attrs(
    paint === 'stroke'
      ? {
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '2',
          'aria-hidden': 'true',
        }
      : { viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': 'true' },
  );

export const ArrowRight = <M>(h: Html.H<M>, className = 'h-3 w-3') =>
  svg(h, className, 'stroke').children(
    h.path.attr('d', 'M5 12h14m-7-7 7 7-7 7'),
  );
export const ArrowLeft = <M>(h: Html.H<M>, className = 'h-3 w-3') =>
  svg(h, className, 'stroke').children(
    h.path.attr('d', 'M19 12H5m7-7-7 7 7 7'),
  );
export const ArrowUpRight = <M>(h: Html.H<M>, className = 'h-3 w-3') =>
  svg(h, className, 'stroke').children(
    h.path.attr('d', 'M7 17 17 7M7 7h10v10'),
  );
export const Calendar = <M>(h: Html.H<M>, className = 'h-3 w-3') =>
  svg(h, className, 'stroke').children(
    h.rect.attrs({ x: '3', y: '4', width: '18', height: '18', rx: '2' }),
    h.path.attr('d', 'M16 2v4M8 2v4M3 10h18'),
  );
export const Clock = <M>(h: Html.H<M>, className = 'h-3 w-3') =>
  svg(h, className, 'stroke').children(
    h.circle.attrs({ cx: '12', cy: '12', r: '10' }),
    h.path.attr('d', 'M12 6v6l4 2'),
  );
export const Pencil = <M>(h: Html.H<M>, className = 'h-3.5 w-3.5') =>
  svg(h, className, 'stroke').children(
    h.path.attr(
      'd',
      'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7',
    ),
    h.path.attr('d', 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z'),
  );
export const Code = <M>(h: Html.H<M>, className = 'h-3.5 w-3.5') =>
  svg(h, className, 'stroke').children(
    h.polyline.attr('points', '16 18 22 12 16 6'),
    h.polyline.attr('points', '8 6 2 12 8 18'),
  );
export const ExternalLink = <M>(h: Html.H<M>, className = 'h-3.5 w-3.5') =>
  svg(h, className, 'stroke').children(
    h.path.attr(
      'd',
      'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6',
    ),
    h.polyline.attr('points', '15 3 21 3 21 9'),
    h.line.attrs({ x1: '10', y1: '14', x2: '21', y2: '3' }),
  );

const paths = {
  github:
    'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  twitter:
    'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  mail: 'M1.5 8.67v8.58a3 3 0 003 3h15a3 3 0 003-3V8.67l-8.928 5.493a3 3 0 01-3.144 0L1.5 8.67z M22.5 6.908V6.75a3 3 0 00-3-3h-15a3 3 0 00-3 3v.158l9.714 5.978a1.5 1.5 0 001.572 0L22.5 6.908z',
} as const;

export type BrandIcon = keyof typeof paths;

export const Brand = <M>(
  h: Html.H<M>,
  name: BrandIcon,
  className = 'h-4 w-4',
) => svg(h, className, 'fill').children(h.path.attr('d', paths[name]));

export type IconName = keyof typeof stroke | keyof typeof brand;

/** An icon from icon-data.ts: brand glyphs are filled, the rest are 24px strokes. */
export const Icon = <M>(h: Html.H<M>, name: IconName, size = 'size-3.5') => {
  const base = h.svg
    .attr('viewBox', '0 0 24 24')
    .attr('aria-hidden', 'true')
    .class(size);
  const glyph = brand[name];
  if (glyph !== undefined) {
    return base
      .attr('fill', 'currentColor')
      .children(
        glyph.map(({ d, evenodd }) =>
          h.path.attrs(
            evenodd
              ? { d, 'fill-rule': 'evenodd', 'clip-rule': 'evenodd' }
              : { d },
          ),
        ),
      );
  }
  return base
    .attrs({
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    })
    .children(
      (stroke[name] ?? []).map(([tag, attrs]) =>
        (
          h as unknown as Record<
            string,
            { attrs(a: Record<string, string>): never }
          >
        )[tag]!.attrs(attrs),
      ),
    );
};
