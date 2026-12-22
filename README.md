# 🎮 Enjoy Together

만들어 둔 게임을 한 화면에서 골라 노는 게임 모음 페이지입니다. 카드를 누르면 그 게임으로 이동하고, 이 기기에서 연 횟수가 카드에 작게(`▶ N번`) 표시됩니다.

## 게임 추가하기
`games.json`에 항목을 하나 추가합니다.

```json
{
  "id": "my-game",
  "title": "새 게임",
  "desc": "한 줄 설명",
  "url": "https://kim-sangbum.github.io/my-game/",
  "image": "assets/cards/my-game.jpg",
  "icon": "assets/icons/my-game.svg",
  "age": "6세+",
  "status": "play"
}
```

- `status`: `play`(플레이 가능) · `soon`(준비 중) · `planned`(곧 나와요). `play`일 때만 `url`이 쓰입니다.
- 대표 이미지는 800×500 jpg, 아이콘은 정사각형 svg입니다. 이미지가 없으면 아이콘이 크게 나옵니다.
- 경로는 `/`로 시작하지 않는 상대 경로로 씁니다 (GitHub Pages `/game-enjoy-together/` 아래에서 열리기 때문).

## 접속 횟수
- 브라우저 `localStorage`의 `game-hub.plays.v1`에 게임별로 저장합니다. 기기마다 따로 세고, 외부로 보내지 않습니다.
- 포털에서 카드를 누를 때만 셉니다. 게임 주소로 바로 들어가면 세지 않습니다.

## 실행·확인
`games.json`을 fetch로 읽으므로 파일을 더블클릭(`file://`)하면 목록이 안 뜹니다. 정적 서버로 엽니다.

```bash
node ~/.claude/skills/dev-webgame-browser-test/scripts/tool.mjs serve . --base /game-enjoy-together/
# 완료 기준 자동 확인 (design/plan.md 5장)
node ~/.claude/skills/dev-webgame-browser-test/scripts/tool.mjs run tests/hub.mjs --site . --base /game-enjoy-together/ --out test-results/hub
```

## 배포
`main`에 push하면 `.github/workflows/pages.yml`이 `index.html`, `style.css`, `app.js`, `games.json`, `assets/`만 GitHub Pages에 올립니다.
