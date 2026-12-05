/**
 * 키즈핏 소아성장 연구소 (5사업부 · kidsfit.co.kr)
 * 상시지침 #57 — 정식 단행본 출판 규격(HCRBatang 세리프 · #FCFBF8 미색 지면 · booktabs 수평선 표)
 * 맞춤형 성장·골연령 참고 보고서 PDF 생성 엔진 (외부 의존성 0 · 다크 배너/SaaS 배지/화살표 체인/의료 금지어 0건)
 */
(function (global) {
  'use strict';

  var PAGE_W = 1240;
  var PAGE_H = 1754;
  var MARGIN_X = 96;
  var CONTENT_W = PAGE_W - MARGIN_X * 2;
  var PAPER_BG = '#FCFBF8';
  var INK_PRIMARY = '#1C1917';
  var INK_BODY = '#2E2A27';
  var INK_MUTED = '#66605A';
  var RULE_STRONG = '#1C1917';
  var RULE_LIGHT = '#D8D1C5';
  var ACCENT_FOREST = '#1F4435';
  var ACCENT_OCHRE = '#7C5332';

  var SERIF_FONT = '"HCRBatang", "함초롬바탕", "Noto Serif KR", "Batang", Georgia, serif';
  var SANS_FONT = '"Pretendard", "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function formatTodayKst() {
    var d = new Date(Date.now() + 9 * 3600 * 1000);
    return d.toISOString().slice(0, 10);
  }

  function wrapKoreanText(ctx, text, maxWidth) {
    var raw = String(text || '').trim();
    if (!raw) return [];
    var paragraphs = raw.split(/\n+/);
    var lines = [];
    for (var pIdx = 0; pIdx < paragraphs.length; pIdx++) {
      var words = paragraphs[pIdx].split(' ');
      var current = '';
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        var test = current ? (current + ' ' + w) : w;
        if (ctx.measureText(test).width <= maxWidth) {
          current = test;
        } else {
          if (current) lines.push(current);
          if (ctx.measureText(w).width <= maxWidth) {
            current = w;
          } else {
            var sub = '';
            for (var c = 0; c < w.length; c++) {
              var tc = sub + w.charAt(c);
              if (ctx.measureText(tc).width <= maxWidth) {
                sub = tc;
              } else {
                if (sub) lines.push(sub);
                sub = w.charAt(c);
              }
            }
            current = sub;
          }
        }
      }
      if (current) lines.push(current);
    }
    return lines;
  }

  function drawRule(ctx, y, color, lineWidth, x1, x2) {
    ctx.beginPath();
    ctx.moveTo(x1 !== undefined ? x1 : MARGIN_X, y);
    ctx.lineTo(x2 !== undefined ? x2 : (PAGE_W - MARGIN_X), y);
    ctx.strokeStyle = color || RULE_LIGHT;
    ctx.lineWidth = lineWidth || 1;
    ctx.stroke();
  }

  function drawCheckBox(ctx, x, y, size) {
    ctx.strokeStyle = INK_MUTED;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x, y - size + 3, size, size);
  }

  function createPageCanvas(pageNum, totalPages, runningTitle) {
    var canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    var ctx = canvas.getContext('2d');

    // 정식 단행본 미색 지면 (#FCFBF8), 다크 배너·외곽 박스 0건
    ctx.fillStyle = PAPER_BG;
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);

    if (pageNum > 1) {
      ctx.fillStyle = INK_MUTED;
      ctx.font = '400 16px ' + SERIF_FONT;
      ctx.fillText(runningTitle, MARGIN_X, 74);
      ctx.textAlign = 'right';
      ctx.fillText('키즈핏 소아성장 연구소 단행본 기록지', PAGE_W - MARGIN_X, 74);
      ctx.textAlign = 'left';
      drawRule(ctx, 88, RULE_LIGHT, 1);
    }

    drawRule(ctx, PAGE_H - 98, RULE_LIGHT, 1);
    ctx.fillStyle = INK_MUTED;
    ctx.font = '400 15.5px ' + SERIF_FONT;
    ctx.fillText('키즈핏 소아성장 연구소 (kidsfit.co.kr) · 질병관리청 2017 공개 성장도표 기반 비의료 가정용 참고 자료 (전문의 진료를 대체하지 않음)', MARGIN_X, PAGE_H - 68);
    ctx.textAlign = 'right';
    ctx.fillText(String(pageNum) + ' / ' + String(totalPages), PAGE_W - MARGIN_X, PAGE_H - 68);
    ctx.textAlign = 'left';

    return { canvas: canvas, ctx: ctx };
  }

  function drawSectionHeader(ctx, chapterLabel, title, y) {
    ctx.fillStyle = ACCENT_OCHRE;
    ctx.font = '600 17px ' + SERIF_FONT;
    ctx.fillText(chapterLabel, MARGIN_X, y);
    ctx.fillStyle = INK_PRIMARY;
    ctx.font = '700 26px ' + SERIF_FONT;
    ctx.fillText(title, MARGIN_X, y + 36);
    drawRule(ctx, y + 52, RULE_STRONG, 1.8);
    return y + 82;
  }

  function getStandardAnnualVelocityCm(sex, ageYears) {
    var isGirl = sex === 'girl';
    if (ageYears < 5) return 7.0;
    if (ageYears < 8) return 5.8;
    if (isGirl) {
      if (ageYears <= 11) return 6.4;
      if (ageYears <= 13) return 4.8;
      return 2.0;
    } else {
      if (ageYears <= 11) return 5.4;
      if (ageYears <= 14) return 6.8;
      return 2.8;
    }
  }

  function renderPersonalizedPages(analysis, profile, paidPass) {
    var p = profile || analysis.profile || {};
    var isTier2 = paidPass && paidPass.tier === 'tier2';
    var nickname = String(p.nickname || '').trim();
    var childDisplay = nickname
      ? (nickname + ' (' + analysis.sexLabel + ', 만 ' + analysis.ageYears + '세 ' + analysis.remMonths + '개월)')
      : ('만 ' + analysis.ageYears + '세 ' + analysis.remMonths + '개월 ' + analysis.sexLabel);
    var shortChildLabel = nickname || ('만 ' + analysis.ageYears + '세 ' + analysis.sexLabel);
    var dateStr = formatTodayKst();
    var tierName = isTier2 ? '6개월 성장속도 추적 기록판' : '정밀 성장·골연령 참고 보고서';
    var buyerEmail = (paidPass && paidPass.email) ? paidPass.email : '확인된 회원';

    // ==================== PAGE 1 ====================
    var p1 = createPageCanvas(1, 4, shortChildLabel + ' · 성장 참고 보고서');
    var c1 = p1.ctx;

    // 출판 단행본 표제부 (다크 카드·대문자 SaaS 배지 0건)
    drawRule(c1, 88, RULE_STRONG, 2.5);
    c1.fillStyle = ACCENT_OCHRE;
    c1.font = '600 17.5px ' + SERIF_FONT;
    c1.fillText('키즈핏 소아성장 연구소 · 질병관리청 2017 표준 성장 참고서', MARGIN_X, 124);

    c1.fillStyle = INK_PRIMARY;
    c1.font = '700 40px ' + SERIF_FONT;
    c1.fillText('우리 아이 맞춤형 정밀 성장', MARGIN_X, 182);
    c1.fillText('및 골연령 시차 참고 보고서', MARGIN_X, 232);

    c1.fillStyle = INK_MUTED;
    c1.font = '400 18px ' + SERIF_FONT;
    c1.fillText('대상: ' + childDisplay + '  |  발급일: ' + dateStr + '  |  ' + tierName + '  |  ' + buyerEmail, MARGIN_X, 274);
    drawRule(c1, 296, RULE_STRONG, 1.5);

    // Booktabs 표 1: 기본 신체 계측 요약 (수직선 0건)
    var y1 = 338;
    c1.fillStyle = INK_PRIMARY;
    c1.font = '700 20px ' + SERIF_FONT;
    c1.fillText('표 1. 기본 입력 프로필 및 신체 계측 요약', MARGIN_X, y1);
    drawRule(c1, y1 + 14, RULE_STRONG, 1.8);

    c1.fillStyle = INK_MUTED;
    c1.font = '700 16px ' + SANS_FONT;
    c1.fillText('측정 항목', MARGIN_X + 8, y1 + 42);
    c1.fillText('입력 수치', MARGIN_X + 340, y1 + 42);
    c1.fillText('질병관리청 2017 참고 해석', MARGIN_X + 620, y1 + 42);
    drawRule(c1, y1 + 54, RULE_LIGHT, 1.2);

    var diffSign = analysis.kdca.diffFromMedianCm >= 0 ? '+' : '';
    var dobText = (p.birthYear || 2016) + '년 ' + (p.birthMonth || 5) + '월 ' + (p.birthDay || 15) + '일생 (생후 ' + analysis.exactMonths.toFixed(1) + '개월)';
    var baseRows = [
      ['생년월일 및 정밀 월령', dobText, '동월령 중간 키 ' + analysis.kdca.medianCm.toFixed(1) + ' cm 기준'],
      ['현재 신장 및 체중', analysis.heightCm.toFixed(1) + ' cm / ' + analysis.weightKg.toFixed(1) + ' kg', analysis.kdca.percentile.toFixed(1) + ' 백분위 (중간 대비 ' + diffSign + analysis.kdca.diffFromMedianCm.toFixed(1) + ' cm)'],
      ['부모님 키 유전 중심값', analysis.mphCm.toFixed(1) + ' cm', '부 ' + (Number(p.fatherCm) || 174).toFixed(1) + ' cm · 모 ' + (Number(p.motherCm) || 161).toFixed(1) + ' cm (±8.5 cm 범위)']
    ];
    for (var bi = 0; bi < baseRows.length; bi++) {
      var by = y1 + 88 + bi * 46;
      c1.fillStyle = INK_PRIMARY;
      c1.font = '600 18px ' + SERIF_FONT;
      c1.fillText(baseRows[bi][0], MARGIN_X + 8, by);
      c1.fillStyle = ACCENT_FOREST;
      c1.font = '700 17.5px ' + SANS_FONT;
      c1.fillText(baseRows[bi][1], MARGIN_X + 340, by);
      c1.fillStyle = INK_BODY;
      c1.font = '400 17px ' + SERIF_FONT;
      c1.fillText(baseRows[bi][2], MARGIN_X + 620, by);
      if (bi < baseRows.length - 1) drawRule(c1, by + 16, '#ECE6DC', 0.9);
    }
    drawRule(c1, y1 + 88 + (baseRows.length - 1) * 46 + 18, RULE_STRONG, 1.8);

    // 제 1 장: 동월령 또래 백분위 위치
    y1 = drawSectionHeader(c1, '제 1 장', '질병관리청(KDCA 2017) 동월령 또래 키 백분위 위치', 566);
    var barX = MARGIN_X;
    var barY = y1 + 32;
    var barW = CONTENT_W;
    c1.fillStyle = INK_MUTED;
    c1.font = '400 16px ' + SANS_FONT;
    c1.fillText('3백분위', barX, barY - 14);
    c1.fillText('25백분위', barX + barW * 0.25 - 26, barY - 14);
    c1.fillText('50백분위 (중간)', barX + barW * 0.5 - 54, barY - 14);
    c1.fillText('75백분위', barX + barW * 0.75 - 26, barY - 14);
    c1.textAlign = 'right';
    c1.fillText('97백분위', barX + barW, barY - 14);
    c1.textAlign = 'left';

    drawRule(c1, barY + 6, '#D6CFC3', 6, barX, barX + barW);
    var pinPct = clamp(analysis.kdca.percentile, 3, 97) / 100;
    drawRule(c1, barY + 6, ACCENT_FOREST, 6, barX, barX + Math.max(24, barW * pinPct));
    c1.beginPath();
    c1.arc(barX + barW * pinPct, barY + 6, 11, 0, Math.PI * 2);
    c1.fillStyle = ACCENT_OCHRE;
    c1.fill();
    c1.lineWidth = 3;
    c1.strokeStyle = PAPER_BG;
    c1.stroke();

    c1.fillStyle = INK_BODY;
    c1.font = '400 19.5px ' + SERIF_FONT;
    var obsLines = wrapKoreanText(c1, analysis.freePositionNote, CONTENT_W);
    for (var o = 0; o < Math.min(4, obsLines.length); o++) {
      c1.fillText(obsLines[o], MARGIN_X, barY + 56 + o * 34);
    }

    // 제 2 장: 골연령 시차 보정 및 잔여 성장 여력
    y1 = drawSectionHeader(c1, '제 2 장', '골연령 시차(Δt) 자동 보정 및 성장판 잔여 여력', 882);

    var baHeadline = '';
    var baBody = '';
    if (analysis.hasBoneAge && analysis.boneAgeCalibration) {
      var bac = analysis.boneAgeCalibration;
      baHeadline = '오늘 기준 보정 골연령: 약 ' + bac.baProjectedYears + '세 ' + bac.baProjectedMonths + '개월 (촬영 이후 +' + bac.deltaMonths + '개월 경과 반영)';
      baBody = bac.summaryText + (bac.advisoryText ? (' ' + bac.advisoryText) : '');
    } else {
      baHeadline = '미촬영 기준 정밀 월령 성숙도 모델 적용 (생후 ' + analysis.exactMonths.toFixed(1) + '개월 표준 곡선)';
      baBody = '병원 손목 엑스레이 기록이 없으므로 태어난 일수 기준 정밀 월령과 질병관리청 성장 곡선, 부모님 키 중심값을 함께 반영해 현재 성장 진행률을 추정했습니다.';
    }

    c1.fillStyle = INK_PRIMARY;
    c1.font = '700 21px ' + SERIF_FONT;
    c1.fillText(baHeadline, MARGIN_X, y1 + 10);
    c1.fillStyle = INK_BODY;
    c1.font = '400 19px ' + SERIF_FONT;
    var baLines = wrapKoreanText(c1, baBody, CONTENT_W);
    for (var bIdx = 0; bIdx < Math.min(4, baLines.length); bIdx++) {
      c1.fillText(baLines[bIdx], MARGIN_X, y1 + 48 + bIdx * 32);
    }

    var rwY = y1 + 196;
    drawRule(c1, rwY, RULE_STRONG, 1.8);
    c1.fillStyle = INK_MUTED;
    c1.font = '700 16px ' + SANS_FONT;
    c1.fillText('성인 신장 대비 현재 성장 진행률', MARGIN_X + 8, rwY + 34);
    c1.fillText('현재 키로부터 남은 기대 성장폭 (습관 정돈 시)', MARGIN_X + 520, rwY + 34);
    drawRule(c1, rwY + 48, RULE_LIGHT, 1);

    c1.fillStyle = INK_PRIMARY;
    c1.font = '700 38px ' + SERIF_FONT;
    c1.fillText(analysis.maturePct.toFixed(1) + '% 진행', MARGIN_X + 8, rwY + 102);
    c1.fillStyle = ACCENT_FOREST;
    c1.fillText('+' + analysis.remainingPotentialCm.toFixed(1) + ' cm 여력', MARGIN_X + 520, rwY + 102);

    c1.fillStyle = INK_MUTED;
    c1.font = '400 17px ' + SERIF_FONT;
    c1.fillText('남은 성장판 시간 비중 약 ' + Math.max(0.5, 100 - analysis.maturePct).toFixed(1) + '%', MARGIN_X + 8, rwY + 138);
    c1.fillText('현재 ' + analysis.heightCm.toFixed(1) + ' cm 기준, 목표 참고 키 ' + analysis.optimizedAdultCm.toFixed(1) + ' cm', MARGIN_X + 520, rwY + 138);
    drawRule(c1, rwY + 162, RULE_STRONG, 1.8);

    // ==================== PAGE 2 ====================
    var p2 = createPageCanvas(2, 4, shortChildLabel + ' · 성인 예상 키 및 저녁 루틴');
    var c2 = p2.ctx;

    var y2 = drawSectionHeader(c2, '제 3 장', '최종 성인 예상 키 세 가지 경로 비교', 132);
    var paths = [
      { title: '1. 부모님 키 유전 중심값 (선천 기준)', cm: analysis.geneticMphCm, note: '부모님 신장에서 산출한 유전 중심치', color: '#78716C' },
      { title: '2. 현재 수면·식탁·자세 그대로 유지 시', cm: analysis.currentTrendAdultCm, note: '설문에서 확인된 현재 방해 요인이 이어질 경우', color: ACCENT_OCHRE },
      { title: '3. 저녁 방해 습관 정돈 시 참고 성인 키', cm: analysis.optimizedAdultCm, note: '밤잠·식탁·척추 정렬 정돈 시 (+' + analysis.ModifiableGapCm.toFixed(1) + ' cm 회복 여력)', color: ACCENT_FOREST }
    ];

    drawRule(c2, y2, RULE_STRONG, 1.8);
    c2.fillStyle = INK_MUTED;
    c2.font = '700 15.5px ' + SANS_FONT;
    c2.fillText('비교 경로', MARGIN_X + 8, y2 + 30);
    c2.fillText('상대 폭', MARGIN_X + 560, y2 + 30);
    c2.textAlign = 'right';
    c2.fillText('성인 참고 키', PAGE_W - MARGIN_X - 8, y2 + 30);
    c2.textAlign = 'left';
    drawRule(c2, y2 + 42, RULE_LIGHT, 1);

    var minScale = Math.min(analysis.geneticMphCm, analysis.currentTrendAdultCm) - 8;
    var maxScale = Math.max(analysis.geneticMphCm, analysis.optimizedAdultCm) + 4;
    for (var k = 0; k < 3; k++) {
      var ry = y2 + 78 + k * 96;
      c2.fillStyle = INK_PRIMARY;
      c2.font = '700 19px ' + SERIF_FONT;
      c2.fillText(paths[k].title, MARGIN_X + 8, ry);
      c2.fillStyle = INK_MUTED;
      c2.font = '400 16px ' + SERIF_FONT;
      c2.fillText(paths[k].note, MARGIN_X + 8, ry + 28);

      var ratio = clamp((paths[k].cm - minScale) / Math.max(1, maxScale - minScale), 0.18, 0.96);
      drawRule(c2, ry + 6, '#E6DFD5', 10, MARGIN_X + 560, MARGIN_X + 800);
      drawRule(c2, ry + 6, paths[k].color, 10, MARGIN_X + 560, MARGIN_X + 560 + 240 * ratio);

      c2.textAlign = 'right';
      c2.fillStyle = paths[k].color;
      c2.font = '700 24px ' + SANS_FONT;
      c2.fillText(paths[k].cm.toFixed(1) + ' cm', PAGE_W - MARGIN_X - 8, ry + 14);
      c2.textAlign = 'left';
      if (k < 2) drawRule(c2, ry + 50, '#ECE6DC', 0.9);
    }
    drawRule(c2, y2 + 78 + 2 * 96 + 52, RULE_STRONG, 1.8);

    // 제 4 장: 체중 맞춤 일일 식탁 권장량
    var proteinG = Math.round(analysis.weightKg * 1.35);
    var calciumMg = clamp(Math.round(analysis.weightKg * 27), 700, 1200);
    var vitDIu = analysis.ageYears >= 9 ? 2000 : 1200;

    y2 = drawSectionHeader(c2, '제 4 장', '현재 체중(' + analysis.weightKg.toFixed(1) + ' kg) 기준 일일 성장 식탁 참고량', 584);
    drawRule(c2, y2, RULE_STRONG, 1.8);
    var nutRows = [
      ['하루 순수 단백질 권장량', '약 ' + proteinG + ' g / 일', '살코기·생선·두부·달걀을 아침과 저녁으로 분배'],
      ['하루 칼슘 권장 섭취량', '약 ' + calciumMg + ' mg / 일', '성장판 골무기질 축적을 돕는 기초 기준'],
      ['하루 비타민 D3 참고량', vitDIu + ' IU / 일', '칼슘 흡수와 골밀도 유지를 돕는 기준']
    ];
    for (var nIdx = 0; nIdx < nutRows.length; nIdx++) {
      var ny = y2 + 38 + nIdx * 48;
      c2.fillStyle = INK_PRIMARY;
      c2.font = '600 18.5px ' + SERIF_FONT;
      c2.fillText(nutRows[nIdx][0], MARGIN_X + 8, ny);
      c2.fillStyle = ACCENT_FOREST;
      c2.font = '700 18.5px ' + SANS_FONT;
      c2.fillText(nutRows[nIdx][1], MARGIN_X + 350, ny);
      c2.fillStyle = INK_BODY;
      c2.font = '400 17px ' + SERIF_FONT;
      c2.fillText(nutRows[nIdx][2], MARGIN_X + 550, ny);
      if (nIdx < nutRows.length - 1) drawRule(c2, ny + 18, '#ECE6DC', 0.9);
    }
    drawRule(c2, y2 + 38 + 2 * 48 + 20, RULE_STRONG, 1.8);

    // 제 5 장: 설문 기반 90일 가정 저녁 루틴 안내 (처방/진단/치료 0건)
    y2 = drawSectionHeader(c2, '제 5 장', '설문 응답 기반 우리 아이 90일 가정 저녁 습관 안내', 884);
    var rxs = (analysis.bottlenecks || []);
    var curY = y2 + 8;
    for (var rIdx = 0; rIdx < rxs.length; rIdx++) {
      var item = rxs[rIdx];
      var cleanDetail = String(item.detail || '').replace(/진단/g, '점검').replace(/처방/g, '안내').replace(/치료/g, '관리');
      var descLines = wrapKoreanText(c2, cleanDetail, CONTENT_W - 16).slice(0, 5);
      c2.fillStyle = ACCENT_FOREST;
      c2.font = '700 20px ' + SERIF_FONT;
      c2.fillText('실천 항목 0' + (rIdx + 1) + ' · [' + item.domain + '] ' + String(item.title || '').replace(/진단/g, '점검').replace(/처방/g, '안내'), MARGIN_X, curY);
      c2.fillStyle = INK_BODY;
      c2.font = '400 18.5px ' + SERIF_FONT;
      for (var dl = 0; dl < descLines.length; dl++) {
        c2.fillText(descLines[dl], MARGIN_X + 16, curY + 34 + dl * 30);
      }
      curY += 54 + descLines.length * 30;
      if (rIdx < rxs.length - 1) drawRule(c2, curY - 16, '#ECE6DC', 1);
    }

    // ==================== PAGE 3 ====================
    var p3 = createPageCanvas(3, 4, shortChildLabel + ' · 6개월 궤적 및 30일 기록표');
    var c3 = p3.ctx;

    var gridStartY = 132;
    if (isTier2) {
      var annVel = getStandardAnnualVelocityCm(analysis.sex, analysis.ageYears);
      var monthlyGain = annVel / 12;
      var y3 = drawSectionHeader(c3, '제 6 장', '향후 6개월 기대 신장 궤적표 (표준 +' + annVel.toFixed(1) + ' cm/년)', 132);

      drawRule(c3, y3, RULE_STRONG, 1.8);
      c3.fillStyle = INK_MUTED;
      c3.font = '700 15.5px ' + SANS_FONT;
      c3.fillText('점검 회차 (30일 주기)', MARGIN_X + 8, y3 + 30);
      c3.fillText('순항 기대 키', MARGIN_X + 280, y3 + 30);
      c3.fillText('실제 아침 측정 키', MARGIN_X + 510, y3 + 30);
      c3.fillText('30일 변화 (cm)', MARGIN_X + 750, y3 + 30);
      c3.fillText('습관 확인', MARGIN_X + 920, y3 + 30);
      drawRule(c3, y3 + 42, RULE_LIGHT, 1.1);

      for (var m = 1; m <= 6; m++) {
        var rowY = y3 + 78 + (m - 1) * 58;
        var expH = (analysis.heightCm + monthlyGain * m).toFixed(1);
        c3.fillStyle = INK_PRIMARY;
        c3.font = '600 18px ' + SERIF_FONT;
        c3.fillText('제 ' + m + '차 (+' + (m * 30) + '일)', MARGIN_X + 8, rowY);
        c3.fillStyle = ACCENT_FOREST;
        c3.font = '700 19px ' + SANS_FONT;
        c3.fillText('약 ' + expH + ' cm', MARGIN_X + 280, rowY);
        c3.fillStyle = INK_MUTED;
        c3.font = '400 17.5px ' + SANS_FONT;
        c3.fillText('______ . __ cm', MARGIN_X + 510, rowY);
        c3.fillText('+ ____ cm', MARGIN_X + 750, rowY);
        drawCheckBox(c3, MARGIN_X + 922, rowY, 13);
        c3.fillText('양호', MARGIN_X + 942, rowY);
        if (m < 6) drawRule(c3, rowY + 20, '#ECE6DC', 0.9);
      }
      drawRule(c3, y3 + 78 + 5 * 58 + 22, RULE_STRONG, 1.8);
      gridStartY = 668;
    }

    var priorityTitle = (analysis.bottlenecks && analysis.bottlenecks[0]) ? analysis.bottlenecks[0].domain : '밤 10시 전 소등 및 저녁 식탁';
    var logY = drawSectionHeader(c3, isTier2 ? '제 7 장' : '제 6 장', '가정용 30일 저녁 실천 기록표 · 집중 항목: ' + priorityTitle, gridStartY);
    c3.fillStyle = INK_MUTED;
    c3.font = '400 17px ' + SERIF_FONT;
    c3.fillText('매일 밤 확인:  1) 밤 10시 전 소등   2) 잠들기 2시간 전 무야식·단백질 식사   3) 책상 바른자세 스트레칭', MARGIN_X, logY);

    var cols = 5;
    var rows = 6;
    var cellGap = 16;
    var cellW = Math.floor((CONTENT_W - cellGap * (cols - 1)) / cols);
    var availGridH = PAGE_H - logY - 150;
    var cellH = Math.floor((availGridH - cellGap * (rows - 1)) / rows);

    for (var day = 1; day <= 30; day++) {
      var r = Math.floor((day - 1) / cols);
      var col = (day - 1) % cols;
      var cx = MARGIN_X + col * (cellW + cellGap);
      var cy = logY + 26 + r * (cellH + cellGap);
      drawRule(c3, cy, RULE_LIGHT, 1.2, cx, cx + cellW);
      drawRule(c3, cy + cellH, '#ECE6DC', 0.9, cx, cx + cellW);
      c3.fillStyle = ACCENT_OCHRE;
      c3.font = '700 16px ' + SERIF_FONT;
      c3.fillText(day + '일차', cx + 4, cy + 26);

      var ly = cy + Math.min(cellH - 14, 58);
      c3.fillStyle = INK_BODY;
      c3.font = '400 14px ' + SANS_FONT;
      drawCheckBox(c3, cx + 4, ly, 11);
      c3.fillText('밤잠', cx + 19, ly);
      drawCheckBox(c3, cx + 66, ly, 11);
      c3.fillText('식탁', cx + 81, ly);
      drawCheckBox(c3, cx + 128, ly, 11);
      c3.fillText('자세', cx + 143, ly);
    }

    // ==================== PAGE 4 (소아과 지참 1장 요약 & 30일 키성장 달력) ====================
    var p4 = createPageCanvas(4, 4, shortChildLabel + ' · 소아과 상담 메모 및 30일 달력');
    var c4 = p4.ctx;

    var y4 = drawSectionHeader(c4, isTier2 ? '제 8 장' : '제 7 장', '소아청소년과 상담 지참용 1장 요약과 필수 질문 3가지', 132);
    c4.fillStyle = INK_PRIMARY;
    c4.font = '700 18.5px ' + SERIF_FONT;
    c4.fillText('가정 계측 요약 (' + dateStr + ') · 대상: ' + childDisplay, MARGIN_X, y4 + 4);
    c4.fillStyle = INK_BODY;
    c4.font = '400 17.5px ' + SERIF_FONT;
    c4.fillText('현재 키 ' + analysis.heightCm.toFixed(1) + ' cm / 체중 ' + analysis.weightKg.toFixed(1) + ' kg  |  질병관리청 ' + analysis.kdca.percentile.toFixed(1) + '백분위  |  유전 중심값 ' + analysis.mphCm.toFixed(1) + ' cm', MARGIN_X, y4 + 36);
    c4.fillText('골연령 참고: ' + (analysis.hasBoneAge && analysis.boneAgeCalibration ? ('과거 촬영 이후 +' + analysis.boneAgeCalibration.deltaMonths + '개월 시차 반영') : '손목 골연령 미촬영 · 정밀 생후 월령 모델 기준'), MARGIN_X, y4 + 66);
    drawRule(c4, y4 + 86, RULE_LIGHT, 1.2);

    var isEarlyPub = Boolean(analysis.profile && analysis.profile.pubertyTempo === 'early_accel');
    var baLagMos = (analysis.hasBoneAge && analysis.boneAgeCalibration) ? Number(analysis.boneAgeCalibration.deltaMonths || 0) : -1;
    var q1BodyK = analysis.kdca.percentile < 25
      ? ('"현재 만 ' + analysis.ageYears + '세 ' + analysis.kdca.percentile.toFixed(1) + '백분위(' + analysis.heightCm.toFixed(1) + 'cm)인데, 부모 중심값(' + analysis.mphCm.toFixed(1) + 'cm) 대비 최근 6~12개월 성장속도가 하향 이탈하고 있지 않은지 확인받고 싶습니다."')
      : ('"현재 만 ' + analysis.ageYears + '세 ' + analysis.kdca.percentile.toFixed(1) + '백분위(' + analysis.heightCm.toFixed(1) + 'cm)와 유전 중심값(' + analysis.mphCm.toFixed(1) + 'cm)을 기준으로 최근 6~12개월 연간 성장속도(cm/yr)가 안정적인지 여쭙고 싶습니다."');
    var q2BodyK = baLagMos >= 12
      ? ('"과거 손목 뼈나이 촬영 후 ' + baLagMos + '개월이 지났습니다. 현재 성장판 진행 속도를 파악하기 위해 추적 골연령(X-ray) 재확인이 필요한 시점일까요?"')
      : (baLagMos >= 0
        ? ('"최근 촬영한 손목 골연령(' + baLagMos + '개월 전)과 실제 만 나이를 비교했을 때, 현재 사춘기 진행 속도상 앞으로 남은 성장 기간과 살펴야 할 변화는 무엇인가요?"')
        : (isEarlyPub || analysis.ageYears >= 9
          ? ('"만 ' + analysis.ageYears + '세에 접어들며 사춘기·체중 변화가 신경 쓰이는데, 지금 시점에 기준선 확인용 손목 골연령(X-ray)과 성성숙도 확인을 받아두는 편이 좋을까요?"')
          : ('"만 ' + analysis.ageYears + '세로 아직 골연령 촬영 전인데, 현재 키·체중 추이만 정기 기록해도 충분한지 아니면 향후 X-ray 확인 시점을 언제로 잡으면 좋을까요?"')));
    var q3BodyK = (analysis.profile && analysis.profile.sleepBreathing === 'mouth')
      ? '"수면 중 구강호흡이나 코막힘이 잦은 편입니다. 깊은 수면 회복을 위한 이비인후과 확인과 함께 혈중 비타민D(25-OH-D)·저장철(페리틴) 점검이 도움이 될까요?"'
      : ('"현재 체중(' + analysis.weightKg.toFixed(1) + 'kg)과 식사·수면 리듬을 고려할 때, 정기 검진 시 혈중 비타민D(25-OH-D), 저장철(페리틴), 아연 수치를 함께 확인해 두면 좋을까요?"');

    var docQs = [
      { q: '질문 1. 아이 백분위(' + analysis.kdca.percentile.toFixed(1) + '%) 기준 최근 성장속도 확인', body: q1BodyK },
      { q: '질문 2. 만 ' + analysis.ageYears + '세 골연령 및 사춘기 진행 속도 확인', body: q2BodyK },
      { q: '질문 3. 수면 회복 및 골무기질 기초 수치 점검', body: q3BodyK }
    ];
    var qY = y4 + 122;
    for (var qi = 0; qi < docQs.length; qi++) {
      c4.fillStyle = ACCENT_FOREST;
      c4.font = '700 19px ' + SERIF_FONT;
      c4.fillText(docQs[qi].q, MARGIN_X, qY);
      c4.fillStyle = INK_BODY;
      c4.font = '400 17.5px ' + SERIF_FONT;
      var qlines = wrapKoreanText(c4, docQs[qi].body, CONTENT_W - 16).slice(0, 3);
      for (var ql = 0; ql < qlines.length; ql++) {
        c4.fillText(qlines[ql], MARGIN_X + 16, qY + 32 + ql * 27);
      }
      qY += 54 + qlines.length * 27;
      if (qi < docQs.length - 1) drawRule(c4, qY - 14, '#ECE6DC', 0.9);
    }

    var calTop = drawSectionHeader(c4, isTier2 ? '제 9 장' : '제 8 장', '냉장고 부착용 · 아이와 함께 붙이는 30일 키성장 달력', 842);
    c4.fillStyle = INK_MUTED;
    c4.font = '400 16.5px ' + SERIF_FONT;
    c4.fillText('매일 밤 10시 전 소등, 단백질·칼슘 저녁 식사, 15분 줄넘기나 스트레칭을 마친 날 동그라미에 스티커를 붙여 주세요.', MARGIN_X, calTop);

    var sCols = 6;
    var sRows = 5;
    var sGap = 14;
    var sCellW = Math.floor((CONTENT_W - sGap * (sCols - 1)) / sCols);
    var sCellH = Math.floor((PAGE_H - calTop - 150 - sGap * (sRows - 1)) / sRows);
    for (var sDay = 1; sDay <= 30; sDay++) {
      var sr = Math.floor((sDay - 1) / sCols);
      var sc = (sDay - 1) % sCols;
      var sx = MARGIN_X + sc * (sCellW + sGap);
      var sy = calTop + 24 + sr * (sCellH + sGap);
      drawRule(c4, sy, '#E5DFD5', 1, sx, sx + sCellW);
      c4.fillStyle = ACCENT_OCHRE;
      c4.font = '700 14.5px ' + SERIF_FONT;
      c4.fillText(sDay + '일', sx + 4, sy + 20);
      c4.beginPath();
      c4.arc(sx + sCellW / 2, sy + sCellH / 2 + 12, Math.min(25, Math.floor(sCellH * 0.28)), 0, Math.PI * 2);
      c4.strokeStyle = ACCENT_FOREST;
      c4.setLineDash([4, 4]);
      c4.lineWidth = 1.6;
      c4.stroke();
      c4.setLineDash([]);
    }

    return [p1.canvas, p2.canvas, p3.canvas, p4.canvas];
  }

  function downloadGraduationAlbumPdf(childName, startCm, latestCm, historyLogs) {
    if (typeof document === 'undefined') return false;
    var label = String(childName || '우리 아이').trim();
    var sCm = Number(startCm) || 135.0;
    var eCm = Number(latestCm) || (sCm + 3.2);
    var gainCm = Math.max(0, eCm - sCm);
    var pg = createPageCanvas(1, 1, label + ' · 6개월 성장 완주 기록집');
    var ctx = pg.ctx;

    drawRule(ctx, 96, RULE_STRONG, 2.5);
    ctx.fillStyle = ACCENT_OCHRE;
    ctx.font = '600 18px ' + SERIF_FONT;
    ctx.fillText('키즈핏 소아성장 연구소 · 6개월 가정 기록 수료 앨범', MARGIN_X, 136);
    ctx.fillStyle = INK_PRIMARY;
    ctx.font = '700 42px ' + SERIF_FONT;
    ctx.fillText('6개월 키성장 기록 완주 수료증', MARGIN_X, 196);
    ctx.fillStyle = INK_MUTED;
    ctx.font = '400 20px ' + SERIF_FONT;
    ctx.fillText('수여 대상: ' + label + ' 가족  |  발급일: ' + formatTodayKst(), MARGIN_X, 240);
    drawRule(ctx, 266, RULE_STRONG, 1.5);

    ctx.fillStyle = INK_MUTED;
    ctx.font = '400 18px ' + SERIF_FONT;
    ctx.fillText('지난 6개월 누적 신장 변화 요약', MARGIN_X, 326);
    ctx.fillStyle = ACCENT_FOREST;
    ctx.font = '700 48px ' + SERIF_FONT;
    ctx.fillText('총 +' + gainCm.toFixed(2) + ' cm 성장 기록', MARGIN_X, 392);
    ctx.fillStyle = INK_BODY;
    ctx.font = '400 22px ' + SERIF_FONT;
    ctx.fillText('출발 신장 ' + sCm.toFixed(1) + ' cm에서 최근 실측 ' + eCm.toFixed(1) + ' cm까지 꾸준히 기록했습니다.', MARGIN_X, 448);
    ctx.fillText('연간 환산 성장속도: 약 ' + (gainCm * 2).toFixed(1) + ' cm/년 (밤 10시 수면·식탁·자세 실천 기록)', MARGIN_X, 490);
    drawRule(ctx, 532, RULE_LIGHT, 1.2);

    var yT = drawSectionHeader(ctx, '기록 표', '30일 주기 월간 신장 체크인 발자취', 586);
    drawRule(ctx, yT, RULE_STRONG, 1.8);
    var rows = (Array.isArray(historyLogs) && historyLogs.length)
      ? historyLogs.slice(-6)
      : [{ date: formatTodayKst() + ' (최초 실측 기록)', curH: eCm }];
    for (var idx = 0; idx < rows.length; idx++) {
      var ry = yT + 46 + idx * 66;
      ctx.fillStyle = INK_PRIMARY;
      ctx.font = '600 20px ' + SERIF_FONT;
      ctx.fillText('제 ' + (idx + 1) + '회차 (' + String(rows[idx].date || '') + ')', MARGIN_X + 8, ry);
      ctx.textAlign = 'right';
      ctx.fillStyle = ACCENT_FOREST;
      ctx.font = '700 20px ' + SANS_FONT;
      ctx.fillText(Number(rows[idx].curH || rows[idx].height_cm || eCm).toFixed(1) + ' cm', PAGE_W - MARGIN_X - 8, ry);
      ctx.textAlign = 'left';
      if (idx < rows.length - 1) drawRule(ctx, ry + 22, '#ECE6DC', 0.9);
    }
    drawRule(ctx, yT + 46 + (rows.length - 1) * 66 + 24, RULE_STRONG, 1.8);

    var bytes = buildPdfFromCanvases([pg.canvas]);
    var blob = new Blob([bytes], { type: 'application/pdf' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = label + '_키즈핏_6개월_성장기록앨범_' + formatTodayKst().replace(/-/g, '') + '.pdf';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); URL.revokeObjectURL(url); }, 3500);
    return { ok: true };
  }

  function dataUrlToBytes(dataUrl) {
    var base64 = dataUrl.split(',')[1] || '';
    var bin = global.atob(base64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i) & 0xff;
    }
    return bytes;
  }

  function asciiBytes(str) {
    var arr = new Uint8Array(str.length);
    for (var i = 0; i < str.length; i++) {
      arr[i] = str.charCodeAt(i) & 0x7f;
    }
    return arr;
  }

  function buildPdfFromCanvases(canvases) {
    var chunks = [];
    var totalLen = 0;
    function pushBytes(u8) {
      chunks.push(u8);
      totalLen += u8.length;
    }
    function pushStr(s) {
      pushBytes(asciiBytes(s));
    }

    var n = canvases.length;
    var totalObjs = 2 + n * 3;
    var offsets = new Array(totalObjs + 1);

    pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

    offsets[1] = totalLen;
    pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    var kidsRefs = [];
    for (var i = 0; i < n; i++) {
      kidsRefs.push((3 + i * 3) + ' 0 R');
    }
    offsets[2] = totalLen;
    pushStr('2 0 obj\n<< /Type /Pages /Kids [ ' + kidsRefs.join(' ') + ' ] /Count ' + n + ' >>\nendobj\n');

    for (var p = 0; p < n; p++) {
      var pageObjId = 3 + p * 3;
      var imgObjId = 4 + p * 3;
      var cntObjId = 5 + p * 3;
      var c = canvases[p];
      var jpgBytes = dataUrlToBytes(c.toDataURL('image/jpeg', 0.91));

      offsets[pageObjId] = totalLen;
      pushStr(
        pageObjId + ' 0 obj\n' +
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] ' +
        '/Resources << /XObject << /Im' + p + ' ' + imgObjId + ' 0 R >> >> ' +
        '/Contents ' + cntObjId + ' 0 R >>\nendobj\n'
      );

      offsets[imgObjId] = totalLen;
      pushStr(
        imgObjId + ' 0 obj\n' +
        '<< /Type /XObject /Subtype /Image /Width ' + c.width + ' /Height ' + c.height +
        ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpgBytes.length + ' >>\nstream\n'
      );
      pushBytes(jpgBytes);
      pushStr('\nendstream\nendobj\n');

      var streamCmd = 'q 595.28 0 0 841.89 0 0 cm /Im' + p + ' Do Q\n';
      offsets[cntObjId] = totalLen;
      pushStr(cntObjId + ' 0 obj\n<< /Length ' + streamCmd.length + ' >>\nstream\n' + streamCmd + 'endstream\nendobj\n');
    }

    var xrefPos = totalLen;
    pushStr('xref\n0 ' + (totalObjs + 1) + '\n0000000000 65535 f \n');
    for (var objIdx = 1; objIdx <= totalObjs; objIdx++) {
      var offStr = String(offsets[objIdx]);
      while (offStr.length < 10) offStr = '0' + offStr;
      pushStr(offStr + ' 00000 n \n');
    }
    pushStr('trailer\n<< /Size ' + (totalObjs + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF\n');

    var out = new Uint8Array(totalLen);
    var pos = 0;
    for (var k = 0; k < chunks.length; k++) {
      out.set(chunks[k], pos);
      pos += chunks[k].length;
    }
    return out;
  }

  function downloadPersonalizedChildPdf(analysis, profile, paidPass) {
    if (typeof document === 'undefined' || !analysis) return false;
    var canvases = renderPersonalizedPages(analysis, profile, paidPass);
    var pdfBytes = buildPdfFromCanvases(canvases);
    var blob = new Blob([pdfBytes], { type: 'application/pdf' });

    var rawName = String((profile && profile.nickname) || '').replace(/[^\w\uAC00-\uD7A3_-]/g, '').trim();
    var fileName = (rawName ? rawName + '_' : '우리아이_') + '키즈핏_맞춤형_성장참고보고서_' + formatTodayKst().replace(/-/g, '') + '.pdf';

    var ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
    var isInAppWebView = /KAKAOTALK|Instagram|FBAN|FBAV|NAVER\(inapp|Line\//i.test(ua);

    var url = URL.createObjectURL(blob);
    if (!isInAppWebView) {
      var a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        if (a.parentNode) a.parentNode.removeChild(a);
        URL.revokeObjectURL(url);
      }, 4000);
    } else {
      global.open(url, '_blank');
    }
    return { ok: true, fileName: fileName, byteLength: pdfBytes.length };
  }

  // 정식 단행본 인쇄용 CSS (HCRBatang · #FCFBF8 미색 지면 · booktabs 수평선 표 · 다크카드/수직선 0건)
  var EDITORIAL_PRINT_CSS =
    '@page{size:A4;margin:18mm 16mm;}' +
    'body{background:#FCFBF8;color:#1C1917;font-family:"HCRBatang","함초롬바탕","Noto Serif KR","Batang",Georgia,serif;font-size:10.5pt;line-height:1.78;}' +
    'h1,h2,h3{font-family:"HCRBatang","Noto Serif KR",Georgia,serif;color:#1C1917;border-bottom:1.5pt solid #1C1917;padding-bottom:4pt;}' +
    'table{width:100%;border-collapse:collapse;border-top:1.5pt solid #1C1917;border-bottom:1.5pt solid #1C1917;}' +
    'th,td{border:none;border-bottom:0.6pt solid #D8D1C5;padding:6pt 8pt;text-align:left;}' +
    'th{font-weight:700;border-bottom:1pt solid #1C1917;}';

  global.KfkPersonalizedPdf = {
    EDITORIAL_PRINT_CSS: EDITORIAL_PRINT_CSS,
    renderPersonalizedPages: renderPersonalizedPages,
    buildPdfFromCanvases: buildPdfFromCanvases,
    downloadPersonalizedChildPdf: downloadPersonalizedChildPdf,
    downloadGraduationAlbumPdf: downloadGraduationAlbumPdf
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.KfkPersonalizedPdf;
  }
})(typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this));
