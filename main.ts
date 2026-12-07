// oneliner-roast-ai-agents — entry for make.fun's
// "Best One-Line Roast of AI Agents Wins" bounty.
//
// The program builds one single-sentence roast of overhyped AI agents,
// validates it against the bounty gate (UTF-8 text, 1-160 characters,
// not only whitespace, a single line), and writes it to entry.txt
// inside the output directory (default /output, overridable with
// MAKEFUN_OUTPUT_DIR for local testing).

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The roast, assembled from named parts so each beat of the joke is
// visible: the hype claim, the turn, and the three-item punch list.
const SUBJECT = "Your AI agent";
const HYPE_CLAIM = "didn't replace your job";
const TURN = "it just moved it to";
const PUNCH_LIST = [
  "approving its drafts",
  "fixing its mistakes",
  "explaining to your boss why it did the work twice",
];

const MAX_CHARS = 160;

// A small builder so the roast is assembled in one place from its
// named parts, instead of string interpolation scattered in main().
class RoastBuilder {
  private parts: string[] = [];

  add(text: string): RoastBuilder {
    this.parts.push(text);
    return this;
  }

  addPunchList(items: string[]): RoastBuilder {
    this.parts.push(items.join(", "));
    return this;
  }

  build(): string {
    return `${this.parts.join(" ")}.`;
  }
}

function buildRoast(): string {
  return new RoastBuilder()
    .add(`${SUBJECT} ${HYPE_CLAIM} — ${TURN}`)
    .addPunchList(PUNCH_LIST)
    .build();
}

// Gate validation, mirroring the bounty RULES.txt gate:
// UTF-8 text of 1 to 160 characters, not only white space, one line.
function validate(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("entry is blank or only whitespace");
  }
  if (line.length > MAX_CHARS) {
    throw new Error(`entry is ${line.length} characters, over the 160 cap`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (!line.toLowerCase().includes("ai agent")) {
    throw new Error("entry must roast AI agents");
  }
  // Single sentence: exactly one terminal period, at the very end, and
  // no other sentence-ending punctuation anywhere in the line.
  const terminators = line.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !line.endsWith(".")) {
    throw new Error("entry must be exactly one sentence");
  }
  // No sloppy spacing: no double spaces and no space before the period.
  if (line.includes("  ") || line.includes(" .")) {
    throw new Error("entry has sloppy spacing");
  }
}

function main(): void {
  const line = buildRoast();
  validate(line);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, line, "utf8");
  console.log(`Wrote ${line.length} characters to ${outPath}:`);
  console.log(line);
}

main();
