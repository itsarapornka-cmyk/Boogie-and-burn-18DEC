/* Boogie & Burn — js/state.js
 * Runtime state, localStorage history / daily logs / favourites / plans, backup & restore,
 * dashboard stats and history rendering. Depends on: config.js. */

var state = {
  lang: 'en',
  soundEnabled: true,
  topMenuOpen: false,
  filterPanelOpen: false,   // Lounge top filter panel (collapsed by default)
  pendingPour: '',          // workout id from ?pour=<id> waiting to be opened
  workoutDetailsOpen: false,
  currentView: 'welcome',
  moodFilters: [],      // Shuffle energy moods (multi-select; [] = All)
  shuffleAreas: [],     // Shuffle target areas (multi-select; [] = All)
  menuModes: [],        // Full Menu formats (multi-select; [] = All)
  menuEnergies: [],     // Full Menu energy moods (multi-select; [] = All)
  menuAreas: [],        // Full Menu target areas (multi-select; [] = All)
  menuBeginnerOnly: false,
  menuZeroEquipOnly: false,
  shuffleBeginnerOnly: false,
  shuffleZeroEquipOnly: false,
  dailyLogsExpanded: false,
  favorites: [],        // favorite recipe ids (stable w.id)
  shuffleFavOnly: false,
  menuFavOnly: false,
  bartenderFallbackNote: '',
  activeIndex: 0,
  isShuffling: false,
  checkedMap: {},
  selectedFormatOpt: {},
  clockMode: 'countup',
  prepSeconds: 5,
  prepRemaining: 0,
  timerRunning: false,
  timerPaused: false,
  elapsedSeconds: 0,
  targetSeconds: 0,
  sessionStartWallMs: 0,
  pausedAccumulatedMs: 0,
  pauseStartedWallMs: 0,
  lastWholeSecond: -1,
  wakeLockSentinel: null,
  wakeLockWanted: false,
  amrapRounds: 0,
  trackIndexByEnergy: { Energetic: 0, Active: 0, Neutral: 0, Lazy: 0 },
  quizStep: 0,
  quizAnswers: [],
  quizTopIndices: [0, 1, 2],
  personaStep: 0,
  personaAnswers: [],
  personaResultKey: 'dynamo',
  personaMatchedIdx: 0,
  personaBlob: null,
  personaDataUrl: null,
  dashboardBlob: null,
  dashboardDataUrl: null,
  storyPhotoDataUrl: null,
  storyBlob: null,
  storyDataUrl: null,
  pendingPhotoSource: null,
  lastShareContext: 'story',
  deferredInstallPrompt: null,
  tipAmount: 99,
  workoutHistory: [],
  dailyLogs: {},
  achPeriod: 'week',
  selectedLogDate: '',
  pendingDeleteKey: '',
  sessionPhase: 'main',        // 'main' | 'warmup' | 'cooldown'
  phaseWorkout: null,          // recipe-shaped object built from a warm-up / cool-down block
  pendingMainWorkout: null,    // { idx, id } of the pour to start after the warm-up
  pendingReceipt: null,        // { w, summaryData } held while the optional cool-down runs
  phasePicker: { mode: 'warmup' },
  planContext: null,           // { week, day, anchorId } when a pour was opened from a plan day
  activePlan: null,            // { presetId, startedAt, done: { 'w1d1': true } }
  plansUI: { tab: 'quick', step: 0, answers: {}, expanded: '', week: 1 }
};
var PLANS_DATA = null;      // ./data/plans.json
var PHASE_DATA = null;      // ./data/warmup-cooldown.json
var BASE_MOVES = [];        // ./data/moves.json
var EXTRA_MOVES = [];       // warm-up / cool-down moves #47-#70

function isFavorite(id) {
  return state.favorites.indexOf(String(id)) !== -1;
}

function saveFavoritesToStorage() {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(state.favorites));
  } catch (e) {}
}

function updateFavoriteButtonUI(w) {
  var btn = document.getElementById('card-fav-btn');
  if (!btn || !w) return;
  var dict = I18N[state.lang] || I18N.en;
  var on = isFavorite(w.id);
  btn.setAttribute('data-workout-id', String(w.id));
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.setAttribute('aria-label', on ? dict.fav_remove_label : dict.fav_add_label);
  btn.setAttribute('title', on ? dict.fav_remove_label : dict.fav_add_label);
  btn.className = on
    ? 'px-2 py-1 rounded-xl bg-mustard border-2 border-cream text-burnt retro-shadow-sm retro-btn inline-flex items-center'
    : 'px-2 py-1 rounded-xl bg-nocturnal border border-cream/65 text-cream/75 retro-shadow-sm retro-btn hover:border-mustard hover:text-mustard inline-flex items-center';
  var svg = btn.querySelector('svg');
  if (svg) svg.setAttribute('fill', on ? 'currentColor' : 'none');
}

// Multi-mood support. Newer entries store entry.moods = [...]; legacy entries only have
// entry.mood = 'id'. Reading always normalises to an array; writing keeps entry.mood = first
// mood so older backups / cached builds still understand the entry.
function getEntryMoods(entry) {
  var out = [];
  if (!entry || typeof entry !== 'object') return out;
  if (Array.isArray(entry.moods)) {
    for (var i = 0; i < entry.moods.length; i++) {
      var mv = entry.moods[i];
      if (typeof mv === 'string' && mv && out.indexOf(mv) === -1) out.push(mv);
    }
  } else if (typeof entry.mood === 'string' && entry.mood) {
    out.push(entry.mood);
  }
  return out;
}

function setEntryMoods(entry, moodList) {
  var clean = [];
  for (var i = 0; i < moodList.length; i++) {
    if (moodList[i] && clean.indexOf(moodList[i]) === -1) clean.push(moodList[i]);
  }
  entry.moods = clean;
  entry.mood = clean.length ? clean[0] : '';
  return entry;
}

function normalizeDailyLogEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  setEntryMoods(entry, getEntryMoods(entry));
  return entry;
}

// Ranks moods by number of logged days (each mood counts once per day).
function rankMoodCounts(counts) {
  var arr = [];
  for (var mi = 0; mi < DAILY_MOODS.length; mi++) {
    var c = counts[DAILY_MOODS[mi].id] || 0;
    if (c > 0) arr.push({ mood: DAILY_MOODS[mi], count: c, order: mi });
  }
  arr.sort(function (a, b) { return (b.count - a.count) || (a.order - b.order); });
  return arr;
}

function countMoodsInto(counts, entry) {
  var ml = getEntryMoods(entry);
  for (var i = 0; i < ml.length; i++) counts[ml[i]] = (counts[ml[i]] || 0) + 1;
}

function getLocalDateKey(dateObj) {
  var d = dateObj || new Date();
  var y = d.getFullYear();
  var m = String(d.getMonth() + 1).padStart(2, '0');
  var day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

function loadPersistentLogs() {
  try {
    var rawHist = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (rawHist) {
      var parsedHist = JSON.parse(rawHist);
      if (Array.isArray(parsedHist)) state.workoutHistory = parsedHist;
    }
  } catch (e) {}
  try {
    var rawFav = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (rawFav) {
      var parsedFav = JSON.parse(rawFav);
      if (Array.isArray(parsedFav)) {
        state.favorites = [];
        for (var fi = 0; fi < parsedFav.length; fi++) {
          var fv = String(parsedFav[fi] || '');
          if (fv && state.favorites.indexOf(fv) === -1) state.favorites.push(fv);
        }
      }
    }
  } catch (e) {}
  try {
    var rawDaily = localStorage.getItem(DAILY_LOGS_STORAGE_KEY);
    if (rawDaily) {
      var parsedDaily = JSON.parse(rawDaily);
      if (parsedDaily && typeof parsedDaily === 'object') {
        state.dailyLogs = parsedDaily;
        for (var nk in state.dailyLogs) {
          if (Object.prototype.hasOwnProperty.call(state.dailyLogs, nk)) normalizeDailyLogEntry(state.dailyLogs[nk]);
        }
      }
    }
  } catch (e) {}
  loadActivePlan();
  if (!state.selectedLogDate) {
    state.selectedLogDate = getLocalDateKey(new Date());
  }
  updateWelcomeHistoryBadge();
}

function saveWorkoutHistoryToStorage() {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(state.workoutHistory));
  } catch (e) {}
  updateWelcomeHistoryBadge();
}

function saveDailyLogsToStorage() {
  try {
    localStorage.setItem(DAILY_LOGS_STORAGE_KEY, JSON.stringify(state.dailyLogs));
  } catch (e) {}
}

function updateWelcomeHistoryBadge() {
  var badge = document.getElementById('welcome-history-badge');
  if (!badge) return;
  var total = state.workoutHistory.length;
  badge.textContent = state.lang === 'th' ? (total + ' ครั้ง') : String(total);
}

function recordWorkoutCompletion(w, elapsedSec, timeStr, kcal, kcalStr, stationsStr, blocksStr, compliment, dateStr, isoStr) {
  var entry = {
    id: 'sess_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    completedAt: isoStr || new Date().toISOString(),
    localDate: getLocalDateKey(new Date()),
    workoutIdx: state.activeIndex,
    workoutId: w.id,
    num: w.num,
    name: w.name,
    mode: w.mode,
    energy: w.energy,
    stimulus: w.stimulus,
    glass: w.glass,
    elapsedSeconds: elapsedSec,
    timeStr: timeStr,
    kcal: kcal,
    kcalStr: kcalStr,
    stationsStr: stationsStr,
    blocksStr: blocksStr,
    briefMoves: getBriefMovements(w),
    compliment: compliment,
    dateStr: dateStr
  };
  state.workoutHistory.unshift(entry);
  saveWorkoutHistoryToStorage();
}

function getFilteredHistoryByPeriod(period) {
  var now = new Date();
  var curYear = now.getFullYear();
  var curMonth = now.getMonth();
  var dayOfWeek = now.getDay();
  var diffToMonday = (dayOfWeek === 0 ? 6 : dayOfWeek - 1);
  var weekStart = new Date(curYear, curMonth, now.getDate() - diffToMonday, 0, 0, 0, 0);

  return state.workoutHistory.filter(function (item) {
    var dt = new Date(item.completedAt || item.localDate);
    if (isNaN(dt.getTime())) return false;
    if (period === 'week') {
      return dt.getTime() >= weekStart.getTime();
    }
    if (period === 'month') {
      return dt.getFullYear() === curYear && dt.getMonth() === curMonth;
    }
    return dt.getFullYear() === curYear;
  });
}

