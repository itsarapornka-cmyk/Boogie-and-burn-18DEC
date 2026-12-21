/* Boogie & Burn — js/share.js
 * Receipt / dashboard / persona PNG snapshots, photo crop, share-sheet + save-image helpers,
 * Apple Health (Shortcuts) hand-off, pour share links, PromptPay QR. Depends on: config.js, state.js. */

function renderDashboardSnapshotCanvas() {
  var isTh = state.lang === 'th';
  var now = new Date();
  var monthsEn = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  var monthsTh = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  var periodHeader = isTh
    ? ('ประจำเดือน' + monthsTh[now.getMonth()] + ' ' + (now.getFullYear() + 543))
    : (monthsEn[now.getMonth()] + ' ' + now.getFullYear());

  var monthSessions = getFilteredHistoryByPeriod('month');
  var mCount = monthSessions.length;
  var mSec = 0;
  var mKcal = 0;
  var uniqueDays = {};
  for (var i = 0; i < monthSessions.length; i++) {
    mSec += (monthSessions[i].elapsedSeconds || 0);
    mKcal += (monthSessions[i].kcal || 0);
    var dk = monthSessions[i].localDate || (monthSessions[i].completedAt || '').slice(0, 10);
    if (dk) uniqueDays[dk] = true;
  }
  var mMins = Math.round(mSec / 60);
  var avgKcal = mCount > 0 ? Math.round(mKcal / mCount) : 0;
  var activeDays = Object.keys(uniqueDays).length;
  var themeInfo = computeMonthlyWorkoutTheme(monthSessions);

  var curMonthPrefix = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
  var actCounts = {};
  var moodCounts = {};
  var loggedDaysCount = 0;
  for (var dKey in state.dailyLogs) {
    if (!Object.prototype.hasOwnProperty.call(state.dailyLogs, dKey)) continue;
    if (dKey.indexOf(curMonthPrefix) !== 0) continue;
    var dEntry = state.dailyLogs[dKey];
    if (!dEntry) continue;
    var hasData = (Array.isArray(dEntry.activities) && dEntry.activities.length > 0) || getEntryMoods(dEntry).length > 0;
    if (hasData) loggedDaysCount++;
    countMoodsInto(moodCounts, dEntry);
    if (Array.isArray(dEntry.activities)) {
      for (var a = 0; a < dEntry.activities.length; a++) {
        actCounts[dEntry.activities[a]] = (actCounts[dEntry.activities[a]] || 0) + 1;
      }
    }
  }

  var topMoodLabel = isTh ? 'ยังไม่มีบันทึกอารมณ์' : 'No Mood Logged Yet';
  var topMoodPrefix = isTh ? 'อารมณ์เด่น: ' : 'Top Mood: ';
  var rankedSnapMoods = rankMoodCounts(moodCounts);
  if (rankedSnapMoods.length) {
    topMoodLabel = rankedSnapMoods.slice(0, 2).map(function (r) {
      return (isTh ? r.mood.th : r.mood.en) + ' (' + r.count + (isTh ? ' วัน)' : 'd)');
    }).join('  •  ');
    if (rankedSnapMoods.length > 1 && !isTh) topMoodPrefix = 'Top Moods: ';
  }

  var sortedActs = [];
  for (var ai = 0; ai < DAILY_ACTIVITIES.length; ai++) {
    var acObj = DAILY_ACTIVITIES[ai];
    var cVal = actCounts[acObj.id] || 0;
    if (cVal > 0) {
      sortedActs.push({ label: (isTh ? acObj.th : acObj.en) + ' (' + cVal + (isTh ? ' วัน)' : 'd)'), count: cVal });
    }
  }
  sortedActs.sort(function (x, y) { return y.count - x.count; });
  var topActsLine = sortedActs.length
    ? sortedActs.slice(0, 4).map(function (x) { return x.label; }).join('  •  ')
    : (isTh ? 'บันทึกกิจกรรมรายวันเพื่อแสดงสรุปที่นี่' : 'Log daily activities to feature your monthly pulse');

  var canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  try {
    var bgGrad = ctx.createLinearGradient(0, 0, 0, 1920);
    bgGrad.addColorStop(0, '#470B24');
    bgGrad.addColorStop(0.5, '#2C0616');
    bgGrad.addColorStop(1, '#1A030D');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1080, 1920);

    var palette = ['#750A0A', '#A22A0F', '#808000', '#470B24', '#DA9413', '#115F78', '#8E1137', '#5D2806'];
    var sw = 1080 / palette.length;
    for (var s = 0; s < palette.length; s++) {
      ctx.fillStyle = palette[s];
      ctx.fillRect(s * sw, 0, sw + 1, 22);
    }

    ctx.strokeStyle = '#F6EFE4';
    ctx.lineWidth = 5;
    ctx.strokeRect(42, 48, 996, 1824);

    ctx.fillStyle = '#DA9413';
    ctx.font = 'bold 26px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BOOGIE   &   BURN     •     MONTHLY   REPORT', 540, 118);

    ctx.fillStyle = '#DA9413';
    ctx.fillRect(266, 152, 548, 54);
    ctx.fillStyle = '#2C0616';
    ctx.font = 'bold 26px "Noto Sans Thai", "Space Mono", sans-serif';
    ctx.fillText(periodHeader, 540, 188);

    ctx.fillStyle = '#750A0A';
    ctx.beginPath();
    ctx.arc(540, 355, 116, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#DA9413';
    ctx.lineWidth = 6;
    ctx.stroke();
    drawPersonaGlassIcon(ctx, 540, 348, 'coupe');

    ctx.fillStyle = '#F6EFE4';
    ctx.font = '900 50px "Noto Sans Thai", "Playfair Display", serif';
    ctx.fillText(isTh ? 'แดชบอร์ดสุขภาพประจำเดือน' : 'Personal Lounge Dashboard', 540, 544, 920);

    var statCards = [
      {
        k: isTh ? 'เซสชันที่เล่นเดือนนี้' : 'SESSIONS THIS MONTH',
        v: String(mCount),
        sub: isTh ? (mMins + ' นาที • ' + activeDays + ' วันที่ฝึก') : (mMins + ' active mins • ' + activeDays + ' days'),
        vc: '#DA9413'
      },
      {
        k: isTh ? 'แคลอรีที่เผาผลาญ' : 'CALORIES BURNED',
        v: mKcal.toLocaleString(),
        sub: isTh ? ('เฉลี่ย ~' + avgKcal + ' kcal / ครั้ง') : ('~' + avgKcal + ' kcal / session'),
        vc: '#F6EFE4'
      }
    ];
    for (var sc = 0; sc < 2; sc++) {
      var sx = 84 + sc * 468;
      var sy = 594;
      ctx.fillStyle = '#750A0A';
      ctx.fillRect(sx, sy, 444, 240);
      ctx.strokeStyle = 'rgba(246, 239, 228, 0.5)';
      ctx.lineWidth = 3;
      ctx.strokeRect(sx, sy, 444, 240);

      ctx.fillStyle = '#E4C29F';
      ctx.font = 'bold 22px "Noto Sans Thai", "Space Mono", sans-serif';
      ctx.fillText(statCards[sc].k, sx + 222, sy + 56, 410);

      ctx.fillStyle = statCards[sc].vc;
      ctx.font = '900 84px "Playfair Display", Georgia, serif';
      ctx.fillText(statCards[sc].v, sx + 222, sy + 154, 410);

      ctx.fillStyle = '#E4C29F';
      ctx.font = 'bold 21px "Noto Sans Thai", "Space Mono", sans-serif';
      ctx.fillText(statCards[sc].sub, sx + 222, sy + 206, 410);
    }

    ctx.fillStyle = '#5D2806';
    ctx.fillRect(84, 872, 912, 270);
    ctx.strokeStyle = '#DA9413';
    ctx.lineWidth = 4;
    ctx.strokeRect(84, 872, 912, 270);

    ctx.fillStyle = '#DA9413';
    ctx.font = 'bold 23px "Noto Sans Thai", "Space Mono", sans-serif';
    ctx.fillText(isTh ? '✦   ธีมหลักของการออกกำลังกายเดือนนี้   ✦' : '✦   MAIN THEME OF MONTHLY WORKOUT   ✦', 540, 926);

    ctx.fillStyle = '#F6EFE4';
    ctx.font = 'bold 40px "Noto Sans Thai", "Playfair Display", serif';
    ctx.fillText(themeInfo.title, 540, 996, 850);

    ctx.fillStyle = '#E4C29F';
    ctx.font = '500 25px "Noto Sans Thai", "DM Sans", sans-serif';
    var themeLines = wrapCanvasText(ctx, themeInfo.sub, 830);
    for (var tl = 0; tl < themeLines.length && tl < 2; tl++) {
      ctx.fillText(themeLines[tl], 540, 1054 + tl * 38);
    }

    ctx.fillStyle = '#470B24';
    ctx.fillRect(84, 1180, 912, 246);
    ctx.strokeStyle = 'rgba(246, 239, 228, 0.4)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(84, 1180, 912, 246);

    ctx.fillStyle = '#E4C29F';
    ctx.font = 'bold 22px "Noto Sans Thai", "Space Mono", sans-serif';
    ctx.fillText(
      isTh ? ('สรุปบันทึกประจำวัน (' + loggedDaysCount + ' วันที่บันทึก)') : ('MONTHLY DAILY LOG PULSE (' + loggedDaysCount + ' DAYS LOGGED)'),
      540,
      1232
    );

    ctx.fillStyle = '#DA9413';
    ctx.font = 'bold 30px "Noto Sans Thai", "DM Sans", sans-serif';
    ctx.fillText(topMoodPrefix + topMoodLabel, 540, 1292, 850);

    ctx.fillStyle = '#F6EFE4';
    ctx.font = '600 25px "Noto Sans Thai", "DM Sans", sans-serif';
    var actLines = wrapCanvasText(ctx, topActsLine, 840);
    for (var al = 0; al < actLines.length && al < 2; al++) {
      ctx.fillText(actLines[al], 540, 1348 + al * 38);
    }

    ctx.fillStyle = '#750A0A';
    ctx.fillRect(84, 1474, 912, 68);
    ctx.strokeStyle = 'rgba(246, 239, 228, 0.4)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(84, 1474, 912, 68);

    ctx.fillStyle = '#F6EFE4';
    ctx.font = 'bold 24px "Space Mono", monospace';
    ctx.fillText('Track yours at https://boogie-and-burn.netlify.app/', 540, 1516, 880);

    ctx.fillStyle = '#E4C29F';
    ctx.font = 'bold 22px "Space Mono", monospace';
    ctx.fillText('BOOGIE   &   BURN     •     70s   COCKTAIL   FITNESS   LOUNGE', 540, 1668);

    var dUrl = canvas.toDataURL('image/png');
    state.dashboardDataUrl = dUrl;
    state.dashboardBlob = dataUrlToBlob(dUrl);
  } catch (err) {}
}

