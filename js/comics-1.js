/* ============================================================
   地理原理溯源 · 动态漫画 第 1—4 话（四幕剧 · 每话 12 格）
   01 地转偏向力 / 02 四季 / 03 温室效应 / 04 三圈环流
   四幕结构：出事立局(1-3) → 碰壁升级(4-6) → 破局原理(7-9) → 落地留钩(10-12)
   第 9 格为原理图；其余为「两人两句」对白格。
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
      const a = i * Math.PI / 5;
      s += L(cx + Math.cos(a) * r * 1.25, cy + Math.sin(a) * r * 1.25, cx + Math.cos(a) * r * 1.7, cy + Math.sin(a) * r * 1.7, C.gold, 3);
    }
    return s + Ci(cx, cy, r, C.gold, { stroke: C.ink, sw: 2.4 });
  }
  function pinwheel(cx, cy, r, col) {
    let s = Ci(cx, cy, r * 0.16, "#fffdf4", { stroke: C.ink, sw: 2 });
    for (let i = 0; i < 4; i++) {
      const a = (i * 90 + 20) * Math.PI / 180, a2 = a + 0.9;
      s += P(`M${n(cx + Math.cos(a) * r * 0.18)} ${n(cy + Math.sin(a) * r * 0.18)} Q${n(cx + Math.cos(a + 0.5) * r * 0.8)} ${n(cy + Math.sin(a + 0.5) * r * 0.8)} ${n(cx + Math.cos(a2) * r)} ${n(cy + Math.sin(a2) * r)} Q${n(cx + Math.cos(a2 + 0.25) * r * 0.5)} ${n(cy + Math.sin(a2 + 0.25) * r * 0.5)} ${n(cx + Math.cos(a) * r * 0.2)} ${n(cy + Math.sin(a) * r * 0.2)} Z`, { fill: col, stroke: C.ink, sw: 1.6, op: .92 });
    }
    return s;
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
    acts: ["第一幕 · 出事", "第二幕 · 升级", "第三幕 · 破局", "第四幕 · 落地"],
    panels: [
      /* ---- 第一幕 · 出事立局 ---- */
      {
        act: "摆没动，沙却歪了", bg: "museum", narr: "今天 · 科技馆",
        art: () => pendulum(240, 0, 150, 16),
        cast: [["xm", 86, 272, "point", "shock"], ["aji", 388, 268, "sit", "think"]],
        say: [["xm", "阿基！这摆明明没动，怎么把沙盘画歪了？"], ["aji", "怪了……摆又没碰沙，到底谁在动？"]],
        sfx: ["？", 200, 88, 12, C.sea, 44]
      },
      {
        act: "博物馆的怪摆", bg: "museum", narr: "巴黎 · 先贤祠 · 穹顶垂下 67 米钢丝",
        cast: [["lady", 110, 272, "shrug", "confused"], ["sci", 352, 272, "shrug", "confused"]],
        say: [["lady", "这摆怪了，每摆一次，沙上的刻痕就挪一点。"], ["sci", "谁也没碰它啊……这不科学！"]]
      },
      {
        act: "一百法郎的赌局", bg: "paris", narr: "1851 年 · 傅科立下赌约：一小时后摆尖若偏，诸位就认",
        art: () => pendulum(240, 30, 168, 15),
        cast: [["foucault", 116, 272, "point", "talk"], ["xm", 352, 272, "stand", "wow"], ["aji", 428, 268, "sit", "think"]],
        say: [["foucault", "一小时后摆尖若偏，诸位就认大地在转！"], ["aji", "赌注一百法郎——他把自己押上去了。"]],
        cap: "赌注：100 法郎"
      },
      /* ---- 第二幕 · 碰壁升级 ---- */
      {
        act: "全场等着看笑话", bg: "paris", narr: "一小时后 · 全场屏住呼吸",
        cast: [["sci", 104, 272, "shrug", "shock"], ["foucault", 268, 272, "point", "smug"], ["xm", 424, 272, "stand", "confused"]],
        say: [["sci", "……真偏了 11 度！可摆压根没动手啊。"], ["xm", "那到底，是谁在偷偷转？"]]
      },
      {
        act: "更怪的事", bg: "paris", narr: "同样的摆，搬到赤道还会偏吗？",
        cast: [["lady", 108, 272, "think", "confused"], ["sci", 344, 272, "shrug", "angry"]],
        say: [["lady", "怪事！换个地方摆，偏转的快慢又不一样。"], ["sci", "赤道上……听说它根本不偏！"]]
      },
      {
        act: "越猜越离谱", bg: "study", narr: "有人说：是风，是磁场，是展厅在晃",
        cast: [["sci", 106, 272, "raise", "shout"], ["aji", 360, 268, "sit", "smug"]],
        say: [["sci", "我看，准是风把摆吹歪的！"], ["aji", "可关上门、屏住气，它照样偏。"]]
      },
      /* ---- 第三幕 · 破局原理 ---- */
      {
        act: "把地板抽掉看看", bg: "museum", narr: "小满的脑内小剧场",
        art: () => globe(420, 172, 30, { lat: true }) + L(240, 84, 240, 196, C.ink, 2, { dash: "4 5" }) + P("M226 196 h28", { stroke: C.ink, sw: 2 }),
        cast: [["xm", 118, 272, "raise", "happy"], ["aji", 300, 268, "sit", "happy"]],
        say: [["xm", "啊！抽掉地板——摆面没变，是脚下的地球在转！"], ["aji", "偏转速率 = 自转角速度 × sin 纬度。"]],
        sfx: ["叮！", 232, 236, -12, C.gold, 32]
      },
      {
        act: "每小时 11 度", bg: "study", narr: "算一算：地球自转约 15°/小时，乘上 sin 纬度",
        cast: [["xm", 112, 272, "point", "happy"], ["aji", 340, 268, "sit", "smug"]],
        say: [["xm", "巴黎 49°N：15°×sin49° ≈ 11°——正好对上！"], ["aji", "不是风，不是磁场，是地球自己转出来的。"]]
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
        cap: "口诀：北右南左，赤道不偏　偏转速率 = 自转角速度 × sin 纬度"
      },
      /* ---- 第四幕 · 落地留钩 ---- */
      {
        act: "原来每天都在用它", bg: "deck", narr: "今天 · 大航海与天气预报",
        cast: [["sailor", 118, 272, "point", "happy"], ["aji", 352, 268, "sit", "smug"]],
        say: [["sailor", "难怪信风总是斜着吹，船得绕着走！"], ["aji", "你打的每一场台风预报，也躲不开它。"]]
      },
      {
        act: "总钩：地球停转会怎样", bg: "classroom", narr: "今天 · 地理课",
        cast: [["xm", 112, 272, "think", "confused"], ["aji", 340, 268, "sit", "think"]],
        say: [["xm", "这么一来，台风转、河流冲哪边，全看地球转不转。"], ["aji", "那……要是地球哪天突然不转了，会怎样？"]],
        sfx: ["？", 432, 250, -10, C.sea, 26]
      },
      {
        act: "先埋一个谜", bg: "city", narr: "先别急着答 · 还有一笔账没算",
        cast: [["xm", 112, 272, "stand", "happy"], ["aji", 352, 268, "sit", "smug"]],
        say: [["xm", "别跑题！先说说——夏天为啥热得这么厉害？"], ["aji", "哈，那可更反常识了。"]]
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
    acts: ["第一幕 · 出事", "第二幕 · 升级", "第三幕 · 破局", "第四幕 · 落地"],
    panels: [
      /* ---- 第一幕 · 出事立局 ---- */
      {
        act: "最热那天，却最远", bg: "classroom", narr: "今天 · 盛夏的教室",
        cast: [["xm", 118, 272, "shrug", "angry"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "热成这样！地球肯定离太阳最近吧？"], ["aji", "恰恰相反——七月，地球在最远点。"]],
        sfx: ["热", 420, 100, 12, C.acc, 34]
      },
      {
        act: "那冬天呢", bg: "classroom", narr: "一月份 · 地球离太阳反而最近",
        cast: [["xm", 110, 272, "shrug", "confused"], ["aji", 350, 268, "sit", "smug"]],
        say: [["xm", "一月离太阳最近，那该热啊，怎么冻死人？"], ["aji", "远近这套说法，根本对不上。"]]
      },
      {
        act: "七度之差", bg: "ancient", narr: "公元前 240 年 · 夏至正午 · 赛伊尼",
        art: () => R(236, 120, 20, 122, "#d9c9a6", { stroke: C.ink, sw: 2.5 }) + P("M236 120 L246 104 L256 120 Z", { fill: "#d9c9a6", stroke: C.ink, sw: 2.5 }) + P("M256 242 L330 242 L300 258 Z", { fill: C.ink, op: .25 }),
        cast: [["erato", 112, 272, "point", "talk"], ["xm", 356, 272, "stand", "confused"], ["aji", 432, 268, "sit", "think"]],
        say: [["erato", "井底没有影子，北边的方尖碑却有 7 度影。"], ["xm", "同一个太阳，怎么差出 7 度？"]]
      },
      /* ---- 第二幕 · 碰壁升级 ---- */
      {
        act: "歪着脖子跑", bg: "study", narr: "1543 年 · 《天体运行论》：不是太阳忽近忽远",
        art: () => globe(150, 130, 40, { axis: true }) + L(150, 70, 150, 190, C.ink, 1.6, { dash: "3 5", op: .5 }),
        cast: [["copernicus", 300, 272, "raise", "talk"], ["xm", 424, 272, "stand", "confused"]],
        say: [["copernicus", "四季，是地球歪着身子绕太阳跑出来的。"], ["xm", "歪身子……跟那 7 度有关？"]]
      },
      {
        act: "南北对着干", bg: "study", narr: "同一天，南北半球正好相反",
        cast: [["copernicus", 112, 272, "point", "talk"], ["xm", 360, 272, "stand", "think"]],
        say: [["copernicus", "我们过夏天时，南半球正在过冬天。"], ["xm", "同一个太阳，怎么会顾此失彼？"]]
      },
      {
        act: "越解释越乱", bg: "classroom", narr: "有人说：是太阳变大了，是云挡住了",
        cast: [["sci", 108, 272, "raise", "angry"], ["aji", 356, 268, "sit", "smug"]],
        say: [["sci", "那肯定是因为夏天太阳离得近、晒得大！"], ["aji", "可太阳一年到头，看起来都一样大。"]]
      },
      /* ---- 第三幕 · 破局原理 ---- */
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
        act: "光斑小，白天长", bg: "study", narr: "小满的笔记本",
        cast: [["xm", 110, 272, "point", "happy"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "同一束光，斜着照就摊开一大片，每处分到的热量就少。"], ["aji", "再加上夏天白天长，晒的时间也长。"]]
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
      /* ---- 第四幕 · 落地留钩 ---- */
      {
        act: "南半球的圣诞", bg: "city", narr: "今天 · 地球另一端",
        art: () => globe(240, 104, 34, { lat: true }) + T(240, 160, "12 月：南半球正对着太阳", { size: 12.5, fill: C.ink2 }),
        cast: [["xm", 120, 272, "point", "happy"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "那澳大利亚的圣诞，岂不是大夏天？"], ["aji", "圣诞老人得穿短裤……可要是地轴不歪呢？"]],
        sfx: ["哈！", 420, 240, -10, C.gold, 30]
      },
      {
        act: "地轴不歪会怎样", bg: "space", narr: "假如 23.44° 变成 0°",
        cast: [["xm", 112, 272, "think", "confused"], ["aji", 344, 268, "sit", "think"]],
        say: [["xm", "要是地轴笔直，太阳就永远直射赤道？"], ["aji", "那四季没了，极地永远冻着——可地球的冷热，还有另一个盖子。"]]
      },
      {
        act: "另一个盖子", bg: "city", narr: "冬天 · 呼出一口白气",
        cast: [["xm", 112, 272, "cross", "sad"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "说到冷——地球要是也穿件羽绒服，是不是就暖和了？"], ["aji", "它穿着呢。只是这件衣服，好像越来越厚了。"]],
        sfx: ["呼——", 402, 96, -8, C.sea, 30]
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
    acts: ["第一幕 · 出事", "第二幕 · 升级", "第三幕 · 破局", "第四幕 · 落地"],
    panels: [
      /* ---- 第一幕 · 出事立局 ---- */
      {
        act: "羽绒服越穿越厚", bg: "city", narr: "今天 · 冬天的早晨",
        cast: [["xm", 118, 272, "cross", "sad"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "好冷……地球要是也穿件羽绒服就好了。"], ["aji", "它穿着呢。只是这件衣服，好像越来越厚了。"]],
        sfx: ["呼——", 402, 96, -8, C.sea, 30]
      },
      {
        act: "没有大气会怎样", bg: "space", narr: "1824 年 · 傅里叶发问：若没有大气呢？",
        art: () => globe(240, 150, 78, { lat: true }) + L(240, 44, 240, 70, C.gold, 3),
        cast: [["xm", 112, 272, "shrug", "confused"], ["aji", 344, 268, "sit", "think"]],
        say: [["xm", "大气要是没了，太阳不更直接地晒到地面？"], ["aji", "傅里叶算过：没有大气，地球会冷得像个冰球。"]]
      },
      {
        act: "只进不出的玻璃", bg: "study", narr: "傅里叶的比喻：大气像一只玻璃罩",
        art: () => R(214, 96, 52, 108, "#cfe3ea", { stroke: C.ink, sw: 2.5, op: .85, rx: 3 }) + T(240, 88, "玻璃罩", { size: 12, fill: C.ink2 }),
        cast: [["fourier", 110, 272, "raise", "talk"], ["sci", 344, 272, "stand", "confused"]],
        say: [["sci", "所以，大气是一床棉被？"], ["fourier", "更像玻璃：放阳光进来，却拦住热出去。"]]
      },
      /* ---- 第二幕 · 碰壁升级 ---- */
      {
        act: "谁把热量拦住了", bg: "lab", narr: "1859 年 · 丁达尔：氮气、氧气几乎不吸收热量",
        art: () => R(196, 120, 46, 84, "#cfe6ea", { stroke: C.ink, sw: 2.2, rx: 4 }) + R(258, 120, 46, 84, "#cfe6ea", { stroke: C.ink, sw: 2.2, rx: 4 }) + T(219, 116, "水汽+CO₂", { size: 11, fill: C.ink2 }) + T(281, 116, "干燥空气", { size: 11, fill: C.ink2 }) + P("M204 136 h30 M204 150 h30 M204 164 h30 M204 178 h30", { stroke: C.acc, sw: 3, op: .8 }) + P("M266 136 h30 M266 150 h30 M266 164 h30 M266 178 h30", { stroke: C.gold, sw: 3, op: .9 }),
        cast: [["tyndall", 104, 272, "point", "talk"], ["xm", 372, 272, "stand", "wow"]],
        say: [["tyndall", "水汽和二氧化碳，把热量吃得干干净净。"], ["xm", "保温，就靠这一小撮气体？"]]
      },
      {
        act: "那它怎么越来越厚", bg: "hill", narr: "1958 年 · 夏威夷 · 冒纳罗亚",
        art: () => R(196, 86, 168, 104, "#fffdf4", { stroke: C.ink, sw: 2.5, rx: 3 }) + L(210, 174, 350, 174, C.ink, 1.6) + L(210, 100, 210, 174, C.ink, 1.6) + P("M214 168 l6 -6 l6 5 l6 -8 l6 5 l6 -9 l6 5 l6 -10 l6 5 l6 -10 l6 5 l6 -11 l6 5 l6 -11 l6 5 l6 -12 l6 5 l6 -12 l6 5 l6 -12", { stroke: C.acc, sw: 2.6 }) + T(280, 82, "CO₂ 浓度", { size: 12, fill: C.ink2 }),
        cast: [["keeling", 104, 272, "point", "talk"], ["xm", 392, 272, "stand", "shock"]],
        say: [["keeling", "我天天量它，一年比一年高，像锯齿往上爬。"], ["xm", "啊……衣服不是自己变厚，是有人在往里加料！"]]
      },
      {
        act: "加料的是谁", bg: "city", narr: "工厂、汽车、烟囱……",
        cast: [["xm", 110, 272, "point", "angry"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "那这料……到底是谁往天上加的？"], ["aji", "冒烟的都算。我们一边说，一边自己也在加。"]]
      },
      /* ---- 第三幕 · 破局原理 ---- */
      {
        act: "阳光进得来，热出不去", bg: "study", narr: "小满的脑内小剧场",
        cast: [["xm", 110, 272, "raise", "happy"], ["aji", 344, 268, "sit", "happy"]],
        say: [["xm", "懂了！阳光是短波，一路钻进来；地面发的是长波热，被大气拦回来。"], ["aji", "大气不光拦，还把它往回送——这就是逆辐射。"]],
        sfx: ["叮！", 404, 84, -10, C.gold, 32]
      },
      {
        act: "保温不是坏事", bg: "polar", narr: "没有温室效应，地表平均只有 -18℃",
        cast: [["xm", 110, 272, "stand", "happy"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "原来没有它，地球才零下十八度，根本住不了人。"], ["aji", "坏的不是保温，是保温层被加得太厚。"]]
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
      /* ---- 第四幕 · 落地留钩 ---- */
      {
        act: "1.55℃ 之后呢", bg: "polar", narr: "今天 · 格陵兰的冰",
        cast: [["xm", 120, 272, "shrug", "sad"], ["aji", 344, 268, "sit", "think"]],
        say: [["xm", "2024 年，已比工业化前高了 1.55℃……"], ["aji", "那这条锯齿，下一格会画到哪儿？"]]
      },
      {
        act: "暖气一路往北送", bg: "polar", narr: "地球的热，也不是平均摊的",
        cast: [["xm", 112, 272, "think", "confused"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "多出来的热，为什么偏偏全往两极跑？"], ["aji", "赤道收得多，两极收得少——这热量得有人来搬。"]]
      },
      {
        act: "搬热量的搬运工", bg: "deck", narr: "大航海时代 · 大西洋",
        cast: [["sailor", 150, 272, "shrug", "angry"], ["captain", 290, 272, "pointL", "angry"], ["aji", 418, 268, "sit", "think"]],
        say: [["sailor", "船长！没转舵，船却斜着飘了三天！"], ["captain", "风是直吹的呀……谁把它拧歪了？"]]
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
    acts: ["第一幕 · 出事", "第二幕 · 升级", "第三幕 · 破局", "第四幕 · 落地"],
    panels: [
      /* ---- 第一幕 · 出事立局 ---- */
      {
        act: "船自己飘偏了", bg: "deck", narr: "大航海时代 · 大西洋",
        art: () => L(60, 0, 60, 176, C.wood2, 7) + P("M66 22 Q140 70 66 130 Z", { fill: C.paper, stroke: C.ink, sw: 2.5 }),
        cast: [["sailor", 150, 272, "shrug", "angry"], ["captain", 290, 272, "pointL", "angry"], ["aji", 418, 268, "sit", "think"]],
        say: [["sailor", "船长！没转舵，船却斜着飘了三天！"], ["captain", "风是直吹的呀……谁把它拧歪了？"]]
      },
      {
        act: "赤道热，两极冷", bg: "space", narr: "赤道晒得多，两极晒得少",
        art: () => globe(240, 148, 74, { lat: true }) + arrow("M196 112 Q226 88 258 96", 262, 96, 12, C.acc, 4, 11) + arrow("M284 184 Q254 208 222 200", 218, 200, 192, C.sea2, 4, 11),
        cast: [["xm", 112, 272, "think", "confused"], ["aji", 344, 268, "sit", "think"]],
        say: [["xm", "赤道这么热，热空气不往两极跑吗？"], ["aji", "跑啊——可它一出发，就变了味。"]]
      },
      {
        act: "一个律师的猜想", bg: "study", narr: "1686 年 · 哈德莱：赤道上升、两极下沉，本该直吹",
        art: () => E(240, 140, 62, 34, "none", { stroke: C.ink, sw: 2, extra: 'stroke-dasharray="5 4"' }) + arrow("M286 128 Q302 140 286 154", 284, 156, 140, C.acc, 3.4, 10) + T(240, 146, "一圈环流", { size: 12, fill: C.ink2 }),
        cast: [["hadley", 110, 272, "point", "talk"], ["xm", 360, 272, "stand", "confused"]],
        say: [["xm", "既然本该直吹，为什么风吹得歪歪扭扭？"], ["hadley", "因为——地球自己在转。"]]
      },
      /* ---- 第二幕 · 碰壁升级 ---- */
      {
        act: "一圈不够", bg: "study", narr: "1856 年 · 费雷尔：一圈不够，还有反向圈",
        art: () => E(210, 120, 40, 24, "none", { stroke: C.acc, sw: 2.4 }) + E(210, 176, 40, 24, "none", { stroke: C.teal, sw: 2.4 }) + E(210, 60, 40, 20, "none", { stroke: C.sea2, sw: 2.4 }) + T(300, 124, "中纬反向圈", { size: 12, fill: C.ink2, anchor: "start" }),
        cast: [["ferrel", 106, 272, "raise", "shout"], ["xm", 330, 272, "stand", "shock"], ["aji", 420, 268, "sit", "smug"]],
        say: [["ferrel", "不对！中纬度还有一圈反着转的环流！"], ["xm", "所以一圈不够……到底有几圈？"]]
      },
      {
        act: "越算越糊涂", bg: "study", narr: "有人只信一圈，有人说是两圈，吵了几十年",
        cast: [["sci", 108, 272, "shrug", "angry"], ["ferrel", 344, 272, "raise", "shout"]],
        say: [["sci", "书上写着就是一圈，你别瞎改！"], ["ferrel", "可船偏了，风斜了，一圈根本解释不通！"]]
      },
      {
        act: "天上才有答案", bg: "space", narr: "1940 年代 · 气球带回了万米高空的观测",
        art: () => E(150, 150, 30, 36, C.paper, { stroke: C.ink, sw: 2.4 }) + L(150, 186, 150, 210, C.ink, 2) + arrow("M60 96 Q200 40 330 96 T470 90", 470, 90, -6, C.teal, 5, 13) + P("M360 196 l40 -8 l8 14 l-42 8 Z", { fill: C.paper, stroke: C.ink, sw: 2.4 }) + T(240, 70, "急流", { size: 13, fill: "#8fe0d2", w: 800 }),
        cast: [["rossby", 108, 272, "point", "talk"], ["xm", 372, 272, "stand", "wow"]],
        say: [["rossby", "气球带回答案：万米高空有急流，风被拧着走。"], ["xm", "啊！自转把三圈全拧歪，风才斜着吹！"]],
        sfx: ["嗖——", 386, 250, -8, C.teal, 28]
      },
      /* ---- 第三幕 · 破局原理 ---- */
      {
        act: "数出来是三圈", bg: "space", narr: "小满的脑内小剧场",
        cast: [["xm", 110, 272, "raise", "happy"], ["aji", 344, 268, "sit", "happy"]],
        say: [["xm", "懂了！赤道到极地，是低纬、中纬、高纬三圈接力！"], ["aji", "每一圈，都被自转拧出一个偏向。"]],
        sfx: ["叮！", 404, 84, -10, C.gold, 32]
      },
      {
        act: "七个气压带六个风带", bg: "classroom", narr: "回到地理课",
        cast: [["xm", 110, 272, "point", "happy"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "信风、西风、极地东风……原来都排好队了。"], ["aji", "课本那张图，不是让你背，是让你看懂。"]]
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
      /* ---- 第四幕 · 落地留钩 ---- */
      {
        act: "明天的雨准不准", bg: "classroom", narr: "今天 · 天气预报",
        cast: [["xm", 120, 272, "think", "confused"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "那明天的雨，这回能算准了吧？"], ["aji", "难。一只蝴蝶扇扇翅膀，就可能改写一场风暴。"]],
        sfx: ["嗡", 416, 104, 12, C.teal, 34]
      },
      {
        act: "风从海上来", bg: "sea", narr: "台风带来的雨，下到了山里",
        cast: [["xm", 112, 272, "point", "confused"], ["aji", 344, 268, "sit", "think"]],
        say: [["xm", "台风的雨下进山里，山里的泉又咕嘟咕嘟冒了几千年……"], ["aji", "那些水，到底打哪儿来的？"]]
      },
      {
        act: "两千年没人算清", bg: "hill", narr: "古人说：海水渗过地层，滤一滤就变甜了",
        cast: [["xm", 108, 272, "shrug", "confused"], ["aji", 368, 268, "sit", "think"]],
        say: [["xm", "这泉水咕嘟流了几千年，怎么流不完？"], ["aji", "古人说：海水渗过地层，滤一滤就变甜了。"]]
      }
    ]
  };
})();
