# 墨魂牌局

> 一套以武侠水墨设计语言重建的斗地主项目。  
> 目标不是卡牌 Demo，而是具备真实可玩流程、统一视觉表达、局内动效、音频反馈与结果承接的可上线前端原型。

## 项目概览

`墨魂牌局` 使用 `Vite + React` 构建，围绕“客栈排局 -> 飞鸽传书 -> 真实 battle -> 动态结果页 -> 藏经/牌谱/设置”形成完整单机游玩链路。

当前版本已经具备这些核心能力：

- 真实斗地主规则引擎：发牌、叫分、抢地主、合法牌型识别、提示牌、基础 AI、炸弹/王炸倍数、春天/反春、结算。
- 统一武侠水墨 UI：React 自绘页已覆盖主游玩路径，不再依赖通用后台式布局。
- 局内动态反馈：叫分、抢地主、落牌、炸弹、王炸、地主落印、结果收尾都有对应视觉表达。
- 音频底座落地：BGM / SFX 已切到本地资源，语音播报保留事件驱动链路。
- 会话恢复：battle 会话和最近结算会持久化，刷新或直达结果页仍能恢复真实战报。
- 工程校验：构建、规则自测、音频自测、运行时外链检查已接入。

## 视觉预览

| 客栈排局 | 真实 battle |
| --- | --- |
| ![客栈排局](output/playwright/room-final-20260322.png) | ![竹林斗局](output/playwright/battle-final-20260322.png) |

| 动态结果页 | 武库牌谱 |
| --- | --- |
| ![动态结果页](output/playwright/result-final-20260322.png) | ![武库牌谱](output/playwright/cards-final-20260322.png) |

| 门派设置 |
| --- |
| ![门派设置](output/playwright/settings-final-20260322.png) |

## 功能亮点

### 1. 真实规则驱动，而不是假交互

- battle 由 [src/game/doudizhu.js](src/game/doudizhu.js) 驱动，不是脚本式演示。
- 提示牌支持多档轮巡策略，能够在当前牌势下自动给出合法解。
- AI 会自动推进非玩家回合，并在队友已控场时避免无意义高成本压牌。

### 2. 对外可展示的视觉与动效表达

- 客栈、战斗、结果、牌谱、设置页已经收口到同一套水墨设计语言。
- battle 页面强化了阶段信息、局势摘要、提示态、结算浮层和局内日志。
- 结果页增加了印章落场、信息条入场和收尾批注，减少“功能页拼装感”。

### 3. 音频体验具备上线基础

- BGM / SFX 使用本地资源，不依赖线上 CDN。
- UI 点击、叫分、抢地主、炸弹、王炸、胜负结算都有事件映射。
- 为避免浏览器端异常，音量淡入淡出已经补了安全 clamp。

### 4. 工程可交付

- 运行时外链检查已经接入，避免构建产物混入远程依赖。
- README 配套保留了验证截图，可直接作为仓库主页展示材料。
- battle 持久化恢复、结果路由纠偏、脏会话防御已补齐。

## 快速开始

### 环境要求

- Node.js `24+`
- npm `11+`

### 本地开发

```bash
npm install
npm run dev
```

默认开发地址：

```bash
http://127.0.0.1:4173/
```

### 生产校验

```bash
npm run verify
```

该命令会串行执行：

- `npm run build`
- `npm run test:rules`
- `npm run test:audio`
- `npm run verify:external`

## 使用教程

### 1. 从客栈排局进入一局完整对战

进入 `#/room` 后，可以看到三种承接语义：

- 未开局：`查看牌谱 / 启卷开局`
- 对局中：`继续对局 / 重新开局`
- 已结算：`查看战报 / 重新开局`

![客栈排局教程图](output/playwright/room-final-20260322.png)

### 2. 飞鸽传书后进入真实战斗页

点击 `启卷开局` 后，会先进入匹配过场，再自动跳入 `#/battle`。  
battle 页已经承接：

- 叫分
- 抢地主
- 出牌 / 不出
- 提示牌轮巡
- 局势日志
- 倍数、春天、牌型摘要

![battle 教程图](output/playwright/battle-final-20260322.png)

### 3. 在 battle 中完成整局流程

当前 battle 的主要操作区位于底部：

- `提示`：根据当前桌面牌势轮巡可行方案
- `收手`：清空当前选择
- `不出`：仅在需要压牌时可用
- `出牌`：只在选择形成合法牌型且满足压制条件时可用

