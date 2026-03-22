# 交接文档

更新时间：2026-03-20

## 一、项目目标

本项目目标是做一套风格统一、可真实游玩的武侠风格斗地主 App，不是普通卡牌 Demo。

后续一切 UI、交互、动效、页面扩展都必须以以下内容为唯一设计来源：

1. 核心页面素材
   - `assets/01用户登陆`
   - `assets/02游戏模式选择`
   - `assets/03用户信息`
   - `assets/04全局设置页面`
   - `assets/05藏经阁`
   - `assets/06对局结束_胜利`
   - `assets/07对局结束_失败`
   - `assets/08飞鸽传书`

2. 设计语言文档
   - `assets/设计语言&色彩主题风格/cinnabar_ink/DESIGN.md`
   - `assets/设计语言&色彩主题风格/ink_cinnabar/DESIGN.md`

补充视觉参考：

- `assets/扑克牌设计素材包`

原则：

- 不允许偏离设计语言文档
- 自绘页必须向素材页靠拢，不能回退成通用后台式 UI

## 二、当前架构现状

项目现在仍是两套页面体系并存：

### 1. 高保真素材页

通过 `src/exactScreens.jsx` 直接用 iframe 嵌入素材 HTML。

当前对应路由：

- `login`
- `mode`
- `profile`
- `settings`
- `archive`
- `victory`
- `defeat`
- `match`

### 2. 自绘 React 页

当前主要是：

- `room`
- `cards`
- `battle`
- `result`（通过新的动态结果页接管 `victory / defeat` 路由）

现状判断：

- 视觉断层已经比前几轮小很多
- 但“素材 iframe 页 + 自绘 React 页”混跑仍然是中期架构问题

## 三、本轮前已完成的主要改动

### 1. 扑克牌战斗态可读性修复

已完成：

- 只有 `2-10` 走简化数字牌
- `A / J / Q / K / 大小王` 恢复原图/图腾风格
- 数字牌中心值颜色跟随花色
- 去掉战斗态底部多余花色信息
- 修复底部倒置角标重影
- 提高手牌尺寸与可读性
- 战斗态人物牌补足标准角标

相关文件：

- `src/components.jsx`
- `src/styles.css`
- `src/data.js`

### 2. 自绘页风格收拢

已对 `room / battle / cards` 做系统性收拢：

- 弱化盒子感和硬边框
- 增强题签、留白、纸面层次、编辑式布局
- `room` 增加卷轴前言、桌案题签、桌面陈列
- `battle` 增加局势标题、已选牌摘要、战术附录
- `cards` 增加卷册导语与精选陈列，向“牌谱页”收口

相关文件：

- `src/screens.jsx`
- `src/realBattleScreen.jsx`
- `src/styles.css`

### 3. 房间页与离局保护

已完成：

- 引入 `dirty` 概念
- 回客栈不再默认清空整局
- 返回战斗页时先做离局确认
- `room` 在对局进行中显示 `继续对局 / 重新开局`

相关文件：

- `src/App.jsx`
- `src/screens.jsx`
- `src/components.jsx`

### 4. cards 页定位收口

已完成：

- 顶部标题改为“武库牌谱”
- 主标题改为“牌谱编目”
- 页面语义开始和 `archive` 明确拆分

相关文件：

- `src/screens.jsx`

### 5. 真实斗地主规则引擎已接入

新增文件：

- `src/game/doudizhu.js`
- `src/game/doudizhu.selftest.mjs`
- `src/game/selftest.js`
- `src/realBattleScreen.jsx`

已接入能力：

- 洗牌 / 发牌 / 三人座次 / 底牌
- 叫分
- 抢地主
- 地主确定与底牌并入
- 合法牌型识别
- 牌型比较
- 自动排序
- 提示牌
- 基础 AI 叫分 / 抢地主 / 出牌
- 炸弹 / 王炸翻倍
- 春天 / 反春判定
- 结算数据对象
- battle 真实状态流

### 6. 动效与特效第一版

已接入 battle 特效层：

- 普通出牌
- 提示
- 叫分
- 抢地主
- 地主落印
- 炸弹
- 王炸

当前评价：

- 已具备结构和触发点
- 还可以继续加强，但已不是空壳

### 7. 提示牌策略与动态结果页

已完成：

