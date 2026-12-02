'use strict';

let knowledgeIndex,previousKnowledgePlan;
let debuggerId=null;
let echoId=null;
const knowledgeEventId=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random();

function knowledgeState(){
 if(state.knowledgeOS?.version!==1)state.knowledgeOS=NovaKnowledge.read(state);
 return state.knowledgeOS;
}

function recordKnowledge(event,id=knowledgeEventId()){
 const target=node(event.node);
 const store=knowledgeState();
 const result=E.recordEvent(state,target,{
  ...event,id,at:event.at||new Date().toISOString(),
  independent:event.independent??!['diagnostic','contrast'].includes(event.kind)
 });
 if(result===state)return null;
 state=result;
 const recorded=state.attempts.at(-1);
 if(recorded.kind==='echo'){
  for(const [key,value] of Object.entries(store.cases)){
   store.cases[key]=NovaDebugger.verify(value,recorded,NovaDebuggerContent);
  }
 }
 persist();
 return recorded;
}

function storeActivityCase(entry){
 if(!entry)return null;
 const store=knowledgeState();
 if(!Object.hasOwn(store.cases,entry.id))store.cases[entry.id]=entry;
 return store.cases[entry.id];
}
function activityCaseButton(id){
 return id&&Object.hasOwn(knowledgeState().cases,id)?button('Mögliche Fehlerursache prüfen','kos-debug','ghost',id):'';
}
function activityCaseReturn(entry){
 const source=entry?.source;
 if(source?.kind==='forge'&&NovaForgeContent.some(t=>t.id===source.activity))return button('Zurück zur Werkstatt','forge-start','ghost',source.activity);
 if(source?.kind==='reality'&&NovaRealityContent.scenarios.some(t=>t.id===source.activity))return button('Zurück zur Simulation','reality-start','ghost',source.activity);
 return '';
}

function completeKnowledgeStep(activity){
 const store=knowledgeState();
 const updated=NovaKnowledge.complete(store,activity);
 if(updated===store)return false;
 const key=JSON.stringify([store.route?.goal,store.route?.journey,store.active?.step]);
 if(updated.atlasRuns)delete updated.atlasRuns[key];
 state.knowledgeOS=updated;
 persist();
 return true;
}

function knowledgeCatalog(){
 return [...NovaForgeContent,...realityActivities(),...NovaEchoContent.activities];
}
function knowledgeEcho(goalNodes=[],onlyActivities){
 return NovaEcho.plan({engine:E,state,nodes:flashNodes(),content:NovaEchoContent,minutes:state.knowledgeOS?.route?.minutes||state.minutes,goalNodes,onlyActivities,resolveItem:getItem});
}
function knowledgeJourney(){
 return NovaJourneys.find(j=>j.id===state.knowledgeOS?.route?.journey);
}
function liveKnowledgePlan(route){
 const catalog=knowledgeCatalog();
 knowledgeIndex??=NovaGenesis.createIndex(nodes,subjects);
 const active=state.knowledgeOS?.active;
 const goals=knowledgeJourney()?.steps.map(s=>s.node)||[];
 const echo=knowledgeEcho(goals);
 const steps=catalog.filter(a=>['forge','reality'].includes(a.kind)).concat(echo.queue.filter(a=>a.kind==='echo'));
 for(const entry of Object.values(state.knowledgeOS?.cases||{})){
  const task=NovaDebugger.next(entry,NovaDebuggerContent,{minutes:route.minutes});
  if(task)steps.push({id:entry.id,node:entry.node,kind:'debugger',minutes:2,title:'Fehlerursache eingrenzen'});
 }
 const options={
  index:knowledgeIndex,nodes,subjects,state,goal:route.goal,variant:route.variant,minutes:route.minutes,
  activities:steps,completed:route.completed,locked:active?.descriptor,interests:route.interests
 };
 const stamp=[route,state.attempts,state.reviews,state.paused,active,Math.floor(Date.now()/60000)];
 const previous=previousKnowledgePlan;
 if(previous&&stamp.every((v,i)=>v===previous.stamp[i]))return previous.plan;
 const plan=previous?.goal===route.goal?NovaGenesis.replan(previous.plan,options):NovaGenesis.compile(options);
 const journey=knowledgeJourney();
 if(journey){
  const planned=journey.steps.filter(step=>step.kind==='echo').map(step=>step.activity);
  plan.journey=NovaKnowledge.journeySteps(journey,route,knowledgeEcho(goals,planned));
 }
 previousKnowledgePlan={plan,stamp,goal:route.goal};
 return plan;
}

