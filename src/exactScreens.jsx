import React, { useEffect, useMemo, useRef } from "react";
import { PhoneStage } from "./components";

import loginHtml from "../assets/01用户登陆/code.html?raw";
import modeHtml from "../assets/02游戏模式选择/code.html?raw";
import profileHtml from "../assets/03用户信息/code.html?raw";
import settingsHtml from "../assets/04全局设置页面/code.html?raw";
import archiveHtml from "../assets/05藏经阁/code.html?raw";
import victoryHtml from "../assets/06对局结束_胜利/code.html?raw";
import defeatHtml from "../assets/07对局结束_失败/code.html?raw";
import matchHtml from "../assets/08飞鸽传书/code.html?raw";

function buildSrcDoc(html, bindings) {
  const shouldInjectLeaves = !/leaf-particle|class="leaf"|class='leaf'/.test(html);
  const leaves = shouldInjectLeaves
    ? `
<style>
  @keyframes codexLeafFall {
    0% { transform: translate3d(0, -10vh, 0) rotate(0deg); opacity: 0; }
    10% { opacity: 0.42; }
    90% { opacity: 0.3; }
    100% { transform: translate3d(80px, 110vh, 0) rotate(360deg); opacity: 0; }
  }
  .codex-leaf-overlay {
    position: fixed;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
    z-index: 12;
  }
  .codex-leaf {
    position: absolute;
    width: 12px;
    height: 4px;
    background: #2d3e2d;
    border-radius: 50% 0 50% 0;
    opacity: 0;
    filter: blur(0.3px);
    animation: codexLeafFall linear infinite;
  }
</style>
<div class="codex-leaf-overlay" aria-hidden="true">
  <div class="codex-leaf" style="left: 12%; animation-duration: 8s; animation-delay: 0s;"></div>
  <div class="codex-leaf" style="left: 31%; animation-duration: 10s; animation-delay: 1.2s;"></div>
  <div class="codex-leaf" style="left: 56%; animation-duration: 9s; animation-delay: 2.3s;"></div>
  <div class="codex-leaf" style="left: 82%; animation-duration: 12s; animation-delay: 0.7s;"></div>
</div>`
    : "";

  const bridge = `
<script>
  (function () {
    const bindings = ${JSON.stringify(bindings)};
    function normalize(value) {
      return String(value || "").replace(/\\s+/g, "");
    }
    function readTokens(node) {
      if (!node) return [];
      return [
        node.textContent,
        node.getAttribute("aria-label"),
        node.getAttribute("title"),
        node.getAttribute("data-icon"),
      ]
        .filter(Boolean)
        .map(normalize);
    }
    function matchBinding(node, binding) {
      const tokens = readTokens(node);
      if (binding.contains) {
        const needle = normalize(binding.contains);
        return tokens.some(function (token) {
          return token.includes(needle);
        });
      }
      return true;
    }
    function findTargets(binding) {
      const selector = binding.selector || "button, a, [role='button']";
      let nodes = Array.from(document.querySelectorAll(selector)).filter(function (node) {
        return matchBinding(node, binding);
      });
      if (!nodes.length && !binding.selector) {
        nodes = Array.from(document.querySelectorAll("[aria-label], [title], [data-icon]")).filter(function (node) {
          return matchBinding(node, binding);
        });
      }
      if (typeof binding.index === "number") {
        nodes = nodes[binding.index] ? [nodes[binding.index]] : [];
      }
      return nodes.map(function (node) {
        return node.closest("button, a, [role='button']") || node;
      });
    }
    function attach() {
      bindings.forEach(function (binding) {
        const targets = findTargets(binding);
        targets.forEach(function (target) {
          if (!target || target.dataset.codexBound === "1") return;
          target.dataset.codexBound = "1";
          target.style.cursor = "pointer";
          target.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();
            parent.postMessage({ source: "wuxia-exact-screen", type: "wuxia-route", route: binding.route }, "*");
          });
        });
      });
    }
    const observer = new MutationObserver(attach);
    window.addEventListener("load", attach);
    document.addEventListener("DOMContentLoaded", attach);
    window.addEventListener("pageshow", attach);
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
    setTimeout(attach, 400);
    setTimeout(attach, 1200);
  })();
</script>`;

  return html.includes("</body>")
    ? html.replace("</body>", `${leaves}${bridge}</body>`)
    : `${html}${leaves}${bridge}`;
}

