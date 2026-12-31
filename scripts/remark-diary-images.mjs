import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SIZES_FILE = join(__dirname, "..", "app", "generated", "image-sizes.json");
const EXTERNAL_SRC = /^(?:[a-z][a-z\d+.-]*:|\/\/|\/|#)/i;

function resolveImageSrc(slug, src) {
  if (EXTERNAL_SRC.test(src)) {
    return src;
  }

  const name = src.replace(/^\.\//, "").split("/").pop() ?? src;

  return `/images/diary/${slug}/${name.replace(/\.(?:png|jpe?g)$/i, ".webp")}`;
}

function readSizes() {
  try {
    return JSON.parse(readFileSync(SIZES_FILE, "utf-8"));
  } catch {
    return {};
  }
}

function getAttribute(node, name) {
  return node.attributes?.find((attribute) => attribute.type === "mdxJsxAttribute" && attribute.name === name);
}

function setImageAttributes(node, slug, sizes) {
  const srcAttribute = getAttribute(node, "src");

  if (!srcAttribute || typeof srcAttribute.value !== "string") {
    return;
  }

  const resolved = resolveImageSrc(slug, srcAttribute.value);
  srcAttribute.value = resolved;

  if (!resolved.startsWith("/images/")) {
    return;
  }

  const size = sizes[resolved];

  if (size) {
    if (!getAttribute(node, "width")) {
      node.attributes.push({ type: "mdxJsxAttribute", name: "width", value: String(size.width) });
    }

    if (!getAttribute(node, "height")) {
      node.attributes.push({ type: "mdxJsxAttribute", name: "height", value: String(size.height) });
    }
  }

  if (!getAttribute(node, "loading")) {
    node.attributes.push({ type: "mdxJsxAttribute", name: "loading", value: "lazy" });
  }
}

function visit(node, slug, sizes) {
  if (!node || typeof node !== "object") {
    return;
  }

  if (node.type === "image" && typeof node.url === "string") {
    node.url = resolveImageSrc(slug, node.url);
  }

  if ((node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") && node.name === "img") {
    setImageAttributes(node, slug, sizes);
  }

  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      visit(child, slug, sizes);
    }
  }
}

// 日記のMDX内の相対画像パスを、ビルド時に生成したWebPと寸法へ置き換える
export default function remarkDiaryImages() {
  return (tree, file) => {
    const path = String(file.path ?? file.history?.[0] ?? "");
    const matched = path.match(/[/\\]data[/\\]diary[/\\]([^/\\]+)[/\\]index\.mdx$/);

    if (!matched) {
      return;
    }

    const slug = matched[1];
    const sizes = readSizes();

    visit(tree, slug, sizes);
  };
}
