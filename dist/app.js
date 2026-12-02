import { dimensions, questions, scale, exposureScale } from "./data.js";
import { calculate, interpretation, interestExposure } from "./scoring.js";
import { createState, save, load, clear, answer } from "./state.js";
import { coverArt, insignia, radar } from "./visuals.js";
import { methodology } from "./methodology.js";
import {
  summaryText,
  png,
  download,
  researchExport,
  assessmentURL,
} from "./export.js";
let state = load();
const main = document.querySelector("main");
const $ = (s) => document.querySelector(s);
const has = (obj, key) => Object.hasOwn(obj, key);
function persist() {
  if (!save(state))
    status(
      "Browser storage is unavailable. Keep this tab open to preserve your progress.",
    );
}
function status(message) {
  let el = $("#status");
  if (!el) {
    el = document.createElement("p");
    el.id = "status";
    el.className = "toast";
    el.setAttribute("role", "status");
    document.body.append(el);
  }
  el.textContent = message;
  clearTimeout(status.timer);
  status.timer = setTimeout(() => el.remove(), 6000);
}
function navigate(route) {
  if (location.hash === route) render();
  else location.hash = route;
}
function button(text, id, kind = "ink-button") {
  return `<button class="${kind}" id="${id}">${text}</button>`;
}
function home() {
  main.innerHTML = `<section class="page cover"><div class="cover-intro"><p class="eyebrow">A WORK-PREFERENCE TEST FOR DEVELOPERS</p><h1 class="display">The<br>Boris Test<span class="title-period">.</span></h1><p class="cover-subtitle">Five archetypes. Which feel most like you?</p><p class="cover-description">Discover how you like to build — and the kinds of work that draw you in. You might see yourself in more than one.</p></div><div class="cover-action">${button(state ? (state.stage === "results" ? "View your results" : "Continue your test") : "Take the test", "begin", "ink-button cover-cta")}<p class="cta-note">25 quick questions. Your own five-dimension profile.</p><div class="cover-meta"><span>3–5 MINUTES</span><span>NO ACCOUNT</span><span>JUST FOR YOU</span></div></div><div class="cover-art">${coverArt()}</div></section><section class="cover-bottom"><p>Interest is a starting point, not a limit.</p><span>An independent assessment inspired by Boris Cherny’s five engineering archetypes — described in <a class="source-link" href="https://x.com/bcherny/status/2071379474277613732" target="_blank" rel="noopener noreferrer" aria-label="Read Boris Cherny’s original tweet on X (opens in a new tab)">this tweet <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M18.9 1.2h3.7l-8.1 9.3L24 22.8h-7.4l-5.8-7.6-6.7 7.6H.4l8.7-10L0 1.2h7.6l5.3 7 6-7Zm-1.3 19.4h2L6.5 3.2H4.3l13.3 17.4Z"/></svg></a>, which I thought was kind-of interesting.</span></section>`;
  $("#begin").onclick = () => {
    if (state)
      navigate(state.stage === "results" ? "#/results" : "#/assessment");
    else navigate("#/introduction");
  };
}
function introduction() {
  main.innerHTML = `<section class="page methodology"><p class="eyebrow">BEFORE YOU BEGIN</p><h1>Follow your interest.</h1><p class="intro">Developers contribute in many different ways. This assessment explores which kinds of work you naturally find interesting or energizing.</p><div class="rules"><div><b>DRAW FROM LIFE</b><span>Think about professional work, personal projects, education, open-source contributions, or other creative and technical activities.</span></div><div><b>IMAGINE SUPPORT</b><span>Imagine that each activity is equally valuable, and that you have the necessary skills, time, resources, and support.</span></div><div><b>RATE ENJOYMENT</b><span>Rate how much you would enjoy the activity itself, rather than how good you are at it, whether you have done it before, or whether you think you should enjoy it.</span></div><div><b>MAKE ROOM FOR UNKNOWN</b><span>If you haven’t experienced an activity, imagine doing it. If you genuinely cannot judge how you would feel, select “Can’t judge.”</span></div></div><p>No time limit. You can revisit any answer. Progress is saved on this device.</p>${button(state ? "Return to assessment" : "Start the questions", "start")}<p class="tiny">Exploratory, not yet scientifically validated. For reflection, never employment decisions.</p></section>`;
  $("#start").onclick = () => {
    state ??= createState();
    persist();
    navigate(state.stage === "results" ? "#/results" : "#/assessment");
  };
}
function assessment() {
  if (!state) {
    navigate("#/introduction");
    return;
  }
  if (state.stage === "results") {
    navigate("#/results");
    return;
  }
  if (state.stage === "exposure") {
    exposure();
    return;
  }
  const q = questions.find((q) => q.id === state.order[state.index]);
  const selected = state.answers[q.id];
  main.innerHTML = `<section class="page assessment"><div class="progress-head"><span>${String(state.index + 1).padStart(2, "0")} / 25</span><span>WORK INTERESTS</span></div><div class="progress-rule" role="progressbar" aria-label="Preference questions answered" aria-valuemin="0" aria-valuemax="25" aria-valuenow="${Object.keys(state.answers).length}"><span style="width:${Object.keys(state.answers).length * 4}%"></span></div><div class="question-page"><p class="question-stem">How much would you enjoy this activity?</p><h1 class="question-copy" id="question">${q.text}</h1><div class="options" role="group" aria-labelledby="question">${[
    ...scale,
    "Can’t judge / unsure",
  ]
    .map((label, i) => {
      const value = i === 5 ? null : i + 1;
      return `<button class="option ${has(state.answers, q.id) && selected === value ? "selected" : ""}" aria-pressed="${has(state.answers, q.id) && selected === value}" data-value="${value}"><span class="option-num" aria-hidden="true">${i === 5 ? "0" : i + 1}</span><span>${label}</span><span class="option-mark" aria-hidden="true"></span></button>`;
    })
    .join(
      "",
    )}</div><div class="nav-row">${button(state.index ? "Previous" : "Instructions", "previous", "text-button")}<span class="keyhint">1–5 SELECT · 0 UNSURE · ENTER NEXT</span><button class="ink-button" id="next" ${!has(state.answers, q.id) ? "disabled" : ""}>${state.index === 24 ? "Continue" : "Next question"}</button></div></div></section>`;
  document
    .querySelectorAll("[data-value]")
    .forEach(
      (el) =>
        (el.onclick = () =>
          select(
            el.dataset.value === "null" ? null : Number(el.dataset.value),
          )),
    );
  $("#next").onclick = next;
  $("#previous").onclick = previous;
}
function select(value) {
  const id = state.order[state.index];
  state = answer(state, id, value);
  persist();
  const focus = document.activeElement?.dataset?.value;
  assessment();
  if (focus !== undefined)
    document.querySelector(`[data-value="${value}"]`)?.focus();
}
function next() {
  if (!state || !has(state.answers, state.order[state.index])) return;
  if (state.index < 24) state.index++;
  else state.stage = "exposure";
  persist();
  render();
}
function previous() {
  if (state.index > 0) {
    state.index--;
    persist();
    render();
  } else navigate("#/introduction");
}
function exposure() {
  main.innerHTML = `<section class="page methodology"><p class="eyebrow">ONE FINAL STEP / EXPERIENCE & EXPOSURE</p><h1>What have you<br>had a chance to try?</h1><p class="intro">How much experience have you had with each of these kinds of work? Include personal projects, education, volunteering, and professional work.</p><p>These ratings measure exposure, not expertise. They won’t change your preference scores.</p><div class="exposure-grid">${dimensions
    .map(
      (d) =>
        `<fieldset class="exposure-row"><legend class="exposure-title">${d.exposure}</legend><div class="exposure-options">${[
          ...exposureScale,
          "Cannot assess",
        ]
          .map((label, i) => {
            const value = i === 4 ? null : i;
            return `<button aria-pressed="${has(state.exposure, d.id) && state.exposure[d.id] === value}" class="${has(state.exposure, d.id) && state.exposure[d.id] === value ? "selected" : ""}" data-dimension="${d.id}" data-exposure="${value}">${i === 4 ? "" : i + " · "}${label}</button>`;
          })
          .join("")}</div></fieldset>`,
    )
    .join(
      "",
    )}</div><div class="nav-row">${button("Previous", "back", "text-button")}<button id="results" class="ink-button" ${Object.keys(state.exposure).length < 5 ? "disabled" : ""}>Reveal your profile</button></div></section>`;
  document.querySelectorAll("[data-exposure]").forEach(
    (el) =>
      (el.onclick = () => {
        state.exposure[el.dataset.dimension] =
          el.dataset.exposure === "null" ? null : Number(el.dataset.exposure);
        persist();
        const id = el.dataset.dimension,
          value = el.dataset.exposure;
        exposure();
        document
          .querySelector(`[data-dimension="${id}"][data-exposure="${value}"]`)
          .focus();
      }),
  );
  $("#back").onclick = () => {
    state.stage = "questions";
    state.index = 24;
    persist();
    render();
  };
  $("#results").onclick = () => {
    if (Object.keys(state.answers).length < 25) {
      state.stage = "questions";
      state.index = state.order.findIndex((id) => !has(state.answers, id));
      persist();
      render();
      return;
    }
    state.stage = "results";
    state.completedAt = Date.now();
    persist();
    navigate("#/results");
  };
}
function results() {
  if (
    !state ||
    Object.keys(state.answers).length < 25 ||
    Object.keys(state.exposure).length < 5
  ) {
    navigate("#/assessment");
    return;
  }
  const scores = calculate(state.answers);
  main.innerHTML = `<article class="page results"><div class="report-head"><div><p class="eyebrow">YOUR PERSONAL FIELD REPORT</p><h1>A way of building.<br>Entirely your own.</h1></div><div class="report-stamp">THE BORIS TEST<br>SELF-REPORTED INTERESTS<br>QUESTIONNAIRE v1.0</div></div><div class="result-overview"><div><div class="radar-wrap">${radar(scores)}</div><p class="tiny">Independent scales · 0–100<br>Missing scores are left unplotted.</p></div><div class="summary"><h2>Your combination</h2><p>${interpretation(scores)}</p><div class="score-list">${scores.map((r) => `<div class="score-row" style="--accent:${r.color}"><span class="score-name">${r.name}</span><div class="score-bar" aria-hidden="true">${r.available ? `<span style="width:${r.display}%"></span>` : ""}</div><span class="score-value">${r.available ? r.display : "—"}</span>${!r.available ? '<span class="insufficient">Insufficient information</span>' : ""}</div>`).join("")}</div><p class="tiny">Scores are rounded to the nearest five. These are interests, not ability, percentiles, or shares of a personality.</p></div></div>${scores.map((r) => `<section class="result-detail"><div><div style="color:${r.color}">${insignia(r.id, 48)}</div><h3>${r.name}</h3><p class="detail-meta">${r.available ? r.display + " / 100" : "Insufficient information"} · ${r.valid} / 5 valid answers</p><p class="detail-meta">Exposure: ${exposureScale[state.exposure[r.id]] ?? "Cannot assess"}</p><div class="exposure-ticks" aria-hidden="true">${[0, 1, 2, 3].map((v) => `<i class="${state.exposure[r.id] !== null && state.exposure[r.id] >= v ? "filled" : ""}"></i>`).join("")}</div></div><div class="detail-copy"><p>${r.description}</p><p>${interestExposure(r, state.exposure[r.id])}</p><p><strong>Work you might explore</strong><br>${r.work}</p><p><strong>A question to sit with</strong><br>${r.reflection}</p></div></section>`).join("")}<section class="team-note"><h2>Different contributions. Shared progress.</h2><p>Explorers uncover possibilities; builders make them usable; sweepers make them clearer; growers bring them closer to people’s needs; maintainers keep them dependable. Teams benefit from these complementary interests, and one person can enjoy several of them.</p></section><div class="action-sheet">${button("Download results card", "download")}${button("Copy results", "copy", "outline-button")}${button("Share assessment link", "share", "outline-button")}${button("Print report", "print", "outline-button")}</div><p class="tiny">Sharing is voluntary. The assessment link contains no personal results.</p><div class="secondary-actions">${button("Edit answers", "edit", "text-button")}${button("Research-data export", "research", "text-button")}${button("Restart assessment", "restart", "text-button")}${button("Delete local data", "delete", "text-button")}</div><p class="notice">This exploratory questionnaire is not yet scientifically validated. Preferences can change. Use these results for reflection, never for hiring or performance evaluation. <a href="#/methodology">Read the methodology.</a></p></article>`;
  $("#download").onclick = async () => {
    try {
      await png(scores);
      status("Your results card has downloaded.");
    } catch {
      status(
        "The image could not be generated. You can still copy or print your report.",
      );
    }
  };
  $("#copy").onclick = () => copy(summaryText(scores));
  $("#share").onclick = async () => {
    try {
      if (navigator.share)
        await navigator.share({
          title: "The Boris Test",
          url: assessmentURL(),
        });
      else await copy(assessmentURL());
    } catch (e) {
      if (e.name !== "AbortError") copy(assessmentURL());
    }
  };
  $("#print").onclick = () => window.print();
  $("#edit").onclick = () => {
    state.stage = "questions";
    state.index = 0;
    persist();
    navigate("#/assessment");
  };
  $("#research").onclick = research;
  $("#restart").onclick = () =>
    confirmAction(
      "Start a new assessment?",
      "Your current answers and results on this device will be replaced.",
      () => {
        clear();
        state = createState();
        persist();
        navigate("#/assessment");
      },
    );
  $("#delete").onclick = requestDeletion;
}
function requestDeletion() {
  confirmAction(
    "Delete your local assessment?",
    "This removes saved answers, exposure ratings, and results from this browser. Downloaded copies are unaffected.",
    () => {
      if (clear()) {
        state = null;
        navigate("#/");
        status("Local assessment data deleted.");
      } else
        status(
          "Browser storage could not be cleared. Please clear this site’s data in browser settings.",
        );
    },
  );
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    status("Copied to clipboard.");
  } catch {
    modal(
      `<h2>Copy your text</h2><textarea readonly aria-label="Text to copy"></textarea>`,
    );
    $("dialog textarea").value = text;
    $("dialog textarea").select();
  }
}
function modal(content) {
  const d = document.createElement("dialog");
  d.innerHTML = `<div class="dialog-inner"><button class="close" aria-label="Close">×</button>${content}</div>`;
  const title = d.querySelector("h2");
  if (title) {
    title.id = "dialog-title";
    d.setAttribute("aria-labelledby", title.id);
  }
  document.body.append(d);
  d.querySelector(".close").onclick = () => d.close();
  d.addEventListener("close", () => d.remove());
  d.showModal();
  return d;
}
function confirmAction(title, description, action) {
  const d = modal(
    `<h2>${title}</h2><p>${description}</p>${button("Confirm", "confirm")}`,
  );
  d.querySelector("#confirm").onclick = () => {
    d.close();
    action();
  };
}
function research() {
  const d = modal(
    `<p class="eyebrow">VOLUNTARY LOCAL DOWNLOAD</p><h2>Your anonymous data.</h2><p>This JSON file contains your item-level responses, exposure, questionnaire version, and elapsed completion time (including breaks). No identifying information is included and nothing is transmitted. Review the file before sharing.</p><label for="role">Optional broad role category</label><select id="role"><option value="">Prefer not to include</option><option>Student</option><option>Hobbyist</option><option>Early-career developer</option><option>Experienced developer</option><option>Other technical role</option></select><p><label><input id="consent" type="checkbox"> I understand what the file contains and choose to download it.</label></p><button class="ink-button" id="export" disabled>Download research JSON</button>`,
  );
  d.querySelector("#consent").onchange = (e) =>
    (d.querySelector("#export").disabled = !e.target.checked);
  d.querySelector("#export").onclick = () => {
    download(
      new Blob(
        [
          JSON.stringify(
            researchExport(state, d.querySelector("#role").value),
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
      "boris-test-anonymous-responses.json",
    );
    d.close();
  };
}
function render() {
  const route = location.hash;
  document.title =
    (route === "#/results"
      ? "Your profile · "
      : route === "#/methodology"
        ? "Methodology · "
        : "") + "The Boris Test";
  if (route === "#/methodology") main.innerHTML = methodology;
  else if (route === "#/introduction") introduction();
  else if (route === "#/assessment") assessment();
  else if (route === "#/results") results();
  else home();
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", render);
window.addEventListener("keydown", (e) => {
  if (
    location.hash !== "#/assessment" ||
    state?.stage !== "questions" ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.shiftKey ||
    e.repeat ||
    $("dialog[open]") ||
    e.target.closest("input,textarea,select,[contenteditable=true]")
  )
    return;
  const onButton = e.target.closest("button,a");
  if (/^[0-5]$/.test(e.key)) {
    e.preventDefault();
    select(e.key === "0" ? null : Number(e.key));
  } else if (
    (!onButton || e.target.closest("[data-value]")) &&
    (e.key === "ArrowRight" || e.key === "Enter")
  ) {
    e.preventDefault();
    next();
  } else if (
    (!onButton || e.target.closest("[data-value]")) &&
    e.key === "ArrowLeft"
  ) {
    e.preventDefault();
    previous();
  }
});
$("#privacy-btn").onclick = () => $("#privacy-dialog").showModal();
$("#privacy-dialog .close").onclick = () => $("#privacy-dialog").close();
$("#privacy-delete").onclick = () => {
  $("#privacy-dialog").close();
  requestDeletion();
};
render();
