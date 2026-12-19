import { createContext, useContext } from 'react';
import type { Deck } from './types';

export interface DeckCtxValue {
  deck: Deck;
  goToSlide: (index: number) => void;
  goToSlideId: (id: string) => void;
}

export const DeckContext = createContext<DeckCtxValue | null>(null);

export function useDeck(): DeckCtxValue {
  const ctx = useContext(DeckContext);
  if (!ctx) throw new Error('DeckContext is missing');
  return ctx;
}
