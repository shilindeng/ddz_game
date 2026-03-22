import React from "react";
import { bottomNavItems, imageLibrary, sortCardsForBattle, suitMeta } from "./data";

function playGlobalUiClick() {
  if (typeof window !== "undefined" && typeof window.__wuxiaPlayUiClick === "function") {
    window.__wuxiaPlayUiClick();
  }
}

const PIP_LAYOUTS = {
  2: [
    { x: 22, y: 22 },
    { x: 78, y: 78, rotate: 180 },
  ],
  3: [
    { x: 22, y: 20 },
    { x: 50, y: 50 },
    { x: 78, y: 80, rotate: 180 },
  ],
  4: [
    { x: 24, y: 20 },
    { x: 76, y: 20 },
    { x: 24, y: 80, rotate: 180 },
    { x: 76, y: 80, rotate: 180 },
  ],
  5: [
    { x: 24, y: 20 },
    { x: 76, y: 20 },
    { x: 50, y: 50 },
    { x: 24, y: 80, rotate: 180 },
    { x: 76, y: 80, rotate: 180 },
  ],
  6: [
    { x: 24, y: 18 },
    { x: 76, y: 18 },
    { x: 24, y: 50 },
    { x: 76, y: 50 },
    { x: 24, y: 82, rotate: 180 },
    { x: 76, y: 82, rotate: 180 },
  ],
  7: [
    { x: 24, y: 18 },
    { x: 76, y: 18 },
    { x: 50, y: 36 },
    { x: 24, y: 50 },
    { x: 76, y: 50 },
    { x: 24, y: 82, rotate: 180 },
    { x: 76, y: 82, rotate: 180 },
  ],
  8: [
    { x: 24, y: 18 },
    { x: 76, y: 18 },
    { x: 24, y: 38 },
    { x: 76, y: 38 },
    { x: 24, y: 62, rotate: 180 },
    { x: 76, y: 62, rotate: 180 },
    { x: 24, y: 82, rotate: 180 },
    { x: 76, y: 82, rotate: 180 },
  ],
  9: [
    { x: 24, y: 18 },
    { x: 76, y: 18 },
    { x: 24, y: 38 },
    { x: 76, y: 38 },
    { x: 50, y: 50 },
    { x: 24, y: 62, rotate: 180 },
    { x: 76, y: 62, rotate: 180 },
    { x: 24, y: 82, rotate: 180 },
    { x: 76, y: 82, rotate: 180 },
  ],
  10: [
    { x: 24, y: 18 },
    { x: 76, y: 18 },
    { x: 24, y: 34 },
    { x: 76, y: 34 },
    { x: 24, y: 50 },
    { x: 76, y: 50 },
    { x: 24, y: 66, rotate: 180 },
    { x: 76, y: 66, rotate: 180 },
    { x: 24, y: 82, rotate: 180 },
    { x: 76, y: 82, rotate: 180 },
  ],
};

export function cnCount(value) {
  const digits = ["零", "壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖"];
  return String(value)
    .split("")
    .map((char) => digits[Number(char)] ?? char)
    .join("");
}