function computeMonthlyWorkoutTheme(monthSessions) {
  var isTh = state.lang === 'th';
  if (!monthSessions.length) {
    return {
      pill: isTh ? 'พร้อมเริ่มแก้วแรก' : 'HOUSE GROOVE',
      title: isTh ? 'พร้อมสำหรับเซสชันแรกของเดือนนี้' : 'Ready for Your First Pour',
      sub: isTh
        ? 'เล่นโปรแกรมให้จบ 1 เซสชันเพื่อดูธีมการฝึกหลักและเมนูโปรดประจำเดือนของคุณ'
        : 'Complete a workout session to reveal your dominant monthly training style and top cocktail pour.'
    };
  }

  var modeCounts = {};
  var energyCounts = {};
  var drinkCounts = {};
  for (var i = 0; i < monthSessions.length; i++) {
    var s = monthSessions[i];
    modeCounts[s.mode] = (modeCounts[s.mode] || 0) + 1;
    energyCounts[s.energy] = (energyCounts[s.energy] || 0) + 1;
    drinkCounts[s.name] = (drinkCounts[s.name] || 0) + 1;
  }

  function topKey(mapObj, fallback) {
    var best = fallback;
    var max = -1;
    for (var k in mapObj) {
      if (Object.prototype.hasOwnProperty.call(mapObj, k) && mapObj[k] > max) {
        max = mapObj[k];
        best = k;
      }
    }
    return best;
  }

  var topMode = topKey(modeCounts, 'FOR TIME');
  var topEnergy = topKey(energyCounts, 'Active');
  var topDrink = topKey(drinkCounts, monthSessions[0].name);

  var themeTitlesEn = {
    'FOR TIME': 'Classic Chipper & Strength Endurance',
    'AMRAP': 'High-Density Metabolic Loops',
    'EMOM': 'Precision Pacing & Threshold Rhythm',
    'TABATA': 'Sparkling HIIT & Anaerobic Power'
  };
  var themeTitlesTh = {
    'FOR TIME': 'สายเก็บครบจบไว & สร้างความอึดกล้ามเนื้อ',
    'AMRAP': 'สายวนรอบเผาผลาญต่อเนื่อง (Metabolic Burn)',
    'EMOM': 'สายคุมจังหวะแม่นยำรายนาที (Threshold Pace)',
    'TABATA': 'สายอินเทอร์วัลซาบซ่าเร่งพลังหัวใจ (HIIT)'
  };

  return {
    pill: topMode + ' • ' + trEnergy(topEnergy).toUpperCase(),
    title: isTh ? (themeTitlesTh[topMode] || topMode) : (themeTitlesEn[topMode] || topMode),
    sub: isTh
      ? ('พลังงานหลัก: ' + trEnergy(topEnergy) + ' • แก้วโปรดประจำเดือน: ' + topDrink + ' (' + drinkCounts[topDrink] + ' ครั้ง)')
      : ('Dominant vibe: ' + topEnergy + ' Energy • Signature pour: ' + topDrink + ' (' + drinkCounts[topDrink] + 'x)')
  };
}

function renderDashboardView() {
  var isTh = state.lang === 'th';
  var now = new Date();
  var monthsEn = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  var monthsTh = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

  var kickerEl = document.getElementById('dash-month-kicker');
  if (kickerEl) {
    kickerEl.textContent = isTh
      ? ('สรุปประจำเดือน' + monthsTh[now.getMonth()] + ' ' + (now.getFullYear() + 543))
      : (monthsEn[now.getMonth()] + ' ' + now.getFullYear() + ' OVERVIEW');
  }

  var monthSessions = getFilteredHistoryByPeriod('month');
  var mCount = monthSessions.length;
  var mSec = 0;
  var mKcal = 0;
  for (var i = 0; i < monthSessions.length; i++) {
    mSec += (monthSessions[i].elapsedSeconds || 0);
    mKcal += (monthSessions[i].kcal || 0);
  }
  var mMins = Math.round(mSec / 60);
  var avgKcal = mCount > 0 ? Math.round(mKcal / mCount) : 0;

  document.getElementById('dash-month-sessions').textContent = String(mCount);
  document.getElementById('dash-month-mins').textContent = isTh
    ? (mMins + ' นาทีที่ฝึกทั้งหมด')
    : (mMins + ' active mins');
  document.getElementById('dash-month-kcal').textContent = mKcal.toLocaleString();
  document.getElementById('dash-month-avg-kcal').textContent = isTh
    ? ('เฉลี่ย ~' + avgKcal + ' kcal / ครั้ง')
    : ('~' + avgKcal + ' kcal / session');

  var themeInfo = computeMonthlyWorkoutTheme(monthSessions);
  document.getElementById('dash-theme-pill').textContent = themeInfo.pill;
  document.getElementById('dash-theme-title').textContent = themeInfo.title;
  document.getElementById('dash-theme-sub').textContent = themeInfo.sub;

  var curMonthPrefix = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
  var actCounts = {};
  var moodCounts = {};
  for (var dKey in state.dailyLogs) {
    if (!Object.prototype.hasOwnProperty.call(state.dailyLogs, dKey)) continue;
    if (dKey.indexOf(curMonthPrefix) !== 0) continue;
    var dEntry = state.dailyLogs[dKey];
    if (!dEntry) continue;
    countMoodsInto(moodCounts, dEntry);
    if (Array.isArray(dEntry.activities)) {
      for (var a = 0; a < dEntry.activities.length; a++) {
        var actId = dEntry.activities[a];
        actCounts[actId] = (actCounts[actId] || 0) + 1;
      }
    }
  }

  var topMoodPill = document.getElementById('dash-top-mood-pill');
  if (topMoodPill) {
    var rankedMoods = rankMoodCounts(moodCounts);
    if (rankedMoods.length) {
      topMoodPill.textContent = rankedMoods.slice(0, 2).map(function (r) {
        return r.mood.icon + ' ' + (isTh ? r.mood.th : r.mood.en) + ' (' + r.count + (isTh ? ' วัน)' : 'd)');
      }).join(' · ');
    } else {
      topMoodPill.textContent = isTh ? 'ยังไม่มีบันทึกอารมณ์เดือนนี้' : 'No Mood Logged Yet';
    }
  }

  var chipsWrap = document.getElementById('dash-activity-summary-chips');
  if (chipsWrap) {
    chipsWrap.innerHTML = '';
    var anyAct = false;
    for (var ai = 0; ai < DAILY_ACTIVITIES.length; ai++) {
      var actObj = DAILY_ACTIVITIES[ai];
      var cnt = actCounts[actObj.id] || 0;
      if (cnt > 0) {
        anyAct = true;
        var chip = document.createElement('span');
        chip.className = 'px-2.5 py-1 rounded-xl bg-mahogany/85 font-mono text-[10px] font-bold text-cream';
        chip.textContent = actObj.icon + ' ' + (isTh ? actObj.th : actObj.en) + ': ' + cnt + (isTh ? ' วัน' : 'd');
        chipsWrap.appendChild(chip);
      }
    }
    if (!anyAct) {
      var emptyChip = document.createElement('span');
      emptyChip.className = 'text-[11px] text-peach/80 italic';
      emptyChip.textContent = isTh
        ? 'บันทึกกิจกรรมและอารมณ์ด้านล่างเพื่อดูภาพรวมไลฟ์สไตล์รายเดือนที่นี่'
        : 'Log your daily activities & moods below to see your monthly lifestyle balance here.';
      chipsWrap.appendChild(emptyChip);
    }
  }

  renderDashboardAchievements();
  renderDailyLogSection();
  renderWorkoutHistoryList();
  renderDashboardSnapshotCanvas();
}

