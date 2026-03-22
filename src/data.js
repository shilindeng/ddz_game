import { cardArt, sceneArt } from "./runtimeAssets";

export const suitMeta = {
  spades: {
    key: "spades",
    plainName: "黑桃",
    symbol: "♠",
    labelCn: "墨剑",
    labelEn: "Ink Sword",
    glyph: "sword",
    color: "#1c1c18",
    seal: "剑",
    motto: "以锋入墨",
  },
  hearts: {
    key: "hearts",
    plainName: "红桃",
    symbol: "♥",
    labelCn: "朱莲",
    labelEn: "Cinnabar Lotus",
    glyph: "lotus",
    color: "#ac1d1e",
    seal: "莲",
    motto: "以内化势",
  },
  clubs: {
    key: "clubs",
    plainName: "梅花",
    symbol: "♣",
    labelCn: "竹杖",
    labelEn: "Bamboo Staff",
    glyph: "bamboo",
    color: "#46553a",
    seal: "杖",
    motto: "以守见劲",
  },
  diamonds: {
    key: "diamonds",
    plainName: "方片",
    symbol: "♦",
    labelCn: "血镖",
    labelEn: "Red Dart",
    glyph: "dart",
    color: "#8d2728",
    seal: "镖",
    motto: "以静制命",
  },
};

const CN_NUMBERS = {
  A: "壹",
  2: "贰",
  3: "叁",
  4: "肆",
  5: "伍",
  6: "陆",
  7: "柒",
  8: "捌",
  9: "玖",
  10: "拾",
};

const pipTitles = {
  "spades-3": "三锋并至",
  "hearts-8": "八瓣清心",
  "clubs-5": "五行成阵",
  "diamonds-10": "万影归宗",
};

const courtMeta = {
  "spades-J": {
    displayNameCn: "少侠·黑墨游锋",
    displayNameEn: "Young Swordsman",
    art: { kind: "image", key: "spadesJ" },
    seal: "剑",
    story: "轻身落纸，第一剑先破局势。",
  },
  "spades-Q": {
    displayNameCn: "冷面刺客",
    displayNameEn: "Cold Assassin",
    art: { kind: "image", key: "spadesQ" },
    seal: "影",
    story: "黑纱之下，杀机与剑气同寒。",
  },
  "spades-K": {
    displayNameCn: "墨剑宗主",
    displayNameEn: "Sect Leader",
    art: { kind: "image", key: "spadesK" },
    seal: "宗",
    story: "一柄重剑镇群峰，留白便是威压。",
  },
  "hearts-J": {
    displayNameCn: "风流箫客",
    displayNameEn: "Wandering Flutist",
    art: { kind: "image", key: "heartsJ" },
    seal: "曲",
    story: "箫声未尽，心法已在牌间流转。",
  },
  "hearts-Q": {
    displayNameCn: "红莲魅影",
    displayNameEn: "Lotus Enchantress",
    art: { kind: "image", key: "heartsQ" },
    seal: "莲",
    story: "花瓣如刃，笑意落处尽是杀招。",
  },
  "hearts-K": {
    displayNameCn: "魔教教主",
    displayNameEn: "Demonic Overlord",
    art: { kind: "image", key: "heartsK" },
    seal: "魄",
    story: "朱砂翻涌，一举压住全场气脉。",
  },
  "clubs-J": {
    displayNameCn: "少林武僧",
    displayNameEn: "Shaolin Monk",
    art: { kind: "symbolic", motif: "bamboo", ink: "forest" },
    seal: "禅",
    story: "一杖落地，五息之内不见空门。",
  },
  "clubs-Q": {
    displayNameCn: "轻功飞燕",
    displayNameEn: "Swift Vagabond",
    art: { kind: "symbolic", motif: "bamboo", ink: "wind" },
    seal: "行",
    story: "身法极轻，竹影之间不沾尘埃。",
  },
  "clubs-K": {
    displayNameCn: "丐帮帮主",
    displayNameEn: "Beggar Chief",
    art: { kind: "symbolic", motif: "bamboo", ink: "earth" },
    seal: "义",
    story: "杖法沉稳，越朴拙越见宗师骨气。",
  },
  "diamonds-J": {
    displayNameCn: "蒙面镖客",
    displayNameEn: "Masked Thrower",
    art: { kind: "symbolic", motif: "dart", ink: "shadow" },
    seal: "疾",
    story: "一镖先至，纸背亦要留下一道血线。",
  },
  "diamonds-Q": {
    displayNameCn: "唐门机娘",
    displayNameEn: "Tang Gate Mistress",
    art: { kind: "symbolic", motif: "dart", ink: "rose" },
    seal: "机",
    story: "机关不响，局势却已被她偷走半分。",
  },
  "diamonds-K": {
    displayNameCn: "暗影阎主",
    displayNameEn: "Shadow Lord",
    art: { kind: "symbolic", motif: "dart", ink: "blood" },
    seal: "阎",
    story: "出手不见痕，回头只剩一纸寒意。",
  },
};

