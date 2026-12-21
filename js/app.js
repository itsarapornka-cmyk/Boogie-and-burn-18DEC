/* Boogie & Burn — js/app.js
 * Views/navigation, i18n helpers, shuffle + menu UI, plans UI, quizzes, swipe-to-finish, handleAction (window.bbAction),
 * external recipe loading, event listeners and the start-up sequence. Must be loaded LAST. */

function updateShuffleFiltersPanelUI() {
  var body = document.getElementById('shuffle-filters-body');
  if (body) body.style.display = state.filterPanelOpen ? '' : 'none';
  var toggle = document.getElementById('shuffle-filters-toggle');
  if (toggle) toggle.setAttribute('aria-expanded', state.filterPanelOpen ? 'true' : 'false');
  var chev = document.getElementById('shuffle-filters-chevron');
  if (chev) chev.style.transform = state.filterPanelOpen ? 'rotate(180deg)' : 'rotate(0deg)';
}

function updateTopMenusUI() {
  var drawers = document.querySelectorAll('.top-menu-drawer');
  for (var i = 0; i < drawers.length; i++) {
    drawers[i].style.display = state.topMenuOpen ? 'grid' : 'none';
  }
  var chevrons = document.querySelectorAll('.top-menu-chevron');
  for (var j = 0; j < chevrons.length; j++) {
    chevrons[j].style.transform = state.topMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)';
  }
}

function updateNavActiveUI() {
  var loungeTop = document.getElementById('top-lounge-btn');
  if (loungeTop) {
    var onHome = state.currentView === 'welcome';
    loungeTop.setAttribute('aria-current', onHome ? 'page' : 'false');
    loungeTop.className = 'top-lounge-btn px-2.5 h-8 rounded-full border font-mono text-[10px] font-bold uppercase tracking-wider retro-shadow-sm retro-btn inline-flex items-center gap-1 shrink-0 ' +
      (onHome ? 'bg-mustard border-cream text-nocturnal' : 'bg-nocturnal border-cream/70 text-peach hover:border-mustard hover:text-mustard');
  }
  var navBtns = document.querySelectorAll('.nav-drawer-btn');
  for (var i = 0; i < navBtns.length; i++) {
    var v = navBtns[i].getAttribute('data-nav-view');
    if (v === state.currentView) {
      navBtns[i].className = 'nav-drawer-btn px-3 py-2 rounded-xl bg-mustard border border-cream font-mono text-[11px] font-bold uppercase tracking-wider text-nocturnal retro-shadow-sm retro-btn text-left flex items-center gap-2';
    } else {
      navBtns[i].className = 'nav-drawer-btn px-3 py-2 rounded-xl bg-mahogany border border-cream/55 font-mono text-[11px] font-bold uppercase tracking-wider text-cream retro-shadow-sm retro-btn hover:border-mustard text-left flex items-center gap-2';
    }
  }
}

function updateWorkoutDetailsUI() {
  var body = document.getElementById('workout-details-body');
  var chevron = document.getElementById('workout-details-chevron');
  if (body) {
    body.style.display = state.workoutDetailsOpen ? 'block' : 'none';
  }
  if (chevron) {
    chevron.style.transform = state.workoutDetailsOpen ? 'rotate(180deg)' : 'rotate(0deg)';
  }
}

function trArea(id) {
  var dict = I18N[state.lang] || I18N.en;
  return dict['area_' + id] || id;
}

