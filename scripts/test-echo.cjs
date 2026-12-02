'use strict';

const assert = require('node:assert/strict');
const Engine = require('../engine/core.js');
const Echo = require('../engine/echo.js');
const content = require('../atlas/echo-content.js');
const { readAtlas } = require('./import-batch.cjs');
const nodes = readAtlas().data.nodes;
const byId = new Map(nodes.map(node => [node.id, node]));
const percent = byId.get('s11-n1');
const energy = content.activities.find(activity => activity.id === 'echo-percent-energy');
const french = content.activities.find(activity => activity.id === 'echo-french-ticket');
const day = 86400000;
const origin = Date.parse('2026-03-01T10:00:00Z');
const at = value => new Date(value).toISOString();
const plan = (state, now, options = {}) => Echo.plan({ engine: Engine, state, nodes, content, now, ...options });
const echoEntries = entries => entries.filter(item => item.kind === 'echo');
const proof = (state, step, when, score = 1, hint = false) => Engine.recordEvent(state, byId.get(step.node), {
  id: 'check-' + when, item: step.id, family: step.family, dimension: step.dimension, score, hint, at: at(when),
  activity: step.id, kind: 'echo', context: step.context, independent: step.independent
});

assert.deepEqual(Echo.validate(content, nodes), []);
assert.ok(content.links.length >= 100);
assert.ok(content.activities.length >= 50);
assert.ok(content.links.every(link => byId.get(link.from).subject !== byId.get(link.to).subject));
assert.ok(Echo.related(content, percent.id).some(link => link.id === 'percent-capacity'));
assert.ok(Echo.validate({ ...content, links: [content.links[0], content.links[0], ...content.links.slice(1)] }, nodes).length);
assert.ok(Echo.validate({ ...content, links: [{ ...content.links[0], to: 'missing' }, ...content.links.slice(1)] }, nodes).length);
assert.ok(Echo.validate({ ...content, links: [{ ...content.links[0], type: 'Analogie' }, ...content.links.slice(1)] }, nodes).length);

const expected = new Map(Object.entries({
  'percent-energy': '540', 'percent-passengers': '1200', 'percent-savings-model': '270', 'percent-labor': '7.7',
  'percent-workbench': '75', 'purchasing-power': '87.5', 'percent-population': '780',
  'scale-footpath': '1.5', 'traffic-density': '30', 'scale-park': '6000', 'pipe-section': '5',
  'fixed-cost': '16', 'market-clearing': '8', 'library-budget': '11', 'velocity-sign': '-2',
  'waiting-expectation': '6', 'shopping-median': '11', 'sensor-median': '9', 'weighted-isotopes': '20.2',
  'weighted-classes': '32', 'precision-gallery': '40', 'annual-flood-model': '19', 'archaeology-weight': '30',
  'diversification-model': '10', 'pixel-width': '30', 'safety-margin-model': '1.49', 'battery-energy-model': '0.36',
  'wind-farm': '37.5', 'carbon-stock': '728', 'wetland-energy': '600', 'migration-balance': '9155',
  'urban-sector': '1400', 'archive-midpoint': '8', 'log-bitfield': '22', 'club-critical-path': '7',
  'exhibition-slack': '3', 'access-gap': '30', 'rare-classes': '94', 'signup-lift': '25',
  'room-opportunity': '20', 'workshop-scarcity': '4', 'randomized-landing': 'zufällige Zuweisung',
  'causality-archive': 'gemeinsame Ursache', 'coins-context': 'Fundzusammenhang', 'letter-warrant': 'Warrant',
  'townhall-strawman': 'Strohmann', 'archive-deduction': 'deduktive Gültigkeit', 'monitoring-pledge': 'Monitoring',
  'queue-shuttle': '5', 'library-error-budget': '1', 'image-measure': '3', 'clinic-access': '36',
  'french-ticket': 'Pourrais-je avoir un billet', 'print-context': 'die Auflage'
}));
const fs=require('node:fs');
const checksFile=require('node:path').join(__dirname,'../atlas/knowledge-import-checks.json');
const importedChecks=fs.existsSync(checksFile)?JSON.parse(fs.readFileSync(checksFile,'utf8')).transfers:{};
for(const [id,answer] of Object.entries(importedChecks)){
 assert.ok(id.startsWith('echo-')&&!expected.has(id.slice(5)),id);
 expected.set(id.slice(5),answer);
}
assert.equal(content.activities.length, expected.size);
for (const activity of content.activities) {
  const oracle = expected.get(activity.id.slice(5));
  assert.equal(Echo.grade(Engine, activity, oracle), 1, activity.id);
  if (activity.type === 'number') assert.equal(Echo.grade(Engine, activity, String(Number(oracle) + 1)), 0, activity.id);
  else assert.equal(Echo.grade(Engine, activity, 'Unbekannte Formulierung'), null, activity.id);
}
assert.equal(Echo.grade(Engine, energy, '540 kWh'), null);
assert.equal(Echo.grade(Engine, { ...energy, answer: '7,7' }, '7.7'), 1);
assert.equal(Echo.grade(Engine, french, "J'aimerais un billet"), 1);
assert.equal(Echo.grade(Engine, french, 'Pourrais-je avoir un billet ? '), 1);

