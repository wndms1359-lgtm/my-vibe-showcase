#!/usr/bin/env node
// add-project.mjs — projects.js 에 프로젝트를 추가/수정/삭제하는 도우미 (Node 18+, 의존성 없음)
//
//  추가/수정: node add-project.mjs --dir <쇼케이스폴더> --json payload.json [--video 영상파일] [--thumb 이미지파일]
//  삭제     : node add-project.mjs --dir <쇼케이스폴더> --delete <id>
//  목록     : node add-project.mjs --dir <쇼케이스폴더> --list
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const a = {};
for (let i = 2; i < process.argv.length; i++) {
  const k = process.argv[i];
  if (k.startsWith("--")) { const n = process.argv[i + 1]; a[k.slice(2)] = n && !n.startsWith("--") ? (i++, n) : true; }
}
const fail = (m) => { console.error("❌ " + m); process.exit(1); };
const dir = path.resolve(a.dir || ".");
const file = path.join(dir, "projects.js");
if (!fs.existsSync(file)) fail("projects.js 를 찾을 수 없어요: " + dir);

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(file, "utf8"), ctx);
const SITE = ctx.window.SITE || {};
let P = ctx.window.PROJECTS || [];

const HEADER = `// projects.js — 프로젝트를 추가/수정/삭제할 때는 이 파일만 고칩니다.
// (add-project.mjs 가 자동으로 다시 써 주기도 합니다. 직접 고쳐도 됩니다.)
// id 는 영문 소문자·숫자·하이픈, 중복 금지. type: web | app | game | video | other

`;
const save = () => fs.writeFileSync(file, HEADER + "window.SITE = " + JSON.stringify(SITE, null, 2) + ";\n\nwindow.PROJECTS = " + JSON.stringify(P, null, 2) + ";\n");
const rmMedia = (rel) => { if (rel && rel.startsWith("media/")) { try { fs.unlinkSync(path.join(dir, rel)); } catch {} } };

if (a.list) { P.forEach((p) => console.log(`${p.id}\t${p.type}\t${p.title}`)); process.exit(0); }

if (a.delete) {
  const p = P.find((x) => x.id === a.delete);
  if (!p) fail("그런 id 가 없어요: " + a.delete);
  rmMedia(p.video); rmMedia(p.thumbnail);
  P = P.filter((x) => x.id !== a.delete); save();
  console.log("🗑  삭제했어요: " + a.delete); process.exit(0);
}

if (!a.json) fail("--json payload.json 이 필요해요.");
const p = JSON.parse(fs.readFileSync(a.json, "utf8"));
const TYPES = ["web", "app", "game", "video", "other"];
const errs = [];
if (!/^[a-z0-9][a-z0-9-]*$/.test(p.id || "")) errs.push("id 는 영문 소문자·숫자·하이픈만 쓸 수 있어요.");
if (!p.title || p.title.length > 80) errs.push("title 은 필수이고 80자 이하여야 해요.");
if (!TYPES.includes(p.type)) errs.push("type 은 " + TYPES.join(" | ") + " 중 하나여야 해요.");
if ((p.description || "").length > 3000) errs.push("description 은 3000자 이하여야 해요.");
if (errs.length) fail(errs.join("\n   "));

const copyMedia = (src, sub, id) => {
  if (!src) return null;
  const from = path.resolve(src);
  if (!fs.existsSync(from)) fail("파일이 없어요: " + src);
  const mb = fs.statSync(from).size / 1048576;
  if (mb > 50) fail(`${src} 가 ${mb.toFixed(1)}MB 예요. 50MB 이하로 줄여 주세요.`);
  if (mb > 20) console.warn(`⚠️  ${src} 가 ${mb.toFixed(1)}MB 예요. 20MB 이하를 권장해요(로딩 속도).`);
  fs.mkdirSync(path.join(dir, "media", sub), { recursive: true });
  const rel = `media/${sub}/${id}${path.extname(from).toLowerCase()}`;
  if (path.resolve(dir, rel) !== from) fs.copyFileSync(from, path.join(dir, rel));
  return rel;
};

const old = P.find((x) => x.id === p.id);
const entry = { date: new Date().toISOString().slice(0, 10), deploy_url: "", repo_url: "", video: "", thumbnail: "", tools: [], agent: "", featured: false, ...(old || {}), ...p };
const v = copyMedia(a.video, "videos", p.id), t = copyMedia(a.thumb, "images", p.id);
if (v) { if (old && old.video && old.video !== v) rmMedia(old.video); entry.video = v; }
if (t) { if (old && old.thumbnail && old.thumbnail !== t) rmMedia(old.thumbnail); entry.thumbnail = t; }
if (old) P = P.map((x) => (x.id === p.id ? entry : x));
else P = [entry, ...P.filter((x) => x.id !== "sample-project")];   // 첫 프로젝트를 올리면 샘플 카드는 자동으로 빠집니다
save();
console.log((old ? "✏️  수정했어요: " : "✅ 추가했어요: ") + p.id);
