import { VERSION, questions } from "./data.js";
import { interpretation } from "./scoring.js";
import { radar } from "./visuals.js";
export function assessmentURL(href = location.href) {
  const url = new URL(href);
  return url.origin + url.pathname;
}
export function summaryText(results) {
  return `The Boris Test — my work interests\n${results.map((r) => `${r.name}: ${r.available ? r.display + "/100" : "Insufficient information"}`).join("\n")}\n\n${interpretation(results)}\nSelf-reported interests, not ability. Scores are independent, not percentiles.\n${assessmentURL()}`;
}
export function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
export function researchExport(state, role) {
  return {
    questionnaireVersion: VERSION,
    itemResponses: questions.map((q) => ({
      id: q.id,
      response: state.answers[q.id] ?? null,
    })),
    exposure: { ...state.exposure },
    completionTimeSeconds: Math.max(
      0,
      Math.round(((state.completedAt || Date.now()) - state.startedAt) / 1000),
    ),
    completionTimeNote: "Elapsed time includes breaks; no behavioral tracking.",
    ...(role ? { broadRoleCategory: role } : {}),
  };
}
export function resultCardSVG(results, url = assessmentURL()) {
  const chart = radar(results)
    .replace("<svg ", '<svg x="650" y="170" width="450" height="450" ')
    .replaceAll(
      'class="radar-grid"',
      'fill="none" stroke="#c6c1b8" stroke-width="1"',
    )
    .replaceAll(
      'class="radar-data draw-in"',
      'fill="#e4e3df" stroke="#1C1B19" stroke-width="2"',
    )
    .replaceAll('class="radar-data"', 'stroke="#1C1B19" stroke-width="2"')
    .replaceAll('class="radar-dot"', 'fill="#1C1B19"')
    .replaceAll(
      'class="radar-label"',
      'font-family="monospace" font-size="10" fill="#68655E"',
    );
  const escape = (s) =>
    s
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="#F6F4EF"/><rect x="28" y="28" width="1144" height="744" fill="none" stroke="#1C1B19"/><text x="70" y="90" font-family="monospace" font-size="18" letter-spacing="2">THE BORIS TEST / PERSONAL FIELD REPORT</text><path d="M70 117H1130M70 670H1130" stroke="#1C1B19"/><text x="70" y="207" font-family="Georgia,serif" font-size="58">How I like to build.</text>${results.map((r, i) => `<text x="70" y="${285 + i * 67}" font-family="Georgia,serif" font-size="25">${r.name}</text><rect x="260" y="${269 + i * 67}" width="240" height="4" fill="#EDEAE2"/>${r.available ? `<rect x="260" y="${269 + i * 67}" width="${2.4 * r.display}" height="4" fill="${r.color}"/>` : ""}<text x="545" y="${280 + i * 67}" font-family="monospace" font-size="21">${r.available ? r.display : "—"}</text>`).join("")}${chart}${results.some((r) => !r.available) ? '<text x="70" y="620" font-family="monospace" font-size="13" fill="#68655E">— INSUFFICIENT INFORMATION</text>' : ""}<text x="70" y="710" font-family="monospace" font-size="14">SELF-REPORTED INTERESTS · INDEPENDENT SCORES / 100 · NOT ABILITY OR PERCENTILES</text><text x="70" y="742" font-family="monospace" font-size="14">${escape(url)}</text></svg>`;
  return svg;
}
export async function png(results) {
  const url = URL.createObjectURL(
    new Blob([resultCardSVG(results)], { type: "image/svg+xml" }),
  );
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = 2400;
    canvas.height = 1600;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, 2400, 1600);
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    if (!blob) throw Error("PNG unavailable");
    download(blob, "the-boris-test-profile.png");
  } finally {
    URL.revokeObjectURL(url);
  }
}
