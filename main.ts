import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const POSTS_FILE = "POSTS.json";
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
copyFileSync(POSTS_FILE, join(outDir, "POSTS.json"));
const copied = readFileSync(join(outDir, "POSTS.json"), "utf8");
if (copied !== raw) {
  console.error("output copy differs from POSTS.json");
  process.exit(1);
}
console.log(`copied ${posts.length} post(s) to ${join(outDir, "POSTS.json")}`);
