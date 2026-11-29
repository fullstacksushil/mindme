// From sf-kit. Folds the changelog fragments in changelog.d/ into CHANGELOG.md, then deletes them.
// Each PR writes its entry as its own file, changelog.d/<issue>-<slug>.md, so parallel PRs never edit one file.
// Run it in your release step: node scripts/fold-changelog.mjs
// The entries go below the first "## Unreleased" heading, else below the first heading, else at the top.
// The lowest issue number comes first.

import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const DIR = "changelog.d";
const FILE = "CHANGELOG.md";

const fragments = existsSync(DIR)
  ? readdirSync(DIR)
      .filter((f) => f.endsWith(".md"))
      .sort((a, b) => (parseInt(a, 10) || 0) - (parseInt(b, 10) || 0) || a.localeCompare(b))
  : [];
const entries = fragments.map((f) => readFileSync(`${DIR}/${f}`, "utf8").trim()).filter(Boolean);
if (!entries.length) {
  console.log(`No fragments in ${DIR}/.`);
  process.exit(0);
}

const lines = (existsSync(FILE) ? readFileSync(FILE, "utf8") : "# Changelog\n").split("\n");
let at = lines.findIndex((l) => /^##\s+\[?unreleased\]?/i.test(l));
if (at < 0) at = lines.findIndex((l) => /^#\s/.test(l));
const block = entries.join("\n").split("\n");
lines.splice(at + 1, 0, ...(at < 0 ? [...block, ""] : ["", ...block]));
writeFileSync(FILE, lines.join("\n"));
for (const f of fragments) rmSync(`${DIR}/${f}`);
console.log(`Folded ${fragments.length} fragments into ${FILE}.`);
