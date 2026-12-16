/* js/app.js */
/*
 * 화면 전환(메뉴 이동)과 공통 화면 그리기
 * 주소 끝의 #이름(예: #faq)에 따라 해당 화면만 보여 줍니다.
 * 서버 없이 index.html 을 열어도 동작하고, 게시된 링크로도 동작합니다.
 */
var HC = window.HC = window.HC || {};

/* ── 공통 도구 ───────────────────────────────────────────── */
HC.ui = {
  /** 기관 표시 한 줄(부서·전화번호는 data/contacts.js 에 값이 있을 때만 붙습니다) */
  officeLine: function () {
    var o = HC.config.office;
    return [o.org, o.dept, o.phone].filter(Boolean).join(' ').replace(/\u2060/g, '') + (o.phone ? '' : ' (' + o.guide + ')');
  },
  /** 누르면 전화 앱이 열리는 번호(문의 번호는 data/contacts.js 한 곳에서 관리) */
  tel: function (phone) {
    var e = HC.ui.esc;
    return '<a class="tel-link" href="tel:' + e(String(phone).replace(/[^0-9+]/g, '')) + '"><b>' + e(phone) + '</b></a>';
  },
  esc: function (s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  },
  /* 검증 상태 배지는 화면에 표시하지 않습니다(2026-10-29 담당자 요청).
     검증 상태는 legal-data.js 에 그대로 기록되며, 자동 판정에는 계속 '검증 완료' 기준만 사용합니다. */
  statusBadge: function () { return ''; },
  checkBadge: function () { return ''; },
  today: function () {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  },
  link: function (url, text) {
    return '<a href="' + HC.ui.esc(url) + '" target="_blank" rel="noopener noreferrer">' + HC.ui.esc(text) + '</a>';
  },
  /**
   * 글자 복사. 복사가 막힌 환경이면 글상자를 펼쳐 직접 길게 눌러 복사하도록 안내합니다.
   * 반드시 버튼을 누른 순간(click 처리 안)에서 불러야 합니다.
   */
  copy: function (text, msgEl) {
    function fallback() {
      var ta = msgEl.parentNode.querySelector('textarea.copy-fallback');
      if (!ta) {
        ta = document.createElement('textarea');
        ta.className = 'copy-fallback';
        ta.readOnly = true;
        ta.setAttribute('aria-label', '복사할 내용');
        msgEl.parentNode.insertBefore(ta, msgEl.nextSibling);
      }
      ta.value = text;
      ta.focus();
      ta.select();
      msgEl.textContent = '아래 글상자를 길게 눌러 전체 선택 후 복사해 주세요.';
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          msgEl.textContent = '복사했습니다. 메모장이나 문자에 붙여 넣을 수 있습니다.';
        }, fallback);
      } else { fallback(); }
    } catch (e) { fallback(); }
  },
  ICONS: {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M8.5 13l2.5 2.5 4.5-5"/></svg>',
    doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5V8h4M10 12.5h5M10 16h5"/></svg>',
    route: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="6" cy="18" r="2"/><path d="M8 6h5a3 3 0 0 1 3 3v1M16 14v1a3 3 0 0 1-3 3H8"/></svg>',
    pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l1-4 9.5-9.5 3 3L9 18z"/><path d="M13.5 7.5l3 3"/></svg>',
    mask: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9c3-2 13-2 16 0v3c0 4-4 7-8 7s-8-3-8-7z"/><path d="M9 13h6"/></svg>',
    won: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7l3.5 11L12 8l4.5 10L20 7"/><path d="M3.5 11h17M3.5 14h17"/></svg>',
    help: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.7v.5"/><path d="M12 16.8v.2"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4h3l1.5 4-2 1.5a10 10 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 4.5 6a2 2 0 0 1 2-2z"/></svg>',
    chev: '<svg class="row-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'
  }
};

/* ── 처음 화면 ───────────────────────────────────────────── */
HC.homeMenu = [
  { href: '#restoration', icon: 'check', title: '위반건축물 유형으로 보기', desc: '옥상 증축, 베란다, 컨테이너 등 13가지 유형을 그림으로 확인' },
  { href: '#diagnosis', icon: 'check', title: '해체신고·허가 대상 자가진단', desc: '질문에 답하면 확인할 사항을 정리' },
  { href: '#procedure', icon: 'route', title: '신청 절차 13단계', desc: '대상 확인부터 해체공사 완료 신고까지' },
  { href: '#checklist', icon: 'doc', title: '제출서류 체크리스트', desc: '내 상황에 맞는 서류만 골라 보기' },
  { href: '#architect', icon: 'pen', title: '건축사 상담 준비', desc: '해체계획서 의뢰 전 알아둘 점', upcoming: true },
  { href: '#asbestos', icon: 'mask', title: '석면조사 안내', desc: '조사 대상·제출서류·서식(안)', upcoming: true },
  { href: '#estimate', icon: 'won', title: '철거공사 견적 준비', desc: '견적서에서 확인할 항목', upcoming: true },
  { href: '#faq', icon: 'help', title: '자주 묻는 질문', desc: '민원인이 많이 묻는 16가지' },
  { href: '#ask', icon: 'help', title: 'AI 상담(근거 기반)', desc: '궁금한 점을 물으면 안내자료의 근거와 함께 답변' },
  { href: '#contact', icon: 'phone', title: '담당부서 문의', desc: '경기도 남양주시 · 문의·신청 경로 안내' }
];

function rowLink(m) {
  var e = HC.ui.esc;
  return '<li><a href="' + m.href + '"><span class="row-ico">' + HC.ui.ICONS[m.icon] + '</span>' +
    '<span class="row-text"><strong>' + e(m.title) + '</strong><span>' + e(m.desc) + '</span>' +
    '</span>' + HC.ui.ICONS.chev + '</a></li>';
}

