import React, { useEffect, useState } from "react";
import {
  archiveManuals,
  galleryFeaturedIds,
  getCard,
  imageLibrary,
  profileAvatars,
  roomRules,
  roomSeats,
  settingsGroups,
  suitMeta,
  wuxiaDeck,
} from "./data";
import {
  BottomNav,
  FallingLeaves,
  IconButton,
  InkBackdrop,
  InkIcon,
  PhoneStage,
  PlayingCard,
  PortraitBadge,
  ScrollChoice,
  SealButton,
  SectionHeading,
  TopBar,
} from "./components";

function playUiClick() {
  if (typeof window !== "undefined" && typeof window.__wuxiaPlayUiClick === "function") {
    window.__wuxiaPlayUiClick();
  }
}

function ScreenLayout({
  theme,
  backdrop = "mountains",
  leaves = "default",
  topBar,
  bottomNav,
  className = "",
  children,
}) {
  return (
    <PhoneStage theme={theme}>
      <div className={`screen-root ${className}`}>
        <InkBackdrop variant={backdrop} />
        <FallingLeaves variant={leaves} />
        {topBar}
        <main className="screen-scroll">{children}</main>
        {bottomNav}
      </div>
    </PhoneStage>
  );
}

function MenuLinkCard({ icon, title, caption, onClick }) {
  return (
    <button
      type="button"
      className="menu-link-card"
      onClick={() => {
        playUiClick();
        onClick?.();
      }}
    >
      <div className="menu-link-card__icon">
        <InkIcon name={icon} size={18} />
      </div>
      <strong>{title}</strong>
      <span>{caption}</span>
    </button>
  );
}

function AudioPreviewButton({ children, onClick, tone = "paper" }) {
  return (
    <button
      type="button"
      className={`audio-preview__button audio-preview__button--${tone}`}
      onClick={() => {
        playUiClick();
        onClick?.();
      }}
    >
      {children}
    </button>
  );
}

export function LoginScreen({ theme, navigate }) {
  const visibleCards = [];
  const mode = "gallery";

  return (
    <ScreenLayout theme={theme} backdrop="mountains" className="screen-root--login">
      <div className="login-screen">
        <div className="login-screen__brand">
          <div className="login-screen__title-group">
            <h1>墨魂牌局</h1>
            <div className="login-screen__seal">墨</div>
            <div className="archive-hero__meta">
              <span>{`当前 ${visibleCards.length} 张`}</span>
              <span>{mode === "gallery" ? "图鉴阅览" : "对局视图"}</span>
            </div>
          </div>
          <p>一卷入江湖，落子定乾坤。</p>
        </div>

        <button type="button" className="login-sword" onClick={() => navigate("mode")}>
          <span className="login-sword__blade" />
          <span className="login-sword__text">入江湖</span>
          <span className="login-sword__ribbon" />
        </button>

        <button type="button" className="ghost-vertical-link" onClick={() => navigate("mode")}>
          访客启卷
        </button>
      </div>
    </ScreenLayout>
  );
}

