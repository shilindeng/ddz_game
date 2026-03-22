import React from "react";
import { getCard } from "./data";
import {
  BattleSeat,
  CardStrip,
  FallingLeaves,
  FeatureChip,
  HandFan,
  IconButton,
  InkBackdrop,
  PhoneStage,
  SealButton,
  TopBar,
} from "./components";
import {
  canBeat,
  detectPattern,
  getBiddingOptions,
  getPlayerHint,
  getRobOptions,
  summarizePattern,
} from "./game/doudizhu.js";

const EFFECT_LABELS = {
  bid: "叫分",
  rob: "抢地主",
  landlord: "地主",
  bomb: "炸弹",
  rocket: "王炸",
  play: "落牌",
  hint: "提示",
};

function BattleLayout({ theme, topBar, children }) {
  return (
    <PhoneStage theme={theme}>
      <div className="screen-root">
        <InkBackdrop variant="battle" />
        <FallingLeaves variant="battle" />
        {topBar}
        <main className="screen-scroll screen-scroll--battle">{children}</main>
      </div>
    </PhoneStage>
  );
}

function actorText(game, seatMeta) {
  const current = seatMeta[game.currentTurn]?.name ?? game.currentTurn;
  switch (game.phase) {
    case "call":
      return `当前由${current}叫分，最高叫分 ${game.highestBid}。`;
    case "rob":
      return `当前由${current}决定是否抢地主。`;
    case "play":
      if (game.winner) {
        return `${seatMeta[game.winner]?.name ?? game.winner} 已经走空手牌。`;
      }
      return `当前轮到${current}出牌。`;
    case "finished":
      return `${seatMeta[game.winner]?.name ?? game.winner} 已封卷落定。`;
    default:
      return "局势流转中。";
  }
}

function promptText(game, seatMeta, notice) {
  if (notice) return notice;

  if (game.phase === "call") {
    return game.currentTurn === "self"
      ? `轮到你叫分。当前最高 ${game.highestBid} 分。`
      : `${seatMeta[game.currentTurn]?.name ?? game.currentTurn} 正在叫分。`;
  }

  if (game.phase === "rob") {
    const bidder = seatMeta[game.highestBidder]?.name ?? "高叫者";
    return game.currentTurn === "self"
      ? `${bidder} 领叫在前，轮到你决定是否抢地主。`
      : `${seatMeta[game.currentTurn]?.name ?? game.currentTurn} 正在决定是否抢地主。`;
  }

  if (game.phase === "play") {
    if (game.winner) {
      return `${seatMeta[game.winner]?.name ?? game.winner} 已经走空手牌，局势已定。`;
    }

    if (game.currentTurn === "self") {
      if (!game.currentPattern || game.currentPatternOwner === "self") {
        return "轮到你先手落牌。";
      }
      const owner = seatMeta[game.currentPatternOwner]?.name ?? game.currentPatternOwner;
      const hints = getPlayerHint(game, "self");
      if (!hints.length) {
        return `轮到你压 ${owner} 的${summarizePattern(game.currentPattern)}，当前仅可不出。`;
      }
      return `轮到你压 ${owner} 的${summarizePattern(game.currentPattern)}。`;
    }

    return `${seatMeta[game.currentTurn]?.name ?? game.currentTurn} 正在观势出牌。`;
  }

  return actorText(game, seatMeta);
}

function describePhase(game, seatMeta) {
  const actor = seatMeta[game.currentTurn]?.name ?? game.currentTurn;
  if (game.phase === "call") {
    return {
      label: "章法",
      title: "叫分定势",
      detail: `${actor} 正在衡量牌权轻重。`,
    };
  }
  if (game.phase === "rob") {
    return {
      label: "争印",
      title: "抢地主",
      detail: `${actor} 正在决定是否夺印。`,
    };
  }
  if (game.phase === "finished") {
    return {
      label: "收卷",
      title: "结算落定",
      detail: `${seatMeta[game.winner]?.name ?? game.winner} 已封卷留名。`,
    };
  }
  return {
    label: "桌势",
    title: "落牌对决",
    detail: game.currentPattern
      ? `${seatMeta[game.currentPatternOwner]?.name ?? game.currentPatternOwner} 当前主导牌势。`
      : `${actor} 即将先手定势。`,
  };
}

