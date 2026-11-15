export type CardFace = "down" | "up" | "matched";

export type MemoryCard = {
  positionId: string;
  pairId: number;
  name: string;
  description: string;
};

export type MemoryState = {
  faces: CardFace[];
  realReveal: boolean[];
  attempts: number;
  found: number;
  locked: boolean;
  status: "" | "Belum cocok" | "Cocok";
  info: { name: string; description: string } | null;
  revealPositionId: string | null;
  pendingClose: [number, number] | null;
  mismatchRemaining: number | null;
  pendingWin: boolean;
  winRemaining: number | null;
  phase: "play" | "pause" | "results";
};

export type MemoryAction =
  | { type: "open"; index: number }
  | { type: "close-mismatch" }
  | { type: "show-results" }
  | { type: "pause"; mismatchRemaining: number | null; winRemaining: number | null }
  | { type: "resume" };

const MISMATCH_MS = 900;
const WIN_MS = 1100;

export function createMemory(cards: MemoryCard[]): MemoryState {
  return {
    faces: cards.map(() => "down"),
    realReveal: cards.map(() => false),
    attempts: 0,
    found: 0,
    locked: false,
    status: "",
    info: null,
    revealPositionId: null,
    pendingClose: null,
    mismatchRemaining: null,
    pendingWin: false,
    winRemaining: null,
    phase: "play",
  };
}

export function reduceMemory(state: MemoryState, action: MemoryAction, cards: MemoryCard[]): MemoryState {
  if (action.type === "pause") {
    if (state.phase !== "play") return state;
    return {
      ...state,
      phase: "pause",
      mismatchRemaining: action.mismatchRemaining,
      winRemaining: action.winRemaining,
    };
  }
  if (action.type === "resume") {
    if (state.phase !== "pause") return state;
    return { ...state, phase: "play" };
  }
  if (action.type === "close-mismatch") {
    if (!state.pendingClose || state.phase === "pause") return state;
    const faces = state.faces.slice();
    for (const index of state.pendingClose) {
      if (faces[index] === "up") faces[index] = "down";
    }
    return {
      ...state,
      faces,
      locked: false,
      pendingClose: null,
      mismatchRemaining: null,
      status: "",
    };
  }
  if (action.type === "show-results") {
    if (state.phase !== "play" || !state.pendingWin) return state;
    return { ...state, phase: "results", pendingWin: false, winRemaining: null, locked: true };
  }
  return openCard(state, action.index, cards);
}

function openCard(state: MemoryState, index: number, cards: MemoryCard[]): MemoryState {
  if (state.phase !== "play" || state.locked) return state;
  const card = cards[index];
  if (!card || state.faces[index] !== "down") return state;
  const openIndexes = state.faces.flatMap((face, faceIndex) => (face === "up" ? [faceIndex] : []));
  if (openIndexes.length >= 2) return state;

  const faces = state.faces.slice();
  faces[index] = "up";
  if (openIndexes.length === 0) {
    return { ...state, faces, status: "" };
  }

  const first = openIndexes[0];
  const attempts = state.attempts + 1;
  if (cards[first].pairId !== card.pairId) {
    return {
      ...state,
      faces,
      attempts,
      locked: true,
      status: "Belum cocok",
      pendingClose: [first, index],
      mismatchRemaining: MISMATCH_MS,
    };
  }

  faces[first] = "matched";
  faces[index] = "matched";
  const realReveal = state.realReveal.slice();
  realReveal[index] = true;
  const found = state.found + 1;
  const done = found * 2 === cards.length;
  return {
    ...state,
    faces,
    realReveal,
    attempts,
    found,
    locked: false,
    status: "Cocok",
    info: { name: card.name, description: card.description },
    revealPositionId: card.positionId,
    pendingClose: null,
    mismatchRemaining: null,
    pendingWin: done,
    winRemaining: done ? WIN_MS : null,
  };
}

export function mismatchDelay() {
  return MISMATCH_MS;
}

export function winDelay() {
  return WIN_MS;
}
