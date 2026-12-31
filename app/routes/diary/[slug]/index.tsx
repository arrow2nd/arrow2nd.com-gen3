import { ssgParams } from "hono/ssg";
import { createRoute } from "honox/factory";
import { DiaryArticle } from "../../../components/Diary";
import { getAllDiarySlugs, getDiaryBySlug } from "../../../lib/diary";

export default createRoute(
  // SSG 時に全 slug を列挙して、具象パスでレンダリングさせる
  ssgParams(() => getAllDiarySlugs().map((slug) => ({ slug }))),
  (c) => {
    const entry = getDiaryBySlug(c.req.param("slug") ?? "");

    if (!entry) {
      return c.notFound();
    }

    return c.render(<DiaryArticle entry={entry} />, {
      title: `${entry.title} | arrow2nd`,
      description: entry.excerpt,
      url: `/diary/${entry.slug}`,
      article: true,
      markdown: false,
      diary: true,
    });
  },
);
