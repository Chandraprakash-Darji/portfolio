// The button looks PostHeader uses, from the shadcn variants this site had.
const base =
  'inline-flex items-center justify-center whitespace-nowrap text-sm font-normal ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50';

const outline =
  'border border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground';

export const copyButton = `${base} ${outline} h-7 gap-1.5 rounded-none px-2 text-[0.8125rem]`;
export const outlineIconButton = `${base} ${outline} size-7 rounded-none`;
export const neighborButton = `${base} bg-secondary text-secondary-foreground hover:bg-secondary/80 size-7 rounded-none border-none`;
export const backLink = `${base} h-7 gap-1.5 border-none px-0 text-xs text-muted-foreground underline-offset-4 hover:text-foreground`;
export const buttonGroup =
  'flex w-fit items-stretch [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none [&>*+*]:-ml-px';
