/** A node of a rendered Markdown document: text, or an element with its HTML attributes. */
export type HNode =
  | string
  | {
      readonly t: string;
      readonly p?: Readonly<Record<string, string>>;
      readonly c?: ReadonlyArray<HNode>;
    };

export interface Heading {
  readonly depth: number;
  readonly slug: string;
  readonly text: string;
}

export interface Category {
  readonly name: string;
  readonly slug?: string;
}

export type PostKind = 'blog' | 'snippets';

/** What listings, search, feeds and the post page need: no body. */
export interface PostMeta {
  readonly kind: PostKind;
  readonly slug: string;
  readonly title: string;
  readonly description?: string;
  readonly image?: string;
  readonly publishedAt?: string;
  readonly updatedAt?: string;
  readonly categories: ReadonlyArray<Category>;
  readonly readingTime: number;
  readonly headings: ReadonlyArray<Heading>;
}

export interface ProjectMeta {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly year: string;
  readonly status: 'building' | 'active' | 'archived';
  readonly stack: ReadonlyArray<string>;
  readonly repo?: string;
  readonly live?: string;
  readonly featured: boolean;
  readonly seoTitle?: string;
  readonly postSlugs: ReadonlyArray<string>;
}

export interface Content {
  readonly blog: ReadonlyArray<PostMeta>;
  readonly snippets: ReadonlyArray<PostMeta>;
  readonly projects: ReadonlyArray<ProjectMeta>;
}
