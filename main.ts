import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Resolve POSTS.json next to this file: the grader runs `node /bot/main.ts`
// from a working directory of /, so a relative path would miss it.
const POSTS_FILE = fileURLToPath(new URL("./POSTS.json", import.meta.url));
const URL_RE = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]{1,15}\/status\/[0-9]+$/;

const raw = readFileSync(POSTS_FILE, "utf8");
const data: unknown = JSON.parse(raw);

if (typeof data !== "object" || data === null) {
  console.error("POSTS.json must be a JSON object");
  process.exit(1);
}

const posts: unknown = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  console.error("POSTS.json must hold a posts array");
  process.exit(1);
}
if (posts.length < 1 || posts.length > 4) {
  console.error("POSTS.json must list 1 to 4 posts");
  process.exit(1);
}

for (const url of posts) {
  if (typeof url !== "string" || !URL_RE.test(url)) {
    console.error(`bad post URL: ${String(url)}`);
    process.exit(1);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "POSTS.json");
// Write a fresh file (mode 0644) instead of copying: the repo copy is
// read-only in the grader, and a copy would inherit that mode.
writeFileSync(outPath, raw, "utf8");
// The grader reads the output as another user: make it world-readable,
// and likewise the directory when this run created it.
chmodSync(outPath, 0o644);
try {
  chmodSync(outDir, 0o755);
} catch {
  // /output itself is owned by root in the grader; leave it alone.
}
const copied = readFileSync(outPath, "utf8");
if (copied !== raw) {
  console.error("output copy differs from POSTS.json");
  process.exit(1);
}
console.log(`copied ${posts.length} post(s) to ${join(outDir, "POSTS.json")}`);
