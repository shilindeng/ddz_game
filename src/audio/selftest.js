import { clampMediaVolume, createDefaultAudioEngine } from "./audioEngine.js";
import { getAudioMappingForBattleEvent, getBgmTrackIdForRoute } from "./audioEvents.js";
import { getCue } from "./cues.js";
import { createAudioStore, getDefaultAudioState } from "./audioStore.js";
import { getTrack } from "./tracks.js";

const store = createAudioStore();
const engine = createDefaultAudioEngine();

if (getDefaultAudioState().musicEnabled !== true) {
  throw new Error("default audio state invalid");
}

if (getBgmTrackIdForRoute("battle") !== "battle") {
  throw new Error("route bgm map invalid");
}

if (getBgmTrackIdForRoute("archive") !== "archive") {
  throw new Error("archive bgm map invalid");
}

if (!getTrack("battle")) {
  throw new Error("battle track missing");
}

if (!getTrack("mode")?.src || !getTrack("battle")?.src) {
  throw new Error("bgm source missing");
}

if (!getCue("bomb", "sfx")) {
  throw new Error("bomb cue missing");
}

if (!getCue("cardPlay", "sfx")?.src || !getCue("resultWin", "sfx")?.src) {
  throw new Error("sfx source missing");
}

if (!getAudioMappingForBattleEvent("rocket")) {
  throw new Error("rocket audio mapping missing");
}

if (!getAudioMappingForBattleEvent("landlord")?.voice || !getAudioMappingForBattleEvent("resultWin")?.voice) {
  throw new Error("voice event mapping missing");
}

if (!getCue("landlord", "voice") || !getCue("resultLose", "voice")) {
  throw new Error("voice cue missing");
}

if (clampMediaVolume(-0.4) !== 0 || clampMediaVolume(1.6) !== 1) {
  throw new Error("media volume clamp failed");
}

store.setState({ musicVolume: 2, sfxVolume: -1 });
const volumes = store.getState();
if (volumes.musicVolume !== 1 || volumes.sfxVolume !== 0) {
  throw new Error("volume clamp failed");
}

engine.handleRouteChange("battle");
engine.handleBattleEvent("bomb");
engine.destroy();

console.log("audio selftest ok");
