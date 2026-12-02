/* REALITY uses the existing profile, routing, and learning evidence pipeline. */
const realityLookup = new Map(NovaRealityContent.scenarios.map(scenario => [scenario.id, scenario]));
const realityLevelLabels = {guided:'Einstieg', standard:'Standard', challenge:'Anspruchsvoll'};
const realityNumber = new Intl.NumberFormat('de-DE',{maximumFractionDigits:4});

function realityActivities() {
 return NovaRealityContent.scenarios.map(({id,node,minutes,title,goal,world}) => ({
  id,node,minutes,title,goal,kind:'reality',context:id,world
 }));
}

function realityStore() {
 const store = knowledgeState();
 if(store.reality?.version!==1||!store.reality.runs||typeof store.reality.runs!=='object'||Array.isArray(store.reality.runs)){
  store.reality={version:1,selected:null,runs:{}};
 }
 return store.reality;
}

function realityCurrent(id) {
 const store = state.knowledgeOS?.reality;
 const scenario = realityLookup.get(id || store?.selected);
 return {scenario, run:scenario && NovaReality.checkedRun(scenario,store?.runs?.[scenario.id])};
}

function realityShelf() {
 const rows = Object.entries(NovaRealityContent.worlds).map(([id,[title, intro]]) =>
  `<section class="card"><h2>${esc(title)}</h2><p>${esc(intro)}</p>${NovaRealityContent.scenarios.filter(scenario => scenario.world === id).map(scenario => {
   const {run} = realityCurrent(scenario.id);
   return `<div class="line"><h3>${esc(scenario.title)}</h3><p>${esc(scenario.goal)}</p>${button(run?.finished?'Auswertung öffnen':run?'Fortsetzen':'Starten','reality-start','',scenario.id)}</div>`;
  }).join('')}</section>`).join('');
 return heading('NOVA REALITY','Simulationswelten','Erkunde Zusammenhänge, indem du in einem Modell handelst und seine Folgen überprüfst.') + '<div class="grid">' + rows + '</div>';
}

function realitySources(scenario) {
 return scenario.sources.map(text => {
  const match = text.match(/^(.*?) · (https:\/\/[^\s]+)$/);
  return match ? `<li><a href="${esc(match[2])}" target="_blank" rel="noopener noreferrer">${esc(match[1])}</a></li>` : `<li>${esc(text)}</li>`;
 }).join('');
}

function realityModel(scenario, view, run) {
 const fields = {...scenario.variables,...scenario.derived};
 const labels = Object.entries(fields).filter(([id]) => !scenario.hidden?.includes(id) || view.stage.terminal && !scenario.keepHidden?.includes(id));
 const starting = NovaReality.snapshot(scenario,{...run,history:[]}).values;
 const grid = labels.map(([id,field]) => {
  const change = view.values[id] - starting[id];
  const desc = Math.abs(change)>.00001 ? (change>0?'+':'')+realityNumber.format(change)+' seit Start' : '';
  return metric(field.label,realityNumber.format(view.values[id]),desc);
 }).join('');
 return `<section aria-label="Modellzustand" class="grid">${grid}</section><details class="card"><summary>Modellannahmen und Quellen</summary><p>${esc(scenario.model)}</p><ul>${realitySources(scenario)}</ul><small>Seed ${run.seed}</small></details>`;
}

function realityQuietFocus() {
 $('reality-stage')?.focus({preventScroll:true});
}

function realityCompare(scenario,run,actual,index) {
 const alternatives=NovaReality.alternatives(scenario,run,index);
 if(!alternatives.length)return '';
 const metrics={...scenario.variables,...scenario.derived};
 const items=alternatives.map(result=>{
  const changes=Object.entries(metrics).filter(([id])=>!scenario.hidden?.includes(id)&&Math.abs(result.values[id]-actual.values[id])>.00001);
  const text=changes.length?changes.map(([id,{label}])=>label+' '+realityNumber.format(actual.values[id])+' → '+realityNumber.format(result.values[id])).join(' · '):'Gleiche sichtbare Modellwerte an dieser Station.';
  return `<li><strong>${esc(result.label)}</strong><p>${esc(text)}</p><p>${esc(result.feedback)}</p>${result.event?`<p>${esc(result.event)}</p>`:''}</li>`;
 }).join('');
 return `<details><summary>Andere Entscheidungen vergleichen</summary><ul>${items}</ul></details>`;
}