function trDynamicText(str) {
  if (state.lang !== 'th' || !str) return str;
  if (TH_WORKOUT_STRINGS[str]) return TH_WORKOUT_STRINGS[str];
  var out = String(str);
  for (var i = 0; i < TH_MOVE_REPLACEMENTS.length; i++) {
    var pair = TH_MOVE_REPLACEMENTS[i];
    if (out.indexOf(pair[0]) !== -1) {
      out = out.split(pair[0]).join(pair[1]);
    }
  }
  out = out
    .replace(/^Station (\d+):/g, 'สถานีที่ $1:')
    .replace(/^Odd Min:/g, 'นาทีคี่:')
    .replace(/^Even Min:/g, 'นาทีคู่:')
    .replace(/\(Odd Min\)/g, '(นาทีคี่)')
    .replace(/\(Even Min\)/g, '(นาทีคู่)')
    .replace(/^Min (\d+):/g, 'นาทีที่ $1:')
    .replace(/\((\d+)s work \/ (\d+)s rest\)/gi, '(ลุย $1 วิ / พัก $2 วิ)')
    .replace(/\(L&R\)/g, '(ซ้ายและขวา)')
    .replace(/\((\d+)s tempo\)/gi, '(จังหวะช้า $1 วิ)')
    .replace(/\+ (\d+)s Top Squeeze/gi, '+ เกร็งค้างด้านบน $1 วิ')
    .replace(/\((\d+)\/side\)/gi, '(ข้างละ $1 ครั้ง)')
    .replace(/\(or /gi, '(หรือ ')
    .replace(/\b or \b/gi, ' หรือ ')
    .replace(/\b(\d+)s\b/g, '$1 วิ')
    .replace(/\bDB Rows\b/g, 'ดึงดัมเบล (DB Rows)');
  return out;
}

function trEnergy(energy) {
  if (state.lang !== 'th') return energy;
  var map = { Energetic: 'จัดเต็ม', Active: 'กระฉับกระเฉง', Neutral: 'สบายๆ', Lazy: 'ชิลล์เบาๆ' };
  return map[energy] || energy;
}

function trFormatOptionLabel(label) {
  if (state.lang !== 'th' || !label) return label;
  return String(label)
    .replace(/Min$/i, 'นาที')
    .replace(/Brackets$/i, 'ช่วง');
}

function showToast(msg) {
  var el = document.getElementById('toast-banner');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(function () {
    el.style.display = 'none';
  }, 2800);
}

function showView(viewName) { switchView(viewName); }

// ---------- rendering ----------
function planTagList(p) {
  var tags = [];
  if (p.strictZeroEquipment) tags.push('zero-equipment');
  if (p.strictBeginner) tags.push('beginner-friendly');
  return tags;
}

function planTxt(o, key) {
  return (state.lang === 'th' && o[key + 'Th']) ? o[key + 'Th'] : (o[key] || '');
}

function presetCardHTML(p, opts) {
  opts = opts || {};
  var dict = I18N[state.lang] || I18N.en;
  var open = !!opts.forceOpen || state.plansUI.expanded === p.id;
  var fitt = p.fitt || {};
  var tags = planTagList(p);
  var days = p.match && p.match.daysPerWeek;
  var html = '<div class="rounded-2xl bg-nocturnal/85 border border-cream/25 p-3.5 space-y-2.5">';
  html += '<div>' +
    '<div class="font-display font-black text-lg text-cream leading-tight">' + mgEsc(planTxt(p, 'name')) + '</div>' +
    '<p class="text-[12px] font-medium text-peach/90 leading-snug mt-1">' + mgEsc(planTxt(p, 'tagline')) + '</p>' +
  '</div>';
  html += '<div class="flex flex-wrap items-center gap-1.5">' +
    (days ? '<span class="px-2 py-0.5 rounded bg-oxblood font-mono text-[10px] font-bold text-mustard">' + mgEsc(dict.plans_days_wk.replace('{n}', String(days))) + '</span>' : '') +
    (tags.length ? renderTagChipsHTML(tags, 'text-[10px]', true) : '') +
  '</div>';
  html += '<div class="grid grid-cols-2 gap-1.5">' +
    '<div class="p-2 rounded-xl bg-abyss/40"><span class="font-mono text-[9px] font-bold uppercase tracking-wider text-mustard block">' + mgEsc(dict.plans_f_frequency) + '</span><span class="text-[11px] font-semibold text-cream leading-snug block">' + mgEsc(planTxt(fitt, 'frequency')) + '</span></div>' +
    '<div class="p-2 rounded-xl bg-abyss/40"><span class="font-mono text-[9px] font-bold uppercase tracking-wider text-mustard block">' + mgEsc(dict.plans_f_time) + '</span><span class="text-[11px] font-semibold text-cream leading-snug block">' + mgEsc(planTxt(fitt, 'time')) + '</span></div>' +
  '</div>';

  if (open) {
    html += '<div class="grid grid-cols-1 gap-1.5">' +
      '<div class="p-2 rounded-xl bg-abyss/40"><span class="font-mono text-[9px] font-bold uppercase tracking-wider text-mustard block">' + mgEsc(dict.plans_f_intensity) + '</span><span class="text-[11px] font-semibold text-cream leading-snug block">' + mgEsc(planTxt(fitt, 'intensity')) + '</span></div>' +
      '<div class="p-2 rounded-xl bg-abyss/40"><span class="font-mono text-[9px] font-bold uppercase tracking-wider text-mustard block">' + mgEsc(dict.plans_f_type) + '</span><span class="text-[11px] font-semibold text-cream leading-snug block">' + mgEsc(planTxt(fitt, 'type')) + '</span></div>' +
    '</div>';
    var pr = (state.lang === 'th' && p.principlesTh && p.principlesTh.length) ? p.principlesTh : (p.principles || []);
    if (pr.length) {
      html += '<div><span class="font-mono text-[10px] font-bold uppercase tracking-wider text-mustard block mb-1">' + mgEsc(dict.plans_principles) + '</span><ul class="space-y-1.5">';
      for (var i = 0; i < pr.length; i++) {
        html += '<li class="flex items-start gap-2 text-[12px] text-cream leading-snug"><span class="text-mustard shrink-0">◆</span><span>' + mgEsc(pr[i]) + '</span></li>';
      }
      html += '</ul></div>';
    }
    var wk1 = p.weeks && p.weeks[0] && p.weeks[0].days;
    if (wk1 && wk1.length) {
      html += '<div><span class="font-mono text-[10px] font-bold uppercase tracking-wider text-mustard block mb-1">' + mgEsc(dict.plans_week1_preview) + '</span><div class="flex flex-wrap gap-1.5">';
      for (var d = 0; d < wk1.length; d++) {
        html += '<span class="px-2 py-1 rounded-lg bg-mahogany border border-cream/30 text-[11px] font-semibold text-cream">' +
          mgEsc(dict.plans_day_n.replace('{n}', String(wk1[d].day)) + ' · ' + planTxt(wk1[d], 'label')) + '</span>';
      }
      html += '</div></div>';
    }
  }

  html += '<div class="flex items-center gap-2 pt-0.5">';
  if (!opts.forceOpen) {
    html += '<button type="button" onclick="window.bbAction(\'plan-expand\', this)" data-action="plan-expand" data-id="' + mgEsc(p.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '" class="px-3 py-2 rounded-xl bg-nocturnal border border-cream/50 font-mono text-[10px] font-bold uppercase tracking-wider text-cream retro-btn hover:border-mustard">' +
      mgEsc(open ? dict.plans_hide : dict.plans_details) + '</button>';
  }
  html += '<button type="button" onclick="window.bbAction(\'plan-activate\', this)" data-action="plan-activate" data-id="' + mgEsc(p.id) + '" class="flex-1 py-2 px-3 rounded-xl bg-mustard retro-border text-nocturnal font-display font-black text-sm retro-shadow-sm retro-btn">' +
    mgEsc(dict.plans_activate) + '</button></div>';
  html += '</div>';
  return html;
}

function plansOptionBtn(q, opt, selected) {
  return '<button type="button" onclick="window.bbAction(\'plan-wizard-pick\', this)" data-action="plan-wizard-pick" data-q="' + q + '" data-value="' + mgEsc(String(opt.value)) + '" ' +
    'class="w-full text-left px-3.5 py-3 rounded-2xl border-2 font-semibold text-sm retro-btn ' +
    (selected ? 'bg-mustard border-cream text-nocturnal' : 'bg-nocturnal border-cream/45 text-cream hover:border-mustard') + '">' +
    mgEsc(planTxt(opt, 'label')) + '</button>';
}

function renderPlanPicker(dict) {
  var ui = state.plansUI;
  var wiz = PLANS_DATA.wizard || {};
  var html = '';
  html += '<div class="grid grid-cols-2 gap-2">' +
    '<button type="button" onclick="window.bbAction(\'plan-tab\', this)" data-action="plan-tab" data-tab="quick" class="py-2.5 rounded-xl font-mono text-[11px] font-bold uppercase tracking-wider retro-btn ' + (ui.tab === 'quick' ? 'bg-mustard retro-border text-nocturnal' : 'bg-nocturnal retro-border-soft text-cream') + '">' + mgEsc(dict.plans_tab_quick) + '</button>' +
    '<button type="button" onclick="window.bbAction(\'plan-tab\', this)" data-action="plan-tab" data-tab="browse" class="py-2.5 rounded-xl font-mono text-[11px] font-bold uppercase tracking-wider retro-btn ' + (ui.tab === 'browse' ? 'bg-mustard retro-border text-nocturnal' : 'bg-nocturnal retro-border-soft text-cream') + '">' + mgEsc(dict.plans_tab_browse.replace('{n}', String(PLANS_DATA.presets.length))) + '</button>' +
  '</div>';

  if (ui.tab === 'browse') {
    html += '<div class="space-y-2.5">';
    for (var i = 0; i < PLANS_DATA.presets.length; i++) html += presetCardHTML(PLANS_DATA.presets[i], {});
    html += '</div>';
    return html;
  }

  // Quick Match wizard: 3 steps then result
  var a = ui.answers || {};
  var steps = [
    { q: 'freq', title: dict.plans_q_freq, opts: wiz.frequencyOptions || [] },
    { q: 'goal', title: dict.plans_q_goal, opts: wiz.goalOptions || [] },
    { q: 'equip', title: dict.plans_q_equip, opts: wiz.equipmentOptions || [] }
  ];
  if (ui.step < 3) {
    var st = steps[ui.step];
    html += '<div class="rounded-2xl bg-nocturnal/85 p-3.5 space-y-2.5">' +
      '<div class="flex items-center justify-between gap-2">' +
        '<span class="font-mono text-[10px] font-bold uppercase tracking-wider text-mustard">' + mgEsc(dict.plans_step.replace('{i}', String(ui.step + 1))) + '</span>' +
        '<div class="flex items-center gap-1" aria-hidden="true">' +
          [0, 1, 2].map(function (n) { return '<span class="w-6 h-1.5 rounded-full ' + (n <= ui.step ? 'bg-mustard' : 'bg-cream/25') + '"></span>'; }).join('') +
        '</div>' +
      '</div>' +
      '<h3 class="font-display font-black text-lg text-cream leading-tight">' + mgEsc(st.title) + '</h3>' +
      '<div class="space-y-2">';
    for (var o = 0; o < st.opts.length; o++) {
      html += plansOptionBtn(st.q, st.opts[o], String(a[st.q]) === String(st.opts[o].value));
    }
    html += '</div>';
    if (ui.step > 0) {
      html += '<button type="button" onclick="window.bbAction(\'plan-wizard-back\', this)" data-action="plan-wizard-back" class="px-3 py-2 rounded-xl bg-nocturnal border border-cream/50 font-mono text-[10px] font-bold uppercase tracking-wider text-cream retro-btn hover:border-mustard">← ' + mgEsc(dict.plans_back) + '</button>';
    }
    html += '</div>';
    return html;
  }

  var res = matchPlanPreset(a);
  html += '<div class="space-y-2.5">' +
    '<div class="flex items-center justify-between gap-2 px-1">' +
      '<span class="font-mono text-[10px] font-bold uppercase tracking-wider text-mustard">' + mgEsc(res.exact ? dict.plans_your_match : dict.plans_closest_match) + '</span>' +
      '<button type="button" onclick="window.bbAction(\'plan-wizard-restart\', this)" data-action="plan-wizard-restart" class="px-2.5 py-1 rounded-lg bg-nocturnal border border-cream/50 font-mono text-[10px] font-bold uppercase tracking-wider text-cream retro-btn hover:border-mustard">' + mgEsc(dict.plans_restart) + '</button>' +
    '</div>' +
    (res.exact ? '' : '<p class="px-1 text-[11px] font-medium text-peach/90 leading-snug">' + mgEsc(dict.plans_closest_note) + '</p>') +
    presetCardHTML(res.preset, { forceOpen: true }) +
  '</div>';
  return html;
}

function planBtnHTML(enabled, action, attrs, icon, roleLabel, name) {
  var inner = '<span class="font-mono text-[9px] font-bold uppercase tracking-wider text-mustard block">' + icon + ' ' + mgEsc(roleLabel) + '</span>' +
    '<span class="text-[11px] font-semibold text-cream leading-tight block mt-0.5 break-words">' + mgEsc(name) + '</span>';
  if (!enabled) {
    return '<div class="text-left px-2.5 py-2 rounded-xl bg-nocturnal/50 border border-cream/15 opacity-55 min-w-0" aria-disabled="true">' + inner + '</div>';
  }
  return '<button type="button" onclick="window.bbAction(\'' + action + '\', this)" data-action="' + action + '" ' + attrs +
    ' class="text-left px-2.5 py-2 rounded-xl bg-mahogany border border-cream/45 hover:border-mustard retro-btn min-w-0">' + inner + '</button>';
}

function recipeNameById(id) {
  var idx = resolveWorkoutIndex(id, -1);
  return idx >= 0 ? WORKOUTS[idx].name : '';
}

function renderPlanTracker(dict, preset) {
  var ap = state.activePlan;
  var ui = state.plansUI;
  var isTh = state.lang === 'th';
  var totals = getPlanTotals(preset, ap);
  var pct = totals.total ? Math.round((totals.done / totals.total) * 100) : 0;
  var weekIdx = Math.max(0, Math.min(preset.weeks.length - 1, (ui.week || 1) - 1));
  var wk = preset.weeks[weekIdx];
  var tags = planTagList(preset);
  var confirming = state.pendingDeleteKey === 'plan_reset';
  var html = '';

  html += '<div class="rounded-2xl bg-nocturnal/85 p-3.5 space-y-2.5">' +
    '<div class="flex items-start justify-between gap-2">' +
      '<div class="min-w-0">' +
        '<span class="font-mono text-[10px] font-bold uppercase tracking-wider text-mustard block">' + mgEsc(dict.plans_active_kicker) + '</span>' +
        '<div class="font-display font-black text-lg text-cream leading-tight">' + mgEsc(planTxt(preset, 'name')) + '</div>' +
        '<p class="text-[12px] font-medium text-peach/90 leading-snug mt-0.5">' + mgEsc(planTxt(preset, 'tagline')) + '</p>' +
      '</div>' +
    '</div>' +
    (tags.length ? '<div class="flex flex-wrap gap-1.5">' + renderTagChipsHTML(tags, 'text-[10px]', true) + '</div>' : '') +
    '<div>' +
      '<div class="flex items-center justify-between mb-1"><span class="font-mono text-[10px] font-bold uppercase tracking-wider text-peach">' + mgEsc(dict.plans_overall) + '</span>' +
      '<span class="font-mono text-[11px] font-bold text-mustard">' + mgEsc(dict.plans_progress.replace('{done}', String(totals.done)).replace('{total}', String(totals.total))) + '</span></div>' +
      '<div class="h-2.5 rounded-full bg-abyss/70 overflow-hidden" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><div class="h-full bg-mustard" style="width:' + pct + '%"></div></div>' +
    '</div>' +
  '</div>';

  // Week tabs
  html += '<div class="grid grid-cols-4 gap-1.5">';
  for (var i = 0; i < preset.weeks.length; i++) {
    var c = getPlanWeekCounts(preset, ap, i);
    var on = i === weekIdx;
    var complete = c.total > 0 && c.done === c.total;
    html += '<button type="button" onclick="window.bbAction(\'plan-week\', this)" data-action="plan-week" data-week="' + (i + 1) + '" aria-pressed="' + (on ? 'true' : 'false') + '" class="py-2 px-1 rounded-xl font-mono text-[11px] font-bold retro-btn leading-tight ' + (on ? 'bg-mustard retro-border text-nocturnal' : 'bg-nocturnal retro-border-soft text-cream') + '">' +
      mgEsc(dict.plans_week_n.replace('{n}', String(i + 1))) +
      '<span class="block text-[9px] font-semibold opacity-80">' + (complete ? '✓ ' : '') + c.done + '/' + c.total + '</span></button>';
  }
  html += '</div>';

  html += '<div class="px-1">' +
    '<div class="font-display font-black text-base text-cream leading-tight">' + mgEsc(planTxt(wk, 'phase')) + '</div>' +
    '<p class="text-[11px] font-medium text-peach/90 leading-snug mt-0.5">' + mgEsc(planTxt(wk, 'overloadCue')) + '</p></div>';

  // Day cards
  html += '<div class="space-y-2.5">';
  for (var d = 0; d < wk.days.length; d++) {
    var day = wk.days[d];
    var key = planDayKey(wk.week, day.day);
    var isDone = !!ap.done[key];
    var wuBlock = getPhaseBlockById(day.warmupId);
    var cdBlock = getPhaseBlockById(day.cooldownId);
    var anchorName = recipeNameById(day.anchorRecipeId);
    var finisherName = day.finisherRecipeId ? recipeNameById(day.finisherRecipeId) : '';
    var base = 'data-week="' + wk.week + '" data-day="' + day.day + '" ';

    html += '<div class="rounded-2xl p-3 space-y-2 border ' + (isDone ? 'bg-nocturnal/50 border-mustard/60' : 'bg-nocturnal/85 border-cream/25') + '">' +
      '<div class="flex items-start justify-between gap-2">' +
        '<div class="min-w-0">' +
          '<span class="font-mono text-[10px] font-bold uppercase tracking-wider text-mustard block">' + mgEsc(dict.plans_day_n.replace('{n}', String(day.day))) + '</span>' +
          '<div class="font-display font-black text-base text-cream leading-tight">' + mgEsc(planTxt(day, 'label')) + '</div>' +
        '</div>' +
        '<span class="shrink-0 px-2 py-0.5 rounded bg-oxblood font-mono text-[10px] font-bold text-mustard">' + mgEsc(dict.plans_est.replace('{n}', String(day.estMins))) + '</span>' +
      '</div>' +
      '<div class="p-2 rounded-xl bg-abyss/40"><span class="font-mono text-[9px] font-bold uppercase tracking-wider text-mustard block">' + mgEsc(dict.plans_target) + '</span><span class="text-[11px] font-semibold text-cream leading-snug block">' + mgEsc(planTxt(day, 'overloadTarget')) + '</span></div>' +
      (day.note ? '<p class="text-[11px] italic text-peach/90 leading-snug"><span class="not-italic font-bold text-mustard">' + mgEsc(dict.plans_coach) + ':</span> ' + mgEsc(planTxt(day, 'note')) + '</p>' : '') +
      '<div class="grid grid-cols-2 gap-1.5">' +
        planBtnHTML(!!wuBlock, 'plan-open-phase', base + 'data-kind="warmup" data-block-id="' + mgEsc(day.warmupId) + '"', '🔥', dict.plans_btn_warmup, wuBlock ? (isTh ? (wuBlock.nameTh || wuBlock.name) : wuBlock.name) : '—') +
        planBtnHTML(!!anchorName, 'plan-open-pour', base + 'data-role="anchor" data-recipe-id="' + mgEsc(day.anchorRecipeId) + '"', '🍸', dict.plans_btn_main, anchorName || dict.plans_missing_pour) +
        (day.finisherRecipeId ? planBtnHTML(!!finisherName, 'plan-open-pour', base + 'data-role="finisher" data-recipe-id="' + mgEsc(day.finisherRecipeId) + '"', '⚡', dict.plans_btn_finisher, finisherName || dict.plans_missing_pour) : '') +
        planBtnHTML(!!cdBlock, 'plan-open-phase', base + 'data-kind="cooldown" data-block-id="' + mgEsc(day.cooldownId) + '"', '🧊', dict.plans_btn_cooldown, cdBlock ? (isTh ? (cdBlock.nameTh || cdBlock.name) : cdBlock.name) : '—') +
      '</div>' +
      '<button type="button" onclick="window.bbAction(\'plan-toggle-day\', this)" data-action="plan-toggle-day" ' + base + 'aria-pressed="' + (isDone ? 'true' : 'false') + '" class="w-full py-2.5 rounded-xl font-mono text-[11px] font-bold uppercase tracking-wider retro-btn flex items-center justify-center gap-2 ' +
        (isDone ? 'bg-mustard retro-border text-nocturnal' : 'bg-nocturnal border border-cream/55 text-cream hover:border-mustard') + '">' +
        '<span aria-hidden="true">' + (isDone ? '☑' : '☐') + '</span><span>' + mgEsc(isDone ? dict.plans_day_done : dict.plans_mark_done) + '</span></button>' +
    '</div>';
  }
  html += '</div>';

  html += '<button type="button" onclick="window.bbAction(\'plan-reset\', this)" data-action="plan-reset" class="w-full py-3 rounded-2xl font-mono text-[11px] font-bold uppercase tracking-wider retro-btn ' +
    (confirming ? 'bg-burnt retro-border text-creamlight' : 'bg-nocturnal border border-cream/55 text-peach hover:border-mustard') + '">' +
    mgEsc(confirming ? dict.plans_switch_confirm : dict.plans_switch) + '</button>';
  return html;
}

function renderPlansView() {
  var root = document.getElementById('plans-root');
  if (!root) return;
  var dict = I18N[state.lang] || I18N.en;
  var html = '<header class="px-1">' +
    '<h2 class="font-display font-black text-2xl text-cream leading-tight">' + mgEsc(dict.plans_title) + '</h2>' +
    '<p class="text-[12px] font-medium text-peach/90 leading-snug mt-0.5">' + mgEsc(dict.plans_sub) + '</p></header>';

  if (!PLANS_DATA) {
    html += '<div class="rounded-2xl bg-nocturnal/85 p-4 text-center space-y-3">' +
      '<p class="text-xs text-cream/90 leading-relaxed">' + mgEsc(dict.plans_loading_fail) + '</p>' +
      '<button type="button" onclick="window.bbAction(\'plan-retry\', this)" data-action="plan-retry" class="px-4 py-2 rounded-xl bg-mustard retro-border text-nocturnal font-mono text-[11px] font-bold uppercase retro-btn">' + mgEsc(dict.plans_retry) + '</button></div>';
    root.innerHTML = html;
    return;
  }

  var preset = state.activePlan ? getPlanPreset(state.activePlan.presetId) : null;
  html += preset ? renderPlanTracker(dict, preset) : renderPlanPicker(dict);
  root.innerHTML = html;
}

function loadPlansData(force) {
  return fetchJSONNoStore('./data/plans.json').then(function (d) {
    if (d && Array.isArray(d.presets) && d.presets.length) {
      PLANS_DATA = d;
      if (state.currentView === 'plans') renderPlansView();
    }
  }).catch(function () { /* offline: plans screen shows a retry card */ });
}

// ---------- plan actions (called from handleAction) ----------
function handlePlanAction(action, el) {
  var dict = I18N[state.lang] || I18N.en;
  var ui = state.plansUI;

  if (action === 'open-plans') {
    playSoftClick();
    switchView('plans');
    return true;
  }
  if (action === 'plan-retry') {
    playSoftClick();
    loadPlansData(true);
    return true;
  }
  if (action === 'plan-tab') {
    playSoftClick();
    ui.tab = el.getAttribute('data-tab') === 'browse' ? 'browse' : 'quick';
    renderPlansView();
    return true;
  }
  if (action === 'plan-wizard-pick') {
    playSoftClick();
    var q = el.getAttribute('data-q');
    var v = el.getAttribute('data-value');
    if (q === 'freq') ui.answers.freq = parseInt(v, 10);
    else if (q === 'goal') ui.answers.goal = v;
    else if (q === 'equip') ui.answers.equip = v;
    if (ui.step < 3) ui.step++;
    renderPlansView();
    return true;
  }
  if (action === 'plan-wizard-back') {
    playSoftClick();
    if (ui.step > 0) ui.step--;
    renderPlansView();
    return true;
  }
  if (action === 'plan-wizard-restart') {
    playSoftClick();
    ui.step = 0;
    ui.answers = {};
    renderPlansView();
    return true;
  }
  if (action === 'plan-expand') {
    playSoftClick();
    var pid = el.getAttribute('data-id') || '';
    ui.expanded = ui.expanded === pid ? '' : pid;
    renderPlansView();
    return true;
  }
  if (action === 'plan-activate') {
    playSoftClick();
    var presetId = el.getAttribute('data-id') || '';
    if (getPlanPreset(presetId)) activatePlan(presetId);
    return true;
  }
  if (action === 'plan-week') {
    playSoftClick();
    ui.week = parseInt(el.getAttribute('data-week') || '1', 10) || 1;
    renderPlansView();
    return true;
  }
  if (action === 'plan-toggle-day') {
    playSoftClick();
    if (!state.activePlan) return true;
    var key = planDayKey(el.getAttribute('data-week'), el.getAttribute('data-day'));
    if (state.activePlan.done[key]) delete state.activePlan.done[key];
    else state.activePlan.done[key] = true;
    saveActivePlan();
    renderPlansView();
    return true;
  }
  if (action === 'plan-reset') {
    playSoftClick();
    if (state.pendingDeleteKey !== 'plan_reset') {
      state.pendingDeleteKey = 'plan_reset';
    } else {
      state.pendingDeleteKey = '';
      state.activePlan = null;
      saveActivePlan();
      ui.tab = 'quick';
      ui.step = 0;
      ui.answers = {};
      ui.week = 1;
      showToast(dict.plans_reset_done);
    }
    renderPlansView();
    return true;
  }
  if (action === 'plan-open-pour') {
    playSoftClick();
    var rid = el.getAttribute('data-recipe-id') || '';
    var ridx = resolveWorkoutIndex(rid, -1);
    if (ridx < 0) { showToast(dict.plans_pour_missing_toast); return true; }
    clearPhaseState();
    state.planContext = el.getAttribute('data-role') === 'anchor'
      ? { week: parseInt(el.getAttribute('data-week'), 10), day: parseInt(el.getAttribute('data-day'), 10), anchorId: rid }
      : null;
    state.activeIndex = ridx;
    switchView('lounge');
    renderActiveWorkoutCard(true);
    return true;
  }
  if (action === 'plan-open-phase') {
    playSoftClick();
    var block = getPhaseBlockById(el.getAttribute('data-block-id') || '');
    if (!block) { showToast(dict.phase_unavailable); return true; }
    clearPhaseState();
    var wkN = parseInt(el.getAttribute('data-week'), 10);
    var dayN = parseInt(el.getAttribute('data-day'), 10);
    var pr = state.activePlan ? getPlanPreset(state.activePlan.presetId) : null;
    var dayObj = null;
    if (pr && pr.weeks[wkN - 1]) {
      for (var i = 0; i < pr.weeks[wkN - 1].days.length; i++) {
        if (pr.weeks[wkN - 1].days[i].day === dayN) dayObj = pr.weeks[wkN - 1].days[i];
      }
    }
    if (block.type === 'warmup' && dayObj) {
      var aIdx = resolveWorkoutIndex(dayObj.anchorRecipeId, -1);
      state.planContext = { week: wkN, day: dayN, anchorId: dayObj.anchorRecipeId };
      if (aIdx >= 0) state.pendingMainWorkout = { idx: aIdx, id: dayObj.anchorRecipeId };
    } else {
      state.planContext = null;
    }
    enterPhase(block, { autoStart: false });
    return true;
  }
  return false;
}

function applyStaticTranslations() {
  var dict = I18N[state.lang] || I18N.en;
  var nodes = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < nodes.length; i++) {
    var key = nodes[i].getAttribute('data-i18n');
    if (dict[key]) nodes[i].textContent = dict[key];
  }

  var titled = document.querySelectorAll('[data-i18n-title]');
  for (var ti = 0; ti < titled.length; ti++) {
    var tKey = titled[ti].getAttribute('data-i18n-title');
    if (dict[tKey]) {
      titled[ti].setAttribute('title', dict[tKey]);
      titled[ti].setAttribute('aria-label', dict[tKey]);
    }
  }

  var langFlags = document.querySelectorAll('.lang-flag-icon');
  for (var j = 0; j < langFlags.length; j++) {
    langFlags[j].textContent = state.lang === 'th' ? '🇹🇭' : '🇬🇧';
  }

  var speakerOnSvg = '<svg class="w-4 h-4 text-mustard" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5L6 9H3v6h3l5 4V5z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14"/></svg>';
  var speakerOffSvg = '<svg class="w-4 h-4 text-peach/65" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5L6 9H3v6h3l5 4V5z"/><path stroke-linecap="round" stroke-linejoin="round" d="M23 9l-6 6M17 9l6 6"/></svg>';
  var soundIcons = document.querySelectorAll('.sound-icon');
  for (var k = 0; k < soundIcons.length; k++) {
    soundIcons[k].innerHTML = state.soundEnabled ? speakerOnSvg : speakerOffSvg;
  }

  var svgCoverCta = document.getElementById('svg-cover-cta');
  if (svgCoverCta) {
    svgCoverCta.textContent = state.lang === 'th' ? 'สับไพ่ & จั่วเลย' : 'SHUFFLE & DRAW';
  }
  updateWelcomeHistoryBadge();
  updateWakeLockBadgeUI(isKeepAwakeActive());
}

function switchView(viewName) {
  if (viewName !== 'lounge' && state.sessionPhase !== 'main') clearPhaseState();
  state.currentView = viewName;
  state.topMenuOpen = false;
  updateTopMenusUI();
  updateNavActiveUI();
  var views = ['welcome', 'lounge', 'menu', 'bartender', 'persona', 'dashboard', 'plans'];
  for (var i = 0; i < views.length; i++) {
    var v = views[i];
    var el = document.getElementById(v + '-view');
    if (el) el.style.display = v === viewName ? 'block' : 'none';
  }
  if (viewName === 'menu') renderMenuList();
  if (viewName === 'bartender') renderBartenderQuiz();
  if (viewName === 'persona') renderPersonaSurvey();
  if (viewName === 'dashboard') renderDashboardView();
  if (viewName === 'plans') renderPlansView();
  try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
}

function inCanonicalOrder(list, order) {
  return order.filter(function (x) { return list.indexOf(x) !== -1; });
}

function shuffleTagsActive() {
  return !!(state.shuffleBeginnerOnly || state.shuffleZeroEquipOnly);
}

function anyShuffleFilterActive() {
  return state.moodFilters.length > 0 || state.shuffleAreas.length > 0 || shuffleTagsActive() || state.shuffleFavOnly;
}

function getFavoriteWorkoutIndices() {
  var out = [];
  for (var i = 0; i < WORKOUTS.length; i++) {
    if (isFavorite(WORKOUTS[i].id)) out.push(i);
  }
  return out;
}

function shuffleFilterSummary(dict) {
  var parts = [];
  var moods = inCanonicalOrder(state.moodFilters, ENERGY_ORDER);
  if (!moods.length) parts.push(dict.all_moods);
  else if (moods.length <= 2) parts.push(moods.map(function (m) { return trEnergy(m); }).join(' + '));
  else parts.push(dict.n_moods_sel.replace('{n}', String(moods.length)));

  var areas = inCanonicalOrder(state.shuffleAreas, TARGET_AREA_IDS);
  if (areas.length === 1) parts.push(trArea(areas[0]));
  else if (areas.length > 1) parts.push(dict.n_areas_sel.replace('{n}', String(areas.length)));

  var tagIcons = (state.shuffleBeginnerOnly ? '🌱' : '') + (state.shuffleZeroEquipOnly ? '🙌' : '') + (state.shuffleFavOnly ? '♥' : '');
  if (tagIcons) parts.push(tagIcons);
  return parts.join(' • ');
}

function updateMoodPillsUI() {
  var dict = I18N[state.lang] || I18N.en;

  var moods = ['all', 'Energetic', 'Active', 'Neutral', 'Lazy'];
  for (var i = 0; i < moods.length; i++) {
    var m = moods[i];
    var btn = document.getElementById('mood-pill-' + m);
    if (!btn) continue;
    var moodOn = m === 'all' ? state.moodFilters.length === 0 : state.moodFilters.indexOf(m) !== -1;
    btn.setAttribute('aria-pressed', moodOn ? 'true' : 'false');
    btn.className = moodOn ? SHUFFLE_ENERGY_ON : SHUFFLE_ENERGY_OFF;
  }

  var areaIds = ['all'].concat(TARGET_AREA_IDS);
  for (var ai = 0; ai < areaIds.length; ai++) {
    var aId = areaIds[ai];
    var aBtn = document.getElementById('area-pill-' + aId);
    if (!aBtn) continue;
    var areaOn = aId === 'all' ? state.shuffleAreas.length === 0 : state.shuffleAreas.indexOf(aId) !== -1;
    aBtn.setAttribute('aria-pressed', areaOn ? 'true' : 'false');
    aBtn.className = areaOn ? SHUFFLE_AREA_ON : SHUFFLE_AREA_OFF;
  }

  var label = shuffleFilterSummary(dict);
  var pill = document.getElementById('mood-status-pill');
  var badge = document.getElementById('cover-mood-badge');
  if (pill) pill.textContent = label;
  if (badge) badge.textContent = label;

  var shuffleToggles = [
    { id: 'shuffle-tag-beginner', on: state.shuffleBeginnerOnly },
    { id: 'shuffle-tag-zero', on: state.shuffleZeroEquipOnly },
    { id: 'shuffle-tag-fav', on: state.shuffleFavOnly }
  ];
  for (var st = 0; st < shuffleToggles.length; st++) {
    var sb = document.getElementById(shuffleToggles[st].id);
    if (!sb) continue;
    sb.setAttribute('aria-pressed', shuffleToggles[st].on ? 'true' : 'false');
    sb.className = shuffleToggles[st].on
      ? 'py-1.5 px-1 rounded-xl retro-border text-[11px] font-bold leading-tight retro-btn bg-mustard text-nocturnal'
      : 'py-1.5 px-1 rounded-xl retro-border-soft text-[11px] font-bold leading-tight retro-btn bg-nocturnal text-cream';
  }

  var exactPool = getShuffleExactPool();
  var countEl = document.getElementById('shuffle-match-count');
  if (countEl) {
    if (exactPool.length) {
      countEl.textContent = dict.shuffle_count.replace('{n}', String(exactPool.length));
    } else if (state.shuffleFavOnly && !state.favorites.length) {
      countEl.textContent = dict.fav_empty;
    } else {
      countEl.textContent = dict.shuffle_count_none;
    }
  }
  var clearBtn = document.getElementById('shuffle-clear-tags');
  if (clearBtn) clearBtn.style.display = anyShuffleFilterActive() ? 'inline-block' : 'none';
  updateShuffleFiltersPanelUI();
}

function shuffleTagMatch(w) {
  var t = getItemTags(w);
  if (state.shuffleBeginnerOnly && t.indexOf('beginner-friendly') === -1) return false;
  if (state.shuffleZeroEquipOnly && t.indexOf('zero-equipment') === -1) return false;
  return true;
}

// Within a group: OR (any selected energy). Empty selection = All.
function shuffleMoodMatch(w) {
  return state.moodFilters.length === 0 || state.moodFilters.indexOf(w.energy) !== -1;
}

function shuffleAreaMatch(w) {
  return recipeMatchesAreas(w, state.shuffleAreas);
}

// Builds a pool while optionally ignoring one or more filter groups (used by the fallback ladder).
function shufflePoolWith(skipMood, skipArea, skipTags) {
  var out = [];
  for (var i = 0; i < WORKOUTS.length; i++) {
    var w = WORKOUTS[i];
    if (!skipMood && !shuffleMoodMatch(w)) continue;
    if (!skipArea && !shuffleAreaMatch(w)) continue;
    if (!skipTags && !shuffleTagMatch(w)) continue;
    if (state.shuffleFavOnly && !isFavorite(w.id)) continue;
    out.push(i);
  }
  return out;
}

// Across groups: AND (energy AND target area AND tags).
function getShuffleExactPool() {
  return shufflePoolWith(false, false, false);
}

// Soft fallback ladder when nothing matches exactly. Tags (equipment / skill needs) are relaxed last,
// then target area, then energy: [energy] -> [area] -> [energy+area] -> [tags] -> [tags+area] -> [tags+energy] -> everything.
// Returns { pool: [...indices], dropped: ['mood'|'area'|'tags', ...] }.
function getShufflePool() {
  var exact = getShuffleExactPool();
  if (exact.length) return { pool: exact, dropped: [] };

  // Favorites stays strict: with nothing saved yet there is nothing to draw.
  var favPool = state.shuffleFavOnly ? getFavoriteWorkoutIndices() : null;
  if (favPool && !favPool.length) return { pool: [], dropped: [], noFavorites: true };

  var active = { mood: state.moodFilters.length > 0, area: state.shuffleAreas.length > 0, tags: shuffleTagsActive() };
  var ladder = [
    ['mood'], ['area'], ['mood', 'area'],
    ['tags'], ['tags', 'area'], ['tags', 'mood'],
    ['mood', 'area', 'tags']
  ];
  for (var l = 0; l < ladder.length; l++) {
    var drop = ladder[l];
    var valid = true;
    for (var d = 0; d < drop.length; d++) { if (!active[drop[d]]) valid = false; }
    if (!valid) continue;
    var pool = shufflePoolWith(drop.indexOf('mood') !== -1, drop.indexOf('area') !== -1, drop.indexOf('tags') !== -1);
    if (pool.length) return { pool: pool, dropped: drop };
  }

  var all = [];
  if (favPool) all = favPool.slice();
  else for (var j = 0; j < WORKOUTS.length; j++) all.push(j);
  var droppedAll = [];
  if (active.mood) droppedAll.push('mood');
  if (active.area) droppedAll.push('area');
  if (active.tags) droppedAll.push('tags');
  return { pool: all, dropped: droppedAll };
}

function activeShuffleTagNames() {
  var names = [];
  if (state.shuffleBeginnerOnly) names.push(tagLabel('beginner-friendly', false));
  if (state.shuffleZeroEquipOnly) names.push(tagLabel('zero-equipment', false));
  return names.join(' + ');
}

function maybeRedrawShuffleCard() {
  var front = document.getElementById('card-front-view');
  if (front && front.style.display !== 'none' && !(state.timerRunning || state.prepRemaining > 0)) {
    drawRandomCard();
  }
}

function anyMenuFilterActive() {
  return state.menuModes.length > 0 || state.menuEnergies.length > 0 || state.menuAreas.length > 0 ||
    state.menuBeginnerOnly || state.menuZeroEquipOnly || state.menuFavOnly;
}

function paintMenuGroup(prefix, ids, selected, extraClass) {
  for (var i = 0; i < ids.length; i++) {
    var id = ids[i];
    var b = document.getElementById(prefix + id);
    if (!b) continue;
    var on = id === 'all' ? selected.length === 0 : selected.indexOf(id) !== -1;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.className = (on ? MENU_PILL_ON : MENU_PILL_OFF) + (extraClass || '');
  }
}

function renderMenuList() {
  paintMenuGroup('menu-mode-', ['all', 'FOR TIME', 'AMRAP', 'EMOM', 'TABATA'], state.menuModes, '');
  paintMenuGroup('menu-energy-', ['all', 'Energetic', 'Active', 'Neutral', 'Lazy'], state.menuEnergies, '');
  paintMenuGroup('menu-area-', ['all'].concat(TARGET_AREA_IDS), state.menuAreas, ' leading-tight');

  var tagToggles = [
    { id: 'menu-tag-beginner', on: state.menuBeginnerOnly },
    { id: 'menu-tag-zero', on: state.menuZeroEquipOnly },
    { id: 'menu-tag-fav', on: state.menuFavOnly }
  ];
  for (var tt = 0; tt < tagToggles.length; tt++) {
    var tb = document.getElementById(tagToggles[tt].id);
    if (!tb) continue;
    tb.setAttribute('aria-pressed', tagToggles[tt].on ? 'true' : 'false');
    tb.className = (tagToggles[tt].on ? MENU_PILL_ON : MENU_PILL_OFF) + ' leading-tight';
  }

  var menuFiltersOn = anyMenuFilterActive();
  var menuClearBtn = document.getElementById('menu-clear-filters');
  var menuTapHint = document.getElementById('menu-tap-hint');
  if (menuClearBtn) menuClearBtn.style.display = menuFiltersOn ? 'inline-block' : 'none';
  if (menuTapHint) menuTapHint.style.display = menuFiltersOn ? 'none' : 'inline';

  var mDict = I18N[state.lang] || I18N.en;
  var list = document.getElementById('menu-list-items');
  list.innerHTML = '';
  var count = 0;

  for (var k = 0; k < WORKOUTS.length; k++) {
    var w = WORKOUTS[k];
    if (state.menuModes.length && state.menuModes.indexOf(w.mode) === -1) continue;
    if (state.menuEnergies.length && state.menuEnergies.indexOf(w.energy) === -1) continue;
    if (!recipeMatchesAreas(w, state.menuAreas)) continue;
    if (state.menuFavOnly && !isFavorite(w.id)) continue;
    var wTags = getItemTags(w);
    if (state.menuBeginnerOnly && wTags.indexOf('beginner-friendly') === -1) continue;
    if (state.menuZeroEquipOnly && wTags.indexOf('zero-equipment') === -1) continue;
    count++;
    var chipsHtml = renderTagChipsHTML(wTags, 'text-[9px]');

    var card = document.createElement('button');
    card.type = 'button';
    card.setAttribute('data-action', 'select-card');
    card.setAttribute('data-idx', String(k));
    card.setAttribute('onclick', "window.bbAction('select-card', this)");
    card.className = 'w-full text-left p-3 rounded-2xl bg-nocturnal border border-cream/35 hover:border-mustard retro-shadow-sm retro-btn flex items-center justify-between gap-3';

    card.innerHTML =
      '<div class="flex items-center gap-3 min-w-0">' +
        '<div class="w-11 h-11 rounded-xl bg-espresso p-1 shrink-0 flex items-center justify-center">' + getGlassSVG(w.glass) + '</div>' +
        '<div class="min-w-0">' +
          '<div class="flex items-center gap-1.5 flex-wrap">' +
            '<span class="font-mono text-[10px] font-bold text-mustard">#' + w.num + '</span>' +
            '<span class="font-display font-bold text-base text-cream truncate">' + w.name + '</span>' +
            (isFavorite(w.id) ? '<span class="text-mustard text-sm leading-none shrink-0" role="img" aria-label="' + mDict.fav_badge_label + '" title="' + mDict.fav_badge_label + '">♥</span>' : '') +
          '</div>' +
          '<div class="font-mono text-[10px] text-peach/90 mt-0.5">' + w.mode + ' • ' + trEnergy(w.energy) + ' • ' + w.minTime + (state.lang === 'th' ? ' นาที' : 'm') + '</div>' +
          '<div class="text-[11px] text-cream/80 mt-0.5 truncate">' + trDynamicText(w.muscles) + '</div>' +
          (chipsHtml ? '<div class="flex flex-wrap gap-1 mt-1">' + chipsHtml + '</div>' : '') +
        '</div>' +
      '</div>' +
      '<svg class="w-4 h-4 text-mustard shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.6"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>';

    list.appendChild(card);
  }

  if (!count) {
    var empty = document.createElement('div');
    empty.className = 'p-4 rounded-2xl bg-nocturnal/55 text-center text-xs text-peach/85 space-y-2.5';
    var emptyMsg = document.createElement('p');
    emptyMsg.textContent = state.menuFavOnly ? mDict.fav_empty : mDict.menu_empty;
    empty.appendChild(emptyMsg);
    if (menuFiltersOn) {
      var emptyBtn = document.createElement('button');
      emptyBtn.type = 'button';
      emptyBtn.setAttribute('data-action', 'menu-clear-filters');
      emptyBtn.setAttribute('onclick', "window.bbAction('menu-clear-filters', this)");
      emptyBtn.className = 'px-3 py-1.5 rounded-xl bg-mustard border-2 border-cream font-mono text-[10px] font-bold uppercase text-nocturnal retro-btn';
      emptyBtn.textContent = mDict.menu_empty_cta;
      empty.appendChild(emptyBtn);
    }
    list.appendChild(empty);
  }

  document.getElementById('menu-count-label').textContent =
    (menuFiltersOn ? mDict.menu_count_filtered : mDict.menu_count_all)
      .replace('{n}', String(count))
      .replace('{total}', String(WORKOUTS.length));
}

function renderBartenderQuiz() {
  var qStage = document.getElementById('bartender-q-stage');
  var resStage = document.getElementById('bartender-res-stage');

  if (state.quizStep >= BARTENDER_QUESTIONS.length) {
    qStage.style.display = 'none';
    resStage.style.display = 'block';

    var scores = {};
    for (var a = 0; a < state.quizAnswers.length; a++) {
      var ans = state.quizAnswers[a];
      if (!ans || !ans.weights) continue;
      for (var key in ans.weights) {
        if (Object.prototype.hasOwnProperty.call(ans.weights, key)) {
          scores[key] = (scores[key] || 0) + ans.weights[key];
        }
      }
    }

    // Q6 / Q7 tag preferences (Q5 = target area): 'strict' = must have tag (soft fallback if none), 'boost' = nudge up.
    var strictTags = [];
    var boostTags = [];
    for (var tp = 0; tp < state.quizAnswers.length; tp++) {
      var pref = state.quizAnswers[tp] && state.quizAnswers[tp].tagPref;
      if (!pref || !pref.tag) continue;
      if (pref.level === 'strict') strictTags.push(pref.tag);
      else if (pref.level === 'boost') boostTags.push(pref.tag);
    }

    // Q5 target-area preference(s): strong boost for pours that hit the chosen area.
    var areaPrefs = [];
    for (var ap = 0; ap < state.quizAnswers.length; ap++) {
      var apv = state.quizAnswers[ap] && state.quizAnswers[ap].area;
      if (apv) areaPrefs.push(apv);
    }

    var ranked = WORKOUTS.map(function (w, idx) {
      var wt = getItemTags(w);
      var s = (scores[w.energy] || 0) + (scores[w.mode] || 0) + (idx < 12 ? 1.5 : 0);
      if (areaPrefs.length) {
        var wAreas = getRecipeTargetAreas(w);
        for (var apx = 0; apx < areaPrefs.length; apx++) {
          if (wAreas.indexOf(areaPrefs[apx]) !== -1) {
            s += 8;
            // Focused pours (1–2 areas) beat sprawling ones when a specific zone was picked.
            if (areaPrefs[apx] !== 'full' && wAreas.length <= 2) s += 2;
          }
        }
      }
      var exact = true;
      for (var st = 0; st < strictTags.length; st++) {
        if (wt.indexOf(strictTags[st]) !== -1) s += 6; else exact = false;
      }
      for (var bt2 = 0; bt2 < boostTags.length; bt2++) {
        if (wt.indexOf(boostTags[bt2]) !== -1) s += 3;
      }
      return { idx: idx, score: s, exact: exact };
    }).sort(function (x, y) {
      // Exact strict-tag matches always rank first; scores decide within each group.
      return (y.exact - x.exact) || (y.score - x.score);
    });

    var bDict = I18N[state.lang] || I18N.en;
    var noteEl = document.getElementById('bartender-fallback-note');
    if (strictTags.length && !ranked[0].exact) {
      var tagNames = strictTags.map(function (t) { return tagLabel(t, false); }).join(' + ');
      state.bartenderFallbackNote = bDict.bartender_fallback_note.replace('{tags}', tagNames);
    } else {
      state.bartenderFallbackNote = '';
    }
    if (noteEl) {
      noteEl.textContent = state.bartenderFallbackNote;
      noteEl.style.display = state.bartenderFallbackNote ? 'block' : 'none';
    }

    state.quizTopIndices = [ranked[0].idx, ranked[1].idx, ranked[2].idx];
    var topW = WORKOUTS[ranked[0].idx];

    document.getElementById('bartender-match-text').textContent =
      (strictTags.length && !ranked[0].exact) ? bDict.bartender_closest_match : bDict.bartender_exact_match;
    var topTagsEl = document.getElementById('bartender-top-tags');
    if (topTagsEl) topTagsEl.innerHTML = renderTagChipsHTML(getItemTags(topW), 'text-[9px]');
    document.getElementById('bartender-top-svg').innerHTML = getGlassSVG(topW.glass);
    document.getElementById('bartender-top-title').textContent = topW.name + ' (' + topW.mode + ')';
    document.getElementById('bartender-top-meta').textContent =
      topW.mode + ' • ' + trEnergy(topW.energy) + ' • ' + topW.minTime + (state.lang === 'th' ? ' นาที' : ' min');
    document.getElementById('bartender-top-muscles').textContent = (state.lang === 'th' && topW.musclesTh) ? topW.musclesTh : trDynamicText(topW.muscles);
    document.getElementById('bartender-top-note').textContent = (state.lang === 'th' && (topW.vibeTh || topW.recommendedForTh)) ? (topW.vibeTh || topW.recommendedForTh) : trDynamicText(topW.vibe);
    document.getElementById('btn-bartender-pour').setAttribute('data-idx', String(ranked[0].idx));

    var runnersEl = document.getElementById('bartender-runner-ups');
    runnersEl.innerHTML = '';
    for (var r = 1; r <= 2; r++) {
      var rw = WORKOUTS[ranked[r].idx];
      var rb = document.createElement('button');
      rb.type = 'button';
      rb.setAttribute('data-action', 'select-card');
      rb.setAttribute('data-idx', String(ranked[r].idx));
      rb.setAttribute('onclick', "window.bbAction('select-card', this)");
      rb.className = 'w-full text-left p-3 rounded-xl bg-nocturnal border border-cream/35 hover:border-mustard flex items-center justify-between gap-2 retro-btn';
      rb.innerHTML =
        '<div class="min-w-0">' +
          '<div class="font-display font-bold text-sm text-cream truncate">' + rw.name + ' (' + rw.mode + ')</div>' +
          '<div class="font-mono text-[10px] text-peach">' + trEnergy(rw.energy) + ' • ' + rw.minTime + (state.lang === 'th' ? ' นาที' : ' min') + '</div>' +
          (getItemTags(rw).length ? '<div class="flex flex-wrap gap-1 mt-1">' + renderTagChipsHTML(getItemTags(rw), 'text-[9px]') + '</div>' : '') +
        '</div>' +
        '<span class="font-mono text-[10px] font-bold text-mustard uppercase shrink-0">' + (state.lang === 'th' ? 'เลือกแก้วนี้ →' : 'Pour →') + '</span>';
      runnersEl.appendChild(rb);
    }
    return;
  }

  qStage.style.display = 'block';
  resStage.style.display = 'none';

  var q = BARTENDER_QUESTIONS[state.quizStep];
  var langObj = q[state.lang] || q.en;

  document.getElementById('bartender-step-text').textContent =
    state.lang === 'th'
      ? ('คำถามข้อที่ ' + (state.quizStep + 1) + ' จาก ' + BARTENDER_QUESTIONS.length)
      : ('QUESTION ' + (state.quizStep + 1) + ' OF ' + BARTENDER_QUESTIONS.length);
  document.getElementById('bartender-progress').style.width = (((state.quizStep + 1) / BARTENDER_QUESTIONS.length) * 100) + '%';
  document.getElementById('btn-bartender-prev').style.display = state.quizStep > 0 ? 'inline-block' : 'none';

  document.getElementById('bartender-q-title').textContent = langObj.title;
  document.getElementById('bartender-q-sub').textContent = langObj.sub;

  var choicesEl = document.getElementById('bartender-choices');
  choicesEl.innerHTML = '';
  for (var c = 0; c < q.choices.length; c++) {
    var ch = q.choices[c];
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-action', 'bartender-pick');
    btn.setAttribute('data-choice-idx', String(c));
    btn.setAttribute('onclick', "window.bbAction('bartender-pick', this)");
    btn.className = 'w-full text-left p-3.5 rounded-2xl bg-nocturnal border border-cream/40 hover:border-mustard hover:bg-oxblood/60 text-cream font-semibold text-sm retro-shadow-sm retro-btn flex items-center justify-between gap-2';
    btn.innerHTML =
      '<span>' + (ch[state.lang] || ch.en) + '</span>' +
      '<span class="font-mono text-xs font-bold text-mustard shrink-0">→</span>';
    choicesEl.appendChild(btn);
  }
}

function renderPersonaSurvey() {
  var qStage = document.getElementById('persona-q-stage');
  var resStage = document.getElementById('persona-res-stage');
  if (!qStage || !resStage) return;

  if (state.personaStep >= PERSONA_QUESTIONS.length) {
    qStage.style.display = 'none';
    resStage.style.display = 'block';

    var totals = { dynamo: 0, connoisseur: 0, spritz: 0, alchemist: 0, cruiser: 0 };
    for (var a = 0; a < state.personaAnswers.length; a++) {
      var ans = state.personaAnswers[a];
      if (!ans || !ans.p) continue;
      for (var k in ans.p) {
        if (Object.prototype.hasOwnProperty.call(ans.p, k) && Object.prototype.hasOwnProperty.call(totals, k)) {
          totals[k] += ans.p[k];
        }
      }
    }

    var bestKey = 'connoisseur';
    var bestScore = -1;
    var keys = ['dynamo', 'connoisseur', 'spritz', 'alchemist', 'cruiser'];
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      if (totals[key] > bestScore) {
        bestScore = totals[key];
        bestKey = key;
      }
    }

    state.personaResultKey = bestKey;
    var profile = PERSONA_PROFILES[bestKey] || PERSONA_PROFILES.connoisseur;
    var matchedIdx = 0;
    for (var w = 0; w < WORKOUTS.length; w++) {
      if (WORKOUTS[w].id === profile.matchedWorkoutId) {
        matchedIdx = w;
        break;
      }
    }
    state.personaMatchedIdx = matchedIdx;

    var pourBtn = document.getElementById('btn-persona-pour');
    if (pourBtn) pourBtn.setAttribute('data-idx', String(matchedIdx));

    var isTh = state.lang === 'th';
    var matchedW = WORKOUTS[matchedIdx] || WORKOUTS[0];
    var fbCode = document.getElementById('persona-fb-code');
    var fbTitle = document.getElementById('persona-fb-title');
    var fbTag = document.getElementById('persona-fb-tagline');
    var fbTraits = document.getElementById('persona-fb-traits');
    var fbPour = document.getElementById('persona-fb-pour');
    var fbMeta = document.getElementById('persona-fb-meta');

    if (fbCode) fbCode.textContent = isTh ? profile.thCode : profile.code;
    if (fbTitle) fbTitle.textContent = isTh ? profile.thTitle : profile.enTitle;
    if (fbTag) fbTag.textContent = isTh ? profile.thTagline : profile.enTagline;
    if (fbPour) fbPour.textContent = matchedW.name;
    if (fbMeta) fbMeta.textContent = matchedW.mode + ' • ' + matchedW.minTime + (isTh ? ' นาที' : ' MIN');
    if (fbTraits) {
      var traitArr = isTh ? profile.thTraits : profile.enTraits;
      fbTraits.innerHTML = '';
      for (var tr = 0; tr < traitArr.length; tr++) {
        var pill = document.createElement('div');
        pill.className = 'py-1.5 px-2.5 rounded-xl bg-[#750A0A] font-mono text-[10px] font-bold text-cream';
        pill.textContent = traitArr[tr];
        fbTraits.appendChild(pill);
      }
    }

    renderPersonaResultCanvas();
    return;
  }

  qStage.style.display = 'block';
  resStage.style.display = 'none';

  var q = PERSONA_QUESTIONS[state.personaStep];
  var langObj = q[state.lang] || q.en;

  var stepText = document.getElementById('persona-step-text');
  if (stepText) {
    stepText.textContent = state.lang === 'th'
      ? ('คำถามข้อที่ ' + (state.personaStep + 1) + ' จาก ' + PERSONA_QUESTIONS.length)
      : ('QUESTION ' + (state.personaStep + 1) + ' OF ' + PERSONA_QUESTIONS.length);
  }

  var prog = document.getElementById('persona-progress');
  if (prog) {
    prog.style.width = (((state.personaStep + 1) / PERSONA_QUESTIONS.length) * 100) + '%';
  }

  var prevBtn = document.getElementById('btn-persona-prev');
  if (prevBtn) {
    prevBtn.style.display = state.personaStep > 0 ? 'inline-block' : 'none';
  }

  var qTitle = document.getElementById('persona-q-title');
  var qSub = document.getElementById('persona-q-sub');
  if (qTitle) qTitle.textContent = langObj.title;
  if (qSub) qSub.textContent = langObj.sub;

  var choicesEl = document.getElementById('persona-choices');
  if (choicesEl) {
    choicesEl.innerHTML = '';
    for (var c = 0; c < q.choices.length; c++) {
      var ch = q.choices[c];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-action', 'persona-pick');
      btn.setAttribute('data-choice-idx', String(c));
      btn.setAttribute('onclick', "window.bbAction('persona-pick', this)");
      btn.className = 'w-full text-left p-3.5 rounded-2xl bg-nocturnal border border-cream/40 hover:border-mustard hover:bg-oxblood/60 text-cream font-semibold text-sm retro-shadow-sm retro-btn flex items-center justify-between gap-2';
      btn.innerHTML =
        '<span>' + (ch[state.lang] || ch.en) + '</span>' +
        '<span class="font-mono text-xs font-bold text-mustard shrink-0">→</span>';
      choicesEl.appendChild(btn);
    }
  }
}

