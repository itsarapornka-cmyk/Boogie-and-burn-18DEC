/* Boogie & Burn — js/share.js
 * Receipt / dashboard / persona PNG snapshots, photo crop, share-sheet + save-image helpers,
 * Apple Health (Shortcuts) hand-off, pour share links, PromptPay QR. Depends on: config.js, state.js. */

/* ---- Disco-cocktail canvas backdrop + glass panels ----
   Preloaded so both renderers stay synchronous. Same-origin path keeps the canvas untainted. */
var discoBg = new Image();
var discoBlur = null;
discoBg.onload = function () {
  // Cheap blur by downscaling twice (ctx.filter is unreliable on iOS Safari).
  var mid = document.createElement('canvas');
  mid.width = 270; mid.height = 480;
  drawDiscoCover(mid.getContext('2d'), 270, 480);
  discoBlur = document.createElement('canvas');
  discoBlur.width = 90; discoBlur.height = 160;
  discoBlur.getContext('2d').drawImage(mid, 0, 0, 90, 160);
};
discoBg.src = './assets/bg-disco-cocktail.jpeg';

function drawDiscoCover(ctx, w, h) {
  var scale = Math.max(w / discoBg.width, h / discoBg.height);
  var dw = discoBg.width * scale, dh = discoBg.height * scale;
  ctx.drawImage(discoBg, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

function drawDiscoBackdrop(ctx) {
  if (!discoBlur) return; // keeps whatever solid background is already drawn
  drawDiscoCover(ctx, 1080, 1920);
  var scrim = ctx.createLinearGradient(0, 0, 0, 1920);
  scrim.addColorStop(0, 'rgba(71, 11, 36, 0.66)');
  scrim.addColorStop(0.5, 'rgba(44, 6, 22, 0.56)');
  scrim.addColorStop(1, 'rgba(28, 4, 14, 0.74)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, 1080, 1920);
}

/* Backing plate with a warm hairline, drawn behind loose text. */
function discoPlate(ctx, x, y, w, h, r) {
  ctx.save();
  discoGlass(ctx, x, y, w, h, r || 22, 'rgba(28, 4, 14, 0.68)');
  ctx.strokeStyle = 'rgba(218, 148, 19, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/* Fills a frosted panel and leaves its path current, so the caller can stroke() it. */
function discoGlass(ctx, x, y, w, h, r, solid) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  if (discoBlur) {
    ctx.drawImage(discoBlur, 0, 0, 1080, 1920);
    ctx.fillStyle = 'rgba(28, 4, 14, 0.68)';
  } else {
    ctx.fillStyle = solid;
  }
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

/* Optional profile photo for the dashboard card. Memory only: cleared on reload. */
var dashAvatar = null;

function cardText(ctx, text, x, y, font, color, maxW) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center';
  ctx.fillText(text, x, y, maxW);
}
function cardLines(ctx, text, x, y, font, color, maxW, lh, max) {
  ctx.font = font;
  var lines = wrapCanvasText(ctx, String(text), maxW);
  for (var i = 0; i < lines.length && i < max; i++) cardText(ctx, lines[i], x, y + i * lh, font, color, maxW);
}
function cardRibbon(ctx) {
  var p = ['#750A0A', '#A22A0F', '#808000', '#470B24', '#DA9413', '#115F78', '#8E1137', '#5D2806'];
  for (var i = 0; i < p.length; i++) { ctx.fillStyle = p[i]; ctx.fillRect(i * 135, 0, 136, 22); }
}
function cardCircle(ctx, cx, cy, r, photo) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#750A0A'; ctx.fill();
  if (photo) {
    ctx.clip();
    var k = Math.max(2 * r / photo.width, 2 * r / photo.height);
    ctx.drawImage(photo, cx - photo.width * k / 2, cy - photo.height * k / 2, photo.width * k, photo.height * k);
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#DA9413'; ctx.lineWidth = 6; ctx.stroke();
}

(function initDashAvatar() {
  var input = document.getElementById('dash-avatar-input');
  var clear = document.getElementById('dash-avatar-clear');
  if (!input || !clear) return;
  function set(img) {
    dashAvatar = img;
    clear.hidden = !img;
    renderDashboardSnapshotCanvas(); // refresh the cached PNG used by Share / Save
  }
  input.addEventListener('change', function () {
    var file = input.files && input.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () { set(img); };
      img.src = reader.result; // data URL: never taints the canvas
    };
    reader.readAsDataURL(file);
    input.value = '';
  });
  clear.addEventListener('click', function () { set(null); });
})();

/* ---- Layered card pieces (hero, ruler, gradient tiles, chips) ---- */
var CARD_SANS = '"DM Sans", "Noto Sans Thai", sans-serif';
function cardPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function cardShell(ctx) {
  ctx.fillStyle = '#1A030D'; ctx.fillRect(0, 0, 1080, 1920);
  drawDiscoBackdrop(ctx);
  ctx.fillStyle = 'rgba(26, 3, 13, 0.55)'; ctx.fillRect(0, 0, 1080, 1920);
  cardRibbon(ctx);
}
function cardHero(ctx) {
  ctx.save();
  cardPath(ctx, 40, 44, 1000, 1060, 72); ctx.clip();
  ctx.fillStyle = '#470B24'; ctx.fillRect(0, 0, 1080, 1920);
  if (discoBlur) drawDiscoCover(ctx, 1080, 1180);
  var glow = ctx.createRadialGradient(540, 520, 80, 540, 520, 640);
  glow.addColorStop(0, 'rgba(26, 3, 13, 0.86)'); glow.addColorStop(0.6, 'rgba(44, 6, 22, 0.66)'); glow.addColorStop(1, 'rgba(71, 11, 36, 0.25)');
  ctx.fillStyle = glow; ctx.fillRect(40, 44, 1000, 1060);
  var fade = ctx.createLinearGradient(0, 760, 0, 1104);
  fade.addColorStop(0, 'rgba(44, 6, 22, 0)'); fade.addColorStop(1, 'rgba(44, 6, 22, 0.96)');
  ctx.fillStyle = fade; ctx.fillRect(40, 760, 1000, 344);
  ctx.restore();
}
function cardRuler(ctx) {
  ctx.save();
  ctx.lineWidth = 3;
  for (var i = -22; i <= 22; i++) {
    var h = i === 0 ? 120 : (i % 7 === 0 ? 88 : 44);
    ctx.strokeStyle = 'rgba(228, 194, 159, ' + (i === 0 ? 1 : 0.7 - Math.abs(i) / 40) + ')';
    ctx.beginPath(); ctx.moveTo(540 + i * 20, 1050); ctx.lineTo(540 + i * 20, 1050 - h); ctx.stroke();
  }
  ctx.restore();
}
function cardPill(ctx, text) {
  cardPath(ctx, 290, 852, 500, 78, 39);
  ctx.fillStyle = 'rgba(44, 6, 22, 0.9)'; ctx.fill();
  ctx.strokeStyle = '#DA9413'; ctx.lineWidth = 3; ctx.stroke();
  cardText(ctx, text, 540, 903, 'bold 34px ' + CARD_SANS, '#F6EFE4', 450);
}
function cardTile(ctx, x, y, w, h, from, to) {
  var g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, from); g.addColorStop(1, to);
  cardPath(ctx, x, y, w, h, 56); ctx.fillStyle = g; ctx.fill();
}
function cardLeft(ctx, text, x, y, font, color, maxW) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'left';
  ctx.fillText(text, x, y, maxW);
}
function cardLeftLines(ctx, text, x, y, font, color, maxW, lh, max) {
  ctx.font = font;
  var lines = wrapCanvasText(ctx, String(text), maxW);
  for (var i = 0; i < lines.length && i < max; i++) cardLeft(ctx, lines[i], x, y + i * lh, font, color, maxW);
}
function cardDot(ctx, cx, cy, glyph, fill, color) {
  ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
  cardText(ctx, glyph, cx, cy + 13, 'bold 36px sans-serif', color);
}
function cardChip(ctx, x, y, text) {
  cardPath(ctx, x, y - 8, 400, 84, 42); ctx.fillStyle = '#F6EFE4'; ctx.fill();
  var font = 'bold 27px ' + CARD_SANS;
  ctx.font = font;
  if (ctx.measureText(text).width <= 360) {
    cardText(ctx, text, x + 200, y + 44, font, '#2C0616', 360);
    return;
  }
  font = 'bold 22px ' + CARD_SANS;
  ctx.font = font;
  var lines = wrapCanvasText(ctx, String(text), 360).slice(0, 2);
  var top = lines.length === 1 ? y + 42 : y + 28;
  for (var i = 0; i < lines.length; i++) cardText(ctx, lines[i], x + 200, top + i * 30, font, '#2C0616', 360);
}
function cardBadge(ctx, glyph, photo, icon) {
  cardCircle(ctx, 140, 144, 66, photo);
  if (icon) {
    ctx.save(); ctx.translate(140, 140); ctx.scale(0.58, 0.58);
    drawPersonaGlassIcon(ctx, 0, 0, 'coupe'); ctx.restore();
  }
  if (glyph) cardDot(ctx, 940, 144, glyph, 'rgba(26, 3, 13, 0.75)', '#F6EFE4');
}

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
    cardShell(ctx);
    cardHero(ctx);
    cardBadge(ctx, '', dashAvatar, !dashAvatar);
    cardText(ctx, periodHeader, 540, 156, 'bold 26px ' + CARD_SANS, '#E4C29F', 580);
    cardLines(ctx, isTh ? 'แดชบอร์ดสุขภาพประจำเดือน' : 'Personal Lounge Dashboard', 540, 300, 'bold 60px ' + CARD_SANS, '#F6EFE4', 700, 72, 2);
    cardText(ctx, String(mCount), 540, 670, 'bold 300px ' + CARD_SANS, '#F6EFE4', 900);
    cardText(ctx, isTh ? 'เซสชันที่เล่นเดือนนี้' : 'SESSIONS THIS MONTH', 540, 760, 'bold 30px ' + CARD_SANS, '#DA9413', 880);
    cardRuler(ctx);
    cardPill(ctx, isTh ? (mMins + ' นาที • ' + activeDays + ' วันที่ฝึก') : (mMins + ' active mins • ' + activeDays + ' days'));
    cardText(ctx, 'BOOGIE & BURN  •  MONTHLY REPORT', 540, 1086, 'bold 22px ' + CARD_SANS, '#E4C29F', 880);

    cardTile(ctx, 70, 1124, 940, 320, '#2C0616', '#5D2806');
    cardLeft(ctx, isTh ? 'ธีมหลักของการออกกำลังกายเดือนนี้' : 'MAIN THEME OF MONTHLY WORKOUT', 120, 1186, 'bold 24px ' + CARD_SANS, '#DA9413', 840);
    cardLeftLines(ctx, themeInfo.title, 120, 1256, 'bold 52px ' + CARD_SANS, '#F6EFE4', 780, 60, 2);
    cardLeftLines(ctx, themeInfo.sub, 120, 1368, '500 26px ' + CARD_SANS, '#E4C29F', 740, 36, 2);

    cardTile(ctx, 70, 1464, 460, 330, '#DA9413', '#750A0A');
    cardTile(ctx, 550, 1464, 460, 330, '#8E1137', '#2C0616');
    cardLeft(ctx, isTh ? 'แคลอรีที่เผาผลาญ' : 'CALORIES BURNED', 110, 1532, 'bold 28px ' + CARD_SANS, '#FFF9F0', 390);
    cardLeft(ctx, mKcal.toLocaleString(), 110, 1650, 'bold 100px ' + CARD_SANS, '#FFF9F0', 390);
    cardChip(ctx, 100, 1700, isTh ? ('เฉลี่ย ~' + avgKcal + ' kcal / ครั้ง') : ('~' + avgKcal + ' kcal / session'));
    cardLeftLines(ctx, isTh ? ('สรุปบันทึกประจำวัน (' + loggedDaysCount + ' วันที่บันทึก)') : ('MONTHLY DAILY LOG PULSE (' + loggedDaysCount + ' DAYS LOGGED)'), 590, 1528, 'bold 23px ' + CARD_SANS, '#FFF9F0', 390, 32, 2);
    cardLeftLines(ctx, topActsLine, 590, 1604, '500 26px ' + CARD_SANS, '#F6EFE4', 390, 36, 2);
    cardChip(ctx, 580, 1700, topMoodPrefix + topMoodLabel);

    cardText(ctx, 'Track yours at https://boogie-and-burn.netlify.app/', 540, 1842, 'bold 26px ' + CARD_SANS, '#F6EFE4', 940);
    cardText(ctx, 'BOOGIE   &   BURN     •     70s   COCKTAIL   FITNESS   LOUNGE', 540, 1890, 'bold 20px ' + CARD_SANS, '#E4C29F', 940);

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
    clearPlanContext();
    switchView('lounge');
    renderActiveWorkoutCard(true);
  } else if (final) {
    state.pendingPour = ''; // unknown id: stay on the welcome screen
  }
}

