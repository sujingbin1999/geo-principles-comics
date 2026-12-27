/* ============================================================
   地理原理溯源 · 交互
   ============================================================ */
(function () {
  "use strict";

  const $  = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));

  const SPHERE_MAP = Object.fromEntries(SPHERES.map(s => [s.key, s]));

  const grid        = $("#grid");
  const empty       = $("#empty");
  const chips       = $("#chips");
  const searchInput = $("#searchInput");
  const searchClear = $("#searchClear");
  const detail      = $("#detail");
  const detailBody  = $("#detailBody");
  const detailCrumb = $("#detailCrumb");
  const readProgress= $("#readProgress");
  const themeBtn    = $("#themeBtn");
  const themeLabel  = $("#themeLabel");

  const state = { sphere: "all", query: "" };
  let currentId = null;
  let tocObserver = null;
  let watchId = null;
  let watchPushed = false;

  /* ---------- 本地存储（容错） ---------- */
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : v; }
      catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
    }
  };

  const readSet = new Set(JSON.parse(store.get("geo-trace-read", "[]")));
  const saveRead = () => store.set("geo-trace-read", JSON.stringify([...readSet]));

  /* ---------- 主题 ---------- */
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeLabel.textContent = theme === "dark" ? "亮色" : "暗色";
    store.set("geo-trace-theme", theme);
  }
  (function initTheme() {
    const saved = store.get("geo-trace-theme", null);
    if (saved) applyTheme(saved);
    else applyTheme(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  })();
  themeBtn.addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  /* ---------- 统计 ---------- */
  function renderStats() {
    const people = new Set();
    let nodes = 0;
    PRINCIPLES.forEach(p => {
      p.people.forEach(n => people.add(n));
      nodes += p.story.length + p.evolution.length + p.latest.length;
    });
    const set = (k, v) => { const el = document.querySelector(`[data-stat="${k}"]`); if (el) el.textContent = v; };
    set("count", PRINCIPLES.length);
    set("span", "2300+");
    set("people", people.size);
    set("nodes", nodes);
  }

  /* ---------- 筛选 chips ---------- */
  function renderChips() {
    const items = [{ key: "all", name: "全部", color: "var(--ink-3)" }, ...SPHERES];
    chips.innerHTML = items.map(s => `
      <button class="chip${state.sphere === s.key ? " active" : ""}" type="button" role="tab"
              aria-selected="${state.sphere === s.key}" data-key="${s.key}" style="--c:${s.color}">
        <i></i>${s.name}
      </button>`).join("");
    $$(".chip", chips).forEach(btn => {
      btn.addEventListener("click", () => {
        state.sphere = btn.dataset.key;
        renderChips();
        renderGrid();
      });
    });
  }

  /* ---------- 卡片 ---------- */
  function cardHTML(p, i) {
    const sp = SPHERE_MAP[p.sphereKey] || SPHERES[0];
    const read = readSet.has(p.id) ? " is-read" : "";
    return `
      <article class="card${read}" role="button" tabindex="0" data-id="${p.id}"
               style="--sphere:${sp.color}; --i:${i}" aria-label="${p.title}：${p.subtitle}">
        <div class="card-top">
          <span class="card-no">${p.no}</span>
          <span class="card-sphere">${p.sphere}</span>
          <span class="card-span">${p.span}</span>
        </div>
        <h3>${p.title}</h3>
        <p class="card-sub">${p.subtitle}</p>
        <p class="card-hook">${p.hook}</p>
        <div class="card-foot">
          <div class="card-people">${p.people.slice(0, 3).map(n => `<span>${n}</span>`).join("")}</div>
          <span class="card-go" aria-hidden="true">→</span>
        </div>
      </article>`;
  }

  function matches(p, q) {
    if (!q) return true;
    const hay = [
      p.title, p.subtitle, p.hook, p.principle, p.sphere, p.span,
      ...p.people,
      ...p.story.map(s => s.year + s.title + s.text),
      ...p.evolution.map(s => s.tag + s.title + s.text),
      ...p.latest.map(s => s.year + s.title + s.text + s.source),
      ...p.meaning
    ].join(" ").toLowerCase();
    return hay.includes(q);
  }

  function renderGrid() {
    const q = state.query.trim().toLowerCase();
    const list = PRINCIPLES.filter(p => {
      if (state.sphere !== "all" && p.sphereKey !== state.sphere) return false;
      return matches(p, q);
    });

    grid.innerHTML = list.map(cardHTML).join("");
    empty.hidden = list.length > 0;

    $$(".card", grid).forEach(el => {
      const go = () => openDetail(el.dataset.id);
      el.addEventListener("click", go);
      el.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
      });
    });
  }

  /* ---------- 漫画：时长与分镜条 ---------- */
  function comicSeconds(id) {
    return window.GeoComic ? GeoComic.totalSeconds(id) : 0;
  }

  function filmHTML(p, panels) {
    if (!panels.length) return "";
    const sec = comicSeconds(p.id);
    const ep = (window.COMICS && COMICS[p.id]) || {};
    return `
      <section class="film" aria-label="动态漫画">
        <div class="film-head">
          <div class="film-intro">
            <span class="film-kicker">${ep.ep || "漫画"} · ${panels.length} 格</span>
            <h2>先看一遍，再往下读</h2>
            <p>《${ep.title || p.title}》把这条原理的发现过程画成 ${panels.length} 格漫画，约 ${sec} 秒：两人一问一答、对白逐句弹出，跟着小满与阿基，看故事、看发现时间线、看地理学家风采。</p>
          </div>
          <button class="film-play" type="button" data-watch="0"><span aria-hidden="true">▶</span> 看漫画</button>
        </div>
        <div class="film-strip" role="list">
          ${panels.map((s, i) => `
            <button class="film-frame" type="button" data-watch="${i}" role="listitem" aria-label="第 ${i + 1} 格：${s.act}">
              <span class="film-art">${GeoComic.thumb(p.id, i)}</span>
              <span class="film-cap"><b>${i + 1}</b>${s.act}</span>
            </button>`).join("")}
        </div>
      </section>`;
  }

  /* ---------- 地理学家风采（复古艺术肖像，艺术再现） ---------- */
  function scholarCard(p) {
    const s = window.SCHOLARS && SCHOLARS[p.id];
    if (!s) return "";
    return `
      <div class="scholar-card">
        <figure class="scholar-portrait">
          <img src="${s.img}" alt="${s.name}（复古艺术肖像，艺术再现）" loading="lazy">
          <figcaption>艺术再现 · 非历史照片</figcaption>
        </figure>
        <div class="scholar-info">
          <span class="scholar-kicker">发现者风采 · ${s.tag}</span>
          <h3>${s.name}</h3>
          <div class="scholar-en">${s.en} <span>· ${s.years}</span></div>
          <p>${s.note}</p>
        </div>
      </div>`;
  }

  /* ---------- 详情 ---------- */
  function fmtSec(sec) {
    const s = Math.max(1, Math.round(sec || 0));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  /* 发现时间线：节点点击展开 · 提出者头像 · 专属配音 · 选中高光 */
  function timelineHTML(story, pid) {
    const P = window.PEOPLE || {};
    const SV = window.STORY_VOICE || {};
    const dur = SV.__dur || {};
    const items = story.map((s, i) => {
      const pe = P[s.who] || {};
      const name = pe.name || "";
      const seal = pe.seal || name.slice(0, 1);
      const sealCls = "tl-seal len" + seal.length + (/^[A-Za-z]+$/.test(seal) ? " en" : "");
      const face = pe.img
        ? `<img src="${pe.img}" alt="${name} 肖像（复古铜版画艺术再现）" loading="lazy" decoding="async">`
        : `<span class="${sealCls}">${seal}</span>`;
      const d = dur[pid + "/" + i];
      return `
      <li class="tl-node" data-i="${i}" data-who="${s.who || ""}">
        <div class="tl-year">${s.year}</div>
        <div class="tl-rail"><span class="tl-dot"></span></div>
        <div class="tl-card">
          <button class="tl-head" type="button" aria-expanded="false" aria-controls="tlBody-${pid}-${i}">
            <span class="tl-face${pe.img ? " has-img" : ""}">${face}</span>
            <span class="tl-main">
              <span class="tl-name">${name}${pe.en ? `<i>${pe.en}</i>` : ""}</span>
              <span class="tl-title">${s.title}</span>
            </span>
            <span class="tl-act" aria-hidden="true"></span>
          </button>
          <div class="tl-body" id="tlBody-${pid}-${i}">
            <p class="tl-say">${s.text}</p>
            <div class="tl-meta">
              <span class="tl-tag">${name}${pe.years ? " · " + pe.years : ""}</span>
              ${d ? `<span class="tl-dur">${fmtSec(d)}</span>` : ""}
            </div>
          </div>
        </div>
      </li>`;
    }).join("");
    return `
      <div class="tl-wrap" data-tl>
        <div class="tl-bar">
          <button class="tl-all" type="button" data-tl-all>
            <span class="tl-all-ico" aria-hidden="true"></span>
            <span class="tl-all-t">按时间顺序听一遍</span>
          </button>
          <span class="tl-tip">点任意节点：展开 · 高亮 · 听他自己讲</span>
        </div>
        <ol class="timeline">${items}</ol>
      </div>`;
  }

  function evolveHTML(steps, color) {
    return `<ol class="evolve" style="--c:${color}">${steps.map(s => `
      <li>
        <span class="ev-tag">${s.tag}</span>
        <h4>${s.title}</h4>
        <p>${s.text}</p>
      </li>`).join("")}</ol>`;
  }

  function latestHTML(items) {
    return `<div class="latest-list">${items.map(it => `
      <article class="latest-item">
        <div class="latest-head">
          <span class="latest-year">${it.year}</span>
          ${it.source ? `<span class="latest-src">${it.source}</span>` : ""}
        </div>
        <h4>${it.title}</h4>
        <p>${it.text}</p>
      </article>`).join("")}</div>`;
  }

  function meaningHTML(items) {
    return `<ul class="meaning-list">${items.map(t => `<li>${t}</li>`).join("")}</ul>`;
  }

  /* ---------- 时间线交互：点击展开 / 高光 / 配音 ---------- */
  let tlAudio = null;
  let tlState = { pid: null, idx: -1, all: false };

  function stopTimeline() {
    if (tlAudio) { try { tlAudio.pause(); } catch (e) { /* ignore */ } }
    tlState = { pid: null, idx: -1, all: false };
  }

  function setupTimeline(p) {
    const wrap = $("[data-tl]", detailBody);
    if (!wrap) return;
    const nodes = $$(".tl-node", wrap);
    if (!nodes.length) return;
    const allBtn = $("[data-tl-all]", wrap);

    if (!tlAudio) { tlAudio = new Audio(); tlAudio.preload = "auto"; }
    const audio = tlAudio;
    tlState = { pid: p.id, idx: -1, all: false };

    const headOf = i => $(".tl-head", nodes[i]);
    const allT = allBtn ? $(".tl-all-t", allBtn) : null;

    function setAllBtn() {
      if (!allBtn) return;
      allBtn.classList.toggle("is-on", tlState.all);
      if (allT) allT.textContent = tlState.all ? "正在按时间顺序讲述…" : "按时间顺序听一遍";
    }

    function activate(i, scroll) {
      nodes.forEach((n, k) => {
        const on = k === i;
        n.classList.toggle("is-active", on);
        if (on) n.classList.add("is-seen");
        else {
          n.classList.remove("is-open", "is-playing");
          headOf(k).setAttribute("aria-expanded", "false");
        }
      });
      if (i >= 0) {
        nodes[i].classList.add("is-open");
        headOf(i).setAttribute("aria-expanded", "true");
      }
      tlState.idx = i;
      if (i >= 0 && scroll) {
        const r = nodes[i].getBoundingClientRect();
        const dr = detail.getBoundingClientRect();
        if (r.top < dr.top + 110 || r.bottom > dr.bottom - 90) {
          nodes[i].scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    }

    function play(i, scroll = true) {
      const url = window.STORY_VOICE && STORY_VOICE[p.id + "/" + i];
      activate(i, scroll);
      nodes.forEach(n => n.classList.remove("is-playing"));
      if (!url) return;
      try {
        audio.pause();
        audio.src = url;
        try { audio.currentTime = 0; } catch (e) { /* ignore */ }
        nodes[i].classList.add("is-playing");
        const pr = audio.play();
        if (pr && typeof pr.catch === "function") pr.catch(() => nodes[i].classList.remove("is-playing"));
      } catch (e) { /* ignore */ }
    }

    audio.onended = () => {
      nodes.forEach(n => n.classList.remove("is-playing"));
      if (tlState.all && tlState.idx >= 0 && tlState.idx < nodes.length - 1) {
        play(tlState.idx + 1);
      } else if (tlState.all) {
        tlState.all = false; setAllBtn();
      }
    };

    nodes.forEach((n, i) => {
      $(".tl-head", n).addEventListener("click", () => {
        if (tlState.idx === i && !audio.paused) {
          audio.pause();
          n.classList.remove("is-playing");
          tlState.all = false; setAllBtn();
          return;
        }
        tlState.all = false; setAllBtn();
        play(i);
      });
    });

    if (allBtn) {
      allBtn.addEventListener("click", () => {
        if (tlState.all) {
          audio.pause();
          nodes.forEach(n => n.classList.remove("is-playing"));
          tlState.all = false; setAllBtn();
          return;
        }
        tlState.all = true; setAllBtn();
        play(0);
      });
    }
  }

  function renderDetail(p) {
    stopTimeline();
    const sp = SPHERE_MAP[p.sphereKey] || SPHERES[0];
    const idx = PRINCIPLES.findIndex(x => x.id === p.id);
    const prev = PRINCIPLES[idx - 1];
    const next = PRINCIPLES[idx + 1];
    const panels = (window.COMICS && COMICS[p.id] && COMICS[p.id].panels) || [];
    const film = filmHTML(p, panels);

    detailBody.style.setProperty("--sphere", sp.color);
    detailCrumb.textContent = `${p.no} / ${p.sphere} / ${p.title}`;

    detailBody.innerHTML = `
      <aside class="toc" aria-label="本页目录">
        <span class="toc-label">本页目录</span>
        <a href="#ch-story">壹 · 发现的故事</a>
        <a href="#ch-evolution">贰 · 原理的演变</a>
        <a href="#ch-latest">叁 · 最新科学发现</a>
        <a href="#ch-meaning">肆 · 意义与应用</a>
        <div class="toc-progress">阅读进度<br><span id="tocPct">0%</span></div>
      </aside>

      <div class="detail-main">
        <header class="detail-head">
          <div class="detail-kicker">
            <span>${p.no}</span><span class="k-dot"></span><span>${p.sphere}</span><span class="k-dot"></span><span>${p.span}</span>
          </div>
          <h1 id="detailTitle">${p.title}</h1>
          <p class="detail-sub">${p.subtitle}</p>
          <div class="detail-meta">
            <span>关键人物 <b>${p.people.join(" · ")}</b></span>
            <span>时间跨度 <b>${p.span}</b></span>
          </div>
          <div class="principle">
            <span class="p-label">核心原理 · 教材表述</span>
            <p>${p.principle}</p>
            ${p.formula ? `<code class="p-formula">${p.formula}</code>` : ""}
          </div>
        </header>

        ${film}

        <section class="chapter" id="ch-story">
          <div class="ch-head">
            <span class="ch-no">壹</span>
            <h2>发现的故事</h2>
            <span class="ch-tag">STORY · ${p.story.length} 个节点</span>
          </div>
          ${scholarCard(p)}
          ${timelineHTML(p.story, p.id)}
        </section>

        <section class="chapter" id="ch-evolution">
          <div class="ch-head">
            <span class="ch-no">贰</span>
            <h2>原理的演变</h2>
            <span class="ch-tag">EVOLUTION · ${p.evolution.length} 步</span>
          </div>
          ${evolveHTML(p.evolution, sp.color)}
        </section>

        <section class="chapter" id="ch-latest">
          <div class="ch-head">
            <span class="ch-no">叁</span>
            <h2>最新科学发现</h2>
            <span class="ch-tag">FRONTIER · 2023—2025</span>
          </div>
          ${latestHTML(p.latest)}
        </section>

        <section class="chapter" id="ch-meaning">
          <div class="ch-head">
            <span class="ch-no">肆</span>
            <h2>意义与应用</h2>
            <span class="ch-tag">MEANING · ${p.meaning.length} 条</span>
          </div>
          ${meaningHTML(p.meaning)}
        </section>

        ${p.quote ? `
        <blockquote class="quote">
          <p>“${p.quote.text}”</p>
          <cite>${p.quote.by}</cite>
        </blockquote>` : ""}

        <nav class="pager" aria-label="切换原理">
          <button type="button" data-go="${prev ? prev.id : ""}" ${prev ? "" : "disabled"}>
            <small>← 上一条</small><span>${prev ? prev.title : ""}</span>
          </button>
          <button type="button" data-go="${next ? next.id : ""}" ${next ? "" : "disabled"}>
            <small>下一条 →</small><span>${next ? next.title : ""}</span>
          </button>
        </nav>
      </div>`;

    // 目录锚点平滑滚动
    $$(".toc a", detailBody).forEach(a => {
      a.addEventListener("click", e => {
        e.preventDefault();
        const target = $(a.getAttribute("href"), detailBody);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // 翻页
    $$(".pager button", detailBody).forEach(btn => {
      btn.addEventListener("click", () => { if (btn.dataset.go) openDetail(btn.dataset.go); });
    });

    // 分镜条：点击任意一格，从那一格开始看；缩略图静止
    $$("[data-watch]", detailBody).forEach(btn => {
      btn.addEventListener("click", () => openWatch(p.id, +btn.dataset.watch));
    });

    // 上下条按钮状态
    $("#prevBtn").disabled = !prev;
    $("#nextBtn").disabled = !next;
    $("#prevBtn").dataset.go = prev ? prev.id : "";
    $("#nextBtn").dataset.go = next ? next.id : "";

    setupTimeline(p);
    setupTocObserver();
    updateDetailProgress();
  }

  /* ---------- 目录高亮 ---------- */
  function setupTocObserver() {
    if (tocObserver) tocObserver.disconnect();
    const links = $$(".toc a", detailBody);
    if (!links.length) return;
    const map = new Map(links.map(a => [a.getAttribute("href").slice(1), a]));
    links[0].classList.add("active");

    tocObserver = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          links.forEach(l => l.classList.remove("active"));
          const a = map.get(en.target.id);
          if (a) a.classList.add("active");
        }
      });
    }, { root: detail, rootMargin: "-80px 0px -62% 0px", threshold: 0 });

    $$(".chapter", detailBody).forEach(sec => tocObserver.observe(sec));
  }

  /* ---------- 打开 / 关闭 ---------- */
  function openDetail(id, push = true, syncUrl = true) {
    const p = PRINCIPLES.find(x => x.id === id);
    if (!p) return;

    currentId = id;
    renderDetail(p);
    detail.hidden = false;
    document.body.classList.add("detail-open");
    detail.scrollTop = 0;

    if (syncUrl) {
      const url = "#/p/" + id;
      try {
        if (push) history.pushState({ id }, "", url);
        else history.replaceState({ id }, "", url);
      } catch (e) {
        // file:// 协议下部分浏览器禁止 pushState，退回 hash
        location.hash = url;
      }
    }

    if (!readSet.has(id)) {
      readSet.add(id);
      saveRead();
      renderGrid();
    }
  }

  function closeDetail(fromPop = false) {
    if (currentId === null) return;
    stopTimeline();
    currentId = null;
    detail.hidden = true;
    document.body.classList.remove("detail-open");
    if (tocObserver) { tocObserver.disconnect(); tocObserver = null; }
    readProgress.style.width = "0";
    if (!fromPop) {
      try { history.replaceState(null, "", location.pathname + location.search); }
      catch (e) { /* ignore */ }
    }
  }

  function step(delta) {
    if (currentId === null) return;
    const idx = PRINCIPLES.findIndex(x => x.id === currentId);
    const target = PRINCIPLES[idx + delta];
    if (target) openDetail(target.id);
  }

  /* ---------- 漫画剧场 ---------- */
  function openWatch(id, sceneIdx = 0, fromRoute = false, replace = false) {
    if (!window.GeoComic || !PRINCIPLES.some(x => x.id === id)) return;
    // 剧场永远盖在详情页之上：先确保详情已就位（路由进入时不改写 URL）
    if (currentId !== id) openDetail(id, !fromRoute && !replace, !fromRoute && !replace);
    watchId = id;
    watchPushed = !fromRoute;
    // 先写好 URL，再开场：播放器开场的 onScene 回调会用 replaceState 同步格次
    if (!fromRoute) {
      const url = `#/watch/${id}/${sceneIdx}`;
      try {
        if (replace) history.replaceState({ watch: id, scene: sceneIdx }, "", url);
        else history.pushState({ watch: id, scene: sceneIdx }, "", url);
      } catch (e) { /* ignore */ }
    }
    GeoComic.open(id, sceneIdx);
  }

  function closeWatch(fromRoute = false) {
    if (watchId === null) return;
    const id = watchId;
    watchId = null;
    if (window.GeoComic) GeoComic.close();
    if (!fromRoute) {
      if (watchPushed) {
        watchPushed = false;
        try { history.back(); } catch (e) { /* ignore */ }
      } else {
        try { history.replaceState({ id }, "", "#/p/" + id); } catch (e) { /* ignore */ }
      }
    }
    watchPushed = false;
  }

  /* ---------- 放映厅海报 ---------- */
  function renderCinema() {
    const wrap = $("#cinemaGrid");
    if (!wrap || !window.COMICS) return;
    wrap.innerHTML = PRINCIPLES.map((p, i) => {
      const c = COMICS[p.id];
      if (!c || !c.panels || !c.panels.length) return "";
      const sp = SPHERE_MAP[p.sphereKey] || SPHERES[0];
      return `
        <button class="poster" type="button" data-watch-id="${p.id}" style="--sphere:${sp.color};--i:${i}" aria-label="观看《${c.ep} · ${c.title}》动态漫画">
          <span class="poster-art">${GeoComic.cover(p.id)}</span>
          <span class="poster-veil" aria-hidden="true"></span>
          <span class="poster-play" aria-hidden="true">▶</span>
          <span class="poster-meta">
            <i>${c.ep} · ${p.no} ${p.sphere}</i>
            <b>${c.title}</b>
            <em>${c.panels.length} 格 · 约 ${comicSeconds(p.id)} 秒</em>
          </span>
        </button>`;
    }).join("");

    $$(".poster", wrap).forEach(el => {
      el.addEventListener("click", () => openWatch(el.dataset.watchId, 0));
    });
  }

  /* ---------- 进度 ---------- */
  function updateDetailProgress() {
    const max = detail.scrollHeight - detail.clientHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (detail.scrollTop / max) * 100)) : 0;
    readProgress.style.width = pct + "%";
    const tocPct = $("#tocPct");
    if (tocPct) tocPct.textContent = Math.round(pct) + "%";
  }

  detail.addEventListener("scroll", updateDetailProgress, { passive: true });

  window.addEventListener("scroll", () => {
    if (currentId !== null) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    readProgress.style.width = pct + "%";
  }, { passive: true });

  /* ---------- 事件 ---------- */
  $("#detailBack").addEventListener("click", () => closeDetail());
  $("#prevBtn").addEventListener("click", () => step(-1));
  $("#nextBtn").addEventListener("click", () => step(1));

  document.addEventListener("keydown", e => {
    if (window.GeoComic && GeoComic.isOpen()) return;
    if (currentId === null) return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "Escape") closeDetail();
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowRight") step(1);
  });

  function syncFromLocation() {
    const w = location.hash.match(/^#\/watch\/([^/]+)(?:\/(\d+))?$/);
    if (w) {
      const id = decodeURIComponent(w[1]);
      const sc = Math.max(0, parseInt(w[2] || "0", 10) || 0);
      if (watchId !== id || !window.GeoComic || !GeoComic.isOpen()) openWatch(id, sc, true);
      else if (GeoComic.current() !== sc) GeoComic.goTo(sc, false);
      return;
    }
    if (watchId !== null) {
      watchId = null;
      watchPushed = false;
      if (window.GeoComic) GeoComic.close();
    }
    const m = location.hash.match(/^#\/p\/(.+)$/);
    if (m) {
      const id = decodeURIComponent(m[1]);
      if (id !== currentId) openDetail(id, false, false);
    } else if (currentId !== null) {
      closeDetail(true);
    }
  }

  window.addEventListener("popstate", syncFromLocation);
  window.addEventListener("hashchange", syncFromLocation);

  /* ---------- 搜索 ---------- */
  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    searchClear.hidden = !state.query;
    renderGrid();
  });
  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    state.query = "";
    searchClear.hidden = true;
    renderGrid();
    searchInput.focus();
  });

  /* ---------- 启动 ---------- */
  renderStats();
  renderChips();
  renderGrid();
  renderCinema();

  if (window.GeoComic) {
    GeoComic.init({
      onClose: () => closeWatch(),
      onScene: i => {
        if (watchId === null) return;
        try { history.replaceState({ watch: watchId, scene: i }, "", `#/watch/${watchId}/${i}`); }
        catch (e) { /* ignore */ }
      },
      onNext: nextId => openWatch(nextId, 0, false, true)
    });
  }

  syncFromLocation();
})();
