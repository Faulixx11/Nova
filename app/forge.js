/* FORGE runs use the same local profile and evidence stream as the other activities. */
const forgeTasksById = new Map(NovaForgeContent.map(task => [task.id,task]));
function forgeState() {
 const profile = knowledgeState();
 const saved = profile.forge;
 if (!saved || typeof saved!=='object' || Array.isArray(saved) || !saved.runs ||
     typeof saved.runs!=='object' || Array.isArray(saved.runs)) {
  profile.forge = {active:null,runs:{}};
 }
 return profile.forge;
}
let forgeFilter = '';
let draggingForgeTile = null;

function forgeSelect(id,label,options,selected='',disabled=false,extra='') {
 return '<label class="forge-select"><span>'+esc(label)+'</span><select id="'+esc(id)+'"'+extra+(disabled?' disabled':'')+
  '><option value="">Bitte wählen</option>'+Object.entries(options).map(([key,title]) =>
   '<option value="'+esc(key)+'"'+(selected===key?' selected':'')+'>'+esc(title)+'</option>').join('')+'</select></label>';
}

function forgeEditorButton(label,action,id='',disabled=false,extra='') {
 return '<button type="button" class="ghost" data-action="'+esc(action)+'" data-id="'+esc(id)+'"'+(disabled?' disabled':'')+extra+'>'+esc(label)+'</button>';
}

function forgeRelations(task,run) {
 if (!task.relations?.length) return '';
 const relations = Object.fromEntries(task.relations.map(id => [id,NovaForge.relationNames[id]]));
 return '<fieldset class="forge-builder"><legend>Beziehungen</legend>'+
  (run.draft.edges.length ? '<ul class="forge-edges">'+run.draft.edges.map(([from,type,to],index) =>
   '<li><span><strong>'+esc(task.tiles[from])+'</strong> <span class="forge-relation">'+esc(relations[type])+' →</span> <strong>'+esc(task.tiles[to])+'</strong></span>'+
   (run.checked?'':forgeEditorButton('Entfernen','forge-remove',index))+'</li>').join('')+'</ul>' : '<p class="muted">Dein Modell hat noch keine Verbindungen.</p>')+
  (run.checked?'':'<div class="forge-edge-input">'+forgeSelect('forge-from','Von',task.tiles)+forgeSelect('forge-relation','Beziehung',relations)+forgeSelect('forge-to','Nach',task.tiles)+
   button('Verbinden','forge-add','')+'</div>')+'</fieldset>';
}

function forgeSequence(task,run) {
 if (!task.sequence?.length) return '';
 return '<fieldset class="forge-builder"><legend>'+ (task.type==='language'?'Satz zusammenbauen':'Reihenfolge')+'</legend>'+
  '<ol class="forge-tiles forge-sequence"'+(run.checked?'':' data-forge-drop="" aria-label="Deine Reihenfolge"')+'>'+
  run.draft.order.map((id,index) => '<li'+(run.checked?'':' draggable="true" data-forge-tile="'+esc(id)+'" data-forge-drop="'+esc(id)+'"')+'>'+esc(task.tiles[id])+
   (run.checked?'':'<span class="forge-reposition">'+
    forgeEditorButton('←','forge-left',id,index===0,' aria-label="'+esc(task.tiles[id])+' nach vorne"')+
    forgeEditorButton('→','forge-right',id,index===run.draft.order.length-1,' aria-label="'+esc(task.tiles[id])+' nach hinten"')+'</span>')+'</li>').join('')+
  '</ol>'+
  (!run.draft.order.length ? '<p class="muted">Wähle die Bausteine nacheinander oder ziehe sie in die Reihenfolge.</p>' : '')+
  (run.checked?'':'<div class="forge-tiles" aria-label="Verfügbare Bausteine">'+task.sequence.map(id =>
   forgeEditorButton(task.tiles[id],'forge-append',id,run.draft.order.includes(id),' draggable="true" data-forge-tile="'+esc(id)+'"')).join('')+'</div>'+
   forgeEditorButton('Letzten Baustein entfernen','forge-pop','',!run.draft.order.length))+'</fieldset>';
}

