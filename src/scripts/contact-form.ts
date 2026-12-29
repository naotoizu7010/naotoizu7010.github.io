/* ----------------------------------------------------------------
   src/scripts/contact-form.ts
   お問い合わせフォームの入力チェックと送信。
   送信先は GAS のウェブアプリ (gas/contact/Code.gs)。
   ---------------------------------------------------------------- */

const TIMEOUT_MS = 30000;

type Field = HTMLInputElement | HTMLTextAreaElement;

/** 画面に出す文言。ページの言語に合わせて ContactPage.astro が data-text に入れる */
interface Text {
  submit: string;
  sending: string;
  required: Record<string, string>;
  emailFormat: string;
  failures: Record<string, string>;
}

const form = document.querySelector<HTMLFormElement>('.contact-form');
if (form) mount(form);

function mount(form: HTMLFormElement) {
  const text: Text = JSON.parse(form.dataset.text!);
  const button = form.querySelector<HTMLButtonElement>('.contact-submit')!;
  const status = form.querySelector<HTMLElement>('.contact-status')!;
  const done = document.querySelector<HTMLElement>('.contact-done')!;
  const fieldsOf = (name: string) => [...form.querySelectorAll<Field>(`[name="${name}"]`)];
  // 画面に出している必須項目だけを対象にする（用件は出さないことがある）
  const names = Object.keys(text.required).filter((name) => fieldsOf(name).length > 0);
  // 同じ内容を送り直しても、受信側で二重に記録されないようにする番号
  let id = newId();
  let sending = false;

  const isEmpty = (name: string) => {
    const field = fieldsOf(name)[0];
    return field.validity.valueMissing || (field.type !== 'radio' && !field.value.trim());
  };

  // 必須項目がすべて埋まるまで、送信ボタンを押せないようにする
  const updateButton = () => {
    button.disabled = sending || names.some(isEmpty);
  };

  const messageFor = (name: string) => {
    const field = fieldsOf(name)[0];
    if (isEmpty(name)) return text.required[name];
    // ブラウザの判定は「a@b」も通すので、受信側と同じくドットのあるドメインを求める
    if (name === 'email' && (!field.validity.valid || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(field.value.trim()))) {
      return text.emailFormat;
    }
    return '';
  };

  const check = (name: string) => {
    const message = messageFor(name);
    document.getElementById(`contact-${name}-error`)!.textContent = message;
    fieldsOf(name).forEach((f) => f.setAttribute('aria-invalid', String(message !== '')));
    return message === '';
  };

  // エラーが出ている欄は、直したらすぐに消す
  form.addEventListener('input', (e) => {
    id = newId();
    const field = e.target as Field;
    if (field.getAttribute('aria-invalid') === 'true') check(field.name);
    updateButton();
  });

  // 入力して次の欄へ移ったときに確かめる。空のまま通り過ぎただけなら何も出さない
  form.addEventListener('change', (e) => {
    const { name } = e.target as Field;
    if (names.includes(name)) check(name);
    updateButton();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (button.disabled) return;
    status.textContent = '';

    const invalid = names.filter((name) => !check(name));
    if (invalid.length > 0) {
      fieldsOf(invalid[0])[0].focus();
      return;
    }

    const body = JSON.stringify({ ...Object.fromEntries(new FormData(form)), id });
    sending = true;
    // 送信中に書き直した内容が、送られないまま消えるのを防ぐ
    form.inert = true;
    updateButton();
    button.textContent = text.sending;
    const error = await send(form.dataset.endpoint ?? '', body);
    sending = false;
    form.inert = false;
    updateButton();
    button.textContent = text.submit;

    if (error) {
      status.textContent = text.failures[error] ?? text.failures.server;
      return;
    }
    form.reset();
    form.hidden = true;
    done.hidden = false;
    done.focus();
  });

  updateButton();
  // 「戻る」で開き直したときは、ブラウザが入力内容を復元したあとに判定し直す
  window.addEventListener('pageshow', updateButton);
}

/** 送信する。成功なら空文字、失敗なら failures のキーを返す */
async function send(endpoint: string, body: string): Promise<string> {
  try {
    // Content-Type を付けると GAS が応答できない事前確認 (preflight) が走るため、
    // 文字列のまま text/plain で送る
    const res = await fetch(endpoint, { method: 'POST', body, signal: AbortSignal.timeout(TIMEOUT_MS) });
    const result = await res.json();
    return result.ok === true ? '' : result.error || 'server';
  } catch {
    return 'network';
  }
}

function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
}
