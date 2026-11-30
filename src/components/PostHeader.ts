import {
  Command,
  Component,
  Subscription,
  UiSchema,
  type View,
} from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Effect, Schema, Stream } from 'effect';

import { trackEvent } from '../lib/analytics.ts';
import { siteConfig } from '../site.config.ts';
import {
  backLink,
  buttonGroup,
  copyButton,
  neighborButton,
  outlineIconButton,
} from './button.ts';
import { Icon, type IconName } from './icons.ts';
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from './ui-elements.ts';

const Neighbor = Schema.NullOr(
  Schema.Struct({ slug: Schema.String, title: Schema.String }),
);

const PostHeaderMessage = UiSchema.TaggedEnum({
  ClickedCopy: {},
  CompletedCopy: { ok: Schema.Boolean },
  ResetCopy: {},
  SelectedShare: { value: Schema.String },
  DetectedNativeShare: {},
});

const cache = new Map<string, string>();

const CopyPage = Command.make(
  'CopyPage',
  { args: { path: Schema.String } },
  ({ path }) =>
    Effect.promise(async () => {
      try {
        let content = cache.get(path);
        if (content === undefined) {
          content = await (await fetch(path)).text();
          cache.set(path, content);
        }
        await navigator.clipboard.writeText(content);
        trackEvent('post-copy', { title: path });
        return true;
      } catch {
        return false;
      }
    }).pipe(Effect.map((ok) => PostHeaderMessage.CompletedCopy({ ok }))),
);

const ResetTimer = Command.make('ResetTimer', {}, () =>
  Effect.sleep('1500 millis').pipe(Effect.as(PostHeaderMessage.ResetCopy())),
);

const Share = Command.make(
  'Share',
  { args: { value: Schema.String, title: Schema.String, url: Schema.String } },
  ({ value, title, url }) =>
    Effect.promise(async () => {
      if (value === 'copy-link') {
        await navigator.clipboard.writeText(url).then(
          async () => (await import('./toast.ts')).toast('Link copied'),
          () => {},
        );
        trackEvent('post-share', { method: 'copy-link' });
      } else if (value === 'native') {
        trackEvent('post-share', { method: 'native' });
        await navigator.share({ title, url }).catch(() => {});
      }
    }).pipe(Effect.as(Component.noop)),
);

const itemClass =
  'flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors whitespace-nowrap outline-none data-[highlighted]:bg-muted data-[highlighted]:text-foreground';

const enc = (o: Record<string, string>) => new URLSearchParams(o).toString();

