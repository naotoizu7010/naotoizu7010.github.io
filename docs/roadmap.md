# Portfolio Roadmap

## Current Status

- 暫定Astro版を本番公開済み。
- トップページは、一般向けに人柄と活動を伝えるための暫定版。
- 研究者向けの硬い情報は、トップとは分けて `/research` に整理する方針。
- 大きなリデザインや情報設計の変更は、暫定公開版を壊さないように別PRで進める。

## Next Tasks

- [ ] トップページの Mission (My Theme) セクションを作り直す
  - いまは非表示にしてある。戻し方と作り直すときのメモは `docs/handoff-home.md` を参照。
  - トップページの実装全体の引き継ぎメモも同じファイルにある。

- [ ] 英語ページの整理
  - 現在の `/en` は `oldHPen` ベース。
  - 将来的には新トップに合わせた英語版を作る。
  - `/oldHPen` を残すか、`/en` に統合するか検討する。

- [ ] Personalityページの拡充
  - 好きなもの、スポーツ、写真、活動の詳細を追加する。
  - トップページの "Off the field" から自然につながる内容にする。

- [ ] Researcherページの本実装
  - 研究者向けに、所属、研究テーマ、論文、発表、外部リンクを整理する。
  - 現在の Coming soon ページから置き換える。

- [ ] Contactページの本実装
  - 自作フォーム＋Google Apps Script で作成済み。設置の手順は `docs/contact-form.md` を参照。
  - 残り: GAS を設置し、URL を `src/data/contact.ts` に入れる。入れるまでは Coming soon ページのまま。

- [ ] 旧URL対応
  - `/profileslide`
  - `/favorites`
  - `/worldcup`
  - redirect、Coming soon、旧ページ復元のどれで対応するか決める。

- [ ] デザインシステム整理
  - 色、余白、フォント、カード、リンク、ボタンのルール化。
  - `src/styles/data-flow.css` の分割も検討する。

- [ ] コンテンツ構造の整理
  - `src/data/content.ts` の構造を見直す。
  - 日本語、英語、研究者向けでデータを分けるか検討する。

## Direction

- まずは暫定公開版を安定させる。
- 一般向けトップと研究者向けページを分ける。
- 既存URLはなるべく維持する。
- 変更の粒度は小さめにし、デザイン改善、コンテンツ追加、URL対応を分けて進める。
