/* User-created recipes: storage, catalog registration, backup hooks and the builder
 * (start screen: blank / copy / resume / edit, then 3 steps).
 * Loads after workout.js and BEFORE app.js so custom recipes exist before any remote data or deep link.
 * Storage key bb_custom_recipes; backup field customRecipes. */
(function () {
  var KEY = 'bb_custom_recipes';
  var MODES = ['FOR TIME', 'AMRAP', 'EMOM', 'TABATA'];
  var ENERGIES = ['Energetic', 'Active', 'Neutral', 'Lazy'];
  var TAGS = [['beginner-friendly', 'tag_beginner'], ['zero-equipment', 'tag_zero_equip']];
  var RATIOS = [[20, 10], [30, 15], [40, 20], [30, 30]];
  var copyFilters = null;
  var tabataPick = {}; // on-card ratio / rest choices, per custom recipe, this visit only
  var draft = null;    // survives closing the builder by accident

  // Names and moves are rendered with innerHTML by several existing screens, so markup characters never get stored.
  function text(v, max) { return String(v == null ? '' : v).replace(/[<>"`\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, max); }
  function int(v, min, max, d) { var n = parseInt(v, 10); return isNaN(n) ? d : Math.min(max, Math.max(min, n)); }
  function reps(v) { var s = String(v || '').trim().toLowerCase(); return /^[1-9]\d{0,2}s?$/.test(s) ? s : ''; }

  function clean(r) {
    if (!r || typeof r !== 'object' || !/^custom-[a-z0-9-]+$/.test(r.id) || MODES.indexOf(r.mode) < 0) return null;
    var moves = (Array.isArray(r.moves) ? r.moves : []).map(function (m) {
      return { name: text(m && m.name, 60), reps: reps(m && m.reps) };
    }).filter(function (m) { return m.name; }).slice(0, 12);
    var name = text(r.name, 60);
    if (!name || !moves.length) return null;
    var areas = (Array.isArray(r.areas) ? r.areas : []).filter(function (a) { return TARGET_AREA_IDS.indexOf(a) > -1; });
    var out = {
      id: r.id, n: int(r.n, 1, 9999, 1), name: name, mode: r.mode,
      energy: ENERGIES.indexOf(r.energy) > -1 ? r.energy : 'Active',
      areas: areas.length ? areas : ['full'],
      tags: TAGS.map(function (t) { return t[0]; }).filter(function (t) { return Array.isArray(r.tags) && r.tags.indexOf(t) > -1; }),
      moves: moves,
      work: int(r.work, 5, 180, 20), rest: int(r.rest, 0, 180, 10), perBlock: int(r.perBlock, 2, 16, 8),
      blocks: int(r.blocks, 1, 4, 2), blockRest: int(r.blockRest, 0, 300, 60),
      workMins: int(r.workMins, 1, 20, Math.max(1, moves.length)), rounds: int(r.rounds, 1, 20, 3),
      mins: int(r.mins, 1, 90, 20)
    };
    if (+r.updatedAt > 0) out.updatedAt = +r.updatedAt; // only present once a recipe has been edited
    return out;
  }

  // Stored parameters -> the same object shape the timers, card, checklist and receipt already read.
  function build(r) {
    function d(lang, k) { return I18N[lang][k] || I18N.en[k]; }
    var secs = r.mins * 60, en, th, formatOptions = null;
    if (r.mode === 'TABATA') {
      secs = r.blocks * r.perBlock * (r.work + r.rest) + (r.blocks - 1) * r.blockRest;
      en = r.perBlock + ' intervals per block • ' + r.work + 's Work / ' + r.rest + 's Rest';
      th = r.perBlock + ' ช่วงต่อบล็อก • ลุย ' + r.work + ' วิ / พัก ' + r.rest + ' วิ';
    } else if (r.mode === 'EMOM') {
      secs = r.rounds * r.workMins * 60 + (r.rounds - 1) * r.blockRest;
      formatOptions = [{ rounds: r.rounds, label: r.rounds + ' Rounds' }];
      en = r.rounds + ' × ' + r.workMins + '-Min EMOM • one move each minute' + (r.rounds > 1 && r.blockRest ? ' • ' + r.blockRest + 's rest between' : '');
      th = r.rounds + ' รอบ × EMOM ' + r.workMins + ' นาที • นาทีละหนึ่งท่า' + (r.rounds > 1 && r.blockRest ? ' • พัก ' + r.blockRest + ' วิ' : '');
    } else if (r.mode === 'AMRAP') {
      formatOptions = [{ mins: r.mins, label: r.mins + ' Min' }];
      en = r.mins + '-Min AMRAP • as many rounds as possible';
      th = 'AMRAP ' + r.mins + ' นาที • ทำให้ได้มากรอบที่สุด';
    } else {
      en = r.rounds + (r.rounds > 1 ? ' Rounds' : ' Round') + ' For Time • ' + r.mins + ' min cap';
      th = r.rounds + ' รอบ จับเวลา • ไม่เกิน ' + r.mins + ' นาที';
    }
    var mins = Math.max(1, Math.ceil(secs / 60));
    return {
      id: r.id, num: 'C' + r.n, custom: true, name: r.name, mode: r.mode, energy: r.energy,
      targetAreas: r.areas.slice(), tags: r.tags.slice(), glass: GLASS_TYPES[r.n % GLASS_TYPES.length],
      minTime: mins, defaultTargetMins: mins, formatOptions: formatOptions,
      moves: r.moves.map(function (m) { return (m.reps ? m.reps + ' ' : '') + m.name; }),
      workSec: r.work, restSec: r.rest, restBetweenRoundsSec: r.blockRest, bracketsPerRound: r.perBlock,
      blocks: r.blocks, roundWorkMins: r.workMins, rounds: r.rounds,
      subtitle: en, subtitleTh: th, banner: en + ':', bannerTh: th + ':',
      muscles: r.areas.map(function (a) { return d('en', 'area_' + a); }).join(' · '),
      musclesTh: r.areas.map(function (a) { return d('th', 'area_' + a); }).join(' · '),
      stimulus: d('en', 'cr_stimulus'), stimulusTh: d('th', 'cr_stimulus'),
      vibe: d('en', 'cr_vibe'), vibeTh: d('th', 'cr_vibe'),
      swapNote: d('en', 'cr_swap'), swapNoteTh: d('th', 'cr_swap')
    };
  }

  function load() {
    try { var a = JSON.parse(localStorage.getItem(KEY)); return (Array.isArray(a) ? a : []).map(clean).filter(Boolean); }
    catch (e) { return []; }
  }
  var saved = load();
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(saved)); return true; }
    catch (e) { showToast(I18N[state.lang].mp_save_fail); return false; }
  }
  function register(r) { if (!WORKOUTS.some(function (w) { return w.id === r.id; })) WORKOUTS.push(build(r)); }
  saved.forEach(register);

  window.bbCustomRecipes = function () { return saved.map(build); };
  window.bbRecipeBackup = function () { return saved; };
  window.bbImportRecipes = function (list) {
    var added = 0, updated = 0;
    (Array.isArray(list) ? list : []).forEach(function (raw) {
      var r = clean(raw);
      if (!r) return;
      var mine = saved.filter(function (s) { return s.id === r.id; })[0];
      if (!mine) { saved.push(r); register(r); added++; }
      // A newer edit from another device wins; an older backup never overwrites a later edit.
      else if ((r.updatedAt || 0) > (mine.updatedAt || 0) && !inSession(r.id)) { replace(r); updated++; }
    });
    if (added || updated) persist();
    return added;
  };

  /* TABATA settings: a custom recipe keeps its own ratio and never changes the built-in selection. */
  window.bbTabata = function (w) {
    var p = tabataPick[w.id] || {};
    return {
      workSec: p.work != null ? p.work : w.workSec, restSec: p.rest != null ? p.rest : w.restSec,
      blockRestSec: p.blockRest != null ? p.blockRest : w.restBetweenRoundsSec, perBlock: w.bracketsPerRound
    };
  };
  window.bbPickTabata = function (w, patch) { tabataPick[w.id] = Object.assign({}, tabataPick[w.id], patch); };

  /* ------------------------------------------------------------------ builder */
  function t(k, v) {
    var s = I18N[state.lang][k] || I18N.en[k] || k;
    for (var x in v) s = s.replace('{' + x + '}', String(v[x]));
    return s;
  }
  function moveKey(s) {
    var clean = String(s || '').replace(/&/g, ' ').replace(/\band\b/gi, ' ');
    var toks = (typeof mgTokens === 'function' ? mgTokens(clean) : clean.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/)).filter(Boolean);
    return toks.join(' ') || clean.toLowerCase().trim();
  }
  // Form Guide library first, then every move used by the built-in recipes.
  function library() {
    var seen = {}, out = [];
    function add(n) { n = text(n, 60); var k = n && moveKey(n); if (k && !seen[k]) { seen[k] = 1; out.push(n); } }
    MOVES.forEach(function (m) { add(mgFormatTitle(m)); });
    WORKOUTS.forEach(function (w) {
      if (w.custom) return;
      w.moves.forEach(function (line) { // "Min 4: 35s Plank" or "10 Lunges + 10 Twists" -> plain move names
        String(line).replace(/^(Station \d+|Odd Min|Even Min|Min \d+):\s*/i, '').split(' + ').forEach(function (part) { add(mgCleanLine(part)); });
      });
    });
    return out.sort(function (a, b) { return a.localeCompare(b); });
  }

  function newDraft() {
    return { name: '', mode: 'FOR TIME', energy: 'Active', areas: [], tags: [], moves: [],
      work: 20, rest: 10, perBlock: 8, blocks: 2, blockRest: 60, workMins: 0, rounds: 3, mins: 20 };
  }

  // True while this recipe's session is running, in lead-in, or still showing elapsed time on its card.
  function inSession(id) {
    var cur = WORKOUTS[state.activeIndex];
    if (!cur || cur.id !== id) return false;
    var card = document.getElementById('card-front-view');
    var onCard = state.currentView === 'lounge' && card.style.display !== 'none';
    return !!(state.timerRunning || state.prepRemaining || (state.elapsedSeconds && onCard));
  }

  // Swap an edited recipe in place: same id, number and catalog position, so favorites, plan days and history still resolve.
  function replace(r) {
    var i = saved.findIndex(function (s) { return s.id === r.id; });
    if (i > -1) saved[i] = r;
    var w = WORKOUTS.findIndex(function (x) { return x.id === r.id; });
    if (w > -1) WORKOUTS[w] = build(r); else register(r);
    // Choices keyed to the old move list / timing are no longer valid.
    delete tabataPick[r.id]; delete state.checkedMap[r.id]; delete state.selectedFormatOpt[r.id];
    if (window.bbRecipeRenamed) window.bbRecipeRenamed(r.id, r.name);
    var card = document.getElementById('card-front-view');
    if (w > -1 && w === state.activeIndex && state.currentView === 'lounge' && card.style.display !== 'none' && !isPhaseActive()) renderActiveWorkoutCard(false);
  }

  function draftFrom(r) {
    var f = JSON.parse(JSON.stringify(r));
    if (f.workMins === Math.max(1, f.moves.length)) f.workMins = 0; // keep "Auto" following the move count
    return f;
  }

  // Catalog workout -> editable draft. Station / Min prefixes are dropped; a leading rep count moves to the Reps box.
  function draftFromWorkout(w) {
    var mine = saved.filter(function (r) { return r.id === w.id; })[0];
    var f = newDraft(), base;
    if (mine) base = draftFrom(mine);
    else {
      var opts = w.formatOptions || [], target = w.defaultTargetMins || w.minTime;
      var opt = opts.filter(function (o) { return o.mins === target; })[0] || opts[1] || opts[0] || null;
      base = {
        mode: w.mode, energy: w.energy,
        areas: getRecipeTargetAreas(w).filter(function (a) { return TARGET_AREA_IDS.indexOf(a) > -1; }),
        tags: TAGS.map(function (g) { return g[0]; }).filter(function (g) { return getItemTags(w).indexOf(g) > -1; }),
        moves: w.moves.slice(0, 12).map(function (line) {
          var s = String(line).replace(/^(Station \d+|Odd Min|Even Min|Min \d+):\s*/i, '');
          var m = /^([1-9]\d{0,2}s?)\s+(.+)$/.exec(s);
          return { name: text(m ? m[2] : s, 60), reps: m ? m[1] : '' };
        })
      };
      if (w.mode === 'TABATA') {
        base.work = int(w.workSec, 5, 180, 20); base.rest = int(w.restSec, 0, 180, 10);
        base.perBlock = int(w.bracketsPerRound, 2, 16, 8); base.blockRest = int(w.restBetweenRoundsSec, 0, 180, 60);
      } else if (w.mode === 'EMOM') {
        var wm = getEmomSettings(w).workMins;
        base.workMins = wm === base.moves.length ? 0 : int(wm, 1, 20, 0);
        base.rounds = int(getEmomRounds(w, opt), 1, 10, 3);
        base.blockRest = int(getEmomSettings(w).restSec, 0, 180, 60);
      } else if (w.mode === 'AMRAP') base.mins = int((opt && opt.mins) || target, 4, 60, 20);
      else {
        base.rounds = int((opt && opt.rounds) || w.rounds, 1, 10, 1);
        base.mins = int((opt && opt.mins) || target, 5, 60, 20);
      }
    }
    Object.assign(f, base);
    delete f.id; delete f.n; delete f.updatedAt;
    var suffix = ' (' + t('cr_copy_suffix') + ')';
    f.name = text(w.name, 60 - suffix.length) + suffix;
    return f;
  }

  function removeRecipe(id) {
    var cur = WORKOUTS[state.activeIndex], i = WORKOUTS.findIndex(function (w) { return w.id === id; });
    if (cur && cur.id === id && (state.timerRunning || state.prepRemaining || state.elapsedSeconds)) { showToast(t('mp_busy')); return false; }
    saved = saved.filter(function (r) { return r.id !== id; });
    persist();
    if (i > -1) WORKOUTS.splice(i, 1);
    if (cur && cur.id === id) {
      state.activeIndex = 0;
      clearPhaseState(); clearPlanContext(); stopAllTimers();
      document.getElementById('card-front-view').style.display = 'none';
      document.getElementById('deck-back-view').style.display = 'block';
    } else state.activeIndex = Math.max(0, WORKOUTS.indexOf(cur));
    refresh();
    return true;
  }
  function refresh() {
    updateMoodPillsUI();
    if (state.currentView === 'menu') renderMenuList();
    if (state.currentView === 'plans') renderPlansView();
  }

  function open() {
    // step -1: start screen, -2: copy list, 0..2: the builder. editId is set while editing a saved recipe.
    var ui = window.bbUI, el = ui.el, f = null, step = -1, sure = null, editId = null, query = '';
    var d = ui.dialog(t('cr_kicker'), t('btn_create_recipe'));
    var head = el('div', 'font-mono text-[10px] font-bold uppercase tracking-wider text-peach shrink-0');
    var pane = el('div', 'min-h-0 flex-1 overflow-y-auto overscroll-contain space-y-3 pr-0.5');
    pane.style.minHeight = '55vh';
    var foot = el('div', 'grid grid-cols-2 gap-2 shrink-0');
    d.body.append(head, pane, foot);

    function label(s) { return el('div', 'font-mono text-[10px] font-bold uppercase tracking-wider text-peach mb-1.5', s); }
    function group(title, cols, items, isOn, pick) {
      var box = el('div'), grid = el('div', 'grid gap-1 ' + cols);
      items.forEach(function (it) {
        var b = el('button', (isOn(it[0]) ? MENU_PILL_ON : MENU_PILL_OFF) + ' min-h-[36px] leading-tight', it[1]);
        b.setAttribute('aria-pressed', String(!!isOn(it[0])));
        b.dataset.v = it[0];
        b.onclick = function () { var y = pane.scrollTop; pick(it[0]); draw(); pane.scrollTop = y; };
        grid.appendChild(b);
      });
      box.append(label(title), grid);
      return box;
    }
    function single(title, cols, key, items) {
      return group(title, cols, items, function (v) { return f[key] === v; }, function (v) { f[key] = v; });
    }
    function multi(title, cols, key, items) {
      return group(title, cols, items, function (v) { return f[key].indexOf(v) > -1; }, function (v) { toggleInList(f[key], v); });
    }
    function number(title, key, min, max, shown) {
      var box = el('label', 'block'), sel = el('select', ui.FIELD);
      for (var i = min; i <= max; i += (max > 60 ? 5 : 1)) {
        var o = el('option', '', shown ? shown(i) : String(i)); o.value = i; sel.appendChild(o);
      }
      if (+f[key] < min) f[key] = min; // e.g. a 4-min AMRAP switched to For Time (5-min minimum)
      sel.value = f[key]; sel.dataset.k = key;
      sel.onchange = function () { f[key] = +sel.value; };
      box.append(label(title), sel);
      return box;
    }
    function seconds(v) { return v + 's'; }

    function details() {
      var name = el('input', ui.FIELD);
      name.maxLength = 60; name.value = f.name; name.placeholder = t('cr_name_ph'); name.dataset.k = 'name';
      name.setAttribute('aria-label', t('cr_name'));
      name.oninput = function () { f.name = name.value; };
      var nameBox = el('div'); nameBox.append(label(t('cr_name')), name);
      pane.append(nameBox,
        single(t('cr_format'), 'grid-cols-4', 'mode', MODES.map(function (m) { return [m, m]; })),
        single(t('cr_energy'), 'grid-cols-4', 'energy', ENERGIES.map(function (e) { return [e, trEnergy(e)]; })),
        multi(t('cr_areas'), 'grid-cols-3', 'areas', TARGET_AREA_IDS.map(function (a) { return [a, t('area_' + a)]; })),
        multi(t('cr_tags'), 'grid-cols-2', 'tags', TAGS.map(function (g) { return [g[0], t(g[1])]; })));
      if (!editId) mineList();
    }

    function go(n) { step = n; sure = null; draw(); pane.scrollTop = 0; }
    function startEdit(r) {
      if (inSession(r.id)) return showToast(t('mp_busy'));
      editId = r.id; f = draftFrom(r); go(0);
    }

    function mineList() {
      if (!saved.length) return;
      var mine = el('div', 'space-y-1.5 pt-2 border-t border-cream/20');
      mine.appendChild(label(t('cr_mine')));
      saved.forEach(function (r) {
        var row = el('div', 'flex items-center gap-1.5');
        var run = el('button', ui.CTL + ui.DARK + ' flex-1 min-w-0 normal-case break-words', '#C' + r.n + ' ' + r.name);
        run.onclick = function () {
          if (ui.sessionBusy()) return;
          var idx = WORKOUTS.findIndex(function (w) { return w.id === r.id; });
          d.close(); if (idx > -1) ui.openWorkout(idx);
        };
        var edit = el('button', ui.CTL + ui.GOLD, t('cr_edit'));
        edit.dataset.edit = r.id;
        edit.onclick = function () { startEdit(r); };
        var del = el('button', ui.CTL + ui.DARK, sure === r.id ? t('cr_del_sure') : t('cr_del'));
        del.dataset.del = r.id;
        del.onclick = function () {
          if (sure !== r.id) sure = r.id; else if (removeRecipe(r.id)) sure = null;
          var y = pane.scrollTop; draw(); pane.scrollTop = y;
        };
        row.append(run, edit, del); mine.appendChild(row);
      });
      pane.appendChild(mine);
    }

    function start() {
      pane.appendChild(el('h4', 'font-display font-black text-lg text-cream', t('cr_start_q')));
      function choice(key, cls, text, fn) {
        var b = el('button', ui.CTL + cls + ' w-full', text);
        b.dataset.start = key; b.onclick = fn; pane.appendChild(b);
      }
      if (draft && (draft.name || draft.moves.length))
        choice('resume', ui.GOLD, t('cr_resume', { name: draft.name || t('cr_untitled') }), function () { f = draft; go(0); });
      choice('yes', ui.GOLD, t('cr_yes'), function () { f = draft = newDraft(); go(0); });
      choice('no', ui.DARK, t('cr_no'), function () { query = ''; go(-2); });
      mineList();
    }

    function copyList() {
      var cf = copyFilters || (copyFilters = ui.newFilters());
      pane.appendChild(el('h4', 'font-display font-black text-lg text-cream', t('cr_pick')));
      var search = el('input', ui.FIELD); search.maxLength = 80; search.value = query;
      search.placeholder = t('cr_pick_search'); search.setAttribute('aria-label', t('cr_pick_search')); search.dataset.k = 'copy-search';
      var results = el('div', 'space-y-2');
      function find() {
        query = search.value; var q = query.trim().toLowerCase(); results.innerHTML = '';
        WORKOUTS.forEach(function (w) {
          if (!ui.passes(w, cf)) return;
          if ([w.name, '#' + w.num, w.mode, ui.areas(w).join(' ')].join(' ').toLowerCase().indexOf(q) < 0) return;
          var card = el('div', 'rounded-2xl bg-nocturnal/85 border border-cream/30 p-2.5 space-y-2');
          var title = el('div', 'font-display font-bold text-base leading-tight break-words', '#' + w.num + ' ' + w.name);
          var meta = el('div', 'font-mono text-[10px] text-peach', w.mode + ' • ' + trEnergy(w.energy) + ' • ' + ui.areas(w).join(' · '));
          var btns = el('div', 'grid grid-cols-2 gap-2'), pv = ui.preview(w);
          var use = el('button', ui.CTL + ui.GOLD, t('cr_clone'));
          use.dataset.clone = w.id;
          use.onclick = function () { f = draft = draftFromWorkout(w); go(0); };
          btns.append(pv.button, use);
          card.append(title, meta, btns, pv.drawer); results.appendChild(card);
        });
        if (!results.firstChild) results.appendChild(el('p', 'text-xs text-peach text-center p-3', t('menu_empty')));
      }
      search.oninput = find;
      var fold = ui.collapsibleFilters(find, cf);
      pane.append(search, fold.toggle, fold.panel, results);
      find();
    }

    function timing() {
      pane.appendChild(el('p', 'text-xs text-cream leading-snug', (MODE_GUIDES[state.lang] || MODE_GUIDES.en)[f.mode] || ''));
      if (f.mode === 'TABATA') {
        var key = f.work + ':' + f.rest;
        var ratios = RATIOS.map(function (p) { return [p[0] + ':' + p[1], p[0] + ':' + p[1]]; });
        pane.appendChild(group(t('cr_ratio'), 'grid-cols-4', ratios, function (v) { return v === key; },
          function (v) { var p = v.split(':'); f.work = +p[0]; f.rest = +p[1]; }));
        pane.append(number(t('cr_blocks'), 'blocks', 1, 4), number(t('cr_intervals'), 'perBlock', 2, 16),
          number(t('cr_block_rest'), 'blockRest', 0, 180, seconds));
      } else if (f.mode === 'EMOM') {
        pane.append(number(t('cr_rounds'), 'rounds', 1, 10),
          number(t('cr_work_mins'), 'workMins', 0, 20, function (i) { return i ? t('rp_min', { n: i }) : t('cr_auto'); }),
          number(t('cr_block_rest'), 'blockRest', 0, 180, seconds));
      } else if (f.mode === 'AMRAP') {
        pane.appendChild(number(t('cr_duration'), 'mins', 4, 60, function (i) { return t('rp_min', { n: i }); }));
      } else {
        pane.append(number(t('cr_rounds'), 'rounds', 1, 10),
          number(t('cr_cap'), 'mins', 5, 60, function (i) { return t('rp_min', { n: i }); }));
      }
    }

    function moves() {
      var chosen = el('div', 'space-y-1.5'), lib = library();
      var search = el('input', ui.FIELD); search.maxLength = 60; search.placeholder = t('cr_search');
      search.setAttribute('aria-label', t('cr_search')); search.dataset.k = 'search';
      var results = el('div', 'space-y-1');

      function list() {
        var keep = chosen.scrollTop;
        chosen.innerHTML = '';
        chosen.appendChild(label(t('cr_chosen', { n: f.moves.length })));
        if (!f.moves.length) chosen.appendChild(el('p', 'text-xs text-peach', t('cr_none')));
        f.moves.forEach(function (m, i) {
          var row = el('div', 'flex items-center gap-1');
          var qty = el('input', 'w-12 shrink-0 min-h-[40px] px-1 text-center rounded-xl bg-nocturnal retro-border-soft font-mono text-base text-cream');
          qty.value = m.reps; qty.maxLength = 4; qty.placeholder = f.mode === 'TABATA' ? '—' : t('cr_reps');
          qty.setAttribute('aria-label', t('cr_reps') + ' ' + m.name);
          qty.oninput = function () { m.reps = qty.value; };
          var nm = el('span', 'flex-1 min-w-0 text-xs font-semibold text-cream break-words', (i + 1) + '. ' + trDynamicText(m.name));
          var info = el('button', 'w-8 h-10 shrink-0 rounded-xl bg-nocturnal border border-cream/50 text-mustard font-mono text-xs font-bold retro-btn hover:border-mustard', 'i');
          info.dataset.info = String(i);
          info.title = t('cr_guide', { name: m.name });
          info.setAttribute('aria-label', info.title);
          // Same Form Guide as the Lounge checklist (it falls back to a Google search by itself).
          info.onclick = function () { if (typeof playSoftClick === 'function') playSoftClick(); window.openMoveGuide((reps(m.reps) ? reps(m.reps) + ' ' : '') + m.name); };
          row.append(qty, nm, info);
          [['↑', 'cr_up', -1], ['↓', 'cr_down', 1], ['✕', 'cr_remove', 0]].forEach(function (a) {
            var b = el('button', 'w-8 h-10 shrink-0 rounded-xl retro-btn ' + ui.DARK, a[0]);
            b.setAttribute('aria-label', t(a[1]) + ' ' + m.name);
            var j = i + a[2];
            b.disabled = a[2] !== 0 && (j < 0 || j >= f.moves.length);
            if (b.disabled) b.classList.add('opacity-40');
            b.onclick = function () {
              if (a[2]) f.moves.splice(j, 0, f.moves.splice(i, 1)[0]); else f.moves.splice(i, 1);
              list();
            };
            row.appendChild(b);
          });
          chosen.appendChild(row);
        });
        chosen.scrollTop = keep;
      }
      function add(n) {
        if (f.moves.length >= 12) return showToast(t('cr_max'));
        f.moves.push({ name: n, reps: '' });
        search.value = ''; list(); find(); chosen.scrollTop = chosen.scrollHeight;
      }
      function find() {
        var q = text(search.value, 60), l = q.toLowerCase(); results.innerHTML = '';
        var hits = lib.filter(function (n) { return (n + ' ' + trDynamicText(n)).toLowerCase().indexOf(l) > -1; });
        if (q && !lib.some(function (n) { return n.toLowerCase() === l; })) {
          var box = el('div', 'grid grid-cols-2 gap-1.5 p-2 rounded-2xl border border-mustard/70');
          var use = el('button', ui.CTL + ui.GOLD + ' normal-case break-all', t('cr_add_custom', { q: q }));
          use.onclick = function () { add(q); };
          var a = el('a', ui.CTL + ui.DARK + ' normal-case break-all', '🔍 ' + t('rp_google', { q: q }));
          a.href = ui.google(q); a.target = '_blank'; a.rel = 'noopener noreferrer';
          box.append(use, a); results.appendChild(box);
        }
        var pvLabel = t('rp_preview') !== 'rp_preview' ? t('rp_preview') : (state.lang === 'th' ? 'ดูท่า' : 'Preview');
        hits.forEach(function (n) {
          var row = el('div', 'flex items-center gap-1.5');
          var b = el('button', ui.CTL + ui.DARK + ' flex-1 min-w-0 !justify-start !text-left normal-case break-words', '＋ ' + trDynamicText(n));
          b.dataset.move = n;
          b.onclick = function () {
            if (typeof playSoftClick === 'function') playSoftClick();
            add(n);
          };

          var pv = el('button', 'min-h-[40px] px-2.5 py-2 shrink-0 rounded-xl bg-nocturnal border border-mustard/40 text-mustard font-mono text-[10px] font-bold uppercase tracking-wide retro-shadow-sm retro-btn inline-flex items-center justify-center gap-1');
          pv.type = 'button';
          pv.dataset.movePreview = n;
          pv.title = t('cr_guide', { name: n });
          pv.setAttribute('aria-label', pv.title);
          pv.innerHTML =
            '<svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />' +
              '<circle cx="12" cy="12" r="3" />' +
            '</svg>' +
            '<span>' + mgEsc(pvLabel) + '</span>';
          pv.onclick = function () {
            if (typeof playSoftClick === 'function') playSoftClick();
            if (typeof window.openMoveGuide === 'function') window.openMoveGuide(n);
          };

          row.append(b, pv);
          results.appendChild(row);
        });
      }
      search.oninput = find;
      var pin = el('div', 'sticky top-0 z-10 bg-nocturnal rounded-2xl p-2 space-y-2 border border-mustard/60');
      chosen.style.maxHeight = '30vh'; chosen.classList.add('overflow-y-auto', 'overscroll-contain');
      pin.append(chosen, search);
      pane.append(pin, results);
      list(); find();
    }

    // Returns the message key for whatever blocks leaving this step.
    function problem() {
      if (step === 0 && !text(f.name, 60)) return 'cr_need_name';
      if (step === 0 && !f.areas.length) return 'cr_need_area';
      if (step === 2 && !f.moves.length) return 'cr_need_move';
    }

    function save() {
      var old = editId && saved.filter(function (r) { return r.id === editId; })[0];
      if (editId && !old) return d.close(); // deleted meanwhile
      if (old && inSession(old.id)) return showToast(t('mp_busy'));
      var r = clean(Object.assign({}, f, {
        id: old ? old.id : 'custom-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
        n: old ? old.n : saved.reduce(function (a, r) { return Math.max(a, r.n); }, 0) + 1,
        workMins: f.workMins || Math.max(1, f.moves.length),
        updatedAt: old ? Date.now() : 0
      }));
      if (old) {
        var i = saved.indexOf(old);
        saved[i] = r;
        if (!persist()) { saved[i] = old; return; }
        replace(r); refresh(); d.close();
        return showToast(t('cr_updated'));
      }
      saved.push(r);
      if (!persist()) { saved.pop(); return; }
      register(r); draft = null; refresh(); d.close();
      showToast(t('cr_saved'));
      if (!state.timerRunning && !state.prepRemaining) ui.openWorkout(WORKOUTS.findIndex(function (w) { return w.id === r.id; }));
    }

    function draw() {
      pane.innerHTML = ''; foot.innerHTML = '';
      head.textContent = step < 0 ? '' : t('cr_step', { n: step + 1 }) + ' • ' + t(['cr_s1', 'cr_s2', 'cr_s3'][step]) +
        (editId ? ' • ' + t('cr_editing', { n: saved.filter(function (r) { return r.id === editId; })[0].n }) : '');
      (step === -1 ? start : step === -2 ? copyList : [details, timing, moves][step])();
      var back = el('button', ui.CTL + ui.DARK, t(step === -1 ? 'cr_cancel' : 'cr_back'));
      back.dataset.back = '1';
      back.onclick = function () {
        if (step === -1) return d.close();
        if (step > 0) return go(step - 1);
        editId = null; go(-1); // leaving an edit discards it; a new draft is kept for "Resume"
      };
      if (step < 0) { back.classList.add('col-span-2'); foot.appendChild(back); return; }
      var next = el('button', ui.CTL + ui.GOLD, t(step < 2 ? 'cr_next' : editId ? 'cr_save_changes' : 'cr_save'));
      next.dataset.next = '1';
      next.onclick = function () {
        var p = problem();
        if (p) return showToast(t(p));
        if (step === 2) return save();
        step++; draw(); pane.scrollTop = 0;
      };
      foot.append(back, next);
    }
    draw();
  }
  window.openRecipeBuilder = open;
})();
