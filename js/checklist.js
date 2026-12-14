/* js/checklist.js */
/*
 * 제출서류 맞춤 체크리스트
 * - 상황(신청인, 건축물대장, 석면조사, 위반 여부, 공사비)에 맞는 서류만 보여 줍니다.
 * - 체크 상태는 이 브라우저 창(sessionStorage)에만 잠시 보관하며, 창을 닫거나 페이지를 새로 열면 지워집니다.
 */
var HC = window.HC = window.HC || {};

HC.checklist = (function () {
  var KEY = 'hc-checklist-v2';
  var LABELS = {
    applicant: { owner: '소유자 본인', agent: '대리인', coowner: '공동소유', corp: '법인' },
    registered: { yes: '대장 있음', no: '대장 없음', unknown: '대장 모름' },
    asbestos: { yes: '기관석면조사 대상', no: '일반석면조사', unknown: '석면조사 모름' },
    violation: { no: '일반 해체', yes: '위반건축물', unknown: '위반 여부 모름' },
    cost: { under: '공사비 1,500만 원 미만', over: '공사비 1,500만 원 이상', unknown: '공사비 모름' }
  };
  var state = { situation: { applicant: 'owner', registered: 'yes', asbestos: 'unknown', violation: 'no', cost: 'unknown' }, done: {} };

  function load() {
    try {
      var s = window.sessionStorage.getItem(KEY);
      if (s) {
        var parsed = JSON.parse(s);
        if (parsed && parsed.situation) state = parsed;
      }
    } catch (e) { /* 저장소를 쓸 수 없는 환경이면 메모리에서만 동작 */ }
  }
  function save() {
    try { window.sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 무시 */ }
  }

  /** 상황에 맞는 서류만 고르기 (테스트에서도 사용) */
  function filterDocs(docs, situation) {
    return docs.filter(function (d) {
      return Object.keys(d.when || {}).every(function (k) {
        return d.when[k].indexOf(situation[k]) !== -1;
      });
    });
  }

  function syncForm() {
    var f = document.getElementById('situationForm');
    Object.keys(state.situation).forEach(function (k) {
      var r = f.querySelector('input[name="' + k + '"][value="' + state.situation[k] + '"]');
      if (r) r.checked = true;
    });
    document.getElementById('situationSummary').textContent = Object.keys(LABELS).map(function (k) {
      return LABELS[k][state.situation[k]];
    }).join(' · ');
  }

  function current() { return filterDocs(HC.documents, state.situation); }

  function render() {
    var e = HC.ui.esc;
    var docs = current();
    var onlyMissing = document.getElementById('onlyMissing').checked;
    var doneCount = docs.filter(function (d) { return state.done[d.id]; }).length;

    document.getElementById('checkProgress').textContent = '준비 완료 ' + doneCount + ' / ' + docs.length + '건';
    document.getElementById('checkBar').style.width = (docs.length ? Math.round(doneCount / docs.length * 100) : 0) + '%';

    var html = '<p class="print-only">건축물 해체신고 안내 · 제출서류 체크리스트 · ' + HC.ui.today() + '</p>';
    ['A', 'B', 'C'].forEach(function (cat) {
      var group = docs.filter(function (d) { return d.category === cat; });
      if (!group.length) return;
      var shown = onlyMissing ? group.filter(function (d) { return !state.done[d.id]; }) : group;
      var info = HC.documentCategories[cat];
      html += '<section class="doc-group" aria-labelledby="g-' + cat + '">' +
        '<h2 class="group-head" id="g-' + cat + '"><span class="badge badge-cat">' + cat + '</span>' + e(info.label) + '</h2>' +
        '<p class="group-desc">' + e(info.desc) + '</p>';
      if (!shown.length) html += '<p class="empty-note">이 분류의 서류는 모두 준비하셨습니다.</p>';
      html += shown.map(function (d) {
        var cid = 'doc-' + d.id;
        return '<div class="doc' + (state.done[d.id] ? ' done' : '') + '">' +
          '<label class="doc-check" for="' + cid + '"><input type="checkbox" id="' + cid + '" data-doc="' + e(d.id) + '"' + (state.done[d.id] ? ' checked' : '') + '>' +
          '<span class="box" aria-hidden="true"></span>' +
          '<span>' + (d.cond ? '<span class="cond-chip">' + e(d.cond) + '</span>' : '') + '<span class="doc-name">' + e(d.name) + '</span>' + HC.ui.checkBadge(d.needsCheck) +
          '<span class="doc-why">' + e(d.why) + '</span></span></label>' +
          (d.links ? '<div class="doc-links">' + d.links.map(function (l) {
            return '<a class="btn btn-ghost btn-sm" href="' + e(l.url) + '"' + (l.internal ? '' : ' target="_blank" rel="noopener noreferrer"') + '>' + e(l.name) + '</a>';
          }).join('') + '</div>' : '') +
          '<details><summary>준비 방법 보기</summary><div class="doc-detail">' +
          '<p><b>준비 방법</b>' + e(d.how) + '</p>' +
          '<p><b>관련 근거</b>' + e(d.law) + '</p>' +
          (d.privacy ? '<p class="privacy-note">' + e(d.privacy) + '</p>' : '') + '</div></details></div>';
      }).join('');
      html += '</section>';
    });
    var f = HC.forms.demolition;
    html += '<p class="small muted" style="margin-top:16px">' + e(f.name) + '(' + e(f.no) + ')는 ' + HC.ui.link(f.url, '국가법령정보센터') +
      '에서 내려받거나, 건축물생애이력관리시스템에서 온라인으로 작성할 수 있습니다.</p>';
    document.getElementById('checklistGroups').innerHTML = html;
  }

  function buildText() {
    var docs = current();
    var lines = ['[건축물 해체신고 제출서류 체크리스트] ' + HC.ui.today(),
      '내 상황: ' + document.getElementById('situationSummary').textContent, ''];
    ['A', 'B', 'C'].forEach(function (cat) {
      var g = docs.filter(function (d) { return d.category === cat; });
      if (!g.length) return;
      lines.push(cat + '. ' + HC.documentCategories[cat].label);
      g.forEach(function (d) { lines.push((state.done[d.id] ? '[v] ' : '[ ] ') + d.name); });
      lines.push('');
    });
    lines.push('문의: ' + HC.ui.officeLine());
    if (!HC.config.officialApproved && HC.config.pilot) lines.push('※ ' + HC.config.pilot.short.replace(/\u2060/g, ''));
    return lines.join('\n');
  }

  function applySituation(partial) {
    Object.keys(partial || {}).forEach(function (k) {
      if (k in state.situation && partial[k]) state.situation[k] = partial[k];
    });
    save();
    syncForm();
    render();
  }

  function init() {
    load();
    syncForm();
    render();

    document.getElementById('situationForm').addEventListener('change', function (ev) {
      state.situation[ev.target.name] = ev.target.value;
      save();
      syncForm();
      render();
    });
    document.getElementById('onlyMissing').addEventListener('change', render);
    document.getElementById('checklistGroups').addEventListener('change', function (ev) {
      var id = ev.target.getAttribute('data-doc');
      if (!id) return;
      if (ev.target.checked) state.done[id] = true; else delete state.done[id];
      save();
      render();
      var again = document.getElementById('doc-' + id);
      if (again) again.focus({ preventScroll: true });
    });
    document.getElementById('checkCopy').addEventListener('click', function () {
      HC.ui.copy(buildText(), document.getElementById('checkCopyMsg'));
    });
    var confirmRow = document.getElementById('checkConfirm');
    document.getElementById('checkReset').addEventListener('click', function () {
      confirmRow.hidden = false;
      document.getElementById('checkResetNo').focus();
    });
    document.getElementById('checkResetNo').addEventListener('click', function () { confirmRow.hidden = true; });
    document.getElementById('checkResetYes').addEventListener('click', function () {
      state.done = {};
      save();
      render();
      confirmRow.hidden = true;
      document.getElementById('checkCopyMsg').textContent = '체크를 모두 지웠습니다.';
    });
  }

  return { init: init, render: render, applySituation: applySituation, filterDocs: filterDocs };
})();

