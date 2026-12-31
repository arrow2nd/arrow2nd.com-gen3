import type { FC, JSX } from "hono/jsx";
import { renderToString } from "hono/jsx/dom/server";
import type { DiaryEntry } from "../../lib/diary";
import { getImageSize } from "../../lib/image-sizes";
import MarkdownContent from "../MarkdownContent";
import styles from "./index.module.css";

const EXTERNAL_SRC = /^(?:[a-z][a-z\d+.-]*:|\/\/|\/|#)/i;

function resolveDiaryImageSrc(slug: string, src: string): string {
  if (EXTERNAL_SRC.test(src)) {
    return src;
  }

  const name = src.replace(/^\.\//, "").split("/").pop() ?? src;

  return `/images/diary/${slug}/${name.replace(/\.(?:png|jpe?g)$/i, ".webp")}`;
}

export function createDiaryComponents(slug: string): Record<string, FC> {
  const img: FC<JSX.IntrinsicElements["img"]> = ({ src, alt, ...props }) => {
    const resolved = resolveDiaryImageSrc(slug, String(src ?? ""));
    const size = resolved.startsWith("/images/") ? getImageSize(resolved) : {};

    return <img src={resolved} alt={alt ?? ""} {...size} loading="lazy" {...props} />;
  };

  return { img };
}

type ContentProps = {
  slug: string;
  Content: DiaryEntry["Content"];
};

export function renderDiaryHtml({ slug, Content }: ContentProps): string {
  return renderToString(<Content components={createDiaryComponents(slug)} />);
}

export default function DiaryContent({ slug, Content }: ContentProps) {
  return <MarkdownContent Content={Content} components={createDiaryComponents(slug)} class={styles.copy} />;
}
