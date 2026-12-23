/* Boogie & Burn — js/plans.js
 * 4-week training plans: persistence, wizard match, tracker / picker views, plan actions, day completion.
 *
 * Load order: after js/config.js, BEFORE js/state.js (state.js calls loadActivePlan() during start-up).
 * This file only declares functions; everything it touches at run time (state, WORKOUTS, PHASE_DATA,
 * I18N, mgEsc, showToast, switchView, enterPhase, ...) is looked up when a function is CALLED, so it
 * never reads another script's globals while loading.
 *
 * It does not modify the timer, wake-lock, voice-cue or recipe-drawer code. It owns:
 *   state.activePlan, state.plansUI, state.planContext  (+ PLANS_DATA, declared in state.js)
 * and reaches the player only through enterPhase(), renderActiveWorkoutCard(), switchView() and
 * clearPhaseState().
 *
 * Plan progress shape (localStorage key ACTIVE_PLAN_STORAGE_KEY, unchanged):
 *   { presetId, startedAt, done: { 'w1d1': true }, parts: { 'w1d2': { anchor: true } } }
 * `parts` is new and optional, so existing saved plans load as-is.
 */

// =====================================================================
// PERSISTENCE + DAY COMPLETION
// =====================================================================
// Normalises a plan object from localStorage or a backup file. Returns null when unusable.
// Keeps only the known fields so stray data can never leak into state.
function sanitizePlan(p) {
  if (!p || typeof p !== 'object' || typeof p.presetId !== 'string' || !p.presetId) return null;
  var done = {};
  if (p.done && typeof p.done === 'object') {
    for (var k in p.done) {
      if (Object.prototype.hasOwnProperty.call(p.done, k) && p.done[k] && /^w\d+d\d+$/.test(k)) done[k] = true;
    }
  }
  // parts: { 'w1d1': { anchor: true, finisher: true } } -> progress inside a day that is not finished yet
  var parts = {};
  if (p.parts && typeof p.parts === 'object') {
    for (var pk in p.parts) {
      if (!Object.prototype.hasOwnProperty.call(p.parts, pk) || !/^w\d+d\d+$/.test(pk) || done[pk]) continue;
      var pv = p.parts[pk];
      if (!pv || typeof pv !== 'object') continue;
      var entry = {};
      if (pv.anchor) entry.anchor = true;
      if (pv.finisher) entry.finisher = true;
      if (entry.anchor || entry.finisher) parts[pk] = entry;
    }
  }
  return { presetId: p.presetId, startedAt: String(p.startedAt || ''), done: done, parts: parts };
}

