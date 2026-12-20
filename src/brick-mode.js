import { Brick3DView } from './brick-3d-view.js';

function escapeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

export function createBrickMode({ app, replayStore, startGame, exitToMenu, onCell = () => {} }) {
  let active = false;
  let live = null;
  let view = null;
  let viewHost = null;
  let last = replayStore.getLast();

  function tearDownView() {
    view?.destroy();
    view = null;
    viewHost?.remove();
    viewHost = null;
  }

  function showHome() {
    tearDownView();
    active = false;
    live = null;
    last = replayStore.getLast();
    document.body.classList.remove('playing', 'brickPlaying', 'brickReviewing', 'brickIs3d');
    const snapshot = last?.game;
    const when = last?.updatedAt ? new Date(last.updatedAt).toLocaleString('ru-RU') : '';
    const state = snapshot?.status === 'win' ? 'Победа' : snapshot?.status === 'game-over' ? 'Игра окончена' : 'Партия сохранена';
    const summary = snapshot ? `<div class="brickSaved"><b>${escapeText(state)}</b><span>${escapeText(when)} · ${snapshot.w}×${snapshot.h}</span><span>${snapshot.moves || 0} ходов · ${snapshot.points || 0} очков</span></div>` : '<div class="brickSaved">Здесь появится 3D-обзор после первой партии.</div>';
    app.innerHTML = `<section class="brickHome"><div class="brickBrand">BRICK</div><h1>Brick 2D / 3D</h1><p>Сыграйте партию в привычном виде и переключитесь на объёмный обзор в любой момент.</p><button class="brickAction" data-a="brick-new">Новая партия</button><button class="brickAction secondary" data-a="brick-review" ${snapshot ? '' : 'disabled'}>3D-обзор последней партии</button>${summary}<button class="brickTextButton" data-a="brick-exit">Обычные режимы</button></section>`;
  }

  function gameStarted(snapshot) {
    active = true;
    live = snapshot;
    document.body.classList.add('brickPlaying');
    replayStore.begin(snapshot);
  }

  function gameUpdated(snapshot, event = 'move') {
    if (!active) return;
    live = snapshot;
    replayStore.record(snapshot, event);
    if (view) view.setSnapshot(snapshot);
  }

  function gameFinished(snapshot, status) {
    if (!active) return;
    live = { ...snapshot, status };
    replayStore.finish(live, status);
    if (view) view.setSnapshot(live);
  }

  function showOverview(snapshot = live || replayStore.getLast()?.game) {
    if (!snapshot) {
      showHome();
      return;
    }
    tearDownView();
    document.body.classList.add('brickReviewing');
    viewHost = document.createElement('section');
    viewHost.className = 'brickReview';
    const status = snapshot.status === 'win' ? 'Победа' : snapshot.status === 'game-over' ? 'Игра окончена' : 'Партия';
    const returnAction = active ? '<button data-a="brick-game">Игра / 2D</button>' : '<button data-a="brick-home">Назад</button>';
    viewHost.innerHTML = `<header class="brickReviewBar"><div><b>Brick · 3D обзор</b><span>${escapeText(status)} · ${snapshot.w}×${snapshot.h} · ${snapshot.moves || 0} ходов · ${snapshot.points || 0} очков</span></div><div class="brickReviewActions">${returnAction}<button data-a="brick-reset">Сброс камеры</button><button data-a="brick-home">Меню Brick</button></div></header><div class="brickCanvasHost"></div><div class="brickCellHint" aria-live="polite">Поверните доску, прокрутите или коснитесь клетки для проверки 3D hit-test.</div>`;
    document.body.append(viewHost);
    document.body.classList.add('brickIs3d');
    const canvas = viewHost.querySelector('.brickCanvasHost');
    view = new Brick3DView(canvas, { onCell: cell => onCell(cell, snapshot), onReset: () => notify('Камера сброшена') });
    view.setSnapshot(snapshot);
  }

  function notify(message) {
    const hint = viewHost?.querySelector('.brickCellHint');
    if (hint) hint.textContent = message;
  }

  function returnToGame() {
    tearDownView();
    document.body.classList.remove('brickIs3d', 'brickReviewing');
    document.body.classList.add('brickPlaying');
    document.body.classList.add('playing');
    app.style.display = '';
  }

  function launch() {
    tearDownView();
    active = true;
    live = null;
    last = null;
    startGame();
  }

  function exit() {
    tearDownView();
    active = false;
    live = null;
    document.body.classList.remove('brickPlaying', 'brickReviewing', 'brickIs3d');
    app.style.display = '';
    exitToMenu();
  }

  return {
    showHome,
    launch,
    showOverview,
    returnToGame,
    resetCamera: () => view?.resetCamera(),
    exit,
    isActive: () => active,
    onStart: gameStarted,
    onState: gameUpdated,
    onFinish: gameFinished,
    openSaved: () => showOverview(replayStore.getLast()?.game)
  };
}
