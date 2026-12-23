/* My Plan, recipe picker + preview, plan-completion receipt. Loads after app.js.
 * Exposes: renderMyPlan(), openRecipePicker(), window.bbCompletions / bbExtraBackup / bbImportExtras.
 * Storage keys and backup payload fields are unchanged. */
(function () {
  var PK = 'bb_my_plan', CK = 'bb_plan_completions', ctx = null, week = 0;
  var GOLD = 'bg-mustard retro-border text-nocturnal', DARK = 'bg-nocturnal retro-border-soft text-cream';
  var CTL = 'min-h-[40px] px-3 py-2 rounded-xl font-mono text-[11px] font-bold uppercase tracking-wide retro-shadow-sm retro-btn inline-flex items-center justify-center text-center ';
  var ICON = { save: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v5h8V3M7 21v-7h10v7"/></svg>', share: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg>' };
  var BADGE = 'px-1.5 py-0.5 rounded bg-oxblood font-mono text-[9px] font-bold uppercase text-mustard';
  var FIELD = 'w-full min-h-[44px] px-3 rounded-xl bg-nocturnal retro-border-soft font-sans text-base text-cream focus:outline-none focus:border-mustard';
  function dict() { return I18N[state.lang] || I18N.en; }
  function t(key, vars) {
    var s = dict()[key] || I18N.en[key] || key;
    for (var k in vars) s = s.replace('{' + k + '}', String(vars[k]));
    return s;
  }
  function read(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { showToast(t('mp_save_fail')); } }
  function clean(p) {
    p = p && typeof p === 'object' ? p : {};
    var out = { id: String(p.id || 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)), name: String(p.name || '').slice(0, 60), days: Math.min(7, Math.max(1, parseInt(p.days, 10) || 3)), startedAt: String(p.startedAt || new Date().toISOString()), done: {}, weeks: [] };
    for (var w = 0; w < 4; w++) {
      out.weeks[w] = [];
      for (var d = 0; d < 7; d++) {
        var s = p.weeks && p.weeks[w] && p.weeks[w][d], k = 'w' + w + 'd' + d;
        out.weeks[w][d] = s && typeof s.name === 'string' && s.name ? { id: s.id == null ? null : s.id, name: s.name.slice(0, 80) } : null;
        if (out.weeks[w][d] && p.done && p.done[k]) out.done[k] = true;
      }
    }
    return out;
  }
  var LK = 'bb_my_plans';
  function used(p) { return !!p.name || p.weeks.some(function (w) { return w.some(Boolean); }); }
  var stored = read(LK, []), plans = (Array.isArray(stored) ? stored : []).map(clean);
  var plan = clean(read(PK, null));
  var hit = plans.filter(function (p) { return p.id === plan.id || p.startedAt === plan.startedAt; })[0];
  if (hit) plan = hit; else if (used(plan)) plans.push(plan); else if (plans[0]) plan = plans[0];
  function persist(p) {
    p = p || plan;
    if (plans.indexOf(p) < 0 && used(p)) plans.push(p);
    write(LK, plans); write(PK, plan);
  }
  persist();
  function pname(p) { return p.name || t('mp_title'); }
  function completions() { var c = read(CK, []); var seen = {};
    return (Array.isArray(c) ? c : []).filter(function (x) {
      if (!x || !x.key) return false;
      x.key = String(x.key).replace(/^preset\|/, '');
      return seen[x.key] ? false : (seen[x.key] = true);
    }); }
  window.bbCompletions = function () { window.bbSyncPlan(); return completions(); };
  // Records a finished preset plan once; show=true also opens its receipt.
  window.bbSyncPlan = function (show) {
    var ap = state.activePlan, p = ap && PLANS_DATA && getPlanPreset(ap.presetId);
    if (!p) return;
    var n = getPlanTotals(p, ap);
    if (!n.total || n.done < n.total) return;
    var r = complete(p.id + '|' + ap.startedAt, planTxt(p, 'name'), n.total, ap.startedAt);
    if (!r) return;
    var all = completions(); all[all.length - 1].presetId = r.presetId = p.id; write(CK, all);
    if (show) receipt(r);
  };
  window.bbRenderFinished = function () {
    var grid = document.getElementById('ach-badges-grid'); if (!grid) return;
    var box = document.getElementById('dash-finished');
    if (!box) { box = el('div', 'mt-3 space-y-2'); box.id = 'dash-finished'; grid.after(box); }
    box.innerHTML = '';
    box.appendChild(el('h4', 'font-display font-black text-base text-cream', t('fp_title')));
    var all = completions().slice().reverse();
    if (!all.length) box.appendChild(el('p', 'text-xs text-peach', t('fp_empty')));
    all.forEach(function (r) {
      var row = el('div', 'flex items-center gap-2 p-2.5 rounded-xl bg-nocturnal/85');
      row.innerHTML = '<div class="flex-1 min-w-0"><div class="text-sm font-bold text-cream break-words">' + mgEsc(planTitle(r)) + '</div><div class="font-mono text-[10px] text-peach">' +
        mgEsc(new Date(r.at).toLocaleDateString(state.lang === 'th' ? 'th-TH' : 'en-GB') + ' • ' + r.total + '/' + r.total + ' ' + t('pr_days')) + '</div></div>';
      var b = el('button', CTL + GOLD, t('fp_view')); b.onclick = function () { receipt(r); };
      row.appendChild(b); box.appendChild(row);
    });
  };
  // 5: My Plan as a Browse All card (derived from bb_my_plan, so persistence/backup come free)
  window.bbMyPlanCard = function () {
    return plans.map(function (p) {
      var n = Object.keys(p.done).filter(function (k) { return +k.split('d')[1] < p.days; }).length;
      function b(op, label, cls) { return '<button type="button" onclick="window.bbAction(\'plan-my\', this)" data-action="plan-my" data-op="' + op + '" data-id="' + mgEsc(p.id) + '" class="' + CTL + cls + '">' + mgEsc(label) + '</button>'; }
      return '<div class="rounded-2xl disco-card-glow p-3.5 space-y-2.5 border border-mustard"><span class="px-2 py-0.5 rounded bg-teal text-creamlight text-[10px] font-bold">' + mgEsc(t('fp_custom')) + (p === plan ? ' ✓ ' + mgEsc(t('mp_active')) : '') + '</span>' +
        '<div class="font-display font-black text-lg text-cream break-words">' + mgEsc(pname(p)) + '</div><div class="font-mono text-[10px] text-peach">' + mgEsc(t('plans_days_wk', { n: p.days })) + ' • ' + n + '/' + p.days * 4 + '</div>' +
        '<div class="grid grid-cols-3 gap-1.5">' + b('use', t('mp_use'), GOLD) + b('edit', t('mp_edit'), DARK) + b('del', t('mp_del'), DARK) + '</div>' + shareBtn('my:' + p.id) + '</div>';
    }).join('');
  };
  window.bbMyPlanAction = function (el) {
    var p = plans.filter(function (x) { return x.id === el.dataset.id; })[0], op = el.dataset.op;
    if (!p) return;
    if (op === 'del') {
      if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = t('mp_del_sure'); return; }
      plans.splice(plans.indexOf(p), 1);
      if (ctx && ctx.plan === p) ctx = null;
      if (plan === p) plan = plans[0] || clean(null);
      persist(); renderPlansView(); return;
    }
    plan = p; week = 0; persist(); state.plansUI.tab = 'mine'; renderPlansView();
    var input = document.querySelector('#my-plan [data-name]');
    if (op === 'edit' && input) input.focus();
  };
  function shareBtn(id) {
    return '<button type="button" onclick="window.bbAction(\'plan-share\', this)" data-action="plan-share" data-id="' + mgEsc(id) + '" class="w-full ' + CTL + DARK + '">⤴ ' + mgEsc(t('fp_share')) + '</button>';
  }
  window.bbShareBtn = shareBtn;
  // 6
  window.bbSharePlan = function (id) {
    var own = plans.filter(function (x) { return 'my:' + x.id === id; })[0] || plan;
    var p = id.indexOf('my:') !== 0 && getPlanPreset(id), url = 'https://boogie-and-burn.netlify.app/', text;
    if (p) { url += '?plan=' + encodeURIComponent(p.id); text = planTxt(p, 'name') + ' — ' + planTxt(p, 'tagline'); }
    else text = pname(own) + ' (' + t('plans_days_wk', { n: own.days }) + ')\n' + own.weeks.map(function (w, i) {
      return t('mp_week', { n: i + 1 }) + ': ' + w.slice(0, own.days).map(function (s) { return s ? s.name : '—'; }).join(', '); }).join('\n');
    function copy() {
      var s = text + '\n' + url, fail = function () { window.prompt(t('fp_share'), s); };
      if (navigator.clipboard) navigator.clipboard.writeText(s).then(function () { showToast(t('fp_copied')); }, fail); else fail();
    }
    if (navigator.share) navigator.share({ title: 'Boogie & Burn', text: text, url: url }).catch(function (e) { if (e.name !== 'AbortError') copy(); });
    else copy();
  };
  var shared = new URLSearchParams(location.search).get('plan');
  if (shared) { state.plansUI.tab = 'browse'; state.plansUI.expanded = shared; switchView('plans'); }
  window.bbExtraBackup = function () { return { myPlan: plan, myPlans: plans, planCompletions: completions(), customRecipes: window.bbRecipeBackup() }; };
  window.bbImportExtras = function (b) {
    window.bbImportRecipes(b.customRecipes); // first, so plan slots and history can resolve them
    (Array.isArray(b.myPlans) ? b.myPlans : b.myPlan ? [b.myPlan] : []).forEach(function (raw) {
      var c = clean(raw);
      if (used(c) && !plans.some(function (p) { return p.id === c.id || p.startedAt === c.startedAt; })) plans.push(c);
    });
    if (!used(plan) && plans[0]) plan = plans[0];
    persist();
    var all = completions(), seen = {};
    all.forEach(function (c) { seen[c.key] = 1; });
    (Array.isArray(b.planCompletions) ? b.planCompletions : []).forEach(function (c) { if (c && c.key && !seen[c.key]) { seen[c.key] = 1; all.push(c); } });
    write(CK, all);
  };

  /* dialog shell shared by the picker and the receipt (same chrome as the other app modals) */
  function dialog(kicker, title) {
    var back = document.activeElement;
    var o = document.createElement('div');
    o.className = 'fixed inset-0 z-[60] bg-abyss/90 backdrop-blur-sm flex items-center justify-center p-3';
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', title);
    o.innerHTML = '<div class="w-full max-w-sm max-h-full flex flex-col rounded-[26px] disco-card-glow p-4 font-sans text-cream">' +
      '<div class="flex items-start justify-between gap-2 pb-3 mb-3 border-b border-cream/25 shrink-0"><div class="min-w-0">' +
      '<span class="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-mustard block">' + mgEsc(kicker) + '</span>' +
      '<h3 class="font-display font-black text-xl leading-tight">' + mgEsc(title) + '</h3></div>' +
      '<button type="button" aria-label="' + mgEsc(t('close_btn')) + '" class="w-10 h-10 shrink-0 rounded-xl bg-nocturnal border border-cream/60 font-mono text-xs font-bold retro-btn inline-flex items-center justify-center">✕</button></div>' +
      '<div class="min-h-0 flex-1 flex flex-col gap-2"></div></div>';
    document.body.appendChild(o);
    var x = o.querySelector('button');
    function close() {
      document.removeEventListener('keydown', onKey, true);
      o.remove();
      if (back && back.isConnected && back.focus) back.focus();
    }
    // Capture phase: when the Form Guide is open on top, Escape closes only the guide.
    function onKey(e) { if (e.key === 'Escape' && !(window.MG && MG.open)) close(); }
    document.addEventListener('keydown', onKey, true);
    x.onclick = close; x.focus();
    return { body: o.firstChild.lastChild, close: close };
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    if (tag === 'button') n.type = 'button';
    return n;
  }

  /* completion receipt: same 1080x1920 card kit as the dashboard snapshot */
  function complete(key, title, total, since, mine) {
    var all = completions();
    if (all.some(function (c) { return c.key === key; })) return;
    var rec = { key: key, title: title, total: total, since: since, at: new Date().toISOString() };
    rec.detail = detail(key, mine);
    var s = stats(rec); rec.logged = s.logged; rec.mins = s.mins; rec.kcal = s.kcal;
    all.push(rec); write(CK, all);
    return rec;
  }
  function stats(r) {
    var since = r.since || r.key.split('|').pop();
    var hist = (state.workoutHistory || []).filter(function (h) { return h.completedAt >= since && h.completedAt <= r.at; });
    var mins = Math.round(hist.reduce(function (a, h) { return a + (h.elapsedSeconds || 0); }, 0) / 60);
    var kcal = hist.reduce(function (a, h) { return a + (Number(h.kcal) || 0); }, 0);
    return { mins: mins, kcal: kcal, logged: hist.length };
  }
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); }
  // Snapshot of goals + pours, so the receipt survives a deleted or edited plan.
  function detail(key, mine) {
    if (!mine && key.indexOf('my|') === 0) mine = plans.filter(function (p) { return 'my|' + p.startedAt === key; })[0];
    if (mine) return { days: mine.days, goal: {}, pours: uniq([].concat.apply([], mine.weeks.map(function (w) { return w.slice(0, mine.days).map(function (s) { return s && s.name; }); }))) };
    var p = getPlanPreset(key.split('|')[0]); if (!p) return null;
    var f = p.fitt || {}, last = p.weeks[p.weeks.length - 1];
    return { days: p.weeks[0].days.length,
      goal: { en: [f.type, last.overloadCue].filter(Boolean).join(' • '), th: [f.typeTh, last.overloadCueTh].filter(Boolean).join(' • ') },
      pours: uniq([].concat.apply([], p.weeks.map(function (w) { return w.days.map(function (d) { return recipeNameById(d.anchorRecipeId); }); }))) };
  }
  function wrap(c, text, y, max) {
    var parts = window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter(state.lang, { granularity: 'word' }).segment(text), function (s) { return s.segment; }) : text.split(/(\s+)/);
    var lines = [''];
    parts.forEach(function (w) {
      var i = lines.length - 1;
      if (lines[i] && c.measureText(lines[i] + w).width > 850) lines.push(w.trim()); else lines[i] += w;
    });
    if (lines.length > max) { lines.length = max; lines[max - 1] = lines[max - 1].slice(0, -2) + '…'; }
    lines.forEach(function (l, i) { c.fillText(l, 115, y + i * 34); });
  }
  function planTitle(r) {
    var p = getPlanPreset(r.presetId || r.key.split('|')[0]);
    return p ? planTxt(p, 'name') : r.key.indexOf('my|') === 0 ? (r.title || t('mp_title')) : r.title;
  }
  function receipt(r) {
    var s = r.mins == null ? stats(r) : r, mins = s.mins, kcal = s.kcal, title = planTitle(r), total = r.total;
    var cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920;
    var c = cv.getContext('2d'); if (!c) return;
    cardShell(c); cardHero(c); cardBadge(c, '', null, true);
    cardText(c, t('pr_kicker'), 540, 156, 'bold 26px ' + CARD_SANS, '#E4C29F', 580);
    cardLines(c, title, 540, 300, 'bold 66px ' + CARD_SANS, '#F6EFE4', 860, 76, 2);
    cardText(c, String(total), 540, 670, 'bold 300px ' + CARD_SANS, '#F6EFE4', 900);
    cardText(c, t('pr_days'), 540, 760, 'bold 30px ' + CARD_SANS, '#E4C29F', 800);
    cardRuler(c); cardPill(c, new Date(r.at).toLocaleDateString(state.lang === 'th' ? 'th-TH' : 'en-GB'));
    var d = r.detail || detail(r.key) || { goal: {}, pours: [], days: 0 };
    cardTile(c, 70, 1110, 940, 450, '#2C0616', '#5D2806');
    function line(text, y, size, color, max) { c.font = 'bold ' + size + 'px ' + CARD_SANS; c.fillStyle = color; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; wrap(c, text, y, max || 1); }
    c.save();
    line(t('pr_cheers'), 1165, 36, '#F6EFE4');
    line((r.logged == null ? '' : t('pr_logged') + ' ' + r.logged + ' • ') + t('pr_done') + ' ' + total + '/' + total, 1212, 28, '#F6EFE4');
    line(t('pr_goal'), 1262, 26, '#DA9413');
    line((d.days ? t('plans_days_wk', { n: d.days }) + ' • ' : '') + (d.goal[state.lang] || d.goal.en || ''), 1300, 28, '#F6EFE4', 2);
    line(t('pr_pours'), 1390, 26, '#DA9413');
    line(d.pours.join(' • '), 1428, 28, '#F6EFE4', 4);
    c.restore();
    cardTile(c, 70, 1580, 460, 220, '#DA9413', '#750A0A'); cardTile(c, 550, 1580, 460, 220, '#8E1137', '#2C0616');
    [[110, t('pr_mins'), mins], [590, t('pr_kcal'), kcal]].forEach(function (s) {
      cardLeft(c, s[1], s[0], 1645, 'bold 28px ' + CARD_SANS, '#FFF9F0', 390);
      cardLeft(c, s[2].toLocaleString(), s[0], 1755, 'bold 90px ' + CARD_SANS, '#FFF9F0', 390);
    });
    cardText(c, 'https://boogie-and-burn.netlify.app/', 540, 1842, 'bold 26px ' + CARD_SANS, '#E4C29F', 900);
    var url = cv.toDataURL('image/png'), d = dialog(t('pr_kicker'), title);
    var img = el('img', 'min-h-0 flex-1 w-full object-contain rounded-2xl'); img.alt = title; img.src = url;
    var row = el('div', 'grid grid-cols-2 gap-2 shrink-0');
    var share = el('button', CTL + GOLD, '');
    share.innerHTML = ICON.share + '<span class="ml-1.5">' + mgEsc(t('pr_share')) + '</span>';
    var save = el('a', CTL + DARK, ''); save.innerHTML = ICON.save + '<span class="ml-1.5">' + mgEsc(t('pr_save')) + '</span>'; save.href = url; save.download = 'boogie-and-burn-plan.png';
    share.onclick = function () {
      var f = new File([dataUrlToBlob(url)], 'boogie-and-burn-plan.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function () {});
      else showToast(t('pr_use_save'));
    };
    row.append(share, save); d.body.append(img, row);
  }

  /* recipe picker with preview */
  function google(q) { return 'https://www.google.com/search?q=' + encodeURIComponent('how to do ' + q + ' exercise'); }
  function areas(w) { return getRecipeTargetAreas(w).map(trArea); }
  function loc(w, key) { return (state.lang === 'th' && w[key + 'Th']) ? w[key + 'Th'] : trDynamicText(w[key]); }
  function sessionBusy() {
    if (!state.timerRunning && !state.prepRemaining) return false;
    showToast(t('mp_busy'));
    return true;
  }
  function openWorkout(idx) {
    state.activeIndex = idx;
    clearPhaseState(); clearPlanContext(); switchView('lounge'); renderActiveWorkoutCard(true);
  }

  function previewHTML(w) {
    var opts = (w.formatOptions || []).map(function (o) {
      if (typeof o !== 'object') return String(o);
      return trFormatOptionLabel(o.label) + (o.brackets && o.mins ? ' (' + o.mins + (state.lang === 'th' ? ' นาที)' : ' min)') : '');
    });
    var head = 'font-mono text-[9px] font-bold uppercase tracking-wider text-mustard';
    return '<div class="flex items-start gap-2"><span class="' + BADGE + ' shrink-0">' + mgEsc(w.mode) + '</span><p class="text-[11px] leading-snug">' + mgEsc((MODE_GUIDES[state.lang] || MODE_GUIDES.en)[w.mode] || '') + '</p></div>' +
      '<div><span class="' + head + ' block">' + mgEsc(t('rp_duration')) + '</span><span class="text-xs font-bold">' + mgEsc(t('rp_min', { n: w.minTime })) + (opts.length ? ' • ' + mgEsc(opts.join(' / ')) : '') + '</span></div>' +
      '<div><span class="' + head + ' block">' + mgEsc(t('rp_moves')) + '</span>' +
      (w.banner ? '<p class="text-[11px] italic text-peach">' + mgEsc(loc(w, 'banner')) + '</p>' : '') +
      '<ul class="text-xs leading-snug space-y-0.5 mt-1">' + w.moves.map(function (m) { return '<li>◆ ' + mgEsc(trDynamicText(m)) + '</li>'; }).join('') + '</ul></div>';
  }

  // One Preview button + drawer, shared by Full Menu, the My Plan picker and the builder's copy list.
  function preview(w) {
    var drawer = el('div', 'space-y-2 pt-2 border-t border-cream/15'); drawer.style.display = 'none';
    var button = el('button', CTL + DARK, t('rp_preview'));
    button.setAttribute('aria-expanded', 'false');
    button.dataset.preview = w.id;
    button.onclick = function () {
      var open = drawer.style.display === 'none';
      if (open && !drawer.innerHTML) drawer.innerHTML = previewHTML(w);
      drawer.style.display = open ? '' : 'none';
      button.textContent = t(open ? 'rp_hide' : 'rp_preview');
      button.setAttribute('aria-expanded', String(open));
    };
    return { button: button, drawer: drawer };
  }

  /* Full Menu filters, repeated in the picker (same matching rules as renderMenuList) */
  var pf = { modes: [], energies: [], areas: [], beginner: [], zero: [], fav: [], mine: [] };
  function filtersOn(f) { return Object.keys(f).some(function (k) { return f[k].length; }); }
  function newFilters() { return { modes: [], energies: [], areas: [], beginner: [], zero: [], fav: [], mine: [] }; }
  function passes(w, pf) {
    var tags = getItemTags(w);
    return (!pf.modes.length || pf.modes.indexOf(w.mode) > -1) && (!pf.energies.length || pf.energies.indexOf(w.energy) > -1) &&
      recipeMatchesAreas(w, pf.areas) && (!pf.fav.length || isFavorite(w.id)) && (!pf.mine.length || !!w.custom) &&
      (!pf.beginner.length || tags.indexOf('beginner-friendly') > -1) && (!pf.zero.length || tags.indexOf('zero-equipment') > -1);
  }
  function filterPanel(changed, pf) {
    var box = el('div', 'space-y-2.5');
    function paint() {
      box.innerHTML = '';
      function pill(key, v, text, all) {
        var on = all ? !pf[key].length : pf[key].indexOf(v) > -1;
        var b = el('button', (on ? MENU_PILL_ON : MENU_PILL_OFF) + ' min-h-[34px] leading-tight', text);
        b.setAttribute('aria-pressed', String(on));
        b.dataset.f = key + ':' + (all ? 'all' : v);
        b.onclick = function () { if (all) pf[key] = []; else toggleInList(pf[key], v); paint(); changed(); };
        return b;
      }
      function group(title, cols, pills) {
        var g = el('div'), grid = el('div', 'grid gap-1 ' + cols);
        grid.append.apply(grid, pills);
        g.append(el('div', 'font-mono text-[10px] font-bold uppercase tracking-wider text-peach mb-1.5', t(title)), grid);
        box.appendChild(g);
      }
      group('filter_format', 'grid-cols-5', [pill('modes', '', t('mood_all'), true)].concat(['FOR TIME', 'AMRAP', 'EMOM', 'TABATA'].map(function (m) { return pill('modes', m, m); })));
      group('filter_energy', 'grid-cols-5', [pill('energies', '', t('mood_all'), true)].concat(['Energetic', 'Active', 'Neutral', 'Lazy'].map(function (e) { return pill('energies', e, trEnergy(e)); })));
      group('filter_area', 'grid-cols-3', [pill('areas', '', t('mood_all'), true)].concat(TARGET_AREA_IDS.map(function (a) { return pill('areas', a, t('area_' + a)); })));
      group('filter_tags', 'grid-cols-2', [pill('beginner', 1, '🌱 ' + t('tag_beginner')), pill('zero', 1, '🙌 ' + t('tag_zero_equip')), pill('fav', 1, '♥ ' + t('fav_filter')), pill('mine', 1, '🧪 ' + t('menu_mine'))]);
      if (filtersOn(pf)) {
        var clear = el('button', CTL + DARK + ' w-full', t('clear_filters_btn'));
        clear.dataset.f = 'clear';
        clear.onclick = function () { for (var k in pf) pf[k] = []; paint(); changed(); };
        box.appendChild(clear);
      }
    }
    paint();
    return box;
  }

  // Lounge-style fold: toggle + summary pill + chevron, collapsed on each open. Selections live in pf.
  function collapsibleFilters(changed, pf) {
    var panel = filterPanel(function () { summary(); changed(); }, pf);
    var toggle = el('button', 'w-full flex items-center justify-between gap-2 text-left min-h-[40px]'), open = false;
    panel.id = 'bb-pick-filters';
    toggle.type = 'button'; toggle.setAttribute('aria-controls', panel.id);
    function summary() {
      var names = [].concat(pf.modes, pf.energies.map(function (e) { return trEnergy(e); }), pf.areas.map(function (a) { return t('area_' + a); }));
      var icons = (pf.beginner.length ? '🌱' : '') + (pf.zero.length ? '🙌' : '') + (pf.fav.length ? '♥' : '') + (pf.mine.length ? '🧪' : '');
      if (icons) names.push(icons);
      panel.style.display = open ? '' : 'none';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.innerHTML = '<span class="font-mono text-[10px] font-bold uppercase tracking-widest text-cream">' + mgEsc(t('rp_filter')) + '</span>' +
        '<span class="flex items-center gap-1.5 min-w-0"><span class="truncate px-2 py-0.5 rounded-full bg-mustard text-nocturnal text-[10px] font-bold">' + mgEsc(names.join(' • ') || t('mood_all')) + '</span>' +
        '<svg class="w-3.5 h-3.5 shrink-0 text-cream" style="transform:rotate(' + (open ? 180 : 0) + 'deg)" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.8" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span>';
    }
    toggle.onclick = function () { open = !open; summary(); };
    summary();
    return { toggle: toggle, panel: panel };
  }

  // Picks a workout for one My Plan day; onPick receives {id, name}.
  function openRecipePicker(onPick) {
    var d = dialog(t('rp_kicker'), t('rp_title'));
    var input = el('input', FIELD + ' shrink-0');
    input.maxLength = 80; input.placeholder = t('rp_search'); input.setAttribute('aria-label', t('rp_search'));
    var scroll = el('div', 'min-h-0 flex-1 overflow-y-auto overscroll-contain space-y-2.5 pr-0.5');
    scroll.style.minHeight = '60vh';
    var count = el('div', 'font-mono text-[11px] font-bold text-mustard');
    var fold = collapsibleFilters(draw, pf);
    var list = el('div', 'space-y-2');
    scroll.append(fold.toggle, fold.panel, count, list);
    d.body.append(input, scroll);

    function row(w) {
      var card = el('div', 'rounded-2xl bg-nocturnal/85 border border-cream/30 p-2.5 space-y-2');
      card.innerHTML = '<div><div class="flex items-baseline gap-1.5"><span class="font-mono text-[11px] font-bold text-mustard">#' + mgEsc(w.num) + '</span>' +
        '<span class="font-display font-bold text-base leading-tight">' + mgEsc(w.name) + '</span></div>' +
        '<div class="font-mono text-[10px] text-peach mt-0.5">' + mgEsc(w.mode + ' • ' + trEnergy(w.energy) + ' • ' + t('rp_min', { n: w.minTime })) + '</div>' +
        '<div class="flex flex-wrap gap-1 mt-1">' + areas(w).map(function (a) { return '<span class="' + BADGE + '">' + mgEsc(a) + '</span>'; }).join('') + '</div></div>';
      var btns = el('div', 'grid grid-cols-2 gap-2');
      var pv = preview(w);
      var sel = el('button', CTL + GOLD, t('rp_select'));
      sel.onclick = function () { d.close(); onPick({ id: w.id, name: w.name }); };
      btns.append(pv.button, sel); card.append(btns, pv.drawer);
      return card;
    }

    // Typed workout that is not in the catalog: a Google lookup stands in for the glass artwork.
    function custom(q) {
      var card = el('div', 'rounded-2xl bg-nocturnal/85 border border-mustard/70 p-2.5 space-y-2');
      card.innerHTML = '<div><span class="font-mono text-[9px] font-bold uppercase tracking-wider text-mustard block">' + mgEsc(t('rp_custom_kicker')) + '</span>' +
        '<span class="font-display font-bold text-base leading-tight break-words">' + mgEsc(q) + '</span></div>';
      var a = el('a', CTL + DARK + ' w-full normal-case break-all', '🔍 ' + t('rp_google', { q: q }));
      a.href = google(q); a.target = '_blank'; a.rel = 'noopener noreferrer';
      var add = el('button', CTL + GOLD + ' w-full normal-case break-all', t('rp_custom', { q: q }));
      add.onclick = function () { d.close(); onPick({ id: null, name: q }); };
      card.append(a, add);
      return card;
    }

    function draw() {
      var q = input.value.trim(), l = q.toLowerCase(); list.innerHTML = '';
      function matches(w) { return [w.name, '#' + w.num, w.mode, areas(w).join(' ')].join(' ').toLowerCase().indexOf(l) > -1; }
      var hits = WORKOUTS.filter(function (w) { return passes(w, pf) && matches(w); });
      count.textContent = t('menu_count_filtered', { n: hits.length, total: WORKOUTS.length });
      var noneOfMine = pf.mine.length && !WORKOUTS.some(function (w) { return w.custom; });
      if (q && !WORKOUTS.some(function (w) { return w.name.toLowerCase() === l; })) list.appendChild(custom(q));
      hits.forEach(function (w) { list.appendChild(row(w)); });
      if (!hits.length) list.appendChild(el('p', 'text-xs text-peach text-center p-3', t(noneOfMine ? 'menu_mine_empty' : 'rp_empty')));
    }
    input.oninput = function () { draw(); if (input.value) scroll.scrollTop = count.offsetTop - scroll.offsetTop; };
    draw();
  }
  window.openRecipePicker = openRecipePicker;
  window.bbUI = { newFilters: newFilters, passes: passes, collapsibleFilters: collapsibleFilters, preview: preview, areas: areas, dialog: dialog, el: el, sessionBusy: sessionBusy, openWorkout: openWorkout, google: google, CTL: CTL, GOLD: GOLD, DARK: DARK, FIELD: FIELD };

  /* My Plan builder + tracker (rendered by the "Create My Own Plan" tab only) */
  function total() { return plan.days * 4; }
  function check(p) {
    for (var w = 0; w < 4; w++) for (var d = 0; d < p.days; d++) if (!p.done['w' + w + 'd' + d]) return;
    var r = complete('my|' + p.startedAt, pname(p), p.days * 4, p.startedAt, p); if (r) receipt(r);
  }
  function setSlot(w, d, val) { plan.weeks[w][d] = val; delete plan.done['w' + w + 'd' + d]; persist(); }
  function save() { persist(); draw(); }
  function draw() {
    var box = document.getElementById('my-plan'); if (!box) return;
    var n = 0, h = '';
    for (var k in plan.done) if (+k.split('d')[1] < plan.days) n++;
    h += '<div class="flex items-center justify-between gap-2"><h3 class="font-display font-black text-xl text-cream">' + mgEsc(t('mp_title')) + '</h3>' +
      '<span class="font-mono text-[11px] font-bold text-mustard">' + n + ' / ' + total() + '</span></div>' +
      '<label class="flex items-center justify-between gap-2 text-xs font-semibold text-cream">' + mgEsc(t('mp_days')) +
      ' <select class="min-h-[40px] px-3 rounded-xl bg-nocturnal retro-border-soft font-mono text-base text-cream">';
    for (var i = 1; i <= 7; i++) h += '<option' + (i === plan.days ? ' selected' : '') + '>' + i + '</option>';
    h += '</select></label><div class="grid grid-cols-4 gap-1.5">';
    for (i = 0; i < 4; i++) h += '<button type="button" data-w="' + i + '" aria-pressed="' + (i === week) + '" class="' + CTL + (i === week ? GOLD : DARK) + '">' + mgEsc(t('mp_week', { n: i + 1 })) + '</button>';
    h += '</div>';
    for (var d = 0; d < plan.days; d++) {
      var s = plan.weeks[week][d], done = plan.done['w' + week + 'd' + d];
      var w = s && s.id != null ? WORKOUTS.filter(function (x) { return x.id === s.id; })[0] : null;
      h += '<div class="flex items-stretch gap-1.5"><button type="button" data-p="' + d + '" class="flex-1 min-w-0 text-left px-3 py-2 rounded-xl retro-shadow-sm retro-btn ' + DARK + '">' +
        '<span class="font-mono text-[9px] font-bold uppercase text-mustard block">' + mgEsc(t('mp_day', { n: d + 1 })) + (w ? ' • #' + mgEsc(w.num) + ' • ' + mgEsc(w.mode) : '') + '</span>' +
        '<span class="font-display font-bold text-sm block break-words">' + mgEsc(s ? s.name : t('mp_choose')) + '</span>' +
        (w ? '<span class="text-[10px] text-peach block">' + mgEsc(areas(w).join(' · ')) + '</span>' : '') + '</button>';
      if (s && s.id != null) h += '<button type="button" data-go="' + d + '" aria-label="' + mgEsc(t('mp_start')) + '" class="w-11 ' + CTL + DARK + '">▶</button>';
      else if (s) h += '<a target="_blank" rel="noopener noreferrer" href="' + google(s.name) + '" class="' + CTL + DARK + '">Google</a>';
      h += '<button type="button" data-t="' + d + '" aria-pressed="' + !!done + '" aria-label="' + mgEsc(t('mp_done')) + '" class="w-11 ' + CTL + (done ? GOLD : DARK) + (s ? '' : ' opacity-40') + '"' + (s ? '' : ' disabled') + '>✓</button></div>';
    }
    h += '<div class="grid grid-cols-2 gap-1.5"><button type="button" data-c="1" class="' + CTL + DARK + '">' + mgEsc(t('mp_copy')) + '</button><button type="button" data-r="1" class="' + CTL + DARK + '">' + mgEsc(t('mp_restart')) + '</button></div>';
    box.innerHTML = '<input data-name maxlength="60" class="' + FIELD + '" value="' + mgEsc(plan.name).replace(/"/g, '&quot;') + '" placeholder="' + mgEsc(t('mp_name')) + '" aria-label="' + mgEsc(t('mp_name')) + '">' + h +
      '<div class="grid grid-cols-2 gap-1.5"><button type="button" data-save="1" class="' + CTL + GOLD + ' gap-1.5">' + ICON.save + mgEsc(t('mp_save')) + '</button><button type="button" data-new="1" class="' + CTL + DARK + '">＋ ' + mgEsc(t('mp_new')) + '</button></div>' + shareBtn('my:' + plan.id);
    box.querySelector('[data-name]').onchange = function (e) { plan.name = e.target.value.trim(); persist(); };
    box.querySelector('select').onchange = function (e) { plan.days = +e.target.value; save(); };
    box.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.dataset, key;
      if (a.save) { if (!used(plan)) return showToast(t('mp_empty')); persist(); showToast(t('mp_saved')); }
      else if (a['new']) { persist(); plan = clean(null); week = 0; draw(); }
      else if (a.w) { week = +a.w; draw(); }
      else if (a.p) openRecipePicker(function (v) { setSlot(week, +a.p, v); draw(); });
      else if (a.t) { key = 'w' + week + 'd' + a.t; if (plan.done[key]) delete plan.done[key]; else plan.done[key] = true; save(); check(plan); }
      else if (a.c) {
        for (var w = 0; w < 4; w++) if (w !== week) plan.weeks[w].forEach(function (old, i) {
          var next = plan.weeks[week][i];
          if (!plan.done['w' + w + 'd' + i]) plan.weeks[w][i] = next && { id: next.id, name: next.name };
        });
        save();
      } else if (a.r) {
        if (a.sure) { plan.done = {}; plan.startedAt = new Date().toISOString(); save(); }
        else { a.sure = 1; b.textContent = t('mp_restart_confirm'); }
      } else if (a.go) {
        var slot = plan.weeks[week][+a.go];
        var idx = WORKOUTS.findIndex(function (w) { return w.id === slot.id; });
        if (idx < 0) return showToast(t('mp_not_found'));
        if (sessionBusy()) return;
        ctx = { plan: plan, key: 'w' + week + 'd' + a.go, id: slot.id };
        openWorkout(idx);
      }
    };
  }
  window.renderMyPlan = draw;
  // An edited custom recipe keeps its id; only the name copied into plan days needs refreshing.
  window.bbRecipeRenamed = function (id, name) {
    var changed = false;
    plans.concat(plans.indexOf(plan) < 0 ? [plan] : []).forEach(function (p) { p.weeks.forEach(function (wk) { wk.forEach(function (s) { if (s && s.id === id && s.name !== name) { s.name = name.slice(0, 80); changed = true; } }); }); });
    if (changed) { persist(); draw(); }
  };

  /* hooks into existing globals */
  var _record = recordWorkoutCompletion;
  recordWorkoutCompletion = function (w) {
    var r = _record.apply(this, arguments);
    if (ctx && w && w.id === ctx.id) { var p = ctx.plan; p.done[ctx.key] = true; ctx = null; persist(p); check(p); }
    return r;
  };
  /* tooltips + accessible names follow the language; add an icon where a button has none */
  var glyph = { 'share-story': ICON.share, 'save-story': ICON.save, 'share-dashboard': ICON.share, 'save-dashboard': ICON.save, 'preview-dashboard-snapshot': '<span style="font-size:20px">◉</span>' };
  document.querySelectorAll('[data-action],[data-photo-source]').forEach(function (b) {
    var span = b.querySelector('span[data-i18n]'), a = b.getAttribute('data-action');
    if (!span || !(glyph[a] || a === 'edit-photo' || a === 'close-story' || b.dataset.photoSource)) return;
    if (glyph[a] && !b.querySelector('svg')) b.insertAdjacentHTML('afterbegin', '<span aria-hidden="true">' + glyph[a] + '</span>');
    function name() { b.title = span.textContent.trim(); b.setAttribute('aria-label', b.title); }
    name(); new MutationObserver(name).observe(span, { childList: true, characterData: true, subtree: true });
  });
  if (state.currentView === 'plans') renderPlansView();
})();
