#!/usr/bin/env node
/* Boogie & Burn — tools/validate-plans.js
 * Read-only check of data/plans.json against data/recipes.json and data/warmup-cooldown.json
 * (and the i18n keys in js/config.js). It never edits any file.
 *
 *   node tools/validate-plans.js [projectRoot]        (default: current directory)
 *
 * Exit code 1 when any ERROR is found, 0 otherwise. WARN / NOTE lines are informational.
 * Joins always use recipe `id`; `num` is display-only.
 */
var fs = require('fs');
var path = require('path');

var root = path.resolve(process.argv[2] || '.');
function load(rel) { return JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')); }
function text(rel) { return fs.readFileSync(path.join(root, rel), 'utf8'); }

// Deliberate departures from a rule, accepted by the owner. They are still listed, as NOTE.
var ACCEPTED = [
  // { preset: 'preset-id', id: 'pour-NNN', rule: 'zero-equipment', why: 'reason' }
];

var errors = [], warns = [], notes = [];
function err(m) { errors.push(m); }
function warn(m) { warns.push(m); }
function note(m) { notes.push(m); }

var plans = load('data/plans.json');
var recData = load('data/recipes.json');
var phaseData = load('data/warmup-cooldown.json');
var recipes = Array.isArray(recData) ? recData : (recData.recipes || []);

var byId = {};
recipes.forEach(function (r) {
  if (byId[r.id]) err('recipes.json: duplicate recipe id ' + r.id);
  byId[r.id] = r;
});
var phases = {};
(phaseData.warmupBlocks || []).concat(phaseData.cooldownBlocks || []).forEach(function (b) { phases[b.id] = b; });

function hasTag(item, tag) { return Array.isArray(item.tags) && item.tags.indexOf(tag) !== -1; }
function accepted(presetId, id, rule) {
  return ACCEPTED.some(function (a) { return a.preset === presetId && a.id === id && a.rule === rule; });
}

// Same gate the app applies when it loads recipes (normalizeRecipe drops these silently).
function recipeLooksLoadable(r) {
  return r && r.id && r.name && r.mode && r.energy && Array.isArray(r.moves) && r.moves.length > 0 && Number(r.minTime) > 0;
}

var ids = {};
(plans.presets || []).forEach(function (p) {
  if (ids[p.id]) err('plans.json: duplicate preset id ' + p.id);
  ids[p.id] = true;
  if (!Array.isArray(p.weeks) || p.weeks.length !== 4) err(p.id + ': expected 4 weeks, found ' + (p.weeks ? p.weeks.length : 'none'));
  var daysPerWeek = p.match && p.match.daysPerWeek;

  (p.weeks || []).forEach(function (wk) {
    if (daysPerWeek && wk.days.length !== daysPerWeek) {
      warn(p.id + ' W' + wk.week + ': ' + wk.days.length + ' days but match.daysPerWeek is ' + daysPerWeek);
    }
    var seenDay = {};
    wk.days.forEach(function (d) {
      var where = p.id + ' W' + wk.week + ' D' + d.day;
      if (seenDay[d.day]) err(where + ': duplicate day number');
      seenDay[d.day] = true;

      // --- recipes
      var anchor = byId[d.anchorRecipeId];
      var finisher = d.finisherRecipeId ? byId[d.finisherRecipeId] : null;
      if (!d.anchorRecipeId) err(where + ': no anchorRecipeId');
      else if (!anchor) err(where + ': anchor ' + d.anchorRecipeId + ' not in recipes.json');
      else if (!recipeLooksLoadable(anchor)) err(where + ': anchor ' + d.anchorRecipeId + ' would be dropped by the app (mode/energy/moves/minTime)');
      if (d.finisherRecipeId) {
        if (!finisher) err(where + ': finisher ' + d.finisherRecipeId + ' not in recipes.json');
        else if (!recipeLooksLoadable(finisher)) err(where + ': finisher ' + d.finisherRecipeId + ' would be dropped by the app');
        if (d.finisherRecipeId === d.anchorRecipeId) err(where + ': finisher equals anchor');
      }

      // --- recipeIds redundancy
      var expectIds = [d.anchorRecipeId].concat(d.finisherRecipeId ? [d.finisherRecipeId] : []);
      if (JSON.stringify(d.recipeIds || []) !== JSON.stringify(expectIds)) {
        warn(where + ': recipeIds ' + JSON.stringify(d.recipeIds) + ' != [anchor, finisher] ' + JSON.stringify(expectIds));
      }

      // --- warm-up / cool-down
      [['warmupId', 'warmup'], ['cooldownId', 'cooldown']].forEach(function (pair) {
        var b = phases[d[pair[0]]];
        if (!d[pair[0]]) err(where + ': no ' + pair[0]);
        else if (!b) err(where + ': ' + pair[0] + ' ' + d[pair[0]] + ' not in warmup-cooldown.json');
        else if (b.type !== pair[1]) err(where + ': ' + pair[0] + ' ' + d[pair[0]] + ' has type "' + b.type + '", expected "' + pair[1] + '"');
      });

      // --- strict tag guard
      [['strictZeroEquipment', 'zero-equipment'], ['strictBeginner', 'beginner-friendly']].forEach(function (g) {
        if (!p[g[0]]) return;
        [['anchor', anchor], ['finisher', finisher]].forEach(function (slot) {
          var r = slot[1];
          if (!r) return;
          if (hasTag(r, g[1])) return;
          var msg = where + ': ' + slot[0] + ' ' + r.id + ' (' + r.name + ') lacks tag "' + g[1] + '" in a ' + g[0] + ' preset';
          if (accepted(p.id, r.id, g[1])) note('ACCEPTED ' + msg + ' — ' + ACCEPTED.filter(function (a) { return a.id === r.id && a.preset === p.id; })[0].why);
          else err(msg);
        });
        [['warmupId', phases[d.warmupId]], ['cooldownId', phases[d.cooldownId]]].forEach(function (slot) {
          var b = slot[1];
          if (b && !hasTag(b, g[1])) warn(where + ': ' + slot[0] + ' ' + b.id + ' lacks tag "' + g[1] + '" in a ' + g[0] + ' preset');
        });
      });

      // --- estMins: the app computes it from recipes; report drift from the typed value
      if (anchor && (!d.finisherRecipeId || finisher)) {
        var calc = Number(anchor.minTime) + (finisher ? Number(finisher.minTime) : 0);
        if (calc !== d.estMins) note(where + ': plans.json estMins ' + d.estMins + ' vs computed ' + calc + ' (app shows computed)');
      }

      // --- stale recipe names in free text (a renamed or swapped pour leaves old names behind)
      var dayNames = [anchor && anchor.name, finisher && finisher.name].filter(Boolean);
      var blob = [d.note, d.noteTh, d.overloadTarget, d.overloadTargetTh].join(' | ');
      recipes.forEach(function (r) {
        if (r.name && r.name.length > 5 && blob.indexOf(r.name) !== -1 && !dayNames.some(function (n) { return n.indexOf(r.name) !== -1; })) {
          warn(where + ': text mentions "' + r.name + '" which is not this day\'s anchor/finisher');
        }
      });
    });
  });
});

// --- i18n keys used by the plan code exist in both languages
try {
  var cfg = text('js/config.js');
  var src = text('js/plans.js');
  var keys = {};
  (src.match(/dict\.([a-z0-9_]+)/g) || []).forEach(function (m) { keys[m.slice(5)] = true; });
  Object.keys(keys).forEach(function (k) {
    var n = (cfg.match(new RegExp('\\b' + k + '\\s*:', 'g')) || []).length;
    if (n < 2) err('i18n: key "' + k + '" found ' + n + 'x in config.js (needs EN and TH)');
  });
} catch (e) { warn('i18n check skipped: ' + e.message); }

// --- offline fallback coverage (bundled CORE_WORKOUTS)
try {
  var cfg2 = text('js/config.js');
  var start = cfg2.indexOf('var CORE_WORKOUTS');
  var end = cfg2.indexOf('var WORKOUTS = CORE_WORKOUTS');
  var bundle = cfg2.slice(start, end);
  var used = {};
  (plans.presets || []).forEach(function (p) { p.weeks.forEach(function (wk) { wk.days.forEach(function (d) {
    used[d.anchorRecipeId] = true; if (d.finisherRecipeId) used[d.finisherRecipeId] = true;
  }); }); });
  var missing = Object.keys(used).filter(function (id) { return bundle.indexOf("'" + id + "'") === -1 && bundle.indexOf('"' + id + '"') === -1; });
  if (missing.length) note('offline: ' + missing.length + ' of ' + Object.keys(used).length + ' plan recipe ids are not in the bundled CORE_WORKOUTS (plan days using them are disabled offline)');
} catch (e) { /* optional */ }

function out(label, arr) { arr.forEach(function (m) { console.log(label + ' ' + m); }); }
out('ERROR', errors); out('WARN ', warns); out('NOTE ', notes);
console.log('\n' + (plans.presets || []).length + ' presets checked — ' + errors.length + ' error(s), ' + warns.length + ' warning(s), ' + notes.length + ' note(s).');
process.exit(errors.length ? 1 : 0);
