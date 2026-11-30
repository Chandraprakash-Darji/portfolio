import { Component, Mount, type View } from '@effect/ui';
import type { Html } from '@effect/ui/html';
import { Effect, Stream } from 'effect';

import { runnerDoc } from '../lib/learn/code-runner.ts';

const PLAY_ICON =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg> Run';

/**
 * Makes a JS example editable with Run and Reset buttons. The code runs in a
 * sandboxed iframe that posts each console line back.
 * shortcut: a snippet with an infinite loop can still freeze the tab when the
 * browser runs the sandbox in-process; move to a Worker if that bites.
 */
const makeRunnable = (pre: HTMLPreElement, index: number): (() => void) => {
  const code = pre.querySelector('code') ?? pre;
  const original = code.innerHTML;
  code.setAttribute('contenteditable', 'plaintext-only');
  code.setAttribute('spellcheck', 'false');
  code.setAttribute('aria-label', 'Editable JavaScript example');
  const bar = document.createElement('div');
  bar.className = 'js-run';
  const run = Object.assign(document.createElement('button'), {
    type: 'button',
  });
  run.innerHTML = PLAY_ICON;
  const reset = Object.assign(document.createElement('button'), {
    type: 'button',
    textContent: 'Reset',
  });
  const out = document.createElement('output');
  out.hidden = true;
  out.setAttribute('aria-live', 'polite');
  bar.append(run, reset);
  pre.after(bar, out);

  reset.addEventListener('click', () => {
    code.innerHTML = original;
    out.hidden = true;
    out.replaceChildren();
  });
  run.addEventListener('click', () => {
    const id = `${index}-${Date.now()}`;
    pre.dataset['runId'] = id;
    out.hidden = false;
    out.replaceChildren();
    const frame = document.createElement('iframe');
    frame.sandbox.add('allow-scripts');
    frame.hidden = true;
    frame.srcdoc = runnerDoc(code.textContent ?? '', id);
    const onMessage = (event: MessageEvent) => {
      if (
        event.source !== frame.contentWindow ||
        event.data?.id !== id ||
        pre.dataset['runId'] !== id
      ) {
        return;
      }
      const line = document.createElement('div');
      line.className = `js-log js-log-${event.data.level}`;
      line.textContent = String(event.data.text);
      out.append(line);
    };
    window.addEventListener('message', onMessage);
    // 6 s covers the longest timer in the notes (5 s).
    setTimeout(() => {
      window.removeEventListener('message', onMessage);
      frame.remove();
      if (pre.dataset['runId'] === id && !out.childElementCount) {
        out.textContent = 'No console output.';
      }
    }, 6000);
    document.body.append(frame);
  });

  return () => {
    bar.remove();
    out.remove();
    code.removeAttribute('contenteditable');
  };
};

// Glossary terms are buttons with a native popover (see lib/content/lessons.ts);
// the popover sits under its term when it opens.
const placePopover = (event: Event) => {
  const pop = event.target;
  if (!(pop instanceof HTMLElement) || !pop.classList.contains('js-term-pop'))
    return;
  if ((event as ToggleEvent).newState !== 'open') return;
  const button = document.querySelector(`[popovertarget="${pop.id}"]`);
  if (button === null) return;
  const rect = button.getBoundingClientRect();
  pop.style.top = `${rect.bottom + 8}px`;
  pop.style.left = `${Math.max(16, Math.min(rect.left, innerWidth - 296))}px`;
};

const EnhanceLesson = Mount.makeStream(
  'EnhanceLesson',
  {},
  (node: HTMLElement) =>
    Stream.callback<never>(
      Effect.fnUntraced(function* () {
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            const undo = [
              ...node.querySelectorAll<HTMLPreElement>('pre[data-runnable]'),
            ].map((pre, index) => makeRunnable(pre, index));
            // `beforetoggle` doesn't bubble, so listen while it travels down.
            node.addEventListener('beforetoggle', placePopover, true);
            return undo;
          }),
          (undo) =>
            Effect.sync(() => {
              node.removeEventListener('beforetoggle', placePopover, true);
              for (const fn of undo) fn();
            }),
        );
      }),
    ),
);

/** The wrapper of a lesson's rendered notes: Run buttons and term popovers. */
export const LessonNotes = <M>(
  h: Html.H<M>,
  children: View.Children<M, never>,
) =>
  h.div
    .class('js-notes')
    .onMount(
      EnhanceLesson().pipe(Mount.map((): never => Component.noop as never)),
    )
    .children(children);
