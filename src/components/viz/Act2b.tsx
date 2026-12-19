import { useEffect, useMemo, useRef, useState } from 'react';
import type { Slide } from '../../lib/types';
import { blueGridCounts, blueCellOf, data, trialsFor } from '../../lib/project';
import { Button, Range, Seg, VizHead } from './kit';

/* ── 6. Policy recipe ─────────────────────────────────────── */

export function PolicyRecipe({ slide }: { slide: Slide }) {
  const groups = (slide.visual.items ?? []) as Array<{ title: string; values: string[] }>;
  const [sel, setSel] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  return (
    <div className="viz policy-recipe">
      <VizHead title={<><b>The recipe</b> · same model, data and optimizer for all four experiments</>} right={<span className="chip on">seed 1000 · batch 8</span>} />
      <div className="pr-grid">
        <div className="pr-tabs">
          {groups.map((g, i) => (
            <button type="button" key={i} className={`pr-tab${sel === i ? ' on' : ''}`} onClick={() => setSel(i)}>
              <span className="pr-tab-n">{String(i + 1).padStart(2, '0')}</span>
              <b>{g.title}</b>
              <span className="pr-tab-c">{(g.values ?? []).length} settings</span>
            </button>
          ))}
          <div className="pr-note">
            <span className="mono tiny">FIXED ACROSS EXPERIMENTS</span>
            <p>Only the dataset, the number of updates and the checkpoint interval changed.</p>
          </div>
        </div>
        <div className="pr-values">
          {(groups[sel]?.values ?? []).map((v, i) => (
            <button
              type="button"
              key={i}
              className={`pr-val${hover === v ? ' on' : ''}`}
              onMouseEnter={() => setHover(v)}
              onMouseLeave={() => setHover(null)}
            >
              <span className="pr-val-i">{String(i + 1).padStart(2, '0')}</span>
              <span>{v}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── 7. Rollout trials: 50 real starts as dots ───────────── */

export function RolloutTrials({ slide }: { slide: Slide }) {
  const [seed, setSeed] = useState<'s42' | 's43'>('s42');
  const [onlyFail, setOnlyFail] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const trials = trialsFor('exp3', seed);
  const shown = trials.filter((t) => !onlyFail || t.ok === 0);
  const succ = trials.filter((t) => t.ok === 1).length;
  const W = 380;
  const H = 330;
  const padL = 34;
  const padR = 16;
  const padT = 16;
  const padB = 42;
  const px = (x: number) => padL + ((x - 8.8) / 0.2) * (W - padL - padR);
  const py = (y: number) => H - padB - ((y - 6.38) / 0.2) * (H - padT - padB);
  const hovered = hover !== null ? trials.find((t) => t.i === hover) : undefined;
  return (
    <div className="viz rollout-trials">
      <VizHead
        title={<><b>50 real trials</b> · one dot per start position</>}
        right={
          <>
            <Button active={onlyFail} onClick={() => setOnlyFail((f) => !f)}>failures only</Button>
            <Seg options={[{ value: 's42', label: 'SEED 42' }, { value: 's43', label: 'SEED 43' }]} value={seed} onChange={(v) => { setSeed(v); setHover(null); }} />
          </>
        }
      />
      <div className="rt-grid">
        <div className="rt-plot">
          <svg viewBox={`0 0 ${W} ${H}`} className="rt-svg">
            {/* area */}
            <rect x={px(8.8)} y={py(6.58)} width={px(9.0) - px(8.8)} height={py(6.38) - py(6.58)} fill="rgba(106,168,255,0.055)" stroke="rgba(148,177,209,0.3)" />
            {/* 2x2 cell lines */}
            <line x1={px(8.9)} y1={py(6.58)} x2={px(8.9)} y2={py(6.38)} stroke="rgba(148,177,209,0.28)" strokeDasharray="4 5" />
            <line x1={px(8.8)} y1={py(6.48)} x2={px(9.0)} y2={py(6.48)} stroke="rgba(148,177,209,0.28)" strokeDasharray="4 5" />
            {/* cell labels */}
            <g fontFamily="var(--mono)" fontSize="8.5" fill="#5e7084">
              <text x={px(8.805)} y={py(6.575) + 10}>LT</text>
              <text x={px(8.905)} y={py(6.575) + 10}>RT</text>
              <text x={px(8.805)} y={py(6.385) - 4}>LB</text>
              <text x={px(8.905)} y={py(6.385) - 4}>RB</text>
            </g>
            {/* axes labels */}
            <g fontFamily="var(--mono)" fontSize="8.5" fill="#61748a">
              <text x={(px(8.8) + px(9.0)) / 2} y={H - 14} textAnchor="middle">blue cup start x (m)</text>
              <text x={12} y={(py(6.58) + py(6.38)) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(py(6.58) + py(6.38)) / 2})`}>start y (m)</text>
              <text x={px(8.8)} y={H - 2} >8.80</text>
              <text x={px(9.0)} y={H - 2} textAnchor="end">9.00</text>
            </g>
            {/* dots */}
            {shown.map((t) => {
              const ok = t.ok === 1;
              const isHover = hover === t.i;
              return (
                <g key={t.i} transform={`translate(${px(t.bx)}, ${py(t.by)})`} onMouseEnter={() => setHover(t.i)} onMouseLeave={() => setHover(null)} style={{ cursor: 'pointer' }}>
                  {isHover ? <circle r="11" fill="none" stroke={ok ? '#5fe0a4' : '#ff7d86'} strokeWidth="1.3" opacity="0.85" /> : null}
                  <circle r={isHover ? 5.2 : 4.2} fill={ok ? '#5fe0a4' : '#ff7d86'} fillOpacity={ok ? 0.92 : 0.9} stroke="#0a1018" strokeWidth="1" />
                </g>
              );
            })}
          </svg>
          <div className="rt-legend">
            <span className="row" style={{ gap: 5 }}><i className="rt-dot ok" /> {slide.visual.labels?.success || 'succeeded'}</span>
            <span className="row" style={{ gap: 5 }}><i className="rt-dot fail" /> {slide.visual.labels?.failure || 'failed'}</span>
            <span className="muted ml-auto">cells: 2×2 · 10 cm</span>
          </div>
        </div>
        <div className="rt-side">
          <div className="rt-stat">
            <span className="rt-big">{succ}/50</span>
            <span className="rt-rate">{Math.round((succ / 50) * 100)}% success · seed {seed === 's42' ? 42 : 43}</span>
          </div>
          <div className="rt-hover">
            {hovered ? (
              <>
                <b>trial #{hovered.i}</b>
                <span className="mono">start ({hovered.bx.toFixed(2)}, {hovered.by.toFixed(2)}) · {blueCellOf(hovered.bx, hovered.by)}</span>
                <span style={{ color: hovered.ok ? '#5fe0a4' : '#ff7d86' }}>{hovered.ok ? 'succeeded' : 'failed'}</span>
              </>
            ) : (
              <span className="muted">Hover a dot to inspect that trial.</span>
            )}
          </div>
          <div className="rt-facts">
            {(slide.visual.items ?? []).slice(0, 3).map((it, i) => (
              <div key={i} className="rt-fact">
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

/* ── 8. Verification stack ────────────────────────────────── */

export function VerificationStack({ slide }: { slide: Slide }) {
  const items = (slide.visual.items ?? []) as Array<{ title: string; text: string; snippet: string }>;
  const [sel, setSel] = useState(2);
  const [walk, setWalk] = useState(false);
  useInterval(() => setSel((s) => (s + 1) % items.length), walk ? 1900 : null);
  const colors = ['#7dd3fc', '#6aa8ff', '#5fe0a4', '#ffc76b', '#ff86c8'];
  return (
    <div className="viz verification-stack">
      <VizHead
        title={<><b>The verification stack</b> · from meaning to a checked answer</>}
        right={<Button active={walk} onClick={() => setWalk((w) => !w)}>{walk ? 'Stop' : 'Walk the stack'}</Button>}
      />
      <div className="vs-grid">
        <div className="vs-layers">
          {items.map((it, i) => (
            <button
              type="button"
              key={i}
              className={`vs-layer${sel === i ? ' on' : ''}`}
              style={{ ['--c' as any]: colors[i % colors.length] }}
              onClick={() => { setSel(i); setWalk(false); }}
            >
              <span className="vs-index">{i + 1}</span>
              <span className="vs-name">{it.title}</span>
              <span className="vs-mark">→</span>
            </button>
          ))}
          <span className="vs-store mono">one store · {slide.visual.labels?.store || 'per dataset'}</span>
        </div>
        <div className="vs-detail">
          <div className="chip on" style={{ ['--act' as any]: colors[sel % colors.length] }}>layer {sel + 1} / {items.length}</div>
          <h4>{items[sel]?.title}</h4>
          <p>{items[sel]?.text}</p>
          <pre className="vs-snippet"><code>{items[sel]?.snippet}</code></pre>
        </div>
      </div>
    </div>
  );
}

function useInterval(fn: () => void, ms: number | null) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (ms == null) return;
    const id = window.setInterval(() => ref.current(), ms);
    return () => window.clearInterval(id);
  }, [ms]);
}

/* ── 9. The three generalization axes ─────────────────────── */

function AxisArt({ id, active }: { id: string; active: boolean }) {
  if (id === 'poses') {
    return (
      <svg viewBox="0 0 240 110" className="ax-art">
        <rect x="18" y="12" width="204" height="86" rx="6" fill="rgba(106,168,255,0.06)" stroke="rgba(106,168,255,0.45)" strokeDasharray="4 4" />
        <line x1="120" y1="12" x2="120" y2="98" stroke="rgba(148,177,209,0.2)" />
        <line x1="18" y1="55" x2="222" y2="55" stroke="rgba(148,177,209,0.2)" />
        {[[52, 30], [86, 76], [148, 40], [180, 70], [72, 48], [156, 84], [190, 26], [112, 88]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4.5" fill={active ? '#6aa8ff' : '#6b7f96'} />
        ))}
        <circle cx="52" cy="30" r="9" fill="none" stroke="#ff86c8" strokeOpacity={active ? 0.9 : 0.4} />
      </svg>
    );
  }
  if (id === 'aug') {
    return (
      <svg viewBox="0 0 240 110" className="ax-art">
        <defs>
          <linearGradient id="ax-light" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6b8bff" />
            <stop offset="50%" stopColor="#ffc76b" />
            <stop offset="100%" stopColor="#ff9d5c" />
          </linearGradient>
        </defs>
        <rect x="18" y="12" width="204" height="86" rx="8" fill="url(#ax-light)" opacity={active ? 0.85 : 0.4} />
        <line x1="120" y1="12" x2="120" y2="98" stroke="rgba(7,11,17,0.5)" />
        <line x1="18" y1="55" x2="222" y2="55" stroke="rgba(7,11,17,0.5)" />
        <circle cx="72" cy="34" r="12" fill="rgba(255,255,255,0.5)" />
        <text x="126" y="30" fontSize="8.5" fontFamily="var(--mono)" fill="#0a1018">3000 K</text>
        <text x="194" y="94" fontSize="8.5" fontFamily="var(--mono)" fill="#0a1018">6500 K</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 110" className="ax-art">
      <rect x="14" y="18" width="212" height="34" rx="8" fill="rgba(255,199,107,0.1)" stroke="rgba(255,199,107,0.42)" />
      <text x="26" y="39" fontSize="11" fill="#e9d6b1">pick up the <tspan fill="#ffc76b" fontWeight="700">blue cup</tspan>…</text>
      <rect x="14" y="60" width="212" height="34" rx="8" fill="rgba(179,164,255,0.08)" stroke="rgba(179,164,255,0.35)" strokeDasharray="4 4" />
      <text x="26" y="81" fontSize="11" fill="#cdc7ee">pick up the <tspan fill="#b3a4ff" fontWeight="700">blue object</tspan>…</text>
      <path d="M 214 52 C 222 56 222 60 214 64" stroke="rgba(148,177,209,0.5)" fill="none" />
    </svg>
  );
}

export function AxesPicker({ slide }: { slide: Slide }) {
  const items = (slide.visual.items ?? []) as Array<Record<string, any>>;
  const [sel, setSel] = useState(0);
  return (
    <div className="viz axes-picker">
      <VizHead title={<><b>Three ways to check a dataset</b> · the course asks for at least one</>} right={<span className="chip on">we used two</span>} />
      <div className="ax-cards">
        {items.map((it, i) => (
          <button type="button" key={i} className={`ax-card${sel === i ? ' on' : ''}`} onClick={() => setSel(i)}>
            <div className="ax-head">
              <span className="ax-code mono">{it.code}</span>
              {it.used ? <span className="ax-used">WE USED IT</span> : <span className="ax-used off">not picked</span>}
            </div>
            <AxisArt id={it.id} active={sel === i} />
            <div className="ax-name">{it.name}</div>
            <div className="ax-factor mono">{it.factor}</div>
          </button>
        ))}
      </div>
      <div className="ax-detail">
        <b>{items[sel]?.name}</b>
        <span>{items[sel]?.text}</span>
      </div>
    </div>
  );
}

/* ── 10. Coverage math live re-computation ────────────────── */

export function CoverageMath({ slide }: { slide: Slide }) {
  const [cells, setCells] = useState<2 | 3 | 4>(2);
  const [minimum, setMinimum] = useState(2);
  const points = data.coverage.v2.points.blue;
  const { counts, outside } = useMemo(() => blueGridCounts(points, cells), [cells, points]);
  const met = counts.flat().filter((c) => c >= minimum).length;
  const total = cells * cells;
  const max = Math.max(...counts.flat(), 1);
  const size = 268;
  const cw = size / cells;
  const svgH = 300;
  const top = 16;
  const colors = ['#6aa8ff', '#ff86c8', '#ffc76b', '#5fe0a4'];
  return (
    <div className="viz coverage-math">
      <VizHead title={<><b>Coverage is arithmetic</b> · area → cells → counts → threshold</>} right={<span className="readout">playing with the real v2 blue-cup positions (n = 84)</span>} />
      <div className="cm-grid">
        <div className="cm-plot">
          <svg viewBox={`0 0 300 ${svgH}`} className="cm-svg">
            <text x="12" y="12" fontSize="8.5" fontFamily="var(--mono)" fill="#61748a">blue-cup start box (m)</text>
            {counts.map((row, ry) =>
              row.map((c, cx) => {
                const x = 16 + cx * cw;
                const y = top + (cells - 1 - ry) * cw;
                const ok = c >= minimum;
                const alpha = 0.12 + 0.5 * (c / max);
                return (
                  <g key={`${cx}-${ry}`} transform={`translate(${x}, ${y})`}>
                    <rect
                      width={cw - 2}
                      height={cw - 2}
                      rx="5"
                      fill={ok ? 'rgba(95,224,164,' + alpha + ')' : c > 0 ? 'rgba(255,199,107,' + (0.1 + 0.35 * (c / max)) + ')' : 'rgba(148,177,209,0.05)'}
                      stroke={ok ? 'rgba(95,224,164,0.55)' : c > 0 ? 'rgba(255,199,107,0.45)' : 'rgba(148,177,209,0.18)'}
                      strokeWidth="1"
                    />
                    <text x={(cw - 2) / 2} y={(cw - 2) / 2 + 4} textAnchor="middle" fontSize={Math.min(18, 9 + cw / 16)} fontWeight="600" fill={ok ? '#e9fff5' : c > 0 ? '#ffe7b8' : '#60748a'} fontFamily="var(--display)">
                      {c}
                    </text>
                  </g>
                );
              }),
            )}
            <rect x={16} y={top} width={size - 2} height={size - 2} rx="5" fill="none" stroke="rgba(148,177,209,0.3)" />
            <text x="16" y={svgH - 8} fontSize="8.5" fontFamily="var(--mono)" fill="#61748a">x 8.80 → 9.00 m</text>
            <text x="284" y={svgH - 8} fontSize="8.5" fontFamily="var(--mono)" fill="#61748a" textAnchor="end" transform={`rotate(0)`}>y 6.38 → 6.58</text>
          </svg>
        </div>
        <div className="cm-side">
          <div className="cm-control">
            <span className="cm-control-l">Grid</span>
            <Seg options={[{ value: '2', label: '2×2' }, { value: '3', label: '3×3' }, { value: '4', label: '4×4' }]} value={String(cells)} onChange={(v) => setCells(Number(v) as 2 | 3 | 4)} />
          </div>
          <div className="cm-control">
            <span className="cm-control-l">{slide.visual.labels?.minimum || 'Minimum per cell'} <b className="mono">{minimum}</b></span>
            <Range value={minimum} min={1} max={8} step={1} onChange={setMinimum} track="#5fe0a4" />
          </div>
          <div className="cm-stats">
            <div className="cm-stat">
              <b style={{ color: met === total ? '#5fe0a4' : '#ffc76b' }}>{met}/{total}</b>
              <span>cells meet the minimum</span>
            </div>
            <div className="cm-stat">
              <b>{counts.flat().reduce((a, b) => a + b, 0)}</b>
              <span>demos counted in cells</span>
            </div>
            <div className="cm-stat">
              <b style={{ color: outside ? '#ffc76b' : '#5fe0a4' }}>{outside}</b>
              <span>outside the area (warnings)</span>
            </div>
          </div>
          <div className="cm-concepts">
            {(slide.visual.items ?? []).slice(0, 3).map((it: any, i: number) => (
              <div key={i} className="cm-concept">
                <span className="cm-concept-n" style={{ borderColor: colors[i] }}>{i + 1}</span>
                <span><b>{it.title}</b> {it.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
