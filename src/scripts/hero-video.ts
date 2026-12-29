/* ----------------------------------------------------------------
   src/scripts/hero-video.ts
   ヒーローの背景の動画を流す係と、ローディング → オープニングの進行。
   オープニングを流すかの判断とローディングの絵は、これより先に出すために
   components/home/Intro.astro の中のスクリプトで始めてある。動画はここから読み始める。
   ---------------------------------------------------------------- */

/** 各カットが始まる秒。スタンドの中、出口、全景、引き、引いた位置 */
const CUTS = [0, 2, 4, 6, 8.5];
/** 引ききる秒。オープニングを流さないときは、ここから始める（動画のキーフレームもここにある） */
const WIDE_AT = CUTS[4];
/** 本文を出し始める秒（引きの途中） */
const REVEAL_AT = 7.2;
/** ローディングを見せる最短（一瞬だけちらつくのを防ぐ）と、待つ上限（ms） */
const LOADER_MIN = 2000;
const LOADER_MAX = 30000;
/** 動画が途中で止まったときに、本文を出すまでの上限（ms） */
const OPENING_MAX = 14000;
const SEEN_KEY = 'hp-intro-seen';

type Boot = {
  opening: boolean;
  src: () => string;
  load: () => HTMLVideoElement;
  timer?: number;
  /** ローディングが見え始めた時刻と、その絵を止める関数 */
  shownAt?: number;
  stopFlow?: () => void;
  mounted?: boolean;
};

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

/** 最後まで止まらずに流せるだけ読めるのを待つ */
function loaded(video: HTMLVideoElement) {
  return new Promise<void>((resolve, reject) => {
    const enough = () => video.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA;
    if (video.error) return reject(video.error);
    if (enough()) return resolve();
    video.addEventListener('canplaythrough', () => resolve(), { once: true });
    video.addEventListener('error', () => reject(video.error), { once: true });
    // 再生を頼むまで読み進めないブラウザ（iOS など）では、隠れたまま再生を始めて読ませる
    window.setTimeout(() => {
      if (!enough()) video.play().catch(reject);
    }, 1500);
  });
}

function seek(video: HTMLVideoElement, time: number) {
  if (Math.abs(video.currentTime - time) < 0.01) return Promise.resolve();
  return new Promise<void>((resolve) => {
    video.addEventListener('seeked', () => resolve(), { once: true });
    video.currentTime = time;
  });
}

function mount(boot: Boot) {
  boot.mounted = true;
  const html = document.documentElement;
  const root = document.querySelector<HTMLElement>('.hp-root')!;
  const stage = document.getElementById('hp-intro-stage')!;
  const skip = document.getElementById('hp-intro-skip')!;
  const wakeEvents = ['wheel', 'touchmove', 'keydown'];

  let opening = boot.opening;
  let video = boot.load();
  let src = boot.src();
  let playing = false; // 流し始めたか（画面の外で止めている間も true）
  let visible = true;

  /* ---- ローディングと本文の出し入れ ---- */
  const shownFor = () => performance.now() - (boot.shownAt ?? 0);
  function hideLoader() {
    html.classList.remove('hp-loading');
    if (boot.stopFlow) window.setTimeout(boot.stopFlow, 700); // 消えていく間は動かしておく
    boot.stopFlow = undefined;
  }
  function reveal() {
    if (!opening) return;
    opening = false;
    window.clearTimeout(boot.timer);
    hideLoader();
    html.classList.add('hp-intro-reveal');
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch (_) {
      /* sessionStorage が使えない環境 */
    }
    wakeEvents.forEach((n) => window.removeEventListener(n, skipOpening));
    window.setTimeout(() => html.classList.remove('hp-intro', 'hp-intro-reveal'), 1500);
  }
  /** 本文をすぐ出す。流れている途中なら、引いた位置まで飛ばす */
  function skipOpening() {
    if (!opening) return;
    if (playing) video.currentTime = WIDE_AT;
    reveal();
  }

  /* ---- 再生 ---- */
  /** 流せないときは動画を外し、後ろの静止画に戻す */
  function giveUp(v: HTMLVideoElement) {
    if (v !== video) return;
    playing = false;
    v.remove();
    reveal();
  }
  /** 動画 v を流す。始める秒は、読み終わったときの状況で決める */
  async function play(v: HTMLVideoElement, from: () => number) {
    try {
      await loaded(v);
      if (boot.opening && opening) await wait(Math.max(0, LOADER_MIN - shownFor()));
      if (v !== video) return;
      await seek(v, from());
      if (v !== video) return;
      if (visible) await v.play();
      else v.pause();
      playing = true;
      v.classList.add('is-ready');
      if (opening) {
        hideLoader();
        window.clearTimeout(boot.timer);
        boot.timer = window.setTimeout(skipOpening, OPENING_MAX);
      }
    } catch (_) {
      giveUp(v);
    }
  }

  if (opening) {
    window.clearTimeout(boot.timer);
    // 読み込みが長引いたら待たせない。動画は、読めしだい引いた位置から流す
    boot.timer = window.setTimeout(skipOpening, Math.max(0, LOADER_MAX - shownFor()));
    skip.addEventListener('click', skipOpening);
    wakeEvents.forEach((n) => window.addEventListener(n, skipOpening, { passive: true }));

    const watch = () => {
      if (!opening) return;
      if (playing && video.currentTime >= REVEAL_AT) reveal();
      else requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  }

  // 確認用: ?intro=3 なら3カット目から始める
  const cut = Number(new URLSearchParams(location.search).get('intro')) || 1;
  stage.appendChild(video);
  play(video, () => (opening ? CUTS[cut - 1] ?? 0 : WIDE_AT));

  // ヒーローが画面の外にある間は止める
  new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (!playing) return;
    if (visible) video.play().catch(() => {});
    else video.pause();
  }).observe(stage);

  // テーマや画面の向きが変わったら、合う動画に替えて、同じところから続ける
  const swap = () => {
    if (boot.src() === src) return;
    src = boot.src();
    const at = playing ? video.currentTime : -1;
    video.pause();
    video.removeAttribute('src');
    video.load(); // 前の動画の読み込みを止める
    video.remove();
    playing = false;
    video = boot.load();
    stage.appendChild(video);
    play(video, () => (at >= 0 ? at : opening ? 0 : WIDE_AT));
  };
  new MutationObserver(swap).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  window.matchMedia('(max-aspect-ratio: 3/4)').addEventListener('change', swap);
}

const boot = (window as unknown as { __hpHero?: Boot }).__hpHero;
if (boot) mount(boot);
