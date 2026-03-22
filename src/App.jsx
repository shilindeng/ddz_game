import React, { useEffect, useMemo, useState } from "react";
import { imageLibrary } from "./data";
import { DynamicResultScreen } from "./dynamicResultScreen";
import {
  applyAiTurn,
  applyBidAction,
  applyPassAction,
  applyPlayAction,
  applyRobAction,
  createGameState,
  doudizhuConstants,
  getHintVariants,
} from "./game/doudizhu.js";
import { BattleScreen } from "./realBattleScreen";
import { createDefaultAudioEngine } from "./audio/audioEngine.js";
import {
  ArchiveHubScreen,
  CardLibraryScreen,
  LoginScreen,
  MatchmakingScreen,
  ModeScreen,
  ProfileScreen,
  RoomLobbyScreen,
  SettingsScreen,
} from "./screens";
import { defaultThemeId, getThemeStyle, themePacks } from "./theme";

const ROUTES = [
  "login",
  "mode",
  "room",
  "match",
  "battle",
  "victory",
  "defeat",
  "profile",
  "archive",
  "cards",
  "settings",
];

const STORAGE_VERSION = 1;
const BATTLE_SESSION_KEY = "wuxia-battle-session-v4";
const BATTLE_SETTLEMENT_KEY = "wuxia-last-settlement-v2";
const UI_SETTINGS_KEY = "wuxia-ui-settings-v1";
const VALID_PHASES = new Set(["call", "rob", "play", "finished"]);
const VALID_PLAYERS = new Set(doudizhuConstants.PLAYERS);

const DEFAULT_UI_SETTINGS = Object.freeze({
  musicVolume: 0.72,
  sfxVolume: 0.86,
  voiceVolume: 0.92,
  inkShader: true,
  driftMotion: true,
});

const SEAT_META = {
  self: {
    id: "self",
    name: "浪子剑",
    avatar: imageLibrary.wanderingBlade,
  },
  left: {
    id: "left",
    name: "纸上青锋",
    avatar: imageLibrary.avatarAssassin,
  },
  right: {
    id: "right",
    name: "竹影散人",
    avatar: imageLibrary.avatarMonk,
  },
};

function getRouteFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  return ROUTES.includes(hash) ? hash : "login";
}

function createThemedState(themeId = defaultThemeId) {
  const theme = themePacks[themeId] ?? themePacks[defaultThemeId];
  return {
    ...theme,
    styleVars: getThemeStyle(theme),
  };
}

function readStorage(key) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage failures
  }
}

function writeVersionedStorage(key, data) {
  writeStorage(key, {
    version: STORAGE_VERSION,
    data,
  });
}