var swipeState = { dragging: false, startX: 0, maxOffset: 0, curOffset: 0 };

function resetSwipeTrack() {
  var thumb = document.getElementById('swipe-finish-thumb');
  var fill = document.getElementById('swipe-finish-fill');
  var label = document.getElementById('swipe-finish-label');
  swipeState.dragging = false;
  swipeState.curOffset = 0;
  if (thumb) thumb.style.transform = 'translateX(0px)';
  if (fill) fill.style.width = '0px';
  if (label) label.style.opacity = '1';
}

function initSwipeTrack() {
  var track = document.getElementById('swipe-finish-track');
  var thumb = document.getElementById('swipe-finish-thumb');
  var fill = document.getElementById('swipe-finish-fill');
  var label = document.getElementById('swipe-finish-label');
  if (!track || !thumb) return;

  function onStart(clientX) {
    swipeState.dragging = true;
    swipeState.startX = clientX - swipeState.curOffset;
    swipeState.maxOffset = Math.max(40, track.clientWidth - thumb.offsetWidth - 10);
  }

  function onMove(clientX) {
    if (!swipeState.dragging) return;
    var delta = Math.max(0, Math.min(swipeState.maxOffset, clientX - swipeState.startX));
    swipeState.curOffset = delta;
    thumb.style.transform = 'translateX(' + delta + 'px)';
    if (fill) fill.style.width = (delta + 26) + 'px';
    if (label) label.style.opacity = String(Math.max(0.15, 1 - delta / swipeState.maxOffset));
  }

  function onEnd() {
    if (!swipeState.dragging) return;
    swipeState.dragging = false;
    if (swipeState.curOffset >= swipeState.maxOffset * 0.84) {
      resetSwipeTrack();
      finishSessionAndOpenReceipt();
    } else {
      resetSwipeTrack();
    }
  }

  thumb.addEventListener('pointerdown', function (e) {
    onStart(e.clientX);
    try { thumb.setPointerCapture(e.pointerId); } catch (err) {}
  });
  window.addEventListener('pointermove', function (e) {
    if (swipeState.dragging) onMove(e.clientX);
  });
  window.addEventListener('pointerup', function () {
    if (swipeState.dragging) onEnd();
  });
}