function renderHome() {
  var e = HC.ui.esc, c = HC.config;
  document.getElementById('homeMenu').innerHTML = HC.homeMenu.map(rowLink).join('');
  document.getElementById('homeFacts').innerHTML =
    fact('처리기간', c.application.period, '보완 기간 제외') +
    fact('행정 수수료', c.application.fee, '전문가·업체 비용은 별도');
  document.getElementById('homeContact').innerHTML =
    '<div class="note note-warn"><strong>위반건축물을 철거하나요?</strong><p>위반건축물도 일반 건축물과 같이 해체허가·신고 절차를 거칩니다. 절차·제출서류·자주 묻는 질문에서 <span class="cond-chip">위반건축물인 경우</span> 표시가 붙은 내용을 함께 확인하세요.</p></div>' +
    '<div class="note"><strong>궁금한 점은 담당부서에 물어보세요</strong>' +
    '<p>' + e(c.office.org) + (c.office.phone ? ' ' + e(c.office.dept) + ' · ' + HC.ui.tel(c.office.phone) : ' · ' + e(c.office.guide) + '에 문의하세요. <a href="#contact">문의·신청 경로 보기</a>') + '</p></div>';
  // 시범운영 안내(문구는 data/contacts.js 의 pilot 에서 관리)
  if (!c.officialApproved && c.pilot) {
    document.getElementById('pilotNotice').innerHTML =
      '<details class="pilot" id="pilot"><summary><span class="pilot-tag">시범운영</span>' + e(c.pilot.short) + '</summary>' +
      c.pilot.notice.map(function (t) { return '<p>' + e(t) + '</p>'; }).join('') + '</details>';
  }
}
function fact(k, v, n) {
  var e = HC.ui.esc;
  return '<div class="fact"><span class="k">' + e(k) + '</span><span class="v">' + e(v) + '</span><span class="n">' + e(n) + '</span></div>';
}

/* ── 절차 안내 ───────────────────────────────────────────── */
function renderProcedure() {
  var e = HC.ui.esc, c = HC.config;
  var blcm = c.links.filter(function (l) { return l.id === 'blcm'; })[0];
  document.getElementById('applyInfo').innerHTML =
    '<div class="panel panel-plain"><h2 class="list-title">신청하는 곳</h2><dl class="kv">' +
    '<dt>온라인</dt><dd>' + HC.ui.link(blcm.url, blcm.name) + '</dd>' +
    '<dt>방문</dt><dd>' + e(c.office.dept ? c.office.org + ' ' + c.office.dept + (c.office.location ? ' (' + c.office.location + ')' : '') : c.office.guide) + '</dd>' +
    '<dt>처리기간</dt><dd>' + e(c.application.period) + ' ' + HC.ui.statusBadge(HC.legalData['ADMIN-PERIOD'].status) + '</dd>' +
    '<dt>수수료</dt><dd>행정 수수료 ' + e(c.application.fee) + ' ' + HC.ui.statusBadge(HC.legalData['ADMIN-FEE'].status) + '</dd>' +
    '<dt>신청 서식</dt><dd>' + HC.ui.link(HC.forms.demolition.url, HC.forms.demolition.name + ' [' + HC.forms.demolition.no + ']') + '</dd>' +
    '</dl></div>';

  document.getElementById('procedureList').innerHTML = HC.procedures.map(function (s) {
    var prep = s.prepare.length
      ? '<ul>' + s.prepare.map(function (p) { return '<li>' + e(p) + '</li>'; }).join('') + '</ul>'
      : '<span>없음</span>';
    return '<li class="' + s.kind + '"><span class="tl-no" aria-hidden="true">' + s.no + '</span>' +
      '<details class="tl-card"><summary><span class="tl-title"><span class="sr-only">' + s.no + '단계. </span>' + e(s.title) + '</span>' +
      (s.cond ? '<span class="cond-chip">' + e(s.cond) + '</span>' : '') +
      '<span class="tl-meta"><span class="who">' + (s.kind === 'office' ? '행정기관이 하는 일' : '내가 하는 일') + '</span>' + HC.ui.checkBadge(s.needsCheck) + '</span></summary>' +
      '<div class="tl-body">' +
      '<div><b>무엇을 하나요?</b>' + e(s.what) + '</div>' +
      '<div><b>왜 필요한가요?</b>' + e(s.why) + '</div>' +
      '<div><b>어디서 도움을 받나요?</b>' + e(s.help) + '</div>' +
      '<div><b>무엇을 준비하나요?</b>' + prep + '</div>' +
      '<div><b>비용은?</b>' + e(s.cost) + '</div>' +
      (s.finders ? '<div><b>' + e(s.finders.title) + '</b>' + finderList(s.finders.key) + '</div>' : '') +
      (s.forms ? '<div><b>관련 서식</b>' + s.forms.map(function (k) { return formLink(HC.forms[k]); }).join('') +
        (s.formNote ? '<span class="muted">' + e(s.formNote) + '</span>' : '') + '</div>' : '') +
      (s.next ? '<div><b>다음 단계</b>' + e(s.next) + '</div>' : '') +
      '</div></details></li>';
  }).join('');

  document.getElementById('officeFlow').innerHTML = HC.officeFlow.map(function (f) { return '<li>' + e(f) + '</li>'; }).join('');
}

/** 서식 바로가기 한 줄: 서식명·번호·근거 + 국가법령정보센터 링크 */
function formLink(f) {
  var e = HC.ui.esc;
  return '<a class="form-link" href="' + e(f.url) + '" target="_blank" rel="noopener noreferrer">' +
    '<span><strong>' + e(f.name) + '</strong><span>' + e(f.no) + ' · ' + e(f.basis) + ' · 국가법령정보센터 044-200-6788</span></span>' + HC.ui.ICONS.chev + '</a>';
}

