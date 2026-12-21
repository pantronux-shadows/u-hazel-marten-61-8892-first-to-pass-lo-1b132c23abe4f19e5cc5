// Longest palindromic substring length per input line.
// Reads /input/<id>.in (MAKEFUN_INPUT_DIR when set) and writes
// /output/<id>.out (MAKEFUN_OUTPUT_DIR when set), one decimal integer per
// input line in order. Manacher's algorithm over the file's bytes: O(n)
// per line, correct on empty lines, case, spaces, punctuation and symbols.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Longest palindromic substring length of a string (Manacher over bytes). */
function longestPalindrome(s: string): number {
  const n = s.length;
  if (n === 0) return 0;
  // Transformed string with sentinels: ^#a#b#...#$. Length 2n+3.
  const t = new Uint16Array(2 * n + 3);
  for (let i = 1; i < t.length - 1; i += 2) t[i] = 0x23; // '#'
  t[0] = 0x5e; // '^'
  t[t.length - 1] = 0x24; // '$'
  for (let i = 0; i < n; i++) {
    t[2 * i + 2] = s.charCodeAt(i);
  }
  const p = new Uint16Array(t.length);
  let c = 0;
  let r = 0;
  let max = 0;
  for (let i = 1; i < t.length - 1; i++) {
    const mirror = 2 * c - i;
    p[i] = r > i ? Math.min(r - i, p[mirror]) : 0;
    while (t[i + 1 + p[i]] === t[i - 1 - p[i]]) p[i]++;
    if (i + p[i] > r) {
      c = i;
      r = i + p[i];
    }
    if (p[i] > max) max = p[i];
  }
  return max;
}

function main(): void {
  const names = readdirSync(INPUT_DIR).filter((name) => name.endsWith('.in'));
  for (const name of names) {
    const text = readFileSync(join(INPUT_DIR, name), 'utf8');
    // File ends with LF: splitting at LF leaves a trailing empty piece that
    // is not a line; drop it. Empty lines inside are real lines (answer 0).
    const lines = text.split('\n');
    if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
    const out = lines.map((line) => String(longestPalindrome(line))).join('\n') + '\n';
    writeFileSync(join(OUTPUT_DIR, `${name.slice(0, -3)}.out`), out, 'utf8');
  }
}

main();
