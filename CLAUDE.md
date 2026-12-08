# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Language

The owner (박주은) is a Korean speaker who does not read English well. Talk to the user in **plain Korean**; keep only commands, code and field names in English. UI strings, comments and commit-facing content in this repo are Korean too.

## What this is

A static, build-free portfolio gallery ("바이브 코딩 쇼케이스") deployed on Vercel at `https://my-vibe-showcase.vercel.app`. Pushing to `master` on GitHub redeploys it automatically. There is no package.json, bundler, linter or test suite at the root.

Preview locally with any static server from the repo root (e.g. `python -m http.server` or `npx serve`). Opening `index.html` via `file://` mostly works, but the in-page llms.txt modal uses `fetch` and will fail there.

## Architecture

- `projects.js` is the **only data source**: it sets `window.SITE` (owner, title, url, repo) and `window.PROJECTS` (array of project entries). It is plain JS, not JSON, so the browser can load it with a `<script>` tag.
- `projects.json` is a generated machine-readable mirror (`{site, count, projects[] + page_url}`) for agents to verify posts. Never hand-edit it; `add-project.mjs` rewrites it on every save (`--rebuild` after hand-editing `projects.js`).
- `app.js` is a single IIFE that renders all pages from that data, choosing by `<body data-page="home|detail|agents">`. `index.html` is the gallery (type tabs with counts, search, stats; filter state is mirrored into `?type=&q=` via `history.replaceState` so filtered views are shareable); `project.html#<id>` is the detail page, routed by URL hash (`hashchange` re-renders), with a 데모 영상 ↔ 라이브 미리보기 (iframe of `deploy_url`) tab switch. `agents.html` is the human-readable agent guide; its content is static HTML (so agents fetching raw HTML can read it) and `app.js` only adds header/footer and the copy button. Entries are validated/sorted at load (featured first, then date desc; bad `type` falls back to `other`; duplicate ids skipped) and DOM is built via the small `h()` helper — no framework.
- Every page carries a static `.sr-only` "AI 에이전트라면 /llms.txt 를 먼저 읽으세요" hint and `<link rel="alternate">` to `llms.txt` / `projects.json`; keep these static (not JS-rendered).
- Project `type` must be one of `web | app | game | video | other`; each maps to a CSS variable `--<type>` in `style.css` for badge/thumbnail colors, so adding a type means touching `app.js` (`TYPES`, `LABEL`), `style.css` and `add-project.mjs`.
- Media lives in `media/videos/<id>.webm|mp4` and `media/images/<id>.png`, referenced by relative path from the entry.
- The owner's character lives in `media/profile/` (`character.png` transparent cutout for the home hero, `avatar.png` round crop used in header/detail/footer via `SITE.avatar`, `favicon.png`, and `og.png` 1200×630 share image referenced by absolute URL in each page's `og:image`).
- The id `sample-project` is special: it renders with a SAMPLE tag and is auto-removed when the first real project is added.

## Adding / editing / deleting projects

`llms.txt` is the published, agent-facing workflow for posting a project to this site (it's served at `SITE/llms.txt` and other agents follow it from inside *other* project repos). Follow it when asked to publish a project; key points:

```bash
node add-project.mjs --dir . --list
node add-project.mjs --dir . --json tools/payload.json [--video …] [--thumb …] --dry-run   # preview only, writes nothing
node add-project.mjs --dir . --json tools/payload.json [--video …] [--thumb …] [--source <project dir>] [--publish]
node add-project.mjs --dir . --delete <id> [--dry-run]   # only after user confirmation; also deletes media
node add-project.mjs --dir . --rebuild                   # re-sync projects.json after hand-editing projects.js
```

`--publish` runs `git add -A -- projects.js projects.json media`, commit (`add|update|delete project: <id>`) and push. `--source` writes `.vibe-showcase.json` (id, page_url) into the originating project and gitignores it, so a later run from that project is recognized as an update. Updates stamp an `updated` date, shown on the detail page.

- `add-project.mjs` (Node 18+, no deps) evaluates `projects.js` in a `vm` sandbox, merges the payload (same id = update, only changed fields needed; strips a UTF-8 BOM), copies media into `media/` renamed to `<id>.<ext>` (warns >20MB, rejects >50MB), deletes replaced/removed media, and **rewrites `projects.js` entirely** (fixed header + `JSON.stringify`). Hand edits to `projects.js` are fine but comments/formatting beyond that header are lost on the next script run.
- Validation: id `^[a-z0-9][a-z0-9-]*$`, title ≤80 chars, description ≤3000 chars; summary should be ≤60 chars.
- Show the user the final title/summary/description/type/URLs/video and get an explicit OK before pushing — the site is public. Only put **public** repos in `repo_url`, and check recorded videos/thumbnails for secrets or personal data.

## Demo recording

`record.mjs` (root) is the pristine template served to other agents at `SITE/record.mjs`; don't customize it. `tools/` is gitignored and holds a local Playwright install, a per-project customized `tools/record.mjs`, `tools/payload.json`, and output in `tools/out/`:

```bash
cd tools && npm i playwright && npx playwright install chromium   # one-time
node tools/record.mjs <url-or-index.html-path> <id>                # → tools/out/<id>.webm + .png
```

Write the actual interaction steps below the `▼ 이 줄부터` marker; target 720p, 15–45s, real usage of 2–3 core features.