function forgeAssignments(task,run) {
 const groups = task.groupTiles?.map(id =>
  forgeSelect('forge-group-'+id,task.tiles[id],task.groupLabels,run.draft.groups[id],run.checked,' data-forge-group="'+esc(id)+'"')).join('');
 const facts = Object.entries(task.fields ?? {}).map(([id,field]) =>
  forgeSelect('forge-fact-'+id,field.label,field.options,run.draft.facts[id],run.checked,' data-forge-fact="'+esc(id)+'"')).join('');
 return (groups?'<fieldset class="forge-builder"><legend>Bausteine zuordnen</legend><div class="forge-assignments">'+groups+'</div></fieldset>':'')+
  (facts?'<fieldset class="forge-builder"><legend>Fachliche Eigenschaften</legend><div class="forge-assignments">'+facts+'</div></fieldset>':'');
}

function forgeFeedback(task,run,result) {
 const labels = {edges:'Beziehungen',order:'Positionen',groups:'Zuordnungen',facts:'Eigenschaften'};
 return '<section class="feedback" aria-label="Auswertung">'+
  '<h2 tabindex="-1" id="forge-result">'+(result.correct?'Konstruktion stimmt':result.complete?'Konstruktion teilweise passend':'Konstruktion noch offen')+'</h2>'+
  '<ul>'+Object.entries(result.measures).filter(([,measure]) => measure[1]).map(([category,[covered,required,extras]]) =>
   '<li>'+covered+' von '+required+' '+labels[category]+' stimmen.'+(extras?' '+extras+' weitere Verbindung(en) passen nicht zur Aufgabenregel.':'')+'</li>').join('')+'</ul>'+
  (result.forbidden.length?'<p>Mindestens eine Verbindung widerspricht der Aufgabenregel.</p>':'')+
  '<p>'+esc(result.complete?task.explanation:'Du kannst die Konstruktion nach dieser Zwischenprüfung ergänzen.')+'</p>'+
  (result.complete?'<details'+(run.reflection?' open':'')+'><summary>Reflexionsfrage zur Selbstkontrolle</summary><p>'+esc(task.reflection)+'</p>'+
   '<label for="forge-reflection">Deine private Reflexion</label><textarea id="forge-reflection" rows="3" maxlength="1000">'+esc(run.reflection)+'</textarea></details>':'')+
  (result.correct && run.assisted?'<small>Dieser Versuch wurde mit Hilfestellung gelöst.</small>':'')+'</section>';
}

