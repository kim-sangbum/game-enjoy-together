# 게임 모음 포털 (game-hub) 기획

아이가 한 화면에서 게임을 골라 바로 들어가는 정적 웹 페이지. GitHub Pages(`/game-enjoy-together/`)에 올린다.

## 1. 코어 루프
카드 보기 → 카드 누르기(클릭/터치) → 그 기기의 횟수 +1 저장 → 게임 주소로 이동 → (뒤로 가기) 포털에 늘어난 횟수 표시

## 2. 상태
| 상태 | 설명 | 전환 |
|---|---|---|
| `LOADING` | `games.json` 읽는 중 | 성공 → `READY`, 실패 → `ERROR` |
| `READY` | 카드 목록 표시 | 플레이 카드 누름 → 횟수 +1 후 이동 |
| `ERROR` | "게임 목록을 불러오지 못했어요" + 다시 시도 버튼 | 다시 시도 → `LOADING` |

- 뒤로 가기로 돌아오면(`pageshow`, 브라우저 캐시 포함) 저장된 횟수로 카드를 다시 그린다.
- 초기화되는 값: 없음. 횟수는 지우지 않는 한 계속 쌓인다.

## 3. 데이터·표시 스펙
**`games.json`** (게임 추가 = 배열에 한 항목 추가)

| 필드 | 뜻 |
|---|---|
| `id` | 영문 고유 이름. 횟수 저장 열쇠 |
| `title`, `desc` | 제목, 한 줄 설명 (한국어) |
| `url` | 게임 주소 (`status: "play"`일 때만) |
| `image`, `icon` | 대표 이미지(800×500 jpg), 아이콘(svg) |
| `age` | 대상 나이 표시 (예: `"7세+"`) |
| `status` | `play`(플레이 가능) · `soon`(준비 중) · `planned`(곧 나와요) |

**횟수**: `localStorage` 열쇠 `game-hub.plays.v1` = `{ "<id>": 횟수 }`. 기기마다 따로 센다. 외부로 보내지 않는다.

| 요소 | 스펙 |
|---|---|
| 카드 | 둥근 모서리 24px, 대표 이미지 16:10, 아이콘 64px, 제목 22px 이상 |
| 배치 | 화면 폭에 따라 1~3열. 390px 폭에서 1열, 가로 스크롤 없음 |
| 누르는 영역 | 카드 전체 (최소 높이 48px 이상) |
| 횟수 표시 | 카드 오른쪽 아래 작은 배지 `▶ N번`. 0번이면 숨김. `play` 카드만 |
| 준비 중 카드 | 흐리게 + 띠(`준비 중` / `곧 나와요`). 눌러도 이동·횟수 없음 |

입력: PC는 마우스 클릭·키보드(Tab으로 이동, Enter로 실행). 휴대폰·태블릿은 터치.

## 4. 처음 게임 목록
| id | 제목 | 상태 | 주소 |
|---|---|---|---|
| `chess` | 체스 | play | https://kim-sangbum.github.io/game-chess-maker/ |
| `hidden-pictures` | 틀린그림찾기 | play | https://kim-sangbum.github.io/game-hidden-pictures/ |
| `teenieping-runner` | 티니핑 러너 | play | https://kim-sangbum.github.io/game-teenieping-runner/ (배포 설정 추가 필요) |
| `honeybible-rpg` | 허니바이블 RPG | play | https://honeybible-rpg.step2kse.workers.dev/?v=3 (외부 사이트) |
| `clock` | 시계 맞추기 | play | https://kim-sangbum.github.io/enjoy-together-clock/ |
| `school` | 두근두근 1학년 | play | https://kim-sangbum.github.io/game-school/ |
| `number-blocks` | 넘버 블록 | planned | — |

## 5. 완료 기준
- [ ] 페이지를 열면 콘솔 오류·실패 요청 0개로 카드 7개가 보인다.
- [ ] `play` 카드 6개는 각각 표의 주소로 연결된다.
- [ ] `play` 카드를 누르면 그 게임의 횟수가 1 오르고, 새로고침해도 유지된다.
- [ ] 0번인 게임은 횟수 배지가 보이지 않고, 1번 이상이면 `▶ N번`이 보인다.
- [ ] `soon`/`planned` 카드는 눌러도 이동하지 않고 횟수도 바뀌지 않는다.
- [ ] 390×844(휴대폰)에서 가로 스크롤이 없고 카드가 1열로 보인다.
- [ ] `/game-enjoy-together/` 하위 경로로 열어도 이미지·아이콘이 모두 뜬다 (경로는 모두 상대 경로).
- [ ] 키보드 Tab으로 플레이 카드에 이동해 Enter로 열 수 있다.
