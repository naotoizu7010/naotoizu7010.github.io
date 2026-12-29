/* ----------------------------------------------------------------
   src/scripts/loader-flow.ts
   ローディング画面の絵。誰もいない輪に、道を歩いてきた人が少しずつ加わり、
   しばらく輪を回ってから、どれかの道を通って帰る。来る人の方が多いので、だんだんたまる。
   前の人に近づくと遅くなるので、混んでくると輪や道の入口で詰まる。道は左側通行。
   道も人も乱数で作った架空のもので、実在の地図や人流データは使っていない。

   このファイルは HTML の中に入れて最初に出す（Intro.astro 参照）。ビルド後に 8KB
   （astro.config.mjs の assetsInlineLimit）を超えると別ファイルに分かれるので、大きくしすぎないこと。
   ---------------------------------------------------------------- */

type Point = [number, number];
type Route = { pts: Point[]; at: number[]; length: number; angle: number };
type Walker = {
  state: 'in' | 'ring' | 'out';
  route: number; // 来る道。帰るときは帰る道
  track: number; // 輪の中の列
  lane: number; // 列や道の中心からのずれ（-1〜1）
  want: number; // 空いているときの速さ（px/秒）
  speed: number; // いまの速さ
  s: number; // 道の上で、輪から離れている距離
  a: number; // 輪の上の角度。a0 で入り、end で出る
  a0: number;
  end: number;
  leaveAt: number; // 帰り始める時刻（秒）
  showAt: number; // 現れる時刻（秒）
};

const TAU = Math.PI * 2;
const ROUTES = 6;
const TRACKS = 4;
/** 1秒あたりに来る人数（輪の半径1pxあたり） */
const PACE = 0.1;
/** 輪に着いてから帰り始めるまでの最長の秒数。すぐ帰る人が多めで、長くいる人もいる */
const STAY = 26;
/** 前の人との間隔（px）。GAP で止まり、GAP + EASE より離れていれば自分の速さで歩く */
const GAP = 5;
const EASE = 14;
/** 輪の太さの半分（px）。人が増えるのに合わせて、30秒かけて太くする */
const BAND = [5, 13];

const clamp = (n: number) => Math.max(0, Math.min(1, n));

