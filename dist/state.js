import { VERSION, questions, dimensions } from "./data.js";
export const KEY = "boris-test-v1";
export function shuffle(ids, random = Math.random) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function createState() {
  return {
    version: VERSION,
    order: shuffle(questions.map((q) => q.id)),
    answers: {},
    exposure: {},
    index: 0,
    stage: "questions",
    startedAt: Date.now(),
    completedAt: null,
  };
}
export function save(state, storage) {
  try {
    storage ??= globalThis.localStorage;
    storage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
export function load(storage) {
  try {
    storage ??= globalThis.localStorage;
    const s = JSON.parse(storage.getItem(KEY));
    if (
      !s ||
      s.version !== VERSION ||
      !Array.isArray(s.order) ||
      s.order.length !== 25 ||
      new Set(s.order).size !== 25 ||
      s.order.some((id) => !questions.some((q) => q.id === id)) ||
      !s.answers ||
      !s.exposure ||
      typeof s.answers !== "object" ||
      typeof s.exposure !== "object" ||
      Array.isArray(s.answers) ||
      Array.isArray(s.exposure) ||
      !Number.isFinite(s.startedAt) ||
      s.startedAt <= 0 ||
      (s.completedAt !== null &&
        (!Number.isFinite(s.completedAt) || s.completedAt < s.startedAt)) ||
      !Number.isInteger(s.index) ||
      s.index < 0 ||
      s.index > 24 ||
      !["questions", "exposure", "results"].includes(s.stage)
    )
      return null;
    for (const [id, value] of Object.entries(s.answers))
      if (
        !questions.some((q) => q.id === id) ||
        (value !== null && (!Number.isInteger(value) || value < 1 || value > 5))
      )
        return null;
    for (const [id, value] of Object.entries(s.exposure))
      if (
        !dimensions.some((d) => d.id === id) ||
        (value !== null && (!Number.isInteger(value) || value < 0 || value > 3))
      )
        return null;
    return s;
  } catch {
    return null;
  }
}
export function clear(storage) {
  try {
    storage ??= globalThis.localStorage;
    storage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}
export function answer(state, id, value) {
  return {
    ...state,
    answers: { ...state.answers, [id]: value },
    completedAt: null,
  };
}
