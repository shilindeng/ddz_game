import { getCue } from "./cues.js";
import { createAudioStore, selectOutputEnabled, selectVolumes } from "./audioStore.js";
import { getTrack } from "./tracks.js";
import { getAudioMappingForBattleEvent, getBgmTrackIdForRoute } from "./audioEvents.js";

function hasHtmlAudio() {
  return typeof window !== "undefined" && typeof window.Audio !== "undefined";
}

function getAudioContextClass() {
  if (typeof window === "undefined") return null;
  return window.AudioContext || window.webkitAudioContext || null;
}

function createHtmlAudio(src, loop = false) {
  if (!hasHtmlAudio() || !src) return null;
  const node = new window.Audio(src);
  node.loop = loop;
  node.preload = "auto";
  return node;
}

export function clampMediaVolume(value) {
  return Math.max(0, Math.min(1, Number(value) || 0));
}

function setNodeVolume(node, value) {
  if (!node) return;
  node.volume = clampMediaVolume(value);
}

function animateVolume(node, from, to, durationMs, onDone) {
  if (!node || typeof window === "undefined") {
    onDone?.();
    return null;
  }

  const startVolume = clampMediaVolume(from);
  const endVolume = clampMediaVolume(to);
  if (!durationMs || durationMs <= 0) {
    setNodeVolume(node, endVolume);
    onDone?.();
    return null;
  }

  const startedAt = performance.now();
  setNodeVolume(node, startVolume);

  function tick(now) {
    const progress = Math.max(0, Math.min((now - startedAt) / durationMs, 1));
    const eased = 1 - (1 - progress) ** 3;
    setNodeVolume(node, startVolume + (endVolume - startVolume) * eased);
    if (progress < 1) {
      node.__wuxiaFadeFrame = window.requestAnimationFrame(tick);
    } else {
      node.__wuxiaFadeFrame = null;
      onDone?.();
    }
  }

  if (node.__wuxiaFadeFrame) {
    window.cancelAnimationFrame(node.__wuxiaFadeFrame);
  }
  node.__wuxiaFadeFrame = window.requestAnimationFrame(tick);
  return node.__wuxiaFadeFrame;
}

function createOscillatorCueSpec(cueId) {
  const specs = {
    cardSelect: { freq: 640, duration: 0.08, gain: 0.04, type: "triangle" },
    cardPlay: { freq: 420, duration: 0.12, gain: 0.05, type: "triangle" },
    hint: { freq: 760, duration: 0.16, gain: 0.04, type: "sine" },
    bid: { freq: 520, duration: 0.18, gain: 0.05, type: "triangle" },
    rob: { freq: 330, duration: 0.22, gain: 0.06, type: "square" },
    bomb: { freq: 96, duration: 0.42, gain: 0.11, type: "sawtooth" },
    rocket: { freq: 880, duration: 0.48, gain: 0.1, type: "triangle" },
    resultWin: { freq: 660, duration: 0.4, gain: 0.08, type: "triangle" },
    resultLose: { freq: 180, duration: 0.46, gain: 0.08, type: "sine" },
  };
  return specs[cueId] ?? { freq: 440, duration: 0.12, gain: 0.04, type: "sine" };
}

function createVoiceText(cueId) {
  const phrases = {
    bid1: "一分",
    bid2: "两分",
    bid3: "三分",
    rob: "抢地主",
    landlord: "地主落印",
    pass: "不出",
    single: "单张",
    pair: "对子",
    triple: "三张",
    straight: "顺子",
    airplane: "飞机",
    bomb: "炸弹",
    rocket: "王炸",
    resultWin: "胜局已定",
    resultLose: "败局已落",
  };
  return phrases[cueId] ?? null;
}