function knowledgeHomeEntry(){
 const route=state.knowledgeOS?.route;
 if(!route)return '<section class="card kos-entry"><h2>Was möchtest du lernen?</h2><p>Erstelle einen Lernpfad mit Aufgaben, die zu deinem Ziel passen.</p>'+button('Lernziel wählen','nav','primary','lernreise')+'</section>';
 const plan=liveKnowledgePlan(route);
 const first=plan.journey?.[0]??plan.session?.[0];
 return `<section class="card kos-entry"><h2>Dein Lernpfad</h2><p>${esc(first?.title||'Wähle deine nächste Lerneinheit.')}</p>${button('Lernpfad öffnen','kos-route','primary')}</section>`;
}
function knowledgeProfile(){
 const store=state.knowledgeOS;
 const current=store?.route;
 const evidence=state.attempts.filter(a=>a.eventVersion===1&&a.kind!=='atlas');
 return `<section class="card kos-entry"><h2>Lernpfade und Anwendungen</h2>
  ${current?`<p>Aktives Ziel: ${esc(knowledgeJourney()?.title||NovaGenesis.templates.find(t=>t.id===current.goal)?.title||current.goal)}</p>`:''}
  <p>${evidence.filter(a=>a.score===1&&a.weight>=.99).length} selbstständige Erfolge in neuen Lernaktivitäten · ${evidence.filter(a=>a.delayed).length} zeitversetzte Nachweise</p>
  ${button('Meine Lernziele öffnen','kos-route','')}${button('Fehlerbibliothek öffnen','kos-debug','ghost','')}
 </section>`;
}
function knowledgeEvaluation(){
 const enabled=state.knowledgeOS?.evaluateLearning===true;
 const labels={atlas:'Atlasübung',forge:'Werkstatt',reality:'Simulation',repair:'Reparaturübung'};
 const stats=enabled?NovaKnowledge.learningEvaluation(state.attempts):[];
 return `<section class="card kos-entry"><h2>Spätere Anwendungen vergleichen</h2>
  <p>Vergleiche freiwillig deine zeitversetzten Versuche nach der zuletzt selbstständig gelösten Aktivität.</p>
  ${button(enabled?'Auswertung ausblenden':'Auswertung aktivieren','kos-evaluate','ghost')}
  ${enabled?`<p>Die Gruppen können unterschiedliche Themen und Schwierigkeitsgrade enthalten. Bei wenigen Versuchen können einzelne Antworten den Vergleich stark verändern.</p>
  ${stats.length?`<div class="tablewrap"><table><thead><tr><th>Vorherige Lernaktivität</th><th>Spätere Versuche</th><th>Selbstständig richtig</th><th>Mit Hinweis</th></tr></thead><tbody>
  ${stats.map(row=>`<tr><th scope="row">${esc(labels[row.category]||row.category)}</th><td>${row.checks}</td><td>${row.successful} / ${row.independent}</td><td>${row.withHelp}</td></tr>`).join('')}
  </tbody></table></div>`:'<p>Für deine Themen liegen noch keine vergleichbaren, zeitversetzten Versuche vor.</p>'}`:''}
 </section>`;
}
function knowledgeConnections(){
 const route=state.knowledgeOS?.route;
 if(!route)return '';
 knowledgeIndex??=NovaGenesis.createIndex(nodes,subjects);
 const ids=NovaGenesis.interpret(route.goal,knowledgeIndex).targets;
 const links=[...new Map(ids.flatMap(id=>NovaEcho.related(NovaEchoContent,id)).map(link=>[link.id,link])).values()].slice(0,12);
 if(!links.length)return '';
 return `<section class="card kos-entry"><h2>Fachübergreifende Verbindungen zu deinem Lernziel</h2><ul class="kos-steps">
 ${links.map(link=>`<li class="line"><strong>${esc(node(link.from)?.title)} → ${esc(node(link.to)?.title)}</strong>
 <p>${esc(link.type)} · ${esc(link.reason)}</p>${link.limit?`<small>${esc(link.limit)}</small>`:''}
 ${button('Verwandtes Lernmodul öffnen','start','ghost',ids.includes(link.from)?link.to:link.from)}</li>`).join('')}
 </ul></section>`;
}
function knowledgeDiscovery(){
 return `<section class="card kos-entry"><h2>Lernreisen und Werkstätten</h2><div class="actions">
 ${button('Lernziel oder Lernreise wählen','nav','primary','lernreise')}
 ${button('Simulationen erkunden','kos-catalog','','reality')}
 ${button('Werkstätten erkunden','kos-catalog','','forge')}
 </div></section>`;
}
function knowledgeGoalForm(route){
 const templates=NovaGenesis.templates;
 const variants={EXPRESS:'Express',STANDARD:'Standard',DEEP_DIVE:'Deep Dive',PRACTICAL:'Praktisch',EXAM:'Prüfung'};
 const opts=(entries,selected)=>entries.map(([value,label])=>`<option value="${esc(value)}"${value===selected?' selected':''}>${esc(label)}</option>`).join('');
 return `<form id="kos-goal-form" class="card kos-form">
 <h2>Persönliches Lernziel</h2>
 <label for="kos-goal">Zielvorlage</label><select id="kos-goal">${opts([['','Bitte wählen'],...templates.map(t=>[t.id,t.title])],route?.goal)}</select>
 <label for="kos-free-goal">Oder eigenes Ziel</label><input id="kos-free-goal" maxlength="160" placeholder="z. B. wirtschaftliche Zusammenhänge verstehen" value="${esc(route?.goal&&!templates.some(t=>t.id===route.goal)?route.goal:'')}">
 <div class="grid two"><label>Lernpfad<select id="kos-variant">${opts(Object.entries(variants),route?.variant||'STANDARD')}</select></label>
 <label>Zeit pro Einheit in Minuten<input id="kos-minutes" type="number" min="1" max="180" required value="${route?.minutes||state.minutes}"></label></div>
 <div class="actions" aria-label="Vorgeschlagene Zeitbudgets">${[5,10,15,20,30,45].map(minutes=>button(minutes+' Min.','kos-minutes','ghost',minutes)).join('')}</div>
 <label for="kos-interests">Interessen (freiwillig)</label><input id="kos-interests" maxlength="160" placeholder="z. B. Stadtplanung, Klimadaten" value="${esc(route?.interests||'')}">
 <button type="submit" class="primary">Lernpfad zusammenstellen</button>
 </form>`;
}
function knowledgeRouteView(){
 const store=state.knowledgeOS;
 const route=store?.route;
 const journey=knowledgeJourney();
 const plan=route?liveKnowledgePlan(route):null;
 const steps=plan?.journey||plan?.session||[];
 const active=store?.active;
 const stepRow=(step,disabled=false)=>{
  const available=!disabled&&step.available!==false;
  return `<li class="line"><strong>${esc(step.title)}</strong><p>${esc(step.reason||'')}${step.minutes?' · '+esc(step.minutes)+' Min.':''}</p>
  ${available?button(active?.step===step.id?'Fortsetzen':'Öffnen','kos-step','',step.id):step.due?`<small>Geplant für ${esc(fmt(step.due))}</small>`:step.available===false?`<p>Für die spätere Anwendung fehlt noch ein selbstständiger Nachweis.</p>${step.readinessStep?button('Vorbereitende Anwendung erneut prüfen','kos-readiness','ghost',step.readinessStep):node(step.node)?button('Grundlage üben','start','ghost',step.node):''}`:''}</li>`;
 };
 return heading('GENESIS','Dein Lernpfad','Wähle ein Ziel. NOVA stellt Übungen, Anwendungen und Wiederholungen zusammen.')
 + (route?`<section class="card kos-entry">
  <h2 id="kos-active-route" tabindex="-1">${esc(journey?.title||NovaGenesis.templates.find(t=>t.id===route.goal)?.title||route.goal)}</h2>
  ${journey?`<p>${esc(journey.description)}</p>${journey.prerequisites?.length?`<details><summary>Grundlagen</summary><ul>${journey.prerequisites.map(id=>`<li>${esc(node(id)?.title||id)}</li>`).join('')}</ul></details>`:''}<p>${route.completed.length} von ${journey.steps.length} Stationen bearbeitet</p>`:`<p>${route.minutes} Minuten verfügbar · ${route.completed.length} abgeschlossene Schritte</p>`}
  ${steps.length?`<ol class="kos-steps">${steps.map((step,i)=>stepRow(step,!!journey&&i>0||!!active&&active.step!==step.id)).join('')}</ol>`:'<p>Für diese Einheit stehen aktuell keine weiteren Schritte an.</p>'}
  ${active&&!steps.some(step=>step.id===active.step)?button('Begonnene Aktivität fortsetzen','kos-step','primary',active.step):''}
  ${active?button('Begonnene Aktivität verlassen','kos-leave','ghost'):''}
  ${plan.changes?.reasons?.length?`<details><summary>Warum sich der Lernpfad geändert hat</summary><ul>${plan.changes.reasons.map(reason=>`<li>${esc(reason)}</li>`).join('')}</ul></details>`:''}
  ${plan.gaps?.length?`<details><summary>Grenzen der verfügbaren Inhalte</summary><ul>${plan.gaps.map(g=>`<li>${esc(g.message)}</li>`).join('')}</ul></details>`:''}
  ${!journey&&plan.steps?.length>steps.length?`<details><summary>Spätere Schritte</summary><ol class="kos-steps">${plan.steps.filter(step=>!steps.some(s=>s.id===step.id)).map(step=>stepRow(step,true)).join('')}</ol></details>`:''}
  </section>`:'')
 + knowledgeGoalForm(route)
 + `<h2>Geführte Lernreisen</h2><div class="grid two">${NovaJourneys.map(j=>`<section class="card"><h3>${esc(j.title)}</h3><p>${esc(j.description)}</p>${button('Lernreise starten','kos-journey','',j.id)}</section>`).join('')}</div>`;
}

