import type { GameState } from './types';

const SAVE_KEY = 'startup_tycoon_10k_save_v1';

export function saveGame(state: GameState): boolean {
  try {
    // Strip transient UI functions/modals containing closures by storing event ID
    const serializable = {
      ...state,
      pendingEventId: state.pendingEvent?.id ?? null,
      pendingEvent: null,
      toast: null,
      actBanner: null,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(serializable));
    return true;
  } catch {
    return false;
  }
}

export function loadGameRaw(): (Partial<GameState> & { pendingEventId?: string | null }) | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function hasSavedGame(): boolean {
  try {
    return Boolean(localStorage.getItem(SAVE_KEY));
  } catch {
    return false;
  }
}

export function clearSavedGame(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}
