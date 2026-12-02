# The Boris Test

An independent, browser-local developer work-preference assessment across five dimensions: Prototyper, Builder, Sweeper, Grower, and Maintainer. It asks about intrinsic interest in activities, not skill, seniority, or professional experience.

## Important context

The Boris Test is inspired by Boris Cherny's five-archetype framework. It is not affiliated with, sponsored by, or officially endorsed by Boris Cherny, Anthropic, or any related organization. This is an exploratory, evidence-informed instrument, not a scientifically validated personality test. It must not be used for hiring, promotion, or performance evaluation.

## Development

This is a dependency-free static application using native JavaScript modules. With Node.js 22+ and Python 3 installed:

```sh
npm run check
python3 -m http.server 4173 --directory dist
```

Visit http://localhost:4173. Use an HTTP server rather than opening the HTML as a file, because browsers restrict module loading from file URLs. There is no install or build step. Fonts are served locally; the application makes no third-party runtime requests.

## Deployment

Live application: https://seanbud.github.io/boris-test/

Push to `main` to run tests and deploy `dist/` through `.github/workflows/pages.yml`. In the GitHub repository's Settings → Pages, choose **GitHub Actions** as the source. All asset paths are relative and navigation uses URL fragments, supporting the GitHub Pages repository subpath without redirects. No server, accounts, or transmitted responses are required. GitHub's normal web hosting infrastructure receives ordinary page requests; questionnaire responses stay in the browser.

## Architecture & privacy

- `dist/data.js`: versioned question bank and stable item IDs.
- `dist/state.js`: randomized order, response editing, validated local persistence and deletion.
- `dist/scoring.js`: deterministic scoring and tentative interpretation.
- `dist/visuals.js`: geometric insignias and SVG radar, with missing values left unplotted.
- `dist/export.js`: local PNG, plain text, and anonymous research JSON exports.
- `dist/app.js`: semantic application UI, navigation, keyboard support, and dialogs.
- `dist/methodology.js`: limitations, references, and progressive validation plan.
- `dist/styles.css` and `dist/finishing.css`: tokens, responsive layout, motion, and print rules.

The browser stores one assessment under `boris-test-v1`. Storage failures are reported without interrupting the current session. Research export requires an explicit choice and only downloads a file; there is no transmission endpoint. Completion time is elapsed time including breaks. Clear or restart controls remove the saved assessment after confirmation.

## Measurement limitations & validation

The five conceptual dimensions have not been established empirically. Hypothetical interest can differ from actual enjoyment, and self-report can reflect social desirability and other biases. Preferences may change. Scores have no norms, reliability claims, or employment-assessment validity. The methodology page documents content review, cognitive interviews, usability pilots, ordinal factor analysis, independent confirmation, omega and retest reliability, invariance and differential item functioning, external validation, and transparent versioning.

## Manual verification

Automated regression coverage includes score bounds, neutral and uncertain answers, independent dimensions, edits, randomized-order persistence, deletion, blocked browser storage, malformed saved data, partial-profile interpretation, private share URLs, and valid SVG card attributes when scores are missing. Run `npm run check` before deployment.

When revisiting the instructions, use **Return to assessment** and verify that the question order and answers are preserved. The Privacy menu provides local deletion during incomplete assessments as well as after completion. Dialogs have accessible names, and standard browser focus and reduced-motion behavior are preserved. These checks are not a substitute for an independent assistive-technology audit.

Interpretive cutoffs (including the ten-point “close scores” convention) are descriptive writing heuristics, not validated thresholds or population norms. Missing dimensions are explicitly excluded from overall interpretations.

Complete an assessment using both numeric choices and uncertainty; refresh midway to confirm order and answers resume. Edit an answer after completion and verify recalculation. Use at least two uncertain responses within one dimension to verify an unavailable score and radar gap. Check PNG and JSON downloads, plain-text copying, print preview, keyboard focus, reduced-motion settings, 375px mobile layout, and local data deletion.

## Attribution

Framework: [Boris Cherny's original post](https://x.com/bcherny/status/2071379474277613732). Measurement references are linked in the methodology page and do not validate this instrument. DM Sans, DM Mono, and Fraunces are distributed under the SIL Open Font License; license notices are included in `dist/fonts/`.

## Scoring

Each dimension has five equally weighted interest items. The score is `((mean valid response - 1) / 4) × 100`; "Can't judge" is excluded, at least four valid responses are required, and displayed scores are rounded to the nearest five. Exposure is collected separately and never affects preference scores.

## Contributing

Keep item IDs stable, increment the questionnaire version when changing item wording or scoring, preserve the client-only privacy model, and add tests for scoring behavior. Methodological changes should be documented on the in-app methodology page.