function dataUrlToBlob(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string' || dataUrl.indexOf(',') === -1) return null;
  try {
    var parts = dataUrl.split(',');
    var mimeMatch = parts[0].match(/:(.*?);/);
    var mime = mimeMatch ? mimeMatch[1] : 'image/png';
    var binary = atob(parts[1]);
    var len = binary.length;
    var arr = new Uint8Array(len);
    for (var i = 0; i < len; i++) {
      arr[i] = binary.charCodeAt(i);
    }
    return new Blob([arr], { type: mime });
  } catch (e) {
    return null;
  }
}

function isIOSDevice() {
  var ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/.test(ua)) return true;
  // iPadOS 13+ reports as a Mac but has a touch screen.
  return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
}

function updateHealthButtonUI() {
  var note = document.getElementById('health-helper-note');
  if (note) note.style.display = isIOSDevice() ? 'none' : 'block';
}

function buildAppleHealthPayload(w, sd) {
  var elapsedSec = parseInt(sd && sd.elapsedSeconds, 10);
  if (!(elapsedSec > 0) && sd && sd.timeStr) {
    var tm = String(sd.timeStr).match(/(\d+):(\d+)/);
    if (tm) elapsedSec = parseInt(tm[1], 10) * 60 + parseInt(tm[2], 10);
  }
  var kcal = Number(sd && sd.kcal);
  if (!(kcal > 0) && sd && sd.kcalStr) {
    var km = String(sd.kcalStr).match(/(\d+)/);
    if (km) kcal = parseInt(km[1], 10);
  }
  var mins = Math.max(1, Math.round((elapsedSec || 60) / 60));
  // completedAt is when the workout ended; Health wants when it started.
  var endMs = Date.parse(sd && sd.completedAt);
  if (isNaN(endMs)) endMs = Date.now();
  return {
    name: w.name,
    mode: w.mode,
    mins: mins,
    kcal: Math.max(1, Math.round(kcal || 0)),
    startIso: new Date(endMs - mins * 60000).toISOString()
  };
}

function logToAppleHealth() {
  var dict = I18N[state.lang] || I18N.en;
  var w = state._lastReceiptWorkout || getActiveWorkout();
  var sd = state._lastSummaryData;
  if (!w || !sd) return;
  if (!isIOSDevice()) {
    showToast(dict.health_need_ios);
    return;
  }
  var payload = buildAppleHealthPayload(w, sd);
  var url = 'shortcuts://run-shortcut?name=' + encodeURIComponent(APPLE_HEALTH_SHORTCUT_NAME) +
            '&input=text&text=' + encodeURIComponent(JSON.stringify(payload));
  showToast(dict.health_handoff);
  window.location.href = url;
}

// ---- Share link / deep link (?pour=<workoutId>) ----
function buildPourShareUrl(w) {
  var base = window.location.protocol === 'file:'
    ? window.location.href.split(/[?#]/)[0]
    : (window.location.origin + window.location.pathname);
  return base + '?pour=' + encodeURIComponent(w.id);
}

function copyTextToClipboard(text) {
  function legacyCopy() {
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) resolve(); else reject(new Error('copy failed'));
      } catch (err) { reject(err); }
    });
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(legacyCopy);
  }
  return legacyCopy();
}

function sharePourLink() {
  var w = getActiveWorkout();
  if (!w || w.isPhase || !w.id) return;
  var dict = I18N[state.lang] || I18N.en;
  var url = buildPourShareUrl(w);
  var title = 'Boogie & Burn — ' + w.name;
  var text = dict.share_pour_text.split('{name}').join(w.name);

  function fallbackCopy() {
    copyTextToClipboard(url).then(function () {
      showToast(dict.share_link_copied);
    }).catch(function () {
      showToast(dict.share_link_failed);
    });
  }

  if (navigator.share) {
    navigator.share({ title: title, text: text, url: url }).catch(function (err) {
      if (err && err.name === 'AbortError') return; // user closed the share sheet
      fallbackCopy();
    });
  } else {
    fallbackCopy();
  }
}