function rememberKnowledgeRoute(goal,variant,minutes,journey=null,interests=''){
 const store=knowledgeState();
 const key=JSON.stringify([goal,journey]);
 const saved=store.savedRoutes??={};
 if(store.route) saved[JSON.stringify([store.route.goal,store.route.journey])]={route:store.route,active:store.active};
 if(store.route?.goal===goal&&store.route.journey===journey){
  store.route={...store.route,variant,minutes,interests};
 }else{
  store.route=saved[key] ? {...saved[key].route,variant,minutes,interests} : {...NovaKnowledge.routeStart({goal,variant,minutes,journey}),interests};
  store.active=saved[key]?.active||null;
 }
 persist();
 render();
 $('kos-active-route')?.focus();
}

function rememberKnowledgeAtlas(run){
 if(!run?.knowledgeStep||!run.knowledgeRouteKey)return;
 const store=knowledgeState();
 const drafts=store.atlasRuns??={};
 const current=JSON.stringify([store.route?.goal,store.route?.journey,store.active?.step]);
 if(run.stage==='done'||current!==run.knowledgeRouteKey)delete drafts[run.knowledgeRouteKey];
 else drafts[run.knowledgeRouteKey]=structuredClone(run);
}

function startKnowledgeStep(id){
 const store=knowledgeState();
 const route=store.route;
 if(!route)return;
 const plan=liveKnowledgePlan(route);
 const step=store.active?.step===id ? store.active.descriptor : plan.journey ? plan.journey[0] : plan.session?.find(s=>s.id===id);
 if(!step||step.id!==id||step.available===false||store.active&&store.active.step!==id)return;
 const activity=step.activity||(step.kind==='atlas'||step.kind==='review'||step.kind==='diagnostic'?step.item:step.id);
 const kind=step.kind;
 store.active={step:id,activity,goal:route.goal,journey:route.journey,descriptor:step};
 persist();
 if(kind==='forge')return forgeAction('forge-start',activity);
 if(kind==='reality')return realityAction('reality-start',activity);
 if(kind==='echo')return startEcho(activity);
 if(kind==='debugger'){debuggerId=activity;store.debuggerId=activity;persist();return nav('fehler')}
 const resumeKey=JSON.stringify([route.goal,route.journey,id]);
 const previous=state.resume;
 const legacy=!previous?.knowledgeRouteKey&&previous?.knowledgeStep===id&&previous.tasks?.[0]?.node===step.node&&previous.tasks[0].item===step.item;
 const saved=store.atlasRuns?.[resumeKey]||(previous?.knowledgeRouteKey===resumeKey||legacy?previous:null);
 if(saved){state.resume={...saved,knowledgeRouteKey:resumeKey};return resumeSession()}
 if(getItem(node(step.node),step.item)){
  const mode=route.journey&&kind==='diagnostic'?'kos-diagnostic':kind==='review'?'review':'adaptive';
  start(step.node,mode,null,[{node:step.node,item:step.item,intro:!!step.intro}]);
  session.knowledgeStep=id;
  session.knowledgeRouteKey=resumeKey;
  render();
  focusHeading();
  return;
 }
 store.active=null;
 persist();
 msg('Diese Aufgabe ist in dieser Inhaltsversion nicht verfügbar.');
}

