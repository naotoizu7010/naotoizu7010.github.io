# トップページ Handoff

新トップページ (`/`) の実装メモ。作業を引き継ぐとき、または中断した作業を再開するときに読む。

作業ブランチ: `claude/hero-video`

## いまの状態

`https://www.japanwave.co.jp/` のレイアウトを参考に、トップページだけを組み直したもの。
**配色とフォントは旧デザイン (`src/styles/data-flow/`) の値をそのまま使っていて、変更していない。**

セクションの並び:

| # | セクション | 背景 | ファイル |
| --- | --- | --- | --- |
| 1 | ヒーロー | 動画 (`Intro.astro`) | `src/components/home/Hero.astro` |
| — | News (お知らせ) | 白 | `src/components/home/News.astro` (中身は `content.ts` の `news`。新しい3件だけを出し、全件は `/news`。0件なら出ない) |
| — | ~~Mission (My Theme)~~ | 白 | `src/components/home/Mission.astro` **← 非表示中** |
| 2 | About + 基本情報 | 薄グレー | `src/components/home/About.astro` |
| — | ~~Activities~~ | 白 | `src/components/home/Activities.astro` **← 非表示** |
| 3 | Personality | 濃紺 (上は斜めカット) | `src/components/home/Personality.astro` |
| 4 | Links | 白 (ダークでは地の色) | `src/components/home/Links.astro` |
| 5 | フッター | 濃紺 | `src/components/home/Footer.astro` |

Activities を戻すときは、`HomePage.astro` の2か所のコメントを外し、`content.ts` の `nav` に
`{ label: 'Activities', href: '#activities' }` を足す。あわせて `Personality.astro` の `hp-cut` と、
`tokens.css` のダークの `--hp-ink` (元は `#060813`)、`.hp-section--ink + .hp-section--paper` の行、`sections.css` の `#personality` の行も元に戻し、見出しの上の番号 (`02 / Personality`) を 03 にする。

フッターは旧トップページ (data-flow 版) の markup をそのまま使っている。
背景のグリッド・流れる曲線・ドットのアニメーションも旧版のまま (`src/scripts/data-flow-bg.ts`)。

## Personality の流れるカード

斜めに立てた趣味のカードが右から左へ流れ続ける。カードは押しても移動しない。

- 趣味の名前と並び順: `src/data/hobbies.ts`
- 絵とアイコン: `src/components/hobby/HobbyArt.astro` / `HobbyIcon.astro`
- 色・傾き・大きさ: `src/styles/hobby.css`。カードには naoto palette の7色と無彩色を使っている
- 流れる速さ・ドラッグ: `src/scripts/hobby-rail.ts` の `SPEED` など
- 趣味を足すときは、`hobbies.ts`・`HobbyArt.astro`・`HobbyIcon.astro`・`hobby.css` の4か所に足す

## ローディングとオープニング

最初に開いたときは、ローディング画面 → 動画を全画面で再生 → 引きの途中（7.2秒）でヘッダーと見出しを出す。
2周目からは見出しの後ろで流れる。動画は17.9秒で繰り返す。

- 仕組みと流さない条件: `src/components/home/Intro.astro` の先頭のコメント
- 読み込みの順番: HTML だけでローディングを出し、そのあとに動画を読む。このため CSS は HTML に入れ
  （`astro.config.mjs` の `inlineStylesheets`）、フォントの CSS は描画を止めない形で読む（`Base.astro`）
- 進行（待つ時間の上限、本文を出す秒）: `src/scripts/hero-video.ts` の先頭
  - ローディングは最短 2 秒。30 秒たっても動画が読めなければ、本文と静止画を先に出し、読めしだい動画に替える
- ローディングの絵: `src/scripts/loader-flow.ts`。待つほど輪に人がたまる。道も人も乱数で作った架空のもの
- 見た目: `src/styles/home/intro.css`
- 動画: `public/hero/opening-{pc,sp}-{light,dark}.mp4`（PC 2560×1440、スマホ 864×1870、30fps）。
  画面の形（縦横比 3/4 以下はスマホ用）とテーマに合う1本だけを読む。
  引いた位置（8.5秒）から始められるよう、そこにキーフレームを置く（`-force_key_frames 8.5`）
- 静止画: `public/hero/still-*.jpg`。動画の 8.5 秒と同じ絵。読み込み中や、動画を流せないときの代わり
- 動画と静止画の元は別に管理している。カットの秒数を変えたら、`hero-video.ts` の `CUTS` と `REVEAL_AT` も直す
- オープニングは同じタブでは1回だけ流れる。確認するときは `/?intro` を開く（`/?intro=3` なら3カット目から始まる）