function ExactHtmlScreen({ theme, html, bindings = [], navigate, autoNavigateTo }) {
  const frameRef = useRef(null);
  const srcDoc = useMemo(() => buildSrcDoc(html, bindings), [html, bindings]);

  useEffect(() => {
    function onMessage(event) {
      if (event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.source !== "wuxia-exact-screen") return;
      if (event.data?.type === "wuxia-route" && event.data.route) {
        navigate(event.data.route);
      }
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [navigate]);

  useEffect(() => {
    if (!autoNavigateTo) return undefined;

    const timer = window.setTimeout(() => {
      navigate(autoNavigateTo.route);
    }, autoNavigateTo.delayMs);

    return () => window.clearTimeout(timer);
  }, [autoNavigateTo, navigate]);

  return (
    <PhoneStage theme={theme}>
      <div className="source-screen">
        <iframe
          ref={frameRef}
          className="source-screen__frame"
          title="source-html-screen"
          sandbox="allow-scripts allow-same-origin"
          srcDoc={srcDoc}
        />
      </div>
    </PhoneStage>
  );
}

export function ExactLoginScreen({ theme, navigate }) {
  return (
    <ExactHtmlScreen
      theme={theme}
      html={loginHtml}
      navigate={navigate}
      bindings={[
        { contains: "进入江湖", route: "mode" },
        { contains: "游客模式", route: "mode" },
      ]}
    />
  );
}

export function ExactModeScreen({ theme, navigate }) {
  return (
    <ExactHtmlScreen
      theme={theme}
      html={modeHtml}
      navigate={navigate}
      bindings={[
        { contains: "settings", route: "settings" },
        { contains: "竹林论剑", route: "room" },
        { contains: "禅心静修", route: "room" },
        { contains: "道场", route: "mode" },
        { contains: "武学", route: "cards" },
        { contains: "藏经", route: "archive" },
        { contains: "客栈", route: "room" },
        { contains: "静修", route: "profile" },
      ]}
    />
  );
}

export function ExactProfileScreen({ theme, navigate }) {
  return (
    <ExactHtmlScreen
      theme={theme}
      html={profileHtml}
      navigate={navigate}
      bindings={[
        { contains: "arrow_back", route: "mode" },
        { contains: "道场", route: "mode" },
        { contains: "武学", route: "cards" },
        { contains: "藏经", route: "archive" },
        { contains: "客栈", route: "room" },
        { contains: "静修", route: "profile" },
      ]}
    />
  );
}

export function ExactSettingsScreen({ theme, navigate }) {
  return (
    <ExactHtmlScreen
      theme={theme}
      html={settingsHtml}
      navigate={navigate}
      bindings={[
        { contains: "arrow_back", route: "profile" },
        { contains: "fort", route: "mode" },
        { contains: "切换门派", route: "mode" },
        { contains: "退出江湖", route: "login" },
        { contains: "menu_book", route: "archive" },
        { contains: "swords", route: "cards" },
        { contains: "person", route: "profile", index: 1 },
      ]}
    />
  );
}

export function ExactArchiveScreen({ theme, navigate }) {
  return (
    <ExactHtmlScreen
      theme={theme}
      html={archiveHtml}
      navigate={navigate}
      bindings={[
        { contains: "道场", route: "mode" },
        { contains: "武学", route: "cards" },
        { contains: "藏经", route: "archive" },
        { contains: "客栈", route: "room" },
        { contains: "静修", route: "profile" },
        { contains: "研习", route: "cards" },
        { contains: "选购", route: "cards" },
      ]}
    />
  );
}

export function ExactVictoryScreen({ theme, navigate }) {
  return (
    <ExactHtmlScreen
      theme={theme}
      html={victoryHtml}
      navigate={navigate}
      bindings={[
        { contains: "menu", route: "battle" },
        { contains: "history", route: "archive" },
        { contains: "再战一局", route: "match" },
        { contains: "飞鸽传书", route: "match" },
        { contains: "道场", route: "mode" },
        { contains: "武学", route: "cards" },
        { contains: "藏经", route: "archive" },
        { contains: "客栈", route: "room" },
        { contains: "静修", route: "profile" },
      ]}
    />
  );
}

export function ExactDefeatScreen({ theme, navigate }) {
  return (
    <ExactHtmlScreen
      theme={theme}
      html={defeatHtml}
      navigate={navigate}
      bindings={[
        { contains: "menu", route: "battle" },
        { contains: "卷土重来", route: "match" },
        { contains: "归隐客栈", route: "mode" },
        { contains: "道场", route: "mode" },
        { contains: "武学", route: "cards" },
        { contains: "藏经", route: "archive" },
        { contains: "客栈", route: "room" },
        { contains: "静修", route: "profile" },
      ]}
    />
  );
}

export function ExactMatchScreen({ theme, navigate }) {
  return (
    <ExactHtmlScreen
      theme={theme}
      html={matchHtml}
      navigate={navigate}
      bindings={[
        { contains: "menu", route: "room" },
        { contains: "history_edu", route: "archive" },
        { contains: "道场", route: "mode" },
        { contains: "武学", route: "cards" },
        { contains: "藏经", route: "archive" },
        { contains: "客栈", route: "room" },
        { contains: "静修", route: "profile" },
      ]}
      autoNavigateTo={{ route: "battle", delayMs: 2400 }}
    />
  );
}
