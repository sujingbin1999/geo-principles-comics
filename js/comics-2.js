/* ============================================================
   地理原理溯源 · 动态漫画 第 5—8 话
   05 水循环 / 06 洋流与热盐环流 / 07 板块构造 / 08 岩石循环与深时
   叙事结构：设钩 → 立谜/赌局 → 悬住 → 反转 → 原理图兑现 → 留钩
   ============================================================ */
(function () {
  "use strict";
  const K = window.ComicKit;
  const { C, R, Ci, E, L, P, T, cloud } = K;
  const { head, arrow, globe, sun, pinwheel, n } = window.CD;

  const COMICS = (window.COMICS = window.COMICS || {});

  /* ============================================================
     第 5 话 · 佩罗的账本（水循环）
     ============================================================ */
  COMICS.watercycle = {
    ep: "第 5 话",
    title: "佩罗的账本",
    sub: "泉水到底从哪里来 · 1674—1687",
    quote: "雨下得够多，河才流得够远。",
    by: "皮埃尔·佩罗，1674",
    panels: [
      {
        act: "流了几千年，哪来的水", bg: "hill", narr: "今天 · 山脚下",
        art: () => E(250, 258, 58, 14, C.sea, { stroke: C.ink, sw: 2.2, op: .85 }) + P("M196 262 q-70 8 -150 30", { stroke: C.sea, sw: 6, op: .85 }) + E(288, 250, 16, 9, C.stone, { stroke: C.ink, sw: 2 }) + E(206, 246, 12, 7, C.stone, { stroke: C.ink, sw: 2 }),
        cast: [["xm", 108, 272, "shrug", "confused"], ["aji", 368, 268, "sit", "think"]],
        say: [["xm", "这泉水咕嘟流了几千年，怎么流不完？"], ["aji", "古人说：海水渗过地层，滤一滤就变甜了。"]]
      },
      {
        act: "一笔账推翻两千年", bg: "study", narr: "1674 年 · 佩罗：量了塞纳河三年的雨与河水量",
        art: () => cloud(240, 84, .8) + P("M222 98 v14 M236 100 v16 M250 98 v14", { stroke: C.sea, sw: 2.6 }) + R(186, 122, 108, 74, "#fffdf4", { stroke: C.ink, sw: 2.4, rx: 3 }) + P("M198 140 h84 M198 154 h84 M198 168 h60 M198 182 h74", { stroke: C.ink2, sw: 2, op: .6 }) + T(240, 210, "雨量 ≥ 河水量", { size: 12.5, fill: C.acc, w: 800 }),
        cast: [["perrault", 104, 272, "hold", "talk"], ["xm", 372, 272, "stand", "wow"]],
        say: [["perrault", "算出来的雨，比河流带走的水还多得多！"], ["xm", "两千年老说法，被一本账本撬开了？"]]
      },
      {
        act: "蒸发的水去哪了", bg: "sea", narr: "1687 年 · 哈雷：蒸发比河流还多",
        art: () => { let s = ""; for (let i = 0; i < 4; i++) s += arrow(`M${80 + i * 44} 140 V${96 - (i % 2) * 8}`, 80 + i * 44, 92 - (i % 2) * 8, -90, C.sea2, 3.4, 10); return s + cloud(300, 76, .9); },
        cast: [["halley", 112, 272, "point", "talk"], ["aji", 360, 268, "sit", "smug"]],
        say: [["halley", "海面蒸发的水，比所有河流灌进去的还多。"], ["aji", "那蒸发上天的水……总得有个回程吧？"]]
      },
      {
        act: "太阳发动机，重力回程票", bg: "hill", narr: "小满的脑内小剧场",
        art: () => sun(60, 62, 20) + cloud(300, 66, .8) + P("M282 82 v16 M296 84 v18 M310 82 v16", { stroke: C.sea, sw: 2.6 }),
        cast: [["xm", 118, 272, "raise", "happy"], ["aji", 330, 268, "sit", "happy"]],
        say: [["xm", "啊！蒸发→成云→下雨→流回海，水一直在兜圈！"], ["aji", "太阳当发动机，重力当回程票。"]],
        sfx: ["叮！", 424, 122, -12, C.gold, 32]
      },
      {
        act: "原理图 · 水循环", bg: () => R(0, 0, 480, 300, "#fbf4e2"),
        alt: "水循环各环节示意",
        art: () => {
          let s = "";
          s += R(0, 190, 140, 110, C.sea, { op: .85 }) + P("M0 190 H140", { stroke: C.ink, sw: 2.4 });
          s += P("M140 300 V196 Q190 184 230 174 Q286 112 330 136 Q392 164 436 192 L480 198 V300 Z", { fill: "#c9a86e", stroke: C.ink, sw: 2.4 });
          s += P("M330 136 Q352 150 372 172 L330 196 L288 172 Q310 150 330 136 Z", { fill: C.green, op: .75 });
          s += sun(42, 40, 18) + cloud(282, 72, 1);
          s += arrow("M56 184 V106", 56, 102, -90, C.sea2, 4.6, 12);
          s += T(56, 92, "蒸发", { size: 13.5, fill: C.sea3, w: 800 });
          s += arrow("M104 84 Q150 70 204 80", 208, 80, 8, C.sea2, 4.6, 12);
          s += T(150, 60, "水汽输送", { size: 13, fill: C.sea3, w: 800 });
          s += arrow("M300 100 V162", 300, 166, 90, C.sea2, 4.6, 12);
          s += T(286, 108, "降水", { size: 13.5, fill: C.sea3, w: 800, anchor: "end", stroke: C.paper, sw: 5 });
          s += arrow("M320 168 Q268 198 184 200", 180, 200, 184, C.sea3, 4.6, 12);
          s += T(252, 222, "地表径流", { size: 13, fill: C.ink, w: 800, stroke: C.paper, sw: 5 });
          s += arrow("M368 186 V226", 368, 230, 90, C.teal, 4.4, 11);
          s += T(388, 210, "下渗", { size: 13, fill: C.teal, w: 800, anchor: "start" });
          s += arrow("M368 244 H156", 152, 244, 180, C.teal, 4.4, 11);
          s += T(262, 262, "地下径流", { size: 12.5, fill: C.teal, w: 800, stroke: C.paper, sw: 4 });
          return s;
        },
        cap: "太阳发动机，重力回程票"
      },
      {
        act: "从太空给地球称水", bg: "space", narr: "2002 年 · 从太空「称水」",
        art: () => R(206, 92, 68, 30, C.gold, { stroke: C.ink, sw: 2.4, rx: 3 }) + R(146, 100, 56, 14, C.sea, { stroke: C.ink, sw: 2 }) + R(278, 100, 56, 14, C.sea, { stroke: C.ink, sw: 2 }) + L(240, 122, 240, 150, C.ink, 2.4) + E(240, 156, 26, 16, C.paper, { stroke: C.ink, sw: 2.4 }) + P("M226 158 q14 8 28 0", { stroke: C.ink, sw: 2 }) + T(240, 196, "GRACE", { size: 12, fill: "#dfe9f5" }),
        cast: [["xm", 110, 272, "stand", "wow"], ["aji", 350, 268, "sit", "think"]],
        say: [["xm", "所以淡水不是存款，是一本流水账？"], ["aji", "GRACE 从太空称出了地下水……可要是哪天入不敷出呢？"]],
        sfx: ["滴——", 424, 82, -8, C.teal, 26]
      }
    ]
  };

  /* ============================================================
     第 6 话 · 邮船为什么慢了半个月（洋流与热盐环流）
     ============================================================ */
  COMICS.ocean = {
    ep: "第 6 话",
    title: "邮船为什么慢了半个月",
    sub: "富兰克林的海图 · 1769—1980s",
    quote: "海洋不是一盆水，它是一条有记忆的河。",
    by: "改写自布勒克",
    panels: [
      {
        act: "同样的帆，又慢两周", bg: "deck", narr: "1769 年 · 北大西洋",
        art: () => L(64, 0, 64, 176, C.wood2, 7) + P("M70 24 Q146 72 70 132 Z", { fill: C.paper, stroke: C.ink, sw: 2.5 }),
        cast: [["sailor", 150, 272, "shrug", "angry"], ["captain", 296, 272, "pointL", "angry"], ["aji", 420, 268, "sit", "think"]],
        say: [["sailor", "船长！同样的帆、同样的风，又比商船慢两周！"], ["captain", "难道……是水在往回拽我们？"]]
      },
      {
        act: "海里藏着一条河", bg: "study", narr: "1769 年后 · 富兰克林：邮政官员的副业",
        art: () => R(196, 96, 132, 88, "#fdf8ec", { stroke: C.ink, sw: 2.4, rx: 3 }) + P("M210 160 Q236 120 270 140 Q296 156 314 122", { stroke: C.acc, sw: 3.4, dash: "7 5" }) + T(262, 112, "湾流", { size: 12, fill: C.acc, w: 800 }) + L(344, 100, 344, 172, C.ink, 2.4) + Ci(344, 182, 8, C.acc, { stroke: C.ink, sw: 2 }),
        cast: [["franklin", 104, 272, "hold", "talk"], ["xm", 372, 272, "stand", "wow"]],
        say: [["franklin", "顺着这条暖流省两周，逆着它，就慢两周。"], ["xm", "海里有河？这图，是邮政官画的？"]]
      },
      {
        act: "被拧过的扑克牌", bg: "sea", narr: "1905 年 · 埃克曼的螺旋",
        art: () => { let s = arrow("M60 66 H150", 154, 66, 0, C.ink, 4, 12) + T(100, 52, "风", { size: 14, fill: C.ink, w: 800 }); const pts = [[250, 150], [262, 176], [256, 204], [236, 228]]; pts.forEach((p, i) => { const a = 30 + i * 34; s += arrow(`M${p[0]} ${p[1]} l${n(Math.cos(a * Math.PI / 180) * 44)} ${n(Math.sin(a * Math.PI / 180) * 44)}`, p[0] + Math.cos(a * Math.PI / 180) * 46, p[1] + Math.sin(a * Math.PI / 180) * 46, a, C.sea3, 4, 11); }); return s; },
        cast: [["eckman", 108, 272, "point", "talk"], ["xm", 376, 272, "stand", "think"]],
        say: [["eckman", "风吹海面，表层偏右 45 度，越深偏得越多。"], ["xm", "可风只吹最上面一层，怎么连深海都带动了？"]]
      },
      {
        act: "大洋传送带", bg: "polar", narr: "1980 年代 · 布勒克：邮船逆的正是这条河",
        art: () => { let s = arrow("M56 92 H368 Q404 92 404 128 V196", 404, 200, 90, C.acc, 5.5, 13); s += arrow("M404 226 H84 Q48 226 48 190 V128", 48, 124, -90, C.sea2, 5.5, 13); return s; },
        cast: [["broecker", 108, 272, "point", "talk"], ["xm", 330, 272, "stand", "shock"], ["aji", 420, 268, "sit", "think"]],
        say: [["broecker", "海水变冷变咸就下沉，给欧洲送去暖气！"], ["xm", "啊！海洋不是死水，是一条会循环的河！"]]
      },
      {
        act: "原理图 · 热盐环流", bg: () => R(0, 0, 480, 300, "#fbf4e2"),
        alt: "表层暖流与深层冷流构成的传送带",
        art: () => {
          let s = R(0, 84, 480, 168, "#cfe3ee") + R(0, 252, 480, 48, "#8fb3c9") + L(0, 84, 480, 84, C.ink, 2.6) + L(0, 252, 480, 252, C.ink, 2.2);
          s += T(240, 68, "热盐环流：一条有记忆的传送带", { size: 14.5, fill: C.ink, w: 800 });
          s += arrow("M56 116 H344 Q396 116 396 160 V214", 396, 218, 90, C.acc, 6, 14);
          s += T(196, 110, "表层暖流（把热量送往欧洲）", { size: 12.5, fill: C.acc2, w: 800 });
          s += arrow("M396 234 H72 Q44 234 44 196 V134", 44, 130, -90, C.sea2, 6, 14);
          s += T(228, 278, "深层冷流（一路向南）", { size: 12.5, fill: "#e9f3f8", w: 800 });
          s += T(434, 176, "冷却", { size: 12, fill: C.sea3, w: 800 });
          s += T(434, 194, "下沉", { size: 12, fill: C.sea3, w: 800 });
          s += T(84, 168, "上升", { size: 12, fill: C.sea3, w: 800, anchor: "start" });
          return s;
        },
        cap: "暖流送热，冷流回程，越冷越咸越要沉"
      },
      {
        act: "AMOC 会踩刹车吗", bg: "polar", narr: "今天 · 格陵兰融冰：淡水像给海水盖了层盖子",
        cast: [["xm", 112, 272, "think", "confused"], ["aji", 348, 268, "sit", "think"]],
        say: [["xm", "这条送暖的传送带，会不会真的停下来？"], ["aji", "2023 说可能，2025 又说未必——还没定论。"]]
      }
    ]
  };

  /* ============================================================
     第 7 话 · 被笑了五十年的拼图（板块构造）
     ============================================================ */
  COMICS.tectonics = {
    ep: "第 7 话",
    title: "被笑了五十年的拼图",
    sub: "魏格纳与大陆漂移 · 1912—1968",
    quote: "大陆漂移不是一个理论，而是一场已经发生的事实。",
    by: "改写自魏格纳",
    panels: [
      {
        act: "像撕开的两半地图", bg: "classroom", narr: "今天 · 地理课",
        art: () => P("M120 108 q34 -18 62 4 q18 22 4 58 q-12 34 -34 52 q-22 10 -30 -22 q-10 -40 -2 -92 Z", { fill: C.green, stroke: C.ink, sw: 2.4 }) + P("M232 106 q40 -16 74 6 q22 26 6 62 q-14 32 -36 48 q-26 12 -36 -20 q-12 -38 -8 -96 Z", { fill: C.gold, stroke: C.ink, sw: 2.4 }) + T(170, 250, "南美洲", { size: 12, fill: C.ink2 }) + T(300, 250, "非洲", { size: 12, fill: C.ink2 }),
        cast: [["xm", 108, 272, "point", "wow"], ["aji", 392, 268, "sit", "smug"]],
        say: [["xm", "阿基你看！南美洲和非洲，像撕开的两半！"], ["aji", "两百年前也有人这么说……结果被笑了五十年。"]]
      },
      {
        act: "一句话问倒全场", bg: "hall", narr: "1912 年 · 魏格纳答不上来，全场哄笑",
        cast: [["wegener", 132, 272, "raise", "talk"], ["sci", 366, 272, "shrug", "angry"]],
        say: [["wegener", "它们曾连在一起！中龙化石，两岸都有。"], ["sci", "那你说说：什么力量，推得动整块大陆？"]],
        sfx: ["哄——", 412, 88, -10, C.gold, 30]
      },
      {
        act: "证据摆着，却没人信", bg: "hall", narr: "1926 年 · 纽约：「没有驱动力，就是空想！」",
        cast: [["sci", 104, 272, "point", "angry"], ["xm", 336, 272, "stand", "sad"], ["aji", 424, 268, "sit", "think"]],
        say: [["xm", "证据都摆好了，怎么没人信？"], ["aji", "科学要的不是「像」，是「怎么动」。"]]
      },
      {
        act: "海底也在动", bg: "sea", narr: "1962 年 · 赫斯：磁条带两侧对称就是铁证",
        art: () => R(0, 236, 480, 64, "#a97c47", { stroke: C.ink, sw: 2.4 }) + P("M204 236 L240 196 L276 236 Z", { fill: C.dark, stroke: C.ink, sw: 2.4 }) + P("M232 236 L240 208 L248 236 Z", { fill: C.acc }) + arrow("M204 214 H150", 146, 214, 180, C.acc, 4, 11) + arrow("M276 214 H330", 334, 214, 0, C.acc, 4, 11) + T(240, 262, "洋中脊", { size: 12, fill: C.paper, w: 800 }),
        cast: [["hess", 108, 272, "point", "talk"], ["xm", 330, 272, "stand", "confused"], ["aji", 422, 268, "sit", "smug"]],
        say: [["hess", "洋中脊冒出新洋壳，推向两边再钻回海沟！"], ["xm", "啊！大陆不用自己走——是海底替它搬！"]]
      },
      {
        act: "原理图 · 两种边界", bg: () => R(0, 0, 480, 300, "#fbf4e2"),
        alt: "洋中脊生长边界与海沟俯冲消亡边界",
        art: () => {
          let s = R(0, 44, 480, 132, "#cfe3ee", { op: .9 }) + T(240, 34, "海面", { size: 12, fill: C.sea3, w: 700 });
          s += R(0, 176, 480, 28, "#8a6a4a", { stroke: C.ink, sw: 2.4 }) + R(0, 204, 480, 96, "#d98b5f", { op: .35 });
          s += P("M304 176 L340 132 L376 176 Z", { fill: C.dark, stroke: C.ink, sw: 2.4 });
          s += P("M332 204 L340 152 L348 204 Z", { fill: C.acc });
          s += arrow("M304 148 H244", 240, 148, 180, C.acc, 4.4, 12) + arrow("M376 148 H436", 440, 148, 0, C.acc, 4.4, 12);
          for (let i = 0; i < 4; i++) {
            const off = 30 + i * 20, col = i % 2 ? C.ink : C.paper;
            s += R(340 - off - 11, 182, 11, 18, col, { stroke: C.ink, sw: 1.4 }) + R(340 + off, 182, 11, 18, col, { stroke: C.ink, sw: 1.4 });
          }
          s += P("M150 176 Q112 194 78 242", { stroke: C.dark, sw: 13 }) + head(74, 246, 122, C.dark, 14);
          s += P("M120 176 Q146 190 172 176", { stroke: C.ink, sw: 3 });
          s += T(346, 118, "洋中脊 · 生长边界", { size: 13, fill: C.ink, w: 800, stroke: C.paper, sw: 4 });
          s += T(118, 148, "海沟 · 消亡边界", { size: 13, fill: C.ink, w: 800 });
          s += T(340, 256, "磁条带两侧对称", { size: 12.5, fill: C.ink, w: 800, stroke: C.paper, sw: 4 });
          return s;
        },
        cap: "生长边界张开，消亡边界俯冲"
      },
      {
        act: "科学会回头", bg: "classroom", narr: "1968 年 · 板块构造革命 · 他等了五十年",
        cast: [["xm", 108, 272, "raise", "happy"], ["aji", 344, 268, "sit", "smug"]],
        say: [["xm", "魏格纳等到了！"], ["aji", "可山还在长（每年约 5 毫米）——更老的石头里藏着什么？"]]
      }
    ]
  };

  /* ============================================================
     第 8 话 · 西卡角的那道裂缝（岩石循环与深时）
     ============================================================ */
  COMICS.deeptime = {
    ep: "第 8 话",
    title: "西卡角的那道裂缝",
    sub: "赫顿与地球的年龄 · 1788—1953",
    quote: "地球没有开始的遗迹，也没有终结的前景。",
    by: "詹姆斯·赫顿，1788 年",
    panels: [
      {
        act: "竖着的石头，能有多吓人", bg: "coast", narr: "今天 · 苏格兰海边",
        art: () => P("M24 236 L120 218 L156 300 L20 300 Z", { fill: "#b9a88a", stroke: C.ink, sw: 2.4 }) + P("M30 250 L120 234 M28 270 L124 252 M26 290 L132 274", { stroke: C.ink, sw: 2.2, op: .55 }) + P("M150 212 L330 212 L330 250 L150 250 Z", { fill: "#cfc0a0", stroke: C.ink, sw: 2.4 }) + P("M160 224 L320 224 M160 238 L320 238", { stroke: C.ink, sw: 2, op: .45 }),
        cast: [["xm", 200, 272, "point", "confused"], ["aji", 392, 268, "sit", "think"]],
        say: [["xm", "这层石头怎么是竖的，上面还压着平的？"], ["aji", "就为这道缝，1788 年差点把人吓破胆。"]]
      },
      {
        act: "六千年装不下", bg: "coast", narr: "1788 年 · 赫顿：先竖、磨平，再压新层",
        cast: [["hutton", 118, 272, "point", "talk"], ["xm", 360, 272, "stand", "shock"]],
        say: [["xm", "形成、抬起、磨平、再压新——那得隔多久？"], ["hutton", "久到《圣经》的六千年，根本装不下。"]]
      },
      {
        act: "水火之争", bg: "hall", narr: "1790 年代 · 水火之争，几十年争不出「多少年」",
        cast: [["werner", 120, 272, "raise", "shout"], ["hutton", 336, 272, "point", "angry"], ["aji", 424, 268, "sit", "think"]],
        say: [["werner", "岩石全是原始海洋里沉积出来的！"], ["hutton", "不，地底的热和岩浆才是主角！"]]
      },
      {
        act: "石头自带一只钟", bg: "lab", narr: "1953 年 · 帕特森：铀按固定速度变成铅",
        art: () => Ci(240, 138, 44, "#fffdf4", { stroke: C.ink, sw: 3 }) + L(240, 138, 240, 108, C.ink, 3) + L(240, 138, 266, 152, C.ink, 3) + Ci(240, 138, 4, C.acc) + T(240, 206, "铀 ⟶ 铅", { size: 15, fill: C.acc, w: 800 }),
        cast: [["patterson", 104, 272, "point", "talk"], ["xm", 356, 272, "stand", "wow"]],
        say: [["xm", "一只不会停摆的钟……那地球几岁？"], ["patterson", "45.5 亿年。"]],
        sfx: ["咚！", 420, 250, -10, C.acc, 34]
      },
      {
        act: "原理图 · 岩石循环", bg: () => R(0, 0, 480, 300, "#fbf4e2"),
        alt: "岩石循环示意",
        art: () => {
          let s = "";
          const node = (x, y, r, fill, label, size = 14) => Ci(x, y, r, fill, { stroke: C.ink, sw: 2.6 }) + T(x, y + size * 0.36, label, { size, fill: "#fffdf4", w: 800 });
          s += node(240, 54, 30, C.acc, "岩浆", 14);
          s += node(398, 142, 34, C.ink2, "岩浆岩", 13);
          s += node(240, 236, 34, C.gold, "沉积岩", 13);
          s += node(82, 142, 34, C.teal, "变质岩", 13);
          s += arrow("M268 68 Q330 86 368 122", 374, 128, 36, C.acc, 4, 12);
          s += arrow("M388 174 Q336 214 274 230", 268, 232, 162, C.ink2, 4, 12);
          s += arrow("M208 230 Q144 214 100 172", 96, 168, -140, C.ink2, 4, 12);
          s += arrow("M86 110 Q140 66 210 56", 214, 56, -8, C.acc, 4, 12);
          s += T(340, 78, "冷却凝固", { size: 13, fill: C.ink, w: 800, stroke: C.paper, sw: 4 });
          s += T(350, 220, "风化·沉积", { size: 13, fill: C.ink, w: 800, stroke: C.paper, sw: 4 });
          s += T(136, 220, "变质作用", { size: 13, fill: C.ink, w: 800, stroke: C.paper, sw: 4 });
          s += T(132, 66, "重熔再生", { size: 13, fill: C.ink, w: 800, stroke: C.paper, sw: 4 });
          return s;
        },
        cap: "岩石在循环，时间在结晶"
      },
      {
        act: "石头写的日记", bg: "coast", narr: "今天 · 一块石头讲 46 亿年",
        cast: [["xm", 118, 272, "stand", "happy"], ["aji", 352, 268, "sit", "smug"]],
        say: [["xm", "所以岩石是地球的日记本？"], ["aji", "还是本会自己改错别字的日记……那流水，又是谁在翻页？"]]
      }
    ]
  };
})();
