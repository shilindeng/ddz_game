const bombAlert = new URL("../../assets/audio/sfx-bomb-alert.mp3", import.meta.url).href;
const cardPlayPageTurn = new URL("../../assets/audio/sfx-card-play-page-turn.mp3", import.meta.url).href;
const cardSelectTap = new URL("../../assets/audio/sfx-card-select-tap.mp3", import.meta.url).href;
const hintPageChime = new URL("../../assets/audio/sfx-hint-page-chime.mp3", import.meta.url).href;
const resultLoseTone = new URL("../../assets/audio/sfx-result-lose-tone.mp3", import.meta.url).href;
const resultWinFanfare = new URL("../../assets/audio/sfx-result-win-fanfare.mp3", import.meta.url).href;
const robPunch = new URL("../../assets/audio/sfx-rob-punch.mp3", import.meta.url).href;
const rocketSweep = new URL("../../assets/audio/sfx-rocket-sweep.mp3", import.meta.url).href;
const uiRetroClick = new URL("../../assets/audio/sfx-ui-retro-click.mp3", import.meta.url).href;

export const SFX_CUES = Object.freeze({
  uiClick: { id: "uiClick", label: "按钮点击", src: uiRetroClick, gain: 0.72, type: "sfx" },
  cardSelect: { id: "cardSelect", label: "拈牌", src: cardSelectTap, gain: 0.82, type: "sfx" },
  cardPlay: { id: "cardPlay", label: "落牌", src: cardPlayPageTurn, gain: 0.96, type: "sfx" },
  hint: { id: "hint", label: "提示", src: hintPageChime, gain: 0.72, type: "sfx" },
  bid: { id: "bid", label: "叫分", src: hintPageChime, gain: 0.58, type: "sfx" },
  rob: { id: "rob", label: "抢地主", src: robPunch, gain: 0.86, type: "sfx" },
  pass: { id: "pass", label: "不出", src: uiRetroClick, gain: 0.48, type: "sfx" },
  bomb: { id: "bomb", label: "炸弹", src: bombAlert, gain: 1, type: "sfx" },
  rocket: { id: "rocket", label: "王炸", src: rocketSweep, gain: 0.96, type: "sfx" },
  resultWin: { id: "resultWin", label: "胜局", src: resultWinFanfare, gain: 0.82, type: "sfx" },
  resultLose: { id: "resultLose", label: "败局", src: resultLoseTone, gain: 0.76, type: "sfx" },
});

export const VOICE_CUES = Object.freeze({
  bid1: { id: "bid1", label: "叫一分", src: null, gain: 0.92, type: "voice" },
  bid2: { id: "bid2", label: "叫两分", src: null, gain: 0.92, type: "voice" },
  bid3: { id: "bid3", label: "叫三分", src: null, gain: 0.92, type: "voice" },
  rob: { id: "rob", label: "抢地主", src: null, gain: 0.96, type: "voice" },
  landlord: { id: "landlord", label: "地主落印", src: null, gain: 0.96, type: "voice" },
  pass: { id: "pass", label: "不出", src: null, gain: 0.88, type: "voice" },
  single: { id: "single", label: "单张", src: null, gain: 0.82, type: "voice" },
  pair: { id: "pair", label: "对子", src: null, gain: 0.82, type: "voice" },
  triple: { id: "triple", label: "三张", src: null, gain: 0.84, type: "voice" },
  straight: { id: "straight", label: "顺子", src: null, gain: 0.86, type: "voice" },
  airplane: { id: "airplane", label: "飞机", src: null, gain: 0.9, type: "voice" },
  bomb: { id: "bomb", label: "炸弹", src: null, gain: 1, type: "voice" },
  rocket: { id: "rocket", label: "王炸", src: null, gain: 1, type: "voice" },
  resultWin: { id: "resultWin", label: "胜局已定", src: null, gain: 0.98, type: "voice" },
  resultLose: { id: "resultLose", label: "败局已落", src: null, gain: 0.98, type: "voice" },
});

export function getCue(cueId, channel) {
  if (channel === "voice") return VOICE_CUES[cueId] ?? null;
  if (channel === "sfx") return SFX_CUES[cueId] ?? null;
  return SFX_CUES[cueId] ?? VOICE_CUES[cueId] ?? null;
}
