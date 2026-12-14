/* data/contacts.js */
/*
 * 기관·담당부서 설정 파일
 * 담당부서, 전화번호, 위치 등이 바뀌면 이 파일만 고치면 됩니다.
 */
var HC = window.HC = window.HC || {};

HC.config = {
  serviceName: '건축물 해체신고 가이드',
  serviceFullName: '건축물 해체신고 원스톱 민원안내',
  officialApproved: false, // 기관 공식 서비스로 승인되면 true 로 변경
  copyrightOfficial: '© 2026 남양주시. All Rights Reserved.',
  copyrightPrototype: '© 2026 건축물 해체신고 가이드. All Rights Reserved.',

  // ── 시범운영 안내(공식 시범운영 부서·범위). 문구를 바꿀 때는 이곳만 고치면 첫 화면·결과·바닥글에 함께 반영됩니다.
  // ※ 2026. 11. 16.은 적극행정 경진대회 출품 예정일이며 시범운영 종료일이 아닙니다(종료일 표시 기능 없음).
  pilot: {
    dept: '경기도 남양주시',
    notice: [
      '본 서비스는 경기도 남양주시에서 시범운영 중인 건축물 해체신고 안내 서비스입니다.',
      '본 서비스에서 제공하는 정보는 일반적인 행정절차의 이해를 돕기 위한 참고자료이며, 개별 사안의 최종적인 법적 판단이나 관할 행정기관의 처분을 대체하지 않습니다.'
    ],
    short: '경기도 남양주시 시범운영 서비스입니다. 참고용 안내이며, 최종 판단은 관할 행정기관이 합니다.'
  },

  office: {
    // 2026-11-27 담당자 요청: 화면에는 「경기도 남양주시」까지만 표시합니다. 부서·위치·전화번호를 다시 넣으면 화면에 나타납니다(비워 두면 표시 안 함).
    org: '경기도 남양주시',
    dept: '',
    location: '',
    phone: '',
    guide: '건축물이 있는 곳의 읍·면·동 행정복지센터 또는 시청 건축 담당부서',
    hours: '' // 민원 응대 시간을 확정하면 입력(예: '평일 09:00~18:00'). 비워 두면 화면에 표시하지 않음
  },

  application: {
    period: '7일',
    fee: '없음',
    note: '처리기간과 수수료는 공식 민원사무 자료로 최신 여부를 확인해야 합니다. 건축사·석면조사·철거업체에 내는 비용은 행정 수수료와 별개입니다.'
  },

  // ── 공식 안내처 (2026-10-29 각 누리집에서 주소·전화번호 확인) ──
  // 행정기관은 특정 전문가·업체를 추천하지 않으며, 아래는 공식 검색 경로 안내입니다.
  // picks: 민원인이 화면에서 고르거나 쓸 항목 [칸 이름, 값, 'input'(직접 쓰는 칸일 때)] → 화면에 예시로 표시
  // phone 이 비어 있으면 전화번호를 표시하지 않습니다(공식 번호를 확인한 경우에만 입력).

  // 해체계획서 작성·검토 전문가
  expertFinders: [
    { id: 'kgira', name: '경기도건축사회 건축사 검색', desc: '정보광장 > 건축사검색 화면이 바로 열립니다. 건축사 이름이나 사무소 이름으로 찾을 수 있습니다.',
      url: 'https://kgira.kira.or.kr/memfind/main.do?selectCheck=sc_mf_knameL&textValue=', phone: '031-247-6129', phoneLabel: '경기도건축사회',
      steps: ['검색칸에 건축사 이름 또는 사무소 이름을 넣고 "검색"을 누릅니다.', '이름을 모르면 아래 "남양주시 건축사사무소 목록"에서 사무소 이름을 먼저 확인하세요.'] },
    { id: 'ggdata', name: '남양주시 건축사사무소 목록(경기데이터드림)', desc: '경기도가 공개한 건축사사무소 현황 중 남양주시 사무소만 목록으로 보여 줍니다(사무소명·주소).',
      url: 'https://data.gg.go.kr/portal/data/village/selectServicePage.do?page=1&rows=10&sortColumn=&sortDirection=&infId=7VV6IWKWGKZFH3PG0ELH19127436&infSeq=1&order=&sigunNm=%EB%82%A8%EC%96%91%EC%A3%BC%EC%8B%9C&sigunFlag=41360',
      basis: '근거: 경기도 「경기도_건축사 사무소 현황」 공개자료(공공데이터포털 등록정보 기준 2025. 9. 25. 수정, 실시간 연계)',
      phone: '1566-0025', phoneLabel: '공공데이터포털(유료)' },
    { id: 'kpis', name: '한국기술사회 기술사사무소 검색(KPIS)', desc: '건축구조 등 해당 직무범위를 등록한 기술사사무소를 찾을 수 있습니다.',
      url: 'https://www.kpea.or.kr/kpis/company/companySearch.do', phone: '1644-0051', phoneLabel: '한국기술사회',
      picks: [['지역', '경기'], ['분야', '건설']] }
  ],

  // 철거업체(건설업 등록업체) 확인
  contractorFinders: [
    { id: 'kiscon', name: '건설산업지식정보시스템(KISCON) 맞춤형 업체검색', desc: '국토교통부 운영. "공사내용으로 건설업체 찾기" 화면이 바로 열립니다.',
      url: 'https://www.kiscon.net/gongsi/step_custom02.asp', phone: '', phoneLabel: 'KISCON',
      picks: [['공사지역', '경기 › 남양주시'], ['공사종류', '해체,철거']],
      steps: ['위처럼 고른 뒤 "검색"을 누르면 구조물해체·비계공사업으로 등록된 업체 목록이 나옵니다.', '업체의 "상세정보"에서 등록업종과 영업 상태를 확인하세요.'] },
    { id: 'kosca-gg', name: '대한전문건설협회 경기도회 전문건설업체조회', desc: '전문건설업체를 지역과 업종으로 조회할 수 있습니다.',
      url: 'https://gyeonggi.kosca.or.kr/const/proconst/search.do?menuId=MENU001577', phone: '031-249-1000', phoneLabel: '대한전문건설협회 경기도회',
      picks: [['시도구분', '경기'], ['지역구분', '남양주시'], ['구분', '구조물해체·비계']] },
    { id: 'labor-asb', name: '고용노동부 노동포털 석면해체·제거업자 조회', desc: '석면이 확인된 경우, 고용노동부에 등록된 석면해체·제거업자를 찾을 수 있습니다.',
      url: 'https://labor.moel.go.kr/inforls/dsgnInst.do', phone: '1350', phoneLabel: '고용노동부 고객상담센터(국번없이, 유료)',
      picks: [['기관종류', '석면해체제거업자'], ['주소', '경기도 남양주시', 'input']],
      steps: ['"기관종류" 칸을 눌러 "석면해체제거업자"를 고릅니다.', '"주소" 입력칸에 "경기도 남양주시"라고 직접 쓰고 "검색"을 누릅니다.'] }
  ],

  // 석면조사기관
  asbestosFinders: [
    { id: 'labor-survey', name: '고용노동부 노동포털 석면조사기관 조회', desc: '고용노동부가 지정한 석면조사기관의 주소·전화번호·평가등급을 볼 수 있습니다.',
      url: 'https://labor.moel.go.kr/inforls/dsgnInst.do', phone: '1350', phoneLabel: '고용노동부 고객상담센터(국번없이, 유료)',
      picks: [['기관종류', '석면조사기관'], ['주소', '경기도 남양주시', 'input']],
      steps: ['화면 위쪽 "기관종류" 칸을 눌러 목록에서 "석면조사기관"을 고릅니다.', '"주소" 입력칸에 "경기도 남양주시"라고 직접 씁니다.', '"검색"을 누르면 기관 이름·업무 가능 범위·주소·전화번호가 나옵니다. 결과가 적으면 주소칸에 "남양주"나 "경기도"만 써서 다시 검색해 보세요.'] }
  ],

  // 남양주시 관할별 해체신고 담당부서(직통번호)
  // 남양주시청 누리집 '직원업무안내'에서 확인한 내용을 아래 형식으로 넣으면 문의 화면에 표가 나타납니다(비어 있으면 표시 안 함).
  // 예) { area: '○○읍·○○동', dept: '○○행정복지센터 ○○과 ○○팀', duty: '건축물 해체신고·멸실', phone: '031-000-0000' }
  deptContacts: [],

  // 해체계획서 표준서식(국토안전관리원 기술자료실, 2024. 12. 17. 게시 「건축물 해체계획서 작성 및 검토 매뉴얼」 첨부)
  planForms: [
    { id: 'form-permit', name: '해체계획서 작성 표준서식(허가용) 내려받기', desc: '한글(hwp) 파일. 해체허가 대상 건축물용', url: 'https://www.kalis.or.kr/www/brd/m_435/down.do?brd_id=tech0207&seq=191&data_tp=A&file_seq=3' },
    { id: 'form-report', name: '해체계획서 작성 표준서식(신고용) 내려받기', desc: '한글(hwp) 파일. 해체신고 대상 건축물용', url: 'https://www.kalis.or.kr/www/brd/m_435/down.do?brd_id=tech0207&seq=191&data_tp=A&file_seq=4' },
    { id: 'manual', name: '건축물 해체계획서 작성 및 검토 매뉴얼(2024.12.) 게시글', desc: '매뉴얼 압축파일(.egg, 2개)과 표준서식이 함께 있는 국토안전관리원 자료실 화면. .egg 파일은 알집 등으로 풉니다.',
      url: 'https://www.kalis.or.kr/www/brd/m_435/view.do?seq=191', phone: '1588-8788', phoneLabel: '국토안전관리원' }
  ],

  // 해체 관련 공식 상담 창구
  helpChannels: [
    { id: 'safety365', name: '해체안전 365 (카카오톡 채널)', desc: '국토안전관리원 건축물관리지원센터에서 운영. 건축물 해체 허가·신고, 멸실, 해체계획서 관련 문의',
      url: 'http://pf.kakao.com/_LHUHG', phone: '1588-8788', phoneLabel: '국토안전관리원 대표' }
  ],

  links: [
    { id: 'blcm', name: '건축물생애이력관리시스템', desc: '해체 허가·신고 온라인 신청', url: 'https://www.blcm.go.kr', phone: '070-7016-3388', phoneLabel: '이용문의(평일 09~18시)' },
    { id: 'law', name: '국가법령정보센터', desc: '건축물관리법 등 법령 원문·서식', url: 'https://www.law.go.kr', phone: '044-200-6788', phoneLabel: '국가법령정보센터' },
    { id: 'gov24', name: '정부24', desc: '건축물대장 등 서류 발급', url: 'https://www.gov.kr', phone: '1588-2188', phoneLabel: '정부24 콜센터(평일 09~18시)' },
    { id: 'elis', name: '자치법규정보시스템', desc: '남양주시 조례 원문', url: 'https://www.elis.go.kr', phone: '', phoneLabel: '' },
    { id: 'nyj', name: '남양주시청', desc: '시청 누리집', url: 'https://www.nyj.go.kr', phone: '', phoneLabel: '' }
  ]
};

// 남양주시 건축사사무소 목록 바로가기(FAQ 등에서 함께 사용)
HC.GG_ARCH_LIST = HC.config.expertFinders.filter(function (f) { return f.id === 'ggdata'; })[0].url;

