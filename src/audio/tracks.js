const battleDarkShadows = new URL("../../assets/audio/bgm-battle-dark-shadows.mp3", import.meta.url).href;
const menuBeijing = new URL("../../assets/audio/bgm-menu-a-decade-in-beijing.mp3", import.meta.url).href;
const resultRomantic = new URL("../../assets/audio/bgm-result-romantic-03.mp3", import.meta.url).href;

export const BGM_TRACKS = Object.freeze({
  login: {
    id: "login",
    label: "卷首静场",
    src: menuBeijing,
    loop: true,
    defaultVolume: 0.62,
  },
  mode: {
    id: "mode",
    label: "山门启卷",
    src: menuBeijing,
    loop: true,
    defaultVolume: 0.62,
  },
  room: {
    id: "room",
    label: "客栈筹局",
    src: menuBeijing,
    loop: true,
    defaultVolume: 0.6,
  },
  archive: {
    id: "archive",
    label: "藏经阅卷",
    src: menuBeijing,
    loop: true,
    defaultVolume: 0.58,
  },
  cards: {
    id: "cards",
    label: "武库牌谱",
    src: menuBeijing,
    loop: true,
    defaultVolume: 0.58,
  },
  profile: {
    id: "profile",
    label: "静修卷宗",
    src: menuBeijing,
    loop: true,
    defaultVolume: 0.56,
  },
  settings: {
    id: "settings",
    label: "门派设置",
    src: menuBeijing,
    loop: true,
    defaultVolume: 0.54,
  },
  match: {
    id: "match",
    label: "飞鸽传书",
    src: battleDarkShadows,
    loop: true,
    defaultVolume: 0.46,
  },
  battle: {
    id: "battle",
    label: "竹林斗局",
    src: battleDarkShadows,
    loop: true,
    defaultVolume: 0.52,
  },
  resultVictory: {
    id: "resultVictory",
    label: "胜局收卷",
    src: resultRomantic,
    loop: true,
    defaultVolume: 0.5,
  },
  resultDefeat: {
    id: "resultDefeat",
    label: "败局沉墨",
    src: battleDarkShadows,
    loop: true,
    defaultVolume: 0.38,
  },
});

export function getTrack(trackId) {
  return BGM_TRACKS[trackId] ?? null;
}
