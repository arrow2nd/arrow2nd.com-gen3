import { raw } from "hono/html";
import type { Child } from "hono/jsx";
import { jsxRenderer } from "hono/jsx-renderer";
import { Script } from "honox/server";
import { parseThemeInput } from "../../shared/theme-input";
import AppCss from "../components/AppCss";
import Footer from "../components/Footer";
import BottomMenu from "../islands/BottomMenu";
import { getAllDiaryEntries } from "../lib/diary";
import { buildPersonJsonLd, type JsonLd, JsonLdScript } from "../lib/json-ld";
import { toAbsoluteUrl } from "../lib/site";

type RendererComponentProps = {
  children?: Child;
  title?: string;
  description?: string;
  imageUrl?: string;
  url?: string;
  article?: boolean;
  markdown?: boolean;
  diary?: boolean;
  jsonLd?: JsonLd | JsonLd[];
};

const DEFAULT_IMAGE_URL = "https://avatars.githubusercontent.com/u/44780846?v=4";

export default jsxRenderer((props, c) => {
  const {
    children,
    title = "arrow2nd",
    description = "arrow2nd のポートフォリオサイト",
    imageUrl = DEFAULT_IMAGE_URL,
    url = c.req.path,
    article = false,
    markdown,
    diary = false,
    jsonLd = [],
  } = props as RendererComponentProps;
  const jsonLdGraph = [buildPersonJsonLd(), ...(Array.isArray(jsonLd) ? jsonLd : [jsonLd])];
  const hasDiary = getAllDiaryEntries().length > 0;
  const canonicalUrl = toAbsoluteUrl(url);
  const ogImageUrl = toAbsoluteUrl(imageUrl);
  const markdownUrl =
    markdown === false
      ? undefined
      : article
        ? `${canonicalUrl}.md`
        : url === "/"
          ? toAbsoluteUrl("/index.md")
          : undefined;

  return (
    <html lang="ja">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="image" content={ogImageUrl} />
        <link rel="canonical" href={canonicalUrl} />
        {markdownUrl && <link rel="alternate" type="text/markdown" href={markdownUrl} />}
        {diary && (
          <link
            rel="alternate"
            type="application/rss+xml"
            title="arrow2nd の日記"
            href={toAbsoluteUrl("/diary/feed.xml")}
          />
        )}
        <link rel="icon" href="/favicon.ico" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content={article ? "article" : "website"} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={ogImageUrl} />
        <meta name="twitter:card" content={article ? "summary_large_image" : "summary"} />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImageUrl} />
        <JsonLdScript data={jsonLdGraph} />
        {import.meta.env.PROD && (
          // 初期色からの遷移を防ぐため、保存色をスタイルシートの読み込み前に適用する。
          <script>
            {raw(`try {
              const theme = (${parseThemeInput.toString()})(JSON.parse(localStorage.getItem("theme")));
              if (theme) {
                document.documentElement.style.setProperty("--color-base", "oklch(40% " + theme.chroma + " " + theme.hue + ")");
              }
            } catch {}`)}
          </script>
        )}
        <AppCss />
        <Script src="/app/client.ts" async />
      </head>
      <body class={diary ? "diary" : undefined}>
        {children}
        {diary ? (
          <>
            <Footer atEnd />
            <BottomMenu atEnd hasDiary={hasDiary} />
          </>
        ) : (
          <>
            <BottomMenu hasDiary={hasDiary} />
            <Footer />
          </>
        )}
      </body>
    </html>
  );
});
