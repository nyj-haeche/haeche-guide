/* js/stats.js */
/*
 * 이용 통계(2026-12-16 추가) — 개선에 쓰기 위한 방문 기록
 * - 통계 서비스: GoatCounter(쿠키를 쓰지 않음). 기록을 보는 곳: https://nyj-haeche.goatcounter.com
 * - 보내는 것: 본 화면, 누른 메뉴·단추의 이름, 화면에 머문 시간대, 자가진단 진행 단계와 결과 종류, AI 상담 답변 여부(횟수만)
 * - 보내지 않는 것: 민원인이 입력한 값, AI 상담 질문 내용, 주소 등 개인을 알아볼 수 있는 내용
 * - 끄는 방법: 아래 SITE 를 빈 문자열('')로 바꾸면 아무것도 보내지 않습니다.
 */
(function () {
  'use strict';
  var SITE = 'nyj-haeche';                       // GoatCounter 계정 이름
  var VIEWS = ['home', 'diagnosis', 'checklist', 'procedure', 'restoration', 'ask', 'faq', 'contact', 'ai', 'privacy', 'upcoming'];
  if (!SITE) return;
  if (navigator.doNotTrack === '1') return;      // 브라우저에서 "추적 안 함"을 켠 사람은 기록하지 않음

  var queue = [], sent = {};
  window.goatcounter = window.goatcounter || {};
  window.goatcounter.no_onload = true;           // 화면 전환을 직접 세기 위해 자동 집계는 끔
  function flush() { if (!window.goatcounter.count) return; while (queue.length) { try { window.goatcounter.count(queue.shift()); } catch (e) { /* 무시 */ } } }
  function send(path, title, isEvent) { queue.push({ path: path, title: title || path, event: !!isEvent }); flush(); }
  /** 누른 횟수·단계 같은 "사건"을 셉니다. once 가 참이면 한 번 들어온 동안 같은 이름은 한 번만 셉니다. */
  function ev(name, once) { if (once) { if (sent[name]) return; sent[name] = 1; } send(name, name, true); }

  var s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://' + SITE + '.goatcounter.com/count');
  s.onload = flush;
  document.head.appendChild(s);

  /* 1) 본 화면 + 머문 시간 */
  function viewName() { var v = (location.hash || '#home').slice(1); return VIEWS.indexOf(v) >= 0 ? v : 'home'; }
  var cur = null, since = 0, shown = 0;          // shown: 화면이 실제로 보인 누적 시간(ms)
  function tick() { if (cur && !document.hidden) shown += Date.now() - since; since = Date.now(); }
  function leave() {
    if (!cur) return; tick();
    var sec = shown / 1000, b = sec < 10 ? '10초 미만' : sec < 30 ? '10~30초' : sec < 180 ? '30초~3분' : sec < 600 ? '3~10분' : '10분 이상';
    ev('머문시간/' + cur + '/' + b);
  }
  function enter() { var v = viewName(); if (v === cur) return; leave(); cur = v; shown = 0; since = Date.now(); send('/' + v, document.title, false); }
  window.addEventListener('hashchange', enter);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { tick(); } else { since = Date.now(); } });
  window.addEventListener('pagehide', function () { leave(); cur = null; });

  /* 2) 많이 누른 메뉴·단추 */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('a,button') : null; if (!t) return;
    if (t.matches('.tabbar a[data-tab]')) return ev('아래메뉴/' + t.getAttribute('data-tab'));
    if (t.tagName === 'A') {
      var h = t.getAttribute('href') || '';
      if (h.charAt(0) === '#' && t.closest('[data-view="home"]')) return ev('처음화면메뉴/' + h.slice(1));
      if (/^https?:/.test(h)) { try { return ev('바깥링크/' + new URL(h).hostname); } catch (x) { return; } }
      if (/^tel:/.test(h)) return ev('전화걸기');
      return;
    }
    var id = t.id || '', names = { wizBegin: '자가진단/시작', resultCopy: '자가진단/결과복사', resultRestart: '자가진단/처음부터다시', resultEdit: '자가진단/답고치기', goChecklist: '자가진단/제출서류로', askBtn: 'AI상담/질문', njPrint: '인쇄' };
    if (names[id]) return ev(names[id]);
    if (t.matches('.ask-sg [data-ex]')) return ev('AI상담/추천질문누름');
    if (t.matches('.rs-card')) return ev('유형안내/유형열기');
    if (t.matches('.rs-refs-btn')) return ev('유형안내/자료출처');
    if (t.matches('.nj-cat')) return ev('현장사례/열기');
    if (/인쇄|PDF/.test(t.textContent || '')) return ev('인쇄');
  }, true);

  /* 3) 자가진단: 몇 번째 질문까지 갔는지, 결과가 무엇이었는지(답한 내용은 보내지 않음) */
  function watch(id, fn) { var el = document.getElementById(id); if (el && window.MutationObserver) new MutationObserver(fn).observe(el, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] }); }
  watch('wizCount', function () { var m = (document.getElementById('wizCount').textContent || '').match(/(\d+)\s*\/\s*(\d+)/); if (m) ev('자가진단/질문도달/' + ('0' + m[1]).slice(-2) + '번째', true); });
  watch('diagResult', function () {
    var box = document.getElementById('diagResult'); if (box.hidden || !box.textContent) return;
    var txt = box.textContent, p = txt.indexOf('해체허가 대상 가능성'), q = txt.indexOf('해체신고 대상 가능성');
    var kind = p < 0 && q < 0 ? '추가 확인 필요' : (q < 0 || (p >= 0 && p < q)) ? '허가 가능성' : '신고 가능성';
    ev('자가진단/결과/' + kind, true);
  });
  /* 4) AI 상담: 답을 찾았는지 여부만 */
  watch('askRoot', function () {
    var r = document.getElementById('askRoot'), a = r && r.querySelector('.ask-ans'), none = r && r.querySelector('.ask-none'), scope = none && /관련된 질문에만 답합니다/.test(none.querySelector('strong').textContent);
    if (a && !a.__counted) { a.__counted = 1; ev('AI상담/답변표시'); } else if (none && !r.__noneAt) { r.__noneAt = 1; ev(scope ? 'AI상담/범위밖질문' : 'AI상담/답을찾지못함'); setTimeout(function () { r.__noneAt = 0; }, 1500); }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enter); else enter();
})();
