import test from "node:test";
import assert from "node:assert/strict";

import {
  score,
  calculate,
  interpretation,
  interestExposure,
} from "../dist/scoring.js";
import { questions } from "../dist/data.js";
import {
  createState,
  shuffle,
  save,
  load,
  clear,
  answer,
} from "../dist/state.js";
import {
  researchExport,
  assessmentURL,
  resultCardSVG,
} from "../dist/export.js";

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
test("partial profiles do not infer a complete or evenly distributed profile", () => {
  const one = calculate({ P1: 5, P2: 5, P3: 5, P4: 5 });
  assert.match(interpretation(one), /not to compare/);
  const two = calculate({
    P1: 5,
    P2: 5,
    P3: 5,
    P4: 5,
    B1: 5,
    B2: 5,
    B3: 5,
    B4: 5,
  });
  assert.match(interpretation(two), /partial profile: 2 of 5/);
  assert.match(interpretation(calculate({})), /not enough information/);
});
test("neutral interest and exposure are interpreted without claiming ability", () => {
  const neutral = calculate(
    Object.fromEntries(questions.map((q) => [q.id, 3])),
  );
  assert.match(interpretation(neutral), /fairly even/);
  assert.match(interestExposure(neutral[0], 3), /mixed or moderate/);
  assert.match(interestExposure({ ...neutral[0], raw: 100 }, 0), /unexplored/);
  assert.match(
    interestExposure({ ...neutral[0], raw: 0 }, 3),
    /less intrinsically motivating/,
  );
});
test("sharing strips query parameters and result fragments", () => {
  assert.equal(
    assessmentURL(
      "https://example.com/boris-test/?email=private@example.com#/results",
    ),
    "https://example.com/boris-test/",
  );
});
test("blocked access to the storage property does not crash the application", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw new Error("Blocked storage");
    },
  });
  try {
    assert.equal(load(), null);
    assert.equal(save(createState()), false);
    assert.equal(clear(), false);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
});
test("malformed storage objects and timestamps are rejected", () => {
  for (const patch of [
    { answers: [] },
    { exposure: "invalid" },
    { startedAt: null },
    { completedAt: -1 },
  ]) {
    assert.equal(
      load({ getItem: () => JSON.stringify({ ...createState(), ...patch }) }),
      null,
    );
  }
});
test("results cards with missing scores produce valid non-duplicated SVG attributes", () => {
  const partial = calculate({
    P1: 5,
    P2: 5,
    P3: 5,
    P4: 5,
    B1: 4,
    B2: 4,
    B3: 4,
    B4: 4,
  });
  const svg = resultCardSVG(partial, "https://example.com/test/");
  assert.match(svg, /INSUFFICIENT INFORMATION/);
  assert.match(svg, /https:\/\/example.com\/test\//);
  for (const tag of svg.match(/<[a-z][^>]*>/g)) {
    const attributes = [...tag.matchAll(/\s([\w:-]+)="[^"]*"/g)].map(
      (m) => m[1],
    );
    assert.equal(
      attributes.length,
      new Set(attributes).size,
      `Duplicate attributes in ${tag}`,
    );
  }
});
