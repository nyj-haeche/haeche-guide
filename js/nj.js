/* js/nj.js */
/*
 * 남양주 현장 사례로 살펴보기(유형 안내 안의 보조 화면)
 * - 글자와 그림 구성: data/nj-cases.js
 * - 그림은 기존 유형 안내와 같은 도식(HC.restoration.svg)으로 그립니다. 살펴볼 부위는 그림을 누르거나 아래 글자 단추로 고릅니다.
 * - 이 화면은 위반 여부를 판단하지 않습니다.
 */
(function () {
  'use strict';
  window.HC = window.HC || {};
  var D = HC.njData, e = function (s) { return HC.ui.esc(s); };
  function caseOf(id) { return D.cases.filter(function (c) { return c.id === id; })[0]; }
  function catOf(id) { return D.categories.filter(function (c) { return c.id === id; })[0]; }
  var MODE = { before: 'before', changed: 'now', restored: 'after' };
  /** 기존 유형 안내의 도식 그리기(HC.restoration.svg)에 넘길 그림 정보로 바꿉니다. */
  function scene(c) {
    if (c._scene) return c._scene;
    var alts = {}; Object.keys(MODE).forEach(function (k) { alts[MODE[k]] = stateLabel(k) + ' — ' + c.alt[k]; });
    c._scene = { title: c.title, alts: alts, names: { review: '살펴볼 부위', ghost: '정비 후 없어지는 부분', back: '승인된 쓰임으로 되돌린 모습', keep: '원래 있던 부분' },
      illus: { parts: c.scene.map(function (q) { var p = { id: q[0], label: q[1], base: !!q[2], look: q[3], box: q[4], n: 1 }; Object.keys(q[5] || {}).forEach(function (k) { p[k] = q[5][k]; }); return p; }) },
      items: c.parts.map(function (p) { return { part: p.key, status: 'review', name: p.label }; }) };
    return c._scene;
  }
  function stateLabel(s) { return D.states.filter(function (x) { return x[0] === s; })[0][1]; }

  /** 유형 목록 화면에 넣는 작은 입구(세 갈래) */
  function entry() {
    return '<section class="nj-entry" aria-labelledby="njEntryH"><h2 class="lg-h" id="njEntryH">남양주 현장 사례로 살펴보기</h2><p class="small muted">' + e(D.intro) + '</p><ul class="nj-cats">' +
      D.categories.map(function (k) { return '<li><button type="button" class="lg-card nj-cat" data-cat="' + k.id + '"><strong>' + e(k.title) + '</strong><span class="small">' + e(k.sub) + '</span></button></li>'; }).join('') + '</ul></section>';
  }

  /** 그림 한 장. hot 이 참이면 살펴볼 부위를 누를 수 있습니다(「지금 모습」 큰 그림에만). */
  function figure(c, state, sel, hot, n) {
    var cap = (n ? ['①', '②', '③'][n - 1] + ' ' : '') + stateLabel(state);
    return '<figure class="nj-fig"><div class="nj-pic' + (hot ? ' nj-stage' : '') + '">' + HC.restoration.svg(scene(c), MODE[state], hot ? sel : undefined, hot ? undefined : 'static') + '</div><figcaption>' + e(cap) + '</figcaption></figure>';
  }

  function detail(c, key) {
    var p = c.parts.filter(function (x) { return x.key === key; })[0] || c.parts[0];
    return '<div class="rs-detail"><h3>' + e(p.label) + ' <span class="rs-chip" style="background:#fff2bf;color:#8a5f00">살펴볼 부위</span></h3><dl>' +
      '<dt>지금 모습</dt><dd>' + e(p.state) + '</dd><dt>견주어 볼 자료</dt><dd>' + e(p.docs) + '</dd><dt>일반적인 정비 방향</dt><dd>' + e(p.fix) + '</dd></dl></div>';
  }

  /** 사례 화면. st.nj = { cat, id, state, part } */
  function view(st, vtTitle) {
    var n = st.nj, k = catOf(n.cat), c = caseOf(n.id) || caseOf(k.cases[0]), kind = D.kinds[c.kind], state = n.state || 'changed', part = n.part || c.parts[0].key;
    var picker = k.cases.length > 1 ? '<div class="nj-pick" role="group" aria-label="사례 고르기">' + k.cases.map(function (id) { var x = caseOf(id);
      return '<button type="button" class="btn btn-ghost btn-sm nj-case" data-id="' + id + '" aria-pressed="' + (id === c.id) + '">' + e(x.title) + '</button>'; }).join('') + '</div>' : '';
    var toggle = '<div class="nj-toggle" role="group" aria-label="그림 바꿔 보기">' + D.states.map(function (s) {
      return '<button type="button" class="btn btn-ghost btn-sm nj-state" data-state="' + s[0] + '" aria-pressed="' + (s[0] === state) + '">' + e(s[2]) + '</button>'; }).join('') + '</div>';
    var parts = c.parts.length > 1 ? '<div class="nj-parts" role="group" aria-label="살펴볼 부위 고르기">' + c.parts.map(function (p) {
      return '<button type="button" class="btn btn-ghost btn-sm nj-part" data-part="' + p.key + '" aria-pressed="' + (p.key === part) + '">' + e(p.label) + '</button>'; }).join('') + '</div>' : '';
    return '<button type="button" class="btn btn-ghost btn-sm ph-noprint" id="njBack">← 유형 목록</button>' + picker +
      '<p class="rs-kicker">남양주 현장 사례 · ' + e(c.tag) + '</p><h2 class="rs-title">' + e(c.title) + '</h2><p class="rs-lead">' + e(c.desc) + '</p>' +
      '<div class="nj-one">' + toggle + figure(c, state, part, state === 'changed') + '</div>' +
      '<h3 class="lg-h nj-row-h">세 그림 나란히 보기</h3><div class="nj-row">' + D.states.map(function (s, i) { return figure(c, s[0], part, false, i + 1); }).join('') + '</div>' +
      '<p class="small nj-legend"><span class="nj-dash" aria-hidden="true"></span>붉은 선과 느낌표(!)는 살펴볼 부위를 가리킵니다. 위반으로 정해졌다는 뜻이 아닙니다. 파란 선은 원래 있던 부분, 초록 선과 체크(✓)는 정비한 뒤의 모습입니다. 교육용 일반 도식이며 실제 건물이 아닙니다.</p>' +
      '<h3 class="lg-h">어느 부분을 살펴봐야 하나요?</h3>' + parts + '<div id="njDetail">' + detail(c, part) + '</div>' +
      '<h3 class="lg-h">어떻게 확인하고 조치하나요?</h3><p class="small muted">먼저 아래 사항을 확인합니다.</p><ul class="rs-items">' + c.check.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>' +
      '<p><strong>철거가 필요할 때</strong> ' + e(kind.demolition) + '</p>' +
      '<h3 class="lg-h">유의사항</h3><p>' + e(kind.diff) + '</p><p class="small muted">' + e(D.intro) + '</p>' +
      '<div class="nj-links ph-noprint">' + c.links.map(function (id) { return '<button type="button" class="btn btn-ghost btn-sm nj-vt" data-vt="' + id + '">관련 유형 안내: ' + e(vtTitle(id)) + '</button>'; }).join('') +
      (kind.diagnosis ? '<a class="btn btn-ghost btn-sm" href="#diagnosis">철거가 필요할 때: 해체신고·허가 자가진단</a>' : '') + '<a class="btn btn-ghost btn-sm" href="#contact">담당부서 문의</a></div>' +
      '<p class="ph-noprint rs-refs"><button type="button" class="btn btn-ghost rs-refs-btn">자료 출처 및 관련 법령</button></p>' +
      '<p class="small muted">' + e(D.disclaimer) + ' 자료 확인일 ' + e(D.verifiedAt) + '</p>' +
      '<div class="ph-actions ph-noprint rs-actions"><button type="button" class="btn btn-ghost btn-sm" id="njPrint">인쇄 또는 PDF로 저장</button></div>';
  }

  /** 화면에 그린 뒤 단추를 잇습니다. render 는 유형 안내의 다시 그리기 함수입니다. */
  function bind(st, render, say) {
    say = say || function () {};
    var all = function (sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); };
    var top = function () { window.scrollTo(0, 0); var h = document.getElementById('h-restoration'); if (h) h.focus(); };
    all('.nj-cat', function (b) { b.addEventListener('click', function () { var k = catOf(b.getAttribute('data-cat')); st.nj = { cat: k.id, id: k.cases[0], state: 'changed', part: null }; render(); top(); say(caseOf(k.cases[0]).title + ' 사례가 열렸습니다.'); }); });
    if (!st.nj) return;
    var again = function (sel) { render(); var x = document.querySelector(sel); if (x) x.focus(); };
    var tell = function () { var cc = caseOf(st.nj.id), pp = cc.parts.filter(function (q) { return q.key === st.nj.part; })[0]; if (pp) say(pp.label + '. ' + pp.state + ' 자세한 설명이 아래에 표시되었습니다.'); };
    var b = document.getElementById('njBack'); if (b) b.addEventListener('click', function () { st.nj = null; render(); top(); say('유형 목록으로 돌아왔습니다.'); });
    var p = document.getElementById('njPrint'); if (p) p.addEventListener('click', function () { window.print(); });
    all('.nj-case', function (x) { x.addEventListener('click', function () { st.nj.id = x.getAttribute('data-id'); st.nj.state = 'changed'; st.nj.part = null; again('.nj-case[data-id="' + st.nj.id + '"]'); say(caseOf(st.nj.id).title + ' 사례로 바뀌었습니다.'); }); });
    all('.nj-state', function (x) { x.addEventListener('click', function () { st.nj.state = x.getAttribute('data-state'); again('.nj-state[data-state="' + st.nj.state + '"]'); var cc = caseOf(st.nj.id); say(stateLabel(st.nj.state) + ' 그림입니다. ' + cc.alt[st.nj.state] + '.'); }); });
    all('.nj-part', function (x) { x.addEventListener('click', function () { st.nj.part = x.getAttribute('data-part'); again('.nj-part[data-part="' + st.nj.part + '"]'); tell(); }); });
    all('.nj-stage .rs-part[role="button"]', function (x) {
      var open = function () { st.nj.part = x.getAttribute('data-part'); again('.nj-stage .rs-part[data-part="' + st.nj.part + '"]'); tell(); };
      x.addEventListener('click', open);
      x.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(); } });
    });
    all('.nj-vt', function (x) { x.addEventListener('click', function () { var id = x.getAttribute('data-vt'); st.nj = null; st.id = id; st.tab = 'overview'; st.part = null; st.zoom = 1; render(); top(); }); });
  }

  HC.nj = { entry: entry, view: view, bind: bind, figure: figure, detail: detail, caseOf: caseOf, scene: scene };
})();