/** 공식 경로 목록(전문가·업체·조사기관). 경로 안내(steps)가 있으면 순서대로 표시 */
var FINDER_INTRO = {
  expertFinders: '아래 공식 경로에서 찾을 수 있습니다. 행정기관은 특정 전문가를 추천하지 않으며, 비용과 작업 범위는 여러 곳에 상담해 비교해 보세요.',
  contractorFinders: '아래 공식 경로에서 등록 여부를 확인할 수 있습니다. 행정기관은 특정 업체를 추천하거나 보증하지 않습니다.',
  asbestosFinders: '아래 공식 경로에서 찾을 수 있습니다. 행정기관은 특정 기관을 추천하지 않습니다.',
  planForms: '국토안전관리원이 배포한 표준서식입니다. 신고 대상은 직접 작성한 해체계획서도 건축사 또는 해당 기술사의 검토·서명날인을 받아야 하고, 허가 대상은 건축사 또는 해당 기술사가 작성해야 합니다(건축물관리법 제30조제4항·제5항).'
};
function finderList(key) {
  var e = HC.ui.esc;
  key = key || 'expertFinders';
  return (FINDER_INTRO[key] ? '<p>' + e(FINDER_INTRO[key]) + '</p>' : '') +
    HC.config[key].map(finderItem).join('');
}
/** 안내처 한 곳: 바로가기 + 화면에서 고를 항목(예시) + 순서 안내 + 근거 + 공식 문의 전화 */
function finderItem(f) {
  var e = HC.ui.esc;
  return '<div class="finder"><a class="form-link" href="' + e(f.url) + '" target="_blank" rel="noopener noreferrer"><span><strong>' + e(f.name) + '</strong>' +
    '<span>' + e(f.desc) + '</span></span>' + HC.ui.ICONS.chev + '</a>' +
    (f.picks ? '<div class="picks" aria-label="화면에서 이렇게 입력하세요"><span class="picks-title">화면에서 이렇게 ' + (f.picks.some(function (p) { return p[2] === 'input'; }) ? '고르고 입력하세요' : '고르세요') + '</span>' +
      f.picks.map(function (p) {
        return p[2] === 'input'
          ? '<span class="pick pick-input"><span class="pick-k">' + e(p[0]) + '</span><span class="pick-v">' + e(p[1]) + '<span class="caret" aria-hidden="true"></span></span><span class="pick-note">직접 입력</span></span>'
          : '<span class="pick"><span class="pick-k">' + e(p[0]) + '</span><span class="pick-v">' + e(p[1]) + ' ▾</span></span>';
      }).join('') +
      '<span class="pick pick-btn">검색</span></div>' : '') +
    (f.steps ? '<ol class="finder-steps">' + f.steps.map(function (st) { return '<li>' + e(st) + '</li>'; }).join('') + '</ol>' : '') +
    (f.basis ? '<p class="finder-basis">' + e(f.basis) + '</p>' : '') +
    (f.phone ? '<p class="finder-tel">문의: ' + e(f.phoneLabel) + ' <b>' + e(f.phone) + '</b></p>' : '') +
    '</div>';
}

/* ── 자주 묻는 질문 ──────────────────────────────────────── */
function renderFaq(keyword) {
  var e = HC.ui.esc;
  var kw = (keyword || '').replace(/[\s,]+/g, '').toLowerCase();
  var list = HC.faq.filter(function (f) {
    if (!kw) return true;
    return (f.q + f.short + f.detail).replace(/[\s,]+/g, '').toLowerCase().indexOf(kw) !== -1;
  });
  document.getElementById('faqCount').textContent = kw ? '검색 결과 ' + list.length + '건' : '전체 ' + list.length + '건';
  document.getElementById('faqList').innerHTML = list.length ? list.map(function (f) {
    return '<details class="acc"><summary><span>' + (f.cond ? '<span class="cond-chip">' + e(f.cond) + '</span>' : '') + e(f.q) + HC.ui.checkBadge(f.needsCheck) + '</span></summary>' +
      '<div class="acc-body"><p class="acc-short">' + e(f.short) + '</p><p>' + e(f.detail) + '</p>' +
      (f.items ? '<ul class="acc-items">' + f.items.map(function (t) { return '<li>' + e(t) + '</li>'; }).join('') + '</ul>' : '') +
      (f.tip ? '<p class="muted">' + e(f.tip) + '</p>' : '') +
      (f.links.length ? '<ul class="acc-links">' + f.links.map(function (l) { return '<li>' + HC.ui.link(l.url, l.name) + '</li>'; }).join('') + '</ul>' : '') +
      '</div></details>';
  }).join('') : '<p class="empty-note">검색 결과가 없습니다. 다른 낱말로 찾아보시거나 담당부서에 물어보세요.</p>';
}

