'use strict';

const assert = require('node:assert/strict');
const Engine = require('../engine/core.js');
const Genesis = require('../engine/genesis.js');
const { readAtlas } = require('./import-batch.cjs');

const now = Date.parse('2026-12-02T10:00:00Z');
const previous = now - 86_400_000;
const question = (id, dimension = 'Abruf', type = 'number') => ({
 id, family: id + '-family', dimension, type, answers: ['4'], prompt: 'Teste diese Fähigkeit.'
});
const atlasNode = (id, subject, prerequisites = [], items = [
 question(id + '-r'), question(id + '-a', 'Anwendung'), question(id + '-t', 'Transfer'),
 question(id + '-o', 'Erklärung', 'open')
]) => ({ id, version: 1, title: id, goal: id, subject, prerequisites, items, minutes: 9, status: 'draft' });
const foundation = atlasNode('basis', 1);
const target = atlasNode('ziel', 2, ['basis']);
const extra = atlasNode('weiteres-ziel', 3);
const available = [foundation, target, extra];
const goal = { id: 'test', title: 'Testziel', targets: [target.id] };
const base = { nodes: available, goal, now, minutes: 20 };

const initial = Genesis.compile(base);
assert.deepEqual(initial.subjects, [1, 2]);
assert.deepEqual(initial.gaps, []);
assert.ok(initial.steps.findIndex(step => step.node === foundation.id) < initial.steps.findIndex(step => step.node === target.id));
assert.ok(initial.steps.every(step => step.title && step.reason && step.quality === 'draft'));
assert.equal(initial.estimatedMinutes, initial.session.reduce((sum, step) => sum + step.minutes, 0));
const tiny = Genesis.compile({ ...base, minutes: 3 });
assert.ok(tiny.session.every(step => step.node !== target.id), 'A dependent topic must wait when its foundation does not fit.');
for (const minutes of [5, 10, 15, 20, 30, 45, 37]) {
 const plan = Genesis.compile({ ...base, minutes });
 assert.ok(plan.estimatedMinutes <= minutes);
 assert.equal(plan.minutes, minutes);
}
const missing = Genesis.compile({ ...base, nodes: [atlasNode('ziel', 2, ['missing']), extra], goal: { ...goal, targets: ['ziel', 'weiteres-ziel'] } });
assert.ok(missing.gaps.some(gap => gap.code === 'missing-node' && gap.node === 'missing'));
assert.ok(missing.gaps.some(gap => gap.code === 'blocked' && gap.node === target.id));
assert.deepEqual([...new Set(missing.steps.map(step => step.node))], [extra.id]);
const cycle = Genesis.compile({ ...base, nodes: [target, atlasNode('basis', 1, ['ziel'])] });
assert.ok(cycle.gaps.some(gap => gap.code === 'cycle'));
assert.equal(cycle.steps.length, 0);
const missingActivity = Genesis.compile({ ...base, nodes: [target, atlasNode('basis', 1, [], [])] });
assert.ok(missingActivity.gaps.some(gap => gap.code === 'missing-activity'));
assert.equal(missingActivity.steps.length, 0);
const paused = Genesis.compile({ ...base, state: { ...Engine.initial(), paused: [foundation.id] } });
assert.ok(paused.gaps.some(gap => gap.code === 'paused'));
assert.equal(paused.steps.length, 0);

let state = Engine.initial();
state = Engine.record(state, foundation, foundation.items[0], '4', false, previous, 'correct-a');
state = Engine.record(state, foundation, foundation.items[1], '4', false, previous, 'correct-b');
const experienced = Genesis.replan(initial, { ...base, state });
assert.ok(experienced.known.includes(foundation.id));
assert.ok(experienced.steps.every(step => step.node !== foundation.id || step.kind === 'review'));
assert.match(experienced.changes.reasons[0], /Nachweise/);

const lowEvidence = { ...Engine.initial(), seen: { [foundation.id]: new Date(now).toISOString() } };
assert.ok(!Genesis.compile({ ...base, state: lowEvidence }).known.includes(foundation.id));
let repeated = Engine.initial();
const multipleChoice = { ...question('repeat-choice', 'Verständnis', 'choice'), options: ['3', '4'] };
for (let i = 0; i < 10; i++) {
 repeated = Engine.record(repeated, foundation, multipleChoice, '4', false, previous + i, 'choice-' + i);
}
assert.ok(!Genesis.compile({ ...base, state: repeated }).known.includes(foundation.id));

