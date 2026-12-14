/* js/legal-rules.js */
/*
 * 법령 규칙 판단 엔진
 * ------------------------------------------------------------
 * 원칙
 *  1) legal-data.js 에서 status 가 '검증 완료' 인 기준만 결과 판정에 사용합니다.
 *  2) 판단에 쓰인 기준 중 하나라도 검증 전이면 최종 결과는 '담당부서 상담 필요'입니다.
 *  3) '미만'과 '이하'를 구분합니다. (500㎡ 미만 → 500은 해당하지 않음 / 3개 층 이하 → 3은 해당)
 *  4) 어떤 경우에도 '신고 대상 확정' 같은 표현은 만들지 않습니다.
 * 이 파일은 화면(DOM)을 다루지 않으므로 Node.js 테스트에서도 그대로 실행됩니다.
 */
var HC = window.HC = window.HC || {};

HC.rules = (function () {
  var RESULT = {
    REPORT: { code: 'REPORT', label: '해체신고 대상 가능성' },
    PERMIT: { code: 'PERMIT', label: '해체허가 대상 가능성' },
    CHECK: { code: 'CHECK', label: '담당부서 상담 필요' }
  };

  function getRule(id, data) {
    var d = data || HC.legalData;
    return d[id] || null;
  }

  function isVerified(id, data) {
    var r = getRule(id, data);
    return !!r && r.status === '검증 완료';
  }

  /** 숫자 비교. value 가 없으면 null(정보 부족) */
  function compare(value, threshold) {
    if (value === null || value === undefined || isNaN(value)) return null;
    switch (threshold.operator) {
      case '<': return value < threshold.value;
      case '<=': return value <= threshold.value;
      case '>': return value > threshold.value;
      case '>=': return value >= threshold.value;
      default: return null;
    }
  }

  function opText(op) {
    return { '<': '미만', '<=': '이하', '>': '초과', '>=': '이상' }[op] || '';
  }

  /** 기준과 입력값을 비교한 한 줄(화면 표시용). 결과 판정과는 별개입니다. */
  function criterionRow(id, label, value, unit, data) {
    var r = getRule(id, data);
    var cmp = r && r.threshold ? compare(value, r.threshold) : null;
    return {
      id: id,
      label: label,
      inputText: value === null || value === undefined ? '모름·미입력' : value + unit,
      standardText: r && r.threshold ? r.threshold.value + r.threshold.unit + ' ' + opText(r.threshold.operator) : (r ? r.criterion : ''),
      compare: cmp === null ? 'unknown' : (cmp ? 'within' : 'outside'),
      ruleStatus: r ? r.status : '검증 불가',
      verified: isVerified(id, data)
    };
  }

  var FACILITY = { bus: '버스정류장', subway: '도시철도 역사 출입구', crosswalk: '횡단보도', overpass: '육교', underpass: '지하차도',
    school: '학교·유치원·어린이집', renewal: '정비구역 경계 도로', other: '그 밖의 다중이용 시설' };
  function facilityNames(list) {
    return list.filter(function (n) { return FACILITY[n]; }).map(function (n) { return FACILITY[n]; }).join(', ');
  }

  /**
   * 해체신고·허가 자가진단
   * @param {object} input  diagnosis.js 에서 정리한 입력값
   * @param {object} data   법령 데이터(테스트 시 바꿔 넣을 수 있음)
   */
  function evaluateDiagnosis(input, data) {
    var basis = [];       // 판단에 사용한 기준 id
    var criteria = [];    // 화면 비교표
    var checks = [];      // 담당자에게 확인할 사항
    var candidate = 'CHECK';

    if (input.scope === 'partial') {
      basis.push('BMA30-PARTIAL');
      criteria.push({
        id: 'BMA30-PARTIAL',
        label: '주요구조부(기둥·보·내력벽 등) 해체 여부',
        inputText: { yes: '해체함', no: '해체하지 않음', unknown: '모름' }[input.mainStructure] || '모름',
        standardText: '해체하지 않는 일부 해체',
        compare: input.mainStructure === 'no' ? 'within' : (input.mainStructure === 'yes' ? 'outside' : 'unknown'),
        ruleStatus: getRule('BMA30-PARTIAL', data).status,
        verified: isVerified('BMA30-PARTIAL', data)
      });
      if (input.mainStructure === 'no') {
        candidate = 'REPORT';
      } else if (input.mainStructure === 'yes') {
        candidate = 'PERMIT';
        basis.push('BMA30-DECREE-OTHER');
        checks.push('주요구조부를 해체하는 일부 해체가 시행령상 별도 신고 대상에 해당하는지 확인');
      } else {
        checks.push('해체하려는 부분에 기둥·보·내력벽 등 주요구조부가 포함되는지 건축사 등 전문가와 확인');
      }
    } else if (input.scope === 'whole') {
      basis.push('BMA30-AREA', 'BMA30-HEIGHT', 'BMA30-FLOORS');
      var floors = (input.floorsAbove === null || input.floorsBelow === null)
        ? null : input.floorsAbove + input.floorsBelow;
      var rows = [
        criterionRow('BMA30-AREA', '연면적', input.area, '㎡', data),
        criterionRow('BMA30-HEIGHT', '높이', input.height, 'm', data),
        criterionRow('BMA30-FLOORS', '지상+지하 층수', floors, '개 층', data)
      ];
      criteria = criteria.concat(rows);
      var anyUnknown = rows.some(function (r) { return r.compare === 'unknown'; });
      var anyOutside = rows.some(function (r) { return r.compare === 'outside'; });
      if (anyOutside) {
        candidate = 'PERMIT';
        basis.push('BMA30-DECREE-OTHER');
        checks.push('기본 신고 요건을 벗어나더라도 시행령상 별도 신고 대상에 해당하는지 확인');
      } else if (anyUnknown) {
        candidate = 'CHECK';
        checks.push('모르는 항목(연면적·높이·층수)은 건축물대장 또는 현장 실측으로 확인');
      } else {
        candidate = 'REPORT';
      }
    } else {
      checks.push('전체 해체인지 일부 해체인지 먼저 정해 주세요');
    }

    // 신고 가능성이 있는 경우: 허가 전환 요건을 반드시 함께 검토
    if (candidate === 'REPORT') {
      basis.push('BMA30-CONVERT');
      var nearby = input.nearby || [];
      var facilityFound = nearby.some(function (n) { return n !== 'none' && n !== 'unknown'; });
      var facilityUnknown = nearby.length === 0 || nearby.indexOf('unknown') !== -1;
      var roadUnknown = input.roadWidth === null || input.roadDistance === null;
      if (facilityFound) checks.push('가까이 있는 시설(' + facilityNames(nearby) + ')이 남양주시 조례에서 정한 반경 안에 있어 허가 대상이 되는지 확인');
      if (facilityUnknown) checks.push('건축물 주변에 버스정류장·도시철도 역사 출입구·횡단보도·육교·지하차도·학교·유치원·어린이집 등이 있는지 확인');
      if (roadUnknown) checks.push('인접 도로 폭과 도로에서 건축물까지의 거리 확인(외벽에서 건물 높이만큼의 범위 안에 조례로 정한 폭 이상의 도로가 있으면 허가 대상)');
      checks.push('남양주시 건축물관리 조례의 허가 대상 기준(시설 반경·도로 폭·정비구역 경계 도로 등) 해당 여부 확인');
      if (facilityFound || facilityUnknown || roadUnknown) candidate = 'CHECK_CONVERT';
    }

    if (input.use === 'farm') {
      checks.push('축사·작물재배사(연면적 1천㎡ 이하)는 남양주시 조례 개정으로 해체신고 대상이 될 수 있으니 시행 여부 확인');
    }

    if (input.registered === 'no' || input.registered === 'unknown') {
      checks.push('건축물대장에 없는 건축물은 면적·높이·층수를 확인할 방법을 담당부서와 상의');
    }

    // 중복 제거
    basis = basis.filter(function (v, i) { return basis.indexOf(v) === i; });
    var unverified = basis.filter(function (id) { return !isVerified(id, data); });

    var finalCode;
    if (candidate === 'CHECK' || candidate === 'CHECK_CONVERT') finalCode = 'CHECK';
    else if (unverified.length > 0) finalCode = 'CHECK';
    else finalCode = candidate;

    return {
      result: RESULT[finalCode],
      gatedByVerification: unverified.length > 0 && candidate !== 'CHECK' && candidate !== 'CHECK_CONVERT',
      candidateIfVerified: candidate === 'CHECK_CONVERT' ? 'CHECK' : candidate, // 테스트·운영 점검용(화면에 표시하지 않음)
      basis: basis,
      unverified: unverified,
      criteria: criteria,
      checks: checks
    };
  }

  /**
   * 경미한 건설공사 기준 비교(3단계 기능용 사전 구현)
   * 1,500만 원 '미만'만 해당. 정확히 1,500만 원은 해당하지 않음.
   */
  function evaluateMinorConstruction(amount, data) {
    var r = getRule('CIA-MINOR', data);
    var cmp = compare(amount, r.threshold);
    var checks = [
      '해당 공사가 전문공사에 해당하는지',
      '법령상 제외 업종에 해당하지 않는지',
      '공사예정금액(재료비·장비비 등 포함) 산정이 적정한지',
      '공사를 나누어 계약한 경우 금액을 합산해야 하는지',
      '다른 법령상 자격 및 안전관리 의무가 있는지'
    ];
    if (cmp === null) return { code: 'CHECK', label: '담당부서 상담 필요', checks: checks, verified: isVerified('CIA-MINOR', data) };
    if (!isVerified('CIA-MINOR', data)) return { code: 'CHECK', label: '담당부서 상담 필요', below: cmp, checks: checks, verified: false };
    return cmp
      ? { code: 'BELOW', label: '건설업 등록 예외에 해당할 가능성(담당부서 상담 필요)', below: true, checks: checks, verified: true }
      : { code: 'NOT_BELOW', label: '건설업 등록 예외 기준(1,500만 원 미만)에 해당하지 않음', below: false, checks: checks, verified: true };
  }

  return {
    RESULT: RESULT,
    getRule: getRule,
    isVerified: isVerified,
    compare: compare,
    evaluateDiagnosis: evaluateDiagnosis,
    evaluateMinorConstruction: evaluateMinorConstruction
  };
})();