function realityView(id) {
 const {scenario, run} = realityCurrent(id);
 if (!scenario || !run) return realityShelf();
 const view = NovaReality.snapshot(scenario,run);
 const world = NovaRealityContent.worlds[scenario.world][0];
 const previous = view.results.at(-1);
 const level = realityLevelLabels[run.level];
 const selectedStage = `<h2 id="reality-stage" tabindex="-1">${view.stage.terminal?'Auswertung':'Deine nächste Entscheidung'}</h2>`;
 const top = `<div class="row between">${button('‹ Simulationswelten','reality-catalog','ghost')}${button('Zur Lernreise','kos-route','ghost')}</div>
  ${heading(world,scenario.title,scenario.goal)}<div class="card"><p>${esc(scenario.intro)}</p><small>${view.results.length} Entscheidungen · ${esc(level)}</small></div>`;
 const diagnosis = previous ? knowledgeActivityFeedback(NovaKnowledge.activitySignal('reality',scenario,run,previous,view.results.length-1)) : '';
 const feedback = previous && !view.stage.terminal ? `<section class="card" aria-label="Rückmeldung"><h3>${esc(previous.label)}</h3><p>${esc(previous.feedback)}</p>${previous.event?`<p>${esc(previous.event)}</p>`:''}${diagnosis}</section>` : '';
 const model = realityModel(scenario,view,run);
 if (view.stage.terminal) {
  const evidence = NovaReality.evidence(scenario,run);
  const audit = view.results.map((result,index) => `<li><strong>${esc(result.label)}</strong><p>${esc(result.feedback)}</p>${result.event?`<p>${esc(result.event)}</p>`:''}${realityCompare(scenario,run,result,index)}${knowledgeActivityFeedback(NovaKnowledge.activitySignal('reality',scenario,run,result,index))}</li>`).join('');
  const help = view.results.some(result=>result.score===0)?button('Passende Grundlage üben','reality-atlas','ghost',scenario.node):'';
  const recap = run.finished ? `<p class="muted">${evidence.score===null?'Keine regelbasierte Bewertung verfügbar.':`Bewertete Entscheidungen zu ${realityNumber.format(evidence.score*100)} % passend${evidence.hint?' · Hilfestellung genutzt':''}.`}</p>
   <p><strong>Dein Fazit</strong></p><p>${esc(run.reflection)}</p><small>Das Fazit dient deiner Selbstüberprüfung. Die gespeicherte Evidenz beruht auf den bewerteten Entscheidungen.</small>
   <div class="actions">${button('Zur Lernreise','kos-route','primary')}${button('Erneut simulieren','reality-reset-options')}</div>` :
   `<form id="reality-reflect-form"><label for="reality-reflection">${esc(scenario.reflection)}</label>
   <textarea id="reality-reflection" data-reality-field="reflection" maxlength="1600" rows="4" required>${esc(run.reflection)}</textarea><button type="submit" class="primary">Simulation abschließen</button></form>`;
  return top + model + `<section class="card">${selectedStage}<p>${esc(view.stage.prompt)}</p><ol>${audit}</ol>${recap}${help}</section>` + (run.restarting ? realitySettings(scenario,run) : '');
 }
 const rule = view.stage.text;
 const numeric = Boolean(rule?.metric);
 const answerForm = rule ? `<form id="reality-answer-form"><label for="reality-answer">${numeric?'Deine Vorhersage':'Deine Formulierung'}</label><input id="reality-answer" data-reality-field="draft" type="text" ${numeric?'inputmode="decimal"':'lang="fr"'} maxlength="400" value="${esc(run.draft||'')}" autocomplete="off" required><button type="submit" class="primary">Prüfen</button></form>` : '';
 const optionsOpen = !rule || !numeric && run.showChoices;
 const options = optionsOpen ? `<div class="actions">${NovaReality.options(scenario,view).map(option => button(option.label,'reality-choose','',option.id)).join('')}</div>` : '';
 const hints = view.stage.hints || [];
 const availableHints = run.level==='guided' ? hints.length : run.level==='challenge' ? Math.min(hints.length,1) : hints.length;
 const audio = scenario.audio?.[view.id] && 'speechSynthesis' in window ? button('Französisch anhören','reality-audio','ghost') : '';
 const help = `<div class="actions">${audio}
  ${rule&&!numeric&&!run.showChoices?button('Antwortmöglichkeiten anzeigen','reality-options','ghost'):''}
  ${run.hints<availableHints?button('Hinweis','reality-hint','ghost'):''}
  ${(run.hints || previous?.score===0)?button('Passende Grundlage üben','reality-atlas','ghost',scenario.node):''}
  </div>`;
 const scaffold = hints.slice(0,run.hints).map(text => `<p class="muted">${esc(text)}</p>`).join('');
 const startOptions = !view.results.length ? realitySettings(scenario,run) : '';
 return top + feedback + model + `<section class="card">${selectedStage}<p>${esc(view.stage.prompt)}</p>${answerForm}${options}${help}${scaffold}</section>` + startOptions;
}

