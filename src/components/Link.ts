import type { View } from '@effect/ui';
import type { Html } from '@effect/ui/html';

import { ArrowUpRight } from './icons.ts';

const isNewTab = (href: string) =>
  !href.startsWith('/') && !href.startsWith('#') && !href.startsWith('mailto:');

// The router treats every same-origin path as a page (its catch-all route is
// the 404), so a link to a file (rss.xml, post.md) opens in a new tab to
// bypass it.
const isFile = (href: string) =>
  /\.[a-z0-9]+$/i.test(href.split(/[?#]/)[0] ?? '');

/** An anchor that opens external URLs in a new tab, with the arrow marker. */
export const UnstyledLink = <M, C extends View.Input<M, any>>(
  h: Html.H<M>,
  options: {
    readonly href: string;
    readonly className?: string;
    readonly attrs?: Readonly<Record<string, string>>;
    readonly children: C;
  },
) => {
  const base = h.a.attrs({ href: options.href, ...options.attrs });
  if (!isNewTab(options.href)) {
    const link = base.class(options.className);
    return (
      isFile(options.href)
        ? link.attrs({ target: '_blank', rel: 'noopener' })
        : link
    ).children(options.children);
  }
  return base
    .attrs({ target: '_blank', rel: 'noopener noreferrer' })
    .class('cursor-newtab relative pr-2', options.className)
    .children(
      options.children,
      ' ',
      ArrowUpRight(
        h,
        'absolute top-0 right-2 inline-block h-3 w-3 translate-x-full text-primary',
      ),
    );
};

/** The link style of article prose: dotted underline, gradient text. */
export const CustomLink = <M, C extends View.Input<M, any>>(
  h: Html.H<M>,
  options: {
    readonly href: string;
    readonly attrs?: Readonly<Record<string, string>>;
    readonly children: C;
  },
) =>
  UnstyledLink(h, {
    href: options.href,
    ...(options.attrs === undefined ? {} : { attrs: options.attrs }),
    className:
      'animated-underline custom-link inline-flex items-center border-b border-dotted font-medium hover:border-black/0 focus:outline-none focus-visible:ring focus-visible:ring-primary/80',
    children: h.span
      .class(
        'bg-linear-to-tr from-primary/60 to-primary bg-clip-text text-transparent',
      )
      .children(options.children),
  });
