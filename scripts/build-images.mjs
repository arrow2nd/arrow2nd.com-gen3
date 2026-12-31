// app/data/works/<category>/<slug> と app/data/diary/<slug> の画像(PNG/JPEG)を sharp で WebP に変換し、
// public/images/works/<slug>/<name>.webp / public/images/diary/<slug>/<name>.webp として配信用に出力する。
// dev / build の先頭で実行される（package.json で連結）。
//
// 出力が入力より新しい場合はスキップする mtime 比較の増分ビルド。
//
// 実行: node scripts/build-images.mjs

import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const WORKS_DIR = join(ROOT, "app", "data", "works");
const DIARY_DIR = join(ROOT, "app", "data", "diary");
const OUT_DIR = join(ROOT, "public", "images");
// <img> の width / height に使う寸法の一覧。app/lib/image-sizes.ts が読み込む
const SIZES_FILE = join(ROOT, "app", "generated", "image-sizes.json");

function collectSlugPngs(result, kind, slugDir) {
  const slug = basename(slugDir);

  for (const entry of readdirSync(slugDir)) {
    if (/\.(?:png|jpe?g)$/i.test(entry)) {
      const name = entry.replace(/\.(?:png|jpe?g)$/i, "");

      result.push({
        input: join(slugDir, entry),
        output: join(OUT_DIR, kind, slug, `${name}.webp`),
        url: `/images/${kind}/${slug}/${name}.webp`,
      });
    }
  }
}

// app/data/works/<category>/<slug> と app/data/diary/<slug> の画像を列挙する
function collectPngs() {
  const result = [];

  if (existsSync(WORKS_DIR)) {
    for (const category of readdirSync(WORKS_DIR, { withFileTypes: true })) {
      if (!category.isDirectory()) {
        continue;
      }

      const categoryDir = join(WORKS_DIR, category.name);

      for (const slug of readdirSync(categoryDir, { withFileTypes: true })) {
        if (!slug.isDirectory()) {
          continue;
        }

        collectSlugPngs(result, "works", join(categoryDir, slug.name));
      }
    }
  }

  if (existsSync(DIARY_DIR)) {
    for (const slug of readdirSync(DIARY_DIR, { withFileTypes: true })) {
      if (!slug.isDirectory()) {
        continue;
      }

      collectSlugPngs(result, "diary", join(DIARY_DIR, slug.name));
    }
  }

  return result;
}

async function main() {
  const pngs = collectPngs();
  let converted = 0;
  let skipped = 0;
  const sizes = {};

  for (const { input, output, url } of pngs) {
    // WebP化で寸法は変わらないので、変換をスキップした画像も元のPNGから読む
    const { width, height } = await sharp(input).metadata();
    sizes[url] = { width, height };

    mkdirSync(dirname(output), { recursive: true });

    // 出力が入力より新しければ変換不要（増分ビルド）
    if (existsSync(output) && statSync(output).mtimeMs >= statSync(input).mtimeMs) {
      skipped++;
      continue;
    }

    // quality 80 / アルファ保持で WebP 化する
    await sharp(input).webp({ quality: 80 }).toFile(output);
    converted++;
  }

  mkdirSync(dirname(SIZES_FILE), { recursive: true });
  writeFileSync(SIZES_FILE, `${JSON.stringify(sizes, null, 2)}\n`);

  console.log(`WebP変換: ${converted} 件変換, ${skipped} 件スキップ (合計 ${pngs.length})`);
}

main();