function renderDashboardAchievements() {
  var isTh = state.lang === 'th';
  var periods = ['week', 'month', 'year'];
  for (var i = 0; i < periods.length; i++) {
    var p = periods[i];
    var tab = document.getElementById('ach-tab-' + p);
    if (!tab) continue;
    tab.className = state.achPeriod === p
      ? 'px-2.5 py-1 rounded-lg font-mono text-[10px] font-bold bg-mustard text-nocturnal retro-btn'
      : 'px-2.5 py-1 rounded-lg font-mono text-[10px] font-bold text-cream retro-btn';
  }

  var list = getFilteredHistoryByPeriod(state.achPeriod);
  var count = list.length;
  var totalSec = 0;
  var totalKcal = 0;
  var uniqueDays = {};
  for (var j = 0; j < list.length; j++) {
    totalSec += (list[j].elapsedSeconds || 0);
    totalKcal += (list[j].kcal || 0);
    var dayKey = list[j].localDate || (list[j].completedAt || '').slice(0, 10);
    if (dayKey) uniqueDays[dayKey] = true;
  }
  var totalMins = Math.round(totalSec / 60);
  var activeDaysCount = Object.keys(uniqueDays).length;

  var statsEl = document.getElementById('ach-period-stats');
  if (statsEl) {
    var boxes = [
      { lbl: isTh ? 'เซสชัน' : 'Sessions', val: String(count), col: 'text-mustard' },
      { lbl: isTh ? 'นาที' : 'Minutes', val: String(totalMins), col: 'text-cream' },
      { lbl: isTh ? 'แคลอรี' : 'Est. Kcal', val: totalKcal.toLocaleString(), col: 'text-peach' },
      { lbl: isTh ? 'วันที่ฝึก' : 'Active Days', val: String(activeDaysCount), col: 'text-mustard' }
    ];
    statsEl.innerHTML = '';
    for (var b = 0; b < boxes.length; b++) {
      var div = document.createElement('div');
      div.className = 'p-2 rounded-xl bg-nocturnal/65 text-center';
      div.innerHTML =
        '<div class="font-mono text-[9px] font-bold uppercase text-peach/85">' + boxes[b].lbl + '</div>' +
        '<div class="font-mono text-sm font-bold ' + boxes[b].col + ' mt-0.5">' + boxes[b].val + '</div>';
      statsEl.appendChild(div);
    }
  }

  var targets = state.achPeriod === 'week'
    ? { s1: 1, s2: 3, s3: 5, k1: 400 }
    : (state.achPeriod === 'month'
      ? { s1: 4, s2: 10, s3: 16, k1: 1800 }
      : { s1: 20, s2: 50, s3: 100, k1: 10000 });

  var badges = [
    {
      icon: '🥂',
      unlocked: count >= targets.s1,
      title: isTh ? 'เปิดบิลสำเร็จ (' + targets.s1 + '+ ครั้ง)' : 'Bar Tab Starter (' + targets.s1 + '+)',
      desc: count + ' / ' + targets.s1 + (isTh ? ' เซสชัน' : ' sessions')
    },
    {
      icon: '🪩',
      unlocked: count >= targets.s2,
      title: isTh ? 'ขาประจำฟลอร์ (' + targets.s2 + '+ ครั้ง)' : 'Lounge Regular (' + targets.s2 + '+)',
      desc: count + ' / ' + targets.s2 + (isTh ? ' เซสชัน' : ' sessions')
    },
    {
      icon: '🔥',
      unlocked: totalKcal >= targets.k1,
      title: isTh ? 'เบิร์นทะลุ ' + targets.k1.toLocaleString() + ' kcal' : targets.k1.toLocaleString() + '+ Kcal Burn',
      desc: totalKcal.toLocaleString() + ' / ' + targets.k1.toLocaleString() + ' kcal'
    },
    {
      icon: '👑',
      unlocked: count >= targets.s3,
      title: isTh ? 'ตำนานแห่งเลานจ์ (' + targets.s3 + '+ ครั้ง)' : 'VIP Legend (' + targets.s3 + '+)',
      desc: count + ' / ' + targets.s3 + (isTh ? ' เซสชัน' : ' sessions')
    }
  ];

  var grid = document.getElementById('ach-badges-grid');
  if (grid) {
    grid.innerHTML = '';
    for (var g = 0; g < badges.length; g++) {
      var bg = badges[g];
      var card = document.createElement('div');
      card.className = bg.unlocked
        ? 'p-2.5 rounded-2xl bg-nocturnal/90 flex items-center gap-2.5'
        : 'p-2.5 rounded-2xl bg-nocturnal/50 opacity-65 flex items-center gap-2.5';
      card.innerHTML =
        '<div class="w-9 h-9 rounded-xl ' + (bg.unlocked ? 'bg-mustard text-nocturnal' : 'bg-espresso text-cream/60') + ' flex items-center justify-center text-base shrink-0">' + bg.icon + '</div>' +
        '<div class="min-w-0">' +
          '<div class="font-bold text-xs text-cream leading-tight truncate">' + bg.title + '</div>' +
          '<div class="font-mono text-[10px] ' + (bg.unlocked ? 'text-mustard font-bold' : 'text-peach/75') + ' mt-0.5">' +
            (bg.unlocked ? (isTh ? '✓ ปลดล็อกแล้ว' : '✓ Unlocked') : bg.desc) +
          '</div>' +
        '</div>';
      grid.appendChild(card);
    }
  }
}