function knowledgeAtlasEvent(run,nodeId,item,recorded){
 if(!recorded)return;
 const store=knowledgeState();
 const active=store.active;
 if(run.knowledgeStep!==active?.step && run.result===1)return;
 if(run.result!==1){
  const found=NovaDebugger.open({...recorded,answer:run.answer},NovaDebuggerContent,{
   attempts:state.attempts,minutes:store.route?.minutes||state.minutes,
   prerequisiteState:id=>node(id)&&state.attempts.some(a=>a.node===id&&a.score===0)?'gap':'unknown'
  });
  if(found?.hypotheses.length||run.result===0&&found){
   store.cases[found.id]=found;
   run.knowledgeCase=found.id;
  }
 }
 if(run.knowledgeStep===active?.step&&active?.activity===item){
  const needsRepair=run.mode==='kos-diagnostic'&&run.knowledgeCase&&NovaDebugger.next(store.cases[run.knowledgeCase],NovaDebuggerContent,{minutes:store.route?.minutes});
  if(!needsRepair)completeKnowledgeStep(item);
 }
}

function knowledgeAtlasFeedback(run){
 if(run.stage!=='feedback'||!run.knowledgeCase)return '';
 return `<div class="actions">${button('Fehler genauer prüfen','kos-debug','primary',run.knowledgeCase)}</div>`;
}