export function ModeScreen({ theme, navigate }) {
  const header = (
    <TopBar
      title={
        <div className="bar-title bar-title--user">
          <div className="bar-title__portrait">
            <img src={imageLibrary.wanderingBlade} alt="浪子剑" />
          </div>
          <span>浪子剑</span>
        </div>
      }
      left={<IconButton icon="profile" label="打开卷宗" onClick={() => navigate("profile")} />}
      right={<IconButton icon="settings" label="门派设置" onClick={() => navigate("settings")} />}
      compact
    />
  );

  return (
    <ScreenLayout
      theme={theme}
      backdrop="mountains"
      topBar={header}
      bottomNav={<BottomNav current="mode" onNavigate={navigate} />}
    >
      <div className="mode-screen">
        <div className="room-screen__hero-note mode-screen__intro">
          <span>江湖总览</span>
          <p>此处收拢对局、牌谱、藏经与卷宗四路去向，所有菜单从这里归并同一套交互流程。</p>
        </div>

        <div className="mode-screen__scrolls">
          <ScrollChoice
            label="多人对战"
            title="竹林论剑"
            art={<img src={imageLibrary.spadesAce} alt="竹林论剑" />}
            seal="剑"
            floating
            onClick={() => navigate("room")}
          />
          <ScrollChoice
            label="静修演武"
            title="禅心静修"
            art={
              <div className="enso-choice-art">
                <div className="enso-choice-art__circle" />
                <div className="enso-choice-art__cup" />
              </div>
            }
            seal="禅"
            floating
            onClick={() => navigate("room")}
          />
        </div>

        <div className="mode-screen__nav-grid">
          <MenuLinkCard icon="inn" title="客栈排局" caption="进入房间，承接开局、续局与战报。" onClick={() => navigate("room")} />
          <MenuLinkCard icon="archive" title="藏经阁" caption="总览秘籍货架，并进入牌谱卷册。" onClick={() => navigate("archive")} />
          <MenuLinkCard icon="profile" title="静修卷宗" caption="查看角色卷宗、战绩摘要与藏品。" onClick={() => navigate("profile")} />
          <MenuLinkCard icon="settings" title="门派设置" caption="调节音律、动效与退出江湖。" onClick={() => navigate("settings")} />
        </div>
      </div>
    </ScreenLayout>
  );
}

export function RoomLobbyScreen({ theme, navigate, battle, onStartMatch, onViewResult }) {
  const featured = galleryFeaturedIds.slice(0, 4).map(getCard);
  const canResumeBattle = Boolean(battle?.dirty && battle?.game?.phase && battle.game.phase !== "finished");
  const canViewResult = Boolean(battle?.lastSettlement) && !canResumeBattle;

  return (
    <ScreenLayout
      theme={theme}
      backdrop="archive"
      leaves="battle"
      topBar={
        <TopBar
          title="客栈排局"
          left={<IconButton icon="back" label="返回道场" onClick={() => navigate("mode")} />}
          right={<IconButton icon="profile" label="前往静修卷宗" onClick={() => navigate("profile")} />}
        />
      }
      bottomNav={<BottomNav current="room" onNavigate={navigate} />}
    >
      <div className="room-screen">
        <SectionHeading title="江湖同席" caption="卷轴排座、印章就绪，开局前的客栈大厅。" stamp="局" />

        <div className="room-screen__hero-note">
          <span>同席录</span>
          <p>
            {canResumeBattle
              ? "上一局的牌势仍压在桌上。可续写旧局，也可重新启卷开局。"
              : canViewResult
                ? "上一局已经封卷落定。可先翻看战报，再决定是否重新启卷。"
                : "座次、印章与封牌都已就绪，开局前的客栈大厅仍留着墨气。"}
          </p>
        </div>

        <div className="room-screen__seats">
          {roomSeats.map((seat) => (
            <PortraitBadge
              key={seat.id}
              art={seat.avatar}
              name={seat.name}
              title={seat.title}
              status={seat.status}
              active={seat.ready}
              seal={seat.ready ? "备" : "候"}
            />
          ))}
        </div>

        <div className="room-table">
          <div className="room-table__caption">
            <span>桌面陈列</span>
            <strong>论剑桌案</strong>
          </div>
          <div className="room-table__surface">
            <div className="room-table__mark">论剑局</div>
            <div className="room-table__cards">
              {featured.map((card) => (
                <PlayingCard key={card.id} card={card} mode="battle" />
              ))}
            </div>
          </div>
        </div>

        <div className="room-panel room-panel--theme">
          <SectionHeading title="牌库主题" caption="当前启用武侠墨谱，其他门派主题仅预留架构。" stamp="牌" />
          <div className="theme-preview">
            <div className="theme-preview__tag">武侠墨谱</div>
            <div className="theme-preview__cards">
              <PlayingCard card={getCard("spades-j")} />
              <PlayingCard card={getCard("hearts-q")} />
            </div>
            <div className="theme-preview__locked">
              <span>次主题预留</span>
              <em>未开放</em>
            </div>
          </div>
        </div>

        <div className="room-panel room-panel--rules">
          <SectionHeading title="局内规矩" caption="当前为单机卷局，不接入联网牌桌，也不混入伪功能入口。" stamp="规" />
          <ul className="rule-list">
            {roomRules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>

        <div className="room-actions">
          {canResumeBattle ? (
            <>
              <SealButton variant="ghost" onClick={() => navigate("battle")}>
                继续对局
              </SealButton>
              <SealButton onClick={onStartMatch}>重新开局</SealButton>
            </>
          ) : canViewResult ? (
            <>
              <SealButton variant="ghost" onClick={onViewResult ?? (() => navigate("victory"))}>
                查看战报
              </SealButton>
              <SealButton onClick={onStartMatch}>重新开局</SealButton>
            </>
          ) : (
            <>
              <SealButton variant="ghost" onClick={() => navigate("archive")}>
                查看牌谱
              </SealButton>
              <SealButton onClick={onStartMatch}>启卷开局</SealButton>
            </>
          )}
        </div>
      </div>
    </ScreenLayout>
  );
}

export function MatchmakingScreen({ theme, navigate }) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      navigate("battle");
    }, 2400);

    return () => window.clearTimeout(timer);
  }, [navigate]);

  return (
    <ScreenLayout
      theme={theme}
      backdrop="mist"
      topBar={
        <TopBar
          title="飞鸽传书"
          left={<IconButton icon="back" label="返回客栈" onClick={() => navigate("room")} />}
          right={<div className="top-bar__seal-badge">候</div>}
        />
      }
    >
      <div className="match-screen">
        <div className="match-screen__enso">
          <div className="match-screen__ring" />
          <div className="match-screen__inner" />
          <div className="match-screen__seal">待</div>
          <p>寻觅中</p>
        </div>
        <div className="match-screen__copy">
          <strong>正在飞鸽传书</strong>
          <span>竹林局即将成席，请静候同道入座。</span>
        </div>
      </div>
    </ScreenLayout>
  );
}