function renderDailyLogSection() {
  var isTh = state.lang === 'th';
  var dict = I18N[state.lang] || I18N.en;
  var dateKey = state.selectedLogDate || getLocalDateKey(new Date());
  state.selectedLogDate = dateKey;

  var dateInput = document.getElementById('daily-log-date');
  if (dateInput && dateInput.value !== dateKey) {
    dateInput.value = dateKey;
  }

  var entry = state.dailyLogs[dateKey] || { activities: [], mood: '', moods: [], note: '' };
  var selectedMoods = getEntryMoods(entry);

  var moodWrap = document.getElementById('daily-mood-pills');
  if (moodWrap) {
    moodWrap.innerHTML = '';
    for (var m = 0; m < DAILY_MOODS.length; m++) {
      var mo = DAILY_MOODS[m];
      var isSel = selectedMoods.indexOf(mo.id) !== -1;
      var mb = document.createElement('button');
      mb.type = 'button';
      mb.setAttribute('data-action', 'set-daily-mood');
      mb.setAttribute('data-mood-id', mo.id);
      mb.setAttribute('aria-pressed', isSel ? 'true' : 'false');
      mb.setAttribute('onclick', "window.bbAction('set-daily-mood', this)");
      mb.className = isSel
        ? 'py-1.5 px-1 rounded-xl bg-mustard border-2 border-cream text-nocturnal font-bold text-[10px] retro-btn flex flex-col items-center justify-center gap-0.5'
        : 'py-1.5 px-1 rounded-xl bg-nocturnal border border-cream/35 text-cream font-semibold text-[10px] retro-btn hover:border-mustard flex flex-col items-center justify-center gap-0.5';
      mb.innerHTML = '<span class="text-sm leading-none">' + mo.icon + '</span><span class="text-center leading-tight">' + (isTh ? mo.th : mo.en) + '</span>';
      moodWrap.appendChild(mb);
    }
  }

  var actWrap = document.getElementById('daily-activity-pills');
  if (actWrap) {
    actWrap.innerHTML = '';
    for (var a = 0; a < DAILY_ACTIVITIES.length; a++) {
      var ac = DAILY_ACTIVITIES[a];
      var active = Array.isArray(entry.activities) && entry.activities.indexOf(ac.id) !== -1;
      var ab = document.createElement('button');
      ab.type = 'button';
      ab.setAttribute('data-action', 'toggle-daily-activity');
      ab.setAttribute('data-act-id', ac.id);
      ab.setAttribute('onclick', "window.bbAction('toggle-daily-activity', this)");
      ab.className = active
        ? 'py-2 px-2.5 rounded-xl bg-teal border-2 border-cream text-creamlight font-bold text-xs retro-btn flex items-center gap-1.5'
        : 'py-2 px-2.5 rounded-xl bg-nocturnal border border-cream/35 text-cream/90 font-semibold text-xs retro-btn hover:border-mustard flex items-center gap-1.5';
      ab.innerHTML = '<span>' + ac.icon + '</span><span class="truncate">' + (isTh ? ac.th : ac.en) + '</span>';
      actWrap.appendChild(ab);
    }
  }

  var noteInput = document.getElementById('daily-log-note');
  if (noteInput) {
    noteInput.placeholder = isTh ? 'โน้ตสั้นๆ สำหรับวันนี้...' : 'Optional note for this day...';
    noteInput.value = entry.note || '';
  }

  var keys = Object.keys(state.dailyLogs).filter(function (k) {
    var item = state.dailyLogs[k];
    return item && ((item.activities && item.activities.length > 0) || getEntryMoods(item).length > 0 || item.note);
  }).sort().reverse();

  var countLbl = document.getElementById('daily-logs-count');
  if (countLbl) {
    countLbl.textContent = isTh ? (keys.length + ' วัน') : (keys.length + (keys.length === 1 ? ' day' : ' days'));
  }

  var feed = document.getElementById('daily-log-history-list');
  if (!feed) return;
  var toggleWrap = document.getElementById('daily-log-toggle-wrap');
  var prevFeedScroll = feed.scrollTop;
  feed.innerHTML = '';

  if (!keys.length) {
    feed.className = 'space-y-1.5';
    if (toggleWrap) { toggleWrap.style.display = 'none'; toggleWrap.innerHTML = ''; }
    feed.innerHTML = '<div class="p-3 rounded-xl bg-nocturnal/55 text-center text-xs text-peach/75">' +
      (isTh ? 'ยังไม่มีบันทึกกิจกรรมหรืออารมณ์รายวัน' : 'No daily activities or moods logged yet.') + '</div>';
    return;
  }

  // Collapse: more than 5 logged days -> show only the 5 most recent until expanded.
  var canCollapse = keys.length > DAILY_LOG_COLLAPSE_LIMIT;
  var expanded = !!state.dailyLogsExpanded;
  var visibleKeys = (canCollapse && !expanded) ? keys.slice(0, DAILY_LOG_COLLAPSE_LIMIT) : keys;
  feed.className = (canCollapse && expanded) ? 'space-y-1.5 max-h-80 overflow-y-auto pr-0.5' : 'space-y-1.5';

  for (var k = 0; k < visibleKeys.length; k++) {
    var dKey = visibleKeys[k];
    var dItem = state.dailyLogs[dKey];
    var moodChips = '';
    var itemMoods = getEntryMoods(dItem);
    for (var im = 0; im < itemMoods.length; im++) {
      for (var j = 0; j < DAILY_MOODS.length; j++) {
        if (DAILY_MOODS[j].id === itemMoods[im]) {
          moodChips += '<span class="px-1.5 py-0.5 rounded bg-oxblood font-mono text-[9px] font-bold text-cream">' +
            DAILY_MOODS[j].icon + ' ' + (isTh ? DAILY_MOODS[j].th : DAILY_MOODS[j].en) + '</span>';
        }
      }
    }
    var actNames = [];
    if (Array.isArray(dItem.activities)) {
      for (var x = 0; x < dItem.activities.length; x++) {
        for (var y = 0; y < DAILY_ACTIVITIES.length; y++) {
          if (DAILY_ACTIVITIES[y].id === dItem.activities[x]) {
            actNames.push(DAILY_ACTIVITIES[y].icon + ' ' + (isTh ? DAILY_ACTIVITIES[y].th : DAILY_ACTIVITIES[y].en));
          }
        }
      }
    }

    var delKey = 'daily_' + dKey;
    var isConfirming = state.pendingDeleteKey === delKey;

    var row = document.createElement('div');
    row.className = 'p-2.5 rounded-xl bg-nocturnal/75 flex items-center justify-between gap-2';
    row.innerHTML =
      '<div class="min-w-0 flex-1">' +
        '<div class="flex items-center gap-1.5 flex-wrap">' +
          '<span class="font-mono text-[10px] font-bold text-mustard">' + dKey + '</span>' +
          moodChips +
        '</div>' +
        (actNames.length ? '<div class="text-[11px] font-semibold text-cream mt-1 leading-snug">' + actNames.join(' • ') + '</div>' : '') +
        (dItem.note ? '<div class="text-[10px] italic text-peach/85 mt-0.5 truncate">“' + dItem.note + '”</div>' : '') +
      '</div>' +
      '<button type="button" onclick="window.bbAction(\'delete-daily-log\', this)" data-action="delete-daily-log" data-date-key="' + dKey + '" class="px-2 py-1 rounded-lg font-mono text-[10px] font-bold uppercase shrink-0 retro-btn ' +
        (isConfirming ? 'bg-burnt border border-cream text-creamlight' : 'bg-mahogany border border-cream/45 text-peach hover:border-mustard') + '">' +
        '<span>' + (isConfirming ? (isTh ? 'ยืนยัน?' : 'Confirm?') : (isTh ? 'ลบ' : 'Delete')) + '</span>' +
      '</button>';
    feed.appendChild(row);
  }

  if (canCollapse && expanded) feed.scrollTop = prevFeedScroll;

  if (toggleWrap) {
    if (canCollapse) {
      var toggleLabel = expanded ? dict.logs_show_less : dict.logs_show_all.replace('{n}', String(keys.length));
      toggleWrap.style.display = 'block';
      toggleWrap.innerHTML =
        '<button type="button" id="daily-log-toggle-btn" onclick="window.bbAction(\'toggle-daily-logs-expanded\', this)" data-action="toggle-daily-logs-expanded" aria-expanded="' + (expanded ? 'true' : 'false') + '" ' +
        'class="w-full py-2 rounded-xl bg-nocturnal border border-cream/45 font-mono text-[10px] font-bold uppercase tracking-wider text-mustard retro-btn hover:border-mustard">' +
        '<span>' + toggleLabel + '</span></button>';
    } else {
      toggleWrap.style.display = 'none';
      toggleWrap.innerHTML = '';
    }
  }
}

