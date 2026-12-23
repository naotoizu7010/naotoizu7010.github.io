/* ----------------------------------------------------------------
   src/scripts/home-ui.ts
   トップページの軽い動き。
   - スクロールで各ブロックをフェードアップ (.hp-reveal → .is-in)
   - ヘッダーに影をつける (.hp-header → .is-stuck)
   - 用語の補足の開閉 (.hp-note → .is-open)
   prefers-reduced-motion: reduce のときはフェードを行わず即表示。
   ---------------------------------------------------------------- */

function mountReveal() {
  const targets = Array.from(document.querySelectorAll<HTMLElement>('.hp-reveal'));
  if (targets.length === 0) return;

  const reduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced || typeof IntersectionObserver === 'undefined') {
    targets.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        el.style.transitionDelay = `${Math.min(i, 4) * 80}ms`;
        el.classList.add('is-in');
        io.unobserve(el);
      });
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
  );

  targets.forEach((el) => io.observe(el));
}

function mountHeader() {
  const header = document.querySelector<HTMLElement>('.hp-header');
  if (!header) return;

  const update = () => {
    header.classList.toggle('is-stuck', window.scrollY > 8);
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
}

/* マウスはホバー、タッチとキーボードは「?」を押して開閉する */
function mountNotes() {
  const EDGE = 16; // 吹き出しと画面端のあいだに残す余白

  document.querySelectorAll<HTMLElement>('.hp-note').forEach((note) => {
    const btn = note.querySelector<HTMLButtonElement>('.hp-note-btn');
    const bubble = note.querySelector<HTMLElement>('.hp-note-bubble');
    if (!btn || !bubble) return;

    const setOpen = (open: boolean) => {
      if (open) {
        const anchor = note.getBoundingClientRect();
        const half = bubble.offsetWidth / 2;
        const center = anchor.left + anchor.width / 2;
        const max = document.documentElement.clientWidth - EDGE - half;
        const shift = Math.max(EDGE + half, Math.min(center, max)) - center;
        bubble.style.setProperty('--note-shift', `${shift}px`);
      }
      note.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    };

    let pointer = '';
    btn.addEventListener('pointerdown', (e) => {
      pointer = e.pointerType;
    });
    btn.addEventListener('click', () => {
      // マウスはホバーですでに開いているので、クリックで閉じない
      setOpen(pointer === 'mouse' || !note.classList.contains('is-open'));
      pointer = '';
    });
    note.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') setOpen(true);
    });
    note.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') setOpen(false);
    });
    note.addEventListener('focusout', (e) => {
      if (e.relatedTarget && !note.contains(e.relatedTarget as Node)) setOpen(false);
    });
    document.addEventListener('pointerdown', (e) => {
      if (!note.contains(e.target as Node)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !note.classList.contains('is-open')) return;
      if (bubble.contains(document.activeElement)) btn.focus();
      setOpen(false);
    });
  });
}

export function mountHomeUI() {
  mountNotes();
  mountReveal();
  mountHeader();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountHomeUI, { once: true });
} else {
  mountHomeUI();
}