function updateHomeScreenModalStatus() {
  var noteEl = document.getElementById('homescreen-status-note');
  if (!noteEl) return;
  var isStandalone = (window.navigator && window.navigator.standalone === true) ||
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  var isInApp = /Line\/|Instagram|FBAN|FBAV|FB_IAB|Messenger|TikTok/i.test(navigator.userAgent || '');
  var dict = I18N[state.lang] || I18N.en;

  if (isStandalone) {
    noteEl.textContent = dict.hs_already_installed;
    noteEl.style.display = 'block';
  } else if (isInApp) {
    noteEl.textContent = dict.hs_inapp_warning;
    noteEl.style.display = 'block';
  } else {
    noteEl.style.display = 'none';
  }
}

function handleAction(action, el) {
  if (action === 'start-session' || action === 'pick-phase-block') {
    unlockSpeechSynthesis(true);
    prepareVoiceClips();
  }
  if (action !== 'delete-history-item' && action !== 'delete-daily-log' && action !== 'plan-reset') {
    state.pendingDeleteKey = '';
  }

  if (action === 'toggle-top-menu') {
    playSoftClick();
    state.topMenuOpen = !state.topMenuOpen;
    updateTopMenusUI();
    return;
  }

  if (action === 'toggle-shuffle-filters') {
    playSoftClick();
    state.filterPanelOpen = !state.filterPanelOpen;
    updateShuffleFiltersPanelUI();
    return;
  }

  if (action === 'toggle-workout-details') {
    playSoftClick();
    state.workoutDetailsOpen = !state.workoutDetailsOpen;
    updateWorkoutDetailsUI();
    return;
  }

  if (action === 'open-welcome') {
    playSoftClick();
    stopAllTimers();
    switchView('welcome');
    return;
  }

  if (action === 'open-shuffle') {
    playSoftClick();
    clearPhaseState();
    state.planContext = null;
    switchView('lounge');
    document.getElementById('deck-back-view').style.display = 'block';
    document.getElementById('card-front-view').style.display = 'none';
    updateMoodPillsUI();
    return;
  }

  if (action === 'open-menu') {
    playSoftClick();
    switchView('menu');
    return;
  }

  if (action === 'open-bartender') {
    playSoftClick();
    state.quizStep = 0;
    state.quizAnswers = [];
    switchView('bartender');
    return;
  }

  if (action === 'open-persona') {
    playSoftClick();
    state.personaStep = 0;
    state.personaAnswers = [];
    switchView('persona');
    return;
  }

  if (action === 'open-dashboard') {
    playSoftClick();
    switchView('dashboard');
    return;
  }

  if (action === 'open-dashboard-from-story') {
    playSoftClick();
    document.getElementById('story-modal').style.display = 'none';
    switchView('dashboard');
    return;
  }

  if (action === 'toggle-lang') {
    state.lang = state.lang === 'en' ? 'th' : 'en';
    playSoftClick();
    applyStaticTranslations();
    updateMoodPillsUI();
    if (state.currentView === 'lounge' && document.getElementById('card-front-view').style.display !== 'none') {
      renderActiveWorkoutCard(false);
    }
    if (state.currentView === 'menu') renderMenuList();
    if (state.currentView === 'bartender') renderBartenderQuiz();
    if (state.currentView === 'persona') renderPersonaSurvey();
    if (state.currentView === 'dashboard') renderDashboardView();
    if (state.currentView === 'plans') renderPlansView();
    if (isPhasePickerOpen()) renderPhasePicker();
    if (MG.open) renderMoveGuide();
    return;
  }

  if (action === 'toggle-sound') {
    state.soundEnabled = !state.soundEnabled;
    applyStaticTranslations();
    if (state.soundEnabled) {
      unlockSpeechSynthesis(true);
      playSoftClick();
    } else {
      try {
        if ('speechSynthesis' in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
          window.speechSynthesis.cancel();
        }
      } catch (e) {}
      stopVoiceClip();
      suspendAudioNow();
    }
    return;
  }

  if (action === 'set-mood') {
    playSoftClick();
    var moodPick = el.getAttribute('data-mood') || 'all';
    if (moodPick === 'all') state.moodFilters = [];
    else toggleInList(state.moodFilters, moodPick);
    updateMoodPillsUI();
    maybeRedrawShuffleCard();
    return;
  }

  if (action === 'toggle-favorite') {
    playSoftClick();
    var favActive = getActiveWorkout();
    if (favActive && favActive.isPhase) return;
    var favId = (el && el.getAttribute && el.getAttribute('data-workout-id')) || (favActive ? favActive.id : '');
    if (!favId) return;
    favId = String(favId);
    var favDict = I18N[state.lang] || I18N.en;
    var favPos = state.favorites.indexOf(favId);
    if (favPos === -1) {
      state.favorites.push(favId);
      showToast(favDict.fav_saved);
    } else {
      state.favorites.splice(favPos, 1);
      showToast(favDict.fav_removed);
    }
    saveFavoritesToStorage();
    if (favActive) updateFavoriteButtonUI(favActive);
    updateMoodPillsUI();
    return;
  }

  if (action === 'shuffle-fav-toggle') {
    playSoftClick();
    state.shuffleFavOnly = !state.shuffleFavOnly;
    updateMoodPillsUI();
    maybeRedrawShuffleCard();
    return;
  }

  if (action === 'menu-fav-toggle') {
    playSoftClick();
    state.menuFavOnly = !state.menuFavOnly;
    renderMenuList();
    return;
  }

  if (action === 'shuffle-area') {
    playSoftClick();
    var areaPick = el.getAttribute('data-area') || 'all';
    if (areaPick === 'all') state.shuffleAreas = [];
    else toggleInList(state.shuffleAreas, areaPick);
    updateMoodPillsUI();
    maybeRedrawShuffleCard();
    return;
  }

  if (action === 'shuffle-tag-toggle') {
    playSoftClick();
    var sTag = el.getAttribute('data-tag') || '';
    if (sTag === 'beginner-friendly') state.shuffleBeginnerOnly = !state.shuffleBeginnerOnly;
    if (sTag === 'zero-equipment') state.shuffleZeroEquipOnly = !state.shuffleZeroEquipOnly;
    updateMoodPillsUI();
    maybeRedrawShuffleCard();
    return;
  }

  if (action === 'shuffle-clear-tags') {
    // Now resets every Shuffle filter group (energy, target area, tags).
    playSoftClick();
    state.moodFilters = [];
    state.shuffleAreas = [];
    state.shuffleBeginnerOnly = false;
    state.shuffleZeroEquipOnly = false;
    state.shuffleFavOnly = false;
    updateMoodPillsUI();
    return;
  }

  if (action === 'draw-card') {
    drawRandomCard();
    return;
  }

  if (action === 'back-to-deck') {
    playSoftClick();
    stopAllTimers();
    clearPhaseState();
    state.planContext = null;
    document.getElementById('card-front-view').style.display = 'none';
    document.getElementById('deck-back-view').style.display = 'block';
    return;
  }

  if (action === 'log-apple-health') {
    playSoftClick();
    logToAppleHealth();
    return;
  }

  if (action === 'get-health-shortcut') {
    playSoftClick();
    if (!APPLE_HEALTH_SHORTCUT_URL) {
      showToast((I18N[state.lang] || I18N.en).health_shortcut_unset);
    } else {
      window.open(APPLE_HEALTH_SHORTCUT_URL, '_blank', 'noopener');
    }
    return;
  }

  if (action === 'share-pour-link') {
    playSoftClick();
    sharePourLink();
    return;
  }

  if (action === 'select-card') {
    playSoftClick();
    var idx = parseInt(el.getAttribute('data-idx') || '0', 10);
    if (!isNaN(idx) && WORKOUTS[idx]) state.activeIndex = idx;
    clearPhaseState();
    state.planContext = null;
    switchView('lounge');
    renderActiveWorkoutCard(true);
    return;
  }

  if (action === 'select-format-opt') {
    playSoftClick();
    var w = getActiveWorkout();
    var optIdx = parseInt(el.getAttribute('data-opt-idx') || '0', 10);
    state.selectedFormatOpt[w.id] = optIdx;
    renderFormatSelector(w);
    resetSessionTimer();
    return;
  }

  if (action === 'add-round') {
    playSoftClick();
    state.amrapRounds++;
    updateLiveIntervalCue(getActiveWorkout());
    return;
  }

  if (action === 'toggle-move') {
    playSoftClick();
    var wMove = getActiveWorkout();
    var mIdx = parseInt(el.getAttribute('data-idx') || '0', 10);
    var cMap = getCheckedMap(wMove.id);
    cMap[mIdx] = !cMap[mIdx];
    renderChecklist(wMove);
    return;
  }

  if (action === 'reset-checks') {
    playSoftClick();
    var wRes = getActiveWorkout();
    state.checkedMap[wRes.id] = {};
    renderChecklist(wRes);
    return;
  }

  if (action === 'set-clock-mode') {
    playSoftClick();
    var wClk = getActiveWorkout();
    if (wClk.mode !== 'AMRAP') return;
    state.clockMode = el.getAttribute('data-mode') || 'countup';
    syncClockControlsForMode(wClk);
    updateClockDisplay();
    return;
  }

  if (action === 'preset-mins') {
    playSoftClick();
    var wPre = getActiveWorkout();
    if (wPre.mode !== 'AMRAP') return;
    var mins = parseInt(el.getAttribute('data-mins') || '20', 10);
    state.clockMode = 'countdown';
    state.targetSeconds = mins * 60;
    state.elapsedSeconds = 0;
    syncClockControlsForMode(wPre);
    updateClockDisplay();
    return;
  }

  if (action === 'set-prep') {
    playSoftClick();
    state.prepSeconds = parseInt(el.getAttribute('data-secs') || '5', 10);
    updatePrepButtonsUI();
    return;
  }

  if (action === 'start-session') {
    startSessionWithPrep();
    return;
  }

  if (action === 'open-warmup-picker') {
    playSoftClick();
    openWarmupPickerForCurrent();
    return;
  }

  if (action === 'pick-phase-block') {
    playSoftClick();
    var pickedBlock = getPhaseBlockById(el.getAttribute('data-block-id') || '');
    closePhasePicker();
    if (!pickedBlock) return;
    if (pickedBlock.type === 'cooldown') {
      // Receipt stays pending until the cool-down ends (or is skipped).
      enterPhase(pickedBlock, { autoStart: true });
    } else {
      enterPhase(pickedBlock, { autoStart: true });
    }
    return;
  }

  if (action === 'cooldown-yes') {
    playSoftClick();
    openPhasePicker('cooldown');
    return;
  }

  if (action === 'cooldown-skip' || action === 'close-phase-picker') {
    playSoftClick();
    var heldReceipt = state.pendingReceipt;
    closePhasePicker();
    if (heldReceipt) {
      state.pendingReceipt = null;
      openReceiptModalForData(heldReceipt.w, heldReceipt.summaryData);
    } else if (action === 'close-phase-picker') {
      state.pendingMainWorkout = null;
    }
    return;
  }

  if (action === 'phase-banner-action') {
    playSoftClick();
    completePhase();
    return;
  }

  if (handlePlanAction(action, el)) return;

  if (action === 'toggle-pause') {
    playSoftClick();
    if (!state.timerRunning) return;
    var dict = I18N[state.lang] || I18N.en;
    if (!state.timerPaused) {
      state.timerPaused = true;
      state.pauseStartedWallMs = Date.now();
      releaseScreenWakeLock();
      document.getElementById('pause-btn-text').textContent = dict.resume_btn;
    } else {
      if (state.pauseStartedWallMs) {
        state.pausedAccumulatedMs += Math.max(0, Date.now() - state.pauseStartedWallMs);
        state.pauseStartedWallMs = 0;
      }
      state.timerPaused = false;
      requestScreenWakeLock();
      document.getElementById('pause-btn-text').textContent = dict.pause_btn;
      syncElapsedFromWallClock();
    }
    updateClockDisplay();
    return;
  }

  if (action === 'restart-session') {
    playSoftClick();
    resetSessionTimer();
    return;
  }

  if (action === 'spin-track') {
    playSoftClick();
    var wTrack = getActiveWorkout();
    state.trackIndexByEnergy[wTrack.energy] = ((state.trackIndexByEnergy[wTrack.energy] || 0) + 1);
    renderSoundtrack(wTrack);
    return;
  }

  if (action === 'menu-mode') {
    playSoftClick();
    var modePick = el.getAttribute('data-mode') || 'all';
    if (modePick === 'all') state.menuModes = [];
    else toggleInList(state.menuModes, modePick);
    renderMenuList();
    return;
  }

  if (action === 'menu-energy') {
    playSoftClick();
    var energyPick = el.getAttribute('data-energy') || 'all';
    if (energyPick === 'all') state.menuEnergies = [];
    else toggleInList(state.menuEnergies, energyPick);
    renderMenuList();
    return;
  }

  if (action === 'menu-area') {
    playSoftClick();
    var menuAreaPick = el.getAttribute('data-area') || 'all';
    if (menuAreaPick === 'all') state.menuAreas = [];
    else toggleInList(state.menuAreas, menuAreaPick);
    renderMenuList();
    return;
  }

  if (action === 'menu-tag-toggle') {
    playSoftClick();
    var tagKey = el.getAttribute('data-tag') || '';
    if (tagKey === 'beginner-friendly') state.menuBeginnerOnly = !state.menuBeginnerOnly;
    if (tagKey === 'zero-equipment') state.menuZeroEquipOnly = !state.menuZeroEquipOnly;
    renderMenuList();
    return;
  }

  if (action === 'menu-clear-filters') {
    playSoftClick();
    state.menuModes = [];
    state.menuEnergies = [];
    state.menuAreas = [];
    state.menuBeginnerOnly = false;
    state.menuZeroEquipOnly = false;
    state.menuFavOnly = false;
    renderMenuList();
    return;
  }

  if (action === 'bartender-pick') {
    playSoftClick();
    var cIdx = parseInt(el.getAttribute('data-choice-idx') || '0', 10);
    var qObj = BARTENDER_QUESTIONS[state.quizStep];
    if (qObj && qObj.choices[cIdx]) {
      state.quizAnswers[state.quizStep] = qObj.choices[cIdx];
      state.quizStep++;
      renderBartenderQuiz();
    }
    return;
  }

  if (action === 'bartender-prev') {
    playSoftClick();
    if (state.quizStep > 0) {
      state.quizStep--;
      renderBartenderQuiz();
    }
    return;
  }

  if (action === 'bartender-reset') {
    playSoftClick();
    state.quizStep = 0;
    state.quizAnswers = [];
    renderBartenderQuiz();
    return;
  }

  if (action === 'persona-pick') {
    playSoftClick();
    var pIdx = parseInt(el.getAttribute('data-choice-idx') || '0', 10);
    var pqObj = PERSONA_QUESTIONS[state.personaStep];
    if (pqObj && pqObj.choices[pIdx]) {
      state.personaAnswers[state.personaStep] = pqObj.choices[pIdx];
      state.personaStep++;
      renderPersonaSurvey();
    }
    return;
  }

  if (action === 'persona-prev') {
    playSoftClick();
    if (state.personaStep > 0) {
      state.personaStep--;
      renderPersonaSurvey();
    }
    return;
  }

  if (action === 'persona-reset') {
    playSoftClick();
    state.personaStep = 0;
    state.personaAnswers = [];
    renderPersonaSurvey();
    return;
  }

  if (action === 'share-persona') {
    playSoftClick();
    state.lastShareContext = 'persona';
    renderPersonaResultCanvas();
    sharePngCard(getCurrentShareContextData());
    return;
  }

  if (action === 'save-persona') {
    playSoftClick();
    state.lastShareContext = 'persona';
    renderPersonaResultCanvas();
    downloadPngSafely(getCurrentShareContextData());
    return;
  }

  if (action === 'share-dashboard') {
    playSoftClick();
    state.lastShareContext = 'dashboard';
    renderDashboardSnapshotCanvas();
    sharePngCard(getCurrentShareContextData());
    return;
  }

  if (action === 'save-dashboard') {
    playSoftClick();
    state.lastShareContext = 'dashboard';
    renderDashboardSnapshotCanvas();
    downloadPngSafely(getCurrentShareContextData());
    return;
  }

  if (action === 'preview-dashboard-snapshot') {
    playSoftClick();
    state.lastShareContext = 'dashboard';
    renderDashboardSnapshotCanvas();
    var dashInfo = getCurrentShareContextData();
    if (dashInfo.dataUrl) {
      openSaveImageOverlay(dashInfo.dataUrl, dashInfo.title);
    }
    return;
  }

  if (action === 'prepare-photo') {
    playSoftClick();
    state.pendingPhotoSource = (el && el.getAttribute('data-photo-source')) || 'gallery';
    return;
  }

  if (action === 'trigger-camera') {
    playSoftClick();
    state.pendingPhotoSource = 'camera';
    var camIn = document.getElementById('story-camera-input');
    if (camIn) {
      camIn.value = '';
      camIn.click();
    }
    return;
  }

  if (action === 'trigger-gallery') {
    playSoftClick();
    state.pendingPhotoSource = 'gallery';
    var galIn = document.getElementById('story-gallery-input');
    if (galIn) {
      galIn.value = '';
      galIn.click();
    }
    return;
  }

  if (action === 'edit-photo') {
    playSoftClick();
    editStoryPhoto();
    return;
  }

  if (action === 'photo-crop-rotate') {
    playSoftClick();
    var cr = state._crop;
    if (cr) {
      cr.rot = (cr.rot + 1) % 4;
      cr.base = rotatedCopy(cr.orig, cr.rot);
      cr.panX = 0;
      cr.panY = 0;
      clampCropPan(cr);
      renderCropPreview();
    }
    return;
  }

  if (action === 'photo-crop-reset') {
    playSoftClick();
    var cz = state._crop;
    if (cz) {
      cz.zoom = 1;
      cz.panX = 0;
      cz.panY = 0;
      renderCropPreview();
    }
    return;
  }

  if (action === 'photo-crop-cancel') {
    playSoftClick();
    closePhotoCropModal();
    return;
  }

  if (action === 'photo-crop-apply') {
    playSoftClick();
    applyPhotoCrop();
    return;
  }

  if (action === 'remove-photo') {
    playSoftClick();
    state.storyPhotoDataUrl = null;
    state._photoMeta = null;
    lastHandledPhotoSig = '';
    updatePhotoButtonsUI();
    if (state._lastSummaryData) {
      renderStoryReceiptCanvas(state._lastReceiptWorkout || getActiveWorkout(), state._lastSummaryData);
    }
    return;
  }

  if (action === 'share-story') {
    playSoftClick();
    state.lastShareContext = 'story';
    if (state._lastSummaryData) {
      renderStoryReceiptCanvas(state._lastReceiptWorkout || getActiveWorkout(), state._lastSummaryData);
    }
    sharePngCard(getCurrentShareContextData());
    return;
  }

  if (action === 'save-story') {
    playSoftClick();
    state.lastShareContext = 'story';
    if (state._lastSummaryData) {
      renderStoryReceiptCanvas(state._lastReceiptWorkout || getActiveWorkout(), state._lastSummaryData);
    }
    downloadPngSafely(getCurrentShareContextData());
    return;
  }

  if (action === 'story-next') {
    playSoftClick();
    document.getElementById('story-modal').style.display = 'none';
    drawRandomCard();
    return;
  }

  if (action === 'close-story') {
    playSoftClick();
    document.getElementById('story-modal').style.display = 'none';
    return;
  }

  if (action === 'add-homescreen') {
    playSoftClick();
    state.topMenuOpen = false;
    updateTopMenusUI();
    updateHomeScreenModalStatus();
    var hsModal = document.getElementById('homescreen-modal');
    if (hsModal) hsModal.style.display = 'flex';
    return;
  }

  if (action === 'close-homescreen') {
    playSoftClick();
    var hsClose = document.getElementById('homescreen-modal');
    if (hsClose) hsClose.style.display = 'none';
    return;
  }

  if (action === 'trigger-pwa-install') {
    playSoftClick();
    var promptEvent = state.deferredInstallPrompt;
    if (!promptEvent) {
      showToast(state.lang === 'th' ? 'ใช้เมนู ⋮ ของ Chrome เพื่อเพิ่มลงหน้าจอโฮมได้เลย' : 'Use Chrome ⋮ menu → Add to Home screen.');
      return;
    }
    state.deferredInstallPrompt = null;
    var installRow = document.getElementById('homescreen-install-row');
    if (installRow) installRow.style.display = 'none';
    try {
      var promptRes = promptEvent.prompt();
      if (promptRes && typeof promptRes.catch === 'function') {
        promptRes.catch(function () {});
      }
      if (promptEvent.userChoice && typeof promptEvent.userChoice.then === 'function') {
        promptEvent.userChoice.then(function (choice) {
          if (choice && choice.outcome === 'accepted') {
            showToast(state.lang === 'th' ? 'กำลังติดตั้ง Boogie & Burn ลงหน้าจอโฮม!' : 'Installing Boogie & Burn to Home Screen!');
          }
        }).catch(function () {});
      }
    } catch (installErr) {
      showToast(state.lang === 'th' ? 'ใช้เมนู ⋮ ของ Chrome เพื่อเพิ่มลงหน้าจอโฮมได้เลย' : 'Use Chrome ⋮ menu → Add to Home screen.');
    }
    return;
  }

  if (action === 'copy-app-url') {
    var urlStr = 'https://boogie-and-burn.netlify.app';
    try {
      var tmpInput = document.createElement('input');
      tmpInput.value = urlStr;
      document.body.appendChild(tmpInput);
      tmpInput.select();
      tmpInput.setSelectionRange(0, 99999);
      document.execCommand('copy');
      document.body.removeChild(tmpInput);
      playSoftClick();
      showToast('Copied https://boogie-and-burn.netlify.app');
    } catch (e) {}
    return;
  }

  if (action === 'open-tip') {
    playSoftClick();
    state.topMenuOpen = false;
    updateTopMenusUI();
    renderKbankPromptPayQR(true);
    var tipM = document.getElementById('tip-modal');
    if (tipM) tipM.style.display = 'flex';
    return;
  }

  if (action === 'set-tip-amount') {
    playSoftClick();
    state.tipAmount = parseInt(el.getAttribute('data-amount') || '99', 10);
    renderKbankPromptPayQR(true);
    return;
  }

  if (action === 'close-tip') {
    playSoftClick();
    var tipC = document.getElementById('tip-modal');
    if (tipC) tipC.style.display = 'none';
    return;
  }

  if (action === 'copy-kbank') {
    try {
      var kInput = document.createElement('input');
      kInput.value = '208-8-88162-4';
      document.body.appendChild(kInput);
      kInput.select();
      kInput.setSelectionRange(0, 99999);
      document.execCommand('copy');
      document.body.removeChild(kInput);
      playSoftClick();
      showToast(state.lang === 'th' ? 'คัดลอกเลขบัญชี KBank 208-8-88162-4 แล้ว!' : 'Copied KBank 208-8-88162-4!');
    } catch (e) {}
    return;
  }

  if (action === 'save-qr') {
    playSoftClick();
    try {
      renderKbankPromptPayQR(true);
      var qrCanvas = document.querySelector('#promptpay-qr-box canvas');
      var qrImg = document.querySelector('#promptpay-qr-box img');
      var c = document.createElement('canvas');
      c.width = 760;
      c.height = 1020;
      var ctx = c.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 760, 1020);
      ctx.fillStyle = '#113F67';
      ctx.fillRect(40, 40, 680, 78);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 30px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('THAI QR PAYMENT • KBANK', 380, 90);
      if (qrCanvas) {
        ctx.drawImage(qrCanvas, 110, 150, 540, 540);
      } else if (qrImg && qrImg.complete && qrImg.naturalWidth > 0) {
        ctx.drawImage(qrImg, 110, 150, 540, 540);
      }
      ctx.fillStyle = '#113F67';
      ctx.font = 'bold 30px monospace';
      ctx.fillText(state.tipAmount > 0 ? ('AMOUNT: ' + state.tipAmount.toFixed(2) + ' THB') : 'AMOUNT: PAYER TO SPECIFY', 380, 745);
      ctx.fillStyle = '#111827';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('น.ส. อิสราภรณ์ แคพิมาย', 380, 800);
      ctx.fillStyle = '#470B24';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('KBANK: 208-8-88162-4', 380, 855);
      ctx.fillStyle = '#6B7280';
      ctx.font = '22px sans-serif';
      ctx.fillText('Boogie & Burn — Tip the Bartender', 380, 925);

      var qrUrl = c.toDataURL('image/png');
      downloadPngSafely({
        title: state.lang === 'th' ? 'คิวอาร์โค้ดให้ทิป KBank' : 'KBank PromptPay QR',
        filename: state.tipAmount > 0 ? ('boogie-and-burn-kbank-' + state.tipAmount + 'thb.png') : 'boogie-and-burn-kbank-qr.png',
        dataUrl: qrUrl,
        blob: dataUrlToBlob(qrUrl)
      });
    } catch (e) {}
    return;
  }

  if (action === 'close-share-fallback') {
    playSoftClick();
    var fbClose = document.getElementById('share-fallback-modal');
    if (fbClose) fbClose.style.display = 'none';
    return;
  }

  if (action === 'share-fallback-save') {
    playSoftClick();
    downloadPngSafely(getCurrentShareContextData());
    return;
  }

  if (action === 'copy-share-caption') {
    var infoCap = getCurrentShareContextData();
    try {
      var capInput = document.createElement('input');
      capInput.value = infoCap.caption;
      document.body.appendChild(capInput);
      capInput.select();
      capInput.setSelectionRange(0, 99999);
      document.execCommand('copy');
      document.body.removeChild(capInput);
      playSoftClick();
      showToast(state.lang === 'th' ? 'คัดลอกแคปชันและลิงก์แล้ว!' : 'Caption & link copied!');
    } catch (e) {}
    return;
  }

  if (action === 'close-save-image') {
    playSoftClick();
    var imgModal = document.getElementById('save-image-modal');
    if (imgModal) imgModal.style.display = 'none';
    return;
  }

  if (action === 'export-backup') {
    playSoftClick();
    exportLogsBackupFile();
    return;
  }

  if (action === 'import-backup') {
    playSoftClick();
    var bInput = document.getElementById('backup-import-input');
    if (bInput) {
      bInput.value = '';
      bInput.click();
    }
    return;
  }

  if (action === 'dash-ach-period') {
    playSoftClick();
    state.achPeriod = el.getAttribute('data-period') || 'week';
    renderDashboardAchievements();
    return;
  }

  if (action === 'daily-date-today') {
    playSoftClick();
    state.selectedLogDate = getLocalDateKey(new Date());
    renderDailyLogSection();
    return;
  }

  if (action === 'set-daily-mood') {
    playSoftClick();
    var dKeyMood = state.selectedLogDate || getLocalDateKey(new Date());
    var curMoodEntry = state.dailyLogs[dKeyMood] || { activities: [], mood: '', moods: [], note: '' };
    var pickedMood = el.getAttribute('data-mood-id') || '';
    var moodList = getEntryMoods(curMoodEntry);
    var moodPos = moodList.indexOf(pickedMood);
    if (moodPos === -1) moodList.push(pickedMood); else moodList.splice(moodPos, 1);
    setEntryMoods(curMoodEntry, moodList);
    state.dailyLogs[dKeyMood] = curMoodEntry;
    saveDailyLogsToStorage();
    renderDashboardView();
    return;
  }

  if (action === 'toggle-daily-logs-expanded') {
    playSoftClick();
    var tBtnBefore = document.getElementById('daily-log-toggle-btn');
    var topBefore = tBtnBefore ? tBtnBefore.getBoundingClientRect().top : null;
    state.dailyLogsExpanded = !state.dailyLogsExpanded;
    renderDailyLogSection();
    // Keep the toggle button under the user's finger so the page doesn't jump.
    var tBtnAfter = document.getElementById('daily-log-toggle-btn');
    if (topBefore !== null && tBtnAfter) {
      var shift = tBtnAfter.getBoundingClientRect().top - topBefore;
      if (Math.abs(shift) > 1) { try { window.scrollBy(0, shift); } catch (e) {} }
    }
    return;
  }

  if (action === 'toggle-daily-activity') {
    playSoftClick();
    var dKeyAct = state.selectedLogDate || getLocalDateKey(new Date());
    var curActEntry = state.dailyLogs[dKeyAct] || { activities: [], mood: '', moods: [], note: '' };
    if (!Array.isArray(curActEntry.activities)) curActEntry.activities = [];
    var actId = el.getAttribute('data-act-id') || '';
    var pos = curActEntry.activities.indexOf(actId);
    if (pos === -1) {
      curActEntry.activities.push(actId);
    } else {
      curActEntry.activities.splice(pos, 1);
    }
    state.dailyLogs[dKeyAct] = curActEntry;
    saveDailyLogsToStorage();
    renderDashboardView();
    return;
  }

  if (action === 'save-daily-note') {
    playSoftClick();
    var dKeyNote = state.selectedLogDate || getLocalDateKey(new Date());
    var curNoteEntry = state.dailyLogs[dKeyNote] || { activities: [], mood: '', moods: [], note: '' };
    var nInput = document.getElementById('daily-log-note');
    curNoteEntry.note = nInput ? nInput.value.trim() : '';
    state.dailyLogs[dKeyNote] = curNoteEntry;
    saveDailyLogsToStorage();
    renderDashboardView();
    showToast(state.lang === 'th' ? 'บันทึกข้อมูลรายวันแล้ว!' : 'Daily log saved!');
    return;
  }

  if (action === 'delete-daily-log') {
    playSoftClick();
    var targetDateKey = el.getAttribute('data-date-key') || '';
    if (!targetDateKey) return;
    var confirmCode = 'daily_' + targetDateKey;
    if (state.pendingDeleteKey !== confirmCode) {
      state.pendingDeleteKey = confirmCode;
      renderDailyLogSection();
      return;
    }
    delete state.dailyLogs[targetDateKey];
    state.pendingDeleteKey = '';
    saveDailyLogsToStorage();
    renderDashboardView();
    showToast(state.lang === 'th' ? 'ลบบันทึกรายวันแล้ว' : 'Daily log deleted.');
    return;
  }

  if (action === 'delete-history-item') {
    playSoftClick();
    var histId = el.getAttribute('data-hist-id') || '';
    if (!histId) return;
    var histCode = 'hist_' + histId;
    if (state.pendingDeleteKey !== histCode) {
      state.pendingDeleteKey = histCode;
      renderWorkoutHistoryList();
      return;
    }
    state.workoutHistory = state.workoutHistory.filter(function (h) { return h.id !== histId; });
    state.pendingDeleteKey = '';
    saveWorkoutHistoryToStorage();
    renderDashboardView();
    showToast(state.lang === 'th' ? 'ลบประวัติเซสชันแล้ว' : 'Session deleted.');
    return;
  }

  if (action === 'view-history-receipt') {
    playSoftClick();
    var rHistId = el.getAttribute('data-hist-id') || '';
    var found = null;
    for (var hIdx = 0; hIdx < state.workoutHistory.length; hIdx++) {
      if (state.workoutHistory[hIdx].id === rHistId) {
        found = state.workoutHistory[hIdx];
        break;
      }
    }
    if (found) {
      var foundIdx = resolveWorkoutIndex(found.workoutId, found.workoutIdx);
      var wObj = WORKOUTS[foundIdx] || {
        id: found.workoutId || 'custom',
        num: found.num || '01',
        name: found.name,
        mode: found.mode,
        energy: found.energy,
        glass: found.glass || 'coupe',
        moves: (found.briefMoves || '').split(' • ')
      };
      openReceiptModalForData(wObj, {
        dateStr: found.dateStr || found.localDate,
        timeStr: found.timeStr,
        kcalStr: found.kcalStr,
        stationsStr: found.stationsStr,
        blocksStr: found.blocksStr,
        briefMoves: found.briefMoves,
        compliment: found.compliment,
        elapsedSeconds: found.elapsedSeconds,
        kcal: found.kcal,
        completedAt: found.completedAt
      });
    }
    return;
  }
}

