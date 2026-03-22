export const themePacks = {
  wuxia: {
    id: "wuxia",
    label: "武侠墨谱",
    available: true,
    note: "以截图为准、设计文档补充约束的正式主题。",
    tokens: {
      paper: "#fcf9f2",
      "paper-warm": "#f3eee3",
      "paper-strong": "#ffffff",
      ink: "#1c1c18",
      "ink-soft": "#5f5e5e",
      "ink-muted": "#8f706d",
      cinnabar: "#ac1d1e",
      "cinnabar-deep": "#980013",
      "cinnabar-soft": "#cf3833",
      bamboo: "#46553a",
      blood: "#8d2728",
      gold: "#c9a45a",
      mist: "#dcdad3",
      panel: "rgba(255, 255, 255, 0.74)",
      "panel-strong": "#f1eee7",
      ghost: "rgba(28, 28, 24, 0.08)",
      border: "rgba(147, 110, 105, 0.18)",
      shadow: "rgba(28, 28, 24, 0.14)",
      "shadow-soft": "rgba(28, 28, 24, 0.06)",
    },
  },
  reserved: {
    id: "reserved",
    label: "次主题预留",
    available: false,
    note: "用于验证主题架构，不对外开放。",
    tokens: {
      paper: "#f7f3ec",
      "paper-warm": "#f2ede2",
      "paper-strong": "#ffffff",
      ink: "#23211e",
      "ink-soft": "#6c665f",
      "ink-muted": "#9b8876",
      cinnabar: "#6d6b78",
      "cinnabar-deep": "#54525f",
      "cinnabar-soft": "#908c9e",
      bamboo: "#556154",
      blood: "#7d514d",
      gold: "#b89e75",
      mist: "#ded8cd",
      panel: "rgba(255, 255, 255, 0.75)",
      "panel-strong": "#ece7dc",
      ghost: "rgba(35, 33, 30, 0.08)",
      border: "rgba(155, 136, 118, 0.18)",
      shadow: "rgba(35, 33, 30, 0.14)",
      "shadow-soft": "rgba(35, 33, 30, 0.06)",
    },
  },
};

export const defaultThemeId = "wuxia";

export function getThemeStyle(theme) {
  const vars = {};

  Object.entries(theme.tokens).forEach(([key, value]) => {
    vars[`--${key}`] = value;
  });

  return vars;
}