export function ProfileScreen({ theme, navigate }) {
  return (
    <ScreenLayout
      theme={theme}
      backdrop="mountains"
      topBar={
        <TopBar
          title="静修卷宗"
          left={<IconButton icon="back" label="返回道场" onClick={() => navigate("mode")} />}
          right={<IconButton icon="settings" label="门派设置" onClick={() => navigate("settings")} />}
        />
      }
      bottomNav={<BottomNav current="profile" onNavigate={navigate} />}
    >
      <div className="profile-screen">
        <div className="profile-screen__hero">
          <div className="profile-screen__portrait">
            <img src={imageLibrary.profileMaster} alt="浪子剑" />
          </div>
          <div className="profile-screen__stamp">宗师</div>
          <h2>浪子剑</h2>
          <p>墨道宗师</p>
        </div>

        <div className="profile-stats">
          <article>
            <span>胜率</span>
            <strong>陆拾捌%</strong>
            <em>68%</em>
          </article>
          <article>
            <span>场次</span>
            <strong>壹零贰肆</strong>
            <em>1024</em>
          </article>
        </div>

        <div className="profile-panel">
          <SectionHeading title="卷宗去向" caption="个人设置与藏经入口统一从卷宗页分发。" stamp="行" />
          <div className="settings-action-group">
            <SealButton variant="ghost" onClick={() => navigate("archive")}>
              前往藏经阁
            </SealButton>
            <SealButton onClick={() => navigate("settings")}>门派设置</SealButton>
          </div>
        </div>

        <div className="profile-panel">
          <SectionHeading title="武学造诣" caption="局内技法与身法摘要。" stamp="艺" />
          <div className="profile-techniques">
            <div className="profile-technique">
              <strong>凌波微步</strong>
              <span>迷雾中如影随形，步法变幻莫测。</span>
            </div>
            <div className="profile-technique">
              <strong>铁砂掌</strong>
              <span>力透纸背，碎石断金。</span>
            </div>
          </div>
        </div>

        <div className="profile-panel">
          <SectionHeading title="可解锁头像" caption="卷宗收纳的可替换肖像。" stamp="藏" />
          <div className="profile-avatars">
            {profileAvatars.map((avatar) => (
              <article key={avatar.id}>
                <div>
                  <img src={avatar.art} alt={avatar.name} />
                </div>
                <span>{avatar.name}</span>
              </article>
            ))}
          </div>
        </div>
      </div>
    </ScreenLayout>
  );
}