function ActionBar({
  game,
  seatMeta,
  selectedIds,
  selectedPattern,
  hintedIds,
  hintLabel,
  onBid,
  onRob,
  onHint,
  onClearSelection,
  onPlay,
  onPass,
}) {
  const isSelfTurn = game.currentTurn === "self";
  const bidOptions = getBiddingOptions(game, "self");
  const robOptions = getRobOptions(game, "self");
  const hints = getPlayerHint(game, "self");
  const canAskHint = game.phase === "play" && isSelfTurn;
  const canPass =
    game.phase === "play" &&
    isSelfTurn &&
    Boolean(game.currentPattern) &&
    game.currentPatternOwner !== "self";
  const canPlay =
    game.phase === "play" &&
    isSelfTurn &&
    selectedIds.length > 0 &&
    Boolean(selectedPattern) &&
    (!game.currentPattern ||
      game.currentPatternOwner === "self" ||
      canBeat(selectedPattern, game.currentPattern));

  if (game.phase === "call") {
    return (
      <div className="battle-screen__action-stack">
        <div className="battle-screen__action-copy">
          <span>叫分</span>
          <strong>{isSelfTurn ? "轮到你定分，分高则势重。" : `${seatMeta[game.currentTurn]?.name ?? game.currentTurn} 正在叫分。`}</strong>
        </div>
        <div className="battle-screen__bid-actions">
          {[1, 2, 3].map((score) => (
            <SealButton
              key={`bid-${score}`}
              disabled={!isSelfTurn || !bidOptions.includes(score)}
              onClick={() => onBid(score)}
            >
              {`${score}分`}
            </SealButton>
          ))}
          <SealButton
            className="battle-action battle-action--fold"
            variant="ghost"
            disabled={!isSelfTurn || !bidOptions.includes(0)}
            onClick={() => onBid(0)}
          >
            不叫
          </SealButton>
        </div>
      </div>
    );
  }

  if (game.phase === "rob") {
    return (
      <div className="battle-screen__action-stack">
        <div className="battle-screen__action-copy">
          <span>抢地主</span>
          <strong>{isSelfTurn ? "轮到你夺印定势。" : `${seatMeta[game.currentTurn]?.name ?? game.currentTurn} 正在决定。`}</strong>
        </div>
        <div className="battle-screen__bid-actions battle-screen__bid-actions--rob">
          <SealButton
            className="battle-action battle-action--pass"
            variant="ghost"
            disabled={!isSelfTurn || !robOptions.includes(false)}
            onClick={() => onRob(false)}
          >
            不抢
          </SealButton>
          <SealButton
            className="battle-action battle-action--play"
            disabled={!isSelfTurn || !robOptions.includes(true)}
            onClick={() => onRob(true)}
          >
            抢地主
          </SealButton>
        </div>
      </div>
    );
  }

  return (
    <div className="battle-screen__action-stack">
      <div className="battle-screen__action-copy">
        <span>出牌</span>
        <strong>
          {selectedIds.length
            ? `已选 ${selectedIds.length} 张 · ${selectedPattern ? summarizePattern(selectedPattern) : "未成牌"}`
            : hintLabel
              ? `当前提示档位：${hintLabel}`
              : canPass && !hints.length
                ? "当前无可压牌，可点提示校验后选择不出。"
              : "可手动拈牌，也可借提示定势。"}
        </strong>
      </div>
      <div className="battle-screen__play-actions">
        <SealButton className="battle-action battle-action--pass" variant="ghost" disabled={!canPass} onClick={onPass}>
          不出
        </SealButton>
        <div className="battle-screen__play-actions-stack">
          <SealButton variant="ghost" disabled={!canAskHint} onClick={onHint}>
            提示
          </SealButton>
          <SealButton
            variant="ghost"
            disabled={!isSelfTurn || (!selectedIds.length && !hintedIds.length)}
            onClick={onClearSelection}
          >
            收手
          </SealButton>
        </div>
        <SealButton className="battle-action battle-action--play" disabled={!canPlay} onClick={onPlay}>
          出牌
        </SealButton>
      </div>
    </div>
  );
}

