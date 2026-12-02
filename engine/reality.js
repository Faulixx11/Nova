/* Scenario data drives a deterministic transition engine shared by all REALITY worlds. */
const NovaReality = (() => {
 'use strict';
 const version = 1;
 const levels = ['guided', 'standard', 'challenge'];
 const limits = {stages: 24, decisions: 12, paths: 10000};
 const isId = value => typeof value === 'string' && /^[a-z][a-z0-9-]{0,95}$/.test(value);
 const has = (obj, key) => Object.hasOwn(obj, key);
 const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
 const normalize = value => value.normalize('NFC').trim().toLocaleLowerCase('fr').replace(/[’‘]/g, "'").replace(/[.!?…]+$/, '').trim().replace(/\s+/g, ' ');
 const scoreOf = value => value === true ? 1 : value === false ? 0 : null;
 const operators = {
  difference: (a, b) => a - b,
  ratio: (a, b) => a / b,
  percentage: (a, b) => 100 * a / b,
  product: (a, b) => a * b,
  sum: (a, b) => a + b,
  round: a => Math.round(a),
  spring: (a, b) => 2 * Math.PI * Math.sqrt(a / b),
  complement: (a, b) => 1 - (1 - a) ** b
 };
 const comparators = {gte: (a, b) => a >= b, lte: (a, b) => a <= b, eq: (a, b) => a === b};
 function evaluate(scenario, variables) {
  const values = {...variables};
  for (const [id, metric] of Object.entries(scenario.derived || {})) {
   values[id] = operators[metric.op](...metric.args.map(arg => typeof arg === 'number' ? arg : values[arg]));
  }
  return values;
 }
 function eligible(conditions, values) {
  return !conditions || conditions.every(({metric, op, value}) => comparators[op](values[metric], value));
 }
 function apply(scenario, variables, effect) {
  const values = {...variables};
  for (const [key, delta] of Object.entries(effect || {})) {
   const {min, max} = scenario.variables[key];
   values[key] = Math.max(min, Math.min(max, values[key] + delta));
  }
  return values;
 }
 function initial(scenario, level) {
  const base = Object.fromEntries(Object.entries(scenario.variables).map(([id, value]) => [id, value.initial]));
  return {...base, ...scenario.levels?.[level]};
 }
 function problems(scenario, nodeIds) {
  const issues = [];
  if (!object(scenario) || scenario.schema !== version || !isId(scenario.id) || !isId(scenario.node)) return ['Ungültiges Szenariomanifest'];
  if (nodeIds && !nodeIds.has(scenario.node)) issues.push('Unbekannter Lernknoten ' + scenario.node);
  if (!Number.isInteger(scenario.minutes) || scenario.minutes < 1 || scenario.minutes > 45) issues.push('Ungültige Lernzeit');
  for (const key of ['title','world','goal','intro','model','reflection']) {
   if (typeof scenario[key] !== 'string' || !scenario[key].trim()) issues.push('Fehlender Text ' + key);
  }
  if (!Array.isArray(scenario.sources) || !scenario.sources.length || !scenario.sources.every(source => typeof source === 'string' && source.trim())) issues.push('Fehlende fachliche Grundlage');
  if (!object(scenario.variables) || !Object.keys(scenario.variables).length) return [...issues, 'Fehlende Zustandsvariablen'];
  const numbers = new Set();
  for (const [id, value] of Object.entries(scenario.variables)) {
   if (!isId(id) || !object(value) || typeof value.label !== 'string' || ![value.min, value.max, value.initial].every(Number.isFinite) || value.min > value.initial || value.max < value.initial) issues.push('Ungültige Variable ' + id);
   numbers.add(id);
  }
  for (const [id, metric] of Object.entries(scenario.derived || {})) {
   if (!isId(id) || numbers.has(id) || !object(metric) || typeof metric.label !== 'string' || !has(operators, metric.op) || !Array.isArray(metric.args) || metric.args.length !== operators[metric.op].length || !metric.args.every(arg => Number.isFinite(arg) || numbers.has(arg))) issues.push('Ungültige Rechenregel ' + id);
   numbers.add(id);
  }
  for (const [level, overrides] of Object.entries(scenario.levels || {})) {
   if (!levels.includes(level) || !object(overrides)) issues.push('Ungültiger Schwierigkeitsgrad ' + level);
   else for (const [key, value] of Object.entries(overrides)) {
    if (!has(scenario.variables, key) || !Number.isFinite(value) || value < scenario.variables[key].min || value > scenario.variables[key].max) issues.push('Ungültiger Startwert ' + key);
   }
  }
  if (!object(scenario.stages) || !isId(scenario.start) || !has(scenario.stages, scenario.start) || Object.keys(scenario.stages).length > limits.stages) return [...issues, 'Fehlender oder ungültiger Einstieg'];
  const validEffect = effect => effect === undefined || object(effect) && Object.entries(effect).every(([key, value]) => has(scenario.variables, key) && Number.isFinite(value));
  const validConditions = conditions => conditions === undefined || Array.isArray(conditions) && conditions.every(condition => object(condition) && numbers.has(condition.metric) && has(comparators, condition.op) && Number.isFinite(condition.value));
  for (const [id, stage] of Object.entries(scenario.stages)) {
   if (!isId(id) || !object(stage) || typeof stage.prompt !== 'string' || !stage.prompt.trim()) {issues.push('Ungültige Station ' + id); continue;}
   if (stage.terminal === true) {
    if (stage.options || stage.text) issues.push('Abschluss enthält Entscheidungen ' + id);
    continue;
   }
   if (stage.hints && (!Array.isArray(stage.hints) || !stage.hints.every(hint => typeof hint === 'string' && hint.trim()))) issues.push('Ungültige Hinweise ' + id);
   if (!Array.isArray(stage.options) || !stage.options.length || stage.options.length > 10 || !stage.options.every(object)) {issues.push('Entscheidungen fehlen ' + id); continue;}
   const ids = new Set();
   for (const option of stage.options) {
    if (!isId(option.id) || ids.has(option.id) || typeof option.label !== 'string' || !option.label.trim() || typeof option.feedback !== 'string' || !option.feedback.trim()) issues.push('Ungültige Entscheidung ' + id);
    ids.add(option.id);
    if (!isId(option.next) || !has(scenario.stages, option.next)) issues.push('Ungültiger Übergang ' + id);
    if (!validEffect(option.effect) || !validConditions(option.when) || ![true, false, null].includes(option.correct)) issues.push('Ungültige Entscheidungsregel ' + id);
    if (option.event && (!object(option.event) || !Number.isFinite(option.event.probability) || option.event.probability <= 0 || option.event.probability >= 1 || !validEffect(option.event.effect) || typeof option.event.feedback !== 'string')) issues.push('Ungültige Zufallsregel ' + id);
   }
   if (stage.text) {
    const {accept, metric, tolerance, success, failure, feedback} = stage.text;
    const validText = Array.isArray(accept) && accept.length && accept.every(value => typeof value === 'string' && normalize(value));
    const validMetric = numbers.has(metric) && Number.isFinite(tolerance) && tolerance >= 0;
    if ((!validText && !validMetric) || !ids.has(success) || typeof feedback !== 'string' || (failure && (!ids.has(failure) || failure === success)) || (validMetric && !failure)) issues.push('Ungültige Freitextbewertung ' + id);
   }
   if (!stage.options.some(option => option.correct === true)) issues.push('Vertretbare Lösung fehlt ' + id);
  }
  if (issues.length) return [...new Set(issues)];
  const reached = new Set(), reachedOptions = new Set();
  let paths = 0;
  function walk(id, variables, trail) {
   if (++paths > limits.paths) return;
   if (trail.includes(id) || trail.length >= limits.decisions) {issues.push('Zyklus oder zu langer Pfad ' + id); return;}
   const stage = scenario.stages[id], values = evaluate(scenario, variables);
   reached.add(id);
   if (Object.values(values).some(value => !Number.isFinite(value))) issues.push('Nicht endlicher Modellwert ' + id);
   if (stage.terminal) return;
   const options = stage.options.filter(option => eligible(option.when, values));
   if (!options.some(option => option.correct === true)) issues.push('Erreichbarer Zustand ohne Lösung ' + id);
   for (const option of options) {
    reachedOptions.add(id + '/' + option.id);
    const updated = apply(scenario, variables, option.effect);
    walk(option.next, updated, [...trail, id]);
    if (option.event) walk(option.next, apply(scenario, updated, option.event.effect), [...trail, id]);
   }
  }
  for (const level of levels) walk(scenario.start, initial(scenario, level), []);
  if (paths > limits.paths) issues.push('Zu viele Zustände für vollständige Katalogprüfung');
  for (const [id, stage] of Object.entries(scenario.stages)) {
   if (!reached.has(id)) issues.push('Nicht erreichbare Station ' + id);
   if (stage.options) for (const option of stage.options) {
    if (!reachedOptions.has(id + '/' + option.id)) issues.push('Nicht erreichbare Entscheidung ' + id + '/' + option.id);
   }
   if (stage.text && !stage.options.some(option => option.id === stage.text.success && option.correct && !option.when)) issues.push('Freitextlösung ist nicht immer erreichbar ' + id);
  }
  return [...new Set(issues)];
 }
 function validateCatalog(scenarios, nodes) {
  const seen = new Set(), nodeIds = nodes && new Set(nodes.map(node => node.id));
  const issues = [];
  for (const scenario of scenarios) {
   if (seen.has(scenario.id)) issues.push(scenario.id + ': doppelte Szenario-ID');
   seen.add(scenario.id);
   for (const problem of problems(scenario, nodeIds)) issues.push(scenario.id + ': ' + problem);
  }
  return issues;
 }
 function random(seed, index) {
  let value = (seed + Math.imul(index + 1, 0x9E3779B9)) >>> 0;
  value = Math.imul(value ^ (value >>> 16), 0x21f0aaad);
  value = Math.imul(value ^ (value >>> 15), 0x735a2d97);
  return ((value ^ (value >>> 15)) >>> 0) / 4294967296;
 }
 function makeRun(scenario, seed, level, id) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff || !levels.includes(level) || typeof id !== 'string' || !id || id.length > 100) return null;
  return {version, revision: scenario.revision || 1, seed, level, id, history: [], hints: 0, reflection: '', finished: false};
 }
 function snapshot(scenario, run) {
  let variables = initial(scenario, run.level), id = scenario.start;
  const results = [];
  for (const decision of run.history) {
   const stage = scenario.stages[id], current = evaluate(scenario, variables);
   const option = stage.options?.find(candidate => candidate.id === decision.option && eligible(candidate.when, current));
   if (!option || !['choice','text','numeric'].includes(decision.method) || decision.method==='numeric'!==Boolean(stage.text?.metric) || decision.method==='text'&&!stage.text ||
       !Number.isInteger(decision.hints) || decision.hints < 0 || decision.hints > (stage.hints?.length || 0) + 1) return null;
   variables = apply(scenario, variables, option.effect);
   const event = option.event && random(run.seed, results.length) < option.event.probability ? option.event : null;
   if (event) variables = apply(scenario, variables, event.effect);
   results.push({stage: id, label: option.label, method:decision.method, score: scoreOf(option.correct), hinted: decision.hints > 0, feedback: option.feedback, event: event?.feedback, values: evaluate(scenario, variables)});
   id = option.next;
  }
  return {id, stage: scenario.stages[id], values: evaluate(scenario, variables), results};
 }
 function checkedRun(scenario, run) {
  if (!object(run) || run.version !== version || run.revision !== (scenario.revision || 1) || !makeRun(scenario, run.seed, run.level, run.id) || !Array.isArray(run.history) || run.history.length >= limits.decisions || !run.history.every(object) || typeof run.finished !== 'boolean' || typeof run.reflection !== 'string' || run.reflection.length > 1600 || !Number.isInteger(run.hints) || run.hints < 0) return null;
  const view = snapshot(scenario, run);
  if (!view || run.finished && (!view.stage.terminal || !run.reflection.trim()) || run.hints > (view.stage.hints?.length || 0) + 1 ||
      run.draft!==undefined&&(typeof run.draft!=='string'||run.draft.length>400) ||
      run.showChoices!==undefined&&typeof run.showChoices!=='boolean' ||
      run.restarting!==undefined&&typeof run.restarting!=='boolean') return null;
  return run;
 }
 function options(scenario, view) {
  return (view.stage.options || []).filter(option => eligible(option.when, view.values));
 }
 function transition(scenario, run, choice, method) {
  if (run.finished) return null;
  const view = snapshot(scenario, run);
  if (!view || !options(scenario, view).some(option => option.id === choice)) return null;
  return {...run, hints: 0, history: [...run.history, {option: choice, hints: run.hints, method}]};
 }
 function choose(scenario, run, choice) {
  const view = snapshot(scenario, run);
  if (!view || view.stage.text?.metric) return null;
  return transition(scenario, run, choice, 'choice');
 }
 function answer(scenario, run, value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 1600) return null;
  const view = snapshot(scenario, run);
  const rule = view?.stage.text;
  if (!rule) return null;
  let correct;
  if (rule.accept) correct = rule.accept.some(accepted => normalize(value) === normalize(accepted));
  else {
   const decimal = value.trim().replace(',', '.');
   if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(decimal)) return null;
   correct = Math.abs(Number(decimal) - view.values[rule.metric]) <= rule.tolerance;
  }
  const option = correct ? rule.success : rule.failure;
  return option ? transition(scenario, run, option, rule.metric?'numeric':'text') : null;
 }
 function alternatives(scenario, run, index) {
  const actual = run.history[index];
  if (!actual || actual.method==='numeric') return [];
  const prior = {...run,finished:false,history:run.history.slice(0,index),hints:actual.hints};
  const view = snapshot(scenario,prior);
  return options(scenario,view).filter(option=>option.id!==actual.option).map(option=>{
   const next=transition(scenario,prior,option.id,'choice');
   return snapshot(scenario,next).results.at(-1);
  });
 }
 function evidence(scenario, run) {
  if (!checkedRun(scenario, run)?.finished) return null;
  const assessed = snapshot(scenario, run).results.filter(result => result.score !== null);
  const score = assessed.length ? assessed.reduce((sum, step) => sum + step.score, 0) / assessed.length : null;
  const hint = assessed.some(step => step.hinted);
  const independent = !hint && score===1 && assessed.some(step => step.method==='numeric');
  return {activity: scenario.id, node: scenario.node, item: scenario.id, family: scenario.id, dimension: 'Anwendung', score, hint, independent, kind: 'reality', context: scenario.id, status: 'draft', difficulty:levels.indexOf(run.level)+1, evaluatedBy:independent?'scenario-calculation':'scenario-rules'};
 }
 return {version, levels, validateCatalog, problems, makeRun, snapshot, checkedRun, options, choose, answer, alternatives, evidence};
})();
if (typeof module !== 'undefined') module.exports = NovaReality;
