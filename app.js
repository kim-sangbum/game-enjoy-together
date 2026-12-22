// Enjoy Together: games.json을 읽어 게임 카드를 그리고, 카드를 누른 횟수를 이 기기에 저장한다.
(function () {
  'use strict';

  var PLAYS_KEY = 'game-hub.plays.v1';
  var BADGE_TEXT = { soon: '준비 중', planned: '곧 나와요' };

  var listEl = document.getElementById('games');
  var statusEl = document.getElementById('status');
  var games = [];

  // ---- 횟수 저장 (localStorage). 저장이 막힌 브라우저에서도 게임 이동은 되게 한다.
  function readPlays() {
    try {
      var data = JSON.parse(localStorage.getItem(PLAYS_KEY) || '{}');
      return data && typeof data === 'object' ? data : {};
    } catch (e) {
      return {};
    }
  }

  function addPlay(id) {
    var plays = readPlays();
    plays[id] = (Number(plays[id]) || 0) + 1;
    try {
      localStorage.setItem(PLAYS_KEY, JSON.stringify(plays));
    } catch (e) { /* 저장 공간이 막혀 있으면 세지 않고 넘어간다 */ }
  }

  // ---- 화면 그리기
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function makeCard(g, plays) {
    var playable = g.status === 'play' && g.url;
    var li = el('li', 'item');
    var card = el(playable ? 'a' : 'div', 'card' + (playable ? '' : ' card--off'));
    card.dataset.id = g.id;

    if (playable) {
      card.href = g.url;
      card.setAttribute('aria-label', g.title + ' 하기');
      card.addEventListener('click', function () { addPlay(g.id); });
    } else {
      card.setAttribute('aria-disabled', 'true');
    }

    var media = el('div', 'media');
    if (g.image) {
      var img = el('img', 'shot');
      img.src = g.image;
      img.alt = '';
      img.loading = 'lazy';
      img.width = 800;
      img.height = 500;
      media.appendChild(img);
    } else {
      // 대표 이미지가 아직 없으면 아이콘을 크게 보여 준다
      media.classList.add('media--empty');
      var big = el('img', 'media-icon');
      big.src = g.icon;
      big.alt = '';
      media.appendChild(big);
    }
    if (!playable) media.appendChild(el('span', 'ribbon', BADGE_TEXT[g.status] || '준비 중'));
    card.appendChild(media);

    var body = el('div', 'body');
    var icon = el('img', 'icon');
    icon.src = g.icon;
    icon.alt = '';
    icon.width = 64;
    icon.height = 64;
    body.appendChild(icon);

    var text = el('div', 'text');
    text.appendChild(el('h2', 'title', g.title));
    text.appendChild(el('p', 'desc', g.desc || ''));
    body.appendChild(text);
    card.appendChild(body);

    var foot = el('div', 'meta');
    if (g.age) foot.appendChild(el('span', 'age', g.age));
    var n = Number(plays[g.id]) || 0;
    if (playable && n > 0) {
      var count = el('span', 'count', '▶ ' + n + '번');
      count.setAttribute('aria-label', n + '번 했어요');
      foot.appendChild(count);
    }
    card.appendChild(foot);

    li.appendChild(card);
    return li;
  }

  function render() {
    var plays = readPlays();
    listEl.textContent = '';
    games.forEach(function (g) { listEl.appendChild(makeCard(g, plays)); });
  }

  function showError() {
    statusEl.hidden = false;
    statusEl.textContent = '게임 목록을 불러오지 못했어요. ';
    var retry = el('button', 'retry', '다시 시도');
    retry.type = 'button';
    retry.addEventListener('click', load);
    statusEl.appendChild(retry);
  }

  function load() {
    statusEl.hidden = false;
    statusEl.textContent = '게임 목록을 불러오는 중…';
    fetch('games.json', { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        games = Array.isArray(data) ? data : [];
        statusEl.hidden = true;
        render();
      })
      .catch(function (err) {
        console.warn('games.json 읽기 실패:', err);
        showError();
      });
  }

  // 게임에서 뒤로 가기로 돌아왔을 때(브라우저 캐시 포함) 늘어난 횟수를 다시 그린다.
  window.addEventListener('pageshow', function (e) {
    if (e.persisted && games.length) render();
  });

  load();
})();
