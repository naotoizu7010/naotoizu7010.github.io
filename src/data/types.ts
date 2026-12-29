/* 用語の横の「?」から開く補足。text のあとに cta のリンクを続ける */
export type TermNote = { text: string; href: string; cta: string };
export type TextPart = {
  text: string;
  href?: string;
  tone?: 'muted' | 'gap';
  note?: TermNote; // href のない part にだけ付けられる
};
export type FactItem = { k: string; v: string; vParts?: TextPart[] };

export type ResearchItem = {
  no: string;
  en: string;
  ja: string;
  body: string;
  chart: 'crowd' | 'sports' | 'city';
  tag: string;
};

export type ActivityItem = {
  tag: string;
  title: string;
  titleSub?: string;
  body: string;
  meta: { since?: string; cases?: string; role?: string };
  href?: string;
  cta?: string;
};

export type PersonalityBite = {
  emoji: string;
  text: string;
};

export type LinkItem = {
  kind: string;
  title: string;
  body: string;
  href: string;
  cta: string;
  accent?: 'red' | 'blue' | 'fg';
};

/* お知らせのタグ。色はタグごとに決まっていて、components/NewsRow.astro の tagColor で割り当てる */
export type NewsTag = 'AWARD' | 'PAPER' | 'TALK' | 'ARTICLE' | 'MEDIA' | 'RELEASE';

/* 記事の1段落。文章は文字列で書く（\n で改行）。links は1行に1つずつ並べて出す */
export type NewsBlock = string | { links: { text: string; href: string }[] };

/* /news で開いて読む記事 */
export type NewsArticle = {
  id: string; // /news/#<id> でこの記事を開いた状態にするアンカー。英数字とハイフンで付ける
  body: NewsBlock[]; // 1要素が1段落
  image?: { src: string; alt: string; caption?: string }; // 画像は public/img に置き、'/img/…' で指定する
};

/* お知らせ1件分。date は 'YYYY-MM-DD' で、新しい順に並べるのに使う */
export type NewsItem = {
  date: string;
  tags: NewsTag[]; // 複数付けられる。並べた順に表示する
  title: string; // 1行に収まらないときに改行したい位置に \n を入れる。収まる幅では1行のまま
  // 詳細は次の3つのどれかを指定する。どれもなければ文字だけの行になる。
  // research と article は両方書いてもよく、記事の下に業績が出る
  research?: string; // Research ページのアンカー。'gisa2026' で業績、'award-gisa2026' で受賞を開いて見せる
  article?: NewsArticle; // その場で読む記事
  href?: string; // 詳細を出さず、リンクだけにするとき。外部リンクは新しいタブで開く
};

export type SnsItem = {
  label: string;
  href: string;
};

export type NavItem = {
  label: string;
  href: string;
};

export type Lang = 'ja' | 'en';

/* 業績の表記。日本語ページと英語ページでそれぞれ使う */
export type PublicationText = {
  authors: string[];
  title: string;
  subtitle?: string; // 「―…―」の副題。タイトルの次の行に出す
  venue: string;
  place?: string;
  period: string; // 表示用の会期
};

/* 業績1件分。type ごとに見出しを分けて表示する。refereed / format は表示しない記録用 */
export type Publication = {
  id?: string; // /research/#<id> でこの業績へ、/research/#award-<id> で受賞欄へ飛べるようにするアンカー。お知らせなどからリンクするときに付ける
  date: string; // 'YYYY-MM'。新しい順に並べるのに使う
  type: 'intl-journal' | 'domestic-journal' | 'intl-conf' | 'domestic-conf' | 'preprint' | 'talk';
  refereed?: boolean;
  format?: 'oral' | 'poster' | 'demo' | 'full' | 'short';
  inJapanese?: boolean; // 本文が日本語。英語ページで「(in Japanese)」を添える
  ja?: PublicationText; // 英語の業績では省略し、日本語ページでも en を使う
  en: PublicationText;
  award?: {
    ja: string;
    en: string;
    href?: string;
    // 学会誌などに載った受賞要旨。受賞欄に出し、pdf だけは業績一覧にもチップで出す。doi は「10.」から始まる本体
    abstract?: { ja: string; en: string; doi: string; jstage?: string; pdf?: string };
  };
  links?: { ja: string; en: string; href: string }[];
  pdf?: string; // 論文PDFへのURL（またはサイト内のパス）
  pdfOnRequest?: boolean; // PDFを公開していない業績で、問い合わせを案内する「PDF」チップを出す
  jstage?: string; // J-STAGE の論文ページURL
  doi?: string; // 「10.」から始まる DOI 本体。表示時に https://doi.org/ を付ける
};
