import { createMemory, reduceMemory, type MemoryCard } from "../frontend/game/memory.ts";

function cards(): MemoryCard[] {
  return [
    { positionId: "a1", pairId: 1, name: "Gerbang", description: "Utara" },
    { positionId: "b1", pairId: 2, name: "Danau", description: "Tengah" },
    { positionId: "a2", pairId: 1, name: "Gerbang", description: "Utara" },
    { positionId: "b2", pairId: 2, name: "Danau", description: "Tengah" },
  ];
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

const deck = cards();
let state = createMemory(deck);
state = reduceMemory(state, { type: "open", index: 0 }, deck);
state = reduceMemory(state, { type: "open", index: 0 }, deck);
assert(state.attempts === 0, "klik ulang kartu pertama tidak dihitung");
assert(state.faces[0] === "up", "kartu pertama tetap terbuka");

state = reduceMemory(state, { type: "open", index: 1 }, deck);
assert(state.attempts === 1, "kartu kedua menambah satu percobaan");
assert(state.locked, "evaluasi mengunci kartu ketiga");
assert(state.status === "Belum cocok", "mismatch punya status teks");
const duringLock = reduceMemory(state, { type: "open", index: 2 }, deck);
assert(duringLock.faces[2] === "down", "klik ketiga diabaikan");
state = reduceMemory(state, { type: "close-mismatch" }, deck);
assert(state.faces[0] === "down" && state.faces[1] === "down", "mismatch menutup kedua kartu");
assert(!state.locked, "papan terbuka lagi setelah mismatch");

state = reduceMemory(state, { type: "open", index: 0 }, deck);
state = reduceMemory(state, { type: "open", index: 2 }, deck);
assert(state.attempts === 2, "pasangan cocok juga satu percobaan");
assert(state.faces[0] === "matched" && state.faces[2] === "matched", "kedua kartu tetap terbuka");
assert(state.realReveal[2] && !state.realReveal[0], "hanya kartu kedua yang menampilkan foto asli");
assert(state.info?.name === "Gerbang", "panel memakai nama pasangan");
const matchedClick = reduceMemory(state, { type: "open", index: 0 }, deck);
assert(matchedClick.attempts === 2, "klik kartu yang sudah cocok diabaikan");

state = reduceMemory(state, { type: "open", index: 1 }, deck);
state = reduceMemory(state, { type: "pause", mismatchRemaining: 400, winRemaining: null }, deck);
const pausedOpen = reduceMemory(state, { type: "open", index: 3 }, deck);
assert(pausedOpen.faces[3] === "down", "jeda mengabaikan klik baru");
state = reduceMemory(state, { type: "resume" }, deck);
state = reduceMemory(state, { type: "open", index: 3 }, deck);
assert(state.pendingWin && state.phase === "play", "pasangan terakhir menunggu reveal sebelum hasil");
state = reduceMemory(state, { type: "show-results" }, deck);
assert(state.phase === "results", "hasil tampil setelah pasangan terakhir");
assert(state.found === 2, "semua pasangan terhitung");

console.log("memory rules ok");
