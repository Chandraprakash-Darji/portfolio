import { Head } from '@effect/ui';
import { HtmlHead } from '@effect/ui/html';

import learnCss from '../styles/learn.css?url';
import { siteConfig } from '../site.config.ts';

/** The Learn pages' stylesheet: linked by them alone, so other pages don't download it. */
export const learnStyles = HtmlHead.link({ rel: 'stylesheet', href: learnCss });

/** `/og/<name>.webp`, generated at build time by scripts/og.ts. */
export const ogImage = (name: string) => `${siteConfig.url}/og/${name}.webp`;

/**
 * Per-page head entries. Static tags (icons, fonts, analytics, twitter card)
 * live in index.html; everything that varies by page comes from here and is
 * prerendered into each page's HTML for crawlers and link previews.
 */
export const pageHead = (options: {
  readonly title: string;
  readonly description: string;
  readonly path: string;
  readonly image?: string;
  readonly type?: 'website' | 'article';
  readonly markdown?: string;
  readonly noindex?: boolean;
}) => {
  const url = `${siteConfig.url}${options.path === '/' ? '' : options.path}`;
  const image = options.image ?? ogImage('home');
  return [
    Head.title(options.title),
    HtmlHead.meta({ name: 'description', content: options.description }),
    ...(options.noindex === true
      ? [HtmlHead.meta({ name: 'robots', content: 'noindex' })]
      : [HtmlHead.link({ rel: 'canonical', href: url })]),
    HtmlHead.meta({ property: 'og:title', content: options.title }),
    HtmlHead.meta({ property: 'og:description', content: options.description }),
    HtmlHead.meta({ property: 'og:type', content: options.type ?? 'website' }),
    HtmlHead.meta({ property: 'og:url', content: url }),
    HtmlHead.meta({ property: 'og:image', content: image }),
    HtmlHead.meta({ name: 'twitter:title', content: options.title }),
    HtmlHead.meta({
      name: 'twitter:description',
      content: options.description,
    }),
    HtmlHead.meta({ name: 'twitter:image', content: image }),
    ...(options.markdown === undefined
      ? []
      : [
          HtmlHead.link({
            rel: 'alternate',
            type: 'text/markdown',
            href: `${siteConfig.url}${options.markdown}`,
          }),
        ]),
  ];
};