function debuggerView(){
 const store=state.knowledgeOS;
 const rows=NovaDebugger.library(Object.values(store?.cases||{}),NovaDebuggerContent);
 const current=store?.cases[debuggerId??store?.debuggerId];
 if(!current)return heading('DEBUGGER','Fehler verstehen','Prüfe mögliche Fehlerursachen und übe mit einer anderen Aufgabe.')
  + `<div class="card">${rows.map((entry,i)=>{
   const key=entry.id||Object.keys(store?.cases||{})[i];
   return `<div class="line"><h3>${esc(node(entry.node)?.title||'Aufgabe')}</h3><p>${esc(entry.title||'')}: ${esc(entry.label||'Ursache offen')} · ${entry.count||1} Hinweise</p>${button('Fehleranalyse öffnen','kos-debug','',key)}</div>`;
  }).join('')||'<p>Hier erscheinen überprüfbare Hinweise aus bearbeiteten Aufgaben.</p>'}</div>`;
 const task=debuggerTask(current);
 const draft=store.drafts['debug:'+current.id]||{};
 const feedback=draft.feedback;
  return heading('DEBUGGER',node(current.node)?.title||'Fehler untersuchen','Eine einzelne Antwort lässt mehrere Erklärungen zu.')
 + `<section class="card kos-entry">${current.reason?`<p>${esc(current.reason)}</p>`:''}
  ${current.hypotheses.length?`<details><summary>Mögliche Ursachen</summary><ul>${current.hypotheses.map(h=>`<li><strong>${esc(NovaDebuggerContent.find(p=>p.id===h.profile)?.title||h.profile)}</strong> · ${esc(h.reason)}</li>`).join('')}</ul></details>`:''}
  ${feedback?`<p id="kos-debug-status" class="callout" role="status" tabindex="-1">${esc(feedback)}</p>${button(task?'Weiter':'Auswertung ansehen','kos-debug-next','primary',current.id)}`:
  task?`<h2>${task.kind==='diagnostic'?'Ursache eingrenzen':'Zusammenhang üben'}</h2>${task.explanation?`<p>${esc(task.explanation)}</p><details><summary>Anderer Erklärungsweg</summary><p>${esc(task.alternative)}</p><p>${esc(task.example)}</p><p>${esc(task.counterexample)}</p></details>`:''}
  <label for="kos-debug-answer">${esc(task.prompt)}</label>
  ${task.options?.length?`<select id="kos-debug-answer"><option value="">Antwort wählen</option>${task.options.map(o=>`<option value="${esc(o)}"${draft.answer===o?' selected':''}>${esc(o)}</option>`).join('')}</select>`:
  `<input id="kos-debug-answer" ${task.type==='number'?'inputmode="decimal"':''} value="${esc(draft.answer||'')}">`}
  ${draft.hint?`<p id="kos-debug-visible-hint" class="callout" tabindex="-1">${esc(task.hint)}</p>`:''}<div class="actions">${button('Antwort prüfen','kos-debug-check','primary',current.id)}${task.hint?button('Hinweis','kos-debug-hint','ghost',current.id):''}
  ${task.kind!=='transfer'?button('Überspringen und Erklärung lesen','kos-debug-skip','ghost',current.id):''}</div>`:
  `<p>${current.due&&current.status==='awaiting-transfer'?'Nächste Prüfung ab '+esc(fmt(current.due)):''}</p>${node(current.node)?button('Passende Erklärung lesen','start','',current.node):''}`}
  ${activityCaseReturn(current)}${button('Zur Lernreise','kos-route','ghost')}${button('Zur Fehlerübersicht','kos-debug','ghost','')}
 </section>`;
}

