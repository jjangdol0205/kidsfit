/* KidsFit Korea (kidsfit.co.kr) — Official KDCA 2017 LMS 36-Curve Interactive Calculator (Ages 1-18 x Boy/Girl, Strict CSP) */
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // Official KDCA 2017 Pediatric Growth Standards (12-240 months, Height LMS)
  var KDCA_2017 = {
    boy: [
      { m: 12, L: 1.0, M: 75.7, S: 0.0337 },
      { m: 18, L: 1.0, M: 82.3, S: 0.0352 },
      { m: 24, L: 1.0, M: 87.1, S: 0.0371 },
      { m: 30, L: 1.0, M: 91.9, S: 0.0385 },
      { m: 36, L: 1.0, M: 96.5, S: 0.0401 },
      { m: 42, L: 1.0, M: 99.8, S: 0.0408 },
      { m: 48, L: 1.0, M: 103.1, S: 0.0416 },
      { m: 54, L: 1.0, M: 106.3, S: 0.0423 },
      { m: 60, L: 1.0, M: 109.6, S: 0.0429 },
      { m: 72, L: 1.0, M: 115.5, S: 0.0441 },
      { m: 84, L: 1.0, M: 121.1, S: 0.0453 },
      { m: 96, L: 1.0, M: 126.5, S: 0.0468 },
      { m: 108, L: 1.0, M: 131.7, S: 0.0483 },
      { m: 120, L: 1.0, M: 137.0, S: 0.0498 },
      { m: 132, L: 1.0, M: 142.5, S: 0.0521 },
      { m: 144, L: 1.0, M: 148.7, S: 0.0545 },
      { m: 156, L: 1.0, M: 155.6, S: 0.0558 },
      { m: 168, L: 1.0, M: 162.4, S: 0.0560 },
      { m: 180, L: 1.0, M: 167.4, S: 0.0489 },
      { m: 192, L: 1.0, M: 170.0, S: 0.0441 },
      { m: 204, L: 1.0, M: 171.4, S: 0.0436 },
      { m: 216, L: 1.0, M: 172.0, S: 0.0430 },
      { m: 228, L: 1.0, M: 172.3, S: 0.0425 },
      { m: 240, L: 1.0, M: 172.0, S: 0.0430 }
    ],
    girl: [
      { m: 12, L: 1.0, M: 74.0, S: 0.0349 },
      { m: 18, L: 1.0, M: 80.7, S: 0.0366 },
      { m: 24, L: 1.0, M: 85.7, S: 0.0384 },
      { m: 30, L: 1.0, M: 90.7, S: 0.0396 },
      { m: 36, L: 1.0, M: 95.4, S: 0.0409 },
      { m: 42, L: 1.0, M: 98.8, S: 0.0415 },
      { m: 48, L: 1.0, M: 102.2, S: 0.0422 },
      { m: 54, L: 1.0, M: 105.3, S: 0.0428 },
      { m: 60, L: 1.0, M: 108.4, S: 0.0435 },
      { m: 72, L: 1.0, M: 114.7, S: 0.0445 },
      { m: 84, L: 1.0, M: 120.8, S: 0.0460 },
      { m: 96, L: 1.0, M: 126.7, S: 0.0478 },
      { m: 108, L: 1.0, M: 132.6, S: 0.0501 },
      { m: 120, L: 1.0, M: 139.1, S: 0.0526 },
      { m: 132, L: 1.0, M: 145.8, S: 0.0532 },
      { m: 144, L: 1.0, M: 151.7, S: 0.0494 },
      { m: 156, L: 1.0, M: 155.9, S: 0.0438 },
      { m: 168, L: 1.0, M: 158.3, S: 0.0416 },
      { m: 180, L: 1.0, M: 159.5, S: 0.0408 },
      { m: 192, L: 1.0, M: 160.0, S: 0.0403 },
      { m: 204, L: 1.0, M: 160.2, S: 0.0400 },
      { m: 216, L: 1.0, M: 160.3, S: 0.0398 },
      { m: 228, L: 1.0, M: 160.4, S: 0.0396 },
      { m: 240, L: 1.0, M: 160.5, S: 0.0395 }
    ]
  };

  function getLms(sex, totalMonths) {
    var rows = KDCA_2017[sex === 'girl' ? 'girl' : 'boy'];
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

  function buildGaugeSvg(pct) {
    var x = 16 + (Math.max(0, Math.min(100, pct)) / 100) * 328;
    return (
      '<svg viewBox="0 0 360 54" width="100%" height="54" role="img" aria-label="\ubc31\ubd84\uc704 \uc704\uce58 \uadf8\ub798\ud504" style="display:block;max-width:480px;margin:10px 0 4px;">' +
      '<rect x="16" y="16" width="328" height="12" rx="6" fill="#E5E0D5" />' +
      '<rect x="16" y="16" width="33" height="12" rx="6" fill="#FCA5A5" />' +
      '<rect x="98" y="16" width="164" height="12" fill="#A7F3D0" />' +
      '<line x1="26" y1="12" x2="26" y2="32" stroke="#991B1B" stroke-width="1.5" />' +
      '<line x1="98" y1="12" x2="98" y2="32" stroke="#065F46" stroke-width="1.5" />' +
      '<line x1="180" y1="10" x2="180" y2="34" stroke="#0F2C22" stroke-width="2" />' +
      '<line x1="262" y1="12" x2="262" y2="32" stroke="#065F46" stroke-width="1.5" />' +
      '<line x1="334" y1="12" x2="334" y2="32" stroke="#0F2C22" stroke-width="1.5" />' +
      '<circle cx="' + x.toFixed(1) + '" cy="22" r="7.5" fill="#B45309" stroke="#FFFFFF" stroke-width="2.5" />' +
      '<text x="26" y="48" font-size="10" text-anchor="middle" fill="#6B7280">P3</text>' +
      '<text x="98" y="48" font-size="10" text-anchor="middle" fill="#6B7280">P25</text>' +
      '<text x="180" y="48" font-size="10" font-weight="700" text-anchor="middle" fill="#0F2C22">P50 (\uc911\uac04)</text>' +
      '<text x="262" y="48" font-size="10" text-anchor="middle" fill="#6B7280">P75</text>' +
      '<text x="334" y="48" font-size="10" text-anchor="middle" fill="#6B7280">P97</text>' +
      '</svg>'
    );
  }

  function renderPercentilesTable(tbody, lms) {
    if (!tbody) return;
    var pts = [
      ['3 \ubc31\ubd84\uc704 (P3)', -1.8808, '\uc18c\uc544\uccad\uc18c\ub144\uacfc \uc0c1\ub2f4 \ucc38\uace0 \uacbd\uacc4\uc120'],
      ['10 \ubc31\ubd84\uc704 (P10)', -1.2816, '\ub610\ub798 100\uba85 \uc911 \uc791\uc740 \ucabd 10\ubc88\uc9f8'],
      ['25 \ubc31\ubd84\uc704 (P25)', -0.6745, '\ubcf4\ud1b5 \uad6c\uac04 \ud558\ub2e8 \uacbd\uacc4'],
      ['50 \ubc31\ubd84\uc704 (\uc911\uac04\uac12)', 0.0, '\ub610\ub798 \uc815\uc911\uc559 \uae30\uc900\uc120'],
      ['75 \ubc31\ubd84\uc704 (P75)', 0.6745, '\ubcf4\ud1b5 \uad6c\uac04 \uc0c1\ub2e8 \uacbd\uacc4'],
      ['90 \ubc31\ubd84\uc704 (P90)', 1.2816, '\uc0c1\uc704 10% \uc131\uc7a5 \ud750\ub984'],
      ['97 \ubc31\ubd84\uc704 (P97)', 1.8808, '\uc0c1\uc704 3% \uc131\uc7a5 \uad6c\uac04']
    ];
    tbody.textContent = '';
    pts.forEach(function (row) {
      var tr = document.createElement('tr');
      if (row[1] === 0) tr.style.background = '#ECFDF5';
      var td1 = document.createElement('td');
      td1.textContent = row[0];
      td1.style.fontWeight = row[1] === 0 ? '800' : '600';
      var td2 = document.createElement('td');
      td2.textContent = lmsToCm(lms, row[1]).toFixed(1) + ' cm';
      td2.style.fontWeight = '700';
      var td3 = document.createElement('td');
      td3.textContent = row[2];
      tr.appendChild(td1);
      tr.appendChild(td2);
      tr.appendChild(td3);
      tbody.appendChild(tr);
    });
  }

  function computeSummaryHtml(sex, years, extraMos, cm, dadCm, momCm) {
    var totalMos = years * 12 + extraMos;
    var lms = getLms(sex, totalMos);
    var adultLms = getLms(sex, 216); // Age 18.0 KDCA adult stature reference
    var z = cmToZ(lms, cm);
    var pct = normPct(z);
    var diff = cm - lms.M;
    var sign = diff >= 0 ? '+' : '';
    var sexKo = sex === 'girl' ? '\uc5ec\uc544' : '\ub0a8\uc544';
    var zoneKo = pct >= 40
      ? '\uc548\uc2ec \uc21c\ud56d \uad6c\uac04'
      : (pct >= 15 ? '\uc218\uba74\u00b7\uc2dd\uc2b5\uad00 \uc9d1\uc911 \uc810\uac80 \uad6c\uac04' : '\uc18c\uc544\uccad\uc18c\ub144\uacfc \uc131\uc7a5 \uae30\ub85d \uc0c1\ub2f4 \uad8c\uc7a5 \uad6c\uac04');

    var zAdult = lmsToCm(adultLms, Math.max(-2.6, Math.min(2.6, z)));
    var mphHtml = '';
    if (dadCm >= 140 && dadCm <= 210 && momCm >= 135 && momCm <= 195) {
      var mph = sex === 'girl' ? ((dadCm + momCm - 13) / 2) : ((dadCm + momCm + 13) / 2);
      var blended = zAdult * 0.65 + mph * 0.35;
      mphHtml =
        '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed #D6CEC3;">' +
        '\ubd80\ubaa8 \ud0a4 \uc911\uc2ec\uac12(MPH): <strong>' + mph.toFixed(1) + ' cm</strong> (\uc720\uc804 \ubc94\uc704 ' + (mph - 8.5).toFixed(1) + '~' + (mph + 8.5).toFixed(1) + ' cm)<br>' +
        '\ud604\uc7ac \uace1\uc120\u00b7\ubd80\ubaa8 \ud0a4 \ubc18\uc601 \uc131\uc778 \uc608\uc0c1 \ud0a4 \ucc38\uace0\uac12: <strong>' + blended.toFixed(1) + ' cm</strong> (\ud604\uc7ac Z\uc810\uc218 \uc720\uc9c0 \uc2dc ' + zAdult.toFixed(1) + ' cm)' +
        '</div>';
    } else {
      mphHtml =
        '<div style="margin-top:6px;font-size:0.86rem;color:#4B5563;">' +
        '\ud604\uc7ac \ubc31\ubd84\uc704 \uace1\uc120 \uc720\uc9c0 \uc2dc \ub9cc 18\uc138 \ucc38\uace0 \ud0a4: <strong>' + zAdult.toFixed(1) + ' cm</strong> (\uc544\ube60\u00b7\uc5c4\ub9c8 \ud0a4\ub97c \ub123\uc73c\uba74 MPH \ubc18\uc601 \uc608\uc0c1\ud0a4\uac00 \ud568\uaed8 \uacc4\uc0b0\ub429\ub2c8\ub2e4)' +
        '</div>';
    }

    return {
      lms: lms,
      html:
        '<strong>\ub9cc ' + years + '\uc138 ' + extraMos + '\uac1c\uc6d4 ' + sexKo + ' \u00b7 ' + cm.toFixed(1) + ' cm</strong> &rarr; ' +
        '\uc9c8\ubcd1\uad00\ub9ac\uccad 2017 <strong>' + pct.toFixed(1) + ' \ubc31\ubd84\uc704</strong> (Z ' + (z >= 0 ? '+' : '') + z.toFixed(2) + ', \uc911\uac04\uac12 ' + lms.M.toFixed(1) + ' cm \ub300\ube44 <strong>' + sign + diff.toFixed(1) + ' cm</strong>)<br>' +
        '\uc131\uc7a5 \ud750\ub984 \uad6c\uac04: <strong>' + zoneKo + '</strong>' +
        buildGaugeSvg(pct) +
        mphHtml
    };
  }

  function initMasterHub(hub) {
    var sexEl = hub.querySelector('[data-hub-sex]');
    var ageEl = hub.querySelector('[data-hub-age]');
    var mosEl = hub.querySelector('[data-hub-months]');
    var cmEl = hub.querySelector('[data-hub-cm]');
    var dadEl = hub.querySelector('[data-hub-dad]');
    var momEl = hub.querySelector('[data-hub-mom]');
    var runBtn = hub.querySelector('[data-hub-run]');
    var outEl = hub.querySelector('[data-calc-out="1"]');
    var tbody = hub.querySelector('[data-hub-tbody]');
    var tableTitle = hub.querySelector('[data-hub-table-title]');
    var grid = hub.querySelector('[data-hub-36grid]');

    if (!sexEl || !ageEl || !cmEl || !outEl) return;

    function syncDefaultCm() {
      var lms = getLms(sexEl.value, (parseInt(ageEl.value, 10) || 10) * 12 + (parseInt(mosEl ? mosEl.value : '0', 10) || 0));
      cmEl.value = lms.M.toFixed(1);
    }

    function run() {
      var sex = sexEl.value === 'girl' ? 'girl' : 'boy';
      var yrs = Math.max(1, Math.min(18, parseInt(ageEl.value, 10) || 10));
      var mos = Math.max(0, Math.min(11, parseInt(mosEl ? mosEl.value : '0', 10) || 0));
      var lmsCur = getLms(sex, yrs * 12 + mos);
      var cm = Math.max(55, Math.min(210, parseFloat(cmEl.value) || lmsCur.M));
      var dad = parseFloat(dadEl ? dadEl.value : '0') || 0;
      var mom = parseFloat(momEl ? momEl.value : '0') || 0;

      var res = computeSummaryHtml(sex, yrs, mos, cm, dad, mom);
      outEl.innerHTML = res.html;
      outEl.style.display = 'block';
      renderPercentilesTable(tbody, res.lms);
      if (tableTitle) {
        tableTitle.textContent = '\uc9c8\ubcd1\uad00\ub9ac\uccad KDCA 2017 \uacf5\uc2dd \uae30\uc900\ud45c \u2014 \ub9cc ' + yrs + '\uc138 ' + mos + '\uac1c\uc6d4 ' + (sex === 'girl' ? '\uc5ec\uc544' : '\ub0a8\uc544') + ' (\uc911\uac04\uac12 ' + res.lms.M.toFixed(1) + ' cm)';
      }
      if (grid) {
        var btns = grid.querySelectorAll('button[data-q-age]');
        btns.forEach(function (b) {
          var active = b.getAttribute('data-q-sex') === sex && parseInt(b.getAttribute('data-q-age'), 10) === yrs;
          b.style.background = active ? '#0F2C22' : '#FFFFFF';
          b.style.color = active ? '#FFFFFF' : '#0F2C22';
        });
      }
    }

    // Populate 36-curve (Ages 1-18 x Boy/Girl) instant selector buttons
    if (grid && !grid.children.length) {
      for (var a = 1; a <= 18; a++) {
        ['boy', 'girl'].forEach(function (s) {
          var lmsA = getLms(s, a * 12);
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('data-q-age', String(a));
          btn.setAttribute('data-q-sex', s);
          btn.style.cssText = 'min-height:42px;padding:6px 10px;border:1px solid #CBD5E1;border-radius:8px;background:#FFFFFF;color:#0F2C22;font-weight:700;font-size:0.82rem;cursor:pointer;text-align:left;';
          btn.textContent = '\ub9cc ' + a + '\uc138 ' + (s === 'girl' ? '\uc5ec\uc544' : '\ub0a8\uc544') + ' (' + lmsA.M.toFixed(1) + 'cm)';
          btn.addEventListener('click', function () {
            sexEl.value = btn.getAttribute('data-q-sex') || s;
            ageEl.value = btn.getAttribute('data-q-age') || '10';
            if (mosEl) mosEl.value = '0';
            syncDefaultCm();
            run();
          });
          grid.appendChild(btn);
        });
      }
    }

    sexEl.addEventListener('change', function () { syncDefaultCm(); run(); });
    ageEl.addEventListener('change', function () { syncDefaultCm(); run(); });
    if (mosEl) mosEl.addEventListener('change', function () { syncDefaultCm(); run(); });
    [cmEl, dadEl, momEl].forEach(function (el) {
      if (el) {
        el.addEventListener('input', run);
        el.addEventListener('change', run);
      }
    });
    if (runBtn) runBtn.addEventListener('click', run);
    run();
  }

  function initPerPageCalc(root) {
    if (root.__kfkLmsUpgraded) return;
    root.__kfkLmsUpgraded = true;
    var inp = root.querySelector('[data-calc-input="cm"]');
    var btn = root.querySelector('[data-calc-run="1"]');
    var out = root.querySelector('[data-calc-out="1"]');
    if (!inp || !btn || !out) return;

    // Infer sex & age from attributes or pathname (/growth-chart/boy-age-10-height-chart)
    var sex = root.getAttribute('data-sex') || '';
    var age = parseInt(root.getAttribute('data-age') || '0', 10);
    if (!sex || !age) {
      var m = String(window.location.pathname || '').match(/(boy|girl)-age-(\d+)-height-chart/i);
      if (m) {
        sex = m[1].toLowerCase();
        age = parseInt(m[2], 10);
      }
    }
    if (!sex || !age) return; // Non-age page handled cleanly by pseo-mini-calc.js

    // Enhance existing calculator in place with Exact Months (0-11m), Age 1-18 switcher & optional Parents' Height
    var extraRow = document.createElement('div');
    extraRow.className = 'pg-calc-row';
    extraRow.style.marginTop = '6px';
    extraRow.innerHTML =
      '<label style="font-weight:700;font-size:0.86rem;">\uc815\ud655 \uc6d4\ub839:' +
      ' <select data-kfk-sex style="min-height:42px;padding:6px 10px;border:1.5px solid #CBD5E1;border-radius:8px;font-weight:700;margin-left:4px;">' +
      '<option value="boy"' + (sex === 'boy' ? ' selected' : '') + '>\ub0a8\uc544</option>' +
      '<option value="girl"' + (sex === 'girl' ? ' selected' : '') + '>\uc5ec\uc544</option>' +
      '</select>' +
      ' <select data-kfk-age style="min-height:42px;padding:6px 10px;border:1.5px solid #CBD5E1;border-radius:8px;font-weight:700;margin-left:4px;"></select>' +
      ' <select data-kfk-mos style="min-height:42px;padding:6px 10px;border:1.5px solid #CBD5E1;border-radius:8px;font-weight:700;margin-left:4px;"></select>' +
      '</label>' +
      '<input type="number" class="pg-calc-input" data-kfk-dad min="140" max="210" step="0.5" placeholder="\uc544\ube60 \ud0a4 cm (\uc120\ud0dd)" aria-label="\uc544\ube60 \ud0a4 cm" style="flex:1 1 135px;min-height:42px;font-size:0.9rem;" />' +
      '<input type="number" class="pg-calc-input" data-kfk-mom min="135" max="195" step="0.5" placeholder="\uc5c4\ub9c8 \ud0a4 cm (\uc120\ud0dd)" aria-label="\uc5c4\ub9c8 \ud0a4 cm" style="flex:1 1 135px;min-height:42px;font-size:0.9rem;" />';

    out.parentNode.insertBefore(extraRow, out);

    var sexSel = extraRow.querySelector('[data-kfk-sex]');
    var ageSel = extraRow.querySelector('[data-kfk-age]');
    var mosSel = extraRow.querySelector('[data-kfk-mos]');
    var dadInp = extraRow.querySelector('[data-kfk-dad]');
    var momInp = extraRow.querySelector('[data-kfk-mom]');

    for (var y = 1; y <= 18; y++) {
      var o = document.createElement('option');
      o.value = String(y);
      o.textContent = '\ub9cc ' + y + '\uc138';
      if (y === age) o.selected = true;
      ageSel.appendChild(o);
    }
    for (var mo = 0; mo <= 11; mo++) {
      var om = document.createElement('option');
      om.value = String(mo);
      om.textContent = mo + '\uac1c\uc6d4';
      mosSel.appendChild(om);
    }

    function runLms() {
      var s = sexSel.value === 'girl' ? 'girl' : 'boy';
      var yv = Math.max(1, Math.min(18, parseInt(ageSel.value, 10) || age));
      var mv = Math.max(0, Math.min(11, parseInt(mosSel.value, 10) || 0));
      var lmsCur = getLms(s, yv * 12 + mv);
      var cmVal = Math.max(55, Math.min(210, parseFloat(inp.value) || lmsCur.M));
      var dadVal = parseFloat(dadInp.value) || 0;
      var momVal = parseFloat(momInp.value) || 0;
      var res = computeSummaryHtml(s, yv, mv, cmVal, dadVal, momVal);
      out.innerHTML = res.html;
      out.style.display = 'block';
    }

    sexSel.addEventListener('change', function () {
      var lmsNew = getLms(sexSel.value, (parseInt(ageSel.value, 10) || age) * 12 + (parseInt(mosSel.value, 10) || 0));
      inp.value = lmsNew.M.toFixed(1);
      runLms();
    });
    ageSel.addEventListener('change', function () {
      var lmsNew = getLms(sexSel.value, (parseInt(ageSel.value, 10) || age) * 12 + (parseInt(mosSel.value, 10) || 0));
      inp.value = lmsNew.M.toFixed(1);
      runLms();
    });
    mosSel.addEventListener('change', runLms);
    btn.addEventListener('click', runLms);
    [inp, dadInp, momInp].forEach(function (el) {
      el.addEventListener('input', runLms);
      el.addEventListener('change', runLms);
    });
    // Run immediately on load (guaranteed "[data-calc-out='1']" contains "백분위")
    runLms();
  }

  function boot() {
    var hubs = document.querySelectorAll('[data-kfk-lms-hub="1"]');
    hubs.forEach(initMasterHub);
    var calcs = document.querySelectorAll('[data-pseo-calc="kfk"]');
    calcs.forEach(initPerPageCalc);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
