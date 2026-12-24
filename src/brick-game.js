const SHAPES = [
  [[0, 0], [1, 0], [2, 0], [3, 0]],
  [[0, 0], [0, 1], [1, 1], [2, 1]],
  [[2, 0], [0, 1], [1, 1], [2, 1]],
  [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[1, 0], [2, 0], [0, 1], [1, 1]],
  [[1, 0], [0, 1], [1, 1], [2, 1]],
  [[0, 0], [1, 0], [1, 1], [2, 1]]
];
const COLORS = [0, 1, 2, 3, 4, 5, 6];
const WIDTH = 10;
const HEIGHT = 18;

function rotate(coords) {
  const maxY = Math.max(...coords.map(([, y]) => y));
  return coords.map(([x, y]) => [maxY - y, x]);
}

export class BrickGame {
  constructor({ onChange = () => {}, onEnd = () => {} } = {}) {
    this.onChange = onChange;
    this.onEnd = onEnd;
    this.timer = 0;
    this.highScore = this.readHighScore();
    this.reset();
  }

  readHighScore() {
    try { return Math.max(0, Number(localStorage.getItem('bloksi:brick:v1:record')) || 0); } catch { return 0; }
  }

  writeHighScore() {
    try { localStorage.setItem('bloksi:brick:v1:record', String(this.highScore)); } catch {}
  }

  reset() {
    clearInterval(this.timer);
    this.board = Array(WIDTH * HEIGHT).fill(null);
    this.score = 0;
    this.lines = 0;
    this.moves = 0;
    this.status = 'playing';
    this.paused = false;
    this.spawn();
    this.timer = setInterval(() => this.step(), 720);
    this.emit('start');
  }

  spawn() {
    const type = Math.floor(Math.random() * SHAPES.length);
    this.active = { coords: SHAPES[type].map(([x, y]) => [x, y]), x: 3, y: 0, color: COLORS[type] };
    if (!this.valid(this.active.x, this.active.y, this.active.coords)) this.end('game-over');
  }

  valid(x, y, coords) {
    return coords.every(([cx, cy]) => {
      const px = x + cx;
      const py = y + cy;
      return px >= 0 && px < WIDTH && py < HEIGHT && (py < 0 || !this.board[py * WIDTH + px]);
    });
  }

  step() {
    if (this.status !== 'playing' || this.paused) return;
    if (this.valid(this.active.x, this.active.y + 1, this.active.coords)) {
      this.active.y++;
      this.emit('fall');
    } else this.lock();
  }

  softDrop() {
    if (this.status !== 'playing' || this.paused) return false;
    if (!this.valid(this.active.x, this.active.y + 1, this.active.coords)) {
      this.lock();
      return false;
    }
    this.active.y++;
    this.emit('soft-drop');
    return true;
  }

  move(dx) {
    if (this.status !== 'playing' || this.paused || !this.valid(this.active.x + dx, this.active.y, this.active.coords)) return false;
    this.active.x += dx;
    this.emit('move');
    return true;
  }

  rotate() {
    if (this.status !== 'playing' || this.paused) return false;
    const coords = rotate(this.active.coords);
    for (const shift of [0, -1, 1, -2, 2]) {
      if (this.valid(this.active.x + shift, this.active.y, coords)) {
        this.active.x += shift;
        this.active.coords = coords;
        this.emit('rotate');
        return true;
      }
    }
    return false;
  }

  drop() {
    if (this.status !== 'playing' || this.paused) return;
    while (this.valid(this.active.x, this.active.y + 1, this.active.coords)) {
      this.active.y++;
    }
    this.lock();
  }

  pause() {
    if (this.status !== 'playing' || this.paused) return;
    this.paused = true;
    clearInterval(this.timer);
    this.timer = 0;
  }

  resume() {
    if (this.status !== 'playing' || !this.paused) return;
    this.paused = false;
    this.timer = setInterval(() => this.step(), 720);
  }

  lock() {
    if (this.status !== 'playing') return;
    for (const [x, y] of this.active.coords) {
      const index = (this.active.y + y) * WIDTH + this.active.x + x;
      if (index >= 0) this.board[index] = { color: this.active.color };
    }
    this.moves++;
    let cleared = 0;
    for (let y = HEIGHT - 1; y >= 0; y--) {
      let full = true;
      for (let x = 0; x < WIDTH; x++) if (!this.board[y * WIDTH + x]) { full = false; break; }
      if (full) {
        this.board.splice(y * WIDTH, WIDTH);
        this.board.unshift(...Array(WIDTH).fill(null));
        cleared++;
        y++;
      }
    }
    if (cleared) {
      this.lines += cleared;
      this.score += [0, 100, 300, 500, 800][Math.min(4, cleared)];
    }
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.writeHighScore();
    }
    this.spawn();
    if (this.status === 'playing') this.emit(cleared ? 'clear' : 'lock');
  }

  end(status) {
    if (this.status !== 'playing') return;
    this.status = status;
    clearInterval(this.timer);
    this.timer = 0;
    this.onEnd(this.snapshot(), status);
  }

  snapshot() {
    const board = this.board.map(cell => cell && { ...cell });
    if (this.active && this.status === 'playing') for (const [x, y] of this.active.coords) {
      const px = this.active.x + x;
      const py = this.active.y + y;
      if (px >= 0 && px < WIDTH && py >= 0 && py < HEIGHT) board[py * WIDTH + px] = { color: this.active.color, active: true };
    }
    return { mode: 'brick', w: WIDTH, h: HEIGHT, size: `${WIDTH}×${HEIGHT}`, moves: this.moves, points: this.score, lines: this.lines, status: this.status, board, pieces: [] };
  }

  emit(event) { this.onChange(this.snapshot(), event); }

  destroy() {
    clearInterval(this.timer);
    this.timer = 0;
  }
}
