'use strict';

const NovaGenesis = ((engine, templates) => {
 const variants = Object.freeze({
  EXPRESS: 'Express', STANDARD: 'Standard', DEEP_DIVE: 'Deep Dive',
  PRACTICAL: 'Praxis', EXAM: 'Prüfung'
 });
 const excluded = new Set(['archived', 'rejected', 'needs_review']);
 const trusted = new Set(['factually_reviewed', 'released']);
 const diagnosticFormats = new Set(['choice', 'number', 'free', 'multi', 'order', 'match', 'cloze', 'estimate']);
 const applying = new Set(['Anwendung', 'Problemlösung', 'Transfer']);
 const day = 86_400_000;
 const stop = new Set(('ab als am an auf aus bei bis das dem den der des die durch ein eine einer eines einem einen er es für hat heraus hin ich im in ist kann kannte lernen mit möchte nach sich sie so soll über um vom von vor wann war warum was weg welche welchem welcher welches wem werden wie will wissen wo zu zum zur besser gerne verstehen erklären bestimmen üben anwenden analysieren berechnen vergleichen untersuchen beurteilen erkennen einordnen und oder sowie').split(' '));
 const phrase = value => String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '')
  .toLocaleLowerCase('de').replace(/ß/g, 'ss').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
 const tokens = value => [...new Set(phrase(value).split(' ').filter(token => token.length > 2 && !stop.has(token)))];
 const templateById = new Map(templates.map(template => [template.id, template]));
 const templateMatches = templates.flatMap(template => [template.title, ...template.aliases]
  .map(label => ({ label: phrase(label), template }))).sort((a, b) => b.label.length - a.label.length);

 function createIndex(nodes, subjects = []) {
  const byId = new Map(nodes.map(node => [node.id, node]));
  const subjectNames = new Map(subjects.map(subject => [subject.id, subject.title]));
  const subjectTargets = new Map();
  const postings = new Map();
  for (const node of nodes) {
   if (excluded.has(node.status) || !node.items?.length) continue;
   const subjectName = subjectNames.get(node.subject);
   const key = phrase(subjectName);
   if (key && !subjectTargets.has(key)) subjectTargets.set(key, []);
   if (key) subjectTargets.get(key).push(node);
   const title = tokens(node.title);
   const descriptors = new Set([...tokens(subjectNames.get(node.subject)), ...tokens(node.goal), ...tokens(node.topic)]);
   for (const token of new Set([...title, ...descriptors])) {
    if (!postings.has(token)) postings.set(token, []);
    postings.get(token).push({ node, title: title.includes(token) });
   }
  }
  for (const list of subjectTargets.values()) list.sort((a, b) =>
   (a.level ?? 1) - (b.level ?? 1) || (a.prerequisites?.length ?? 0) - (b.prerequisites?.length ?? 0) || a.id.localeCompare(b.id));
  return { byId, postings, subjectTargets };
 }

 function localMatch(index, text) {
  const subject = index.subjectTargets.get(phrase(text));
  if (subject?.length) return subject.slice(0, 2).map(node => node.id);
  const query = tokens(text);
  if (!query.length) return [];
  const matches = new Map();
  for (const word of query) {
   for (const { node, title } of index.postings.get(word) ?? []) {
    const row = matches.get(node.id) ?? { node, count: 0, titles: 0 };
    row.count++;
    row.titles += Number(title);
    matches.set(node.id, row);
   }
  }
  // Heading matches dominate. Requiring most query terms avoids promising coverage
  // after a single weak match in a generic subject description.
  const minimum = query.length <= 2 ? query.length : Math.ceil(query.length * .75);
  const ranked = [...matches.values()]
   .filter(row => row.count >= minimum && row.titles > 0)
   .sort((a, b) => b.count - a.count || b.titles - a.titles ||
    Number(trusted.has(b.node.status)) - Number(trusted.has(a.node.status)) ||
    (a.node.level ?? 1) - (b.node.level ?? 1) || a.node.id.localeCompare(b.node.id));
  const first = ranked[0];
  return first ? [first.node.id] : [];
 }

 function interpret(goal, index) {
  if (typeof goal === 'object' && goal && Array.isArray(goal.targets)) {
   return { id: String(goal.id ?? 'personal'), title: String(goal.title || 'Persönliches Lernziel'),
    targets: [...new Set(goal.targets.filter(id => typeof id === 'string'))], interests: goal.interests ?? [], uncovered: [] };
  }
  const input = String(goal ?? '').trim().slice(0, 240);
  const known = templateById.get(input);
  if (known) return { ...known, interests: [], uncovered: [] };
  const full = input.replace(/^(?:ich\s+möchte|ich\s+will|ich\s+würde\s+gern(?:e)?)\s+/iu, '').trim();
  const findTemplate = value => {
   const original = phrase(value);
   const normalized = original.replace(/ (?:lernen|konnen|uben)$/, '');
   return templateMatches.find(({ label }) => label === normalized || label === original)?.template;
  };
  const exact = findTemplate(full);
  if (exact) return { ...exact, interests: [], uncovered: [] };
  if (!full) return { id: 'personal', title: '', targets: [], interests: [], uncovered: [] };
  const targets = new Set();
  const uncovered = [];
  for (const segment of full.split(/\s+(?:und|sowie)\s+|[;\n]+/iu).map(part => part.trim()).filter(Boolean)) {
   const matched = findTemplate(segment);
   const ids = matched?.targets ?? localMatch(index, segment);
   if (!ids.length) uncovered.push(segment);
   for (const id of ids) targets.add(id);
  }
  return { id: 'personal', title: input, targets: [...targets], interests: [], uncovered };
 }

 function graph(index, targets, paused) {
  const order = [], problems = new Map(), active = new Set(), visited = new Map();
  function problem(code, id, message) {
   problems.set(code + ':' + id, { code, node: id, message });
  }
  function visit(root) {
   const pending = [{ id: root, position: 0, ready: true }];
   const finish = ready => {
    pending.pop();
    if (pending.length && !ready) pending.at(-1).ready = false;
   };
   while (pending.length) {
    const entry = pending.at(-1);
    const { id } = entry;
    if (visited.has(id)) { finish(visited.get(id)); continue; }
    const node = index.byId.get(id);
    if (!node || excluded.has(node.status)) {
     problem('missing-node', id, 'Für „' + (node?.title ?? id) + '“ fehlt ein verfügbarer Lernknoten.');
     visited.set(id, false);
     finish(false);
     continue;
    }
    if (paused.has(id)) {
     problem('paused', id, '„' + node.title + '“ ist in deinem Profil pausiert.');
     visited.set(id, false);
     finish(false);
     continue;
    }
    if (entry.position === 0) active.add(id);
    const dependencies = node.prerequisites ?? [];
    if (entry.position < dependencies.length) {
     const next = dependencies[entry.position++];
     if (active.has(next)) {
      problem('cycle', next, 'Zyklische fachliche Voraussetzung bei „' + index.byId.get(next).title + '“.');
      entry.ready = false;
     } else pending.push({ id: next, position: 0, ready: true });
     continue;
    }
    active.delete(id);
    visited.set(id, entry.ready);
    if (entry.ready) order.push(id);
    else problem('blocked', id, '„' + node.title + '“ wartet auf verfügbare Voraussetzungen.');
    finish(entry.ready);
   }
  }
  for (const id of targets) if (!visited.has(id)) visit(id);
  return { order, gaps: [...problems.values()] };
 }

 const cost = item => item.type === 'open' ? 3 : item.type === 'number' || engine.isStructured(item) ? 2 : 1;
 const threshold = (variant, prerequisite) => prerequisite ? 3 : ({ EXPRESS: 2, STANDARD: 3, DEEP_DIVE: 4, PRACTICAL: 4, EXAM: 4 })[variant];
 const stepId = (kind, node, id) => [kind, node.id, id].join(':');
 const latestBy = (map, key, attempt) => {
  if (!map.has(key) || Date.parse(attempt.at) >= Date.parse(map.get(key).at)) map.set(key, attempt);
 };
 const atlasStep = (node, item, phase, reason, intro = false, details = {}) => ({
  id: stepId(phase, node, item.id), kind: 'atlas', node: node.id, item: item.id, phase,
  title: node.title, minutes: cost(item) + (intro ? Math.max(2, Math.min(5, Math.round((node.minutes || 8) / 3))) : 0),
  quality: node.status ?? 'draft', intro, reason, ...details
 });

 const weights = Object.freeze({
  urgency: 24, learningGain: 19, goal: 15, gap: 12, readiness: 9,
  diagnostic: 6, transfer: 6, variety: 4, interest: 2, time: 2, load: 1
 });
 const score = factors => Object.entries(weights).reduce((total, [key, weight]) => total + weight * (factors[key] ?? 0), 0);

 function buildSession(steps, minutes, known, completed, index) {
  const ready = new Set(known), session = [];
  let used = 0;
  for (const step of steps) {
   if (completed.has(step.id)) continue;
   const requirements = index.byId.get(step.node)?.prerequisites ?? [];
   if (!step.locked && (used + step.minutes > minutes ||
    (step.phase !== 'review' && requirements.some(id => !ready.has(id))))) continue;
   session.push(step);
   used += step.minutes;
   if (step.foundation) ready.add(step.node);
  }
  return { session, estimatedMinutes: used };
 }

 function compile(options) {
  const { nodes = [], subjects = [], index = createIndex(nodes, subjects), state = engine.initial(),
   goal = '', activities = [], completed = [], locked = null, now = Date.now() } = options;
  const variant = Object.hasOwn(variants, options.variant) ? options.variant : 'STANDARD';
  const requestedMinutes = Number(options.minutes ?? state.minutes ?? 15);
  const minutes = Number.isFinite(requestedMinutes) ? Math.min(180, Math.max(1, Math.floor(requestedMinutes))) : 15;
  const personal = interpret(goal, index);
  const targetSet = new Set(personal.targets);
  const { order, gaps } = graph(index, personal.targets, new Set(state.paused ?? []));
  for (const text of personal.uncovered) gaps.push({ code: 'unmatched', message: 'Für „' + text + '“ konnte NOVA keine ausreichend passende Lektion zuordnen.' });
  if (!personal.targets.length && !personal.uncovered.length) gaps.push({ code: 'no-goal', message: 'Wähle ein Lernziel oder beschreibe eine Fähigkeit, die du entwickeln möchtest.' });
  const planNodes = new Set(order), attempts = new Map(), known = new Set(), finished = new Set(completed);
  const due = new Map(), custom = new Map(), used = new Set(), learned = new Set(), steps = [];
  const interestsValue = options.interests ?? personal.interests;
  const interests = tokens(Array.isArray(interestsValue) ? interestsValue.join(' ') : interestsValue);
  const quality = qualityStatus => trusted.has(qualityStatus) ? 1 : qualityStatus === 'source_checked' ? .85 : .65;
  const validTime = value => Number.isFinite(value) && value > 0 && value <= 180;
  const nodeQuality = node => quality(node.status);
  const add = step => {
   const family = step.family ?? step.id;
   if (used.has(family) || finished.has(step.id)) return false;
   used.add(family);
   if (step.foundation) learned.add(step.node);
   steps.push(step);
   return true;
  };

  for (const attempt of state.attempts ?? []) {
   if (!planNodes.has(attempt.node) || index.byId.get(attempt.node).version !== attempt.version) continue;
   if (!attempts.has(attempt.node)) attempts.set(attempt.node, []);
   attempts.get(attempt.node).push(attempt);
  }
  for (const review of engine.due(state, order.map(id => index.byId.get(id)), now)) {
   if (!due.has(review.node)) due.set(review.node, []);
   due.get(review.node).push(review);
  }
  for (const activity of activities) {
   const { node, kind, id } = activity ?? {};
   if (!planNodes.has(node) || typeof id !== 'string' || !id || typeof kind !== 'string' ||
    !validTime(activity.minutes) || excluded.has(activity.quality) ||
    (activity.due != null && (!Number.isFinite(new Date(activity.due).getTime()) || new Date(activity.due).getTime() > now))) continue;
   if (!custom.has(node)) custom.set(node, []);
   custom.get(node).push(activity);
  }
  for (const id of order) {
   const node = index.byId.get(id);
   const mastery = engine.mastery({ ...state, attempts: attempts.get(id) ?? [] }, node);
   if (mastery.level >= threshold(variant, !targetSet.has(id))) known.add(id);
   if (!node.items?.length && !custom.get(id)?.length) {
    gaps.push({ code: 'missing-activity', node: id, message: 'Für „' + node.title + '“ gibt es aktuell keine nutzbare Lernaktivität.' });
   }
   if (node.items?.some(item => finished.has(stepId('learn', node, item.id))) ||
    (variant === 'PRACTICAL' && (custom.get(id) ?? []).some(activity =>
     ['forge', 'reality'].includes(activity.kind) && finished.has(activity.id)))) learned.add(id);
  }

  if (locked && planNodes.has(locked.node) && validTime(locked.minutes) && !finished.has(locked.id)) {
   add({ ...locked, locked: true });
  }
  // Keep relevant due work early, bounded by the requested time so a session can
  // still make progress on the goal. The full route retains the other reviews.
  const reviews = [];
  for (const id of order) {
   const node = index.byId.get(id);
   for (const review of due.get(id) ?? []) {
    const item = node.items?.find(candidate => candidate.id === review.item);
    if (!item) continue;
    const age = Math.max(0, now - Date.parse(review.due)) / day;
    reviews.push({ ...atlasStep(node, item, 'review', 'Die Wiederholung zu diesem Teil deines Ziels ist fällig.', false,
     { id: stepId('review', node, item.id) + '@' + review.due, kind: 'review',
      family: id + ':' + (item.family ?? item.id) }), age });
   }
   for (const activity of custom.get(id) ?? []) {
    if (activity.kind !== 'echo' && activity.kind !== 'review') continue;
    const age = activity.due == null ? 0 : (now - new Date(activity.due).getTime()) / day;
    reviews.push({ ...activity, phase: 'review', age, reason: activity.reason ?? 'Eine fällige Überprüfung aktiviert Wissen für dieses Lernziel.' });
   }
  }
  reviews.sort((a, b) => b.age - a.age || a.id.localeCompare(b.id));
  let reviewMinutes = 0;
  const earlyReviews = new Set();
  for (const review of reviews) {
   if (reviewMinutes + review.minutes <= Math.max(1, Math.floor(minutes * .4)) && add(review)) {
    earlyReviews.add(review.id);
    reviewMinutes += review.minutes;
   }
  }

  for (const id of order) {
   const node = index.byId.get(id);
   const prerequisite = !targetSet.has(id);
   const history = attempts.get(id) ?? [];
   const latest = new Map();
   for (const attempt of history) if (attempt.score != null) latestBy(latest, attempt.family, attempt);
   const wrong = [...latest.values()].filter(attempt => attempt.score === 0)
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
   const dependenciesReady = (node.prerequisites ?? []).every(dep => known.has(dep) || learned.has(dep));
   if (!dependenciesReady) {
    gaps.push({ code: 'unavailable-prerequisite', node: id, message: 'Für „' + node.title + '“ fehlt eine bearbeitbare Grundlage.' });
    continue;
   }
   const choices = custom.get(id) ?? [];
   const alreadyLearned = learned.has(id);
   let diagnosed = false;
   function addCustom(kinds, phase, reason) {
    const sorted = choices.filter(activity => kinds.includes(activity.kind)).slice().sort((a, b) => {
     const weight = activity => score({
      goal: prerequisite ? .65 : 1, readiness: 1, learningGain: quality(activity.quality ?? node.status),
      diagnostic: ['diagnostic', 'debugger'].includes(activity.kind) ? 1 : 0,
      transfer: ['forge', 'reality'].includes(activity.kind) ? 1 : 0,
      gap: Math.min(1, wrong.length / 2), variety: used.has(activity.family ?? activity.id) ? 0 : 1,
      interest: tokens(activity.title).some(token => interests.includes(token)) ? 1 : 0,
      time: activity.minutes <= minutes ? 1 : 0, load: Math.max(0, 1 - activity.minutes / 20)
     });
     return weight(b) - weight(a) || kinds.indexOf(a.kind) - kinds.indexOf(b.kind) || a.id.localeCompare(b.id);
    });
    return sorted.some(activity => add({ ...activity, phase, reason: activity.reason ?? reason }));
   }

   if (wrong.length) {
    diagnosed = addCustom(['diagnostic', 'debugger', 'repair'], 'diagnostic',
     'Ein jüngerer Versuch zeigt eine mögliche Lücke. Eine kurze Folgeaufgabe kann sie eingrenzen.');
   }
   const available = node.items ?? [];
   function choose(phase, reason, { filters = () => true, intro = false, foundation = false } = {}) {
    if (available.some(item => finished.has(stepId(phase, node, item.id))) ||
     (locked?.node === node.id && locked.phase === phase)) return false;
    const candidates = available.filter(filters).map(item => {
     const before = latest.get(item.family);
     const gap = before ? Number(before.score === 0) : .45;
     const errorAge = gap === 1 ? Math.max(0, now - Date.parse(before.at)) / day : Infinity;
     const anchor = item.dimension === 'Abruf' || item.dimension === 'Verständnis' || item.dimension === 'Wiedererkennen';
     const gain = (item.type === 'open' ? .45 : engine.isRetrieval(item) ? 1 : .75) * nodeQuality(node);
     const factors = {
      urgency: .35 / (1 + errorAge / 7), learningGain: gain, goal: prerequisite ? .7 : 1, gap, readiness: 1,
      diagnostic: phase === 'diagnostic' && before?.score !== 1 ? 1 : 0,
      transfer: intro ? Number(anchor) : item.dimension === 'Transfer' ? 1 : Number(applying.has(item.dimension)) * .5,
      variety: before ? .25 : 1, interest: tokens(item.prompt).some(token => interests.includes(token)) ? 1 : 0,
      time: cost(item) <= minutes ? 1 : 0, load: 1 - (cost(item) - 1) / 3
     };
     return { item, score: score(factors) };
    }).sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id));
    return candidates.some(({ item }) => add(atlasStep(node, item, phase, reason, intro,
     { foundation, family: id + ':' + (item.family ?? item.id) })));
   }

   if (!diagnosed && (wrong.length || variant === 'EXAM' || variant === 'DEEP_DIVE') && (!known.has(id) || wrong.length)) {
    choose('diagnostic', wrong.length ? 'Ein neuer Aufgabentyp hilft, eine mögliche Wissenslücke einzugrenzen.' :
     'Diese kurze Aufgabe überprüft dein Vorwissen vor der Vertiefung.', {
      filters: item => diagnosticFormats.has(item.type) && !wrong.some(attempt => item.family === attempt.family) &&
       (!wrong.length || latest.get(item.family)?.score !== 1)
     });
   }
   if (known.has(id) && !wrong.length && variant !== 'PRACTICAL') continue;

   const goalReason = prerequisite ? 'Diese Grundlage wird für ein späteres Thema in deinem Lernpfad gebraucht.' :
    'Diese Lektion behandelt einen konkreten Baustein deines Lernziels.';
   const introduction = !known.has(id) && !alreadyLearned;
   if (variant !== 'PRACTICAL' || prerequisite) {
    if (introduction && (variant !== 'EXAM' || prerequisite || wrong.length)) choose('learn', goalReason, { intro: true, foundation: true, filters: item => item.type !== 'open' }) ||
     choose('learn', goalReason, { intro: true, foundation: true });
   }
   if (variant === 'EXPRESS') continue;

   if (variant === 'PRACTICAL' || variant === 'DEEP_DIVE') {
    const constructed = addCustom(['forge'], 'construct', 'Rekonstruiere das Modell selbst und prüfe seine Beziehungen.');
    const simulated = addCustom(['reality'], 'simulate', 'Wende das Prinzip an und beobachte die Folgen deiner Entscheidungen.');
    if (variant === 'PRACTICAL' && introduction && !constructed && !simulated) {
     choose('learn', goalReason, { intro: true, foundation: true });
    }
    if (variant === 'PRACTICAL' && (constructed || simulated)) {
     const foundation = steps.find(step => step.node === id && ['construct', 'simulate'].includes(step.phase));
     if (foundation) {
      foundation.foundation = true;
      learned.add(id);
     }
    }
   }
   choose(variant === 'EXAM' ? 'exam' : 'apply', variant === 'EXAM' ?
    'Bearbeite diese Prüfungsaufgabe selbstständig und prüfe mögliche Lücken.' :
    'Diese Aufgabe prüft, wie du das Prinzip selbstständig anwendest.', {
    filters: item => applying.has(item.dimension) && item.type !== 'open' &&
     (variant !== 'EXAM' || latest.get(item.family)?.score !== 1)
   });
   if (variant === 'DEEP_DIVE' || variant === 'PRACTICAL' || variant === 'EXAM') {
    const hasTransfer = addCustom(['transfer'], 'transfer', 'Überprüfe dein Wissen in einem weiteren fachlichen Kontext.');
    if (!hasTransfer) choose('transfer', 'Erprobe das Prinzip in einem veränderten Kontext.', {
     filters: item => item.dimension === 'Transfer' && (variant !== 'EXAM' || item.type !== 'open')
    });
   }
   if (variant === 'DEEP_DIVE') choose('reflect', 'Die offene Aufgabe führt zu einer Begründung oder Selbstüberprüfung.', {
    filters: item => item.type === 'open'
   });
  }
  for (const review of reviews) if (!earlyReviews.has(review.id)) add(review);
  const plannedFoundations = new Set(steps.filter(step => step.foundation).map(step => step.node));
  const navigable = [...learned].filter(id => !plannedFoundations.has(id));
  const budgeted = buildSession(steps, minutes, new Set([...known, ...navigable]), finished, index);
  return {
   goal: personal, variant, minutes, ...budgeted, steps, gaps,
   known: [...known], subjects: [...new Set(order.map(id => index.byId.get(id).subject))],
   stepsOutsideSession: steps.length - budgeted.session.length
  };
 }

 function replan(previous, options) {
  const next = compile(options);
  if (!previous) return next;
  const before = new Set(previous.steps.map(step => step.id));
  const after = new Set(next.steps.map(step => step.id));
  const added = next.steps.filter(step => !before.has(step.id));
  const removed = previous.steps.filter(step => !after.has(step.id));
  const reasons = [...new Set(added.map(step => step.reason))];
  if (previous.known && next.known.some(id => !previous.known.includes(id))) {
   reasons.unshift('Neue selbstständige Nachweise verkürzen deinen Lernpfad.');
  }
  return { ...next, changes: { added: added.map(step => step.id), removed: removed.map(step => step.id), reasons } };
 }

 return { templates, variants, weights, createIndex, interpret, compile, replan };
})(typeof module === 'undefined' ? Engine : require('./core.js'),
 typeof module === 'undefined' ? NovaGenesisContent : require('../atlas/genesis-content.js'));

if (typeof module !== 'undefined') module.exports = NovaGenesis;
