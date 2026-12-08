#!/usr/bin/env node
// add-project.mjs — projects.js 에 프로젝트를 추가/수정/삭제하는 도우미 (Node 18+, 의존성 없음)
//
//  추가/수정: node add-project.mjs --dir <쇼케이스폴더> --json payload.json [--video 영상파일] [--thumb 이미지파일]
//  삭제     : node add-project.mjs --dir <쇼케이스폴더> --delete <id>
//  목록     : node add-project.mjs --dir <쇼케이스폴더> --list
//  다시쓰기 : node add-project.mjs --dir <쇼케이스폴더> --rebuild   (projects.js 를 손으로 고친 뒤 projects.json 맞추기)
//
//  옵션
//   --dry-run          : 무엇이 바뀔지 보여주기만 하고 아무 파일도 바꾸지 않습니다 (사용자 최종 확인용)
//   --publish          : 저장한 뒤 git add → commit → push 까지 한 번에 합니다
//   --source <폴더>    : 원래 프로젝트 폴더에 .vibe-showcase.json 을 남기고 .gitignore 에 추가합니다
//                        (다음에 같은 프로젝트를 올릴 때 에이전트가 "수정"으로 알아챌 수 있게)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";

const a = {};
for (let i = 2; i < process.argv.length; i++) {
  const k = process.argv[i];
  if (k.startsWith("--")) { const n = process.argv[i + 1]; a[k.slice(2)] = n && !n.startsWith("--") ? (i++, n) : true; }
}
const fail = (m) => { console.error("❌ " + m); process.exit(1); };
const dir = path.resolve(a.dir || ".");
const file = path.join(dir, "projects.js");
if (!fs.existsSync(file)) fail("projects.js 를 찾을 수 없어요: " + dir);
const DRY = !!a["dry-run"];
const today = new Date().toISOString().slice(0, 10);

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(file, "utf8"), ctx);
const SITE = ctx.window.SITE || {};
let P = ctx.window.PROJECTS || [];
const siteUrl = String(SITE.url || "").replace(/\/$/, "");
const pageUrl = (id) => siteUrl + "/project.html#" + id;

const HEADER = `// projects.js — 프로젝트를 추가/수정/삭제할 때는 이 파일만 고칩니다.
// (add-project.mjs 가 자동으로 다시 써 주기도 합니다. 직접 고쳐도 됩니다.)
// id 는 영문 소문자·숫자·하이픈, 중복 금지. type: web | app | game | video | other

`;
// projects.js(사이트가 읽음) 와 projects.json(에이전트·외부 도구가 읽음) 을 함께 씁니다
const save = () => {
  fs.writeFileSync(file, HEADER + "window.SITE = " + JSON.stringify(SITE, null, 2) + ";\n\nwindow.PROJECTS = " + JSON.stringify(P, null, 2) + ";\n");
  fs.writeFileSync(path.join(dir, "projects.json"), JSON.stringify({ site: SITE, count: P.length, projects: P.map((p) => ({ ...p, page_url: pageUrl(p.id) })) }, null, 2) + "\n");
};
const rmMedia = (rel) => { if (rel && rel.startsWith("media/")) { try { fs.unlinkSync(path.join(dir, rel)); } catch {} } };

// 원래 프로젝트 폴더에 기록 남기기 / 지우기
const SRC = typeof a.source === "string" ? path.resolve(a.source) : null;
function writeSource(id) {
  if (!SRC) return;
  if (!fs.existsSync(SRC)) return console.warn("⚠️  --source 폴더가 없어서 기록을 건너뛰었어요: " + SRC);
  if (path.resolve(SRC) === dir) return;
  fs.writeFileSync(path.join(SRC, ".vibe-showcase.json"), JSON.stringify({ site: siteUrl, id, page_url: pageUrl(id), showcase_dir: dir, updated: today }, null, 2) + "\n");
  const gi = path.join(SRC, ".gitignore");
  const cur = fs.existsSync(gi) ? fs.readFileSync(gi, "utf8") : "";
  if (!cur.split(/\r?\n/).includes(".vibe-showcase.json")) fs.writeFileSync(gi, cur + (cur && !cur.endsWith("\n") ? "\n" : "") + ".vibe-showcase.json\n");
  console.log("📝 원래 프로젝트에 기록했어요: " + path.join(SRC, ".vibe-showcase.json"));
}
function removeSource() { if (SRC) { try { fs.unlinkSync(path.join(SRC, ".vibe-showcase.json")); } catch {} } }

function publish(msg) {
  if (!a.publish) return console.log("ℹ️  아직 사이트에는 안 올라갔어요. 올리려면: git add -A && git commit -m \"" + msg + "\" && git push  (또는 --publish)");
  const git = (...args) => execFileSync("git", args, { cwd: dir, stdio: "inherit" });
  try {
    git("add", "-A", "--", "projects.js", "projects.json", "media");
    git("commit", "-m", msg);
    git("push");
  } catch { fail("git commit/push 에 실패했어요. GitHub 로그인(gh auth login)과 네트워크를 확인해 주세요. 파일은 이미 저장돼 있어요."); }
  console.log("🚀 push 했어요. 1~2분 뒤 " + (siteUrl ? siteUrl + "/projects.json" : "사이트") + " 에서 확인하세요.");
}