const activities = [
 { id: 'forge-1', node: target.id, kind: 'forge', title: 'Modell konstruieren', minutes: 4 },
 { id: 'reality-1', node: target.id, kind: 'reality', title: 'Modell ausprobieren', minutes: 5 },
 { id: 'error-1', node: target.id, kind: 'debugger', title: 'Fehler untersuchen', minutes: 2 },
 { id: 'echo-1', node: target.id, kind: 'echo', title: 'Verzögerte Anwendung', minutes: 2, due: now - 5000 },
 { id: 'echo-2', node: target.id, kind: 'echo', title: 'Spätere Anwendung', minutes: 2, due: now + 5000 }
];
const variants = Object.keys(Genesis.variants).map(variant => Genesis.compile({ ...base, variant, activities }));
assert.equal(new Set(variants.map(plan => plan.steps.map(step => step.id).join(' '))).size, 5);
assert.ok(variants.find(plan => plan.variant === 'PRACTICAL').steps.some(step => step.kind === 'reality'));
assert.ok(variants.find(plan => plan.variant === 'DEEP_DIVE').steps.some(step => step.phase === 'reflect'));
assert.ok(variants.find(plan => plan.variant === 'EXAM').steps.some(step => step.phase === 'diagnostic'));
assert.ok(variants.every(plan => plan.steps.some(step => step.id === 'echo-1') && !plan.steps.some(step => step.id === 'echo-2')));

state = Engine.record(state, target, target.items[1], '6', false, now - 30_000, 'incorrect-c');
const withCase = Genesis.replan(initial, { ...base, state, activities, locked: initial.steps[0] });
assert.equal(withCase.session[0].id, initial.steps[0].id);
assert.equal(withCase.session[0].locked, true);
assert.ok(withCase.steps.some(step => step.kind === 'debugger'));
assert.ok(withCase.changes.added.includes('error-1'));
const afterReload = JSON.parse(JSON.stringify({ state, goal, completed: [initial.steps[0].id] }));
const resumed = Genesis.compile({ ...base, ...afterReload, activities });
assert.ok(resumed.steps.every(step => step.id !== initial.steps[0].id));
const whenDue = Genesis.compile({ ...base, state, activities, now: now + 600_000 });
assert.ok(whenDue.steps.some(step => step.kind === 'review'));
assert.ok(whenDue.steps.some(step => step.id === 'echo-2'));

const { catalog, data } = readAtlas();
const index = Genesis.createIndex(data.nodes, catalog.subjects);
assert.ok(Genesis.templates.length >= 100);
assert.equal(new Set(Genesis.templates.map(template => template.id)).size, Genesis.templates.length);
for (const template of Genesis.templates) {
 const plan = Genesis.compile({ index, goal: template.id, now });
 assert.ok(plan.session.length, template.id);
 assert.deepEqual(plan.gaps, [], template.id);
 assert.ok(template.targets.every(id => plan.steps.some(step => step.node === id)), template.id);
}
assert.deepEqual(Genesis.compile({ index, goal: 'Ich möchte die Weltwirtschaft verstehen', now }).subjects, [11, 71]);
assert.equal(Genesis.compile({ index, goal: 'Ich möchte Französisch im Alltag sprechen können', now }).goal.id, 'franzoesisch-alltag');
const partial = Genesis.compile({ index, goal: 'Astronomie und Quanten-Tischtennis ohne Schwerkraft' });
assert.ok(partial.goal.targets.length);
assert.equal(partial.gaps.filter(gap => gap.code === 'unmatched').length, 1);
const unknown = Genesis.compile({ index, goal: 'Quanten-Tischtennis ohne Schwerkraft' });
assert.equal(unknown.steps.length, 0);
assert.equal(unknown.gaps[0].code, 'unmatched');

console.log('GENESIS: 102 reale Zielvorlagen, Voraussetzungen, Adaption, Varianten, Zeitbudget und Wiederaufnahme geprüft.');

const scaleNodes = Array.from({ length: 22500 }, (_, i) =>
 atlasNode('chain-' + i, 1, i ? ['chain-' + (i - 1)] : [], [
  question('chain-' + i + '-r'), question('chain-' + i + '-a', 'Anwendung')
 ]));
const scalePlan = Genesis.compile({
 index: Genesis.createIndex(scaleNodes), goal: { targets: ['chain-22499'] },
 now, minutes: 45, variant: 'EXPRESS'
});
assert.equal(scalePlan.steps.length, 22500);
assert.equal(scalePlan.steps[0].node, 'chain-0');
assert.equal(scalePlan.steps.at(-1).node, 'chain-22499');
assert.equal(scalePlan.session.length, 9);
assert.deepEqual(scalePlan.gaps, []);
console.log('GENESIS: 22.500 synthetische Knoten in langer Voraussetzungskette ohne Stapelüberlauf geprüft.');