let state = Engine.initial();
assert.equal(echoEntries(plan(state, origin).future).length, 0);
const firstItem = percent.items[0];
assert.equal(Engine.grade(firstItem, '30'), 1);
state = Engine.record(state, percent, firstItem, '30', false, origin, 'original');
assert.equal(echoEntries(plan(state, origin).future)[0].due, at(origin + 7 * day));
assert.equal(echoEntries(plan(state, origin + 6 * day).queue).length, 0);
assert.ok(plan(state, origin + 4 * day).queue.some(item => item.kind === 'review' && item.item === firstItem.id));
const morePractice = Engine.record(state, percent, percent.items[1], '100', false, origin + day, 'more-practice');
// Repeating other material does not reset a scheduled transfer if that attempt was successful.
assert.equal(morePractice.attempts.at(-1).score, 1);
assert.equal(echoEntries(plan(morePractice, origin + day).future)[0].due, at(origin + 7 * day));

const elapsed = origin + 7 * day;
const transfer = echoEntries(plan(state, elapsed).queue)[0];
assert.equal(transfer.id, energy.id);
assert.equal(transfer.independent, true);
assert.equal(transfer.dimension, 'Transfer');
assert.equal(transfer.lastIndependentApplication, at(origin));
assert.equal(plan(state, elapsed, { minutes: 1 }).session.some(item => item.kind === 'echo'), false);
assert.equal(echoEntries(plan(state, elapsed, { preferred: ['echo-percent-passengers'] }).queue)[0].id, 'echo-percent-passengers');
assert.equal(echoEntries(plan(state, elapsed, { onlyActivities: ['echo-percent-labor'] }).queue)[0].id, 'echo-percent-labor');
assert.equal(echoEntries(plan(state, elapsed, { goalNodes: ['s71-k09-z10-unemployment-lesson'] }).queue)[0].id, 'echo-percent-labor');
assert.equal(echoEntries(plan({ ...state, paused: [percent.id] }, elapsed).queue).length, 0);
assert.equal(echoEntries(plan({ ...state, paused: [transfer.transferTarget] }, elapsed).queue).some(item => item.id === transfer.id), false);
assert.equal(echoEntries(plan(state, origin + 40 * day).queue)[0].returnAfterBreak, true);
assert.deepEqual(plan({ ...state, attempts: [...state.attempts, ...state.attempts] }, elapsed).queue, plan(state, elapsed).queue);