if (a.list) { P.forEach((p) => console.log(`${p.id}\t${p.type}\t${p.date || ""}\t${p.title}`)); process.exit(0); }
// projects.js 를 손으로 고친 뒤 projects.json 을 다시 맞출 때
if (a.rebuild) { save(); console.log("🔁 projects.js / projects.json 을 다시 썼어요 (" + P.length + "개)"); publish("rebuild projects"); process.exit(0); }

if (a.delete) {
  const p = P.find((x) => x.id === a.delete);
  if (!p) fail("그런 id 가 없어요: " + a.delete);
  if (DRY) { console.log("🔎 [dry-run] 삭제 예정: " + p.id + " — " + p.title + (p.video ? "\n   영상: " + p.video : "") + (p.thumbnail ? "\n   썸네일: " + p.thumbnail : "")); process.exit(0); }
  rmMedia(p.video); rmMedia(p.thumbnail);
  P = P.filter((x) => x.id !== a.delete); save(); removeSource();
  console.log("🗑  삭제했어요: " + a.delete);
  publish("delete project: " + a.delete);
  process.exit(0);
}

if (!a.json) fail("--json payload.json 이 필요해요.");
const p = JSON.parse(fs.readFileSync(a.json, "utf8").replace(/^﻿/, ""));   // PowerShell 이 붙이는 BOM 제거
const TYPES = ["web", "app", "game", "video", "other"];
const old = P.find((x) => x.id === p.id);
const errs = [];
if (!/^[a-z0-9][a-z0-9-]*$/.test(p.id || "")) errs.push("id 는 영문 소문자·숫자·하이픈만 쓸 수 있어요.");
const merged = { ...(old || {}), ...p };
if (!merged.title || merged.title.length > 80) errs.push("title 은 필수이고 80자 이하여야 해요.");
if (!TYPES.includes(merged.type)) errs.push("type 은 " + TYPES.join(" | ") + " 중 하나여야 해요.");
if ((merged.description || "").length > 3000) errs.push("description 은 3000자 이하여야 해요.");
for (const k of ["deploy_url", "repo_url"]) if (merged[k] && !/^https?:\/\//.test(merged[k])) errs.push(k + " 는 http(s):// 로 시작해야 해요.");
if ((merged.summary || "").length > 60) console.warn("⚠️  summary 가 60자를 넘어요. 카드에서 잘릴 수 있어요.");
if (errs.length) fail(errs.join("\n   "));

const planMedia = (src, sub, id) => {
  if (!src) return null;
  const from = path.resolve(src);
  if (!fs.existsSync(from)) fail("파일이 없어요: " + src);
  const mb = fs.statSync(from).size / 1048576;
  if (mb > 50) fail(`${src} 가 ${mb.toFixed(1)}MB 예요. 50MB 이하로 줄여 주세요.`);
  if (mb > 20) console.warn(`⚠️  ${src} 가 ${mb.toFixed(1)}MB 예요. 20MB 이하를 권장해요(로딩 속도).`);
  return { from, rel: `media/${sub}/${id}${path.extname(from).toLowerCase()}`, sub, mb };
};
const v = planMedia(a.video, "videos", p.id), t = planMedia(a.thumb, "images", p.id);

const entry = { date: today, deploy_url: "", repo_url: "", video: "", thumbnail: "", tools: [], agent: "", featured: false, ...merged };
if (old) entry.updated = today;
if (v) entry.video = v.rel;
if (t) entry.thumbnail = t.rel;

if (DRY) {
  console.log("🔎 [dry-run] " + (old ? "수정" : "추가") + " 예정 — 아무 파일도 바꾸지 않았어요.\n");
  console.log(JSON.stringify(entry, null, 2));
  if (v) console.log(`\n   영상   : ${v.from} → ${v.rel} (${v.mb.toFixed(1)}MB)`);
  if (t) console.log(`   썸네일 : ${t.from} → ${t.rel} (${t.mb.toFixed(1)}MB)`);
  if (siteUrl) console.log("\n   게시 주소: " + pageUrl(p.id));
  process.exit(0);
}

for (const m of [v, t]) {
  if (!m) continue;
  fs.mkdirSync(path.join(dir, "media", m.sub), { recursive: true });
  if (path.resolve(dir, m.rel) !== m.from) fs.copyFileSync(m.from, path.join(dir, m.rel));
}
if (v && old && old.video && old.video !== v.rel) rmMedia(old.video);
if (t && old && old.thumbnail && old.thumbnail !== t.rel) rmMedia(old.thumbnail);
if (old) P = P.map((x) => (x.id === p.id ? entry : x));
else P = [entry, ...P.filter((x) => x.id !== "sample-project")];   // 첫 프로젝트를 올리면 샘플 카드는 자동으로 빠집니다
save();
writeSource(p.id);
console.log((old ? "✏️  수정했어요: " : "✅ 추가했어요: ") + p.id + (siteUrl ? "  → " + pageUrl(p.id) : ""));
publish((old ? "update project: " : "add project: ") + p.id);
