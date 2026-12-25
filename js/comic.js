/* ============================================================
   地理原理溯源 · 动态漫画播放器 GeoComic
   一页 6 格：逐格点亮、对白入场动画、自动放映、剧终卡。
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
    pageTitle:() => $("#thPageTitle"),
    pageSub:  () => $("#thPageSub"),
    end:      () => $("#thEnd"),
    endTitle: () => $("#thEndTitle"),
    endSub:   () => $("#thEndSub"),
    endQuote: () => $("#thEndQuote"),
    endBy:    () => $("#thEndBy"),
    endReplay:() => $("#thEndReplay"),
    endRead:  () => $("#thEndRead"),
    endNext:  () => $("#thEndNext"),
    progress: () => $("#thProgress"),
    prev:     () => $("#thPrev"),
    play:     () => $("#thPlay"),
    next:     () => $("#thNext"),
    dots:     () => $("#thDots"),
    replay:   () => $("#thReplay"),
    exit:     () => $("#thExit")
  };

  const state = {
    id: null, idx: 0, panels: [], playing: false,
    start: 0, elapsed: 0, raf: 0, ended: false,
    hooks: {}, reduced: false
  };

  /* 每格时长（毫秒）：按气泡字数估算，让对白读得完 */
  function durOf(panel) {
    if (panel && panel.dur) return panel.dur;
    const chars = (panel && panel.say ? panel.say : []).reduce((a, s) => a + String(s[1] || "").length, 0);
    const narr = panel && panel.narr ? panel.narr.length : 0;
    return Math.max(4200, Math.min(10500, 2600 + chars * 95 + narr * 40));
  }

  function totalSeconds(id) {
    const c = window.COMICS && COMICS[id];
    if (!c) return 0;
    return Math.round(c.panels.reduce((a, p) => a + durOf(p), 0) / 1000);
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

  /* 构建整页 6 格 */
  function buildPage(id) {
    const c = COMICS[id];
    el.pageTitle().textContent = `${c.ep} · ${c.title}`;
    el.pageSub().textContent = c.sub || "";
    el.total().textContent = String(c.panels.length);
    el.grid().innerHTML = c.panels.map((p, i) => `
      <div class="cm-cell" data-cell="${i}" role="button" tabindex="0" aria-label="第 ${i + 1} 格：${p.act}">
        <span class="cm-num">${i + 1}</span>
        <span class="cm-act">${p.act}</span>
        ${ComicKit.panelSVG(p)}
      </div>`).join("");

    $$(".cm-cell", el.grid()).forEach(cell => {
      cell.addEventListener("click", () => {
        state.ended = false;
        el.end().hidden = true;
        goTo(+cell.dataset.cell, true);
      });
      cell.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); cell.click(); }
      });
    });

    el.dots().innerHTML = c.panels.map((p, i) =>
      `<button type="button" class="th-dot" data-dot="${i}" aria-label="跳到第 ${i + 1} 格">${i + 1}</button>`).join("");
    $$("[data-dot]", el.dots()).forEach(b => b.addEventListener("click", () => {
      state.ended = false; el.end().hidden = true; goTo(+b.dataset.dot, true);
    }));

    el.endTitle().textContent = c.title;
    el.endSub().textContent = `${c.ep} · 全 ${c.panels.length} 格`;
    el.endQuote().textContent = c.quote ? `“${c.quote}”` : "";
    el.endBy().textContent = c.by || "";
  }

  /* 点亮某一格：重放入场动画 */
  function highlight(i) {
    const cells = $$(".cm-cell", el.grid());
    cells.forEach((cell, k) => {
      cell.classList.toggle("is-current", k === i);
      cell.classList.toggle("is-read", k < i);
    });
    $$("[data-dot]", el.dots()).forEach((b, k) => b.classList.toggle("on", k === i));
    el.cur().textContent = String(i + 1);
    if (cells[i]) cells[i].scrollIntoView({ block: "nearest", behavior: "smooth" });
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
    const dur = durOf(state.panels[state.idx]);
    state.elapsed = now - state.start;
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
  }

  function toggle() { state.playing ? pause() : play(); }

  function finish() {
    pause();
    state.ended = true;
    el.progress().style.width = "100%";
    el.end().hidden = false;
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
    el.progress().style.width = "0%";
    el.end().hidden = true;
    state.ended = false;
    const cell = $$(".cm-cell", el.grid())[state.idx];
    highlight(state.idx);
    resetAnim(cell);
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

    goTo(sceneIdx || 0, false);
    /* 尊重减少动效偏好：不自动放映 */
    state.reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (state.reduced) { pause(); el.progress().style.width = "0%"; }
    else play();
  }

  function close() {
    pause();
    state.id = null;
    state.panels = [];
    state.ended = false;
    el.root().hidden = true;
    document.body.classList.remove("theater-open");
  }

  function init(hooks = {}) {
    state.hooks = hooks;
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
    init, open, close, goTo, toggle, durOf,
    totalSeconds, thumb, cover, count, label,
    isOpen: () => !!state.id,
    current: () => state.idx,
    isEnd: () => state.ended
  };
})();
