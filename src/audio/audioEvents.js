export const ROUTE_BGM_MAP = Object.freeze({
  login: "login",
  mode: "mode",
  room: "room",
  archive: "archive",
  cards: "cards",
  profile: "profile",
  settings: "settings",
  match: "match",
  battle: "battle",
  victory: "resultVictory",
  defeat: "resultDefeat",
});

export const BATTLE_EVENT_AUDIO_MAP = Object.freeze({
  select: { sfx: "cardSelect" },
  play: { sfx: "cardPlay", voice: "single" },
  playPair: { sfx: "cardPlay", voice: "pair" },
  playTriple: { sfx: "cardPlay", voice: "triple" },
  playStraight: { sfx: "cardPlay", voice: "straight" },
  playCombo: { sfx: "cardPlay", voice: "airplane" },
  hint: { sfx: "hint" },
  bid1: { sfx: "bid", voice: "bid1" },
  bid2: { sfx: "bid", voice: "bid2" },
  bid3: { sfx: "bid", voice: "bid3" },
  rob: { sfx: "rob", voice: "rob" },
  landlord: { sfx: "rob", voice: "landlord", duckBgmMs: 900 },
  pass: { sfx: "pass", voice: "pass" },
  bomb: { sfx: "bomb", voice: "bomb", duckBgmMs: 1200 },
  rocket: { sfx: "rocket", voice: "rocket", duckBgmMs: 1600 },
  resultWin: { sfx: "resultWin", voice: "resultWin", duckBgmMs: 1000 },
  resultLose: { sfx: "resultLose", voice: "resultLose", duckBgmMs: 1000 },
});

export function getBgmTrackIdForRoute(routeId) {
  return ROUTE_BGM_MAP[routeId] ?? null;
}

export function getAudioMappingForBattleEvent(eventId) {
  return BATTLE_EVENT_AUDIO_MAP[eventId] ?? null;
}
