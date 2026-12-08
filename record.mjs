// tools/record.mjs — 데모 영상과 썸네일을 자동으로 녹화합니다 (Playwright)
// 사용: node tools/record.mjs <주소 또는 index.html 경로> <프로젝트id>
// 결과: tools/out/<id>.webm, tools/out/<id>.png
import { chromium } from "playwright";
import { renameSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolve, join } from "node:path";

const arg = process.argv[2] ?? "http://localhost:3000";
const id = process.argv[3] ?? "demo";
const url = /^https?:|^file:/.test(arg) ? arg : pathToFileURL(resolve(arg)).href;
const out = join(fileURLToPath(new URL(".", import.meta.url)), "out");
mkdirSync(out, { recursive: true });
const size = { width: 1280, height: 720 };   // 모바일 앱(Expo 웹)은 { width: 390, height: 844 } + isMobile: true

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: size, recordVideo: { dir: out, size } });
const page = await context.newPage();
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(1500);

// ▼ 이 줄부터 에이전트가 프로젝트에 맞게 "실제로 사용하는 장면"을 직접 써 넣으세요 (예시는 지우고 바꾸기)
// 웹앱:  await page.getByRole("button", { name: "시작" }).click();
//        await page.getByPlaceholder("검색").fill("변전소"); await page.keyboard.press("Enter");
// 게임:  시작 버튼을 누르고 실제로 플레이 — 게임 상태(좌표·점수)를 page.evaluate 로 읽어 목표 쪽으로 키를 누르거나,
//        최소한 일정 패턴으로 계속 눌러 움직임이 보이게 하세요.
//        for (let i = 0; i < 40; i++) { await page.keyboard.press(["ArrowRight","ArrowUp","ArrowRight","ArrowDown"][i % 4]); await page.waitForTimeout(250); }
// 긴 페이지: for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 500); await page.waitForTimeout(1200); }

await page.screenshot({ path: join(out, id + ".png") });   // 썸네일: 가장 볼만한 순간에
await page.waitForTimeout(1500);
const video = page.video();
await context.close();
await browser.close();
const target = join(out, id + ".webm");
if (existsSync(target)) renameSync(target, join(out, id + "-old.webm"));
renameSync(await video.path(), target);
console.log("saved:", target, "and", join(out, id + ".png"));