function fetchJSONNoStore(url) {
  if (typeof fetch !== 'function') return Promise.reject(new Error('fetch unavailable'));
  return fetch(url, { cache: 'no-store' }).then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + url);
    return res.json();
  });
}

function normalizeRecipe(r, i) {
  if (!r || typeof r !== 'object') return null;
  var modes = { 'FOR TIME': 1, 'AMRAP': 1, 'EMOM': 1, 'TABATA': 1 };
  var energies = { Energetic: 1, Active: 1, Neutral: 1, Lazy: 1 };
  if (!r.id || !r.name || !modes[r.mode] || !energies[r.energy]) return null;
  if (!Array.isArray(r.moves) || !r.moves.length) return null;
  var o = {};
  for (var k in r) { if (Object.prototype.hasOwnProperty.call(r, k)) o[k] = r[k]; }
  o.id = String(r.id);
  o.num = String(r.num != null ? r.num : (i + 1)).padStart(2, '0');
  o.minTime = Number(r.minTime) || (r.mode === 'TABATA' ? 9 : (r.mode === 'EMOM' ? 16 : (r.mode === 'AMRAP' ? 20 : 25)));
  o.defaultTargetMins = Number(r.defaultTargetMins) || o.minTime;
  o.glass = GLASS_TYPES.indexOf(r.glass) !== -1 ? r.glass : GLASS_TYPES[i % GLASS_TYPES.length];
  o.subtitle = r.subtitle || '';
  o.muscles = r.muscles || '';
  o.stimulus = r.stimulus || '';
  o.vibe = r.vibe || '';
  o.swapNote = r.swapNote || '';
  o.banner = r.banner || '';
  o.formatOptions = (Array.isArray(r.formatOptions) && r.formatOptions.length) ? r.formatOptions.slice() : null;
  o.moves = r.moves.map(String);
  o.tags = Array.isArray(r.tags) ? r.tags.filter(function (t) { return typeof t === 'string' && t; }) : [];
  return o;
}