function debuggerTask(entry){
 return NovaDebugger.next(entry,NovaDebuggerContent,{minutes:state.knowledgeOS?.route?.minutes||state.minutes}) ||
  NovaDebugger.reviewTask(entry,NovaDebuggerContent);
}

function echoSessionView(session){
 const types={review:'Aktiver Abruf',flashcard:'Karte',echo:'Transfer'};
 if(!session.length)return '';
 return `<details class="kos-review-plan"><summary>Fällige Einheiten kombinieren · ${session.reduce((sum,entry)=>sum+entry.minutes,0)} Min.</summary><ol class="kos-steps">
 ${session.map(entry=>`<li class="line"><strong>${esc(entry.title)}</strong><p>${esc(types[entry.kind])} · ${esc(entry.minutes)} Min. · ${esc(entry.reason)}</p>
 ${button('Öffnen','kos-review-step','',entry.id)}</li>`).join('')}</ol></details>`;
}

function echoPanel(){
 const plan=knowledgeEcho();
 const due=plan.queue.filter(a=>a.kind==='echo');
 const future=plan.future.filter(a=>a.kind==='echo');
 const afterPause=due.filter(a=>a.returnAfterBreak);
 const alternate=Object.values(state.knowledgeOS?.cases||{}).filter(c=>{
  const task=NovaDebugger.reviewTask(c,NovaDebuggerContent);
  return task&&!due.some(a=>NovaEchoContent.activities.find(x=>x.id===a.id)?.verifies?.includes(c.profile));
 });
 return `<section class="card kos-entry"><h2>Wissen erneut anwenden</h2>
 ${echoSessionView(plan.session)}
 ${due.length?due.slice(0,8).map(a=>`<div class="line row between"><div><strong>${esc(a.title)}</strong><p>${esc(a.reason)}</p></div>${button('Transferaufgabe öffnen','kos-echo','',a.id)}</div>`).join(''):'<p>Aktuell ist keine Transferaufgabe fällig.</p>'}
 ${future.length?`<details><summary>Geplante Anwendungen</summary><ul>${future.slice(0,12).map(a=>`<li>${esc(a.title)} · ${esc(fmt(a.due))}</li>`).join('')}</ul></details>`:''}
 ${alternate.slice(0,8).map(c=>`<div class="line row between"><span>${esc(node(c.node)?.title||'Verzögerte Überprüfung')}</span>${button('Fehler später überprüfen','kos-debug','',c.id)}</div>`).join('')}
 ${afterPause.length?`<p>${afterPause.length} Themen eignen sich für einen Wiedereinstieg.</p>`:''}
 ${button('Fehlerbibliothek öffnen','kos-debug','ghost','')}
 </section>`;
}
function startEcho(id){
 const entry=knowledgeEcho([], [id]).queue.find(a=>a.id===id&&a.kind==='echo');
 if(!entry){msg('Diese Transferaufgabe ist derzeit nicht fällig.');return;}
 const store=knowledgeState(),key='echo:'+id;
 if(store.drafts[key]?.feedback&&Date.parse(entry.due)>Date.parse(store.drafts[key].submittedAt))delete store.drafts[key];
 echoId=id;
 store.echoId=id;
 persist();
 nav('transfer');
}
function echoView(){
 const id=echoId||state.knowledgeOS?.active?.activity||state.knowledgeOS?.echoId;
 const activity=NovaEchoContent.activities.find(a=>a.id===id);
 if(!activity)return heading('ECHO','Transferaufgaben','Übe vertraute Prinzipien in neuen Zusammenhängen.')+echoPanel();
 const draft=state.knowledgeOS?.drafts['echo:'+id]||{};
 return heading('ECHO',activity.title,'Wende das Prinzip in einem neuen Zusammenhang an.')
 + `<section class="card kos-entry">
 <label for="kos-echo-answer">${esc(activity.prompt)}</label>
 <input id="kos-echo-answer" ${activity.type==='number'?'inputmode="decimal"':''} value="${esc(draft.answer||'')}" ${draft.feedback?'readonly':''}>
 ${draft.hint?`<p class="callout">${esc(activity.hint)}</p>`:''}
 ${draft.feedback?`<p id="kos-echo-status" class="callout" role="status" tabindex="-1">${esc(draft.feedback)}</p>`:`<div class="actions">${button('Antwort prüfen','kos-echo-check','primary',id)}${activity.hint?button('Hinweis','kos-echo-hint','ghost',id):''}${activity.type==='free'?button('Mit Musterlösung vergleichen','kos-echo-model','ghost',id):''}</div>`}
 ${button('Zur Lernreise','kos-route','ghost')}${button('Zu den Wiederholungen','nav','ghost','wiederholen')}
 </section>`;
}