// Opens the workout named in ?pour=<id>. Called once with final=false right after boot
// (bundled list) and once with final=true when recipes.json has settled.
function openPourFromLink(final) {
  if (!state.pendingPour) return;
  var idx = resolveWorkoutIndex(state.pendingPour, -1);
  if (idx >= 0) {
    state.pendingPour = '';
    state.activeIndex = idx;
    clearPhaseState();
    state.planContext = null;
    switchView('lounge');
    renderActiveWorkoutCard(true);
  } else if (final) {
    state.pendingPour = ''; // unknown id: stay on the welcome screen
  }
}

function renderStoryReceiptCanvas(w, summaryData) {
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, rw, rh, radii) {
      var r = typeof radii === 'number' ? radii : (Array.isArray(radii) && radii.length ? radii[0] : 0);
      r = Math.max(0, Math.min(r, Math.abs(rw) / 2, Math.abs(rh) / 2));
      this.moveTo(x + r, y);
      this.lineTo(x + rw - r, y);
      this.quadraticCurveTo(x + rw, y, x + rw, y + r);
      this.lineTo(x + rw, y + rh - r);
      this.quadraticCurveTo(x + rw, y + rh, x + rw - r, y + rh);
      this.lineTo(x + r, y + rh);
      this.quadraticCurveTo(x, y + rh, x, y + rh - r);
      this.lineTo(x, y + r);
      this.quadraticCurveTo(x, y, x + r, y);
      this.closePath();
      return this;
    };
  }
  var canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;
  var isTh = state.lang === 'th';

  function drawForegroundReceipt(hasPhoto) {
    try {
      var palette = ['#750A0A', '#A22A0F', '#808000', '#470B24', '#DA9413', '#115F78', '#8E1137', '#5D2806'];
      var stripeW = 1080 / palette.length;
      for (var s = 0; s < palette.length; s++) {
        ctx.fillStyle = palette[s];
        ctx.fillRect(s * stripeW, 0, stripeW + 1, 22);
      }

      if (hasPhoto) {
        var grad = ctx.createLinearGradient(0, 760, 0, 1920);
        grad.addColorStop(0, 'rgba(26, 3, 13, 0)');
        grad.addColorStop(0.28, 'rgba(26, 3, 13, 0.82)');
        grad.addColorStop(0.55, 'rgba(44, 6, 22, 0.96)');
        grad.addColorStop(1, 'rgba(26, 3, 13, 0.99)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 760, 1080, 1160);

        ctx.fillStyle = 'rgba(44, 6, 22, 0.78)';
        ctx.beginPath();
        ctx.roundRect(56, 48, 968, 74, 22);
        ctx.fill();
        ctx.strokeStyle = '#F6EFE4';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#DA9413';
        ctx.font = 'bold 24px "Noto Sans Thai", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(isTh ? 'BOOGIE & BURN • ปิดบิลเซสชันแล้ว' : 'BOOGIE & BURN • BAR TAB CLOSED', 86, 94);
        ctx.fillStyle = '#E4C29F';
        ctx.textAlign = 'right';
        ctx.fillText(summaryData.dateStr, 994, 94);

        var baseTop = 1050;
        ctx.fillStyle = '#8E1137';
        ctx.beginPath();
        ctx.roundRect(56, baseTop, 210, 46, 23);
        ctx.fill();
        ctx.strokeStyle = '#F6EFE4';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#FFF9F0';
        ctx.font = 'bold 22px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(w.mode, 161, baseTop + 31);

        ctx.fillStyle = '#DA9413';
        ctx.beginPath();
        ctx.roundRect(282, baseTop, 210, 46, 23);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2C0616';
        ctx.font = 'bold 22px "Noto Sans Thai", monospace';
        ctx.fillText(trEnergy(w.energy).toUpperCase(), 387, baseTop + 31);

        ctx.fillStyle = '#F6EFE4';
        ctx.font = '900 54px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.fillText(w.name + ' (' + w.mode + ')', 56, baseTop + 114, 968);

        var metrics = [
          { k: isTh ? 'เวลาที่ใช้' : 'TIME LOGGED', v: summaryData.timeStr, c: '#DA9413' },
          { k: isTh ? 'แคลอรีโดยประมาณ' : 'EST. CALORIES', v: summaryData.kcalStr, c: '#E4C29F' },
          { k: isTh ? 'ท่าที่ทำเสร็จ' : 'STATIONS', v: summaryData.stationsStr, c: '#F6EFE4' },
          { k: isTh ? 'จำนวนรอบ / ช่วง' : 'ROUNDS / BLOCKS', v: summaryData.blocksStr, c: '#DA9413' }
        ];
        var boxW = 228;
        for (var m = 0; m < 4; m++) {
          var bx = 56 + m * (boxW + 18);
          var by = baseTop + 148;
          ctx.fillStyle = 'rgba(117, 10, 10, 0.92)';
          ctx.beginPath();
          ctx.roundRect(bx, by, boxW, 126, 20);
          ctx.fill();
          ctx.strokeStyle = 'rgba(246, 239, 228, 0.55)';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.fillStyle = '#E4C29F';
          ctx.font = 'bold 18px "Noto Sans Thai", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(metrics[m].k, bx + boxW / 2, by + 42, boxW - 12);

          ctx.fillStyle = metrics[m].c;
          ctx.font = 'bold 28px "Noto Sans Thai", monospace';
          ctx.fillText(metrics[m].v, bx + boxW / 2, by + 92, boxW - 16);
        }

        ctx.fillStyle = 'rgba(117, 10, 10, 0.88)';
        ctx.beginPath();
        ctx.roundRect(56, baseTop + 296, 968, 124, 22);
        ctx.fill();
        ctx.strokeStyle = 'rgba(246, 239, 228, 0.45)';
        ctx.stroke();
        ctx.fillStyle = '#E4C29F';
        ctx.font = 'bold 19px "Noto Sans Thai", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(isTh ? 'ท่าออกกำลังกายที่ได้ทำ' : 'MOVEMENTS SERVED', 540, baseTop + 334);
        ctx.fillStyle = '#F6EFE4';
        ctx.font = '600 24px "Noto Sans Thai", sans-serif';
        ctx.fillText(summaryData.briefMoves, 540, baseTop + 382, 910);

        ctx.fillStyle = 'rgba(93, 40, 6, 0.92)';
        ctx.beginPath();
        ctx.roundRect(56, baseTop + 440, 968, 134, 24);
        ctx.fill();
        ctx.strokeStyle = '#DA9413';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#DA9413';
        ctx.font = 'bold 20px "Noto Sans Thai", monospace';
        ctx.fillText(isTh ? '✦ ข้อความจากบาร์เทนเดอร์ ✦' : '✦ NOTE FROM THE BARTENDER ✦', 540, baseTop + 482);
        ctx.fillStyle = '#F6EFE4';
        ctx.font = 'italic 26px "Noto Sans Thai", Georgia, serif';
        ctx.fillText('"' + summaryData.compliment + '"', 540, baseTop + 534, 910);

        ctx.fillStyle = '#2C0616';
        ctx.beginPath();
        ctx.roundRect(56, baseTop + 596, 968, 76, 18);
        ctx.fill();
        ctx.strokeStyle = 'rgba(246, 239, 228, 0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#DA9413';
        ctx.font = 'bold 22px monospace';
        ctx.fillText('My session is completed with Boogie & Burn : https://boogie-and-burn.netlify.app/', 540, baseTop + 642, 920);
      } else {
        ctx.fillStyle = '#2C0616';
        ctx.fillRect(0, 22, 1080, 1898);

        ctx.strokeStyle = '#F6EFE4';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.roundRect(44, 52, 992, 1824, 44);
        ctx.stroke();

        ctx.fillStyle = '#DA9413';
        ctx.font = 'bold 28px "Noto Sans Thai", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(isTh ? 'ปิดบิลเซสชันแล้ว' : 'BAR TAB CLOSED', 92, 128);
        ctx.fillStyle = '#E4C29F';
        ctx.textAlign = 'right';
        ctx.fillText(summaryData.dateStr, 988, 128);

        ctx.strokeStyle = 'rgba(246, 239, 228, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(92, 156);
        ctx.lineTo(988, 156);
        ctx.stroke();

        ctx.fillStyle = '#F6EFE4';
        ctx.font = '900 54px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('BOOGIE & BURN', 540, 234);

        ctx.fillStyle = '#750A0A';
        ctx.beginPath();
        ctx.roundRect(410, 286, 260, 260, 42);
        ctx.fill();
        ctx.strokeStyle = '#F6EFE4';
        ctx.lineWidth = 5;
        ctx.stroke();

        ctx.fillStyle = '#DA9413';
        ctx.beginPath();
        ctx.arc(540, 396, 68, 0, Math.PI, false);
        ctx.fill();
        ctx.strokeStyle = '#F6EFE4';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(540, 464);
        ctx.lineTo(540, 506);
        ctx.moveTo(498, 506);
        ctx.lineTo(582, 506);
        ctx.stroke();

        ctx.fillStyle = '#8E1137';
        ctx.beginPath();
        ctx.roundRect(300, 588, 220, 54, 27);
        ctx.fill();
        ctx.strokeStyle = '#F6EFE4';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#FFF9F0';
        ctx.font = 'bold 24px monospace';
        ctx.fillText(w.mode, 410, 623);

        ctx.fillStyle = '#DA9413';
        ctx.beginPath();
        ctx.roundRect(544, 588, 236, 54, 27);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2C0616';
        ctx.font = 'bold 24px "Noto Sans Thai", monospace';
        ctx.fillText(trEnergy(w.energy).toUpperCase(), 662, 623);

        ctx.fillStyle = '#F6EFE4';
        ctx.font = '900 64px Georgia, serif';
        ctx.fillText(w.name + ' (' + w.mode + ')', 540, 734, 920);

        var gridItems = [
          { label: isTh ? 'เวลาที่ใช้' : 'TIME LOGGED', val: summaryData.timeStr, color: '#DA9413' },
          { label: isTh ? 'แคลอรีโดยประมาณ' : 'EST. CALORIES', val: summaryData.kcalStr, color: '#E4C29F' },
          { label: isTh ? 'ท่าที่ทำเสร็จ' : 'STATIONS DONE', val: summaryData.stationsStr, color: '#F6EFE4' },
          { label: isTh ? 'จำนวนรอบ / ช่วง' : 'ROUNDS / BLOCKS', val: summaryData.blocksStr, color: '#DA9413' }
        ];
        for (var g = 0; g < 4; g++) {
          var col = g % 2;
          var row = Math.floor(g / 2);
          var gx = 92 + col * 462;
          var gy = 800 + row * 196;
          ctx.fillStyle = '#750A0A';
          ctx.beginPath();
          ctx.roundRect(gx, gy, 434, 172, 28);
          ctx.fill();
          ctx.strokeStyle = 'rgba(246, 239, 228, 0.45)';
          ctx.lineWidth = 3;
          ctx.stroke();

          ctx.fillStyle = '#E4C29F';
          ctx.font = 'bold 22px "Noto Sans Thai", monospace';
          ctx.fillText(gridItems[g].label, gx + 217, gy + 58, 400);

          ctx.fillStyle = gridItems[g].color;
          ctx.font = 'bold 42px "Noto Sans Thai", monospace';
          ctx.fillText(gridItems[g].val, gx + 217, gy + 128, 400);
        }

        ctx.fillStyle = '#750A0A';
        ctx.beginPath();
        ctx.roundRect(92, 1216, 896, 168, 28);
        ctx.fill();
        ctx.strokeStyle = 'rgba(246, 239, 228, 0.35)';
        ctx.stroke();
        ctx.fillStyle = '#E4C29F';
        ctx.font = 'bold 22px "Noto Sans Thai", monospace';
        ctx.fillText(isTh ? 'ท่าออกกำลังกายที่ได้ทำ' : 'MOVEMENTS SERVED', 540, 1266);
        ctx.fillStyle = '#F6EFE4';
        ctx.font = '600 28px "Noto Sans Thai", sans-serif';
        ctx.fillText(summaryData.briefMoves, 540, 1326, 840);

        ctx.fillStyle = '#5D2806';
        ctx.beginPath();
        ctx.roundRect(92, 1412, 896, 188, 30);
        ctx.fill();
        ctx.strokeStyle = '#DA9413';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.fillStyle = '#DA9413';
        ctx.font = 'bold 24px "Noto Sans Thai", monospace';
        ctx.fillText(isTh ? '✦ ข้อความจากบาร์เทนเดอร์ ✦' : '✦ NOTE FROM THE BARTENDER ✦', 540, 1468);
        ctx.fillStyle = '#F6EFE4';
        ctx.font = 'italic 32px "Noto Sans Thai", Georgia, serif';
        ctx.fillText('"' + summaryData.compliment + '"', 540, 1538, 840);

        ctx.fillStyle = '#750A0A';
        ctx.beginPath();
        ctx.roundRect(92, 1628, 896, 108, 24);
        ctx.fill();
        ctx.strokeStyle = 'rgba(246, 239, 228, 0.4)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#DA9413';
        ctx.font = 'bold 23px monospace';
        ctx.fillText('My session is completed with Boogie & Burn :', 540, 1672);
        ctx.fillStyle = '#F6EFE4';
        ctx.font = 'bold 24px monospace';
        ctx.fillText('https://boogie-and-burn.netlify.app/', 540, 1712);

        ctx.fillStyle = '#E4C29F';
        ctx.font = 'bold 24px "Noto Sans Thai", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('BOOGIE & BURN', 92, 1814);
        ctx.textAlign = 'right';
        ctx.fillText(isTh ? 'ปิดบิลเซสชันแล้ว' : 'BAR TAB CLOSED', 988, 1814);
      }

      var url = '';
      try {
        url = canvas.toDataURL('image/png');
      } catch (memErr) {
        try { url = canvas.toDataURL('image/jpeg', 0.9); } catch (e2) {}
      }
      if (url) {
        state.storyDataUrl = url;
        state.storyBlob = dataUrlToBlob(url);
        var imgEl = document.getElementById('story-png-img');
        var wrapEl = document.getElementById('story-png-wrap');
        var domCard = document.getElementById('story-dom-card');
        if (imgEl && wrapEl && domCard) {
          imgEl.src = url;
          wrapEl.style.display = 'block';
          domCard.style.display = 'none';
        }
      }
    } catch (drawErr) {}
  }

  if (state.storyPhotoDataUrl) {
    var bgImg = new Image();
    bgImg.onload = function () {
      var scale = Math.max(1080 / bgImg.width, 1920 / bgImg.height);
      var dw = bgImg.width * scale;
      var dh = bgImg.height * scale;
      var dx = (1080 - dw) / 2;
      var dy = (1920 - dh) / 2;
      ctx.drawImage(bgImg, dx, dy, dw, dh);
      drawForegroundReceipt(true);
    };
    bgImg.onerror = function () {
      drawForegroundReceipt(false);
    };
    bgImg.src = state.storyPhotoDataUrl;
  } else {
    drawForegroundReceipt(false);
  }
}