/* ── 담당부서 문의 ───────────────────────────────────────── */
function renderContact() {
  var e = HC.ui.esc, c = HC.config, o = c.office;
  var nyjLink = c.links.filter(function (l) { return l.id === 'nyj'; })[0], blcmLink = c.links.filter(function (l) { return l.id === 'blcm'; })[0];
  document.getElementById('contactBody').innerHTML =
    '<div class="call-card">' +
    '<p class="dept">' + e(o.org) + (o.dept ? ' ' + e(o.dept) : '') + '</p>' +
    (o.phone ?
      '<p class="tel-num" id="telNum">' + e(o.phone) + '</p>' +
      '<div class="call-btns"><a class="btn btn-primary" href="tel:' + e(o.phone.replace(/-/g, '')) + '">전화 걸기</a>' +
      '<button type="button" class="btn btn-ghost" id="telCopy">번호 복사</button></div>' +
      '<p class="copy-msg" id="telCopyMsg" role="status"></p>'
      :
      '<p>건축물 해체 허가·신고에 관한 문의는 <strong>' + e(o.guide) + '</strong>에 하시면 됩니다. 부서와 연락처는 남양주시청 누리집에서 확인할 수 있습니다.</p>' +
      '<div class="call-btns"><a class="btn btn-primary" href="' + e(nyjLink.url) + '" target="_blank" rel="noopener noreferrer">남양주시청 누리집 열기<span class="sr-only"> (새 창)</span></a>' +
      '<a class="btn btn-ghost" href="' + e(blcmLink.url) + '" target="_blank" rel="noopener noreferrer">온라인 신청(건축물생애이력관리시스템)<span class="sr-only"> (새 창)</span></a></div>') +
    (o.location || o.hours ? '<dl class="kv">' + (o.location ? '<dt>위치</dt><dd>' + e(o.location) + '</dd>' : '') + (o.hours ? '<dt>응대 시간</dt><dd>' + e(o.hours) + '</dd>' : '') + '</dl>' : '') +
    '</div>' +
    '<div class="note"><strong>문의 전에 준비하면 좋아요</strong><p>건물 위치(읍·면·동, 리), 건축물대장 유무, 철거하려는 부분, 위반건축물인 경우 받은 시정명령서가 있는지 알려 주시면 더 빨리 안내받을 수 있습니다.</p></div>' +
    '<div class="note note-warn"><strong>관할 확인</strong><p>남양주시 외 지역의 건물은 해당 시·군·구 담당부서에 문의하세요.</p></div>' +
    (c.deptContacts.length ? '<div><h2 class="list-title">관할별 해체신고 담당부서</h2><ul class="link-list dept-list">' + c.deptContacts.map(function (d) {
      return '<li><div class="dept-row"><span><strong>' + e(d.area) + '</strong><span>' + e(d.dept) + (d.duty ? ' · ' + e(d.duty) : '') + '</span></span><b class="dept-tel">' + e(d.phone) + '</b></div></li>';
    }).join('') + '</ul></div>' : '') +
    '<div><h2 class="list-title">해체 관련 공식 상담 창구</h2>' + c.helpChannels.map(finderItem).join('') + '</div>' +
    '<div><h2 class="list-title">공식 누리집</h2><ul class="link-list">' + c.links.map(function (l) {
      return '<li><a href="' + e(l.url) + '" target="_blank" rel="noopener noreferrer"><span><strong>' + e(l.name) + '</strong><span>' + e(l.desc) +
        (l.phone ? ' · 문의 ' + e(l.phone) : '') + '</span></span>' + HC.ui.ICONS.chev + '</a></li>';
    }).join('') + '</ul></div>';

  if (o.phone) document.getElementById('telCopy').addEventListener('click', function () {
    HC.ui.copy(o.phone, document.getElementById('telCopyMsg'));
  });
}

