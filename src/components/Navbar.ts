import { Command, Component, UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Effect, Schema } from 'effect';

import { navLinks } from '../constant.ts';
import { ThemeProvider } from './ThemeProvider.ts';

const NavbarMessage = UiSchema.TaggedEnum({
  ClickedMenuToggle: {},
  ClickedThemeToggle: {},
  ClickedSearch: {},
});

const OpenCommandBar = Command.make('OpenCommandBar', {}, () =>
  Effect.sync(() => {
    document.dispatchEvent(new CustomEvent('open-command-bar'));
    return Component.noop;
  }),
);

export const Navbar = Html.component({
  name: 'Navbar',
  props: Schema.Struct({ wide: Schema.Boolean }),
  model: Schema.Struct({ menuOpen: Schema.Boolean }),
  message: NavbarMessage,
  reads: { theme: ThemeProvider },
  restore: false,
}).make({
  init: () => ({ menuOpen: false }),
  update: {
    ClickedMenuToggle: ($) => $.evolve({ menuOpen: (open) => !open }),
    ClickedThemeToggle: ($) => $.send(ThemeProvider, { _tag: 'ToggledTheme' }),
    ClickedSearch: ($) => $.run(OpenCommandBar.make()),
  },
  view: (h, model) => {
    const dark = h.reads.theme.theme === 'dark';
    const label = dark ? 'Switch to light theme' : 'Switch to dark theme';
    return h.nav
      .class(
        'relative flex items-center gap-4 py-3',
        h.props.wide ? 'guide-navbar' : 'layout',
      )
      .attr('aria-label', 'Primary navigation')
      .children(
        h.div
          .class('relative mx-auto w-full', !h.props.wide && 'max-w-3xl')
          .children(
            h.button
              .class(
                'menu-toggle relative z-30 mt-0 -ml-1 flex h-8 w-8 cursor-pointer items-center justify-center md:hidden',
                model.menuOpen && 'is-active',
              )
              .attrs({
                type: 'button',
                'aria-label': model.menuOpen ? 'Close Menu' : 'Open Menu',
                'aria-expanded': model.menuOpen ? 'true' : 'false',
                'aria-controls': 'menu-items',
              })
              .on('click', NavbarMessage.ClickedMenuToggle())
              .children(
                h.span.class('menu-toggle-icon relative h-px w-4 bg-current'),
              ),
            h.ul
              .class(
                'menu hidden gap-6 sm:flex max-md:absolute max-md:-top-2.5 max-md:-left-2.5 max-md:z-20 max-md:w-[calc(100%+1.25rem)] max-md:flex-col max-md:gap-1 max-md:border max-md:border-border max-md:bg-background max-md:px-3 max-md:pt-16 max-md:pb-10',
                model.menuOpen && 'is-visible',
              )
              .attr('id', 'menu-items')
              .children(
                navLinks.map((link) =>
                  h.li.class('py-1').children(
                    h.a
                      .class(
                        'font-mono text-xs text-muted-foreground transition-colors hover:text-foreground max-md:text-sm',
                      )
                      .attrs({
                        href: link.href,
                        'data-umami-event': 'nav-click',
                        'data-umami-event-link': link.name,
                      })
                      .children(link.name),
                  ),
                ),
              ),
          ),
        h.div
          .class('absolute top-4 right-0 z-10 flex items-center gap-2')
          .children(
            h.button
              .class(
                'flex items-center gap-2 border border-border px-2 py-1 font-mono text-xs leading-none text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground',
              )
              .attrs({
                id: 'command-bar-trigger',
                type: 'button',
                'aria-label': 'Search',
              })
              .on('click', NavbarMessage.ClickedSearch())
              .children(
                'search ',
                h.kbd
                  .class('ml-0 hidden w-auto px-1 leading-none sm:inline-flex')
                  .children('⌘K'),
              ),
            h.button
              .class(
                'h-4 w-4 shrink-0 rounded-full border-2 border-muted-foreground bg-foreground transition-transform hover:scale-110',
              )
              .attrs({
                id: 'theme-toggle',
                type: 'button',
                'aria-label': label,
                title: label,
              })
              .on('click', NavbarMessage.ClickedThemeToggle()),
          ),
      );
  },
});