function openReceiptModalForData(w, summaryData) {
  state._lastReceiptWorkout = w;
  state._lastSummaryData = summaryData;
  var rmBtn = document.getElementById('btn-remove-photo');
  if (rmBtn) rmBtn.style.display = state.storyPhotoDataUrl ? 'inline-block' : 'none';
  updatePhotoButtonsUI();
  document.getElementById('story-date-label').textContent = summaryData.dateStr;
  document.getElementById('story-glass-box').innerHTML = getGlassSVG(w.glass);
  document.getElementById('story-mode-pill').textContent = w.mode;
  document.getElementById('story-energy-pill').textContent = trEnergy(w.energy).toUpperCase();
  document.getElementById('story-title-label').textContent = w.name + ' (' + w.mode + ')';
  document.getElementById('story-metric-time').textContent = summaryData.timeStr;
  document.getElementById('story-metric-kcal').textContent = summaryData.kcalStr;
  document.getElementById('story-metric-stations').textContent = summaryData.stationsStr;
  document.getElementById('story-metric-blocks').textContent = summaryData.blocksStr;
  document.getElementById('story-movements-text').textContent = summaryData.briefMoves;
  document.getElementById('story-compliment-text').textContent = '“' + summaryData.compliment + '”';

  renderStoryReceiptCanvas(w, summaryData);
  document.getElementById('story-modal').style.display = 'block';
}