function loadActivePlan() {
  try {
    var raw = localStorage.getItem(ACTIVE_PLAN_STORAGE_KEY);
    if (!raw) return;
    var clean = sanitizePlan(JSON.parse(raw));
    if (clean) state.activePlan = clean;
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

function getPlanDay(preset, week, day) {
  var wk = preset && preset.weeks ? preset.weeks[(parseInt(week, 10) || 0) - 1] : null;
  if (!wk || !Array.isArray(wk.days)) return null;
  var dn = parseInt(day, 10);
  for (var i = 0; i < wk.days.length; i++) {
    if (wk.days[i].day === dn) return wk.days[i];
  }
  return null;
}

// Phase blocks must match the slot they sit in (a cool-down id in warmupId is treated as missing).
function getPhaseBlockTyped(id, kind) {
  var block = id ? getPhaseBlockById(id) : null;
  return block && block.type === kind ? block : null;
}

// Estimated minutes prefer the week-scaled estMins in plans.json, falling back to recipe minTime sums.
function planDayEstMins(day) {
  if (day && Number(day.estMins) > 0) return Number(day.estMins);
  var ai = resolveWorkoutIndex(day.anchorRecipeId, -1);
  if (ai < 0) return day.estMins;
  var total = Number(WORKOUTS[ai].minTime) || 0;
  if (day.finisherRecipeId) {
    var fi = resolveWorkoutIndex(day.finisherRecipeId, -1);
    if (fi < 0) return day.estMins;
    total += Number(WORKOUTS[fi].minTime) || 0;
  }
  return total > 0 ? total : day.estMins;
}

// "Back to Plan" chips (#plan-back-chip on the card, #story-plan-back on the receipt) show while a plan
// day is the active context. "Proceed to Finisher" shows on the receipt (#story-plan-finisher) and, once
// the anchor is logged, on the card (#card-plan-finisher) so closing the receipt does not lose it.
function updatePlanBackUI() {
  var show = !!(state.planContext && state.activePlan);
  var chip = document.getElementById('plan-back-chip');
  if (chip) chip.style.display = show ? 'inline-block' : 'none';
  var storyChip = document.getElementById('story-plan-back');
  if (storyChip) storyChip.style.display = show ? 'block' : 'none';

  var nextFin = show ? getPendingPlanFinisher() : null;
  var parts = nextFin && state.activePlan.parts && state.activePlan.parts[nextFin.dayKey];
  var dict = I18N[state.lang] || I18N.en;
  var label = nextFin ? '⚡ ' + dict.plans_proceed_finisher.replace('{name}', nextFin.recipe.name) : '';
  var buttons = [
    ['story-plan-finisher', !!nextFin],
    ['card-plan-finisher', !!(parts && parts.anchor) && state.sessionPhase === 'main']
  ];
  for (var i = 0; i < buttons.length; i++) {
    var btn = document.getElementById(buttons[i][0]);
    if (!btn) continue;
    if (buttons[i][1]) btn.textContent = label;
    btn.style.display = buttons[i][1] ? 'block' : 'none';
  }
}

// Single place that leaves plan context (replaces the scattered "state.planContext = null").
function clearPlanContext() {
  state.planContext = null;
  updatePlanBackUI();
}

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
    else if (ans.equip === 'zero_equip' && !p.strictZeroEquipment) sc -= 12;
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
  if (window.bbSyncPlan) window.bbSyncPlan();
  state.activePlan = { presetId: presetId, startedAt: new Date().toISOString(), done: {}, parts: {} };
  state.planContext = null;
  updatePlanBackUI();
  saveActivePlan();
  state.plansUI.tab = 'quick';
  state.plansUI.replaceId = '';
  state.plansUI.week = 1;
  state.pendingDeleteKey = '';
  renderPlansView();
  showToast((I18N[state.lang] || I18N.en).plans_activated);
  try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
}

// Called once from finishSessionAndOpenReceipt() after a pour is logged.
// A plan day only counts when the pour was launched FROM the plan (planContext) and is the exact
// anchor / finisher planned for that slot. A day with a finisher needs BOTH; a day without one
// (finisherRecipeId: null) completes on the anchor alone. Order does not matter.
function markPlanDayDoneForWorkout(w) {
  var ap = state.activePlan;
  var ctx = state.planContext;
  if (!ap || !PLANS_DATA || !w || !ctx) return;
  var preset = getPlanPreset(ap.presetId);
  if (!preset) return;
  var day = getPlanDay(preset, ctx.week, ctx.day);
  if (!day) return;
  var role = ctx.role === 'finisher' ? 'finisher' : 'anchor';
  var expectedId = role === 'finisher' ? day.finisherRecipeId : day.anchorRecipeId;
  if (!expectedId || expectedId !== w.id || ctx.recipeId !== w.id) return;
  var key = planDayKey(ctx.week, ctx.day);
  if (ap.done[key]) return;

  if (!ap.parts) ap.parts = {};
  var parts = ap.parts[key] || (ap.parts[key] = {});
  parts[role] = true;

  var dict = I18N[state.lang] || I18N.en;
  var needsFinisher = !!day.finisherRecipeId;
  if (parts.anchor && (!needsFinisher || parts.finisher)) {
    ap.done[key] = true;
    delete ap.parts[key];
    saveActivePlan();
    var totals = getPlanTotals(preset, ap);
    showToast(totals.done >= totals.total ? dict.plans_complete : dict.plans_autocheck);
    if (window.bbSyncPlan) window.bbSyncPlan(true);
  } else {
    saveActivePlan();
    showToast(role === 'anchor' ? dict.plans_part_anchor : dict.plans_part_finisher);
  }
  updatePlanBackUI();
  if (state.currentView === 'plans') renderPlansView();
}

// The day's finisher, offered right after its anchor pour is logged. Returns null unless the
// session on screen is that day's anchor and its finisher is still to do.
function getPendingPlanFinisher() {
  var ap = state.activePlan;
  var ctx = state.planContext;
  if (!ap || !ctx || ctx.role !== 'anchor') return null;
  var day = getPlanDay(getPlanPreset(ap.presetId), ctx.week, ctx.day);
  if (!day || !day.finisherRecipeId) return null;
  // Never offer it off the back of some other pour than the planned anchor.
  var current = WORKOUTS[state.activeIndex];
  if (!current || current.id !== day.anchorRecipeId || ctx.recipeId !== day.anchorRecipeId) return null;
  var dayKey = planDayKey(ctx.week, ctx.day);
  if (ap.done[dayKey] || (ap.parts && ap.parts[dayKey] && ap.parts[dayKey].finisher)) return null;
  var idx = resolveWorkoutIndex(day.finisherRecipeId, -1);
  if (idx < 0) return null;
  return {
    week: ctx.week,
    day: ctx.day,
    dayKey: dayKey,
    recipeId: day.finisherRecipeId,
    recipeIdx: idx,
    recipe: WORKOUTS[idx],
    cooldownId: day.cooldownId
  };
}

// "Proceed to Finisher": loads the finisher card with plan context. The timer is not started,
// so the moves and format can be checked first.
function openPlanFinisherFromPrompt() {
  var next = getPendingPlanFinisher();
  if (!next) return;
  var anchorId = state.planContext.recipeId;
  var storyModal = document.getElementById('story-modal');
  if (storyModal) storyModal.style.display = 'none';
  closePhasePicker();
  clearPhaseState(); // also drops the held anchor receipt (state.pendingReceipt)
  state.planContext = { week: next.week, day: next.day, role: 'finisher', recipeId: next.recipeId, anchorId: anchorId };
  state.activeIndex = next.recipeIdx;
  switchView('lounge');
  renderActiveWorkoutCard(true);
  updatePlanBackUI();
}

// The warm-up / cool-down block id of the plan day in play, or '' outside a plan session.
function getPlanDayPhaseId(type) {
  var ap = state.activePlan;
  var ctx = state.planContext;
  if (!ap || !ctx) return '';
  var day = getPlanDay(getPlanPreset(ap.presetId), ctx.week, ctx.day);
  if (!day) return '';
  var block = getPhaseBlockTyped(type === 'warmup' ? day.warmupId : day.cooldownId, type);
  return block ? block.id : '';
}

// Merges the activePlan block of a backup file into the current plan. Returns the toast suffix.
function importPlanFromBackup(ip) {
  var clean = sanitizePlan(ip);
  if (!clean) return '';
  var isTh = state.lang === 'th';
  if (!state.activePlan) {
    state.activePlan = clean;
    saveActivePlan();
    return isTh ? ', กู้คืนโปรแกรม 4 สัปดาห์' : ', 4-week plan restored';
  }
  if (state.activePlan.presetId !== clean.presetId) return '';
  var ap = state.activePlan;
  if (!ap.parts) ap.parts = {};
  var added = 0, k;
  for (k in clean.done) {
    if (!ap.done[k]) { ap.done[k] = true; delete ap.parts[k]; added++; }
  }
  for (k in clean.parts) {
    if (ap.done[k]) continue;
    var cur = ap.parts[k] || (ap.parts[k] = {});
    if (clean.parts[k].anchor) cur.anchor = true;
    if (clean.parts[k].finisher) cur.finisher = true;
  }
  if (added) {
    saveActivePlan();
    return isTh ? (', +' + added + ' วันในโปรแกรม') : (', +' + added + ' plan days');
  }
  saveActivePlan();
  return '';
}


// =====================================================================
// VIEWS + ACTIONS
// =====================================================================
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
  var html = '<div class="rounded-2xl disco-card-glow p-3.5 space-y-2.5">';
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
  var isCurrent = !!(state.activePlan && state.activePlan.presetId === p.id);
  var replacing = state.plansUI.replaceId === p.id;
  var act = isCurrent ? 'plan-tab' : 'plan-activate';
  html += '<button type="button" onclick="window.bbAction(\'' + act + '\', this)" data-action="' + act + '" ' +
    (isCurrent ? 'data-tab="quick" ' : 'data-id="' + mgEsc(p.id) + '" ') +
    'class="flex-1 py-2 px-3 rounded-xl retro-border font-display font-black text-sm retro-shadow-sm retro-btn ' +
    (replacing ? 'bg-burnt text-creamlight' : 'bg-mustard text-nocturnal') + '">' +
    mgEsc(isCurrent ? dict.plans_view_active : (replacing ? dict.plans_replace_confirm : dict.plans_activate)) + '</button></div>';
  if (window.bbShareBtn) html += window.bbShareBtn(p.id);
  html += '</div>';
  return html;
}