## 【要対応】Mission (My Theme) セクションを作り直す

**いまは非表示にしてある。あとで作り直す予定。**

### 戻し方

1. `src/components/home/HomePage.astro`
   - `// import Mission from './Mission.astro';` のコメントを外す
   - `{/* <Mission /> */}` のコメントを外す
2. About の上の斜めカット (`hp-cut--paper`) は、News を置いたときにもう戻してある。
   ただし Mission も News も白なので、ヒーロー → News → Mission と並べると白が続く。
   どちらかを灰色にするか、並び順を考え直す。

コンポーネントと CSS (`.hp-mission-inner` / `.hp-mission-body`) は消していないので、
上の2ファイルを戻すだけで元通り表示される。

### 作り直すときのメモ

- いまの中身は「スタジアムの人の流れを、データで読み解く。」の見出し + 段落ひとつだけ。
  本文は `src/data/content.ts` の `about` と `research.items[0].body` から持ってきた文章で、
  **専用のコンテンツをまだ用意していない**。
- 参考にした JAPANWAVE では、ここは "Our Mission" にあたる1カラムの宣言ブロック。
  見出し + 本文だけのシンプルな構成で、右上に薄い赤の斜めの面 (`.hp-corner`) を置いている。
  `.hp-corner` は About でも使っている共通パーツ (`tokens.css`)。青にしたいときは `.hp-corner--blue`。
- 白背景のセクションなので、上下の並び (ヒーロー → ここ → About のグレー) の
  明暗の交互が崩れないようにする。
- 文章を `content.ts` に持たせるなら、`mission: { heading, body }` のような形を足すのがよさそう。
  いまは `Mission.astro` に直書きしている。

## 作りの前提

### スタイル

- `src/styles/home.css` が入口。中身は `src/styles/home/` の6ファイル:
  - `tokens.css` — 色・フォント・レイアウト変数、共通パーツ (eyebrow / 見出し / ボタン / 透かし文字 / 斜めカット)
  - `legacy.css` — 旧デザインのヒーローとフッター、背景アニメーション
  - `header.css` — 固定ヘッダーとモバイルメニュー
  - `sections.css` — 各セクションのレイアウト
  - `responsive.css` — タブレット / スマホの組み替え
  - `intro.css` — ヒーローの背景の動画、ローディング、オープニング
- 色とフォントの変数は `.hp-root` に定義。値は `src/styles/data-flow/core.css` からのコピー。
  **新しい色は足していない。** 色を触るときは両方を揃えること。
- クラスの接頭辞は `hp-`。ただし旧デザイン由来のものと、
  JS が参照するもの (`.df-burger` / `.df-menu` / `.df-theme-toggle` / `.df-root`) は `df-` のまま。

### フォントの使い分け (旧デザインと同じ)

| 用途 | フォント |
| --- | --- |
| 日本語の見出し | Noto Sans JP 800〜900 |
| 英字の見出し・固有名詞・基本情報の値 | Space Grotesk |
| ラベル・ナビ・ボタン・番号・メタ情報 | JetBrains Mono |
| 本文 | Inter + Noto Sans JP |

### 配色のルール (旧デザインと同じ)

- eyebrow のバーとラベル、主要ボタン、ナビの奇数番目のドットは **赤** (`--df-red`)
- ナビの偶数番目、リンクの強調は **青** (`--df-blue`)
- セクションの透かし文字と右上の三角は、ナビの色に揃える (News 赤 / About 青 / Links 青。濃色の Personality だけは白)
- カード (Activities / Links) は **奇数=赤 / 偶数=青** で交互。
  `--hp-accent` を `.hp-cards > .hp-card:nth-child()` で切り替えていて、
  番号・サブタイトル・角の三角・矢印の丸が全部それに追従する。

### スクロール演出

- `.hp-reveal` を付けた要素が下からフェードイン (`src/scripts/home-ui.ts`)。
- `html.hp-js` が付いているときだけ隠す作りにしてあるので、**JS が無効でも中身は消えない**。
- 見た目を確認するときにフェードが邪魔なら、DevTools で
  `document.documentElement.classList.remove('hp-js')` を実行すると全部表示される。

## 触っていないもの

- `/en` `/cv` `/personality` `/research` `/contact` などのサブページは旧デザインのまま。
  ヘッダーの見た目がトップと揃っていない。
- `src/components/DataFlowPage.astro` と `src/components/data-flow/` は残してある。
  トップページからは参照していないが、`/personality` が `data-flow.css` を使っている。
- `/personality` は準備中の旧ページのまま。トップページでは Links の「Personality」からだけ移れる。
