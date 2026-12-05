/**
 * KISFIT Studio (Division 2 · kisfitglobal.com)
 * Standing Directive #57 — Zero-AI Editorial Print-Book Personalized Report Generator
 * (Zero Dependencies · Strictly Zero-Hangul · Georgia Serif · #FCFBF8 Warm Paper · Booktabs Tables)
 * Zero dark banner cards, zero SaaS badges, zero vertical table rules, zero arrow chains, zero tofu glyphs.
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

  var SERIF_FONT = 'Georgia, "Palatino Linotype", "Book Antiqua", "Times New Roman", serif';
  var SANS_FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function formatUtcDate() {
    return new Date().toISOString().slice(0, 10);
  }

  function cmToImperialStr(cm) {
    var totalIn = Number(cm) / 2.54;
    var ft = Math.floor(totalIn / 12);
    var remIn = Number((totalIn - ft * 12).toFixed(1));
    if (remIn >= 12) {
      ft += 1;
      remIn = 0;
    }
    return ft + ' ft ' + remIn.toFixed(1) + ' in (' + Number(cm).toFixed(1) + ' cm)';
  }

  function wrapEnglishText(ctx, text, maxWidth) {
    var raw = String(text || '').trim();
    if (!raw) return [];
    var words = raw.split(/\s+/);
    var lines = [];
    var cur = '';
    for (var i = 0; i < words.length; i++) {
      var test = cur ? (cur + ' ' + words[i]) : words[i];
      if (ctx.measureText(test).width <= maxWidth) {
        cur = test;
      } else {
        if (cur) lines.push(cur);
        cur = words[i];
      }
    }
    if (cur) lines.push(cur);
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

    // Warm archival print-book cream paper (#FCFBF8), zero boxed outer chrome
    ctx.fillStyle = PAPER_BG;
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);

    // Subtle book running header on pages 2+
    if (pageNum > 1) {
      ctx.fillStyle = INK_MUTED;
      ctx.font = 'italic 16px ' + SERIF_FONT;
      ctx.fillText(runningTitle, MARGIN_X, 74);
      ctx.textAlign = 'right';
      ctx.fillText('KISFIT Studio Editorial Monograph', PAGE_W - MARGIN_X, 74);
      ctx.textAlign = 'left';
      drawRule(ctx, 88, RULE_LIGHT, 1);
    }

    // Archival book footer with legal disclaimer & folio number
    drawRule(ctx, PAGE_H - 98, RULE_LIGHT, 1);
    ctx.fillStyle = INK_MUTED;
    ctx.font = '400 15.5px ' + SERIF_FONT;
    ctx.fillText('KISFIT Studio (kisfitglobal.com) — Educational reference based on public US CDC 2000 tables; not medical advice.', MARGIN_X, PAGE_H - 68);
    ctx.textAlign = 'right';
    ctx.font = '400 16px ' + SERIF_FONT;
    ctx.fillText(String(pageNum) + ' / ' + String(totalPages), PAGE_W - MARGIN_X, PAGE_H - 68);
    ctx.textAlign = 'left';

    return { canvas: canvas, ctx: ctx };
  }

  function drawSectionHeader(ctx, chapterNum, title, y) {
    ctx.fillStyle = ACCENT_OCHRE;
    ctx.font = 'italic 18px ' + SERIF_FONT;
    ctx.fillText('Chapter ' + chapterNum, MARGIN_X, y);
    ctx.fillStyle = INK_PRIMARY;
    ctx.font = '700 28px ' + SERIF_FONT;
    ctx.fillText(title, MARGIN_X, y + 36);
    drawRule(ctx, y + 52, RULE_STRONG, 1.8);
    return y + 82;
  }

  function getCdcAnnualVelocityCm(isBoy, ageYears) {
    if (ageYears < 5) return 7.0;
    if (ageYears < 8) return 5.8;
    if (!isBoy) {
      if (ageYears <= 11) return 6.4;
      if (ageYears <= 13) return 4.8;
      return 2.0;
    }
    if (ageYears <= 11) return 5.4;
    if (ageYears <= 14) return 6.8;
    return 2.8;
  }

  function renderPersonalizedPages(aux, profile, isPass) {
    var p = profile || {};
    var nameRaw = String(p.childName || '').trim();
    var childLabel = nameRaw ? (nameRaw + ' (' + aux.sexLabel + ', ' + aux.ageLabel + ')') : (aux.sexLabel + ', ' + aux.ageLabel);
    var shortLabel = nameRaw || (aux.sexLabel + ', ' + aux.ageLabel);
    var dateStr = formatUtcDate();
    var tierLabel = isPass ? '6-Month Growth Velocity Edition' : 'Single Growth & Bone-Age Edition';
    var emailLabel = String(p.parentEmail || 'Verified Parent Copy');

    // ==================== PAGE 1 ====================
    var p1 = createPageCanvas(1, 4, shortLabel + ' — Growth Reference');
    var c1 = p1.ctx;

    // Classic print-publisher title masthead (zero dark banner)
    drawRule(c1, 88, RULE_STRONG, 2.5);
    c1.fillStyle = ACCENT_OCHRE;
    c1.font = 'italic 18px ' + SERIF_FONT;
    c1.fillText('KISFIT Studio · Auxology & Family Growth Reference', MARGIN_X, 124);

    c1.fillStyle = INK_PRIMARY;
    c1.font = '700 42px ' + SERIF_FONT;
    c1.fillText('Personalized US CDC Growth', MARGIN_X, 182);
    c1.fillText('& Bone-Age Reference Report', MARGIN_X, 232);

    c1.fillStyle = INK_MUTED;
    c1.font = '400 18px ' + SERIF_FONT;
    c1.fillText('Prepared for ' + childLabel + '  |  Issued ' + dateStr + '  |  ' + tierLabel + '  |  ' + emailLabel, MARGIN_X, 272);
    drawRule(c1, 294, RULE_STRONG, 1.5);

    // Booktabs Summary Table: Baseline Measurements (zero vertical lines)
    var y1 = 336;
    c1.fillStyle = INK_PRIMARY;
    c1.font = '700 21px ' + SERIF_FONT;
    c1.fillText('Table 1. Baseline Household Anthropometric Summary', MARGIN_X, y1);
    drawRule(c1, y1 + 14, RULE_STRONG, 1.8);

    c1.fillStyle = INK_MUTED;
    c1.font = '700 16px ' + SANS_FONT;
    c1.fillText('Measurement Parameter', MARGIN_X + 8, y1 + 42);
    c1.fillText('Recorded Figure', MARGIN_X + 430, y1 + 42);
    c1.fillText('Reference Context', MARGIN_X + 740, y1 + 42);
    drawRule(c1, y1 + 54, RULE_LIGHT, 1.2);

    var baseRows = [
      ['Standing Height', cmToImperialStr(aux.heightCm), aux.ordinalPercentile + ' US CDC Percentile (Z ' + aux.zScore.toFixed(2) + ')'],
      ['Body Weight', Number(aux.weightKg * 2.20462).toFixed(1) + ' lbs (' + aux.weightKg.toFixed(1) + ' kg)', 'Used for protein and mineral intake math'],
      ['Mid-Parental Target (MPH)', cmToImperialStr(aux.mphCm), 'Father ' + cmToImperialStr(p.fatherHeight || 177.8).split(' (')[0] + ', Mother ' + cmToImperialStr(p.motherHeight || 163.8).split(' (')[0]]
    ];
    for (var bi = 0; bi < baseRows.length; bi++) {
      var by = y1 + 88 + bi * 46;
      c1.fillStyle = INK_PRIMARY;
      c1.font = '600 18px ' + SERIF_FONT;
      c1.fillText(baseRows[bi][0], MARGIN_X + 8, by);
      c1.fillStyle = ACCENT_FOREST;
      c1.font = '700 18px ' + SANS_FONT;
      c1.fillText(baseRows[bi][1], MARGIN_X + 430, by);
      c1.fillStyle = INK_BODY;
      c1.font = '400 17px ' + SERIF_FONT;
      c1.fillText(baseRows[bi][2], MARGIN_X + 740, by);
      if (bi < baseRows.length - 1) drawRule(c1, by + 16, '#ECE6DC', 0.9);
    }
    drawRule(c1, y1 + 88 + (baseRows.length - 1) * 46 + 18, RULE_STRONG, 1.8);

    // Chapter 1: Peer Percentile Strip
    y1 = drawSectionHeader(c1, 'I', 'US CDC 2000 Peer Stature Position', 564);
    var barX = MARGIN_X;
    var barY = y1 + 32;
    var barW = CONTENT_W;
    c1.fillStyle = INK_MUTED;
    c1.font = '400 16px ' + SANS_FONT;
    c1.fillText('P3', barX, barY - 14);
    c1.fillText('P25', barX + barW * 0.25 - 12, barY - 14);
    c1.fillText('P50 Median', barX + barW * 0.5 - 42, barY - 14);
    c1.fillText('P75', barX + barW * 0.75 - 12, barY - 14);
    c1.textAlign = 'right';
    c1.fillText('P97', barX + barW, barY - 14);
    c1.textAlign = 'left';

    // Clean horizontal editorial axis (no thick pill chrome)
    drawRule(c1, barY + 6, '#D6CFC3', 6, barX, barX + barW);
    var pinPct = clamp(aux.percentile, 3, 97) / 100;
    drawRule(c1, barY + 6, ACCENT_FOREST, 6, barX, barX + Math.max(24, barW * pinPct));
    c1.beginPath();
    c1.arc(barX + barW * pinPct, barY + 6, 11, 0, Math.PI * 2);
    c1.fillStyle = ACCENT_OCHRE;
    c1.fill();
    c1.lineWidth = 3;
    c1.strokeStyle = PAPER_BG;
    c1.stroke();

    c1.fillStyle = INK_BODY;
    c1.font = '400 20px ' + SERIF_FONT;
    var obsLines = wrapEnglishText(c1, aux.gentlePeerObservation, CONTENT_W);
    for (var o = 0; o < Math.min(4, obsLines.length); o++) {
      c1.fillText(obsLines[o], MARGIN_X, barY + 56 + o * 34);
    }

    // Chapter 2: Elapsed Bone-Age Calibration & Remaining Growth Runway
    y1 = drawSectionHeader(c1, 'II', 'Elapsed Bone-Age Calibration and Open Growth Runway', 880);

    var baHeadline = p.hasBoneAge
      ? ('Wrist X-Ray Time-Lag Adjusted (+' + (p.baDeltaMonths || 0) + ' Months Elapsed Since Exam)')
      : 'Day-Exact Chronological and Mid-Parental Maturation Model (No X-Ray Required)';
    var baBody = p.hasBoneAge
      ? String(p.baCalibrationText || 'Adjusted wrist bone-age reading projected cleanly to the current date.')
      : 'Derived from US CDC 2000 reference curves, exact age in months, both parents\' heights, and reported evening sleep and meal rhythms.';

    c1.fillStyle = INK_PRIMARY;
    c1.font = '700 22px ' + SERIF_FONT;
    c1.fillText(baHeadline, MARGIN_X, y1 + 10);
    c1.fillStyle = INK_BODY;
    c1.font = '400 19.5px ' + SERIF_FONT;
    var baLines = wrapEnglishText(c1, baBody, CONTENT_W);
    for (var bIdx = 0; bIdx < Math.min(4, baLines.length); bIdx++) {
      c1.fillText(baLines[bIdx], MARGIN_X, y1 + 48 + bIdx * 32);
    }

    // Booktabs 2-column runway readout (no boxed cards)
    var rwY = y1 + 196;
    drawRule(c1, rwY, RULE_STRONG, 1.8);
    c1.fillStyle = INK_MUTED;
    c1.font = '700 16px ' + SANS_FONT;
    c1.fillText('Estimated Remaining Growing Window', MARGIN_X + 8, rwY + 34);
    c1.fillText('Remaining Potential Stature Runway', MARGIN_X + 540, rwY + 34);
    drawRule(c1, rwY + 48, RULE_LIGHT, 1);

    c1.fillStyle = INK_PRIMARY;
    c1.font = '700 38px ' + SERIF_FONT;
    c1.fillText('~' + aux.remainingYears + ' Years', MARGIN_X + 8, rwY + 102);
    c1.fillStyle = ACCENT_FOREST;
    c1.fillText('+' + (aux.remainingRunwayCm / 2.54).toFixed(1) + ' in (+' + aux.remainingRunwayCm.toFixed(1) + ' cm)', MARGIN_X + 540, rwY + 102);

    c1.fillStyle = INK_MUTED;
    c1.font = 'italic 17px ' + SERIF_FONT;
    c1.fillText('Active childhood and adolescent growth corridor', MARGIN_X + 8, rwY + 138);
    c1.fillText('Toward tended routine forecast of ' + cmToImperialStr(aux.optimizedCm).split(' (')[0], MARGIN_X + 540, rwY + 138);
    drawRule(c1, rwY + 162, RULE_STRONG, 1.8);

    // ==================== PAGE 2 ====================
    var p2 = createPageCanvas(2, 4, shortLabel + ' — Forecast & Home Plan');
    var c2 = p2.ctx;

    var y2 = drawSectionHeader(c2, 'III', 'Three-Path Adult Stature Comparison', 132);
    var paths = [
      { title: '1. Family Height Midpoint (Inherited Center)', cm: aux.mphCm, note: 'Expected genetic corridor: ' + cmToImperialStr(aux.krMinCm).split(' (')[0] + ' to ' + cmToImperialStr(aux.krMaxCm).split(' (')[0], color: '#78716C' },
      { title: '2. Current Routine Trajectory (Unchanged Habits)', cm: aux.unmanagedCm, note: 'Illustrative track if existing sleep or posture bottlenecks persist', color: ACCENT_OCHRE },
      { title: '3. Tended Evening Routine Forecast', cm: aux.optimizedCm, note: 'Recoverable margin: +' + (aux.optimizedGainCm / 2.54).toFixed(1) + ' in (+' + aux.optimizedGainCm.toFixed(1) + ' cm)', color: ACCENT_FOREST }
    ];

    drawRule(c2, y2, RULE_STRONG, 1.8);
    c2.fillStyle = INK_MUTED;
    c2.font = '700 15.5px ' + SANS_FONT;
    c2.fillText('Trajectory Model', MARGIN_X + 8, y2 + 30);
    c2.fillText('Relative Span', MARGIN_X + 520, y2 + 30);
    c2.textAlign = 'right';
    c2.fillText('Projected Adult Height', PAGE_W - MARGIN_X - 8, y2 + 30);
    c2.textAlign = 'left';
    drawRule(c2, y2 + 42, RULE_LIGHT, 1);

    var minScale = Math.min(aux.mphCm, aux.unmanagedCm) - 8;
    var maxScale = Math.max(aux.mphCm, aux.optimizedCm) + 4;
    for (var k = 0; k < 3; k++) {
      var ry = y2 + 78 + k * 96;
      c2.fillStyle = INK_PRIMARY;
      c2.font = '700 19px ' + SERIF_FONT;
      c2.fillText(paths[k].title, MARGIN_X + 8, ry);
      c2.fillStyle = INK_MUTED;
      c2.font = '400 16px ' + SERIF_FONT;
      c2.fillText(paths[k].note, MARGIN_X + 8, ry + 28);

      var ratio = clamp((paths[k].cm - minScale) / Math.max(1, maxScale - minScale), 0.18, 0.96);
      drawRule(c2, ry + 6, '#E6DFD5', 10, MARGIN_X + 520, MARGIN_X + 740);
      drawRule(c2, ry + 6, paths[k].color, 10, MARGIN_X + 520, MARGIN_X + 520 + 220 * ratio);

      c2.textAlign = 'right';
      c2.fillStyle = paths[k].color;
      c2.font = '700 20px ' + SANS_FONT;
      c2.fillText(cmToImperialStr(paths[k].cm), PAGE_W - MARGIN_X - 8, ry + 12);
      c2.textAlign = 'left';
      if (k < 2) drawRule(c2, ry + 50, '#ECE6DC', 0.9);
    }
    drawRule(c2, y2 + 78 + 2 * 96 + 52, RULE_STRONG, 1.8);

    // Chapter IV: Daily Whole-Food Nourishment Reference
    y2 = drawSectionHeader(c2, 'IV', 'Daily Whole-Food Targets (' + Number(aux.weightKg * 2.20462).toFixed(1) + ' lbs / ' + aux.weightKg.toFixed(1) + ' kg)', 584);
    drawRule(c2, y2, RULE_STRONG, 1.8);
    var nutRows = [
      ['Daily Whole-Food Protein', '~' + aux.proteinG + ' g / day', 'Distributed evenly across breakfast and evening meal'],
      ['Daily Bioavailable Calcium', '~' + aux.calciumMg + ' mg / day', 'Supports epiphyseal bone mineral accrual'],
      ['Daily Vitamin D3 Reference', aux.vitDIu + ' IU / day', 'Paired with dietary calcium for absorption balance']
    ];
    for (var nIdx = 0; nIdx < nutRows.length; nIdx++) {
      var ny = y2 + 38 + nIdx * 48;
      c2.fillStyle = INK_PRIMARY;
      c2.font = '600 18.5px ' + SERIF_FONT;
      c2.fillText(nutRows[nIdx][0], MARGIN_X + 8, ny);
      c2.fillStyle = ACCENT_FOREST;
      c2.font = '700 18.5px ' + SANS_FONT;
      c2.fillText(nutRows[nIdx][1], MARGIN_X + 360, ny);
      c2.fillStyle = INK_BODY;
      c2.font = '400 17px ' + SERIF_FONT;
      c2.fillText(nutRows[nIdx][2], MARGIN_X + 560, ny);
      if (nIdx < nutRows.length - 1) drawRule(c2, ny + 18, '#ECE6DC', 0.9);
    }
    drawRule(c2, y2 + 38 + 2 * 48 + 20, RULE_STRONG, 1.8);

    // Chapter V: Personalized 90-Day Evening Rhythm Notes
    y2 = drawSectionHeader(c2, 'V', 'Personalized 90-Day Home Evening Guide', 884);
    var rxItems = [
      {
        head: '1. Priority Bottleneck From Survey Responses',
        body: aux.primaryBottleneckLine + ' Dim household lights 40 minutes ahead of a calm 9:30 PM bedtime target.'
      },
      {
        head: '2. Two-Hour Evening Fasting Buffer and Dinner Rhythm',
        body: 'Keep the final two hours before sleep free of sugary snacks or drinks while pairing roughly ' + aux.proteinG + ' g protein and ' + aux.calciumMg + ' mg calcium across whole-food meals.'
      },
      {
        head: '3. Desk Posture Alignment and 15-Minute Active Play',
        body: 'Raise homework reading materials closer to eye level and combine 15 minutes of afternoon jump play with 60 seconds of quiet chest-opening stretches before bed.'
      }
    ];
    var curY = y2 + 8;
    for (var rIdx = 0; rIdx < rxItems.length; rIdx++) {
      var item = rxItems[rIdx];
      c2.fillStyle = ACCENT_FOREST;
      c2.font = '700 20px ' + SERIF_FONT;
      c2.fillText(item.head, MARGIN_X, curY);
      c2.fillStyle = INK_BODY;
      c2.font = '400 18.5px ' + SERIF_FONT;
      var lines = wrapEnglishText(c2, item.body, CONTENT_W - 12).slice(0, 4);
      for (var dl = 0; dl < lines.length; dl++) {
        c2.fillText(lines[dl], MARGIN_X + 12, curY + 34 + dl * 30);
      }
      curY += 54 + lines.length * 30;
      if (rIdx < rxItems.length - 1) {
        drawRule(c2, curY - 16, '#ECE6DC', 1);
      }
    }

    // ==================== PAGE 3 ====================
    var p3 = createPageCanvas(3, 4, shortLabel + ' — Velocity & 30-Day Log');
    var c3 = p3.ctx;

    var gridStartY = 132;
    if (isPass) {
      var ageY = Math.round(aux.ageMonths / 12);
      var annVel = getCdcAnnualVelocityCm(aux.isBoy, ageY);
      var monthlyGain = annVel / 12;
      var y3 = drawSectionHeader(c3, 'VI', 'Six-Month Expected Height Trajectory (+' + (annVel / 2.54).toFixed(1) + ' in/yr CDC Pace)', 132);

      drawRule(c3, y3, RULE_STRONG, 1.8);
      c3.fillStyle = INK_MUTED;
      c3.font = '700 15.5px ' + SANS_FONT;
      c3.fillText('Check-In Milestone', MARGIN_X + 8, y3 + 30);
      c3.fillText('Expected On-Track Height', MARGIN_X + 270, y3 + 30);
      c3.fillText('Measured Morning Height', MARGIN_X + 590, y3 + 30);
      c3.fillText('30-Day Change', MARGIN_X + 885, y3 + 30);
      drawRule(c3, y3 + 42, RULE_LIGHT, 1.1);

      for (var m = 1; m <= 6; m++) {
        var rowY = y3 + 78 + (m - 1) * 58;
        var expCm = aux.heightCm + monthlyGain * m;
        c3.fillStyle = INK_PRIMARY;
        c3.font = '600 18px ' + SERIF_FONT;
        c3.fillText('Month ' + m + ' (+' + (m * 30) + ' Days)', MARGIN_X + 8, rowY);
        c3.fillStyle = ACCENT_FOREST;
        c3.font = '700 18px ' + SANS_FONT;
        c3.fillText(cmToImperialStr(expCm), MARGIN_X + 270, rowY);
        c3.fillStyle = INK_MUTED;
        c3.font = '400 17px ' + SANS_FONT;
        c3.fillText('____ ft ___ in / _____ cm', MARGIN_X + 590, rowY);
        c3.fillText('+ ____ in', MARGIN_X + 885, rowY);
        if (m < 6) drawRule(c3, rowY + 20, '#ECE6DC', 0.9);
      }
      drawRule(c3, y3 + 78 + 5 * 58 + 22, RULE_STRONG, 1.8);
      gridStartY = 668;
    }

    var logY = drawSectionHeader(c3, isPass ? 'VII' : 'VI', 'Printable 30-Day Refrigerator Evening Log', gridStartY);
    c3.fillStyle = INK_MUTED;
    c3.font = 'italic 17px ' + SERIF_FONT;
    c3.fillText('Mark each evening box for: Lights dimmed by 9:30 PM  |  Protein and calcium dinner  |  Posture stretch', MARGIN_X, logY);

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
      c3.fillText('Day ' + (day < 10 ? '0' + day : day), cx + 4, cy + 26);

      var ly = cy + Math.min(cellH - 14, 58);
      c3.fillStyle = INK_BODY;
      c3.font = '400 13.5px ' + SANS_FONT;
      drawCheckBox(c3, cx + 4, ly, 11);
      c3.fillText('Sleep', cx + 19, ly);
      drawCheckBox(c3, cx + 66, ly, 11);
      c3.fillText('Meal', cx + 81, ly);
      drawCheckBox(c3, cx + 122, ly, 11);
      c3.fillText('Posture', cx + 137, ly);
    }

    // ==================== PAGE 4 (Pediatrician Visit Summary & 30-Day Milestone Sheet) ====================
    var p4 = createPageCanvas(4, 4, shortLabel + ' — Pediatrician Visit Brief');
    var c4 = p4.ctx;

    var y4 = drawSectionHeader(c4, isPass ? 'VIII' : 'VII', 'One-Page Pediatrician Visit Summary and Three Questions', 132);
    c4.fillStyle = INK_PRIMARY;
    c4.font = '700 18.5px ' + SERIF_FONT;
    c4.fillText('Parent Record Summary (' + dateStr + ') — ' + childLabel, MARGIN_X, y4 + 4);
    c4.fillStyle = INK_BODY;
    c4.font = '400 17.5px ' + SERIF_FONT;
    c4.fillText('Height: ' + cmToImperialStr(aux.heightCm) + '  |  US CDC: ' + aux.ordinalPercentile + ' Percentile (Z ' + aux.zScore.toFixed(2) + ')  |  Mid-Parental Target: ' + cmToImperialStr(aux.mphCm), MARGIN_X, y4 + 36);
    c4.fillText('Bone-Age Context: ' + (p.hasBoneAge ? ('Prior wrist X-ray adjusted +' + (p.baDeltaMonths || 0) + ' months elapsed') : 'No prior wrist X-ray; day-exact chronological model'), MARGIN_X, y4 + 66);
    drawRule(c4, y4 + 86, RULE_LIGHT, 1.2);

    var ageYrsNow = aux.ageMonths / 12;
    var q1Body = aux.percentile < 25
      ? ('"At the ' + aux.ordinalPercentile + ' US CDC percentile (' + cmToImperialStr(aux.heightCm).split(' (')[0] + ') versus our family midpoint of ' + cmToImperialStr(aux.mphCm).split(' (')[0] + ', is our child\'s 6-to-12 month velocity holding steady or crossing downward?"')
      : ('"Given our child\'s ' + aux.ordinalPercentile + ' US CDC percentile and family midpoint (' + cmToImperialStr(aux.mphCm).split(' (')[0] + '), is their current 6-to-12 month growth pace staying steady along their expected channel?"');
    var q2Body = p.hasBoneAge
      ? (p.baDeltaMonths >= 12
        ? ('"Our prior wrist X-ray was taken ' + p.baDeltaMonths + ' months ago (estimated today: ' + Number(p.baProjectedTodayYears || ageYrsNow).toFixed(1) + ' yrs). Should we schedule a follow-up bone-age check this year?"')
        : ('"With our recent wrist bone-age reading (' + Number(p.baProjectedTodayYears || ageYrsNow).toFixed(1) + ' yrs vs. chronological ' + ageYrsNow.toFixed(1) + ' yrs), how should we read remaining adolescent runway?"'))
      : (p.tempoSign === 'accelerated' || ageYrsNow >= 9.5
        ? '"We noticed faster recent growth tempo at age ' + ageYrsNow.toFixed(1) + '. Would a routine physical check or baseline left-wrist bone-age reading help clarify remaining growth runway?"'
        : '"At age ' + ageYrsNow.toFixed(1) + ' with no prior X-ray, does current physical development align with chronological age without needing extra imaging right now?"');
    var q3Body = p.sleepBreathing === 'mouth_stuffy'
      ? '"We notice frequent mouth breathing or nasal stuffiness at night. Could airway or sleep quality affect deep-sleep recovery, and should we check Vitamin D or iron stores at routine labs?"'
      : '"Based on our child\'s weight (' + Number(aux.weightKg * 2.20462).toFixed(1) + ' lbs) and daily diet, would reviewing 25-OH Vitamin D, ferritin, or zinc at the next well-child checkup be useful?"';

    var docQs = [
      { q: 'Question 1. Annualized Growth Velocity Channel (in/yr)', body: q1Body },
      { q: 'Question 2. Age-Specific Maturation and Bone-Age Timing', body: q2Body },
      { q: 'Question 3. Sleep Recovery and Nutritional Substrate Check', body: q3Body }
    ];
    var qY = y4 + 122;
    for (var qi = 0; qi < docQs.length; qi++) {
      c4.fillStyle = ACCENT_FOREST;
      c4.font = '700 19px ' + SERIF_FONT;
      c4.fillText(docQs[qi].q, MARGIN_X, qY);
      c4.fillStyle = INK_BODY;
      c4.font = 'italic 17.5px ' + SERIF_FONT;
      var qlines = wrapEnglishText(c4, docQs[qi].body, CONTENT_W - 16).slice(0, 3);
      for (var ql = 0; ql < qlines.length; ql++) {
        c4.fillText(qlines[ql], MARGIN_X + 16, qY + 32 + ql * 27);
      }
      qY += 54 + qlines.length * 27;
      if (qi < docQs.length - 1) drawRule(c4, qY - 14, '#ECE6DC', 0.9);
    }

    // Bottom half of Page 4: Clean 30-Day Parent-Child Milestone Circles
    var calTop = drawSectionHeader(c4, isPass ? 'IX' : 'VIII', 'Parent and Child 30-Day Evening Milestone Chart', 842);
    c4.fillStyle = INK_MUTED;
    c4.font = 'italic 16.5px ' + SERIF_FONT;
    c4.fillText('Place a sticker or initials inside each numbered circle on evenings when sleep, balanced dinner, and play targets are met.', MARGIN_X, calTop);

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
      c4.fillText('Day ' + (sDay < 10 ? '0' + sDay : sDay), sx + 4, sy + 20);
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

  function downloadGraduationAlbumPdf(childName, startCm, latestCm, historyList) {
    if (typeof document === 'undefined') return false;
    var label = String(childName || 'Your Child').trim();
    var sCm = Number(startCm) || 133.0;
    var eCm = Number(latestCm) || (sCm + 3.1);
    var gainCm = Math.max(0, eCm - sCm);
    var pg = createPageCanvas(1, 1, label + ' — 6-Month Growth Keepsake');
    var ctx = pg.ctx;

    drawRule(ctx, 96, RULE_STRONG, 2.5);
    ctx.fillStyle = ACCENT_OCHRE;
    ctx.font = 'italic 19px ' + SERIF_FONT;
    ctx.fillText('KISFIT Studio · Six-Month Family Keepsake', MARGIN_X, 136);
    ctx.fillStyle = INK_PRIMARY;
    ctx.font = '700 44px ' + SERIF_FONT;
    ctx.fillText('Six-Month Growth Milestone Record', MARGIN_X, 196);
    ctx.fillStyle = INK_MUTED;
    ctx.font = '400 20px ' + SERIF_FONT;
    ctx.fillText('Prepared for ' + label + ' and Family  |  Issued ' + formatUtcDate(), MARGIN_X, 240);
    drawRule(ctx, 266, RULE_STRONG, 1.5);

    ctx.fillStyle = INK_MUTED;
    ctx.font = 'italic 18px ' + SERIF_FONT;
    ctx.fillText('Six-Month Linear Stature Change', MARGIN_X, 326);
    ctx.fillStyle = ACCENT_FOREST;
    ctx.font = '700 48px ' + SERIF_FONT;
    ctx.fillText('+' + (gainCm / 2.54).toFixed(2) + ' in  (+' + gainCm.toFixed(2) + ' cm)', MARGIN_X, 392);
    ctx.fillStyle = INK_BODY;
    ctx.font = '400 22px ' + SERIF_FONT;
    ctx.fillText('Starting Baseline: ' + cmToImperialStr(sCm) + '  to  Latest Reading: ' + cmToImperialStr(eCm), MARGIN_X, 448);
    ctx.fillText('Annualized Six-Month Pace: ~' + ((gainCm * 2) / 2.54).toFixed(1) + ' in/yr (' + (gainCm * 2).toFixed(1) + ' cm/yr) across steady evening habits.', MARGIN_X, 490);
    drawRule(ctx, 532, RULE_LIGHT, 1.2);

    var yT = drawSectionHeader(ctx, 'I', 'Cumulative 30-Day Check-In Log', 586);
    drawRule(ctx, yT, RULE_STRONG, 1.8);
    var rows = Array.isArray(historyList) && historyList.length ? historyList.slice(0, 6) : [
      { date: 'Month 1 (Day 30)', height_cm: sCm + gainCm * 0.17 },
      { date: 'Month 2 (Day 60)', height_cm: sCm + gainCm * 0.34 },
      { date: 'Month 3 (Day 90)', height_cm: sCm + gainCm * 0.50 },
      { date: 'Month 4 (Day 120)', height_cm: sCm + gainCm * 0.67 },
      { date: 'Month 5 (Day 150)', height_cm: sCm + gainCm * 0.84 },
      { date: 'Month 6 (Completion)', height_cm: eCm }
    ];
    for (var idx = 0; idx < rows.length; idx++) {
      var ry = yT + 46 + idx * 66;
      ctx.fillStyle = INK_PRIMARY;
      ctx.font = '600 20px ' + SERIF_FONT;
      ctx.fillText('Milestone ' + (idx + 1) + ' — ' + String(rows[idx].date || ('Cycle ' + (idx + 1))), MARGIN_X + 8, ry);
      ctx.textAlign = 'right';
      ctx.fillStyle = ACCENT_FOREST;
      ctx.font = '700 20px ' + SANS_FONT;
      ctx.fillText(cmToImperialStr(rows[idx].height_cm || rows[idx].current_height_cm || eCm), PAGE_W - MARGIN_X - 8, ry);
      ctx.textAlign = 'left';
      if (idx < rows.length - 1) drawRule(ctx, ry + 22, '#ECE6DC', 0.9);
    }
    drawRule(ctx, yT + 46 + (rows.length - 1) * 66 + 24, RULE_STRONG, 1.8);

    var bytes = buildPdfFromCanvases([pg.canvas]);
    var blob = new Blob([bytes], { type: 'application/pdf' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'KISFIT_6Month_Growth_Record_' + formatUtcDate().replace(/-/g, '') + '.pdf';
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

  function downloadPersonalizedAtelierPdf(aux, profile, isPass) {
    if (typeof document === 'undefined' || !aux) return false;
    var canvases = renderPersonalizedPages(aux, profile, isPass);
    var pdfBytes = buildPdfFromCanvases(canvases);
    var blob = new Blob([pdfBytes], { type: 'application/pdf' });

    var rawName = String((profile && profile.childName) || '').replace(/[^A-Za-z0-9_-]/g, '').trim();
    var fileName = (rawName ? rawName + '_' : 'Child_') + 'KISFIT_Personalized_Growth_Report_' + formatUtcDate().replace(/-/g, '') + '.pdf';

    var ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
    var isInAppWebView = /Instagram|FBAN|FBAV|Line\/|TikTok/i.test(ua);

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

  // Editorial Print-Book CSS helper (Georgia + #FCFBF8 + booktabs horizontal rules, zero dark cards)
  var EDITORIAL_PRINT_CSS =
    '@page{size:A4;margin:18mm 16mm;}' +
    'body{background:#FCFBF8;color:#1C1917;font-family:Georgia,"Times New Roman",serif;font-size:11pt;line-height:1.68;}' +
    'h1,h2,h3{font-family:Georgia,serif;color:#1C1917;border-bottom:1.5pt solid #1C1917;padding-bottom:4pt;}' +
    'table{width:100%;border-collapse:collapse;border-top:1.5pt solid #1C1917;border-bottom:1.5pt solid #1C1917;}' +
    'th,td{border:none;border-bottom:0.6pt solid #D8D1C5;padding:6pt 8pt;text-align:left;}' +
    'th{font-weight:700;border-bottom:1pt solid #1C1917;}';

  global.KfgPersonalizedPdf = {
    EDITORIAL_PRINT_CSS: EDITORIAL_PRINT_CSS,
    renderPersonalizedPages: renderPersonalizedPages,
    buildPdfFromCanvases: buildPdfFromCanvases,
    downloadPersonalizedAtelierPdf: downloadPersonalizedAtelierPdf,
    downloadGraduationAlbumPdf: downloadGraduationAlbumPdf
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.KfgPersonalizedPdf;
  }
})(typeof window !== 'undefined' ? window : global);