function plansOptionBtn(q, opt, selected) {
  return '<button type="button" onclick="window.bbAction(\'plan-wizard-pick\', this)" data-action="plan-wizard-pick" data-q="' + q + '" data-value="' + mgEsc(String(opt.value)) + '" ' +
    'class="w-full text-left px-3.5 py-3 rounded-2xl font-semibold text-sm retro-shadow-sm retro-btn ' +
    (selected ? 'bg-mustard retro-border text-nocturnal' : 'bg-nocturnal retro-border-soft text-cream hover:border-mustard') + '">' +
    mgEsc(planTxt(opt, 'label')) + '</button>';
}

function planTabsHTML(dict) {
  var count = PLANS_DATA ? String(PLANS_DATA.presets.length) : '';
  var tabs = [
    ['quick', dict.plans_tab_quick],
    ['browse', dict.plans_tab_browse.replace('{n}', count)],
    ['mine', dict.plans_tab_mine]
  ];
  var html = '<div class="grid grid-cols-3 gap-1.5" role="group">';
  for (var i = 0; i < tabs.length; i++) {
    var on = state.plansUI.tab === tabs[i][0];
    html += '<button type="button" onclick="window.bbAction(\'plan-tab\', this)" data-action="plan-tab" data-tab="' + tabs[i][0] + '" aria-pressed="' + on + '" class="py-2.5 px-1 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wide leading-tight retro-shadow-sm retro-btn ' +
      (on ? 'bg-mustard retro-border text-nocturnal' : 'bg-nocturnal retro-border-soft text-cream') + '">' + mgEsc(tabs[i][1]) + '</button>';
  }
  return html + '</div>';
}