function createBgmProfile(trackId) {
  const profiles = {
    login: { root: 220, chord: [1, 1.5, 2], gain: 0.028 },
    mode: { root: 246.94, chord: [1, 1.25, 1.5], gain: 0.03 },
    room: { root: 196, chord: [1, 1.333, 1.666], gain: 0.03 },
    match: { root: 174.61, chord: [1, 1.25, 1.875], gain: 0.028 },
    battle: { root: 164.81, chord: [1, 1.2, 1.5], gain: 0.034 },
    resultVictory: { root: 261.63, chord: [1, 1.25, 1.5], gain: 0.03 },
    resultDefeat: { root: 146.83, chord: [1, 1.333, 1.6], gain: 0.026 },
  };
  return profiles[trackId] ?? profiles.room;
}

export function createAudioEngine(options = {}) {
  const store = options.store ?? createAudioStore();
  const bgmNodes = new Map();
  const cueNodes = new Map();
  let currentBgmNode = null;
  let currentBgmTrackId = null;
  let currentDuckTimer = null;
  let audioContext = null;
  let bgmSynth = null;
  let bgmDuckFactor = 1;
  let didPreload = false;
  let unlocked = false;

  function getContext() {
    if (audioContext) return audioContext;
    const Context = getAudioContextClass();
    if (!Context) return null;
    audioContext = new Context();
    return audioContext;
  }

  async function resume() {
    unlocked = true;
    const context = getContext();
    if (context?.state === "suspended") {
      try {
        await context.resume();
      } catch {
        return false;
      }
    }
    return true;
  }

  function pickChineseVoice() {
    if (typeof window === "undefined" || !window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices?.length) return null;
    return (
      voices.find((voice) => voice.lang === "zh-CN") ??
      voices.find((voice) => voice.lang?.startsWith("zh")) ??
      voices.find((voice) => /Chinese|Mandarin/i.test(voice.name))
    );
  }

  function ensureBgmNode(trackId) {
    if (bgmNodes.has(trackId)) return bgmNodes.get(trackId);
    const track = getTrack(trackId);
    const node = createHtmlAudio(track?.src ?? null, track?.loop ?? false);
    bgmNodes.set(trackId, node);
    return node;
  }

  function ensureCueNode(cueId, channel) {
    const cacheKey = `${channel}:${cueId}`;
    if (cueNodes.has(cacheKey)) return cueNodes.get(cacheKey);
    const cue = getCue(cueId, channel);
    const node = createHtmlAudio(cue?.src ?? null, false);
    cueNodes.set(cacheKey, node);
    return node;
  }

  function getBgmVolume(trackId) {
    const state = store.getState();
    const enabled = selectOutputEnabled(state);
    const volumes = selectVolumes(state);
    const track = getTrack(trackId);
    const baseVolume = track?.defaultVolume ?? 1;
    return enabled.bgm ? volumes.bgm * baseVolume * bgmDuckFactor : 0;
  }

  function stopBgmSynth() {
    if (!bgmSynth) return;
    bgmSynth.oscillators.forEach((oscillator) => oscillator.stop());
    bgmSynth.master.disconnect();
    bgmSynth = null;
  }

  function startBgmSynth(trackId) {
    const context = getContext();
    if (!context) return false;

    stopBgmSynth();
    const profile = createBgmProfile(trackId);
    const master = context.createGain();
    master.gain.value = profile.gain;
    master.connect(context.destination);

    const oscillators = profile.chord.map((ratio, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = index === 0 ? "triangle" : "sine";
      oscillator.frequency.value = profile.root * ratio;
      gain.gain.value = index === 0 ? 1 : 0.62;
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start();
      return oscillator;
    });

    bgmSynth = { master, oscillators, trackId };
    applyVolumes();
    return true;
  }

  function playOscillatorCue(cueId, channel, gainMultiplier = 1) {
    const context = getContext();
    if (!context) return false;
    const spec = createOscillatorCueSpec(cueId);
    const master = context.createGain();
    master.gain.setValueAtTime(spec.gain * gainMultiplier, context.currentTime);
    master.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + spec.duration);
    master.connect(context.destination);

    const oscillator = context.createOscillator();
    oscillator.type = spec.type;
    oscillator.frequency.setValueAtTime(spec.freq, context.currentTime);
    if (cueId === "bomb") {
      oscillator.frequency.exponentialRampToValueAtTime(52, context.currentTime + spec.duration);
    }
    if (cueId === "rocket") {
      oscillator.frequency.exponentialRampToValueAtTime(1240, context.currentTime + spec.duration * 0.7);
    }
    oscillator.connect(master);
    oscillator.start();
    oscillator.stop(context.currentTime + spec.duration);
    oscillator.onended = () => master.disconnect();
    return true;
  }

  function speakVoiceCue(cueId, volume) {
    if (typeof window === "undefined" || !window.speechSynthesis) return false;
    const phrase = createVoiceText(cueId);
    if (!phrase) return false;
    const utterance = new SpeechSynthesisUtterance(phrase);
    const voice = pickChineseVoice();
    utterance.lang = "zh-CN";
    if (voice) utterance.voice = voice;
    utterance.rate = 0.92;
    utterance.pitch = 0.86;
    utterance.volume = clampMediaVolume(volume);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    return true;
  }

  function applyVolumes() {
    const state = store.getState();
    const outputEnabled = selectOutputEnabled(state);

    if (currentBgmNode) {
      setNodeVolume(currentBgmNode, outputEnabled.bgm ? getBgmVolume(currentBgmTrackId) : 0);
    }

    if (bgmSynth?.master) {
      bgmSynth.master.gain.value =
        outputEnabled.bgm
          ? createBgmProfile(bgmSynth.trackId).gain * getBgmVolume(bgmSynth.trackId)
          : 0.0001;
    }
  }

  async function playBgm(trackId) {
    const track = getTrack(trackId);
    store.setState({
      currentBgmTrackId: trackId,
    });

    if (!track) return false;

    const htmlNode = ensureBgmNode(trackId);
    const targetVolume = getBgmVolume(trackId);

    if (currentBgmNode?.play) {
      if (currentBgmNode === htmlNode) {
        currentBgmTrackId = trackId;
        animateVolume(currentBgmNode, currentBgmNode.volume, targetVolume, 320);
        return true;
      }
    }

    currentBgmTrackId = trackId;
    currentBgmNode = htmlNode;

    if (currentBgmNode?.play) {
      setNodeVolume(currentBgmNode, 0);
      try {
        await currentBgmNode.play();
        stopBgmSynth();
        animateVolume(currentBgmNode, 0, targetVolume, 520);
        return true;
      } catch {
        // fall through to synth
      }
    }

    if (!unlocked) return false;
    await resume();
    return startBgmSynth(trackId);
  }

  async function crossfadeBgm(trackId) {
    if (currentBgmNode && currentBgmTrackId && currentBgmTrackId !== trackId) {
      const previousNode = currentBgmNode;
      animateVolume(previousNode, previousNode.volume, 0, 360, () => {
        previousNode.pause();
        previousNode.currentTime = 0;
      });
    }
    return playBgm(trackId);
  }

  function stopBgm() {
    if (currentBgmNode) {
      currentBgmNode.pause();
      currentBgmNode.currentTime = 0;
    }
    currentBgmTrackId = null;
    stopBgmSynth();
    store.setState({ currentBgmTrackId: null });
  }

  async function playCue(cueId, channel) {
    const cue = getCue(cueId, channel);
    if (!cue) return false;

    const outputs = selectOutputEnabled(store.getState());
    const volumes = selectVolumes(store.getState());
    if ((channel === "voice" && !outputs.voice) || (channel === "sfx" && !outputs.sfx)) {
      return false;
    }

    const effectiveVolume = (channel === "voice" ? volumes.voice : volumes.sfx) * (cue.gain ?? 1);
    store.setState(
      channel === "voice"
        ? { currentVoiceCueId: cueId }
        : { lastSfxCueId: cueId },
    );

    const node = ensureCueNode(cueId, channel);
    if (node?.play) {
      try {
        node.pause();
        node.currentTime = 0;
        setNodeVolume(node, effectiveVolume);
        await node.play();
        return true;
      } catch {
        // fallback below
      }
    }

    if (!unlocked) return false;
    await resume();
    if (channel === "voice") {
      return speakVoiceCue(cueId, effectiveVolume);
    }
    return playOscillatorCue(cueId, channel, effectiveVolume);
  }

  function duckBgm(durationMs = 900) {
    bgmDuckFactor = 0.36;
    if (currentBgmNode) {
      if (currentDuckTimer) window.clearTimeout(currentDuckTimer);
      setNodeVolume(currentBgmNode, getBgmVolume(currentBgmTrackId));
      currentDuckTimer = window.setTimeout(() => {
        bgmDuckFactor = 1;
        applyVolumes();
        currentDuckTimer = null;
      }, durationMs);
    }

    if (bgmSynth?.master) {
      if (currentDuckTimer) window.clearTimeout(currentDuckTimer);
      bgmSynth.master.gain.value =
        createBgmProfile(bgmSynth.trackId).gain * getBgmVolume(bgmSynth.trackId) * 0.9;
      currentDuckTimer = window.setTimeout(() => {
        bgmDuckFactor = 1;
        applyVolumes();
        currentDuckTimer = null;
      }, durationMs);
    }
  }

  function handleRouteChange(routeId) {
    store.setState({ currentRoute: routeId });
    const trackId = getBgmTrackIdForRoute(routeId);
    if (trackId) {
      void crossfadeBgm(trackId);
    }
    return trackId;
  }

  async function handleBattleEvent(eventId) {
    const mapping = getAudioMappingForBattleEvent(eventId);
    store.setState({ lastBattleEvent: eventId });
    if (!mapping) return false;

    if (mapping.duckBgmMs) {
      duckBgm(mapping.duckBgmMs);
    }
    if (mapping.sfx) {
      await playCue(mapping.sfx, "sfx");
    }
    if (mapping.voice) {
      await playCue(mapping.voice, "voice");
    }
    return true;
  }

  function preload() {
    if (didPreload) {
      return {
        tracks: [...bgmNodes.keys()],
        cues: [...cueNodes.keys()],
      };
    }

    ["login", "mode", "room", "battle", "resultVictory", "resultDefeat"].forEach((trackId) => {
      const node = ensureBgmNode(trackId);
      node?.load?.();
    });

    ["uiClick", "cardSelect", "cardPlay", "hint", "rob", "bomb", "rocket", "resultWin", "resultLose"].forEach((cueId) => {
      const node = ensureCueNode(cueId, "sfx");
      node?.load?.();
    });

    didPreload = true;
    return {
      tracks: [...bgmNodes.keys()],
      cues: [...cueNodes.keys()],
    };
  }

  function destroy() {
    stopBgm();
    bgmNodes.forEach((node) => node?.pause?.());
    cueNodes.forEach((node) => node?.pause?.());
    bgmNodes.clear();
    cueNodes.clear();
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (audioContext?.close) {
      void audioContext.close();
    }
    audioContext = null;
    if (currentDuckTimer) {
      window.clearTimeout(currentDuckTimer);
      currentDuckTimer = null;
    }
  }

  return {
    store,
    resume,
    playBgm,
    crossfadeBgm,
    stopBgm,
    playSfx: (cueId) => playCue(cueId, "sfx"),
    playVoiceCue: (cueId) => playCue(cueId, "voice"),
    duckBgm,
    handleRouteChange,
    handleBattleEvent,
    preload,
    destroy,
  };
}

export function createDefaultAudioEngine(initialState = {}) {
  return createAudioEngine({
    store: createAudioStore(initialState),
  });
}
