import { formatRfc822Date, getAllDiaryEntries } from "./diary";
import { toAbsoluteUrl } from "./site";

const XML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => XML_ENTITIES[char]);
}

export function buildDiaryFeed(): string {
  const entries = getAllDiaryEntries();
  const channelLink = toAbsoluteUrl("/diary");
  const feedUrl = toAbsoluteUrl("/diary/feed.xml");

  const items = entries.map((entry) => {
    const link = toAbsoluteUrl(`/diary/${entry.slug}`);

    return [
      "<item>",
      `<title>${escapeXml(entry.title)}</title>`,
      `<link>${escapeXml(link)}</link>`,
      `<guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `<pubDate>${formatRfc822Date(entry.date)}</pubDate>`,
      `<description>${escapeXml(entry.excerpt)}</description>`,
      "</item>",
    ].join("");
  });

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "<channel>",
    `<title>${escapeXml("arrow2nd の日記")}</title>`,
    `<link>${escapeXml(channelLink)}</link>`,
    `<description>${escapeXml("日記と振り返り")}</description>`,
    "<language>ja</language>",
    `<atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    ...(entries[0] ? [`<lastBuildDate>${formatRfc822Date(entries[0].date)}</lastBuildDate>`] : []),
    ...items,
    "</channel>",
    "</rss>",
  ];

  return `${lines.join("\n")}\n`;
}