function applyRecipes(rawList) {
  var list = [];
  for (var i = 0; i < rawList.length; i++) {
    var n = normalizeRecipe(rawList[i], i);
    if (n) list.push(n);
  }
  // Guard against an empty / truncated file wiping the bundled menu.
  if (list.length < 12) return false;

  var prev = WORKOUTS[state.activeIndex];
  var prevId = prev ? prev.id : null;
  WORKOUTS = list;
  var ni = 0;
  for (var w = 0; w < WORKOUTS.length; w++) {
    if (WORKOUTS[w].id === prevId) { ni = w; break; }
  }
  state.activeIndex = ni;

  var countEl = document.getElementById('menu-count-label');
  if (countEl) {
    countEl.textContent = state.lang === 'th'
      ? ('แสดง ' + WORKOUTS.length + ' เมนู')
      : (WORKOUTS.length + ' Pours Listed');
  }

  updateMoodPillsUI();
  var menuV = document.getElementById('menu-view');
  if (menuV && menuV.style.display !== 'none') renderMenuList();
  // Never re-render (and thereby reset) a session that is running, paused or in its lead-in.
  var frontV = document.getElementById('card-front-view');
  var sessionBusy = state.timerRunning || state.prepRemaining > 0 || isPhaseActive();
  if (frontV && frontV.style.display !== 'none' && !sessionBusy) {
    renderActiveWorkoutCard(false);
  }
  // Result screens hold WORKOUTS indices; refresh them so "Pour" buttons point at the new list.
  if (state.currentView === 'bartender' && state.quizStep >= BARTENDER_QUESTIONS.length) renderBartenderQuiz();
  if (state.currentView === 'persona' && state.personaStep >= PERSONA_QUESTIONS.length) renderPersonaSurvey();
  if (state.currentView === 'dashboard') renderWorkoutHistoryList();
  return true;
}

