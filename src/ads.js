const key = 'bloksi:ads:v1';

function readState() {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    if (value && value.version === 1 && Number.isInteger(value.gamesUntilInterstitial)) return value;
  } catch {}
  return { version: 1, gamesUntilInterstitial: 1 + Math.floor(Math.random() * 3) };
}

function saveState(state) {
  try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
}

const providers = ['google', 'meta', 'tiktok'];

function shuffledProviders() {
  const result = providers.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Tries one randomly selected provider at a time, falling back only when it cannot show. */
async function showFromRandomProvider(format, placement) {
  const adapters = window.bloksiAds || {};
  for (const provider of shuffledProviders()) {
    const adapter = adapters[provider];
    const show = adapter?.[format];
    if (typeof show !== 'function') continue;
    try {
      if (await show.call(adapter, placement) === true) return provider;
    } catch {}
  }
  return null;
}

/** Resolves true only after a rewarded provider confirms the reward was earned. */
export async function showRewardedAd(placement = 'revive') {
  return Boolean(await showFromRandomProvider('showRewarded', placement));
}

/** Randomized 1–3 completed games between interstitial attempts, persisted across launches. */
export async function recordFinishedGame() {
  const state = readState();
  state.gamesUntilInterstitial -= 1;
  if (state.gamesUntilInterstitial > 0) { saveState(state); return false; }
  state.gamesUntilInterstitial = 1 + Math.floor(Math.random() * 3);
  saveState(state);
  return Boolean(await showFromRandomProvider('showInterstitial', 'game-end'));
}

export const adProviders = providers;
