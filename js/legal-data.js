/* js/legal-data.js */
/*
 * 법령 기준 데이터
 * ------------------------------------------------------------
 * - 화면 문구와 분리하여 법령 기준만 모아 둔 파일입니다.
 * - status 값은 아래 세 가지 중 하나만 사용합니다.
 *     '검증 완료'   : 담당자가 국가법령정보센터 원문과 대조를 마친 기준 → 자동 안내에 사용
 *     '재검증 필요' : 운영지침 등을 토대로 초안 등록, 원문 대조 전 → 자동 판정에 사용하지 않음(화면 배지는 표시하지 않음)
 *     '검증 불가'   : 근거(조례 등)를 아직 찾지 못함 → 자동 판정에 사용하지 않음(화면 배지는 표시하지 않음)
 * - 원문 대조를 마친 경우 status, effectiveDate, lastChecked, history를 함께 고쳐 주세요.
 *   (방법: docs/operations-guide.md 참고)
 */
var HC = window.HC = window.HC || {};

HC.LEGAL_BASE_DATE = '2026-10-29'; // 운영지침 작성 기준일(공식 원문 대조일 아님)

HC.VERIFY_STATUS = {
  VERIFIED: '검증 완료',
  RECHECK: '재검증 필요',
  UNVERIFIABLE: '검증 불가'
};