function renderWorkoutHistoryList() {
  var isTh = state.lang === 'th';
  var totalLbl = document.getElementById('history-total-label');
  if (totalLbl) {
    totalLbl.textContent = isTh
      ? ('จบแล้ว ' + state.workoutHistory.length + ' ครั้ง')
      : (state.workoutHistory.length + ' Completed');
  }

  var listEl = document.getElementById('workout-history-list');
  if (!listEl) return;
  listEl.innerHTML = '';

  if (!state.workoutHistory.length) {
    listEl.innerHTML =
      '<div class="p-4 rounded-2xl bg-nocturnal/55 text-center">' +
        '<p class="text-xs text-peach/85">' +
          (isTh ? 'ยังไม่มีประวัติการออกกำลังกายที่เล่นจบ ลองสุ่มการ์ดและปัดปิดบิลดูสิ!' : 'No completed workouts yet. Shuffle a pour and slide to finish your first session!') +
        '</p>' +
      '</div>';
    return;
  }

  for (var i = 0; i < state.workoutHistory.length; i++) {
    var item = state.workoutHistory[i];
    var delKey = 'hist_' + item.id;
    var isConfirming = state.pendingDeleteKey === delKey;

    var card = document.createElement('div');
    card.className = 'p-3 rounded-2xl bg-nocturnal/75 space-y-2';
    card.innerHTML =
      '<div class="flex items-center justify-between gap-2.5">' +
        '<div class="flex items-center gap-2.5 min-w-0">' +
          '<div class="w-10 h-10 rounded-xl bg-espresso p-1 shrink-0 flex items-center justify-center">' + getGlassSVG(item.glass || 'coupe') + '</div>' +
          '<div class="min-w-0">' +
            '<div class="flex items-center gap-1.5 flex-wrap">' +
              '<span class="font-display font-bold text-sm sm:text-base text-cream truncate">' + item.name + '</span>' +
              '<span class="px-1.5 py-0.5 rounded bg-crimson font-mono text-[9px] font-bold text-creamlight">' + item.mode + '</span>' +
            '</div>' +
            '<div class="font-mono text-[10px] text-peach mt-0.5">' +
              (item.dateStr || item.localDate) + ' • ' + item.timeStr + ' • ' + item.kcalStr +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="flex items-center justify-end gap-1.5 pt-1.5 border-t border-cream/15">' +
        '<button type="button" onclick="window.bbAction(\'select-card\', this)" data-action="select-card" data-idx="' + Math.max(0, resolveWorkoutIndex(item.workoutId, item.workoutIdx)) + '" class="px-2.5 py-1 rounded-lg bg-teal border border-cream/60 font-mono text-[10px] font-bold uppercase text-creamlight retro-btn">' +
          '<span>' + (isTh ? 'เล่นซ้ำ' : 'Pour Again') + '</span>' +
        '</button>' +
        '<button type="button" onclick="window.bbAction(\'view-history-receipt\', this)" data-action="view-history-receipt" data-hist-id="' + item.id + '" class="px-2.5 py-1 rounded-lg bg-mahogany border border-mustard/75 font-mono text-[10px] font-bold uppercase text-mustard retro-btn">' +
          '<span>' + (isTh ? 'ใบเสร็จ' : 'Receipt') + '</span>' +
        '</button>' +
        '<button type="button" onclick="window.bbAction(\'delete-history-item\', this)" data-action="delete-history-item" data-hist-id="' + item.id + '" class="px-2.5 py-1 rounded-lg font-mono text-[10px] font-bold uppercase retro-btn ' +
          (isConfirming ? 'bg-burnt border border-cream text-creamlight' : 'bg-espresso border border-cream/40 text-peach hover:border-mustard') + '">' +
          '<span>' + (isConfirming ? (isTh ? 'ยืนยันลบ?' : 'Confirm?') : (isTh ? 'ลบ' : 'Delete')) + '</span>' +
        '</button>' +
      '</div>';
    listEl.appendChild(card);
  }
}