function applyNormalizedPhotoDataUrl(rawDataUrl, revokeUrlOnDone) {
  if (!rawDataUrl) return;
  function cleanupUrl() {
    if (revokeUrlOnDone) {
      try { URL.revokeObjectURL(rawDataUrl); } catch (e) {}
    }
  }
  function commitPhoto(finalUrl) {
    cleanupUrl();
    state.storyPhotoDataUrl = finalUrl;
    var rmBtn = document.getElementById('btn-remove-photo');
    if (rmBtn) rmBtn.style.display = 'inline-block';
    if (state._lastSummaryData) {
      renderStoryReceiptCanvas(state._lastReceiptWorkout || getActiveWorkout(), state._lastSummaryData);
    }
    showToast(state.lang === 'th' ? 'แนบรูปลงใบเสร็จเรียบร้อย!' : 'Photo attached to receipt!');
  }

  var img = new Image();
  img.onload = function () {
    try {
      var maxSide = 1440;
      var w = img.naturalWidth || img.width || 1080;
      var h = img.naturalHeight || img.height || 1080;
      var scale = Math.min(1, maxSide / Math.max(w, h));
      var cw = Math.max(1, Math.round(w * scale));
      var ch = Math.max(1, Math.round(h * scale));
      var c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      var cx = c.getContext('2d');
      if (cx) {
        cx.drawImage(img, 0, 0, cw, ch);
        commitPhoto(c.toDataURL('image/jpeg', 0.88));
        return;
      }
    } catch (e) {}
    commitPhoto(rawDataUrl);
  };
  img.onerror = function () {
    cleanupUrl();
    showToast(state.lang === 'th' ? 'ไม่สามารถอ่านไฟล์รูปนี้ได้ ลองเลือกรูปอื่นนะ' : 'Could not read that photo—please try another.');
  };
  img.src = rawDataUrl;
}

function isLikelyImageFile(file) {
  if (!file) return false;
  var t = file.type ? String(file.type).toLowerCase() : '';
  if (t.indexOf('image/') === 0) return true;
  var extOk = /\.(heic|heif|webp|avif|png|jpe?g|gif|bmp|tiff?|svg)$/i.test(file.name || '');
  // Some browsers report no type (or a generic one) for HEIC / camera files.
  return extOk && (!t || t === 'application/octet-stream');
}

function photoFormatLabel(file) {
  var m = ((file && file.name) || '').match(/\.([a-z0-9]+)$/i);
  if (m) return m[1].toUpperCase();
  var t = file && file.type ? String(file.type).split('/')[1] : '';
  return t ? t.toUpperCase() : 'IMAGE';
}

function drawableToWorkCanvas(src, w, h) {
  w = w || 1080;
  h = h || 1080;
  var k = Math.min(1, PHOTO_WORK_MAX / Math.max(w, h));
  var c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  var cx = c.getContext('2d');
  if (!cx) throw new Error('no canvas');
  cx.drawImage(src, 0, 0, c.width, c.height);
  return c;
}

// createImageBitmap first, then FileReader + Image. Rejects when the browser cannot decode the format.
function decodePhotoFile(file) {
  return new Promise(function (resolve, reject) {
    function viaImage() {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('read')); };
      reader.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          try {
            resolve(drawableToWorkCanvas(img, img.naturalWidth || img.width, img.naturalHeight || img.height));
          } catch (e) { reject(e); }
        };
        img.onerror = function () { reject(new Error('decode')); };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }
    if (typeof createImageBitmap === 'function') {
      createImageBitmap(file).then(function (bm) {
        try {
          var c = drawableToWorkCanvas(bm, bm.width, bm.height);
          if (typeof bm.close === 'function') bm.close();
          resolve(c);
        } catch (e) { viaImage(); }
      }).catch(viaImage);
    } else {
      viaImage();
    }
  });
}

function rotateCanvas90(src) {
  var c = document.createElement('canvas');
  c.width = src.height;
  c.height = src.width;
  var cx = c.getContext('2d');
  cx.translate(c.width, 0);
  cx.rotate(Math.PI / 2);
  cx.drawImage(src, 0, 0);
  return c;
}

function rotatedCopy(orig, rot) {
  var c = orig;
  for (var i = 0; i < (rot % 4); i++) c = rotateCanvas90(c);
  return c;
}

function cropScale(c) {
  return Math.max(c.FW / c.base.width, c.FH / c.base.height) * c.zoom;
}

function clampCropPan(c) {
  var sc = cropScale(c);
  var mx = Math.max(0, (c.base.width * sc - c.FW) / 2);
  var my = Math.max(0, (c.base.height * sc - c.FH) / 2);
  c.panX = Math.max(-mx, Math.min(mx, c.panX));
  c.panY = Math.max(-my, Math.min(my, c.panY));
}

// Image rectangle for a frame rendered outW px wide (frame is 9:16).
function cropLayout(c, outW) {
  var f = outW / c.FW;
  var sc = cropScale(c) * f;
  var dw = c.base.width * sc;
  var dh = c.base.height * sc;
  return { dx: (outW - dw) / 2 + c.panX * f, dy: (c.FH * f - dh) / 2 + c.panY * f, dw: dw, dh: dh };
}

function renderCropPreview() {
  var c = state._crop;
  var cv = document.getElementById('photo-crop-canvas');
  if (!c || !cv) return;
  var cx = cv.getContext('2d');
  if (cx) {
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.fillStyle = '#1A030D';
    cx.fillRect(0, 0, cv.width, cv.height);
    var L = cropLayout(c, c.FW);
    cx.drawImage(c.base, L.dx * c.dpr, L.dy * c.dpr, L.dw * c.dpr, L.dh * c.dpr);
  }
  var slider = document.getElementById('photo-crop-zoom');
  var label = document.getElementById('photo-crop-zoom-label');
  if (slider && Number(slider.value) !== c.zoom) slider.value = String(c.zoom);
  if (label) label.textContent = c.zoom.toFixed(1) + 'x';
}

