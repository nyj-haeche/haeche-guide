/* js/restoration.js */
/*
 * 위반건축물 유형별 원상복구 안내(그림으로 보기) — HC.restoration
 *
 * - 공개 안내자료를 바탕으로 정리한 일반 유형을 고르면 교육용 그림에서 원상복구 검토 부위를 보여 줍니다.
 * - 특정 건물·특정 사건의 내용은 싣지 않습니다.
 * - 그림은 실제 건물을 재현하지 않은 일반 도식이며, 색 표시는 법적 철거명령 범위를 정하지 않습니다.
 * - 사진 촬영·업로드·AI 사진 판별 기능은 없습니다.
 * - 해체 방법·순서·절단 위치는 안내하지 않습니다(전문가 검토 대상).
 */
var HC = window.HC || (window.HC = {});
HC.restoration = (function () {
  'use strict';
  var D = HC.restorationData;
  // 색만으로 구분하지 않도록 기호·선 모양·글자를 함께 씁니다.
  var ST = {
    review:   { label: '원상복구 검토 대상', mark: '!', fill: '#fde3e0', stroke: '#b3261e', dash: '' },
    restored: { label: '원상복구한 뒤 없어지는 부분', mark: '✓', fill: '#def3e3', stroke: '#17703a', dash: '9 5' },
    verify:   { label: '경우에 따라 다름', mark: '△', fill: '#fff2bf', stroke: '#8a5f00', dash: '3 4' },
    keep:     { label: '기존 건축물·유지되는 부분', mark: '', fill: '#dce8fb', stroke: '#1d4fa8', dash: '' },
    back:     { label: '원래 쓰임으로 되돌린 부분', mark: '✓', fill: '#def3e3', stroke: '#17703a', dash: '' }
  };
  var DOCS = ['시정명령서 또는 관련 통지서', '건축물대장', '승인도면·허가도서', '현장 실측 자료(필요한 경우)'];

  /* ── 1. 교육용 그림(일반 도식) ───────────────────────────────── */
  // 각 부위: id, 이름, base(원래 있던 부분인지), 모양(look), 자리(box=[x,y,w,h])
  var ILLUS = {
    canopy:   { name: '비가림시설', parts: [P('main', '기존 건물', 1, 'bldg', [90, 95, 200, 140], 2), P('canopy', '비가림시설', 0, 'canopy', [290, 150, 110, 85])] },
    container:{ name: '컨테이너', parts: [P('lot', '토지', 1, 'lot', [40, 225, 400, 14]), P('c1', '컨테이너', 0, 'cont', [60, 155, 140, 70]), P('c2', '컨테이너(추가)', 0, 'cont', [215, 155, 140, 70]), P('yard', '물건을 쌓아 둔 곳', 0, 'pile', [370, 185, 70, 40])] },
    veranda:  { name: '베란다 증축', parts: [P('main', '기존 건물', 1, 'bldg', [120, 55, 190, 180], 3), P('veranda', '베란다·테라스 부분', 1, 'box', [310, 115, 48, 60])] },
    shed:     { name: '무단 창고', parts: [P('main', '건물', 1, 'bldg', [90, 95, 200, 140], 2), P('shed', '덧붙인 창고', 0, 'box', [290, 165, 100, 70])] },
    stairs:   { name: '바깥 계단', parts: [P('main', '기존 건물', 1, 'bldg', [110, 95, 190, 140], 2), P('stairs', '바깥 계단', 0, 'stair', [300, 95, 70, 140])] },
    usechange:{ name: '무단 용도변경', parts: [P('main', '용도를 바꿔 쓰는 건물', 1, 'bldg', [110, 95, 220, 140], 2)] },
    tent:     { name: '천막·파이프 구조물', parts: [P('lot', '토지', 1, 'lot', [40, 225, 400, 14]), P('tent', '천막·파이프 구조물', 0, 'tent', [130, 125, 200, 100])] },
    rooftop:  { name: '옥탑 증축', parts: [P('main', '기존 건물', 1, 'bldg', [130, 95, 200, 140], 2), P('rooftop', '옥상에 올린 부분', 0, 'box', [170, 45, 110, 50])] },
    wall:     { name: '담장·옹벽', parts: [P('main', '기존 건물', 1, 'bldg', [90, 95, 200, 140], 2), P('wall', '담장·옹벽', 0, 'box', [350, 130, 26, 105])] },
    parking:  { name: '주차장', parts: [P('main', '기존 건물(위층)', 1, 'bldg', [120, 55, 220, 120], 2), P('parking', '1층 주차장 자리', 1, 'box', [120, 175, 220, 60])] },
    landscape:{ name: '조경 공간', parts: [P('main', '기존 건물', 1, 'bldg', [80, 95, 200, 140], 2), P('garden', '조경 공간', 1, 'garden', [300, 190, 120, 45])] },
    split:    { name: '벽·기둥', parts: [P('main', '기존 건물', 1, 'bldg', [110, 95, 220, 140], 2), P('wallin', '늘리거나 없앤 벽·기둥', 0, 'box', [212, 100, 16, 130])] },
    apt:      { name: '아파트 평면', plan: true, pad: [0, 12], desc: '세대 평면 예시입니다. 위에서부터 발코니, 세대 내부, 현관 앞 전실, 공용복도 순서로 놓여 있습니다. 발코니는 세대 내부와 맞닿은 경계를 바꿔 넓힌 곳으로, 전실은 공용복도 쪽에 출입문을 새로 단 곳으로 표시했습니다.', parts: [P('corridor', '공용복도', 1, 'plan', [40, 200, 380, 36]), P('unit', '세대 내부', 1, 'plan', [110, 68, 240, 82]), P('balcony', '발코니', 1, 'plan', [110, 34, 240, 34]), P('vestibule', '현관 앞 전실', 1, 'plan', [200, 150, 60, 50])] },
    deck:     { name: '데크·영업 공간', parts: [P('main', '기존 건물', 1, 'bldg', [80, 95, 200, 140], 2), P('deck', '데크·바깥 영업 공간', 0, 'canopy', [280, 160, 120, 75])] }
  };
  function P(id, label, base, look, box, n) { return { id: id, label: label, base: !!base, look: look, box: box, n: n || 1 }; }

  function shape(p, s, ghost) {
    var b = p.box, x = b[0], y = b[1], w = b[2], h = b[3], o = '';
    var a = ' fill="' + (ghost ? 'none' : s.fill) + '" stroke="' + s.stroke + '" stroke-width="' + (ghost ? 2 : 2.5) + '"' + ((ghost ? '6 6' : s.dash) ? ' stroke-dasharray="' + (ghost ? '6 6' : s.dash) + '"' : '');
    var ln = ' stroke="' + s.stroke + '" stroke-width="1.5" fill="none"';
    if (p.look === 'bldg') {
      o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + a + '/>';
      var fh = h / p.n;
      for (var i = 0; i < p.n; i++) { if (i) o += '<line x1="' + x + '" y1="' + (y + fh * i) + '" x2="' + (x + w) + '" y2="' + (y + fh * i) + '"' + ln + '/>';
        if (!ghost) for (var k = 0; k < 3; k++) o += '<rect x="' + (x + w * (0.14 + k * 0.29)) + '" y="' + (y + fh * i + fh * 0.28) + '" width="' + (w * 0.14) + '" height="' + (fh * 0.4) + '" fill="#fff"' + ' stroke="' + s.stroke + '"/>'; }
    } else if (p.look === 'ware') {
      // 창고·공장·종묘배양시설 같은 한 층짜리 건물: 지붕 띠 + 셔터문(door) + 작은 창, 공장은 환기구(vent)
      o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + a + '/><rect x="' + (x - 6) + '" y="' + (y - 10) + '" width="' + (w + 12) + '" height="12" fill="' + (ghost ? 'none' : '#c9d6ea') + '" stroke="' + s.stroke + '" stroke-width="2"/>';
      if (!ghost) {
        if (p.vent) o += '<rect x="' + (x + w * 0.72) + '" y="' + (y - 34) + '" width="12" height="24" fill="#fff" stroke="' + s.stroke + '" stroke-width="2"/><rect x="' + (x + w * 0.72 - 4) + '" y="' + (y - 38) + '" width="20" height="6" fill="' + s.stroke + '"/>';
        if (p.door) { var dw = w * 0.42, dx = x + w * 0.16, dy = y + h * 0.3, dh = h * 0.7;
          o += '<rect x="' + dx + '" y="' + dy + '" width="' + dw + '" height="' + dh + '" fill="#fff" stroke="' + s.stroke + '" stroke-width="1.5"/>';
          for (var d = 1; d < 6; d++) o += '<line x1="' + dx + '" y1="' + (dy + dh * d / 6) + '" x2="' + (dx + dw) + '" y2="' + (dy + dh * d / 6) + '"' + ln + '/>'; }
        if (p.door) o += '<rect x="' + (x + w * 0.74) + '" y="' + (y + h * 0.3) + '" width="' + (w * 0.14) + '" height="' + (h * 0.26) + '" fill="#fff" stroke="' + s.stroke + '"/>';
      }
    } else if (p.look === 'green') {
      // 온실형 건물(종묘배양시설): 둥근 지붕과 유리 살
      var ey = y + h * 0.32, top = 'M' + x + ' ' + (y + h) + 'V' + ey + 'Q' + (x + w / 2) + ' ' + (y - h * 0.22) + ' ' + (x + w) + ' ' + ey + 'V' + (y + h) + 'Z';
      o += '<path d="' + top + '"' + a + '/>';
      if (!ghost) { o += '<line x1="' + x + '" y1="' + ey + '" x2="' + (x + w) + '" y2="' + ey + '"' + ln + '/>';
        for (var gk = 1; gk < 6; gk++) { var gx = x + w * gk / 6, t2 = gk / 6, gy = (1 - t2) * (1 - t2) * ey + 2 * (1 - t2) * t2 * (y - h * 0.22) + t2 * t2 * ey;
          o += '<line x1="' + gx + '" y1="' + gy + '" x2="' + gx + '" y2="' + (y + h) + '"' + ln + ' opacity=".55"/>'; } }
    } else if (p.look === 'awning') {
      // 건물 앞(출입구 위)에 단 비가림 지붕과 기둥: 정면에서 본 모습
      o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="12"' + a + '/><rect x="' + (x + 6) + '" y="' + (y + 12) + '" width="6" height="' + (h - 12) + '"' + a + '/><rect x="' + (x + w - 12) + '" y="' + (y + 12) + '" width="6" height="' + (h - 12) + '"' + a + '/>';
    } else if (p.look === 'inside') {
      // 건물 안 쓰임: 승인된 쓰임(유지·되돌림)은 모종 선반, 달라진 쓰임은 물품 상자(store)나 기계(factory)
      var orig = s === ST.keep || s === ST.back, G = '#17703a', B = '#8a5a2b', M = '#3b4658';
      o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (orig ? '#fff' : s.fill) + '" stroke="' + s.stroke + '" stroke-width="2.5"' + (s.dash ? ' stroke-dasharray="' + s.dash + '"' : '') + '/>';
      if (orig) { for (var r = 0; r < 3; r++) { var ry = y + h * (0.3 + r * 0.26);
          o += '<line x1="' + (x + 10) + '" y1="' + ry + '" x2="' + (x + w - 10) + '" y2="' + ry + '" stroke="' + G + '" stroke-width="2"/>';
          for (var q = 0; q < 6; q++) o += '<circle cx="' + (x + 18 + q * (w - 36) / 5) + '" cy="' + (ry - 6) + '" r="5" fill="#cfe9d3" stroke="' + G + '" stroke-width="1.5"/>'; }
      } else if (p.use === 'factory') {
        o += '<rect x="' + (x + 12) + '" y="' + (y + h - 42) + '" width="34" height="42" fill="#dfe5ee" stroke="' + M + '" stroke-width="2"/><rect x="' + (x + 54) + '" y="' + (y + h - 56) + '" width="38" height="56" fill="#dfe5ee" stroke="' + M + '" stroke-width="2"/>' +
          '<circle cx="' + (x + 73) + '" cy="' + (y + h - 36) + '" r="9" fill="#fff" stroke="' + M + '" stroke-width="2"/><path d="M' + (x + 29) + ' ' + (y + h - 42) + 'V' + (y + 18) + 'H' + (x + 73) + 'V' + (y + h - 56) + '" fill="none" stroke="' + M + '" stroke-width="3"/>' +
          '<rect x="' + (x + w - 30) + '" y="' + (y + h - 28) + '" width="20" height="28" fill="#dfe5ee" stroke="' + M + '" stroke-width="2"/>';
      } else { for (var t = 0; t < 2; t++) { var sy = y + h * (0.48 + t * 0.44);
          o += '<line x1="' + (x + 8) + '" y1="' + sy + '" x2="' + (x + w - 8) + '" y2="' + sy + '" stroke="' + M + '" stroke-width="2.5"/>';
          for (var u = 0; u < 3; u++) o += '<rect x="' + (x + 14 + u * (w - 28) / 3) + '" y="' + (sy - 24) + '" width="' + ((w - 28) / 3 - 8) + '" height="22" fill="#e8c9a0" stroke="' + B + '" stroke-width="1.5"/>'; }
        o += '<line x1="' + (x + 8) + '" y1="' + (y + 10) + '" x2="' + (x + 8) + '" y2="' + (y + h) + '" stroke="' + M + '" stroke-width="2.5"/><line x1="' + (x + w - 8) + '" y1="' + (y + 10) + '" x2="' + (x + w - 8) + '" y2="' + (y + h) + '" stroke="' + M + '" stroke-width="2.5"/>'; }
    } else if (p.look === 'link') {
      // 두 건물 사이를 이은 지붕과 기둥
      o += '<rect x="' + (x - 4) + '" y="' + y + '" width="' + (w + 8) + '" height="12"' + a + '/><rect x="' + (x + w * 0.22) + '" y="' + (y + 12) + '" width="5" height="' + (h - 12) + '"' + a + '/><rect x="' + (x + w * 0.72) + '" y="' + (y + 12) + '" width="5" height="' + (h - 12) + '"' + a + '/>';
    } else if (p.look === 'box') { o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + a + '/>' + (ghost ? '' : '<line x1="' + x + '" y1="' + (y + 8) + '" x2="' + (x + w) + '" y2="' + (y + 8) + '"' + ln + '/>');
    } else if (p.look === 'cont') { o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + a + '/>'; if (!ghost) for (var c = 1; c < 7; c++) o += '<line x1="' + (x + w * c / 7) + '" y1="' + (y + 6) + '" x2="' + (x + w * c / 7) + '" y2="' + (y + h - 6) + '"' + ln + '/>';
    } else if (p.look === 'canopy') { o += '<polygon points="' + x + ',' + (y + 22) + ' ' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + 12) + ' ' + x + ',' + (y + 34) + '"' + a + '/>' +
      '<rect x="' + (x + 8) + '" y="' + (y + 32) + '" width="7" height="' + (h - 32) + '"' + a + '/><rect x="' + (x + w - 15) + '" y="' + (y + 12) + '" width="7" height="' + (h - 12) + '"' + a + '/>';
    } else if (p.look === 'stair') { var pts = [], st = 6; // 건물 쪽(왼쪽)이 높도록: 바깥에서 올라가면 건물 위층에 닿습니다.
      for (var q = 0; q <= st; q++) { pts.push((x + w - w * q / st) + ',' + (y + h - h * q / st)); if (q < st) pts.push((x + w - w * (q + 1) / st) + ',' + (y + h - h * q / st)); }
      o += '<polygon points="' + (x + w) + ',' + (y + h) + ' ' + pts.join(' ') + ' ' + x + ',' + (y + h) + '"' + a + '/>';
    } else if (p.look === 'lift') { o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + a + '/>' + (ghost ? '' : '<line x1="' + x + '" y1="' + y + '" x2="' + (x + w) + '" y2="' + (y + h) + '"' + ln + '/><line x1="' + (x + w) + '" y1="' + y + '" x2="' + x + '" y2="' + (y + h) + '"' + ln + '/>');
    } else if (p.look === 'tent') { o += '<path d="M' + x + ' ' + (y + h) + ' L' + x + ' ' + (y + h * 0.45) + ' Q' + (x + w / 2) + ' ' + (y - h * 0.25) + ' ' + (x + w) + ' ' + (y + h * 0.45) + ' L' + (x + w) + ' ' + (y + h) + ' Z"' + a + '/>';
      if (!ghost) for (var t = 1; t < 5; t++) o += '<line x1="' + (x + w * t / 5) + '" y1="' + (y + h * 0.2) + '" x2="' + (x + w * t / 5) + '" y2="' + (y + h) + '"' + ln + '/>';
    } else if (p.look === 'pile') { o += '<rect x="' + x + '" y="' + (y + h * 0.5) + '" width="' + w + '" height="' + (h * 0.5) + '"' + a + '/><rect x="' + (x + w * 0.15) + '" y="' + y + '" width="' + (w * 0.6) + '" height="' + (h * 0.5) + '"' + a + '/>';
    } else if (p.look === 'garden') {
      // 조경이 살아 있는 상태(유지·되돌림)에는 나무를, 없앤 상태에는 빈 바닥을 그립니다.
      var planted = !ghost && (s === ST.keep || s === ST.back);
      if (planted) {
        o += '<rect x="' + x + '" y="' + (y + h - 12) + '" width="' + w + '" height="12"' + a + '/>';
        for (var g = 0; g < 3; g++) { var cx = x + w * (0.2 + g * 0.3), top = y + (g === 1 ? -6 : 4);
          o += '<rect x="' + (cx - 2.5) + '" y="' + (top + 20) + '" width="5" height="' + (y + h - 12 - top - 20) + '" fill="#8a6a3b" stroke="#5f4520" stroke-width="1"/>' +
            '<circle cx="' + cx + '" cy="' + (top + 12) + '" r="' + (g === 1 ? 15 : 13) + '" fill="#cfe9d3" stroke="#17703a" stroke-width="2"/>'; }
      } else { o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + a + '/>' + (ghost ? '' : '<line x1="' + x + '" y1="' + (y + 8) + '" x2="' + (x + w) + '" y2="' + (y + 8) + '"' + ln + '/>'); }
    } else if (p.look === 'plan') {
      o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + a + '/>';
      if (p.id === 'vestibule' && !ghost && s !== ST.keep) o += '<line x1="' + x + '" y1="' + (y + h) + '" x2="' + (x + w) + '" y2="' + (y + h) + '" stroke="' + s.stroke + '" stroke-width="6"/>';
    } else if (p.look === 'lot') { o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#e9efdf" stroke="#7a8a5a" stroke-width="1.5"/>'; }
    return o;
  }

  /** 평면도 글자: 칸마다 이름을 적어 색에 기대지 않게 합니다(단추 이름과 겹치지 않도록 그림 위에 따로 얹음). */
  function planText(p, s) {
    var b = p.box, x = b[0], y = b[1], w = b[2], h = b[3], changed = s !== ST.keep, small = w < 100, T = ' font-weight="700" fill="#1b2a44"', o = '';
    o += '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + (small ? -2 : 5)) + '" text-anchor="middle" font-size="' + (small ? 13 : 15) + '"' + T + '>' + (changed && s.mark ? s.mark + ' ' : '') + (small ? '전실' : p.label) + '</text>';
    if (p.id === 'vestibule' && changed) o += '<text x="' + (x + w + 10) + '" y="' + (y + h - 8) + '" font-size="14"' + T + '>← 새로 단 출입문</text>';
    if (p.id === 'balcony' && changed) o += '<text x="' + (x + w + 10) + '" y="' + (y + h / 2 + 5) + '" font-size="14"' + T + '>← 넓힌 곳</text>';
    return '<g aria-hidden="true" pointer-events="none">' + o + '</g>';
  }

  /* ── 2. 사례 정리(순수 함수, 시험 대상) ───────────────────────── */
  function getCase(id) { for (var i = 0; i < D.cases.length; i++) if (D.cases[i].case_id === id) return D.cases[i]; return null; }
  function itemsOf(c, partId) { return c.items.filter(function (it) { return it.part === partId; }); }
  /** 부위의 표시 상태. 사례 항목이 없으면 원래 부분은 keep */
  function partState(c, p) {
    var its = itemsOf(c, p.id);
    if (!its.length) return p.base ? 'keep' : null;        // 이 사례에 해당 없는 덧붙임 부위는 그리지 않음
    var order = ['review', 'verify', 'restored', 'none', 'keep'];
    return its.map(function (i) { return i.status; }).sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); })[0];
  }
  /** 문서용 필드 계산 */
  function fields(c) {
    var il = ILLUS[c.illustration_id], pick = function (st) { return c.items.filter(function (i) { return i.status === st; }).map(function (i) { return i.name; }); };
    return { case_id: c.case_id, violation_type: c.violation_type, illustration_id: c.illustration_id, where: c.where,
      original_parts: il.parts.filter(function (p) { return p.base && partState(c, p) === 'keep'; }).map(function (p) { return p.label; }),
      modified_parts: c.items.map(function (i) { return i.name; }),
      restoration_review_parts: pick('review'), verification_required_parts: pick('verify'),
      required_documents: DOCS.slice(), safety_considerations: c.safety_considerations.slice(),
      related_laws: c.related_laws.map(function (k) { var l = D.laws[k]; return l.law + ' ' + l.article + '(' + l.title + ')'; }),
      source_references: c.source_references.map(function (k) { var x = D.sources[k]; return x.org + ' 「' + x.title + '」' + (x.date ? ' (' + x.date + ')' : ''); }), last_verified_at: D.verifiedAt };
  }
  /** 자료 형식이 맞는지 찾아냅니다(시험·자체 점검용) */
  function audit(c) {
    var e = [];
    if (!ILLUS[c.illustration_id]) e.push('그림 없음');
    if (!c.items.length) e.push('항목 없음');
    c.items.forEach(function (i) { if (i.status !== 'review' && i.status !== 'verify') e.push('항목 상태 오류');
      if (ILLUS[c.illustration_id] && !ILLUS[c.illustration_id].parts.some(function (p) { return p.id === i.part; })) e.push('부위 없음: ' + i.part);
      ['act', 'issue', 'fix', 'check'].forEach(function (k) { if (!i[k]) e.push('설명 빠짐: ' + k); });
      if (!i.examples || !i.examples.length) e.push('구체 예시 없음: ' + i.name); });
    if (!c.source_references.length) e.push('출처 없음');
    c.source_references.forEach(function (k) { var x = D.sources[k]; if (!x || !/^https:\/\//.test(x.url)) e.push('출처 오류: ' + k); });
    c.related_laws.forEach(function (k) { if (!D.laws[k]) e.push('법령 오류: ' + k); });
    return e;
  }

  /**
   * 그림 만들기. mode: now(위반 상태 예시) / before(변경 전 가상 예시) / after(원상복구한 뒤 예시)
   */
  /** 그림 틀: 그려진 범위의 가운데를 그림 가운데에 맞춥니다. 크기는 모든 유형이 같고(460×288, 16:10) 바닥선 높이도 같습니다. */
  function frame(il, c) {
    var x1 = 1e9, x2 = -1e9, y1 = 1e9, y2 = -1e9;
    il.parts.forEach(function (p) { if (c && !partState(c, p)) return; var b = p.box; x1 = Math.min(x1, b[0]); x2 = Math.max(x2, b[0] + b[2]); y1 = Math.min(y1, b[1]); y2 = Math.max(y2, b[1] + b[3]); });
    if (il.pad) { x1 -= il.pad[0]; x2 += il.pad[1]; }
    return [Math.round((x1 + x2) / 2 - 230), il.plan ? Math.round((y1 + y2) / 2 - 144) : -6, 460, 288];
  }
  /** 그림 아래에 붙이는 설명 한 줄(그림 안에는 글자를 넣지 않습니다). */
  function caption(c, mode) {
    var hasReview = c.items.some(function (i) { return i.status === 'review'; });
    return { now: (hasReview ? '위반 상태 예시' : '변경된 상태 예시') + '(개념도)', before: '변경 전 가상 예시', after: '원상복구한 뒤 예시(개념도)' }[mode] + ' · 교육용 일반 도식(실제 건물 아님)';
  }
  function svg(c, mode, selected, thumb) {
    var il = c.illus || ILLUS[c.illustration_id], o = '', badges = '', plain = thumb === 'static', bare = thumb && !plain;   // static: 누르는 기능 없이 이름만 읽히는 그림
    var hasReview = c.items.some(function (i) { return i.status === 'review'; });
    var title = { now: (hasReview ? '위반 상태 예시' : '변경된 상태 예시') + '(개념도)', before: '변경 전 가상 예시', after: '원상복구한 뒤 예시(개념도)' }[mode];
    // 대체 텍스트: 어디가 어떻게 달라졌는지를 짧게(위반 여부는 단정하지 않음)
    var changedNames = il.parts.filter(function (p) { return itemsOf(c, p.id).length; }).map(function (p) { return p.label; });
    var alt = mode === 'before' ? title + ' — 바꾸기 전 모습을 나타낸 도식' : title + ' — ' + changedNames.join(', ') + ' 위치를 표시한 도식';
    if (c.alts && c.alts[mode]) alt = c.alts[mode];
    o += '<rect x="-300" y="-80" width="1060" height="460" fill="#f6f9fd"/>' + (il.plan ? '' : '<rect x="-300" y="235" width="1060" height="140" fill="#cfd5dc"/>');
    il.parts.forEach(function (p) {
      var st = partState(c, p); if (!st) return;
      if (mode === 'before') { if (!p.base) return; st = 'keep'; }
      var ghost = mode === 'after' && st === 'review' && !p.base;
      if (ghost) st = 'restored';
      if (mode === 'after' && st === 'review' && p.base) st = 'back';
      var s = ST[st], its = itemsOf(c, p.id), clickable = !thumb && mode === 'now' && its.length > 0, b = p.box;
      var name = p.label + ' — ' + (c.names && c.names[ghost ? 'ghost' : st] || (ghost ? '원상복구한 뒤 없어지는 부분' : s.label));   // 현장 사례는 단정하지 않는 이름(c.names)을 씁니다
      o += '<g class="rs-part' + (selected === p.id ? ' sel' : '') + '" data-part="' + p.id + '" data-state="' + (ghost ? 'ghost' : st) + '"' + (clickable ? ' tabindex="0" role="button" aria-label="' + HC.ui.esc(name) + ' — 눌러서 설명 보기"' : (bare ? '' : ' role="img" aria-label="' + HC.ui.esc(name) + '"')) + '>' +
        shape(p, s, ghost) + '<rect class="rs-hit" x="' + (b[0] - 6) + '" y="' + (b[1] - 6) + '" width="' + Math.max(b[2] + 12, 60) + '" height="' + Math.max(b[3] + 12, 60) + '" fill="transparent"/></g>';
      if (p.look === 'plan') badges += planText(p, s);
      var m = ghost ? '✓' : s.mark;
      var bx = p.look === 'stair' ? b[0] + b[2] * 0.28 : b[0] + b[2] / 2, by = p.look === 'stair' ? b[1] + b[3] * 0.72 : b[1] + Math.min(b[3] / 2, 40);
      if (p.look === 'garden' && st === 'back') { bx = b[0] + b[2] - 14; by = b[1] - 14; }
      if (p.look === 'inside') { bx = b[0] + b[2] - 2; by = b[1] - 2; }   // 안쪽 그림을 가리지 않게 모서리에
      if (p.look === 'link') by = b[1] + 34;
      if (p.look === 'awning') by = b[1] + 6;   // 나무를 가리지 않게 옆으로   // 계단은 채워진 안쪽에 표시
      if (m && p.look !== 'lot' && p.look !== 'plan') badges += '<g aria-hidden="true" pointer-events="none"><circle cx="' + bx + '" cy="' + by + '" r="12" fill="#fff" stroke="' + s.stroke + '" stroke-width="2"/><text x="' + bx + '" y="' + (by + 5) + '" text-anchor="middle" font-size="15" font-weight="700" fill="' + s.stroke + '">' + m + '</text></g>';
    });
    return '<svg class="rs-svg" viewBox="' + frame(il, c).join(' ') + '"' + (bare ? ' aria-hidden="true" focusable="false"' : ' role="group" aria-label="' + HC.ui.esc(alt) + '"' + (il.desc && mode === 'now' && selected !== undefined ? ' aria-describedby="rsFigDesc"' : '')) + '>' + o + badges + '</svg>';
  }
  function legend(c, after) {
    var used = {}; ILLUS[c.illustration_id].parts.forEach(function (p) { var s = partState(c, p); if (!s || p.look === 'lot') return; used[s] = 1; if (after && s === 'review') used[p.base ? 'back' : 'restored'] = 1; });
    return '<ul class="rs-legend" aria-label="표시 설명">' + Object.keys(ST).filter(function (k) { return used[k]; }).map(function (k) {
      return '<li><span class="rs-sw" style="background:' + ST[k].fill + ';border:2px ' + (ST[k].dash ? 'dashed' : 'solid') + ' ' + ST[k].stroke + ';color:' + ST[k].stroke + '">' + ST[k].mark + '</span>' + ST[k].label + '</li>'; }).join('') + '</ul>';
  }
  function detail(c, partId) {
    var its = itemsOf(c, partId); if (!its.length) return '';
    return its.map(function (it) {
      var s = ST[it.status], need = it.status === 'verify' ? '경우에 따라 위반이 아닐 수 있습니다. 승인도면과 현장을 견주어 보면 알 수 있습니다.' :
        '원상복구 범위는 시정명령서와 승인도면으로 정해집니다. 해체 방법과 순서는 건축사 등 전문가와 정합니다.';
      return '<article class="rs-detail" data-status="' + it.status + '"><h3>' + HC.ui.esc(it.name) + ' <span class="rs-chip" style="border-color:' + s.stroke + ';color:' + s.stroke + '">' + s.label + '</span></h3><dl>' +
        '<dt>어떤 행위인가요</dt><dd>' + HC.ui.esc(it.act) + '</dd>' +
        '<dt>이런 경우가 해당합니다</dt><dd><ul>' + it.examples.map(function (x) { return '<li>' + HC.ui.esc(x) + '</li>'; }).join('') + '</ul></dd>' +
        '<dt>왜 문제가 되나요</dt><dd>' + HC.ui.esc(it.issue) + '</dd>' +
        '<dt>어떻게 바로잡나요(일반)</dt><dd>' + HC.ui.esc(it.fix) + '</dd>' +
        '<dt>먼저 확인할 것</dt><dd>' + HC.ui.esc(it.check) + '<br><span class="small muted">확인자료: ' + DOCS.join(', ') + '</span></dd>' +
        '<dt>함께 살펴볼 것</dt><dd>' + need + '</dd></dl></article>'; }).join('');
  }
  function srcList(keys) {
    return '<ul class="law-list rs-src">' + keys.map(function (k) { var x = D.sources[k]; return '<li><span class="rs-org">' + HC.ui.esc(x.org) + '</span><a href="' + HC.ui.esc(x.url) + '" target="_blank" rel="noopener noreferrer">' + HC.ui.esc(x.title) + '</a>' + (x.date ? ' <span class="small muted">' + HC.ui.esc(x.date) + '</span>' : '') + '</li>'; }).join('') + '</ul>';
  }

  /* ── 3. 화면 ─────────────────────────────────────────────────── */
  var TABS = [['overview', '유형 개요'], ['where', '어디를 원상복구하나요?'], ['compare', '변경 전후 비교'], ['process', '처리 흐름·근거'], ['check', '원상복구 체크리스트']];
  var st = { id: null, tab: 'overview', part: null, zoom: 1, done: {}, nj: null };
  var KEY = 'hc-restoration-v2';
  function $(id) { return document.getElementById(id); }
  function e(s) { return HC.ui.esc(s); }
  function load() { try { st.done = JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; } catch (x) { st.done = {}; } }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st.done)); } catch (x) { /* 무시 */ } }
  function chip(c) { return '<span class="rs-status" data-s="유형">' + e(c.violation_type) + '</span>'; }
  var NOTICE = '<p class="small muted rs-notice">일반적인 유형 안내입니다. 실제 원상복구 범위는 시정명령서와 승인도면, 현장 조건에 따라 정해집니다.</p>';

  function listView() {
    return '<p class="muted">해체·원상복구 대상이 되기 쉬운 위반건축물 유형 ' + D.cases.length + '가지를 법령과 공개 자료를 바탕으로 정리했습니다. 내 상황과 비슷한 유형을 골라 그림으로 확인하세요. 특정 건물의 사례가 아니며, 사진을 올리거나 분석하지 않습니다.</p>' + NOTICE + (HC.nj ? HC.nj.entry() : '') + '<h2 class="lg-h">유형 ' + D.cases.length + '가지</h2>' +
      '<ul class="rs-list">' + D.cases.map(function (c) {
        return '<li><button type="button" class="lg-card rs-card" data-id="' + c.case_id + '"><span class="rs-thumb" aria-hidden="true">' + svg(c, 'now', null, true) + '</span><span class="rs-card-t"><strong>' + e(c.title) + '</strong><span class="small">' + '흔한 곳: ' + e(c.where) + '</span>' + chip(c) + '</span></button></li>'; }).join('') + '</ul>' +
      '<h2 class="lg-h">위반건축물이 되면 생길 수 있는 일</h2><ul class="rs-items">' + D.effects.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>' +
      '<h2 class="lg-h">위반 여부는 이렇게 살펴봅니다</h2><ol class="rs-basics">' + D.basics.map(function (x) { return '<li><strong>' + e(x[0]) + '</strong><span>' + e(x[1]) + '</span></li>'; }).join('') + '</ol>' +
      '<h2 class="lg-h">자주 하는 오해</h2><ul class="rs-myths">' + D.myths.map(function (x) { return '<li><span class="rs-myth-q">“' + e(x[0]) + '”</span><span class="rs-myth-a">' + e(x[1]) + '</span></li>'; }).join('') + '</ul>' +
      '<h2 class="lg-h">공사·매매·임대 전에 살펴볼 것</h2><ul class="rs-items">' + D.before.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>' +
      REFBTN + '<p class="small muted">기간·횟수·감경 기준은 지역마다 달라 싣지 않았습니다. 자료 확인일 ' + e(D.verifiedAt) + '</p>';
  }
  var REFBTN = '<p class="ph-noprint rs-refs"><button type="button" class="btn btn-ghost rs-refs-btn">자료 출처 및 관련 법령</button></p>';
  function lawUrl(l) { return 'https://www.law.go.kr/법령/' + l.law.replace(/ /g, ''); }
  /** 통합 참고자료 화면: 법령 / 중앙행정기관 자료 / 화면 제작 기준 (지방자치단체·언론 자료는 화면에 내지 않음) */
  function refsView() {
    var keys = Object.keys(D.sources), by = function (k) { return keys.filter(function (x) { return D.sources[x].kind === k; }); };
    var item = function (x) { return '<li><span class="rs-org">' + e(x.org) + '</span><a href="' + e(x.url) + '" target="_blank" rel="noopener noreferrer">' + e(x.title) + '<span class="sr-only"> (새 창)</span></a>' + (x.date ? ' <span class="small muted">' + e(x.date) + '</span>' : '') + (x.unverified ? UNV : '') + '</li>'; };
    var UNV = ' <span class="small muted">(원문 확인 필요)</span>';
    return '<button type="button" class="btn btn-ghost ph-noprint" id="rsRefsBack">← ' + (st.id || st.nj ? '안내로 돌아가기' : '유형 목록') + '</button><h2 class="rs-title">자료 출처 및 관련 법령</h2>' +
      '<p class="muted">유형 안내와 관련된 법령과 중앙행정기관 자료입니다. 제목을 누르면 원문이 새 창으로 열립니다.</p>' +
      '<h3 class="lg-h">법령</h3><ul class="law-list rs-src">' + Object.keys(D.laws).map(function (k) { var l = D.laws[k]; return '<li><span class="rs-org">' + e(l.title) + '</span><a href="' + e(lawUrl(l)) + '" target="_blank" rel="noopener noreferrer">' + e(l.law + ' ' + l.article) + '<span class="sr-only"> (새 창)</span></a>' + (l.unverified ? UNV : '') + '</li>'; }).join('') + '</ul>' +
      '<p class="small muted">조문은 개정될 수 있으며 최신 내용은 국가법령정보센터에서 볼 수 있습니다.</p>' +
      '<h3 class="lg-h">중앙행정기관 자료</h3><ul class="law-list rs-src">' + by('gov').map(function (k) { return item(D.sources[k]); }).join('') + '</ul>' +
      '<h3 class="lg-h">웹 접근성 제작기법</h3><ul class="law-list rs-src">' + D.guides.map(item).join('') + '</ul>' +
      '<p class="small muted">기간·횟수·감경 기준은 지역마다 달라 싣지 않았습니다. 자료 확인일 ' + e(D.verifiedAt) + '</p>';
  }
  function panel(c) {
    var f = fields(c), h = '';
    if (st.tab === 'overview') {
      var many = c.items.length > 1, lead = function (i) { return many ? '<strong>' + e(i.name) + '</strong> — ' : ''; };
      h = '<figure class="rs-fig">' + svg(c, 'now', undefined, 'static') + '<figcaption class="small muted">' + e(caption(c, 'now')) + '</figcaption></figure>' + legend(c) +
        '<h3 class="lg-h">어느 부분을 살펴봐야 하나요?</h3><ul class="rs-items">' + c.items.map(function (i) { return '<li><strong>' + e(i.name) + '</strong> — ' + (i.status === 'verify' ? '경우에 따라 위반이 아닐 수 있어 승인도면과 견주어 봅니다.' : '원상복구를 검토하는 부분입니다.') + '<br><span class="small">' + e(i.check) + '</span></li>'; }).join('') + '</ul>' +
        '<h3 class="lg-h">이런 경우가 해당합니다</h3><ul class="rs-items">' + c.items.map(function (i) { return i.examples.map(function (x) { return '<li>' + e(x) + '</li>'; }).join(''); }).join('') + '</ul>' +
        '<h3 class="lg-h">어떻게 확인하고 조치하나요?</h3><ol class="rs-steps"><li><strong>확인</strong><span>시정명령서(받은 경우), 승인도면, 건축물대장을 현장과 견주어 봅니다.</span></li>' +
        '<li><strong>바로잡는 방법(일반)</strong><span>' + c.items.map(function (i) { return lead(i) + e(i.fix); }).join('<br>') + '</span></li>' +
        '<li><strong>철거가 필요할 때</strong><span>해체 허가·신고 대상인지 먼저 살펴봅니다. 자세한 순서는 「처리 흐름·근거」에 있습니다.</span></li></ol>' +
        '<h3 class="lg-h">유의사항</h3>' + (c.status_note ? '<p>' + e(c.status_note) + '</p>' : '') + NOTICE +
        '<p class="small muted">흔한 곳: ' + e(c.where) + ' · 자료 확인일 ' + e(f.last_verified_at) + '</p>' + REFBTN;
    } else if (st.tab === 'where') {
      h = '<p class="muted">그림에서 표시된 부분을 누르면 설명이 나옵니다. 키보드는 Tab으로 옮기고 Enter로 엽니다. 색 표시는 이해를 돕는 예시이며 법적 철거명령의 범위를 정하지 않습니다.</p>' +
        '<div class="ph-row ph-noprint" role="group" aria-label="그림 크기"><button type="button" class="btn btn-ghost" id="rsZoomOut" aria-label="그림 작게">－ 작게</button><button type="button" class="btn btn-ghost" id="rsZoomIn" aria-label="그림 크게">＋ 크게</button><button type="button" class="btn btn-ghost" id="rsZoom0">원래 크기</button></div>' +
        '<div class="rs-stage" id="rsStage"><div class="rs-zoom" style="width:' + (st.zoom * 100) + '%">' + svg(c, 'now', st.part || c.items[0].part) + '</div></div><p class="small muted rs-cap">' + e(caption(c, 'now')) + '</p>' + (ILLUS[c.illustration_id].desc ? '<p class="small" id="rsFigDesc">' + e(ILLUS[c.illustration_id].desc) + '</p>' : '') + legend(c) +
        '<div id="rsDetail">' + detail(c, st.part || c.items[0].part) + '</div>' +
        '<div class="print-only">' + c.items.map(function (i) { return detail(c, i.part); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join('') + '</div>';
    } else if (st.tab === 'compare') {
      h = '<p class="muted">공식 도면이 아니라 이해를 돕는 개념도입니다. 「변경 전」은 승인된 원래 상태가 아니라 가상 예시입니다.</p><div class="rs-cmp">' +
        ['before', 'now', 'after'].map(function (m) { return '<figure>' + svg(c, m) + '<figcaption class="small">' + { before: '① 변경 전 가상 예시', now: f.restoration_review_parts.length ? '② 위반 상태 예시' : '② 변경된 상태 예시', after: '③ 원상복구한 뒤 예시' }[m] + '</figcaption></figure>'; }).join('') + '</div>' + legend(c, true) +
        (f.restoration_review_parts.length ? '' : '<p class="small muted">이 유형은 경우에 따라 위반이 아닐 수 있어 ②와 ③을 같게 그렸습니다.</p>');
    } else if (st.tab === 'process') {
      h = '<h3 class="lg-h">일반적인 처리 흐름</h3><ol class="rs-time">' + D.flow.map(function (t, i) { return '<li><strong>' + e(t[0]) + '</strong><p class="small">' + e(i === 0 && c.indoor ? D.flowIndoorFirst : t[1]) + '</p></li>'; }).join('') + '</ol>' +
        '<p class="small muted">단계별 기간과 이행강제금 부과 횟수·금액은 지역과 사안에 따라 다릅니다. 기한은 받으신 통지서에 적혀 있습니다. <a href="#procedure">해체신고 절차 보기</a></p>' +
        '<h3 class="lg-h">바로잡는 두 가지 길</h3><ol class="todo"><li><span><strong>원상복구</strong> — 위반 부분을 없애거나 원래 쓰임으로 되돌립니다. 해체가 필요하면 해체 허가·신고 대상인지 먼저 확인합니다.</span></li><li><span><strong>사후 허가·신고(추인)</strong> — 현행 기준에 맞는 경우에만 가능합니다. 건축사 등 전문가 상담으로 가능 여부를 알 수 있습니다.</span></li></ol>' +
        '<h3 class="lg-h">위반건축물이 되면 생길 수 있는 일</h3><ul class="rs-items">' + D.effects.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>' +
        '<h3 class="lg-h">관련 법령</h3><ul class="law-list">' + c.related_laws.map(function (k) { var l = D.laws[k]; return '<li><strong>' + e(l.law + ' ' + l.article) + '</strong>' + e(l.title) + '</li>'; }).join('') + '</ul><p class="small muted">조문은 개정될 수 있으며 최신 내용은 국가법령정보센터에서 볼 수 있습니다. 자료 확인일 ' + e(D.verifiedAt) + '</p>' + REFBTN;
    } else {
      var done = st.done[c.case_id] || {};
      h = '<p class="muted">원상복구를 준비할 때 확인할 일입니다. 해체 방법이나 순서는 이 그림만으로 정할 수 없습니다.</p>' +
        (c.safety_considerations.length ? '<div class="note note-warn"><strong>안전 유의사항</strong><ul>' + c.safety_considerations.map(function (s) { return '<li>' + e(s) + '</li>'; }).join('') + '</ul></div>' : '') +
        '<p class="small" id="rsProg"></p><ul class="ph-proc">' + D.checklist.map(function (k) { return '<li><label class="opt"><input type="checkbox" class="rs-chk" value="' + k[0] + '"' + (done[k[0]] ? ' checked' : '') + '><span><span class="rs-ck"><span class="rs-ck-t"><strong>' + e(k[1]) + '</strong>' + (k[3] ? ' <em class="rs-chip rs-chip-pro">전문가 검토</em>' : '') + '</span><span class="small muted">' + e(k[2]) + '</span></span></span></label></li>'; }).join('') + '</ul>';
    }
    return h;
  }
  function caseView(c) {
    return '<button type="button" class="btn btn-ghost btn-sm ph-noprint" id="rsBack">← 유형 목록</button><p class="rs-kicker">유형 ' + (D.cases.indexOf(c) + 1) + ' · ' + e(c.violation_type) + '</p><h2 class="rs-title">' + e(c.title) + '</h2><p class="rs-lead">' + e(c.summary) + '</p>' +
      '<div class="rs-tabs ph-noprint" role="tablist" aria-label="유형 안내">' + TABS.map(function (t) { return '<button type="button" role="tab" id="rsTab-' + t[0] + '" aria-selected="' + (st.tab === t[0]) + '" aria-controls="rsPanel" tabindex="' + (st.tab === t[0] ? 0 : -1) + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="rs-panel" id="rsPanel" role="tabpanel" aria-labelledby="rsTab-' + st.tab + '" tabindex="0">' + panel(c) + '</div>' +
      '<div class="print-only rs-printall">' + TABS.filter(function (t) { return t[0] !== st.tab; }).map(function (t) { var keep = st.tab; st.tab = t[0]; var x = '<h3>' + t[1] + '</h3>' + panel(c); st.tab = keep; return x; }).join('') +
      '<p>주의: 이 출력물은 공식 시정명령서, 해체계획서, 철거 지시서가 아닙니다. 출력일 ' + e(HC.ui.today()) + ' · 자료 검증일 ' + e(D.verifiedAt) + '</p></div>' +
      '<div class="ph-actions ph-noprint rs-actions"><button type="button" class="btn btn-ghost btn-sm" id="rsPrint">인쇄 또는 PDF로 저장</button><p class="small muted">출력물은 공식 시정명령서·해체계획서·철거 지시서가 아닙니다.</p></div>';
  }
  function render() {
    var root = $('restorationRoot'); if (!root) return;
    var c = st.id && getCase(st.id);
    root.innerHTML = st.refs ? refsView() : st.nj ? HC.nj.view(st, function (id) { return getCase(id).title; }) : c ? caseView(c) : listView();
    bind(st.refs || st.nj ? null : c);
    if (HC.nj && !st.refs) HC.nj.bind(st, render, say);
    var focusH = function () { var h = $('h-restoration'); if (h) h.focus(); };
    Array.prototype.forEach.call(document.querySelectorAll('.rs-refs-btn'), function (b) { b.addEventListener('click', function () { st.refs = true; render(); window.scrollTo(0, 0); focusH(); say('자료 출처 및 관련 법령 화면이 열렸습니다.'); }); });
    var rb = $('rsRefsBack'); if (rb) rb.addEventListener('click', function () { st.refs = false; render(); window.scrollTo(0, 0); focusH(); });
  }
  function progress(c) { var p = $('rsProg'); if (p) p.textContent = '확인 ' + document.querySelectorAll('.rs-chk:checked').length + ' / ' + D.checklist.length; }
  function bind(c) {
    var on = function (id, ev, fn) { var el = $(id); if (el) el.addEventListener(ev, fn); };
    Array.prototype.forEach.call(document.querySelectorAll('.rs-card'), function (b) { b.addEventListener('click', function () { st.id = b.getAttribute('data-id'); st.tab = 'overview'; st.part = null; st.zoom = 1; render(); window.scrollTo(0, 0); var h = $('h-restoration'); if (h) h.focus(); say(getCase(st.id).title + ' 안내가 열렸습니다.'); }); });
    if (!c) return;
    on('rsBack', 'click', function () { st.id = null; render(); var h = $('h-restoration'); if (h) h.focus(); say('유형 목록으로 돌아왔습니다.'); });
    on('rsPrint', 'click', function () { window.print(); });
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.rs-tabs [role="tab"]'));
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { st.tab = t.getAttribute('data-tab'); render(); $('rsTab-' + st.tab).focus(); say(t.textContent + ' 내용이 아래에 표시되었습니다.'); });
      t.addEventListener('keydown', function (ev) { var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0; if (!d) return; ev.preventDefault(); st.tab = TABS[(i + d + TABS.length) % TABS.length][0]; render(); $('rsTab-' + st.tab).focus(); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('#rsStage .rs-part[role="button"]'), function (g) {
      var open = function () { st.part = g.getAttribute('data-part'); render(); var again = document.querySelector('#rsStage .rs-part[data-part="' + st.part + '"]'); if (again) again.focus(); var it = itemsOf(c, st.part)[0]; if (it) say(it.name + '. ' + it.act + '. 자세한 설명이 그림 아래에 표시되었습니다.'); };
      g.addEventListener('click', open);
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(); } });
    });
    on('rsZoomIn', 'click', function () { st.zoom = Math.min(2.5, st.zoom + 0.5); render(); });
    on('rsZoomOut', 'click', function () { st.zoom = Math.max(1, st.zoom - 0.5); render(); });
    on('rsZoom0', 'click', function () { st.zoom = 1; render(); });
    Array.prototype.forEach.call(document.querySelectorAll('.rs-chk'), function (k) { k.addEventListener('change', function () { (st.done[c.case_id] = st.done[c.case_id] || {})[k.value] = k.checked; save(); progress(c); }); });
    progress(c);
  }
  /** 화면낭독기 알림: 화면을 다시 그려도 남아 있는 알림 칸에 바뀐 내용을 한 문장으로 적습니다. */
  function say(text) {
    var root = $('restorationRoot'), live = $('rsLive'); if (!root) return;
    if (!live) { live = document.createElement('p'); live.id = 'rsLive'; live.className = 'sr-only'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); root.parentNode.insertBefore(live, root.nextSibling); }
    live.textContent = ''; setTimeout(function () { live.textContent = text; }, 60);
  }
  function open() { load(); st.refs = false; st.nj = null; render(); }

  return { ST: ST, ILLUS: ILLUS, getCase: getCase, partState: partState, fields: fields, audit: audit, svg: svg, say: say, frame: frame, caption: caption, detail: detail, refsView: refsView, render: open, _state: st };
})();