function loadExternalData() {
  fetchJSONNoStore('./data/moves.json').then(function (d) {
    var arr = Array.isArray(d) ? d : (d && d.moves);
    if (arr && arr.length) {
      BASE_MOVES = arr;
      rebuildMoveIndex();
    }
  }).catch(function () { /* keep graceful fallback: guide shows Google lookup only */ });

  fetchJSONNoStore('./data/recipes.json').then(function (d) {
    var arr = Array.isArray(d) ? d : (d && d.recipes);
    if (arr && arr.length) applyRecipes(arr);
  }).catch(function () { /* keep bundled CORE_WORKOUTS / WORKOUTS */ })
    .then(function () { openPourFromLink(true); });
  fetchJSONNoStore('./data/warmup-cooldown.json').then(function (d) {
    if (d && Array.isArray(d.warmupBlocks) && d.warmupBlocks.length && Array.isArray(d.cooldownBlocks) && d.cooldownBlocks.length) {
      PHASE_DATA = d;
      augmentPhaseMoveKeys(d);
      EXTRA_MOVES = Array.isArray(d.moves) ? d.moves : [];
      rebuildMoveIndex();
      updatePhaseButtonsUI();
      if (state.currentView === 'plans') renderPlansView();
    }
  }).catch(function () { /* offline: warm-up / cool-down buttons stay hidden */ });

  loadPlansData(false);

  fetchJSONNoStore('./data/personas.json').then(function (d) {
    var map = (d && d.personas) ? d.personas : d;
    if (map && typeof map === 'object') {
      Object.keys(map).forEach(function (key) {
        PERSONA_PROFILES[key] = Object.assign({}, PERSONA_PROFILES[key] || {}, map[key]);
      });
      if (state.currentView === 'persona' && document.getElementById('persona-res-stage').style.display !== 'none') {
        renderPersonaResultCanvas();
      }
    }
  }).catch(function () { /* keep bundled PERSONA_PROFILES */ });
}

