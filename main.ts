// Wallet Horoscopes for Next Week — Node 24, standard library only.
//
// The program emits one line — next week's horoscope for a crypto wallet
// — as /output/entry.txt. The text is assembled from clauses joined by
// single spaces; the file holds exactly the line, with no trailing
// newline, inside the gate's 1-140 character and 20-word limits.
//
// When run outside the grader's container, set MAKEFUN_OUTPUT_DIR to
// stand in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output is fully deterministic: no network access, no randomness,
// and nothing read from the clock or the environment besides the
// optional output-directory override above.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The gate's limits for this competition.
const LIMITS = { minChars: 1, maxChars: 140, maxWords: 20 } as const;

// The line, as clauses. The joiner is a single space; keeping the
// clauses separate makes the line readable clause by clause.
const SEGMENTS = [
  'Mercury enters your gas fees:',
  'Tuesday you will pay $42 to move $3 of dust,',
  'and call it positioning.',
] as const;

// Assemble the line from its clauses.
function assemble(segments: readonly string[]): string {
  return segments.join(' ');
}

// Count Unicode code points, not UTF-16 units.
function countChars(text: string): number {
  return [...text].length;
}

// Count words, split on runs of whitespace.
function countWords(text: string): number {
  return text.trim().split(/\s+/).length;
}

// Check the assembled line against the gate; return its size.
function checkEntry(text: string): { chars: number; words: number } {
  const chars = countChars(text);
  const words = countWords(text);
  if (text.trim().length === 0) {
    throw new Error('entry must not be blank');
  }
  if (chars < LIMITS.minChars || chars > LIMITS.maxChars) {
    throw new Error(
      `entry must be ${LIMITS.minChars}-${LIMITS.maxChars} characters, got ${chars}`,
    );
  }
  if (words > LIMITS.maxWords) {
    throw new Error(`entry must be at most ${LIMITS.maxWords} words, got ${words}`);
  }
  return { chars, words };
}

// Resolve the output directory, defaulting to the grader's /output.
function outputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  return override !== undefined && override !== '' ? override : '/output';
}

function run(): void {
  const text = assemble(SEGMENTS);
  const { chars, words } = checkEntry(text);
  const dir = outputDir();
  const entryPath = join(dir, 'entry.txt');
  mkdirSync(dir, { recursive: true });
  writeFileSync(entryPath, text, 'utf8');
  console.log(`entry written to ${entryPath} (${chars} chars, ${words} words)`);
}

run();
