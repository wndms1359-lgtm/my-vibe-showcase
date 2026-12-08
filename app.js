// app.js — 갤러리/상세 렌더링. 데이터는 projects.js 에서 읽습니다.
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
    copy.addEventListener("click", async () => { try { await navigator.clipboard.writeText(text); copy.textContent = "복사됨 ✓"; } catch (_) { copy.textContent = "직접 복사하세요"; } setTimeout(() => (copy.textContent = "전체 복사"), 1600); });
  }

  function layout(active) {
    const links = S.links || {};
    const hdr = h("header", { class: "hdr" }, h("div", { class: "wrap" },
      h("a", { class: "brand", href: "index.html" }, "VIBE", h("span", { class: "bolt" }, "⚡"), "SHOWCASE", h("span", { class: "tag" }, "MY")),
      h("nav", { class: "nav" }, h("a", { class: active === "gallery" ? "on" : "", href: "index.html" }, "갤러리"), h("a", { href: "index.html#how" }, "추가하는 법")),
      h("button", { class: "btn", type: "button", title: "에이전트가 읽는 게시 안내문 보기", onclick: openGuide }, "⚡ " + (S.owner || "") + " · llms.txt")));
    document.body.prepend(hdr);
    document.body.append(h("footer", { class: "foot" }, h("div", { class: "wrap" },
      h("span", {}, "Made with vibe coding ⚡ " + (S.owner || "")), h("span", {}, S.title || ""))));
  }

  function thumb(p, withVideo) {
    const t = h("div", { class: "thumb", style: "background:var(--" + p.type + ")" });
    if (p.thumbnail) t.append(h("img", { src: p.thumbnail, alt: p.title + " 썸네일", loading: "lazy" }));
    else if (p.video && withVideo) t.append(h("video", { src: p.video + "#t=0.1", muted: "", playsinline: "", preload: "metadata" }));
    else t.append(h("span", { class: "ph" }, LABEL[p.type]));
    t.append(h("span", { class: "badge", style: "background:var(--" + p.type + ")" }, LABEL[p.type]));
    if (p.video) t.append(h("span", { class: "play", "aria-hidden": "true" }, "▶"));
    return t;
  }

  // ---- 메인 페이지 ----
  function home() {
    layout("gallery");
    document.title = S.title || "바이브 쇼케이스";
    $("#hero-title").textContent = "내가 만든 것들,\n한곳에서.";
    $("#hero-lead").append("AI 와 함께 만든 ", h("code", { class: "k" }, "웹 · 앱 · 게임 · 영상"), " 결과물을 한곳에 모아둔 나만의 갤러리입니다.");
    const base = (S.url || location.origin).replace(/\/$/, "");
    const prompt = base + "/llms.txt 를 읽고 이 프로젝트를 내 바이브 코딩 쇼케이스에 올려줘";
    $("#prompt-text").textContent = "> " + prompt;
    $("#copy").addEventListener("click", async (e) => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText(prompt); b.textContent = "복사됨 ✓"; } catch (_) { b.textContent = "직접 복사하세요"; }
      setTimeout(() => (b.textContent = "복사"), 1600);
    });
    const tools = new Set(P.flatMap((p) => p.tools || []));
    [[P.length, "결과물"], [P.filter((p) => p.video).length, "영상"], [P.filter((p) => p.deploy_url).length, "배포 사이트"], [tools.size, "사용한 도구"]]
      .forEach(([n, l]) => $("#stats").append(h("div", { class: "stat" }, h("span", {}, l), h("strong", {}, String(n)))));

    let type = "all", q = "";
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
          h("div", { class: "by" }, isSample(p) ? h("span", { class: "sample" }, "SAMPLE") : null, h("span", {}, S.owner || ""), p.agent ? h("span", {}, "via " + p.agent) : null, h("span", {}, fmt(p.date)))))));
    }
    const tabs = $("#tabs");
    [["all", "전체"], ...Object.entries(TYPES)].forEach(([k, l]) => tabs.append(h("button", {
      class: "tab" + (k === "all" ? " on" : ""), type: "button",
      onclick: (e) => { type = k; tabs.querySelectorAll(".tab").forEach((t) => t.classList.remove("on")); e.currentTarget.classList.add("on"); draw(); }
    }, l)));
    $("#search").addEventListener("input", (e) => { q = e.target.value.trim().toLowerCase(); draw(); });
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
      document.title = p.title + " — " + (S.title || "");
      const meta = (n, v) => { let m = document.querySelector('meta[property="' + n + '"]'); if (!m) { m = h("meta", { property: n }); document.head.append(m); } m.setAttribute("content", v); };
      meta("og:title", p.title); meta("og:description", p.summary || ""); if (p.thumbnail) meta("og:image", p.thumbnail);

      const media = h("div", { class: "media" });
      if (p.video) media.append(h("video", { src: p.video, controls: "", playsinline: "", preload: "metadata", poster: p.thumbnail || null }));
      else if (p.thumbnail) media.append(h("img", { src: p.thumbnail, alt: p.title }));
      else media.append(h("div", { class: "ph", style: "background:var(--" + p.type + ")" }, LABEL[p.type]));

      const left = h("div", {},
        h("span", { class: "dark-tag" }, p.video ? "데모 영상" : "미리보기"), media,
        p.video ? h("p", { class: "cap" }, p.video.split("/").pop() + (p.agent ? " · recorded by " + p.agent : "")) : null,
        h("div", { class: "sec" }, h("h2", {}, "설명"), h("p", {}, p.description || p.summary || "")),
        (p.tools || []).length ? h("div", { class: "sec" }, h("h2", {}, "사용한 도구"), h("div", { class: "chips" }, p.tools.map((t) => h("span", { class: "chip" }, t)))) : null,
        h("div", { class: "pn" },
          P[i - 1] ? h("a", { class: "btn", href: "#" + P[i - 1].id }, "← " + P[i - 1].title) : h("span"),
          P[i + 1] ? h("a", { class: "btn", href: "#" + P[i + 1].id }, P[i + 1].title + " →") : h("span")));

      const side = h("aside", { class: "side" },
        h("div", { class: "box" },
          h("div", { class: "in" }, h("span", { class: "badge", style: "position:static;background:var(--" + p.type + ")" }, LABEL[p.type]),
            h("h1", {}, p.title),
            h("div", { class: "who" }, h("div", { class: "av" }, (S.owner || "나").slice(0, 1)), h("div", {}, h("strong", {}, S.owner || ""), h("div", { style: "font-size:12px;color:var(--muted)" }, "개인")))),
          h("div", { class: "info" },
            h("div", {}, h("span", {}, "업로드"), h("span", {}, fmt(p.date))),
            h("div", {}, h("span", {}, "에이전트"), h("span", {}, p.agent || "-")),
            h("div", {}, h("span", {}, "유형"), h("span", {}, TYPES[p.type]))),
          (p.deploy_url || p.repo_url || p.video) ? h("div", { class: "actions" },
            p.deploy_url ? h("a", { class: "btn lime block", href: p.deploy_url, target: "_blank", rel: "noopener" }, "사이트 열어보기 ↗") : null,
            p.repo_url ? h("a", { class: "btn block", href: p.repo_url, target: "_blank", rel: "noopener" }, "소스 코드 ↗") : null,
            p.video ? h("a", { class: "btn block", href: p.video, download: "" }, "영상 다운로드") : null) : null),
        h("div", { class: "edit" }, h("b", {}, "이 결과물을 수정하려면"), "에이전트에게 ", h("span", { class: "mono" }, "\"쇼케이스 프로젝트 수정해줘\""), " 라고 말하세요. projects.js 의 id ", h("span", { class: "mono" }, p.id), " 항목이 바뀝니다."));

      root.append(
        h("div", { class: "crumb" }, h("a", { href: "index.html" }, "갤러리"), " / ", h("a", { href: "index.html" }, TYPES[p.type]), " / " + p.title),
        h("div", { class: "detail" }, left, side));
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", draw);
    draw();
  }

  document.addEventListener("DOMContentLoaded", () => (document.body.dataset.page === "detail" ? detail() : home()));
})();
