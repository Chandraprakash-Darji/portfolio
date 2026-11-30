import { createToaster } from '@ui-sdk/web';

const toaster = createToaster();

/** Shows a toast. Loaded on demand: it needs the toast element defined (register.ts). */
export function toast(title: string) {
  let region = document.querySelector('ui-toast-region');
  if (!region?.isConnected) {
    region = document.createElement('ui-toast-region');
    region.setAttribute('side', 'bottom');
    region.setAttribute('align', 'end');
    region.innerHTML =
      '<template><ui-toast><ui-toast-title></ui-toast-title></ui-toast></template>';
    Object.assign(region, { toaster });
    document.body.append(region);
  }
  toaster(title);
}
