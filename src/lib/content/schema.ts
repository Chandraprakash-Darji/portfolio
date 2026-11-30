import { Effect, Schema } from 'effect';

const Category = Schema.Struct({
  name: Schema.String,
  slug: Schema.optionalKey(Schema.String),
});

const published = Schema.Boolean.pipe(
  Schema.withDecodingDefaultKey(Effect.succeed(true)),
);

/** Frontmatter of src/content/blog and src/content/snippets. */
export const PostFrontmatter = Schema.Struct({
  title: Schema.String,
  description: Schema.optionalKey(Schema.String),
  image: Schema.optionalKey(Schema.String),
  imageBlurhash: Schema.optionalKey(Schema.String),
  publishedAt: Schema.optionalKey(Schema.String),
  updatedAt: Schema.optionalKey(Schema.String),
  published,
  categories: Schema.optionalKey(Schema.Array(Category)),
});
export type PostFrontmatter = typeof PostFrontmatter.Type;

/** Frontmatter of src/content/projects. */
export const ProjectFrontmatter = Schema.Struct({
  title: Schema.String,
  description: Schema.String,
  year: Schema.String,
  status: Schema.Literals(['building', 'active', 'archived']).pipe(
    Schema.withDecodingDefaultKey(Effect.succeed('active' as const)),
  ),
  stack: Schema.Array(Schema.String).pipe(
    Schema.withDecodingDefaultKey(Effect.succeed([] as ReadonlyArray<string>)),
  ),
  repo: Schema.optionalKey(Schema.String),
  live: Schema.optionalKey(Schema.String),
  featured: Schema.Boolean.pipe(
    Schema.withDecodingDefaultKey(Effect.succeed(false)),
  ),
  published,
  seoTitle: Schema.optionalKey(Schema.String),
  postSlugs: Schema.Array(Schema.String).pipe(
    Schema.withDecodingDefaultKey(Effect.succeed([] as ReadonlyArray<string>)),
  ),
});
export type ProjectFrontmatter = typeof ProjectFrontmatter.Type;
