import { profile } from "../../data/profile";
import { getAllDiaryEntries } from "../../lib/diary";
import BudouX from "../BudouX/budoux";
import Neko from "../Neko";
import styles from "./index.module.css";

export default function Meishi() {
  const hasDiary = getAllDiaryEntries().length > 0;

  return (
    <section id="home" class={styles.root}>
      <Neko class={styles.neko} />
      <h1 class={styles.heading}>
        <span class={styles.greeting}>はじめまして、</span>
        <span>
          <span class={styles.name}>{profile.name}</span>
          <span class={styles.suffix}>です。</span>
        </span>
      </h1>
      <div class={styles.description}>
        <p>
          <BudouX>{profile.meishiTitle}</BudouX>
        </p>
        <p class={styles.hobby}>
          <BudouX>{profile.interests[0]}</BudouX>
          <br />
          <BudouX>{profile.interests[1]}</BudouX>
        </p>
        {hasDiary && (
          <a class={styles.door} href="/diary">
            <span>日記をよむ</span>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path stroke="none" d="M0 0h24v24H0z" fill="none" />
              <path d="M13.883 5.007l.058 -.005h.118l.058 .005l.06 .009l.052 .01l.108 .032l.067 .027l.132 .07l.09 .065l.081 .073l.083 .094l.054 .077l.054 .096l.017 .036l.027 .067l.032 .108l.01 .053l.01 .06l.004 .057l.002 .059v12c0 .852 -.986 1.297 -1.623 .783l-.084 -.076l-6 -6a1 1 0 0 1 -.083 -1.32l.083 -.094l6 -6l.094 -.083l.077 -.054l.096 -.054l.036 -.017l.067 -.027l.108 -.032l.053 -.01l.06 -.01z" />
            </svg>
          </a>
        )}
      </div>
    </section>
  );
}