function EffectLayer({ effect }) {
  if (!effect) return null;

  return (
    <div className={`battle-effect battle-effect--${effect.type}`} key={effect.key}>
      <div className="battle-effect__wash" />
      <div className="battle-effect__seal">{EFFECT_LABELS[effect.type] ?? "落牌"}</div>
      <div className="battle-effect__rings" />
      <span className="battle-effect__caption">
        {effect.type === "rocket"
          ? "双王并起，万籁皆碎。"
          : effect.type === "bomb"
            ? "墨雷炸裂，局势翻倍。"
            : effect.type === "landlord"
              ? "朱印落定，地主成势。"
              : effect.type === "rob"
                ? "争印夺势，锋芒再起。"
                : effect.type === "bid"
                  ? "先声定势。"
                  : effect.type === "hint"
                    ? "牌势已显。"
                    : "纸背落墨。"}
      </span>
    </div>
  );
}

function SettlementOverlay({ game, seatMeta }) {
  if (game.phase !== "finished" || !game.settlement) return null;

  const settlement = game.settlement;
  const victory = settlement.winner === "self";
  const springLabel = !settlement.spring
    ? "未成春天"
    : settlement.springType === "anti_spring"
      ? "反春"
      : "春天";
  const highlights = [
    {
      label: "胜方",
      value: settlement.landlordWin ? "地主" : "农民",
    },
    {
      label: "倍数",
      value: `x${settlement.finalMultiplier}`,
    },
    {
      label: "炸弹",
      value: `${settlement.bombCount}`,
    },
    {
      label: "春势",
      value: springLabel,
    },
  ];

  return (
    <div className={`battle-settlement ${victory ? "is-victory" : "is-defeat"}`}>
      <div className="battle-settlement__wash" />
      <div className="battle-settlement__seal">{victory ? "胜" : "败"}</div>
      <div className="battle-settlement__copy">
        <strong>{victory ? "胜局已定" : "败局已落"}</strong>
        <span>
          {settlement.landlordWin ? "地主胜" : "农民胜"} · x{settlement.finalMultiplier}
        </span>
        <em>
          地主：{seatMeta[settlement.landlord]?.name ?? settlement.landlord}
          {" · "}
          {!settlement.spring ? "未成春天" : settlement.springType === "anti_spring" ? "反春" : "春天"}
          {" · "}
          炸弹 {settlement.bombCount}
        </em>
        <div className="battle-settlement__meta">
          {highlights.map((item) => (
            <div key={item.label} className="battle-settlement__pill">
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>
        <div className="battle-settlement__rail">
          <span>胜负已判，战报即将入卷</span>
          <div className="battle-settlement__rail-track" />
        </div>
      </div>
    </div>
  );
}

function formatTimelineEntry(entry, seatMeta) {
  const actor = seatMeta[entry.playerId]?.name ?? entry.playerId ?? "局势";
  if (entry.type === "call") return `${actor}${entry.score === 0 ? "不叫" : `叫${entry.score}分`}`;
  if (entry.type === "rob") return `${actor}${entry.rob ? "抢地主" : "不抢"}`;
  if (entry.type === "landlord") return `${actor}执地主印`;
  if (entry.type === "play") return `${actor}出${entry.label}`;
  if (entry.type === "pass") return `${actor}选择不出`;
  if (entry.type === "settlement") return entry.label ?? "此局已分胜负";
  if (entry.type === "reset") return entry.text ?? "牌权回到上手";
  if (entry.type === "redeal") return entry.text ?? "无人叫分，重新洗牌。";
  return entry.text ?? actor;
}

function buildLedgerEntries(game, seatMeta) {
  if (game.phase === "call") {
    return game.callHistory
      .slice(-3)
      .map((entry) => formatTimelineEntry({ type: "call", ...entry }, seatMeta));
  }

  if (game.phase === "rob") {
    return [...game.callHistory.map((entry) => ({ type: "call", ...entry })), ...game.robHistory.map((entry) => ({ type: "rob", ...entry }))]
      .slice(-4)
      .map((entry) => formatTimelineEntry(entry, seatMeta));
  }

  const timeline = Array.isArray(game.timeline) ? game.timeline : [];
  const collected = [];

  for (let index = timeline.length - 1; index >= 0; index -= 1) {
    const entry = timeline[index];

    if (entry.type === "settlement") {
      collected.unshift(formatTimelineEntry(entry, seatMeta));
      break;
    }

    if (entry.type === "reset") {
      if (!collected.length) {
        collected.unshift(formatTimelineEntry(entry, seatMeta));
      }
      break;
    }

    if (entry.type === "landlord") {
      if (!collected.length) {
        collected.unshift(formatTimelineEntry(entry, seatMeta));
      }
      break;
    }

    if (entry.type === "play" || entry.type === "pass") {
      collected.unshift(formatTimelineEntry(entry, seatMeta));
      if (collected.length >= 4) break;
    }
  }

  return collected.slice(-4);
}

export function BattleScreen({
  theme,
  navigate,
  onLeaveBattle,
  battle,
  toggleSelect,
  playSelected,
  passTurn,
  onHint,
  onClearSelection,
  onBid,
  onRob,
}) {
  const game = battle.game;
  const seatMeta = battle.seatMeta;
  const handCards = game.players.self.handIds.map(getCard);
  const currentPatternCards = (game.currentPattern?.cardIds ?? []).map(getCard);
  const bottomCards = game.bottomIds.map(getCard);
  const selectedPattern = battle.selectedIds.length ? detectPattern(battle.selectedIds) : null;
  const impactPool = ["play", "bomb", "rocket"].includes(battle.effect?.type);
  const hintedSelection = battle.hintedIds.length > 0;
  const history = buildLedgerEntries(game, seatMeta);
  const phaseMeta = describePhase(game, seatMeta);
  const currentActor = seatMeta[game.currentTurn]?.name ?? game.currentTurn;
  const currentPatternOwner = game.currentPatternOwner ? seatMeta[game.currentPatternOwner]?.name ?? game.currentPatternOwner : "未起势";
  const selectionSummary = battle.selectedIds.length
    ? `${battle.selectedIds.map((cardId) => getCard(cardId)?.rank ?? cardId).join(" / ")} · ${
        selectedPattern ? summarizePattern(selectedPattern) : "未成牌"
      }`
    : "尚未拈牌";
  const appendixCopy =
    game.phase === "finished"
      ? "此处承接真实结算与浮层收尾，结果页会继续消费同一份战局数据。"
      : game.currentTurn === "self"
        ? "当前局内支持真实叫分、抢地主、提示轮巡、合法出牌、AI 推进与局内收尾表达。"
        : `${currentActor} 正在观势落牌，局势条与结算浮层会同步反映最新牌权。`;

  return (
    <BattleLayout
      theme={theme}
      topBar={
        <TopBar
          title="竹林斗局"
          left={<IconButton icon="back" label="返回客栈" onClick={onLeaveBattle ?? (() => navigate("room"))} />}
          right={<FeatureChip icon="timer" label="倍数" value={`x${game.multiplier}`} />}
        />
      }
    >
      <div className={`battle-screen battle-screen--phase-${game.phase}`}>
        <EffectLayer effect={battle.effect} />
        <SettlementOverlay game={game} seatMeta={seatMeta} />

        <div className="battle-screen__hero">
          <span>竹林斗局</span>
          <strong>{actorText(game, seatMeta)}</strong>
        </div>

        <div className="battle-screen__tempo">
          <article>
            <span>{phaseMeta.label}</span>
            <strong>{phaseMeta.title}</strong>
            <em>{phaseMeta.detail}</em>
          </article>
          <article>
            <span>牌权</span>
            <strong>{currentActor}</strong>
            <em>{game.phase === "play" ? `主导：${currentPatternOwner}` : "尚在定印"}</em>
          </article>
          <article>
            <span>底牌</span>
            <strong>{game.bottomIds.length ? `${game.bottomIds.length} 张` : "已并入"}</strong>
            <em>{game.landlord ? `地主：${seatMeta[game.landlord]?.name ?? game.landlord}` : "地主未定"}</em>
          </article>
        </div>

        <div className="battle-screen__top">
          <BattleSeat
            player={{
              name: seatMeta.left.name,
              avatar: seatMeta.left.avatar,
              count: game.players.left.handIds.length,
            }}
            align="left"
            isLandlord={game.landlord === "left"}
            isActive={game.currentTurn === "left"}
          />
          <BattleSeat
            player={{
              name: seatMeta.right.name,
              avatar: seatMeta.right.avatar,
              count: game.players.right.handIds.length,
            }}
            align="right"
            isLandlord={game.landlord === "right"}
            isActive={game.currentTurn === "right"}
          />
        </div>

        <div className="battle-screen__center">
          <div className="battle-screen__phase">
            <div className="battle-screen__phase-copy">
              <span>{game.phase === "play" ? "桌面局势" : game.phase === "rob" ? "争印" : game.phase === "finished" ? "结算" : "叫分"}</span>
              <strong>{promptText(game, seatMeta, battle.notice)}</strong>
            </div>

            <div className={`battle-screen__pool ${impactPool ? "is-impact" : ""}`}>
              <span className="battle-screen__owner">
                {game.currentPatternOwner ? seatMeta[game.currentPatternOwner]?.name ?? game.currentPatternOwner : "底牌未启"}
              </span>
              {currentPatternCards.length ? (
                <CardStrip cards={currentPatternCards} />
              ) : (
                <CardStrip cards={bottomCards} concealed={game.phase !== "play" || !game.landlord} />
              )}
            </div>
          </div>

          <div className="battle-screen__status">
            <FeatureChip icon="seal" label="地主" value={game.landlord ? seatMeta[game.landlord].name : "未定"} />
            <FeatureChip icon="cards" label="牌型" value={game.currentPattern ? summarizePattern(game.currentPattern) : "待出"} />
            <FeatureChip
              icon="coin"
              label="阶段"
              value={game.phase === "call" ? "叫分" : game.phase === "rob" ? "抢地主" : game.phase === "finished" ? "结算" : "出牌"}
            />
            <FeatureChip
              icon="timer"
              label="春天"
              value={!game.spring ? "未成" : game.springType === "anti_spring" ? "反春" : "春天"}
            />
          </div>

          {history.length ? (
            <div className="battle-screen__ledger">
              {history.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="battle-screen__self">
          <ActionBar
            game={game}
            seatMeta={seatMeta}
            selectedIds={battle.selectedIds}
            selectedPattern={selectedPattern}
            hintedIds={battle.hintedIds}
            hintLabel={battle.hintLabel}
            onBid={onBid}
            onRob={onRob}
            onHint={onHint}
            onClearSelection={onClearSelection}
            onPlay={playSelected}
            onPass={passTurn}
          />

          <div className="battle-self-banner">
            <div className="battle-self-banner__avatar">
              <img src={seatMeta.self.avatar} alt={seatMeta.self.name} />
            </div>
            <div className="battle-self-banner__body">
              <strong>{seatMeta.self.name}</strong>
              <span>{game.landlord === "self" ? "执地主印" : "守农门阵"}</span>
              <em>余牌 {game.players.self.handIds.length}</em>
            </div>
            <div className="battle-self-banner__seal">{game.landlord === "self" ? "地" : "守"}</div>
          </div>

          <div className={`battle-screen__selection ${hintedSelection ? "is-hinted" : ""}`}>
            <span>已选牌势</span>
            <strong>{battle.selectedIds.length}</strong>
            <em>{selectionSummary}</em>
          </div>

          <HandFan
            cards={handCards}
            selectedIds={battle.selectedIds}
            hintedIds={battle.hintedIds}
            preserveOrder
            onToggle={toggleSelect}
          />
        </div>

        <div className="battle-screen__appendix">
          <div className="battle-screen__appendix-copy">
            <span>局势注解</span>
            <p>{appendixCopy}</p>
          </div>
        </div>
      </div>
    </BattleLayout>
  );
}
