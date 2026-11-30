declare module 'virtual:content' {
  export const content: import('./lib/content/types.ts').Content;
}

declare module 'virtual:content-bodies' {
  export const bodies: Readonly<
    Record<
      string,
      () => Promise<{
        readonly default: ReadonlyArray<import('./lib/content/types.ts').HNode>;
      }>
    >
  >;
}
