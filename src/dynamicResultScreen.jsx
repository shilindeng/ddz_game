import React, { useEffect } from "react";
import { imageLibrary } from "./data";
import {
  FallingLeaves,
  IconButton,
  InkBackdrop,
  PhoneStage,
  SealButton,
  TopBar,
} from "./components";

function ResultLayout({ theme, backdrop, topBar, children }) {
  return (
    <PhoneStage theme={theme}>
      <div className="screen-root">
        <InkBackdrop variant={backdrop} />
        <FallingLeaves variant="battle" />
        {topBar}
        <main className="screen-scroll">{children}</main>
      </div>
    </PhoneStage>
  );
}

function buildRows(settlement, battle) {
  if (!settlement) return [];
  return [
    { label: "最终倍数", value: `x${settlement.finalMultiplier}`, emphasis: true },
    { label: "叫分倍率", value: `x${settlement.bidMultiplier}` },
    { label: "炸弹数", value: String(settlement.bombCount) },
    {
      label: "春天",
      value: !settlement.spring ? "未成" : settlement.springType === "anti_spring" ? "反春" : "春天",
    },
    {
      label: "胜负归属",
      value: settlement.landlordWin ? "地主胜" : "农民胜",
    },
    {
      label: "地主",
      value: battle?.seatMeta?.[settlement.landlord]?.name ?? settlement.landlord,
    },
  ];
}

function formatFinishedAt(timestamp) {
  if (!timestamp) return "未记时";
  try {
    return new Date(timestamp).toLocaleString("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "未记时";
  }
}

export function DynamicResultScreen({ theme, navigate, battle, kind, onRestart }) {
  const settlement = battle?.game?.settlement ?? battle?.lastSettlement ?? null;
  const expectedKind = settlement ? (settlement.winner === "self" ? "victory" : "defeat") : null;

  useEffect(() => {
    if (settlement && kind && expectedKind && kind !== expectedKind) {
      navigate(expectedKind);
    }
  }, [expectedKind, kind, navigate, settlement]);

  if (settlement && kind && expectedKind && kind !== expectedKind) {
    return null;
  }

  const hasSettlement = Boolean(settlement);
  const victory = hasSettlement ? settlement.winner === "self" : null;
  const tone = hasSettlement ? (victory ? "victory" : "defeat") : "neutral";
  const title =
    tone === "victory" ? "胜局已定" : tone === "defeat" ? "败局已落" : "暂无最近战局";
  const caption = hasSettlement
    ? settlement.spring
      ? settlement.springType === "anti_spring"
        ? "反春翻局，纸背尽寒。"
        : "春天成势，一卷封喉。"
      : settlement.landlordWin
        ? "地主稳住牌权，局势已收。"
        : "农门合围，逼退地主。"
    : "当前没有可回看的结算记录，返回客栈后可重新启卷开局。";
  const rows = buildRows(settlement, battle);
  const ribbonItems = hasSettlement
    ? [
        `地主：${battle?.seatMeta?.[settlement.landlord]?.name ?? settlement.landlord}`,
        settlement.landlordWin ? "地主一方取胜" : "农民一方取胜",
        `结算时间 ${formatFinishedAt(settlement.finishedAt)}`,
      ]
    : [];
  const closingNote = hasSettlement
    ? settlement.spring
      ? settlement.springType === "anti_spring"
        ? "反春逆转，纸背仍带寒意。"
        : "春势已成，这一卷收得干净利落。"
      : settlement.bombCount
        ? `本局共起 ${settlement.bombCount} 次重击，牌势起落皆有痕。`
        : "此局无炸，胜负更多取决于叫分与牌权调度。"
    : "下一局会继续复用真实规则流与结算落款，不会回退成占位假数据。";

  return (
    <ResultLayout
      theme={theme}
      backdrop={tone === "defeat" ? "defeat" : "mountains"}
      topBar={
        <TopBar
          title="墨魂战纪"
          left={<IconButton icon="back" label="回到客栈" onClick={() => navigate("room")} />}
          right={<div className="top-bar__seal-badge">{tone === "neutral" ? "卷" : tone === "victory" ? "胜" : "败"}</div>}
        />
      }
    >
      <div className={`result-screen ${tone === "victory" ? "is-victory" : tone === "defeat" ? "is-defeat" : "is-neutral"}`}>
        {tone === "defeat" ? <img className="result-screen__broken" src={imageLibrary.brokenBamboo} alt="断竹" /> : null}

        <div className="result-screen__hero">
          <div className="result-screen__flare" aria-hidden="true" />
          <div className={`result-screen__seal ${tone === "victory" ? "is-victory" : tone === "defeat" ? "is-defeat" : "is-neutral"}`}>
            {tone === "neutral" ? "卷" : tone === "victory" ? "胜" : "败"}
          </div>
          <h2>{title}</h2>
          <p className="result-screen__caption">{caption}</p>
          {ribbonItems.length ? (
            <div className="result-screen__ribbon">
              {ribbonItems.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          ) : null}
        </div>

        {hasSettlement ? (
          <div className="result-board">
            {rows.map((row) => (
              <article key={row.label} className={row.emphasis ? "is-emphasis" : ""}>
                <span>{row.label}</span>
                <strong>{row.value}</strong>
              </article>
            ))}
          </div>
        ) : (
          <div className="result-empty">
            <span>无结算记录</span>
            <p>当前只展示真实结算或中性空态，不再使用任何假数据占位。</p>
          </div>
        )}

        <div className="result-actions">
          <SealButton onClick={() => (onRestart ? onRestart() : navigate("match"))}>
            {hasSettlement ? "再战一局" : "启卷开局"}
          </SealButton>
          <SealButton variant="ghost" onClick={() => navigate("room")}>
            回到客栈
          </SealButton>
        </div>

        <div className="result-screen__closing">
          <span>局后批注</span>
          <p>{closingNote}</p>
        </div>

        {hasSettlement ? (
          <div className="result-empty result-empty--meta">
            <span>局后落款</span>
            <p>
              结算时间：{formatFinishedAt(settlement.finishedAt)}
              {" · "}
              已接入真实倍率、炸弹与春天结算。
            </p>
          </div>
        ) : null}
      </div>
    </ResultLayout>
  );
}