function readVersionedStorage(key) {
  const payload = readStorage(key);
  if (!payload) return null;
  if (payload.version === STORAGE_VERSION) return payload.data ?? null;
  return payload;
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isStoredGameValid(game) {
  const players = game?.players;
  return Boolean(
    game &&
      VALID_PHASES.has(game.phase) &&
      VALID_PLAYERS.has(game.currentTurn) &&
      Array.isArray(players?.self?.handIds) &&
      Array.isArray(players?.left?.handIds) &&
      Array.isArray(players?.right?.handIds) &&
      Array.isArray(game.bottomIds) &&
      Array.isArray(game.callHistory) &&
      Array.isArray(game.robHistory) &&
      Array.isArray(game.robQueue) &&
      Array.isArray(game.timeline) &&
      (game.landlord === null || VALID_PLAYERS.has(game.landlord)) &&
      (game.highestBidder === null || VALID_PLAYERS.has(game.highestBidder)) &&
      (game.currentPatternOwner === null || VALID_PLAYERS.has(game.currentPatternOwner)) &&
      (game.winner === null || VALID_PLAYERS.has(game.winner)) &&
      game.robQueue.every((playerId) => VALID_PLAYERS.has(playerId)) &&
      typeof game.multiplier === "number" &&
      typeof game.bidMultiplier === "number" &&
      typeof game.bombCount === "number",
  );
}

function isStoredSettlement(value) {
  return Boolean(value && typeof value.landlord === "string" && typeof value.winner === "string");
}

function resolveEffect(lastAction) {
  if (!lastAction) return null;
  if (lastAction.effect === "rocket") return "rocket";
  if (lastAction.effect === "bomb") return "bomb";
  if (lastAction.type === "landlord") return "landlord";
  if (lastAction.type === "rob") return "rob";
  if (lastAction.type === "call" && lastAction.score > 0) return "bid";
  if (lastAction.type === "play") return "play";
  return null;
}

function toBattleAudioEvent(lastAction) {
  if (!lastAction) return null;
  if (lastAction.type === "call") return lastAction.score > 0 ? `bid${lastAction.score}` : null;
  if (lastAction.type === "rob") return "rob";
  if (lastAction.type === "landlord") return "landlord";
  if (lastAction.type === "pass") return "pass";
  if (lastAction.effect === "rocket") return "rocket";
  if (lastAction.effect === "bomb") return "bomb";
  if (lastAction.type === "play") {
    const patternType = lastAction.pattern?.type;
    if (patternType === "pair") return "playPair";
    if (patternType === "triple" || patternType === "triple_single" || patternType === "triple_pair") {
      return "playTriple";
    }
    if (patternType === "straight" || patternType === "straight_pair") return "playStraight";
    if (patternType?.startsWith("airplane") || patternType?.startsWith("four_two")) return "playCombo";
    return "play";
  }
  return null;
}

function createBattleSession(lastSettlement = null) {
  const game = createGameState();
  return {
    game,
    dirty: game.dirty,
    selectedIds: [],
    hintedIds: [],
    hintIndex: 0,
    hintLabel: null,
    notice: null,
    effect: null,
    actionKey: JSON.stringify(game.lastAction ?? null),
    seatMeta: SEAT_META,
    lastSettlement,
  };
}

function serializeBattleSession(session) {
  return {
    game: session.game,
    dirty: session.dirty,
    selectedIds: session.selectedIds,
    hintedIds: session.hintedIds,
    hintIndex: session.hintIndex,
    hintLabel: session.hintLabel,
    notice: session.notice,
    lastSettlement: session.lastSettlement,
  };
}

function loadUiSettings() {
  const stored = readVersionedStorage(UI_SETTINGS_KEY);
  return {
    ...DEFAULT_UI_SETTINGS,
    ...(isPlainObject(stored) ? stored : {}),
  };
}

function loadBattleSession() {
  const storedSettlement = readVersionedStorage(BATTLE_SETTLEMENT_KEY);
  const storedSession = readVersionedStorage(BATTLE_SESSION_KEY);

  const validSettlement = isStoredSettlement(storedSettlement) ? storedSettlement : null;

  if (!storedSession?.game || !isStoredGameValid(storedSession.game)) {
    return createBattleSession(validSettlement);
  }

  return {
    game: storedSession.game,
    dirty: storedSession.game.dirty ?? storedSession.dirty ?? false,
    selectedIds: Array.isArray(storedSession.selectedIds) ? storedSession.selectedIds : [],
    hintedIds: Array.isArray(storedSession.hintedIds) ? storedSession.hintedIds : [],
    hintIndex: Number.isInteger(storedSession.hintIndex) ? storedSession.hintIndex : 0,
    hintLabel: typeof storedSession.hintLabel === "string" ? storedSession.hintLabel : null,
    notice: typeof storedSession.notice === "string" ? storedSession.notice : null,
    effect: null,
    actionKey: JSON.stringify(storedSession.game.lastAction ?? null),
    seatMeta: SEAT_META,
    lastSettlement: isStoredSettlement(storedSession.lastSettlement)
      ? storedSession.lastSettlement
      : validSettlement ?? storedSession.game.settlement ?? null,
  };
}

function mergeSession(current, nextGame, patch = {}) {
  const actionKey = JSON.stringify(nextGame.lastAction ?? null);
  const nextEffectType =
    patch.effect === undefined && actionKey !== current.actionKey ? resolveEffect(nextGame.lastAction) : null;
  const phaseChanged = nextGame.phase !== current.game.phase;
  const turnChanged = nextGame.currentTurn !== current.game.currentTurn;
  const shouldResetSelection = phaseChanged || (turnChanged && nextGame.currentTurn !== "self");
  const lastSettlement = nextGame.settlement ?? patch.lastSettlement ?? current.lastSettlement ?? null;

  return {
    ...current,
    game: nextGame,
    dirty: nextGame.dirty,
    selectedIds: shouldResetSelection ? [] : patch.selectedIds ?? current.selectedIds,
    hintedIds: shouldResetSelection ? [] : patch.hintedIds ?? current.hintedIds,
    hintIndex: phaseChanged || turnChanged ? 0 : patch.hintIndex ?? current.hintIndex,
    hintLabel: phaseChanged || turnChanged ? null : patch.hintLabel ?? current.hintLabel,
    notice: patch.notice ?? null,
    actionKey,
    lastSettlement,
    effect:
      patch.effect !== undefined
        ? patch.effect
        : nextEffectType
          ? { type: nextEffectType, key: `${Date.now()}-${Math.random()}` }
          : current.effect,
  };
}

export default function App() {
  const [route, setRoute] = useState(getRouteFromHash);
  const [themeId] = useState(defaultThemeId);
  const [battle, setBattle] = useState(() => loadBattleSession());
  const [uiSettings, setUiSettings] = useState(() => loadUiSettings());
  const audio = useMemo(() => createDefaultAudioEngine(), []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getRouteFromHash());
    };

    window.addEventListener("hashchange", onHashChange);
    if (!window.location.hash) {
      window.location.hash = "#/login";
    }

    return () => {
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  useEffect(() => {
    writeVersionedStorage(BATTLE_SESSION_KEY, serializeBattleSession(battle));
    if (battle.lastSettlement) {
      writeVersionedStorage(BATTLE_SETTLEMENT_KEY, battle.lastSettlement);
    }
  }, [battle]);

  useEffect(() => {
    writeVersionedStorage(UI_SETTINGS_KEY, uiSettings);
    audio.store.setState({
      musicVolume: uiSettings.musicVolume,
      sfxVolume: uiSettings.sfxVolume,
      voiceVolume: uiSettings.voiceVolume,
    });
  }, [audio.store, uiSettings]);

  useEffect(() => {
    window.__wuxiaPlayUiClick = () => {
      void audio.playSfx("uiClick");
    };

    return () => {
      delete window.__wuxiaPlayUiClick;
    };
  }, [audio]);

  useEffect(() => {
    document.body.classList.toggle("app-no-motion", !uiSettings.driftMotion);
    document.body.classList.toggle("app-soft-ink", !uiSettings.inkShader);

    return () => {
      document.body.classList.remove("app-no-motion");
      document.body.classList.remove("app-soft-ink");
    };
  }, [uiSettings.driftMotion, uiSettings.inkShader]);

  useEffect(() => {
    const unlock = () => {
      void audio.resume();
      audio.preload();
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };

    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock);

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [audio]);

  useEffect(() => {
    audio.handleRouteChange(route);
    const currentSettlement = battle.game.settlement ?? battle.lastSettlement ?? null;
    if (!currentSettlement) return;

    if (route === "victory" && currentSettlement.winner !== "self") {
      window.location.hash = "#/defeat";
      return;
    }

    if (route === "defeat" && currentSettlement.winner === "self") {
      window.location.hash = "#/victory";
      return;
    }

    if (route === "victory" && currentSettlement.winner === "self") {
      void audio.handleBattleEvent("resultWin");
    } else if (route === "defeat" && currentSettlement.winner !== "self") {
      void audio.handleBattleEvent("resultLose");
    }
  }, [audio, route, battle.game.settlement, battle.lastSettlement]);

  useEffect(() => {
    if (route !== "victory" && route !== "defeat") return;
    const currentSettlement = battle.game.settlement ?? battle.lastSettlement ?? null;
    if (!currentSettlement) return;
    const expectedRoute = currentSettlement.winner === "self" ? "victory" : "defeat";
    if (route !== expectedRoute) {
      navigate(expectedRoute);
    }
  }, [route, battle.game.settlement, battle.lastSettlement]);

  useEffect(() => {
    const eventId = toBattleAudioEvent(battle.game.lastAction);
    if (route === "battle" && eventId) {
      void audio.handleBattleEvent(eventId);
    }
  }, [audio, battle.actionKey, route, battle.game.lastAction]);

  useEffect(() => {
    if (!battle.effect) return undefined;

    const timer = window.setTimeout(() => {
      setBattle((current) =>
        current.effect?.key === battle.effect.key
          ? {
              ...current,
              effect: null,
            }
          : current,
      );
    }, battle.effect.type === "rocket" ? 1800 : 1200);

    return () => window.clearTimeout(timer);
  }, [battle.effect]);

  useEffect(() => {
    if (route !== "battle") return undefined;

    if (battle.game.phase === "finished") {
      const timer = window.setTimeout(() => {
        window.location.hash = battle.game.winner === "self" ? "#/victory" : "#/defeat";
      }, 2400);
      return () => window.clearTimeout(timer);
    }

    if (battle.game.currentTurn === "self") return undefined;

    const timer = window.setTimeout(() => {
      setBattle((current) => {
        const nextGame = applyAiTurn(current.game, current.game.currentTurn);
        return mergeSession(current, nextGame, {
          notice: null,
        });
      });
    }, battle.game.phase === "play" ? 950 : 850);

    return () => window.clearTimeout(timer);
  }, [battle.game, route]);

  useEffect(() => () => audio.destroy(), [audio]);

  const theme = createThemedState(themeId);

  function navigate(next) {
    window.location.hash = `#/${next}`;
  }

  function startBattleFlow() {
    const fresh = createBattleSession(battle.lastSettlement);
    setBattle(fresh);
    navigate("match");
  }

  function returnToRoomWithGuard() {
    if (!battle.dirty || battle.game.phase === "finished") {
      navigate("room");
      return;
    }

    if (window.confirm("返回客栈后可继续当前对局，是否先回客栈整理牌势？")) {
      navigate("room");
    }
  }

  function toggleSelect(cardId) {
    if (battle.game.phase === "play" && battle.game.currentTurn === "self") {
      void audio.handleBattleEvent("select");
    }

    setBattle((current) => {
      if (current.game.phase !== "play" || current.game.currentTurn !== "self") {
        return current;
      }

      const selected = current.selectedIds.includes(cardId)
        ? current.selectedIds.filter((item) => item !== cardId)
        : [...current.selectedIds, cardId];

      return {
        ...current,
        selectedIds: selected,
        hintedIds: [],
        hintIndex: 0,
        hintLabel: null,
        notice: null,
      };
    });
  }

  function clearSelection() {
    setBattle((current) => ({
      ...current,
      selectedIds: [],
      hintedIds: [],
      hintIndex: 0,
      hintLabel: null,
      notice: null,
    }));
  }

  function handleBid(score) {
    setBattle((current) => {
      const nextGame = applyBidAction(current.game, "self", score);
      return mergeSession(current, nextGame, {
        notice: null,
      });
    });
  }

  function handleRob(rob) {
    setBattle((current) => {
      const nextGame = current.game.phase === "rob" ? applyRobAction(current.game, "self", rob) : current.game;
      return mergeSession(current, nextGame, {
        notice: null,
      });
    });
  }

  function handleHint() {
    if (battle.game.phase === "play" && battle.game.currentTurn === "self") {
      void audio.handleBattleEvent("hint");
    }

    setBattle((current) => {
      if (current.game.phase !== "play" || current.game.currentTurn !== "self") {
        return current;
      }

      const currentPattern =
        current.game.currentPatternOwner && current.game.currentPatternOwner !== "self"
          ? current.game.currentPattern
          : null;
      const variants = getHintVariants(current.game.players.self.handIds, currentPattern);

      if (!variants.length) {
        return {
          ...current,
          selectedIds: [],
          hintedIds: [],
          hintIndex: 0,
          hintLabel: null,
          notice: "当前没有能压住上家的提示牌。",
          effect: { type: "hint", key: `hint-${Date.now()}` },
        };
      }

      const hintIndex = current.hintIndex % variants.length;
      const nextHint = variants[hintIndex];
      return {
        ...current,
        selectedIds: nextHint.pattern.cardIds,
        hintedIds: nextHint.pattern.cardIds,
        hintIndex: hintIndex + 1,
        hintLabel: nextHint.label,
        notice: `提示：${nextHint.label} · ${nextHint.pattern.label}`,
        effect: { type: "hint", key: `hint-${Date.now()}` },
      };
    });
  }

  function playSelected() {
    setBattle((current) => {
      const result = applyPlayAction(current.game, "self", current.selectedIds);
      if (result.error) {
        const errorNotice =
          result.error === "invalid-pattern"
            ? "当前选牌尚未成牌。"
            : result.error === "cannot-beat"
              ? "当前牌型压不过上家。"
              : result.error === "cards-missing"
                ? "所选牌已不在你的手牌中。"
                : "当前还不能这样出牌。";

        return {
          ...current,
          notice: errorNotice,
        };
      }

      return mergeSession(current, result.state, {
        notice: null,
      });
    });
  }

  function passTurn() {
    setBattle((current) => {
      const result = applyPassAction(current.game, "self");
      if (result.error) {
        return {
          ...current,
          notice: result.error === "cannot-pass" ? "当前是你主导牌权，不能直接不出。" : "现在还不能不出。",
        };
      }

      return mergeSession(current, result.state, {
        notice: null,
      });
    });
  }

  function openLastReport() {
    const settlement = battle.game.settlement ?? battle.lastSettlement;
    if (!settlement) {
      navigate("room");
      return;
    }
    navigate(settlement.winner === "self" ? "victory" : "defeat");
  }

  function patchUiSettings(patch) {
    setUiSettings((current) => ({
      ...current,
      ...patch,
    }));
  }

  function previewBgm(trackId) {
    void audio.crossfadeBgm(trackId);
  }

  function previewCue(cueId, channel = "sfx") {
    if (channel === "voice") {
      void audio.playVoiceCue(cueId);
      return;
    }
    void audio.playSfx(cueId);
  }

  function restoreRouteAudio() {
    audio.handleRouteChange(route);
  }

  function exitToLogin() {
    navigate("login");
  }

  const screens = {
    login: <LoginScreen theme={theme} navigate={navigate} />,
    mode: <ModeScreen theme={theme} navigate={navigate} />,
    room: (
      <RoomLobbyScreen
        theme={theme}
        navigate={navigate}
        battle={battle}
        onStartMatch={startBattleFlow}
        onViewResult={openLastReport}
      />
    ),
    match: <MatchmakingScreen theme={theme} navigate={navigate} />,
    battle: (
      <BattleScreen
        theme={theme}
        navigate={navigate}
        onLeaveBattle={returnToRoomWithGuard}
        battle={battle}
        toggleSelect={toggleSelect}
        onClearSelection={clearSelection}
        onHint={handleHint}
        onBid={handleBid}
        onRob={handleRob}
        playSelected={playSelected}
        passTurn={passTurn}
      />
    ),
    victory: (
      <DynamicResultScreen
        theme={theme}
        navigate={navigate}
        battle={battle}
        kind="victory"
        onRestart={startBattleFlow}
      />
    ),
    defeat: (
      <DynamicResultScreen
        theme={theme}
        navigate={navigate}
        battle={battle}
        kind="defeat"
        onRestart={startBattleFlow}
      />
    ),
    profile: <ProfileScreen theme={theme} navigate={navigate} battle={battle} />,
    archive: <ArchiveHubScreen theme={theme} navigate={navigate} />,
    cards: <CardLibraryScreen theme={theme} navigate={navigate} />,
    settings: (
      <SettingsScreen
        theme={theme}
        navigate={navigate}
        settings={uiSettings}
        onPatchSettings={patchUiSettings}
        onPreviewBgm={previewBgm}
        onPreviewCue={previewCue}
        onRestoreAudio={restoreRouteAudio}
        onExitToLogin={exitToLogin}
      />
    ),
  };

  return screens[route] ?? screens.login;
}