export function InkIcon({ name, className = "", size = 20 }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };

  switch (name) {
    case "menu":
      return (
        <svg {...props}>
          <path d="M4 7h16" />
          <path d="M4 12h12" />
          <path d="M4 17h16" />
        </svg>
      );
    case "back":
      return (
        <svg {...props}>
          <path d="M15 5 8 12l7 7" />
          <path d="M8 12h12" />
        </svg>
      );
    case "settings":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 2.8v2.2" />
          <path d="M12 19v2.2" />
          <path d="m4.9 4.9 1.6 1.6" />
          <path d="m17.5 17.5 1.6 1.6" />
          <path d="M2.8 12H5" />
          <path d="M19 12h2.2" />
          <path d="m4.9 19.1 1.6-1.6" />
          <path d="m17.5 6.5 1.6-1.6" />
        </svg>
      );
    case "coin":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.2" />
          <circle cx="12" cy="12" r="2.2" />
        </svg>
      );
    case "dojo":
      return (
        <svg {...props}>
          <path d="M4 11.2 12 4l8 7.2" />
          <path d="M6 10.8V20h12v-9.2" />
          <path d="M10 20v-5h4v5" />
        </svg>
      );
    case "sword":
      return (
        <svg {...props}>
          <path d="M6 18 18 6" />
          <path d="M14.5 4.5h5v5" />
          <path d="M7.2 16.8 4 20" />
          <path d="M6.2 18.8 3 15.6" />
          <path d="M8.4 15.6 5.2 12.4" />
        </svg>
      );
    case "archive":
      return (
        <svg {...props}>
          <path d="M6 4h12" />
          <path d="M5 7h14" />
          <path d="M6 7v13" />
          <path d="M18 7v13" />
          <path d="M9 11h6" />
          <path d="M9 15h4" />
        </svg>
      );
    case "inn":
      return (
        <svg {...props}>
          <path d="M5 6h14v4H5z" />
          <path d="M7 10v10" />
          <path d="M17 10v10" />
          <path d="M4 20h16" />
          <path d="M10 14h4" />
        </svg>
      );
    case "profile":
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="3.2" />
          <path d="M5 20c1.8-3.6 4.3-5.4 7-5.4S17.2 16.4 19 20" />
        </svg>
      );
    case "seal":
      return (
        <svg {...props}>
          <rect x="5" y="5" width="14" height="14" />
          <path d="M9 9h6v6H9z" />
        </svg>
      );
    case "timer":
      return (
        <svg {...props}>
          <circle cx="12" cy="13" r="7" />
          <path d="M12 13V9.5" />
          <path d="M12 13l3 1.5" />
          <path d="M9 2h6" />
        </svg>
      );
    case "cards":
      return (
        <svg {...props}>
          <path d="M7 6h10v13H7z" />
          <path d="M4.5 9.2V5H13" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
}

export function SuitGlyph({ suit, className = "", size = 18, color }) {
  const meta = suitMeta[suit] ?? { glyph: "seal", color: "#ac1d1e" };
  const tone = color ?? meta.color;

  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: tone,
    strokeWidth: "1.6",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };

  switch (meta.glyph) {
    case "sword":
      return (
        <svg {...props}>
          <path d="M7 18 18 7" />
          <path d="M15.2 5.4H20v4.8" />
          <path d="M8 17l-2.4 2.4" />
          <path d="m7.6 19.2-3-3" />
          <path d="m9.6 15.2-3-3" />
        </svg>
      );
    case "lotus":
      return (
        <svg {...props}>
          <path d="M12 18c-1.2-2.2-1.4-4-.8-6 1 1 2 1.8 2.8 2.4" />
          <path d="M12 18c1.2-2.2 1.4-4 .8-6-1 1-2 1.8-2.8 2.4" />
          <path d="M12 18c-2.2-.8-3.8-2.1-4.8-4 1.3-.1 2.6.1 3.8.6" />
          <path d="M12 18c2.2-.8 3.8-2.1 4.8-4-1.3-.1-2.6.1-3.8.6" />
          <path d="M12 18v2" />
        </svg>
      );
    case "bamboo":
      return (
        <svg {...props}>
          <path d="M12 3v18" />
          <path d="M9.5 8h5" />
          <path d="M9.5 14h5" />
          <path d="m12 9.5 4-3" />
          <path d="m12 15 3.6 2.8" />
          <path d="m12 10.6-3.8-2.9" />
        </svg>
      );
    case "dart":
      return (
        <svg {...props}>
          <path d="m4 12 10-6 1.8 1.8 4.2-.6-.6 4.2 1.8 1.8-6 10-2-6.4Z" />
        </svg>
      );
    default:
      return <InkIcon name="seal" className={className} size={size} />;
  }
}