function setCropZoom(z) {
  var c = state._crop;
  if (!c) return;
  z = Math.max(1, Math.min(3, z));
  var k = z / c.zoom;
  c.zoom = z;
  c.panX *= k;   // zoom about the frame centre keeps the same point under the centre
  c.panY *= k;
  clampCropPan(c);
  renderCropPreview();
}

function openPhotoCropModal(origCanvas, opts) {
  opts = opts || {};
  var modal = document.getElementById('photo-crop-modal');
  var cv = document.getElementById('photo-crop-canvas');
  if (!modal || !cv) return;
  var FW = Math.floor(Math.max(110, Math.min(220, window.innerWidth - 72, (window.innerHeight - 300) * 9 / 16)));
  var FH = Math.round(FW * 16 / 9);
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(FW * dpr);
  cv.height = Math.round(FH * dpr);
  cv.style.width = FW + 'px';
  cv.style.height = FH + 'px';
  var rot = (opts.rot || 0) % 4;
  state._crop = {
    orig: origCanvas,
    rot: rot,
    base: rotatedCopy(origCanvas, rot),
    zoom: Math.max(1, Math.min(3, opts.zoom || 1)),
    panX: (opts.pnx || 0) * FW,
    panY: (opts.pny || 0) * FW,
    FW: FW, FH: FH, dpr: dpr
  };
  clampCropPan(state._crop);
  modal.style.display = 'flex';
  renderCropPreview();
}

function closePhotoCropModal() {
  var modal = document.getElementById('photo-crop-modal');
  if (modal) modal.style.display = 'none';
  state._crop = null;
  lastHandledPhotoSig = '';
}

function applyPhotoCrop() {
  var c = state._crop;
  if (!c) return;
  var out = document.createElement('canvas');
  out.width = STORY_OUT_W;
  out.height = STORY_OUT_H;
  var cx = out.getContext('2d');
  if (!cx) { closePhotoCropModal(); return; }
  cx.fillStyle = '#1A030D';
  cx.fillRect(0, 0, out.width, out.height);
  var L = cropLayout(c, STORY_OUT_W);
  cx.imageSmoothingQuality = 'high';
  cx.drawImage(c.base, L.dx, L.dy, L.dw, L.dh);
  state.storyPhotoDataUrl = out.toDataURL('image/jpeg', 0.9);
  state._photoMeta = { orig: c.orig, rot: c.rot, zoom: c.zoom, pnx: c.panX / c.FW, pny: c.panY / c.FW };
  closePhotoCropModal();
  updatePhotoButtonsUI();
  if (state._lastSummaryData) {
    renderStoryReceiptCanvas(state._lastReceiptWorkout || getActiveWorkout(), state._lastSummaryData);
  }
  showToast((I18N[state.lang] || I18N.en).photo_applied);
}

function updatePhotoButtonsUI() {
  var has = !!state.storyPhotoDataUrl;
  var rm = document.getElementById('btn-remove-photo');
  var ed = document.getElementById('btn-edit-photo');
  if (rm) rm.style.display = has ? 'inline-block' : 'none';
  if (ed) ed.style.display = has ? 'inline-flex' : 'none';
}

function editStoryPhoto() {
  if (!state.storyPhotoDataUrl) return;
  var m = state._photoMeta;
  if (m && m.orig) {
    openPhotoCropModal(m.orig, { rot: m.rot, zoom: m.zoom, pnx: m.pnx, pny: m.pny });
    return;
  }
  var img = new Image();
  img.onload = function () {
    try {
      openPhotoCropModal(drawableToWorkCanvas(img, img.naturalWidth || img.width, img.naturalHeight || img.height), {});
    } catch (e) {}
  };
  img.src = state.storyPhotoDataUrl;
}

// Drag / pinch / wheel / slider wiring for the crop frame (called once at boot).
function initPhotoCropControls() {
  var cv = document.getElementById('photo-crop-canvas');
  var slider = document.getElementById('photo-crop-zoom');
  if (!cv || !slider) return;
  var pts = {};
  function ids() { return Object.keys(pts); }
  function dist() { var k = ids(); var a = pts[k[0]], b = pts[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y); }
  function mid() { var k = ids(); var a = pts[k[0]], b = pts[k[1]]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }

  cv.addEventListener('pointerdown', function (e) {
    if (!state._crop) return;
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    cv.style.cursor = 'grabbing';
  });
  cv.addEventListener('pointermove', function (e) {
    var c = state._crop;
    if (!c || !pts[e.pointerId]) return;
    e.preventDefault();
    if (ids().length === 1) {
      var prev = pts[e.pointerId];
      c.panX += e.clientX - prev.x;
      c.panY += e.clientY - prev.y;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      clampCropPan(c);
      renderCropPreview();
    } else {
      var d0 = dist(), m0 = mid();
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var d1 = dist(), m1 = mid();
      c.panX += m1.x - m0.x;
      c.panY += m1.y - m0.y;
      if (d0 > 0) setCropZoom(c.zoom * d1 / d0); else { clampCropPan(c); renderCropPreview(); }
    }
  });
  function endPtr(e) {
    delete pts[e.pointerId];
    if (!ids().length) cv.style.cursor = 'grab';
  }
  cv.addEventListener('pointerup', endPtr);
  cv.addEventListener('pointercancel', endPtr);
  cv.addEventListener('wheel', function (e) {
    if (!state._crop) return;
    e.preventDefault();
    setCropZoom(state._crop.zoom * Math.exp(-e.deltaY * 0.0015));
  }, { passive: false });
  slider.addEventListener('input', function () {
    setCropZoom(parseFloat(slider.value) || 1);
  });
}

var lastHandledPhotoSig = '';
function handlePhotoUpload(file) {
  if (!file) return;
  var sig = [file.name || '', file.size || 0, file.lastModified || 0].join(':');
  if (sig && sig === lastHandledPhotoSig && state._photoJustHandled) return;
  lastHandledPhotoSig = sig;
  state._photoJustHandled = true;
  setTimeout(function () { state._photoJustHandled = false; }, 1200);
  state.pendingPhotoSource = null;

  // Let the same photo be picked again (re-upload / re-crop) later.
  try { if (camInput) camInput.value = ''; } catch (e1) {}
  try { if (galInput) galInput.value = ''; } catch (e2) {}

  var dict = I18N[state.lang] || I18N.en;
  if (!isLikelyImageFile(file)) {
    showToast(dict.photo_not_image);
    return;
  }
  decodePhotoFile(file).then(function (workCanvas) {
    openPhotoCropModal(workCanvas, {});
  }).catch(function () {
    showToast(dict.photo_decode_fail.split('{fmt}').join(photoFormatLabel(file)));
  });
}

