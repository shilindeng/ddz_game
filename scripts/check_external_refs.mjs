import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const ROOT = process.cwd();
const TEXT_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx", ".css", ".html"]);
const RUNTIME_FILES = [
  "index.html",
  join("src", "App.jsx"),
  join("src", "components.jsx"),
  join("src", "data.js"),
  join("src", "dynamicResultScreen.jsx"),
  join("src", "main.jsx"),
  join("src", "realBattleScreen.jsx"),
  join("src", "runtimeAssets.js"),
  join("src", "screens.jsx"),
  join("src", "styles.css"),
  join("src", "theme.js"),
];
const RUNTIME_DIRS = [join("src", "audio"), join("src", "game")];
const DIST_TEXT_FILES = [join("dist", "index.html")];
const DENY_PATTERNS = [
  /\b(?:src|href)\s*=\s*["']https?:\/\//i,
  /url\(\s*["']?https?:\/\//i,
  /fonts\.googleapis/i,
  /fonts\.gstatic/i,
  /cdn\.tailwindcss/i,
];

function walk(dir, result = []) {
  if (!existsSync(dir)) return result;
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stats = statSync(fullPath);
    if (stats.isDirectory()) {
      walk(fullPath, result);
    } else if (TEXT_EXTENSIONS.has(extname(fullPath))) {
      result.push(fullPath);
    }
  }
  return result;
}

function checkFile(filePath, violations) {
  if (!existsSync(filePath)) return;
  const content = readFileSync(filePath, "utf8");
  const matched = DENY_PATTERNS.find((pattern) => pattern.test(content));
  if (matched) {
    violations.push(relative(ROOT, filePath));
  }
}

const violations = [];

for (const file of RUNTIME_FILES) {
  checkFile(join(ROOT, file), violations);
}

for (const dir of RUNTIME_DIRS) {
  for (const file of walk(join(ROOT, dir))) {
    checkFile(file, violations);
  }
}

for (const file of DIST_TEXT_FILES) {
  checkFile(join(ROOT, file), violations);
}

if (violations.length) {
  console.error("发现活跃运行时外链残留：");
  for (const file of violations) {
    console.error(`- ${file}`);
  }
  process.exit(1);
}

console.log("runtime external dependency check ok");