function SuitMark({ suit, className = "", size = "1rem" }) {
  const meta = suitMeta[suit] ?? { symbol: "?" };
  return (
    <span
      className={className}
      style={{ color: meta.color, fontSize: size, lineHeight: 1, fontWeight: 700 }}
      aria-hidden="true"
    >
      {meta.symbol}
    </span>
  );
}

export function PhoneStage({ theme, children }) {
  return (
    <div className="app-stage" style={{ ...theme.styleVars }}>
      <div className="phone-frame">{children}</div>
    </div>
  );
}

export function FallingLeaves({ variant = "default" }) {
  const presets =
    variant === "battle"
      ? [
          { left: "12%", delay: "0s", duration: "12s", scale: 1 },
          { left: "28%", delay: "1.2s", duration: "14s", scale: 0.9 },
          { left: "51%", delay: "2.1s", duration: "11s", scale: 0.8 },
          { left: "74%", delay: "0.7s", duration: "15s", scale: 1.1 },
          { left: "88%", delay: "3.4s", duration: "13s", scale: 0.85 },
        ]
      : [
          { left: "10%", delay: "0s", duration: "10s", scale: 1 },
          { left: "32%", delay: "2s", duration: "13s", scale: 0.9 },
          { left: "56%", delay: "1.4s", duration: "11s", scale: 0.85 },
          { left: "79%", delay: "3.1s", duration: "14s", scale: 1.05 },
        ];

  return (
    <div className={`leaf-overlay leaf-overlay--${variant}`} aria-hidden="true">
      {presets.map((leaf, index) => (
        <span
          key={`${variant}-${index}`}
          className="leaf-overlay__leaf"
          style={{
            left: leaf.left,
            animationDelay: leaf.delay,
            animationDuration: leaf.duration,
            transform: `scale(${leaf.scale})`,
          }}
        />
      ))}
    </div>
  );
}

export function InkBackdrop({ variant = "mountains" }) {
  const styles = {
    mountains: { image: imageLibrary.mountains, bamboo: true },
    settings: { image: imageLibrary.settingsMountains, bamboo: false },
    archive: { image: imageLibrary.roomLandscape, bamboo: true },
    battle: { image: imageLibrary.roomLandscape, bamboo: true },
    defeat: { image: imageLibrary.defeatTexture, bamboo: false },
    mist: { image: imageLibrary.roomLandscape, bamboo: false },
  };

  const current = styles[variant] ?? styles.mountains;

  return (
    <div className={`ink-backdrop ink-backdrop--${variant}`}>
      <div
        className="ink-backdrop__wash"
        style={{ backgroundImage: `url(${current.image})` }}
      />
      {current.bamboo ? (
        <div
          className="ink-backdrop__bamboo"
          style={{ backgroundImage: `url(${imageLibrary.bamboo})` }}
        />
      ) : null}
      <div className="ink-backdrop__fog" />
    </div>
  );
}

export function TopBar({ title, left, right, compact = false }) {
  return (
    <header className={`top-bar ${compact ? "top-bar--compact" : ""}`}>
      <div className="top-bar__side">{left}</div>
      <div className="top-bar__title">{title}</div>
      <div className="top-bar__side top-bar__side--right">{right}</div>
    </header>
  );
}

export function IconButton({ icon, label, onClick, className = "" }) {
  return (
    <button
      type="button"
      className={`icon-button ${className}`}
      onClick={() => {
        playGlobalUiClick();
        onClick?.();
      }}
      aria-label={label}
      title={label}
    >
      <InkIcon name={icon} size={20} />
    </button>
  );
}

