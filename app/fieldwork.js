'use strict';

const fieldTasks = [
 {node:'s1-feldbuch-depuis',item:'s1-feldbuch-depuis-q3'},
 {node:'s109-feldbuch-quadrat',item:'s109-feldbuch-quadrat-q2'},
 {node:'s62-feldbuch-rastermitte',item:'s62-feldbuch-rastermitte-q3'},
 {node:'s214-feldbuch-diagrammtext',item:'s214-feldbuch-diagrammtext-q4'}
];
const fieldStages = ['Begrüßung am Infostand','Auswertung der Probeflächen','Eintrag auf der Karte','Ergebnisse zugänglich machen'];

function fieldMissionEntry() {
 if (!fieldTasks.every(t => getItem(node(t.node),t.item) && !state.paused.includes(t.node))) return '';
 return '<section class="card"><h2>Mission · Das Feldbuch</h2>' +
  '<p>Die Garten-AG bereitet ihren Tag der offenen Tür vor. Hilf bei der französischen Begrüßung, rechne die Beobachtungen aus und mache die Ergebnisse für alle verständlich.</p>' +
  '<p>Vier Stationen mit Auswahl, Berechnung und einem eigenen Vorschlag.</p>' +
  button('Feldbuch öffnen','fieldMission','primary') + '</section>';
}
function startFieldMission() {
 if (!fieldTasks.every(t => getItem(node(t.node),t.item) && !state.paused.includes(t.node))) return;
 if (state.resume && !confirm('Die neue Mission ersetzt die aktuelle Fortsetzungsposition. Bereits gespeicherte Antworten bleiben erhalten. Fortfahren?')) return;
 msg('');
 start(fieldTasks[0].node,'field-mission',null,fieldTasks.slice());
}
function fieldContext(s) {
 return '<p class="eyebrow">Station ' + (s.index+1) + ' · ' + esc(fieldStages[s.index]) + '</p>';
}
function fieldSummary(s, top) {
 const correct = s.answers.filter(score=>score===1).length;
 return top + heading('Mission · Das Feldbuch','Feldbuch abgeschlossen',correct +
  ' von 3 automatisch bewertbaren Stationen richtig gelöst.') +
  '<section class="card"><p>Den freien Vorschlag für die Veröffentlichung kannst du mit der Musterlösung vergleichen.</p>' +
  button('Ergebnisse zugänglich machen','start','',fieldTasks[3].node) +
  button('Zurück zu NOVA PLAY','nav','primary','play') + '</section></div>';
}
function startReviewRound() {
 const active = nodes.filter(n=>!state.paused.includes(n.id));
 const tasks = E.reviewRound(state,active).flatMap(r=>{
  const q = getItem(node(r.node),r.item);
  return q ? [{node:r.node,item:q.id}] : [];
 });
 if (!tasks.length) {msg('Momentan ist keine Wiederholung startklar.');return}
 if (state.resume && !confirm('Die Wiederholungsrunde ersetzt die aktuelle Fortsetzungsposition. Bereits gespeicherte Antworten bleiben erhalten. Fortfahren?')) return;
 msg('');
 start(tasks[0].node,'review',null,tasks);
}
