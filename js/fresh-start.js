/* 새로 들어올 때마다 깨끗하게 시작(2026-12-04)
 * - 페이지를 열거나 새로 고치면 이전에 남은 체크·선택을 지웁니다(같은 기기를 여러 사람이 쓰는 경우 대비).
 * - 30분 넘게 쓰지 않다가 돌아오면 처음 화면으로 되돌립니다.
 * - 한 번 들어와 메뉴를 오가는 동안에는 자신이 고른 내용이 그대로 유지됩니다. */
(function () {
  var KEYS = ['hc-checklist-v2', 'hc-restoration-v2'], IDLE = 30 * 60 * 1000, last = Date.now();
  function clear() { try { KEYS.forEach(function (k) { window.sessionStorage.removeItem(k); }); } catch (e) { /* 무시 */ } }
  clear();
  ['pointerdown', 'keydown', 'scroll'].forEach(function (t) { window.addEventListener(t, function () { last = Date.now(); }, { passive: true, capture: true }); });
  function fresh() { clear(); if (location.hash && location.hash !== '#home') location.hash = '#home'; location.reload(); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - last > IDLE) fresh(); });
  window.addEventListener('pageshow', function (ev) { if (ev.persisted) fresh(); });
  window.HC_FRESH = { idle: IDLE, touch: function (t) { last = t; } };
})();
