// 作品と日記の PNG/JPEG は WebP に変換し、WebP/GIF はそのまま public/images に複製する。
// dev / build の先頭で実行される（package.json で連結）。
//
// 出力が入力より新しい場合はスキップする mtime 比較の増分ビルド。
//
// 実行: node scripts/build-images.mjs

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const WORKS_DIR = join(ROOT, "app", "data", "works");
const DIARY_DIR = join(ROOT, "app", "data", "diary");
const OUT_DIR = join(ROOT, "public", "images");
// <img> の width / height に使う寸法の一覧。app/lib/image-sizes.ts が読み込む
const SIZES_FILE = join(ROOT, "app", "generated", "image-sizes.json");

function collectSlugImages(result, kind, slugDir) {
  const slug = basename(slugDir);

  for (const entry of readdirSync(slugDir)) {
    const ext = extname(entry).toLowerCase();
    const copy = ext === ".webp" || ext === ".gif";
    if (!copy && ![".png", ".jpg", ".jpeg"].includes(ext)) {
      continue;
    }

    const filename = copy ? entry : `${basename(entry, extname(entry))}.webp`;
    result.push({
      input: join(slugDir, entry),
      output: join(OUT_DIR, kind, slug, filename),
      url: `/images/${kind}/${slug}/${filename}`,
      copy,
    });
  }
}

// app/data/works/<category>/<slug> と app/data/diary/<slug> の画像を列挙する
function collectImages() {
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

        collectSlugImages(result, "works", join(categoryDir, slug.name));
      }
    }
  }

  if (existsSync(DIARY_DIR)) {
    for (const slug of readdirSync(DIARY_DIR, { withFileTypes: true })) {
      if (!slug.isDirectory()) {
        continue;
      }

      collectSlugImages(result, "diary", join(DIARY_DIR, slug.name));
    }
  }

  return result;
}

async function main() {
  const images = collectImages();
  let processed = 0;
  let skipped = 0;
  const sizes = {};

  for (const { input, output, url, copy } of images) {
    // 出力をスキップした画像も元画像から寸法を取得する
    const { width, height } = await sharp(input).metadata();
    sizes[url] = { width, height };

    mkdirSync(dirname(output), { recursive: true });

    // 出力が入力より新しければ変換不要（増分ビルド）
    if (existsSync(output) && statSync(output).mtimeMs >= statSync(input).mtimeMs) {
      skipped++;
      continue;
    }

    if (copy) {
      // アニメーションを維持するため再エンコードしない
      copyFileSync(input, output);
    } else {
      // quality 80 / アルファ保持で WebP 化する
      await sharp(input).webp({ quality: 80 }).toFile(output);
    }
    processed++;
  }

  mkdirSync(dirname(SIZES_FILE), { recursive: true });
  writeFileSync(SIZES_FILE, `${JSON.stringify(sizes, null, 2)}\n`);

  console.log(`画像出力: ${processed} 件出力, ${skipped} 件スキップ (合計 ${images.length})`);
}

main();
