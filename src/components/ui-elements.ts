import { Html } from '@effect/ui/html';
import { Schema } from 'effect';

export const Dialog = Html.customElement({
  tag: 'ui-dialog',
  properties: { open: Schema.Boolean },
  events: {
    openchange: Schema.Struct({ value: Schema.Boolean }),
    dismissattempt: Schema.Struct({}),
  },
});
export const DialogBackdrop = Html.customElement({ tag: 'ui-dialog-backdrop' });
export const DialogContent = Html.customElement({ tag: 'ui-dialog-content' });
export const DialogTitle = Html.customElement({ tag: 'ui-dialog-title' });

export const Command = Html.customElement({
  tag: 'ui-command',
  properties: { query: Schema.String },
  events: {
    action: Schema.Struct({ value: Schema.String }),
    querychange: Schema.Struct({ value: Schema.String }),
  },
});
export const CommandInput = Html.customElement({ tag: 'ui-command-input' });
export const CommandEmpty = Html.customElement({ tag: 'ui-command-empty' });
export const CommandList = Html.customElement({ tag: 'ui-command-list' });
export const CommandGroup = Html.customElement({ tag: 'ui-command-group' });
export const CommandGroupLabel = Html.customElement({
  tag: 'ui-command-group-label',
});
export const CommandItem = Html.customElement({ tag: 'ui-command-item' });

// Bindings for the @ui-sdk/web custom elements the islands use.
export const Menu = Html.customElement({
  tag: 'ui-menu',
  events: { action: Schema.Struct({ value: Schema.String }) },
});
export const MenuTrigger = Html.customElement({ tag: 'ui-menu-trigger' });
export const MenuContent = Html.customElement({ tag: 'ui-menu-content' });
export const MenuItem = Html.customElement({ tag: 'ui-menu-item' });
export const Tooltip = Html.customElement({ tag: 'ui-tooltip' });
export const TooltipTrigger = Html.customElement({ tag: 'ui-tooltip-trigger' });
export const TooltipContent = Html.customElement({ tag: 'ui-tooltip-content' });