// =====================================================================
// 4-WEEK TRAINING PLANS (./data/plans.json)
// =====================================================================
function loadActivePlan() {
  try {
    var raw = localStorage.getItem(ACTIVE_PLAN_STORAGE_KEY);
    if (!raw) return;
    var p = JSON.parse(raw);
    if (p && typeof p.presetId === 'string' && p.presetId) {
      var done = {};
      if (p.done && typeof p.done === 'object') {
        for (var k in p.done) {
          if (Object.prototype.hasOwnProperty.call(p.done, k) && p.done[k]) done[k] = true;
        }
      }
      state.activePlan = { presetId: p.presetId, startedAt: String(p.startedAt || ''), done: done };
    }
  } catch (e) {}
}

function saveActivePlan() {
  try {
    if (state.activePlan) localStorage.setItem(ACTIVE_PLAN_STORAGE_KEY, JSON.stringify(state.activePlan));
    else localStorage.removeItem(ACTIVE_PLAN_STORAGE_KEY);
  } catch (e) {}
}

function getPlanPreset(id) {
  if (!PLANS_DATA || !Array.isArray(PLANS_DATA.presets)) return null;
  for (var i = 0; i < PLANS_DATA.presets.length; i++) {
    if (PLANS_DATA.presets[i].id === id) return PLANS_DATA.presets[i];
  }
  return null;
}

function planDayKey(week, day) { return 'w' + week + 'd' + day; }

function getPlanWeekCounts(preset, ap, weekIdx) {
  var wk = preset.weeks[weekIdx];
  var total = wk && wk.days ? wk.days.length : 0;
  var done = 0;
  for (var i = 0; i < total; i++) {
    if (ap.done[planDayKey(wk.week, wk.days[i].day)]) done++;
  }
  return { done: done, total: total };
}

function getPlanTotals(preset, ap) {
  var done = 0, total = 0;
  for (var i = 0; i < preset.weeks.length; i++) {
    var c = getPlanWeekCounts(preset, ap, i);
    done += c.done;
    total += c.total;
  }
  return { done: done, total: total };
}

// Scores every preset against the 3 wizard answers; returns the best one and whether it matched exactly.
function matchPlanPreset(ans) {
  var presets = PLANS_DATA.presets;
  var best = null, bestScore = -9999, bestExact = false;
  for (var i = 0; i < presets.length; i++) {
    var p = presets[i];
    var m = p.match || {};
    var sc = 0;
    var diff = Math.abs((m.daysPerWeek || 0) - Number(ans.freq));
    sc += diff === 0 ? 4 : (diff === 1 ? 2 : -2 * diff);
    if (m.goal === ans.goal) sc += 3;
    if (m.equipment === ans.equip) sc += 2;
    else if (ans.equip === 'zero_equip' && !p.strictZeroEquipment) sc -= 6;
    if (ans.goal === 'gentle_beginner' || ans.equip === 'beginner_mix') sc += p.strictBeginner ? 6 : -4;
    if (sc > bestScore) {
      bestScore = sc;
      best = p;
      bestExact = diff === 0 && m.goal === ans.goal && m.equipment === ans.equip;
    }
  }
  return { preset: best, exact: bestExact };
}

function activatePlan(presetId) {
  state.activePlan = { presetId: presetId, startedAt: new Date().toISOString(), done: {} };
  saveActivePlan();
  state.plansUI.week = 1;
  state.pendingDeleteKey = '';
  renderPlansView();
  showToast((I18N[state.lang] || I18N.en).plans_activated);
  try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
}

// Auto-check the plan day whose anchor pour was just finished.
function markPlanDayDoneForWorkout(w) {
  var ap = state.activePlan;
  if (!ap || !PLANS_DATA || !w) return;
  var preset = getPlanPreset(ap.presetId);
  if (!preset) return;
  var key = '';
  var ctx = state.planContext;
  if (ctx && ctx.anchorId === w.id && !ap.done[planDayKey(ctx.week, ctx.day)]) {
    key = planDayKey(ctx.week, ctx.day);
  } else if (!ctx || ctx.anchorId !== w.id) {
    for (var i = 0; i < preset.weeks.length && !key; i++) {
      var wk = preset.weeks[i];
      for (var j = 0; j < wk.days.length; j++) {
        var k = planDayKey(wk.week, wk.days[j].day);
        if (wk.days[j].anchorRecipeId === w.id && !ap.done[k]) { key = k; break; }
      }
    }
  }
  if (!key) return;
  ap.done[key] = true;
  saveActivePlan();
  var dict = I18N[state.lang] || I18N.en;
  var totals = getPlanTotals(preset, ap);
  showToast(totals.done >= totals.total ? dict.plans_complete : dict.plans_autocheck);
  if (state.currentView === 'plans') renderPlansView();
}

