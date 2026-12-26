/* ============================================================
   地理原理溯源 · 动态漫画工具箱 ComicKit
   480 × 300 的分格画布：角色、表情、气泡、旁白框、音效字、背景。
   画布内部使用固定配色（漫画印在纸上，不随页面主题变化），
   整页保持"纸本"质感。
   ============================================================ */
window.ComicKit = (function () {
  "use strict";

  /* ---------- 调色板 ---------- */
  const C = {
    ink: "#2b2620", ink2: "#5a5145", paper: "#fdf8ec", paper2: "#f3e9d2", white: "#ffffff",
    acc: "#cf4a32", acc2: "#a83722", gold: "#e0a43a", sea: "#5b93c4", sea2: "#2f6b9a", sea3: "#1f4f76",
    teal: "#2f9488", green: "#6a9a54", leaf: "#9ac47a", land: "#e3cfa2", sand: "#ecd9a8",
    skin: "#f8dcc0", skin2: "#e6b58c", pink: "#e88fa0", purple: "#7d63b0", gray: "#a8a196", dark: "#3d352c",
    ice: "#dcebf0", snow: "#f4fafc", wood: "#c79a63", wood2: "#a97c47", stone: "#d9d0bd", stone2: "#b9ad95"
  };

  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const n = v => Math.round(v * 10) / 10;

  /* ---------- 图元 ---------- */
  const R = (x, y, w, h, fill, o = {}) =>
    `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill || "none"}"` +
    (o.rx ? ` rx="${o.rx}"` : "") +
    (o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 2}"` : "") +
    (o.op != null ? ` opacity="${o.op}"` : "") +
    (o.rot ? ` transform="rotate(${o.rot} ${n(x + w / 2)} ${n(y + h / 2)})"` : "") +
    (o.extra ? " " + o.extra : "") + "/>";

  const Ci = (cx, cy, r, fill, o = {}) =>
    `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill || "none"}"` +
    (o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 2}"` : "") +
    (o.op != null ? ` opacity="${o.op}"` : "") +
    (o.extra ? " " + o.extra : "") + "/>";

  const E = (cx, cy, rx, ry, fill, o = {}) =>
    `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill || "none"}"` +
    (o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 2}"` : "") +
    (o.op != null ? ` opacity="${o.op}"` : "") +
    (o.rot ? ` transform="rotate(${o.rot} ${n(cx)} ${n(cy)})"` : "") +
    (o.extra ? " " + o.extra : "") + "/>";

  const L = (x1, y1, x2, y2, stroke, w = 2, o = {}) =>
    `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"` +
    (o.op != null ? ` opacity="${o.op}"` : "") +
    (o.dash ? ` stroke-dasharray="${o.dash}"` : "") +
    (o.extra ? " " + o.extra : "") + "/>";

  const P = (d, o = {}) =>
    `<path d="${d}" fill="${o.fill || "none"}"` +
    (o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 2}" stroke-linejoin="round" stroke-linecap="round"` : "") +
    (o.op != null ? ` opacity="${o.op}"` : "") +
    (o.dash ? ` stroke-dasharray="${o.dash}"` : "") +
    (o.extra ? " " + o.extra : "") + "/>";

  const T = (x, y, s, o = {}) =>
    `<text x="${n(x)}" y="${n(y)}" font-size="${o.size || 15}" font-weight="${o.w || 700}" text-anchor="${o.anchor || "middle"}" fill="${o.fill || C.ink}"` +
    (o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 5}" paint-order="stroke" stroke-linejoin="round"` : "") +
    (o.rot ? ` transform="rotate(${o.rot} ${n(x)} ${n(y)})"` : "") +
    (o.family ? ` font-family="${o.family}"` : "") +
    (o.op != null ? ` opacity="${o.op}"` : "") +
    `>${esc(s)}</text>`;

  const cloud = (x, y, s = 1, fill = C.white) =>
    `<g transform="translate(${n(x)} ${n(y)}) scale(${s})" opacity=".95">` +
    P("M-38 8 q-4 -18 16 -20 q6 -18 28 -12 q18 -8 28 8 q20 2 16 22 Z", { fill, stroke: C.ink, sw: 2.4 / s }) + `</g>`;

  /* ---------- 文字宽度与折行 ---------- */
  const CJK = /[\u2E80-\u9FFF\uFF00-\uFFEF\u3000-\u303F]/;
  const NO_HEAD = "，。！？、；：）》」』”’…—";

  function tw(s, size) {
    let w = 0;
    for (const ch of String(s)) w += CJK.test(ch) ? size : (ch === " " ? size * 0.32 : size * 0.56);
    return w;
  }

  function wrap(text, maxW, size) {
    const out = [];
    for (const para of String(text).split("\n")) {
      /* 先按最大宽度试排，再按行数均分宽度重排，避免末行只剩一两个字 */
      let lines = wrapOnce(para, maxW, size);
      if (lines.length > 1) {
        const total = tw(para, size);
        const target = Math.max(size * 3.2, total / lines.length + size * 0.6);
        if (target < maxW) lines = wrapOnce(para, target, size);
      }
      out.push(...lines);
    }
    return out.length ? out : [""];
  }

  function wrapOnce(para, maxW, size) {
    const out = [];
    let cur = "", w = 0;
    for (const ch of para) {
      const cw = CJK.test(ch) ? size : (ch === " " ? size * 0.32 : size * 0.56);
      if (cur && w + cw > maxW) {
        if (NO_HEAD.includes(ch)) { cur += ch; out.push(cur); cur = ""; w = 0; continue; }
        out.push(cur); cur = ch; w = cw;
      } else { cur += ch; w += cw; }
    }
    if (cur) out.push(cur);
    return out.length ? out : [""];
  }

  /* ---------- 角色表 ---------- */
  const CH = {
    xm:     { h: 104, kind: "pants", coat: C.acc,  pants: C.ink2, hair: "short", hairC: C.ink,  skin: C.skin,  cap: C.gold },
    aji:    { kind: "cat", fur: C.gold, fur2: C.wood2 },
    foucault:{ h: 124, kind: "robe", coat: C.dark, pants: C.dark, hair: "curly", hairC: C.dark, skin: C.skin, must: true, collar: C.paper },
    erato:  { h: 124, kind: "robe", coat: C.paper, pants: C.paper, hair: "curly", hairC: C.dark, skin: C.skin2, beard: true },
    copernicus:{ h: 122, kind: "robe", coat: C.acc2, pants: C.acc2, hair: "long", hairC: C.dark, skin: C.skin, collar: C.paper },
    fourier:{ h: 122, kind: "robe", coat: C.ink2, pants: C.ink2, hair: "curly", hairC: C.gray, skin: C.skin, collar: C.paper },
    tyndall:{ h: 124, kind: "robe", coat: C.ink, pants: C.ink, hair: "short", hairC: C.dark, skin: C.skin, beard: true, collar: C.paper },
    keeling:{ h: 122, kind: "pants", coat: C.paper2, pants: C.ink2, hair: "short", hairC: C.dark, skin: C.skin, tie: C.acc },
    hadley: { h: 124, kind: "robe", coat: C.teal, pants: C.teal, hair: "curly", hairC: C.paper, skin: C.skin, collar: C.paper },
    ferrel: { h: 124, kind: "robe", coat: C.dark, pants: C.dark, hair: "short", hairC: C.gray, skin: C.skin, beard: true, collar: C.paper },
    rossby: { h: 122, kind: "pants", coat: C.ink2, pants: C.ink, hair: "short", hairC: C.gray, skin: C.skin, glasses: true, tie: C.gold },
    perrault:{ h: 122, kind: "robe", coat: C.purple, pants: C.purple, hair: "curly", hairC: C.dark, skin: C.skin, collar: C.paper },
    halley: { h: 122, kind: "robe", coat: C.sea2, pants: C.sea2, hair: "curly", hairC: C.dark, skin: C.skin, collar: C.paper },
    franklin:{ h: 122, kind: "robe", coat: C.gold, pants: C.wood2, hair: "long", hairC: C.gray, skin: C.skin, collar: C.paper },
    eckman: { h: 122, kind: "pants", coat: C.ink2, pants: C.ink, hair: "short", hairC: C.dark, skin: C.skin, must: true },
    broecker:{ h: 122, kind: "pants", coat: C.sea2, pants: C.ink2, hair: "short", hairC: C.paper, skin: C.skin, glasses: true },
    wegener:{ h: 124, kind: "robe", coat: C.ink2, pants: C.ink2, hair: "short", hairC: C.dark, skin: C.skin, must: true, collar: C.paper },
    hess:   { h: 122, kind: "pants", coat: C.sea, pants: C.ink2, hair: "short", hairC: C.dark, skin: C.skin, glasses: true },
    hutton: { h: 122, kind: "robe", coat: C.wood2, pants: C.wood2, hair: "short", hairC: C.gray, skin: C.skin2, hat: "brim" },
    werner: { h: 122, kind: "robe", coat: C.sea2, pants: C.sea2, hair: "curly", hairC: C.paper, skin: C.skin, collar: C.paper },
    patterson:{ h: 120, kind: "pants", coat: C.paper, pants: C.ink2, hair: "short", hairC: C.wood2, skin: C.skin, tie: C.teal },
    xu:     { h: 122, kind: "robe", coat: C.sea, pants: C.sea, hair: "topknot", hairC: C.dark, skin: C.skin2, beard: true, collar: C.paper },
    davis:  { h: 122, kind: "robe", coat: C.ink2, pants: C.ink2, hair: "short", hairC: C.gray, skin: C.skin, must: true, collar: C.paper },
    penck:  { h: 122, kind: "robe", coat: C.dark, pants: C.dark, hair: "short", hairC: C.dark, skin: C.skin, beard: true, collar: C.paper },
    humboldt:{ h: 122, kind: "robe", coat: C.teal, pants: C.teal, hair: "curly", hairC: C.wood2, skin: C.skin, collar: C.paper },
    dok:    { h: 122, kind: "robe", coat: C.ink2, pants: C.ink2, hair: "long", hairC: C.dark, skin: C.skin, beard: true, collar: C.paper },
    moho:   { h: 122, kind: "pants", coat: C.dark, pants: C.ink, hair: "short", hairC: C.dark, skin: C.skin, must: true },
    gutenberg:{ h: 122, kind: "robe", coat: C.ink, pants: C.ink, hair: "short", hairC: C.gray, skin: C.skin, glasses: true, collar: C.paper },
    lehmann:{ h: 118, kind: "dress", coat: C.teal, pants: C.teal, hair: "bun", hairC: C.wood2, skin: C.skin },
    lovelock:{ h: 122, kind: "pants", coat: C.paper, pants: C.ink2, hair: "short", hairC: C.paper, skin: C.skin, glasses: true },
    rockstrom:{ h: 122, kind: "pants", coat: C.sea2, pants: C.ink2, hair: "short", hairC: C.dark, skin: C.skin, tie: C.gold },
    sailor: { h: 120, kind: "pants", coat: C.paper, pants: C.sea3, hair: "short", hairC: C.dark, skin: C.skin2, stripes: true, hat: "sailor" },
    captain:{ h: 126, kind: "robe", coat: C.sea2, pants: C.sea3, hair: "curly", hairC: C.dark, skin: C.skin2, hat: "tricorn" },
    sci:    { h: 122, kind: "robe", coat: C.gray, pants: C.gray, hair: "curly", hairC: C.paper, skin: C.skin, collar: C.paper },
    lady:   { h: 116, kind: "dress", coat: C.pink, pants: C.pink, hair: "bun", hairC: C.wood2, skin: C.skin },
    child:  { h: 92,  kind: "pants", coat: C.teal, pants: C.ink2, hair: "short", hairC: C.ink, skin: C.skin }
  };

  /* ---------- 表情 ---------- */
  function face(x, cy, hr, emote, talk) {
    const ex = hr * 0.40, ey = cy - hr * 0.04, er = hr * 0.105;
    const dot = cx => Ci(cx, ey, er, C.ink);
    const big = cx => Ci(cx, ey, hr * 0.21, C.white, { stroke: C.ink, sw: hr * 0.075 }) + Ci(cx, ey, hr * 0.085, C.ink);
    const arc = cx => P(`M${n(cx - hr * 0.17)} ${n(ey + hr * 0.03)} Q${n(cx)} ${n(ey - hr * 0.2)} ${n(cx + hr * 0.17)} ${n(ey + hr * 0.03)}`, { stroke: C.ink, sw: hr * 0.095 });
    const brow = (cx, tilt) => L(cx - hr * 0.17, ey - hr * 0.28 + tilt, cx + hr * 0.17, ey - hr * 0.28 - tilt, C.ink, hr * 0.075);
    let s = "";
    const my = cy + hr * 0.46;
    const smile = () => P(`M${n(x - hr * 0.26)} ${n(my - hr * 0.06)} Q${n(x)} ${n(my + hr * 0.22)} ${n(x + hr * 0.26)} ${n(my - hr * 0.06)}`, { stroke: C.ink, sw: hr * 0.09 });
    const frown = () => P(`M${n(x - hr * 0.24)} ${n(my + hr * 0.1)} Q${n(x)} ${n(my - hr * 0.14)} ${n(x + hr * 0.24)} ${n(my + hr * 0.1)}`, { stroke: C.ink, sw: hr * 0.09 });
    const flat = () => L(x - hr * 0.16, my, x + hr * 0.16, my, C.ink, hr * 0.09);
    const openM = (k = 1) => E(x, my + hr * 0.04, hr * 0.16 * k, hr * 0.15 * k, "#7a2b22", { stroke: C.ink, sw: hr * 0.07 });
    const wavy = () => P(`M${n(x - hr * 0.26)} ${n(my)} q${n(hr * 0.13)} ${n(-hr * 0.14)} ${n(hr * 0.26)} 0 t${n(hr * 0.26)} 0`, { stroke: C.ink, sw: hr * 0.085 });

    switch (emote) {
      case "smile": s += arc(x - ex) + arc(x + ex) + smile(); break;
      case "happy": s += arc(x - ex) + arc(x + ex) + P(`M${n(x - hr * 0.3)} ${n(my - hr * 0.08)} Q${n(x)} ${n(my + hr * 0.34)} ${n(x + hr * 0.3)} ${n(my - hr * 0.08)} Z`, { fill: "#7a2b22", stroke: C.ink, sw: hr * 0.07 }); break;
      case "talk": s += dot(x - ex) + dot(x + ex) + openM(0.85); break;
      case "shout": s += big(x - ex) + big(x + ex) + brow(x - ex, -hr * 0.1) + brow(x + ex, hr * 0.1) + openM(1.25); break;
      case "shock": s += big(x - ex) + big(x + ex) + brow(x - ex, -hr * 0.14) + brow(x + ex, hr * 0.14) + E(x, my + hr * 0.06, hr * 0.2, hr * 0.24, "#7a2b22", { stroke: C.ink, sw: hr * 0.07 }); break;
      case "wow": s += big(x - ex) + big(x + ex) + openM(0.7); break;
      case "angry": s += dot(x - ex) + dot(x + ex) + brow(x - ex, hr * 0.14) + brow(x + ex, -hr * 0.14) + frown(); break;
      case "smug": s += P(`M${n(x - ex - hr * 0.16)} ${n(ey)} h${n(hr * 0.32)}`, { stroke: C.ink, sw: hr * 0.095 }) + P(`M${n(x + ex - hr * 0.16)} ${n(ey)} h${n(hr * 0.32)}`, { stroke: C.ink, sw: hr * 0.095 }) + P(`M${n(x - hr * 0.2)} ${n(my)} Q${n(x + hr * 0.1)} ${n(my + hr * 0.24)} ${n(x + hr * 0.3)} ${n(my - hr * 0.04)}`, { stroke: C.ink, sw: hr * 0.09 }); break;
      case "think": s += Ci(x - ex + hr * 0.06, ey - hr * 0.08, er, C.ink) + Ci(x + ex + hr * 0.06, ey - hr * 0.08, er, C.ink) + brow(x - ex, -hr * 0.05) + brow(x + ex, hr * 0.12) + flat(); break;
      case "confused": s += dot(x - ex) + dot(x + ex) + brow(x - ex, hr * 0.05) + brow(x + ex, -hr * 0.16) + wavy(); break;
      case "sad": s += dot(x - ex) + dot(x + ex) + brow(x - ex, -hr * 0.14) + brow(x + ex, hr * 0.14) + frown(); break;
      case "wink": s += arc(x - ex) + dot(x + ex) + smile(); break;
      default: s += dot(x - ex) + dot(x + ex) + (talk ? openM(0.8) : smile());
    }
    return s;
  }

  /* ---------- 人物 ---------- */
  const ARM = {
    stand: [[-0.06, 0.30], [0.06, 0.30]],
    point: [[-0.06, 0.30], [0.40, -0.02]],
    pointL: [[-0.40, -0.02], [0.06, 0.30]],
    raise: [[-0.07, 0.30], [0.22, -0.36]],
    cheer: [[-0.28, -0.34], [0.28, -0.34]],
    think: [[-0.06, 0.30], [0.02, -0.22]],
    cross: [[0.16, 0.16], [-0.16, 0.18]],
    hold: [[0.20, 0.10], [0.26, 0.08]],
    shrug: [[-0.30, 0.06], [0.30, 0.06]],
    walk: [[-0.18, 0.26], [0.20, 0.24]],
    wave: [[-0.06, 0.30], [0.26, -0.32]],
    chin: [[-0.06, 0.30], [0.0, -0.2]]
  };

  function person(x, y, o) {
    const cfg = Object.assign({}, CH[o.who] || CH.xm, o);
    if (cfg.kind === "cat") return cat(x, y, o);
    const H = cfg.h || 120;
    const hr = H * 0.165, hw = H * 0.19;
    const shY = y - H * 0.70, hipY = y - H * 0.30;
    const hcy = y - H * 0.845;
    const pose = cfg.pose || "stand";
    const emote = cfg.emote || "normal";
    const skin = cfg.skin || C.skin;
    const flip = cfg.flip ? ` transform="translate(${n(x * 2)} 0) scale(-1 1)"` : "";
    let s = "";

    /* 影子 */
    s += E(x, y + 1, H * 0.27, H * 0.045, C.ink, { op: .12 });

    /* 裙装的腿先画 */
    if (cfg.kind === "dress") {
      s += L(x - H * 0.055, y - H * 0.2, x - H * 0.06, y - 3, skin, H * 0.075);
      s += L(x + H * 0.055, y - H * 0.2, x + H * 0.06, y - 3, skin, H * 0.075);
      s += E(x - H * 0.065, y - 1, H * 0.07, H * 0.032, C.ink) + E(x + H * 0.065, y - 1, H * 0.07, H * 0.032, C.ink);
    }
    /* 裤装 */
    if (cfg.kind === "pants") {
      const spread = pose === "walk" ? 0.14 : 0.095;
      s += L(x - H * 0.075, hipY, x - H * spread, y - 3, cfg.pants || C.ink2, H * 0.10);
      s += L(x + H * 0.075, hipY, x + H * spread, y - 3, cfg.pants || C.ink2, H * 0.10);
      s += E(x - H * spread, y - 1, H * 0.078, H * 0.034, C.ink) + E(x + H * spread, y - 1, H * 0.078, H * 0.034, C.ink);
    }
    /* 躯干 */
    if (cfg.kind === "robe" || cfg.kind === "dress") {
      const hem = cfg.kind === "dress" ? H * 0.25 : H * 0.22;
      const hb = cfg.kind === "dress" ? y - H * 0.2 : y - 3;
      s += P(`M${n(x - hw)} ${n(shY)} L${n(x - hem)} ${n(hb)} Q${n(x)} ${n(hb + H * 0.035)} ${n(x + hem)} ${n(hb)} L${n(x + hw)} ${n(shY)} Q${n(x)} ${n(shY - H * 0.05)} ${n(x - hw)} ${n(shY)} Z`,
        { fill: cfg.coat, stroke: C.ink, sw: 2.4 });
      s += L(x, shY + H * 0.08, x, hb - H * 0.02, C.ink, 1.6, { op: .35 });
    } else {
      s += P(`M${n(x - hw)} ${n(shY)} Q${n(x)} ${n(shY - H * 0.05)} ${n(x + hw)} ${n(shY)} L${n(x + H * 0.165)} ${n(hipY + H * 0.04)} Q${n(x)} ${n(hipY + H * 0.08)} ${n(x - H * 0.165)} ${n(hipY + H * 0.04)} Z`,
        { fill: cfg.coat, stroke: C.ink, sw: 2.4 });
      if (cfg.stripes) for (let i = 1; i <= 3; i++) { const yy = shY + (hipY - shY) * i / 4; s += L(x - H * 0.155, yy, x + H * 0.155, yy, C.sea3, H * 0.032, { op: .75 }); }
      if (cfg.tie) s += P(`M${n(x)} ${n(shY + H * 0.015)} l${n(H * 0.03)} ${n(H * 0.075)} l${n(-H * 0.03)} ${n(H * 0.055)} l${n(-H * 0.03)} ${n(-H * 0.055)} Z`, { fill: cfg.tie });
    }
    if (cfg.collar) {
      s += P(`M${n(x - H * 0.085)} ${n(shY + H * 0.005)} L${n(x)} ${n(shY + H * 0.075)} L${n(x + H * 0.085)} ${n(shY + H * 0.005)}`, { stroke: cfg.collar, sw: H * 0.05 });
    }

    /* 手臂 */
    const a = ARM[pose] || ARM.stand;
    const arm = (sx, off) => {
      const hx = sx + off[0] * H, hy = shY + H * 0.05 + off[1] * H;
      const mx = (sx + hx) / 2 + (off[0] < 0 ? -1 : 1) * H * 0.035, my = (shY + H * 0.05 + hy) / 2 + H * 0.045;
      return P(`M${n(sx)} ${n(shY + H * 0.05)} Q${n(mx)} ${n(my)} ${n(hx)} ${n(hy)}`, { stroke: cfg.coat, sw: H * 0.088 }) +
        Ci(hx, hy, H * 0.055, skin, { stroke: C.ink, sw: 1.6 });
    };
    s += arm(x - hw * 0.92, a[0]);
    s += arm(x + hw * 0.92, a[1]);

    /* 后发 */
    if (cfg.hair === "long") s += P(`M${n(x - hr * 1.05)} ${n(hcy)} Q${n(x - hr * 1.25)} ${n(hcy + hr * 1.5)} ${n(x - hr * 0.7)} ${n(hcy + hr * 1.55)} L${n(x + hr * 0.7)} ${n(hcy + hr * 1.55)} Q${n(x + hr * 1.25)} ${n(hcy + hr * 1.5)} ${n(x + hr * 1.05)} ${n(hcy)} Z`, { fill: cfg.hairC || C.ink, stroke: C.ink, sw: 2 });
    if (cfg.hair === "bun") s += Ci(x, hcy - hr * 1.15, hr * 0.42, cfg.hairC || C.ink, { stroke: C.ink, sw: 2 });

    /* 头 */
    s += Ci(x, hcy, hr, skin, { stroke: C.ink, sw: 2.4 });
    /* 耳 */
    s += Ci(x - hr * 0.98, hcy + hr * 0.1, hr * 0.2, skin, { stroke: C.ink, sw: 1.8 }) + Ci(x + hr * 0.98, hcy + hr * 0.1, hr * 0.2, skin, { stroke: C.ink, sw: 1.8 });

    /* 脸 */
    s += face(x, hcy, hr, emote, cfg.talk);

    /* 胡子 */
    if (cfg.beard) s += P(`M${n(x - hr * 0.72)} ${n(hcy + hr * 0.25)} Q${n(x)} ${n(hcy + hr * 1.5)} ${n(x + hr * 0.72)} ${n(hcy + hr * 0.25)} Q${n(x)} ${n(hcy + hr * 0.8)} ${n(x - hr * 0.72)} ${n(hcy + hr * 0.25)} Z`, { fill: cfg.hairC || C.ink, stroke: C.ink, sw: 1.6 });
    if (cfg.must) s += P(`M${n(x - hr * 0.5)} ${n(hcy + hr * 0.42)} q${n(hr * 0.22)} ${n(hr * 0.14)} ${n(hr * 0.45)} 0`, { stroke: cfg.hairC || C.ink, sw: hr * 0.14 }) + P(`M${n(x + hr * 0.5)} ${n(hcy + hr * 0.42)} q${n(-hr * 0.22)} ${n(hr * 0.14)} ${n(-hr * 0.45)} 0`, { stroke: cfg.hairC || C.ink, sw: hr * 0.14 });

    /* 前发 / 帽子 */
    const hc = cfg.hairC || C.ink;
    if (cfg.hair === "short" || cfg.hair === "curly" || cfg.hair === "long" || cfg.hair === "topknot" || cfg.hair === "bun") {
      s += P(`M${n(x - hr * 1.02)} ${n(hcy - hr * 0.05)} A${n(hr)} ${n(hr)} 0 0 1 ${n(x + hr * 1.02)} ${n(hcy - hr * 0.05)} Q${n(x + hr * 0.2)} ${n(hcy - hr * 0.55)} ${n(x - hr * 0.2)} ${n(hcy - hr * 0.35)} Q${n(x - hr * 0.6)} ${n(hcy - hr * 0.3)} ${n(x - hr * 1.02)} ${n(hcy - hr * 0.05)} Z`, { fill: hc, stroke: C.ink, sw: 2 });
    }
    if (cfg.hair === "curly") {
      s += Ci(x - hr * 0.78, hcy - hr * 0.62, hr * 0.44, hc, { stroke: C.ink, sw: 2 }) + Ci(x + hr * 0.78, hcy - hr * 0.62, hr * 0.44, hc, { stroke: C.ink, sw: 2 }) + Ci(x, hcy - hr * 0.95, hr * 0.46, hc, { stroke: C.ink, sw: 2 });
    }
    if (cfg.hair === "topknot") {
      s += R(x - hr * 0.42, hcy - hr * 1.52, hr * 0.84, hr * 0.5, hc, { stroke: C.ink, sw: 2, rx: 4 });
      s += L(x - hr * 1.02, hcy - hr * 0.5, x + hr * 1.02, hcy - hr * 0.5, C.ink, 2, { op: .4 });
    }
    if (cfg.cap) {
      s += P(`M${n(x - hr * 1.05)} ${n(hcy - hr * 0.12)} A${n(hr * 1.05)} ${n(hr * 1.05)} 0 0 1 ${n(x + hr * 1.05)} ${n(hcy - hr * 0.12)} Z`, { fill: cfg.cap, stroke: C.ink, sw: 2.2 });
      s += E(x + hr * 0.95, hcy - hr * 0.22, hr * 0.85, hr * 0.2, cfg.cap, { stroke: C.ink, sw: 2.2 });
    }
    if (cfg.hat === "sailor") {
      s += P(`M${n(x - hr * 1.0)} ${n(hcy - hr * 0.55)} Q${n(x)} ${n(hcy - hr * 1.75)} ${n(x + hr * 1.0)} ${n(hcy - hr * 0.55)} Z`, { fill: C.paper, stroke: C.ink, sw: 2.2 });
      s += E(x, hcy - hr * 0.55, hr * 1.15, hr * 0.22, C.sea2, { stroke: C.ink, sw: 2.2 });
    }
    if (cfg.hat === "tricorn") {
      s += P(`M${n(x - hr * 1.55)} ${n(hcy - hr * 0.6)} Q${n(x)} ${n(hcy - hr * 2.0)} ${n(x + hr * 1.55)} ${n(hcy - hr * 0.6)} Q${n(x)} ${n(hcy - hr * 0.95)} ${n(x - hr * 1.55)} ${n(hcy - hr * 0.6)} Z`, { fill: C.dark, stroke: C.ink, sw: 2.2 });
    }
    if (cfg.hat === "brim") {
      s += E(x, hcy - hr * 0.72, hr * 1.5, hr * 0.26, C.wood2, { stroke: C.ink, sw: 2.2 });
      s += P(`M${n(x - hr * 0.72)} ${n(hcy - hr * 0.72)} Q${n(x - hr * 0.6)} ${n(hcy - hr * 1.7)} ${n(x)} ${n(hcy - hr * 1.72)} Q${n(x + hr * 0.6)} ${n(hcy - hr * 1.7)} ${n(x + hr * 0.72)} ${n(hcy - hr * 0.72)} Z`, { fill: C.wood2, stroke: C.ink, sw: 2.2 });
    }
    if (cfg.glasses) {
      s += Ci(x - hr * 0.40, hcy - hr * 0.04, hr * 0.30, C.white, { stroke: C.ink, sw: 1.8, op: .55 }) + Ci(x + hr * 0.40, hcy - hr * 0.04, hr * 0.30, C.white, { stroke: C.ink, sw: 1.8, op: .55 }) + L(x - hr * 0.1, hcy - hr * 0.04, x + hr * 0.1, hcy - hr * 0.04, C.ink, 1.8);
    }

    return `<g class="ch${emote === "shock" ? " hop" : ""}" data-who="${o.who || "xm"}"${flip}>${s}</g>`;
  }

  /* ---------- 猫：阿基 ---------- */
  function cat(x, y, o) {
    const c = Object.assign({}, CH.aji, o);
    const H = c.h || 56;
    const emote = c.emote || "normal";
    const pose = c.pose || "sit";
    const flip = c.flip ? ` transform="translate(${n(x * 2)} 0) scale(-1 1)"` : "";
    const bw = H * 0.33, bh = H * 0.40;
    const bodyCY = y - bh;
    const headR = H * 0.30, headCY = y - H * 0.80;
    let s = "";
    s += E(x, y + 1, H * 0.4, H * 0.06, C.ink, { op: .12 });
    /* 尾巴 */
    s += P(`M${n(x + bw * 0.7)} ${n(y - bh * 0.4)} Q${n(x + bw * 2.0)} ${n(y - bh * 0.7)} ${n(x + bw * 1.45)} ${n(y - H * 1.0)}`, { stroke: c.fur, sw: H * 0.14 });
    s += P(`M${n(x + bw * 0.7)} ${n(y - bh * 0.4)} Q${n(x + bw * 2.0)} ${n(y - bh * 0.7)} ${n(x + bw * 1.45)} ${n(y - H * 1.0)}`, { stroke: C.ink, sw: H * 0.16, op: .9 });
    s += P(`M${n(x + bw * 0.72)} ${n(y - bh * 0.4)} Q${n(x + bw * 1.98)} ${n(y - bh * 0.7)} ${n(x + bw * 1.46)} ${n(y - H * 0.98)}`, { stroke: c.fur, sw: H * 0.1 });
    /* 身体 */
    s += E(x, bodyCY, bw, bh, c.fur, { stroke: C.ink, sw: 2.4 });
    s += E(x, bodyCY + bh * 0.22, bw * 0.52, bh * 0.62, C.paper, { op: .92 });
    s += P(`M${n(x - bw * 0.6)} ${n(bodyCY - bh * 0.2)} q${n(bw * 0.2)} ${n(-bh * 0.16)} ${n(bw * 0.4)} 0`, { stroke: c.fur2, sw: H * 0.06 });
    s += P(`M${n(x + bw * 0.2)} ${n(bodyCY - bh * 0.1)} q${n(bw * 0.2)} ${n(-bh * 0.16)} ${n(bw * 0.4)} 0`, { stroke: c.fur2, sw: H * 0.06 });
    /* 爪 */
    s += E(x - bw * 0.46, y - H * 0.055, H * 0.11, H * 0.07, C.paper, { stroke: C.ink, sw: 1.8 });
    s += E(x + bw * 0.46, y - H * 0.055, H * 0.11, H * 0.07, C.paper, { stroke: C.ink, sw: 1.8 });
    /* 举爪 */
    if (pose === "wave" || pose === "point" || pose === "raise") {
      const px = x + bw * 0.9, py = bodyCY - bh * 0.75;
      s += P(`M${n(x + bw * 0.55)} ${n(bodyCY - bh * 0.25)} Q${n(px + H * 0.1)} ${n(py + H * 0.1)} ${n(px)} ${n(py)}`, { stroke: c.fur, sw: H * 0.13 });
      s += Ci(px, py, H * 0.075, C.paper, { stroke: C.ink, sw: 1.8 });
    }
    /* 耳 */
    s += P(`M${n(x - headR * 0.9)} ${n(headCY - headR * 0.5)} L${n(x - headR * 1.0)} ${n(headCY - headR * 1.5)} L${n(x - headR * 0.15)} ${n(headCY - headR * 0.95)} Z`, { fill: c.fur, stroke: C.ink, sw: 2.2 });
    s += P(`M${n(x + headR * 0.9)} ${n(headCY - headR * 0.5)} L${n(x + headR * 1.0)} ${n(headCY - headR * 1.5)} L${n(x + headR * 0.15)} ${n(headCY - headR * 0.95)} Z`, { fill: c.fur, stroke: C.ink, sw: 2.2 });
    s += P(`M${n(x - headR * 0.8)} ${n(headCY - headR * 0.72)} L${n(x - headR * 0.86)} ${n(headCY - headR * 1.22)} L${n(x - headR * 0.4)} ${n(headCY - headR * 0.92)} Z`, { fill: C.pink });
    s += P(`M${n(x + headR * 0.8)} ${n(headCY - headR * 0.72)} L${n(x + headR * 0.86)} ${n(headCY - headR * 1.22)} L${n(x + headR * 0.4)} ${n(headCY - headR * 0.92)} Z`, { fill: C.pink });
    /* 头 */
    s += Ci(x, headCY, headR, c.fur, { stroke: C.ink, sw: 2.4 });
    s += L(x - headR * 0.32, headCY - headR * 0.82, x - headR * 0.32, headCY - headR * 0.52, c.fur2, H * 0.055) + L(x + headR * 0.32, headCY - headR * 0.82, x + headR * 0.32, headCY - headR * 0.52, c.fur2, H * 0.055);
    /* 脸 */
    const ex = headR * 0.42, ey = headCY - headR * 0.06, er = headR * 0.12;
    const dot = cx => Ci(cx, ey, er, C.ink);
    const arc = cx => P(`M${n(cx - headR * 0.19)} ${n(ey + headR * 0.02)} Q${n(cx)} ${n(ey - headR * 0.22)} ${n(cx + headR * 0.19)} ${n(ey + headR * 0.02)}`, { stroke: C.ink, sw: headR * 0.1 });
    const big = cx => Ci(cx, ey, headR * 0.22, C.white, { stroke: C.ink, sw: headR * 0.07 }) + Ci(cx, ey, headR * 0.09, C.ink);
    switch (emote) {
      case "smug": s += arc(x - ex) + arc(x + ex); break;
      case "happy": s += arc(x - ex) + arc(x + ex); break;
      case "shock": case "wow": case "shout": s += big(x - ex) + big(x + ex); break;
      case "angry": s += dot(x - ex) + dot(x + ex) + L(x - ex - headR * 0.2, ey - headR * 0.34, x - ex + headR * 0.2, ey - headR * 0.2, C.ink, headR * 0.09) + L(x + ex - headR * 0.2, ey - headR * 0.2, x + ex + headR * 0.2, ey - headR * 0.34, C.ink, headR * 0.09); break;
      case "think": s += Ci(x - ex + headR * 0.07, ey - headR * 0.08, er, C.ink) + Ci(x + ex + headR * 0.07, ey - headR * 0.08, er, C.ink); break;
      default: s += dot(x - ex) + dot(x + ex);
    }
    /* 鼻与嘴 */
    s += P(`M${n(x - headR * 0.12)} ${n(headCY + headR * 0.24)} h${n(headR * 0.24)} l${n(-headR * 0.12)} ${n(headR * 0.14)} Z`, { fill: C.pink, stroke: C.ink, sw: 1.4 });
    s += P(`M${n(x - headR * 0.3)} ${n(headCY + headR * 0.46)} q${n(headR * 0.15)} ${n(headR * 0.2)} ${n(headR * 0.3)} 0 q${n(headR * 0.15)} ${n(headR * 0.2)} ${n(headR * 0.3)} 0`, { stroke: C.ink, sw: headR * 0.08 });
    /* 胡须 */
    s += L(x - headR * 0.55, headCY + headR * 0.34, x - headR * 1.25, headCY + headR * 0.24, C.ink, 1.5, { op: .7 });
    s += L(x - headR * 0.55, headCY + headR * 0.44, x - headR * 1.22, headCY + headR * 0.5, C.ink, 1.5, { op: .7 });
    s += L(x + headR * 0.55, headCY + headR * 0.34, x + headR * 1.25, headCY + headR * 0.24, C.ink, 1.5, { op: .7 });
    s += L(x + headR * 0.55, headCY + headR * 0.44, x + headR * 1.22, headCY + headR * 0.5, C.ink, 1.5, { op: .7 });
    return `<g class="ch cat${emote === "shock" ? " hop" : ""}" data-who="${o.who || "aji"}"${flip}>${s}</g>`;
  }

  /* ---------- 背景 ---------- */
  const BG = {
    museum() {
      let s = R(0, 0, 480, 300, "#efe4cc");
      s += P("M0 0 H480 V64 Q240 -26 0 64 Z", { fill: "#e2d3b3", stroke: C.ink, sw: 2.5 });
      for (const x of [64, 200, 336]) {
        s += P(`M${x} 212 V116 Q${x + 40} 66 ${x + 80} 116 V212 Z`, { fill: "#cfe3ea", stroke: C.ink, sw: 2.5 });
        s += L(x + 40, 92, x + 40, 212, C.ink, 2.2) + L(x, 150, x + 80, 150, C.ink, 2.2);
      }
      s += R(0, 212, 480, 88, "#e7d8b9") + L(0, 212, 480, 212, C.ink, 2.5);
      for (let i = 0; i < 6; i++) s += L(i * 96 + 40, 212, i * 96 - 10, 300, "#c9b78f", 2, { op: .6 });
      return s;
    },
    paris() {
      let s = R(0, 0, 480, 300, "#e9dcc0");
      s += R(0, 0, 480, 44, "#d9c9a6") + L(0, 44, 480, 44, C.ink, 2);
      s += P("M96 242 V128 Q240 46 384 128 V242", { stroke: "#c7b48d", sw: 4 });
      for (const x of [26, 226, 426]) {
        s += R(x, 52, 28, 192, "#e6d9bc", { stroke: C.ink, sw: 2.4 });
        s += R(x - 6, 46, 40, 12, "#d6c6a2", { stroke: C.ink, sw: 2.2 }) + R(x - 6, 236, 40, 12, "#d6c6a2", { stroke: C.ink, sw: 2.2 });
      }
      s += R(0, 244, 480, 56, "#dccdaa") + L(0, 244, 480, 244, C.ink, 2.5);
      return s;
    },
    classroom() {
      let s = R(0, 0, 480, 300, "#f0e6cf");
      s += R(0, 224, 480, 76, "#c79a63") + L(0, 224, 480, 224, C.ink, 2.5);
      s += R(36, 44, 236, 128, "#2f4a3c", { stroke: C.wood2, sw: 6, rx: 4 });
      s += T(154, 100, "地 理 课", { fill: "#e9e2cf", size: 26, w: 800 });
      s += L(72, 132, 236, 132, "#cfc7b3", 3, { op: .7 }) + L(72, 150, 196, 150, "#cfc7b3", 3, { op: .45 });
      s += R(312, 44, 132, 128, "#cfe3ea", { stroke: C.ink, sw: 3 });
      s += L(378, 44, 378, 172, C.ink, 3) + L(312, 108, 444, 108, C.ink, 3);
      return s;
    },
    ancient() {
      let s = R(0, 0, 480, 300, "#d8e8ee");
      s += R(0, 0, 480, 40, "#c9dee6");
      s += Ci(404, 62, 30, "#f3c96a", { op: .95 });
      s += R(0, 172, 480, 40, "#7fb0cf");
      for (const x of [58, 196, 334]) {
        s += R(x, 92, 30, 122, "#f2ead8", { stroke: C.ink, sw: 2.5 });
        s += R(x - 6, 84, 42, 10, "#e6dcc4", { stroke: C.ink, sw: 2.5 });
      }
      s += P("M34 84 L240 30 L446 84 Z", { fill: "#f2ead8", stroke: C.ink, sw: 2.5 });
      s += R(0, 214, 480, 86, "#e6d3a8") + L(0, 214, 480, 214, C.ink, 2.5);
      return s;
    },
    study() {
      let s = R(0, 0, 480, 300, "#e6d6b4");
      s += R(0, 236, 480, 64, "#b98a56") + L(0, 236, 480, 236, C.ink, 2.5);
      s += R(22, 46, 152, 190, "#a97c47", { stroke: C.ink, sw: 2.5 });
      const cols = [C.acc, C.teal, C.sea2, C.gold, C.purple, C.green];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) s += R(30 + i * 24, 58 + r * 60, 16, 46, cols[(i + r * 2) % 6], { stroke: C.ink, sw: 1.4 });
      s += R(304, 48, 138, 122, "#bcd6e2", { stroke: C.ink, sw: 3 });
      s += L(373, 48, 373, 170, C.ink, 3) + L(304, 109, 442, 109, C.ink, 3);
      return s;
    },
    space() {
      let s = R(0, 0, 480, 300, "#1b2a45");
      s += E(150, 90, 150, 80, "#2b4270", { op: .55 }) + E(380, 210, 130, 70, "#3a2f5e", { op: .45 });
      const stars = [[40, 30, 2], [92, 72, 1.5], [160, 24, 2], [238, 58, 1.4], [318, 32, 2], [402, 82, 1.5], [446, 28, 2], [66, 132, 1.4], [430, 152, 2], [352, 122, 1.4], [200, 112, 1.4], [118, 168, 1.4], [282, 176, 1.4], [30, 210, 1.6], [458, 232, 1.6]];
      for (const [x, y, r] of stars) s += Ci(x, y, r, "#f6f2e2", { op: .85 });
      return s;
    },
    city() {
      let s = R(0, 0, 480, 300, "#cfe3ee");
      s += R(0, 0, 480, 56, "#bcd8e8");
      const bld = [[8, 122, 70, 118, "#9db6c6"], [86, 90, 54, 150, "#86a3b6"], [146, 140, 64, 100, "#a9c0ce"], [216, 100, 50, 140, "#8fa9ba"], [272, 68, 72, 172, "#9db6c6"], [350, 122, 60, 118, "#86a3b6"], [416, 96, 54, 144, "#a9c0ce"]];
      for (const [x, y, w, h, c] of bld) {
        s += R(x, y, w, h, c, { stroke: C.ink, sw: 2 });
        for (let r = 0; r < Math.floor(h / 26); r++) for (let k = 0; k < Math.floor(w / 22); k++) s += R(x + 8 + k * 22, y + 12 + r * 26, 10, 12, "#f4efd8", { op: .85 });
      }
      s += R(0, 240, 480, 60, "#c9c2b4") + L(0, 240, 480, 240, C.ink, 2.5);
      return s;
    },
    lab() {
      let s = R(0, 0, 480, 300, "#e8eee9");
      s += R(0, 210, 480, 90, "#d3dbd3") + L(0, 210, 480, 210, C.ink, 2.5);
      s += R(18, 204, 444, 14, "#b9c4bb", { stroke: C.ink, sw: 2.5 });
      s += R(38, 58, 124, 86, "#2c3e46", { stroke: C.ink, sw: 3, rx: 4 });
      s += P("M50 124 L76 100 L96 112 L120 80 L150 96", { stroke: "#7fd1b9", sw: 3 });
      s += P("M296 118 h18 v30 l24 40 q6 12 -8 12 h-50 q-14 0 -8 -12 l24 -40 Z", { fill: "#bfe0e6", stroke: C.ink, sw: 2.5 });
      s += Ci(320, 178, 15, C.acc, { op: .7 });
      s += R(384, 150, 60, 52, "#b98a56", { stroke: C.ink, sw: 2.5 });
      s += R(392, 116, 11, 40, "#cfe6ea", { stroke: C.ink, sw: 2 }) + R(410, 124, 11, 32, "#cfe6ea", { stroke: C.ink, sw: 2 }) + R(426, 114, 11, 42, "#cfe6ea", { stroke: C.ink, sw: 2 });
      return s;
    },
    deck() {
      let s = R(0, 0, 480, 300, "#cfe3ee");
      s += R(0, 0, 480, 44, "#bcd8e8");
      s += R(0, 120, 480, 62, "#5b93c4");
      for (let i = 0; i < 5; i++) s += P(`M${i * 100 - 10} 142 q25 -8 50 0 t50 0`, { stroke: "#e9f3f8", sw: 3, op: .65 });
      s += R(0, 182, 480, 118, "#c79a63") + L(0, 182, 480, 182, C.ink, 3);
      for (let i = 0; i < 7; i++) s += L(20 + i * 70, 182, i * 78, 300, "#a97c47", 2, { op: .6 });
      s += L(0, 162, 480, 162, C.ink, 4);
      for (let i = 0; i < 10; i++) s += L(24 + i * 48, 162, 24 + i * 48, 182, C.ink, 3);
      return s;
    },
    sea() {
      let s = R(0, 0, 480, 300, "#d6e8f0");
      s += R(0, 0, 480, 50, "#c2dcea");
      s += R(0, 150, 480, 150, "#5b93c4");
      s += R(0, 150, 480, 8, "#7fb0cf");
      for (let i = 0; i < 4; i++) s += P(`M${i * 130 - 20} 196 q30 -10 60 0 t60 0`, { stroke: "#a9cde3", sw: 4, op: .65 });
      s += P("M372 148 l36 0 l-7 13 h-22 Z", { fill: C.ink }) + L(390, 100, 390, 148, C.ink, 3) + P("M392 102 l26 40 h-26 Z", { fill: C.paper, stroke: C.ink, sw: 2 });
      return s;
    },
    hill() {
      let s = R(0, 0, 480, 300, "#d9eaf0");
      s += Ci(410, 58, 28, "#f3c96a", { op: .92 });
      s += cloud(96, 62, 1) + cloud(310, 44, .7);
      s += P("M0 192 L92 112 L162 162 L232 92 L330 182 L400 122 L480 192 Z", { fill: "#9fb4a8", stroke: C.ink, sw: 2.5 });
      s += P("M0 300 V202 Q140 172 280 198 Q380 216 480 192 V300 Z", { fill: "#8fb46a", stroke: C.ink, sw: 2.5 });
      return s;
    },
    alps() {
      let s = R(0, 0, 480, 300, "#cfe6f2");
      s += P("M0 232 L84 112 L152 182 L232 62 L332 192 L402 122 L480 232 Z", { fill: "#8fa6b8", stroke: C.ink, sw: 2.5 });
      s += P("M232 62 L262 106 L246 100 L230 118 L214 98 L200 106 Z", { fill: C.snow, stroke: C.ink, sw: 2 });
      s += P("M84 112 L102 138 L88 134 L76 146 L64 132 L56 138 Z", { fill: C.snow, stroke: C.ink, sw: 2 });
      s += P("M402 122 L418 148 L406 142 L394 152 L382 138 Z", { fill: C.snow, stroke: C.ink, sw: 2 });
      s += P("M0 300 V252 Q120 232 240 250 Q360 266 480 242 V300 Z", { fill: "#a9c08a", stroke: C.ink, sw: 2.5 });
      s += P("M300 256 q30 -12 66 -2 q-20 22 -66 2 Z", { fill: C.ice, stroke: C.ink, sw: 2 });
      return s;
    },
    polar() {
      let s = R(0, 0, 480, 300, "#dbeef4");
      s += R(0, 140, 480, 160, "#6fa6c8");
      s += P("M40 140 L90 68 L140 140 Z", { fill: "#eaf6fa", stroke: C.ink, sw: 2.5 }) + P("M62 140 L90 98 L118 140 Z", { fill: "#cfe6ef", op: .85 });
      s += P("M326 140 L378 82 L430 140 Z", { fill: "#eaf6fa", stroke: C.ink, sw: 2.5 });
      s += P("M-10 206 q40 -14 96 0 q-12 16 -48 16 q-36 0 -48 -16 Z", { fill: "#eaf6fa", stroke: C.ink, sw: 2.5 });
      s += P("M152 172 q30 -10 60 0 q-8 12 -30 12 q-24 0 -30 -12 Z", { fill: "#f4fbfd", stroke: C.ink, sw: 2 });
      s += P("M296 232 q60 -16 124 0 q-16 22 -62 22 q-48 0 -62 -22 Z", { fill: "#eaf6fa", stroke: C.ink, sw: 2.5 });
      return s;
    },
    hall() {
      let s = R(0, 0, 480, 300, "#463b31");
      s += R(0, 0, 480, 110, "#52463a");
      s += L(240, 0, 240, 34, C.gold, 3) + Ci(240, 42, 13, "#f3d27a", { stroke: C.ink, sw: 2 });
      s += R(140, 200, 200, 70, "#6b5540", { stroke: C.ink, sw: 3 });
      s += R(150, 190, 180, 14, "#7d6449", { stroke: C.ink, sw: 3 });
      for (const [x, y, c] of [[36, 300, C.ink2], [110, 310, C.dark], [392, 306, C.ink2], [456, 296, C.dark]]) {
        s += Ci(x, y - 40, 20, c, { stroke: C.ink, sw: 2 }) + P(`M${x - 30} ${y} q30 -42 62 0 Z`, { fill: c, stroke: C.ink, sw: 2 });
      }
      return s;
    },
    coast() {
      let s = R(0, 0, 480, 300, "#d3e7ef");
      s += R(0, 150, 480, 150, "#5b93c4");
      s += P("M0 300 V118 L120 88 L200 120 L244 200 L224 300 Z", { fill: "#b9a88a", stroke: C.ink, sw: 3 });
      for (let i = 0; i < 5; i++) s += P(`M0 ${150 + i * 28} L${150 - i * 8} ${130 + i * 30}`, { stroke: C.ink, sw: 2, op: .5 });
      s += P("M18 252 L150 210", { stroke: C.ink, sw: 2.5, op: .55 }) + P("M18 272 L142 234", { stroke: C.ink, sw: 2.5, op: .55 });
      s += P("M212 262 q22 -14 42 -4 q14 8 -4 16 q-24 6 -38 -12 Z", { fill: "#eaf6fa", stroke: C.ink, sw: 2 });
      return s;
    },
    cave() {
      let s = R(0, 0, 480, 300, "#2b3a3a");
      s += R(0, 0, 480, 300, "#3a4a48", { op: .55 });
      for (const [x, h] of [[26, 44], [96, 62], [176, 34], [256, 70], [338, 48], [416, 58]]) s += P(`M${x} 0 L${x + 24} 0 L${x + 12} ${h} Z`, { fill: "#5d6f68", stroke: C.ink, sw: 2 });
      for (const [x, h] of [[70, 60], [220, 80], [384, 52]]) s += P(`M${x - 16} 300 L${x + 16} 300 L${x} ${300 - h} Z`, { fill: "#5d6f68", stroke: C.ink, sw: 2 });
      s += P("M0 282 q80 -18 160 0 t160 0 t160 0 V300 H0 Z", { fill: "#3f6f86", stroke: C.ink, sw: 2 });
      return s;
    },
    river() {
      let s = R(0, 0, 480, 300, "#d9eaf0");
      s += P("M0 300 V152 Q120 112 240 152 Q360 182 480 142 V300 Z", { fill: "#d8b57e", stroke: C.ink, sw: 2.5 });
      s += P("M150 300 Q200 240 240 212 Q290 172 342 150 L404 150 Q342 192 300 232 Q252 272 232 300 Z", { fill: "#6fa3c4", stroke: C.ink, sw: 2.5 });
      s += L(62, 206, 62, 164, C.wood2, 6) + Ci(62, 148, 22, C.green, { stroke: C.ink, sw: 2.5 });
      return s;
    }
  };

  /* ---------- 气泡 ---------- */
  function bubbleBox(kind, x, y, w, h) {
    if (kind === "shout") {
      const cx = x + w / 2, cy = y + h / 2, ox = w / 2 + 11, oy = h / 2 + 11, ix = w / 2 + 1, iy = h / 2 + 1, N = 12;
      let pts = [];
      for (let i = 0; i < N * 2; i++) {
        const a = (Math.PI * i) / N - Math.PI / 2;
        const rx = i % 2 ? ix : ox, ry = i % 2 ? iy : oy;
        pts.push(`${n(cx + Math.cos(a) * rx)} ${n(cy + Math.sin(a) * ry)}`);
      }
      return P("M" + pts.join(" L") + " Z", { fill: C.paper, stroke: C.ink, sw: 2.6 });
    }
    if (kind === "think") {
      return R(x, y, w, h, C.paper, { rx: Math.min(h / 2, 18), stroke: C.ink, sw: 2.2, extra: 'stroke-dasharray="1 7" stroke-linecap="round"' });
    }
    return R(x, y, w, h, C.paper, { rx: 14, stroke: C.ink, sw: 2.6 });
  }

  /* 自动排布气泡：优先放在说话人头顶，避开已有气泡与人物 */
  function packBubbles(says, heads, occupied) {
    const out = [];
    const placed = occupied ? occupied.slice() : [];
    const W = 480, H = 300;
    const area = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    for (const item of says) {
      const kind = item[2] || "say";
      const text = item[1];
      const size = kind === "think" ? 14 : 15;
      const maxW = kind === "shout" ? 128 : 152;
      const lines = wrap(text, maxW, size);
      const lw = Math.max(...lines.map(l => tw(l, size)));
      const padX = kind === "shout" ? 24 : 13, padY = kind === "shout" ? 17 : 10;
      const w = lw + padX * 2, h = lines.length * 20 + padY * 2 - 2;
      const head = heads[item[0]];
      const cands = [];
      if (head) {
        const hx = head.x, hy = head.y - head.r;
        cands.push([hx - w / 2, hy - 16 - h]);
        cands.push([hx - w / 2 - 44, hy - 34 - h]);
        cands.push([hx - w / 2 + 44, hy - 34 - h]);
        cands.push([hx - w / 2, hy - 70 - h]);
      }
      cands.push([16, 16], [W - 16 - w, 16], [16, 92], [W - 16 - w, 92], [(W - w) / 2, 14], [(W - w) / 2, 74]);
      /* 密集候选网格：在旁白/格名标签下方、人物头顶上方的自由带里搜索不重叠位置 */
      for (let gy = 68; gy <= 118; gy += 10) {
        for (let gx = 10; gx <= W - 10 - w; gx += 24) cands.push([gx, gy]);
      }
      let best = null, bestScore = Infinity;
      for (const [cx, cy] of cands) {
        let px = Math.max(10, Math.min(W - 10 - w, cx));
        let py = Math.max(10, Math.min(H - 10 - h, cy));
        const r = { x: px, y: py, w, h };
        let sc = 0;
        for (const q of placed) sc += area(r, { x: q.x - 7, y: q.y - 7, w: q.w + 14, h: q.h + 14 }) * 40;
        for (const k in heads) { const hd = heads[k]; const hb = { x: hd.x - hd.r * 1.25, y: hd.y - hd.r * 1.25, w: hd.r * 2.5, h: hd.r * 2.5 }; sc += area(r, hb) * 12; }
        if (py + h > 172) sc += (py + h - 172) * 55;
        if (head) sc += Math.abs((px + w / 2) - head.x) * 0.35 + Math.abs((py + h) - (head.y - head.r)) * 0.25;
        else sc += py * 0.6;
        if (sc < bestScore) { bestScore = sc; best = { x: px, y: py, w, h, kind, lines, size, head, lw }; }
      }
      placed.push({ x: best.x, y: best.y, w: best.w, h: best.h });
      best.who = item[0];
      out.push(best);
    }
    return out;
  }

  function drawBubbles(list) {
    let s = "";
    list.forEach((b, bi) => {
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      /* 尾巴 */
      if (b.head && b.kind !== "think") {
        const hx = b.head.x, hy = b.head.y - b.head.r * 0.25;
        const dx = hx - cx, dy = hy - cy;
        const sx = dx ? (b.w / 2) / Math.abs(dx) : Infinity, sy = dy ? (b.h / 2) / Math.abs(dy) : Infinity;
        const t = Math.min(sx, sy) * 0.92;
        const bx = cx + dx * t, by = cy + dy * t;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len, uy = dy / len;
        const px = -uy, py = ux;
        /* 尾巴最长 30px，避免拉成细长的"天线" */
        const reach = Math.min(Math.max(len * (1 - t), 6), 30) * 0.92;
        const apexX = bx + ux * reach;
        const apexY = by + uy * reach;
        s += P(`M${n(bx + px * 9)} ${n(by + py * 9)} L${n(apexX)} ${n(apexY)} L${n(bx - px * 9)} ${n(by - py * 9)} Z`, { fill: C.paper, stroke: C.ink, sw: 2.4 });
      }
      if (b.kind === "think" && b.head) {
        const hx = b.head.x, hy = b.head.y - b.head.r;
        const dx = hx - cx, dy = hy - cy, len = Math.hypot(dx, dy) || 1;
        const ux = dx / len, uy = dy / len;
        const d1 = Math.min(b.w, b.h) / 2 + 14, d2 = d1 + 13;
        s += Ci(cx + ux * d1, cy + uy * d1, 5.5, C.paper, { stroke: C.ink, sw: 2 }) + Ci(cx + ux * d2, cy + uy * d2, 3.2, C.paper, { stroke: C.ink, sw: 1.8 });
      }
      s += `<g class="bub" data-line="${bi}" data-who="${esc(b.who || "")}" style="--bd:${(bi * 0.22).toFixed(2)}s">` + bubbleBox(b.kind, b.x, b.y, b.w, b.h);
      const lh = 20, y0 = b.y + (b.h - b.lines.length * lh) / 2 + 15;
      b.lines.forEach((ln, i) => {
        s += T(cx, y0 + i * lh, ln, { size: b.size, fill: C.ink, w: b.kind === "shout" ? 800 : 600 });
      });
      s += `</g>`;
    });
    return s;
  }

  function narrBox(text) {
    const lines = wrap(text, 196, 14);
    const lw = Math.max(...lines.map(l => tw(l, 14)));
    const w = lw + 24, h = lines.length * 19 + 14;
    let s = `<g class="nb" transform="rotate(-1.4 ${n(12 + w / 2)} ${n(12 + h / 2)})">`;
    s += R(12, 12, w, h, "#fffdf4", { stroke: C.ink, sw: 2.2, rx: 2 });
    s += R(12, 12, 5, h, C.ink);
    lines.forEach((ln, i) => { s += T(24, 12 + 19 + i * 19 - 3, ln, { size: 14, fill: C.ink, anchor: "start", w: 700, family: "var(--serif)" }); });
    s += `</g>`;
    return { svg: s, rect: { x: 12, y: 12, w: w + 4, h: h + 2 } };
  }

  function sfx(text, x, y, rot, color, size) {
    return T(x, y, text, { size: size || 36, fill: color || C.acc, stroke: C.paper, sw: 7, w: 900, rot: rot || -8, extra: "" });
  }

  /* ---------- 分格渲染 ---------- */
  function normCast(p) {
    return (p.cast || []).map(c => {
      if (!Array.isArray(c)) return c;
      const o = { who: c[0], x: c[1], y: c[2] };
      if (typeof c[3] === "string") o.pose = c[3]; else if (c[3] && typeof c[3] === "object") Object.assign(o, c[3]);
      if (typeof c[4] === "string") o.emote = c[4]; else if (c[4] && typeof c[4] === "object") Object.assign(o, c[4]);
      return o;
    });
  }

  function headOf(c) {
    const cfg = CH[c.who] || CH.xm;
    const H = c.h || cfg.h || (cfg.kind === "cat" ? 56 : 118);
    return cfg.kind === "cat"
      ? { x: c.x, y: c.y - H * 0.80, r: H * 0.30 }
      : { x: c.x, y: c.y - H * 0.845, r: H * 0.165 };
  }

  function panelSVG(p, opt = {}) {
    const bare = !!opt.bare;
    const cast = normCast(p);
    const heads = {};
    cast.forEach(c => { heads[c.who] = headOf(c); });

    let s = "";
    /* 背景 */
    if (typeof p.bg === "function") s += p.bg();
    else if (BG[p.bg]) s += BG[p.bg]();
    else s += R(0, 0, 480, 300, C.paper2);

    /* 道具（背景之后、人物之前） */
    if (p.art) s += (typeof p.art === "function" ? p.art() : p.art);

    /* 人物：按脚底 y 排序 */
    cast.slice().sort((a, b) => a.y - b.y).forEach(c => {
      s += `<g class="ch-wrap" data-who="${esc(c.who)}" style="--d:${c.delay != null ? c.delay : 0.12}s">` + person(c.x, c.y, c) + `</g>`;
    });

    /* 前景道具 */
    if (p.front) s += (typeof p.front === "function" ? p.front() : p.front);

    /* 音效字 */
    if (p.sfx) s += sfx(p.sfx[0], p.sfx[1], p.sfx[2], p.sfx[3], p.sfx[4], p.sfx[5]);

    /* 旁白与气泡 */
    const occupied = [];
    if (p.narr) { const nb = narrBox(p.narr); s += nb.svg; occupied.push(nb.rect); }
    /* 右上角格名标签（.cm-act）的占位，避免气泡压到它 */
    occupied.push({ x: 480 - 122, y: 2, w: 122, h: 34 });
    if (!bare) {
      const list = p.say ? packBubbles(p.say, heads, occupied) : [];
      s += drawBubbles(list);
    }

    /* 底部说明条 */
    if (p.cap) {
      const w = Math.min(440, tw(p.cap, 15) + 36);
      s += R(240 - w / 2, 300 - 34, w, 26, "#fffdf4", { stroke: C.ink, sw: 2, rx: 13, op: .96 });
      s += T(240, 300 - 16, p.cap, { size: 15, fill: C.ink, w: 700 });
    }

    return `<svg viewBox="0 0 480 300" class="cp-svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(p.alt || p.act || "漫画分格")}">${s}</svg>`;
  }

  return { C, R, Ci, E, L, P, T, cloud, tw, wrap, person, cat, BG, panelSVG, headOf, CH };
})();
