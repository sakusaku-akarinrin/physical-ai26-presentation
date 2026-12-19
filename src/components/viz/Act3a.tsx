import { useEffect, useState } from 'react';
import type { Slide } from '../../lib/types';
import { data } from '../../lib/project';
import { Button, Range, Seg, VizHead } from './kit';

/* ── 1. Why Cup Stacking: rank the three tasks ────────────── */

export function TaskRank({ slide }: { slide: Slide }) {
  const items = (slide.visual.items ?? []) as Array<Record<string, any>>;
  const [metric, setMetric] = useState<'seconds' | 'objects'>('seconds');
  const [sel, setSel] = useState(items.findIndex((it) => /cup/i.test(it.name ?? '')));
  const value = (it: any) => (metric === 'seconds' ? Number(it.seconds) : Number(it.objects));
  const max = Math.max(...items.map(value), 1);
  const sorted: Array<Record<string, any> & { i: number }> = [...items].map((it, i) => ({ ...(it as Record<string, any>), i })).sort((a, b) => value(a) - value(b));
  return (
    <div className="viz task-rank">
      <VizHead
        title={<><b>Choosing a task</b> · shortest, fewest objects</>}
        right={<Seg options={[{ value: 'seconds', label: 'EPISODE LENGTH' }, { value: 'objects', label: 'TRACKED OBJECTS' }]} value={metric} onChange={setMetric} />}
      />
      <div className="tr-list">
        {sorted.map((it, rank) => {
          const on = sel === it.i;
          const v = value(it);
          return (
            <button type="button" key={it.i} className={`tr-row${on ? ' on' : ''}`} onClick={() => setSel(it.i)}>
              <span className="tr-rank">{rank + 1}</span>
              <span className="tr-name">
                <b>{it.name}</b>
                {on ? <span>{it.why}</span> : null}
              </span>
              <span className="tr-bar-wrap">
                <span className="tr-bar" style={{ width: `${(v / max) * 100}%` }} />
              </span>
              <span className="tr-val mono">{metric === 'seconds' ? `${v} s` : `${v} objects`}</span>
              {it.i === items.findIndex((x) => /cup/i.test(x.name ?? '')) ? <span className="tr-star">OUR PICK</span> : null}
            </button>
          );
        })}
      </div>
      <div className="tr-foot">
        <span className="mono tiny">{metric === 'seconds' ? 'shorter episode = fewer seconds of chance to fail' : 'fewer tracked objects = simpler scene'}</span>
      </div>
    </div>
  );
}

/* ── 2. Goal lab: slide the offsets, see the success rule ─── */