function exportLogsBackupFile() {
  var payload = {
    app: 'Boogie & Burn',
    version: 1,
    exportedAt: new Date().toISOString(),
    workoutHistory: state.workoutHistory || [],
    dailyLogs: state.dailyLogs || {},
    favorites: (state.favorites || []).slice(),
    activePlan: state.activePlan ? JSON.parse(JSON.stringify(state.activePlan)) : null
  };
  var jsonStr = JSON.stringify(payload, null, 2);
  var dateTag = getLocalDateKey(new Date());
  var filename = 'boogie-and-burn-backup-' + dateTag + '.json';

  function triggerDirectBlobDownload(blobObj) {
    try {
      var url = URL.createObjectURL(blobObj);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () {
        try { URL.revokeObjectURL(url); } catch (e) {}
      }, 3000);
      showToast(state.lang === 'th' ? 'ส่งออกไฟล์สำรองเรียบร้อย!' : 'Backup exported!');
    } catch (dlErr) {
      showToast(state.lang === 'th' ? 'ไม่สามารถส่งออกไฟล์ได้ในเบราว์เซอร์นี้' : 'Unable to export in this browser view.');
    }
  }

  try {
    var blob = new Blob([jsonStr], { type: 'application/json' });
    if (isMobileOrWebViewBrowser() && navigator.share && typeof navigator.canShare === 'function' && typeof File === 'function') {
      try {
        var file = new File([blob], filename, { type: 'application/json' });
        if (navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: 'Boogie & Burn Backup' }).catch(function (err) {
            if (err && err.name === 'AbortError') return;
            triggerDirectBlobDownload(blob);
          });
          return;
        }
      } catch (shareErr) {}
    }
    triggerDirectBlobDownload(blob);
  } catch (e) {
    showToast(state.lang === 'th' ? 'ไม่สามารถส่งออกไฟล์ได้ในเบราว์เซอร์นี้' : 'Unable to export in this browser view.');
  }
}

function handleBackupFileImport(file) {
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function (ev) {
    try {
      var parsed = JSON.parse(String(ev.target.result || '{}'));
      var addedSessions = 0;
      var addedDays = 0;

      if (Array.isArray(parsed.workoutHistory)) {
        var existingIds = {};
        for (var i = 0; i < state.workoutHistory.length; i++) {
          existingIds[state.workoutHistory[i].id] = true;
        }
        for (var j = 0; j < parsed.workoutHistory.length; j++) {
          var item = parsed.workoutHistory[j];
          if (item && item.id && !existingIds[item.id]) {
            state.workoutHistory.push(item);
            existingIds[item.id] = true;
            addedSessions++;
          }
        }
        state.workoutHistory.sort(function (a, b) {
          return String(b.completedAt || '').localeCompare(String(a.completedAt || ''));
        });
        saveWorkoutHistoryToStorage();
      }

      if (parsed.dailyLogs && typeof parsed.dailyLogs === 'object') {
        for (var dKey in parsed.dailyLogs) {
          if (Object.prototype.hasOwnProperty.call(parsed.dailyLogs, dKey) && !state.dailyLogs[dKey]) {
            state.dailyLogs[dKey] = normalizeDailyLogEntry(parsed.dailyLogs[dKey]);
            addedDays++;
          }
        }
        saveDailyLogsToStorage();
      }

      var addedFavs = 0;
      if (Array.isArray(parsed.favorites)) {
        for (var fx = 0; fx < parsed.favorites.length; fx++) {
          var favId = String(parsed.favorites[fx] || '');
          if (favId && state.favorites.indexOf(favId) === -1) {
            state.favorites.push(favId);
            addedFavs++;
          }
        }
        if (addedFavs) saveFavoritesToStorage();
      }

      var planNote = '';
      var ip = parsed.activePlan;
      if (ip && typeof ip === 'object' && typeof ip.presetId === 'string' && ip.presetId) {
        var ipDone = {};
        if (ip.done && typeof ip.done === 'object') {
          for (var ik in ip.done) { if (Object.prototype.hasOwnProperty.call(ip.done, ik) && ip.done[ik]) ipDone[ik] = true; }
        }
        if (!state.activePlan) {
          state.activePlan = { presetId: ip.presetId, startedAt: String(ip.startedAt || ''), done: ipDone };
          saveActivePlan();
          planNote = state.lang === 'th' ? ', กู้คืนโปรแกรม 4 สัปดาห์' : ', 4-week plan restored';
        } else if (state.activePlan.presetId === ip.presetId) {
          var addedPlanDays = 0;
          for (var dk in ipDone) {
            if (!state.activePlan.done[dk]) { state.activePlan.done[dk] = true; addedPlanDays++; }
          }
          if (addedPlanDays) {
            saveActivePlan();
            planNote = state.lang === 'th' ? (', +' + addedPlanDays + ' วันในโปรแกรม') : (', +' + addedPlanDays + ' plan days');
          }
        }
      }

      renderDashboardView();
      updateMoodPillsUI();
      showToast(
        state.lang === 'th'
          ? ('นำเข้าสำเร็จ: +' + addedSessions + ' เซสชัน, +' + addedDays + ' วัน' + (addedFavs ? (', +' + addedFavs + ' รายการโปรด') : '') + planNote)
          : ('Imported: +' + addedSessions + ' sessions, +' + addedDays + ' days' + (addedFavs ? (', +' + addedFavs + ' favorites') : '') + planNote)
      );
    } catch (err) {
      showToast(state.lang === 'th' ? 'ไฟล์สำรองไม่ถูกต้อง' : 'Invalid backup JSON file.');
    }
  };
  reader.readAsText(file);
}
