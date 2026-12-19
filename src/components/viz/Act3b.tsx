import { useMemo, useState } from 'react';
import type { Experiment, Slide } from '../../lib/types';
import { blueGridCounts, coveragePack, data, expById, fisherExact, wilson } from '../../lib/project';
import { Button, Seg, VizHead } from './kit';
import { useDeck } from '../../lib/deckContext';

const EXP_COLORS: Record<string, string> = { exp1: '#ffc76b', exp2: '#7dd3fc', exp3: '#5fe0a4', exp4: '#ff86c8' };

function ciBar(succ: number, n: number, color: string, width = 240) {
  const [lo, hi] = wilson(succ, n);
  const rate = succ / n;
  return (
    <svg viewBox={`0 0 ${width} 44`} className="ci-svg" style={{ width: '100%', height: 44 }}>
      <line x1="0" y1="22" x2={width} y2="22" stroke="rgba(148,177,209,0.18)" />
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <line key={t} x1={t * width} y1="16" x2={t * width} y2="28" stroke="rgba(148,177,209,0.22)" />
      ))}
      <line x1={lo * width} y1="22" x2={hi * width} y2="22" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      <line x1={lo * width} y1="15" x2={lo * width} y2="29" stroke={color} strokeWidth="2" />
      <line x1={hi * width} y1="15" x2={hi * width} y2="29" stroke={color} strokeWidth="2" />
      <circle cx={rate * width} cy="22" r="6.5" fill="#0c131c" stroke={color} strokeWidth="2.4" />
      <text x={rate * width} y="8" textAnchor="middle" fontSize="9" fontFamily="var(--mono)" fill={color}>{Math.round(rate * 100)}%</text>
      <text x="0" y="42" fontSize="8" fontFamily="var(--mono)" fill="#61748a">0%</text>
      <text x={width} y="42" textAnchor="end" fontSize="8" fontFamily="var(--mono)" fill="#61748a">100%</text>
    </svg>
  );
}

/* ── 7. Experiment card with lenses and live numbers ──────── */

