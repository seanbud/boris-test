import test from "node:test";
import assert from "node:assert/strict";

import { score, calculate } from "../dist/scoring.js";
import { questions } from "../dist/data.js";
import {
  createState,
  shuffle,
  save,
  load,
  clear,
  answer,
} from "../dist/state.js";
import { researchExport } from "../dist/export.js";

test("minimum, maximum, and neutral scores", () => {
  assert.equal(score([1, 1, 1, 1, 1]).display, 0);
  assert.equal(score([5, 5, 5, 5, 5]).display, 100);
  assert.equal(score([3, 3, 3, 3, 3]).display, 50);
});
test("uncertain answers are excluded and minimum information is respected", () => {
  assert.equal(score([5, 5, 5, 5, null]).display, 100);
  assert.deepEqual(score([5, 5, 5, null, null]), {
    available: false,
    valid: 3,
    raw: null,
    display: null,
  });
});
test("dimensions calculate independently and exposure is not an input", () => {
  assert.equal(score([5, 5, 5, 5, 1]).display, 80);
  assert.equal(score([1, 1, 1, 1, 5]).display, 20);
});
test("actual item mapping preserves independent dimensions and answer edits", () => {
  let state = createState();
  for (const q of questions)
    state = answer(state, q.id, q.dimension === "P" ? 5 : 1);
  assert.deepEqual(
    calculate(state.answers).map((r) => r.display),
    [100, 0, 0, 0, 0],
  );
  state.exposure = { P: 0, B: 3, S: 2, G: null, M: 1 };
  assert.equal(calculate(state.answers)[0].display, 100);
  state = answer(state, "P1", 1);
  assert.equal(calculate(state.answers)[0].display, 80);
});
test("randomized order is a permutation, is not mutated and resumes unchanged", () => {
  const ids = questions.map((q) => q.id),
    mixed = shuffle(ids, () => 0);
  assert.equal(new Set(mixed).size, 25);
  assert.notDeepEqual(mixed, ids);
  assert.equal(ids[0], "P1");
  const storage = new Map();
  storage.setItem = storage.set.bind(storage);
  storage.getItem = storage.get.bind(storage);
  storage.removeItem = storage.delete.bind(storage);
  const state = createState();
  state.index = 7;
  state.answers[state.order[0]] = null;
  assert.equal(save(state, storage), true);
  assert.deepEqual(load(storage), state);
  assert.equal(clear(storage), true);
  assert.equal(load(storage), null);
});
test("invalid storage and unavailable storage fail safely", () => {
  assert.equal(load({ getItem: () => "{broken" }), null);
  assert.equal(
    save(createState(), {
      setItem: () => {
        throw Error();
      },
    }),
    false,
  );
});
test("research export excludes identifying metadata and preserves uncertainty", () => {
  const state = createState();
  state.answers.P1 = null;
  state.answers.P2 = 5;
  state.completedAt = state.startedAt + 42000;
  const data = researchExport(state, "Student");
  assert.equal(data.completionTimeSeconds, 42);
  assert.equal(data.itemResponses[0].response, null);
  assert.equal(data.itemResponses[1].response, 5);
  assert.equal(data.itemResponses.length, 25);
  assert.equal("startedAt" in data, false);
});