export function GoalLab({ slide }: { slide: Slide }) {
  const [dx, setDx] = useState(1);
  const [dy, setDy] = useState(-1);
  const [dz, setDz] = useState(9);
  const ok = Math.abs(dx) <= 2 && Math.abs(dy) <= 2 && dz >= 8 && dz <= 10;
  const labels = slide.visual.labels ?? {};
  const S = 17;
  const C = 150;
  const side = 300;
  const dv = 10.5;
  const pinkTop = 186;
  const blueY = pinkTop - dz * dv;
  return (
    <div className="viz goal-lab">
      <VizHead
        title={<><b>The graded goal state</b> · within 2 cm in x and y, 8–10 cm up</>}
        right={
          <>
            <Button onClick={() => { setDx(1); setDy(-1); setDz(9); }}>Passing stack</Button>
            <Button onClick={() => { setDx(-4); setDy(3); setDz(4); }}>Miss</Button>
          </>
        }
      />
      <div className="gl-grid">
        <div className="gl-views">
          <svg viewBox="0 0 520 288" className="gl-svg">
            {/* TOP VIEW */}
            <text x="16" y="18" fontSize="9.5" fontFamily="var(--mono)" fill="#8c9db2" letterSpacing="0.08em">
              {(labels.topView || 'top view').toUpperCase()}
            </text>
            <g transform="translate(16, 26)">
              <rect width="270" height="250" rx="8" fill="rgba(6,10,16,0.55)" stroke="rgba(148,177,209,0.14)" />
              {/* tolerance square ±2 cm around pink */}
              <rect x={C - 2 * S} y={C - 2 * S} width={4 * S} height={4 * S} fill="rgba(95,224,164,0.08)" stroke="rgba(95,224,164,0.65)" strokeDasharray="5 4" />
              <text x={C} y={C - 2 * S - 8} textAnchor="middle" fontSize="8.5" fontFamily="var(--mono)" fill="#7fd6b0">±2 cm target</text>
              {/* axes */}
              <line x1="16" y1={C} x2="254" y2={C} stroke="rgba(148,177,209,0.2)" />
              <line x1={C} y1="14" x2={C} y2="238" stroke="rgba(148,177,209,0.2)" />
              <text x="254" y={C - 6} fontSize="8" fontFamily="var(--mono)" fill="#61748a" textAnchor="end">+x</text>
              <text x={C + 6} y="22" fontSize="8" fontFamily="var(--mono)" fill="#61748a">+y</text>
              {/* pink target */}
              <circle cx={C} cy={C} r="26" fill="rgba(255,134,200,0.2)" stroke="#ff86c8" strokeWidth="1.5" />
              <circle cx={C} cy={C} r="14" fill="#ff86c8" opacity="0.85" />
              <text x={C} y={C + 44} textAnchor="middle" fontSize="9" fontFamily="var(--mono)" fill="#ffb3dc">pink cup (target)</text>
              {/* blue cup */}
              <g transform={`translate(${C + dx * S}, ${C - dy * S})`} style={{ transition: 'transform 220ms ease-out' }}>
                <circle r="26" fill="rgba(106,168,255,0.2)" stroke={ok ? '#5fe0a4' : '#6aa8ff'} strokeWidth="1.5" />
                <circle r="14" fill="#6aa8ff" opacity="0.9" />
                <text y="-32" textAnchor="middle" fontSize="9" fontFamily="var(--mono)" fill="#a9ccff">blue cup</text>
              </g>
              <text x="14" y="242" fontSize="8" fontFamily="var(--mono)" fill="#61748a">schematically enlarged</text>
            </g>

            {/* SIDE VIEW */}
            <text x="304" y="18" fontSize="9.5" fontFamily="var(--mono)" fill="#8c9db2" letterSpacing="0.08em">
              {(labels.sideView || 'side view').toUpperCase()}
            </text>
            <g transform="translate(304, 26)">
              <rect width="200" height="250" rx="8" fill="rgba(6,10,16,0.55)" stroke="rgba(148,177,209,0.14)" />
              {/* table */}
              <line x1="14" y1="226" x2="186" y2="226" stroke="rgba(148,177,209,0.4)" strokeWidth="2" />
              <rect x="14" y="226" width="172" height="8" fill="rgba(148,177,209,0.12)" />
              {/* accepted height band */}
              <rect x="34" y={pinkTop - 10 * dv} width="132" height={2 * dv} fill="rgba(95,224,164,0.14)" stroke="rgba(95,224,164,0.5)" strokeDasharray="4 4" />
              <text x="166" y={pinkTop - 10 * dv + 3} textAnchor="end" fontSize="8" fontFamily="var(--mono)" fill="#7fd6b0">10 cm</text>
              <text x="166" y={pinkTop - 8 * dv + 3} textAnchor="end" fontSize="8" fontFamily="var(--mono)" fill="#7fd6b0">8 cm</text>
              {/* pink cup */}
              <g transform={`translate(72, ${pinkTop})`}>
                <rect width="56" height="40" rx="5" fill="#ff86c8" />
                <ellipse cx="28" cy="0" rx="28" ry="6" fill="#ffc3e3" />
              </g>
              {/* blue cup */}
              <g transform={`translate(72, ${blueY - 40})`} style={{ transition: 'transform 220ms ease-out' }}>
                <rect width="56" height="40" rx="5" fill="#6aa8ff" />
                <ellipse cx="28" cy="0" rx="28" ry="6" fill="#cfe3ff" />
              </g>
              {/* dimension arrow */}
              <line x1="50" y1={pinkTop} x2="50" y2={blueY} stroke={ok ? '#5fe0a4' : '#ffc76b'} strokeWidth="1.3" />
              <path d={`M46 ${blueY} L50 ${blueY + 5} L54 ${blueY} M46 ${pinkTop} L50 ${pinkTop - 5} L54 ${pinkTop}`} stroke={ok ? '#5fe0a4' : '#ffc76b'} fill="none" strokeWidth="1.3" />
              <text x="22" y={(pinkTop + blueY) / 2} fontSize="8" fontFamily="var(--mono)" fill={ok ? '#7fd6b0' : '#ffc76b'}>{dz} cm</text>
              <text x="100" y="244" textAnchor="middle" fontSize="8" fontFamily="var(--mono)" fill="#61748a">pink top → blue base</text>
            </g>
            {/* status */}
            <g transform="translate(394, 14)">
              <rect width="112" height="24" rx="12" fill={ok ? 'rgba(95,224,164,0.16)' : 'rgba(255,125,134,0.14)'} stroke={ok ? 'rgba(95,224,164,0.65)' : 'rgba(255,125,134,0.55)'} />
              <text x="56" y="16" textAnchor="middle" fontSize="10" fontFamily="var(--mono)" fill={ok ? '#9fe8c6' : '#ffb3b8'}>
                {ok ? 'SUCCESS' : 'NOT YET'}
              </text>
            </g>
          </svg>
        </div>
        <div className="gl-controls">
          <div className="gl-c">
            <label><span>{labels.dx || 'x offset'}</span><b className="mono">{dx > 0 ? '+' : ''}{dx} cm</b></label>
            <Range value={dx} min={-5} max={5} step={0.5} onChange={setDx} track="#6aa8ff" />
            <span className="gl-rule">allowed |dx| ≤ 2 cm</span>
          </div>
          <div className="gl-c">
            <label><span>{labels.dy || 'y offset'}</span><b className="mono">{dy > 0 ? '+' : ''}{dy} cm</b></label>
            <Range value={dy} min={-5} max={5} step={0.5} onChange={setDy} track="#ff86c8" />
            <span className="gl-rule">allowed |dy| ≤ 2 cm</span>
          </div>
          <div className="gl-c">
            <label><span>{labels.dz || labels.height || 'height'}</span><b className="mono">{dz} cm</b></label>
            <Range value={dz} min={0} max={15} step={0.5} onChange={setDz} track="#5fe0a4" />
            <span className="gl-rule">allowed 8–10 cm</span>
          </div>
          <div className="gl-mini">
            {[
              ['|dx|', Math.abs(dx).toFixed(1), '2'],
              ['|dy|', Math.abs(dy).toFixed(1), '2'],
              ['dz', dz.toFixed(1), '8–10'],
            ].map(([k, v, r]) => (
              <div key={k} className="gl-mini-row">
                <span className="mono">{k}</span>
                <span className="mono v">{v}</span>
                <span className="mono r">need {r}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 3. The two filled specs, with real counts ────────────── */

export function SpecLab({ slide }: { slide: Slide }) {
  const items = (slide.visual.items ?? []) as Array<{ title: string; text: string }>;
  const [axis, setAxis] = useState<'poses' | 'aug'>('poses');
  const [overlay, setOverlay] = useState(true);
  const cov = data.coverage.v2;
  const blueCounts = cov.fold.blue; // report convention (midpoint-folded)
  const pinkCounts = cov.fold.pink;
  const lightCounts = cov.strict.light;

  const drawPoses = () => {
    const x0 = 40, y0 = 24, w = 470, h = 226;
    const X = (x: number) => x0 + ((x - 8.78) / 0.44) * w;
    const Y = (y: number) => y0 + h - ((y - 6.36) / 0.24) * h;
    const cell = (rows: [string, string][], name: string, color: string, xMin: number, xMax: number) => (
      <g>
        <rect x={X(xMin)} y={Y(6.58)} width={X(xMax) - X(xMin)} height={Y(6.38) - Y(6.58)} fill={color} fillOpacity="0.07" stroke={color} strokeOpacity="0.65" strokeDasharray="5 4" />
        {[0, 1].map((r) =>
          [0, 1].map((c) => {
            const key = (c === 0 ? 'L' : 'R') + (r === 1 ? 'T' : 'B');
            const cx = X(xMin) + ((c + 0.5) / 2) * (X(xMax) - X(xMin));
            const cy = Y(6.58) + ((r + 0.5) / 2) * (Y(6.38) - Y(6.58));
            const n = rows[0][0] === 'RT' ? blueCounts[key] : pinkCounts[key];
            return (
              <g key={key}>
                <rect x={cx - (X(xMax) - X(xMin)) / 4 + 2} y={cy - (Y(6.38) - Y(6.58)) / 4 + 2} width={(X(xMax) - X(xMin)) / 2 - 4} height={(Y(6.38) - Y(6.58)) / 2 - 4} fill="none" stroke="rgba(148,177,209,0.2)" strokeDasharray="3 3" />
                {overlay ? (
                  <text x={cx} y={cy + 4} textAnchor="middle" fontSize="15" fontWeight="600" fill={n >= 2 ? '#dff8ec' : '#ffc76b'} fontFamily="var(--display)">{n}</text>
                ) : null}
              </g>
            );
          }),
        )}
        <text x={X((xMin + xMax) / 2)} y={Y(6.58) - 8} textAnchor="middle" fontSize="9" fontFamily="var(--mono)" fill={color}>{name}</text>
      </g>
    );
    return (
      <svg viewBox="0 0 560 300" className="sp-svg">
        {cell([['LT', 'RT'], ['LB', 'RB']], 'blue cup area', '#6aa8ff', 8.8, 9.0)}
        {cell([['LT', 'RT'], ['LB', 'RB']], 'pink cup area', '#ff86c8', 9.0, 9.2)}
        <line x1={X(9.0)} y1={Y(6.58)} x2={X(9.0)} y2={Y(6.38)} stroke="rgba(255,255,255,0.25)" />
        {['8.80', '9.00', '9.20'].map((t) => (
          <text key={t} x={X(Number(t))} y={y0 + h + 16} textAnchor="middle" fontSize="8.5" fontFamily="var(--mono)" fill="#61748a">{t}</text>
        ))}
        {['6.58', '6.48', '6.38'].map((t) => (
          <text key={t} x={x0 - 6} y={Y(Number(t)) + 3} textAnchor="end" fontSize="8.5" fontFamily="var(--mono)" fill="#61748a">{t}</text>
        ))}
        <text x="470" y="286" textAnchor="end" fontSize="8.5" fontFamily="var(--mono)" fill="#61748a">x (m) → · y (m) ↑</text>
        <g transform="translate(430, 18)">
          <rect width="112" height="24" rx="12" fill="rgba(95,224,164,0.12)" stroke="rgba(95,224,164,0.45)" />
          <text x="56" y="16" textAnchor="middle" fontSize="9.5" fontFamily="var(--mono)" fill="#9fe8c6">≥ 2 per cell</text>
        </g>
      </svg>
    );
  };

  const drawAug = () => {
    const x0 = 78, y0 = 22, w = 400, h = 232;
    const IMin = 2500, IMax = 8000, TMin = 3000, TMax = 6500;
    const X = (v: number) => x0 + ((v - IMin) / (IMax - IMin)) * w;
    const Y = (t: number) => y0 + h - ((t - TMin) / (TMax - TMin)) * h;
    const cells = [
      { key: 'LoHot', x: IMin, y: 4750, cx: 5250, cy: TMax },
      { key: 'HiHot', x: 5250, y: 4750, cx: IMax, cy: TMax },
      { key: 'LoCool', x: IMin, y: TMin, cx: 5250, cy: 4750 },
      { key: 'HiCool', x: 5250, y: TMin, cx: IMax, cy: 4750 },
    ];
    return (
      <svg viewBox="0 0 560 300" className="sp-svg">
        <defs>
          <linearGradient id="sp-lightg" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#3a4f9e" />
            <stop offset="55%" stopColor="#ffc76b" />
            <stop offset="100%" stopColor="#ff8c5a" />
          </linearGradient>
        </defs>
        <rect x={x0} y={y0} width={w} height={h} fill="url(#sp-lightg)" opacity="0.25" stroke="rgba(148,177,209,0.35)" rx="4" />
        {cells.map((c) => {
          const n = lightCounts[c.key];
          return (
            <g key={c.key}>
              <rect x={X(c.x)} y={Y(c.y)} width={X(c.cx) - X(c.x)} height={Y(c.y) - Y(c.cy)} fill="none" stroke="rgba(255,255,255,0.3)" strokeDasharray="4 4" />
              {overlay ? (
                <text x={(X(c.x) + X(c.cx)) / 2} y={(Y(c.y) + Y(c.cy)) / 2 + 4} textAnchor="middle" fontSize="17" fontWeight="600" fill="#fff" fontFamily="var(--display)">{n}</text>
              ) : null}
            </g>
          );
        })}
        {['2500', '5250', '8000'].map((t) => (
          <text key={t} x={X(Number(t))} y={y0 + h + 16} textAnchor="middle" fontSize="8.5" fontFamily="var(--mono)" fill="#61748a">{t}</text>
        ))}
        {['3000', '4750', '6500'].map((t) => (
          <text key={t} x={x0 - 6} y={Y(Number(t)) + 3} textAnchor="end" fontSize="8.5" fontFamily="var(--mono)" fill="#61748a">{t}</text>
        ))}
        <text x={x0 + w / 2} y={y0 + h + 30} textAnchor="middle" fontSize="9" fontFamily="var(--mono)" fill="#61748a">light intensity (USD units)</text>
        <text x="18" y={y0 + h / 2} textAnchor="middle" fontSize="9" fontFamily="var(--mono)" fill="#61748a" transform={`rotate(-90 18 ${y0 + h / 2})`}>colour temperature (K)</text>
        <g transform="translate(430, 18)">
          <rect width="112" height="24" rx="12" fill="rgba(95,224,164,0.12)" stroke="rgba(95,224,164,0.45)" />
          <text x="56" y="16" textAnchor="middle" fontSize="9.5" fontFamily="var(--mono)" fill="#9fe8c6">≥ 2 per cell</text>
        </g>
      </svg>
    );
  };

  return (
    <div className="viz spec-lab">
      <VizHead
        title={<><b>Our two specs</b> · numbers chosen to match the evaluator</>}
        right={
          <>
            <Seg options={[{ value: 'poses', label: 'OBJECT POSES' }, { value: 'aug', label: 'IMAGE AUGMENTATIONS' }]} value={axis} onChange={setAxis} />
            <Button active={overlay} onClick={() => setOverlay((o) => !o)}>{overlay ? 'v2 counts on' : 'show v2 counts'}</Button>
          </>
        }
      />
      <div className="sp-grid">
        <div className="sp-plot">{axis === 'poses' ? drawPoses() : drawAug()}</div>
        <div className="sp-side">
          {items.map((it, i) => (
            <div key={i} className={`sp-card${(axis === 'poses' ? i === 0 : i === 1) ? ' on' : ''}`}>
              <b>{it.title}</b>
              <span>{it.text}</span>
            </div>
          ))}
          <div className="sp-legend-row">
            <span className="chip">2×2 grid</span>
            <span className="chip">10 cm cells</span>
            <span className="chip">min 2 / cell</span>
            <span className="chip on">v2 · n = 84</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 4. Collection-side changes: stock vs ours ────────────── */

export function CollectionDelta({ slide }: { slide: Slide }) {
  const rows = (slide.visual.items ?? []) as Array<Record<string, any>>;
  const [mode, setMode] = useState<'stock' | 'ours'>('ours');
  const [sel, setSel] = useState(0);
  return (
    <div className="viz collection-delta">
      <VizHead
        title={<><b>Declared collection changes</b> · the grader's eval file stays untouched</>}
        right={<Seg options={[{ value: 'stock', label: 'STOCK DEFAULTS' }, { value: 'ours', label: 'OUR COLLECTION' }]} value={mode} onChange={setMode} />}
      />
      <div className="cd-table">
        {rows.map((r, i) => (
          <button type="button" key={i} className={`cd-row${sel === i ? ' on' : ''}`} onClick={() => setSel(i)}>
            <span className="cd-setting">{r.setting}</span>
            <span className={`cd-val ${mode}`}>
              {mode === 'stock' ? r.stock : r.ours}
            </span>
            <span className="cd-why">{r.why}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── 5. Pipeline stepper ──────────────────────────────────── */

export function PipelineStepper({ slide }: { slide: Slide }) {
  const items = (slide.visual.items ?? []) as Array<Record<string, any>>;
  const [sel, setSel] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setSel((s) => (s >= items.length - 1 ? 0 : s + 1)), 1700);
    return () => window.clearInterval(id);
  }, [playing, items.length]);
  const it = items[sel] ?? {};
  return (
    <div className="viz pipeline-stepper">
      <VizHead
        title={<><b>One script runs the whole chain</b> · eight stages</>}
        right={
          <>
            <Button onClick={() => setSel((s) => Math.max(0, s - 1))}>←</Button>
            <Button active={playing} onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause' : 'Play pipeline'}</Button>
            <Button onClick={() => setSel((s) => Math.min(items.length - 1, s + 1))}>→</Button>
          </>
        }
      />
      <div className="ps-track">
        {items.map((s, i) => (
          <button
            type="button"
            key={i}
            className={`ps-node${sel === i ? ' on' : ''}${i < sel ? ' done' : ''}`}
            onClick={() => { setSel(i); setPlaying(false); }}
            title={s.text}
          >
            <span className="ps-n">{i + 1}</span>
            <span className="ps-label">{s.title}</span>
          </button>
        ))}
        <div className="ps-rail" style={{ left: `calc(${(sel / (items.length - 1)) * 100}% * 0.88 + 5%)` }} />
      </div>
      <div className="ps-detail">
        <div className="ps-detail-head">
          <span className="mono ps-stage">stage {sel + 1} / {items.length}</span>
          <b>{it.title}</b>
        </div>
        <p>{it.text}</p>
        <pre className="ps-cmd"><span className="ps-prompt">$</span> <code>{it.command}</code></pre>
      </div>
    </div>
  );
}

/* ── 6. Four-experiment timeline ──────────────────────────── */

export function Timeline({ slide }: { slide: Slide }) {
  const items = slide.visual.items ?? [];
  const [sel, setSel] = useState(0);
  const colors = ['#ffc76b', '#7dd3fc', '#5fe0a4', '#ff86c8'];
  const exps = data.experiments;
  const W = 760;
  const H = 168;
  const x0 = 46;
  const x1 = W - 40;
  const y0 = 16;
  const y1 = H - 34;
  const X = (i: number) => x0 + (i / (exps.length - 1)) * (x1 - x0);
  const Y = (r: number) => y1 - (r / 50) * (y1 - y0);
  const pts = exps.map((e, i) => `${X(i)},${Y(e.pooled.rate)}`).join(' ');
  return (
    <div className="viz timeline-viz">
      <VizHead title={<><b>Four experiments</b> · each one asks one question</>} right={<span className="readout">16–19 Dec 2026</span>} />
      <div className="tl-track">
        <div className="tl-line" />
        {items.map((it, i) => (
          <button type="button" key={i} className={`tl-item${sel === i ? ' on' : ''}`} onClick={() => setSel(i)} style={{ ['--c' as any]: colors[i % colors.length] }}>
            <span className="tl-dot" />
            <span className="tl-label">{it.label}</span>
            <span className="tl-result">{it.result}</span>
            <span className="tl-change">{it.change}</span>
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="tl-trend">
        {[0, 25, 50].map((g) => (
          <g key={g}>
            <line x1={x0 - 8} y1={Y(g)} x2={x1 + 10} y2={Y(g)} stroke="rgba(148,177,209,0.1)" />
            <text x={x0 - 14} y={Y(g) + 3} textAnchor="end" fontSize="8.5" fontFamily="var(--mono)" fill="#61748a">{g}%</text>
          </g>
        ))}
        <polyline points={pts} fill="none" stroke="rgba(148,177,209,0.35)" strokeWidth="1.5" strokeDasharray="4 5" />
        {exps.map((e, i) => (
          <g key={e.id} onMouseEnter={() => setSel(i)} onClick={() => setSel(i)} style={{ cursor: 'pointer' }}>
            <circle cx={X(i)} cy={Y(e.pooled.rate)} r={sel === i ? 8 : 5.5} fill={colors[i]} stroke="#0a1018" strokeWidth="3" />
            <text x={X(i)} y={Y(e.pooled.rate) - 15} textAnchor="middle" fontSize="11" fontWeight="600" fill={sel === i ? '#eef4fb' : '#9fb2c8'} fontFamily="var(--mono)">{e.pooled.rate}%</text>
            <text x={X(i)} y={H - 7} textAnchor="middle" fontSize="8.5" fill={sel === i ? '#c9d6e5' : '#61748a'} fontFamily="var(--mono)">{e.short} · {e.pooled.succ}/{e.pooled.n}</text>
          </g>
        ))}
      </svg>
      <div className="tl-foot">
        <span className="mono tiny">POOLED ROLLOUT SUCCESS · EXP 1–2: 50 TRIALS EACH · EXP 3–4: 100 TRIALS (TWO SEEDS)</span>
      </div>
    </div>
  );
}
