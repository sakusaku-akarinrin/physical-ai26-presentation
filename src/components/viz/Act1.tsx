import { useEffect, useState } from 'react';
import type { Slide } from '../../lib/types';
import { Button, Seg, Swatch, VizHead } from './kit';

const line = 'rgba(148,177,209,0.25)';

/* ── 1. Why this project: a policy sits on three data factors ── */

export function WhyLoop({ slide }: { slide: Slide }) {
  const items = slide.visual.items ?? [];
  const [sel, setSel] = useState(0);
  const [pulse, setPulse] = useState(true);
  useEffect(() => {
    const id = window.setInterval(() => setSel((s) => (s + 1) % Math.max(1, items.length)), 5200);
    return () => window.clearInterval(id);
  }, [items.length]);
  const nodePos = [
    { x: 268, y: 54 },
    { x: 94, y: 242 },
    { x: 442, y: 242 },
  ];
  return (
    <div className="viz why-loop">
      <VizHead
        title={<>The loop the project is built around</>}
        right={
          <Button active={pulse} onClick={() => setPulse((p) => !p)}>
            {pulse ? 'Pause auto-cycle' : 'Auto-cycle'}
          </Button>
        }
      />
      <div className="wl-grid">
        <svg viewBox="0 0 536 330" className="wl-svg">
          <defs>
            <marker id="wl-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(148,177,209,0.45)" />
            </marker>
          </defs>
          {/* outer feedback loop */}
          <rect x="34" y="30" width="468" height="270" rx="64" fill="none" stroke="rgba(148,177,209,0.22)" strokeWidth="1.4" strokeDasharray="5 9" markerEnd="url(#wl-arrow)" className="wl-loop" />
          <text x="268" y="24" textAnchor="middle" fill="#8c9db2" fontFamily="var(--mono)" fontSize="9.5" letterSpacing="0.14em">
            EVALUATION FEEDBACK
          </text>
          <text x="268" y="318" textAnchor="middle" fill="#5e7084" fontFamily="var(--mono)" fontSize="9" letterSpacing="0.1em">
            EACH EXPERIMENT CLOSES THE LOOP
          </text>

          {/* spokes */}
          {nodePos.map((p, i) => (
            <line key={i} x1="268" y1="165" x2={p.x} y2={p.y} stroke={sel === i ? 'rgba(125,211,252,0.55)' : line} strokeWidth={sel === i ? 1.6 : 1} strokeDasharray={sel === i ? '0' : '3 5'} />
          ))}

          {/* centre */}
          <circle cx="268" cy="165" r="56" fill="rgba(10,16,24,0.92)" stroke="rgba(148,177,209,0.3)" />
          <circle cx="268" cy="165" r="56" fill="none" stroke="#7dd3fc" strokeOpacity={pulse ? 0.4 : 0.12} strokeWidth="1.4" className="wl-halo" />
          <text x="268" y="158" textAnchor="middle" fill="#eef4fb" fontSize="15" fontWeight="600" fontFamily="var(--display)">
            Policy
          </text>
          <text x="268" y="175" textAnchor="middle" fill="#8c9db2" fontSize="9.6" fontFamily="var(--mono)">
            what the robot does
          </text>

          {/* factor nodes */}
          {nodePos.map((p, i) => (
            <g key={i} transform={`translate(${p.x}, ${p.y})`} onClick={() => setSel(i)} style={{ cursor: 'pointer' }}>
              <circle r={i === nodePos.length - 1 ? 13 : 13} fill={sel === i ? 'rgba(125,211,252,0.22)' : '#101924'} stroke={sel === i ? '#7dd3fc' : 'rgba(148,177,209,0.32)'} strokeWidth={sel === i ? 2 : 1} />
              <circle r="4" fill={sel === i ? '#7dd3fc' : '#61748a'} />
              <text y="28" textAnchor="middle" fontSize="11.2" fill={sel === i ? '#eef4fb' : '#93a6ba'} fontWeight={sel === i ? 600 : 400}>
                {(items[i]?.title ?? '').split(' ').slice(0, 3).join(' ')}
              </text>
            </g>
          ))}
        </svg>

        <div className="wl-side">
          {items.map((it, i) => (
            <button type="button" key={i} className={`wl-tile${sel === i ? ' on' : ''}`} onClick={() => setSel(i)}>
              <span className="wl-idx">{String(i + 1).padStart(2, '0')}</span>
              <b>{it.title}</b>
            </button>
          ))}
          <div className="wl-text">
            <b>{items[sel]?.title}</b>
            <span>{items[sel]?.text}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 2. Entry vs Advanced level switch ─────────────────────── */

export function LevelSwitch({ slide }: { slide: Slide }) {
  const items = slide.visual.items ?? [];
  const [sel, setSel] = useState(0);
  return (
    <div className="viz level-switch">
      <VizHead
        title={<><b>Two levels</b> · one is graded here</>}
        right={<span className="chip on">NTHU · Entry Level only</span>}
      />
      <div className="lv-cards">
        {items.map((it, i) => (
          <button
            type="button"
            key={i}
            className={`lv-card${sel === i ? ' on' : ''}${it.id === 'entry' ? ' entry' : ''}`}
            onClick={() => setSel(i)}
          >
            <div className="lv-top">
              <span className="lv-tag">{it.id === 'entry' ? 'REQUIRED' : 'OPTIONAL'}</span>
              {it.id === 'entry' ? <span className="lv-nthu">graded at NTHU</span> : <span className="lv-nthu off">not evaluated at NTHU</span>}
            </div>
            <div className="lv-name">{it.title}</div>
            <div className="lv-tagline">{it.tagline}</div>
            <ul className="lv-points">
              {(it.points ?? []).slice(0, 4).map((p: string, k: number) => (
                <li key={k}>{p}</li>
              ))}
            </ul>
          </button>
        ))}
      </div>
      <div className="lv-foot">
        <div className="lv-meter">
          <div className="lv-meter-track">
            <span className="lv-meter-entry" style={{ width: '100%' }} />
          </div>
          <div className="lv-meter-labels">
            <span>Entry Level</span>
            <span className="muted">the whole NTHU grade</span>
          </div>
        </div>
        <p className="lv-note">
          The Advanced Level would extend the work to a self-designed task. It is not part of our assessment, so every experiment in this deck sits in the Entry Level.
        </p>
      </div>
    </div>
  );
}

/* ── 3. The provided stack ─────────────────────────────────── */

export function StackLayers({ slide }: { slide: Slide }) {
  const items = slide.visual.items ?? [];
  const [sel, setSel] = useState(items.length - 1);
  // cycle upward as a quick tour
  const [tour, setTour] = useState(false);
  useEffect(() => {
    if (!tour) return;
    const id = window.setInterval(() => setSel((s) => (s - 1 + items.length) % items.length), 1400);
    return () => window.clearInterval(id);
  }, [tour, items.length]);
  const layerColor = ['#7dd3fc', '#5fe0a4', '#ffc76b', '#ff86c8', '#b3a4ff'];
  return (
    <div className="viz stack-layers">
      <VizHead
        title={<><b>The stack</b> · bottom to top</>}
        right={<Button active={tour} onClick={() => setTour((t) => !t)}>{tour ? 'Stop tour' : 'Tour the stack'}</Button>}
      />
      <div className="sl-grid">
        <div className="sl-layers">
          {[...items].map((it, i) => {
            const idx = items.length - 1 - i;
            return (
              <button
                type="button"
                key={idx}
                className={`sl-layer${sel === idx ? ' on' : ''}`}
                style={{ ['--c' as any]: layerColor[idx % layerColor.length], marginLeft: idx * 9 }}
                onClick={() => setSel(idx)}
              >
                <span className="sl-layer-num">{String(idx + 1).padStart(2, '0')}</span>
                <span className="sl-layer-name">{items[idx]?.title}</span>
                <span className="sl-layer-dots">•••</span>
              </button>
            );
          })}
          <div className="sl-arrow">value flows up · control flows down</div>
        </div>
        <div className="sl-detail">
          <span className="chip on" style={{ ['--act' as any]: layerColor[sel % layerColor.length] }}>
            layer {sel + 1} of {items.length}
          </span>
          <h4>{items[sel]?.title}</h4>
          <p>{items[sel]?.text}</p>
          <div className="sl-stack-mini">
            {items.map((it, i) => (
              <span key={i} style={{ opacity: i === sel ? 1 : 0.35, background: layerColor[i % layerColor.length] }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 4. The four-stage workflow loop ──────────────────────── */

export function WorkflowLoop({ slide }: { slide: Slide }) {
  const items = slide.visual.items ?? [];
  const [sel, setSel] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setSel((s) => (s + 1) % items.length), 1500);
    return () => window.clearInterval(id);
  }, [playing, items.length]);
  const pos = [
    { x: 160, y: 84, w: 190, h: 64 },
    { x: 480, y: 84, w: 190, h: 64 },
    { x: 480, y: 246, w: 190, h: 64 },
    { x: 160, y: 246, w: 190, h: 64 },
  ];
  const active = items[sel] ?? {};
  return (
    <div className="viz workflow-loop">
      <VizHead
        title={<><b>The workflow</b> · evaluation feeds the next round</>}
        right={<Button active={playing} onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause' : 'Play the loop'}</Button>}
      />
      <div className="wfl-stage">
        <svg viewBox="0 0 760 330" className="wfl-svg">
          <defs>
            <marker id="wfl-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(95,224,164,0.7)" />
            </marker>
          </defs>
          <rect x="62" y="44" width="616" height="238" rx="52" fill="none" stroke="rgba(148,177,209,0.2)" strokeWidth="1.2" strokeDasharray="4 7" />
          <path d="M 356 116 H 474" stroke="rgba(95,224,164,0.6)" strokeWidth="1.6" markerEnd="url(#wfl-arrow)" fill="none" />
          <path d="M 575 152 V 240" stroke="rgba(95,224,164,0.6)" strokeWidth="1.6" markerEnd="url(#wfl-arrow)" fill="none" />
          <path d="M 474 278 H 356" stroke="rgba(95,224,164,0.6)" strokeWidth="1.6" markerEnd="url(#wfl-arrow)" fill="none" />
          <path d="M 255 240 V 152" stroke="rgba(95,224,164,0.6)" strokeWidth="1.6" markerEnd="url(#wfl-arrow)" fill="none" />

          {pos.map((p, i) => {
            const it = items[i] ?? {};
            const on = sel === i;
            return (
              <g key={i} transform={`translate(${p.x}, ${p.y})`} onClick={() => { setSel(i); setPlaying(false); }} style={{ cursor: 'pointer' }}>
                <rect width={p.w} height={p.h} rx="14" fill={on ? 'rgba(95,224,164,0.12)' : 'rgba(12,19,28,0.9)'} stroke={on ? 'rgba(95,224,164,0.7)' : 'rgba(148,177,209,0.25)'} strokeWidth={on ? 1.6 : 1} />
                <circle cx="24" cy="24" r="11" fill={on ? '#5fe0a4' : 'rgba(148,177,209,0.16)'} />
                <text x="24" y="28" textAnchor="middle" fontSize="11" fontFamily="var(--mono)" fill={on ? '#06110c' : '#93a6ba'} fontWeight="700">
                  {i + 1}
                </text>
                <text x="44" y="29" fontSize="14.5" fontWeight="600" fill={on ? '#eef4fb' : '#c9d6e5'}>
                  {it.title}
                </text>
                <text x="44" y="49" fontSize="10" fontFamily="var(--mono)" fill="#788da3">
                  {(it.id || '').toUpperCase()}
                </text>
              </g>
            );
          })}
          <g transform="translate(380, 198)">
            <rect x="-175" y="-18" width="350" height="36" rx="18" fill="rgba(95,224,164,0.06)" stroke="rgba(95,224,164,0.22)" />
            <circle cx="-158" cy="0" r="4" fill="#5fe0a4" />
            <text x="-148" y="4" fontSize="10.5" fill="#b9d8c9" fontFamily="var(--mono)">{active.output ?? ''}</text>
          </g>
        </svg>
      </div>
      <div className="wfl-bar">
        <div className="wfl-side-num">{String(sel + 1).padStart(2, '0')}</div>
        <div className="wfl-bar-main">
          <b>{active.title}</b>
          <span>{active.text}</span>
        </div>
        <div className="wfl-out">
          <span className="mono tiny">OUTPUT</span>
          <span>{active.output}</span>
        </div>
        <div className="wfl-dots">
          {items.map((_, i) => (
            <button key={i} type="button" className={i === sel ? 'on' : ''} onClick={() => { setSel(i); setPlaying(false); }} aria-label={`stage ${i + 1}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── 5. The three tasks ───────────────────────────────────── */

function TaskScene({ id, active }: { id: string; active: boolean }) {
  const stroke = active ? 'rgba(255,255,255,0.4)' : 'rgba(148,177,209,0.28)';
  if (id === 'cup') {
    return (
      <svg viewBox="0 0 230 112" className="tt-scene">
        <rect x="8" y="86" width="214" height="18" rx="6" fill="rgba(148,177,209,0.08)" stroke={stroke} />
        <ellipse cx="115" cy="88" rx="80" ry="9" fill="rgba(106,168,255,0.05)" stroke="rgba(148,177,209,0.14)" strokeDasharray="3 3" />
        <g transform="translate(92,48)">
          <path d="M2 0 H30 L27 32 Q26.6 35 23 35 H9 Q5.4 35 5 32 Z" fill="#ff86c8" />
          <ellipse cx="16" cy="0" rx="14" ry="4" fill="#ffc3e3" />
        </g>
        <g transform="translate(94,14)" opacity={active ? 1 : 0.9}>
          <path d="M2 0 H30 L27 32 Q26.6 35 23 35 H9 Q5.4 35 5 32 Z" fill="#6aa8ff" />
          <ellipse cx="16" cy="0" rx="14" ry="4" fill="#cfe3ff" />
        </g>
        <path d="M150 40 V 66 M150 66 L145 60 M150 66 L155 60" stroke="#5fe0a4" strokeWidth="1.5" fill="none" />
        <text x="160" y="42" fontSize="9" fontFamily="var(--mono)" fill="#8c9db2">8–10 cm</text>
        <text x="160" y="56" fontSize="9" fontFamily="var(--mono)" fill="#8c9db2">±2 cm x/y</text>
      </svg>
    );
  }
  if (id === 'cutlery') {
    return (
      <svg viewBox="0 0 230 112" className="tt-scene">
        <rect x="8" y="86" width="214" height="18" rx="6" fill="rgba(148,177,209,0.08)" stroke={stroke} />
        <circle cx="74" cy="64" r="30" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.35)" />
        <circle cx="74" cy="64" r="21" fill="none" stroke="rgba(148,177,209,0.2)" strokeDasharray="3 3" />
        <rect x="150" y="34" width="46" height="46" rx="4" fill="rgba(95,224,164,0.07)" stroke="rgba(95,224,164,0.55)" strokeDasharray="4 3" />
        <line x1="160" y1="42" x2="160" y2="72" stroke="#ffc76b" strokeWidth="4" strokeLinecap="round" />
        <line x1="178" y1="42" x2="178" y2="72" stroke="#b3a4ff" strokeWidth="4" strokeLinecap="round" />
        <text x="152" y="94" fontSize="8.5" fontFamily="var(--mono)" fill="#8c9db2">fork</text>
        <text x="172" y="94" fontSize="8.5" fontFamily="var(--mono)" fill="#8c9db2">knife</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 230 112" className="tt-scene">
      <rect x="8" y="86" width="214" height="18" rx="6" fill="rgba(148,177,209,0.08)" stroke={stroke} />
      <rect x="122" y="34" width="84" height="56" rx="5" fill="rgba(106,168,255,0.06)" stroke="rgba(106,168,255,0.55)" strokeDasharray="4 3" />
      <rect x="42" y="62" width="22" height="22" rx="4" fill="#5fe0a4" />
      <rect x="71" y="52" width="22" height="22" rx="4" fill="#6aa8ff" />
      <rect x="100" y="66" width="22" height="22" rx="4" fill="#ff7d86" />
      <path d="M132 76 H 178" stroke="#5fe0a4" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="132" y="94" fontSize="8.5" fontFamily="var(--mono)" fill="#8c9db2">storage box</text>
    </svg>
  );
}

export function TaskTrio({ slide }: { slide: Slide }) {
  const items = slide.visual.items ?? [];
  const [sel, setSel] = useState(0);
  return (
    <div className="viz task-trio">
      <VizHead title={<><b>Three predefined tasks</b> · pick one</>} right={<span className="readout">all single-arm Franka · Isaac Sim</span>} />
      <div className="tt-row">
        {items.map((it, i) => (
          <button type="button" key={i} className={`tt-card${sel === i ? ' on' : ''}`} onClick={() => setSel(i)} onMouseEnter={() => setSel(i)}>
            <div className="tt-head">
              <span className="tt-id">{it.id?.toUpperCase()}</span>
              <span className="tt-sec"><b>{it.seconds}</b> s</span>
            </div>
            <TaskScene id={it.id} active={sel === i} />
            <div className="tt-name">{it.name}</div>
            <div className="tt-objects mono">{it.objects}</div>
            {sel === i ? (
              <div className="tt-detail">
                <p>{it.goal}</p>
                <p className="tt-note">{it.note}</p>
              </div>
            ) : (
              <div className="tt-detail collapsed">
                <p className="tt-note">{it.note}</p>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── 6. What a team must deliver ───────────────────────────── */

export function Deliverables({ slide }: { slide: Slide }) {
  const sections = slide.visual.items ?? [];
  const themes = slide.visual.extra ?? [];
  const labels = slide.visual.labels ?? {};
  const [tab, setTab] = useState<'report' | 'talk'>('report');
  const [sel, setSel] = useState(0);
  const weights = [
    { label: 'Technical report', v: 40, c: '#6aa8ff' },
    { label: 'Group presentation', v: 30, c: '#ff86c8' },
    { label: 'Individual Q&A', v: 30, c: '#ffc76b' },
  ];
  return (
    <div className="viz deliverables">
      <VizHead
        title={<><b>What gets handed in</b> · and how it is judged</>}
        right={<Seg options={[{ value: 'report', label: 'REPORT · 7 SECTIONS' }, { value: 'talk', label: 'PRESENTATION' }]} value={tab} onChange={setTab} />}
      />
      <div className="dl-grid">
        <div className="dl-main">
          {tab === 'report' ? (
            <div className="dl-list">
              {sections.map((s, i) => (
                <button type="button" key={i} className={`dl-row${sel === i ? ' on' : ''}`} onClick={() => setSel(i)}>
                  <span className="dl-num">{s.n}</span>
                  <span className="dl-body">
                    <b>{s.title}</b>
                    {sel === i ? <span>{s.text}</span> : null}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="dl-themes">
              {themes.map((t, i) => (
                <button type="button" key={i} className={`dl-theme${sel === i ? ' on' : ''}`} onClick={() => setSel(i)}>
                  <span className="dl-theme-num">{String(i + 1).padStart(2, '0')}</span>
                  <b>{t.title}</b>
                  <span>{t.text}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="dl-side">
          <div className="dl-side-block">
            <div className="dl-side-title">GRADING WEIGHTS</div>
            <div className="dl-ring-row">
              <svg viewBox="0 0 120 120" width="112" height="112">
                {(() => {
                  let acc = 0;
                  return weights.map((w, i) => {
                    const r = 46;
                    const c = 2 * Math.PI * r;
                    const dash = (w.v / 100) * c;
                    const el = (
                      <circle
                        key={i}
                        cx="60" cy="60" r={r}
                        fill="none" stroke={w.c} strokeWidth="11"
                        strokeDasharray={`${dash - 3} ${c - dash + 3}`}
                        strokeDashoffset={-acc}
                        strokeLinecap="round"
                        transform="rotate(-90 60 60)"
                        opacity="0.92"
                      />
                    );
                    acc += dash;
                    return el;
                  });
                })()}
                <text x="60" y="57" textAnchor="middle" fontSize="17" fontWeight="600" fill="#eef4fb" fontFamily="var(--display)">100%</text>
                <text x="60" y="71" textAnchor="middle" fontSize="8" fill="#8c9db2" fontFamily="var(--mono)">TOTAL</text>
              </svg>
              <div className="dl-legend">
                {weights.map((w) => (
                  <div key={w.label} className="dl-leg-row">
                    <span className="sw" style={{ background: w.c }} />
                    <span>{w.label}</span>
                    <b>{w.v}%</b>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="dl-side-block">
            <div className="dl-side-title">WHEN</div>
            <div className="dl-when">
              <div><span className="k">Report + slides</span><b>{labels.submission}</b></div>
              <div><span className="k">In-person presentation</span><b>{labels.presentation}</b></div>
              <div><span className="k">Format</span><b>{labels.slot}</b></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