window.bbAction = handleAction;

var camInput = document.getElementById('story-camera-input');
var galInput = document.getElementById('story-gallery-input');
var backupInput = document.getElementById('backup-import-input');
var dateInputEl = document.getElementById('daily-log-date');

if (camInput) {
  camInput.addEventListener('click', function () {
    this.value = '';
    state.pendingPhotoSource = 'camera';
  });
  camInput.addEventListener('change', function (e) {
    if (e.target.files && e.target.files[0]) handlePhotoUpload(e.target.files[0]);
  });
}
if (galInput) {
  galInput.addEventListener('click', function () {
    this.value = '';
    state.pendingPhotoSource = 'gallery';
  });
  galInput.addEventListener('change', function (e) {
    if (e.target.files && e.target.files[0]) handlePhotoUpload(e.target.files[0]);
  });
}
if (backupInput) {
  backupInput.addEventListener('change', function (e) {
    if (e.target.files && e.target.files[0]) handleBackupFileImport(e.target.files[0]);
  });
}
if (dateInputEl) {
  dateInputEl.addEventListener('change', function (e) {
    if (e.target.value) {
      state.selectedLogDate = e.target.value;
      renderDailyLogSection();
    }
  });
}

function checkPendingPhotoOnReturn() {
  if (!state.pendingPhotoSource) return;
  var activeIn = state.pendingPhotoSource === 'camera' ? camInput : galInput;
  if (activeIn && activeIn.files && activeIn.files[0]) {
    handlePhotoUpload(activeIn.files[0]);
  }
}

document.addEventListener('visibilitychange', function () {
  if (document.visibilityState === 'visible') {
    configureAmbientAudioSession();
    if (isSessionClockActive()) {
      requestScreenWakeLock();
      if (state.timerRunning && !state.timerPaused) {
        syncElapsedFromWallClock();
      }
    }
    setTimeout(checkPendingPhotoOnReturn, 180);
  }
});

window.addEventListener('focus', function () {
  configureAmbientAudioSession();
  if (isSessionClockActive()) {
    requestScreenWakeLock();
  }
  setTimeout(checkPendingPhotoOnReturn, 180);
});

window.addEventListener('pageshow', function () {
  configureAmbientAudioSession();
  if (isSessionClockActive()) {
    requestScreenWakeLock();
  }
});

window.addEventListener('beforeinstallprompt', function (e) {
  try {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    var row = document.getElementById('homescreen-install-row');
    if (row) row.style.display = 'block';
  } catch (err) {}
});

window.addEventListener('appinstalled', function () {
  state.deferredInstallPrompt = null;
  var row = document.getElementById('homescreen-install-row');
  if (row) row.style.display = 'none';
  updateHomeScreenModalStatus();
  showToast(state.lang === 'th' ? 'ติดตั้งลงหน้าจอโฮมเรียบร้อยแล้ว!' : 'Added to Home Screen!');
});

configureAmbientAudioSession();
loadPersistentLogs();
initSwipeTrack();
applyStaticTranslations();
updateMoodPillsUI();
updatePhaseButtonsUI();
updateTopMenusUI();
updateNavActiveUI();
updateWorkoutDetailsUI();
try {
  state.pendingPour = new URLSearchParams(window.location.search).get('pour') || '';
} catch (e) { state.pendingPour = ''; }
updateHealthButtonUI();
initPhotoCropControls();
openPourFromLink(false);
loadExternalData();