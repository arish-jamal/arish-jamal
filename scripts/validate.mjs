#!/usr/bin/env node
/**
 * Pixel Universe — Repository Validator
 * Checks JS syntax, required files, SVG validity, app links, and content rules.
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(import.meta.dirname, "..");
let errors = 0;

const ok = (msg) => console.log(`  ✓ ${msg}`);
const fail = (msg) => {
  console.error(`  ✗ ${msg}`);
  errors++;
};

console.log("Validating Pixel Universe repository...\n");

// 1. Check JS files parse cleanly
const jsDir = path.join(ROOT, "js");
const jsFiles = fs.readdirSync(jsDir).filter((f) => f.endsWith(".js"));
for (const file of jsFiles) {
  const full = path.join(jsDir, file);
  const code = fs.readFileSync(full, "utf8");
  try {
    new vm.Script(code, { filename: file });
    ok(`js/${file} syntax OK`);
  } catch (err) {
    fail(`js/${file} syntax error: ${err.message}`);
  }
}

// 2. Check HTML references exist
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const refs = [
  ...html.matchAll(/(?:href|src)="((?:css|js|assets)\/[^"]+)"/g),
].map((m) => m[1]);
for (const rel of refs) {
  if (fs.existsSync(path.join(ROOT, rel))) ok(`ref exists: ${rel}`);
  else fail(`missing reference: ${rel}`);
}

// 3. Ensure "hackathon" is removed from user-facing source code
for (const file of jsFiles) {
  const code = fs.readFileSync(path.join(jsDir, file), "utf8");
  if (/hackathon/i.test(code)) {
    fail(`found forbidden "hackathon" string in js/${file}`);
  }
}
if (/hackathon/i.test(html)) fail('found forbidden "hackathon" string in index.html');
else ok('zero "hackathon" references in HTML/JS');

// 4. Verify all 5 app links exist in config.js
const cfg = fs.readFileSync(path.join(jsDir, "config.js"), "utf8");
for (const app of ["Email", "GitHub", "LinkedIn", "Instagram", "Discord"]) {
  if (cfg.includes(`app: "${app}"`)) ok(`app link configured: ${app} ↗`);
  else fail(`missing app link: ${app}`);
}

// 5. Verify README SVGs and assets exist
for (const svgName of ["arish-character.svg", "arish-cast.svg"]) {
  const svgPath = path.join(ROOT, "assets", "readme", svgName);
  if (!fs.existsSync(svgPath)) {
    fail(`missing README SVG: assets/readme/${svgName}`);
  } else {
    const content = fs.readFileSync(svgPath, "utf8");
    if (content.startsWith("<svg") && content.includes("</svg>")) {
      ok(`valid SVG: assets/readme/${svgName} (${content.length.toLocaleString()} chars)`);
    } else {
      fail(`invalid SVG wrapper: assets/readme/${svgName}`);
    }
  }
}

// 6. Verify AI Art backend files exist & no secrets hardcoded in frontend JS
for (const rel of [".env.example", "api/generate-image.js"]) {
  if (fs.existsSync(path.join(ROOT, rel))) ok(`backend file exists: ${rel}`);
  else fail(`missing backend file: ${rel}`);
}
const aiClient = fs.readFileSync(path.join(jsDir, "ai-art.js"), "utf8");
if (/sk-[A-Za-z0-9]{16,}|AIza[0-9A-Za-z\-_]{20,}/.test(aiClient)) {
  fail("potential hardcoded API key detected in js/ai-art.js");
} else {
  ok("no hardcoded API keys in js/ai-art.js");
}

console.log(errors === 0 ? "\nAll checks passed!" : `\nFailed with ${errors} error(s).`);
process.exit(errors === 0 ? 0 : 1);