- battle 提示牌升级为多档轮巡策略
  - 最省
  - 成势 / 稳压
  - 强压
- 提示后会自动选中并高亮对应牌组
- 胜负页已切换成动态结果页
- 结果页开始消费真实结算数据：
  - 最终倍数
  - 叫分倍率
  - 炸弹数
  - 春天 / 反春
  - 地主胜 / 农民胜

新增文件：

- `src/dynamicResultScreen.jsx`

### 8. battle / settlement 持久化

本轮新增：

- battle 会话持久化到本地存储
- 最近一局 settlement 持久化到本地存储
- 刷新或直接进入 `#/victory` / `#/defeat` 时，优先读取最近结算
- 如果没有任何最近战局，不再显示假数据，而是空态
- `room` 已按 battle 状态区分三种入口语义：
  - 未开局：`查看牌谱 / 启卷开局`
  - 对局中：`继续对局 / 重新开局`
  - 已结束：`查看战报 / 重新开局`

持久化 key：

- `wuxia-battle-session-v3`
- `wuxia-last-settlement-v1`

### 9. room 语义修正

本轮新增：

- `room` 不再只看 `dirty`
- 只有 battle 真正处于未结束对局时才显示“继续对局”
- battle 已结束时，`room` 改显示：
  - `查看战报`
  - `重新开局`

### 10. 音频底座预埋

新增目录：

- `src/audio/audioStore.js`
- `src/audio/audioEngine.js`
- `src/audio/audioEvents.js`
- `src/audio/tracks.js`
- `src/audio/cues.js`
- `src/audio/selftest.js`

当前状态：

- 已有 BGM / SFX / 语音播报占位架构
- `App.jsx` 已接入路由切歌与 battle 事件派发
- 当前仍未接正式资源文件，但架构和事件总线已经接好
- 当前资源为占位，可继续替换成正式 BGM / SFX / 语音素材

## 四、当前核心文件

### `src/App.jsx`

作用：

- 全局路由入口
- battle 状态流主控
- battle / settlement 持久化
- 提示牌轮巡索引管理
- AI 自动推进
- 离局保护
- 路由级音频事件派发

### `src/realBattleScreen.jsx`

作用：

- 新 battle 页面容器
- 承接：
  - 叫分 UI
  - 抢地主 UI
  - 出牌 UI
  - 多档提示牌策略展示
  - 局势日志
  - 特效层

### `src/dynamicResultScreen.jsx`

作用：

- 新动态结果页
- 优先消费 `battle.game.settlement`
- 其次消费 `battle.lastSettlement`
- 无数据时显示空态，而不是占位假战绩

### `src/game/doudizhu.js`

作用：

- 斗地主纯逻辑层
- 不依赖 DOM

当前关键导出：

- `createGameState`
- `applyBidAction`
- `applyRobAction`
- `applyPlayAction`
- `applyPassAction`
- `applyAiTurn`
- `detectPattern`
- `canBeat`
- `getHintVariants`
- `summarizePattern`
- `sortHandCards`

### `src/screens.jsx`

作用：

- 仍承载：
  - `RoomLobbyScreen`
  - `ArchiveScreen`
- `room` 的继续对局 / 查看战报语义现在在这里
- 旧 battle / old result 逻辑仍在文件中，但主路由已经不再接它们

### `src/components.jsx`

作用：

- 通用 UI 组件
- 扑克牌组件
- `HandFan` 支持 `hintedIds`
- `SealButton` 支持 `disabled`

### `src/styles.css`

作用：

- 自绘页风格收拢主样式
- battle 动效与提示高亮
- 顶栏 / 底栏 / 卡片纸面语法

### `src/audio/*`

作用：

- 预埋音频架构
- 当前是事件驱动占位，不是完整音频产品

## 五、当前已验证通过的内容

已本地验证：

- `npm run build`
- `node src/game/selftest.js`
- `node src/audio/selftest.js`

已验证页面：

- `#/room`
- `#/battle`
- `#/cards`
- `#/victory`
- `#/defeat`

已验证行为：

