import type {
  ActivityItem,
  FactItem,
  LinkItem,
  NavItem,
  NewsItem,
  PersonalityBite,
  Publication,
  ResearchItem,
  SnsItem,
} from './types';

export type {
  ActivityItem,
  FactItem,
  LinkItem,
  NavItem,
  NewsItem,
  PersonalityBite,
  Publication,
  ResearchItem,
  SnsItem,
  TextPart,
} from './types';

import { contactEndpoint } from './contact.ts';

export const content = {
  name_ja: '大泉直人',
  name_en: 'Naoto Oizumi',
  name_kana: 'おおいずみ なおと',
  role: 'Researcher · Sports × Society × Data',
  base: 'つくば / 茨城',

  /* TOPページ Hero */
  hero: {
    eyebrow: 'PORTFOLIO / 2026',
    title_a: '人の流れを、',
    title_b: '読む。',
    en_caption: 'SPORTS × CROWD × DATA',
    sub: 'スタジアムでの人流解析とAIの社会実装をテーマに、つくばで研究をしています。\nスポーツが大好きな大学生です。',
    stats: null as null | { k: string; v: string; tone?: 'red' | 'blue' | 'fg' }[],
  },

  /* ナビゲーション */
  nav: [
    { label: 'News', href: '#news' },
    { label: 'About', href: '#about' },
    { label: 'Personality', href: '#personality' },
    { label: 'Links', href: '#links' },
  ] satisfies NavItem[],

  /* News — ヒーロー直下のお知らせ。新しいものを上に足す。トップには新しい3件だけを出し、全件は /news に載せる。
     /news で開いたときの詳細は、research（業績）か article（記事）で指定する。書き方は types.ts の NewsItem */
  news: [
    {
      date: '2026-12-22',
      tags: ['PAPER'],
      title: '地理情報システム学会大会優秀発表賞の受賞要旨が\n『GIS－理論と応用』34巻3号に公開されました',
      research: 'award-gisa2026',
    },
    {
      date: '2026-11-01',
      tags: ['AWARD'],
      title: '第35回地理情報システム学会学術研究発表大会で、\n大会優秀発表賞を受賞しました',
      research: 'award-gisa2026',
    },
    {
      date: '2026-10-31',
      tags: ['TALK'],
      title: '第35回地理情報システム学会学術研究発表大会で、\nJリーグ来場者の行動分析について発表しました',
      research: 'gisa2026',
    },
    {
      // 掲載記事と保存版の一覧は docs/media-coverage.md
      date: '2026-06-30',
      tags: ['RELEASE'],
      title: '鹿島アントラーズから\n「ホームゲーム来場者移動レポート」が公開されました',
      article: {
        id: 'antlers-visitor-report',
        body: [
          '鹿島アントラーズが、産業技術総合研究所と共に、「ホームゲーム来場者移動レポート」を公開しました。\nＪ１百年構想リーグ ホームゲーム全9試合（2026年2月〜5月）を対象に、来場者がなにで・どこから・いつスタジアムに来ているかをまとめたものです。',
          {
            links: [
              {
                text: '「ホームゲーム来場者移動レポート（明治安田Ｊ１百年構想リーグ版）」公開のお知らせ（鹿島アントラーズ）',
                href: 'https://www.antlers.co.jp/blogs/news/260630ez5xeu',
              },
              {
                text: '鹿島アントラーズ、観戦者の移動実態を可視化、来場者8割の自動車利用、CO2排出の96％占める（Yahoo!ニュース）',
                href: 'https://news.yahoo.co.jp/articles/595ec317fab706cabda1b2cd1e042bc5ce65786e',
              },
            ],
          },
          '2026年12月には、鹿島アントラーズがJリーグの気候アクションのランキング「Sport Positive Leagues（SPL）」で、全60クラブ中の初代1位に選ばれました。\n本レポートも、主な取り組みの一つとして紹介されています。',
          {
            links: [
              {
                text: 'Ｊリーグ初公表の気候アクション・ランキング「Sport Positive Leagues」初代1位獲得のお知らせ（鹿島アントラーズ）',
                href: 'https://www.antlers.co.jp/blogs/news/2612083hjedr',
              },
              {
                text: 'J.League Sport Positive Leagues Awards 2026（Jリーグ公式）',
                href: 'https://www.jleague.jp/special/sustainability/planet/spl/awards/',
              },
              {
                text: '鹿島が気候アクション・ランキング『Sport Positive Leagues』で初代1位を獲得（サッカーキング）',
                href: 'https://www.soccer-king.jp/news/japan/jl/20261208/2235945.html',
              },
            ],
          },
        ],
      },
    },
  ] satisfies NewsItem[],

  /* About */
  about: {
    heading: 'About',
    heading_ja: ['つくばで', '研究する大学生です。'],
    lead: 'こんにちは、大泉直人です。',
    body: '筑波大学 社会工学類で経営工学を勉強しながら、\n産業技術総合研究所でスタジアムの人流解析をテーマに研究をしています。',
    factoids: [
      { k: '氏名', v: '大泉直人' },
      { k: '居住地', v: '茨城県 つくば市' },
      { k: '出身地', v: '茨城県 日立市' },
      {
        k: '所属',
        v: '筑波大学 社会工学類 学部4年',
        vParts: [
          { text: '筑波大学 ' },
          { text: '社会工学類', href: 'https://www.sk.tsukuba.ac.jp/College/index.php' },
          { text: ' 学部4年' },
        ],
      },
      {
        k: '研究室',
        v: '大規模人流データ解析研究室 (産業技術総合研究所 連携大学院)',
        vParts: [
          { text: '大規模人流データ解析研究室', href: 'http://onishi-lab.jp/' },
          { text: ' ', tone: 'gap' },
          {
            text: '産業技術総合研究所',
            href: 'https://www.aist.go.jp/aist_j/information/about_aist.html',
            tone: 'muted',
          },
          {
            text: ' 連携大学院',
            tone: 'muted',
            note: {
              text: '大学外の研究機関で研究を行い、\n大学の学位を取得できる制度。',
              href: 'https://www.aist.go.jp/aist_j/researcher/aboutus/pgs/',
              cta: 'くわしく',
            },
          },
        ],
      },
      { k: '専門', v: '人流解析' },
    ] satisfies FactItem[],
  },

  /* Research */
  research: {
    heading: 'Research',
    lead: 'スタジアムの「人の動き」を研究しています。',
    intro:
      'スタジアム、街、データ、AI。離れて見えるものが、実はぜんぶつながっています。難しく聞こえる話を、できるだけやさしい言葉でまとめてみました。',
    items: [
      {
        no: '01',
        en: 'Crowd Flow Analytics',
        ja: '人の流れを測る',
        body: '何万人ものお客さんがスタジアムに来て、帰っていく — その動きをセンサーやカメラ、データで観察して、安全と快適のバランスを設計します。',
        chart: 'crowd',
        tag: 'CROWD',
      },
      {
        no: '02',
        en: 'Sports × Data',
        ja: 'スポーツの裏側を覗く',
        body: '試合のプレー、観客の動き、街への波及。スポーツが起こす「動き」を、データを通して一気通貫に捉えます。鹿島アントラーズとの連携プロジェクトにも関わっています。',
        chart: 'sports',
        tag: 'SPORTS',
      },
      {
        no: '03',
        en: 'Real-world Deployment',
        ja: '研究を、街に降ろす',
        body: '研究室の中だけで終わらせず、現場で動かして、改善する。産総研の社会知能研究チームで、AIの社会実装に研究補助として関わっています。',
        chart: 'city',
        tag: 'IMPLEMENTATION',
      },
    ] satisfies ResearchItem[],
  },

  /* Activities */
  activities: {
    heading: '活動',
    lead: '研究室の外でやっていること。',
    items: [
      {
        tag: 'ENGINEER COMMUNITY',
        title: 'OneThing',
        titleSub: '筑波大学エンジニアコミュニティ',
        body: '勉強会やLT会の主催、筑波大生エンジニアの情報交換を行うコミュニティ。',
        meta: { since: '2023-', role: '前代表' },
        href: 'https://onethingtsukuba.github.io/',
        cta: 'HP',
      },
      {
        tag: 'STARTUP COMMUNITY',
        title: 'STARTiX',
        titleSub: '筑波大学起業サークル',
        body: '起業やビジネスに興味がある筑波大生向けにイベントを開催したり、\n情報交換をするコミュニティです。',
        meta: { since: '2024-', role: 'メンバー' },
        href: 'https://startix-tsukuba.net/',
        cta: 'HP',
      }
    ] satisfies ActivityItem[],
  },

  personality: {
    heading: '人柄',
    lead: '趣味がたくさん。',
    body: '',
    // bites は旧トップページ (components/data-flow/) と /personality が使う。トップの趣味カードは hobbies.ts
    bites: [
      { emoji: '⚽', text: 'サッカー' },
      { emoji: '🥊', text: 'ボクシング観戦' },
      { emoji: '🎾', text: '硬式テニス' },
      { emoji: '🍜', text: 'ラーメン巡り' },
      { emoji: '🏍️', text: 'バイク' },
      { emoji: '🚴', text: 'サイクリング' },
      { emoji: '🎯', text: 'ダーツ' },
      { emoji: '📈', text: '金融投資' },
      { emoji: '📖', text: 'Wikipedia サーフィン' },
    ] satisfies PersonalityBite[],
  },

  /* Links */
  links: {
    heading: 'Links',
    lead: 'もっとくわしく。',
    items: [
      {
        kind: 'research',
        title: '研究情報',
        body: '研究テーマと、論文・発表の一覧。',
        href: '/research',
        cta: 'open',
        accent: 'blue',
      },
      {
        kind: 'cv',
        title: 'CV（履歴書）',
        body: '履歴書ページ。',
        href: '/cv',
        cta: 'open'
      },
      {
        kind: 'note',
        title: 'Blog (note)',
        body: '趣味とか思考とか色々書いてます。',
        href: 'https://note.com/naotoizu_7010/',
        cta: 'open',
      },
    ] satisfies LinkItem[],
  },

  /* Footer */
  footer: {
    big_top: '人の流れを、',
    big_red: 'データで、',
    big_blue: '見てみよう。',
    cta_label: contactEndpoint ? 'お問い合わせ' : 'お問い合わせ（準備中）',
    cta_href: '/contact',
    sns: [
      { label: 'Twitter / X', href: 'https://x.com/naotoizu_7010' },
      { label: 'Instagram', href: 'https://www.instagram.com/naotoizu_7010/' },
      { label: 'Facebook', href: 'https://www.facebook.com/naotoizu7010/' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/%E7%9B%B4%E4%BA%BA-%E5%A4%A7%E6%B3%89-5804892a0/' },
      { label: 'note', href: 'https://note.com/naotoizu_7010/' },
      { label: 'GitHub', href: 'https://github.com/naotoizu7010' },
    ] satisfies SnsItem[],
    legal: '© 2026 Naoto Oizumi · naotoizu_7010',
  },
};

/* CV の所属名の1行。sub は小さく薄く出す補足の行（CvLines.astro） */
export type CvLine = string[] | { sub: string };

/* CV の学歴 */
type EducationItem = {
  period: string;
  title: string;
  lines?: CvLine[];
  role?: string;
  note?: string;
  noteParts?: { text: string; href?: string }[];
  advisor?: string;
  theme?: string;
  href?: string;
};

/* 研究室・指導教員・研究テーマ。在籍中の課程の項目に付ける */
const lab = {
  noteParts: [
    { text: '大規模人流データ解析研究室', href: 'http://onishi-lab.jp/' },
  ],
  advisor: '大西正輝',
  theme: '大規模スタジアムにおける人流解析',
};

/* CV 用データ — /cv ページで使う */
export const cv = {
  updated: '2026/12/23',
  basic: [
    { k: '氏名', v: '大泉直人 (Naoto Oizumi)' },
    { k: '居住地', v: '茨城県 つくば市' },
    { k: '出身', v: '茨城県 日立市' },
    { k: '所属', v: '筑波大学 理工学群 社会工学類 学部4年' },
  ] satisfies FactItem[],
  education: [
    {
      period: '2020.04 - 2023.03',
      title: '茨城県立 水戸第一高等学校',
      role: '普通科',
      note: '令和5年卒',
      href: 'https://www.mito1-h.ibk.ed.jp/',
    },
    {
      period: '2023.04 -',
      title: '筑波大学 理工学群 社会工学類',
      role: '経営工学主専攻',
      href: 'https://www.sk.tsukuba.ac.jp/College/index.php',
      ...lab,
    },
  ] as EducationItem[],
  work: [
    {
      period: '2026.02 -',
      title:
        '産業技術総合研究所 人工知能研究センター 社会知能研究チーム',
      titleParts: [
        {
          text: '産業技術総合研究所',
          href: 'https://www.aist.go.jp/aist_j/information/about_aist.html',
        },
        {
          text: '人工知能研究センター 社会知能研究チーム',
          href: 'https://www.airc.aist.go.jp/cosine/',
        },
      ],
      role: 'テクニカルスタッフ',
      note: '鹿島アントラーズとの包括協定に関連するプロジェクトを中心とした、人工知能の社会実装に資する研究補助業務',
      noteParts: [
        {
          text: '鹿島アントラーズとの包括協定',
          href: 'https://www.aist.go.jp/aist_j/news/pr20170729.html',
        },
        { text: 'に関連するプロジェクトを中心とした、人工知能の社会実装に資する研究補助業務' },
      ],
    },
  ],
  affiliations: [
    {
      name: '大規模人流データ解析研究室 (産業技術総合研究所 人工知能研究センター 社会知能研究チーム)',
      href: 'http://onishi-lab.jp/',
      note: '連携大学院制度を使っています',
    },
    {
      name: 'OneThing (筑波大学エンジニアコミュニティ) 前代表',
      href: 'https://onethingtsukuba.github.io/',
      note: 'LT会の主催・コミュニティ運営',
    },
    {
      name: 'STARTiX (筑波大学起業サークル)',
      href: 'https://startix-tsukuba.net/',
      note: 'メンバー',
    },
    {
      name: '硬式テニス愛好会',
      href: null,
      note: 'テニスサークル',
    },
    {
      name: '筑波大学 宿舎祭実行委員',
      href: 'https://yadokarisai.com/',
      note: '実行委員',
    },
  ],
};

/* 大学院での所属。1要素が1行で、幅が足りないと行の中の要素、空白の順に改行する（CvLines.astro）。
   \u2060 は改行を禁じる見えない文字。カッコの前後で行が分かれないようにする */
const graduateSchool = '筑波大学大学院';
const graduateDivision = '理工情報生命学術院 システム情報工学研究群';
const graduateProgram = 'サービス工学学位プログラム';
const graduateCourse = `${graduateProgram} 博士前期課程\u2060（修士）\u20601年`;

/* 大学院進学後の CV。from（日本時間）以降のビルドで cv と入れ替わる。
   毎日の自動デプロイで切り替わるので、当日の作業は不要。
   先に見るときは CV_DATE=2027-04-01 npm run build */
const cvGraduate = {
  from: '2027-04-01',
  data: {
    ...cv,
    updated: '2027/4/1',
    basic: cv.basic.map((b) =>
      b.k === '所属'
        ? {
            ...b,
            v: `${graduateSchool} ${graduateDivision} ${graduateCourse}`,
            lines: [[graduateSchool], { sub: graduateDivision }, [graduateCourse]] as CvLine[],
          }
        : b,
    ),
    education: [
      cv.education[0],
      {
        period: '2023.04 - 2027.03',
        title: '筑波大学 理工学群 社会工学類',
        role: '経営工学主専攻',
        href: 'https://www.sk.tsukuba.ac.jp/College/index.php',
      },
      {
        period: '2027.04 -',
        title: `${graduateSchool} ${graduateDivision} ${graduateProgram}`,
        lines: [[graduateSchool, graduateDivision], [graduateProgram]],
        role: '博士前期課程',
        href: 'https://www.sk.tsukuba.ac.jp/PPS/se/',
        ...lab,
      },
    ] as EducationItem[],
  },
};

/* date は 'YYYY-MM-DD'。英語ページ（/en）の切り替えにも使う */
export const isGraduateAt = (date: string) => date >= cvGraduate.from;

export const cvAt = (date: string) =>
  isGraduateAt(date) ? cvGraduate.data : cv;

/* 業績データ — /research ページで使う。type ごとの見出しの下に新しい順で並べる */
export const publications: Publication[] = [
  {
    date: '2026-12',
    type: 'domestic-conf',
    refereed: false,
    format: 'demo',
    inJapanese: true,
    ja: {
      authors: ['大泉直人', '大西正輝'],
      title: 'Webで描く動的な可視化のためのプレゼンテーションシステム',
      subtitle: '―スタジアム来場者のGPS軌跡を例として―',
      venue: '第34回インタラクティブシステムとソフトウェアに関するワークショップ（WISS 2026）',
      place: '苗場プリンスホテル',
      period: '2026年12月9日–11日',
    },
    en: {
      authors: ['Naoto Oizumi', 'Masaki Onishi'],
      // WISS は英文タイトルを付けないので、日本語のタイトルをそのまま使う
      title: 'Webで描く動的な可視化のためのプレゼンテーションシステム',
      subtitle: '―スタジアム来場者のGPS軌跡を例として―',
      venue: 'The 34th Workshop on Interactive Systems and Software (WISS 2026)',
      place: 'Naeba Prince Hotel, Niigata',
      period: 'Dec. 9–11, 2026',
    },
  },
  {
    id: 'gisa2026',
    date: '2026-10',
    type: 'domestic-conf',
    refereed: false,
    format: 'oral',
    inJapanese: true,
    ja: {
      authors: ['大泉直人', '富塚恭任', '大西正輝', '大門拓真', '萩原智行'],
      title: '人流ビッグデータを用いたＪリーグ来場者の試合日別行動分析',
      subtitle: '―メルカリスタジアムを対象として―',
      venue: '第35回地理情報システム学会学術研究発表大会, B1-04',
      place: '東京科学大学 大岡山キャンパス',
      period: '2026年10月31日–11月1日',
    },
    en: {
      authors: ['Naoto Oizumi', 'Yoshihide Tomizuka', 'Masaki Onishi', 'Takuma Okado', 'Tomoyuki Hagiwara'],
      title: 'Match-day Behavior Analysis of J.League Attendance Using Geo Big Data',
      subtitle: '- The Case of Mercari Stadium -',
      // 学会英語サイトの表記（例: 32nd Annual Conference of the Geographic Information System Association (GISA)）に合わせる
      venue: 'The 35th Annual Conference of the Geographic Information System Association (GISA), B1-04',
      place: 'Institute of Science Tokyo, Ookayama Campus',
      period: 'Oct. 31–Nov. 1, 2026',
    },
    pdfOnRequest: true,
    // 賞の公式な英語名は見つからないため、英語は自前の訳
    award: {
      ja: '大会優秀発表賞',
      en: 'Excellent Presentation Award',
      href: 'https://www.gisa-japan.org/awards/post.html',
      abstract: {
        ja: '受賞要旨：「2026年度大会優秀発表賞・ポスターセッション賞要旨」，『GIS－理論と応用』，34巻3号，p.54，2026年12月22日公開',
        en: 'Abstract: Theory and Applications of GIS, Vol. 34, No. 3, p. 54, published Dec. 22, 2026 (in Japanese)',
        doi: '10.5638/thagis.34.3.6',
        jstage: 'https://www.jstage.jst.go.jp/article/thagis/34/3/34_34.3.6/_article/-char/ja',
        pdf: 'https://www.jstage.jst.go.jp/article/thagis/34/3/34_34.3.6/_pdf/-char/ja',
      },
    },
    links: [
      {
        ja: '関連：ホームゲーム来場者移動レポート（鹿島アントラーズ）',
        en: 'Related: Home Game Attendee Mobility Report (Kashima Antlers, in Japanese)',
        href: 'https://www.antlers.co.jp/blogs/news/260630ez5xeu',
      },
    ],
  },
];