function forgeView(id) {
 const store = forgeState();
 const task = forgeTasksById.get(id ?? store.active);
 if (!task || !node(task.node)) {
  return heading('FORGE','Werkstätten','Baue Modelle, rekonstruiere Abläufe und prüfe deine Lösung.')+
   '<label class="forge-select forge-filter"><span>Werkstatttyp</span><select id="forge-filter"><option value="">Alle Werkstätten</option>'+
   Object.entries(NovaForge.types).map(([key,title]) => '<option value="'+key+'"'+(key===forgeFilter?' selected':'')+'>'+esc(title)+'</option>').join('')+'</select></label>'+
   '<div class="grid two">'+NovaForgeContent.filter(item => (!forgeFilter || item.type===forgeFilter) && node(item.node)).map(item =>
    '<section class="card"><small>'+esc(NovaForge.types[item.type])+' · '+item.minutes+' Min.</small><h2>'+esc(item.title)+'</h2><p>'+
     esc(item.context)+'</p>'+button(store.runs[item.id]?'Fortsetzen':'Öffnen','forge-start','',item.id)+'</section>').join('')+'</div>';
 }
 const run = NovaForge.restore(task,store.runs[task.id]);
 const result = run.checked ? NovaForge.assess(task,run.draft) : null;
 return '<div class="forge-workshop">'+button('‹ Alle Werkstätten','forge-catalog','ghost')+
  heading('FORGE · '+NovaForge.types[task.type],task.title,task.context)+
  '<section class="card"><h2>Deine Aufgabe</h2><p>'+esc(task.prompt)+'</p>'+
  forgeSequence(task,run)+forgeAssignments(task,run)+forgeRelations(task,run)+
  (run.hint?'<div class="callout"><strong>Hinweis</strong><p>'+esc(task.hint)+'</p></div>':'')+
  (result?forgeFeedback(task,run,result)+activityCaseButton(run.eventId):'')+
  '<div class="actions">'+(run.checked ?
   ((result.correct?'':button('Weiter bearbeiten','forge-continue','primary'))+
    (button('Zur Lernreise','kos-route',result.correct?'primary':'ghost'))+
    (result.correct&&task.reality?button('In Simulation anwenden','reality-start','',task.reality):'')+
    button('Neu konstruieren','forge-restart','ghost')+
    (state.knowledgeOS?.cases[run.eventId]?.hypotheses.length?button('Fehler genauer prüfen','kos-debug','ghost',run.eventId):'')) :
   button('Konstruktion prüfen','forge-check','primary')+
   forgeEditorButton('Hinweis','forge-hint','',run.hint)+
   forgeEditorButton('Rückgängig','forge-undo','',!run.past.length)+
   forgeEditorButton('Wiederholen','forge-redo','',!run.future.length))+'</div>'+
  '<details><summary>Fachlicher Bezug und Bewertung</summary><p>Die Struktur wird anhand fachlicher Regeln geprüft. Vorschläge in freier Sprache bleiben Selbstkontrolle. Diese redaktionelle Aufgabe ist automatisch strukturgeprüft.</p>'+
  button('Lernmodul öffnen','start','',task.node)+'</details></section></div>';
}

function forgeAction(action,id) {
 if (!action.startsWith('forge-')) return false;
 const store = forgeState();
 if (action==='forge-start'||action==='forge-catalog') {
  if (action==='forge-start' && !forgeTasksById.has(id)) return true;
  store.active = action==='forge-start'?id:null;
  const task = forgeTasksById.get(store.active);
  if (task && state.attempts.some(a => a.activity===task.id && a.version===node(task.node)?.version &&
      a.score===1 && a.weight>=.99 && !a.hint)) completeKnowledgeStep(task.id);
  persist();
  msg('');
  nav('forge');
  document.querySelector('#app h1')?.setAttribute('tabindex','-1');
  document.querySelector('#app h1')?.focus();
  return true;
 }
 const task = forgeTasksById.get(store.active);
 if (!task || page!=='forge') return true;
 const run = NovaForge.restore(task,store.runs[task.id]);
 const command = action.slice(6);
 if (command==='restart') {
  store.runs[task.id] = {...NovaForge.initial(task),assisted:run.checked||run.assisted,reflection:run.reflection??''};
  persist();
  render();
  document.querySelector('#app h1')?.setAttribute('tabindex','-1');
  document.querySelector('#app h1')?.focus();
  return true;
 }
 if (command==='check') {
  if (run.checked) return true;
  const result = NovaForge.assess(task,run.draft);
  if (!result) {msg('Setze mindestens einen Baustein, um deine Konstruktion zu prüfen.');return true;}
  const eventId = globalThis.crypto?.randomUUID?.() ?? 'forge-'+Date.now()+'-'+Math.random().toString(36).slice(2);
  store.runs[task.id] = {...run,checked:true,eventId};
  recordKnowledge({
   activity:task.id,node:task.node,item:task.id,family:task.id,
   dimension:task.dimension ?? (task.type==='concept'?'Verständnis':'Anwendung'),
   score:result.score,hint:run.assisted,kind:'forge',context:task.id,
   independent:task.type!=='concept',quality:result.complete?'rule-checked':'self-check',
   difficulty:task.difficulty ?? 2,uncertainty:result.complete?0:1
  },eventId);
  storeActivityCase(NovaDebugger.forgeCase(task,store.runs[task.id],result,NovaDebuggerContent,{minutes:state.knowledgeOS?.route?.minutes||state.minutes}));
  if (result.correct) completeKnowledgeStep(task.id);
  persist();
  msg('');
  render();
  $('forge-result')?.focus();
  return true;
 }
 let arg = command==='add' ? ['forge-from','forge-relation','forge-to'].map(key => $(key)?.value ?? '') : command==='remove'?Number(id):id;
 const isMove = command==='left'||command==='right';
 if (isMove) {
  const index = run.draft.order.indexOf(id);
  if (index<0 || (command==='left'&&index===0) || (command==='right'&&index===run.draft.order.length-1)) return true;
  const target = run.draft.order[index+(command==='left'?-1:2)]??null;
  arg = [id,target];
 }
 const next = NovaForge.edit(task,run,isMove?'place':command,arg);
 if (next===run) {
  if (command==='add') msg('Wähle zwei verschiedene Bausteine und eine Beziehungsart. Jede Verbindung ist einmal möglich.');
  return true;
 }
 store.runs[task.id] = next;
 persist();
 msg('');
 render();
 const controls = [...document.querySelectorAll('.forge-workshop button:not(:disabled)')];
 const focus = controls.find(b => b.dataset.action===action&&b.dataset.id===String(id)) ??
  controls.find(b => b.dataset.action===action) ?? controls.find(b => b.dataset.action==='forge-check');
 if (command==='add') $('forge-from')?.focus();
 else focus?.focus();
 return true;
}

