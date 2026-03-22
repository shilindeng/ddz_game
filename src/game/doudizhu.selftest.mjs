import assert from "node:assert/strict";
import {
  applyCallScore,
  applyAiTurn,
  applyPlayCards,
  applyRob,
  canBeatPattern,
  createMatchState,
  generatePlayablePatterns,
  getHintVariants,
  getHints,
  identifyPattern,
} from "./doudizhu.js";

const rocket = identifyPattern(["joker-small", "joker-big"]);
assert.equal(rocket.type, "rocket");

const bomb = identifyPattern(["spades-3", "hearts-3", "clubs-3", "diamonds-3"]);
assert.equal(bomb.type, "bomb");
assert.equal(canBeatPattern(rocket, bomb), true);

const straight = identifyPattern(["spades-3", "spades-4", "spades-5", "spades-6", "spades-7"]);
assert.equal(straight.type, "straight");

const hints = getHints(
  ["spades-3", "hearts-3", "clubs-4", "hearts-4", "spades-5", "joker-small", "joker-big"],
  identifyPattern(["spades-3", "clubs-3"]),
);
assert.ok(hints.some((pattern) => pattern.type === "pair" || pattern.type === "rocket"));

const hintVariants = getHintVariants(
  ["spades-3", "hearts-3", "clubs-4", "hearts-4", "spades-5", "hearts-5", "joker-small", "joker-big"],
  identifyPattern(["spades-3", "clubs-3"]),
);
assert.ok(hintVariants.length >= 1);
assert.equal(
  new Set(hintVariants.map((item) => item.pattern.cardIds.join(","))).size,
  hintVariants.length,
  "hint variants should not repeat the same cards",
);

const tripleSingleCombos = generatePlayablePatterns([
  "spades-3",
  "hearts-3",
  "clubs-3",
  "spades-4",
  "hearts-5",
]);
assert.ok(
  tripleSingleCombos.some(
    (pattern) => pattern.type === "triple_single" && pattern.cardIds.includes("spades-4"),
  ),
  "should generate triple-single combo with 4 as wing",
);
assert.ok(
  tripleSingleCombos.some(
    (pattern) => pattern.type === "triple_single" && pattern.cardIds.includes("hearts-5"),
  ),
  "should generate triple-single combo with 5 as wing",
);

const airplanePairCombos = generatePlayablePatterns([
  "spades-3",
  "hearts-3",
  "clubs-3",
  "spades-4",
  "hearts-4",
  "clubs-4",
  "spades-6",
  "hearts-6",
  "spades-7",
  "hearts-7",
]);
assert.ok(
  airplanePairCombos.some((pattern) => pattern.type === "airplane_pair"),
  "should generate airplane pair combos with available pair wings",
);

let state = createMatchState(() => 0.1234);
state = applyCallScore(state, state.currentTurn, 1);
state = applyCallScore(state, state.currentTurn, 2);
state = applyCallScore(state, state.currentTurn, 0);
if (state.phase === "rob") {
  state = applyRob(state, state.currentTurn, false);
  if (state.phase === "rob") {
    state = applyRob(state, state.currentTurn, false);
  }
}
assert.equal(state.phase, "play");
assert.ok(state.bidMultiplier >= 1);

let leftBidderState = createMatchState(() => 0.1234);
leftBidderState = applyCallScore(leftBidderState, leftBidderState.currentTurn, 0);
leftBidderState = applyCallScore(leftBidderState, leftBidderState.currentTurn, 2);
leftBidderState = applyCallScore(leftBidderState, leftBidderState.currentTurn, 0);
assert.equal(leftBidderState.phase, "rob");
assert.deepEqual(leftBidderState.robQueue, ["right", "self"]);
assert.equal(leftBidderState.currentTurn, "right");

let redealState = createMatchState(() => 0.2);
redealState = applyCallScore(redealState, redealState.currentTurn, 0);
redealState = applyCallScore(redealState, redealState.currentTurn, 0);
redealState = applyCallScore(redealState, redealState.currentTurn, 0);
assert.equal(redealState.phase, "call");
assert.equal(redealState.prompt, "无人叫分，重新洗牌。");
assert.ok(redealState.timeline.some((entry) => entry.type === "redeal"));

const simpleState = {
  phase: "play",
  currentTurn: "self",
  currentPattern: null,
  currentPatternOwner: null,
  trickPasses: 0,
  prompt: "",
  dirty: false,
  landlord: "self",
  multiplier: 1,
  bidMultiplier: 1,
  bombCount: 0,
  spring: false,
  springType: null,
  settlement: null,
  playCounts: { self: 0, left: 0, right: 0 },
  players: {
    self: { handIds: ["spades-3"], score: null },
    left: { handIds: [], score: null },
    right: { handIds: [], score: null },
  },
};
const played = applyPlayCards(simpleState, "self", ["spades-3"]);
assert.equal(played.error, null);
assert.equal(played.state.phase, "finished");
assert.equal(played.state.settlement.landlordWin, true);

const bombState = {
  phase: "play",
  currentTurn: "self",
  currentPattern: null,
  currentPatternOwner: null,
  trickPasses: 0,
  prompt: "",
  dirty: false,
  landlord: "self",
  multiplier: 2,
  bidMultiplier: 2,
  bombCount: 0,
  spring: false,
  springType: null,
  settlement: null,
  playCounts: { self: 0, left: 0, right: 0 },
  players: {
    self: { handIds: ["spades-9", "hearts-9", "clubs-9", "diamonds-9"], score: null },
    left: { handIds: ["spades-3"], score: null },
    right: { handIds: ["spades-4"], score: null },
  },
};
const bombPlayed = applyPlayCards(bombState, "self", ["spades-9", "hearts-9", "clubs-9", "diamonds-9"]);
assert.equal(bombPlayed.error, null);
assert.equal(bombPlayed.state.bombCount, 1);
assert.equal(bombPlayed.state.multiplier, 8);
assert.equal(bombPlayed.state.spring, true);
assert.equal(bombPlayed.state.springType, "spring");

const teammateLeadState = {
  phase: "play",
  currentTurn: "self",
  currentPattern: identifyPattern(["spades-7"]),
  currentPatternOwner: "right",
  trickPasses: 0,
  prompt: "",
  dirty: true,
  landlord: "left",
  multiplier: 1,
  bidMultiplier: 1,
  bombCount: 0,
  spring: false,
  springType: null,
  settlement: null,
  timeline: [],
  playCounts: { self: 0, left: 0, right: 0 },
  players: {
    self: { handIds: ["spades-8", "hearts-9"], score: null },
    left: { handIds: ["spades-a", "hearts-a"], score: null },
    right: { handIds: ["spades-5", "hearts-6"], score: null },
  },
};
const aiYielded = applyAiTurn(teammateLeadState, "self");
assert.equal(aiYielded.lastAction.type, "pass");

const invalidAiState = applyAiTurn(
  {
    ...teammateLeadState,
    currentTurn: "ghost",
  },
  "ghost",
);
assert.deepEqual(invalidAiState, {
  ...teammateLeadState,
  currentTurn: "ghost",
});

console.log("doudizhu selftest ok");
