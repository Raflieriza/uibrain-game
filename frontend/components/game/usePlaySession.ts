import { useEffect, useReducer, useRef, useState } from "react";
import {
  createMemory,
  reduceMemory,
  type MemoryAction,
  type MemoryCard,
  type MemoryState,
} from "../../game/memory";

const STORAGE_PREFIX = "uibrain-play:";

function storageKey(sessionId: string) {
  return `${STORAGE_PREFIX}${sessionId}`;
}

function isFace(value: unknown): value is MemoryState["faces"][number] {
  return value === "down" || value === "up" || value === "matched";
}

function readSave(sessionId: string, count: number): MemoryState | null {
  try {
    const raw = sessionStorage.getItem(storageKey(sessionId));
    if (!raw) return null;
    const data = JSON.parse(raw) as MemoryState;
    if (!Array.isArray(data.faces) || data.faces.length !== count || !data.faces.every(isFace)) return null;
    if (!Array.isArray(data.realReveal) || data.realReveal.length !== count) return null;
    if (data.phase !== "play" && data.phase !== "pause" && data.phase !== "results") return null;
    return data;
  } catch {
    return null;
  }
}

function writeSave(sessionId: string, state: MemoryState, elapsedMs: number) {
  try {
    sessionStorage.setItem(storageKey(sessionId), JSON.stringify({ ...state, elapsedMs }));
  } catch {
    // The session still runs when storage is blocked.
  }
}

export function formatDuration(ms: number) {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function formatDurationWords(ms: number) {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes} menit ${seconds} detik`;
}

export function usePlaySession(cards: MemoryCard[], sessionId: string) {
  const cardsRef = useRef(cards);
  const [state, dispatch] = useReducer(
    (current: MemoryState, action: MemoryAction) => reduceMemory(current, action, cardsRef.current),
    undefined,
    () => readSave(sessionId, cards.length) ?? createMemory(cards),
  );
  const [elapsedMs, setElapsedMs] = useState(() => {
    const saved = readSave(sessionId, cards.length) as (MemoryState & { elapsedMs?: number }) | null;
    return typeof saved?.elapsedMs === "number" ? saved.elapsedMs : 0;
  });
  const [realFailed, setRealFailed] = useState<Record<string, boolean>>({});
  const elapsedRef = useRef(elapsedMs);
  const clockStart = useRef<number | null>(null);
  const clockTimer = useRef(0);
  const waitTimer = useRef(0);
  const waitKind = useRef<"mismatch" | "win" | null>(null);
  const waitStart = useRef(0);
  const waitDuration = useRef(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  function stopClock() {
    if (clockStart.current != null) {
      elapsedRef.current += performance.now() - clockStart.current;
      clockStart.current = null;
      setElapsedMs(elapsedRef.current);
    }
    window.clearInterval(clockTimer.current);
    clockTimer.current = 0;
  }

  function startClock() {
    if (clockStart.current != null || stateRef.current.phase !== "play") return;
    clockStart.current = performance.now();
    clockTimer.current = window.setInterval(() => {
      if (clockStart.current == null) return;
      setElapsedMs(elapsedRef.current + (performance.now() - clockStart.current));
    }, 200);
  }

  function clearWait() {
    window.clearTimeout(waitTimer.current);
    waitTimer.current = 0;
    waitKind.current = null;
  }

  function armWait(kind: "mismatch" | "win", duration: number, action: MemoryAction) {
    clearWait();
    waitKind.current = kind;
    waitStart.current = performance.now();
    waitDuration.current = duration;
    waitTimer.current = window.setTimeout(() => {
      waitTimer.current = 0;
      waitKind.current = null;
      dispatch(action);
    }, duration);
  }

  useEffect(() => {
    if (stateRef.current.phase === "play") startClock();
    return () => {
      stopClock();
      clearWait();
    };
    // The clock starts once for this mounted session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (state.phase !== "play") return undefined;
    if (state.pendingClose) {
      armWait("mismatch", state.mismatchRemaining ?? 900, { type: "close-mismatch" });
      return clearWait;
    }
    if (state.pendingWin) {
      armWait("win", state.winRemaining ?? 1100, { type: "show-results" });
      return clearWait;
    }
    return undefined;
  }, [state.phase, state.pendingClose, state.pendingWin, state.mismatchRemaining, state.winRemaining]);

  useEffect(() => {
    if (state.phase === "results") stopClock();
  }, [state.phase]);

  useEffect(() => {
    const live = clockStart.current == null
      ? elapsedRef.current
      : elapsedRef.current + (performance.now() - clockStart.current);
    writeSave(sessionId, state, live);
  }, [sessionId, state, elapsedMs]);

  function openCard(index: number) {
    dispatch({ type: "open", index });
  }

  function pause() {
    let mismatchRemaining = stateRef.current.mismatchRemaining;
    let winRemaining = stateRef.current.winRemaining;
    if (waitTimer.current && waitKind.current) {
      const left = Math.max(0, waitDuration.current - (performance.now() - waitStart.current));
      if (waitKind.current === "mismatch") mismatchRemaining = left;
      if (waitKind.current === "win") winRemaining = left;
    }
    clearWait();
    stopClock();
    dispatch({ type: "pause", mismatchRemaining, winRemaining });
  }

  function resume() {
    stateRef.current = { ...stateRef.current, phase: "play" };
    dispatch({ type: "resume" });
    startClock();
  }

  function markRealFailed(positionId: string) {
    setRealFailed((current) => ({ ...current, [positionId]: true }));
  }

  return {
    ...state,
    elapsedMs,
    realFailed,
    openCard,
    pause,
    resume,
    markRealFailed,
  };
}
