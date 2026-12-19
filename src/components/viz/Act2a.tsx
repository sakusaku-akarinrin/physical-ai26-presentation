import { useEffect, useMemo, useRef, useState } from 'react';
import type { Slide } from '../../lib/types';
import { data } from '../../lib/project';
import { Button, Seg, VizHead } from './kit';

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ── 1. Task setup: what a reset randomizes ───────────────── */

interface Sample {
  bx: number; by: number; px: number; py: number; I: number; T: number; colorForm: boolean;
}

function drawSample(seed: number): Sample {
  const rnd = mulberry32(seed * 2654435761 + 17);
  let bx = 8.9 + (rnd() * 2 - 1) * 0.1;
  let by = 6.48 + (rnd() * 2 - 1) * 0.1;
  let px = 9.1 + (rnd() * 2 - 1) * 0.1;
  let py = 6.48 + (rnd() * 2 - 1) * 0.1;
  let guard = 0;
  while (Math.hypot(bx - px, by - py) < 0.11 && guard < 20) {
    bx = 8.9 + (rnd() * 2 - 1) * 0.1;
    by = 6.48 + (rnd() * 2 - 1) * 0.1;
    px = 9.1 + (rnd() * 2 - 1) * 0.1;
    py = 6.48 + (rnd() * 2 - 1) * 0.1;
    guard++;
  }
  const I = 2500 + rnd() * 5500;
  const T = 3000 + rnd() * 3500;
  return { bx, by, px, py, I, T, colorForm: rnd() < 0.5 };
}

function lightSwatch(temp: number) {
  const t = (temp - 3000) / 3500;
  return `rgb(${Math.round(255 - 30 * t)}, ${Math.round(170 + 40 * t)}, ${Math.round(100 + 150 * t)})`;
}

