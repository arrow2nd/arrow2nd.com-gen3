import { createRoute } from "honox/factory";
import { buildDiaryFeed } from "../../lib/diary-feed";

export default createRoute((c) => {
  return c.body(buildDiaryFeed(), 200, { "Content-Type": "application/rss+xml; charset=utf-8" });
});
