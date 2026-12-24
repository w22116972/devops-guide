// Self-assessment and spaced repetition. Stored only in this browser (LocalStorage).
export type Rating = 'right' | 'partial' | 'wrong' | 'unknown';
export interface Entry {
  rating: Rating;
  /** Leitner box: index into INTERVALS. */
  box: number;
  /** Next review, ms since epoch. */
  due: number;
}
export type State = Record<string, Entry>;

const KEY = 'devops:v1';
const CHANGE = 'devops:change';
const DAY = 86_400_000;
export const INTERVALS = [1, 3, 7, 14, 30, 60];

export function load(): State {
  try {
    return (JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}) as State;
  } catch {
    return {};
  }
}

function save(state: State | null): void {
  try {
    if (state) localStorage.setItem(KEY, JSON.stringify(state));
    else localStorage.removeItem(KEY);
  } catch {
    // Storage can be unavailable (private mode); progress is best-effort.
  }
  document.dispatchEvent(new CustomEvent(CHANGE));
}

export function rate(id: string, rating: Rating, now = Date.now()): void {
  const state = load();
  const old = state[id];
  let box = old?.box ?? 0;
  // Only move up when the review was due: answering twice in a row is not evidence of retention.
  if (rating === 'right') box = !old ? 1 : now >= old.due ? Math.min(box + 1, INTERVALS.length - 1) : box;
  else if (rating === 'partial') box = Math.max(0, box - 1);
  else box = 0;
  state[id] = { rating, box, due: now + INTERVALS[box]! * DAY };
  save(state);
}

export const reset = () => save(null);

export function onChange(fn: () => void): void {
  document.addEventListener(CHANGE, fn);
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === null) fn();
  });
}