- battle 首屏会进入真实 `叫分 / 抢地主 / 出牌` 流程之一
- AI 会自动推进非自己回合
- 空选时 `出牌` 禁用
- 提示牌会自动选中合法牌，并轮巡不同提示策略
- battle 有进度时，room 显示“继续对局 / 重新开局”
- battle 已结束且有结算记录时，room 显示“查看战报 / 重新开局”
- 结果页可从 battle 实时跳转，也可从持久化恢复
- 没有结算数据时，结果页显示空态，不显示假战绩
- 音频底座自测通过，battle / 路由事件已接到 audio engine

已留存截图：

- `output/playwright/room-release-final.png`
- `output/playwright/battle-release-final.png`
- `output/playwright/result-release-final.png`
- `output/playwright/result-persisted-final.png`
- `output/playwright/cards-release-final.png`
- `output/playwright/room-final-prod.png`
- `output/playwright/result-final-prod.png`

## 六、当前仍然存在的核心问题

### P0

1. 页面体系仍然是“素材 iframe 页 + 自绘 React 页”混跑
   - 这是中期架构最大风险
   - 视觉统一改善了，但架构仍未统一

2. battle 已经能玩，但还不是完全上线级成品
   - AI 仍然只是中低阶策略
   - 复杂边界牌型还需更系统压测
   - battle 结束后虽有动态结果页，但还缺真正的结算过场动画

3. `archive` 和 `cards` 的 IA 还没彻底打通
   - 当前只是先把 `cards` 收成牌谱页
   - 藏经阁体系还没完全做完

### P1

4. `exactScreens.jsx` 仍然通过 `contains` 文本匹配挂导航
   - 很脆
   - 文案改动可能导致失效

5. battle 体验已成立，但仍可继续强化
   - AI 更像真人
   - 提示策略更细
   - 局内日志更完整
   - 结算过场更强

6. 自绘页与素材页已接近，但还没有完全同等级
   - 特别是 battle
   - 仍有进一步减少“组件拼装感”的空间

### P2

7. 图片和字体仍依赖远程资源
   - 后续需要本地化

8. 音频底座已预埋，但尚未接入正式资源
   - 目前只有事件架构，没有正式 BGM / SFX / 语音素材

9. 缺少自动化截图回归
   - 目前仍以手动验页为主

## 七、后续建议顺序

建议按以下顺序继续：

1. 继续完善 battle 的真实体验
   - 更像真人的 AI
   - 更细的提示牌策略
   - 更完整的局内日志与提示
   - 复杂牌型边界压测

2. 增强结算过场
   - 胜负印落下
   - 炸弹 / 王炸 / 春天的收尾表达
   - 与结果页更顺滑衔接

3. 继续加强 battle 动效
   - 炸弹
   - 王炸
   - 叫分
   - 抢地主
   - 收尾

4. 继续重构 `cards / archive`
   - 明确“藏经阁”和“牌谱”的关系
   - 最终做成同一体系里的不同层级

5. 中期架构收口
   - 决定是否逐步把 `01~08` 也 React 化
   - 不建议长期维持 iframe/native 混跑

6. 工程化
   - 本地化资源
   - 截图回归
   - iframe 桥接稳定化

7. 音频
   - 接入正式 BGM / SFX / 语音播报资源
   - 实时语音聊天放到更后面

## 八、开发注意事项

1. 代码里有历史编码污染
   - 某些文件在 PowerShell 里会显示乱码
   - 对旧文件做大段 patch 时容易失配

2. 当前不是 git 仓库
   - 不能依赖 git diff 看历史
   - 必须靠文档做阶段性交接

3. dev server 在当前环境里有时会掉
   - 页面打不开时先重新 `npm run dev`

4. Playwright 会话有时会残留
   - 卡住时先 `playwright-cli close-all`

## 九、下一位接手时优先阅读

- `src/App.jsx`
- `src/realBattleScreen.jsx`
- `src/dynamicResultScreen.jsx`
- `src/game/doudizhu.js`
- `src/components.jsx`
- `src/styles.css`
- `src/screens.jsx`
- `src/audio/*`
- `src/exactScreens.jsx`

先理解当前已经完成的四条主线：

1. 自绘页风格正在向设计语言收拢
2. battle 已从脚本演示切成真实规则引擎驱动
3. room 已具备继续对局 / 查看战报 / 重新开局的承接能力
4. 音频底座已预埋，但还未接入正式素材

在这个基础上继续做，不要再把页面重新拉回通用后台式 UI。
