/**
 * お問い合わせフォーム（/contact）の受信処理。
 * 届いた内容をこのスプレッドシートに1行追記し、メールで通知する。
 * 設置と更新の手順は docs/contact-form.md を参照。
 *
 * 権限を、このスクリプトを紐づけたスプレッドシートだけに絞る。
 * @OnlyCurrentDoc
 */

const SHEET_NAME = 'お問い合わせ';
const HEADERS = ['受信日時', 'お名前', '所属', 'メールアドレス', '用件', '件名', '本文', '通知メール'];

// src/data/contact.ts と揃える。用件は画面に出していない間、空で届く
const TOPICS = ['研究・共同研究', '取材・講演', 'サッカー・スタジアム', 'その他'];
const LIMITS = { name: 100, affiliation: 200, email: 254, subject: 100, message: 4000 };

// 1時間に受け付ける件数。いたずらでメールの送信枠を使い切られないようにする
const MAX_PER_HOUR = 20;

// シートの列幅 (px)。HEADERS と同じ順
const COLUMN_WIDTHS = [170, 150, 210, 230, 130, 240, 520, 100];

// シートの配色 (naoto palette)
const COLORS = {
  text: '#0A0F1F',
  note: '#6A7286',
  line: '#DDE2EC',
  headerText: '#FFFFFF',
  header: '#2A56F0',
  name: '#F1F3FE',
  sent: '#CCEBC3',
  unsent: '#FADBDF',
};

/** 最初に1回、エディタから実行する。権限を許可すると、シートを作ってテストメールを送る */
function setup() {
  formatSheet();
  MailApp.sendEmail(getRecipient_(), '【サイト】お問い合わせフォームの設定確認', 'このメールが届けば、通知の設定は完了です。');
}

/**
 * シートの見た目を整える。エディタから実行する。記録した内容は変えない。
 * 何度実行してもよいが、手で変えた列幅や条件付き書式はここの設定に戻る。
 * まだ空の行にも書式を付けておくので、あとから届いた行も同じ見た目になる。
 */
function formatSheet() {
  const sheet = getSheet_();
  const columns = HEADERS.length;
  const rows = Math.max(sheet.getMaxRows() - 1, 1);
  const column = (name) => sheet.getRange(2, HEADERS.indexOf(name) + 1, rows, 1);

  COLUMN_WIDTHS.forEach((width, i) => sheet.setColumnWidth(i + 1, width));
  sheet.setHiddenGridlines(true);
  sheet.setTabColor(COLORS.header);

  sheet.setRowHeight(1, 36);
  sheet.getRange(1, 1, 1, columns)
    .setBackground(COLORS.header)
    .setFontColor(COLORS.headerText)
    .setFontWeight('bold')
    .setVerticalAlignment('middle');

  sheet.getRange(2, 1, rows, columns)
    .setFontColor(COLORS.text)
    .setVerticalAlignment('top')
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP)
    .setBorder(null, null, true, null, null, true, COLORS.line, SpreadsheetApp.BorderStyle.SOLID);

  column('受信日時').setNumberFormat('yyyy/mm/dd (ddd) hh:mm').setHorizontalAlignment('left').setFontColor(COLORS.note);
  column('お名前').setFontWeight('bold');
  column('通知メール').setHorizontalAlignment('center');

  // 届いている行だけ、お名前に薄い色を敷き、通知メールの成否を色で分ける
  const rule = (name, formula, color) => SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied(formula)
    .setBackground(color)
    .setRanges([column(name)])
    .build();
  sheet.setConditionalFormatRules([
    rule('お名前', '=$B2<>""', COLORS.name),
    rule('通知メール', '=$H2="送信済み"', COLORS.sent),
    rule('通知メール', '=$H2="未送信"', COLORS.unsent),
  ]);

  // 用件は画面に出していない間ずっと空なので、列を隠す
  const topic = HEADERS.indexOf('用件') + 1;
  if (column('用件').getValues().some(([value]) => value !== '')) sheet.showColumns(topic);
  else sheet.hideColumns(topic);
}