function wrapCanvasText(ctx, text, maxWidth) {
  var words = String(text || '').split(/\s+/);
  var lines = [];
  var line = '';
  for (var n = 0; n < words.length; n++) {
    var testLine = line ? (line + ' ' + words[n]) : words[n];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = words[n];
    } else {
      line = testLine;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawPersonaGlassIcon(ctx, cx, cy, glassType) {
  ctx.save();
  ctx.strokeStyle = '#F6EFE4';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (glassType === 'martini') {
    ctx.fillStyle = '#5D2806';
    ctx.beginPath();
    ctx.moveTo(cx - 72, cy - 42);
    ctx.lineTo(cx + 72, cy - 42);
    ctx.lineTo(cx, cy + 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#DA9413';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 46, cy - 22);
    ctx.lineTo(cx + 46, cy - 22);
    ctx.stroke();

    ctx.strokeStyle = '#F6EFE4';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 28);
    ctx.lineTo(cx, cy + 84);
    ctx.stroke();

    ctx.fillStyle = '#DA9413';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 86, 42, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (glassType === 'highball' || glassType === 'spritz') {
    ctx.fillStyle = glassType === 'spritz' ? '#A22A0F' : '#115F78';
    ctx.beginPath();
    ctx.rect(cx - 38, cy - 64, 76, 134);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#DA9413';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx + 28, cy - 86);
    ctx.lineTo(cx + 4, cy + 44);
    ctx.stroke();

    ctx.fillStyle = '#DA9413';
    ctx.strokeStyle = '#F6EFE4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 34, cy - 64, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#750A0A';
    ctx.beginPath();
    ctx.moveTo(cx - 74, cy - 38);
    ctx.lineTo(cx + 74, cy - 38);
    ctx.bezierCurveTo(cx + 74, cy + 16, cx + 38, cy + 32, cx, cy + 32);
    ctx.bezierCurveTo(cx - 38, cy + 32, cx - 74, cy + 16, cx - 74, cy - 38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#DA9413';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx + 38, cy - 42, 16, 0.25 * Math.PI, 1.45 * Math.PI);
    ctx.stroke();

    ctx.strokeStyle = '#F6EFE4';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 32);
    ctx.lineTo(cx, cy + 84);
    ctx.stroke();

    ctx.fillStyle = '#DA9413';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 86, 44, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function renderPersonaResultCanvas() {
  var profile = PERSONA_PROFILES[state.personaResultKey] || PERSONA_PROFILES.connoisseur;
  var matchedW = WORKOUTS[state.personaMatchedIdx] || WORKOUTS[0];
  var isTh = state.lang === 'th';

  function drawCard(personaImg) {
    var canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
      var bgHex = profile.bgHex || '#93220C';
      var accentHex = profile.accentHex || bgHex;
      var footerY = 1580;

      // 1. Solid persona-matched background
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, 1080, 1920);

      // 2. Full-bleed persona artwork (anchored above the cream footer so full character shows)
      if (personaImg && personaImg.naturalWidth > 0) {
        var drawW = 1080;
        var drawH = drawW * (personaImg.naturalHeight / personaImg.naturalWidth);
        var drawY = footerY - drawH + 20;
        ctx.drawImage(personaImg, 0, drawY, drawW, drawH);
      } else {
        drawPersonaGlassIcon(ctx, 540, 1020, profile.glass || 'coupe');
      }

      // Subtle top fade into solid bgHex so title & tagline stay razor-sharp
      var topFade = ctx.createLinearGradient(0, 0, 0, 560);
      topFade.addColorStop(0, bgHex);
      topFade.addColorStop(0.55, bgHex);
      topFade.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topFade;
      ctx.fillRect(0, 0, 1080, 560);

      // 3. Top 70s horizontal stripe ribbon (matching poster ref)
      var stripes = ['#6F7200', '#93220C', '#DA9413', '#115F78', '#8E1137', '#470B24'];
      var stripeH = 12;
      for (var s = 0; s < stripes.length; s++) {
        ctx.fillStyle = stripes[s];
        ctx.fillRect(0, s * stripeH, 1080, stripeH);
      }

      // 4. Single-language Title (strips parenthetical English duplicate)
      var rawTitle = isTh ? profile.thTitle : profile.enTitle;
      var cleanTitle = String(rawTitle || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#F6EFE4';
      ctx.font = isTh
        ? '900 84px "Noto Sans Thai", sans-serif'
        : '900 92px "Playfair Display", Georgia, serif';
      ctx.fillText(cleanTitle, 540, 215, 960);

      // 5. Single-language Tagline (wrapped cleanly)
      var rawTag = String(isTh ? profile.thTagline : profile.enTagline).replace(/[“”"]/g, '');
      ctx.fillStyle = '#F6EFE4';
      ctx.font = isTh
        ? '600 36px "Noto Sans Thai", sans-serif'
        : '500 38px "DM Sans", sans-serif';
      var tagLines = wrapCanvasText(ctx, rawTag, 880);
      for (var l = 0; l < tagLines.length && l < 3; l++) {
        ctx.fillText(tagLines[l], 540, 295 + l * 52);
      }

      // 6. Tilted Mustard Trait Pill (left side, single language)
      var traits = isTh ? profile.thTraits : profile.enTraits;
      var pillText = String((traits && traits[0]) || (isTh ? profile.thCode : profile.code)).toUpperCase();
      ctx.save();
      ctx.translate(255, 1345);
      ctx.rotate(-0.08);
      var pillW = 430, pillH = 104, pillR = 52;
      ctx.fillStyle = '#DA9413';
      ctx.beginPath();
      ctx.moveTo(-pillW / 2 + pillR, -pillH / 2);
      ctx.lineTo(pillW / 2 - pillR, -pillH / 2);
      ctx.arcTo(pillW / 2, -pillH / 2, pillW / 2, pillH / 2, pillR);
      ctx.arcTo(pillW / 2, pillH / 2, -pillW / 2, pillH / 2, pillR);
      ctx.lineTo(-pillW / 2 + pillR, pillH / 2);
      ctx.arcTo(-pillW / 2, pillH / 2, -pillW / 2, -pillH / 2, pillR);
      ctx.arcTo(-pillW / 2, -pillH / 2, pillW / 2, -pillH / 2, pillR);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#2C0616';
      ctx.font = isTh
        ? '900 34px "Noto Sans Thai", sans-serif'
        : '900 34px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pillText, 0, 2, pillW - 44);
      ctx.restore();
      ctx.textBaseline = 'alphabetic';

      // 7. Cream Footer Bar
      ctx.fillStyle = '#F6EFE4';
      ctx.fillRect(0, footerY, 1080, 1920 - footerY);

      // Footer Left: Stacked Boogie & Burn Wordmark + Single-language label
      ctx.textAlign = 'center';
      ctx.fillStyle = accentHex;
      ctx.font = '900 54px "Playfair Display", Georgia, serif';
      ctx.fillText('Boogie', 205, footerY + 115);
      ctx.fillText('& Burn', 205, footerY + 168);

      ctx.font = isTh
        ? '700 22px "Noto Sans Thai", sans-serif'
        : '700 20px "DM Sans", sans-serif';
      ctx.fillText(isTh ? 'แอปออกกำลังกาย' : 'WORKOUT APP', 205, footerY + 212);

      // Footer Right: Matched Pour + Moves Summary (single language)
      ctx.textAlign = 'left';
      ctx.fillStyle = accentHex;
      ctx.font = '900 52px "Playfair Display", Georgia, serif';
      ctx.fillText(matchedW.name + ' (' + matchedW.mode + ')', 375, footerY + 128, 650);

      var moveSummary = (matchedW.moves || []).slice(0, 4).map(function (m) {
        return trDynamicText(m);
      }).join(', ');
      ctx.fillStyle = '#2C0616';
      ctx.font = isTh
        ? '500 24px "Noto Sans Thai", sans-serif'
        : '500 26px "DM Sans", sans-serif';
      var moveLines = wrapCanvasText(ctx, moveSummary, 645);
      for (var ml = 0; ml < moveLines.length && ml < 2; ml++) {
        ctx.fillText(moveLines[ml], 375, footerY + 178 + ml * 36);
      }

      // Bottom URL bar
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(44, 6, 22, 0.55)';
      ctx.font = '700 20px "Space Mono", monospace';
      ctx.fillText('boogie-and-burn.netlify.app', 540, 1875);

      var dataUrl = canvas.toDataURL('image/png');
      state.personaDataUrl = dataUrl;
      state.personaBlob = dataUrlToBlob(dataUrl);
      var imgEl = document.getElementById('persona-png-img');
      var fbEl = document.getElementById('persona-fallback-card');
      if (imgEl && dataUrl && dataUrl.length > 100) {
        imgEl.src = dataUrl;
        imgEl.style.display = 'block';
        if (fbEl) fbEl.style.display = 'none';
      }
    } catch (err) {}
  }

 if (profile.imgPath) {
    var img = new Image();
    img.onload = function () { drawCard(img); };
    img.onerror = function () {
      console.error('Persona image failed to load:', profile.imgPath);
      drawCard(null);
    };
    img.src = profile.imgPath;
  } else {
    console.warn('No imgPath found for:', state.personaResultKey, profile);
    drawCard(null);
  }
}

function getCurrentShareContextData() {
  var ctx = state.lastShareContext || 'story';
  var isTh = state.lang === 'th';
  if (ctx === 'persona') {
    var prof = PERSONA_PROFILES[state.personaResultKey] || PERSONA_PROFILES.dynamo;
    return {
      context: 'persona',
      title: isTh ? 'การ์ดบุคลิก Boogie & Burn' : 'Boogie & Burn Persona Card',
      filename: 'boogie-and-burn-persona.png',
      dataUrl: state.personaDataUrl || '',
      blob: state.personaBlob || dataUrlToBlob(state.personaDataUrl || ''),
      caption: 'My Boogie & Burn Lounge Persona is ' + prof.enTitle + '! Discover yours at https://boogie-and-burn.netlify.app/'
    };
  }
  if (ctx === 'dashboard') {
    return {
      context: 'dashboard',
      title: isTh ? 'แดชบอร์ด Boogie & Burn' : 'Boogie & Burn Dashboard Snapshot',
      filename: 'boogie-and-burn-dashboard.png',
      dataUrl: state.dashboardDataUrl || '',
      blob: state.dashboardBlob || dataUrlToBlob(state.dashboardDataUrl || ''),
      caption: 'My monthly Boogie & Burn progress : https://boogie-and-burn.netlify.app/'
    };
  }
  return {
    context: 'story',
    title: isTh ? 'ใบเสร็จเซสชัน Boogie & Burn' : 'Boogie & Burn Story Receipt',
    filename: 'boogie-and-burn-receipt.png',
    dataUrl: state.storyDataUrl || '',
    blob: state.storyBlob || dataUrlToBlob(state.storyDataUrl || ''),
    caption: 'My session is completed with Boogie & Burn : https://boogie-and-burn.netlify.app/'
  };
}

function openSaveImageOverlay(dataUrl, titleText) {
  var modal = document.getElementById('save-image-modal');
  var img = document.getElementById('save-image-preview');
  var titleEl = document.getElementById('save-image-title');
  if (img && dataUrl) img.src = dataUrl;
  if (titleEl && titleText) titleEl.textContent = titleText;
  if (modal) modal.style.display = 'flex';
}

function downloadPngSafely(info) {
  var blob = info.blob || dataUrlToBlob(info.dataUrl);
  if (!blob && !info.dataUrl) return;
  if (!blob && info.dataUrl) blob = dataUrlToBlob(info.dataUrl);

  if (isMobileOrWebViewBrowser()) {
    try {
      if (blob && navigator.share && typeof navigator.canShare === 'function') {
        var file = new File([blob], info.filename || 'boogie-and-burn.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file] }).then(function () {
            showToast(state.lang === 'th' ? 'พร้อมบันทึกรูปภาพแล้ว!' : 'Ready to save image!');
          }).catch(function (err) {
            if (err && err.name === 'AbortError') return;
            openSaveImageOverlay(info.dataUrl, info.title);
          });
          return;
        }
      }
    } catch (e) {}
    openSaveImageOverlay(info.dataUrl, info.title);
    return;
  }

  try {
    var objectUrl = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = objectUrl;
    link.download = info.filename || 'boogie-and-burn.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(objectUrl); }, 2500);
    showToast(state.lang === 'th' ? 'บันทึกรูป PNG เรียบร้อย!' : 'PNG saved!');
  } catch (err) {
    openSaveImageOverlay(info.dataUrl, info.title);
  }
}

function sharePngCard(info) {
  var blob = info.blob || dataUrlToBlob(info.dataUrl);
  var openFallback = function () {
    var fb = document.getElementById('share-fallback-modal');
    if (fb) fb.style.display = 'flex';
  };

  if (blob && navigator.share && typeof navigator.canShare === 'function') {
    try {
      var file = new File([blob], info.filename || 'boogie-and-burn.png', { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          openFallback();
        });
        return;
      }
    } catch (e) {}
  }
  openFallback();
}

function crc16CCITT(str) {
  var crc = 0xFFFF;
  for (var i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (var j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
      } else {
        crc = (crc << 1) & 0xFFFF;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function buildThaiPromptPayWalletPayload(walletId15, amountThb) {
  var tag29 = '0016A000000677010111' + '0315' + walletId15;
  var poiMethod = amountThb > 0 ? '010212' : '010211';
  var amountTag = '';
  if (amountThb > 0) {
    var amtStr = Number(amountThb).toFixed(2);
    amountTag = '54' + String(amtStr.length).padStart(2, '0') + amtStr;
  }
  var base =
    '000201' +
    poiMethod +
    '29' + String(tag29.length).padStart(2, '0') + tag29 +
    '5303764' +
    amountTag +
    '5802TH' +
    '6304';
  return base + crc16CCITT(base);
}

var lastRenderedTipAmount = null;
function renderKbankPromptPayQR(force) {
  var box = document.getElementById('promptpay-qr-box');
  if (!box) return;

  var amtBadge = document.getElementById('tip-amount-badge');
  var tierBtns = document.querySelectorAll('.tip-tier-btn');
  var isTh = state.lang === 'th';

  for (var i = 0; i < tierBtns.length; i++) {
    var b = tierBtns[i];
    var amt = parseInt(b.getAttribute('data-amount') || '0', 10);
    var meta = TIP_TIERS[amt] || TIP_TIERS[0];
    var span = b.querySelector('span');
    if (span) span.textContent = isTh ? meta.th : meta.en;

    if (amt === state.tipAmount) {
      b.className = 'tip-tier-btn px-2.5 py-1.5 rounded-xl font-mono text-[10px] font-bold bg-[#113F67] text-white border border-[#113F67] retro-btn';
    } else {
      b.className = 'tip-tier-btn px-2.5 py-1.5 rounded-xl font-mono text-[10px] font-bold bg-gray-100 text-gray-800 border border-gray-300 retro-btn hover:border-[#113F67]';
    }
  }

  if (amtBadge) {
    var curMeta = TIP_TIERS[state.tipAmount] || TIP_TIERS[0];
    amtBadge.textContent = isTh ? curMeta.badgeTh : curMeta.badgeEn;
  }

  if (!force && lastRenderedTipAmount === state.tipAmount) return;
  lastRenderedTipAmount = state.tipAmount;

  var payload = buildThaiPromptPayWalletPayload('004999220441892', state.tipAmount);
  box.innerHTML = '';
  if (typeof QRCode !== 'undefined') {
    new QRCode(box, {
      text: payload,
      width: 168,
      height: 168,
      colorDark: '#000000',
      colorLight: '#FFFFFF',
      correctLevel: QRCode.CorrectLevel.M
    });
  } else {
    box.innerHTML = '<img src="https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=' + encodeURIComponent(payload) + '" alt="KBank QR" class="w-full h-full object-contain" />';
  }
}