export function ArchiveHubScreen({ theme, navigate }) {
  const leadCards = galleryFeaturedIds.slice(0, 3).map(getCard);
  const visibleCards = leadCards;
  const mode = "gallery";

  return (
    <ScreenLayout
      theme={theme}
      backdrop="archive"
      leaves="battle"
      topBar={
        <TopBar
          title="藏经阁"
          left={<IconButton icon="back" label="返回道场" onClick={() => navigate("mode")} />}
          right={
            <div className="bar-coins">
              <span>12,500</span>
              <InkIcon name="coin" size={16} />
            </div>
          }
        />
      }
      bottomNav={<BottomNav current="archive" onNavigate={navigate} />}
    >
      <div className="archive-screen archive-screen--hub">
        <div className="archive-hero">
          <div className="archive-hero__copy">
            <span>卷册提要</span>
            <p>此处总览秘籍与牌谱两条脉络。先阅卷册，再入武库牌谱，研究出牌节奏与牌面识读。</p>
            <div className="archive-hero__meta">
              <span>{`秘册 ${archiveManuals.length}`}</span>
              <span>{`牌谱 ${wuxiaDeck.cards.length}`}</span>
            </div>
            <div className="archive-hero__meta">
              <span>{`卷组 ${leadCards.length}`}</span>
              <span>引导入谱</span>
            </div>
            <div className="archive-hero__meta">
              <span>{`当前 ${visibleCards.length} 张`}</span>
              <span>{mode === "gallery" ? "图鉴阅览" : "对局视图"}</span>
            </div>
            <div className="archive-hero__meta">
              <span>{`当前 ${visibleCards.length} 张`}</span>
              <span>{mode === "gallery" ? "图鉴阅览" : "对局视图"}</span>
            </div>
          </div>
          <div className="archive-hero__spread">
            {leadCards.map((card, index) => (
              <div
                key={`lead-${card.id}`}
                className={`archive-hero__spread-card ${index === 1 ? "is-offset" : ""}`}
              >
                <PlayingCard card={card} mode="catalog" />
              </div>
            ))}
          </div>
        </div>

        <div className="archive-tools archive-entry">
          <SectionHeading title="牌谱入口" caption="进入武库牌谱，可按花色、图鉴与对局视图翻阅当前卷册。" stamp="谱" />
          <div className="archive-entry__content">
            <div className="archive-entry__cards">
              {leadCards.slice(0, 2).map((card) => (
                <PlayingCard key={`entry-${card.id}`} card={card} mode="catalog" />
              ))}
            </div>
            <div className="archive-entry__body">
              <strong>武库牌谱</strong>
              <p>查看完整牌面、花色筛选、图鉴陈列与对局视图下的识读效果。</p>
              <SealButton onClick={() => navigate("cards")}>进入牌谱</SealButton>
            </div>
          </div>
        </div>

        <SectionHeading title="秘籍货架" caption="秘籍先做总览陈列，不制造伪购买或伪修习跳转。" stamp="卷" />
        <div className="manual-strip">
          {archiveManuals.map((manual) => (
            <article key={manual.id} className="manual-card">
              <img src={manual.art} alt={manual.title} />
              <div className="manual-card__body">
                <strong>{manual.title}</strong>
                <span>{manual.subtitle}</span>
                <SealButton variant="ghost" disabled>
                  待修习
                </SealButton>
              </div>
            </article>
          ))}
        </div>
      </div>
    </ScreenLayout>
  );
}