/* ── 전문가·석면·견적 안내 메뉴 ───────────────────── */
HC.upcoming = {
  architect: {
    title: '건축사 상담 준비',
    body: [
      ['해체계획서가 왜 필요한가요?', '해체계획서는 어떤 순서와 방법으로 안전하게 철거할지 정리한 계획서입니다. 법령에서 정한 자격을 갖춘 건축사·기술사가 작성하거나 검토합니다.'],
      ['누구에게 맡겨야 하나요?', '허가 대상은 건축사사무소를 개설신고한 건축사 또는 기술사사무소를 개설등록한 기술사(건축구조 등 정해진 직무범위를 등록한 경우)가 해체계획서를 작성하고, 신고 대상은 이들이 해체계획서를 검토해 서명날인해야 합니다(건축물관리법 제30조제4항·제5항). 기술사의 직무범위는 의뢰 전에 해당 사무소에 확인하세요.'],
      ['어디서 찾나요?', 'LIST:expertFinders'],
      ['해체계획서를 직접 작성하려면(표준서식)', 'LIST:planForms'],
      ['상담 전 준비할 것', '건물 위치, 규모(연면적·높이·층수), 구조, 철거할 부분, 건축물대장 유무, (위반건축물인 경우) 위반사항 내용, 현장사진, 주변 도로·시설 현황'],
      ['비용은 얼마인가요?', '해체계획서 작성·검토 비용은 법령이나 국토교통부 고시로 정한 공식 금액이 없습니다. 건물 규모, 구조, 해체 범위, 현장 조사 필요 여부에 따라 달라지므로 2곳 이상에 같은 자료를 보여 주고 견적과 작업 범위를 비교해 보세요. 이 비용은 행정 수수료가 아닙니다.']
    ],
    links: []
  },
  asbestos: {
    title: '석면조사 안내',
    body: [
      ['석면조사는 누가, 언제 하나요?', [
        { p: '건축물이나 설비를 철거·해체하려는 소유주 등은 공사 규모와 관계없이 철거 전에 석면조사를 해야 합니다(산업안전보건법 제119조).' },
        { ul: ['기관석면조사: 규모가 아래 기준 이상이면 고용노동부 지정 석면조사기관에 맡겨 조사합니다.', '일반석면조사: 기준보다 작으면 소유주가 설계도서·자재 이력·육안 확인 등으로 직접 조사하고, 결과를 일반석면조사서에 적어 둡니다.'] }
      ]],
      ['해체 신고 때 어떤 석면 서류를 내나요?', [
        { p: '석면조사는 규모와 관계없이 해야 하므로, 해체 신고(허가) 때에는 내 경우에 맞는 석면 서류 한 가지를 준비하세요.' },
        { table: { head: ['내 경우', '준비할 서류', '누가 만드나요'], rows: [
          ['기관석면조사 대상(아래 기준 이상)', '기관석면조사 결과서', '고용노동부 지정 석면조사기관'],
          ['기관석면조사 대상이 아님(기준보다 작음)', '일반석면조사서', '소유주(또는 임차인)가 직접 작성, 아래 서식(안) 활용'],
          ['기관석면조사 대상이지만 생략 확인을 받음', '석면조사의 생략 등 확인 결과 통지서 사본', '관할 지방고용노동관서'],
          ['2017. 7. 1. 이후 착공신고한 신축 건축물', '석면조사의 생략 등 확인신청서 사본과 건축물대장 사본', '소유주가 지방고용노동관서에 신청'],
          ['석면안전관리법에 따른 건축물석면조사를 이미 함', '건축물석면조사 결과서 사본', '당시 조사한 석면조사기관']
        ] } },
        { p: '※ 철거·해체할 때 석면조사 자체를 하지 않아도 되는 경우는 법령에 없습니다. "석면조사기관의 결과서를 내지 않아도 되는 경우"는 위 표처럼 일반석면조사서나 생략 확인 서류로 갈음하는 경우입니다.' }
      ]],
      ['석면조사기관에 맡겨야 하는 경우(기관석면조사 대상)', [
        { p: '아래 중 하나에 해당하면 기관석면조사 대상입니다(산업안전보건법 시행령 제89조제1항, 시행 2026. 8. 1.).' },
        { ul: ['주택이 아닌 건축물: 연면적 합계 50㎡ 이상이고, 철거·해체할 부분의 면적 합계도 50㎡ 이상', '주택(부속건축물 포함): 연면적 합계 200㎡ 이상이고, 철거·해체할 부분의 면적 합계도 200㎡ 이상', '설비: 철거·해체할 부분의 단열재·보온재·분무재·내화피복재·개스킷·패킹재·실링재 등 면적 합 15㎡ 이상 또는 부피 합 1㎥ 이상', '파이프: 길이 합 80m 이상이고, 철거·해체할 부분의 보온재 사용 길이 합도 80m 이상'] },
        { p: '두 조건(전체 연면적과 철거할 부분 면적)을 모두 넘어야 대상입니다. 예) 연면적 150㎡ 단독주택 전체 철거 → 주택 기준(200㎡)에 못 미쳐 기관석면조사 대상이 아니며, 일반석면조사서를 직접 작성합니다. 예) 연면적 300㎡ 상가에서 40㎡만 철거 → 철거 부분이 50㎡ 미만이라 일반석면조사 대상입니다.' }
      ]],
      ['기관석면조사 결과서를 내지 않아도 되는 경우', [
        { h: '① 위 기준보다 작은 경우' },
        { p: '기관석면조사는 하지 않아도 됩니다. 대신 일반석면조사를 직접 하고 일반석면조사서를 작성해 해체 신고 때 함께 내세요. 조사 결과는 철거가 끝날 때까지 보관합니다.' },
        { h: '② 기관석면조사 대상이지만 "석면조사의 생략 등 확인"을 받은 경우' },
        { p: '아래에 해당하면 관할 지방고용노동관서에 확인을 신청할 수 있습니다(산업안전보건법 제119조제2항 단서, 시행령 제89조제2항, 시행규칙 제175조).' },
        { ul: ['설계도서·자재 이력 등으로 석면이 없는 것이 명백한 경우: 설계도서 사본, 건축자재 목록·사진·성분분석표(자재 생산회사 발급), 건축물 안팎 사진을 첨부', '2017. 7. 1. 이후 건축법에 따라 착공신고한 신축 건축물: 건축물대장 사본을 내면 확인 통지를 받은 것으로 봅니다.', '석면이 1%(무게 기준)를 넘게 들어간 자재를 쓴 것이 명백한 경우: 공사계약서 사본(자체 공사는 공사계획서) 첨부. 이 경우 조사 대신 석면해체·제거업자를 통해 제거해야 합니다.'] },
        { h: '③ 석면안전관리법에 따른 건축물석면조사를 이미 한 경우' },
        { p: '신청서에 그 사실을 표시하고 조사 결과서를 첨부합니다. 그 결과를 이미 관계 행정기관에 제출했다면 신청서를 내지 않아도 됩니다.' },
        { h: '신청 방법' },
        { ul: ['신청서: 석면조사의 생략 등 확인신청서(산업안전보건법 시행규칙 별지 제74호서식)', '제출처: 관할 지방고용노동관서(노동포털 온라인 신청 가능), 수수료 없음', '처리: 접수일부터 20일 이내에 결과 통지. 결과를 받은 뒤 철거를 진행하는 것이 안전합니다.'] },
        { links: [{ name: '노동포털에서 온라인 신청(석면조사의 생략 등 확인신청)', url: 'https://labor.moel.go.kr/minwonApply/minwonFormat.do?searchVal=SN104&searchGubun=1&searchRlm=2' }, { name: '신청서 서식 보기(국가법령정보센터, 별지 제74호서식)', url: 'https://www.law.go.kr/lsBylInfoPLinkR.do?bylCls=BF&lsNm=' + encodeURIComponent('산업안전보건법 시행규칙') + '&bylNo=0074&bylBrNo=00' }] },
        { tel: '문의: 고용노동부 고객상담센터 1350(국번없이, 유료)' }
      ]],
      ['일반석면조사서는 어떻게 쓰나요?', [
        { p: '기관석면조사 대상이 아니면 소유주(또는 임차인)가 직접 조사해 결과를 적습니다. 일반석면조사서는 정해진 법정서식이 없으므로, 아래 서식(안)을 쓰시면 됩니다.' },
        { h: '꼭 들어가야 할 내용' },
        { ul: ['석면이 들어 있는지 여부(법정 기재사항)', '석면이 들어 있는 자재가 있으면 그 종류, 위치, 면적(법정 기재사항)', '건물 현황: 건축물명, 소재지, 용도, 연면적, 철거·해체할 면적, 조사 기간, 조사자', '기관석면조사 대상이 아니라는 확인(위 면적 기준)', '철거할 부분별(지붕·천장·벽·칸막이·바닥·배관 등) 자재 종류·면적과 확인 방법', '관련 사진(건물 전경, 철거할 부분, 의심 자재)과 조사자·소유주 서명'] },
        { h: '조사하는 방법' },
        { ul: ['설계도서(시방서 등)와 자재 이력(구입 내역·제품 표시)을 확인하고, 현장을 눈으로 확인합니다.', '석면이 없는 자재(예): 목재, 합판·MDF, 고무, 유리, 철재, 플라스틱, 콘크리트(보수한 갈라진 부분 제외), 스티로폼, 벽지 등', '의심 자재(예): 슬레이트 지붕, 오래된 천장재(텍스), 바닥재, 보온재 → 제조사·제품명·생산연월·KS번호를 확인합니다.', '스스로 판단하기 어려우면 석면조사기관에 성분분석만 따로 맡기고, 분석 결과서를 함께 붙입니다.', '석면이 무게 기준 1%를 넘게 들어 있으면 "석면 함유"로 적습니다.'] },
        { h: '보관' },
        { p: '일반석면조사 결과는 해체·제거 작업이 끝날 때까지 보관해야 합니다(산업안전보건법 제119조제1항).' },
        { actions: [{ name: '일반석면조사서 서식(안) 보기·인쇄', act: 'asb-open', primary: true }] },
        { p: '※ 서식(안)은 법정서식이 아닌 참고 서식입니다. 화면에서 인쇄해 손으로 쓰거나 PDF로 저장할 수 있고, 한글파일이 필요하면 담당부서에 요청하세요. 같은 내용이 들어 있다면 다른 양식으로 작성해도 됩니다.' }
      ]],
      ['석면조사기관은 어디서 찾나요?', 'LIST:asbestosFinders'],
      ['주의하세요', '석면이 의심되는 자재(슬레이트 지붕, 오래된 천장재 등)를 직접 뜯어내지 마세요. 조사 의무와 제거 작업 의무는 서로 다르며, 석면이 있으면 고용노동부에 등록된 석면해체·제거업자가 법령에 따른 방법으로 제거해야 합니다.']
    ],
    links: [{ name: '국가법령정보센터 – 산업안전보건법', url: 'https://www.law.go.kr/법령/산업안전보건법' }]
  },
  ai: {
    title: 'AI 활용 안내',
    body: [
      ['이 서비스는 AI를 활용해 만들었습니다', [
        { p: '이 안내 페이지는 담당 공무원이 생성형 인공지능(AI) 도구의 도움을 받아 만든 공공 안내 서비스입니다.' },
        { ul: ['화면 구성과 기능 제작', '안내 문구 초안 작성과 쉬운 말로 다듬기', '관련 법령·서식 내용 정리'] }
      ]],
      ['"AI 상담"은 어떻게 답하나요?', [
        { p: '기본 모드에서는 이 페이지의 안내자료에서 질문과 가장 관련 있는 문장을 찾아 그대로 보여 주고, 근거 자료(출처·근거 조문·기준일)를 함께 표시합니다. AI가 새 문장을 지어내지 않으며, 입력한 내용은 외부로 전송되지 않습니다.' },
        { p: '담당자가 별도로 AI 모델(예: 내 PC의 Ollama, 기관 AI 공통기반)을 연결한 경우에만, 찾은 근거만 그 모델에 보내 쉬운 문장으로 정리합니다. 이때 답변에 근거 번호가 없으면 AI 답변 대신 근거 문장을 보여 줍니다.' },
        { p: '근거를 찾지 못한 질문, 개인정보가 들어간 질문, 안내 규칙을 바꾸라는 요청에는 답하지 않거나 개인정보를 가린 뒤 처리합니다.' }
      ]],
      ['자가진단·제출서류는 AI가 판단하나요?', [
        { p: '아니요. 자가진단과 제출서류 목록은 미리 정해진 기준(면적·높이·층수 등)에 따라 표시되며, AI가 판단하지 않습니다.' }
      ]],
      ['안내 내용은 누가 확인하나요?', [
        { p: 'AI의 도움을 받아 정리한 내용은 담당부서가 법령 원문과 대조해 확인합니다. 확인을 마치지 못한 기준은 자가진단의 자동 판정에 쓰지 않고 "추가 확인 필요"로 안내합니다.' },
        { p: '법령 개정 등으로 실제와 다를 수 있으니, 신청 전에는 꼭 담당부서에 확인하세요.' }
      ]],
      ['AI를 쓰지 않고 이용할 수 있나요?', [
        { p: '네. AI 상담을 쓰지 않아도 자가진단·신청 절차·제출서류·자주 묻는 질문 화면에서 같은 안내를 모두 볼 수 있습니다. AI 상담 화면 위쪽의 「AI 없이 찾아보기」에서 언제든 바꿀 수 있습니다.' },
        { p: '사람에게 직접 묻고 싶으면 「담당부서 문의」 화면의 경로를 이용하세요.' }
      ]],
      ['안내가 잘못되었거나 불편을 겪으셨나요?', [
        { p: '잘못된 안내를 알리는 일과, 행정기관의 결정에 이의를 제기하는 일은 서로 다른 절차입니다.' },
        { ul: ['안내 내용의 오류·불편 알리기: 남양주시청 누리집 또는 국민신문고(아래 링크)로 알려 주세요. 이 페이지에는 의견을 받는 기능이 없으며, 입력한 내용은 저장되지 않습니다.', '행정기관의 결정에 대한 이의: 이 서비스는 신고 수리·허가 같은 결정을 하지 않습니다. 실제 결정에 이의가 있으면 결정 통지서에 적힌 절차와 기한에 따라 해당 행정기관에 신청하세요.'] }
      ]],
      ['내 정보는 어떻게 되나요?', [
        { ul: ['회원가입이나 본인인증이 필요 없습니다.', '입력한 내용은 지금 쓰는 휴대폰·PC 화면 안에서만 쓰이며, 외부로 전송되지 않습니다(담당자가 AI 모델을 직접 연결한 경우에만 질문과 근거가 그 모델로 전송됩니다).', '서류 체크 상태는 창을 닫으면 지워집니다.', '서비스를 고치는 데 쓰기 위해 방문 기록(본 화면, 누른 메뉴, 머문 시간대, 자가진단 진행 단계와 결과 종류)을 쿠키 없이 횟수로만 집계합니다. 입력한 내용과 질문 내용은 집계에 들어가지 않습니다.', '신분증·인감증명서 등 개인정보가 담긴 서류는 이 페이지에 올리지 마세요.'] }
      ]],
      ['이 안내는 공식 결정이 아닙니다', [
        { p: '이 페이지는 신청 전에 참고하는 사전 안내입니다. 해체 신고 수리나 허가 여부는 관할 행정기관이 결정합니다.' }
      ]],
      ['왜 AI 활용 사실을 알리나요?', [
        { p: '시민이 이용하는 행정서비스가 AI를 활용한 것인지 알 수 있도록 하기 위해서입니다. 남양주시에서도 공공 인공지능 행정서비스에 AI 활용 사실을 표시하도록 하는 조례안이 발의되어 논의 중입니다.' },
        { p: 'AI 활용 사실 알림, AI 없이 이용하는 경로, 답변의 근거 표시, 오류를 알리는 경로는 「공공 AI 서비스 UI/UX 가이드라인」(2026. 11. 20. 보완본)을 참고해 구성했습니다.' }
      ]]
    ],
    links: [{ name: '남양주시청 누리집', url: 'https://www.nyj.go.kr' }, { name: '국민신문고', url: 'https://www.epeople.go.kr' }]
  },
  estimate: {
    title: '철거공사 견적 준비',
    body: [
      ['누구에게 맡겨야 하나요?', '공사 금액과 종류에 따라 건설업 등록 업체가 시공해야 할 수 있습니다. 1,500만 원 미만이라는 이유만으로 누구나 직접 철거할 수 있다고 판단하지 마세요.'],
      ['견적서에서 확인할 항목', '철거공사비, 장비비, 폐기물 처리비, 운반비, 안전시설 설치비, 부가가치세, 공사 범위, 업체 자격, 계약조건'],
      ['업체 자격 확인', 'LIST:contractorFinders']
    ],
    links: []
  }
};

