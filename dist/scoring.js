import { dimensions, questions } from "./data.js";
export function score(values) {
  const valid = values.filter((v) => Number.isInteger(v) && v >= 1 && v <= 5);
  if (valid.length < 4)
    return { available: false, valid: valid.length, raw: null, display: null };
  const raw = ((valid.reduce((a, b) => a + b, 0) / valid.length - 1) / 4) * 100;
  return {
    available: true,
    valid: valid.length,
    raw,
    display: Math.round(raw / 5) * 5,
  };
}
export function calculate(answers) {
  return dimensions.map((d) => ({
    ...d,
    ...score(
      questions.filter((q) => q.dimension === d.id).map((q) => answers[q.id]),
    ),
  }));
}
export function interpretation(results) {
  const valid = results.filter((r) => r.available);
  if (!valid.length)
    return "There is not enough information to draw a preference profile yet. Try a small activity in each area, then return when you can judge your interest.";
  if (valid.length === 1)
    return `There is enough information to describe your ${valid[0].name} interest, but not to compare your interests across dimensions. The other four areas remain open questions.`;
  const scope =
    valid.length < results.length
      ? `This is a partial profile: ${valid.length} of ${results.length} dimensions have enough information. The following interpretation applies only to those available dimensions. `
      : "";
  const scores = valid.map((r) => r.raw),
    min = Math.min(...scores),
    max = Math.max(...scores);
  if (min >= 75)
    return (
      scope +
      "Your responses suggest broad interest across these kinds of work. You may find variety energizing; there is no need to narrow yourself to one archetype."
    );
  if (max <= 35)
    return (
      scope +
      "Your responses suggest these activities currently hold relatively little appeal. Consider whether your context, energy, or the examples themselves shaped your answers. These scores do not measure your ability or potential."
    );
  if (max - min <= 10)
    return (
      scope +
      "Your responses suggest a fairly even combination of interests. Small differences are not meaningful enough to label a single dominant type."
    );
  const top = valid
    .filter((r) => max - r.raw <= 10)
    .map((r) => r.name)
    .join(" and ");
  return (
    scope +
    `Your responses suggest that ${top} activities may feel especially energizing. Close scores deserve similar weight. Your whole combination matters more than any single label.`
  );
}
export function interestExposure(r, exposure) {
  if (!r.available) return "Insufficient information to assess this interest.";
  if (exposure === null || exposure === undefined)
    return "Exposure cannot be assessed; preference and experience remain separate.";
  if (r.raw > 35 && r.raw < 65)
    return "Your responses suggest mixed or moderate interest. A small experiment could help you notice which parts of this work you enjoy.";
  const high = r.raw >= 65,
    experienced = exposure === 3;
  if (exposure === 2)
    return high
      ? "An interest you have had a chance to try personally. Further exploration may help you understand it."
      : "An area you have tried personally that may currently be less intrinsically motivating.";
  return high
    ? experienced
      ? "An established area of interest."
      : "A potentially unexplored interest worth investigating."
    : experienced
      ? "A familiar area of work that may be less intrinsically motivating."
      : "A currently less appealing activity, with limited direct experience to inform that preference.";
}
