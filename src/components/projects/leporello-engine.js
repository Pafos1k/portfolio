// Vendored from the user-provided Leporello capture. See SOURCE.md.
const h = window;
const i = navigator;
const ve = value => String(value).padStart(2, "0");

export function createLeporello(e, t) {
  let n = Math.PI / 180,
    r = (e) => (e <= 0 ? 0 : e >= 1 ? 1 : e * e * (3 - 2 * e)),
    a = (e, t, n) => Math.min(n, Math.max(t, e)),
    o = (e, t, n) => e + (t - e) * n,
    s = {
      io: (e) => (e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2),
      out: (e) => 1 - (1 - e) ** 3,
    },
    c = (t) => e.querySelector(t),
    l = document.documentElement,
    u = t.flat,
    sceneScroll = !!t.sceneScroll,
    presentation = c(`.lp-presentation`),
    d = t.canvas,
    f = u || d,
    p = [],
    m = (e, t, n, r) => {
      (e.addEventListener(t, n, r),
        p.push(() => e.removeEventListener(t, n, r)));
    },
    g = !1,
    _ = c(`.lp-strip`),
    v = c(`.lp-stage`),
    y = c(`.lp-book`),
    b = c(`.lp-track`),
    x = c(`.lp-hint`),
    S = c(`.lp-label`),
    C = [...e.querySelectorAll(`.lp-track > .lp-panel`)],
    w = C.map((e) => e.dataset.kind || ``),
    T = {
      el: b,
      panels: C,
      N: C.length,
      q: 0,
      qT: 0,
      open: 0,
      shut: 0,
      th0: 72 * n,
      hov: Array(C.length).fill(0),
      hovV: Array(C.length).fill(0),
      last: Array(C.length).fill(0),
      base: Array(C.length + 1).fill(0),
      L: null,
    },
    ee = w.indexOf(`notes`),
    te = w.indexOf(`about`),
    E = Math.max(0, w.indexOf(`work`)),
    D = w.filter((e) => e === `work`).length;
  e.classList.toggle(`lp-flat`, u);
  let ne = () => (d ? e.clientWidth || 1200 : h.innerWidth),
    re = () =>
      d
        ? a(Math.round((e.clientWidth || 1200) * 0.62), 560, 900)
        : ne() <= 900 && !u ? v.clientHeight : h.innerHeight,
    ie = (e) => e.getBoundingClientRect().top + h.scrollY,
    O = {},
    k = 0.8,
    A = 1,
    j = 1,
    M = 0,
    sceneLead = 0;
  function ae() {
    let t = ne(),
      r = re();
    if (
      ((O.V = t < 700),
      e.classList.toggle(`lp-v`, O.V),
      e.style.setProperty(`--vh`, r + `px`),
      O.V)
    ) {
      let e = Math.min((t - 32) / 350, 1.09);
      e = Math.min(e, (r - 56 - 46 - 120) / 478);
      let i = 478 * e,
        a = r - 56 - 46 - i;
      Object.assign(O, {
        k: e,
        dw: 350,
        dh: 478,
        pw: 350 * e,
        ph: i,
        lo: 56,
        hi: r - 46,
        A0: 56 + Math.max(34, a * 0.42),
        edge: 66,
        W: 0,
        thR: 71 * n,
        thL: 80 * n,
        thCover: 38 * n,
        persp: 1500,
        oc: r / 2,
      });
    } else {
      let e = t < 1100 ? 40 : 64,
        i = a(Math.min((r - (t <= 900 && r < 600 ? 100 : 172)) / 600, (t - 2 * e - 40) / 880), t <= 900 ? 0.3 : 0.62, 1);
      Object.assign(O, {
        k: i,
        dw: 440,
        dh: 600,
        pw: 440 * i,
        ph: 600 * i,
        lo: 0,
        hi: t,
        A0: e,
        edge: e,
        W: 1,
        thR: 56 * n,
        thL: 80 * n,
        thCover: 46 * n,
        persp: 2400,
        oc: t / 2,
      });
    }
    ((O.thShut = 87 * n),
      (O.thClose = 89.5 * n),
      (O.faceS = O.V ? 1 : a((r - 190) / O.ph, 1, 1.22)),
      (O.L = O.V ? O.ph : O.pw),
      (O.bt = Math.max(16, T.N * O.L * Math.cos(O.thClose))),
      (O.btF = O.bt * O.faceS),
      [`pw`, `ph`, `dw`, `dh`].forEach((t) =>
        e.style.setProperty(`--` + t, O[t] + `px`),
      ),
      e.style.setProperty(`--bt`, O.btF + `px`),
      e.style.setProperty(`--k`, String(O.k)),
      e.style.setProperty(`--fs`, String(O.faceS)),
      je(),
      (k = O.V ? 0.85 : 0.8),
      (A = 1 + Math.max(0, T.N - 1 - O.W)),
      (j = A * k * r),
      (M = 0.7 * r),
      (sceneLead = sceneScroll && !u ? 0.15 * r : 0),
      (_.style.height = (d ? r : r + sceneLead + j + M) + `px`));
    let i = (O.hi - O.lo) * (O.V ? 0.9 : 0.8) - O.L * Math.cos(O.thCover);
    ((T.th0 = Math.acos(a(i / (Math.max(1, T.N - 1) * O.L), 0.07, 0.8))),
      jt(),
      Mt(),
      kt(),
      Ee(),
      qe());
  }
  function oe(e, t) {
    let n = e - t;
    return n < 0 ? O.thL * r(-n) : n <= O.W ? 0 : O.thR * r(n - O.W);
  }
  function se(e, t) {
    let n = e.N,
      i = O.L,
      s = r(Math.min(1, e.q)),
      c = Math.max(0, n - 1 - O.W),
      l = a(e.q - 1, 0, c),
      u = Array(n);
    for (let t = 0; t < n; t++) {
      let n = (t === 0 ? O.thCover : e.th0) * (1 - s) + oe(t, l) * s;
      ((n = n * e.open + O.thShut * (1 - e.open)),
        (u[t] = n + (O.thClose - n) * e.shut));
    }
    let d = t ? e.open * (1 - e.shut) : 0,
      f = u.map((t, n) => (n % 2 ? -1 : 1) * t * (1 - 0.38 * e.hov[n] * d)),
      p,
      m,
      h = 0;
    if (e.q <= 1) {
      let e = u.reduce((e, t) => e + i * Math.cos(t), 0);
      ((p = 0),
        (m =
          Math.max(O.edge, O.lo + (O.hi - O.lo - e) / 2) * (1 - s) + O.A0 * s));
    } else {
      let e = Math.floor(l);
      ((p = e + 1), (m = O.A0 + (1 - (l - e)) * i));
    }
    if (e.shut > 0) {
      let t = i * Math.cos(O.thClose),
        r = (O.lo + O.hi) / 2;
      ((m = o(m, r - (n * t) / 2 + p * t, e.shut)),
        (h = o(0, p % 2 ? -i * Math.sin(O.thClose) : 0, e.shut)));
    }
    let g = Array(n + 1),
      _ = Array(n + 1);
    ((g[p] = m), (_[p] = h));
    for (let e = p; e < n; e++)
      ((g[e + 1] = g[e] + i * Math.cos(f[e])),
        (_[e + 1] = _[e] - i * Math.sin(f[e])));
    for (let e = p - 1; e >= 0; e--)
      ((g[e] = g[e + 1] - i * Math.cos(f[e])),
        (_[e] = _[e + 1] + i * Math.sin(f[e])));
    return { th: u, phi: f, hx: g, hz: _, p: l };
  }
  function ce(e) {
    let t = se(e, !0),
      n = se(e, !1);
    for (let t = 0; t <= e.N; t++)
      e.base[t] = O.oc + ((n.hx[t] - O.oc) * O.persp) / (O.persp - n.hz[t]);
    (n.th.forEach((t, n) => (e.last[n] = t)),
      e.panels.forEach((e, n) => {
        let r = t.hx[n].toFixed(2),
          i = t.hz[n].toFixed(2),
          a = t.phi[n];
        e.style.transform = O.V
          ? `translate3d(0,${r}px,${i}px) rotateX(${(-a).toFixed(4)}rad)`
          : `translate3d(${r}px,0,${i}px) rotateY(${a.toFixed(4)}rad)`;
        let o = Math.sin(a),
          s = e.classList.contains(`lp-dark`),
          c = O.V ? o : F[0] * o + F[2] * (Math.cos(a) - 1);
        (e.style.setProperty(
          `--sh`,
          (
            Math.max(0, -c) * (O.V ? (s ? 0.4 : 0.13) : s ? 0.08 : 0.03)
          ).toFixed(3),
        ),
          e.style.setProperty(
            `--sheen`,
            (Math.max(0, c) * (O.V ? (s ? 0.1 : 0) : s ? 0.04 : 0)).toFixed(3),
          ),
          e.classList.toggle(`lp-neg`, a < 0));
      }),
      (e.L = t));
  }
  let le = ``;
  function ue(e) {
    if (!e.L) return;
    let { hx: t, hz: r, phi: i } = e.L,
      a = e.N,
      o = Math.max(1, t[a] - t[0]),
      s = Math.min(0.075, 180 / o),
      c = 0.045,
      l = (190 - o * s) / 2,
      u = t[0],
      d = [];
    for (let e = 0; e < a; e++)
      d.push([
        +(l + (t[e] - u) * s).toFixed(2),
        +(12 + r[e] * c).toFixed(2),
        +(l + (t[e + 1] - u) * s).toFixed(2),
        +(12 + r[e + 1] * c).toFixed(2),
        +(Math.abs(i[e]) < 8 * n),
      ]);
    let f = { segs: d, label: Ne(), V: !!O.V },
      p = JSON.stringify(f);
    p !== le &&
      ((le = p),
      (h.__lpPlan = f),
      h.dispatchEvent(new CustomEvent(`lp:plan`, { detail: f })));
  }
  let N = { t: 0 },
    de = 0;
  function fe() {
    let e = 90 * (1 - N.t) * n,
      t = 1 - Math.abs(1 - N.t);
    de = e;
    let r = o((-O.L * Math.sin(O.thClose)) / 2, 0, s.out(a(t, 0, 1))),
      i = O.faceS,
      c = (O.lo + O.hi) / 2,
      l = o(1 / i, 1, s.io(a(t, 0, 1)));
    y.style.transform = O.V
      ? `translate3d(0,${(c - (O.ph * i) / 2).toFixed(2)}px,${r.toFixed(2)}px) rotateX(${(-e).toFixed(4)}rad) scale(${l.toFixed(4)})`
      : `translate3d(${(c - (O.pw * i) / 2).toFixed(2)}px,0,${r.toFixed(2)}px) rotateY(${e.toFixed(4)}rad) scale(${l.toFixed(4)})`;
  }
  let P = {
      az: 180,
      el: 80,
      src: 0.8,
      A: 0.34,
      fall: 3,
      zs: 1.8,
      trim: 40,
      contact: [14, 10, 0.5],
      occl: [80, 80, 0.24],
    },
    pe = [
      0.01, 0.025, 0.045, 0.07, 0.1, 0.14, 0.19, 0.25, 0.32, 0.41, 0.52, 0.65,
      0.81, 1,
    ],
    F = [
      Math.sin(P.az * n) * Math.cos(P.el * n),
      -Math.sin(P.el * n),
      Math.cos(P.az * n) * Math.cos(P.el * n),
    ],
    me = [F[0] / F[1], F[2] / F[1]],
    I = 0.4,
    L = I / P.zs,
    R = e.querySelector(`.lp-fx`),
    z = e.querySelector(`.lp-bfx`),
    B = R && R.getContext ? R.getContext(`2d`) : null,
    V = z && z.getContext ? z.getContext(`2d`) : null,
    he = `35,42,51`,
    ge = 1,
    _e = 0,
    H = 0,
    U = 0,
    ye = 0,
    be = 0,
    W = 0,
    G = 0,
    K = 0,
    q = 0,
    xe = 0,
    Se = (e) => a(((e * O.ph) / Math.sin(P.el * n)) * P.src, 6, 230),
    Ce = (e) => P.A * (1 - e) ** P.fall,
    we = pe.map((e, t) => [e, Ce(t ? pe[t - 1] : 0) - Ce(e)]);
  function Te() {
    let n = document.createElement(`i`);
    ((n.style.cssText = `display:none;color:` + t.colors.table),
      e.appendChild(n));
    let r = getComputedStyle(n).color.match(/[\d.]+/g);
    if ((n.remove(), !r)) return;
    let [i, a, o] = r.slice(0, 3).map((e) => e / 255),
      s = Math.max(i, a, o),
      c = Math.min(i, a, o),
      l = (s + c) / 2,
      u = s - c,
      d = u ? u / (1 - Math.abs(2 * l - 1)) : 0,
      f = u
        ? (s === i
            ? ((a - o) / u + 6) % 6
            : s === a
              ? (o - i) / u + 2
              : (i - a) / u + 4) * 60
        : 0,
      [p, m, h] =
        d < 0.06
          ? [222, 0.16, 0.16]
          : [f, Math.min(0.8, d * 1.3 + 0.06), l < 0.35 ? 0.1 : 0.17],
      g = (1 - Math.abs(2 * h - 1)) * m,
      _ = g * (1 - Math.abs(((p / 60) % 2) - 1)),
      v = h - g / 2;
    ((he = (
      p < 60
        ? [g, _, 0]
        : p < 120
          ? [_, g, 0]
          : p < 180
            ? [0, g, _]
            : p < 240
              ? [0, _, g]
              : p < 300
                ? [_, 0, g]
                : [g, 0, _]
    )
      .map((e) => Math.round((e + v) * 255))
      .join(`,`)),
      (ge = l < 0.35 ? 1.5 : 1),
      e.style.setProperty(`--sc`, he));
  }
  function Ee() {
    if ((Te(), !B || !V || O.V || u)) return;
    let e = ne(),
      t = re(),
      n = me[0] * O.ph,
      r = me[1] * O.ph,
      i = Se(1) * 0.9 + 60;
    ((_e = t / 2 + 6 + O.ph / 2),
      (H = -0.14 * e + Math.min(0, n) - i),
      (ye = e * 1.28 + Math.abs(n) + 2 * i),
      (U = -O.pw * 1.08 + Math.min(0, r) - i * P.zs));
    let a = 60 + Math.max(0, r) + i * P.zs;
    ((be = a - U),
      Object.assign(R.style, {
        left: H + `px`,
        top: _e - be / 2 + `px`,
        width: ye + `px`,
        height: be + `px`,
        transform: `translateZ(${((U + a) / 2).toFixed(1)}px) rotateX(90deg)`,
      }),
      (R.width = Math.round(ye * I)),
      (R.height = Math.round(be * L)),
      (W = O.pw * O.faceS),
      (G = O.ph * O.faceS),
      (K = O.btF),
      (q = G * Math.hypot(me[0], me[1]) + i),
      (xe = 2 * (q + i * (P.zs - 1)) + K),
      Object.assign(z.style, {
        left: -q + `px`,
        top: G - xe / 2 + `px`,
        width: W + 2 * q + `px`,
        height: xe + `px`,
        transform: `rotateX(90deg)`,
      }),
      (z.width = Math.round((W + 2 * q) * I)),
      (z.height = Math.round(xe * L)));
  }
  function De(e, t) {
    let n = 0;
    for (let e = 0; e < t.length; e++) {
      let r = t[e],
        i = t[(e + 1) % t.length];
      n += r[0] * i[1] - i[0] * r[1];
    }
    (n < 0 && (t = t.slice().reverse()), e.moveTo(t[0][0], t[0][1]));
    for (let n = 1; n < t.length; n++) e.lineTo(t[n][0], t[n][1]);
    e.closePath();
  }
  function J(e, t, n, r, i = 0, a = !1) {
    t <= 0.001 ||
      (e.save(),
      a && (e.globalCompositeOperation = `destination-out`),
      e.translate(-3e4 / I, 0),
      e.beginPath(),
      r(e),
      (e.shadowColor = `rgba(${he},${Math.min(1, t * ge).toFixed(3)})`),
      (e.shadowBlur = n * I),
      (e.shadowOffsetX = 3e4),
      (e.shadowOffsetY = 0),
      i
        ? ((e.lineWidth = i),
          (e.lineJoin = `round`),
          (e.lineCap = `round`),
          (e.strokeStyle = `#000`),
          e.stroke())
        : ((e.fillStyle = `#000`), e.fill()),
      e.restore());
  }
  function Oe() {
    if (
      !B ||
      !R ||
      (B.setTransform(1, 0, 0, 1, 0, 0),
      B.clearRect(0, 0, R.width, R.height),
      b.hidden || !T.L || O.V)
    )
      return;
    let { hx: e, hz: t } = T.L,
      n = T.N,
      r = O.ph;
    B.setTransform(I, 0, 0, L, -H * I, -U * L);
    let i = [];
    for (let t = 0; t < n; t++) {
      let n = Math.min(e[t], e[t + 1]);
      Math.max(e[t], e[t + 1]) > H - 400 && n < H + ye + 400 && i.push(t);
    }
    let a = (n) => O.oc + ((e[n] - O.oc) * O.persp) / (O.persp - t[n]);
    for (; i.length && a(i[i.length - 1] + 1) - a(i[i.length - 1]) < 6;)
      i.pop();
    for (; i.length && a(i[0] + 1) - a(i[0]) < 6;) i.shift();
    if (!i.length) return;
    for (let n = we.length - 1; n >= 0; n--) {
      let [a, o] = we[n],
        s = me[0] * a * r,
        c = me[1] * a * r;
      J(B, o, Se(a), (n) =>
        i.forEach((r) =>
          De(n, [
            [e[r], t[r]],
            [e[r + 1], t[r + 1]],
            [e[r + 1] + s, t[r + 1] + c],
            [e[r] + s, t[r] + c],
          ]),
        ),
      );
    }
    let o = (n) => {
      (n.moveTo(e[i[0]], t[i[0]]),
        i.forEach((r) => n.lineTo(e[r + 1], t[r + 1])));
    };
    (J(B, P.occl[2], P.occl[1], o, P.occl[0]),
      J(B, P.contact[2], P.contact[1], o, P.contact[0]));
    let s = P.trim,
      c = i[0],
      l = i[i.length - 1] + 1,
      u = U - 4e3,
      d = 6e3;
    J(
      B,
      1,
      s * 1.4,
      (n) => {
        n.moveTo(H - d, t[c] - s);
        for (let r = c; r <= l; r++) n.lineTo(e[r], t[r] - s);
        (n.lineTo(H + ye + d, t[l] - s),
          n.lineTo(H + ye + d, u),
          n.lineTo(H - d, u),
          n.closePath());
      },
      0,
      !0,
    );
  }
  function ke(e) {
    e = e.slice().sort((e, t) => e[0] - t[0] || e[1] - t[1]);
    let t = (e, t, n) =>
        (t[0] - e[0]) * (n[1] - e[1]) - (t[1] - e[1]) * (n[0] - e[0]),
      n = [],
      r = [];
    for (let r of e) {
      for (; n.length > 1 && t(n[n.length - 2], n[n.length - 1], r) <= 0;)
        n.pop();
      n.push(r);
    }
    for (let n = e.length - 1; n >= 0; n--) {
      let i = e[n];
      for (; r.length > 1 && t(r[r.length - 2], r[r.length - 1], i) <= 0;)
        r.pop();
      r.push(i);
    }
    return n.slice(0, -1).concat(r.slice(0, -1));
  }
  function Ae() {
    if (
      !V ||
      !z ||
      (V.setTransform(1, 0, 0, 1, 0, 0),
      V.clearRect(0, 0, z.width, z.height),
      y.hidden || O.V)
    )
      return;
    let e = Math.cos(de),
      t = Math.sin(de),
      n = [F[0] * e - F[2] * t, F[1], F[0] * t + F[2] * e],
      r = [n[0] / n[1], n[2] / n[1]];
    V.setTransform(I, 0, 0, L, q * I, (xe / 2) * L);
    let i = [
      [0, -K / 2],
      [W, -K / 2],
      [W, K / 2],
      [0, K / 2],
    ];
    for (let e = we.length - 1; e >= 0; e--) {
      let [t, n] = we[e],
        a = r[0] * t * G,
        o = r[1] * t * G;
      J(V, n, Se(t) * O.faceS, (e) =>
        De(e, ke(i.concat(i.map((e) => [e[0] + a, e[1] + o])))),
      );
    }
    let a = (e) => De(e, i);
    (J(V, P.occl[2], P.occl[1], a, P.occl[0]),
      J(V, P.contact[2], P.contact[1], a, P.contact[0]));
  }
  function je() {
    let t = T.N,
      n = O.btF,
      r = 2.4 * O.faceS,
      i = (n - 2 * r) / t,
      a = [`#1B1C1F 0 ${r}px`];
    for (let e = 0; e < t; e++) {
      let t = r + e * i,
        n = t + i;
      a.push(
        `#EDEEF0 ${t.toFixed(2)}px ${(n - 0.7).toFixed(2)}px`,
        `#B7BAC0 ${(n - 0.7).toFixed(2)}px ${n.toFixed(2)}px`,
      );
    }
    (a.push(`#1B1C1F ${(n - r).toFixed(2)}px ${n}px`),
      e.style.setProperty(
        `--stripes-x`,
        `linear-gradient(90deg,${a.join(`,`)})`,
      ),
      e.style.setProperty(
        `--stripes-y`,
        `linear-gradient(180deg,${a.join(`,`)})`,
      ));
  }
  let Y = `read`,
    Me = !1;
  function Ne() {
    if (Y === `back` || (Y === `anim` && !y.hidden)) return `Contact`;
    let e = T.L ? T.L.p : 0,
      t = O.W ? Math.min(T.N - 1, Math.round(e) + 1) : Math.round(e),
      n = w[t];
    if (n === `notes`) return `Notes`;
    if (n === `about`) return `About`;
    if (n === `index`) return `All work`;
    let r = w.slice(0, t + 1).filter((e) => e === `work`).length;
    return `<b>${ve(a(r, 1, Math.max(1, D)))}</b> / ${ve(D)}`;
  }
  let Pe = ``,
    Fe = ``;
  function Ie() {
    let e = u || O.V || T.q > 1.55 || Y === `back` ? `1` : `0`;
    e !== Fe && !d && (l.setAttribute(`data-lp-named`, e), (Fe = e));
    let n = ``;
    (Y === `back`
      ? (n = O.V ? t.hints.backTouch : t.hints.back)
      : Y === `read` && T.q <= A - 0.3
        ? (n = t.hints.unfold)
        : Y === `read` && T.q > A - 0.3 && (n = t.hints.close),
      n !== Pe && ((x.textContent = n), (Pe = n)),
      (x.style.opacity = n ? `1` : `0`));
    let r = Y === `back` ? t.labels.back : t.labels.selected;
    if (S && S.textContent !== r) S.textContent = r;
    const cue = x.closest(".lp-scroll-cue");
    if (cue) { cue.style.opacity = n ? "1" : "0"; cue.querySelector(".explore-arrow").hidden = n !== t.hints.unfold; }
  }
  let X = [];
  function Le(e, t, n, r, i, a) {
    for (let n = X.length - 1; n >= 0; n--)
      X[n].obj === e && X[n].key === t && X.splice(n, 1);
    if (f || r <= 0) {
      ((e[t] = n), Q(), a && a());
      return;
    }
    (X.push({
      obj: e,
      key: t,
      from: e[t],
      to: n,
      dur: r,
      ez: i || s.io,
      done: a,
      t0: performance.now(),
    }),
      Q());
  }
  function Re(e) {
    for (let t = 0; t < X.length; t++) {
      let n = X[t],
        r = a((e - n.t0) / n.dur, 0, 1);
      ((n.obj[n.key] = o(n.from, n.to, n.ez(r))),
        r >= 1 && (X.splice(t--, 1), n.done && n.done()));
    }
    return X.length > 0;
  }
  let ze = 0,
    Be = 0,
    Z = null,
    Ve = -1e9,
    He = -1;
  function Ue(e) {
    if (
      O.V ||
      u ||
      Y !== `read` ||
      !Z ||
      T.open < 1 ||
      T.shut > 0 ||
      e - Ve < 240
    )
      return -1;
    let t = re() / 2 - O.ph / 2 + 6;
    if (Z.y < t - 40 || Z.y > t + O.ph + 40) return -1;
    for (let e = 0; e < T.N; e++) {
      let t = Math.min(T.base[e], T.base[e + 1]),
        r = Math.max(T.base[e], T.base[e + 1]);
      if (Z.x >= t && Z.x <= r) return T.last[e] > 20 * n ? e : -1;
    }
    return -1;
  }
  function We(e) {
    if (((ze = 0), g)) return;
    let t = Math.min(0.05, Be ? (e - Be) / 1e3 : 1 / 60);
    Be = e;
    let n = Re(e),
      r = T.qT - T.q;
    (Math.abs(r) > 5e-4
      ? ((T.q += r * (1 - Math.exp(-t / 0.1))), (n = !0))
      : (T.q = T.qT),
      (He = Ue(e)),
      Z && e - Ve < 240 && (n = !0));
    for (let e = 0; e < T.N; e++) {
      let r = +(e === He),
        i = 100 * (r - T.hov[e]) - 20 * T.hovV[e];
      ((T.hovV[e] += i * t),
        (T.hov[e] += T.hovV[e] * t),
        Math.abs(r - T.hov[e]) > 0.001 || Math.abs(T.hovV[e]) > 0.001
          ? (n = !0)
          : ((T.hov[e] = r), (T.hovV[e] = 0)));
    }
    ($(), n ? Q() : (Be = 0));
  }
  let Q = () => {
    !ze && !g && !d && (ze = requestAnimationFrame(We));
  };
  function $() {
    (u ? Ge() : (b.hidden || ce(T), y.hidden || fe(), ue(T), Oe(), Ae()), Ie());
  }
  function Ge() {
    let e = { segs: [], label: ``, V: !!O.V },
      t = JSON.stringify(e);
    t !== le &&
      ((le = t),
      (h.__lpPlan = e),
      h.dispatchEvent(new CustomEvent(`lp:plan`, { detail: e })));
  }
  const flowThrough = !!t.flowThrough;
  let Ke = !1;
  let portfolioPassed = false;
  function qe() {
    if (d) return;
    const offset = -_.getBoundingClientRect().top;
    let e = offset - sceneLead;
    if (sceneScroll && !u && presentation) {
      // Begin at the reference's settled accordion reading pose (q=0),
      // not its transient, tightly compressed on-load introduction.
      presentation.style.opacity = "1";
      presentation.style.transform = "none";
      presentation.style.pointerEvents = "";
      T.open = 1;
    }
    if (e < j) portfolioPassed = false;
    // Catch up only when the entire scene is offscreen (fast scrollbar / anchor jumps).
    if (flowThrough && Y === `back` && e < 0) {
      Y = `read`; T.shut = 0; N.t = 0; et(); Qe(false);
    }
    if (flowThrough && Y === `read` && offset >= _.offsetHeight - 1) {
      T.shut = 1; N.t = 1; Y = `back`; $e(); Qe(false);
    }
    if (
      ((T.qT = a(e / j, 0, 1) * A),
      !sceneScroll && T.qT > 0.001 && T.open < 1 && !Ke && (T.open = 1),
      !u)
    ) {
      let t = (e - j) / Math.max(1, M);
      if (flowThrough && Y === `back` && t <= 0.28 && e >= 0) nt();
      Y === `read` && !portfolioPassed && t > 0.28 && (flowThrough ? offset < _.offsetHeight - 1 : t < 1) && ((Me = !0), tt());
    }
  }
  let Je = (e) => 1 + a(O.W ? e - 1 : e, 0, Math.max(0, T.N - 1 - O.W));
  function Ye(e, t) {
    let n = h.scrollY;
    (h.scrollTo({ top: e, behavior: t ? `smooth` : `instant` }),
      t &&
        Math.abs(e - n) > 2 &&
        setTimeout(() => {
          !g && Math.abs(h.scrollY - n) < 2 && h.scrollTo(0, e);
        }, 360));
  }
  function Xe(e) {
    if (!(e < 0 || e >= T.N)) {
      if (u) {
        T.panels[e].scrollIntoView({
          behavior: `smooth`,
          inline: `start`,
          block: `nearest`,
        });
        return;
      }
      Ye(ie(_) + sceneLead + (Je(e) / A) * j, !0);
    }
  }
  let Ze = null,
    Qe = (e) => {
      d ||
        (e
          ? (Ze === null && (Ze = l.style.overflow),
            (l.style.overflow = `hidden`))
          : Ze !== null && ((l.style.overflow = Ze), (Ze = null)));
    };
  function $e() {
    ((b.hidden = !0), (y.hidden = !1), fe());
  }
  function et() {
    ((y.hidden = !0), (b.hidden = !1));
  }
  function tt() {
    Y === `read` &&
      ((Y = `anim`),
      Qe(!0),
      (Z = null),
      Le(T, `shut`, 1, 560, s.io, () => {
        ($e(),
          (N.t = 0),
          Le(N, `t`, 1, 820, s.out, () => {
            ((Y = `back`), Q());
            if (flowThrough) { Me = false; Qe(false); qe(); }
            let e = c(`.lp-mail`);
            e && e.focus({ preventScroll: !0 });
          }));
      }));
  }
  function nt(e) {
    // Explicit reopening (Escape / backdrop click) returns to the reading interval;
    // scroll-driven reopening is already there and does not move the document.
    if (flowThrough && Y === `back` && -_.getBoundingClientRect().top > sceneLead + j + M * 0.28) Ye(ie(_) + sceneLead + j - 2, false);
    Y === `back` &&
      ((Y = `anim`),
      location.hash === `#contact` &&
        history.replaceState(null, ``, location.pathname + location.search),
      Le(N, `t`, 0, 620, s.io, () => {
        ((Me &&= (Ye(ie(_) + sceneLead + j - 2, !1), (T.q = T.qT = A), !1)),
          et(),
          Le(T, `shut`, 0, 680, s.out, () => {
            ((Y = `read`), Qe(!1), flowThrough && qe(), Q(), e && e());
          }));
      }));
  }
  let rt = [],
    it = null;
  function at() {
    (rt.forEach((e) => e.remove()), (rt = []), (it = null));
  }
  let ot = `cubic-bezier(.2,.72,.1,1)`,
    st = (e, t) => {
      let n = e.getBoundingClientRect();
      return `translate(${t.left - n.left}px,${t.top - n.top}px) scale(${t.width / n.width},${t.height / n.height})`;
    };
  function ct(e, n, r) {
    if (Y !== `read`) return;
    if (f) {
      location.assign(n);
      return;
    }
    ((Y = `sheet`), (Z = null));
    let i = document.createElement(`div`),
      a = document.createElement(`div`);
    ((i.className = `lp-ov-scrim`),
      (i.style.background = t.colors.table),
      (a.className = `lp-ov-sheet`),
      (a.style.background = r ? t.colors.stock : t.colors.paper),
      document.body.append(i, a),
      (rt = [i, a]),
      (it = e));
    let o = e.getBoundingClientRect();
    (requestAnimationFrame(() => i.classList.add(`on`)),
      a
        .animate([{ transform: st(a, o) }, { transform: `none` }], {
          duration: 620,
          easing: ot,
        })
        .finished.then(
          () => {
            g || location.assign(n);
          },
          () => {},
        ));
  }
  function lt() {
    let [e, t] = rt,
      n = it;
    if (!t || !n || !n.isConnected) {
      (at(), Y === `sheet` && (Y = `read`), Q());
      return;
    }
    (e.classList.remove(`on`),
      t
        .animate(
          [
            { transform: `none`, opacity: 1 },
            {
              transform: st(t, n.getBoundingClientRect()),
              opacity: 1,
              offset: 0.82,
            },
            { transform: st(t, n.getBoundingClientRect()), opacity: 0 },
          ],
          { duration: 560, easing: ot, fill: `forwards` },
        )
        .finished.then(
          () => {
            (at(), Y === `sheet` && (Y = `read`), Q());
          },
          () => {},
        ));
  }
  function ut(e) {
    if (e === `top`) {
      Y === `read` ? Ye(0, !0) : Y === `back` && nt(() => Ye(0, !0));
      return;
    }
    if (e === `contact`) {
      Y === `read` && tt();
      return;
    }
    if (Y === `back`) {
      nt(() => ut(e));
      return;
    }
    Y === `read` && Xe(e === `notes` ? ee : e === `about` ? te : E);
  }
  function dt(t) {
    if (
      t.defaultPrevented ||
      t.button !== 0 ||
      t.metaKey ||
      t.ctrlKey ||
      t.shiftKey ||
      t.altKey
    )
      return;
    let n = t.target?.closest?.(`a[href]`);
    if (!n || e.contains(n) || !n.closest(`nav, header`)) return;
    let r;
    try {
      r = new URL(n.href, location.href);
    } catch {
      return;
    }
    if (r.origin !== location.origin) return;
    let i = r.pathname.replace(/\/+$/, ``) || `/`,
      a = ``;
    (r.hash === `#contact` || i === `/contact`
      ? (a = `contact`)
      : i === `/work`
        ? (a = `work`)
        : i === `/notes`
          ? (a = ee >= 0 ? `notes` : ``)
          : i === `/about`
            ? (a = te >= 0 ? `about` : ``)
            : i === `/` && !r.hash && (a = `top`),
      a && (t.preventDefault(), t.stopPropagation(), ut(a)));
  }
  function ft(e) {
    let t = e.target;
    if (
      Y === `back` &&
      !t.closest(`.lp-book`) &&
      !t.closest(`a[href]`) &&
      t.closest(`.lp-stage`)
    ) {
      nt();
      return;
    }
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    let r = t.closest(`[data-arr]`);
    if (r && Y === `read`) {
      let e = r.closest(`.lp-panel`),
        t = +(e.dataset.i || 0);
      T.last[t] > 20 * n && !u ? Xe(t) : At(e, +(r.dataset.arr || 0));
      return;
    }
    let i = t.closest(`a[data-row]`);
    if (i && Y === `read`) {
      let t = +(i.closest(`.lp-panel`).dataset.i || 0);
      if ((e.preventDefault(), T.last[t] > 20 * n && !u)) {
        Xe(t);
        return;
      }
      ct(i, i.getAttribute(`href`) || `#`, i.dataset.dark === `1`);
      return;
    }
    let a = t.closest(`.lp-track > .lp-panel`);
    if (!a || Y !== `read`) return;
    let o = +(a.dataset.i || 0);
    if (a.dataset.kind === `work` && !a.hasAttribute(`href`)) {
      if (!u && T.last[o] > 20 * n) Xe(o);
      return;
    }
    if (a.dataset.kind === `work`) {
      (e.preventDefault(),
        ct(a, a.getAttribute(`href`) || `#`, a.classList.contains(`lp-dark`)));
      return;
    }
    t.closest(`a[href]`) || (!u && (T.last[o] > 20 * n || T.q < 0.9) && Xe(o));
  }
  let pt = 0,
    mt = null;
  function ht(e) {
    if (flowThrough || Y !== `back`) {
      pt = 0;
      return;
    }
    (Me && e.deltaY > 0) ||
      ((pt += e.deltaY), Math.abs(pt) > 60 && ((pt = 0), nt()));
  }
  function gt(e) {
    mt = e.touches[0].clientY;
  }
  function _t(e) {
    if (flowThrough || mt == null || Y !== `back`) return;
    let t = e.touches[0].clientY - mt;
    (Me && t < 0) || (Math.abs(t) > 44 && ((mt = null), nt()));
  }
  function vt(e) {
    e.key === `Escape` && Y === `back` && nt();
  }
  let yt = c(`.lp-mail`),
    bt = 0;
  function xt() {
    let n = [...e.querySelectorAll(`.lp-msg`)],
      r = () => {
        (n.forEach((e) => {
          ((e.textContent = t.labels.copied), e.classList.add(`lp-ok`));
        }),
          clearTimeout(bt),
          (bt = h.setTimeout(
            () =>
              n.forEach((e) => {
                ((e.textContent = e.classList.contains(`lp-m`)
                  ? t.labels.tapHint
                  : t.labels.copyHint),
                  e.classList.remove(`lp-ok`));
              }),
            2600,
          )));
      },
      a = () => {
        let e = document.createElement(`textarea`);
        ((e.value = t.email),
          (e.style.cssText = `position:fixed;opacity:0`),
          document.body.appendChild(e),
          e.select());
        try {
          (document.execCommand(`copy`), r());
        } catch {}
        e.remove();
      };
    i.clipboard && h.isSecureContext
      ? i.clipboard.writeText(t.email).then(r, a)
      : a();
  }
  let St = (e) => {
      (e.stopPropagation(), O.V ? (location.href = `mailto:` + t.email) : xt());
    },
    Ct = (e) => {
      (e.stopPropagation(), xt());
    },
    wt = c(`.lp-clock`),
    Tt = () => {
      try {
        wt &&
          (wt.textContent = new Intl.DateTimeFormat(`en-GB`, {
            hour: `2-digit`,
            minute: `2-digit`,
            timeZone: t.timezone,
          }).format(new Date()));
      } catch {}
    };
  Tt();
  let Et = h.setInterval(Tt, 2e4);
  function Dt() {
    let n = e.querySelector(`.lp-qr`);
    if (!n) return;
    let r = () => {
        let e = n.closest(`.lp-bc-code`);
        e && (e.style.display = `none`);
      },
      i = () => {
        try {
          let e = h.qrcode(0, `M`);
          (e.addData(t.vcard), e.make());
          let r = e.getModuleCount(),
            i = ``;
          for (let t = 0; t < r; t++)
            for (let n = 0; n < r; n++)
              e.isDark(t, n) && (i += `M${n},${t}h1v1h-1z`);
          (n.setAttribute(`viewBox`, `0 0 ${r} ${r}`),
            (n.innerHTML = `<path d="${i}" fill="#1E2024"/>`));
        } catch {
          r();
        }
      };
    if (h.qrcode) i();
    else {
      let e = document.querySelector(`script[data-lp-qr]`);
      (e ||
        ((e = document.createElement(`script`)),
        (e.src = `/_mirror/cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js`),
        e.setAttribute(`data-lp-qr`, ``),
        document.head.appendChild(e)),
        e.addEventListener(`load`, i, { once: !0 }),
        e.addEventListener(`error`, r, { once: !0 }));
    }
  }
  let Ot = new Map();
  function kt() {
    e.querySelectorAll(`.lp-panel.lp-index`).forEach((e) => {
      let t = e.querySelector(`.lp-iview`),
        n = e.querySelector(`.lp-ilist`),
        r = e.querySelector(`.lp-inav`);
      ((t.style.flex = ``), (t.style.height = ``));
      let i = n.children.length,
        a = n.firstElementChild ? n.firstElementChild.offsetHeight : 40,
        o = Math.max(1, Math.floor(t.clientHeight / Math.max(1, a)));
      i > o && ((t.style.flex = `none`), (t.style.height = o * a + `px`));
      let s = Ot.get(e);
      (Ot.set(e, {
        rows: i,
        rowH: a,
        visible: o,
        at: Math.min(s ? s.at : 0, Math.max(0, i - o)),
      }),
        (r.hidden = i <= o),
        At(e, 0));
    });
  }
  function At(e, t) {
    let n = Ot.get(e);
    if (!n) return;
    let r = Math.max(1, n.visible - 1);
    ((n.at = a(n.at + t * r, 0, Math.max(0, n.rows - n.visible))),
      (e.querySelector(`.lp-ilist`).style.transform =
        `translateY(${-n.at * n.rowH}px)`));
    let i = e.querySelector(`.lp-ipos`);
    i &&
      (i.textContent = `${n.at + 1}–${Math.min(n.rows, n.at + n.visible)} of ${n.rows}`);
    let [o, s] = e.querySelectorAll(`.lp-arr`);
    (o && (o.disabled = n.at === 0),
      s && (s.disabled = n.at >= n.rows - n.visible));
  }
  function jt() {
    let t = e.querySelector(`.lp-cover h1`);
    if (!t) return;
    let n = O.V ? 60 : 86;
    t.style.fontSize = n + `px`;
    let r = () => Math.round(t.offsetHeight / (n * 0.9));
    for (
      ;
      n > 10 && (t.scrollWidth > t.clientWidth + 1 || (n > 30 && r() > 2));
    )
      ((n -= 2), (t.style.fontSize = n + `px`));
  }
  function Mt() {
    if (!yt) return;
    let e = O.V ? 32 : 46;
    yt.style.fontSize = e + `px`;
    let t = (O.V ? 350 : 440) - (O.V ? 40 : 56),
      n = () => Math.max(...[...yt.children].map((e) => e.scrollWidth));
    for (; e > 18 && n() > t;) (--e, (yt.style.fontSize = e + `px`));
  }
  let Nt = () => {
      ((Ve = performance.now()), (Y === `read` || (flowThrough && Y === `back`)) && qe(), Q());
    },
    Pt = () => {
      (ae(), $(), Q());
    },
    Ft = (e) => {
      if (e.pointerType !== `mouse`) return;
      let t = v.getBoundingClientRect();
      ((Z = { x: e.clientX - t.left, y: e.clientY - t.top }), Q());
    },
    It = () => {
      ((Z = null), Q());
    },
    Lt = (e) => {
      let t = e.target?.closest?.(`.lp-track > .lp-panel`);
      if (!t || Y !== `read` || u) return;
      let r = +(t.dataset.i || 0);
      T.last[r] > 20 * n && t.dataset.kind !== `work` && Xe(r);
    },
    Rt = (e) => {
      e.persisted && (Y === `sheet` && rt.length ? lt() : (at(), Q()));
    },
    zt = {
      plan: (e) => {
        Y === `read` ? Xe(e) : Y === `back` && nt(() => Xe(e));
      },
    };
  (d ||
    (m(h, `scroll`, Nt, { passive: !0 }),
    m(h, `resize`, Pt),
    m(h, `wheel`, ht, { passive: !0 }),
    m(h, `touchstart`, gt, { passive: !0 }),
    m(h, `touchmove`, _t, { passive: !0 }),
    m(h, `keydown`, vt),
    m(h, `pageshow`, Rt),
    // Portfolio navigation is owned by the existing React page.
    // m(document, `click`, dt, !0),
    m(v, `pointermove`, Ft),
    m(v, `pointerleave`, It),
    m(e, `focusin`, Lt),
    (h.__lpBook = zt)),
    m(e, `click`, ft));
  let Bt = null;
  (d &&
    typeof ResizeObserver < `u` &&
    ((Bt = new ResizeObserver(() => {
      g || (ae(), $());
    })),
    Bt.observe(e)),
    yt && m(yt, `click`, St));
  let Vt = e.querySelector(`.lp-cp`);
  (Vt && m(Vt, `click`, Ct),
    Dt(),
    (y.hidden = !0),
    (b.hidden = !1),
    ae(),
    u && ((T.open = 1), (T.q = 1)),
    d && ((T.open = 1), (T.q = T.qT = Math.min(1.6, A))),
    $(),
    e.classList.add(`lp-ready`),
    (h.__lep = () => ({
      mode: Y,
      q: +T.q.toFixed(3),
      open: +T.open.toFixed(3),
      shut: +T.shut.toFixed(3),
      book: +N.t.toFixed(3),
      V: O.V,
      hoverIdx: He,
      N: T.N,
      lead: sceneLead,
      runway: j,
    })));
  let Ht = 0;
  if (!d && !u && location.hash === `#projects-contact`)
    ((T.open = 1),
      (T.shut = 1),
      $(),
      $e(),
      (N.t = 1),
      (Y = `back`),
      Qe(!0),
      $());
  else if (!d && !u && !sceneScroll) {
    let e = document.fonts,
      t = () => {
        g ||
          (jt(),
          Mt(),
          kt(),
          !(T.open >= 1) &&
            ((Ke = !0),
            (Ht = h.setTimeout(() => {
              let e = performance.now(),
                t = (e) => 1 - (1 - e) ** 3,
                n = (r) => {
                  if (g) return;
                  let i = Math.min(1, (r - e) / 1800);
                  ((T.open = Math.max(T.open, t(i))),
                    $(),
                    i < 1 && T.open < 1
                      ? requestAnimationFrame(n)
                      : ((T.open = 1), (Ke = !1), $(), Q()));
                };
              requestAnimationFrame(n);
            }, 250))));
      };
    (e && e.ready ? e.ready.then(t, t) : t(),
      h.setTimeout(() => {
        !g &&
          T.open < 1 &&
          document.visibilityState !== `visible` &&
          ((T.open = 1), (Ke = !1), $());
      }, 4e3));
  }
  let Ut = document.fonts;
  return (
    Ut &&
      Ut.ready &&
      Ut.ready.then(() => {
        g || (jt(), Mt(), kt(), $());
      }),
    {
      // Allow the surrounding portfolio to continue after the original back cover.
      continuePage() {
        if (flowThrough) { Qe(false); Ye(ie(_) + _.offsetHeight, !u); return; }
        const next = () => { portfolioPassed = true; Ye(ie(_) + _.offsetHeight, false); };
        if (Y === `back`) nt(next);
        else if (Y === `read`) next();
      },
      destroy() {
        ((g = !0),
          ze && cancelAnimationFrame(ze),
          clearTimeout(Ht),
          clearInterval(Et),
          clearTimeout(bt),
          p.forEach((e) => e()),
          Bt && Bt.disconnect(),
          Qe(!1),
          at(),
          d ||
            (l.removeAttribute(`data-lp-named`),
            h.__lpBook === zt && delete h.__lpBook,
            (h.__lpPlan = { segs: [], label: ``, V: !1 }),
            h.dispatchEvent(
              new CustomEvent(`lp:plan`, { detail: h.__lpPlan }),
            )));
      },
    }
  );
}
