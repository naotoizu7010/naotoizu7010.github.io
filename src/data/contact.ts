/* お問い合わせフォームの設定。受信側は gas/contact/Code.gs、手順は docs/contact-form.md */

/** GAS のウェブアプリの URL（https://script.google.com/macros/s/.../exec）。空の間は送信できない */
const deployedEndpoint = 'https://script.google.com/macros/s/AKfycbzhtLAmzQvZNiiWks9cqq1nmV0v1i2drJN9gQdgCKPtfWMQkdZYBN_DrkTqc5ciJcZg/exec';

/** ローカルで試すときは、環境変数 PUBLIC_CONTACT_ENDPOINT で送信先を差し替えられる */
export const contactEndpoint: string = import.meta.env.PUBLIC_CONTACT_ENDPOINT || deployedEndpoint;

/* 用件 (ja) と文字数の上限は Code.gs の TOPICS・LIMITS と揃える */
export const contactTopics = [
  { ja: '研究・共同研究', en: 'Research / Collaboration' },
  { ja: '取材・講演', en: 'Media / Talks' },
  { ja: 'サッカー・スタジアム', en: 'Football / Stadiums' },
  { ja: 'その他', en: 'Other' },
];
export const contactLimits = { name: 100, affiliation: 200, email: 254, subject: 100, message: 4000 };

/** 用件の選択肢を画面に出すか。いまは出していない */
export const showContactTopic: boolean = false;
