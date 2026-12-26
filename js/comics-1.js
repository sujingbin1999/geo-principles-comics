/* ============================================================
   地理原理溯源 · 动态漫画 第 1—4 话
   01 地转偏向力 / 02 四季 / 03 温室效应 / 04 三圈环流
   叙事结构：设钩 → 立谜/赌局 → 悬住 → 反转 → 原理图兑现 → 留钩
   ============================================================ */
(function () {
  "use strict";
  const K = window.ComicKit;
  const { C, R, Ci, E, L, P, T, cloud } = K;
  const n = v => Math.round(v * 10) / 10;

  /* ---------- 绘图小工具（供全部剧本共用） ---------- */
  function head(x, y, ang, color, s = 12) {
    const a = ang * Math.PI / 180;
    const bx = x - Math.cos(a) * s, by = y - Math.sin(a) * s;
    const px = -Math.sin(a) * s * 0.62, py = Math.cos(a) * s * 0.62;
    return P(`M${n(x)} ${n(y)} L${n(bx + px)} ${n(by + py)} L${n(bx - px)} ${n(by - py)} Z`, { fill: color });
  }
  function arrow(d, x, y, ang, color, w = 4, s = 12) {
    return P(d, { stroke: color, sw: w }) + head(x, y, ang, color, s);
  }
  let gid = 0;
  function globe(cx, cy, r, o = {}) {
    const id = "gc" + (++gid);
    let s = Ci(cx, cy, r, C.sea, { stroke: C.ink, sw: 2.5 });
    s += `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r - 1}"/></clipPath><g clip-path="url(#${id})">`;
    s += P(`M${n(cx - r * 0.72)} ${n(cy - r * 0.52)} q${n(r * 0.4)} ${n(-r * 0.32)} ${n(r * 0.82)} ${n(-r * 0.04)} q${n(r * 0.2)} ${n(r * 0.36)} ${n(-r * 0.26)} ${n(r * 0.42)} q${n(-r * 0.52)} ${n(r * 0.1)} ${n(-r * 0.56)} ${n(-r * 0.38)} Z`, { fill: C.green, stroke: C.ink, sw: 1.6 });
    s += P(`M${n(cx + r * 0.08)} ${n(cy + r * 0.16)} q${n(r * 0.52)} ${n(-r * 0.1)} ${n(r * 0.68)} ${n(r * 0.32)} q${n(-r * 0.22)} ${n(r * 0.5)} ${n(-r * 0.62)} ${n(r * 0.3)} q${n(-r * 0.26)} ${n(-r * 0.3)} ${n(-r * 0.06)} ${n(-r * 0.62)} Z`, { fill: C.green, stroke: C.ink, sw: 1.6 });
    s += `</g>`;
    if (o.lat) {
      for (const t of [-0.55, 0, 0.55]) s += P(`M${n(cx - r * Math.sqrt(1 - t * t))} ${n(cy + r * t)} Q${n(cx)} ${n(cy + r * t + r * 0.1)} ${n(cx + r * Math.sqrt(1 - t * t))} ${n(cy + r * t)}`, { stroke: "#ffffff", sw: 1.4, op: .6, dash: "4 4" });
    }
    if (o.axis) {
      s += L(cx - r * 0.42, cy - r * 1.18, cx + r * 0.42, cy + r * 1.18, C.acc, 3, { dash: "6 5" });
    }
    return s;
  }
  function sun(cx, cy, r = 26) {
    let s = "";
    for (let i = 0; i < 10; i++) {
      const a = (i * 36 - 90) * Math.PI / 180;
      s += L(cx + Math.cos(a) * (r + 5), cy + Math.sin(a) * (r + 5), cx + Math.cos(a) * (r + 13), cy + Math.sin(a) * (r + 13), C.gold, 3.4);
    }
    return s + Ci(cx, cy, r, C.gold, { stroke: C.ink, sw: 2.4 });
  }
  function pinwheel(cx, cy, r, color) {
    let s = "";
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      const x1 = cx + Math.cos(a) * r * 0.1, y1 = cy + Math.sin(a) * r * 0.1;
      const x2 = cx + Math.cos(a + 0.5) * r, y2 = cy + Math.sin(a + 0.5) * r;
      const x3 = cx + Math.cos(a + 0.9) * r * 0.7, y3 = cy + Math.sin(a + 0.9) * r * 0.7;
      s += P(`M${n(x1)} ${n(y1)} Q${n(x2)} ${n(y2)} ${n(x3)} ${n(y3)}`, { stroke: color, sw: 6 });
    }
    return s + Ci(cx, cy, r * 0.13, C.paper, { stroke: C.ink, sw: 2.2 });
  }
  window.CD = { head, arrow, globe, sun, pinwheel, n };

  const COMICS = (window.COMICS = window.COMICS || {});

  /* ============================================================
     第 1 话 · 谁把地球转给你看？（地转偏向力）
     ============================================================ */
  const pendulum = (x, y0, y1, r) =>
    L(x, y0, x, y1, C.ink, 2.6) + Ci(x, y1 + r * 0.2, r, C.dark, { stroke: C.ink, sw: 2.6 }) +
    E(x, y1 + r * 0.2 + r + 40, r * 5.4, r * 0.52, C.sand, { stroke: C.ink, sw: 2, op: .9 }) +
    P(`M${x - r * 4} ${y1 + r * 0.2 + r + 40} q${r * 1.4} ${-r * 0.44} ${r * 2.8} 0`, { stroke: C.acc, sw: 2.4, dash: "6 5" });

  COMICS.coriolis = {
    ep: "第 1 话",
    title: "谁把地球转给你看？",
    sub: "傅科摆 · 1851",
    quote: "你们来看，地球在转动。",
    by: "雅克·傅科，1851 年先贤祠公开演示",
    panels: [
      {
        act: "摆没动，沙却歪了", bg: "museum", narr: "今天 · 科技馆",
        art: () => pendulum(240, 0, 150, 16),
        cast: [["xm", 86, 272, "point", "shock"], ["aji", 388, 268, "sit", "think"]],
        say: [["xm", "阿基！这摆明明没动，怎么把沙盘画歪了？"], ["aji", "怪了……摆又没碰沙，到底谁在动？"]],
        sfx: ["？", 200, 88, 12, C.sea, 44]
      },
      {
        act: "一百法郎的赌局", bg: "paris", narr: "1851 年 · 先贤祠 · 赌注：100 法郎",
        art: () => pendulum(240, 30, 168, 15),
        cast: [["foucault", 116, 272, "point", "talk"], ["xm", 352, 272, "stand", "wow"], ["aji", 428, 268, "sit", "think"]],
        say: [["foucault", "一小时后摆尖若偏，诸位就认大地在转！"], ["aji", "赌注一百法郎——他把自己押上去了。"]]
      },
      {
        act: "一小时，全场安静了", bg: "paris", narr: "一小时后 · 沙盘上的刻痕",
        art: () => P("M150 250 Q240 238 330 250", { stroke: C.acc, sw: 2.4, dash: "7 5" }),
        cast: [["sci", 104, 272, "shrug", "shock"], ["foucault", 268, 272, "point", "smug"], ["xm", 424, 272, "stand", "confused"]],
        say: [["sci", "……真偏了 11 度！可摆压根没动手啊。"], ["xm", "那到底，是谁在偷偷转？"]]
      },
      {
        act: "把地板抽掉看看", bg: "museum", narr: "小满的脑内小剧场",
        art: () => globe(420, 172, 30, { lat: true }) + L(240, 84, 240, 196, C.ink, 2, { dash: "4 5" }) + P("M226 196 h28", { stroke: C.ink, sw: 2 }),
        cast: [["xm", 118, 272, "raise", "happy"], ["aji", 300, 268, "sit", "happy"]],
        say: [["xm", "啊！抽掉地板——摆面没变，是脚下的地球在转！"], ["aji", "每小时 11 度，正好 15°×sin 纬度。"]],
        sfx: ["叮！", 232, 236, -12, C.gold, 32]
      },
      {
        act: "原理图 · 北右南左", bg: () => R(0, 0, 480, 300, "#fbf4e2") + R(0, 250, 480, 50, "#f3e9d2"),
        alt: "北半球向右偏、赤道不偏、南半球向左偏",
        art: () => {
          let s = globe(118, 152, 78, { lat: true });
          s += arrow("M146 104 Q196 96 214 122", 214, 122, 54, C.acc, 5, 13);
          s += arrow("M150 152 L226 152", 226, 152, 0, C.ink, 5, 13);
          s += arrow("M146 200 Q196 208 214 182", 214, 182, -54, C.teal, 5, 13);
          s += T(238, 112, "北半球：右偏", { size: 15, fill: C.acc, anchor: "start", w: 800 });
          s += T(238, 158, "赤道：不偏", { size: 15, fill: C.ink, anchor: "start", w: 800 });
          s += T(238, 204, "南半球：左偏", { size: 15, fill: C.teal, anchor: "start", w: 800 });
          s += pinwheel(392, 118, 46, C.sea);
          s += T(392, 200, "台风：逆时针", { size: 14, fill: C.sea2, w: 800 });
          s += T(392, 222, "（北半球）", { size: 12.5, fill: C.ink2 });
          return s;
        },
        cap: "口诀：北右南左，赤道不偏"
      },
      {
        act: "下一个谜", bg: "classroom", narr: "今天 · 天气预报",
        cast: [["xm", 118, 272, "point", "happy"], ["aji", 340, 268, "sit", "think"]],
        say: [["xm", "难怪台风是逆时针转的！"], ["aji", "那……要是地球哪天突然不转了，会怎样？"]],
        sfx: ["？", 432, 250, -10, C.sea, 26]
      }
    ]
  };

  /* ============================================================
     第 2 话 · 夏天，地球其实离太阳更远（黄赤交角与四季）
     ============================================================ */
  COMICS.seasons = {
    ep: "第 2 话",
    title: "夏天，地球其实离太阳更远",
    sub: "23.44° 的倾斜 · 前 240—1543",
    quote: "给我 23.4°，地球便有了四季。",
    by: "改写自阿基米德名言",
    panels: [
      {
        act: "最热那天，却最远", bg: "classroom", narr: "今天 · 盛夏的教室",
        cast: [["xm", 118, 272, "shrug", "angry"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "热成这样！地球肯定离太阳最近吧？"], ["aji", "恰恰相反——七月，地球在最远点。"]],
        sfx: ["热", 420, 100, 12, C.acc, 34]
      },
      {
        act: "井底没影子的那天", bg: "ancient", narr: "公元前 240 年 · 夏至正午 · 赛伊尼",
        art: () => R(236, 120, 20, 122, "#d9c9a6", { stroke: C.ink, sw: 2.5 }) + P("M236 120 L246 104 L256 120 Z", { fill: "#d9c9a6", stroke: C.ink, sw: 2.5 }) + P("M256 242 L330 242 L300 258 Z", { fill: C.ink, op: .25 }),
        cast: [["erato", 112, 272, "point", "talk"], ["xm", 356, 272, "stand", "confused"], ["aji", 432, 268, "sit", "think"]],
        say: [["erato", "井底没有影子，北边的方尖碑却有 7 度影。"], ["xm", "同一个太阳，怎么差出 7 度？"]]
      },
      {
        act: "歪着脖子跑", bg: "study", narr: "1543 年 · 《天体运行论》：不是太阳忽近忽远",
        art: () => globe(150, 130, 40, { axis: true }) + L(150, 70, 150, 190, C.ink, 1.6, { dash: "3 5", op: .5 }),
        cast: [["copernicus", 300, 272, "raise", "talk"], ["xm", 424, 272, "stand", "confused"]],
        say: [["copernicus", "四季，是地球歪着身子绕太阳跑出来的。"], ["xm", "歪身子……跟那 7 度有关？"]]
      },
      {
        act: "啊，是晒得正不正", bg: "space", narr: "小满的脑内小剧场",
        art: () => {
          let s = sun(52, 150, 26);
          s += E(270, 150, 172, 92, "none", { stroke: "#9db8d8", sw: 2, op: .7, extra: 'stroke-dasharray="6 6"' });
          for (const [x, y, k] of [[270, 58, 0], [442, 150, 1], [270, 242, 2], [98, 150, 3]]) {
            s += globe(x, y, 18, { axis: true });
          }
          return s;
        },
        cast: [["xm", 60, 292, "raise", "happy"], ["aji", 420, 288, "sit", "happy"]],
        say: [["xm", "懂了！夏天不是离得近，是太阳直射我们这边！"], ["aji", "直射光斑小、白天又长，热就攒住了。"]],
        sfx: ["叮！", 404, 74, -10, C.gold, 32]
      },
      {
        act: "原理图 · 直射与斜射", bg: () => R(0, 0, 480, 300, "#fbf4e2") + R(0, 214, 480, 86, "#e7d8b9") + L(0, 214, 480, 214, C.ink, 2.5),
        alt: "直射光斑小热量集中，斜射光斑大热量分散",
        art: () => {
          let s = "";
          s += P("M52 60 h34 l10 154 h-54 Z", { fill: C.gold, op: .55, stroke: C.gold, sw: 2 });
          s += arrow("M69 56 V196", 69, 200, 90, C.gold, 4, 12);
          s += E(69, 216, 24, 7, C.acc, { op: .75 });
          s += T(69, 240, "直射", { size: 16, fill: C.acc, w: 800 });
          s += T(69, 259, "光斑小 · 热量集中", { size: 12.5, fill: C.ink2 });
          s += P("M250 60 L330 60 L410 208 L318 208 Z", { fill: C.gold, op: .4, stroke: C.gold, sw: 2 });
          s += arrow("M292 64 L352 196", 354, 202, 64, C.gold, 4, 12);
          s += E(366, 216, 52, 8, C.acc, { op: .55 });
          s += T(340, 240, "斜射", { size: 16, fill: C.gold, w: 800 });
          s += T(340, 259, "光斑大 · 热量分散", { size: 12.5, fill: C.ink2 });
          s += Ci(440, 120, 26, C.sea, { stroke: C.ink, sw: 2.2 });
          s += L(424, 78, 456, 162, C.acc, 3);
          s += T(398, 74, "23.44°", { size: 13, fill: C.acc, w: 800 });
          return s;
        },
        cap: "地轴斜着转，直射点在南、北回归线之间往返"
      },
      {
        act: "南半球的圣诞", bg: "city", narr: "今天 · 地球另一端",
        art: () => globe(240, 104, 34, { lat: true }) + T(240, 160, "12 月：南半球正对着太阳", { size: 12.5, fill: C.ink2 }),
        cast: [["xm", 120, 272, "point", "happy"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "那澳大利亚的圣诞，岂不是大夏天？"], ["aji", "圣诞老人得穿短裤……可要是地轴不歪呢？"]],
        sfx: ["哈！", 420, 240, -10, C.gold, 30]
      }
    ]
  };

  /* ============================================================
     第 3 话 · 一件透明的羽绒服（温室效应）
     ============================================================ */
  COMICS.greenhouse = {
    ep: "第 3 话",
    title: "一件透明的羽绒服",
    sub: "傅里叶的玻璃罩 · 1824—1958",
    quote: "我们正在做一个全球实验，而它只有一次机会。",
    by: "罗杰·雷维尔，1957 年",
    panels: [
      {
        act: "羽绒服越穿越厚", bg: "city", narr: "今天 · 冬天的早晨",
        cast: [["xm", 118, 272, "cross", "sad"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "好冷……地球要是也穿件羽绒服就好了。"], ["aji", "它穿着呢。只是这件衣服，好像越来越厚了。"]],
        sfx: ["呼——", 402, 96, -8, C.sea, 30]
      },
      {
        act: "只进不出的玻璃", bg: "study", narr: "1824 年 · 傅里叶：没有大气，地球会冷得像冰",
        art: () => R(214, 96, 52, 108, "#cfe3ea", { stroke: C.ink, sw: 2.5, op: .85, rx: 3 }) + T(240, 88, "玻璃罩", { size: 12, fill: C.ink2 }),
        cast: [["fourier", 110, 272, "raise", "talk"], ["sci", 344, 272, "stand", "confused"]],
        say: [["sci", "所以，大气是一床棉被？"], ["fourier", "更像玻璃：放阳光进来，却拦住热出去。"]]
      },
      {
        act: "谁把热量拦住了", bg: "lab", narr: "1859 年 · 丁达尔：氮气、氧气几乎不吸收热量",
        art: () => R(196, 120, 46, 84, "#cfe6ea", { stroke: C.ink, sw: 2.2, rx: 4 }) + R(258, 120, 46, 84, "#cfe6ea", { stroke: C.ink, sw: 2.2, rx: 4 }) + T(219, 116, "水汽+CO₂", { size: 11, fill: C.ink2 }) + T(281, 116, "干燥空气", { size: 11, fill: C.ink2 }) + P("M204 136 h30 M204 150 h30 M204 164 h30 M204 178 h30", { stroke: C.acc, sw: 3, op: .8 }) + P("M266 136 h30 M266 150 h30 M266 164 h30 M266 178 h30", { stroke: C.gold, sw: 3, op: .9 }),
        cast: [["tyndall", 104, 272, "point", "talk"], ["xm", 372, 272, "stand", "wow"]],
        say: [["tyndall", "水汽和二氧化碳，把热量吃得干干净净。"], ["xm", "保温，就靠这一小撮气体？"]]
      },
      {
        act: "一条往上爬的锯齿", bg: "hill", narr: "1958 年 · 夏威夷 · 冒纳罗亚",
        art: () => R(196, 86, 168, 104, "#fffdf4", { stroke: C.ink, sw: 2.5, rx: 3 }) + L(210, 174, 350, 174, C.ink, 1.6) + L(210, 100, 210, 174, C.ink, 1.6) + P("M214 168 l6 -6 l6 5 l6 -8 l6 5 l6 -9 l6 5 l6 -10 l6 5 l6 -10 l6 5 l6 -11 l6 5 l6 -11 l6 5 l6 -12 l6 5 l6 -12 l6 5 l6 -12", { stroke: C.acc, sw: 2.6 }) + T(280, 82, "CO₂ 浓度", { size: 12, fill: C.ink2 }),
        cast: [["keeling", 104, 272, "point", "talk"], ["xm", 392, 272, "stand", "shock"]],
        say: [["keeling", "我天天量它，一年比一年高，像锯齿往上爬。"], ["xm", "啊……衣服不是自己变厚，是有人在往里加料！"]]
      },
      {
        act: "原理图 · 大气还大地", bg: () => R(0, 0, 480, 300, "#fbf4e2"),
        alt: "太阳短波辐射、地面长波辐射与大气逆辐射",
        art: () => {
          let s = "";
          s += R(0, 236, 480, 64, "#c9a26a") + L(0, 236, 480, 236, C.ink, 2.5);
          s += P("M0 150 Q240 96 480 150 V196 Q240 142 0 196 Z", { fill: "#bfe0ea", op: .75, stroke: C.ink, sw: 2, dash: "6 4" });
          s += T(240, 176, "大气层（水汽 · 二氧化碳）", { size: 13, fill: C.sea3, w: 700 });
          s += sun(48, 46, 22);
          s += arrow("M70 60 L150 232", 152, 236, 73, C.gold, 5, 13);
          s += T(70, 126, "太阳短波", { size: 12.5, fill: "#a9762a", anchor: "start", w: 700 });
          s += arrow("M214 232 V188", 214, 186, -90, C.acc, 5, 13);
          s += T(214, 214, "地面长波", { size: 12.5, fill: C.acc, w: 700 });
          s += arrow("M310 196 V230", 310, 232, 90, C.acc, 5, 13);
          s += T(372, 222, "大气逆辐射", { size: 12.5, fill: C.acc, w: 700 });
          s += arrow("M420 150 V92", 420, 90, -90, C.sea2, 4, 12);
          s += T(420, 78, "少量散失", { size: 12, fill: C.sea2 });
          s += T(406, 118, "CO₂↑ 保温增强", { size: 12.5, fill: C.teal, w: 800 });
          return s;
        },
        cap: "太阳暖大地，大地暖大气，大气还大地"
      },
      {
        act: "1.55℃ 之后呢", bg: "polar", narr: "今天 · 格陵兰的冰",
        cast: [["xm", 120, 272, "shrug", "sad"], ["aji", 344, 268, "sit", "think"]],
        say: [["xm", "2024 年，已比工业化前高了 1.55℃……"], ["aji", "那这条锯齿，下一格会画到哪儿？"]]
      }
    ]
  };

  /* ============================================================
     第 4 话 · 信风为什么斜着吹（三圈环流）
     ============================================================ */
  COMICS.circulation = {
    ep: "第 4 话",
    title: "信风为什么斜着吹？",
    sub: "从哈德莱的单圈到三圈 · 1686—1940s",
    quote: "大气是一本巨大的书，风是它的页码。",
    by: "改写自哈德莱",
    panels: [
      {
        act: "船自己飘偏了", bg: "deck", narr: "大航海时代 · 大西洋",
        art: () => L(60, 0, 60, 176, C.wood2, 7) + P("M66 22 Q140 70 66 130 Z", { fill: C.paper, stroke: C.ink, sw: 2.5 }),
        cast: [["sailor", 150, 272, "shrug", "angry"], ["captain", 290, 272, "pointL", "angry"], ["aji", 418, 268, "sit", "think"]],
        say: [["sailor", "船长！没转舵，船却斜着飘了三天！"], ["captain", "风是直吹的呀……谁把它拧歪了？"]]
      },
      {
        act: "一个律师的猜想", bg: "study", narr: "1686 年 · 哈德莱：赤道上升、两极下沉，本该直吹",
        art: () => E(240, 140, 62, 34, "none", { stroke: C.ink, sw: 2, extra: 'stroke-dasharray="5 4"' }) + arrow("M286 128 Q302 140 286 154", 284, 156, 140, C.acc, 3.4, 10) + T(240, 146, "一圈环流", { size: 12, fill: C.ink2 }),
        cast: [["hadley", 110, 272, "point", "talk"], ["xm", 360, 272, "stand", "confused"]],
        say: [["xm", "既然本该直吹，为什么风吹得歪歪扭扭？"], ["hadley", "因为——地球自己在转。"]]
      },
      {
        act: "一圈不够", bg: "study", narr: "1856 年 · 费雷尔：一圈不够，还有反向圈",
        art: () => E(210, 120, 40, 24, "none", { stroke: C.acc, sw: 2.4 }) + E(210, 176, 40, 24, "none", { stroke: C.teal, sw: 2.4 }) + E(210, 60, 40, 20, "none", { stroke: C.sea2, sw: 2.4 }) + T(300, 124, "中纬反向圈", { size: 12, fill: C.ink2, anchor: "start" }),
        cast: [["ferrel", 106, 272, "raise", "shout"], ["xm", 330, 272, "stand", "shock"], ["aji", 420, 268, "sit", "smug"]],
        say: [["ferrel", "不对！中纬度还有一圈反着转的环流！"], ["xm", "所以一圈不够……到底有几圈？"]]
      },
      {
        act: "高空有条河", bg: "space", narr: "1940 年代 · 万米高空",
        art: () => E(150, 150, 30, 36, C.paper, { stroke: C.ink, sw: 2.4 }) + L(150, 186, 150, 210, C.ink, 2) + arrow("M60 96 Q200 40 330 96 T470 90", 470, 90, -6, C.teal, 5, 13) + P("M360 196 l40 -8 l8 14 l-42 8 Z", { fill: C.paper, stroke: C.ink, sw: 2.4 }) + T(240, 70, "急流", { size: 13, fill: "#8fe0d2", w: 800 }),
        cast: [["rossby", 108, 272, "point", "talk"], ["xm", 372, 272, "stand", "wow"]],
        say: [["rossby", "气球带回了答案：万米高空有条急流，风被拧着走。"], ["xm", "啊！自转把三圈全拧歪，风才斜着吹！"]],
        sfx: ["嗖——", 386, 250, -8, C.teal, 28]
      },
      {
        act: "原理图 · 三圈环流", bg: () => R(0, 0, 480, 300, "#fbf4e2"),
        alt: "三圈环流与七个气压带六个风带",
        art: () => {
          let s = "";
          s += L(74, 40, 74, 256, C.ink, 3);
          const ys = [[40, "90°N"], [112, "60°N"], [184, "30°N"], [256, "0°"]];
          for (const [y, lab] of ys) { s += L(64, y, 74, y, C.ink, 3) + T(58, y + 4, lab, { size: 12, fill: C.ink2, anchor: "end" }); }
          const cell = (cy, ry, col) => E(146, cy, 62, ry, "none", { stroke: col, sw: 2.6, extra: 'stroke-dasharray="7 5"' }) +
            head(208, cy, -90, col, 11) + head(84, cy, 90, col, 11);
          s += cell(220, 30, C.acc) + cell(148, 30, C.sea2) + cell(76, 26, C.teal);
          s += arrow("M104 250 q14 -10 28 -2", 132, 248, -18, C.acc, 3.4, 10);
          s += arrow("M104 178 q14 8 28 0", 132, 178, -12, C.sea2, 3.4, 10);
          s += arrow("M104 106 q14 -10 28 -2", 132, 104, -18, C.teal, 3.4, 10);
          const rows = [[256, "赤道低压带 · 上升", C.acc], [184, "副热带高压带 · 下沉", C.sea2], [112, "副极地低压带 · 上升", C.teal], [40, "极地高压 · 下沉", C.ink2]];
          for (const [y, t, c] of rows) s += T(238, y + 4, t, { size: 13.5, fill: c, anchor: "start", w: 800 });
          s += T(238, 140, "六个风带：信风 · 西风 · 极地东风", { size: 12, fill: C.ink2, anchor: "start" });
          return s;
        },
        cap: "三圈环流 → 七个气压带、六个风带"
      },
      {
        act: "明天的雨准不准", bg: "classroom", narr: "今天 · 天气预报",
        cast: [["xm", 120, 272, "think", "confused"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "那明天的雨，这回能算准了吧？"], ["aji", "难。一只蝴蝶扇扇翅膀，就可能改写一场风暴。"]],
        sfx: ["嗡", 416, 104, 12, C.teal, 34]
      }
    ]
  };
})();