export function BottomNav({ current, onNavigate }) {
  return (
    <nav className="bottom-nav">
      {bottomNavItems.map((item, index) => {
        const active = current === item.id && index !== 2;
        const emphasized = current === item.id && index === 1;

        return (
          <button
            key={`${item.label}-${index}`}
            type="button"
            className={`bottom-nav__item ${active ? "is-active" : ""} ${
              emphasized ? "is-emphasis" : ""
            }`}
            onClick={() => {
              playGlobalUiClick();
              onNavigate(item.id);
            }}
          >
            <InkIcon name={item.icon} size={20} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function SealButton({ children, onClick, variant = "primary", className = "", disabled = false }) {
  return (
    <button
      type="button"
      className={`seal-button seal-button--${variant} ${className}`}
      onClick={() => {
        if (disabled) return;
        playGlobalUiClick();
        onClick?.();
      }}
      disabled={disabled}
    >
      <span>{children}</span>
    </button>
  );
}

export function SectionHeading({ title, caption, stamp }) {
  return (
    <div className="section-heading">
      <div className="section-heading__mark" />
      <div className="section-heading__body">
        <h2>{title}</h2>
        {caption ? <p>{caption}</p> : null}
      </div>
      {stamp ? <div className="section-heading__stamp">{stamp}</div> : null}
    </div>
  );
}

export function PortraitBadge({ art, name, title, status, seal, active }) {
  return (
    <article className={`portrait-badge ${active ? "is-active" : ""}`}>
      <div className="portrait-badge__avatar">
        <img src={art} alt={name} />
      </div>
      <div className="portrait-badge__body">
        <strong>{name}</strong>
        <span>{title}</span>
        {status ? <em>{status}</em> : null}
      </div>
      {seal ? <div className="portrait-badge__seal">{seal}</div> : null}
    </article>
  );
}

export function ScrollChoice({ label, title, art, seal, onClick, floating = false }) {
  return (
    <button
      type="button"
      className={`scroll-choice ${floating ? "is-floating" : ""}`}
      onClick={() => {
        playGlobalUiClick();
        onClick?.();
      }}
    >
      <div className="scroll-choice__label">{label}</div>
      <div className="scroll-choice__rod scroll-choice__rod--top" />
      <div className="scroll-choice__paper">
        <h3>{title}</h3>
        <div className="scroll-choice__art">
          {typeof art === "string" ? <img src={art} alt={title} /> : art}
        </div>
        <div className="scroll-choice__seal">{seal}</div>
      </div>
      <div className="scroll-choice__rod scroll-choice__rod--bottom" />
    </button>
  );
}

export function CardBack() {
  return (
    <div className="playing-card__back">
      <div className="playing-card__back-ring" />
      <div className="playing-card__back-enso" />
      <div className="playing-card__back-seal">墨</div>
      <div className="playing-card__back-corners">
        <SuitGlyph suit="spades" size={14} />
        <SuitGlyph suit="hearts" size={14} />
        <SuitGlyph suit="clubs" size={14} />
        <SuitGlyph suit="diamonds" size={14} />
      </div>
    </div>
  );
}

function PipMatrix({ card }) {
  const pips = PIP_LAYOUTS[card.pipCount] ?? [];

  return (
    <div className="pip-matrix">
      {pips.map((pip, index) => (
        <div
          key={`${card.id}-${index}`}
          className="pip-matrix__item"
          style={{
            left: `${pip.x}%`,
            top: `${pip.y}%`,
            transform: `translate(-50%, -50%) rotate(${pip.rotate ?? 0}deg)`,
          }}
        >
          <SuitGlyph suit={card.suit} size={16} />
        </div>
      ))}
    </div>
  );
}

function ReadableFace({ card, mode }) {
  const suit = suitMeta[card.suit];
  const isJoker = card.suit === "joker";
  const centerLabel =
    card.rank === "JOKER"
      ? card.id === "joker-big"
        ? "大王"
        : "小王"
      : card.rank;

  return (
    <div className={`card-face card-face--readable card-face--${mode}`}>
      <div className="card-face__readable-wash" />
      <div className="card-face__readable-watermark">
        {isJoker ? "王" : suit.symbol}
      </div>
      <div className="card-face__readable-rank">{centerLabel}</div>
      {!isJoker ? (
        <div className="card-face__readable-suit">
          <SuitMark suit={card.suit} size={mode === "battle" ? "1rem" : "1.1rem"} />
          <span>{suit.plainName}</span>
        </div>
      ) : (
        <div className="card-face__readable-suit">
          <span>{card.id === "joker-big" ? "至尊牌" : "奇门牌"}</span>
        </div>
      )}
      {mode === "catalog" ? (
        <div className="card-face__readable-caption">{card.displayNameCn}</div>
      ) : null}
    </div>
  );
}

function TotemFace({ card, compact = false }) {
  const image = card.art.key ? imageLibrary[card.art.key] : null;

  return (
    <div className="card-face card-face--totem">
      <div className="card-face__mist" />
      {image ? (
        <img className="card-face__totem-image" src={image} alt={card.displayNameCn} />
      ) : (
        <div className="card-face__totem-symbol">
          <SuitGlyph suit={card.suit} size={84} />
        </div>
      )}
      {!compact ? <div className="card-face__title-chip">{card.displayNameCn}</div> : null}
    </div>
  );
}

function CourtFace({ card, compact = false }) {
  if (card.art.kind === "image") {
    return (
      <div className="card-face card-face--court">
        <img className="card-face__portrait" src={imageLibrary[card.art.key]} alt={card.displayNameCn} />
        <div className="card-face__ink" />
        {compact ? (
          <div className="card-face__seal is-float">{card.seal}</div>
        ) : (
          <div className="card-face__footer">
            <div>
              <strong>{card.displayNameCn}</strong>
              <span>{card.story}</span>
            </div>
            <div className="card-face__seal">{card.seal}</div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="card-face card-face--symbolic">
      <div className={`card-face__swirl card-face__swirl--${card.art.ink}`} />
      <div className="card-face__symbol-core">
        <SuitGlyph suit={card.suit} size={64} />
      </div>
      {compact ? (
        <div className="card-face__seal is-float">{card.seal}</div>
      ) : (
        <div className="card-face__footer">
          <div>
            <strong>{card.displayNameCn}</strong>
            <span>{card.story}</span>
          </div>
          <div className="card-face__seal">{card.seal}</div>
        </div>
      )}
    </div>
  );
}

function JokerFace({ card, compact = false }) {
  return (
    <div className="card-face card-face--joker">
      <img className="card-face__portrait" src={imageLibrary[card.art.key]} alt={card.displayNameCn} />
      {!compact ? (
        <div className="card-face__hero-title">
          <small>WUXIA</small>
          <strong>{card.displayNameCn}</strong>
        </div>
      ) : null}
      <div className={`card-face__seal ${compact ? "is-float" : "is-large"}`}>{card.seal}</div>
    </div>
  );
}

export function PlayingCard({
  card,
  mode = "gallery",
  selected = false,
  hinted = false,
  concealed = false,
  onClick,
}) {
  const isBattle = mode === "battle";
  const isCompactMode = mode === "battle" || mode === "catalog";
  const useReadableFace = isCompactMode && card?.role === "pip" && card?.rank !== "A";
  const useStandardBattleCorner = isBattle || useReadableFace;
  const isBattleArtCard = isBattle && !useReadableFace;
  const compactFace = isCompactMode;
  const suit = suitMeta[card?.suit];
  const accent = card?.accent ?? suit?.color ?? "var(--cinnabar)";
  const cornerRank =
    isBattle && card?.suit === "joker" ? (card.id === "joker-big" ? "大" : "小") : card?.rank;

  return (
    <button
      type="button"
      className={`playing-card ${
        isBattle ? "playing-card--battle" : "playing-card--gallery"
      } ${isBattleArtCard ? "playing-card--battle-art" : ""} ${selected ? "is-selected" : ""} ${
        hinted ? "is-hinted" : ""
      } ${concealed ? "is-concealed" : ""}`}
      style={{ "--card-accent": accent }}
      onClick={onClick}
    >
      {concealed || !card ? (
        <CardBack />
      ) : (
        <>
          <div className="playing-card__paper" />
          <div className="playing-card__corner playing-card__corner--top">
            <span>{cornerRank}</span>
            {card.suit !== "joker" ? (
              useStandardBattleCorner ? (
                <SuitMark suit={card.suit} size={isBattleArtCard ? "0.82rem" : "0.92rem"} />
              ) : (
                <SuitGlyph suit={card.suit} size={14} />
              )
            ) : null}
          </div>
          <div className="playing-card__corner playing-card__corner--bottom">
            <span>{cornerRank}</span>
            {card.suit !== "joker" ? (
              useStandardBattleCorner ? (
                <SuitMark suit={card.suit} size={isBattleArtCard ? "0.82rem" : "0.92rem"} />
              ) : (
                <SuitGlyph suit={card.suit} size={14} />
              )
            ) : null}
          </div>
          {useReadableFace ? (
            <ReadableFace card={card} mode={mode} />
          ) : (
            <>
              {card.faceMode === "pip" ? <PipMatrix card={card} /> : null}
              {card.faceMode === "totem" ? <TotemFace card={card} compact={compactFace} /> : null}
              {card.faceMode === "court" ? <CourtFace card={card} compact={compactFace} /> : null}
              {card.faceMode === "joker" ? <JokerFace card={card} compact={compactFace} /> : null}
            </>
          )}
          {!isBattle ? (
            <div className="playing-card__meta">
              <strong>{card.displayNameCn}</strong>
            </div>
          ) : null}
        </>
      )}
    </button>
  );
}

export function HandFan({ cards, selectedIds, hintedIds = [], onToggle, preserveOrder = false }) {
  const sortedCards = preserveOrder ? cards : sortCardsForBattle(cards);
  const breakIndex = Math.ceil(sortedCards.length / 2);
  const rows = [sortedCards.slice(0, breakIndex), sortedCards.slice(breakIndex)];

  return (
    <div className="hand-fan hand-fan--rack">
      {rows.map((row, rowIndex) => (
        <div key={`row-${rowIndex}`} className="hand-fan__row">
          {row.map((card, index) => {
            const selected = selectedIds.includes(card.id);
            const hinted = hintedIds.includes(card.id);
            return (
              <div
                key={card.id}
                className={`hand-fan__item hand-fan__item--rack ${selected ? "is-selected" : ""} ${
                  hinted ? "is-hinted" : ""
                }`}
                style={{ zIndex: row.length - index }}
              >
                <PlayingCard
                  card={card}
                  mode="battle"
                  selected={selected}
                  hinted={hinted}
                  onClick={() => onToggle(card.id)}
                />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function CardStrip({ cards, concealed = false }) {
  return (
    <div className="card-strip">
      {cards.map((card, index) => (
        <PlayingCard
          key={concealed ? `${index}-concealed` : card.id}
          card={card}
          concealed={concealed}
          mode="battle"
        />
      ))}
    </div>
  );
}

export function BattleSeat({ player, isLandlord, isActive, align = "left" }) {
  return (
    <div className={`battle-seat battle-seat--${align} ${isActive ? "is-active" : ""}`}>
      <div className="battle-seat__avatar">
        <img src={player.avatar} alt={player.name} />
      </div>
      <div className="battle-seat__info">
        <strong>{player.name}</strong>
        <span>余牌 {cnCount(player.count)}</span>
      </div>
      {isLandlord ? <div className="battle-seat__seal">地主</div> : null}
    </div>
  );
}

export function FeatureChip({ icon, label, value }) {
  return (
    <div className="feature-chip">
      <InkIcon name={icon} size={16} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
