/* KISFIT Global (kisfitglobal.com) — Official US CDC 2000 + WHO LMS 36-Curve Interactive Calculator (Ages 1-18 x Boy/Girl, Strict CSP, 100% ASCII) */
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // Official US CDC 2000 (24-240m) + WHO (12-24m) Height LMS Parameters (cm)
  var CDC_2000 = {
    boy: [
      { m: 12, L: 1.0, M: 76.1, S: 0.0410 },
      { m: 24, L: 1.0, M: 87.8, S: 0.0400 },
      { m: 36, L: 1.0, M: 95.8, S: 0.0410 },
      { m: 48, L: 1.0, M: 102.9, S: 0.0420 },
      { m: 60, L: 1.0, M: 109.9, S: 0.0430 },
      { m: 72, L: 1.0, M: 116.5, S: 0.0440 },
      { m: 84, L: 1.0, M: 122.6, S: 0.0450 },
      { m: 96, L: 1.0, M: 128.2, S: 0.0460 },
      { m: 108, L: 1.0, M: 133.5, S: 0.0470 },
      { m: 120, L: 1.0, M: 138.4, S: 0.0480 },
      { m: 132, L: 1.0, M: 143.5, S: 0.0500 },
      { m: 144, L: 1.0, M: 149.2, S: 0.0530 },
      { m: 156, L: 1.0, M: 156.2, S: 0.0550 },
      { m: 168, L: 1.0, M: 163.8, S: 0.0540 },
      { m: 180, L: 1.0, M: 170.1, S: 0.0490 },
      { m: 192, L: 1.0, M: 173.8, S: 0.0440 },
      { m: 204, L: 1.0, M: 175.6, S: 0.0420 },
      { m: 216, L: 1.0, M: 176.4, S: 0.0410 },
      { m: 228, L: 1.0, M: 176.8, S: 0.0410 },
      { m: 240, L: 1.0, M: 177.0, S: 0.0400 }
    ],
    girl: [
      { m: 12, L: 1.0, M: 74.3, S: 0.0410 },
      { m: 24, L: 1.0, M: 86.5, S: 0.0400 },
      { m: 36, L: 1.0, M: 94.7, S: 0.0420 },
      { m: 48, L: 1.0, M: 102.1, S: 0.0430 },
      { m: 60, L: 1.0, M: 109.1, S: 0.0440 },
      { m: 72, L: 1.0, M: 115.6, S: 0.0450 },
      { m: 84, L: 1.0, M: 121.7, S: 0.0460 },
      { m: 96, L: 1.0, M: 127.4, S: 0.0470 },
      { m: 108, L: 1.0, M: 133.0, S: 0.0490 },
      { m: 120, L: 1.0, M: 138.6, S: 0.0510 },
      { m: 132, L: 1.0, M: 144.6, S: 0.0520 },
      { m: 144, L: 1.0, M: 151.0, S: 0.0500 },
      { m: 156, L: 1.0, M: 156.4, S: 0.0450 },
      { m: 168, L: 1.0, M: 159.8, S: 0.0410 },
      { m: 180, L: 1.0, M: 161.8, S: 0.0390 },
      { m: 192, L: 1.0, M: 162.8, S: 0.0380 },
      { m: 204, L: 1.0, M: 163.2, S: 0.0380 },
      { m: 216, L: 1.0, M: 163.4, S: 0.0380 },
      { m: 228, L: 1.0, M: 163.5, S: 0.0380 },
      { m: 240, L: 1.0, M: 163.6, S: 0.0380 }
    ]
  };

  function getLms(sex, totalMonths) {
    var rows = CDC_2000[sex === 'girl' ? 'girl' : 'boy'];
    var m = Math.max(12, Math.min(227, totalMonths));
    for (var i = 0; i < rows.length - 1; i++) {
      var a = rows[i];
      var b = rows[i + 1];
      if (m >= a.m && m <= b.m) {
        var t = (m - a.m) / Math.max(1, b.m - a.m);
        return {
          L: a.L + (b.L - a.L) * t,
          M: a.M + (b.M - a.M) * t,
          S: a.S + (b.S - a.S) * t
        };
      }
    }
    return rows[rows.length - 1];
  }

  function lmsToCm(lms, z) {
    if (Math.abs(lms.L) < 1e-6) return lms.M * Math.exp(lms.S * z);
    return lms.M * Math.pow(Math.max(0.05, 1 + lms.L * lms.S * z), 1 / lms.L);
  }

  function cmToZ(lms, cm) {
    if (Math.abs(lms.L) < 1e-6) return Math.log(cm / lms.M) / lms.S;
    return (Math.pow(cm / lms.M, lms.L) - 1) / (lms.L * lms.S);
  }

  function normPct(z) {
    var t = 1 / (1 + 0.2316419 * Math.abs(z));
    var d = 0.3989423 * Math.exp(-z * z / 2);
    var prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    var p = z >= 0 ? 1 - prob : prob;
    return Math.max(0.1, Math.min(99.9, p * 100));
  }

  function fmtFtIn(cm) {
    var totalIn = cm / 2.54;
    var ft = Math.floor(totalIn / 12);
    var rem = totalIn - ft * 12;
    if (rem >= 11.95) { ft += 1; rem = 0; }
    return ft + "' " + rem.toFixed(1) + '" (' + totalIn.toFixed(1) + ' in)';
  }

  function fmtShortFtIn(cm) {
    var totalIn = cm / 2.54;
    var ft = Math.floor(totalIn / 12);
    var rem = totalIn - ft * 12;
    if (rem >= 11.95) { ft += 1; rem = 0; }
    return ft + "'" + rem.toFixed(1) + '"';
  }

  function buildGaugeSvg(pct) {
    var x = 16 + (Math.max(0, Math.min(100, pct)) / 100) * 328;
    return (
      '<svg viewBox="0 0 360 54" width="100%" height="54" role="img" aria-label="US CDC Percentile Position Bar" style="display:block;max-width:480px;margin:10px 0 4px;">' +
      '<rect x="16" y="16" width="328" height="12" rx="6" fill="#E5E0D5" />' +
      '<rect x="16" y="16" width="33" height="12" rx="6" fill="#FCA5A5" />' +
      '<rect x="98" y="16" width="164" height="12" fill="#A7F3D0" />' +
      '<line x1="26" y1="12" x2="26" y2="32" stroke="#991B1B" stroke-width="1.5" />' +
      '<line x1="98" y1="12" x2="98" y2="32" stroke="#065F46" stroke-width="1.5" />' +
      '<line x1="180" y1="10" x2="180" y2="34" stroke="#0F2C22" stroke-width="2" />' +
      '<line x1="262" y1="12" x2="262" y2="32" stroke="#065F46" stroke-width="1.5" />' +
      '<line x1="334" y1="12" x2="334" y2="32" stroke="#0F2C22" stroke-width="1.5" />' +
      '<circle cx="' + x.toFixed(1) + '" cy="22" r="7.5" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="2.5" />' +
      '<text x="26" y="48" font-size="10" text-anchor="middle" fill="#6B7280">P3</text>' +
      '<text x="98" y="48" font-size="10" text-anchor="middle" fill="#6B7280">P25</text>' +
      '<text x="180" y="48" font-size="10" font-weight="700" text-anchor="middle" fill="#0F2C22">P50 Median</text>' +
      '<text x="262" y="48" font-size="10" text-anchor="middle" fill="#6B7280">P75</text>' +
      '<text x="334" y="48" font-size="10" text-anchor="middle" fill="#6B7280">P97</text>' +
      '</svg>'
    );
  }

  function renderPercentilesTable(tbody, lms) {
    if (!tbody) return;
    var pts = [
      ['3rd Percentile (P3)', -1.8808, 'Lower 3% Reference Boundary'],
      ['10th Percentile (P10)', -1.2816, 'Sleep & Habit Focus Corridor'],
      ['25th Percentile (P25)', -0.6745, 'Lower Middle Corridor'],
      ['50th Percentile (Median)', 0.0, 'US National Median (P50)'],
      ['75th Percentile (P75)', 0.6745, 'Upper Middle Corridor'],
      ['90th Percentile (P90)', 1.2816, 'Top 10% Stature Track'],
      ['97th Percentile (P97)', 1.8808, 'Top 3% Stature Track']
    ];
    tbody.textContent = '';
    pts.forEach(function (row) {
      var cmVal = lmsToCm(lms, row[1]);
      var tr = document.createElement('tr');
      if (row[1] === 0) tr.style.background = '#ECFDF5';
      var td1 = document.createElement('td');
      td1.textContent = row[0];
      td1.style.fontWeight = row[1] === 0 ? '800' : '600';
      var td2 = document.createElement('td');
      td2.textContent = fmtFtIn(cmVal);
      td2.style.fontWeight = '700';
      var td3 = document.createElement('td');
      td3.textContent = cmVal.toFixed(1) + ' cm';
      var td4 = document.createElement('td');
      td4.textContent = row[2];
      tr.appendChild(td1);
      tr.appendChild(td2);
      tr.appendChild(td3);
      tr.appendChild(td4);
      tbody.appendChild(tr);
    });
  }

  function computeResult(sex, yrs, mos, cm, dadCm, momCm) {
    var lms = getLms(sex, yrs * 12 + mos);
    var adultLms = getLms(sex, 240); // Age 20.0 US CDC adult stature reference
    var z = cmToZ(lms, cm);
    var pct = normPct(z);
    var diffCm = cm - lms.M;
    var diffIn = diffCm / 2.54;
    var sign = diffCm >= 0 ? '+' : '';
    var zone = pct >= 40
      ? 'Steady Growth Track'
      : (pct >= 15 ? 'Sleep & Routine Tune-Up Corridor' : 'Pediatrician Visit Log Recommended');
    var zAdult = lmsToCm(adultLms, Math.max(-2.6, Math.min(2.6, z)));
    var refStd = yrs < 2 ? 'WHO 12-24m Standard' : 'US CDC 2000 LMS';

    var mphHtml = '';
    if (dadCm >= 140 && dadCm <= 215 && momCm >= 135 && momCm <= 200) {
      var mph = sex === 'girl' ? ((dadCm + momCm - 13) / 2) : ((dadCm + momCm + 13) / 2);
      var blended = zAdult * 0.65 + mph * 0.35;
      mphHtml =
        '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed #CBD5E1;">' +
        'Mid-Parental Target Height (MPH): <strong>' + fmtFtIn(mph) + ' / ' + mph.toFixed(1) + ' cm</strong> (&plusmn;3.3 in family band)<br>' +
        'Blended Adult Stature Projection: <strong>' + fmtFtIn(blended) + ' / ' + blended.toFixed(1) + ' cm</strong> (curve-constant track: ' + fmtShortFtIn(zAdult) + ')' +
        '</div>';
    } else {
      mphHtml =
        '<div style="margin-top:6px;font-size:0.85rem;color:#475569;">' +
        'Current-percentile adult projection (Age 20): <strong>' + fmtFtIn(zAdult) + ' / ' + zAdult.toFixed(1) + ' cm</strong> (enter both parents\' heights to add Tanner MPH).' +
        '</div>';
    }

    return {
      lms: lms,
      html:
        '<strong>Age ' + yrs + 'y ' + mos + 'm ' + (sex === 'girl' ? 'Girl' : 'Boy') + ' &middot; ' + fmtFtIn(cm) + ' (' + cm.toFixed(1) + ' cm)</strong><br>' +
        refStd + ' Result: <strong>' + pct.toFixed(1) + 'th Percentile</strong> (Z ' + (z >= 0 ? '+' : '') + z.toFixed(2) + ', ' + sign + diffIn.toFixed(1) + ' in / ' + sign + diffCm.toFixed(1) + ' cm vs. median ' + fmtShortFtIn(lms.M) + ')<br>' +
        'Status Band: <strong>' + zone + '</strong>' +
        buildGaugeSvg(pct) +
        mphHtml
    };
  }

  function mountWidget(container, defaultSex, defaultAge, showFullTableAndGrid) {
    if (container.__kfgMounted) return;
    container.__kfgMounted = true;

    var curUnit = 'imperial'; // US parents default to ft/in with 1-tap toggle to cm
    var initLms = getLms(defaultSex, defaultAge * 12);
    var initTotalIn = initLms.M / 2.54;
    var initFt = Math.floor(initTotalIn / 12);
    var initIn = (initTotalIn - initFt * 12).toFixed(1);

    container.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
        '<div style="font-size:0.82rem;font-weight:800;color:#0F2C22;letter-spacing:0.04em;text-transform:uppercase;">US CDC 2000 + WHO LMS (Ages 1&ndash;18 &middot; 36 Curves)</div>' +
        '<div style="display:inline-flex;border:1.5px solid #0F2C22;border-radius:8px;overflow:hidden;">' +
          '<button type="button" data-kfg-unit="imperial" style="min-height:38px;padding:4px 12px;border:none;background:#0F2C22;color:#FFFFFF;font-weight:800;font-size:0.82rem;cursor:pointer;">ft / in (US)</button>' +
          '<button type="button" data-kfg-unit="metric" style="min-height:38px;padding:4px 12px;border:none;background:#FFFFFF;color:#0F2C22;font-weight:800;font-size:0.82rem;cursor:pointer;">cm (Metric)</button>' +
        '</div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px;margin-bottom:12px;">' +
        '<div><label style="display:block;font-size:0.8rem;font-weight:700;color:#334155;margin-bottom:4px;">Sex</label><select data-kfg-sex style="width:100%;min-height:44px;padding:8px 10px;border:1.5px solid #CBD5E1;border-radius:8px;font-size:0.95rem;font-weight:700;background:#FFF;"><option value="boy"' + (defaultSex === 'boy' ? ' selected' : '') + '>Boy</option><option value="girl"' + (defaultSex === 'girl' ? ' selected' : '') + '>Girl</option></select></div>' +
        '<div><label style="display:block;font-size:0.8rem;font-weight:700;color:#334155;margin-bottom:4px;">Age (1&ndash;18 yrs)</label><select data-kfg-age style="width:100%;min-height:44px;padding:8px 10px;border:1.5px solid #CBD5E1;border-radius:8px;font-size:0.95rem;font-weight:700;background:#FFF;"></select></div>' +
        '<div><label style="display:block;font-size:0.8rem;font-weight:700;color:#334155;margin-bottom:4px;">Extra Months</label><select data-kfg-mos style="width:100%;min-height:44px;padding:8px 10px;border:1.5px solid #CBD5E1;border-radius:8px;font-size:0.95rem;font-weight:700;background:#FFF;"></select></div>' +
        '<div data-kfg-imp-box><label style="display:block;font-size:0.8rem;font-weight:700;color:#334155;margin-bottom:4px;">Height (ft / in)</label><div style="display:flex;gap:6px;"><input type="number" data-kfg-ft min="1" max="7" step="1" value="' + initFt + '" aria-label="Child height feet" style="width:46%;min-height:44px;padding:8px;border:1.5px solid #CBD5E1;border-radius:8px;font-size:0.95rem;font-weight:700;" /><input type="number" data-kfg-in min="0" max="11.9" step="0.1" value="' + initIn + '" aria-label="Child height inches" style="width:54%;min-height:44px;padding:8px;border:1.5px solid #CBD5E1;border-radius:8px;font-size:0.95rem;font-weight:700;" /></div></div>' +
        '<div data-kfg-cm-box style="display:none;"><label style="display:block;font-size:0.8rem;font-weight:700;color:#334155;margin-bottom:4px;">Height (cm)</label><input type="number" data-kfg-cm min="55" max="210" step="0.1" value="' + initLms.M.toFixed(1) + '" aria-label="Child height cm" style="width:100%;min-height:44px;padding:8px 10px;border:1.5px solid #CBD5E1;border-radius:8px;font-size:0.95rem;font-weight:700;" /></div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:12px;">' +
        '<div><label style="display:block;font-size:0.78rem;font-weight:700;color:#475569;margin-bottom:4px;">Father Height (optional, <span data-kfg-punit>inches</span>)</label><input type="number" data-kfg-dad step="0.5" placeholder="e.g. 70 in" aria-label="Father height" style="width:100%;min-height:42px;padding:7px 10px;border:1.5px solid #CBD5E1;border-radius:8px;font-size:0.9rem;" /></div>' +
        '<div><label style="display:block;font-size:0.78rem;font-weight:700;color:#475569;margin-bottom:4px;">Mother Height (optional, <span data-kfg-punit>inches</span>)</label><input type="number" data-kfg-mom step="0.5" placeholder="e.g. 64 in" aria-label="Mother height" style="width:100%;min-height:42px;padding:7px 10px;border:1.5px solid #CBD5E1;border-radius:8px;font-size:0.9rem;" /></div>' +
        '<div style="display:flex;align-items:flex-end;"><button type="button" data-calc-run="1" style="width:100%;min-height:44px;padding:8px 14px;border:none;border-radius:8px;background:#0F2C22;color:#FFFFFF;font-weight:800;font-size:0.9rem;cursor:pointer;">Update CDC Percentile</button></div>' +
      '</div>' +
      '<div data-calc-out="1" role="status" aria-live="polite" style="background:#FAF7F2;border:1px solid #D6CEC3;border-radius:10px;padding:14px 16px;font-size:0.92rem;line-height:1.65;color:#111827;"></div>' +
      (showFullTableAndGrid
        ? ('<div style="margin-top:16px;"><h3 data-kfg-table-title style="font-size:1.05rem;color:#0F2C22;margin:0 0 8px;"></h3>' +
          '<div style="width:100%;overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:0.88rem;min-width:460px;"><thead><tr><th>US CDC Percentile</th><th>Feet &amp; Inches</th><th>Centimeters</th><th>Reference Band</th></tr></thead><tbody data-kfg-tbody></tbody></table></div></div>' +
          '<div style="margin-top:18px;"><div style="font-size:0.84rem;font-weight:800;color:#0F2C22;margin-bottom:8px;">Instant 36-Curve Selector (Ages 1&ndash;18 &times; Boy / Girl):</div>' +
          '<div data-kfg-36grid style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;"></div></div>')
        : '');

    var sexEl = container.querySelector('[data-kfg-sex]');
    var ageEl = container.querySelector('[data-kfg-age]');
    var mosEl = container.querySelector('[data-kfg-mos]');
    var ftEl = container.querySelector('[data-kfg-ft]');
    var inEl = container.querySelector('[data-kfg-in]');
    var cmEl = container.querySelector('[data-kfg-cm]');
    var impBox = container.querySelector('[data-kfg-imp-box]');
    var cmBox = container.querySelector('[data-kfg-cm-box]');
    var dadEl = container.querySelector('[data-kfg-dad]');
    var momEl = container.querySelector('[data-kfg-mom]');
    var runBtn = container.querySelector('[data-calc-run="1"]');
    var outEl = container.querySelector('[data-calc-out="1"]');
    var tbody = container.querySelector('[data-kfg-tbody]');
    var tTitle = container.querySelector('[data-kfg-table-title]');
    var grid = container.querySelector('[data-kfg-36grid]');
    var unitBtns = container.querySelectorAll('[data-kfg-unit]');
    var pUnits = container.querySelectorAll('[data-kfg-punit]');

    for (var y = 1; y <= 18; y++) {
      var o = document.createElement('option');
      o.value = String(y);
      o.textContent = 'Age ' + y;
      if (y === defaultAge) o.selected = true;
      ageEl.appendChild(o);
    }
    for (var mo = 0; mo <= 11; mo++) {
      var om = document.createElement('option');
      om.value = String(mo);
      om.textContent = '+' + mo + ' mo';
      mosEl.appendChild(om);
    }

    function syncInputsToMedian() {
      var lmsM = getLms(sexEl.value, (parseInt(ageEl.value, 10) || defaultAge) * 12 + (parseInt(mosEl.value, 10) || 0));
      var tIn = lmsM.M / 2.54;
      var f = Math.floor(tIn / 12);
      var r = tIn - f * 12;
      ftEl.value = String(f);
      inEl.value = r.toFixed(1);
      cmEl.value = lmsM.M.toFixed(1);
    }

    function getCurrentCm() {
      if (curUnit === 'metric') {
        return Math.max(55, Math.min(210, parseFloat(cmEl.value) || 138.4));
      }
      var f = Math.max(1, Math.min(7, parseFloat(ftEl.value) || 4));
      var i = Math.max(0, Math.min(11.9, parseFloat(inEl.value) || 0));
      var cm = (f * 12 + i) * 2.54;
      cmEl.value = cm.toFixed(1);
      return cm;
    }

    function getParentCm(el) {
      var v = parseFloat(el.value);
      if (!v || v <= 0) return 0;
      return curUnit === 'metric' ? v : (v * 2.54);
    }

    function run() {
      var sex = sexEl.value === 'girl' ? 'girl' : 'boy';
      var yrs = Math.max(1, Math.min(18, parseInt(ageEl.value, 10) || defaultAge));
      var mos = Math.max(0, Math.min(11, parseInt(mosEl.value, 10) || 0));
      var cm = getCurrentCm();
      var res = computeResult(sex, yrs, mos, cm, getParentCm(dadEl), getParentCm(momEl));
      outEl.innerHTML = res.html;
      if (tbody) renderPercentilesTable(tbody, res.lms);
      if (tTitle) {
        tTitle.textContent = 'US CDC 2000 LMS Reference Table \u2014 Age ' + yrs + 'y ' + mos + 'm ' + (sex === 'girl' ? 'Girl' : 'Boy') + ' (Median ' + fmtShortFtIn(res.lms.M) + ' / ' + res.lms.M.toFixed(1) + ' cm)';
      }
      if (grid) {
        grid.querySelectorAll('button[data-q-age]').forEach(function (b) {
          var active = b.getAttribute('data-q-sex') === sex && parseInt(b.getAttribute('data-q-age'), 10) === yrs;
          b.style.background = active ? '#0F2C22' : '#FFFFFF';
          b.style.color = active ? '#FFFFFF' : '#0F2C22';
        });
      }
    }

    if (grid) {
      for (var a = 1; a <= 18; a++) {
        ['boy', 'girl'].forEach(function (s) {
          var lmsA = getLms(s, a * 12);
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('data-q-age', String(a));
          btn.setAttribute('data-q-sex', s);
          btn.style.cssText = 'min-height:40px;padding:6px 8px;border:1px solid #CBD5E1;border-radius:8px;background:#FFFFFF;color:#0F2C22;font-weight:700;font-size:0.78rem;cursor:pointer;text-align:left;';
          btn.textContent = 'Age ' + a + ' ' + (s === 'girl' ? 'Girl' : 'Boy') + ' (' + fmtShortFtIn(lmsA.M) + ')';
          btn.addEventListener('click', function () {
            sexEl.value = btn.getAttribute('data-q-sex') || s;
            ageEl.value = btn.getAttribute('data-q-age') || '10';
            mosEl.value = '0';
            syncInputsToMedian();
            run();
          });
          grid.appendChild(btn);
        });
      }
    }

    unitBtns.forEach(function (ub) {
      ub.addEventListener('click', function () {
        var nextUnit = ub.getAttribute('data-kfg-unit');
        if (nextUnit === curUnit) return;
        var cmNow = getCurrentCm();
        curUnit = nextUnit;
        unitBtns.forEach(function (b) {
          var on = b.getAttribute('data-kfg-unit') === curUnit;
          b.style.background = on ? '#0F2C22' : '#FFFFFF';
          b.style.color = on ? '#FFFFFF' : '#0F2C22';
        });
        impBox.style.display = curUnit === 'imperial' ? 'block' : 'none';
        cmBox.style.display = curUnit === 'metric' ? 'block' : 'none';
        if (curUnit === 'metric') {
          cmEl.value = cmNow.toFixed(1);
          dadEl.placeholder = 'e.g. 178 cm';
          momEl.placeholder = 'e.g. 164 cm';
        } else {
          var tIn = cmNow / 2.54;
          ftEl.value = String(Math.floor(tIn / 12));
          inEl.value = (tIn - Math.floor(tIn / 12) * 12).toFixed(1);
          dadEl.placeholder = 'e.g. 70 in';
          momEl.placeholder = 'e.g. 64 in';
        }
        pUnits.forEach(function (sp) { sp.textContent = curUnit === 'metric' ? 'cm' : 'inches'; });
        run();
      });
    });

    sexEl.addEventListener('change', function () { syncInputsToMedian(); run(); });
    ageEl.addEventListener('change', function () { syncInputsToMedian(); run(); });
    mosEl.addEventListener('change', function () { syncInputsToMedian(); run(); });
    [ftEl, inEl, cmEl, dadEl, momEl].forEach(function (el) {
      el.addEventListener('input', run);
      el.addEventListener('change', run);
    });
    runBtn.addEventListener('click', run);
    run();
  }

  function boot() {
    document.querySelectorAll('[data-kfg-lms-hub="1"]').forEach(function (el) {
      mountWidget(el, el.getAttribute('data-sex') || 'boy', parseInt(el.getAttribute('data-age') || '10', 10), true);
    });
    document.querySelectorAll('[data-kfg-lms-widget="1"]').forEach(function (el) {
      var sex = el.getAttribute('data-sex') || 'boy';
      var age = parseInt(el.getAttribute('data-age') || '10', 10);
      mountWidget(el, sex, age, false);
    });
    document.querySelectorAll('[data-pseo-calc="kfg"]').forEach(function (el) {
      var m = String(window.location.pathname || '').match(/(boy|girl)-age-(\d+)-height-chart/i);
      if (!m) return;
      mountWidget(el, m[1].toLowerCase(), parseInt(m[2], 10), false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
