import styles from "./index.module.css";

type Props = {
  atEnd?: boolean;
};

export default function Footer({ atEnd }: Props) {
  // SSG なのでビルド時の年で固定される(年が変わったら再ビルドで更新する想定)
  const year = new Date().getFullYear();

  return (
    <footer class={[styles.root, atEnd ? styles.atEnd : undefined].filter(Boolean).join(" ")}>© {year} arrow2nd</footer>
  );
}
