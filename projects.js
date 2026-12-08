// projects.js — 프로젝트를 추가/수정/삭제할 때는 이 파일만 고칩니다.
// 새 프로젝트는 아래 PROJECTS 목록 "맨 앞"에 복사해서 붙이세요. (id 는 영문 소문자·숫자·하이픈, 중복 금지)

window.SITE = {
  title: "박주은의 바이브 코딩 쇼케이스",
  owner: "박주은",
  tagline: "AI 와 함께 만든 것들을 한곳에 모아둔 나만의 갤러리입니다.",
  url: "https://my-vibe-showcase.vercel.app",                                 // 배포 후 내 사이트 주소 (예: https://park-juen.vercel.app) — 프롬프트 박스에 쓰입니다
  repo: "https://github.com/wndms1359-lgtm/my-vibe-showcase",                                // 쇼케이스의 GitHub 저장소 주소 (에이전트가 여기에 push 해서 게시합니다)
  links: { github: "", blog: "" }          // 없으면 빈 문자열
};

window.PROJECTS = [
  {
    id: "sample-project",
    type: "web",                            // web | app | game | video | other
    title: "샘플 프로젝트 (지우고 내 것으로 바꾸세요)",
    summary: "이 카드는 예시입니다. 내 프로젝트를 추가하면 이 자리를 채웁니다.",
    description: "여기에는 무엇을, 왜, 어떻게 만들었는지 3~5문장으로 적습니다. 에이전트에게 '쇼케이스에 프로젝트 추가해줘' 라고 말하면 이 항목을 만들어 줍니다.\n\n줄바꿈도 그대로 보입니다.",
    date: "2026-12-08",
    deploy_url: "",
    repo_url: "",
    video: "",
    thumbnail: "",
    tools: ["Claude Code", "HTML", "CSS"],
    agent: "Claude Code",
    featured: false
  }
];