function random(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** 街路のように、曲がり角だけを小さく丸めた折れ線にする */
function roundCorners(pts: Point[], r: number): Point[] {
  const toward = (a: Point, b: Point): Point => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const k = Math.min(r, d / 2) / d;
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };
  const out: Point[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const c = pts[i];
    const [a, b] = [toward(c, pts[i - 1]), toward(c, pts[i + 1])];
    for (let j = 0; j <= 6; j++) {
      const u = j / 6;
      const f = (m: 0 | 1) => (1 - u) ** 2 * a[m] + 2 * u * (1 - u) * c[m] + u ** 2 * b[m];
      out.push([f(0), f(1)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/** 輪の外周からまっすぐ出て、45度刻みの向きに折れながら画面の外まで伸びる道。座標は画面の中心が原点 */
function buildRoute(k: number, radius: number, reach: number, rnd: () => number): Route {
  const STEP = Math.PI / 4;
  const out = ((k + 0.3 + rnd() * 0.4) / ROUTES) * TAU;
  // 出てすぐの向き（45度刻み）と、そこから左右どちらかに折れた向き
  const first = Math.round(out / STEP) * STEP;
  const second = first + (out > first ? STEP : -STEP);
  let p: Point = [Math.cos(out) * radius, Math.sin(out) * radius];
  const raw: Point[] = [p];
  for (const [angle, len] of [
    [out, radius * (0.35 + rnd() * 0.5)],
    [first, reach * (0.12 + rnd() * 0.22)],
    [second, reach * (0.12 + rnd() * 0.25)],
    [first, reach * 1.3],
  ]) {
    p = [p[0] + Math.cos(angle) * len, p[1] + Math.sin(angle) * len];
    raw.push(p);
  }
  const pts = roundCorners(raw, 26);
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  // 画面の外に出たところで道を終わらせ、見えないところを歩かせない
  return { pts, at, length: Math.min(at[at.length - 1], reach * 1.15), angle: out };
}

/** 流し始める。返り値を呼ぶと止まる */
export function startLoaderFlow(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const rnd = random(7);
  let w = 0;
  let h = 0;
  let radius = 0;
  let routes: Route[] = [];
  let walkers: Walker[] = [];
  let due = 0; // 次の一団が来る時刻（秒）

  /** 一人を道に置く。s は輪までの距離 */
  const add = (route: number, s: number, showAt: number) => {
    const want = 60 + rnd() * 30;
    const track = Math.floor(rnd() * TRACKS);
    walkers.push({ state: 'in', route, track, lane: rnd() * 2 - 1, want, speed: want, s, a: 0, a0: 0, end: Infinity, leaveAt: 0, showAt });
  };

  const layout = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.translate(w / 2, h / 2);
    radius = Math.max(64, Math.min(104, Math.min(w, h) * 0.14));
    const shape = random(20);
    const reach = Math.hypot(w, h) / 2;
    routes = Array.from({ length: ROUTES }, (_, k) => buildRoute(k, radius, reach, shape));
    if (walkers.length) return;
    // 初めから道の途中にいる人。輪に近い順に、まばらに浮かび上がらせる
    routes.forEach((r, k) => {
      for (let s = rnd() * 60; s < r.length; s += 30 + rnd() * 90) add(k, s, Math.min(s / 200, 2));
    });
  };

  const step = (t: number, dt: number) => {
    // 数人ずつの一団で来る。初めは控えめにする
    if (t > due) {
      const size = 1 + Math.floor(rnd() * 6);
      const route = Math.floor(rnd() * ROUTES);
      for (let i = 0; i < size; i++) add(route, routes[route].length + i * 11, 0);
      due = t + size / (radius * PACE * (0.6 + 0.4 * clamp(t / 10)));
    }

    // 同じ列を同じ向きに歩く人ごとにまとめ、進む向きの順に並べる
    const loop = TAU * radius;
    const pos = (p: Walker) => (p.state === 'ring' ? (p.a % TAU) * radius : p.state === 'in' ? -p.s : p.s);
    const groups: Walker[][] = Array.from({ length: TRACKS + ROUTES * 2 }, () => []);
    const outLane = (route: number) => groups[TRACKS + route * 2 + 1];
    for (const p of walkers) groups[p.state === 'ring' ? p.track : TRACKS + p.route * 2 + (p.state === 'out' ? 1 : 0)].push(p);

    for (const g of groups) {
      g.sort((a, b) => pos(a) - pos(b));
      const at = g.map(pos);
      g.forEach((p, i) => {
        const ring = p.state === 'ring';
        const gap = i + 1 < g.length ? at[i + 1] - at[i] : ring ? at[0] + loop - at[i] : Infinity;
        p.speed += (p.want * clamp((gap - GAP) / EASE) - p.speed) * Math.min(1, dt * 6);
        const move = Math.min(p.speed * dt, Math.max(0, gap - GAP));
        if (ring) p.a += move / radius;
        else p.s += p.state === 'in' ? -move : move;
      });
    }

    for (const p of walkers) {
      if (p.state === 'in' && p.s <= 0) {
        // 輪の自分の列が空くまで、入口で待つ
        const a = routes[p.route].angle;
        const busy = groups[p.track].some((q) => Math.abs(Math.sin((q.a - a) / 2)) * 2 * radius < GAP + 1);
        p.s = 0;
        if (busy) p.speed = 0;
        else {
          Object.assign(p, { state: 'ring', a, a0: a, leaveAt: t + STAY * rnd() ** 1.5 });
          groups[p.track].push(p);
        }
      } else if (p.state === 'ring' && p.end === Infinity && t > p.leaveAt) {
        // 少し先まで歩いて、そこから最初に通りかかる道で帰る
        const from = p.a + 0.6 + rnd() * 2.5;
        const ends = routes.map((r) => r.angle + Math.ceil((from - r.angle) / TAU) * TAU);
        p.end = Math.min(...ends);
        p.route = ends.indexOf(p.end);
      } else if (p.state === 'ring' && p.a >= p.end) {
        p.a = p.end;
        const lane = outLane(p.route);
        if (lane.some((q) => q.s < GAP + 1)) p.speed = 0;
        else {
          p.state = 'out';
          p.s = 0;
          lane.push(p);
        }
      }
    }
    walkers = walkers.filter((p) => p.state !== 'out' || p.s < routes[p.route].length);
  };

  const locate = (p: Walker, band: number): Point => {
    if (p.state === 'ring') {
      // 入口と出口では列を寄せて、道になめらかにつなぐ
      const near = clamp((Math.min(p.a - p.a0, p.end - p.a) * radius) / 40);
      const r = radius + ((p.track + 0.5 + p.lane * 0.4) / TRACKS - 0.5) * 2 * band * near;
      return [Math.cos(p.a) * r, Math.sin(p.a) * r];
    }
    const { pts, at } = routes[p.route];
    let i = 1;
    while (i < pts.length - 1 && at[i] < p.s) i++;
    const [a, b] = [pts[i - 1], pts[i]];
    const len = at[i] - at[i - 1] || 1;
    const u = (p.s - at[i - 1]) / len;
    const [dx, dy] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const side = (p.state === 'in' ? 1 : -1) * (3.5 + p.lane * 1.5) * clamp(p.s / 40);
    return [a[0] + (b[0] - a[0]) * u - dy * side, a[1] + (b[1] - a[1]) * u + dx * side];
  };

  const css = getComputedStyle(canvas);
  let raf = 0;
  let start = 0;
  let last = 0;
  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    if (canvas.clientWidth !== w || canvas.clientHeight !== h) layout();
    start ||= now;
    const t = (now - start) / 1000;
    step(t, Math.min(0.05, t - last));
    last = t;
    ctx.clearRect(-w / 2, -h / 2, w, h);

    // 道と輪の線。人がまだいないうちも、集まる場所が分かるようにする
    ctx.globalAlpha = clamp(t / 0.5);
    ctx.strokeStyle = css.getPropertyValue('--df-line');
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const { pts } of routes) pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.moveTo(radius, 0);
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.stroke();

    ctx.fillStyle = css.getPropertyValue('--df-red');
    const band = BAND[0] + (BAND[1] - BAND[0]) * clamp(t / 30);
    for (const p of walkers) {
      const [x, y] = locate(p, band);
      ctx.globalAlpha = clamp((t - p.showAt) / 0.5);
      ctx.beginPath();
      ctx.arc(x, y, 1.9, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  raf = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(raf);
}
