const KEY = 'bloksi:replay:v1';
const VERSION = 1;
const MAX_EVENTS = 500;

function copy(value) {
  return JSON.parse(JSON.stringify(value));
}

function read() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!value || value.version !== VERSION || !Array.isArray(value.history)) {
      return { version: VERSION, last: null, history: [] };
    }
    return value;
  } catch {
    return { version: VERSION, last: null, history: [] };
  }
}

function write(value) {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function createReplayStore() {
  return {
    begin(snapshot) {
      const game = copy(snapshot);
      const now = Date.now();
      const store = read();
      const id = `${now}-${Math.random().toString(36).slice(2)}`;
      const history = [...store.history, { at: now, gameId: id, type: 'start', moves: game.moves, points: game.points, status: 'playing' }];
      if (history.length > MAX_EVENTS) history.splice(0, history.length - MAX_EVENTS);
      return write({
        version: VERSION,
        last: { id, startedAt: now, updatedAt: now, status: 'playing', game },
        history
      });
    },
    record(snapshot, type = 'move') {
      const store = read();
      const game = copy(snapshot);
      const now = Date.now();
      if (!store.last) {
        store.last = { id: `${now}-${Math.random().toString(36).slice(2)}`, startedAt: now, updatedAt: now, status: 'playing', game };
        store.history = [];
      }
      store.last.game = game;
      store.last.updatedAt = now;
      store.last.status = game.status || 'playing';
        store.history.push({ at: now, gameId: store.last.id, type, moves: game.moves, points: game.points, status: store.last.status, board: game.board });
      if (store.history.length > MAX_EVENTS) store.history.splice(0, store.history.length - MAX_EVENTS);
      return write(store);
    },
    finish(snapshot, status) {
      const game = { ...copy(snapshot), status };
      return this.record(game, status);
    },
    getLast() {
      try { return read().last; } catch { return null; }
    },
    getHistory() {
      try { return read().history; } catch { return []; }
    }
  };
}