function renderPlanPicker(dict) {
  var ui = state.plansUI;
  var wiz = PLANS_DATA.wizard || {};
  var html = '';
  if (ui.tab === 'browse') {
    html += '<div class="space-y-2.5">' + (window.bbMyPlanCard ? window.bbMyPlanCard() : '');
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
    html += '<div class="rounded-2xl disco-card-glow p-3.5 space-y-2.5">' +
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

  html += '<div class="rounded-2xl disco-card-glow p-3.5 space-y-2.5">' +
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
    var wuBlock = getPhaseBlockTyped(day.warmupId, 'warmup');
    var cdBlock = getPhaseBlockTyped(day.cooldownId, 'cooldown');
    var dayParts = (ap.parts && ap.parts[key]) || {};
    var anchorName = recipeNameById(day.anchorRecipeId);
    var finisherName = day.finisherRecipeId ? recipeNameById(day.finisherRecipeId) : '';
    var base = 'data-week="' + wk.week + '" data-day="' + day.day + '" ';

    html += '<div class="rounded-2xl p-3 space-y-2 border ' + (isDone ? 'bg-nocturnal/50 border-mustard/60' : 'bg-nocturnal/85 border-cream/25') + '">' +
      '<div class="flex items-start justify-between gap-2">' +
        '<div class="min-w-0">' +
          '<span class="font-mono text-[10px] font-bold uppercase tracking-wider text-mustard block">' + mgEsc(dict.plans_day_n.replace('{n}', String(day.day))) + '</span>' +
          '<div class="font-display font-black text-base text-cream leading-tight">' + mgEsc(planTxt(day, 'label')) + '</div>' +
        '</div>' +
        '<span class="shrink-0 px-2 py-0.5 rounded bg-oxblood font-mono text-[10px] font-bold text-mustard">' + mgEsc(dict.plans_est.replace('{n}', String(planDayEstMins(day)))) + '</span>' +
      '</div>' +
      '<div class="p-2 rounded-xl bg-abyss/40"><span class="font-mono text-[9px] font-bold uppercase tracking-wider text-mustard block">' + mgEsc(dict.plans_target) + '</span><span class="text-[11px] font-semibold text-cream leading-snug block">' + mgEsc(planTxt(day, 'overloadTarget')) + '</span></div>' +
      (day.note ? '<p class="text-[11px] italic text-peach/90 leading-snug"><span class="not-italic font-bold text-mustard">' + mgEsc(dict.plans_coach) + ':</span> ' + mgEsc(planTxt(day, 'note')) + '</p>' : '') +
      '<div class="grid grid-cols-2 gap-1.5">' +
        planBtnHTML(!!wuBlock, 'plan-open-phase', base + 'data-kind="warmup" data-block-id="' + mgEsc(day.warmupId) + '"', '🔥', dict.plans_btn_warmup, wuBlock ? (isTh ? (wuBlock.nameTh || wuBlock.name) : wuBlock.name) : '—') +
        planBtnHTML(!!anchorName, 'plan-open-pour', base + 'data-role="anchor" data-recipe-id="' + mgEsc(day.anchorRecipeId) + '"', (dayParts.anchor ? '✅' : '🍸'), dict.plans_btn_main, anchorName || dict.plans_missing_pour) +
        (day.finisherRecipeId ? planBtnHTML(!!finisherName, 'plan-open-pour', base + 'data-role="finisher" data-recipe-id="' + mgEsc(day.finisherRecipeId) + '"', (dayParts.finisher ? '✅' : '⚡'), dict.plans_btn_finisher, finisherName || dict.plans_missing_pour) : '') +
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
  var failCard = '<div class="rounded-2xl bg-nocturnal/85 p-4 text-center space-y-3">' +
    '<p class="text-xs text-cream/90 leading-relaxed">' + mgEsc(dict.plans_loading_fail) + '</p>' +
    '<button type="button" onclick="window.bbAction(\'plan-retry\', this)" data-action="plan-retry" class="px-4 py-2 rounded-xl bg-mustard retro-border text-nocturnal font-mono text-[11px] font-bold uppercase retro-btn">' + mgEsc(dict.plans_retry) + '</button></div>';

  // My Plan is local-only, so it works even when plans.json could not load.
  if (state.plansUI.tab === 'mine') {
    root.innerHTML = html + planTabsHTML(dict) + '<div id="my-plan" class="rounded-2xl disco-card-glow p-3.5 space-y-2.5"></div>';
    renderMyPlan();
    updatePlanBackUI();
    return;
  }

  html += planTabsHTML(dict);
  if (!PLANS_DATA) {
    root.innerHTML = html + failCard;
    return;
  }

  try {
    var preset = state.activePlan ? getPlanPreset(state.activePlan.presetId) : null;
    if (state.activePlan && !preset) {
      // Saved plan id no longer exists in plans.json: keep the saved progress, tell the user, show the picker.
      html += '<p class="px-1 text-[11px] font-medium text-peach/90 leading-snug">' + mgEsc(dict.plans_orphaned) + '</p>';
    }
    html += (preset && state.plansUI.tab === 'quick') ? renderPlanTracker(dict, preset) : renderPlanPicker(dict);
    root.innerHTML = html;
  } catch (e) {
    try { console.error('[plans] render failed', e); } catch (e2) {}
    root.innerHTML = html + failCard;
  }
  updatePlanBackUI();
}

// A preset must have an id and weeks[] whose days[] carry a day number; anything else is dropped at load.
function isValidPlanPreset(p) {
  if (!p || typeof p.id !== 'string' || !p.id || !Array.isArray(p.weeks) || !p.weeks.length) return false;
  for (var i = 0; i < p.weeks.length; i++) {
    var wk = p.weeks[i];
    if (!wk || !Array.isArray(wk.days)) return false;
    for (var j = 0; j < wk.days.length; j++) {
      if (!wk.days[j] || typeof wk.days[j].day !== 'number' || !wk.days[j].anchorRecipeId) return false;
    }
  }
  return true;
}

function loadPlansData(force) {
  return fetchJSONNoStore('./data/plans.json').then(function (d) {
    var good = d && Array.isArray(d.presets) ? d.presets.filter(isValidPlanPreset) : [];
    if (good.length) {
      d.presets = good;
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
    ui.tab = 'quick';
    ui.replaceId = '';
    switchView('plans');
    return true;
  }
  if (action === 'plan-my') {
    playSoftClick();
    window.bbMyPlanAction(el);
    return true;
  }
  if (action === 'plan-share') {
    playSoftClick();
    window.bbSharePlan(el.getAttribute('data-id'));
    return true;
  }
  if (action === 'plan-retry') {
    playSoftClick();
    loadPlansData(true);
    return true;
  }
  if (action === 'plan-tab') {
    playSoftClick();
    var tab = el.getAttribute('data-tab');
    ui.tab = (tab === 'browse' || tab === 'mine') ? tab : 'quick';
    ui.replaceId = '';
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
    if (!getPlanPreset(presetId)) return true;
    if (state.activePlan && getPlanPreset(state.activePlan.presetId) && ui.replaceId !== presetId) {
      ui.replaceId = presetId;
      renderPlansView();
      return true;
    }
    activatePlan(presetId);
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
    if (!state.activePlan.parts) state.activePlan.parts = {};
    // Manual override: always clears partial anchor / finisher progress for that day.
    if (state.activePlan.done[key]) delete state.activePlan.done[key];
    else state.activePlan.done[key] = true;
    delete state.activePlan.parts[key];
    saveActivePlan();
    if (window.bbSyncPlan) window.bbSyncPlan(true);
    renderPlansView();
    return true;
  }
  if (action === 'plan-reset') {
    playSoftClick();
    if (state.pendingDeleteKey !== 'plan_reset') {
      state.pendingDeleteKey = 'plan_reset';
    } else {
      state.pendingDeleteKey = '';
      if (window.bbSyncPlan) window.bbSyncPlan();
      state.activePlan = null;
      saveActivePlan();
      clearPlanContext();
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
    var role = el.getAttribute('data-role') === 'finisher' ? 'finisher' : 'anchor';
    var pWk = parseInt(el.getAttribute('data-week'), 10);
    var pDay = parseInt(el.getAttribute('data-day'), 10);
    var pPreset = state.activePlan ? getPlanPreset(state.activePlan.presetId) : null;
    var pDayObj = getPlanDay(pPreset, pWk, pDay);
    var plannedId = pDayObj ? (role === 'finisher' ? pDayObj.finisherRecipeId : pDayObj.anchorRecipeId) : '';
    // Only a pour that really is this day's planned anchor / finisher carries plan context.
    state.planContext = (pDayObj && plannedId === rid)
      ? { week: pWk, day: pDay, role: role, recipeId: rid, anchorId: pDayObj.anchorRecipeId }
      : null;
    state.activeIndex = ridx;
    switchView('lounge');
    renderActiveWorkoutCard(true);
    updatePlanBackUI();
    return true;
  }
  if (action === 'plan-open-phase') {
    playSoftClick();
    var kind = el.getAttribute('data-kind') === 'cooldown' ? 'cooldown' : 'warmup';
    var block = getPhaseBlockTyped(el.getAttribute('data-block-id') || '', kind);
    if (!block) { showToast(dict.phase_unavailable); return true; }
    clearPhaseState();
    var wkN = parseInt(el.getAttribute('data-week'), 10);
    var dayN = parseInt(el.getAttribute('data-day'), 10);
    var pr = state.activePlan ? getPlanPreset(state.activePlan.presetId) : null;
    var dayObj = getPlanDay(pr, wkN, dayN);
    if (block.type === 'warmup' && dayObj) {
      // Warm-up chains into the day's anchor; the anchor keeps plan context so it can count.
      var aIdx = resolveWorkoutIndex(dayObj.anchorRecipeId, -1);
      state.planContext = { week: wkN, day: dayN, role: 'anchor', recipeId: dayObj.anchorRecipeId, anchorId: dayObj.anchorRecipeId };
      if (aIdx >= 0) state.pendingMainWorkout = { idx: aIdx, id: dayObj.anchorRecipeId };
    } else {
      state.planContext = null;
    }
    enterPhase(block, { autoStart: false });
    updatePlanBackUI();
    return true;
  }
  if (action === 'plan-proceed-finisher') {
    playSoftClick();
    openPlanFinisherFromPrompt();
    return true;
  }
  if (action === 'plan-return') {
    playSoftClick();
    var storyModal = document.getElementById('story-modal');
    if (storyModal) storyModal.style.display = 'none';
    if (state.planContext && state.planContext.week) ui.week = state.planContext.week;
    switchView('plans');
    return true;
  }
  return false;
}
