import type { FC } from "hono/jsx";
import { renderDiaryHtml } from "../components/DiaryContent";

type DiaryFrontmatter = {
  title: string;
  // ISO 形式 (YYYY-MM-DD)。このまま文字列比較でソートできる
  date: string;
};

type DiaryModule = {
  default: FC<{ components?: Record<string, FC> }>;
  frontmatter: DiaryFrontmatter;
};

export type DiaryEntry = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  Content: DiaryModule["default"];
};

export type DiaryDate = {
  year: string;
  month: string;
  day: string;
  weekday: string;
};

const modules = import.meta.glob<DiaryModule>("../data/diary/*/index.mdx", { eager: true });

function parseDiaryDate(value: string): DiaryDate {
  const matched = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!matched) {
    throw new Error(`日記の日付が不正です: ${value}`);
  }

  const year = Number(matched[1]);
  const month = Number(matched[2]);
  const day = Number(matched[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new Error(`日記の日付が存在しません: ${value}`);
  }

  const weekdays = ["Sun.", "Mon.", "Tue.", "Wed.", "Thu.", "Fri.", "Sat."];

  return {
    year: matched[1],
    month: matched[2],
    day: matched[3],
    weekday: weekdays[date.getUTCDay()],
  };
}

export function getDiaryDate(date: string): DiaryDate {
  return parseDiaryDate(date);
}

export function formatRfc822Date(date: string): string {
  const { year, month, day } = parseDiaryDate(date);

  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).toUTCString();
}

function decodeHtmlEntities(text: string): string {
  const named: Record<string, string> = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    quot: '"',
  };

  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, code: string) => {
    if (code.startsWith("#x") || code.startsWith("#X")) {
      return String.fromCodePoint(Number.parseInt(code.slice(2), 16));
    }

    if (code.startsWith("#")) {
      return String.fromCodePoint(Number.parseInt(code.slice(1), 10));
    }

    return named[code.toLowerCase()] ?? entity;
  });
}

function extractExcerpt(html: string): string {
  for (const matched of html.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/g)) {
    const text = decodeHtmlEntities(matched[1].replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, ""))
      .replace(/\s+/g, " ")
      .trim();

    if (text) {
      return text;
    }
  }

  return "";
}

const diaries: DiaryEntry[] = Object.entries(modules)
  .flatMap(([path, mod]) => {
    const matched = path.match(/diary\/([^/]+)\/index\.mdx$/);

    if (!matched) {
      return [];
    }

    const [, slug] = matched;
    const { title, date } = mod.frontmatter ?? {};

    if (typeof title !== "string" || title.trim() === "") {
      throw new Error(`日記の題名がありません: ${path}`);
    }

    if (typeof date !== "string" || date.trim() === "") {
      throw new Error(`日記の日付がありません: ${path}`);
    }

    parseDiaryDate(date);

    const entry: DiaryEntry = {
      slug,
      title,
      date,
      excerpt: "",
      Content: mod.default,
    };

    entry.excerpt = extractExcerpt(renderDiaryHtml(entry));

    return [entry];
  })
  // 新しい日記から順に並べる。同じ日付なら slug で順序を固定する
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

export function getAllDiaryEntries(): DiaryEntry[] {
  return diaries;
}

export function getDiaryBySlug(slug: string): DiaryEntry | undefined {
  return diaries.find((entry) => entry.slug === slug);
}

export function getAllDiarySlugs(): string[] {
  return diaries.map((entry) => entry.slug);
}
