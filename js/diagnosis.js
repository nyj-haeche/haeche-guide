/* js/diagnosis.js */
/*
 * 해체신고·허가 자가진단 (휴대폰용: 한 화면에 질문 하나)
 * - 답변을 모아 legal-rules.js 의 판단 엔진에 넘깁니다.
 * - 판정 자체는 이 파일에서 하지 않습니다(법령 규칙과 화면 분리).
 */
var HC = window.HC = window.HC || {};

HC.diagnosis = (function () {
  var isWhole = function (a) { return a.scope === 'whole'; };

  var STEPS = [
    { key: 'scope', type: 'choice', q: '어디까지 철거하나요?', help: '철거할 범위에 따라 절차가 달라집니다.',
      options: [['whole', '건물 전체', '건물을 모두 철거'], ['partial', '건물 일부', '무단 증축 부분 등 일부만 철거'], ['unknown', '아직 정하지 못했어요']] },
    { key: 'mainStructure', type: 'choice', showIf: function (a) { return a.scope === 'partial'; },
      q: '철거할 부분에 주요구조부가 포함되나요?',
      help: '주요구조부는 기둥, 보, 내력벽(무게를 받치는 벽), 바닥, 지붕틀, 주계단처럼 건물을 지탱하는 부분입니다.',
      options: [['no', '포함되지 않아요'], ['yes', '포함돼요'], ['unknown', '모름']] },
    { key: 'area', type: 'number', unit: '㎡', showIf: isWhole, q: '건물의 연면적은 얼마인가요?',
      help: '각 층 바닥면적을 모두 더한 면적입니다. 건축물대장에서 확인할 수 있습니다.', positive: true },
    { key: 'height', type: 'number', unit: 'm', showIf: isWhole, q: '건물 높이는 얼마인가요?',
      help: '건축물대장에 적힌 높이를 입력하세요.', positive: true },
    { key: 'floors', type: 'floors', showIf: isWhole, q: '건물은 몇 층인가요?',
      help: '지상층과 지하층을 따로 세어 주세요. 지하층이 없으면 0입니다.' },
    { key: 'use', type: 'choice', q: '건물은 어떤 용도인가요?', help: '건축물대장의 용도를 참고하세요.',
      options: [['house', '주택'], ['commercial', '상가·사무실 등'], ['farm', '축사·작물재배사'], ['warehouse', '창고·공장'], ['etc', '그 밖의 용도'], ['unknown', '모름']] },
    { key: 'registered', type: 'choice', q: '건축물대장에 올라 있는 건물인가요?',
      help: '정부24에서 건축물대장을 무료로 열람할 수 있습니다.',
      options: [['yes', '예'], ['no', '아니요'], ['unknown', '모름']] },
    { key: 'nearby', type: 'multi', q: '건물 가까이에 다음 시설이 있나요?',
      help: '해당하는 것을 모두 고르세요. 남양주시 조례에서 정한 시설이 가까이 있으면 허가 대상이 될 수 있습니다.',
      options: [['bus', '버스정류장'], ['crosswalk', '횡단보도'], ['subway', '지하철역(도시철도 역사) 출입구'], ['overpass', '육교'], ['underpass', '지하차도'],
        ['school', '학교·유치원·어린이집'], ['renewal', '재개발·재건축 등 정비구역 경계 도로에 접함'], ['other', '그 밖에 사람이 많이 다니는 시설'], ['none', '해당 시설 없음'], ['unknown', '모름']],
      exclusive: ['none', 'unknown'] },
    { key: 'roadWidth', type: 'number', unit: 'm', q: '건물과 맞닿은 도로의 폭은 몇 m인가요?',
      help: '도로 양쪽 끝 사이의 너비입니다. 모르면 "모름"을 누르세요.' },
    { key: 'roadDistance', type: 'number', unit: 'm', q: '도로에서 건물까지 거리는 몇 m인가요?',
      help: '도로 경계에서 건물 외벽까지의 거리입니다. 모르면 "모름"을 누르세요.' },
    { key: 'violation', type: 'choice', q: '어떤 건물을 철거하나요?', help: '가장 가까운 것을 하나 고르세요. 위반건축물인 경우 아래쪽 항목에서 고르세요.',
      options: [['none', '일반 건축물을 철거해요(위반건축물 아님)'], ['partial', '기존 건물의 일부를 철거해요'],
        ['unregistered', '건축물대장에 없는 건물을 철거해요'],
        ['extension', '위반건축물: 무단 증축 부분을 철거해요'], ['unpermitted', '위반건축물: 무허가 건축물 전체를 철거해요'],
        ['order', '위반건축물: 시정명령을 받아 철거해요'], ['penalty', '위반건축물: 이행강제금이 부과되어 위법사항을 없애려고 해요'],
        ['unknown', '위반건축물인지 잘 모르겠어요']] },
    { key: 'location', type: 'choice', q: '건물은 어디에 있나요?', help: '상세 주소는 입력하지 않습니다.',
      options: [['jingeon', '경기도 남양주시'], ['outside', '남양주시 외 지역']] }
  ];

  var TYPE_NOTES = {
    extension: '무단 증축 부분만 철거하는 경우, 시정명령서 등에 적힌 위반 위치와 실제 철거할 부분이 같은지 꼭 확인하세요. 위치가 다르면 보완 요청을 받을 수 있습니다.',
    unpermitted: '무허가 건축물은 건축물대장이 없는 경우가 많습니다. 면적·높이·층수와 소유 관계를 어떤 자료로 확인할지 담당부서와 먼저 상의하세요.',
    unregistered: '건축물대장에 없는 건물(위반건축물·가설건축물 등)도 해체허가·신고 대상입니다. 이런 건물은 현장 실측 자료, 사진, 행정기관이 가진 자료 등으로 현황을 확인해야 할 수 있습니다. 대장이 없다는 이유만으로 신청이 불가능한 것은 아닐 수 있습니다.',
    partial: '일부 해체는 철거할 부분에 주요구조부가 포함되는지에 따라 절차가 달라질 수 있습니다. 철거 범위를 사진에 표시해 두면 상담이 쉬워집니다.',
    order: '시정명령서에 적힌 이행 기한을 확인하세요. 해체 절차에 걸리는 기간을 고려해 늦지 않게 담당부서와 상의하는 것이 좋습니다.',
    penalty: '이미 부과된 이행강제금, 추가 부과 여부, 시정 완료에 따른 효과는 사안마다 다르므로 이 화면에서 단정하여 안내하지 않습니다. 위반건축물 담당부서에 직접 문의하세요.',
    none: '일반 건축물의 해체도 규모와 주변 여건에 따라 해체신고 또는 해체허가 대상이 됩니다. 해체공사가 끝나면 완료 신고와 건축물대장 정리(멸실)를 진행합니다.',
    unknown: '위반건축물인지 모르는 경우, 건축물대장의 "위반건축물" 표시를 확인하거나 담당부서에 문의하세요.'
  };

  var ans = {};
  var idx = 0;
  var pointerTap = false;
  var lastText = '';

  function $(id) { return document.getElementById(id); }
  function visibleSteps() { return STEPS.filter(function (s) { return !s.showIf || s.showIf(ans); }); }

  /* ── 질문 그리기 ── */
  function renderStep() {
    var steps = visibleSteps();
    var s = steps[idx];
    var e = HC.ui.esc;
    $('wizBar').style.width = Math.round(idx / steps.length * 100) + '%';
    $('wizCount').textContent = '질문 ' + (idx + 1) + ' / ' + steps.length;
    $('wizQ').textContent = s.q;
    $('wizHelp').textContent = s.help || '';
    $('wizError').hidden = true;
    $('wizNext').textContent = idx === steps.length - 1 ? '결과 보기' : '다음';

    var html = '';
    if (s.type === 'choice' || s.type === 'multi') {
      var t = s.type === 'choice' ? 'radio' : 'checkbox';
      var cur = ans[s.key];
      html = '<div class="opts">' + s.options.map(function (o, i) {
        var checked = s.type === 'choice' ? cur === o[0] : (cur || []).indexOf(o[0]) !== -1;
        return '<label class="opt"><input type="' + t + '" name="q-' + s.key + '" id="q-' + s.key + '-' + i + '" value="' + e(o[0]) + '"' + (checked ? ' checked' : '') + '>' +
          '<span><span class="opt-t">' + e(o[1]) + (o[2] ? '<small>' + e(o[2]) + '</small>' : '') + '</span></span></label>';
      }).join('') + '</div>';
    } else if (s.type === 'number') {
      var v = ans[s.key];
      var unknown = v === null;
      html = '<div class="num-wrap"><div class="num-input">' +
        '<label for="q-num" class="sr-only">' + e(s.q) + ' (' + e(s.unit) + ')</label>' +
        '<input id="q-num" type="number" inputmode="decimal" min="0" step="any" aria-describedby="wizError" placeholder="0"' +
        (typeof v === 'number' ? ' value="' + v + '"' : '') + (unknown ? ' disabled' : '') + '>' +
        '<span class="unit" aria-hidden="true">' + e(s.unit) + '</span></div>' +
        '<button type="button" class="btn btn-ghost unknown-btn" id="q-unknown" aria-pressed="' + unknown + '">모름</button></div>';
    } else if (s.type === 'floors') {
      var fa = typeof ans.floorsAbove === 'number' ? ans.floorsAbove : 1;
      var fb = typeof ans.floorsBelow === 'number' ? ans.floorsBelow : 0;
      var fu = ans.floorsAbove === null;
      html = stepperRow('floorsAbove', '지상', fa, 1, fu) + stepperRow('floorsBelow', '지하', fb, 0, fu) +
        '<p class="stepper-total" id="floorTotal" aria-live="polite"></p>' +
        '<label class="opt check-unknown"><input type="checkbox" id="q-floors-unknown"' + (fu ? ' checked' : '') + '><span>층수를 모름</span></label>';
    }
    $('wizBody').innerHTML = html;
    if (s.type === 'floors') updateFloorTotal();
    $('wizQ').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function stepperRow(id, label, val, min, disabled) {
    return '<div class="stepper-row"><span class="stepper-label" id="lbl-' + id + '">' + label + '</span>' +
      '<div class="stepper" role="group" aria-labelledby="lbl-' + id + '">' +
      '<button type="button" data-step="' + id + '" data-d="-1" aria-label="' + label + ' 층수 줄이기"' + (disabled || val <= min ? ' disabled' : '') + '>−</button>' +
      '<output id="out-' + id + '" data-min="' + min + '" aria-live="polite">' + (disabled ? '–' : val + '층') + '</output>' +
      '<button type="button" data-step="' + id + '" data-d="1" aria-label="' + label + ' 층수 늘리기"' + (disabled ? ' disabled' : '') + '>+</button>' +
      '</div></div>';
  }
  function floorVal(id) { var t = $('out-' + id).textContent; return parseInt(t, 10); }
  function updateFloorTotal() {
    var u = $('q-floors-unknown').checked;
    $('floorTotal').textContent = u ? '층수를 모르면 건축물대장으로 확인해 주세요.' : '지상과 지하를 합하면 ' + (floorVal('floorsAbove') + floorVal('floorsBelow')) + '개 층입니다.';
  }

  /* ── 답 저장·검사 ── */
  function saveStep() {
    var s = visibleSteps()[idx];
    var err = '';
    if (s.type === 'choice') {
      var c = document.querySelector('input[name="q-' + s.key + '"]:checked');
      if (!c) err = '하나를 골라 주세요. 모르면 "모름"을 고르세요.';
      else ans[s.key] = c.value;
    } else if (s.type === 'multi') {
      var list = Array.prototype.map.call(document.querySelectorAll('input[name="q-' + s.key + '"]:checked'), function (x) { return x.value; });
      if (!list.length) err = '해당하는 것을 골라 주세요. 모르면 "모름"을 고르세요.';
      else ans[s.key] = list;
    } else if (s.type === 'number') {
      var input = $('q-num');
      if ($('q-unknown').getAttribute('aria-pressed') === 'true') { ans[s.key] = null; }
      else {
        var raw = input.value.trim();
        var n = Number(raw);
        if (raw === '' && input.validity && input.validity.badInput) err = '숫자만 입력해 주세요.';
        else if (raw === '') err = '숫자를 입력하거나 "모름"을 눌러 주세요.';
        else if (!isFinite(n)) err = '숫자만 입력해 주세요.';
        else if (n < 0) err = '0 이상의 숫자로 입력해 주세요.';
        else if (s.positive && n === 0) err = '0보다 큰 값으로 입력해 주세요.';
        else ans[s.key] = n;
        input.setAttribute('aria-invalid', err ? 'true' : 'false');
      }
    } else if (s.type === 'floors') {
      if ($('q-floors-unknown').checked) { ans.floorsAbove = null; ans.floorsBelow = null; }
      else { ans.floorsAbove = floorVal('floorsAbove'); ans.floorsBelow = floorVal('floorsBelow'); }
    }
    if (err) { $('wizError').textContent = err; $('wizError').hidden = false; return false; }
    return true;
  }

  function next() {
    if (!saveStep()) return;
    var steps = visibleSteps();
    if (idx < steps.length - 1) { idx++; renderStep(); }
    else finish();
  }
  function prev() {
    if (idx === 0) { showStart(); return; }
    idx--;
    renderStep();
  }

  /** 판단 엔진에 넘길 형태로 정리 (테스트에서도 사용) */
  function toInput(a) {
    var whole = a.scope === 'whole';
    var num = function (k) { return whole || k.indexOf('road') === 0 ? (typeof a[k] === 'number' ? a[k] : null) : null; };
    return {
      location: a.location || 'jingeon', use: a.use || 'unknown', violation: a.violation || 'unknown',
      registered: a.registered || 'unknown', scope: a.scope || 'unknown',
      mainStructure: a.scope === 'partial' ? (a.mainStructure || 'unknown') : null,
      area: num('area'), height: num('height'), floorsAbove: num('floorsAbove'), floorsBelow: num('floorsBelow'),
      roadWidth: num('roadWidth'), roadDistance: num('roadDistance'),
      nearby: a.nearby || [], memo: ''
    };
  }

  /* ── 결과 ── */
  function cmpText(c) {
    if (c === 'within') return '<span class="cmp-within">기준 이내</span>';
    if (c === 'outside') return '<span class="cmp-outside">기준 벗어남</span>';
    return '<span class="cmp-unknown">정보 없음</span>';
  }

  function explain(r) {
    if (r.result.code === 'REPORT') return '입력하신 내용으로는 해체신고 대상일 가능성이 있습니다. 최종 판단은 담당부서에서 합니다.';
    if (r.result.code === 'PERMIT') return '입력하신 내용으로는 해체허가 대상일 가능성이 있습니다. 최종 판단은 담당부서에서 합니다.';
    var parts = [];
    if (r.gatedByVerification) parts.push('입력하신 내용만으로는 신고 대상인지 허가 대상인지 정할 수 없습니다.');
    if (r.candidateIfVerified === 'CHECK') parts.push('모르는 항목이 있거나 주변 도로·시설처럼 더 확인할 사항이 있습니다.');
    if (!parts.length) parts.push('담당부서 상담이 필요합니다.');
    return parts.join(' ') + ' 아래 할 일을 확인한 뒤 담당부서에 문의해 주세요.';
  }

  function finish() {
    var input = toInput(ans);
    var r = HC.rules.evaluateDiagnosis(input);
    var e = HC.ui.esc;
    var expl = explain(r);

    var html = '<p class="print-only">건축물 해체신고 안내 · 자가진단 결과 · ' + HC.ui.today() + '</p>';
    html += '<div class="verdict r-' + r.result.code + '"><p class="k">자가진단 결과</p><p class="v" id="verdictLabel">' + e(r.result.label) + '</p><p>' + e(expl) + '</p></div>';

    if (input.location !== 'jingeon') {
      html += '<div class="note note-warn"><strong>관할 안내</strong><p>남양주시 외 지역의 건물은 해당 지역 담당부서에 문의하세요. 조례 기준이 다를 수 있습니다.</p></div>';
    }

    html += '<section class="sec"><h2>담당부서에 확인할 사항</h2><div class="sec-body"><ol class="todo">' +
      r.checks.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') + '</ol></div></section>';

    if (r.criteria.length) {
      html += '<details class="sec"><summary>입력한 값과 법령 기준 비교</summary><div class="sec-body">' +
        '<p class="small muted">참고용 비교입니다. 500㎡·12m는 "미만" 기준이라 같은 값은 기준 이내가 아닙니다.</p>' +
        '<ul class="cmp-list">' + r.criteria.map(function (c) {
          return '<li><span class="lbl">' + e(c.label) + '</span><span class="val">' + e(c.inputText) + '</span>' +
            '<span class="std">기준: ' + e(c.standardText) + ' ' + HC.ui.statusBadge(c.ruleStatus) + '</span><span class="st">' + cmpText(c.compare) + '</span></li>';
        }).join('') + '</ul></div></details>';
    }

    html += '<details class="sec"><summary>관련 법령과 확인 상태</summary><div class="sec-body"><ul class="law-list">' +
      r.basis.map(function (id) {
        var d = HC.rules.getRule(id);
        return '<li>' + HC.ui.statusBadge(d.status) + '<strong>' + e(d.lawName) + ' ' + e(d.article) + '</strong>' + e(d.plain) +
          (d.ordinanceNotes ? '<ul class="law-notes">' + d.ordinanceNotes.map(function (n) { return '<li>' + e(n) + '</li>'; }).join('') + '</ul>' : '') +
          '<span class="law-meta">' + HC.ui.link(d.source, '법령 원문 보기') + '</span></li>';
      }).join('') + '</ul></div></details>';

    html += '<section class="sec"><h2>내 상황에 맞는 안내</h2><div class="sec-body"><p>' + e(TYPE_NOTES[input.violation] || '') + '</p></div></section>';
    if (['extension', 'unpermitted', 'order', 'penalty', 'unknown'].indexOf(input.violation) !== -1) {
      html += '<div class="note"><strong>위반건축물인 경우 꼭 알아두세요</strong><p>해체신고 수리·허가와 위반사항 시정(해소)은 서로 다른 절차입니다. 철거가 끝난 뒤 위반사항 해소 확인을 따로 받아야 할 수 있습니다.</p></div>';
    }

    if (!HC.config.officialApproved && HC.config.pilot) html += '<p class="pilot-mini">' + e(HC.config.pilot.short) + '</p>';
    html += '<div class="action-col">' +
      '<a class="btn btn-primary btn-block" href="#checklist" id="goChecklist">내 상황으로 제출서류 보기</a>' +
      '<button type="button" class="btn btn-ghost btn-block" id="resultCopy">결과 복사하기</button>' +
      '<p class="copy-msg" id="resultCopyMsg" role="status"></p>' +
      '<button type="button" class="btn btn-ghost btn-block" id="resultEdit">답변 고치기</button>' +
      '<button type="button" class="btn btn-ghost btn-block" id="resultRestart">처음부터 다시 하기</button>' +
      '</div>';

    lastText = buildText(input, r, expl);
    $('wiz').hidden = true;
    $('wizIntro').hidden = false;
    var box = $('diagResult');
    box.innerHTML = html;
    box.hidden = false;
    window.scrollTo(0, 0);
    box.focus({ preventScroll: true });

    $('goChecklist').addEventListener('click', function () { HC.checklist.applySituation({ registered: input.registered, violation: ({ none: 'no', partial: 'no', unregistered: 'unknown', unknown: 'unknown' })[input.violation] || 'yes' }); });
    $('resultCopy').addEventListener('click', function () { HC.ui.copy(lastText, $('resultCopyMsg')); });
    $('resultEdit').addEventListener('click', function () { box.hidden = true; idx = visibleSteps().length - 1; showWizard(); });
    $('resultRestart').addEventListener('click', function () { ans = {}; idx = 0; box.hidden = true; showWizard(); });
  }

  function buildText(input, r, expl) {
    var lines = ['[건축물 해체신고 자가진단 결과] ' + HC.ui.today(), '결과: ' + r.result.label, expl, '', '담당부서에 확인할 사항'];
    r.checks.forEach(function (c, i) { lines.push((i + 1) + '. ' + c); });
    if (r.criteria.length) {
      lines.push('', '입력한 값');
      r.criteria.forEach(function (c) { lines.push('- ' + c.label + ': ' + c.inputText + ' (기준 ' + c.standardText + ')'); });
    }
    lines.push('', '문의: ' + HC.ui.officeLine(),
      '※ 미리 살펴보기 위한 참고용 안내이며, 최종 판단은 담당부서에서 합니다.');
    if (!HC.config.officialApproved && HC.config.pilot) lines.push('※ ' + HC.config.pilot.short.replace(/\u2060/g, ''));
    return lines.join('\n');
  }

  /* ── 화면 상태 ── */
  function showStart() {
    $('wiz').hidden = true; $('wizStart').hidden = false; $('wizIntro').hidden = false; $('diagResult').hidden = true;
  }
  function showWizard() {
    $('wizStart').hidden = true; $('wizIntro').hidden = true; $('wiz').hidden = false;
    renderStep();
  }

  function init() {
    $('wizBegin').addEventListener('click', function () { ans = {}; idx = 0; showWizard(); });   // 시작할 때마다 이전 답을 지우고 새로 시작
    $('wizPrev').addEventListener('click', prev);
    $('wizForm').addEventListener('submit', function (ev) { ev.preventDefault(); next(); });

    var body = $('wizBody');
    body.addEventListener('pointerdown', function () { pointerTap = true; });
    body.addEventListener('keydown', function () { pointerTap = false; });
    body.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      if (b.id === 'q-unknown') {
        var on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', on);
        var input = $('q-num');
        input.disabled = on;
        if (on) { input.value = ''; input.removeAttribute('aria-invalid'); $('wizError').hidden = true; }
        else input.focus();
      }
      if (b.getAttribute('data-step')) {
        var id = b.getAttribute('data-step');
        var out = $('out-' + id);
        var min = Number(out.getAttribute('data-min'));
        var v = Math.max(min, Math.min(99, floorVal(id) + Number(b.getAttribute('data-d'))));
        out.textContent = v + '층';
        b.parentNode.querySelector('[data-d="-1"]').disabled = v <= min;
        updateFloorTotal();
      }
    });
    body.addEventListener('change', function (ev) {
      var t = ev.target;
      var s = visibleSteps()[idx];
      if (t.id === 'q-floors-unknown') {
        var dis = t.checked;
        Array.prototype.forEach.call(body.querySelectorAll('.stepper button'), function (btn) { btn.disabled = dis; });
        ['floorsAbove', 'floorsBelow'].forEach(function (id) {
          var out = $('out-' + id);
          if (dis) out.textContent = '–';
          else { out.textContent = (id === 'floorsAbove' ? 1 : 0) + '층'; }
        });
        if (!dis) Array.prototype.forEach.call(body.querySelectorAll('[data-d="-1"]'), function (m) { m.disabled = true; });
        updateFloorTotal();
        return;
      }
      if (s.type === 'multi' && t.checked) {
        var group = body.querySelectorAll('input[name="q-' + s.key + '"]');
        var isEx = s.exclusive.indexOf(t.value) !== -1;
        Array.prototype.forEach.call(group, function (x) {
          if (x === t) return;
          if (isEx || s.exclusive.indexOf(x.value) !== -1) x.checked = false;
        });
        $('wizError').hidden = true;
      }
      // 손가락으로 고른 경우에만 다음 질문으로 자동 이동(키보드 사용자는 직접 "다음")
      if (s.type === 'choice' && pointerTap) {
        pointerTap = false;
        setTimeout(next, 220);
      }
    });
  }

  return { init: init, toInput: toInput, steps: STEPS };
})();