export const PostHeader = Html.component({
  name: 'PostHeader',
  props: Schema.Struct({
    markdownPath: Schema.String,
    githubUrl: Schema.String,
    postPath: Schema.String,
    postTitle: Schema.String,
    backHref: Schema.String,
    backLabel: Schema.String,
    previous: Neighbor,
    next: Neighbor,
  }),
  model: Schema.Struct({
    copy: Schema.Literals(['idle', 'loading', 'done', 'error']),
    canShare: Schema.Boolean,
  }),
  message: PostHeaderMessage,
  restore: false,
}).make({
  init: () => ({ copy: 'idle' as const, canShare: false }),
  update: {
    ClickedCopy: ($) =>
      $.model.copy !== 'idle'
        ? $.model
        : $.evolve({ copy: 'loading' as const }).run(
            CopyPage.make({ path: $.props.markdownPath }),
          ),
    CompletedCopy: ($, { ok }) =>
      $.evolve({ copy: ok ? ('done' as const) : ('error' as const) }).run(
        ResetTimer.make(),
      ),
    ResetCopy: ($) => $.evolve({ copy: 'idle' as const }),
    SelectedShare: ($, { value }) =>
      $.run(
        Share.make({
          value,
          title: $.props.postTitle,
          url: `${siteConfig.url}${$.props.postPath}`,
        }),
      ),
    DetectedNativeShare: ($) => $.evolve({ canShare: true }),
  },
  subscriptions: ({ model }) => [
    !model.canShare &&
      Subscription.make(
        'native-share',
        Stream.suspend(() =>
          'share' in navigator
            ? Stream.make(PostHeaderMessage.DetectedNativeShare())
            : Stream.empty,
        ),
      ),
  ],
  view: (h, { copy, canShare }) => {
    const p = h.props;
    const mdUrl = `${siteConfig.url}${p.markdownPath}`;
    const q = `Read ${mdUrl}, I want to ask questions about it.`;
    const options: ReadonlyArray<{
      title: string;
      href: string;
      icon: IconName;
    }> = [
      { title: 'View as Markdown', href: mdUrl, icon: 'markdown' },
      { title: 'Open in GitHub', href: p.githubUrl, icon: 'github' },
      {
        title: 'Open in ChatGPT',
        href: `https://chatgpt.com/?${enc({ hints: 'search', q })}`,
        icon: 'openai',
      },
      {
        title: 'Open in Claude',
        href: `https://claude.ai/new?${enc({ q })}`,
        icon: 'claude',
      },
      {
        title: 'Open in Cursor',
        href: `https://cursor.com/link/prompt?${enc({ text: q })}`,
        icon: 'cursor',
      },
      {
        title: 'Open in Grok',
        href: `https://grok.com/?${enc({ q })}`,
        icon: 'grok',
      },
      {
        title: 'Open in Scira AI',
        href: `https://scira.ai/?${enc({ q })}`,
        icon: 'scira',
      },
    ];
    const postUrl = encodeURIComponent(`${siteConfig.url}${p.postPath}`);
    const external = (href: string) => ({
      href,
      target: '_blank',
      rel: 'noopener noreferrer',
    });

    const menu = (
      label: string,
      icon: IconName,
      iconClass: string,
      items: ReadonlyArray<View.Content<typeof PostHeaderMessage.Type, never>>,
    ) =>
      Menu(h)
        .on('action', ({ value }) => PostHeaderMessage.SelectedShare({ value }))
        .children(
          MenuTrigger(h).children(
            h.button
              .attrs({ type: 'button', 'aria-label': label })
              .class(outlineIconButton)
              .children(Icon(h, icon, iconClass)),
          ),
          MenuContent(h)
            .attr('align', 'end')
            .children(...items),
        );

    const neighbor = (
      n: typeof p.previous,
      dir: 'prev' | 'next',
      label: string,
    ) =>
      n &&
      Tooltip(h).children(
        TooltipTrigger(h).children(
          h.a
            .attrs({
              href: `/writing/${n.slug}`,
              'aria-label': label,
              'data-umami-event': 'post-nav',
              'data-umami-event-direction': dir,
            })
            .class(neighborButton)
            .children(Icon(h, dir === 'prev' ? 'arrowLeft' : 'arrowRight')),
        ),
        TooltipContent(h).attr('side', 'bottom').children(label),
      );

    const linkItem = (
      href: string,
      label: string,
      icon: IconName,
      umami: Record<string, string>,
    ) =>
      MenuItem(h)
        .attr('as-child', '')
        .children(
          h.a
            .attrs({ ...external(href), ...umami })
            .class(itemClass)
            .children(Icon(h, icon), label),
        );

    return h.div
      .class(
        'flex items-center justify-between border-b border-border py-2 pl-1',
      )
      .children(
        h.a
          .attrs({
            href: p.backHref,
            'data-umami-event': 'post-nav',
            'data-umami-event-direction': 'back',
          })
          .class(backLink)
          .children(Icon(h, 'arrowLeft'), p.backLabel),
        h.div.class('flex items-center gap-2').children(
          h.div
            .attr('role', 'group')
            .class(buttonGroup)
            .children(
              h.button
                .attr('type', 'button')
                .disabled(copy === 'loading')
                .on('click', PostHeaderMessage.ClickedCopy())
                .class(copyButton)
                .children(
                  Icon(
                    h,
                    copy === 'done'
                      ? 'check'
                      : copy === 'error'
                        ? 'close'
                        : 'copy',
                  ),
                  h.span.class('max-[28rem]:hidden').children('Copy Page'),
                ),
              h.div.class('relative').children(
                menu(
                  'View Options',
                  'chevronDown',
                  'mt-0.5 size-4',
                  options.map(({ title, href, icon }) =>
                    linkItem(href, title, icon, {
                      'data-umami-event': 'post-view-option',
                      'data-umami-event-name': title.split(' ')[0] ?? title,
                    }),
                  ),
                ),
              ),
            ),
          h.div.class('relative').children(
            menu('Share', 'share', 'size-3.5', [
              MenuItem(h)
                .attr('value', 'copy-link')
                .class(itemClass)
                .children(Icon(h, 'link'), 'Copy link'),
              linkItem(
                `https://x.com/intent/tweet?url=${postUrl}`,
                'Share on X',
                'x',
                {
                  'data-umami-event': 'post-share',
                  'data-umami-event-method': 'x',
                },
              ),
              linkItem(
                `https://www.linkedin.com/sharing/share-offsite?url=${postUrl}`,
                'Share on LinkedIn',
                'linkedin',
                {
                  'data-umami-event': 'post-share',
                  'data-umami-event-method': 'linkedin',
                },
              ),
              ...(canShare
                ? [
                    MenuItem(h)
                      .attr('value', 'native')
                      .class(itemClass)
                      .children(Icon(h, 'ellipsis'), 'Other app'),
                  ]
                : []),
            ]),
          ),
          neighbor(p.previous, 'prev', 'Previous Post'),
          neighbor(p.next, 'next', 'Next Post'),
        ),
      );
  },
});
