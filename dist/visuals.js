export function insignia(id, size = 64) {
  const paths = {
    P: "M32 56V32M32 32L12 12M32 32L52 12M32 32V8M7 12h10M47 12h10M27 8h10",
    B: "M8 22l16-9 16 9-16 9zM8 22v20l16 9 16-9V22M24 31v20M24 13V5l16 9 16-9v20l-16 9",
    S: "M8 10h8v44H8zM24 18h8v28h-8zM40 26h16v12H40zM16 32h8M32 32h8",
    G: "M10 54V38h16v16zM10 38V22h32v32H26M10 22V6h48v48H42",
    M: "M10 54V10h44v44zM18 46V18h28v28zM10 10l8 8M54 10l-8 8M10 54l8-8M54 54l-8-8",
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
}
export function coverArt() {
  const archetypes = [
    {
      id: "P",
      name: "Prototyper",
      note: "Explore possibilities",
      color: "#405B89",
    },
    { id: "B", name: "Builder", note: "Make ideas usable", color: "#A45A38" },
    {
      id: "S",
      name: "Sweeper",
      note: "Find the simpler way",
      color: "#77736A",
    },
    { id: "G", name: "Grower", note: "Improve what matters", color: "#4D7256" },
    {
      id: "M",
      name: "Maintainer",
      note: "Keep things dependable",
      color: "#69536F",
    },
  ];
  return `<section class="archetype-key" aria-labelledby="archetype-heading"><h2 id="archetype-heading">The five archetypes</h2><ul>${archetypes.map((a) => `<li><div class="archetype-glyph" style="color:${a.color}">${insignia(a.id, 48)}</div><div><h3>${a.name}</h3><p>${a.note}</p></div></li>`).join("")}</ul></section>`;
}
export function radar(results) {
  const cx = 200,
    cy = 190,
    r = 132;
  const pt = (i, v) => [
    cx + Math.sin((i * 2 * Math.PI) / 5) * r * v,
    cy - Math.cos((i * 2 * Math.PI) / 5) * r * v,
  ];
  const points = (v) => results.map((_, i) => pt(i, v).join(",")).join(" ");
  const valid = results.every((x) => x.available);
  let out = `<svg viewBox="0 0 400 400" role="img" aria-label="Five independent preference scores. Missing scores are not plotted; all scores also appear in the labeled bars."><g class="radar-grid">${[0.25, 0.5, 0.75, 1].map((v) => `<polygon points="${points(v)}"/>`).join("")}${results.map((_, i) => `<path d="M${cx},${cy} L${pt(i, 1)}"/>`).join("")}</g>`;
  if (valid)
    out += `<polygon class="radar-data draw-in" points="${results.map((x, i) => pt(i, x.raw / 100).join(",")).join(" ")}"/>`;
  else
    out += results
      .map((x, i) => {
        const next = results[(i + 1) % 5];
        return x.available && next.available
          ? `<path class="radar-data" fill="none" d="M${pt(i, x.raw / 100)}L${pt((i + 1) % 5, next.raw / 100)}"/>`
          : "";
      })
      .join("");
  out += results
    .map((x, i) => {
      const p = pt(i, 1.24);
      return `${x.available ? `<circle class="radar-dot" cx="${pt(i, x.raw / 100)[0]}" cy="${pt(i, x.raw / 100)[1]}" r="3"/>` : ""}<text class="radar-label" x="${p[0]}" y="${p[1]}" text-anchor="middle">${x.name}</text>`;
    })
    .join("");
  return (
    out +
    '<text class="radar-label" x="205" y="69">100</text><text class="radar-label" x="205" y="194">0</text></svg>'
  );
}
