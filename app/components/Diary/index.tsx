import { type DiaryEntry, getDiaryDate } from "../../lib/diary";
import DiaryContent from "../DiaryContent";
import DiaryHeader from "../DiaryHeader";
import styles from "./index.module.css";

type IconProps = {
  class?: string;
};

export function ArrowIcon({ class: className }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      class={className}
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M13.883 5.007l.058 -.005h.118l.058 .005l.06 .009l.052 .01l.108 .032l.067 .027l.132 .07l.09 .065l.081 .073l.083 .094l.054 .077l.054 .096l.017 .036l.027 .067l.032 .108l.01 .053l.01 .06l.004 .057l.002 .059v12c0 .852 -.986 1.297 -1.623 .783l-.084 -.076l-6 -6a1 1 0 0 1 -.083 -1.32l.083 -.094l6 -6l.094 -.083l.077 -.054l.096 -.054l.036 -.017l.067 -.027l.108 -.032l.053 -.01l.06 -.01z" />
    </svg>
  );
}

export function DiaryCalendar({ date }: { date: string }) {
  const { year, month, day, weekday } = getDiaryDate(date);

  return (
    <time class={styles.calendar} dateTime={date}>
      <span>{year}</span>
      <b>
        {Number(month)}
        <i>/</i>
        {Number(day)}
      </b>
      <span>{weekday}</span>
    </time>
  );
}

function DiaryEndLink() {
  return (
    <div class={styles.end}>
      <a href="/diary" class={styles.back}>
        <ArrowIcon />
        <span class={styles.backText}>日記一覧</span>
      </a>
    </div>
  );
}

type ListProps = {
  entries: DiaryEntry[];
};

export function DiaryList({ entries }: ListProps) {
  return (
    <>
      <DiaryHeader backHref="/" backLabel="もどる" />
      <main class={styles.root}>
        <div class={styles.journal}>
          <h1 class={styles.logo}>diary</h1>
          <span class={styles.journalNote}>日記と振り返り</span>
        </div>
        {entries.map((entry) => (
          <a key={entry.slug} class={styles.story} href={`/diary/${entry.slug}`}>
            <div class={styles.spread}>
              <DiaryCalendar date={entry.date} />
              <div class={styles.leaf}>
                <h2 class={styles.storyTitle}>
                  <span class={styles.titleText}>{entry.title}</span>
                  <ArrowIcon class={styles.next} />
                </h2>
                <p class={styles.excerpt}>{entry.excerpt}</p>
              </div>
            </div>
          </a>
        ))}
      </main>
    </>
  );
}

type ArticleProps = {
  entry: DiaryEntry;
};

export function DiaryArticle({ entry }: ArticleProps) {
  return (
    <>
      <DiaryHeader backHref="/diary" backLabel="日記一覧" />
      <main class={styles.root}>
        <div class={styles.spread}>
          <DiaryCalendar date={entry.date} />
          <div class={styles.leaf}>
            <h1 class={styles.articleTitle}>{entry.title}</h1>
            <DiaryContent slug={entry.slug} Content={entry.Content} />
          </div>
        </div>
        <DiaryEndLink />
      </main>
    </>
  );
}
