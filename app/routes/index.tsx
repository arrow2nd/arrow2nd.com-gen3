import { createRoute } from "honox/factory";
import About from "../components/About";
import DiarySection from "../components/DiarySection";
import Meishi from "../components/Meishi";
import Works from "../components/Works";
import { getAllDiaryEntries } from "../lib/diary";
import styles from "./index.module.css";

export default createRoute((c) => {
  return c.render(
    <main class={styles.main}>
      <Meishi />
      <About />
      <Works />
      <DiarySection entries={getAllDiaryEntries()} />
    </main>,
  );
});
