# プロジェクト構成

HonoX + hono/jsx + CSS Modules + SSG。ページはCloudflare Workersのstatic assetsとして配信する。配信用Workerは `/mcp` と `/theme.json` の動的処理に加え、トップ・作品ページの `Accept` ヘッダーでHTMLとMarkdownを切り替える。

- React は使っていない。JSX は `hono/jsx`(サーバー) / `hono/jsx/dom`(islands)。React 専用ライブラリは動かない
- ページは `/`(ペライチ)と `/works/:slug`(作品詳細)のみ。作品詳細は通常のページ遷移で表示する
- 作品データは `app/data/works/<category>/<slug>/index.mdx`(元画像PNGも同ディレクトリ)。frontmatter(title/images/link/createdAt)は remark-mdx-frontmatter でビルド時に展開され、`app/lib/works.ts` の `import.meta.glob` で集約される
- `<img>` の `width` / `height` は `scripts/build-images.mjs` が生成する `app/generated/image-sizes.json`(Git管理外)から `app/lib/image-sizes.ts` 経由で取る。dev / build の先頭で生成される

## 日記

- 記事データは `app/data/diary/<slug>/index.mdx`。frontmatter は `title` と `date`(YYYY-MM-DD) が必須
- 画像は記事と同じディレクトリに PNG/JPEG を置き、MDX から `./name.png` で参照する。`scripts/build-images.mjs` が `public/images/diary/<slug>/<name>.webp` に変換し、`scripts/remark-diary-images.mjs` が参照先と寸法を書き換える
- 一覧 `/diary`、記事 `/diary/:slug`、RSS `/diary/feed.xml` を SSG で生成する。記事の Markdown 配信はしない
- トップの `/` には最新3本の日記セクション(`#diary`)を表示する。BottomMenu は記事があるときは扇の5つ目に Diary を出し、Works のポップアップは作品の4カテゴリだけにする。記事が0本のときはセクションも Diary も出さない

## CSS Modules の配線(壊さないこと)

Vite/honox の制約を回避するための3点セット。どれか欠けると本番でスタイルが消える。

1. `vite.config.ts` の `build.cssCodeSplit: false` — 全CSSを単一アセットに集約
2. `app/client.ts` の `import.meta.glob("./**/*.module.css", { eager: true })` + globalThis への参照保持 — Vite は CSS Modules の export 未使用だと CSS ごと tree-shake する
3. `app/components/AppCss` — manifest の `"style.css"` キーを `<link>` に解決(honox の `<Script>` は CSS をリンクしない)

## SSG

`pnpm build` = client ビルド → SSR ビルド(dist/index.js) → `scripts/build-ssg.mjs` が `toSSG` で静的化。
`@hono/vite-ssg` は内部の ssrLoadModule が CSS Modules と非互換なので使わない。
動的ルートは `ssgParams`(hono/ssg) で slug を列挙する。
作品のMDX原文は同じビルドで `/works/:slug.md` にコピーする。Markdownの配信確認は `pnpm build` 後の `pnpm preview` を使う。
配信用WorkerはMarkdownの応答の末尾に、訪問したエージェントへ贈る二つ名を足す。語の一覧と文面は `worker/epithet.ts` にある。
トップの `/index.md` は `app/server.ts` で登録し、HTMLと共有する `app/data/profile.ts` と作品データから生成する。
エージェント向けの案内を書いた `/llms.txt` も `app/server.ts` で登録し、同じビルドで静的ファイルにする。

## Ruru連携

- 配信用Workerは `worker/index.ts`。SSG用の `dist/index.js` とは別に扱う。
- 配色検証は `shared/theme.ts`。明度・彩度の生成規則をCSS側で変更した場合、検証も同時に変更する。
- コメントは作品ディレクトリの `ruru-comment.json`。通常ビルドからRuruを呼び出さない。
- Workerの型は `pnpm typegen` で生成する。生成ファイルはGit管理外。Node.js 24以上で `pnpm typecheck` を実行する。

## dev の注意点

- **ファイル編集が dev サーバーに反映されないことがある**(mdx に限らず tsx/css でも発生)。OSレベルの inotify イベントは正常に発火しているが、vite の moduleGraph が invalidate されないケースを複数回観測した(原因未特定)。「修正したのに変わらない」と感じたら、まず**サーバー再起動 + ブラウザのハードリロード**で切り分けること。本番ビルドでは起きない
- islands を追加した直後にハイドレーションされない場合、ブラウザが `node_modules/.vite/deps/honox_client.js` を immutable キャッシュしている → ハードリロード(キャッシュ無視)で解消