/* ---- Photo receipt pieces: translucent versions of the dashboard cards, so the photo stays visible ---- */
var CARD_SERIF = '"Playfair Display", "Noto Sans Thai", Georgia, serif';
var CARD_MONO = '"Space Mono", "Noto Sans Thai", monospace';

// Word wrap that also breaks Thai (no spaces between words); overflow ends in an ellipsis.
function photoWrap(ctx, text, maxW, max) {
  text = String(text || '');
  var parts = window.Intl && Intl.Segmenter
    ? Array.from(new Intl.Segmenter(state.lang, { granularity: 'word' }).segment(text), function (s) { return s.segment; })
    : text.split(/(\s+)/);
  var lines = [], line = '';
  for (var i = 0; i < parts.length; i++) {
    if (line.trim() && ctx.measureText((line + parts[i]).trim()).width > maxW) {
      lines.push(line.trim());
      line = parts[i];
    } else {
      line += parts[i];
    }
  }
  if (line.trim()) lines.push(line.trim());
  if (lines.length > max) {
    lines.length = max;
    var last = lines[max - 1];
    while (last && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
    lines[max - 1] = last + '…';
  }
  return lines;
}

function photoGlass(ctx, x, y, w, h, r, alpha) {
  cardPath(ctx, x, y, w, h, r);
  ctx.fillStyle = 'rgba(28, 4, 14, ' + (alpha || 0.66) + ')'; ctx.fill();
  ctx.strokeStyle = 'rgba(218, 148, 19, 0.35)'; ctx.lineWidth = 2; ctx.stroke();
}

/* ---- Thai copy for the photo receipt. Display only: summaryData is never changed. ---- */
function receiptText(key, fallback) {
  var th = (typeof I18N !== 'undefined' && I18N.th) || {};
  return th[key] || fallback;
}

function receiptComplimentTh(summaryData) {
  if (summaryData.complimentTh) return summaryData.complimentTh;
  var text = String(summaryData.compliment || '');
  var pool = typeof BARTENDER_COMPLIMENTS !== 'undefined' ? BARTENDER_COMPLIMENTS : null;
  if (!pool || /[\u0E00-\u0E7F]/.test(text)) return text;
  var norm = function (t) { return String(t).toLowerCase().replace(/[^a-z]+/g, ''); };
  var i = pool.en.map(norm).indexOf(norm(text));
  // A line that is not in the pool gets a stable Thai line from it instead of staying English.
  if (i < 0) i = norm(text).length % pool.th.length;
  return pool.th[i] || text;
}

/* workout.js already runs briefMoves through trDynamicText (sometimes twice over one name),
   so restore the English names first and translate once from there. */
function receiptMovesEn(text) {
  var out = String(text || ''), before;
  do {
    before = out;
    out = out.split('ดึงดัมเบล (DB Rows)').join('DB Rows'); // extra rule inside trDynamicText
    TH_MOVE_REPLACEMENTS.forEach(function (pair) { out = out.split(pair[1]).join(pair[0]); });
  } while (out !== before);
  return out;
}

/* Thai move names without the "(English)" suffix, so the card fits. One pass, longest names first,
   so a shorter name can never match again inside an already translated one. */
function receiptMovesTh(text) {
  if (typeof TH_MOVE_REPLACEMENTS === 'undefined') return String(text || '');
  return receiptMovesEn(text).split(' • ').map(function (move) {
    var out = move, found = [];
    TH_MOVE_REPLACEMENTS.forEach(function (pair) {
      var re = new RegExp('(^|[^A-Za-z])' + pair[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z])', 'gi');
      out = out.replace(re, function (m, lead) {
        var suffix = pair[1].lastIndexOf(' (');
        found.push(suffix > 0 ? pair[1].slice(0, suffix) : pair[1]);
        return lead + '\u0001' + (found.length - 1) + '\u0001';
      });
    });
    out = typeof trDynamicText === 'function' ? trDynamicText(out) : out;
    return out.replace(/\u0001(\d+)\u0001/g, function (m, n) { return found[n]; });
  }).join(' • ');
}

function receiptUnitsTh(text) {
  var out = String(text == null ? '' : text);
  [
    [/(\d+(?:\.\d+)?)\s*work\s*min(?:ute)?s?\b/gi, 'receipt_work_mins', '{n} นาทีที่ลุย'],
    [/(\d+(?:\s*\/\s*\d+)?)\s*rounds?\b/gi, 'receipt_rounds', '{n} รอบ'],
    [/(\d+(?:\s*\/\s*\d+)?)\s*blocks?\b/gi, 'receipt_blocks', '{n} บล็อก'],
    [/(\d+)\s*brackets?\b/gi, 'receipt_brackets', '{n} ช่วง'],
    [/(\d+(?:\.\d+)?)\s*min(?:ute)?s?\b/gi, 'receipt_mins', '{n} นาที']
  ].forEach(function (u) {
    out = out.replace(u[0], function (m, n) { return receiptText(u[1], u[2]).replace('{n}', n); });
  });
  return out.replace(/full pour/gi, receiptText('receipt_full_pour', 'ครบแก้ว'));
}

function receiptCopy(summaryData) {
  if (state.lang !== 'th') {
    return {
      stations: summaryData.stationsStr,
      blocks: summaryData.blocksStr,
      moves: summaryData.briefMoves,
      compliment: summaryData.compliment,
      footer: 'My session is completed with Boogie & Burn :',
      tagline: 'BOOGIE   &   BURN     •     70s   COCKTAIL   FITNESS   LOUNGE'
    };
  }
  return {
    stations: receiptUnitsTh(summaryData.stationsStr),
    blocks: receiptUnitsTh(summaryData.blocksStr),
    moves: receiptMovesTh(summaryData.briefMoves),
    compliment: receiptComplimentTh(summaryData),
    footer: receiptText('receipt_footer_prefix', 'ฉันออกกำลังกายครบเซสชันกับ Boogie & Burn :'),
    tagline: receiptText('receipt_footer_tagline', 'BOOGIE & BURN  •  เลานจ์ค็อกเทลฟิตเนสสไตล์ยุค 70')
  };
}

function drawPhotoReceipt(ctx, w, summaryData) {
  var isTh = state.lang === 'th';
  var copy = receiptCopy(summaryData);
  ctx.save();
  ctx.textBaseline = 'alphabetic';

  // Title is measured first: a second line pushes the chips (and scrim) up.
  ctx.font = '900 60px ' + CARD_SERIF;
  var title = photoWrap(ctx, w.name + ' (' + w.mode + ')', 952, 2);
  var titleY = 1132 - (title.length - 1) * 68;
  var chipY = titleY - 124;

  // Bottom scrim only; everything above it is the photo as uploaded.
  var top = chipY - 100;
  var scrim = ctx.createLinearGradient(0, top, 0, 1920);
  scrim.addColorStop(0, 'rgba(26, 3, 13, 0)');
  scrim.addColorStop(0.3, 'rgba(26, 3, 13, 0.42)');
  scrim.addColorStop(1, 'rgba(26, 3, 13, 0.9)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, top, 1080, 1920 - top);

  // Top bar: colour ribbon, slim header pill, date.
  cardRibbon(ctx);
  photoGlass(ctx, 56, 44, 968, 68, 34, 0.84);
  cardLeft(ctx, isTh ? 'BOOGIE & BURN • ปิดบิลเซสชันแล้ว' : 'BOOGIE & BURN • BAR TAB CLOSED', 90, 87, 'bold 22px ' + CARD_MONO, '#DA9413', 610);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#E4C29F';
  ctx.fillText(summaryData.dateStr, 990, 87, 270);

  // Format / vibe pills, sized to their text.
  var chipX = 56;
  [[w.mode, '#8E1137', '#FFF9F0'], [trEnergy(w.energy).toUpperCase(), '#DA9413', '#2C0616']].forEach(function (chip) {
    ctx.font = 'bold 22px ' + CARD_MONO;
    var cw = Math.ceil(ctx.measureText(chip[0]).width) + 48;
    cardPath(ctx, chipX, chipY, cw, 46, 23);
    ctx.fillStyle = chip[1]; ctx.fill();
    cardText(ctx, chip[0], chipX + cw / 2, chipY + 31, 'bold 22px ' + CARD_MONO, chip[2]);
    chipX += cw + 14;
  });

  ctx.save();
  ctx.shadowColor = 'rgba(26, 3, 13, 0.9)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 3;
  title.forEach(function (l, i) {
    cardLeft(ctx, l, 56, titleY + i * 68, '900 60px ' + CARD_SERIF, '#F6EFE4', 968);
  });
  ctx.restore();

  // Stat tiles, 2 x 2: [label, value, gradient from, gradient to]
  [
    [isTh ? 'เวลาที่ใช้' : 'TIME LOGGED', summaryData.timeStr, 'rgba(218, 148, 19, 0.90)', 'rgba(117, 10, 10, 0.90)'],
    [isTh ? 'แคลอรีโดยประมาณ' : 'EST. CALORIES', summaryData.kcalStr, 'rgba(142, 17, 55, 0.90)', 'rgba(44, 6, 22, 0.90)'],
    [isTh ? 'ท่าที่ทำเสร็จ' : 'STATIONS', copy.stations, 'rgba(44, 6, 22, 0.86)', 'rgba(93, 40, 6, 0.86)'],
    [isTh ? 'จำนวนรอบ / ช่วง' : 'ROUNDS / BLOCKS', copy.blocks, 'rgba(44, 6, 22, 0.86)', 'rgba(93, 40, 6, 0.86)']
  ].forEach(function (m, i) {
    var x = 56 + (i % 2) * 492, y = 1164 + Math.floor(i / 2) * 152;
    cardTile(ctx, x, y, 476, 136, m[2], m[3]);
    ctx.strokeStyle = 'rgba(246, 239, 228, 0.18)'; ctx.lineWidth = 2; ctx.stroke();
    cardLeft(ctx, m[0], x + 40, y + 46, 'bold 20px ' + CARD_MONO, '#FFF9F0', 396);
    cardLeft(ctx, m[1], x + 40, y + 106, 'bold 50px ' + CARD_SANS, '#FFF9F0', 396);
  });

  // Movements and bartender's note on dark glass.
  // Thai may use a third, tighter line so longer copy is not cut; English keeps its two lines.
  var maxLines = isTh ? 3 : 2, minSize = isTh ? 20 : 22;
  function textCard(y, label, body, style) {
    photoGlass(ctx, 56, y, 968, 144, 44);
    cardLeft(ctx, label, 100, y + 42, 'bold 20px ' + CARD_MONO, '#DA9413', 880);
    var size = 27, lines;
    do {
      ctx.font = style + ' ' + size + 'px ' + CARD_SANS;
      lines = photoWrap(ctx, body, 880, maxLines + 1);
    } while (lines.length > maxLines && --size >= minSize);
    lines = photoWrap(ctx, body, 880, maxLines);
    var three = lines.length === 3;
    var first = lines.length === 1 ? y + 101 : y + (three ? 74 : 84);
    lines.forEach(function (l, i) {
      cardLeft(ctx, l, 100, first + i * (three ? 30 : 38), ctx.font, '#F6EFE4', 880);
    });
  }
  textCard(1468, isTh ? 'ท่าออกกำลังกายที่ได้ทำ' : 'MOVEMENTS SERVED', copy.moves, '500');
  textCard(1628, isTh ? '✦ ข้อความจากบาร์เทนเดอร์ ✦' : '✦ NOTE FROM THE BARTENDER ✦', '“' + copy.compliment + '”', 'italic');

  // Footer, as on the dashboard card.
  cardText(ctx, copy.footer, 540, 1812, 'bold 22px ' + CARD_SANS, '#DA9413', 940);
  cardText(ctx, 'https://boogie-and-burn.netlify.app/', 540, 1848, 'bold 26px ' + CARD_SANS, '#F6EFE4', 940);
  cardText(ctx, copy.tagline, 540, 1892, 'bold 20px ' + CARD_SANS, '#E4C29F', 940);
  ctx.restore();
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
      if (hasPhoto) {
        drawPhotoReceipt(ctx, w, summaryData);
      } else {
        cardShell(ctx);
        cardHero(ctx);
        cardBadge(ctx, '✓', null, true);
        cardText(ctx, isTh ? 'ปิดบิลเซสชันแล้ว' : 'BAR TAB CLOSED', 540, 138, 'bold 28px ' + CARD_SANS, '#DA9413', 580);
        cardText(ctx, summaryData.dateStr, 540, 178, 'bold 24px ' + CARD_SANS, '#E4C29F', 580);
        ctx.font = 'bold 60px ' + CARD_SANS;
        var nameRows = Math.min(wrapCanvasText(ctx, w.name + ' (' + w.mode + ')', 760).length, 2);
        discoPlate(ctx, 140, 230, 800, nameRows * 72 + 30, 36);
        cardLines(ctx, w.name + ' (' + w.mode + ')', 540, 300, 'bold 60px ' + CARD_SANS, '#F6EFE4', 760, 72, 2);
        cardText(ctx, summaryData.timeStr, 540, 660, 'bold 260px ' + CARD_SANS, '#F6EFE4', 900);
        cardText(ctx, isTh ? 'เวลาที่ใช้' : 'TIME LOGGED', 540, 750, 'bold 30px ' + CARD_SANS, '#DA9413', 880);
        cardRuler(ctx);
        cardPill(ctx, w.mode + '  •  ' + trEnergy(w.energy).toUpperCase());
        cardText(ctx, 'BOOGIE & BURN', 540, 1086, 'bold 22px ' + CARD_SANS, '#E4C29F', 880);

        cardTile(ctx, 70, 1124, 940, 320, '#2C0616', '#5D2806');
        cardLeft(ctx, isTh ? 'ท่าออกกำลังกายที่ได้ทำ' : 'MOVEMENTS SERVED', 120, 1186, 'bold 24px ' + CARD_SANS, '#DA9413', 840);
        cardLeftLines(ctx, summaryData.briefMoves, 120, 1232, 'bold 29px ' + CARD_SANS, '#F6EFE4', 840, 37, 3);
        cardLeft(ctx, isTh ? 'ข้อความจากบาร์เทนเดอร์' : 'NOTE FROM THE BARTENDER', 120, 1340, 'bold 22px ' + CARD_SANS, '#DA9413', 740);
        cardLeftLines(ctx, '"' + summaryData.compliment + '"', 120, 1378, 'italic 26px ' + CARD_SANS, '#E4C29F', 840, 34, 2);

        cardTile(ctx, 70, 1464, 460, 330, '#DA9413', '#750A0A');
        cardTile(ctx, 550, 1464, 460, 330, '#8E1137', '#2C0616');
        cardLeft(ctx, isTh ? 'แคลอรีโดยประมาณ' : 'EST. CALORIES', 110, 1532, 'bold 28px ' + CARD_SANS, '#FFF9F0', 390);
        cardLeft(ctx, summaryData.kcalStr, 110, 1650, 'bold 72px ' + CARD_SANS, '#FFF9F0', 390);
        cardLeft(ctx, isTh ? 'ท่าที่ทำเสร็จ' : 'STATIONS', 590, 1532, 'bold 28px ' + CARD_SANS, '#FFF9F0', 390);
        cardLeft(ctx, summaryData.stationsStr, 590, 1610, 'bold 64px ' + CARD_SANS, '#FFF9F0', 390);
        cardLeft(ctx, isTh ? 'จำนวนรอบ / ช่วง' : 'ROUNDS / BLOCKS', 590, 1680, 'bold 24px ' + CARD_SANS, '#E4C29F', 390);
        cardChip(ctx, 580, 1700, summaryData.blocksStr);

        cardText(ctx, 'My session is completed with Boogie & Burn :', 540, 1838, 'bold 24px ' + CARD_SANS, '#DA9413', 940);
        cardText(ctx, 'https://boogie-and-burn.netlify.app/', 540, 1878, 'bold 26px ' + CARD_SANS, '#F6EFE4', 940);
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
      // Canvas does not fetch web fonts by itself; wait so the export never falls back to system faces.
      var draw = function () { drawForegroundReceipt(true); };
      if (!document.fonts || !document.fonts.load) { draw(); return; }
      var sample = w.name + summaryData.dateStr + summaryData.briefMoves + summaryData.compliment + (isTh ? Object.values(receiptCopy(summaryData)).join(' ') + 'ปิดบิลเซสชันแล้ว' : '');
      Promise.all(['900 60px ' + CARD_SERIF, 'bold 22px ' + CARD_MONO, 'bold 50px ' + CARD_SANS, '500 27px ' + CARD_SANS, 'italic 27px ' + CARD_SANS]
        .map(function (f) { return document.fonts.load(f, sample); })).then(draw, draw);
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
