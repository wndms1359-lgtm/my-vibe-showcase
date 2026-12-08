// projects.js — 프로젝트를 추가/수정/삭제할 때는 이 파일만 고칩니다.
// (add-project.mjs 가 자동으로 다시 써 주기도 합니다. 직접 고쳐도 됩니다.)
// id 는 영문 소문자·숫자·하이픈, 중복 금지. type: web | app | game | video | other

window.SITE = {
  "title": "박주은의 바이브 코딩 쇼케이스",
  "owner": "박주은",
  "tagline": "AI 와 함께 만든 것들을 한곳에 모아둔 나만의 갤러리입니다.",
  "url": "https://my-vibe-showcase.vercel.app",
  "repo": "https://github.com/wndms1359-lgtm/my-vibe-showcase",
  "links": {
    "github": "",
    "blog": ""
  }
};

window.PROJECTS = [
  {
    "date": "2026-12-08",
    "deploy_url": "https://waggles-game.vercel.app",
    "repo_url": "",
    "video": "media/videos/waggles.webm",
    "thumbnail": "media/images/waggles.png",
    "tools": [
      "HTML",
      "CSS",
      "JavaScript",
      "Google Flow",
      "Vercel",
      "Neon",
      "Claude Code"
    ],
    "agent": "Claude Code",
    "featured": false,
    "id": "waggles",
    "type": "game",
    "title": "WAGGLES 와글즈 - 60초 동물 3매치 퍼즐",
    "summary": "귀여운 동물을 맞춰 터뜨리는 60초 퍼즐, 랭킹으로 친구와 경쟁!",
    "description": "펭귄·토끼·거북이·원숭이·돼지·병아리 중 같은 동물 3마리 이상을 맞춰 터뜨리는 60초 3매치 퍼즐 게임이에요. 캐릭터와 아이템, 동화 마을 배경은 Google Flow로 직접 그린 이미지를 썼고, 줄 폭탄·꼬마 다이너마이트·폭탄·레인보우 아이템과 콤보·FEVER·수집 미션으로 박진감을 더했어요.\n\n플레이를 가리지 않도록 알림은 게임판 테두리로 옮기고, FEVER와 미션 완료는 글자 대신 배경색·불꽃 테두리·색종이 효과로 느낄 수 있게 다듬었어요. 이번 주·역대 랭킹판과 카톡 점수 자랑하기 버튼을 넣어 학원 친구들과 점수 경쟁을 할 수 있어요.\n\nClaude Code와 대화하며 HTML·CSS·JavaScript로 만들고, Vercel에 배포했어요."
  }
];
