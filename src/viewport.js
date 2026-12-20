const root = document.documentElement;

function readOrientation(width, height) {
  const type = screen.orientation?.type;
  if (type?.startsWith('portrait') || type?.startsWith('landscape')) {
    const fromScreen = type.startsWith('portrait') ? 'portrait' : 'landscape';
    if (Math.abs(width - height) < 2 || fromScreen === (height >= width ? 'portrait' : 'landscape')) return fromScreen;
  }
  const media = matchMedia('(orientation: portrait)');
  if (media.matches || matchMedia('(orientation: landscape)').matches) return media.matches ? 'portrait' : 'landscape';
  return height >= width ? 'portrait' : 'landscape';
}

export function viewportState() {
  const visual = window.visualViewport;
  const width = Math.max(1, visual?.width || window.innerWidth || root.clientWidth);
  const height = Math.max(1, visual?.height || window.innerHeight || root.clientHeight);
  const orientation = readOrientation(width, height);
  const ratio = Math.max(width, height) / Math.min(width, height);
  const tablet = Math.min(width, height) >= 600;
  const deviceClass = ratio >= 2.05 ? 'ultrawide' : `${tablet ? 'tablet' : 'phone'}-${orientation}`;
  const safeWidth = width - 32;
  const safeHeight = height - 32;
  const boardSize = Math.max(160, Math.min(safeWidth, safeHeight - (orientation === 'portrait' ? Math.min(270, height * .34) : 24)));
  const scale = Math.min(1.15, Math.max(.72, Math.min(width / 390, height / 740)));
  const values = {
    '--board-size': `${Math.round(boardSize)}px`,
    '--tray-scale': scale.toFixed(3),
    '--hud-scale': Math.min(1.2, Math.max(.78, scale * (orientation === 'portrait' ? 1 : 1.04))).toFixed(3),
    '--safe-top': 'env(safe-area-inset-top, 0px)',
    '--safe-bottom': 'env(safe-area-inset-bottom, 0px)',
    '--safe-left': 'env(safe-area-inset-left, 0px)',
    '--safe-right': 'env(safe-area-inset-right, 0px)',
  };
  for (const element of [root, document.body]) {
    element.dataset.orientation = orientation;
    element.dataset.deviceClass = deviceClass;
    for (const [name, value] of Object.entries(values)) element.style.setProperty(name, value);
  }
  return { orientation, deviceClass, width, height, ratio, boardSize };
}

export function watchViewport(callback) {
  let previousOrientation = viewportState().orientation;
  const update = () => {
    const state = viewportState();
    if (state.orientation !== previousOrientation) {
      previousOrientation = state.orientation;
      callback(state, true);
    } else callback(state, false);
  };
  window.addEventListener('resize', update, { passive: true });
  window.addEventListener('orientationchange', update, { passive: true });
  window.visualViewport?.addEventListener('resize', update, { passive: true });
  window.visualViewport?.addEventListener('scroll', update, { passive: true });
  screen.orientation?.addEventListener?.('change', update);
  return update;
}
