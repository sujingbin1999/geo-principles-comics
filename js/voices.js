/* ============================================================
   角色声线库 · 每位角色独一无二的音高 / 语速 / 音量 / 语音偏好
   结合角色表中的年龄、性别、身份与性格设定，力求「听声辨人」。
   纯全局脚本，无外部依赖。
   ============================================================ */
(function () {
  "use strict";

  /* 字段：name 中文名 · gender 性别(m/f) · tag 声音特色 · pitch 音高 · rate 语速 · vol 音量 · slot 语音池位次
     音高跨度 0.66～1.72，全部角色两两不同；配合语速、音量与系统语音轮转，形成可辨识的个体差异。 */
  const PROFILE = {
    /* —— 固定主角 —— */
    xm:         { name: "小满",       gender: "m", tag: "少年清亮",   pitch: 1.22, rate: 1.12, vol: 1.00, slot: 0 },
    aji:        { name: "阿基",       gender: "m", tag: "猫声尖细",   pitch: 1.72, rate: 1.28, vol: 0.96, slot: 1 },

    /* —— 长者与古人：低沉、缓慢、浑厚 —— */
    captain:    { name: "船长",       gender: "m", tag: "威严洪亮",   pitch: 0.66, rate: 0.93, vol: 1.00, slot: 0 },
    erato:      { name: "埃拉托色尼", gender: "m", tag: "苍老浑厚",   pitch: 0.68, rate: 0.80, vol: 0.95, slot: 1 },
    hutton:     { name: "赫顿",       gender: "m", tag: "深邃缓慢",   pitch: 0.70, rate: 0.82, vol: 0.92, slot: 2 },
    franklin:   { name: "富兰克林",   gender: "m", tag: "慈祥低缓",   pitch: 0.72, rate: 0.84, vol: 0.94, slot: 3 },
    lovelock:   { name: "洛夫洛克",   gender: "m", tag: "苍劲从容",   pitch: 0.74, rate: 0.85, vol: 0.90, slot: 0 },
    penck:      { name: "彭克",       gender: "m", tag: "浑厚有力",   pitch: 0.75, rate: 0.86, vol: 0.98, slot: 1 },
    dok:        { name: "道库恰耶夫", gender: "m", tag: "沉郁厚重",   pitch: 0.76, rate: 0.87, vol: 0.93, slot: 2 },
    werner:     { name: "维尔纳",     gender: "m", tag: "学究刻板",   pitch: 0.78, rate: 0.89, vol: 0.91, slot: 3 },
    ferrel:     { name: "费雷尔",     gender: "m", tag: "低沉稳重",   pitch: 0.80, rate: 0.90, vol: 0.95, slot: 0 },
    xu:         { name: "徐霞客",     gender: "m", tag: "儒雅缓沉",   pitch: 0.82, rate: 0.88, vol: 0.88, slot: 1 },
    gutenberg:  { name: "古登堡",     gender: "m", tag: "谨慎低缓",   pitch: 0.87, rate: 0.91, vol: 0.88, slot: 2 },
    copernicus: { name: "哥白尼",     gender: "m", tag: "审慎轻柔",   pitch: 0.95, rate: 0.87, vol: 0.86, slot: 3 },

    /* —— 学者群像：按气质分配不同音高与节奏 —— */
    sailor:     { name: "水手",       gender: "m", tag: "粗犷洪亮",   pitch: 0.83, rate: 1.05, vol: 1.00, slot: 1 },
    perrault:   { name: "佩罗",       gender: "m", tag: "精细克制",   pitch: 0.84, rate: 0.92, vol: 0.90, slot: 2 },
    humboldt:   { name: "洪堡",       gender: "m", tag: "博雅从容",   pitch: 0.86, rate: 0.94, vol: 0.96, slot: 3 },
    wegener:    { name: "魏格纳",     gender: "m", tag: "激昂坚定",   pitch: 0.88, rate: 1.08, vol: 1.00, slot: 0 },
    davis:      { name: "戴维斯",     gender: "m", tag: "条理清晰",   pitch: 0.89, rate: 0.98, vol: 0.94, slot: 1 },
    hadley:     { name: "哈德莱",     gender: "m", tag: "绅士温雅",   pitch: 0.90, rate: 0.95, vol: 0.92, slot: 2 },
    hess:       { name: "赫斯",       gender: "m", tag: "沉静温和",   pitch: 0.91, rate: 0.93, vol: 0.89, slot: 3 },
    halley:     { name: "哈雷",       gender: "m", tag: "干练清越",   pitch: 0.92, rate: 1.02, vol: 0.94, slot: 0 },
    rossby:     { name: "罗斯贝",     gender: "m", tag: "理性平和",   pitch: 0.94, rate: 0.97, vol: 0.91, slot: 1 },
    moho:       { name: "莫霍洛维奇", gender: "m", tag: "干脆明晰",   pitch: 0.96, rate: 1.04, vol: 0.95, slot: 2 },
    foucault:   { name: "傅科",       gender: "m", tag: "睿智沉稳",   pitch: 0.97, rate: 0.99, vol: 0.96, slot: 3 },
    tyndall:    { name: "丁达尔",     gender: "m", tag: "明快利落",   pitch: 0.98, rate: 1.06, vol: 0.97, slot: 0 },
    sci:        { name: "讲解员",     gender: "m", tag: "标准播报",   pitch: 0.99, rate: 1.00, vol: 0.95, slot: 1 },
    eckman:     { name: "埃克曼",     gender: "m", tag: "严谨清朗",   pitch: 1.00, rate: 1.03, vol: 0.93, slot: 2 },
    fourier:    { name: "傅里叶",     gender: "m", tag: "优雅从容",   pitch: 1.02, rate: 0.96, vol: 0.92, slot: 3 },
    broecker:   { name: "布勒克",     gender: "m", tag: "爽朗健谈",   pitch: 1.05, rate: 1.08, vol: 0.98, slot: 0 },
    patterson:  { name: "帕特森",     gender: "m", tag: "精确平和",   pitch: 1.07, rate: 0.99, vol: 0.92, slot: 1 },
    keeling:    { name: "基林",       gender: "m", tag: "冷静克制",   pitch: 1.08, rate: 1.00, vol: 0.90, slot: 2 },
    rockstrom:  { name: "罗克斯特伦", gender: "m", tag: "明快现代",   pitch: 1.12, rate: 1.06, vol: 0.97, slot: 3 },

    /* —— 女性与童声 —— */
    lehmann:    { name: "莱曼",       gender: "f", tag: "温和知性",   pitch: 1.32, rate: 0.98, vol: 0.96, slot: 0 },
    lady:       { name: "女士",       gender: "f", tag: "柔和清亮",   pitch: 1.40, rate: 1.02, vol: 0.94, slot: 1 },
    child:      { name: "孩子",       gender: "m", tag: "稚嫩清脆",   pitch: 1.52, rate: 1.18, vol: 0.98, slot: 2 }
  };

  const DEFAULT = { name: "旁白", gender: "m", tag: "平实叙述", pitch: 1.00, rate: 1.00, vol: 0.95, slot: 1 };

  function of(who) { return PROFILE[who] || DEFAULT; }
  function nameOf(who) { return of(who).name; }
  function desc(who) {
    const p = of(who);
    return `${p.name} · ${p.tag}`;
  }

  /* ---------- 系统语音池：尽量给不同角色分配不同的声音 ---------- */
  let cache = null;
  function refresh() { cache = null; }
  function allVoices() {
    if (cache) return cache;
    if (!("speechSynthesis" in window)) return [];
    cache = window.speechSynthesis.getVoices() || [];
    return cache;
  }
  function isFemale(v) {
    return /xiaoxiao|huihui|yaoyao|xiaoyi|hanhan|tingting|ting|mei|female|女|sinji|samantha|victoria|karen/i.test(v.name || "");
  }
  function pickVoice(who) {
    const pool = allVoices();
    if (!pool.length) return null;
    /* 优先标准普通话 zh-CN，避免粤语/台湾腔混入；无 zh-CN 时退回其他中文，再退回全部 */
    const cn = pool.filter(v => /^zh[-_]CN/i.test(v.lang || ""));
    const zh = pool.filter(v => /^zh/i.test(v.lang || ""));
    const base = cn.length ? cn : (zh.length ? zh : pool);
    const p = of(who);
    const sameGender = base.filter(v => isFemale(v) === (p.gender === "f"));
    const use = sameGender.length ? sameGender : base;
    return use[(p.slot || 0) % use.length] || null;
  }
  function voiceSummary() {
    const pool = allVoices();
    return {
      total: pool.length,
      zh: pool.filter(v => /^zh/i.test(v.lang || "")).map(v => v.name + "(" + v.lang + ")")
    };
  }

  if ("speechSynthesis" in window) {
    try { window.speechSynthesis.addEventListener("voiceschanged", refresh); } catch (e) { /* ignore */ }
  }

  window.GeoVoices = { PROFILE, of, nameOf, desc, pickVoice, refresh, voiceSummary };
})();
