/* ============================================================
   地理原理溯源 · 动态漫画播放器 GeoComic
   按幕分页（每页 2 幕 / 6 格，2 列 × 3 行）：逐格点亮、对白逐句出现、说话人高亮、自动翻页放映、剧终卡。
   对白不一次性全显示——按说话顺序一句一句弹出；配音接口已预留。
   ============================================================ */
window.GeoComic = (function () {
  "use strict";

  const $  = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  const el = {
    root:     () => $("#theater"),
    crumb:    () => $("#thCrumb"),
    cur:      () => $("#thCur"),
    total:    () => $("#thTotal"),
    grid:     () => $("#thStage"),
    acts:     () => $("#thActs"),
    pageTitle:() => $("#thPageTitle"),
    pageSub:  () => $("#thPageSub"),
    end:      () => $("#thEnd"),
    endTitle: () => $("#thEndTitle"),
    endSub:   () => $("#thEndSub"),
    endQuote: () => $("#thEndQuote"),
    endBy:    () => $("#thEndBy"),
    scholar:  () => $("#thScholar"),
    timeline: () => $("#thTimeline"),
    tlBar:    () => $("#thTlBar"),
    tlBarBody:() => $("#thTlBarBody"),
    endReplay:() => $("#thEndReplay"),
    endRead:  () => $("#thEndRead"),
    endNext:  () => $("#thEndNext"),
    progress: () => $("#thProgress"),
    prev:     () => $("#thPrev"),
    play:     () => $("#thPlay"),
    next:     () => $("#thNext"),
    dots:     () => $("#thDots"),
    replay:   () => $("#thReplay"),
    voice:    () => $("#thVoice"),
    speaker:  () => $("#thSpeaker"),
    exit:     () => $("#thExit")
  };

  const state = {
    id: null, idx: 0, panels: [], playing: false,
    start: 0, elapsed: 0, raf: 0, ended: false,
    hooks: {}, reduced: false, voiceEnabled: true, lastSpoken: -1,
    pageIdx: -1, pageRanges: [], pageOf: [], actRanges: []
  };

  /* ---------- 逐句对白时间轴 ----------
     优先按预生成真人配音的真实时长排句（VOICE_MAP.__dur），无音频时按字数估算。
     句首留 350ms 让画面先入眼，句间 260ms，末句后再留 900ms 收尾。
     返回 [{ who, start, end, key, text }]。 */
  function linePlan(id, panelIdx, panel) {
    /* 兼容旧签名 linePlan(panel) */
    if (typeof id !== "string") {
      panel = id; id = state.id || ""; panelIdx = state.idx || 0;
    }
    const says = (panel && panel.say) || [];
    const lead = 350, gap = 260, tail = 900;
    const VM = window.VOICE_MAP;
    const durs = VM && VM.__dur ? VM.__dur : {};
    let t = lead;
    const plan = says.map((s, li) => {
      const key = `${id}/${panelIdx}-${li}`;
      const audioSec = durs[key];
      const chars = String(s && s[1] || "").length;
      const d = audioSec != null
        ? Math.max(1200, Math.round(audioSec * 1000) + 180)
        : Math.max(1600, Math.min(5800, 850 + chars * 190));
      const item = { who: s && s[0] || "", text: String(s && s[1] || ""), key, start: t, end: t + d };
      t += d + gap;
      return item;
    });
    return { items: plan, total: t + tail };
  }

  /* 每格时长（毫秒）：优先取剧本 dur，否则按对白时间轴 */
  function durOf(id, panelIdx, panel) {
    if (panel && panel.dur) return panel.dur;
    const p = linePlan(id, panelIdx, panel);
    return p.items.length ? Math.round(p.total) : 4200;
  }

  function totalSeconds(id) {
    const c = window.COMICS && COMICS[id];
    if (!c) return 0;
    return Math.round(c.panels.reduce((a, p, pi) => a + durOf(id, pi, p), 0) / 1000);
  }

  /* 缩略图：静态、无气泡，用于放映厅海报与详情分镜条 */
  function thumb(id, i) {
    const c = window.COMICS && COMICS[id];
    if (!c || !c.panels[i]) return "";
    return ComicKit.panelSVG(c.panels[i], { bare: true });
  }

  function cover(id) {
    const c = window.COMICS && COMICS[id];
    if (!c) return "";
    return ComicKit.panelSVG(c.panels[0], { bare: false });
  }

  function count(id) {
    const c = window.COMICS && COMICS[id];
    return c ? c.panels.length : 0;
  }

  function label(id) {
    const c = window.COMICS && COMICS[id];
    return c ? `${c.ep} · ${c.title}` : "";
  }

  /* ---------- 配音：预生成真人感 mp3（Edge 神经语音），浏览器朗读兜底 ----------
     优先播放 assets/voice/ 下逐句生成的 mp3；若加载失败则用 GeoVoices 的
     浏览器内置语音兜底，保证离线或资源缺失时仍有声。 */
  let audioEl = null;
  function getAudio() {
    if (!audioEl) { audioEl = new Audio(); audioEl.preload = "auto"; }
    return audioEl;
  }
  function speakLine(who, text) {
    if (!state.voiceEnabled || !("speechSynthesis" in window)) return;
    const msg = String(text || "").trim();
    if (!msg) return;
    try {
      const ss = window.speechSynthesis;
      ss.cancel();
      const u = new SpeechSynthesisUtterance(msg);
      u.lang = "zh-CN";
      const GV = window.GeoVoices;
      const prof = GV ? GV.of(who) : { pitch: 1, rate: 1, vol: 1 };
      const v = GV ? GV.pickVoice(who) : null;
      if (v) u.voice = v;
      u.pitch = prof.pitch;
      u.rate = prof.rate;
      u.volume = prof.vol != null ? prof.vol : 1;
      ss.speak(u);
    } catch (e) { /* ignore */ }
  }
  function playLine(item) {
    if (!state.voiceEnabled || !item) return;
    const VM = window.VOICE_MAP;
    const url = VM && item.key ? VM[item.key] : "";
    if (url) {
      try {
        const a = getAudio();
        a.pause();
        if (a.getAttribute("src") !== url) a.setAttribute("src", url);
        else { try { a.currentTime = 0; } catch (e) { /* ignore */ } }
        const p = a.play();
        if (p && typeof p.catch === "function") p.catch(() => speakLine(item.who, item.text));
        return;
      } catch (e) { /* 落到兜底 */ }
    }
    speakLine(item.who, item.text);
  }
  function cancelVoice() {
    try { if (audioEl) audioEl.pause(); } catch (e) { /* ignore */ }
    try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  function setVoice(on) {
    state.voiceEnabled = !!on;
    const b = el.voice();
    if (b) {
      b.textContent = state.voiceEnabled ? "🔊 配音" : "🔇 静音";
      b.setAttribute("aria-pressed", String(state.voiceEnabled));
      b.classList.toggle("is-off", !state.voiceEnabled);
    }
    if (!state.voiceEnabled) {
      cancelVoice();
      const sp = el.speaker();
      if (sp) { sp.textContent = ""; sp.classList.remove("on"); }
    }
  }

  /* 按经过时间逐句点亮气泡、高亮说话人 */
  function applyDialogue(cell, elapsed, panel, id, panelIdx) {
    if (!cell) return;
    const plan = linePlan(id, panelIdx, panel);
    const bubbles = $$(".bub[data-line]", cell);
    const actors = $$(".ch-wrap[data-who]", cell);
    let activeIdx = -1;
    for (let i = 0; i < plan.items.length; i++) {
      if (elapsed >= plan.items[i].start) activeIdx = i;
    }
    const speaking = activeIdx >= 0 && elapsed < plan.items[activeIdx].end ? plan.items[activeIdx] : null;
    bubbles.forEach(b => {
      const i = +b.dataset.line;
      const item = plan.items[i];
      const on = !!item && elapsed >= item.start;
      b.classList.toggle("is-on", on);
      b.classList.toggle("is-speaking", !!speaking && i === activeIdx);
    });
    const who = speaking ? speaking.who : "";
    actors.forEach(g => g.classList.toggle("is-talking", !!who && g.dataset.who === who));
    const sp = el.speaker();
    if (sp) {
      if (who && state.voiceEnabled && window.GeoVoices) {
        sp.textContent = "🔊 " + window.GeoVoices.desc(who);
        sp.classList.add("on");
      } else {
        sp.textContent = "";
        sp.classList.remove("on");
      }
    }
    /* 逐句发声：只在句子刚出现时触发一次 */
    if (speaking && activeIdx !== state.lastSpoken) {
      state.lastSpoken = activeIdx;
      playLine(speaking);
    }
  }

  /* 分页：按「幕」分组，每幕格数尽量相等；每页放 2 幕（2 列 × 3 行） */
  function computePages(c) {
    const n = c.panels.length;
    const actNames = (c.acts && c.acts.length) ? c.acts : [];
    const actCount = actNames.length || Math.max(1, Math.ceil(n / 4));

    /* 每幕平均分配格数：余数分给靠前的幕 */
    const base = Math.floor(n / actCount), extra = n % actCount;
    const actRanges = [];
    let start = 0;
    for (let k = 0; k < actCount; k++) {
      const sz = base + (k < extra ? 1 : 0);
      const end = start + sz - 1;
      actRanges.push({ start, end, label: actNames[k] || `第 ${k + 1} 幕`, act: k });
      start = end + 1;
    }

    /* 每页容纳 2 幕；若单幕格数 > 4，则该幕内部再按 4 格一页切分 */
    const pages = [];
    const pageOf = new Array(n).fill(0);
    let cur = null;
    const flush = () => { if (cur && cur.items.length) pages.push(cur); cur = null; };
    for (const ar of actRanges) {
      const chunks = [];
      for (let i = ar.start; i <= ar.end; i += 4) chunks.push([i, Math.min(i + 3, ar.end)]);
      chunks.forEach((c0, ci) => {
        if (!cur || cur.items.length >= 2) { flush(); cur = { items: [], label: ar.label, act: ar.act }; }
        cur.items.push({ start: c0[0], end: c0[1], label: ar.label, act: ar.act, part: ci + 1, parts: chunks.length });
        for (let i = c0[0]; i <= c0[1]; i++) pageOf[i] = pages.length + (cur.items.length - 1);
      });
    }
    flush();
    /* 修正 pageOf：按实际插入顺序重算 */
    let pi2 = 0;
    pages.forEach(pg => {
      pg.items.forEach(it => { for (let i = it.start; i <= it.end; i++) pageOf[i] = pi2; });
      pi2++;
    });

    state.actRanges = actRanges;
    state.pageRanges = pages.map(pg => ({
      start: pg.items[0].start,
      end: pg.items[pg.items.length - 1].end,
      label: pg.items.map(it => it.label + (it.parts > 1 ? `（${it.part}/${it.parts}）` : "")).join(" + "),
      act: pg.items[0].act
    }));
    state.pageOf = pageOf;
    state.pageIdx = -1;
  }

  /* 只渲染当前页（≤6 格）的格子，保证一屏 2 列 × 3 行清晰可读 */
  function renderPageFor(idx) {
    const n = state.panels.length;
    if (!n) return;
    const pi = state.pageOf[idx] || 0;
    if (pi !== state.pageIdx) {
      state.pageIdx = pi;
      const r = state.pageRanges[pi];
      let html = "";
      for (let i = r.start; i <= r.end; i++) {
        const p = state.panels[i];
        html += `
      <div class="cm-cell" data-cell="${i}" role="button" tabindex="0" aria-label="第 ${i + 1} 格：${p.act}">
        <span class="cm-num">${i + 1}</span>
        <span class="cm-act">${p.act}</span>
        ${ComicKit.panelSVG(p)}
      </div>`;
      }
      el.grid().innerHTML = html;
      const screen = $("#thScreen");
      if (screen) screen.scrollTop = 0;
    }
    if (el.acts()) {
      const curAct = state.actRanges.find(a => idx >= a.start && idx <= a.end);
      $$("[data-actpage]", el.acts()).forEach(b => {
        const on = curAct && +b.dataset.actpage === curAct.act;
        b.classList.toggle("is-on", !!on);
        b.setAttribute("aria-selected", String(!!on));
      });
    }
  }

  function currentCell() {
    return el.grid().querySelector(`.cm-cell[data-cell="${state.idx}"]`);
  }

  function buildPage(id) {
    const c = COMICS[id];
    el.pageTitle().textContent = `${c.ep} · ${c.title}`;
    el.pageSub().textContent = c.sub || "";
    el.total().textContent = String(c.panels.length);
    computePages(c);
    renderPageFor(0);

    if (el.acts()) {
      el.acts().innerHTML = state.actRanges.map((a, k) =>
        `<button type="button" role="tab" class="th-act-tab" data-actpage="${k}" aria-selected="${k === 0}"><span>${a.label}</span><em>${a.start + 1}–${a.end + 1} 格</em></button>`).join("");
    }

    el.dots().innerHTML = c.panels.map((p, i) =>
      `<button type="button" class="th-dot" data-dot="${i}" aria-label="跳到第 ${i + 1} 格" title="第 ${i + 1} 格：${p.act}">${i + 1}</button>`).join("");
    $$("[data-dot]", el.dots()).forEach(b => b.addEventListener("click", () => {
      state.ended = false; el.end().hidden = true; goTo(+b.dataset.dot, true);
    }));

    el.endTitle().textContent = c.title;
    el.endSub().textContent = `${c.ep} · 全 ${c.panels.length} 格`;
    el.endQuote().textContent = c.quote ? `“${c.quote}”` : "";
    el.endBy().textContent = c.by || "";
    if (el.tlBar()) el.tlBar().open = false;
    buildEndExtra(id);
    buildTlBar(id);
  }

  /* 剧场顶部：可展开的发现时间线（含年份、标题、简述） */
  function buildTlBar(id) {
    const body = el.tlBarBody();
    const p = PRINCIPLES.find(x => x.id === id);
    if (!body || !p) return;
    body.innerHTML = `<ol class="th-tlbar-list">${(p.story || []).map(it => {
      const pe = (window.PEOPLE && window.PEOPLE[it.who]) || {};
      const face = pe.img
        ? `<img src="${pe.img}" alt="" loading="lazy">`
        : `<span class="th-tlb-seal">${pe.seal || ""}</span>`;
      return `
      <li>
        <span class="th-tlbar-year">${it.year}</span>
        <div class="th-tlb-row">
          <span class="th-tlb-face">${face}</span>
          <div><strong>${pe.name ? pe.name + " · " : ""}${it.title}</strong><p>${it.text}</p></div>
        </div>
      </li>`;
    }).join("")}</ol>`;
  }

  /* 剧终卡：地理学家风采 + 发现时间线 */
  function buildEndExtra(id) {
    const sch = el.scholar(), tl = el.timeline();
    const s = window.SCHOLARS && SCHOLARS[id];
    const p = PRINCIPLES.find(x => x.id === id);
    if (sch) {
      sch.innerHTML = s ? `
        <div class="th-scholar-card">
          <img src="${s.img}" alt="${s.name}（复古艺术肖像，艺术再现）" loading="lazy">
          <div class="th-scholar-txt">
            <span class="th-scholar-kicker">发现者风采 · ${s.tag}</span>
            <strong>${s.name}</strong>
            <span class="th-scholar-en">${s.en} · ${s.years}</span>
            <p>${s.note}</p>
            <em>复古艺术肖像 · 艺术再现，非历史照片</em>
          </div>
        </div>` : "";
    }
    if (tl) {
      const story = (p && p.story) || [];
      tl.innerHTML = `
        <div class="th-tl-head">发现时间线 · ${story.length} 个节点</div>
        <ol class="th-tl-list">${story.map(it => {
          const pe = (window.PEOPLE && window.PEOPLE[it.who]) || {};
          const face = pe.img
            ? `<img src="${pe.img}" alt="" loading="lazy">`
            : `<span class="th-tl-seal">${pe.seal || ""}</span>`;
          return `<li><span class="th-tl-face">${face}</span><span class="th-tl-year">${it.year}</span><span class="th-tl-title">${it.title}</span></li>`;
        }).join("")}</ol>`;
    }
  }

  /* 点亮某一格：重放入场动画 */
  function highlight(i) {
    renderPageFor(i);
    const cells = $$(".cm-cell", el.grid());
    let activeCell = null;
    cells.forEach(cell => {
      const g = +cell.dataset.cell;
      cell.classList.toggle("is-current", g === i);
      cell.classList.toggle("is-read", g < i);
      if (g === i) activeCell = cell;
    });
    $$("[data-dot]", el.dots()).forEach((b, k) => b.classList.toggle("on", k === i));
    el.cur().textContent = String(i + 1);
    if (activeCell) {
      const screen = $("#thScreen");
      if (screen) {
        /* 只滚动 .th-screen 内部，避免带动整页 */
        const sr = screen.getBoundingClientRect(), cr = activeCell.getBoundingClientRect();
        if (cr.top < sr.top + 8 || cr.bottom > sr.bottom - 8) {
          screen.scrollTo({ top: screen.scrollTop + (cr.top - sr.top) - (sr.height - cr.height) / 2, behavior: "smooth" });
        }
      }
    }
  }

  function resetAnim(cell) {
    if (!cell) return;
    const svg = cell.querySelector("svg");
    if (svg) {
      try { svg.unpauseAnimations(); svg.setCurrentTime(0); } catch (e) { /* ignore */ }
    }
    cell.classList.remove("is-current");
    void cell.offsetWidth; // 强制回流以重启动画
    cell.classList.add("is-current");
  }

  function tick(now) {
    if (!state.playing || state.ended) return;
    const dur = durOf(state.id, state.idx, state.panels[state.idx]);
    state.elapsed = now - state.start;
    const cell = currentCell();
    applyDialogue(cell, state.elapsed, state.panels[state.idx], state.id, state.idx);
    el.progress().style.width = Math.min(100, (state.elapsed / dur) * 100) + "%";
    if (state.elapsed >= dur) {
      if (state.idx < state.panels.length - 1) {
        goTo(state.idx + 1, false);
      } else {
        finish();
      }
      return;
    }
    state.raf = requestAnimationFrame(tick);
  }

  function play() {
    if (state.ended || !state.panels.length) return;
    state.playing = true;
    state.start = performance.now() - state.elapsed;
    el.play().textContent = "暂停";
    el.play().setAttribute("aria-label", "暂停放映");
    cancelAnimationFrame(state.raf);
    state.raf = requestAnimationFrame(tick);
  }

  function pause() {
    state.playing = false;
    cancelAnimationFrame(state.raf);
    el.play().textContent = "播放";
    el.play().setAttribute("aria-label", "继续放映");
    cancelVoice();
    const sp = el.speaker();
    if (sp) { sp.textContent = ""; sp.classList.remove("on"); }
    state.lastSpoken = -1;  /* 恢复播放时重读当前句，不丢半句 */
  }

  function toggle() { state.playing ? pause() : play(); }

  function finish() {
    pause();
    state.ended = true;
    el.progress().style.width = "100%";
    el.end().hidden = false;
    /* 剧终卡是 .th-screen 内的绝对定位层：归零滚动，避免被 highlight 的 scrollIntoView 带偏 */
    const screen = $("#thScreen");
    if (screen) screen.scrollTop = 0;
    const c = COMICS[state.id];
    const i = PRINCIPLES.findIndex(p => p.id === state.id);
    el.endNext().hidden = i < 0 || i >= PRINCIPLES.length - 1;
  }

  function goTo(i, fromUser = false) {
    const n = state.panels.length;
    if (!n) return;
    state.idx = Math.max(0, Math.min(n - 1, i));
    state.elapsed = 0;
    state.start = performance.now();
    state.lastSpoken = -1;
    cancelVoice();
    el.progress().style.width = "0%";
    el.end().hidden = true;
    state.ended = false;
    highlight(state.idx);
    const cell = currentCell();
    resetAnim(cell);
    if (state.reduced) applyDialogue(cell, 1e9, state.panels[state.idx], state.id, state.idx);
    else applyDialogue(cell, 0, state.panels[state.idx], state.id, state.idx);
    if (state.playing) {
      cancelAnimationFrame(state.raf);
      state.raf = requestAnimationFrame(tick);
    }
    if (state.hooks.onScene) state.hooks.onScene(state.idx, fromUser);
  }

  function open(id, sceneIdx = 0) {
    if (!window.COMICS || !COMICS[id]) return;
    state.id = id;
    state.panels = COMICS[id].panels;
    state.idx = 0;
    state.ended = false;
    state.elapsed = 0;
    document.body.classList.add("theater-open");
    el.root().hidden = false;
    el.end().hidden = true;
    buildPage(id);
    const p = PRINCIPLES.find(x => x.id === id);
    const sp = p ? SPHERES.find(s => s.key === p.sphereKey) : null;
    el.crumb().textContent = p ? `${p.no} / ${p.sphere}` : "";
    setVoice(state.voiceEnabled);

    goTo(sceneIdx || 0, false);
    /* 尊重减少动效偏好：直接显示整格对白，不自动放映 */
    state.reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (state.reduced) {
      pause();
      el.progress().style.width = "0%";
      const cell = currentCell();
      applyDialogue(cell, 1e9, state.panels[state.idx], state.id, state.idx);
    } else play();
  }

  function close() {
    pause();
    state.id = null;
    state.panels = [];
    state.ended = false;
    el.root().hidden = true;
    const sp = el.speaker();
    if (sp) { sp.textContent = ""; sp.classList.remove("on"); }
    document.body.classList.remove("theater-open");
  }

  function init(hooks = {}) {
    state.hooks = hooks;
    /* 事件委托：分页重绘格子后依然生效 */
    el.grid().addEventListener("click", e => {
      const cell = e.target.closest(".cm-cell");
      if (!cell) return;
      state.ended = false; el.end().hidden = true;
      goTo(+cell.dataset.cell, true);
    });
    el.grid().addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const cell = e.target.closest(".cm-cell");
      if (!cell) return;
      e.preventDefault(); cell.click();
    });
    if (el.acts()) el.acts().addEventListener("click", e => {
      const b = e.target.closest("[data-actpage]");
      if (!b || !state.actRanges.length) return;
      const a = state.actRanges[+b.dataset.actpage];
      if (!a) return;
      state.ended = false; el.end().hidden = true;
      goTo(a.start, true);
      play();
    });
    el.exit().addEventListener("click", () => hooks.onClose && hooks.onClose());
    el.prev().addEventListener("click", () => goTo(state.idx - 1, true));
    el.next().addEventListener("click", () => {
      state.ended = false; el.end().hidden = true;
      if (state.idx < state.panels.length - 1) goTo(state.idx + 1, true);
      else finish();
    });
    el.play().addEventListener("click", () => {
      if (state.ended) { el.endReplay().click(); return; }
      toggle();
    });
    el.replay().addEventListener("click", () => goTo(state.idx, true));
    if (el.voice()) el.voice().addEventListener("click", () => {
      setVoice(!state.voiceEnabled);
      /* 开启配音时，若当前句正在显示，立即朗读当前句 */
      if (state.voiceEnabled && state.id && !state.ended) {
        const plan = linePlan(state.id, state.idx, state.panels[state.idx]);
        for (let i = plan.items.length - 1; i >= 0; i--) {
          if (state.elapsed >= plan.items[i].start) {
            state.lastSpoken = i;
            playLine(plan.items[i]);
            break;
          }
        }
      }
    });
    el.endReplay().addEventListener("click", () => { el.end().hidden = true; goTo(0, true); play(); });
    el.endRead().addEventListener("click", () => hooks.onClose && hooks.onClose());
    el.endNext().addEventListener("click", () => {
      const i = PRINCIPLES.findIndex(p => p.id === state.id);
      const next = PRINCIPLES[i + 1];
      if (next && hooks.onNext) hooks.onNext(next.id);
    });

    document.addEventListener("keydown", e => {
      if (!state.id || !el.root() || el.root().hidden) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "Escape") { e.preventDefault(); hooks.onClose && hooks.onClose(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(state.idx - 1, true); }
      else if (e.key === "ArrowRight") {
        e.preventDefault();
        state.ended = false; el.end().hidden = true;
        if (state.idx < state.panels.length - 1) goTo(state.idx + 1, true);
        else finish();
      }
      else if (e.key === " " || e.key === "k" || e.key === "K") {
        e.preventDefault();
        if (state.ended) el.endReplay().click();
        else toggle();
      }
    });
  }

  return {
    init, open, close, goTo, toggle, durOf, linePlan, setVoice,
    totalSeconds, thumb, cover, count, label,
    isOpen: () => !!state.id,
    current: () => state.idx,
    isEnd: () => state.ended
  };
})();