/** 안내 본문 블록: {p} 문단, {h} 소제목, {ul} 목록, {links} 바로가기, {tel} 문의, {table} 표, {actions} 서식 단추 */
function richBlocks(blocks) {
  var e = HC.ui.esc;
  return blocks.map(function (b) {
    if (b.p) return '<p>' + e(b.p) + '</p>';
    if (b.h) return '<p class="rich-h">' + e(b.h) + '</p>';
    if (b.ul) return '<ul class="rich-ul">' + b.ul.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>';
    if (b.links) return b.links.map(function (l) {
      return '<a class="form-link" href="' + e(l.url) + '" target="_blank" rel="noopener noreferrer"><span><strong>' + e(l.name) + '</strong></span>' + HC.ui.ICONS.chev + '</a>';
    }).join('');
    if (b.tel) return '<p class="finder-tel">' + e(b.tel) + '</p>';
    if (b.table) return '<div class="rich-table-wrap"><table class="rich-table"><thead><tr>' +
      b.table.head.map(function (h) { return '<th scope="col">' + e(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      b.table.rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i === 0 ? '<th scope="row">' + e(c) + '</th>' : '<td>' + e(c) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div>';
    if (b.actions) return '<div class="rich-actions">' + b.actions.map(function (a) {
      return '<button type="button" class="btn ' + (a.primary ? 'btn-primary' : 'btn-ghost') + ' btn-block" data-act="' + e(a.act) + '">' + e(a.name) + '</button>';
    }).join('') + '</div>';
    return '';
  }).join('');
}

/* 서식(안) 단추: 인쇄용 화면 열기 */
HC.formActions = {
  'asb-open': function () {
    var url = URL.createObjectURL(new Blob([HC.asbForm.html], { type: 'text/html;charset=utf-8' }));
    var w = window.open(url, '_blank');
    if (!w) window.location.href = url;
  }
};
document.addEventListener('click', function (ev) {
  var t = ev.target.closest ? ev.target.closest('[data-act]') : null;
  if (t && HC.formActions[t.getAttribute('data-act')]) { ev.preventDefault(); HC.formActions[t.getAttribute('data-act')](); }
});

function renderUpcoming(key) {
  var e = HC.ui.esc, u = HC.upcoming[key];
  document.getElementById('h-upcoming').textContent = u.title;
  document.getElementById('upcomingBody').innerHTML =
    '<div class="acc-list">' + u.body.map(function (b, i) {
      var inner = Array.isArray(b[1]) ? richBlocks(b[1])
        : (b[1].indexOf('LIST:') === 0 ? finderList(b[1].slice(5)) : '<p>' + e(b[1]) + '</p>');
      return '<details class="acc"' + (i === 0 ? ' open' : '') + '><summary><span>' + e(b[0]) + '</span></summary><div class="acc-body">' + inner + '</div></details>';
    }).join('') + '</div>' +
    (u.links.length ? '<p class="small">' + u.links.map(function (l) { return HC.ui.link(l.url, l.name); }).join(' · ') + '</p>' : '') +
    '<a class="btn btn-primary btn-block" href="#procedure">전체 절차 보기</a>';
}

/* ── 바닥글 ──────────────────────────────────────────────── */
function renderFooter() {
  var e = HC.ui.esc, c = HC.config, o = c.office;
  document.getElementById('siteFooter').innerHTML =
    '<div class="wrap">' +
    '<p class="disclaimer">' +
    (c.officialApproved || !c.pilot ? '' : e(c.pilot.short) + ' ') +
    '이 화면은 일반적인 행정절차의 이해를 돕기 위한 참고자료이며 행정기관의 공식 판단을 대신하지 않습니다. 실제 신고 수리·허가는 관할 행정기관이 결정하므로, 신청 전에 담당부서에 꼭 문의하세요. 입력한 정보는 외부로 전송되지 않습니다.</p>' +
    '<p class="ai-foot"><span class="ai-mark" aria-hidden="true">AI</span>이 안내 페이지는 AI를 활용해 만들었으며, 담당부서가 내용을 확인합니다. <a href="#ai">AI 활용 안내</a></p>' +
    '<details><summary>기관 정보 · 관련 법령</summary><dl>' +
    '<dt>운영 기관</dt><dd>' + e(o.org) + (c.officialApproved ? '' : ' (시범운영)') + '</dd>' +
    '<dt>문의</dt><dd>' + (o.phone ? e(o.org) + ' ' + e(o.dept) + ' · ' + HC.ui.tel(o.phone) : e(o.guide) + ' · <a href="#contact">문의·신청 경로 보기</a>') + '</dd>' +
    '<dt>관련 법령</dt><dd>' + HC.ui.link('https://www.law.go.kr/법령/건축물관리법', '건축물관리법') + ', ' +
    HC.ui.link('https://www.law.go.kr/법령/건설산업기본법', '건설산업기본법') + ', ' +
    HC.ui.link('https://www.law.go.kr/법령/산업안전보건법', '산업안전보건법') + '</dd>' +
    '<dt>공식 신청</dt><dd>' + HC.ui.link('https://www.blcm.go.kr', '건축물생애이력관리시스템') + '</dd>' +
    '<dt>안내 기준일</dt><dd>' + e(HC.LEGAL_BASE_DATE) + '</dd>' +
    '</dl></details>' +
    '<p>' + e(c.officialApproved ? c.copyrightOfficial : c.copyrightPrototype) + '</p>' +
    '</div>';
  var chip = document.getElementById('protoChip');
  chip.hidden = !!c.officialApproved;
  chip.addEventListener('click', function () {
    // 첫 화면의 시범운영 안내로 이동
    setTimeout(function () { var p = document.getElementById('pilot'); if (p) { p.open = true; p.scrollIntoView({ block: 'center' }); } }, 0);
  });
}

/* ── 화면 전환 ───────────────────────────────────────────── */
HC.router = (function () {
  var routes = ['home', 'diagnosis', 'procedure', 'checklist', 'faq', 'contact', 'ask', 'restoration'];
  var upcomingKeys = ['architect', 'asbestos', 'estimate', 'ai'];
  var titles = { home: '경기도 남양주시', diagnosis: '자가진단', procedure: '신청 절차', checklist: '제출서류', faq: '자주 묻는 질문', contact: '담당부서 문의', ask: 'AI 상담', restoration: '위반건축물 유형으로 보기' };
  var first = true;

  function show() {
    var key = (location.hash || '#home').slice(1);
    if (key === 'photo' || key === 'ledger') key = 'restoration';   // 삭제된 기능의 이전 주소
    var view = key;
    if (upcomingKeys.indexOf(key) !== -1) { view = 'upcoming'; renderUpcoming(key); }
    else if (routes.indexOf(key) === -1) { key = view = 'home'; }
    if (key === 'ask' && HC.ask) HC.ask.render();
    if (key === 'restoration' && HC.restoration) HC.restoration.render();

    var views = document.querySelectorAll('.view');
    for (var i = 0; i < views.length; i++) views[i].hidden = views[i].getAttribute('data-view') !== view;

    var tabs = document.querySelectorAll('.tabbar a');
    for (var j = 0; j < tabs.length; j++) {
      if (tabs[j].getAttribute('data-tab') === key) tabs[j].setAttribute('aria-current', 'page');
      else tabs[j].removeAttribute('aria-current');
    }
    var name = titles[key] || (HC.upcoming[key] && HC.upcoming[key].title) || '';
    document.getElementById('topbarSub').textContent = name;
    document.getElementById('backBtn').hidden = key === 'home';
    document.title = (key === 'home' ? '' : name + ' – ') + HC.config.serviceName;

    window.scrollTo(0, 0);
    if (!first) {
      var h = document.getElementById('h-' + view);
      if (h) h.focus({ preventScroll: true });
    }
    first = false;
  }
  return { show: show };
})();

/* ── 시작 ────────────────────────────────────────────────── */
document.documentElement.lang = 'ko'; // 게시본에서도 한국어 문서로 인식
document.addEventListener('DOMContentLoaded', function () {
  renderHome();
  renderProcedure();
  renderFaq('');
  renderContact();
  renderFooter();
  HC.diagnosis.init();
  HC.checklist.init();

  document.getElementById('faqSearch').addEventListener('input', function (ev) { renderFaq(ev.target.value); });
  // 본문 바로가기: 주소(#)를 바꾸면 처음 화면으로 돌아가므로, 지금 화면의 본문으로 초점만 옮깁니다.
  var skip = document.querySelector('.skip-link'), mainEl = document.getElementById('main');
  if (skip && mainEl) skip.addEventListener('click', function (ev) { ev.preventDefault(); if (!mainEl.hasAttribute('tabindex')) mainEl.setAttribute('tabindex', '-1'); mainEl.focus(); mainEl.scrollIntoView(); });
  window.addEventListener('hashchange', HC.router.show);
  HC.router.show();
});

