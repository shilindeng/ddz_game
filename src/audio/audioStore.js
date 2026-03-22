const DEFAULT_AUDIO_STATE = Object.freeze({
  musicEnabled: true,
  sfxEnabled: true,
  voiceEnabled: true,
  musicVolume: 0.72,
  sfxVolume: 0.86,
  voiceVolume: 0.92,
  muted: false,
  currentRoute: null,
  currentBgmTrackId: null,
  currentVoiceCueId: null,
  lastSfxCueId: null,
  lastBattleEvent: null,
});

function clampVolume(value) {
  return Math.max(0, Math.min(1, Number(value) || 0));
}

function normalizePatch(patch) {
  const next = { ...patch };
  if ("musicVolume" in next) next.musicVolume = clampVolume(next.musicVolume);
  if ("sfxVolume" in next) next.sfxVolume = clampVolume(next.sfxVolume);
  if ("voiceVolume" in next) next.voiceVolume = clampVolume(next.voiceVolume);
  return next;
}

export function createAudioStore(initialState = {}) {
  let state = {
    ...DEFAULT_AUDIO_STATE,
    ...normalizePatch(initialState),
  };

  const listeners = new Set();

  function getState() {
    return state;
  }

  function setState(patch) {
    const resolvedPatch = typeof patch === "function" ? patch(state) : patch;
    if (!resolvedPatch || typeof resolvedPatch !== "object") return state;

    state = {
      ...state,
      ...normalizePatch(resolvedPatch),
    };

    listeners.forEach((listener) => listener(state));
    return state;
  }

  function reset() {
    state = { ...DEFAULT_AUDIO_STATE };
    listeners.forEach((listener) => listener(state));
    return state;
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return {
    getState,
    setState,
    reset,
    subscribe,
  };
}

export function getDefaultAudioState() {
  return { ...DEFAULT_AUDIO_STATE };
}

export function selectOutputEnabled(state) {
  return {
    bgm: Boolean(state.musicEnabled && !state.muted),
    sfx: Boolean(state.sfxEnabled && !state.muted),
    voice: Boolean(state.voiceEnabled && !state.muted),
  };
}

export function selectVolumes(state) {
  return {
    bgm: clampVolume(state.musicVolume),
    sfx: clampVolume(state.sfxVolume),
    voice: clampVolume(state.voiceVolume),
  };
}

