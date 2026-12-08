// projects.js — 프로젝트를 추가/수정/삭제할 때는 이 파일만 고칩니다.
// (add-project.mjs 가 자동으로 다시 써 주기도 합니다. 직접 고쳐도 됩니다.)
// id 는 영문 소문자·숫자·하이픈, 중복 금지. type: web | app | game | video | other

window.SITE = {
  "title": "박주은의 바이브 코딩 쇼케이스",
  "owner": "박주은",
  "tagline": "AI 와 함께 만든 것들을 한곳에 모아둔 나만의 갤러리입니다.",
  "url": "https://my-vibe-showcase.vercel.app",
  "repo": "https://github.com/wndms1359-lgtm/my-vibe-showcase",
  "avatar": "media/profile/avatar.png",
  "character": "media/profile/character.png",
  "links": {
    "github": "",
    "blog": ""
  }
};

window.PROJECTS = [
  {
    "date": "2026-12-08",
    "deploy_url": "https://wndms1359-lgtm.github.io/portfolio/",
    "repo_url": "",
    "video": "media/videos/ai-portfolio.mp4",
    "thumbnail": "media/images/ai-portfolio.png",
    "tools": [
      "Claude Code",
      "Manim",
      "Google Flow",
      "Playwright",
      "Python (PyAV)",
      "HTML/CSS/JS"
    ],
    "agent": "Claude Code",
    "featured": false,
    "id": "ai-portfolio",
    "type": "web",
    "title": "애니메이션으로 보여주는 취업 포트폴리오",
    "summary": "경험 4개를 manim 애니메이션과 실제 시연 영상으로 풀어낸 포트폴리오",
    "description": "지난 자기소개서를 AI에게 학습시켜 제 경험과 글쓰기 스타일(두괄식, 숫자, 한 줄 배운 점)을 그대로 살린 웹 포트폴리오입니다. 프로젝트마다 상황·문제·행동·결과(STAR) 순서로 정리하고, 핵심 장면은 Python 애니메이션 라이브러리 manim으로 직접 그린 애니메이션 13개로 보여줍니다. 졸업작품 뱀 로봇은 PPT 속 실제 시연 영상을 잘라 넣었고, 팀 웹서비스 LocalHub는 Playwright로 실제 조작 장면을 녹화해 넣었습니다. 대표 이미지는 Google Flow로 만들었고, 사진과 영상을 모두 HTML 한 파일에 담아 어디서 열어도 깨지지 않게 했습니다. 공개용 버전에서는 증명사진·고등학교 정보를 빼고 날짜를 연.월까지만 남겼으며, 시연 영상 속 인물 사진은 흐리게 처리했습니다.",
    "updated": "2026-12-08"
  },
  {
    "date": "2026-12-08",
    "deploy_url": "https://jasoseo-gyojeongji.vercel.app",
    "repo_url": "",
    "video": "media/videos/jasoseo-gyojeongji.webm",
    "thumbnail": "media/images/jasoseo-gyojeongji.png",
    "tools": [
      "HTML",
      "CSS",
      "JavaScript",
      "Claude Code"
    ],
    "agent": "Claude Code",
    "featured": false,
    "id": "jasoseo-gyojeongji",
    "type": "web",
    "title": "자소서 교정지 — 기존 자소서로 경험 카드를 만들고, 초안부터 교정까지",
    "summary": "기존 자소서를 STAR 경험 카드로 정리하고, 초안 작성·교정까지 돕는 웹앱",
    "description": "예전에 쓴 자기소개서를 붙여 넣으면 STAR 기법(상황·과제·행동·결과)에 맞춘 경험 카드 초안으로 정리해 주는 웹앱이에요. STAR 기법으로 경험 카드를 만들어 두면 새 문항에 맞는 경험을 추천하고, 고른 경험으로 문항 유형(지원동기·실패·협업·장단점 등)에 맞춘 초안을 써 줘요.\n\n원고지에 직접 쓰면서 어미 반복, '그' 반복, 상투 표현, 긴 문장, 카드와 다른 숫자 같은 고칠 곳이 바로 표시되고, 표시를 누르면 그 자리에 고친 문장 선택지 3개가 떠서 골라 바꿀 수 있어요.\n\n서버 없이 HTML·CSS·JavaScript만으로 Claude Code와 함께 만들었고, 쓴 글은 브라우저에만 저장되어 외부로 나가지 않아요. 영상은 예시 데이터로 시연했어요.",
    "updated": "2026-12-08"
  },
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
