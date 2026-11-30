import { frames } from '../data/frames.ts';
import { lessons } from '../data/javascript-lessons.ts';
import { siteConfig } from '../site.config.ts';
import { readContent, readDesignMarkdown } from './content/load.ts';

/** The files the site serves next to its pages: feeds, sitemaps, agent markdown. */
export interface Endpoint {
  /** The URL path, such as `/rss.xml`. */
  readonly path: string;
  readonly type: string;
  readonly body: string;
}

const escapeXml = (text: string) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

const byDateDesc = (a: string | undefined, b: string | undefined) =>
  (b ?? '').localeCompare(a ?? '');

/** The Markdown the home page serves to `Accept: text/markdown` requests. */
export const homeMarkdown = () =>
  `# ${siteConfig.author.name}\n\n${siteConfig.description}\n\nSoftware engineer in India working on backends, architecture, DevOps and distributed systems. I write about architecture decisions, infrastructure costs, pipelines and lessons from shipping software.\n\n## Explore\n\n- [Projects](/projects)\n- [Writing](/writing)\n- [Code snippets](/snippet)\n- [About](/about)\n- [Contact](/contact)\n- [Privacy](/privacy)\n- [Agent guidance](/llms.txt)\n\n## Contact\n\nEmail [me@elregaldo.com](mailto:me@elregaldo.com). ${siteConfig.availableForWork ? `Open to freelance work: [book a call](${siteConfig.calLink}).` : ''}\n`;

export const endpoints = (): ReadonlyArray<Endpoint> => {
  const content = readContent();
  const blog = content.blog.filter((e) => e.frontmatter.published);
  const snippets = content.snippets.filter((e) => e.frontmatter.published);
  const projects = content.projects.filter((e) => e.frontmatter.published);

  const rssItems = blog
    .toSorted((a, b) =>
      byDateDesc(a.frontmatter.publishedAt, b.frontmatter.publishedAt),
    )
    .map((entry) => {
      const link = `${siteConfig.url}/writing/${entry.slug}/`;
      const f = entry.frontmatter;
      return `<item><title>${escapeXml(f.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><description>${escapeXml(f.description ?? '')}</description><pubDate>${(f.publishedAt ? new Date(f.publishedAt) : new Date()).toUTCString()}</pubDate></item>`;
    });
  const rss = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${escapeXml(siteConfig.title)}</title><description>${escapeXml(siteConfig.description)}</description><link>${siteConfig.url}/</link><language>en-us</language>${rssItems.join('')}</channel></rss>`;

  const pagePaths = [
    '',
    '/about',
    '/contact',
    '/frames',
    '/learn/javascript',
    ...lessons.map((l) => `/learn/javascript/${l.slug}`),
    '/privacy',
    ...projects.map((e) => `/projects/${e.slug}`),
    '/projects',
    '/snippet',
    '/writing',
    ...[...blog, ...snippets].map((e) => `/writing/${e.slug}`),
  ].toSorted((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">${pagePaths.map((path) => `<url><loc>${siteConfig.url}${path}</loc></url>`).join('')}</urlset>`;
  const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${siteConfig.url}/sitemap-0.xml</loc></sitemap></sitemapindex>`;

  const search = [
    { type: 'page', title: 'home', href: '/' },
    { type: 'page', title: 'projects', href: '/projects' },
    { type: 'page', title: 'writings', href: '/writing' },
    { type: 'page', title: 'snippets', href: '/snippet' },
    { type: 'page', title: 'frames', href: '/frames' },
    { type: 'page', title: 'about', href: '/about' },
    ...blog.map((e) => ({
      type: 'writings',
      title: e.frontmatter.title,
      description: e.frontmatter.description ?? '',
      categories: (e.frontmatter.categories ?? []).map((c) => c.name),
      href: `/writing/${e.slug}`,
    })),
    ...snippets.map((e) => ({
      type: 'snippets',
      title: e.frontmatter.title,
      description: e.frontmatter.description ?? '',
      categories: (e.frontmatter.categories ?? []).map((c) => c.name),
      href: `/writing/${e.slug}`,
    })),
    ...projects.map((e) => ({
      type: 'projects',
      title: e.frontmatter.title,
      description: e.frontmatter.description,
      href: `/projects/${e.slug}`,
    })),
    ...frames.map((f, i) => ({
      type: 'frames',
      title: f.pathname.replace(/\.[^.]+$/, ''),
      description: f.alt,
      image: f.thumbUrl,
      href: `/frames?photoId=${i}`,
    })),
  ];

  return [
    { path: '/rss.xml', type: 'application/xml', body: rss },
    { path: '/sitemap-0.xml', type: 'application/xml', body: sitemap },
    { path: '/sitemap-index.xml', type: 'application/xml', body: sitemapIndex },
    {
      path: '/robots.txt',
      type: 'text/plain',
      body: `\nUser-agent: *\nAllow: /\n\nSitemap: ${siteConfig.url}/sitemap-index.xml\n`,
    },
    {
      path: '/search.json',
      type: 'application/json',
      body: JSON.stringify(search),
    },
    {
      path: '/design.md',
      type: 'text/markdown; charset=utf-8',
      body: readDesignMarkdown(),
    },
    {
      path: '/index.md',
      type: 'text/markdown; charset=utf-8',
      body: homeMarkdown(),
    },
    ...[...blog, ...snippets].map((e) => ({
      path: `/writing/${e.slug}.md`,
      type: 'text/markdown; charset=utf-8',
      body: `# ${e.frontmatter.title}\n\n${e.body.replace(/^\n+/, '')}`,
    })),
  ];
};
