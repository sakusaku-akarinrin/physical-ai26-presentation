import { useState } from 'react';
import type { Slide } from '../../lib/types';
import { ACT_COLOR } from '../../lib/project';
import { useDeck } from '../../lib/deckContext';
import { Button, Range, Seg, VizHead } from './kit';

function lightColor(tempK: number): string {
  const t = (tempK - 3000) / (6500 - 3000);
  const r = Math.round(255 - 34 * t);
  const g = Math.round(165 + 45 * t);
  const b = Math.round(92 + 160 * t);
  return `rgb(${r},${g},${b})`;
}

/** Interactive cup + light stage for the title slide. */
export function TitleLab({ slide }: { slide: Slide }) {
  const [temp, setTemp] = useState(4300);
  const [intensity, setIntensity] = useState(5200);
  const [stacked, setStacked] = useState(true);
  const tone = lightColor(temp);
  const glow = 0.25 + ((intensity - 2500) / 5500) * 0.55;

  return (
    <div className="viz title-lab">
      <div className="tl-scene-wrap">
        <svg viewBox="0 0 520 330" className="tl-scene" role="img" aria-label="Two cups on a lit table">
          <defs>
            <radialGradient id="tl-glow" cx="50%" cy="28%" r="62%">
              <stop offset="0%" stopColor={tone} stopOpacity={glow} />
              <stop offset="55%" stopColor={tone} stopOpacity={glow * 0.35} />
              <stop offset="100%" stopColor={tone} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="tl-table" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1b2634" />
              <stop offset="100%" stopColor="#0b1119" />
            </linearGradient>
            <linearGradient id="tl-blue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b8d5ff" />
              <stop offset="100%" stopColor="#4d86e0" />
            </linearGradient>
            <linearGradient id="tl-pink" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffc3e3" />
              <stop offset="100%" stopColor="#dc5ba4" />
            </linearGradient>
            <filter id="tl-blur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="9" />
            </filter>
          </defs>

          <rect x="0" y="0" width="520" height="330" rx="12" fill="#0a0f17" />
          <rect x="0" y="0" width="520" height="330" rx="12" fill="url(#tl-glow)" />
          <rect x="0" y="0" width="520" height="330" rx="12" fill="none" stroke="rgba(148,177,209,0.12)" />
          {/* light fixture */}
          <g opacity={0.75 + glow * 0.25}>
            <rect x="200" y="34" width="120" height="7" rx="3.5" fill={tone} filter="url(#tl-blur)" opacity="0.55" />
            <rect x="200" y="34" width="120" height="7" rx="3.5" fill={tone} />
          </g>
          {/* table */}
          <rect x="40" y="238" width="440" height="60" rx="8" fill="url(#tl-table)" stroke="rgba(148,177,209,0.13)" />
          <g stroke="rgba(148,177,209,0.09)" strokeWidth="1">
            {[110, 180, 250, 320, 390].map((x) => (
              <line key={x} x1={x} y1="244" x2={x} y2="292" />
            ))}
          </g>
          {/* platform ring */}
          <ellipse cx="260" cy="246" rx="122" ry="18" fill="rgba(106,168,255,0.05)" stroke="rgba(148,177,209,0.16)" />
          <ellipse cx="260" cy="246" rx="86" ry="12" fill="rgba(255,134,200,0.05)" stroke="rgba(255,134,200,0.16)" strokeDasharray="3 4" />

          {/* pink cup (bottom) */}
          <g transform="translate(228, 176)">
            <path d="M6 0 H60 L54 68 Q53 74 47 74 H19 Q13 74 12 68 Z" fill="url(#tl-pink)" />
            <ellipse cx="33" cy="0" rx="27" ry="7.5" fill="#ffd3ea" />
            <ellipse cx="33" cy="0" rx="20" ry="4.8" fill="#3a1228" opacity="0.55" />
            <path d="M14 16 L19 60" stroke="rgba(255,255,255,0.35)" strokeWidth="3" strokeLinecap="round" />
          </g>
          {/* blue cup (stacked or hovering) */}
          <g
            transform={stacked ? 'translate(232, 94)' : 'translate(232, 44) rotate(-4 32 32)'}
            style={{ transition: 'transform 520ms cubic-bezier(0.2, 0.8, 0.2, 1)' }}
          >
            <path d="M6 0 H60 L54 68 Q53 74 47 74 H19 Q13 74 12 68 Z" fill="url(#tl-blue)" />
            <ellipse cx="33" cy="0" rx="27" ry="7.5" fill="#d9e9ff" />
            <ellipse cx="33" cy="0" rx="20" ry="4.8" fill="#0d1c33" opacity="0.55" />
            <path d="M14 16 L19 60" stroke="rgba(255,255,255,0.42)" strokeWidth="3" strokeLinecap="round" />
          </g>

          {/* success ring when stacked */}
          {stacked ? (
            <g transform="translate(438, 56)" className="tl-ok">
              <circle r="11" fill="rgba(95,224,164,0.16)" stroke="rgba(95,224,164,0.7)" />
              <path d="M-4.5 0 L-1 3.6 L5 -3.4" fill="none" stroke="#5fe0a4" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ) : null}
          <text x="22" y="308" fill="#6b7d93" fontFamily="var(--mono)" fontSize="9.5" letterSpacing="0.08em">
            CUPS: PINK + BLUE · LIGHT: {Math.round(intensity)} · {Math.round(temp)} K
          </text>
        </svg>
      </div>

      <div className="tl-controls">
        <div className="tl-slider">
          <label>
            Intensity <b className="mono">{intensity}</b>
          </label>
          <Range value={intensity} min={2500} max={8000} step={50} onChange={setIntensity} track="#ffc76b" />
        </div>
        <div className="tl-slider">
          <label>
            Colour temp <b className="mono">{temp} K</b>
          </label>
          <Range value={temp} min={3000} max={6500} step={50} onChange={setTemp} track={tone} />
        </div>
        <Button onClick={() => setStacked((s) => !s)}>{stacked ? 'Lift blue cup' : 'Stack blue cup'}</Button>
      </div>

      <div className="tl-facts">
        {(slide.visual.items ?? []).slice(0, 3).map((it, i) => (
          <div className="tl-fact" key={i}>
            <b>{it.title}</b>
            <span>{it.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TitleSlide({ slide }: { slide: Slide }) {
  const { deck, goToSlide } = useDeck();
  const firstIndex = (actId: string) => deck.slides.findIndex((s) => s.act === actId);
  const m = deck.meta;
  return (
    <div className="deck-slide title-slide" style={{ ['--act' as any]: ACT_COLOR.act0 }}>
      <div className="title-cols">
        <div className="title-copy">
          <div className="title-eyebrow">
            <span className="pulse-dot" />
            {m.eyebrow}
          </div>
          <h1 className="title-h1">{slide.title}</h1>
          <p className="title-lead">{slide.lead}</p>
          <p className="title-tagline">{m.tagline || slide.body?.[0]}</p>
          <div className="title-meta">
            <span>{m.course}</span>
            <span>{m.team}</span>
          </div>
          <div className="title-acts">
            {deck.acts.slice(1).map((a) => (
              <button type="button" key={a.id} onClick={() => goToSlide(firstIndex(a.id))}>
                <span>{a.label}</span>
                {a.title}
              </button>
            ))}
          </div>
          <div className="title-hint">
            <span><kbd>→</kbd> next</span>
            <span><kbd>←</kbd> back</span>
            <span><kbd>F</kbd> fullscreen</span>
            <span className="title-hint-note">{m.readingNote}</span>
          </div>
        </div>
        <div className="title-stage">
          <div className="title-panel panel">
            <TitleLab slide={slide} />
            {slide.visual.caption ? <div className="viz-caption">{slide.visual.caption}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DeckMap({ slide }: { slide: Slide }) {
  const { deck, goToSlide, goToSlideId } = useDeck();
  const [hover, setHover] = useState<string | null>(null);
  const acts = deck.acts.map((a) => {
    const first = deck.slides.findIndex((s) => s.act === a.id);
    const count = deck.slides.filter((s) => s.act === a.id).length;
    return { ...a, first, count };
  });
  const hoveredAct = acts.find((a) => a.id === hover);
  return (
    <div className="viz deckmap">
      <VizHead title={<><b>Deck map</b> · click an act to jump</>} right={<span className="readout">40 slides · 5 acts</span>} />
      <div className="dm-strip">
        {acts.map((a, i) => (
          <button
            key={a.id}
            type="button"
            className="dm-act"
            style={{ ['--act' as any]: ACT_COLOR[a.id] }}
            onMouseEnter={() => setHover(a.id)}
            onMouseLeave={() => setHover(null)}
            onClick={() => goToSlide(a.first)}
          >
            <span className="dm-num">{String(i).padStart(2, '0')}</span>
            <span className="dm-title">{a.title}</span>
            <span className="dm-count">{a.count} slides</span>
            <span className="dm-bar" />
          </button>
        ))}
      </div>
      <div className="dm-detail">
        {hoveredAct ? (
          <>
            <span className="chip on" style={{ ['--act' as any]: ACT_COLOR[hoveredAct.id] }}>{hoveredAct.label}</span>
            <span className="dm-detail-text">{hoveredAct.blurb}</span>
          </>
        ) : (
          <span className="dm-detail-text muted">Hover an act to preview it, click to jump there.</span>
        )}
      </div>
      <div className="dm-guides">
        {(slide.visual.items ?? []).slice(0, 3).map((it, i) => (
          <div className="dm-guide" key={i}>
            <span className="dm-guide-idx">{i + 1}</span>
            <b>{it.title}</b>
            <span>{it.text}</span>
          </div>
        ))}
      </div>
      <div className="row" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
        <Button onClick={() => goToSlideId('why-this-project')}>Start with the assignment →</Button>
      </div>
    </div>
  );
}

export function ClosingLab({ slide }: { slide: Slide }) {
  const { goToSlideId, deck } = useDeck();
  const targets = [
    { big: '11/50', small: 'Experiment 1 baseline', slide: 'exp1', color: '#ffc76b', sub: '22% seed 42' },
    { big: '23/50', small: 'Experiment 3 best', slide: 'exp3', color: '#5fe0a4', sub: '46% seed 42' },
    { big: '39/100', small: 'Experiment 4 pooled', slide: 'exp4', color: '#ff7d86', sub: '39%, negative result' },
  ];
  const repo = deck.sources?.find((s) => /github/i.test(s.label) || /github/i.test(s.href));
  return (
    <div className="viz closing-lab">
      <div className="cl-stats">
        {targets.map((t) => (
          <button type="button" key={t.slide} className="cl-stat" onClick={() => goToSlideId(t.slide)} style={{ ['--c' as any]: t.color }}>
            <span className="cl-big">{t.big}</span>
            <span className="cl-sub">{t.sub}</span>
            <span className="cl-small">{t.small}</span>
          </button>
        ))}
      </div>
      <div className="cl-takeaways">
        {(slide.visual.items ?? []).slice(0, 3).map((it, i) => (
          <div className="cl-take" key={i}>
            <b>{it.title}</b>
            <span>{it.text}</span>
          </div>
        ))}
      </div>
      <div className="cl-actions">
        <Button onClick={() => goToSlideId('workflow')}>{slide.visual.labels?.replay || 'Replay the loop'}</Button>
        <Button onClick={() => goToSlideId('glossary')}>Open the glossary</Button>
        {repo ? (
          <a className="vbtn" href={repo.href} target="_blank" rel="noreferrer">GitHub repository ↗</a>
        ) : null}
        <span className="cl-end mono">END · GROUP 6</span>
      </div>
    </div>
  );
}
