/* Boogie & Burn — js/movemap.js
 * Interactive Disco Move Map: Front/Back 3D-flip silhouette, curved muscle zones,
 * Option 2 bilingual move list ([Form Guide] + inline [🍸 X Pours ▾] accordion),
 * and live longest-key-first matching against WORKOUTS (recipes.json) and PHASE_DATA.
 * Load after js/features.js. */
(function () {
  var MM_I18N = {
    en: {
      nav_movemap: 'Move Map',
      mm_title: 'Tap Your Target',
      mm_flip_back: 'Back',
      mm_flip_front: 'Front',
      mm_view_front: 'Front View · Tap a Zone',
      mm_view_back: 'Back View · Tap a Zone',
      mm_tap_prompt: 'Tap any glowing area',
      mm_tap_sub: 'Pick a muscle group to browse moves & pours',
      mm_empty_prompt: 'Tap a muscle zone on the disco dancer (or a quick pill above) to explore matching moves and the cocktail pours that use them.',
      mm_loading: 'Loading move library…',
      mm_no_filter_hits: 'No moves match this filter in {zone}.',
      mm_filter_all: 'All',
      mm_filter_main: 'Workouts',
      mm_filter_mobility: 'Warm-Up / Cool-Down',
      mm_filter_zero: 'Zero Equip',
      mm_guide_btn: 'Form Guide',
      mm_pours_one: '🍸 1 Pour ▾',
      mm_pours_many: '🍸 {n} Pours ▾',
      mm_pours_hide: '🍸 Hide Pours ▴',
      mm_no_pours: '0 Main Pours',
      mm_phase_one: '🔥 1 Prep / Cool-Down ▾',
      mm_phase_many: '🔥 {n} Prep / Cool-Down ▾',
      mm_phase_hide: '🔥 Hide Blocks ▴',
      mm_pour_tap_hint: 'Tap a pour to open, or Preview to inspect moves:',
      mm_phase_hint: 'Featured in these warm-up / cool-down blocks (available via Start With Warm Up):',
      mm_moves_count: '{n} moves',
      mm_zero_tag: 'No Equip',
      mm_full_body_tag: 'Full Body',
      mm_preview_btn: 'Preview',
      mm_preview_hide: 'Hide Preview'
    },
    th: {
      nav_movemap: 'แผนที่ท่า',
      mm_title: 'เลือกจุดที่อยากปั้น',
      mm_flip_back: 'ด้านหลัง',
      mm_flip_front: 'ด้านหน้า',
      mm_view_front: 'ด้านหน้า · แตะเลือกจุด',
      mm_view_back: 'ด้านหลัง · แตะเลือกจุด',
      mm_tap_prompt: 'แตะบริเวณที่เรืองแสง',
      mm_tap_sub: 'เลือกส่วนของร่างกายเพื่อดูท่าและสูตรที่เกี่ยวข้อง',
      mm_empty_prompt: 'แตะโซนกล้ามเนื้อบนตัวนักเต้นดิสโก้ (หรือปุ่มด้านบน) เพื่อดูท่าออกกำลังกายและค็อกเทลเวิร์กเอาต์ที่มีท่านั้น',
      mm_loading: 'กำลังโหลดคลังท่าออกกำลังกาย…',
      mm_no_filter_hits: 'ไม่มีท่าที่ตรงกับตัวกรองนี้ในโซน{zone}',
      mm_filter_all: 'ทั้งหมด',
      mm_filter_main: 'ท่าฝึกหลัก',
      mm_filter_mobility: 'วอร์มอัพ / คูลดาวน์',
      mm_filter_zero: 'ไม่ใช้อุปกรณ์',
      mm_guide_btn: 'วิธีทำท่า',
      mm_pours_one: '🍸 1 สูตร ▾',
      mm_pours_many: '🍸 {n} สูตร ▾',
      mm_pours_hide: '🍸 ซ่อนสูตร ▴',
      mm_no_pours: 'ยังไม่มีในสูตรหลัก',
      mm_phase_one: '🔥 1 บล็อกวอร์ม/คูลดาวน์ ▾',
      mm_phase_many: '🔥 {n} บล็อกวอร์ม/คูลดาวน์ ▾',
      mm_phase_hide: '🔥 ซ่อนบล็อก ▴',
      mm_pour_tap_hint: 'แตะสูตรเพื่อเริ่มเล่น หรือกดดูตัวอย่างเพื่อเช็กท่า:',
      mm_phase_hint: 'อยู่ในชุดวอร์มอัพ / คูลดาวน์เหล่านี้ (เลือกใช้ได้จากปุ่มเริ่มพร้อมวอร์มอัพ):',
      mm_moves_count: '{n} ท่า',
      mm_zero_tag: 'ไม่ใช้อุปกรณ์',
      mm_full_body_tag: 'ทั่วร่างกาย',
      mm_preview_btn: 'ดูตัวอย่าง',
      mm_preview_hide: 'ซ่อนตัวอย่าง'
    }
  };

  if (typeof I18N !== 'undefined') {
    if (I18N.en) Object.assign(I18N.en, MM_I18N.en);
    if (I18N.th) Object.assign(I18N.th, MM_I18N.th);
  }

  var ZONES = {
    chest:          { en: 'Chest',              th: 'หน้าอก',            side: 'front' },
    shoulders_arms: { en: 'Shoulders & Arms',   th: 'หัวไหล่และแขน',      side: 'front' },
    core:           { en: 'Core & Abs',         th: 'แกนกลางและหน้าท้อง', side: 'front' },
    quads:          { en: 'Quads & Legs',       th: 'ต้นขาด้านหน้า',      side: 'front' },
    upper_back:     { en: 'Upper Back',         th: 'หลังส่วนบนและปีก',   side: 'back'  },
    triceps:        { en: 'Triceps',            th: 'หลังแขน',           side: 'back'  },
    glutes:         { en: 'Glutes & Hips',      th: 'ก้นและสะโพก',       side: 'back'  },
    hamstrings:     { en: 'Hamstrings',         th: 'ต้นขาด้านหลัง',      side: 'back'  },
    full_body:      { en: 'Full Body / Cardio', th: 'ทั่วร่างกาย / คาร์ดิโอ', side: 'both'  }
  };

  var mmState = {
    side: 'front',
    zone: null,
    filter: 'all',
    moves: [],
    poursBySlug: {},
    phasesBySlug: {},
    fallbackFetched: false,
    wired: false
  };

  function lang() {
    return (typeof state !== 'undefined' && state.lang === 'th') ? 'th' : 'en';
  }

  function t(key, vars) {
    var l = lang();
    var s = (MM_I18N[l] && MM_I18N[l][key]) || MM_I18N.en[key] || key;
    if (vars) {
      for (var k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) {
          s = s.replace('{' + k + '}', String(vars[k]));
        }
      }
    }
    return s;
  }

  function esc(str) {
    if (typeof mgEsc === 'function') return mgEsc(str);
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var ACRONYMS = {
    db: 'DB', kb: 'KB', rdl: 'RDL', sdhp: 'SDHP', ohp: 'OHP',
    cars: 'CARs', tgu: 'TGU', y: 'Y', t: 'T', w: 'W'
  };

  function formatMoveName(move) {
    var raw = (move.keys && move.keys[0]) ? move.keys[0] : String(move.slug || '').replace(/-/g, ' ');
    return raw.split(/\s+/).map(function (word) {
      var low = word.toLowerCase();
      if (ACRONYMS[low]) return ACRONYMS[low];
      if (low === 'v-up') return 'V-Up';
      if (low === 'y-t-w') return 'Y-T-W';
      if (low === 'worlds') return "World's";
      if (low === 'childs') return "Child's";
      return word.charAt(0).toUpperCase() + word.slice(1);
    }).join(' ');
  }

  var PLURAL_MAP = {
    squats: 'squat', lunges: 'lunge', pushups: 'pushup', situps: 'situp',
    ups: 'up', rows: 'row', presses: 'press', raises: 'raise', curls: 'curl',
    kicks: 'kick', crunches: 'crunch', bridges: 'bridge', thrusts: 'thrust',
    swings: 'swing', burpees: 'burpee', climbers: 'climber', twists: 'twist',
    drops: 'drop', taps: 'tap', walks: 'walk', hops: 'hop', circles: 'circle',
    jacks: 'jack', punches: 'punch', makers: 'maker', lifts: 'lift',
    rdls: 'rdl', steps: 'step', overs: 'over', holds: 'hold', rocks: 'rock',
    carries: 'carry', cleans: 'clean', snatches: 'snatch', pulls: 'pull',
    dips: 'dip', stretches: 'stretch', deadlifts: 'deadlift', thrusters: 'thruster',
    abductions: 'abduction', walkouts: 'walkout', rockers: 'rocker',
    mornings: 'morning', bugs: 'bug', pulldowns: 'pulldown', openers: 'opener',
    folds: 'fold', windmills: 'windmill', skullcrushers: 'skullcrusher',
    pressups: 'pushup', knees: 'knee', bands: 'band'
  };

  function normalizeForMatch(str) {
    var s = String(str || '')
      .toLowerCase()
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
    if (!s) return '';
    return s.split(' ').map(function (tok) {
      return PLURAL_MAP[tok] || tok;
    }).join(' ');
  }

  function loadMovesSource() {
    if (typeof BASE_MOVES !== 'undefined' && Array.isArray(BASE_MOVES) && BASE_MOVES.length) {
      mmState.moves = BASE_MOVES.slice();
      return true;
    }
    if (!mmState.fallbackFetched && typeof fetch === 'function') {
      mmState.fallbackFetched = true;
      fetch('./data/moves.json', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          var arr = Array.isArray(d) ? d : (d && d.moves);
          if (arr && arr.length) {
            mmState.moves = arr;
            rebuildPourMatches();
            if (typeof state !== 'undefined' && state.currentView === 'movemap') {
              renderMoveMapView();
            }
          }
        })
        .catch(function () {});
    }
    return mmState.moves.length > 0;
  }

  // Build longest-key-first index so specific moves (e.g. "plank shoulder tap",
  // "deficit bulgarian split squat", "single leg rdl") always match ahead of
  // shorter parent keys ("plank", "bulgarian split squat", "rdl").
  function buildKeyMatcher(moves) {
    var entries = [];
    var seen = {};
    for (var i = 0; i < moves.length; i++) {
      var m = moves[i];
      var rawKeys = (Array.isArray(m.keys) ? m.keys.slice() : []);
      if (m.slug) rawKeys.push(String(m.slug).replace(/-/g, ' '));
      for (var j = 0; j < rawKeys.length; j++) {
        var nk = normalizeForMatch(rawKeys[j]);
        if (!nk || nk.length < 3) continue;
        var dedup = nk + '|' + m.slug;
        if (seen[dedup]) continue;
        seen[dedup] = true;
        entries.push({ key: nk, len: nk.length, slug: m.slug });
      }
    }
    entries.sort(function (a, b) { return b.len - a.len; });
    return entries;
  }

  function matchLineToSlugs(line, matcher) {
    var found = [];
    var fullNorm = ' ' + normalizeForMatch(line) + ' ';
    if (fullNorm.length < 4) return found;

    // 1. Longest-key-first match on the full line
    for (var i = 0; i < matcher.length; i++) {
      if (fullNorm.indexOf(' ' + matcher[i].key + ' ') !== -1) {
        found.push(matcher[i].slug);
        break;
      }
    }

    // 2. If the line has a swap or combo separator (" + " or " or "), check sub-segments too
    if (/[+/]|\bor\b/i.test(line)) {
      var parts = String(line).split(/\s*\+\s*|\s+\bor\b\s+|\s*\/\s*/i);
      if (parts.length > 1) {
        for (var p = 0; p < parts.length; p++) {
          var pn = ' ' + normalizeForMatch(parts[p]) + ' ';
          if (pn.length < 5) continue;
          for (var j = 0; j < matcher.length; j++) {
            if (pn.indexOf(' ' + matcher[j].key + ' ') !== -1) {
              if (found.indexOf(matcher[j].slug) === -1) found.push(matcher[j].slug);
              break;
            }
          }
        }
      }
    }
    return found;
  }

  function rebuildPourMatches() {
    var poursMap = {};
    var phasesMap = {};
    if (!mmState.moves.length) {
      mmState.poursBySlug = poursMap;
      mmState.phasesBySlug = phasesMap;
      return;
    }

    var matcher = buildKeyMatcher(mmState.moves);

    // Match against live WORKOUTS (recipes.json + custom recipes)
    if (typeof WORKOUTS !== 'undefined' && Array.isArray(WORKOUTS)) {
      for (var wi = 0; wi < WORKOUTS.length; wi++) {
        var w = WORKOUTS[wi];
        if (!w || !Array.isArray(w.moves)) continue;
        var matchedInWorkout = {};
        for (var mi = 0; mi < w.moves.length; mi++) {
          var slugs = matchLineToSlugs(w.moves[mi], matcher);
          for (var si = 0; si < slugs.length; si++) {
            var sl = slugs[si];
            if (!matchedInWorkout[sl]) {
              matchedInWorkout[sl] = true;
              if (!poursMap[sl]) poursMap[sl] = [];
              poursMap[sl].push(wi);
            }
          }
        }
      }
    }

    // Match against warm-up & cool-down blocks (PHASE_DATA) for mobility moves
    if (typeof PHASE_DATA !== 'undefined' && PHASE_DATA) {
      var blocks = []
        .concat(Array.isArray(PHASE_DATA.warmupBlocks) ? PHASE_DATA.warmupBlocks.map(function (b) { return { type: 'warmup', block: b }; }) : [])
        .concat(Array.isArray(PHASE_DATA.cooldownBlocks) ? PHASE_DATA.cooldownBlocks.map(function (b) { return { type: 'cooldown', block: b }; }) : []);
      for (var bi = 0; bi < blocks.length; bi++) {
        var bObj = blocks[bi].block;
        var bMoves = bObj && (bObj.moves || bObj.items || []);
        if (!Array.isArray(bMoves)) continue;
        var matchedInBlock = {};
        for (var bmi = 0; bmi < bMoves.length; bmi++) {
          var line = typeof bMoves[bmi] === 'string' ? bMoves[bmi] : (bMoves[bmi].en || bMoves[bmi].name || '');
          var bSlugs = matchLineToSlugs(line, matcher);
          for (var bsi = 0; bsi < bSlugs.length; bsi++) {
            var bsl = bSlugs[bsi];
            if (!matchedInBlock[bsl]) {
              matchedInBlock[bsl] = true;
              if (!phasesMap[bsl]) phasesMap[bsl] = [];
              phasesMap[bsl].push({ type: blocks[bi].type, block: bObj });
            }
          }
        }
      }
    }

    mmState.poursBySlug = poursMap;
    mmState.phasesBySlug = phasesMap;
  }

  function isMobilityMove(move) {
    return move && (move.category === 'Warm-Up' || move.category === 'Cool-Down');
  }

  function getZoneMoves(zoneKey) {
    return mmState.moves
      .filter(function (m) {
        return Array.isArray(m.zones) && m.zones.indexOf(zoneKey) !== -1;
      })
      .sort(function (a, b) {
        var posDiff = a.zones.indexOf(zoneKey) - b.zones.indexOf(zoneKey);
        if (posDiff !== 0) return posDiff;
        var mobDiff = (isMobilityMove(a) ? 1 : 0) - (isMobilityMove(b) ? 1 : 0);
        if (mobDiff !== 0) return mobDiff;
        return (Number(a.id) || 0) - (Number(b.id) || 0);
      });
  }

  function applyMoveFilter(list) {
    if (mmState.filter === 'main') {
      return list.filter(function (m) { return m.category !== 'Warm-Up' && m.category !== 'Cool-Down'; });
    }
    if (mmState.filter === 'mobility') {
      return list.filter(function (m) { return m.category === 'Warm-Up' || m.category === 'Cool-Down'; });
    }
    if (mmState.filter === 'zero') {
      return list.filter(function (m) { return !!m.zeroEquipment; });
    }
    return list;
  }

  function openFormGuideForMove(move) {
    var displayName = formatMoveName(move);
    if (typeof playSoftClick === 'function') playSoftClick();

    // Primary path: call the app's native #move-guide-modal opener
    if (typeof window.openMoveGuide === 'function') {
      window.openMoveGuide(displayName);
      return;
    }

    // Safe fallback if native opener isn't exposed: render directly into #move-guide-modal
    var modal = document.getElementById('move-guide-modal');
    var kicker = document.getElementById('mg-kicker');
    var title = document.getElementById('mg-title');
    var body = document.getElementById('mg-body');
    if (!modal || !body) return;

    var isTh = lang() === 'th';
    if (kicker) kicker.textContent = (move.category || 'Form Guide') + (move.format ? ' • ' + move.format : '');
    if (title) title.textContent = displayName;
    var cues = (isTh && Array.isArray(move.th) && move.th.length) ? move.th : (move.en || []);
    var muscles = (isTh && move.musclesTh) ? move.musclesTh : (move.musclesEn || '');
    body.innerHTML =
      (move.imgPath ? '<img src="' + esc(move.imgPath) + '" alt="' + esc(displayName) + '" class="w-full max-h-56 object-contain rounded-2xl bg-nocturnal/75 mb-3 block" onerror="this.style.display=\'none\'" />' : '') +
      (muscles ? '<div class="font-mono text-[11px] font-bold text-peach mb-2">' + esc(muscles) + '</div>' : '') +
      '<ol class="list-decimal list-inside space-y-1.5 text-xs text-cream/95 leading-relaxed">' +
      cues.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') +
      '</ol>';
    modal.style.display = 'flex';
  }

  function renderHeader() {
    var flipText = document.getElementById('mm-flip-btn-text');
    var viewPill = document.getElementById('mm-view-pill');
    var sparkleFront = document.getElementById('mm-sparkle-label-front');
    var sparkleBack = document.getElementById('mm-sparkle-label-back');
    if (flipText) flipText.textContent = mmState.side === 'front' ? t('mm_flip_back') : t('mm_flip_front');
    if (viewPill) viewPill.textContent = mmState.side === 'front' ? t('mm_view_front') : t('mm_view_back');
    if (sparkleFront) sparkleFront.textContent = t('mm_full_body_tag');
    if (sparkleBack) sparkleBack.textContent = t('mm_full_body_tag');
  }

  function renderPills() {
    var container = document.getElementById('mm-quick-pills');
    if (!container) return;
    container.innerHTML = '';
    var isTh = lang() === 'th';

    Object.keys(ZONES).forEach(function (key) {
      var info = ZONES[key];
      if (info.side !== mmState.side && info.side !== 'both') return;
      var count = getZoneMoves(key).length;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mm-pill' + (mmState.zone === key ? ' active' : '');
      btn.textContent = (isTh ? info.th : info.en) + ' (' + count + ')';
      btn.onclick = function () {
        if (typeof playSoftClick === 'function') playSoftClick();
        selectZone(key);
      };
      container.appendChild(btn);
    });
  }

  function renderFilterChips() {
    var row = document.getElementById('mm-filter-row');
    if (!row) return;
    row.style.display = mmState.zone ? 'flex' : 'none';
    var btns = row.querySelectorAll('[data-mm-filter]');
    for (var i = 0; i < btns.length; i++) {
      var fKey = btns[i].getAttribute('data-mm-filter');
      btns[i].classList.toggle('active', fKey === mmState.filter);
    }
  }

  function buildFallbackPreviewHTML(w) {
    var isTh = lang() === 'th';
    var modeGuide = (typeof MODE_GUIDES !== 'undefined' && (MODE_GUIDES[lang()] || MODE_GUIDES.en))
      ? ((MODE_GUIDES[lang()] || MODE_GUIDES.en)[w.mode] || '')
      : '';
    var timeTxt = w.minTime + (isTh ? ' นาที' : ' min');
    var movesList = Array.isArray(w.moves) ? w.moves : [];
    var trFn = typeof trDynamicText === 'function' ? trDynamicText : function (s) { return s; };
    return '' +
      '<div class="flex items-start gap-2">' +
        '<span class="px-1.5 py-0.5 rounded bg-oxblood font-mono text-[9px] font-bold uppercase text-mustard shrink-0">' + esc(w.mode) + '</span>' +
        (modeGuide ? '<p class="text-[11px] leading-snug">' + esc(modeGuide) + '</p>' : '') +
      '</div>' +
      '<div>' +
        '<span class="font-mono text-[9px] font-bold uppercase tracking-wider text-mustard block">' + esc(isTh ? 'ระยะเวลา' : 'Duration') + '</span>' +
        '<span class="text-xs font-bold">' + esc(timeTxt) + '</span>' +
      '</div>' +
      '<div>' +
        '<span class="font-mono text-[9px] font-bold uppercase tracking-wider text-mustard block">' + esc(isTh ? 'รายการท่า' : 'Movements') + '</span>' +
        '<ul class="text-xs leading-snug space-y-0.5 mt-1">' +
          movesList.map(function (m) { return '<li>◆ ' + esc(trFn(m)) + '</li>'; }).join('') +
        '</ul>' +
      '</div>';
  }

  function createPourCard(w, wIdx, isTh) {
    var card = document.createElement('div');
    card.className = 'mm-pour-card';

    var glassSvg = (typeof getGlassSVG === 'function') ? getGlassSVG(w.glass) : '';
    var energyTxt = (typeof trEnergy === 'function') ? trEnergy(w.energy) : w.energy;
    var timeUnit = isTh ? ' นาที' : 'm';

    var openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'mm-pour-open';
    openBtn.setAttribute('data-mm-pour-idx', String(wIdx));
    openBtn.innerHTML =
      '<div class="flex items-center gap-2.5 min-w-0">' +
        '<div class="mm-pour-glass" aria-hidden="true">' + glassSvg + '</div>' +
        '<div class="min-w-0">' +
          '<div class="mm-pour-name truncate"><span class="font-mono text-[10px] text-mustard mr-1">#' + esc(w.num) + '</span>' + esc(w.name) + '</div>' +
          '<div class="mm-pour-meta">' + esc(w.mode + ' • ' + energyTxt + ' • ' + w.minTime + timeUnit) + '</div>' +
        '</div>' +
      '</div>' +
      '<span class="font-mono text-[10px] font-bold text-mustard shrink-0">→</span>';

    openBtn.addEventListener('click', function () {
      if (window.bbUI && typeof window.bbUI.sessionBusy === 'function' && window.bbUI.sessionBusy()) {
        return;
      }
      openBtn.setAttribute('data-idx', String(wIdx));
      if (typeof window.bbAction === 'function') {
        window.bbAction('select-card', openBtn);
      }
    });

    card.appendChild(openBtn);

    // Reuse the app's native Full Menu / My Plan preview drawer when available
    if (window.bbUI && typeof window.bbUI.preview === 'function') {
      var pv = window.bbUI.preview(w);
      pv.button.className = 'mm-pour-preview-btn';
      pv.drawer.classList.add('mm-pour-preview-drawer');
      pv.button.addEventListener('click', function () {
        if (typeof playSoftClick === 'function') playSoftClick();
        var isOpen = pv.drawer.style.display !== 'none';
        card.classList.toggle('is-preview-open', isOpen);
        pv.button.classList.toggle('open', isOpen);
      });
      card.appendChild(pv.button);
      card.appendChild(pv.drawer);
    } else {
      var pvBtn = document.createElement('button');
      pvBtn.type = 'button';
      pvBtn.className = 'mm-pour-preview-btn';
      pvBtn.setAttribute('aria-expanded', 'false');
      pvBtn.textContent = t('mm_preview_btn');

      var pvDrawer = document.createElement('div');
      pvDrawer.className = 'space-y-2 pt-2 mm-pour-preview-drawer';
      pvDrawer.style.display = 'none';

      pvBtn.addEventListener('click', function () {
        if (typeof playSoftClick === 'function') playSoftClick();
        var open = pvDrawer.style.display === 'none';
        if (open && !pvDrawer.innerHTML) pvDrawer.innerHTML = buildFallbackPreviewHTML(w);
        pvDrawer.style.display = open ? '' : 'none';
        pvBtn.textContent = open ? t('mm_preview_hide') : t('mm_preview_btn');
        pvBtn.setAttribute('aria-expanded', String(open));
        card.classList.toggle('is-preview-open', open);
        pvBtn.classList.toggle('open', open);
      });

      card.appendChild(pvBtn);
      card.appendChild(pvDrawer);
    }

    return card;
  }

  function renderMoveList() {
    var titleEl = document.getElementById('mm-readout-title');
    var subEl = document.getElementById('mm-readout-sub');
    var countEl = document.getElementById('mm-readout-count');
    var listEl = document.getElementById('mm-move-list');
    if (!listEl) return;

    var isTh = lang() === 'th';
    renderFilterChips();

    if (!mmState.moves.length) {
      if (titleEl) titleEl.textContent = t('mm_tap_prompt');
      if (subEl) subEl.textContent = t('mm_loading');
      if (countEl) countEl.textContent = '…';
      listEl.innerHTML = '<div class="mm-empty-prompt">' + esc(t('mm_loading')) + '</div>';
      return;
    }

    if (!mmState.zone) {
      if (titleEl) titleEl.textContent = t('mm_tap_prompt');
      if (subEl) subEl.textContent = t('mm_tap_sub');
      if (countEl) countEl.textContent = t('mm_moves_count', { n: mmState.moves.length });
      listEl.innerHTML = '<div class="mm-empty-prompt">' + esc(t('mm_empty_prompt')) + '</div>';
      return;
    }

    var info = ZONES[mmState.zone];
    var zoneMoves = getZoneMoves(mmState.zone);
    var filtered = applyMoveFilter(zoneMoves);

    if (titleEl) titleEl.textContent = isTh ? info.th : info.en;
    if (subEl) subEl.textContent = isTh ? info.en : info.th;
    if (countEl) {
      var countText = filtered.length !== zoneMoves.length
        ? (filtered.length + '/' + zoneMoves.length)
        : String(filtered.length);
      countEl.textContent = t('mm_moves_count', { n: countText });
    }

    listEl.innerHTML = '';
    if (!filtered.length) {
      listEl.innerHTML = '<div class="mm-empty-prompt">' +
        esc(t('mm_no_filter_hits', { zone: isTh ? info.th : info.en })) +
        '</div>';
      return;
    }

    filtered.forEach(function (move) {
      var card = document.createElement('div');
      card.className = 'mm-move-card';

      var displayName = formatMoveName(move);
      var muscles = (isTh && move.musclesTh) ? move.musclesTh : (move.musclesEn || '');
      var pourIndices = mmState.poursBySlug[move.slug] || [];
      var phaseMatches = mmState.phasesBySlug[move.slug] || [];

      var hasPours = pourIndices.length > 0;
      var hasPhases = !hasPours && phaseMatches.length > 0;

      var poursBtnLabel = hasPours
        ? (pourIndices.length === 1 ? t('mm_pours_one') : t('mm_pours_many', { n: pourIndices.length }))
        : (hasPhases
          ? (phaseMatches.length === 1 ? t('mm_phase_one') : t('mm_phase_many', { n: phaseMatches.length }))
          : t('mm_no_pours'));

      var poursBtnClass = (hasPours || hasPhases) ? 'mm-chip mm-chip-pours' : 'mm-chip mm-chip-muted';

      card.innerHTML =
        '<div class="mm-move-row">' +
          '<div class="mm-move-thumb" role="button" tabindex="0" aria-label="' + esc(t('mm_guide_btn') + ': ' + displayName) + '">' +
            '<img src="' + esc(move.imgPath || '') + '" alt="' + esc(displayName) + '" loading="lazy" />' +
            '<span class="mm-thumb-fallback">#' + esc(move.id) + '</span>' +
          '</div>' +
          '<div class="mm-move-main">' +
            '<div class="mm-move-title-line">' +
              '<div class="mm-move-name">' + esc(displayName) + '</div>' +
              '<span class="mm-move-cat">' + esc(move.category || '') + '</span>' +
            '</div>' +
            '<div class="mm-move-muscles">' + esc(muscles) + '</div>' +
            '<div class="mm-move-chips">' +
              '<button type="button" class="mm-chip mm-chip-guide">' + esc(t('mm_guide_btn')) + '</button>' +
              '<button type="button" class="' + poursBtnClass + '"' + ((hasPours || hasPhases) ? '' : ' disabled') + '>' + esc(poursBtnLabel) + '</button>' +
              (move.zeroEquipment ? '<span class="mm-zero-tag">' + esc(t('mm_zero_tag')) + '</span>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="mm-pours-drawer"></div>';

      var imgEl = card.querySelector('.mm-move-thumb img');
      var thumbEl = card.querySelector('.mm-move-thumb');
      if (imgEl && thumbEl) {
        imgEl.addEventListener('error', function () { thumbEl.classList.add('no-img'); });
      }

      var openGuide = function () { openFormGuideForMove(move); };
      if (thumbEl) {
        thumbEl.addEventListener('click', openGuide);
        thumbEl.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGuide(); }
        });
      }
      var nameEl = card.querySelector('.mm-move-name');
      if (nameEl) nameEl.addEventListener('click', openGuide);
      var guideBtn = card.querySelector('.mm-chip-guide');
      if (guideBtn) guideBtn.addEventListener('click', openGuide);

      var poursBtn = card.querySelector('.mm-chip-pours');
      var drawer = card.querySelector('.mm-pours-drawer');

      if (poursBtn && drawer && (hasPours || hasPhases)) {
        poursBtn.addEventListener('click', function () {
          if (typeof playSoftClick === 'function') playSoftClick();
          var isOpen = card.classList.toggle('expanded');
          poursBtn.classList.toggle('open', isOpen);
          if (hasPours) {
            poursBtn.textContent = isOpen ? t('mm_pours_hide') : poursBtnLabel;
          } else {
            poursBtn.textContent = isOpen ? t('mm_phase_hide') : poursBtnLabel;
          }

          if (isOpen && !drawer.dataset.populated) {
            drawer.dataset.populated = '1';
            if (hasPours) {
              drawer.innerHTML = '';
              var hintEl = document.createElement('p');
              hintEl.className = 'mm-pours-hint';
              hintEl.textContent = t('mm_pour_tap_hint');
              var pList = document.createElement('div');
              pList.className = 'mm-pours-list';

              for (var pi = 0; pi < pourIndices.length; pi++) {
                var wIdx = pourIndices[pi];
                var w = WORKOUTS[wIdx];
                if (!w) continue;
                pList.appendChild(createPourCard(w, wIdx, isTh));
              }

              drawer.appendChild(hintEl);
              drawer.appendChild(pList);
            } else {
              var pHtml = '<p class="mm-pours-hint">' + esc(t('mm_phase_hint')) + '</p><div class="mm-pours-list">';
              for (var qi = 0; qi < phaseMatches.length; qi++) {
                var pm = phaseMatches[qi];
                var bName = (isTh && pm.block.nameTh) ? pm.block.nameTh : (pm.block.name || pm.block.title || pm.block.id);
                var bIcon = pm.type === 'warmup' ? '🔥 ' : '🧊 ';
                pHtml += '<div class="mm-phase-note">' + bIcon + '<strong>' + esc(bName) + '</strong></div>';
              }
              pHtml += '</div>';
              drawer.innerHTML = pHtml;
            }
          }
        });
      }

      listEl.appendChild(card);
    });
  }

  function selectZone(zoneKey) {
    mmState.zone = zoneKey;
    var view = document.getElementById('movemap-view');
    if (view) {
      view.querySelectorAll('.mm-zone').forEach(function (el) {
        el.classList.toggle('active', el.getAttribute('data-zone') === zoneKey);
      });
    }
    renderPills();
    renderMoveList();
    var scrollBody = document.getElementById('mm-scroll-body');
    if (scrollBody) scrollBody.scrollTop = 0;
  }

  function wireEventsOnce() {
    if (mmState.wired) return;
    var view = document.getElementById('movemap-view');
    if (!view) return;
    mmState.wired = true;

    var flipBtn = document.getElementById('mm-flip-btn');
    var stageCard = document.getElementById('mm-stage-card');
    if (flipBtn && stageCard) {
      flipBtn.addEventListener('click', function () {
        if (typeof playSoftClick === 'function') playSoftClick();
        mmState.side = mmState.side === 'front' ? 'back' : 'front';
        stageCard.classList.toggle('is-flipped', mmState.side === 'back');
        renderHeader();
        renderPills();
      });
    }

    view.querySelectorAll('.mm-zone').forEach(function (el) {
      el.addEventListener('click', function () {
        if (typeof playSoftClick === 'function') playSoftClick();
        selectZone(el.getAttribute('data-zone'));
      });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (typeof playSoftClick === 'function') playSoftClick();
          selectZone(el.getAttribute('data-zone'));
        }
      });
    });

    var filterRow = document.getElementById('mm-filter-row');
    if (filterRow) {
      filterRow.querySelectorAll('[data-mm-filter]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (typeof playSoftClick === 'function') playSoftClick();
          mmState.filter = btn.getAttribute('data-mm-filter') || 'all';
          renderMoveList();
          var scrollBody = document.getElementById('mm-scroll-body');
          if (scrollBody) scrollBody.scrollTop = 0;
        });
      });
    }
  }

  function refreshMoveMapData() {
    loadMovesSource();
    rebuildPourMatches();
    if (typeof state !== 'undefined' && state.currentView === 'movemap') {
      renderMoveMapView();
    }
  }

  function renderMoveMapView() {
    wireEventsOnce();
    loadMovesSource();
    rebuildPourMatches();
    renderHeader();
    renderPills();
    renderMoveList();
  }

  window.renderMoveMapView = renderMoveMapView;
  window.refreshMoveMapData = refreshMoveMapData;

  // Apply newly injected Move Map labels (nav_movemap, mm_title, etc.) right away
  if (typeof applyStaticTranslations === 'function') {
    applyStaticTranslations();
  }
  refreshMoveMapData();
})();
