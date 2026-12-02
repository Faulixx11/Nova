'use strict';

function startDiagnostic(subjectId, filters = {}) {
 const options = {limit: 5, ...filters};
 const task = E.nextDiagnostic(bySubject(subjectId), [], {...options, paused: state.paused});
 if (!task) {
  msg('Für diese Auswahl gibt es keine automatisch bewertbare Einstufungsaufgabe.');
  return;
 }
 msg('');
 start(task.node, 'diagnostic', null, [task]);
 session.diagnostic = {subject: subjectId, ...options, history: []};
 render();
}

function advanceDiagnostic(s, skipped) {
 const check = s.diagnostic;
 const current = s.tasks[s.index];
 check.history.push({...current, score: skipped ? null : s.result, skipped, hint: skipped ? false : !!s.hint});
 const next = E.nextDiagnostic(bySubject(check.subject), check.history, {...check, paused: state.paused});
 if (next) {
  s.tasks.push(next);
  s.index++;
  s.nid = next.node;
  s.stage = 'question';
 } else {
  s.stage = 'done';
 }
 s.answer = '';
 s.result = null;
 s.hint = false;
 s.helpLevel = 0;
 s.activePick = null;
 s.repair = false;
 render();
}

function diagnosticSummary(s, top) {
 const history = s.diagnostic.history;
 const assessed = history.filter(t => t.score !== null);
 const gap = assessed.find(t => t.score === 0 || t.hint);
 const uncertain = history.filter(t => t.skipped).length;
 const rows = history.map(t => {
  const n = node(t.node);
  const label = t.skipped ? 'Übersprungen' : t.score === null ? 'Bewertung offen' : t.score === 0 ? 'Noch üben' : t.hint ? 'Mit Hilfe gelöst' : 'Selbstständig gelöst';
  return '<li><strong>' + esc(n.title) + '</strong><br>' + esc(getItem(n,t.item).prompt) + '<br><small>' + label + '</small></li>';
 }).join('');
 const target = gap && node(gap.node);
 return top + heading('Freiwilliger Wissenscheck', 'Dein Einstieg in ' + subject(s.diagnostic.subject).title,
  assessed.length + ' Aufgaben bewertet · ' + uncertain + ' übersprungen. Weitere Themen bleiben offen.') +
  '<section class="card"><h2>Deine Stichprobe</h2><ul class="diagnostic-results">' + rows + '</ul></section>' +
  '<section class="card"><h2>Weiterlernen</h2>' +
  (target ? '<p>Hier war noch Hilfe oder ein neuer Lösungsweg nötig.</p>' + button(target.title, 'start', 'primary', target.id)
   : '<p>Erkunde weitere Themen und wähle dein nächstes Lernziel.</p>') +
  button('Zum Wissensgebiet', 'subject', '', s.diagnostic.subject) + '</section></div>';
}
