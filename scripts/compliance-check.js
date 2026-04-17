#!/usr/bin/env node
/**
 * Scans lib/ and src/ for disallowed religious or sectarian vocabulary in shipped source.
 * Excludes test files and this script. Exit 0 = Pass, 1 = Fail.
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SCAN_DIRS = ["lib", "src"];

/** Substrings (case-insensitive). Tuned to reduce false positives in technical prose. */
const FORBIDDEN = [
  "sanctuary",
  "apostolic",
  "ecclesiastical",
  "liturgical",
  "sermon",
  "gospel",
  "scripture",
  "cathedral",
  "mosque",
  "synagogue",
  "baptism",
  "communion",
  "vespers",
  "matins",
  "evangelical",
  "pentecostal",
  "rabbinical",
  "imam",
  "ayatollah",
  "monastery",
  "nunnery",
  "parishioner",
  "clergy",
  "ordination",
  "sacrament",
  "catechism",
  "talmud",
  "quran",
  "koran",
  "bhagavad",
  "dharma",
  "nirvana",
];

const EXCLUDE_DIR = new Set(["node_modules", ".next", "dist", "coverage", ".git"]);
const EXCLUDE_FILE = /\.(test|spec)\.(tsx?|jsx?)$/;

function shouldSkipFile(rel) {
  if (rel.includes(`${path.sep}scripts${path.sep}`)) return true;
  if (EXCLUDE_FILE.test(rel)) return true;
  return false;
}

function walk(dir, relBase, out) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const ent of entries) {
    const abs = path.join(dir, ent.name);
    const rel = path.join(relBase, ent.name);
    if (ent.isDirectory()) {
      if (EXCLUDE_DIR.has(ent.name)) continue;
      walk(abs, rel, out);
    } else if (ent.isFile()) {
      const ext = path.extname(ent.name).toLowerCase();
      if (![".ts", ".tsx", ".js", ".jsx", ".css", ".md"].includes(ext)) continue;
      if (shouldSkipFile(rel)) continue;
      out.push({ abs, rel: rel.split(path.sep).join("/") });
    }
  }
}

function main() {
  const files = [];
  for (const d of SCAN_DIRS) {
    const rootDir = path.join(ROOT, d);
    if (!fs.existsSync(rootDir)) continue;
    walk(rootDir, d, files);
  }

  const hits = [];
  for (const { abs, rel } of files) {
    const text = fs.readFileSync(abs, "utf8");
    const lower = text.toLowerCase();
    for (const word of FORBIDDEN) {
      if (lower.includes(word.toLowerCase())) {
        hits.push({ file: rel, word });
      }
    }
  }

  const identityPath = path.join(ROOT, "lib", "config", "identity.ts");
  let identityOk = false;
  if (fs.existsSync(identityPath)) {
    const idText = fs.readFileSync(identityPath, "utf8");
    identityOk =
      idText.includes("Kym The CEO") &&
      idText.includes("OWNER_IDENTITY") &&
      idText.includes("AGENCY_ROYALTY_RATE");
  }

  console.log("Kym & Co. AI Film Studio — compliance check");
  console.log("—".repeat(48));
  console.log(`Scanned directories: ${SCAN_DIRS.join(", ")}`);
  console.log(`Files scanned: ${files.length}`);
  console.log(`Owner identity file present: ${identityOk ? "yes" : "no"}`);

  if (!identityOk) {
    console.log("\nFAIL: lib/config/identity.ts must define Kym The CEO and STUDIO_CONFIG anchors.");
    process.exit(1);
  }

  if (hits.length > 0) {
    console.log("\nFAIL: potential neutrality violations:");
    const byFile = new Map();
    for (const h of hits) {
      if (!byFile.has(h.file)) byFile.set(h.file, new Set());
      byFile.get(h.file).add(h.word);
    }
    for (const [file, words] of byFile) {
      console.log(`  ${file}: ${[...words].join(", ")}`);
    }
    process.exit(1);
  }

  console.log("\nPass — no forbidden keywords found in scanned paths.");
  process.exit(0);
}

main();