const jokerMeta = {
  small: {
    id: "joker-small",
    rank: "JOKER",
    suit: "joker",
    role: "joker",
    displayNameCn: "扫地老僧",
    displayNameEn: "The Eccentric Monk",
    faceMode: "joker",
    art: { kind: "image", key: "smallJoker" },
    seal: "扫",
    accent: "#5f5e5e",
    story: "看似轻描淡写，实则一出手就归于寂静。",
  },
  big: {
    id: "joker-big",
    rank: "JOKER",
    suit: "joker",
    role: "joker",
    displayNameCn: "御剑神话",
    displayNameEn: "Wuxia Myth",
    faceMode: "joker",
    art: { kind: "image", key: "bigJoker" },
    seal: "神",
    accent: "#ac1d1e",
    story: "飞剑压卷，江湖传说只需一笔朱砂落款。",
  },
};

function cardId(suit, rank) {
  return `${suit}-${String(rank).toLowerCase()}`;
}

function buildPipName(suit, rank) {
  const meta = suitMeta[suit];
  return pipTitles[cardId(suit, rank)] ?? `${meta.labelCn}${CN_NUMBERS[rank]}`;
}

function buildPipCard(suit, rank) {
  const meta = suitMeta[suit];
  const isAce = rank === "A";
  return {
    id: cardId(suit, rank),
    rank: String(rank),
    suit,
    role: "pip",
    displayNameCn: buildPipName(suit, rank),
    displayNameEn: `${meta.labelEn} ${rank}`,
    faceMode: isAce ? "totem" : "pip",
    art: isAce
      ? {
          kind: suit === "spades" || suit === "diamonds" ? "image" : "symbolic",
          key: suit === "spades" ? "spadesAce" : suit === "diamonds" ? "dartAce" : null,
          motif: meta.glyph,
          ink: suit,
        }
      : {
          kind: "symbolic",
          motif: meta.glyph,
          ink: suit,
        },
    seal: meta.seal,
    accent: meta.color,
    pipCount: isAce ? 1 : Number(rank),
    story: `${meta.labelCn}${CN_NUMBERS[rank]}，${meta.motto}。`,
  };
}

function buildWuxiaDeck() {
  const cards = [];
  const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

  Object.keys(suitMeta).forEach((suit) => {
    ranks.forEach((rank) => {
      if (rank === "J" || rank === "Q" || rank === "K") {
        const court = courtMeta[`${suit}-${rank}`];
        cards.push({
          id: cardId(suit, rank),
          rank,
          suit,
          role: "court",
          displayNameCn: court.displayNameCn,
          displayNameEn: court.displayNameEn,
          faceMode: "court",
          art: court.art,
          seal: court.seal,
          accent: suitMeta[suit].color,
          story: court.story,
        });
      } else {
        cards.push(buildPipCard(suit, rank));
      }
    });
  });

  cards.push(jokerMeta.small, jokerMeta.big);

  return {
    themeId: "wuxia",
    back: {
      id: "card-back-wuxia",
      label: "太极牌背",
      seal: "墨",
    },
    cards,
  };
}

export const wuxiaDeck = buildWuxiaDeck();
export const deckById = Object.fromEntries(wuxiaDeck.cards.map((card) => [card.id, card]));

export function getCard(id) {
  return deckById[id];
}

const suitOrder = {
  spades: 0,
  clubs: 1,
  hearts: 2,
  diamonds: 3,
  joker: 4,
};

const rankOrder = {
  3: 0,
  4: 1,
  5: 2,
  6: 3,
  7: 4,
  8: 5,
  9: 6,
  10: 7,
  J: 8,
  Q: 9,
  K: 10,
  A: 11,
  2: 12,
  JOKER: 13,
};

export function sortCardsForBattle(cards) {
  return [...cards].sort((a, b) => {
    const suitDiff = (suitOrder[a.suit] ?? 99) - (suitOrder[b.suit] ?? 99);
    if (suitDiff !== 0) return suitDiff;

    const rankDiff = (rankOrder[a.rank] ?? 99) - (rankOrder[b.rank] ?? 99);
    if (rankDiff !== 0) return rankDiff;

    return a.id.localeCompare(b.id);
  });
}