function realitySettings(scenario,run) {
 const levels = scenario.levels ? NovaReality.levels : ['standard'];
 return `<details class="card"${run.restarting?' open':''}><summary>Neuer Durchlauf</summary>
  <form id="reality-seed-form"><label for="reality-level">Schwierigkeit</label><select id="reality-level">${levels.map(level => `<option value="${level}"${run.level===level?' selected':''}>${esc(realityLevelLabels[level])}</option>`).join('')}</select>
  <label for="reality-seed">Startzahl für Ereignisse</label><input id="reality-seed" type="number" min="0" max="4294967295" step="1" value="${run.seed}" required>
  <div class="actions"><button type="submit" class="primary">Mit diesen Bedingungen beginnen</button>${button('Zufälligen Seed verwenden','reality-new-seed','ghost')}</div></form></details>`;
}

function realityStart(scenario, level='standard', seed=Math.floor(Math.random()*4294967296)) {
 return NovaReality.makeRun(scenario,seed,level,knowledgeEventId());
}

function realitySave(scenario,run) {
 const previousLength=realityStore().runs[scenario.id]?.history?.length??0;
 realityStore().runs[scenario.id]=run;
 if(run.history.length===previousLength+1){
  const view=NovaReality.snapshot(scenario,run);
  knowledgeActivityDiagnosis('reality',scenario,run,view?.results.at(-1),run.history.length-1);
 }
 msg('');
 persist();
 render();
 realityQuietFocus();
}

function realityAction(action,id) {
 if (!action.startsWith('reality-')) return false;
 if (action==='reality-start'||action==='reality-catalog') {
  const store = realityStore();
  const scenario = realityLookup.get(id);
  store.selected = action==='reality-start' && scenario ? id : null;
  if (store.selected && !realityCurrent(id).run) store.runs[id]=realityStart(scenario);
  persist();
  nav('reality');
  return true;
 }
 const {scenario,run} = realityCurrent();
 if (!scenario || !run) return true;
 const view = NovaReality.snapshot(scenario,run);
 if (action==='reality-new-seed') $('reality-seed').value=String(Math.floor(Math.random()*4294967296));
 if (action==='reality-reset-options') realitySave(scenario,{...run,restarting:true});
 if (action==='reality-choose') {
  if (view.stage.text?.metric || view.stage.text && !run.showChoices) return true;
  const next=NovaReality.choose(scenario,run,id);
  if (next) realitySave(scenario,{...next,draft:'',showChoices:false});
 }
 if (action==='reality-options' && view.stage.text && !view.stage.text.metric) {
  realitySave(scenario,{...run,showChoices:true,hints:Math.max(run.hints,1)});
 }
 if (action==='reality-hint' && run.hints<(view.stage.hints?.length || 0)) realitySave(scenario,{...run,hints:run.hints+1});
 if (action==='reality-atlas' && id===scenario.node) {
  if(!view.stage.terminal)realityStore().runs[scenario.id]={...run,hints:Math.max(run.hints,1)};
  start(scenario.node,'reality-intervention');
 }
 if (action==='reality-audio' && scenario.audio?.[view.id] && 'speechSynthesis' in window) {
  const utterance = new SpeechSynthesisUtterance(scenario.audio[view.id]);
  utterance.lang='fr-FR';
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
 }
 return true;
}

document.addEventListener('input',event => {
 const field = event.target.dataset?.realityField;
 if (!['draft','reflection'].includes(field)) return;
 const {scenario,run} = realityCurrent();
 if (scenario && run && !run.finished) {
  realityStore().runs[scenario.id]={...run,[field]:event.target.value.slice(0,field==='draft'?400:1600)};
  persist();
 }
});

document.addEventListener('submit',event => {
 const form=event.target.id;
 if (!['reality-answer-form','reality-reflect-form','reality-seed-form'].includes(form)) return;
 event.preventDefault();
 const {scenario,run} = realityCurrent();
 if (!scenario || !run) return;
 if (form==='reality-answer-form'){
  const next = NovaReality.answer(scenario,run,$('reality-answer').value);
  if(!next){msg(NovaReality.snapshot(scenario,run).stage.text.feedback);return}
  realitySave(scenario,{...next,draft:'',showChoices:false});
 }
 if (form==='reality-seed-form') {
  const next = realityStart(scenario,$('reality-level').value,Number($('reality-seed').value));
  if (next) realitySave(scenario,next);
 }
 if (form==='reality-reflect-form') {
  const finished={...run,reflection:$('reality-reflection').value.trim(),finished:true};
  const evidence=NovaReality.evidence(scenario,finished);
  if(!evidence){msg('Halte dein Fazit fest, bevor du den Durchlauf abschließt.');return}
  realityStore().runs[scenario.id]=finished;
  recordKnowledge(evidence,'reality-'+finished.id);
  completeKnowledgeStep(scenario.id);
  realitySave(scenario,finished);
 }
});