HC.legalData = {
  /* ── 건축물관리법 제30조: 해체 허가·신고 ─────────────────── */
  'BMA30-PARTIAL': {
    id: 'BMA30-PARTIAL',
    lawName: '건축물관리법',
    article: '제30조 제1항 단서(일부 해체)',
    criterion: '주요구조부의 해체를 수반하지 않고 건축물의 일부를 해체하는 경우 신고 대상에 해당할 수 있음',
    plain: '기둥·보·내력벽 등 건물을 지탱하는 부분을 건드리지 않고 일부만 철거하는 경우',
    effectiveDate: null,
    lastChecked: null,
    source: 'https://www.law.go.kr/법령/건축물관리법/제30조',
    status: '재검증 필요',
    history: [
      { date: '2026-10-29', note: '운영지침(CLAUDE.md) 기준으로 초안 등록. 국가법령정보센터 원문 미대조.' }
    ]
  },
  'BMA30-AREA': {
    id: 'BMA30-AREA',
    lawName: '건축물관리법',
    article: '제30조 제1항 단서(전체 해체 – 연면적)',
    criterion: '연면적 500㎡ 미만',
    plain: '건물 각 층 바닥면적을 모두 더한 면적이 500㎡보다 작아야 함(500㎡ 정확히는 해당하지 않음)',
    threshold: { value: 500, unit: '㎡', operator: '<' },
    effectiveDate: null,
    lastChecked: null,
    source: 'https://www.law.go.kr/법령/건축물관리법/제30조',
    status: '재검증 필요',
    history: [
      { date: '2026-10-29', note: '운영지침 기준 초안 등록. 원문 미대조.' }
    ]
  },
  'BMA30-HEIGHT': {
    id: 'BMA30-HEIGHT',
    lawName: '건축물관리법',
    article: '제30조 제1항 단서(전체 해체 – 높이)',
    criterion: '건축물 높이 12m 미만',
    plain: '건물 높이가 12m보다 낮아야 함(12m 정확히는 해당하지 않음)',
    threshold: { value: 12, unit: 'm', operator: '<' },
    effectiveDate: null,
    lastChecked: null,
    source: 'https://www.law.go.kr/법령/건축물관리법/제30조',
    status: '재검증 필요',
    history: [
      { date: '2026-10-29', note: '운영지침 기준 초안 등록. 원문 미대조.' }
    ]
  },
  'BMA30-FLOORS': {
    id: 'BMA30-FLOORS',
    lawName: '건축물관리법',
    article: '제30조 제1항 단서(전체 해체 – 층수)',
    criterion: '지상층과 지하층을 합하여 3개 층 이하',
    plain: '지상층과 지하층을 더한 층수가 3개 층까지(3개 층 포함)',
    threshold: { value: 3, unit: '개 층', operator: '<=' },
    effectiveDate: null,
    lastChecked: null,
    source: 'https://www.law.go.kr/법령/건축물관리법/제30조',
    status: '재검증 필요',
    history: [
      { date: '2026-10-29', note: '운영지침 기준 초안 등록. 원문 미대조.' }
    ]
  },
  'BMA30-DECREE-OTHER': {
    id: 'BMA30-DECREE-OTHER',
    lawName: '건축물관리법 시행령',
    article: '시행령상 별도 신고 대상',
    criterion: '그 밖에 대통령령으로 정하는 건축물의 신고 대상 여부',
    plain: '위 기준에 맞지 않아도 시행령에서 따로 신고 대상으로 정한 건축물이 있을 수 있음',
    effectiveDate: null,
    lastChecked: null,
    source: 'https://www.law.go.kr/법령/건축물관리법시행령',
    status: '검증 불가',
    history: [
      { date: '2026-10-29', note: '해당 조문·요건 미확인. 담당자 확인 전까지 판정에 사용하지 않음.' }
    ]
  },
  'BMA30-CONVERT': {
    id: 'BMA30-CONVERT',
    lawName: '건축물관리법 및 남양주시 건축물관리 조례',
    article: '법 제30조제2항(신고 대상의 허가 전환) 및 조례 위임 기준',
    criterion: '신고 요건에 해당하더라도 ① 주변 일정 반경 안에 버스정류장·도시철도 역사 출입구·횡단보도 등 조례로 정하는 시설이 있는 경우, ② 외벽에서 건축물 높이에 해당하는 범위 안에 조례로 정한 폭 이상의 도로가 있는 경우, ③ 배치·유동인구 등 주변 여건을 고려해 조례로 정하는 경우에는 허가를 받아야 함',
    plain: '작은 건물이라도 버스정류장·횡단보도·학교 등 가까이에 있거나 넓은 도로에 붙어 있으면 더 엄격한 "허가" 절차가 필요할 수 있음',
    // 남양주시 조례에 대해 확인된 사항(보도자료 기준, 조례 원문 대조 전)
    ordinanceNotes: [
      '2024. 9. 남양주시의회 도시교통위원회 원안 가결 보도: 허가 대상 시설에 육교·지하차도·학교·유치원·어린이집 추가, 정비구역 외곽경계 도로에 접한 건축물 포함',
      '2025. 9. 남양주시의회 도시교통위원회 원안 가결 보도: 연면적 1천㎡ 이하 축사·작물재배사를 해체신고 대상으로 추가(시행 여부는 담당부서에 문의)'
    ],
    effectiveDate: '2025-06-04', // 법률 시행일(제30조 기준). 조례 시행일은 미확인
    lastChecked: '2026-10-29',
    source: 'https://www.elis.go.kr',
    status: '검증 불가',
    history: [
      { date: '2026-10-29', note: '전환 요건의 조문, 조례상 시설·거리 기준, 도로의 법적 범위 미확인.' },
      { date: '2026-10-29', note: '법 제30조제2항 1~3호 구조를 국가법령정보센터에서 확인(시행 2025. 6. 4.). 남양주시 조례의 반경·도로 폭 수치는 원문 미확보로 판정에 사용하지 않음.' }
    ]
  },

  /* ── 행정 처리 정보 ─────────────────────────────────────── */
  'ADMIN-PERIOD': {
    id: 'ADMIN-PERIOD',
    lawName: '민원사무 처리기준',
    article: '해체신고 처리기간',
    criterion: '처리기간 7일(기관 운영정보)',
    plain: '신청 후 처리까지 걸리는 기간',
    effectiveDate: null,
    lastChecked: null,
    source: 'https://www.gov.kr',
    status: '재검증 필요',
    history: [
      { date: '2026-10-29', note: '운영정보로 등록. 공식 민원사무편람 대조 필요.' }
    ]
  },
  'ADMIN-FEE': {
    id: 'ADMIN-FEE',
    lawName: '민원사무 처리기준',
    article: '해체신고·허가 행정 수수료',
    criterion: '행정 수수료 없음(기관 운영정보)',
    plain: '행정기관에 내는 수수료. 건축사·석면조사·철거업체 비용과는 별개',
    effectiveDate: null,
    lastChecked: null,
    source: 'https://www.gov.kr',
    status: '재검증 필요',
    history: [
      { date: '2026-10-29', note: '운영정보로 등록. 공식 민원사무편람 대조 필요.' }
    ]
  },

  /* ── 3단계 기능에서 사용할 기준(현재는 FAQ 안내에만 참고) ── */
  'CIA-MINOR': {
    id: 'CIA-MINOR',
    lawName: '건설산업기본법 시행령',
    article: '제8조(경미한 건설공사)',
    criterion: '공사예정금액 1,500만 원 미만인 전문공사는 일정한 경우 건설업 등록 없이 시공 가능할 수 있음',
    plain: '공사비가 1,500만 원보다 적은 일부 공사는 건설업 등록이 없어도 될 수 있음(1,500만 원 정확히는 해당하지 않음)',
    threshold: { value: 15000000, unit: '원', operator: '<' },
    effectiveDate: null,
    lastChecked: null,
    source: 'https://www.law.go.kr/법령/건설산업기본법시행령/제8조',
    status: '재검증 필요',
    history: [
      { date: '2026-10-29', note: '운영지침 기준 초안 등록. 전문공사 해당 여부·제외 업종·분할계약 합산 기준 미확인.' }
    ]
  },
  'OSHA-ASBESTOS': {
    id: 'OSHA-ASBESTOS',
    lawName: '산업안전보건법 및 같은 법 시행령·시행규칙',
    article: '법 제119조, 시행령 제89조, 시행규칙 제175조',
    criterion: '기관석면조사 대상: 주택 외 건축물 연면적 50㎡ 이상 & 철거부분 50㎡ 이상 / 주택 연면적 200㎡ 이상 & 철거부분 200㎡ 이상 / 설비 자재 면적 15㎡ 이상 또는 부피 1㎥ 이상 / 파이프 80m 이상 & 보온재 80m 이상. 생략 사유: 석면 미함유 명백, 석면 1% 초과 자재 사용 명백(시행령 제89조제2항)',
    plain: '건물 크기·종류에 따라 등록된 조사기관의 석면조사가 필요할 수 있음',
    effectiveDate: '2026-08-01',
    lastChecked: '2026-10-29',
    source: 'https://www.law.go.kr/lumLsLinkPop.do?lspttninfSeq=154489',
    status: '재검증 필요',
    history: [
      { date: '2026-10-29', note: '면적 기준 수치 미등록. 원문 대조 후 수치 입력 필요.' },
      { date: '2026-10-29', note: '국가법령정보센터에서 시행령 제89조(시행 2026. 8. 1.)·시행규칙 제175조 확인 후 수치·생략 사유 등록. 화면 안내에만 사용, 자동 판정 미사용.' }
    ]
  }
};

