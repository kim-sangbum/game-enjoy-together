// 포털 완료 기준 확인 (design/plan.md 5장)
// 실행: node <skill>/scripts/tool.mjs run tests/hub.mjs --site . --base /game-enjoy-together/ --out test-results/hub
const PLAY = ['chess', 'hidden-pictures', 'teenieping-runner', 'honeybible-rpg', 'clock', 'school'];
const OFF = ['number-blocks'];

export default async (t) => {
  // 외부 게임 주소로 실제 이동하지 않도록, 클릭 시 이동만 막고 횟수 저장은 그대로 둔다.
  const stopNav = `document.querySelectorAll('a.card').forEach(a => a.addEventListener('click', e => e.preventDefault()))`;

  await t.setDevice('desktop');
  await t.goto();
  await t.waitForSelector('.card');
  await t.js(`localStorage.removeItem('game-hub.plays.v1')`);
  await t.reload();
  await t.waitForSelector('.card');

  t.check('카드 7개', (await t.js(`document.querySelectorAll('.card').length`)) === 7);
  const urls = await t.js(`Object.fromEntries([...document.querySelectorAll('a.card')].map(a => [a.dataset.id, a.href]))`);
  t.check('플레이 카드 주소', urls.chess === 'https://kim-sangbum.github.io/game-chess-maker/'
    && urls['hidden-pictures'] === 'https://kim-sangbum.github.io/game-hidden-pictures/'
    && urls['teenieping-runner'] === 'https://kim-sangbum.github.io/game-teenieping-runner/'
    && urls['honeybible-rpg'] === 'https://honeybible-rpg.step2kse.workers.dev/?v=3'
    && urls.clock === 'https://kim-sangbum.github.io/enjoy-together-clock/'
    && urls.school === 'https://kim-sangbum.github.io/game-school/');
  t.check('처음엔 횟수 배지 없음', (await t.js(`document.querySelectorAll('.count').length`)) === 0);
  // 실제 주소에서는 그림 내려받기에 시간이 걸리므로 다 받을 때까지 기다린 뒤 확인한다
  await t.waitFor(`[...document.images].every(i => i.complete)`, { timeout: 15000 }).catch(() => {});
  t.check('이미지·아이콘 모두 로드', await t.js(`[...document.images].every(i => i.complete && i.naturalWidth > 0)`));
  await t.shot('home', '처음 화면');

  // 체스 2번, 러너 1번 누르기
  await t.js(stopNav);
  await t.click('a.card[data-id="chess"]');
  await t.click('a.card[data-id="chess"]');
  await t.click('a.card[data-id="teenieping-runner"]');
  // 준비 중 카드 누르기 → 변화 없음
  for (const id of OFF) await t.click(`.card[data-id="${id}"]`);
  const plays = await t.js(`JSON.parse(localStorage.getItem('game-hub.plays.v1') || '{}')`);
  t.check('누른 횟수 저장', plays.chess === 2 && plays['teenieping-runner'] === 1 && !plays['hidden-pictures']);
  t.check('준비 중 카드는 횟수 없음', OFF.every(id => !plays[id]));
  t.check('준비 중 카드는 링크 아님', (await t.js(`document.querySelectorAll('.card--off[href]').length`)) === 0);

  await t.reload();
  await t.waitForSelector('.card');
  t.check('새로고침 후 체스 ▶ 2번', (await t.text('.card[data-id="chess"] .count')) === '▶ 2번');
  t.check('새로고침 후 러너 ▶ 1번', (await t.text('.card[data-id="teenieping-runner"] .count')) === '▶ 1번');
  t.check('안 한 게임은 배지 없음', !(await t.js(`!!document.querySelector('.card[data-id="hidden-pictures"] .count')`)));
  await t.shot('counted', '횟수 표시');

  // 키보드: Tab으로 첫 플레이 카드에 이동 → Enter
  await t.js(stopNav);
  await t.key('Tab');
  t.check('Tab → 첫 카드', (await t.js(`document.activeElement.dataset.id`)) === PLAY[0]);
  await t.key('Enter');
  t.check('Enter로 열기(횟수 +1)', (await t.js(`JSON.parse(localStorage.getItem('game-hub.plays.v1')).chess`)) === 3);

  // 휴대폰
  await t.setDevice('phone');
  await t.reload();
  await t.waitForSelector('.card');
  t.check('휴대폰 가로 스크롤 없음', await t.js(`document.documentElement.scrollWidth <= window.innerWidth`));
  t.check('휴대폰 1열', await t.js(`new Set([...document.querySelectorAll('.card')].map(c => c.getBoundingClientRect().left)).size === 1`));
  await t.shot('phone', '휴대폰', { fullPage: true });
};