document.addEventListener('dragstart',event => {
 const tile = event.target.closest('[data-forge-tile]');
 if (!tile || page!=='forge'||tile.disabled) return;
 draggingForgeTile = {activity:forgeState().active,tile:tile.dataset.forgeTile};
 event.dataTransfer.setData('text/plain',draggingForgeTile.tile);
 event.dataTransfer.effectAllowed = 'move';
});
document.addEventListener('dragover',event => {
 if (draggingForgeTile&&event.target.closest('[data-forge-drop]')) event.preventDefault();
});
document.addEventListener('dragend',() => {draggingForgeTile=null;});
document.addEventListener('drop',event => {
 const destination = event.target.closest('[data-forge-drop]');
 if (page!=='forge'||!draggingForgeTile||!destination) return;
 event.preventDefault();
 const store = forgeState();
 const task = forgeTasksById.get(store.active);
 if (task?.id!==draggingForgeTile.activity) return;
 const run = NovaForge.restore(task,store.runs[task.id]);
 const next = NovaForge.edit(task,run,'place',[draggingForgeTile.tile,destination.dataset.forgeDrop||null]);
 draggingForgeTile = null;
 if (next===run) return;
 store.runs[task.id] = next;
 persist();
 render();
});

document.addEventListener('input',event => {
 if (page!=='forge'||event.target.id!=='forge-reflection') return;
 const store = forgeState();
 const run = store.runs[store.active];
 if (!run?.checked) return;
 run.reflection = event.target.value.slice(0,1000);
 persist();
});

document.addEventListener('change',event => {
 const input = event.target;
 if (page!=='forge') return;
 if (input.id==='forge-filter') {
  forgeFilter = input.value;
  render();
  $('forge-filter')?.focus();
  return;
 }
 const kind = input.dataset.forgeGroup ? 'groups' : input.dataset.forgeFact ? 'facts' : null;
 if (!kind) return;
 const store = forgeState();
 const task = forgeTasksById.get(store.active);
 if (!task) return;
 const run = NovaForge.restore(task,store.runs[task.id]);
 store.runs[task.id] = NovaForge.edit(task,run,kind,[input.dataset.forgeGroup ?? input.dataset.forgeFact,input.value]);
 persist();
 const previousFocus = input.id;
 render();
 $(previousFocus)?.focus();
});
