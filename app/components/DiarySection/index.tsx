import type { DiaryEntry } from "../../lib/diary";
import { ArrowIcon, DiaryCalendar } from "../Diary";
import diaryStyles from "../Diary/index.module.css";
import styles from "./index.module.css";

type Props = {
  entries: DiaryEntry[];
};

export default function DiarySection({ entries }: Props) {
  if (entries.length === 0) {
    return null;
  }

  return (
    <section id="diary" class={styles.root}>
      <h2 class={styles.heading}>diary</h2>
      <div class={styles.entries}>
        {entries.slice(0, 3).map((entry) => (
          <a key={entry.slug} class={diaryStyles.story} href={`/diary/${entry.slug}`}>
            <div class={diaryStyles.spread}>
              <DiaryCalendar date={entry.date} />
              <div class={diaryStyles.leaf}>
                <h3 class={diaryStyles.storyTitle}>
                  <span class={diaryStyles.titleText}>{entry.title}</span>
                  <ArrowIcon class={diaryStyles.next} />
                </h3>
                <p class={diaryStyles.excerpt}>{entry.excerpt}</p>
              </div>
            </div>
          </a>
        ))}
      </div>
      <div class={styles.end}>
        <a href="/diary" class={styles.more}>
          <span>一覧を見る</span>
          <ArrowIcon class={styles.moreArrow} />
        </a>
      </div>
    </section>
  );
}