const unknown = proof(state, transfer, elapsed, null);
assert.equal(echoEntries(plan(unknown, elapsed, { onlyActivities: [energy.id] }).queue)[0].independent, false);
assert.equal(Engine.evidence(unknown, percent).Transfer.count, 0);
const recorded = proof(state, transfer, elapsed);
assert.equal(recorded.attempts.at(-1).delayed, true);
assert.equal(recorded.attempts.at(-1).weight, 1);
assert.equal(Engine.evidence(recorded, percent).Transfer.independent, 1);
assert.equal(proof(recorded, transfer, elapsed), recorded);
const alternation = echoEntries(plan(recorded, elapsed).future)[0];
assert.notEqual(alternation.id, transfer.id);
assert.equal(alternation.spacedContexts, 1);
assert.equal(alternation.due, at(elapsed + 14 * day));
const revisit = echoEntries(plan(recorded, elapsed, { onlyActivities: [energy.id] }).future)[0];
assert.equal(revisit.independent, false);
assert.equal(revisit.dimension, 'Anwendung');
const recordedTwice = proof(recorded, alternation, elapsed + 14 * day);
const later = echoEntries(plan(recordedTwice, elapsed + 14 * day).future)[0];
assert.equal(later.spacedContexts, 2);
assert.equal(later.due, at(elapsed + 44 * day));

const repair = Engine.recordEvent(Engine.initial(), percent, {
  id: 'repair-proof', item: 'base-check', family: 'base-repair', dimension: 'Anwendung', kind: 'repair',
  profile: 'percent-changing-base', context: 'prozentuale Preisänderung', independent: true, score: 1, at: at(origin)
});
assert.equal(echoEntries(plan(repair, origin).future)[0].due, at(origin + day));
let repairStep = echoEntries(plan(repair, origin + day).queue)[0];
assert.equal(repairStep.verifyRepair, true);
assert.equal(repairStep.id, 'echo-percent-energy');
const hintedVerification = proof(repair, repairStep, origin + day, 1, true);
repairStep = echoEntries(plan(hintedVerification, origin + 2 * day).queue)[0];
assert.equal(repairStep.id, 'echo-percent-passengers');
assert.equal(repairStep.verifyRepair, true);
const repaired = proof(hintedVerification, repairStep, origin + 2 * day);
assert.equal(echoEntries(plan(repaired, origin + 2 * day).future)[0].verifyRepair, false);
const failed = proof(recorded, alternation, elapsed + 14 * day, 0);
assert.equal(echoEntries(plan(failed, elapsed + 14 * day).future)[0].due, at(elapsed + 15 * day));
assert.equal(Engine.evidence(failed, percent).Transfer.independent, 1);

const vocabularyNode = nodes.find(node => node.flashcards?.some(card => card.vocabulary));
const card = vocabularyNode.flashcards.find(card => card.vocabulary);
const cards = Engine.gradeFlashcard(Engine.initial(), vocabularyNode, card.id, true, origin);
const cardEntry = plan(cards, origin).future.find(item => item.kind === 'flashcard');
assert.equal(cardEntry.knowledge, 'Vokabular');
assert.equal(cardEntry.title, card.front);
assert.equal(cardEntry.estimate, 1);
assert.equal(plan(cards, Date.parse(cardEntry.due)).queue[0].item, card.id);
assert.equal(plan(cards, origin, { includeCards: false }).future.length, 0);

const legacy = { ...state, attempts: state.attempts.map(({ kind, context, activity, eventVersion, ...rest }) => rest) };
assert.equal(Engine.validBackup(legacy), true);
assert.equal(echoEntries(plan(legacy, elapsed).queue)[0].id, transfer.id);
assert.equal(echoEntries(plan({ ...legacy, attempts: [{ ...legacy.attempts[0], version: percent.version + 1 }] }, elapsed).queue).length, 0);

console.log(`ECHO: ${content.activities.length} geprüfte Antworten, ${content.links.length} gültige Beziehungen, FSRS, Transferplanung und Reparaturprüfung.`);