export const galleryFeaturedIds = [
  "joker-big",
  "spades-j",
  "spades-q",
  "spades-k",
  "hearts-j",
  "hearts-q",
  "hearts-k",
  "clubs-k",
  "diamonds-k",
  "spades-a",
  "diamonds-a",
];

export const archiveManuals = [
  {
    id: "manual-1",
    title: "九阴真经",
    subtitle: "内息归纸，出手先静。",
    price: "500 银两",
    art: sceneArt.archiveSword,
  },
  {
    id: "manual-2",
    title: "降龙十八掌",
    subtitle: "起势如雷，落掌如山。",
    price: "850 银两",
    art: sceneArt.archiveLotus,
  },
  {
    id: "manual-3",
    title: "易筋经",
    subtitle: "脉门重整，气海自宽。",
    price: "980 银两",
    art: sceneArt.archivePine,
  },
];

export const roomSeats = [
  {
    id: "self",
    name: "浪子剑",
    title: "房主",
    status: "已备战",
    avatar: sceneArt.wanderingBlade,
    ready: true,
  },
  {
    id: "guest-1",
    name: "纸上青锋",
    title: "游侠",
    status: "候场中",
    avatar: sceneArt.avatarAssassin,
    ready: true,
  },
  {
    id: "guest-2",
    name: "竹影散人",
    title: "AI 补位",
    status: "待入席",
    avatar: sceneArt.avatarMonk,
    ready: false,
  },
];

export const profileAvatars = [
  { id: "avatar-1", name: "静修僧", art: sceneArt.avatarMonk },
  { id: "avatar-2", name: "暗夜刺客", art: sceneArt.avatarAssassin },
  { id: "avatar-3", name: "醉仙", art: sceneArt.avatarDrunk },
];

export const bottomNavItems = [
  { id: "mode", label: "道场", icon: "dojo" },
  { id: "cards", label: "武学", icon: "sword" },
  { id: "archive", label: "藏经", icon: "archive" },
  { id: "room", label: "客栈", icon: "inn" },
  { id: "profile", label: "静修", icon: "profile" },
];

export const roomRules = [
  "经典三人斗地主，三张底牌封存卷轴之中。",
  "地主执红印，倍数、炸弹与春天在局势栏显示。",
  "当前为单机卷局，暂不接入联网牌桌。",
];

export const settingsGroups = [
  {
    id: "audio",
    title: "音律调节",
    fields: [
      { id: "music", label: "琴音背景", value: 72 },
      { id: "sfx", label: "剑鸣特效", value: 86 },
      { id: "voice", label: "语音播报", value: 92 },
    ],
  },
];

export function createBattleState() {
  return {
    handIds: [
      "spades-a",
      "spades-3",
      "spades-7",
      "spades-j",
      "hearts-2",
      "hearts-6",
      "hearts-8",
      "hearts-q",
      "clubs-4",
      "clubs-5",
      "clubs-9",
      "clubs-k",
      "diamonds-3",
      "diamonds-8",
      "diamonds-10",
      "diamonds-k",
      "joker-small",
    ],
    selectedIds: [],
    dirty: false,
    centerIds: ["hearts-9", "hearts-10"],
    centerOwner: "纸上青锋",
    prompt: "上家已出两张红莲，轮到你定势。",
    landlord: "self",
    multiplier: 3,
    spring: false,
    currentTurn: "self",
    queueIndex: 0,
    players: {
      self: {
        id: "self",
        name: "浪子剑",
        avatar: sceneArt.wanderingBlade,
        count: 17,
      },
      left: {
        id: "left",
        name: "纸上青锋",
        avatar: sceneArt.avatarAssassin,
        count: 11,
      },
      right: {
        id: "right",
        name: "竹影散人",
        avatar: sceneArt.avatarMonk,
        count: 9,
      },
    },
    opponentPlays: [
      { owner: "竹影散人", player: "right", ids: ["clubs-7"] },
      { owner: "纸上青锋", player: "left", ids: ["spades-q"] },
      { owner: "竹影散人", player: "right", ids: ["diamonds-6", "diamonds-7"] },
      { owner: "纸上青锋", player: "left", ids: ["joker-big"] },
    ],
  };
}

export const imageLibrary = {
  ...sceneArt,
  ...cardArt,
};