function knowledgeAction(action,id){
 if(!action.startsWith('kos-'))return false;
 const store=knowledgeState();
 if(action==='kos-minutes'){
  if($('kos-minutes'))$('kos-minutes').value=id;
  return true;
 }
 if(action==='kos-route'){nav('lernreise');return true}
 if(action==='kos-catalog'){if(id==='forge')forgeAction('forge-catalog','');else realityAction('reality-catalog','');return true}
 if(action==='kos-journey'){
  const journey=NovaJourneys.find(j=>j.id===id);
  if(journey)rememberKnowledgeRoute(journey.goal,'STANDARD',state.minutes,journey.id);
 }
 if(action==='kos-step')startKnowledgeStep(id);
 if(action==='kos-evaluate'){store.evaluateLearning=!store.evaluateLearning;persist();render()}
 if(action==='kos-readiness'){
  const route=store.route,step=knowledgeJourney()?.steps.find(s=>s.id===id);
  if(!route||!step)return true;
  const target=node(step.node);
  const worked=new Set(state.attempts.filter(a=>a.node===step.node).map(a=>a.family));
  const alternative=target?.items.find(i=>E.isRetrieval(i)&&['Anwendung','Transfer','Problemlösung'].includes(i.dimension)&&!worked.has(i.family));
  if(alternative){start(target.id,'adaptive',null,[{node:target.id,item:alternative.id,intro:true}]);return true}
  store.route={...route,completed:route.completed.filter(value=>value!==id)};
  store.active=null;
  persist();
  startKnowledgeStep(id);
  if(step.kind==='forge')forgeAction('forge-restart','');
  if(step.kind==='reality'&&state.knowledgeOS?.reality?.runs?.[step.activity]?.finished)realityAction('reality-reset-options','');
 }
 if(action==='kos-leave'){
  if(state.resume?.knowledgeStep===store.active?.step)state.resume=null;
  if(store.atlasRuns)delete store.atlasRuns[JSON.stringify([store.route?.goal,store.route?.journey,store.active?.step])];
  store.active=null;
  persist();
  render();
 }
 if(action==='kos-debug'){debuggerId=id||null;store.debuggerId=debuggerId;msg('');persist();nav('fehler')}
 if(action==='kos-review-step'){
  const entry=knowledgeEcho().session.find(item=>item.id===id);
  if(entry?.kind==='echo')return knowledgeAction('kos-echo',entry.id);
  if(entry?.kind==='review'){start(entry.node,'review',entry.item);return true}
  if(entry?.kind==='flashcard'){
   const source=flashNodes().find(target=>target.id===entry.node);
   const card=source?.flashcards.find(item=>item.id===entry.item);
   if(card){flashRun={entries:[{node:source,card}],index:0,known:0,revealed:false};nav('karten')}
  }
  return true;
 }
 if(action==='kos-echo'){
  store.echoId=id;
  persist();
  startEcho(id);
 }
 if(action.startsWith('kos-debug-')){
  const entry=store.cases[id];
  const task=entry&&debuggerTask(entry);
  if(!entry)return true;
  const key='debug:'+id,draft=store.drafts[key]??={};
  if(action==='kos-debug-hint')draft.hint=true;
  if(action==='kos-debug-next')delete store.drafts[key];
  if(['kos-debug-check','kos-debug-skip'].includes(action)&&task&&!draft.feedback){
   const skipped=action==='kos-debug-skip';
   if(skipped&&task.kind==='transfer')return true;
   const answer=$('kos-debug-answer')?.value.trim();
   if(!answer&&!skipped){msg('Gib deine Antwort ein.');$('kos-debug-answer')?.focus();return true}
   if(task.kind==='transfer'){
    const graded=NovaDebugger.evaluate(task,answer);
    if(graded.score===null){msg(graded.feedback);return true}
    const result=recordKnowledge({activity:id,node:task.node,item:task.id,family:task.family,
     dimension:'Transfer',kind:'echo',score:graded.score,context:task.context,hint:!!draft.hint,independent:task.type!=='choice'});
    if(result&&state.knowledgeOS.cases[id].status!=='resolved'){
     state.knowledgeOS.cases[id]={...entry,due:new Date(Date.now()+86400000).toISOString(),
      reason:'Weitere Prüfung nach einem Lernabstand möglich.'};
    }
    draft.feedback=graded.feedback;
    persist();
    render();
    $('kos-debug-status')?.focus();
    return true;
   }
   const updated=NovaDebugger.respond(entry,task,answer,NovaDebuggerContent,{hint:!!draft.hint,skipped,at:Date.now()});
   if(updated.caseState===entry){msg(updated.result?.feedback||'Prüfe die Eingabe und versuche es erneut.');$('kos-debug-answer')?.focus();return true}
   store.cases[id]=updated.caseState;
   draft.feedback=updated.result?.feedback||'Antwort ausgewertet.';
   recordKnowledge({activity:id,node:task.node,item:task.id,family:task.id,
    dimension:task.kind==='repair'?'Anwendung':'Verständnis',kind:task.kind,profile:task.profile,score:updated.result?.score??null,
    independent:task.kind==='repair'&&(task.type==='number'||task.type==='free'),context:task.context,hint:!!draft.hint});
   if(!NovaDebugger.next(updated.caseState,NovaDebuggerContent,{minutes:store.route?.minutes||state.minutes})){
    const active=state.knowledgeOS.active;
    if(active?.activity===id||active?.descriptor.kind==='diagnostic'&&active.descriptor.node===entry.node)completeKnowledgeStep(active.activity);
   }
  }
  msg('');
  persist();
  render();
  const focus=action==='kos-debug-hint'?'kos-debug-visible-hint':['kos-debug-check','kos-debug-skip'].includes(action)?'kos-debug-status':'kos-debug-answer';
  if($(focus))$(focus).focus();else focusHeading();
 }
 if(action.startsWith('kos-echo-')){
  const activity=NovaEchoContent.activities.find(a=>a.id===id);
  if(!activity)return true;
  const draft=store.drafts['echo:'+id]??={};
  if(action==='kos-echo-hint')draft.hint=true;
  if(action==='kos-echo-model'&&!draft.feedback){
   draft.feedback='Selbstkontrolle · '+activity.explanation;
   draft.submittedAt=new Date(0).toISOString();
   draft.hint=true;
  }
  if(action==='kos-echo-check'&&!draft.feedback){
   const answer=$('kos-echo-answer')?.value.trim();
   const score=NovaEcho.grade(E,activity,answer);
   if(score===null){
    msg(activity.type==='free'&&answer?'Diese Formulierung kann NOVA nicht eindeutig bewerten. Vergleiche sie mit der Musterlösung.':'Gib eine vollständige Antwort im verlangten Format ein.');
    return true;
   }
   const due=knowledgeEcho([], [id]).queue.find(a=>a.id===id&&a.kind==='echo');
   if(!due){msg('Diese Aufgabe hat derzeit keinen fälligen Termin.');return true}
   recordKnowledge({activity:id,node:activity.node,item:id,family:activity.family||id,dimension:due.dimension||'Transfer',
    score,hint:!!draft.hint,kind:'echo',context:activity.context,independent:due.independent});
   draft.submittedAt=new Date().toISOString();
   draft.feedback=(score===1?'Richtig. ':'Überprüfe deinen Ansatz. ')+(activity.explanation||'');
   if(score===1&&!draft.hint)completeKnowledgeStep(id);
  }
  msg('');
  persist();
  render();
  ($('kos-echo-status')||$('kos-echo-answer'))?.focus();
 }
 return true;
}

document.addEventListener('submit',event=>{
 if(event.target.id!=='kos-goal-form')return;
 event.preventDefault();
 const goal=$('kos-free-goal').value.trim()||$('kos-goal').value;
 if(!goal){msg('Wähle eine Vorlage oder gib ein Lernziel ein.');return}
 msg('');
 rememberKnowledgeRoute(goal,$('kos-variant').value,Number($('kos-minutes').value),null,$('kos-interests').value.trim());
});
document.addEventListener('input',event=>{
 if(event.target.id==='kos-debug-answer'&&(debuggerId||state.knowledgeOS?.debuggerId)){
  const draft=knowledgeState().drafts['debug:'+(debuggerId||state.knowledgeOS.debuggerId)]??={};
  draft.answer=event.target.value.slice(0,300);
  persist();
 }
 if(event.target.id==='kos-echo-answer'){
  const id=echoId||state.knowledgeOS?.active?.activity||state.knowledgeOS?.echoId;
  if(!id)return;
  const draft=knowledgeState().drafts['echo:'+id]??={};
  draft.answer=event.target.value.slice(0,300);
  persist();
 }
});
