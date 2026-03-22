const PLAYERS = ["self", "left", "right"];

const INTERNAL_RANK_ORDER = ["3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "2", "SJ", "BJ"];

const RANK_POWER = Object.fromEntries(INTERNAL_RANK_ORDER.map((rank, index) => [rank, index]));

const PATTERN_LABELS = {
  single: "单张",
  pair: "对子",
  triple: "三张",
  triple_single: "三带一",
  triple_pair: "三带二",
  straight: "顺子",
  straight_pair: "连对",
  airplane: "飞机",
  airplane_single: "飞机带单翅",
  airplane_pair: "飞机带双翅",
  four_two_single: "四带二",
  four_two_pair: "四带两对",
  bomb: "炸弹",
  rocket: "王炸",
};

function isPlayerId(playerId) {
  return PLAYERS.includes(playerId);
}

function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

function randomInt(max, randomFn = Math.random) {
  return Math.floor(randomFn() * max);
}

export function getCardRank(cardId) {
  if (cardId === "joker-small") return "SJ";
  if (cardId === "joker-big") return "BJ";
  const [, rank] = cardId.split("-");
  return String(rank).toUpperCase();
}

export function sortCardIds(cardIds) {
  const groups = cardIds.reduce((acc, cardId) => {
    const rank = getCardRank(cardId);
    acc[rank] = acc[rank] ?? [];
    acc[rank].push(cardId);
    return acc;
  }, {});

  return Object.entries(groups)
    .sort((a, b) => {
      const countDiff = b[1].length - a[1].length;
      if (countDiff !== 0) return countDiff;
      return RANK_POWER[a[0]] - RANK_POWER[b[0]];
    })
    .flatMap(([, ids]) => ids.sort());
}

export function createDeckIds() {
  const suits = ["spades", "hearts", "clubs", "diamonds"];
  const ranks = ["3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "2"];
  const deck = [];

  suits.forEach((suit) => {
    ranks.forEach((rank) => {
      deck.push(`${suit}-${rank.toLowerCase()}`);
    });
  });

  deck.push("joker-small", "joker-big");
  return deck;
}

export function shuffleDeck(deckIds, randomFn = Math.random) {
  const deck = [...deckIds];
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(index + 1, randomFn);
    [deck[index], deck[swapIndex]] = [deck[swapIndex], deck[index]];
  }
  return deck;
}

export function dealCards(deckIds) {
  const self = [];
  const left = [];
  const right = [];

  deckIds.slice(0, 51).forEach((cardId, index) => {
    if (index % 3 === 0) self.push(cardId);
    else if (index % 3 === 1) left.push(cardId);
    else right.push(cardId);
  });

  return {
    self: sortCardIds(self),
    left: sortCardIds(left),
    right: sortCardIds(right),
    bottom: sortCardIds(deckIds.slice(51)),
  };
}

function groupByRank(cardIds) {
  const grouped = cardIds.reduce((acc, cardId) => {
    const rank = getCardRank(cardId);
    acc[rank] = acc[rank] ?? [];
    acc[rank].push(cardId);
    return acc;
  }, {});

  return Object.entries(grouped)
    .map(([rank, ids]) => ({
      rank,
      power: RANK_POWER[rank],
      count: ids.length,
      ids: ids.sort(),
    }))
    .sort((a, b) => a.power - b.power);
}

function isConsecutive(powers) {
  for (let index = 1; index < powers.length; index += 1) {
    if (powers[index] !== powers[index - 1] + 1) return false;
  }
  return true;
}

function getSequenceRanges(groups, minCount, minLength) {
  const eligible = groups.filter((group) => group.count >= minCount && group.power < RANK_POWER["2"]);
  const ranges = [];
  let start = 0;

  while (start < eligible.length) {
    let end = start;
    while (end + 1 < eligible.length && eligible[end + 1].power === eligible[end].power + 1) {
      end += 1;
    }

    const runLength = end - start + 1;
    if (runLength >= minLength) {
      for (let length = minLength; length <= runLength; length += 1) {
        for (let offset = start; offset + length - 1 <= end; offset += 1) {
          ranges.push(eligible.slice(offset, offset + length));
        }
      }
    }
    start = end + 1;
  }

  return ranges;
}

function chooseCombinations(items, count, start = 0, picked = [], result = []) {
  if (picked.length === count) {
    result.push([...picked]);
    return result;
  }

  for (let index = start; index <= items.length - (count - picked.length); index += 1) {
    picked.push(items[index]);
    chooseCombinations(items, count, index + 1, picked, result);
    picked.pop();
  }

  return result;
}

function buildPattern(type, cardIds, mainPower, extra = {}) {
  return {
    type,
    label: PATTERN_LABELS[type] ?? type,
    cardIds: sortCardIds(cardIds),
    mainPower,
    length: cardIds.length,
    ...extra,
  };
}

function appendTimeline(state, entry) {
  const next = state;
  const timeline = Array.isArray(next.timeline) ? next.timeline : [];
  next.timeline = [...timeline, entry].slice(-16);
}

function isSameCamp(playerId, otherPlayerId, landlordId) {
  if (!playerId || !otherPlayerId || !landlordId) return false;
  return (playerId === landlordId && otherPlayerId === landlordId) || (playerId !== landlordId && otherPlayerId !== landlordId);
}

export function identifyPattern(cardIds) {
  if (!cardIds?.length) return null;

  const sorted = sortCardIds(cardIds);
  const groups = groupByRank(sorted);
  const length = sorted.length;
  const powers = groups.map((group) => group.power);

  if (
    length === 2 &&
    groups.length === 2 &&
    groups[0].rank === "SJ" &&
    groups[1].rank === "BJ" &&
    groups.every((group) => group.count === 1)
  ) {
    return buildPattern("rocket", sorted, RANK_POWER.BJ);
  }

  if (length === 1) return buildPattern("single", sorted, groups[0].power);
  if (length === 2 && groups.length === 1 && groups[0].count === 2) return buildPattern("pair", sorted, groups[0].power);
  if (length === 3 && groups.length === 1 && groups[0].count === 3) return buildPattern("triple", sorted, groups[0].power);

  if (length === 4) {
    if (groups.length === 1 && groups[0].count === 4) return buildPattern("bomb", sorted, groups[0].power);
    const tripleGroup = groups.find((group) => group.count === 3);
    if (tripleGroup) return buildPattern("triple_single", sorted, tripleGroup.power);
  }

  if (length === 5) {
    const tripleGroup = groups.find((group) => group.count === 3);
    const pairGroup = groups.find((group) => group.count === 2);
    if (tripleGroup && pairGroup) return buildPattern("triple_pair", sorted, tripleGroup.power);
  }

  if (
    length >= 5 &&
    groups.every((group) => group.count === 1) &&
    powers[powers.length - 1] < RANK_POWER["2"] &&
    isConsecutive(powers)
  ) {
    return buildPattern("straight", sorted, powers[powers.length - 1], { sequenceLength: groups.length });
  }

  if (
    length >= 6 &&
    length % 2 === 0 &&
    groups.every((group) => group.count === 2) &&
    powers[powers.length - 1] < RANK_POWER["2"] &&
    isConsecutive(powers)
  ) {
    return buildPattern("straight_pair", sorted, powers[powers.length - 1], { sequenceLength: groups.length });
  }

  const tripleRanges = getSequenceRanges(groups, 3, 2).filter((range) => range.every((group) => group.count >= 3));
  for (const range of tripleRanges.sort((a, b) => b.length - a.length)) {
    const trioCount = range.length;
    const trioCards = range.flatMap((group) => group.ids.slice(0, 3));
    const trioPowers = range.map((group) => group.power);
    if (!isConsecutive(trioPowers)) continue;

    if (length === trioCount * 3) {
      return buildPattern("airplane", sorted, trioPowers[trioPowers.length - 1], { sequenceLength: trioCount });
    }

    const remainingGroups = groups.filter((group) => !range.some((item) => item.rank === group.rank));
    const remainingSingles = remainingGroups.flatMap((group) => group.ids);
    const remainingPairs = remainingGroups.filter((group) => group.count >= 2);

    if (length === trioCount * 4 && remainingSingles.length >= trioCount) {
      return buildPattern("airplane_single", sorted, trioPowers[trioPowers.length - 1], {
        sequenceLength: trioCount,
      });
    }

    if (length === trioCount * 5 && remainingPairs.length >= trioCount) {
      return buildPattern("airplane_pair", sorted, trioPowers[trioPowers.length - 1], {
        sequenceLength: trioCount,
      });
    }
  }

  const fourGroup = groups.find((group) => group.count === 4);
  if (fourGroup) {
    if (length === 6) return buildPattern("four_two_single", sorted, fourGroup.power);
    if (length === 8) {
      const pairGroups = groups.filter((group) => group.rank !== fourGroup.rank && group.count === 2);
      if (pairGroups.length === 2) return buildPattern("four_two_pair", sorted, fourGroup.power);
    }
  }

  return null;
}

export function canBeatPattern(nextPattern, currentPattern) {
  if (!nextPattern) return false;
  if (!currentPattern) return true;
  if (nextPattern.type === "rocket") return true;
  if (currentPattern.type === "rocket") return false;
  if (nextPattern.type === "bomb" && currentPattern.type !== "bomb") return true;
  if (nextPattern.type !== currentPattern.type) return false;
  if ((nextPattern.sequenceLength ?? null) !== (currentPattern.sequenceLength ?? null)) return false;
  if (nextPattern.length !== currentPattern.length) return false;
  return nextPattern.mainPower > currentPattern.mainPower;
}

function pickSingleCombos(groups, excludedRanks, count) {
  const pool = groups
    .filter((group) => !excludedRanks.has(group.rank))
    .flatMap((group) => group.ids.map((id) => ({ id, rank: group.rank })));

  if (pool.length < count) return [];
  return chooseCombinations(pool, count).map((combo) => combo.map((item) => item.id));
}

function pickPairCombos(groups, excludedRanks, count) {
  const pool = groups
    .filter((group) => !excludedRanks.has(group.rank) && group.count >= 2)
    .map((group) => group.ids.slice(0, 2));

  if (pool.length < count) return [];
  return chooseCombinations(pool, count).map((combo) => combo.flat());
}

export function generatePlayablePatterns(cardIds) {
  const groups = groupByRank(cardIds);
  const patterns = [];

  groups.forEach((group) => {
    patterns.push(buildPattern("single", [group.ids[0]], group.power));
    if (group.count >= 2) patterns.push(buildPattern("pair", group.ids.slice(0, 2), group.power));
    if (group.count >= 3) patterns.push(buildPattern("triple", group.ids.slice(0, 3), group.power));
    if (group.count === 4) patterns.push(buildPattern("bomb", group.ids.slice(0, 4), group.power));
  });

  if (cardIds.includes("joker-small") && cardIds.includes("joker-big")) {
    patterns.push(buildPattern("rocket", ["joker-small", "joker-big"], RANK_POWER.BJ));
  }

  groups.filter((group) => group.count >= 3).forEach((tripleGroup) => {
    const excluded = new Set([tripleGroup.rank]);
    pickSingleCombos(groups, excluded, 1).forEach((singleWing) => {
      patterns.push(buildPattern("triple_single", [...tripleGroup.ids.slice(0, 3), ...singleWing], tripleGroup.power));
    });
    pickPairCombos(groups, excluded, 1).forEach((pairWing) => {
      patterns.push(buildPattern("triple_pair", [...tripleGroup.ids.slice(0, 3), ...pairWing], tripleGroup.power));
    });
  });

  getSequenceRanges(groups, 1, 5).forEach((range) => {
    patterns.push(
      buildPattern(
        "straight",
        range.flatMap((group) => group.ids.slice(0, 1)),
        range[range.length - 1].power,
        { sequenceLength: range.length },
      ),
    );
  });

  getSequenceRanges(groups, 2, 3).forEach((range) => {
    patterns.push(
      buildPattern(
        "straight_pair",
        range.flatMap((group) => group.ids.slice(0, 2)),
        range[range.length - 1].power,
        { sequenceLength: range.length },
      ),
    );
  });

  getSequenceRanges(groups, 3, 2).forEach((range) => {
    const excluded = new Set(range.map((group) => group.rank));
    const trioCards = range.flatMap((group) => group.ids.slice(0, 3));
    patterns.push(buildPattern("airplane", trioCards, range[range.length - 1].power, { sequenceLength: range.length }));

    pickSingleCombos(groups, excluded, range.length).forEach((singleWings) => {
      patterns.push(
        buildPattern("airplane_single", [...trioCards, ...singleWings], range[range.length - 1].power, {
          sequenceLength: range.length,
        }),
      );
    });

    pickPairCombos(groups, excluded, range.length).forEach((pairWings) => {
      patterns.push(
        buildPattern("airplane_pair", [...trioCards, ...pairWings], range[range.length - 1].power, {
          sequenceLength: range.length,
        }),
      );
    });
  });

  groups.filter((group) => group.count === 4).forEach((fourGroup) => {
    const excluded = new Set([fourGroup.rank]);
    pickSingleCombos(groups, excluded, 2).forEach((singleWings) => {
      patterns.push(buildPattern("four_two_single", [...fourGroup.ids, ...singleWings], fourGroup.power));
    });
    pickPairCombos(groups, excluded, 2).forEach((pairWings) => {
      patterns.push(buildPattern("four_two_pair", [...fourGroup.ids, ...pairWings], fourGroup.power));
    });
  });

  const uniquePatterns = new Map();
  patterns.forEach((pattern) => {
    uniquePatterns.set(`${pattern.type}:${pattern.cardIds.join(",")}`, pattern);
  });

  return [...uniquePatterns.values()].sort((a, b) => {
    const priorityA = a.type === "rocket" ? 2 : a.type === "bomb" ? 1 : 0;
    const priorityB = b.type === "rocket" ? 2 : b.type === "bomb" ? 1 : 0;
    if (priorityA !== priorityB) return priorityA - priorityB;
    if (a.mainPower !== b.mainPower) return a.mainPower - b.mainPower;
    return a.length - b.length;
  });
}

export function getHints(cardIds, currentPattern) {
  const all = generatePlayablePatterns(cardIds);
  return currentPattern ? all.filter((pattern) => canBeatPattern(pattern, currentPattern)) : all;
}

function buildHandShape(cardIds) {
  const groups = groupByRank(cardIds);
  return {
    groups,
    fourRanks: new Set(groups.filter((group) => group.count === 4).map((group) => group.rank)),
    tripleRanks: new Set(groups.filter((group) => group.count === 3).map((group) => group.rank)),
    straightRanks: new Set(getSequenceRanges(groups, 1, 5).flatMap((range) => range.map((group) => group.rank))),
    pairStraightRanks: new Set(getSequenceRanges(groups, 2, 3).flatMap((range) => range.map((group) => group.rank))),
    airplaneRanks: new Set(getSequenceRanges(groups, 3, 2).flatMap((range) => range.map((group) => group.rank))),
  };
}

function evaluateHintPattern(pattern, handShape, strategy = "economy") {
  const ranks = [...new Set(pattern.cardIds.map((cardId) => getCardRank(cardId)))];
  const breaksBomb = ranks.some((rank) => handShape.fourRanks.has(rank)) && pattern.type !== "bomb";
  const breaksTriple =
    ranks.some((rank) => handShape.tripleRanks.has(rank)) && ["single", "pair"].includes(pattern.type);
  const touchesStraight = ranks.some((rank) => handShape.straightRanks.has(rank));
  const touchesPairStraight = ranks.some((rank) => handShape.pairStraightRanks.has(rank));
  const touchesAirplane = ranks.some((rank) => handShape.airplaneRanks.has(rank));
  const isCombo =
    pattern.type === "straight" ||
    pattern.type === "straight_pair" ||
    pattern.type.startsWith("airplane") ||
    pattern.type === "triple_pair";

  let score = pattern.mainPower * 4 + pattern.length;
  if (pattern.type === "rocket") score += 220;
  if (pattern.type === "bomb") score += 120;
  if (breaksBomb) score += 120;
  if (breaksTriple) score += 28;
  if (touchesStraight && pattern.type === "single") score += 18;
  if (touchesPairStraight && pattern.type === "pair") score += 20;
  if (touchesAirplane && !pattern.type.startsWith("airplane")) score += 24;
  if (isCombo) score -= 14;

  if (strategy === "combo") {
    score -= isCombo ? 48 : 0;
    score += breaksBomb ? 20 : 0;
    score -= pattern.length * 2;
  }

  if (strategy === "pressure") {
    score = score - pattern.mainPower * 10 - (isCombo ? 18 : 0) - pattern.length * 2;
    if (pattern.type === "bomb") score += 42;
    if (pattern.type === "rocket") score += 84;
  }

  return score;
}

export function getHintVariants(cardIds, currentPattern) {
  const hints = getHints(cardIds, currentPattern);
  if (!hints.length) return [];

  const uniqueByCards = new Map();
  hints.forEach((pattern) => {
    uniqueByCards.set(pattern.cardIds.join(","), pattern);
  });

  const uniqueHints = [...uniqueByCards.values()];
  const nonBombHints = uniqueHints.filter((pattern) => !["bomb", "rocket"].includes(pattern.type));
  const pool = nonBombHints.length ? nonBombHints : uniqueHints;
  const handShape = buildHandShape(cardIds);

  const strategies = [
    {
      key: "light",
      label: "最省",
      ranked: [...pool].sort(
        (a, b) =>
          evaluateHintPattern(a, handShape, "economy") - evaluateHintPattern(b, handShape, "economy"),
      ),
    },
    {
      key: "combo",
      label: pool.some((pattern) =>
        ["straight", "straight_pair", "airplane", "airplane_single", "airplane_pair", "triple_pair"].includes(
          pattern.type,
        ),
      )
        ? "成势"
        : "稳压",
      ranked: [...pool].sort(
        (a, b) => evaluateHintPattern(a, handShape, "combo") - evaluateHintPattern(b, handShape, "combo"),
      ),
    },
    {
      key: "heavy",
      label: "强压",
      ranked: [...pool].sort(
        (a, b) => evaluateHintPattern(a, handShape, "pressure") - evaluateHintPattern(b, handShape, "pressure"),
      ),
    },
  ];

  const usedCards = new Set();
  const variants = [];
  strategies.forEach((strategy) => {
    const picked = strategy.ranked.find((pattern) => !usedCards.has(pattern.cardIds.join(",")));
    if (picked) {
      usedCards.add(picked.cardIds.join(","));
      variants.push({
        key: strategy.key,
        label: strategy.label,
        pattern: picked,
      });
    }
  });

  return variants;
}

export function evaluateHandStrength(cardIds) {
  const groups = groupByRank(cardIds);
  let score = 0;
  groups.forEach((group) => {
    score += group.count * (group.power + 1);
    if (group.count === 4) score += 20;
    if (group.rank === "2") score += 8;
    if (group.rank === "SJ") score += 12;
    if (group.rank === "BJ") score += 18;
  });

  const straightBonus = getSequenceRanges(groups, 1, 5).reduce((max, range) => Math.max(max, range.length), 0);
  const planeBonus = getSequenceRanges(groups, 3, 2).reduce((max, range) => Math.max(max, range.length), 0);
  return score + straightBonus * 2 + planeBonus * 6;
}

export function chooseBidScore(cardIds) {
  const strength = evaluateHandStrength(cardIds);
  const groups = groupByRank(cardIds);
  const bombCount = groups.filter((group) => group.count === 4).length;
  const highCount = groups.filter((group) => ["2", "SJ", "BJ", "A"].includes(group.rank)).length;
  const airplaneCount = getSequenceRanges(groups, 3, 2).length;
  const straightCount = getSequenceRanges(groups, 1, 5).length;
  const pairStraightCount = getSequenceRanges(groups, 2, 3).length;

  if (strength >= 160 || (bombCount >= 1 && highCount >= 4) || (airplaneCount >= 1 && highCount >= 3)) return 3;
  if (strength >= 130 || bombCount >= 1 || highCount >= 5 || (pairStraightCount >= 1 && straightCount >= 1)) return 2;
  if (strength >= 100 || highCount >= 4 || straightCount >= 2) return 1;
  return 0;
}

export function chooseRob(cardIds, currentScore) {
  const strength = evaluateHandStrength(cardIds);
  const groups = groupByRank(cardIds);
  const bombCount = groups.filter((group) => group.count === 4).length;
  const jokerPair = groups.some((group) => group.rank === "SJ") && groups.some((group) => group.rank === "BJ");
  return strength >= 118 || bombCount > 0 || jokerPair || currentScore <= 1;
}

export function choosePlay(cardIds, currentPattern) {
  const hints = getHints(cardIds, currentPattern);
  const handShape = buildHandShape(cardIds);

  if (hints.length) {
    const nonBombHints = hints.filter((pattern) => !["bomb", "rocket"].includes(pattern.type));
    const preferredPool = nonBombHints.length ? nonBombHints : hints;
    const finisher = preferredPool.find((pattern) => pattern.cardIds.length === cardIds.length);
    if (finisher) return finisher;

    const comboPreferred = preferredPool.filter((pattern) =>
      ["straight", "straight_pair", "airplane", "airplane_single", "airplane_pair", "triple_pair"].includes(pattern.type),
    );

    if (comboPreferred.length) {
      return [...comboPreferred].sort(
        (a, b) => evaluateHintPattern(a, handShape, "combo") - evaluateHintPattern(b, handShape, "combo"),
      )[0];
    }

    return [...preferredPool].sort(
      (a, b) => evaluateHintPattern(a, handShape, "economy") - evaluateHintPattern(b, handShape, "economy"),
    )[0];
  }

  const all = generatePlayablePatterns(cardIds);
  const nonBomb = all.filter((pattern) => !["bomb", "rocket"].includes(pattern.type));
  const source = nonBomb.length ? nonBomb : all;
  const finisher = source.find((pattern) => pattern.cardIds.length === cardIds.length);
  if (finisher) return finisher;

  return [...source].sort(
    (a, b) => evaluateHintPattern(a, handShape, "economy") - evaluateHintPattern(b, handShape, "economy"),
  )[0] ?? null;
}

function nextPlayer(playerId) {
  const index = PLAYERS.indexOf(playerId);
  if (index === -1) return PLAYERS[0];
  return PLAYERS[(index + 1) % PLAYERS.length];
}

function createRobQueue(highestBidder) {
  if (!isPlayerId(highestBidder)) return [];
  const startIndex = PLAYERS.indexOf(highestBidder);
  return PLAYERS.map((_, offset) => PLAYERS[(startIndex + 1 + offset) % PLAYERS.length]).filter(
    (playerId) => playerId !== highestBidder,
  );
}

export function createMatchState(randomFn = Math.random) {
  const shuffled = shuffleDeck(createDeckIds(), randomFn);
  const dealt = dealCards(shuffled);
  const starter = PLAYERS[randomInt(PLAYERS.length, randomFn)];

  return {
    phase: "call",
    players: {
      self: { id: "self", handIds: dealt.self, score: null },
      left: { id: "left", handIds: dealt.left, score: null },
      right: { id: "right", handIds: dealt.right, score: null },
    },
    bottomIds: dealt.bottom,
    starter,
    currentTurn: starter,
    callHistory: [],
    highestBid: 0,
    highestBidder: null,
    robHistory: [],
    robQueue: [],
    landlord: null,
    multiplier: 1,
    bidMultiplier: 1,
    bombCount: 0,
    spring: false,
    springType: null,
    playCounts: { self: 0, left: 0, right: 0 },
    settlement: null,
    currentPattern: null,
    currentPatternOwner: null,
    trickPasses: 0,
    winner: null,
    lastAction: null,
    prompt: "叫分开始，请先决定是否争夺牌权。",
    dirty: false,
    timeline: [],
  };
}

export function applyCallScore(state, playerId, score) {
  const next = cloneState(state);
  if (next.phase !== "call" || next.currentTurn !== playerId) return next;

  next.players[playerId].score = score;
  next.callHistory.push({ playerId, score });
  next.lastAction = { type: "call", playerId, score };
  next.dirty = true;
  appendTimeline(next, { type: "call", playerId, score });

  if (score > next.highestBid) {
    next.highestBid = score;
    next.highestBidder = playerId;
  }

  const allCalled = next.callHistory.length === PLAYERS.length;
  if (score === 3 || allCalled) {
    if (next.highestBid <= 0) {
      const redeal = createMatchState();
      redeal.prompt = "无人叫分，重新洗牌。";
      appendTimeline(redeal, { type: "redeal", text: "无人叫分，重新洗牌。" });
      return redeal;
    }

    next.phase = "rob";
    next.robQueue = createRobQueue(next.highestBidder);
    next.currentTurn = next.robQueue[0] ?? next.highestBidder;
    next.prompt = "抢地主开始，地主位尚未落印。";
    if (!next.robQueue.length) {
      return finalizeLandlord(next, next.highestBidder);
    }
    return next;
  }

  next.currentTurn = nextPlayer(playerId);
  next.prompt = `${playerId}叫分后，轮到下一家定势。`;
  return next;
}

export function applyRob(state, playerId, rob) {
  const next = cloneState(state);
  if (next.phase !== "rob" || next.currentTurn !== playerId) return next;

  next.robHistory.push({ playerId, rob });
  next.lastAction = { type: rob ? "rob" : "pass-rob", playerId };
  next.dirty = true;
  appendTimeline(next, { type: "rob", playerId, rob });

  if (rob) {
    next.highestBidder = playerId;
    next.multiplier *= 2;
  }

  next.robQueue = next.robQueue.filter((id) => id !== playerId);
  if (!next.robQueue.length) {
    return finalizeLandlord(next, next.highestBidder);
  }

  next.currentTurn = next.robQueue[0];
  next.prompt = rob ? `${playerId}选择抢地主，地势重新流转。` : `${playerId}放弃抢地主。`;
  return next;
}

function finalizeLandlord(state, landlordId) {
  const next = cloneState(state);
  next.phase = "play";
  next.landlord = landlordId;
  next.bidMultiplier = Math.max(1, next.highestBid);
  next.multiplier *= next.bidMultiplier;
  next.players[landlordId].handIds = sortCardIds([...next.players[landlordId].handIds, ...next.bottomIds]);
  next.bottomIds = [];
  next.currentTurn = landlordId;
  next.prompt = `${landlordId}夺得地主，先手开局。`;
  next.lastAction = { type: "landlord", playerId: landlordId };
  appendTimeline(next, { type: "landlord", playerId: landlordId, text: `${landlordId}夺得地主。` });
  return next;
}

export function applyPlayCards(state, playerId, cardIds) {
  const next = cloneState(state);
  if (next.phase !== "play" || next.currentTurn !== playerId) return { state: next, error: "not-your-turn" };
  next.playCounts = next.playCounts ?? { self: 0, left: 0, right: 0 };
  next.bombCount = next.bombCount ?? 0;
  next.bidMultiplier = next.bidMultiplier ?? 1;
  next.multiplier = next.multiplier ?? 1;

  const pattern = identifyPattern(cardIds);
  if (!pattern) return { state: next, error: "invalid-pattern" };
  if (next.currentPatternOwner && next.currentPatternOwner !== playerId && !canBeatPattern(pattern, next.currentPattern)) {
    return { state: next, error: "cannot-beat" };
  }

  const hand = new Set(next.players[playerId].handIds);
  if (!cardIds.every((cardId) => hand.has(cardId))) {
    return { state: next, error: "cards-missing" };
  }

  next.players[playerId].handIds = sortCardIds(next.players[playerId].handIds.filter((cardId) => !cardIds.includes(cardId)));
  next.currentPattern = pattern;
  next.currentPatternOwner = playerId;
  next.currentTurn = nextPlayer(playerId);
  next.trickPasses = 0;
  next.playCounts[playerId] += 1;
  if (pattern.type === "bomb" || pattern.type === "rocket") {
    next.bombCount += 1;
    next.multiplier *= 2;
  }
  next.lastAction = {
    type: "play",
    playerId,
    cardIds: pattern.cardIds,
    pattern,
    effect: pattern.type === "rocket" ? "rocket" : pattern.type === "bomb" ? "bomb" : "play",
  };
  next.prompt = `${playerId}打出${pattern.label}。`;
  next.dirty = true;
  appendTimeline(next, { type: "play", playerId, label: pattern.label, patternType: pattern.type });

  if (!next.players[playerId].handIds.length) {
    next.phase = "finished";
    next.winner = playerId;
    const landlordWin = playerId === next.landlord;
    const peasantIds = PLAYERS.filter((id) => id !== next.landlord);
    const peasantPlayed = peasantIds.reduce((sum, id) => sum + next.playCounts[id], 0);
    const landlordPlayed = next.playCounts[next.landlord];

    if (landlordWin && peasantPlayed === 0) {
      next.spring = true;
      next.springType = "spring";
      next.multiplier *= 2;
    } else if (!landlordWin && landlordPlayed <= 1) {
      next.spring = true;
      next.springType = "anti_spring";
      next.multiplier *= 2;
    } else {
      next.spring = false;
      next.springType = null;
    }

    next.settlement = {
      winner: playerId,
      landlord: next.landlord,
      landlordWin,
      bidMultiplier: next.bidMultiplier,
      bombCount: next.bombCount,
      spring: next.spring,
      springType: next.springType,
      finalMultiplier: next.multiplier,
      finishedAt: Date.now(),
    };
    next.prompt = `${playerId}已经走空手牌，胜负已分。`;
    appendTimeline(next, {
      type: "settlement",
      playerId,
      victory: playerId === "self",
      finalMultiplier: next.multiplier,
    });
  }

  return { state: next, error: null };
}

export function applyPass(state, playerId) {
  const next = cloneState(state);
  if (next.phase !== "play" || next.currentTurn !== playerId) return { state: next, error: "not-your-turn" };
  if (!next.currentPattern || next.currentPatternOwner === playerId) {
    return { state: next, error: "cannot-pass" };
  }

  next.currentTurn = nextPlayer(playerId);
  next.trickPasses += 1;
  next.lastAction = { type: "pass", playerId };
  next.prompt = `${playerId}选择了不出。`;
  next.dirty = true;
  appendTimeline(next, { type: "pass", playerId });

  if (next.trickPasses >= 2) {
    next.currentTurn = next.currentPatternOwner;
    next.currentPattern = null;
    next.currentPatternOwner = null;
    next.trickPasses = 0;
    next.prompt = "两家不出，牌权回到上手。";
    appendTimeline(next, { type: "reset", text: "两家不出，牌权回到上手。" });
  }

  return { state: next, error: null };
}

export function getCurrentPattern(state) {
  return state.currentPattern;
}

export function getPlayerHint(state, playerId) {
  if (state.phase !== "play") return [];
  const player = state.players[playerId];
  if (!player) return [];
  const currentPattern =
    state.currentPatternOwner && state.currentPatternOwner !== playerId ? state.currentPattern : null;
  return getHints(player.handIds, currentPattern);
}

export function getBiddingOptions(state, playerId) {
  if (state.phase !== "call" || state.currentTurn !== playerId) return [];
  const minScore = state.highestBid + 1;
  return [0, 1, 2, 3].filter((score) => score === 0 || score >= minScore);
}

export function getRobOptions(state, playerId) {
  if (state.phase !== "rob" || state.currentTurn !== playerId) return [];
  return [false, true];
}

export function summarizePattern(pattern) {
  if (!pattern) return "未成牌";
  return pattern.label ?? PATTERN_LABELS[pattern.type] ?? pattern.type;
}

export function decideAiBid(state, playerId) {
  const handIds = state.players?.[playerId]?.handIds;
  if (!isPlayerId(playerId) || !Array.isArray(handIds)) return null;
  if (state.phase === "call") return chooseBidScore(handIds);
  if (state.phase === "rob") return chooseRob(handIds, state.highestBid);
  return null;
}

export function pickAiPlay(state, playerId) {
  if (state.phase !== "play") return null;
  const handIds = state.players?.[playerId]?.handIds;
  if (!isPlayerId(playerId) || !Array.isArray(handIds)) return null;
  const currentPattern =
    state.currentPatternOwner && state.currentPatternOwner !== playerId ? state.currentPattern : null;
  return choosePlay(handIds, currentPattern);
}

export function applyAiBid(state, playerId) {
  const decision = decideAiBid(state, playerId);
  if (decision === null) return cloneState(state);
  if (state.phase === "call") return applyCallScore(state, playerId, decision);
  if (state.phase === "rob") return applyRob(state, playerId, decision);
  return cloneState(state);
}

export function applyAiTurn(state, playerId) {
  if (!isPlayerId(playerId) || !Array.isArray(state.players?.[playerId]?.handIds)) {
    return cloneState(state);
  }
  if (state.phase === "call" || state.phase === "rob") {
    return applyAiBid(state, playerId);
  }
  if (state.phase !== "play") return cloneState(state);

  const candidate = pickAiPlay(state, playerId);
  if (!candidate) return applyPass(state, playerId).state;

  const teammateOwnsTrick =
    state.currentPatternOwner &&
    state.currentPatternOwner !== playerId &&
    isSameCamp(playerId, state.currentPatternOwner, state.landlord);
  if (teammateOwnsTrick) {
    const teammateCardsLeft = state.players[state.currentPatternOwner]?.handIds?.length ?? 99;
    const isHighCommitment = ["bomb", "rocket"].includes(candidate.type);
    const isFinisher = candidate.cardIds.length === state.players[playerId].handIds.length;
    const shouldYield =
      teammateCardsLeft <= 3 ||
      (!isHighCommitment &&
        !isFinisher &&
        ["single", "pair", "triple", "triple_single", "triple_pair"].includes(candidate.type));
    if (shouldYield) {
      return applyPass(state, playerId).state;
    }
  }

  const currentPattern =
    state.currentPatternOwner && state.currentPatternOwner !== playerId ? state.currentPattern : null;
  if (currentPattern && !canBeatPattern(candidate, currentPattern)) {
    return applyPass(state, playerId).state;
  }

  return applyPlayCards(state, playerId, candidate.cardIds).state;
}

export const createDeck = createDeckIds;
export const sortCards = sortCardIds;
export const sortHandCards = sortCardIds;
export const detectPattern = identifyPattern;
export const canBeat = canBeatPattern;
export const findHints = getHints;
export const suggestBid = chooseBidScore;
export const suggestCards = choosePlay;
export const createGameState = createMatchState;
export const applyBidAction = applyCallScore;
export const applyRobAction = applyRob;
export const applyPlayAction = applyPlayCards;
export const applyPassAction = applyPass;

export const doudizhuConstants = {
  PLAYERS,
  INTERNAL_RANK_ORDER,
  RANK_POWER,
};
