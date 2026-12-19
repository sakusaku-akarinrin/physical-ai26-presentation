import { readFileSync } from 'node:fs';

const deck = JSON.parse(readFileSync(new URL('../src/content/deck.json', import.meta.url), 'utf8'));
const plan = JSON.parse(readFileSync(new URL('../.brief/slide-plan.json', import.meta.url), 'utf8'));
const errors = [];
const warn = [];
const ok = (cond, msg) => { if (!cond) errors.push(msg); };

ok(deck.meta && typeof deck.meta.title === 'string', 'meta.title missing');
for (const k of ['title', 'subtitle', 'tagline', 'eyebrow', 'course', 'team', 'readingNote', 'footer']) {
  ok(typeof deck.meta[k] === 'string' && deck.meta[k].length > 0, `meta.${k} missing`);
}
ok(Array.isArray(deck.acts) && deck.acts.length === 5, 'need 5 acts');
for (const a of deck.acts) for (const k of ['id', 'label', 'title', 'blurb']) ok(typeof a[k] === 'string' && a[k], `act ${a.id} missing ${k}`);
ok(Array.isArray(deck.slides) && deck.slides.length === 40, `need 40 slides, got ${deck.slides?.length}`);
ok(Array.isArray(deck.glossary) && deck.glossary.length >= 20, 'glossary too short');
ok(Array.isArray(deck.sources) && deck.sources.length >= 4, 'sources too few');

const byId = Object.fromEntries((deck.slides ?? []).map((s) => [s.id, s]));
const ordered = (deck.slides ?? []).map((s) => s.id).join(',');
ok(ordered === plan.slides.map((s) => s.id).join(','), 'slide order / ids differ from plan');

const expectLabels = {
  titleLab: ['try'],
  deliverable: [],
  goalLab: ['dx', 'dy', 'dz', 'topView', 'sideView'],
  deliverables: ['submission', 'presentation', 'slot'],
  diffusionFlow: ['horizon', 'execute'],
  rolloutTrials: ['success', 'failure'],
  verificationStack: ['store'],
  coverageMath: ['cells', 'minimum'],
  successBoard: ['hint'],
};

const counts = {
  titleLab: 3, deckMap: 3, whyLoop: 3, levelSwitch: 2, stackLayers: 5, workflowLoop: 4, taskTrio: 3, deliverables: 7,
  resetLab: 4, stateMachine: 7, recorder: 8, datasetBars: 3, diffusionFlow: 4, policyRecipe: 3, rolloutTrials: 3,
  verificationStack: 5, axesPicker: 3, coverageMath: 3, taskRank: 3, specLab: 2, collectionDelta: 7, pipelineStepper: 8,
  timeline: 4, expCard: 4, successBoard: 2, checkpointSweep: 2, lossChart: 2, coverageExplorer: 3, perCell: 2,
  limitations: 6, claimsLadder: 3, lessons: 5, futureWork: 5, resourcesLab: 6, closingLab: 3,
};

for (const ps of plan.slides) {
  const s = byId[ps.id];
  if (!s) { errors.push(`missing slide ${ps.id}`); continue; }
  for (const k of ['kicker', 'title', 'lead', 'notes']) ok(typeof s[k] === 'string' && s[k].length > 0, `${ps.id}: ${k} missing`);
  ok(s.act === ps.act, `${ps.id}: act ${s.act} != ${ps.act}`);
  ok(s.visual && s.visual.kind === ps.visual.kind, `${ps.id}: visual kind ${s.visual?.kind} != ${ps.visual.kind}`);
  if (!s.visual) continue;
  ok(typeof s.visual.caption === 'string' && s.visual.caption.length > 0, `${ps.id}: caption missing`);
  const need = counts[ps.visual.kind];
  if (need) ok(Array.isArray(s.visual.items) && s.visual.items.length === need, `${ps.id}: ${ps.visual.kind} needs ${need} items, got ${s.visual.items?.length}`);
  for (const lab of expectLabels[ps.visual.kind] ?? []) ok(s.visual.labels && s.visual.labels[lab], `${ps.id}: labels.${lab} missing`);
  if (ps.id === 'deliverables') ok(Array.isArray(s.visual.extra) && s.visual.extra.length === 3, 'deliverables: extra themes != 3');
  if (ps.id === 'resources') {
    for (const it of s.visual.items ?? []) {
      ok(it.label && it.what && /^https?:\/\//.test(it.href ?? ''), `resources item bad: ${JSON.stringify(it).slice(0, 80)}`);
    }
    ok(s.visual.labels?.team, 'resources labels.team missing');
  }
  if (ps.visual.kind === 'expCard') {
    ok(['exp1', 'exp2', 'exp3', 'exp4'].includes(s.visual.exp), `${ps.id}: visual.exp bad`);
    ok((s.visual.items ?? []).map((i) => i.label).join(',') === 'Question,Change,Evidence,Takeaway', `${ps.id}: lens labels wrong`);
  }
  if (ps.visual.kind === 'recorder') {
    const names = (s.visual.items ?? []).map((i) => i.name);
    for (const n of ['observation.state', 'observation.images.front', 'observation.images.wrist', 'action', 'object_position.<name>', 'lighting.rect_light', 'object_color.<name>', 'task_index']) {
      ok(names.includes(n), `recorder missing ${n}`);
    }
  }
  if (ps.visual.kind === 'collectionDelta') {
    for (const it of s.visual.items ?? []) ok(it.setting && it.stock && it.ours && it.why, `${ps.id}: collection row incomplete`);
  }
  if (ps.visual.kind === 'pipelineStepper') {
    for (const it of s.visual.items ?? []) ok(it.title && it.text && it.command, `${ps.id}: pipeline row incomplete`);
  }
  if (ps.visual.kind === 'limitations') for (const it of s.visual.items ?? []) ok(it.title && it.text && it.tag, `${ps.id}: limitation row incomplete`);
  if (ps.visual.kind === 'claimsLadder') for (const it of s.visual.items ?? []) ok(['Observed', 'Suggested', 'Not measured'].includes(it.level), `${ps.id}: claims level bad (${it.level})`);
}

const txt = JSON.stringify(deck);
ok(!txt.includes('\u2014'), 'em dash found (U+2014)');
ok(!/\u2014/.test(txt), 'em dash again');
for (const t of deck.glossary ?? []) ok(t.term && t.plain, 'glossary item incomplete');

if (errors.length) {
  console.error(`✗ content validation failed (${errors.length})`);
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}
console.log(`✓ deck.json valid: ${deck.slides.length} slides, ${deck.glossary.length} glossary terms, ${deck.sources.length} sources, no em dashes`);