export function ExpCard({ slide }: { slide: Slide }) {
  const { goToSlideId } = useDeck();
  const exp = expById(slide.visual.exp ?? 'exp1');
  const items = slide.visual.items ?? [];
  const [lens, setLens] = useState(0);
  const [seed, setSeed] = useState<'s42' | 's43' | 'pooled'>(exp.rollout.s43 ? 'pooled' : 's42');
  const color = EXP_COLORS[exp.id];
  const seedOpts: { value: 's42' | 's43' | 'pooled'; label: string }[] = [{ value: 's42', label: 'SEED 42' }];
  if (exp.rollout.s43) {
    seedOpts.push({ value: 's43', label: 'SEED 43' });
    seedOpts.push({ value: 'pooled', label: 'POOLED' });
  }
  const stat = useMemo(() => {
    if (seed === 'pooled') return exp.pooled;
    if (seed === 's43' && exp.rollout.s43) return { n: exp.rollout.s43.n, succ: exp.rollout.s43.succ, ci: wilson(exp.rollout.s43.succ, exp.rollout.s43.n).map((x) => x * 100) as [number, number] };
    const s = exp.rollout.s42!;
    return { n: s.n, succ: s.succ, ci: wilson(s.succ, s.n).map((x) => x * 100) as [number, number] };
  }, [exp, seed]);

  const attemptBar = () => {
    if (exp.id === 'exp3') {
      return (
        <div className="ec-comp">
          <span className="ec-caption">dataset reused · v2</span>
          <div className="ec-stack"><span style={{ width: '100%', background: 'linear-gradient(90deg,#2f6fd6,#67a6ff)' }} /></div>
          <div className="ec-comp-row"><span>84 episodes</span><span>49,980 frames</span></div>
        </div>
      );
    }
    if (exp.id === 'exp4') {
      return (
        <div className="ec-comp">
          <span className="ec-caption">v2 (84) + {exp.savedAdded} added = {exp.episodes}</span>
          <div className="ec-stack">
            <span style={{ width: `${(84 / exp.episodes) * 100}%`, background: 'linear-gradient(90deg,#2f6fd6,#67a6ff)' }} />
            <span style={{ width: `${((exp.savedAdded ?? 0) / exp.episodes) * 100}%`, background: 'linear-gradient(90deg,#d4509c,#ff86c8)' }} />
          </div>
          <div className="ec-comp-row"><span>84 + {exp.savedAdded} episodes</span><span>{exp.frames.toLocaleString()} frames</span></div>
        </div>
      );
    }
    return (
      <div className="ec-comp">
        <span className="ec-caption">{exp.attempts} attempts → {exp.saved} saved ({Math.round((exp.saveRate ?? 0) * 100)}%)</span>
        <div className="ec-stack">
          <span style={{ width: `${(exp.saved / exp.attempts) * 100}%`, background: 'linear-gradient(90deg,#2f6fd6,#67a6ff)' }} />
          <span style={{ width: `${((exp.attempts - exp.saved) / exp.attempts) * 100}%`, background: 'rgba(148,177,209,0.13)' }} />
        </div>
        <div className="ec-comp-row"><span>{exp.episodes} episodes · {exp.frames.toLocaleString()} frames</span><span>{exp.attempts} attempts</span></div>
      </div>
    );
  };

  return (
    <div className="viz exp-card">
      <div className="ec-head">
        <span className="ec-tag" style={{ color, borderColor: `${color}55`, background: `${color}14` }}>{exp.short.toUpperCase()}</span>
        <span className="ec-name">{exp.name}</span>
        <span className="ec-metas">
          <span className="chip">{exp.dataset} · {exp.datasetShort}</span>
          <span className="chip">run {exp.run}</span>
          <span className="chip">code {exp.code}</span>
          <span className="chip">{exp.date}</span>
        </span>
      </div>
      <div className="ec-body">
        <div className="ec-left">
          <div className="ec-lenses">
            {items.slice(0, 4).map((it: any, i: number) => (
              <button type="button" key={i} className={`ec-lens${lens === i ? ' on' : ''}`} onClick={() => setLens(i)}>
                {it.label}
              </button>
            ))}
          </div>
          <p className="ec-lens-text">{items[lens]?.text}</p>
          <div className="ec-mini-wrap">
            <span className="ec-mini-title mono">{exp.rollout.s43 ? "blue start cells · pooled success" : "blue start cells · success"}</span>
            <div className="ec-mini">
              {(['LT', 'RT', 'LB', 'RB'] as const).map((k) => {
                const c = exp.demoCells[k];
                const r = c.succ / c.n;
                const tone = r > 0.6 ? 'rgba(95,224,164,' : r > 0.3 ? 'rgba(255,199,107,' : 'rgba(255,125,134,';
                return (
                  <button type="button" key={k} className="ec-mini-cell" onClick={() => goToSlideId('cell-analysis')} style={{ background: `${tone}${0.08 + 0.3 * r})`, borderColor: `${tone}0.4)` }} title="Open cell analysis">
                    <span className="mono">{k}</span>
                    <b>{Math.round(r * 100)}%</b>
                    <span className="mono">{c.succ}/{c.n} · {c.demo} demos</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="ec-right">
          <div className="ec-evidence">
            <div className="ec-result">
              <div className="ec-result-head">
                <span className="mono tiny">ROLLOUT SUCCESS</span>
                {seedOpts.length > 1 ? <Seg options={seedOpts} value={seed} onChange={setSeed} /> : <span className="chip">seed 42</span>}
              </div>
              <div className="ec-big-row">
                <span className="ec-big">{stat.succ}<span className="ec-big-n">/{stat.n}</span></span>
                <span className="ec-pct">{Math.round((stat.succ / stat.n) * 100)}%</span>
              </div>
              {ciBar(stat.succ, stat.n, color)}
              <span className="ec-ci-label mono">Wilson 95% CI {Math.round(stat.ci[0])}–{Math.round(stat.ci[1])}%</span>
            </div>
            <div className="ec-side">
              <div className="ec-comp-block">{attemptBar()}</div>
              <div className="ec-stats">
                <div><span className="k">updates</span><b className="mono">{exp.updates.toLocaleString()}</b></div>
                <div><span className="k">epochs</span><b className="mono">{exp.epochs.toFixed(1)}</b></div>
                <div><span className="k">wall time</span><b className="mono">{exp.wall}</b></div>
                <div><span className="k">final loss</span><b className="mono">{exp.finalLossLabel}</b></div>
              </div>
              <div className="ec-verify">
                <div><span className="k">blue cov.</span><b className="mono">{exp.verification.blue}/4</b></div>
                <div><span className="k">pink cov.</span><b className="mono">{exp.verification.pink}/4</b></div>
                <div><span className="k">lighting</span><b className="mono">{exp.verification.light}/4</b></div>
                <div><span className="k">strict audit</span><b className="mono">{exp.verification.audit ?? 'not run'}</b></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 8. All four results with Wilson CIs + Fisher test ────── */

export function SuccessBoard({ slide }: { slide: Slide }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [hover, setHover] = useState<string | null>(null);
  const W = 720;
  const H = 292;
  const x0 = 118;
  const x1 = W - 30;
  const y0 = 18;
  const rowH = 64;
  const X = (v: number) => x0 + v * (x1 - x0);
  const toggle = (id: string) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < 2 ? [...s, id] : [s[1], id]));
  };
  const pair = selected.length === 2 ? selected.map(expById) : null;
  const p = pair ? fisherExact(pair[0].pooled.succ, pair[0].pooled.n - pair[0].pooled.succ, pair[1].pooled.succ, pair[1].pooled.n - pair[1].pooled.succ) : null;
  return (
    <div className="viz success-board">
      <VizHead
        title={<><b>All four results</b> · choose two bars to test the gap</>}
        right={<span className="readout">pooled seeds · Wilson 95% CI · two-sided Fisher exact</span>}
      />
      <div className="sb-grid">
        <div className="sb-chart">
          <svg viewBox={`0 0 ${W} ${H}`} className="sb-svg">
            {[0, 0.25, 0.5, 0.75, 1].map((t) => (
              <g key={t}>
                <line x1={X(t)} y1={y0} x2={X(t)} y2={y0 + 4 * rowH} stroke="rgba(148,177,209,0.12)" />
                <text x={X(t)} y={y0 + 4 * rowH + 16} textAnchor="middle" fontSize="9" fontFamily="var(--mono)" fill="#61748a">{Math.round(t * 100)}%</text>
              </g>
            ))}
            {data.experiments.map((e, i) => {
              const y = y0 + i * rowH + 14;
              const c = EXP_COLORS[e.id];
              const isSel = selected.includes(e.id);
              const rate = e.pooled.rate / 100;
              const [lo, hi] = e.pooled.ci.map((v) => v / 100);
              return (
                <g key={e.id} onMouseEnter={() => setHover(e.id)} onMouseLeave={() => setHover(null)} onClick={() => toggle(e.id)} style={{ cursor: 'pointer' }}>
                  {isSel || hover === e.id ? <rect x="4" y={y - 8} width={W - 8} height={54} rx="8" fill="rgba(255,255,255,0.04)" /> : null}
                  <text x="14" y={y + 20} fontSize="12.5" fontWeight="600" fill={isSel ? '#eef4fb' : '#c9d6e5'}>{e.short} · {e.name}</text>
                  <text x="14" y={y + 36} fontSize="9" fontFamily="var(--mono)" fill="#6f8196">{e.datasetShort} · {e.updates / 1000}k updates · {e.pooled.succ}/{e.pooled.n}</text>
                  <rect x={x0} y={y + 2} width={x1 - x0} height="24" rx="6" fill="rgba(148,177,209,0.08)" />
                  <rect x={x0} y={y + 2} width={(x1 - x0) * rate} height="24" rx="6" fill={c} opacity={isSel ? 0.95 : 0.72} />
                  <line x1={X(lo)} y1={y + 14} x2={X(hi)} y2={y + 14} stroke={isSel ? '#eef4fb' : c} strokeWidth="2" />
                  <line x1={X(lo)} y1={y + 4} x2={X(lo)} y2={y + 24} stroke={isSel ? '#eef4fb' : c} strokeWidth="2" />
                  <line x1={X(hi)} y1={y + 4} x2={X(hi)} y2={y + 24} stroke={isSel ? '#eef4fb' : c} strokeWidth="2" />
                  <circle cx={X(lo)} cy={y + 14} r="3" fill={isSel ? '#eef4fb' : c} />
                  <circle cx={X(hi)} cy={y + 14} r="3" fill={isSel ? '#eef4fb' : c} />
                  <text x={X(rate) + 10} y={y + 19} fontSize="13" fontWeight="600" fill="#07101a" fontFamily="var(--display)" textAnchor={rate > 0.82 ? 'end' : 'start'} style={{ pointerEvents: 'none' }}>
                    {Math.round(rate * 100)}%
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="sb-hint">{pair ? `${pair[0].short} vs ${pair[1].short} selected` : slide.visual.labels?.hint || 'Select two experiments to compare them'}</div>
        </div>
        <div className="sb-side">
          {pair ? (
            <div className="sb-pair">
              <div className="sb-pair-row">
                <span>{pair[0].short}</span>
                <b className="mono">{pair[0].pooled.succ}/{pair[0].pooled.n}</b>
                <span>{pair[0].pooled.rate}%</span>
              </div>
              <div className="sb-pair-row">
                <span>{pair[1].short}</span>
                <b className="mono">{pair[1].pooled.succ}/{pair[1].pooled.n}</b>
                <span>{pair[1].pooled.rate}%</span>
              </div>
              <div className="sb-pval">
                <span className="mono">two-sided Fisher exact</span>
                <b>p {p !== null && p < 0.001 ? '< 0.001' : `= ${p?.toFixed(3)}`}</b>
              </div>
            </div>
          ) : (
            <div className="sb-empty">
              <span className="mono">pick 2 bars</span>
            </div>
          )}
          <div className="sb-notes">
            {(slide.visual.items ?? []).slice(0, 2).map((it, i) => (
              <div key={i} className="sb-note">
                <b>{it.title}</b>
                <span>{it.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 9. Checkpoint sweep ──────────────────────────────────── */

export function CheckpointSweep({ slide }: { slide: Slide }) {
  const e2 = expById('exp2');
  const e3 = expById('exp3');
  const [series, setSeries] = useState<'both' | 'exp2' | 'exp3'>('both');
  const [focus, setFocus] = useState<{ exp: 'exp2' | 'exp3'; i: number }>({ exp: 'exp3', i: 3 });
  const W = 720;
  const H = 280;
  const x0 = 56;
  const x1 = W - 24;
  const y0 = 22;
  const y1 = H - 36;
  const X = (step: number) => x0 + (step / 60000) * (x1 - x0);
  const Y = (succ: number) => y1 - (succ / 50) * (y1 - y0);
  const seriesList = [
    { id: 'exp2' as const, exp: e2, color: '#7dd3fc' },
    { id: 'exp3' as const, exp: e3, color: '#5fe0a4' },
  ].filter((s) => series === 'both' || series === s.id);
  const focusExp = focus.exp === 'exp2' ? e2 : e3;
  const fp = focusExp.checkpoints[focus.i];
  return (
    <div className="viz checkpoint-sweep">
      <VizHead
        title={<><b>Success is not monotonic in training</b></>}
        right={<Seg options={[{ value: 'both', label: 'BOTH' }, { value: 'exp2', label: 'EXP 2' }, { value: 'exp3', label: 'EXP 3' }]} value={series} onChange={setSeries} />}
      />
      <div className="cs-grid">
        <div className="cs-chart">
          <svg viewBox={`0 0 ${W} ${H}`} className="cs-svg">
            {[0, 25, 50].map((s) => (
              <g key={s}>
                <line x1={x0} y1={Y(s)} x2={x1} y2={Y(s)} stroke="rgba(148,177,209,0.12)" />
                <text x={x0 - 8} y={Y(s) + 3} textAnchor="end" fontSize="9" fontFamily="var(--mono)" fill="#61748a">{s}</text>
              </g>
            ))}
            {[0, 15000, 30000, 45000, 60000].map((t) => (
              <g key={t}>
                <line x1={X(t)} y1={y0} x2={X(t)} y2={y1} stroke="rgba(148,177,209,0.08)" />
                <text x={X(t)} y={y1 + 18} textAnchor="middle" fontSize="9" fontFamily="var(--mono)" fill="#61748a">{t === 0 ? '0' : `${t / 1000}k`}</text>
              </g>
            ))}
            <text x={x0} y={H - 4} fontSize="8.5" fontFamily="var(--mono)" fill="#61748a">training updates</text>
            <text x={12} y={y0 - 8} fontSize="8.5" fontFamily="var(--mono)" fill="#61748a">successes / 50</text>
            {seriesList.map(({ id, exp, color }) => {
              const pts = exp.checkpoints.filter((c) => c.seed42 !== undefined);
              return (
                <g key={id}>
                  <polyline fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" points={pts.map((c) => `${X(c.step)},${Y(c.seed42!)}`).join(' ')} />
                  {pts.map((c, i) => {
                    const on = focus.exp === id && focus.i === i;
                    return (
                      <g key={i} onMouseEnter={() => setFocus({ exp: id, i })} style={{ cursor: 'pointer' }}>
                        {on ? <circle cx={X(c.step)} cy={Y(c.seed42!)} r="10" fill="none" stroke={color} strokeWidth="1.2" /> : null}
                        <circle cx={X(c.step)} cy={Y(c.seed42!)} r="5" fill="#0b1119" stroke={color} strokeWidth="2.4" />
                        <text x={X(c.step)} y={Y(c.seed42!) - 12} textAnchor="middle" fontSize="10.5" fontWeight="600" fill={on ? '#eef4fb' : '#9fb2c8'} fontFamily="var(--mono)">
                          {c.seed42}/50
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </svg>
          <div className="cs-legend">
            <span className="row" style={{ gap: 5 }}><i style={{ width: 14, height: 2, background: '#7dd3fc', display: 'inline-block' }} /> Exp 2 · 30k run</span>
            <span className="row" style={{ gap: 5 }}><i style={{ width: 14, height: 2, background: '#5fe0a4', display: 'inline-block' }} /> Exp 3 · 60k run</span>
          </div>
        </div>
        <div className="cs-side">
          <div className="cs-focus">
            <span className="mono tiny">{focus.exp === 'exp2' ? 'EXP 2' : 'EXP 3'} · checkpoint {fp?.step.toLocaleString()}</span>
            <div className="cs-focus-big">{fp?.seed42}<span>/50</span></div>
            <span className="mono">{Math.round(((fp?.seed42 ?? 0) / 50) * 100)}% on seed 42</span>
          </div>
          <div className="cs-notes">
            {(slide.visual.items ?? []).slice(0, 2).map((it: any, i: number) => (
              <div key={i} className="cs-note"><b>{it.title}</b><span>{it.text}</span></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 10. Training loss curves ─────────────────────────────── */

export function LossChart({ slide }: { slide: Slide }) {
  const [on, setOn] = useState({ exp3: true, exp4: true });
  const [log, setLog] = useState(true);
  const [hoverStep, setHoverStep] = useState<number | null>(null);
  const W = 700;
  const H = 280;
  const x0 = 56;
  const x1 = W - 22;
  const y0 = 20;
  const y1 = H - 36;
  const series = [
    { id: 'exp3' as const, color: '#5fe0a4', label: 'Exp 3 · 60k on v2', pts: data.loss.exp3, max: 60000 },
    { id: 'exp4' as const, color: '#ff86c8', label: 'Exp 4 · 30k on v3', pts: data.loss.exp4, max: 30000 },
  ];
  const allPts = series.flatMap((s) => s.pts);
  const linearMax = Math.max(...allPts.map((p) => p[1]));
  const X = (step: number) => x0 + (step / 60000) * (x1 - x0);
  const Y = (loss: number) => {
    if (!log) return y1 - (loss / linearMax) * (y1 - y0);
    const l = Math.log10(Math.max(loss, 0.0015));
    const a = Math.log10(0.0015);
    const b = Math.log10(1);
    return y1 - ((l - a) / (b - a)) * (y1 - y0);
  };
  const path = (pts: [number, number][]) => pts.map(([s, l], i) => `${i === 0 ? 'M' : 'L'}${X(s).toFixed(1)},${Y(l).toFixed(1)}`).join(' ');
  const hoverVals = hoverStep !== null
    ? series.map((s) => {
        let best = s.pts[0];
        for (const p of s.pts) if (Math.abs(p[0] - hoverStep) < Math.abs(best[0] - hoverStep)) best = p;
        return { id: s.id, step: best[0], loss: best[1], color: s.color };
      })
    : [];
  const yTicks = log ? [0.8, 0.3, 0.1, 0.03, 0.01, 0.003] : [0, 0.2, 0.4, 0.6, 0.8];
  return (
    <div className="viz loss-chart">
      <VizHead
        title={<><b>Training loss</b> · log scale</>}
        right={
          <>
            {series.map((s) => (
              <Button key={s.id} active={on[s.id]} onClick={() => setOn((o) => ({ ...o, [s.id]: !o[s.id] }))}>
                {s.id === 'exp3' ? 'EXP 3' : 'EXP 4'}
              </Button>
            ))}
            <Seg options={[{ value: 'log', label: 'LOG' }, { value: 'linear', label: 'LINEAR' }]} value={log ? 'log' : 'linear'} onChange={(v) => setLog(v === 'log')} />
          </>
        }
      />
      <div className="lc-grid">
        <div className="lc-chart">
          <svg viewBox={`0 0 ${W} ${H}`} className="lc-svg"
            onMouseMove={(e) => {
              const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
              const xv = ((e.clientX - rect.left) / rect.width) * W;
              const step = Math.max(0, Math.min(60000, ((xv - x0) / (x1 - x0)) * 60000));
              setHoverStep(Math.round(step / 200) * 200);
            }}
            onMouseLeave={() => setHoverStep(null)}
          >
            {yTicks.map((t) => (
              <g key={t}>
                <line x1={x0} y1={Y(t)} x2={x1} y2={Y(t)} stroke="rgba(148,177,209,0.1)" />
                <text x={x0 - 8} y={Y(t) + 3} textAnchor="end" fontSize="8.5" fontFamily="var(--mono)" fill="#61748a">{t}</text>
              </g>
            ))}
            {[0, 15000, 30000, 45000, 60000].map((t) => (
              <g key={t}>
                <line x1={X(t)} y1={y0} x2={X(t)} y2={y1} stroke="rgba(148,177,209,0.07)" />
                <text x={X(t)} y={y1 + 18} textAnchor="middle" fontSize="8.5" fontFamily="var(--mono)" fill="#61748a">{t === 0 ? '0' : `${t / 1000}k`}</text>
              </g>
            ))}
            <text x={x0} y={H - 4} fontSize="8.5" fontFamily="var(--mono)" fill="#61748a">training updates</text>
            {series.filter((s) => on[s.id]).map((s) => (
              <g key={s.id}>
                <path d={path(s.pts)} fill="none" stroke={s.color} strokeWidth="1.8" strokeLinejoin="round" />
                <circle cx={X(s.pts[s.pts.length - 1][0])} cy={Y(s.pts[s.pts.length - 1][1])} r="4.5" fill="#0b1119" stroke={s.color} strokeWidth="2" />
                <text x={X(s.pts[s.pts.length - 1][0]) - 8} y={Y(s.pts[s.pts.length - 1][1]) - 10} textAnchor="end" fontSize="10" fontFamily="var(--mono)" fill={s.color}>
                  {s.pts[s.pts.length - 1][1].toFixed(3)}
                </text>
              </g>
            ))}
            {hoverStep !== null ? (
              <line x1={X(hoverStep)} y1={y0} x2={X(hoverStep)} y2={y1} stroke="rgba(255,255,255,0.28)" strokeDasharray="3 3" />
            ) : null}
          </svg>
          <div className="lc-legend">
            {series.map((s) => (
              <span key={s.id} className="row" style={{ gap: 6 }}>
                <i style={{ width: 14, height: 2.5, background: s.color, display: 'inline-block' }} /> {s.label}
              </span>
            ))}
          </div>
        </div>
        <div className="lc-side">
          <div className="lc-hover">
            {hoverStep !== null && hoverVals.length ? (
              <>
                <span className="mono tiny">step ≈ {hoverVals[0].step.toLocaleString()}</span>
                {hoverVals.map((v) => (
                  <div key={v.id} className="lc-hover-row">
                    <span className="row" style={{ gap: 5 }}><i style={{ width: 8, height: 8, borderRadius: '50%', background: v.color, display: 'inline-block' }} />{v.id === 'exp3' ? 'Exp 3' : 'Exp 4'}</span>
                    <b className="mono">{v.loss.toFixed(3)}</b>
                  </div>
                ))}
              </>
            ) : (
              <span className="muted">Hover the chart to read a step.</span>
            )}
          </div>
          <div className="lc-notes">
            {(slide.visual.items ?? []).slice(0, 2).map((it: any, i: number) => (
              <div key={i} className="lc-note"><b>{it.title}</b><span>{it.text}</span></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 11. Coverage results across datasets ─────────────────── */

function MiniGrid({
  title,
  rows,
  counts,
  color,
  pass,
  n,
}: {
  title: string;
  rows: string[][];
  counts: Record<string, number>;
  color: string;
  pass?: string;
  n?: number;
}) {
  const cells = rows.flat();
  const met = cells.filter((c) => (counts[c] ?? 0) >= 2).length;
  return (
    <div className="ce-grid-card">
      <div className="ce-grid-head">
        <span className="ce-grid-title" style={{ color }}>{title}</span>
        <span className={`ce-grid-badge${met === 4 ? ' ok' : ' fail'}`}>{met}/4 cells</span>
      </div>
      <div className="ce-grid">
        {rows.map((row, ri) =>
          row.map((c) => {
            const nVal = counts[c] ?? 0;
            return (
              <div key={c} className={`ce-cell${nVal >= 2 ? ' ok' : ' fail'}`} title={`${c}: ${nVal} episodes`}>
                <span className="ce-cell-n">{nVal}</span>
                <span className="ce-cell-l mono">{c}</span>
              </div>
            );
          }),
        )}
      </div>
      <div className="ce-grid-foot mono">{pass ?? `min 2 per cell${n ? ` · n = ${n}` : ''}`}</div>
    </div>
  );
}

export function CoverageExplorer({ slide }: { slide: Slide }) {
  const [ds, setDs] = useState<'v1' | 'v2' | 'v3'>('v2');
  const notes = slide.visual.items ?? [];
  const v1Blue = { LT: 1, RT: 6, LB: 5, RB: 11 };
  const cov = ds === 'v3' ? coveragePack('v3') : coveragePack('v2');
  const BLUE = [['LT', 'RT'], ['LB', 'RB']];
  const PINK = [['LT', 'RT'], ['LB', 'RB']];
  const LIGHT = [['LoHot', 'HiHot'], ['LoCool', 'HiCool']];
  return (
    <div className="viz coverage-explorer">
      <VizHead
        title={<><b>What verification found</b> · counts are in-area demonstrations per cell</>}
        right={<Seg options={[{ value: 'v1', label: 'V1 · 24' }, { value: 'v2', label: 'V2 · 84' }, { value: 'v3', label: 'V3 · 125' }]} value={ds} onChange={setDs} />}
      />
      <div className="ce-grids">
        {ds === 'v1' ? (
          <>
            <MiniGrid title="blue cup" rows={BLUE} counts={v1Blue} color="#6aa8ff" pass="1 cell short: LT = 1 demo" n={24} />
            <div className="ce-v1">
              <div className="ce-v1-row ok"><span>pink cup</span><b>4/4 cells</b></div>
              <div className="ce-v1-row ok"><span>lighting</span><b>4/4 cells</b></div>
              <div className="ce-v1-row fail"><span>blue cup</span><b>3/4 cells</b></div>
              <div className="ce-v1-row muted"><span>strict audit</span><b>not run</b></div>
            </div>
          </>
        ) : (
          <>
            <MiniGrid title="blue cup" rows={BLUE} counts={cov.strict.blue} color="#6aa8ff" n={cov.episodes} />
            <MiniGrid title="pink cup" rows={PINK} counts={cov.strict.pink} color="#ff86c8" n={cov.episodes} />
            <MiniGrid title="lighting" rows={LIGHT} counts={cov.strict.light} color="#ffc76b" n={cov.episodes} />
          </>
        )}
        <div className="ce-side">
          {(notes as any[]).slice(0, 3).map((it, i) => (
            <div key={i} className="ce-note">
              <b>{it.title}</b>
              <span>{it.text}</span>
            </div>
          ))}
          {ds !== 'v1' ? (
            <div className="ce-warn mono">
              warnings: {cov.boundaryOutside.blue} blue, {cov.boundaryOutside.pink} pink outside area
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ── 12. Per-cell analysis (Exp 3 vs Exp 4) ───────────────── */

export function PerCell({ slide }: { slide: Slide }) {
  const [expId, setExpId] = useState<'exp3' | 'exp4'>('exp3');
  const exp = expById(expId);
  const [hover, setHover] = useState<string>('LT');
  const cells = exp.demoCells;
  const rows = [['LT', 'RT'], ['LB', 'RB']];
  const bands = (e: Experiment) => {
    const topS = ['LT', 'RT'].reduce((a, k) => a + e.demoCells[k].succ, 0);
    const topN = ['LT', 'RT'].reduce((a, k) => a + e.demoCells[k].n, 0);
    const botS = ['LB', 'RB'].reduce((a, k) => a + e.demoCells[k].succ, 0);
    const botN = ['LB', 'RB'].reduce((a, k) => a + e.demoCells[k].n, 0);
    return { top: [topS, topN] as [number, number], bot: [botS, botN] as [number, number] };
  };
  const b3 = bands(expById('exp3'));
  const b4 = bands(expById('exp4'));
  const maxBandN = 51;
  return (
    <div className="viz per-cell">
      <VizHead
        title={<><b>Where the failures are</b> · blue-cup start cells, both seeds pooled</>}
        right={<Seg options={[{ value: 'exp3', label: 'EXP 3 · v2' }, { value: 'exp4', label: 'EXP 4 · v3' }]} value={expId} onChange={setExpId} />}
      />
      <div className="pc-grid">
        <div className="pc-left">
          <div className="pc-matrix">
            {rows.map((row, ri) =>
              row.map((k) => {
                const c = cells[k];
                const r = c.succ / c.n;
                const bg = r > 0.6 ? 'rgba(95,224,164,' : r > 0.3 ? 'rgba(255,199,107,' : 'rgba(255,125,134,';
                const on = hover === k;
                return (
                  <button
                    type="button"
                    key={k}
                    className={`pc-cell${on ? ' on' : ''}`}
                    style={{ background: `${bg}${0.1 + 0.32 * r})`, borderColor: on ? '#eef4fb' : `${bg}0.45)` }}
                    onMouseEnter={() => setHover(k)}
                    onClick={() => setHover(k)}
                  >
                    <span className="pc-cell-tag mono">{k} · x {k.includes('R') ? '≥ 8.90' : '< 8.90'} · y {k.includes('T') ? '≥ 6.48' : '< 6.48'}</span>
                    <span className="pc-cell-rate">{Math.round(r * 100)}%</span>
                    <span className="pc-cell-sub mono">{c.succ}/{c.n} trials</span>
                    <span className="pc-cell-demo mono">demos {c.demo}</span>
                  </button>
                );
              }),
            )}
          </div>
          <div className="pc-hover">
            <b className="mono">{hover} cell</b>
            <span>{Math.round((cells[hover].succ / cells[hover].n) * 100)}% success · {cells[hover].succ}/{cells[hover].n} trials · {cells[hover].demo} training demos</span>
          </div>
        </div>
        <div className="pc-right">
          <div className="pc-bands">
            {[
              { name: 'top band · RT + LT', a: b3.top, b: b4.top },
              { name: 'bottom band · RB + LB', a: b3.bot, b: b4.bot },
            ].map((band) => (
              <div key={band.name} className="pc-band">
                <div className="pc-band-name mono">{band.name}</div>
                {[
                  { tag: 'Exp 3', d: band.a, color: '#5fe0a4' },
                  { tag: 'Exp 4', d: band.b, color: '#ff86c8' },
                ].map((s) => (
                  <div key={s.tag} className="pc-band-row">
                    <span className="mono">{s.tag}</span>
                    <span className="pc-band-bar"><span style={{ width: `${(s.d[1] / maxBandN) * 100}%`, background: s.color }} /></span>
                    <b className="mono">{s.d[0]}/{s.d[1]} · {Math.round((s.d[0] / s.d[1]) * 100)}%</b>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="pc-notes">
            {(slide.visual.items ?? []).slice(0, 2).map((it: any, i: number) => (
              <div key={i} className="pc-note"><b>{it.title}</b><span>{it.text}</span></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