export function CardLibraryScreen({ theme, navigate }) {
  const [filter, setFilter] = useState("all");
  const [mode, setMode] = useState("gallery");

  const visibleCards = wuxiaDeck.cards.filter((card) => {
    if (filter === "all") return true;
    if (filter === "joker") return card.suit === "joker";
    return card.suit === filter;
  });
  const leadCards = (filter === "all" ? galleryFeaturedIds.map(getCard) : visibleCards).slice(0, 2);

  return (
    <ScreenLayout
      theme={theme}
      backdrop="archive"
      leaves="battle"
      topBar={
        <TopBar
          title="武库牌谱"
          left={<IconButton icon="back" label="返回藏经阁" onClick={() => navigate("archive")} />}
          right={
            <div className="bar-coins">
              <span>12,500</span>
              <InkIcon name="coin" size={16} />
            </div>
          }
        />
      }
      bottomNav={<BottomNav current="cards" onNavigate={navigate} />}
    >
      <div className="archive-screen archive-screen--cards">
        <div className="archive-hero">
          <div className="archive-hero__copy">
            <span>卷册提要</span>
            <p>按花色筛查、按图谱阅览，也可切到对局视图查看当前牌面在实战界面中的识读与排序效果。</p>
          </div>
          <div className="archive-hero__spread">
            {leadCards.map((card, index) => (
              <div
                key={`lead-${card.id}`}
                className={`archive-hero__spread-card ${index === 1 ? "is-offset" : ""}`}
              >
                <PlayingCard card={card} mode="catalog" />
              </div>
            ))}
          </div>
        </div>

        <div className="archive-tools">
          <SectionHeading title="牌谱编目" caption="以牌值、门派与对局视图整理当前卷册，供你研习出牌节奏。" stamp="谱" />
          <div className="archive-filters">
            {["all", "spades", "hearts", "clubs", "diamonds", "joker"].map((item) => (
              <button
                key={item}
                type="button"
                className={filter === item ? "is-active" : ""}
                onClick={() => setFilter(item)}
              >
                {item === "all" ? "全部" : item === "joker" ? "大小王" : suitMeta[item].labelCn}
              </button>
            ))}
          </div>
          <div className="archive-modes">
            <button
              type="button"
              className={mode === "gallery" ? "is-active" : ""}
              onClick={() => setMode("gallery")}
            >
              图鉴
            </button>
            <button
              type="button"
              className={mode === "battle" ? "is-active" : ""}
              onClick={() => setMode("battle")}
            >
              对局
            </button>
          </div>
        </div>

        <div className={`archive-grid archive-grid--${mode}`}>
          {visibleCards.map((card) => (
            <PlayingCard key={card.id} card={card} mode={mode === "gallery" ? "catalog" : "battle"} />
          ))}
        </div>
      </div>
    </ScreenLayout>
  );
}

