// app.js — 갤러리/상세/에이전트 가이드 렌더링. 데이터는 projects.js 에서 읽습니다.
(function () {
  const S = window.SITE || {};
  const TYPES = { web: "웹", app: "앱", game: "게임", video: "영상", other: "기타" };
  const LABEL = { web: "WEB", app: "APP", game: "GAME", video: "VIDEO", other: "ETC" };

  // ---- 데이터 정리 (잘못된 항목은 건너뛰고 콘솔에 경고) ----
  const seen = new Set();
  const P = (window.PROJECTS || []).filter((p) => {
    if (!p || !p.id || !p.title) { console.warn("[쇼케이스] id/title 이 없는 항목을 건너뜀", p); return false; }
    if (seen.has(p.id)) { console.warn("[쇼케이스] id 중복:", p.id); return false; }
    if (!TYPES[p.type]) { console.warn("[쇼케이스] type 이 올바르지 않아 other 로 처리:", p.id); p.type = "other"; }
    seen.add(p.id); return true;
  }).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || String(b.date || "").localeCompare(String(a.date || "")));

  // ---- 작은 도우미 ----
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") e.className = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    kids.flat().forEach((c) => c != null && e.append(c.nodeType ? c : document.createTextNode(c)));
    return e;
  }
  const fmt = (d) => String(d || "").replaceAll("-", ". ");
  const isSample = (p) => p.id === "sample-project";
  const $ = (s) => document.querySelector(s);
  const base = (S.url || (location.protocol.startsWith("http") ? location.origin : "")).replace(/\/$/, "");
  const PROMPT = base + "/llms.txt 를 읽고 이 프로젝트를 내 바이브 코딩 쇼케이스에 올려줘";

  // "2026-12-08" → 오늘 / 어제 / 3일 전 / 2주 전 / 2026. 12. 08
  function ago(d) {
    const t = new Date(String(d || "") + "T00:00:00");
    if (isNaN(t)) return fmt(d);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const n = Math.round((today - t) / 86400000);
    if (n <= 0) return "오늘";
    if (n === 1) return "어제";
    if (n < 7) return n + "일 전";
    if (n < 30) return Math.floor(n / 7) + "주 전";
    return fmt(d);
  }

  async function copyText(btn, text, label) {
    try { await navigator.clipboard.writeText(text); btn.textContent = "복사됨 ✓"; } catch (_) { btn.textContent = "직접 복사하세요"; }
    setTimeout(() => (btn.textContent = label), 1600);
  }

  function bindPrompt() {
    const t = $("#prompt-text"), b = $("#copy");
    if (t) t.textContent = "> " + PROMPT;
    if (b) b.addEventListener("click", (e) => copyText(e.currentTarget, PROMPT, "복사"));
  }

  // llms.txt 를 새 탭이 아니라 화면 안에서 바로 보여줍니다 (미리보기에서도 열리도록)
  async function openGuide() {
    const pre = h("pre", { class: "guide-pre" }, "불러오는 중…");
    const copy = h("button", { class: "btn lime", type: "button" }, "전체 복사");
    const close = () => ov.remove();
    const ov = h("div", { class: "overlay", onclick: (e) => e.target === ov && close() },
      h("div", { class: "modal", role: "dialog", "aria-label": "llms.txt" },
        h("div", { class: "mbar" }, h("b", { class: "mono" }, "> /llms.txt"), h("div", { style: "display:flex;gap:8px" }, copy, h("button", { class: "btn", type: "button", onclick: close }, "닫기 ✕"))),
        pre));
    document.body.append(ov);
    document.addEventListener("keydown", function esc(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", esc); } });
    let text = "";
    try { const r = await fetch("llms.txt"); if (!r.ok) throw 0; text = await r.text(); pre.textContent = text; }
    catch (_) { pre.textContent = "llms.txt 를 불러오지 못했어요. 배포한 사이트에서는 주소 뒤에 /llms.txt 를 붙여 열 수 있어요."; }
    copy.addEventListener("click", () => copyText(copy, text, "전체 복사"));
  }

  function layout(active) {
    const link = (key, href, label) => h("a", { class: active === key ? "on" : "", href, "aria-current": active === key ? "page" : null }, label);
    document.body.prepend(h("header", { class: "hdr" }, h("div", { class: "wrap" },
      h("a", { class: "brand", href: "index.html" }, S.avatar ? h("img", { class: "bav", src: S.avatar, alt: "" }) : null, "VIBE", h("span", { class: "bolt" }, "⚡"), "SHOWCASE", h("span", { class: "tag" }, "JooEun's")),
      h("nav", { class: "nav", "aria-label": "주요 메뉴" }, link("gallery", "index.html", "갤러리"), link("agents", "agents.html", "에이전트 가이드")),
      h("button", { class: "btn", type: "button", title: "에이전트가 읽는 게시 안내문 보기", onclick: openGuide }, ">_ /llms.txt"))));
    document.body.append(h("footer", { class: "foot" }, h("div", { class: "wrap" },
      h("span", {}, "Built for agents. Read ", h("a", { href: "llms.txt" }, "/llms.txt"), " · ", h("a", { href: "projects.json" }, "/projects.json")),
      h("span", { class: "fme" }, S.avatar ? h("img", { src: S.avatar, alt: "" }) : null, (S.title || "") + " ⚡"))));
  }

  function thumb(p, withVideo) {
    const t = h("div", { class: "thumb", style: "background:var(--" + p.type + ")" });
    if (p.thumbnail) t.append(h("img", { src: p.thumbnail, alt: p.title + " 썸네일", loading: "lazy" }));
    else if (p.video && withVideo) t.append(h("video", { src: p.video + "#t=0.1", muted: "", playsinline: "", preload: "metadata" }));
    else t.append(h("span", { class: "ph" }, LABEL[p.type]));
    t.append(h("span", { class: "badge", style: "background:var(--" + p.type + ")" }, LABEL[p.type]));
    if (p.featured) t.append(h("span", { class: "pick" }, "★ PICK"));
    if (p.video) t.append(h("span", { class: "play", "aria-hidden": "true" }, "▶"));
    return t;
  }

  // ---- 메인 페이지 ----
  function home() {
    layout("gallery");
    document.title = S.title || "바이브 쇼케이스";
    $("#hero-title").textContent = "내가 만든 것들,\n한곳에서.";
    $("#hero-lead").append("AI 와 함께 만든 ", h("code", { class: "k" }, "웹 · 앱 · 게임 · 영상"), " 결과물을 한곳에 모아둔 나만의 갤러리입니다.");
    bindPrompt();
    const tools = new Set(P.flatMap((p) => p.tools || []));
    [[P.length, "결과물"], [P.filter((p) => p.video).length, "영상"], [P.filter((p) => p.deploy_url).length, "배포 사이트"], [tools.size, "사용한 도구"]]
      .forEach(([n, l]) => $("#stats").append(h("div", { class: "stat" }, h("span", {}, l), h("strong", {}, String(n)))));

    // 필터 상태는 주소(?type=web&q=검색어)에 남겨서 그대로 공유할 수 있게 합니다
    const qs = new URLSearchParams(location.search);
    let type = TYPES[qs.get("type")] ? qs.get("type") : "all";
    let q = (qs.get("q") || "").trim().toLowerCase();
    const search = $("#search");
    search.value = qs.get("q") || "";
    function sync() {
      const u = new URL(location.href);
      type === "all" ? u.searchParams.delete("type") : u.searchParams.set("type", type);
      q ? u.searchParams.set("q", search.value.trim()) : u.searchParams.delete("q");
      try { history.replaceState(null, "", u); } catch (_) {}
    }

    const grid = $("#grid");
    function draw() {
      grid.replaceChildren();
      const list = P.filter((p) => (type === "all" || p.type === type) &&
        (!q || [p.title, p.summary, p.description, (p.tools || []).join(" ")].join(" ").toLowerCase().includes(q)));
      if (!list.length) {
        grid.append(h("div", { class: "empty" }, P.length ? "검색 결과가 없어요." : "아직 올린 프로젝트가 없어요. 에이전트에게 \"쇼케이스에 프로젝트 추가해줘\" 라고 말해 보세요."));
        return;
      }
      list.forEach((p) => grid.append(h("a", { class: "card", href: "project.html#" + p.id }, thumb(p, true),
        h("div", { class: "cbody" },
          h("h3", {}, p.title),
          h("p", {}, p.summary || p.description || ""),
          h("div", { class: "by" }, isSample(p) ? h("span", { class: "sample" }, "SAMPLE") : null, h("span", {}, S.owner || ""),
            p.agent ? h("span", {}, "via " + p.agent) : null, h("span", { title: fmt(p.date) }, ago(p.date)))))));
    }
    const tabs = $("#tabs");
    const count = (k) => (k === "all" ? P.length : P.filter((p) => p.type === k).length);
    [["all", "전체"], ...Object.entries(TYPES)].forEach(([k, l]) => tabs.append(h("button", {
      class: "tab" + (k === type ? " on" : ""), type: "button", "aria-pressed": String(k === type),
      onclick: (e) => {
        type = k;
        tabs.querySelectorAll(".tab").forEach((t) => { t.classList.remove("on"); t.setAttribute("aria-pressed", "false"); });
        e.currentTarget.classList.add("on"); e.currentTarget.setAttribute("aria-pressed", "true");
        sync(); draw();
      }
    }, l, h("span", { class: "n" }, String(count(k))))));
    search.addEventListener("input", () => { q = search.value.trim().toLowerCase(); sync(); draw(); });
    draw();
  }

  // ---- 상세 페이지 ----
  function detail() {
    layout("gallery");
    const root = $("#detail");
    function draw() {
      const id = decodeURIComponent(location.hash.slice(1));
      const i = P.findIndex((p) => p.id === id), p = P[i];
      root.replaceChildren();
      if (!p) {
        document.title = "프로젝트를 찾을 수 없어요 — " + (S.title || "");
        root.append(h("div", { class: "empty", style: "margin:40px 0" }, h("p", {}, "프로젝트를 찾을 수 없어요."), h("a", { class: "btn lime", href: "index.html" }, "← 전체 목록으로")));
        return;
      }
      document.title = p.title + " — " + (S.owner || "") + " · " + (S.title || "");
      const meta = (n, v) => { let m = document.querySelector('meta[property="' + n + '"]'); if (!m) { m = h("meta", { property: n }); document.head.append(m); } m.setAttribute("content", v); };
      meta("og:title", p.title); meta("og:description", p.summary || ""); if (p.thumbnail) meta("og:image", p.thumbnail);

      // 미리보기: 데모 영상(또는 스크린샷) ↔ 배포 사이트 라이브 미리보기
      const modes = [];
      if (p.video) modes.push(["video", "데모 영상"]); else if (p.thumbnail) modes.push(["image", "스크린샷"]);
      if (p.deploy_url) modes.push(["live", "라이브 미리보기"]);
      const media = h("div", { class: "media" });
      const cap = h("p", { class: "cap" });
      function show(mode) {
        media.replaceChildren(); cap.textContent = "";
        if (mode === "video") {
          media.append(h("video", { src: p.video, controls: "", playsinline: "", preload: "metadata", poster: p.thumbnail || null }));
          cap.textContent = p.video.split("/").pop() + (p.agent ? " · recorded by " + p.agent : "");
        } else if (mode === "image") {
          media.append(h("img", { src: p.thumbnail, alt: p.title }));
        } else if (mode === "live") {
          media.append(h("iframe", { src: p.deploy_url, title: p.title + " 라이브 미리보기", loading: "lazy", allow: "fullscreen; autoplay; clipboard-write", referrerpolicy: "no-referrer" }));
          cap.textContent = "화면이 비어 보이면 오른쪽 '사이트 열어보기 ↗' 로 새 탭에서 여세요.";
        } else {
          media.append(h("div", { class: "ph", style: "background:var(--" + p.type + ")" }, LABEL[p.type]));
        }
      }
      const mtabs = modes.length > 1 ? h("div", { class: "mtabs", role: "tablist", "aria-label": "미리보기 방식" },
        modes.map(([m, l], k) => h("button", {
          class: "mtab" + (k === 0 ? " on" : ""), type: "button", role: "tab", "aria-selected": String(k === 0),
          onclick: (e) => {
            mtabs.querySelectorAll(".mtab").forEach((b) => { b.classList.remove("on"); b.setAttribute("aria-selected", "false"); });
            e.currentTarget.classList.add("on"); e.currentTarget.setAttribute("aria-selected", "true"); show(m);
          }
        }, l))) : h("span", { class: "dark-tag" }, modes[0] ? modes[0][1] : "미리보기");
      show(modes[0] ? modes[0][0] : "none");

      const left = h("div", {}, mtabs, media, cap,
        h("div", { class: "sec" }, h("h2", {}, "설명"), h("p", {}, p.description || p.summary || "")),
        (p.tools || []).length ? h("div", { class: "sec" }, h("h2", {}, "사용한 도구"),
          h("div", { class: "chips" }, p.tools.map((t) => h("a", { class: "chip", href: "index.html?q=" + encodeURIComponent(t) + "#gallery", title: t + " 로 만든 다른 결과물 보기" }, t)))) : null,
        h("div", { class: "pn" },
          P[i - 1] ? h("a", { class: "btn", href: "#" + P[i - 1].id }, "← " + P[i - 1].title) : h("span"),
          P[i + 1] ? h("a", { class: "btn", href: "#" + P[i + 1].id }, P[i + 1].title + " →") : h("span")));

      const share = h("button", { class: "btn block", type: "button", onclick: (e) => copyText(e.currentTarget, base + "/project.html#" + p.id, "링크 복사") }, "링크 복사");
      const side = h("aside", { class: "side" },
        h("div", { class: "box" },
          h("div", { class: "in" }, h("span", { class: "badge", style: "position:static;background:var(--" + p.type + ")" }, LABEL[p.type]),
            h("h1", {}, p.title),
            h("div", { class: "who" }, h("div", { class: "av" }, S.avatar ? h("img", { src: S.avatar, alt: (S.owner || "") + " 프로필" }) : (S.owner || "나").slice(0, 1)), h("div", {}, h("strong", {}, S.owner || ""), h("div", { style: "font-size:12px;color:var(--muted)" }, "개인")))),
          h("div", { class: "info" },
            h("div", {}, h("span", {}, "업로드"), h("span", {}, fmt(p.date))),
            p.updated && p.updated !== p.date ? h("div", {}, h("span", {}, "수정"), h("span", {}, fmt(p.updated))) : null,
            h("div", {}, h("span", {}, "에이전트"), h("span", {}, p.agent || "-")),
            h("div", {}, h("span", {}, "유형"), h("span", {}, TYPES[p.type]))),
          h("div", { class: "actions" },
            p.deploy_url ? h("a", { class: "btn lime block", href: p.deploy_url, target: "_blank", rel: "noopener" }, "사이트 열어보기 ↗") : null,
            p.repo_url ? h("a", { class: "btn block", href: p.repo_url, target: "_blank", rel: "noopener" }, "소스 코드 ↗") : null,
            p.video ? h("a", { class: "btn block", href: p.video, download: "" }, "영상 다운로드") : null,
            share)),
        h("div", { class: "edit" }, h("b", {}, "이 결과물을 수정하려면"),
          h("p", { class: "mono", style: "margin:0 0 8px;word-break:break-all" }, "node add-project.mjs --dir . --json payload.json  # id: " + p.id),
          "에이전트에게 \"쇼케이스 프로젝트 수정해줘\" 라고 말하세요. projects.js 의 같은 id 항목이 바뀝니다."));

      root.append(
        h("div", { class: "crumb" }, h("a", { href: "index.html" }, "갤러리"), " / ", h("a", { href: "index.html?type=" + p.type + "#gallery" }, TYPES[p.type]), " / " + p.title),
        h("div", { class: "detail" }, left, side));
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", draw);
    draw();
  }

  // ---- 에이전트 가이드 페이지 (내용은 agents.html 에 정적으로 있음) ----
  function agents() {
    layout("agents");
    bindPrompt();
  }

  const PAGES = { home, detail, agents };
  document.addEventListener("DOMContentLoaded", () => (PAGES[document.body.dataset.page] || home)());
})();
