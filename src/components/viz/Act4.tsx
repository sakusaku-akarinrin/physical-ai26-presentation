import { useState } from 'react';
import type { Slide } from '../../lib/types';
import { useDeck } from '../../lib/deckContext';
import { VizHead } from './kit';

/* ── 1. Limitations: featured card + list ─────────────────── */

export function Limitations({ slide }: { slide: Slide }) {
  const items = (slide.visual.items ?? []) as Array<Record<string, any>>;
  const [sel, setSel] = useState(0);
  const it = items[sel] ?? {};
  return (
    <div className="viz limitations">
      <VizHead title={<><b>What held us back</b> · six honest limits</>} right={<span className="readout">{items.length} items</span>} />
      <div className="lim-grid">
        <div className="lim-feature">
          <span className="lim-tag">{it.tag}</span>
          <h4>{it.title}</h4>
          <p>{it.text}</p>
          <span className="lim-count mono">{String(sel + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
        </div>
        <div className="lim-list">
          {items.map((x, i) => (
            <button type="button" key={i} className={`lim-row${sel === i ? ' on' : ''}`} onClick={() => setSel(i)}>
              <span className="lim-num mono">{String(i + 1).padStart(2, '0')}</span>
              <span className="lim-row-body">
                <b>{x.title}</b>
                <span className="mono">{x.tag}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── 2. Claims ladder ─────────────────────────────────────── */

export function ClaimsLadder({ slide }: { slide: Slide }) {
  const items = (slide.visual.items ?? []) as Array<Record<string, any>>;
  const [sel, setSel] = useState(0);
  const colors = ['#5fe0a4', '#ffc76b', '#8c9db2'];
  return (
    <div className="viz claims-ladder">
      <VizHead title={<><b>What we can claim</b> · three evidence levels</>} right={<span className="readout">click a level</span>} />
      <div className="cl-rows">
        {items.slice(0, 3).map((it, i) => {
          const on = sel === i;
          return (
            <button type="button" key={i} className={`cl-row${on ? ' on' : ''}`} onClick={() => setSel(i)} style={{ ['--c' as any]: colors[i], width: `${100 - i * 9}%` }}>
              <span className="cl-level">{it.level}</span>
              <span className="cl-title">{it.title}</span>
              {on ? <span className="cl-text">{it.text}</span> : <span className="cl-more mono">＋</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ── 3. Lessons ───────────────────────────────────────────── */

export function Lessons({ slide }: { slide: Slide }) {
  const items = (slide.visual.items ?? []) as Array<Record<string, any>>;
  const [sel, setSel] = useState(0);
  return (
    <div className="viz lessons">
      <VizHead title={<><b>What we took away</b> · five lessons</>} right={<span className="readout">click a lesson</span>} />
      <div className="les-grid">
        <div className="les-list">
          {items.slice(0, 5).map((it, i) => (
            <button type="button" key={i} className={`les-row${sel === i ? ' on' : ''}`} onClick={() => setSel(i)}>
              <span className="les-num">{String(i + 1).padStart(2, '0')}</span>
              <span>{it.title}</span>
            </button>
          ))}
        </div>
        <div className="les-card">
          <span className="les-quote">“</span>
          <div className="les-title">{items[sel]?.title}</div>
          <p>{items[sel]?.text}</p>
          <div className="les-pips">
            {items.slice(0, 5).map((_, i) => (
              <button type="button" key={i} className={sel === i ? 'on' : ''} onClick={() => setSel(i)} aria-label={`lesson ${i + 1}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 4. Future work ───────────────────────────────────────── */

export function FutureWork({ slide }: { slide: Slide }) {
  const items = (slide.visual.items ?? []) as Array<Record<string, any>>;
  const [sel, setSel] = useState(0);
  return (
    <div className="viz future-work">
      <VizHead title={<><b>Next steps</b> · five things worth doing next</>} right={<span className="readout">{items.length} ideas</span>} />
      <div className="fw-grid">
        {items.map((it, i) => (
          <button type="button" key={i} className={`fw-card${sel === i ? ' on' : ''}`} onClick={() => setSel(i)} onMouseEnter={() => setSel(i)}>
            <span className="fw-n">{String(i + 1).padStart(2, '0')}</span>
            <b>{it.title}</b>
            <span>{it.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── 5. Resources ─────────────────────────────────────────── */

export function ResourcesLab({ slide }: { slide: Slide }) {
  const items = (slide.visual.items ?? []) as Array<Record<string, any>>;
  return (
    <div className="viz resources-lab">
      <VizHead title={<b>Where to find everything</b>} right={<span className="chip on">{slide.visual.labels?.team || 'Group 6 · NTHU'}</span>} />
      <div className="res-grid">
        {items.map((r, i) => {
          const href = String(r.href || '');
          const inner = (
            <>
              <span className="res-top">
                <span className="res-n mono">{String(i + 1).padStart(2, '0')}</span>
                <span className="res-arrow">↗</span>
              </span>
              <b>{r.label}</b>
              <span className="res-what">{r.what}</span>
              <span className="res-href mono">{href.replace(/^https?:\/\//, '').slice(0, 46)}{href.length > 54 ? '…' : ''}</span>
            </>
          );
          return href ? (
            <a key={i} className="res-card" href={href} target="_blank" rel="noreferrer">{inner}</a>
          ) : (
            <div key={i} className="res-card">{inner}</div>
          );
        })}
      </div>
    </div>
  );
}

/* ── 6. Glossary with live filter ─────────────────────────── */

export function GlossaryGrid({ slide }: { slide: Slide }) {
  const { deck } = useDeck();
  const [q, setQ] = useState('');
  const terms = deck.glossary ?? [];
  const filtered = terms.filter((t) => (t.term + ' ' + t.plain).toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="viz glossary-grid">
      <div className="glz-head">
        <div className="glz-search">
          <span className="glz-icon">⌕</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter terms… e.g. SHACL, rollout, coverage"
            aria-label="Filter glossary"
          />
        </div>
        <span className="readout">{filtered.length} / {terms.length} terms</span>
      </div>
      <div className="glz-grid">
        {filtered.map((t) => (
          <div className="glz-card" key={t.term}>
            <b>{t.term}</b>
            <span>{t.plain}</span>
          </div>
        ))}
        {filtered.length === 0 ? <div className="glz-empty muted">No term matches “{q}”. Clear the filter to see all terms.</div> : null}
      </div>
    </div>
  );
}