export function ResetLab({ slide }: { slide: Slide }) {
  const items = slide.visual.items ?? [];
  const [seed, setSeed] = useState(1);
  const [auto, setAuto] = useState(false);
  const s = useMemo(() => drawSample(seed), [seed]);
  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => setSeed((x) => x + 1), 1700);
    return () => window.clearInterval(id);
  }, [auto]);

  const mapX = (x: number) => 26 + ((x - 8.78) / 0.44) * 420;
  const mapY = (y: number) => 260 - ((y - 6.36) / 0.24) * 230;
  const sentence = s.colorForm
    ? 'pick up the blue object and place it on the pink object.'
    : 'pick up the blue cup and place it on the pink cup.';

  return (
    <div className="viz reset-lab">
      <VizHead
        title={<><b>Every reset draws a new scene</b></>}
        right={
          <>
            <Button onClick={() => setSeed((x) => x + 1)}>↻ {slide.visual.labels?.reset || 'Reset scene'}</Button>
            <Button active={auto} onClick={() => setAuto((a) => !a)}>{auto ? 'Pause' : 'Auto-reset'}</Button>
          </>
        }
      />
      <div className="rl-grid">
        <svg viewBox="0 0 472 292" className="rl-svg">
          <rect x="0" y="0" width="472" height="292" rx="10" fill="rgba(6,10,16,0.55)" />
          {/* areas */}
          <rect x={mapX(8.8)} y={mapY(6.58)} width={mapX(9.0) - mapX(8.8)} height={mapY(6.38) - mapY(6.58)} fill="rgba(106,168,255,0.08)" stroke="rgba(106,168,255,0.55)" strokeDasharray="5 4" />
          <rect x={mapX(9.0)} y={mapY(6.58)} width={mapX(9.2) - mapX(9.0)} height={mapY(6.38) - mapY(6.58)} fill="rgba(255,134,200,0.08)" stroke="rgba(255,134,200,0.55)" strokeDasharray="5 4" />
          {/* jitter axes through centres */}
          <g stroke="rgba(148,177,209,0.18)" strokeDasharray="2 4">
            <line x1={mapX(8.8)} y1={mapY(6.48)} x2={mapX(9.0)} y2={mapY(6.48)} />
            <line x1={mapX(9.0)} y1={mapY(6.48)} x2={mapX(9.2)} y2={mapY(6.48)} />
            <line x1={mapX(8.9)} y1={mapY(6.38)} x2={mapX(8.9)} y2={mapY(6.58)} />
            <line x1={mapX(9.1)} y1={mapY(6.38)} x2={mapX(9.1)} y2={mapY(6.58)} />
          </g>
          {/* centres */}
          <g fill="rgba(148,177,209,0.4)" fontSize="8.5" fontFamily="var(--mono)">
            <text x={mapX(8.9)} y={mapY(6.38) + 14} textAnchor="middle">8.90</text>
            <text x={mapX(9.1)} y={mapY(6.38) + 14} textAnchor="middle">9.10</text>
            <text x={mapX(8.78) - 4} y={mapY(6.48)} textAnchor="end">6.48</text>
          </g>
          {/* sampled cups */}
          <g style={{ transition: 'all 400ms cubic-bezier(0.2, 0.8, 0.2, 1)' }} transform={`translate(${mapX(s.px)}, ${mapY(s.py)})`}>
            <circle r="16" fill="rgba(255,134,200,0.22)" stroke="#ff86c8" strokeWidth="1.5" />
            <circle r="8" fill="#ff86c8" />
            <text y="28" textAnchor="middle" fontSize="9" fontFamily="var(--mono)" fill="#ffb3dc">pink cup</text>
          </g>
          <g style={{ transition: 'all 400ms cubic-bezier(0.2, 0.8, 0.2, 1)' }} transform={`translate(${mapX(s.bx)}, ${mapY(s.by)})`}>
            <circle r="16" fill="rgba(106,168,255,0.22)" stroke="#6aa8ff" strokeWidth="1.5" />
            <circle r="8" fill="#6aa8ff" />
            <text y="-20" textAnchor="middle" fontSize="9" fontFamily="var(--mono)" fill="#a9ccff">blue cup</text>
          </g>
          <text x="20" y="20" fontSize="9" fontFamily="var(--mono)" fill="#61748a" letterSpacing="0.1em">TOP VIEW · METRES</text>
          <text x="452" y="282" fontSize="9" fontFamily="var(--mono)" fill="#61748a" textAnchor="end">reset #{seed}</text>
        </svg>

        <div className="rl-side">
          <div className="rl-readouts">
            <div className="rl-read">
              <span className="k">Task text</span>
              <span className="v task">{sentence}</span>
              <span className="rl-tag">{s.colorForm ? 'colour wording' : 'name wording'}</span>
            </div>
            <div className="rl-read">
              <span className="k">Blue cup</span>
              <span className="v mono">x {s.bx.toFixed(3)} · y {s.by.toFixed(3)} m</span>
            </div>
            <div className="rl-read">
              <span className="k">Pink cup</span>
              <span className="v mono">x {s.px.toFixed(3)} · y {s.py.toFixed(3)} m</span>
            </div>
            <div className="rl-read">
              <span className="k">RectLight</span>
              <span className="v mono"><i className="rl-swatch" style={{ background: lightSwatch(s.T) }} /> {Math.round(s.I)} · {Math.round(s.T)} K</span>
            </div>
          </div>
          <div className="rl-chips">
            {items.map((it, i) => (
              <div className="rl-chip" key={i} title={it.text}>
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

/* ── 2. State-machine collection ──────────────────────────── */

export function StateMachine({ slide }: { slide: Slide }) {
  const items = slide.visual.items ?? [];
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [outcome, setOutcome] = useState<'idle' | 'saved' | 'discarded'>('idle');
  const [attempts, setAttempts] = useState(0);
  const [saved, setSaved] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    timer.current = window.setInterval(() => {
      setPhase((p) => {
        if (p >= items.length - 1) {
          window.clearInterval(timer.current!);
          setPlaying(false);
          setOutcome('saved');
          setAttempts((a) => a + 1);
          setSaved((v) => v + 1);
          return p;
        }
        return p + 1;
      });
    }, 620);
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, [playing, items.length]);

  const start = () => { setPhase(0); setOutcome('idle'); setPlaying(true); };
  const drop = () => {
    setPlaying(false);
    setPhase(3);
    setOutcome('discarded');
    setAttempts((a) => a + 1);
  };

  // rough gripper trajectory for the stylised arm (right side → blue cup → above pink)
  const grip = [
    { x: 236, y: 120, c: 0 }, // hover
    { x: 168, y: 168, c: 0 }, // approach
    { x: 168, y: 182, c: 1 }, // grasp
    { x: 168, y: 96, c: 1 },  // lift
    { x: 216, y: 96, c: 1 },  // move
    { x: 216, y: 142, c: 1 }, // lower
    { x: 216, y: 142, c: 0 }, // release
  ][Math.min(phase, 6)];
  const cupX = phase >= 3 && phase < 6 ? grip.x + 12 : phase >= 6 ? 228 : 180;
  const cupY = phase >= 3 ? grip.y + 28 : 196;

  return (
    <div className="viz state-machine">
      <VizHead
        title={<><b>One scripted attempt</b> · phases of the state machine</>}
        right={
          <>
            <Button onClick={start} active={playing}>{playing ? 'Running…' : '▶ Run attempt'}</Button>
            <Button onClick={drop}>Drop (fail)</Button>
          </>
        }
      />
      <div className="sm-grid">
        <div className="sm-left">
          <svg viewBox="0 0 400 272" className="sm-svg">
            <rect x="0" y="0" width="400" height="272" rx="10" fill="rgba(6,10,16,0.55)" />
            {/* table */}
            <rect x="26" y="232" width="330" height="22" rx="7" fill="rgba(148,177,209,0.1)" stroke="rgba(148,177,209,0.2)" />
            {/* pink cup target */}
            <g transform="translate(226, 188)">
              <path d="M2 0 H44 L39 42 Q38.6 46 34 46 H14 Q9.4 46 9 42 Z" fill="#ff86c8" opacity="0.9" />
              <ellipse cx="23" cy="0" rx="21" ry="6" fill="#ffc3e3" />
            </g>
            {/* blue cup */}
            <g transform={`translate(${cupX}, ${cupY})`} style={{ transition: 'transform 480ms cubic-bezier(0.3,0.8,0.2,1)' }}>
              <path d="M2 0 H44 L39 42 Q38.6 46 34 46 H14 Q9.4 46 9 42 Z" fill="#6aa8ff" />
              <ellipse cx="23" cy="0" rx="21" ry="6" fill="#cfe3ff" />
            </g>
            {/* Franka arm, right side */}
            <g stroke="#c9d6e5" strokeLinecap="round" fill="none">
              <line x1="352" y1="232" x2="352" y2="166" strokeWidth="13" stroke="#3a4a5e" />
              <line x1="352" y1="166" x2="292" y2="104" strokeWidth="10" stroke="#7d90a6" />
              <line x1="292" y1="104" x2={grip.x + 30} y2={grip.y + 4} strokeWidth="8" stroke="#c9d6e5" style={{ transition: 'all 480ms' }} />
            </g>
            <g style={{ transition: 'all 480ms' }} transform={`translate(${grip.x + 20}, ${grip.y})`}>
              <rect x="-7" y="-8" width="14" height="18" rx="3" fill="#dfe9f5" />
              <rect x={grip.c ? -9 : -14} y="8" width="7" height="17" rx="2.5" fill="#9fb2c8" />
              <rect x={grip.c ? 2 : 7} y="8" width="7" height="17" rx="2.5" fill="#9fb2c8" />
            </g>
            <circle cx="352" cy="166" r="9" fill="#0f1722" stroke="#7d90a6" strokeWidth="3" />
            <circle cx="292" cy="104" r="7" fill="#0f1722" stroke="#c9d6e5" strokeWidth="2.5" />
            {/* phase badge */}
            <g transform="translate(20, 20)">
              <rect width="74" height="24" rx="12" fill="rgba(95,224,164,0.12)" stroke="rgba(95,224,164,0.4)" />
              <text x="37" y="16" textAnchor="middle" fontSize="10" fontFamily="var(--mono)" fill="#9fe8c6">
                {items[phase]?.title ?? ''}
              </text>
            </g>
            {outcome !== 'idle' ? (
              <g transform="translate(306, 24)">
                <rect width="74" height="24" rx="12" fill={outcome === 'saved' ? 'rgba(95,224,164,0.16)' : 'rgba(255,125,134,0.14)'} stroke={outcome === 'saved' ? 'rgba(95,224,164,0.6)' : 'rgba(255,125,134,0.55)'} />
                <text x="37" y="16" textAnchor="middle" fontSize="10" fontFamily="var(--mono)" fill={outcome === 'saved' ? '#9fe8c6' : '#ffb3b8'}>
                  {outcome === 'saved' ? 'SAVED' : 'DISCARDED'}
                </text>
              </g>
            ) : null}
          </svg>
          <div className="sm-counters">
            <span>{slide.visual.labels?.attempt || 'attempt'}: <b>{attempts}</b></span>
            <span>{slide.visual.labels?.saved || 'saved'}: <b>{saved}</b></span>
            <span className="muted">only successful attempts are written to the dataset</span>
          </div>
        </div>
        <div className="sm-right">
          <div className="sm-phases">
            {items.map((it, i) => (
              <button
                type="button"
                key={i}
                className={`sm-phase${phase === i ? ' on' : ''}${i < phase ? ' done' : ''}`}
                onClick={() => { setPlaying(false); setPhase(i); }}
              >
                <span className="sm-num">{i + 1}</span>
                <span className="sm-name">{it.title}</span>
                {phase === i ? <span className="sm-desc">{it.text}</span> : null}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 3. Recorder columns ──────────────────────────────────── */

export function Recorder({ slide }: { slide: Slide }) {
  const items = (slide.visual.items ?? []) as Array<Record<string, any>>;
  const [sel, setSel] = useState(0);
  const [filter, setFilter] = useState<'all' | 'policy' | 'verify'>('all');
  const roleColor: Record<string, string> = { state: '#6aa8ff', image: '#7dd3fc', action: '#ff86c8', meta: '#ffc76b' };
  const visible: Array<Record<string, any> & { i: number }> = items.map((it, i) => ({ ...(it as any), i })).filter((it: any) => filter === 'all' || (filter === 'policy' ? it.role !== 'meta' : it.role === 'meta'));
  return (
    <div className="viz recorder">
      <VizHead
        title={<><b>What one recorded episode contains</b></>}
        right={
          <Seg
            options={[
              { value: 'all', label: 'ALL' },
              { value: 'policy', label: slide.visual.labels?.policy || 'POLICY' },
              { value: 'verify', label: slide.visual.labels?.verifier || 'VERIFIER' },
            ]}
            value={filter}
            onChange={setFilter}
          />
        }
      />
      <div className="rec-grid">
        <div className="rec-list">
          {visible.map((it) => (
            <button
              type="button"
              key={it.name}
              className={`rec-row${sel === it.i ? ' on' : ''}`}
              onClick={() => setSel(it.i)}
            >
              <span className="rec-dot" style={{ background: roleColor[it.role] }} />
              <span className="rec-name mono">{it.name}</span>
              <span className="rec-role">{it.role}</span>
            </button>
          ))}
        </div>
        <div className="rec-detail">
          <div className="rec-detail-top">
            <span className="chip on" style={{ ['--act' as any]: roleColor[items[sel]?.role] }}>{items[sel]?.role}</span>
          </div>
          <div className="rec-detail-name mono">{items[sel]?.name}</div>
          <p>{items[sel]?.text}</p>
          <div className="rec-meta">
            <div><span className="k">rate</span><b className="mono">60 fps</b></div>
            <div><span className="k">episode</span><b className="mono">595 frames · 20 s</b></div>
            <div><span className="k">saved only if</span><b className="mono">attempt succeeded</b></div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 4. Dataset bars ──────────────────────────────────────── */

export function DatasetBars({ slide }: { slide: Slide }) {
  const items = slide.visual.items ?? [];
  const ids = ['v1', 'v2', 'v3'] as const;
  const [tab, setTab] = useState<'v1' | 'v2' | 'v3'>('v2');
  const ds = data.datasets;
  const maxEp = 125;
  const maxFr = 74375;
  const labels = slide.visual.labels ?? {};
  return (
    <div className="viz dataset-bars">
      <VizHead
        title={<><b>Three datasets</b> · each experiment added data</>}
        right={<span className="readout">60 fps · 595 frames per 20 s episode · 9 state / 8 action / 2 cameras</span>}
      />
      <div className="db-tabs">
        {items.slice(0, 3).map((it, i) => {
          const id = ids[i];
          return (
            <button type="button" key={id} className={`db-tab${tab === id ? ' on' : ''}`} onClick={() => setTab(id)}>
              <span className="db-tab-id mono">{id}</span>
              <b>{it.title}</b>
              <span>{it.text}</span>
            </button>
          );
        })}
      </div>
      <div className="db-rows">
        <div className="db-row">
          <span className="db-label">{labels.episodes || 'Episodes'}</span>
          <div className="db-bars">
            {ids.map((id) => (
              <button
                type="button"
                key={id}
                className={`db-bar-row${tab === id ? ' on' : ''}`}
                onClick={() => setTab(id)}
                title={`${id}: ${ds[id].episodes} episodes`}
              >
                <span className="db-bar-fill" style={{ width: `${(ds[id].episodes / maxEp) * 100}%` }} />
                <span className="db-bar-val mono">{ds[id].episodes}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="db-row">
          <span className="db-label">{labels.frames || 'Frames'}</span>
          <div className="db-bars">
            {ids.map((id) => (
              <button
                type="button"
                key={id}
                className={`db-bar-row frames${tab === id ? ' on' : ''}`}
                onClick={() => setTab(id)}
                title={`${id}: ${ds[id].frames.toLocaleString()} frames`}
              >
                <span className="db-bar-fill" style={{ width: `${(ds[id].frames / maxFr) * 100}%` }} />
                <span className="db-bar-val mono">{ds[id].frames.toLocaleString()}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="db-foot">
        <div className="readout">
          selected <b>{tab}</b> · {ds[tab].episodes} episodes · {ds[tab].frames.toLocaleString()} frames
        </div>
      </div>
    </div>
  );
}

/* ── 5. Diffusion policy: noise → action chunk ────────────── */

export function DiffusionFlow({ slide }: { slide: Slide }) {
  const items = slide.visual.items ?? [];
  const [stage, setStage] = useState(2);
  const [denoise, setDenoise] = useState(0.15);
  const [playing, setPlaying] = useState(false);
  const [exec, setExec] = useState(true);
  const noise = useMemo(() => {
    const rnd = mulberry32(99);
    return Array.from({ length: 16 }, () => rnd() * 2 - 1);
  }, []);
  const base = useMemo(
    () => Array.from({ length: 16 }, (_, i) => 0.55 + 0.35 * Math.sin((i / 15) * Math.PI * 1.2 + 0.4)),
    [],
  );
  useEffect(() => {
    if (!playing) return;
    let d = 1;
    setDenoise(1);
    const id = window.setInterval(() => {
      d -= 0.085;
      if (d <= 0) {
        d = 0;
        window.clearInterval(id);
        setPlaying(false);
        setStage(3);
      }
      setDenoise(Math.max(0, d));
    }, 90);
    return () => window.clearInterval(id);
  }, [playing]);

  const run = () => { setPlaying(true); setStage(1); };
  const bars = base.map((b, i) => {
    const v = (b * (1 - denoise) + (0.5 + noise[i] * 0.42) * denoise) * 0.9 + 0.05;
    return Math.max(0.08, Math.min(1, v));
  });

  return (
    <div className="viz diffusion-flow">
      <VizHead
        title={<><b>Diffusion Policy</b> · denoise noise into an action chunk</>}
        right={
          <>
            <Button onClick={run}>{playing ? 'Denoising…' : '▶ Run denoise'}</Button>
            <Button active={exec} onClick={() => setExec((e) => !e)}>{exec ? 'executing 8' : 'full 16'}</Button>
          </>
        }
      />
      <div className="df-grid">
        <div className="df-chart">
          <div className="df-bars">
            {bars.map((v, i) => (
              <div key={i} className={`df-bar${i < 8 && exec ? ' exec' : ''}${denoise > 0.6 ? ' noisy' : ''}`} style={{ height: `${v * 100}%` }}>
                <span className="df-tick" />
              </div>
            ))}
            {exec ? <div className="df-bracket" style={{ left: 0, width: '50%' }}><span>{slide.visual.labels?.execute || '8 actions executed'}</span></div> : <div className="df-bracket full"><span>{slide.visual.labels?.horizon || '16 actions predicted'}</span></div>}
          </div>
          <div className="df-axis">
            <span>action 1</span>
            <span>action 16</span>
          </div>
          <div className="df-noise-row">
            <span className="mono tiny">noise</span>
            <div className="df-noise-track"><span style={{ width: `${denoise * 100}%` }} /></div>
            <span className="mono tiny">{Math.round(denoise * 100)}%</span>
          </div>
        </div>
        <div className="df-steps">
          {items.slice(0, 4).map((it, i) => (
            <button
              type="button"
              key={i}
              className={`df-step${stage === i ? ' on' : ''}`}
              onClick={() => {
                setStage(i);
                setDenoise(i === 0 ? 1 : i === 1 ? 0.55 : i === 2 ? 0.2 : 0);
              }}
            >
              <span className="df-step-n">{i + 1}</span>
              <span className="df-step-body"><b>{it.title}</b><span>{it.text}</span></span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
