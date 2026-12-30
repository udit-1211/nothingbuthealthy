#!/usr/bin/env node
// Regenerates `src/fonts/material-symbols-outlined.woff2`, a subset of the
// Material Symbols Outlined font containing only the icons the site uses.
//
// Run `npm run icons:subset` after adding a new icon name anywhere in `src/`.
// Icons missing from the subset render as their literal name (e.g. "home").
//
// Icon names are collected from `icon="name"`, `icon: "name"` and
// `icon={cond ? "a" : "b"}` patterns, which covers every `<MaterialIcon>` use.

import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "src");
const outFile = join(srcDir, "fonts", "material-symbols-outlined.woff2");

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    return /\.(tsx?|jsx?)$/.test(name) ? [path] : [];
  });
}

const names = new Set();
const patterns = [
  /\bicon="([a-z0-9_]+)"/g,
  /\bicon:\s*"([a-z0-9_]+)"/g,
  /\bicon=\{[^}]*\}/g,
];
for (const file of walk(srcDir)) {
  const code = readFileSync(file, "utf8");
  for (const re of patterns) {
    for (const match of code.matchAll(re)) {
      if (match[1]) {
        names.add(match[1]);
      } else {
        for (const lit of match[0].matchAll(/"([a-z0-9_]+)"/g)) names.add(lit[1]);
      }
    }
  }
}

// Google Fonts requires the icon list to be sorted alphabetically.
const iconNames = [...names].sort();
// `wght` is pinned to 400 because `.material-symbols-outlined` always sets
// `font-variation-settings: "wght" 400`; only the FILL axis varies.
const cssUrl =
  "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@400,0..1" +
  `&icon_names=${iconNames.join(",")}&display=block`;

const css = await fetch(cssUrl, {
  headers: {
    // A modern UA makes Google Fonts return woff2.
    "User-Agent":
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36",
  },
}).then((r) => {
  if (!r.ok) throw new Error(`Google Fonts CSS request failed: ${r.status}`);
  return r.text();
});

const fontUrl = css.match(/src:\s*url\(([^)]+)\)\s*format\('woff2'\)/)?.[1];
if (!fontUrl) throw new Error(`No woff2 URL in Google Fonts response:\n${css}`);

const font = Buffer.from(await fetch(fontUrl).then((r) => r.arrayBuffer()));
writeFileSync(outFile, font);
console.log(
  `Wrote ${outFile} (${(font.length / 1024).toFixed(1)} KiB, ${iconNames.length} icons):\n${iconNames.join(" ")}`,
);
