# Robot Learning from Evaluation Feedback: an interactive deck

A 40-slide, self-contained web presentation of Group 6's Physical AI (TAICA) course project at National Tsing Hua University, Fall 2026. It walks a reader with no PDF, no code and no simulator through the assignment, the pipeline the course teaches, and the four Cup Stacking experiments the team ran.

**Live:** https://physical-ai26-presentation.vercel.app

## Stack

- React 19 + TypeScript, bundled with Vite
- reveal.js 6 for the slide deck
- Hand-built SVG/HTML visualisations (no chart library), including live panels driven by the real rollout logs and verification-store graphs
- Self-hosted variable fonts (`@fontsource-variable`): Inter, Space Grotesk, JetBrains Mono

It is not plain HTML/CSS/JS: every slide is a React component and every data panel is interactive.

## Run locally

```bash
npm install
npm run dev        # http://127.0.0.1:5175
npm run validate   # checks src/content/deck.json against the slide plan
npm run build      # tsc --noEmit, validate, vite build
npm run preview
```

Navigation: arrow keys, click, swipe. `F` toggles fullscreen, `Esc` opens reveal's overview. The HUD in the bottom corner shows position and act.

## What is in here

| Path | What it is |
|---|---|
| `src/content/deck.json` | Every word of the presentation: 40 slides, 28 glossary terms, 6 source links |
| `src/components/viz/` | Interactive panels, one per visual kind |
| `src/data/project-data.json` | Numbers parsed from the experiment artifacts: rollout logs, verification-store TTL graphs, training logs |
| `scripts/build_project_data.py` | Parser that produced `project-data.json` from `.brief/raw/` |
| `scripts/validate-content.mjs` | Structural validation of `deck.json` |
| `public/figures/` | The two captured screenshots used in the deck (LeRobot visualizer, VNC rollout) and the original course-spec figures |

## Content provenance

- **Slide copy (titles, leads, bodies, panel items, captions, glossary, speaker notes)** was written by the Antigravity CLI (`agy`) from the project's own report, specs, experiment results and course documents, under `.brief/content-brief.md`. All numbers were checked against those sources; this repository does not include the source documents themselves.
- **Data** in `project-data.json` was parsed directly from the archived verification store (`dataset.ttl` for v2 and v3), the rollout JSONL logs for Experiments 3 and 4, and the two `train.log` files. Where the report rounds or folds a number, the deck follows the report; the interactive coverage grids state whether they show in-area counts or midpoint-folded counts.
- **Figures** `public/figures/lerobot_visualizer_v2.png` and `public/figures/rollout_vnc_seed42.png` come from the team's report artifacts.

The course project is Group 6's work. This deck was assembled by Akane.
