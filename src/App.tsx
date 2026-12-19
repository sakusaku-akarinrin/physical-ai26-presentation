import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Reveal from 'reveal.js';
import deckJson from './content/deck.json';
import type { Deck } from './lib/types';
import { DeckContext } from './lib/deckContext';
import { SlideView } from './components/SlideView';
import { TitleSlide } from './components/viz/TitleDeck';

const deck = deckJson as unknown as Deck;

export default function App() {
  const revealEl = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);

  const slideIndexById = useMemo(() => {
    const map: Record<string, number> = {};
    deck.slides.forEach((s, i) => (map[s.id] = i));
    return map;
  }, []);

  const goToSlide = useCallback((i: number) => {
    try {
      (Reveal as any).slide(i);
    } catch {
      /* before init */
    }
  }, []);

  const goToSlideId = useCallback(
    (id: string) => {
      const i = slideIndexById[id];
      if (i !== undefined) goToSlide(i);
    },
    [slideIndexById, goToSlide],
  );

  const ctx = useMemo(() => ({ deck, goToSlide, goToSlideId }), [goToSlide, goToSlideId]);

  useEffect(() => {
    let cancelled = false;
    const boot = async () => {
      try {
        await (Reveal as any).initialize({
          width: 1280,
          height: 720,
          margin: 0.075,
          center: false,
          hash: true,
          controls: false,
          progress: false,
          slideNumber: false,
          transition: 'fade',
          transitionSpeed: 'fast',
          backgroundTransition: 'none',
          keyboard: true,
          touch: true,
          overview: true,
          help: false,
          autoSlide: 0,
          view: 'slide',
          scrollActivationWidth: null,
          pdfSeparateFragments: false,
          disableLayout: false,
        });
        if (cancelled) return;
        (window as any).__reveal = Reveal;
        setReady(true);
        const idx = (Reveal as any).getIndices?.();
        if (idx && typeof idx.h === 'number') setIndex(idx.h);
        (Reveal as any).on('slidechanged', (e: any) => {
          if (e && typeof e.indexh === 'number') setIndex(e.indexh);
        });
      } catch (err) {
        console.error('Reveal initialization failed', err);
      }
    };
    boot();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'f' || e.key === 'F') {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => undefined);
        } else {
          document.exitFullscreen?.().catch(() => undefined);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const act = deck.acts.find((a) => {
    const cur = deck.slides[index];
    return cur && a.id === cur.act;
  });

  return (
    <DeckContext.Provider value={ctx}>
      <div className="deck-app">
        <div className="reveal" ref={revealEl}>
          <div className="slides">
            {deck.slides.map((slide, i) => (
              <section key={slide.id} data-slide-id={slide.id}>
                {slide.id === 'title' ? <TitleSlide slide={slide} /> : <SlideView slide={slide} index={i} />}
              </section>
            ))}
          </div>
        </div>

        {ready ? (
          <>
            <div className="hud" aria-label="Slide navigation">
              <span className="hud-count">
                <b>{String(index + 1).padStart(2, '0')}</b> / {deck.slides.length}
              </span>
              <span className="hud-sep">·</span>
              <span style={{ color: 'var(--muted)' }}>{act?.title}</span>
              <button type="button" className="hud-btn" onClick={() => (Reveal as any).prev()} aria-label="Previous slide">
                ←
              </button>
              <button type="button" className="hud-btn" onClick={() => (Reveal as any).next()} aria-label="Next slide">
                →
              </button>
            </div>
            {index > 0 ? (
              <div className="hud-hint">
                <span><kbd>←</kbd> <kbd>→</kbd> navigate</span>
                <span><kbd>F</kbd> fullscreen</span>
                <span><kbd>Esc</kbd> overview</span>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </DeckContext.Provider>
  );
}