export function SettingsScreen({
  theme,
  navigate,
  settings = {
    musicVolume: settingsGroups[0].fields[0].value / 100,
    sfxVolume: settingsGroups[0].fields[1].value / 100,
    voiceVolume: 0.92,
    inkShader: true,
    driftMotion: false,
  },
  onPatchSettings,
  onPreviewBgm,
  onPreviewCue,
  onRestoreAudio,
  onExitToLogin,
}) {
  const music = Math.round((settings.musicVolume ?? 0.8) * 100);
  const sfx = Math.round((settings.sfxVolume ?? 0.6) * 100);
  const voice = Math.round((settings.voiceVolume ?? 0.92) * 100);
  const inkShader = settings.inkShader ?? true;
  const driftMotion = settings.driftMotion ?? false;

  function patch(next) {
    if (onPatchSettings) {
      onPatchSettings(next);
    }
  }

  return (
    <ScreenLayout
      theme={theme}
      backdrop="settings"
      topBar={
        <TopBar
          title="门派设置"
          left={<IconButton icon="back" label="返回卷宗" onClick={() => navigate("profile")} />}
          right={<div className="top-bar__seal-badge">设</div>}
        />
      }
    >
      <div className="settings-screen">
        <div className="scroll-panel">
          <SectionHeading title="音律调节" caption="调节背景琴音、落牌特效与语音播报的强弱。" stamp="音" />
          <div className="setting-row">
            <label>琴音背景</label>
            <strong>{music}%</strong>
          </div>
          <input
            className="ink-slider"
            type="range"
            min="0"
            max="100"
            value={music}
            onChange={(event) => patch({ musicVolume: Number(event.target.value) / 100 })}
          />

          <div className="setting-row">
            <label>剑鸣特效</label>
            <strong>{sfx}%</strong>
          </div>
          <input
            className="ink-slider"
            type="range"
            min="0"
            max="100"
            value={sfx}
            onChange={(event) => patch({ sfxVolume: Number(event.target.value) / 100 })}
          />

          <div className="setting-row">
            <label>语音播报</label>
            <strong>{voice}%</strong>
          </div>
          <input
            className="ink-slider"
            type="range"
            min="0"
            max="100"
            value={voice}
            onChange={(event) => patch({ voiceVolume: Number(event.target.value) / 100 })}
          />

          <SectionHeading title="视觉表现" caption="保留水墨着色与身法动效的开关。" stamp="象" />
          <div className="audio-preview">
            <AudioPreviewButton onClick={() => onPreviewBgm?.("room")}>客栈曲</AudioPreviewButton>
            <AudioPreviewButton onClick={() => onPreviewBgm?.("battle")}>对局曲</AudioPreviewButton>
            <AudioPreviewButton onClick={() => onPreviewCue?.("cardPlay", "sfx")}>落牌音</AudioPreviewButton>
            <AudioPreviewButton tone="accent" onClick={() => onPreviewCue?.("bid3", "voice")}>
              语音播报
            </AudioPreviewButton>
          </div>
          <div className="audio-preview audio-preview--secondary">
            <AudioPreviewButton onClick={() => onPreviewCue?.("rocket", "sfx")}>王炸特效</AudioPreviewButton>
            <AudioPreviewButton onClick={() => onPreviewCue?.("resultWin", "sfx")}>胜局收尾</AudioPreviewButton>
            <AudioPreviewButton tone="ghost" onClick={() => onRestoreAudio?.()}>恢复当前场景</AudioPreviewButton>
          </div>
          <p className="audio-preview__note">
            当前已接入正式 BGM / SFX，语音播报优先走资源位，缺省时退回系统中文语音。
          </p>

          <div className="toggle-row">
            <span>水墨着色</span>
            <button
              type="button"
              className={`wood-toggle ${inkShader ? "is-on" : ""}`}
              onClick={() => patch({ inkShader: !inkShader })}
            >
              <span />
            </button>
          </div>
          <div className="toggle-row">
            <span>纵云身法</span>
            <button
              type="button"
              className={`wood-toggle ${driftMotion ? "is-on" : ""}`}
              onClick={() => patch({ driftMotion: !driftMotion })}
            >
              <span />
            </button>
          </div>

          <SectionHeading title="主题切换" caption="当前仅开放武侠墨谱，其他门派主题仍为预留。" stamp="题" />
          <div className="theme-switcher">
            <button type="button" className="is-active">
              武侠墨谱
            </button>
            <button type="button" disabled>
              次主题预留
            </button>
          </div>

          <SectionHeading title="江湖去向" caption="设置页只承接卷宗返回与退出江湖，不混入其他菜单语义。" stamp="行" />
          <div className="settings-action-group">
            <SealButton variant="ghost" onClick={() => navigate("profile")}>
              返回卷宗
            </SealButton>
            <SealButton className="settings-exit" onClick={() => (onExitToLogin ? onExitToLogin() : navigate("login"))}>
              退出江湖
            </SealButton>
          </div>
        </div>
      </div>
    </ScreenLayout>
  );
}
