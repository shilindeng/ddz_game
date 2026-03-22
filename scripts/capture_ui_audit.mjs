import { existsSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

const BASE_URL = "http://127.0.0.1:4173";
const OUTPUT_DIR = "output/playwright";
const ROUTES = [
  ["room", "room-audit.png"],
  ["battle", "battle-audit.png"],
  ["cards", "cards-audit.png"],
  ["victory", "victory-audit.png"],
  ["defeat", "defeat-audit.png"],
  ["settings", "settings-audit.png"],
];

async function ensureServer() {
  try {
    const response = await fetch(BASE_URL, { redirect: "manual" });
    return response.ok || response.status === 304;
  } catch {
    return false;
  }
}

function runScreenshot(route, filename) {
  const executable = process.platform === "win32" ? "npx.cmd" : "npx";
  const result = spawnSync(
    executable,
    [
      "--yes",
      "playwright",
      "screenshot",
      "--device=iPhone 14 Pro",
      "--wait-for-timeout=1800",
      "--full-page",
      `${BASE_URL}/#/${route}`,
      `${OUTPUT_DIR}/${filename}`,
    ],
    {
      stdio: "inherit",
    },
  );

  if (result.status !== 0) {
    throw new Error(`screenshot failed for ${route}`);
  }
}

if (!existsSync(OUTPUT_DIR)) {
  mkdirSync(OUTPUT_DIR, { recursive: true });
}

if (!(await ensureServer())) {
  console.error("UI audit requires a running dev server on http://127.0.0.1:4173");
  process.exit(1);
}

for (const [route, filename] of ROUTES) {
  runScreenshot(route, filename);
}

console.log("ui audit screenshots updated");