战斗过程中还会触发：

- 提示特效
- 地主落印
- 炸弹 / 王炸强调特效
- 结算浮层

### 4. 自动跳转到动态结果页

一局结束后，battle 会自动承接到 `#/victory` 或 `#/defeat`。  
结果页会消费真实结算数据，而不是假数据占位：

- 最终倍数
- 叫分倍率
- 炸弹数
- 春天 / 反春
- 胜负归属
- 地主席位
- 结算时间

![结果页教程图](output/playwright/result-final-20260322.png)

### 5. 从藏经阁进入武库牌谱

`#/archive` 用来承接藏经体系，`#/cards` 用来承接牌谱浏览。  
牌谱页支持：

- 按花色过滤
- 图鉴 / 对局双视图切换
- 观察当前牌面在实战中的识读效果

![牌谱教程图](output/playwright/cards-final-20260322.png)

### 6. 在门派设置中调节音频与视觉开关

`#/settings` 目前承接：

- 背景音乐音量
- 特效音量
- 语音播报音量
- 水墨着色开关
- 纵云身法动效开关

![设置教程图](output/playwright/settings-final-20260322.png)

## 技术结构

### 主入口

- [src/App.jsx](src/App.jsx)
  负责路由解析、battle 总控、持久化恢复、AI 自动推进、音频事件派发和结果承接。

### 战斗与结果

- [src/realBattleScreen.jsx](src/realBattleScreen.jsx)
  承接战斗 UI、局势摘要、操作区、结算浮层和特效层。
- [src/dynamicResultScreen.jsx](src/dynamicResultScreen.jsx)
  承接真实胜负结果、数据展示和路由纠偏。

### 规则引擎

- [src/game/doudizhu.js](src/game/doudizhu.js)
  纯逻辑斗地主引擎。
- [src/game/doudizhu.selftest.mjs](src/game/doudizhu.selftest.mjs)
  规则自测用例。

### 音频系统

- [src/audio/audioEngine.js](src/audio/audioEngine.js)
  音频播放与音量控制核心。
- [src/audio/audioEvents.js](src/audio/audioEvents.js)
  路由 / battle 事件到音频资源的映射。
- [src/audio/tracks.js](src/audio/tracks.js)
  BGM 资源定义。
- [src/audio/cues.js](src/audio/cues.js)
  SFX / 语音 cue 定义。

### 设计与资源

- `assets/01用户登陆` ~ `assets/08飞鸽传书`
  核心素材页来源。
- `assets/设计语言&色彩主题风格/*/DESIGN.md`
  设计语言基准。
- `assets/audio/*`
  当前使用的本地 BGM / SFX 资源。

## 脚本说明

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动本地开发服务器 |
| `npm run build` | 生成生产构建 |
| `npm run preview` | 预览生产构建 |
| `npm run test:rules` | 运行斗地主规则自测 |
| `npm run test:audio` | 运行音频链路自测 |
| `npm run audit:ui` | 生成 UI 回归截图 |
| `npm run verify:external` | 检查运行时外链依赖 |
| `npm run verify` | 运行完整上线前校验 |

## 验证记录

本轮提交前已完成：

- `npm run verify`
- 浏览器回归：`#/room`、`#/battle`、`#/cards`、`#/settings`
- 结果页直达恢复校验：在错误路由下会自动纠偏到真实胜负页
- battle / result 页面控制台 `0 error`

截图留档位于：

- `output/playwright/room-final-20260322.png`
- `output/playwright/battle-final-20260322.png`
- `output/playwright/result-final-20260322.png`
- `output/playwright/cards-final-20260322.png`
- `output/playwright/settings-final-20260322.png`

## 已知限制

- 当前是单机卷局，不接入联网对战。
- 正式 BGM / SFX 已接入，但“角色录制版语音素材”尚未落地；当前语音链路仍以事件驱动的系统 TTS / fallback 为主。
- [src/exactScreens.jsx](src/exactScreens.jsx) 仍保留 iframe 素材桥接层，当前主游玩路径已不依赖它，但这部分仍属于中期架构遗留。

## 适合继续演进的方向

- 录制版角色配音资源替换浏览器 TTS
- `archive / cards` IA 继续收口
- 将剩余素材页逐步 React 化
- 自动化视觉回归继续补强
