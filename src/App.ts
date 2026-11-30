import { Router, UiSchema } from '@effect/ui';
import { Html, HtmlHead } from '@effect/ui/html';
import { Schema } from 'effect';

import { CommandBar } from './components/CommandBar.ts';
import { Footer } from './components/Footer.ts';
import { LearnFooter } from './components/LearnFooter.ts';
import { Navbar } from './components/Navbar.ts';
import { ThemeProvider } from './components/ThemeProvider.ts';
import { AboutPage } from './pages/AboutPage.ts';
import { ContactPage } from './pages/ContactPage.ts';
import { FramesPage } from './pages/FramesPage.ts';
import { HomePage } from './pages/HomePage.ts';
import { NotFoundPage } from './pages/NotFoundPage.ts';
import { LearnPage } from './pages/LearnPage.ts';
import { LessonPage } from './pages/LessonPage.ts';
import { PostPage } from './pages/PostPage.ts';
import { PrivacyPage } from './pages/PrivacyPage.ts';
import { ProjectPage } from './pages/ProjectPage.ts';
import { ProjectsPage, SnippetsPage, WritingPage } from './pages/ListPages.ts';
import { AppRoute } from './routes.ts';
import { siteConfig } from './site.config.ts';

const AppMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
});

const person = {
  '@type': 'Person',
  '@id': `${siteConfig.url}/#person`,
  name: siteConfig.author.name,
  alternateName: ['Chandra Prakash Darji', 'Chandra'],
  url: siteConfig.url,
  image: 'https://github.com/Chandraprakash-Darji.png',
  jobTitle: 'Software engineer',
  email: 'mailto:me@elregaldo.com',
  address: { '@type': 'PostalAddress', addressCountry: 'IN' },
  knowsAbout: [
    'TypeScript',
    'React',
    'Go',
    'Node.js',
    'Bun',
    'Kubernetes',
    'Terraform',
    'DevOps',
  ],
  sameAs: [
    'https://github.com/Chandraprakash-Darji',
    siteConfig.author.twitterUrl,
    'https://x.com/chandra_7852',
  ],
};

const website = {
  '@type': 'WebSite',
  '@id': `${siteConfig.url}/#website`,
  url: siteConfig.url,
  name: 'elregaldo',
  alternateName: siteConfig.author.name,
  description: siteConfig.description,
  inLanguage: 'en',
  publisher: { '@id': `${siteConfig.url}/#person` },
};

const isWide = (route: AppRoute) =>
  route._tag === 'Learn' || route._tag === 'Lesson';

export const App = Html.component({
  name: 'App',
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({ route: AppRoute }),
  message: AppMessage,
}).make({
  init: ($) => ({ route: $.props.route }),
  update: {
    ChangedRoute: ($, { route }) => $.evolve({ route }),
  },
  subscriptions: ({ model }) => [
    Router.subscription(AppRoute, model.route, (route) =>
      AppMessage.ChangedRoute({ route }),
    ),
  ],
  head: () => [
    HtmlHead.lang('en'),
    HtmlHead.jsonLd({
      '@context': 'https://schema.org',
      '@graph': [person, website],
    }),
  ],
  view: (h, { route }) =>
    ThemeProvider(h, {
      view: () => {
        const wide = isWide(route);
        const key = AppRoute.printPath(route);
        return h.div.children(
          Navbar(h, { props: { wide } }),
          h.main.children(
            AppRoute.match(route, {
              Home: () => HomePage(h, { key }),
              About: () => AboutPage(h, { key }),
              Contact: () => ContactPage(h, { key }),
              Privacy: () => PrivacyPage(h, { key }),
              Frames: (r) =>
                FramesPage(h, { key, props: { photoId: r.search.photoId } }),
              Projects: () => ProjectsPage(h, { key }),
              Project: (r) =>
                ProjectPage(h, { key, props: { slug: r.params.slug } }),
              Writing: () => WritingPage(h, { key }),
              Post: (r) => PostPage(h, { key, props: { slug: r.params.slug } }),
              Snippets: () => SnippetsPage(h, { key }),
              Learn: () => LearnPage(h, { key }),
              Lesson: (r) =>
                LessonPage(h, { key, props: { slug: r.params.slug } }),
              NotFound: () => NotFoundPage(h, { key }),
            }),
          ),
          Footer(h, { wide, ...(wide ? { lead: LearnFooter(h) } : {}) }),
          CommandBar(h, {}),
        );
      },
    }),
});