/** URL をブラウザで開いたときの動作確認用 */
function doGet() {
  return json_({ ok: true });
}

function doPost(e) {
  try {
    const input = parse_(e);
    if (!input) return json_({ ok: false, error: 'invalid' });

    const lock = LockService.getScriptLock();
    if (!lock.tryLock(10000)) return json_({ ok: false, error: 'busy' });
    try {
      const cache = CacheService.getScriptCache();

      // 通信が切れて同じ内容が再送されたときは、二重に記録しない
      const idKey = 'id:' + input.id;
      if (cache.get(idKey)) return json_({ ok: true });

      const hourKey = 'count:' + Math.floor(Date.now() / 3600000);
      const count = Number(cache.get(hourKey) || 0);
      if (count >= MAX_PER_HOUR) return json_({ ok: false, error: 'busy' });

      // 先に記録する。通知メールに失敗しても、内容はシートに残る
      const sheet = getSheet_();
      sheet.appendRow([
        new Date(),
        asText_(input.name),
        asText_(input.affiliation),
        asText_(input.email),
        input.topic,
        asText_(input.subject),
        asText_(input.message),
        '未送信',
      ]);
      const row = sheet.getLastRow();
      cache.put(idKey, '1', 21600);
      cache.put(hourKey, String(count + 1), 3600);

      try {
        notify_(input);
        sheet.getRange(row, HEADERS.length).setValue('送信済み');
      } catch (err) {
        console.error(err);
      }
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

/** 受け取った JSON を検査する。問題があれば null を返す */
function parse_(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return null;
  }
  if (!data || typeof data !== 'object') return null;

  const str = (v) => (typeof v === 'string' ? v.trim() : '');
  const input = {
    id: str(data.id),
    name: str(data.name).replace(/\s+/g, ' '),
    affiliation: str(data.affiliation).replace(/\s+/g, ' '),
    email: str(data.email),
    topic: str(data.topic),
    subject: str(data.subject).replace(/\s+/g, ' '),
    message: str(data.message),
  };

  // 画面では見えない欄。自動入力のプログラムだけが埋める
  if (str(data.trap)) return null;
  if (!/^[\w-]{8,64}$/.test(input.id)) return null;
  if (!input.name || input.name.length > LIMITS.name) return null;
  if (input.email.length > LIMITS.email || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(input.email)) return null;
  if (input.affiliation.length > LIMITS.affiliation) return null;
  if (input.topic && TOPICS.indexOf(input.topic) === -1) return null;
  if (input.subject.length > LIMITS.subject) return null;
  if (!input.message ||input.message.length > LIMITS.message) return null;
  return input;
}

function notify_(input) {
  MailApp.sendEmail({
    to: getRecipient_(),
    replyTo: input.email,
    // 件名は任意なので、空ならお名前で見分けられるようにする
    subject: '【お問い合わせ】' + (input.subject || input.name + ' 様'),
    body: [
      'お名前：' + input.name,
      '所属：' + (input.affiliation || '（未記入）'),
      'メールアドレス：' + input.email,
      ...(input.topic ? ['用件：' + input.topic] : []),
      '件名：' + (input.subject || '（未記入）'),
      '',
      input.message,
      '',
      '----',
      'このメールに返信すると、上のメールアドレスに届きます。',
    ].join('\n'),
  });
}

/** 通知先。スクリプト プロパティの TO があればそこへ、なければ自分のアカウントへ送る */
function getRecipient_() {
  return PropertiesService.getScriptProperties().getProperty('TO') || Session.getEffectiveUser().getEmail();
}

function getSheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  // 「件名」の列がない以前のシートには、「本文」の前に列を足す。記録済みの行は1列ずれるだけで残る
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  if (headers.indexOf('件名') === -1) {
    const position = HEADERS.indexOf('件名') + 1;
    sheet.insertColumnBefore(position);
    sheet.getRange(1, position).setValue('件名');
  }
  return sheet;
}

/** 「=」などで始まる入力が、シートで数式として実行されないようにする */
function asText_(value) {
  return /^[=+\-@']/.test(value) ? "'" + value : value;
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
