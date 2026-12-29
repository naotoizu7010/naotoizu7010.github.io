/* ----------------------------------------------------------------
   src/data/hobbies.ts
   トップページで流れる趣味のカード。この並び順で出る。
   絵とアイコン (components/hobby/) と、カードの色 (styles/hobby.css の .hb-<slug>) は
   slug で決まる。趣味を足すときは、ここと HobbyArt.astro・HobbyIcon.astro・hobby.css の
   4か所に足す。
   ---------------------------------------------------------------- */

export const hobbies = [
  { slug: 'soccer', name: 'サッカー' },
  { slug: 'watching', name: 'スポーツ観戦' },
  { slug: 'boxing', name: 'ボクシング' },
  { slug: 'tennis', name: '硬式テニス' },
  { slug: 'ramen', name: 'ラーメン巡り' },
  { slug: 'motorcycle', name: 'バイク' },
  { slug: 'golf', name: 'ゴルフ' },
  { slug: 'cycling', name: 'サイクリング' },
  { slug: 'darts', name: 'ダーツ' },
  { slug: 'investing', name: '金融投資' },
  { slug: 'wikipedia', name: 'Wikipedia サーフィン' },
] as const;

export type Hobby = (typeof hobbies)[number];
export type HobbySlug = Hobby['slug'];
