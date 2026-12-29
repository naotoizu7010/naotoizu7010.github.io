/* ----------------------------------------------------------------
   src/scripts/hobby-rail.ts
   トップページの流れるカード (.hb-rail)。
   - カードの列を複製してつなぎ、右から左へ流し続ける
   - マウスを載せている間・キーボードで選んでいる間・画面の外では止める
   - ドラッグ・スワイプ・横スクロールで送れる。ドラッグとスワイプは、離すと勢いを残して元の速さに戻る
   - Tab で列を選ぶと、左右の矢印キーで1枚ずつ送れる
   - prefers-reduced-motion: reduce のときは自動では流さず、上の操作だけ受け付ける
   ---------------------------------------------------------------- */

const SPEED = 42; // 流れる速さ (px/秒)
const DRAG_START = 6; // これ以上動いたらタップではなくドラッグとみなす (px)

function mountRail(rail: HTMLElement) {
  const track = rail.querySelector<HTMLElement>('.hb-track');
  if (!track) return;

  const originals = Array.from(track.children) as HTMLElement[];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  let loop = 0; // 1周分の幅
  let lead = 0; // 画面の左外に余分に置いておく幅
  let x = 0; // 流れた量。0 以上 loop 未満
  let v = 0; // 勢い (px/秒、左向きが正)
  let glide = 0; // 矢印キーで送る残りの量 (px)

  const draw = () => {
    if (loop > 0) x = ((x % loop) + loop) % loop;
    track.style.setProperty('--x', `${(-x - lead).toFixed(2)}px`);
  };

  /* 複製は読み上げの対象から外す */
  const copySet = () =>
    originals.map((el) => {
      const copy = el.cloneNode(true) as HTMLElement;
      copy.setAttribute('aria-hidden', 'true');
      return copy;
    });

  /* 元のカードの右に、画面の幅に足りる分だけ複製を置く */
  const measure = () => {
    const slot = originals[0].offsetWidth + parseFloat(getComputedStyle(originals[0]).marginRight);
    loop = slot * originals.length;
    lead = slot * 1.5;
    const need = Math.ceil((window.innerWidth + lead * 2) / loop) + 1;
    for (let n = track.children.length / originals.length; n < need; n++) track.append(...copySet());
    draw();
  };

  let hovering = false;
  let focused = false;
  let visible = false;
  let drag: { id: number; startX: number; lastX: number; lastT: number; moved: boolean } | null = null;

  let frame = 0;
  let last = 0;
  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!drag) {
      const target = hovering || focused || reduced.matches ? 0 : SPEED;
      v += (target - v) * (1 - Math.exp(-dt * 4));
      const step = Math.abs(glide) < 0.5 ? glide : glide * (1 - Math.exp(-dt * 12));
      glide -= step;
      if (step !== 0 || Math.abs(v) > 0.5) {
        x += v * dt + step;
        draw();
      }
    }
    frame = requestAnimationFrame(tick);
  };

  new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    cancelAnimationFrame(frame);
    if (visible) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }).observe(rail);

  track.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse') hovering = true;
  });
  track.addEventListener('pointerleave', () => {
    hovering = false;
  });

  rail.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || drag) return;
    drag = { id: e.pointerId, startX: e.clientX, lastX: e.clientX, lastT: e.timeStamp, moved: false };
    v = 0;
    glide = 0;
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.abs(e.clientX - drag.startX) < DRAG_START) return;
      drag.moved = true;
      rail.classList.add('is-dragging');
    }
    const dx = drag.lastX - e.clientX;
    const dt = Math.max(e.timeStamp - drag.lastT, 1) / 1000;
    v = v * 0.6 + (dx / dt) * 0.4;
    x += dx;
    drag.lastX = e.clientX;
    drag.lastT = e.timeStamp;
    draw();
  });
  const release = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    // 止めてから離したときは、勢いを残さない
    if (!drag.moved || e.timeStamp - drag.lastT > 80) v = 0;
    v = Math.max(-2400, Math.min(2400, v));
    rail.classList.remove('is-dragging');
    drag = null;
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);

  /* トラックパッドの横スクロール (と Shift + ホイール) に、そのままの量でついていく。
     縦の動きのほうが大きいときは、ページのスクロールに任せる */
  rail.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); // ブラウザの「戻る / 進む」を動かさない
      v = 0;
      x += e.deltaMode === WheelEvent.DOM_DELTA_LINE ? e.deltaX * 16 : e.deltaX;
      draw();
    },
    { passive: false },
  );

  /* キーボード。マウスで押して選ばれただけのときは止めない */
  rail.addEventListener('focus', () => {
    focused = rail.matches(':focus-visible');
  });
  rail.addEventListener('blur', () => {
    focused = false;
  });
  rail.addEventListener('keydown', (e) => {
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    focused = true;
    v = 0;
    const slot = (loop / originals.length) * (e.key === 'ArrowRight' ? 1 : -1);
    if (reduced.matches) {
      x += slot;
      draw();
    } else {
      glide += slot;
    }
  });

  measure();
  window.addEventListener('resize', measure, { passive: true });
}

document.querySelectorAll<HTMLElement>('.hb-rail').forEach(mountRail);
