import { createRoute } from "honox/factory";
import { DiaryList } from "../../components/Diary";
import { getAllDiaryEntries } from "../../lib/diary";

export default createRoute((c) => {
  return c.render(<DiaryList entries={getAllDiaryEntries()} />, {
    title: "日記 | arrow2nd",
    description: "日記と振り返り",
    url: "/diary",
    diary: true,
  });
});
