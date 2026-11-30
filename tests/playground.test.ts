import { Story } from '@effect/ui/testing';
import { it } from '@effect/vitest';
import { expect } from 'vitest';
import { Effect } from 'effect';

import { Playground } from '../src/components/Playground.ts';

const messages = {
  next: { _tag: 'ClickedNextStep' },
  reset: { _tag: 'ClickedReset' },
  callA: { _tag: 'ClickedCallA' },
  callB: { _tag: 'ClickedCallB' },
  increment: { _tag: 'ClickedIncrement' },
  toggle: { _tag: 'ClickedToggleCopy' },
  inner: { _tag: 'ClickedInnerButton' },
  panel: { _tag: 'ClickedPanel' },
} as const;

it.effect('steps through the async demo to the last step and resets', () =>
  Effect.gen(function* () {
    const s = yield* Story.make(Playground, { kind: 'async' });
    for (let i = 0; i < 9; i++) s.send(messages.next);
    expect(s.model.step).toBe(6);
    s.send(messages.reset);
    expect(s.model.step).toBe(0);
  }),
);

it.effect('keeps closure counters independent', () =>
  Effect.gen(function* () {
    const s = yield* Story.make(Playground, { kind: 'closures' });
    s.send(messages.callA).send(messages.callA).send(messages.callB);
    expect([s.model.count, s.model.second]).toEqual([2, 1]);
  }),
);

it.effect('shares mutation for an alias and not for a spread copy', () =>
  Effect.gen(function* () {
    const s = yield* Story.make(Playground, { kind: 'references' });
    s.send(messages.increment);
    expect(s.model.count).toBe(1);
    s.send(messages.toggle);
    expect([s.model.copied, s.model.count]).toEqual([true, 0]);
  }),
);

it.effect('bubbles an inner click to the panel', () =>
  Effect.gen(function* () {
    const s = yield* Story.make(Playground, { kind: 'events' });
    s.send(messages.inner).send(messages.panel);
    expect([s.model.count, s.model.second]).toEqual([1, 1]);
  }),
);

it.effect('reassigns a primitive score', () =>
  Effect.gen(function* () {
    const s = yield* Story.make(Playground, { kind: 'values' });
    s.send({ _tag: 'ChangedScore', score: 72 });
    expect(s.model.count).toBe(62);
  }),
);
