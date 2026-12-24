import { Brick3DView } from './brick-3d-view.js';
import { BrickGame } from './brick-game.js';
import { getLanguage } from './i18n.js';

function safeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function savedBrick() {
  try {
    const data = JSON.parse(localStorage.getItem('bloksi:brick:v1') || 'null');
    return data && data.version === 1 ? data.last || null : null;
  } catch { return null; }
}

function writeBrick(snapshot) {
  try {
    localStorage.setItem('bloksi:brick:v1', JSON.stringify({ version: 1, last: snapshot }));
  } catch {}
}

function savedBrickRecord() {
  try { return Math.max(0, Number(localStorage.getItem('bloksi:brick:v1:record')) || 0); } catch { return 0; }
}

export function createBrickMode({ app, replayStore, exitToMenu, onCell = () => {} }) {
  let game = null;
  let active = false;
  let view = null;
  let viewHost = null;
  let returnToGameAllowed = false;
  let repeatDelay = 0;
  let repeatTimer = 0;
  let repeatPointer = null;

  function stopRepeat(pointerId = null) {
    if (pointerId !== null && repeatPointer !== null && pointerId !== repeatPointer) return;
    clearTimeout(repeatDelay);
    clearInterval(repeatTimer);
    repeatDelay = 0;
    repeatTimer = 0;
    repeatPointer = null;
  }

  function repeatAction(action) {
    if (action === 'brick-left') game?.move(-1);
    else if (action === 'brick-right') game?.move(1);
    else if (action === 'brick-rotate') game?.rotate();
    else if (action === 'brick-drop') game?.softDrop();
  }

  function onControlDown(event) {
    const button = event.target.closest('.brickControls [data-a]');
    if (!button || !active || !game || game.status !== 'playing' || event.button !== 0) return;
    const action = button.dataset.a;
    if (!['brick-left', 'brick-right', 'brick-rotate', 'brick-drop'].includes(action)) return;
    event.preventDefault();
    button.dataset.repeatPressedAt = String(Date.now());
    stopRepeat();
    repeatPointer = event.pointerId;
    button.setPointerCapture?.(event.pointerId);
    repeatAction(action);
    repeatDelay = setTimeout(() => {
      repeatTimer = setInterval(() => repeatAction(action), action === 'brick-drop' ? 75 : 105);
    }, 250);
  }

  function onControlUp(event) { stopRepeat(event.pointerId); }
  app.addEventListener('pointerdown', onControlDown);
  app.addEventListener('pointerup', onControlUp);
  app.addEventListener('pointercancel', onControlUp);
  app.addEventListener('lostpointercapture', onControlUp);
  app.addEventListener('click', event => {
    if (!event.detail) return;
    const button = event.target.closest('.brickControls [data-a]');
    if (!button || !button.dataset.repeatPressedAt) return;
    const pressedAt = Number(button.dataset.repeatPressedAt);
    delete button.dataset.repeatPressedAt;
    if (Date.now() - pressedAt < 900) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  window.addEventListener('blur', () => stopRepeat());

  function tearDownView() {
    view?.destroy();
    view = null;
    viewHost?.remove();
    viewHost = null;
  }

  function save(snapshot, event = 'move') {
    writeBrick(snapshot);
    replayStore.record(snapshot, event);
  }

  function showHome() {
    tearDownView();
    game?.destroy();
    game = null;
    active = false;
    returnToGameAllowed = false;
    document.body.classList.remove('playing', 'brickPlaying', 'brickReviewing', 'brickIs3d');
    const last = savedBrick();
    const summary = last
      ? `<div class="brickSaved"><b>${last.status === 'game-over' ? 'Игра окончена' : 'Последняя партия'}</b><span>${last.lines || 0} линий · ${last.points || 0} очков</span><span>Рекорд Brick: ${savedBrickRecord()}</span></div>`
      : '<div class="brickSaved">Собирай падающие фигуры и очищай горизонтальные линии.</div>';
    app.innerHTML = `<section class="brickHome"><div class="brickBrand">BRICK · FALLING BLOCKS</div><div class="brickLang">${getLanguageButton()}</div><h1>Brick 2D / 3D</h1><p>Отдельный режим с падающими фигурами, собственными правилами и рекордом.</p><button class="brickAction" data-a="brick-new">Новая партия</button><button class="brickAction secondary" data-a="brick-review" ${last ? '' : 'disabled'}>3D-обзор последней партии</button>${summary}<button class="brickTextButton" data-a="brick-exit">Обычные режимы</button></section>`;
  }

  function render(snapshot, event = 'move') {
    if (!active) return;
    save(snapshot, event);
    const grid = app.querySelector('.brickBoard');
    if (grid) {
      const cells = grid.children;
      for (let i = 0; i < snapshot.board.length; i++) {
        const cell = snapshot.board[i];
        const element = cells[i];
        element.className = `brickCell${cell ? ` filled c${cell.color}` : ''}${cell?.active ? ' active' : ''}`;
      }
      app.querySelector('[data-brick-score]').textContent = snapshot.points;
      app.querySelector('[data-brick-lines]').textContent = snapshot.lines;
      app.querySelector('[data-brick-record]').textContent = game.highScore;
      app.querySelector('[data-brick-moves]').textContent = snapshot.moves;
    }
    if (view) view.setSnapshot(snapshot);
  }

  function end(snapshot, status) {
    if (!active) return;
    save({ ...snapshot, status }, status);
    if (view) view.setSnapshot(snapshot);
    const result = app.querySelector('.brickResult');
    if (result) {
      result.hidden = false;
      result.querySelector('b').textContent = `Игра окончена · ${snapshot.points} очков`;
    }
  }

  function launch() {
    tearDownView();
    game?.destroy();
    active = true;
    returnToGameAllowed = true;
    document.body.classList.add('playing', 'brickPlaying');
    document.body.classList.remove('brickReviewing', 'brickIs3d');
    game = new BrickGame({ onChange: render, onEnd: end });
    const snapshot = game.snapshot();
    replayStore.begin(snapshot);
    writeBrick(snapshot);
    app.innerHTML = `<section class="brickGame"><header class="brickGameHud"><div><b>BRICK</b><span>Рекорд <strong data-brick-record>${game.highScore}</strong></span></div><div class="brickStats"><span>Очки <strong data-brick-score>0</strong></span><span>Линии <strong data-brick-lines>0</strong></span><span>Ходы <strong data-brick-moves>0</strong></span></div><div class="brickGameActions"><button data-a="brick-overview" aria-label="3D обзор">3D</button>${getLanguageButton()}<button data-a="brick-exit">Меню</button></div></header><div class="brickPlayfield"><div class="brickBoard" role="grid" aria-label="Поле Brick">${snapshot.board.map(() => '<div class="brickCell"></div>').join('')}</div><div class="brickResult" hidden><b></b><button data-a="brick-restart">Ещё раз</button><button data-a="brick-overview">3D-обзор</button></div></div><nav class="brickControls" aria-label="Управление Brick"><button data-a="brick-left" aria-label="Влево">◀</button><button data-a="brick-rotate" aria-label="Повернуть">⟳</button><button data-a="brick-right" aria-label="Вправо">▶</button><button data-a="brick-drop" aria-label="Ускорить спуск">▼</button><button data-a="brick-hard-drop" aria-label="Мгновенно сбросить">⤓</button></nav><p class="brickHelp">← → перемещение · ↑ поворот · удерживайте ▼ для soft drop · пробел / ⤓ — сброс</p></section>`;
    render(snapshot, 'start');
  }

  function showOverview(snapshot = game?.snapshot() || replayStore.getLast()?.game, { canReturn = Boolean(game), title = '' } = {}) {
    if (!snapshot) return showHome();
    stopRepeat();
    if (active && canReturn) game?.pause();
    tearDownView();
    returnToGameAllowed = canReturn;
    document.body.classList.add('brickReviewing', 'brickIs3d');
    viewHost = document.createElement('section');
    viewHost.className = 'brickReview';
    const status = snapshot.status === 'win' ? 'Победа' : snapshot.status === 'game-over' ? 'Игра окончена' : 'Текущая партия';
    const name = title || (snapshot.mode === 'brick' ? 'Brick' : ['Классика', 'Приключение', 'Кастом'][snapshot.mode] || 'Партия');
    const returnAction = canReturn ? '<button data-a="brick-game">Вернуться в игру</button>' : '<button data-a="brick-home">Назад</button>';
    viewHost.innerHTML = `<header class="brickReviewBar"><div><b>${safeText(name)} · 3D обзор</b><span>${status} · ${snapshot.w}×${snapshot.h} · ${snapshot.moves || 0} ходов · ${snapshot.points || 0} очков</span></div><div class="brickReviewActions">${getLanguageButton()}${returnAction}<button data-a="brick-reset">Сброс камеры</button><button data-a="brick-exit">Меню</button></div></header><div class="brickCanvasHost"></div><div class="brickCellHint" aria-live="polite">Орбитальный обзор 360° · колесо или pinch — масштаб · R — сброс камеры.</div>`;
    document.body.append(viewHost);
    view = new Brick3DView(viewHost.querySelector('.brickCanvasHost'), { onCell: cell => onCell(cell, snapshot), onReset: () => notify('Камера сброшена') });
    view.setSnapshot(snapshot);
  }

  function notify(message) {
    const hint = viewHost?.querySelector('.brickCellHint');
    if (hint) hint.textContent = message;
  }

  function getLanguageButton() {
    const current = getLanguage();
    return `<div class="languageSwitch" role="group" aria-label="Language">${['ru', 'en'].map(lang => `<button type="button" data-a="language" data-lang="${lang}" aria-pressed="${current === lang}" class="${current === lang ? 'active' : ''}">${lang.toUpperCase()}</button>`).join('')}</div>`;
  }

  function returnToGame() {
    tearDownView();
    document.body.classList.remove('brickIs3d', 'brickReviewing');
    document.body.classList.toggle('brickPlaying', active);
    if (active && returnToGameAllowed) game?.resume();
    app.style.display = '';
  }

  function exit() {
    tearDownView();
    game?.destroy();
    game = null;
    active = false;
    returnToGameAllowed = false;
    document.body.classList.remove('brickPlaying', 'brickReviewing', 'brickIs3d');
    app.style.display = '';
    exitToMenu();
  }

  function handleKey(event) {
    if (!active || !game || viewHost || event.altKey || event.ctrlKey || event.metaKey) return;
    const actions = { ArrowLeft: () => game.move(-1), ArrowRight: () => game.move(1), ArrowDown: () => game.softDrop(), ArrowUp: () => game.rotate(), ' ': () => game.drop() };
    const action = actions[event.key];
    if (action) { event.preventDefault(); action(); }
  }
  document.addEventListener('keydown', handleKey);

  return {
    showHome,
    launch,
    showOverview,
    returnToGame,
    resetCamera: () => view?.resetCamera(),
    exit,
    isActive: () => active,
    onStart: snapshot => { save(snapshot, 'start'); },
    onState: render,
    onFinish: end,
    openSaved: () => showOverview(savedBrick() || replayStore.getLast()?.game, { canReturn: false }),
    openLast: snapshot => showOverview(snapshot, { canReturn: false }),
    moveLeft: () => game?.move(-1),
    moveRight: () => game?.move(1),
    rotate: () => game?.rotate(),
    softDrop: () => game?.softDrop(),
    drop: () => game?.drop(),
    restart: launch,
    canReturn: () => returnToGameAllowed
  };
}
