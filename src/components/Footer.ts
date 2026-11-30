import type { View } from '@effect/ui';
import type { Html } from '@effect/ui/html';

import { footerLinks, social } from '../constant.ts';
import { Brand } from './icons.ts';
import { UnstyledLink } from './Link.ts';

const linkClass =
  'rounded px-1.5 py-0.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground';

/** The site footer; `lead` fills the slot before the social icons. */
export const Footer = <M, C extends View.Input<M, any>>(
  h: Html.H<M>,
  options: { readonly wide: boolean; readonly lead?: C },
) =>
  h.footer
    .class(
      'mt-20 flex flex-wrap items-center justify-between gap-4 border-t py-6',
      options.wide ? 'guide-footer' : 'layout',
    )
    .attr('id', 'sec-contact')
    .children(
      options.lead,
      h.div.class('flex items-center gap-5').children(
        social.map((item) =>
          UnstyledLink(h, {
            href: item.url,
            className:
              'text-muted-foreground transition-colors hover:text-foreground',
            attrs: {
              'aria-label': item.name,
              'data-umami-event': 'social-click',
              'data-umami-event-name': item.name,
            },
            children: Brand(h, item.icon),
          }),
        ),
      ),
      h.div.class('flex items-center gap-4').children(
        footerLinks.map((link) =>
          UnstyledLink(h, {
            href: link.href,
            className: linkClass,
            attrs: {
              'data-umami-event': 'footer-link',
              'data-umami-event-name': link.name,
            },
            children: link.name,
          }),
        ),
        UnstyledLink(h, {
          href: '/rss.xml',
          className: linkClass,
          attrs: {
            'aria-label': 'RSS feed',
            'data-umami-event': 'footer-link',
            'data-umami-event-name': 'rss',
          },
          children: 'rss',
        }),
      ),
    );
