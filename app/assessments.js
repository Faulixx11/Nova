'use strict';
// A separate assessment record is not an atlas task, a memory review or a mastery claim.
const AssessmentEngine=(()=>{
 const clean=x=>typeof x==='string'?x.normalize('NFKC').trim().replace(/\s+/g,' '):'';
 const norm=x=>clean(x).toLocaleLowerCase('de');
 function validate(entries,catalog){
  const errors=[],ids=new Set(),prompts=new Set(),titles=new Set(),subjects=new Set(catalog.subjects.map(s=>s.id));
  const check=(ok,message)=>{if(!ok)errors.push(message)};
  for(const a of entries){
   check(/^(?:case|test)-[a-z0-9-]+$/.test(a.id)&&!ids.has(a.id),'Assessment ID '+a.id);ids.add(a.id);
   check(subjects.has(a.subject)&&['case','knowledge'].includes(a.kind)&&a.version===1&&a.status==='draft','Assessment metadata '+a.id);
   const title=a.kind+'|'+a.subject+'|'+norm(a.title);
   check(!!norm(a.title)&&!titles.has(title)&&Array.isArray(a.objectives)&&a.objectives.length&&a.objectives.every(clean),'Objectives/title '+a.id);titles.add(title);
   if(a.kind==='case')check(clean(a.context).length>=50&&Array.isArray(a.evidence)&&a.evidence.length>=2&&a.evidence.every(clean),'Case evidence '+a.id);
   check(Array.isArray(a.questions)&&a.questions.length>=(a.kind==='case'?2:3),'Independent question count '+a.id);
   for(const q of a.questions||[]){
    check(typeof q.id==='string'&&q.id.startsWith(a.id+'-')&&!ids.has(q.id),'Question ID '+q.id);ids.add(q.id);
    const signature=norm(q.prompt);check(signature&&!prompts.has(signature)&&!!clean(q.feedback)&&q.points===1&&Array.isArray(q.answers)&&q.answers.length===1&&!!clean(q.answers[0]),'Question content '+q.id);prompts.add(signature);
    check(q.type==='number'?/^[+-]?\d+(?:[.,]\d+)?$/.test(q.answers?.[0]):q.type==='choice'&&Array.isArray(q.options)&&q.options.length>=3&&q.options.every(clean)&&new Set(q.options.map(norm)).size===q.options.length&&q.options.includes(q.answers?.[0]),'Question format '+q.id);
   }
  }
  return errors;
 }

 // Produce deterministic, curriculum-aligned examination blueprints from existing questions.
 // These are practice examinations, not newly authored atlas tasks or secure/certified exams.
 function buildFinals(catalog,data){
  const nodeById=new Map((data.nodes||[]).map(n=>[n.id,n]));
  const validNumber=x=>typeof x==='string'&&/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(x.trim())&&Number.isFinite(Number(x.replace(',','.')));
  function eligible(q){
   if(!q||!clean(q.id)||clean(q.prompt).length<10||clean(q.feedback).length<10||!Array.isArray(q.answers)||!q.answers.length)return false;
   if(q.type==='number')return q.answers.every(validNumber)&&q.answers.every(x=>Number(x.replace(',','.'))===Number(q.answers[0].replace(',','.')));
   return q.type==='choice'&&q.answers.length===1&&Array.isArray(q.options)&&q.options.length>=3&&q.options.every(clean)&&new Set(q.options.map(norm)).size===q.options.length&&q.options.includes(q.answers[0]);
  }
  function hash(x){let h=2166136261;for(let i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
  const out=[];
  for(const s of catalog.subjects||[]){
   const courses=(s.courses||[]).slice().sort((a,b)=>b.nodeIds.length-a.nodeIds.length||a.level-b.level);
   for(const c of courses){
    if(c.nodeIds.length<2||c.nodeIds.length>50||new Set(c.nodeIds).size!==c.nodeIds.length)continue;
    const ns=c.nodeIds.map(id=>nodeById.get(id));
    if(ns.some(n=>!n||n.subject!==s.id||n.level!==c.level||!clean(n.goal)||['rejected','archived','needs_review'].includes(n.status))||new Set(ns.map(n=>n.topic)).size<2)continue;
    const pools=ns.map(n=>(n.items||[]).filter(eligible).slice().sort((a,b)=>Number(['Anwendung','Transfer'].includes(b.dimension))-Number(['Anwendung','Transfer'].includes(a.dimension))||Number(b.type==='number')-Number(a.type==='number')||a.id.localeCompare(b.id,'en')));
    if(pools.some(p=>!p.length))continue;
    const used=new Set(),families=new Set(),selected=[];
    const pick=i=>{
     const q=pools[i].find(q=>!used.has(norm(q.prompt))&&!families.has(q.family||q.id));
     if(!q)return false;used.add(norm(q.prompt));families.add(q.family||q.id);selected.push({node:ns[i],q});return true;
    };
    if(!ns.every((_,i)=>pick(i)))continue;
    for(let i=0;i<ns.length;i++)if(selected.length<100)pick(i);
    for(let i=0;i<ns.length&&selected.length<6;i++)pick(i);
    if(selected.length<6||!selected.some(({q})=>['Anwendung','Transfer'].includes(q.dimension)))continue;
    const signature=JSON.stringify(selected.map(({node,q})=>[node.id,node.version,node.goal,q.id,q.prompt,q.answers,q.options,q.feedback]));
    const id='final-s'+s.id+'-l'+c.level+'-'+hash(signature);
    const questions=selected.map(({node,q},i)=>({id:id+'-'+(i+1),sourceNode:node.id,sourceItem:q.id,objective:node.goal,type:q.type,prompt:q.prompt,answers:[q.answers[0]],...(q.type==='choice'?{options:q.options.slice()}:{}),feedback:q.feedback,points:1,dimension:q.dimension}));
    out.push({id,subject:s.id,kind:'final',version:1,level:c.level,title:s.title+' · Kursstufe '+c.level,objectives:ns.map(n=>n.goal),coveredNodes:ns.map(n=>n.id),questions,rubric:'Je Aufgabe ein Punkt; keine Teilpunkte. Ergebnisse werden je Lernziel ausgewiesen. Nicht beantwortete Aufgaben erhalten null Punkte. Keine zertifizierte Kompetenzbewertung.',status:'draft'});
    break; // Exactly one qualifying complete course-level blueprint per subject.
   }
  }
  return out;
 }

 function counts(entries,catalog,data={nodes:[]}){const errors=validate(entries,catalog);if(errors.length)throw Error(errors.slice(0,10).join('; '));return {caseStudies:entries.filter(a=>a.kind==='case').length,standaloneKnowledgeTests:entries.filter(a=>a.kind==='knowledge').length,assessmentQuestions:entries.reduce((n,a)=>n+a.questions.length,0),finalExams:buildFinals(catalog,data).length}}
 function grade(q,answer){
  if(q.type==='number'){
   const v=clean(answer).replace(',','.');if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(v)||!Number.isFinite(Number(v)))return null;
   return Math.abs(Number(v)-Number(q.answers[0].replace(',','.')))<1e-8?1:0;
  }
  if(q.type==='choice'&&q.options.includes(answer))return answer===q.answers[0]?1:0;
  return null;
 }
 function result(entry,answers){
  if(!Array.isArray(answers)||answers.length!==entry.questions.length)throw Error('Incomplete assessment');
  const scores=entry.questions.map((q,i)=>answers[i]===null?null:grade(q,answers[i]));
  return {score:scores.filter(x=>x===1).length,total:entry.questions.length,skipped:scores.filter(x=>x===null).length,scores};
 }
 function record(profile,entry,answers,now=Date.now()){
  const r=result(entry,answers),previous=profile.assessmentResults?.[entry.id],attempts=previous?.version===entry.version?Math.min(100000,previous.attempts+1):1;
  return {...profile,assessmentResults:{...profile.assessmentResults,[entry.id]:{version:entry.version,score:r.score,total:r.total,skipped:r.skipped,attempts,at:new Date(now).toISOString()}}};
 }
 return {validate,counts,grade,result,record,buildFinals};
})();
if(typeof module!=='undefined')module.exports=AssessmentEngine;
let cachedCourseFinals=null;
function assessmentCatalog(){if(!cachedCourseFinals)cachedCourseFinals=AssessmentEngine.buildFinals(CAT,DATA);return NOVA_ASSESSMENTS.concat(cachedCourseFinals)}
let assessmentRun=null,assessmentKind='case',assessmentSubject='all',assessmentLimit=12;
function assessmentEntry(){
 const filtered=assessmentCatalog().filter(a=>a.kind===assessmentKind),ids=new Set(filtered.map(a=>a.subject));
 const visible=filtered.filter(a=>assessmentSubject==='all'||a.subject===Number(assessmentSubject));
 return '<section class="card"><div class="eyebrow">Aktives Lernen · Eigenständige Aufgaben</div><h2>Fallstudien, Wissenstests &amp; Kursprüfungen</h2><p>Arbeite mit konkreten Situationen oder prüfe mehrere Lernziele unabhängig voneinander. Die Ergebnisse werden getrennt von deinen Lernkarten gespeichert.</p><div class="actions">'+[['case','Fallstudien'],['knowledge','Wissenstests'],['final','Kursprüfungen']].map(([key,title])=>button(title+' ('+assessmentCatalog().filter(a=>a.kind===key).length+')','assessmentKind',assessmentKind===key?'primary':'ghost',key)).join('')+'</div><label for="assessmentSubject">Wissensgebiet auswählen</label><select id="assessmentSubject"><option value="all" '+(assessmentSubject==='all'?'selected':'')+'>Alle verfügbaren Wissensgebiete</option>'+subjects.filter(s=>ids.has(s.id)).map(s=>'<option value="'+s.id+'" '+(assessmentSubject===String(s.id)?'selected':'')+'>'+esc(s.title)+'</option>').join('')+'</select><div class="grid two">' +visible.slice(0,assessmentLimit).map(a=>{const r=state.assessmentResults?.[a.id];return '<article class="card"><small>'+esc(subject(a.subject).title)+' · '+a.questions.length+' Aufgaben</small><h3>'+esc(a.title)+'</h3><p>'+esc(a.kind==='case'?a.context:a.kind==='final'?a.coveredNodes.length+' abgedeckte Lernmodule · '+a.objectives.length+' Lernziele':a.objectives.join(' · '))+'</p>'+(r?.version===a.version?'<small>Letztes Ergebnis: '+r.score+' / '+r.total+' · '+r.attempts+' Versuche</small>':'')+button('Öffnen','assessmentOpen','primary',a.id)+'</article>'}).join('')+'</div><p>'+Math.min(visible.length,assessmentLimit)+' / '+visible.length+' Einheiten sichtbar.</p>'+(visible.length>assessmentLimit?button('Weitere Einheiten anzeigen','assessmentMore','ghost'):'')+'<small>Redaktionelle Entwürfe. Fallbeispiele sind fiktiv; Ergebnisse sind keine zertifizierten Kompetenznachweise.</small></section>';
}
function assessmentView(){
 const r=assessmentRun,a=r?.entry;if(!a)return assessmentEntry();
 const title=heading(a.kind==='case'?'FALLSTUDIE':a.kind==='final'?'KURSPRÜFUNG':'WISSENSTEST',a.title,subject(a.subject).title+' · '+a.questions.length+' unabhängige Aufgaben');
 const back=button('‹ Zur Auswahl','assessmentExit','ghost');
 if(r.stage==='done'){
  const result=AssessmentEngine.result(a,r.answers);
  const coverage=a.kind==='final'?'<section class="card"><h3>Ergebnis nach Lernmodul</h3><p>'+esc(a.rubric)+'</p>'+a.coveredNodes.map(id=>{const ix=a.questions.map((q,i)=>q.sourceNode===id?i:-1).filter(i=>i>=0);return '<p><strong>'+esc(node(id)?.title||id)+'</strong>: '+ix.filter(i=>result.scores[i]===1).length+' / '+ix.length+'</p>'}).join('')+'</section>':'';
  return title+back+coverage+'<section class="card"><div class="eyebrow">Auswertung</div><h2 id="assessmentScore">'+result.score+' / '+result.total+' richtig</h2><p>'+result.skipped+' übersprungen oder nicht bewertet. Jede Aufgabe zählt einen Punkt.</p>'+a.questions.map((q,i)=>'<details><summary>'+esc(q.prompt)+' · '+(result.scores[i]===1?'Richtig':result.scores[i]===0?'Nicht richtig':'Übersprungen')+'</summary><p>Deine Antwort: '+esc(r.answers[i]??'Übersprungen')+'</p><p><strong>Musterlösung:</strong> '+esc(q.answers[0])+'</p><p>'+esc(q.feedback)+'</p></details>').join('')+'<div class="actions">'+button('Erneut versuchen','assessmentOpen','primary',a.id)+button('Weitere Einheiten','assessmentExit','ghost')+'</div></section>';
 }
 const i=r.answers.length,q=a.questions[i],progress='<div class="bar" role="progressbar" aria-label="Aufgabenfortschritt" aria-valuenow="'+i+'" aria-valuemax="'+a.questions.length+'" aria-valuemin="0"><span style="width:'+100*i/a.questions.length+'%"></span></div>';
 const context=a.kind==='case'?'<section class="card"><h2>Situation</h2><p>'+esc(a.context)+'</p><h3>Vorliegende Informationen</h3><ul>'+a.evidence.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul></section>':'<section class="card"><details><summary>Lernziele ('+a.objectives.length+')</summary><ul>'+a.objectives.map(e=>'<li>'+esc(e)+'</li>') .join('')+'</ul></details>'+(a.kind==='final'?'<p>'+esc(a.rubric)+'</p>':'')+'<small>Die Lösungen erscheinen erst nach Abschluss.</small></section>';
 return title+back+context+'<section class="card"><div class="row between"><small>Aufgabe '+(i+1)+' / '+a.questions.length+'</small><small>1 Punkt</small></div>'+progress+'<h2 id="assessmentQuestion">'+esc(q.prompt)+'</h2>'+(q.type==='choice'?'<div class="actions" role="group" aria-labelledby="assessmentQuestion">'+q.options.map((o,j)=>'<button type="button" class="'+(r.answer===o?'primary':'ghost')+'" data-action="assessmentPick" data-id="'+j+'" aria-pressed="'+(r.answer===o)+'">'+esc(o)+'</button>').join('')+'</div>':'<label for="assessmentAnswer">Numerische Antwort (ohne Einheit)</label><input id="assessmentAnswer" inputmode="decimal" autocomplete="off" value="'+esc(r.answer)+'">')+'<div class="actions">'+button('Antwort abgeben','assessmentSubmit','primary')+button('Überspringen','assessmentSkip','ghost')+'</div></section>';
}
function assessmentAction(action,id){
 if(!action.startsWith('assessment'))return false;
 if(action==='assessmentMore'){assessmentLimit+=12;render();return true}
 if(action==='assessmentExit'){assessmentRun=null;msg('');render();return true}
 if(action==='assessmentKind'){if(['case','knowledge','final'].includes(id)){assessmentKind=id;assessmentSubject='all';assessmentLimit=12;assessmentRun=null;render()}return true}
 if(action==='assessmentSubject'){assessmentSubject=id==='all'||subjects.some(s=>String(s.id)===id)?id:'all';assessmentLimit=12;render();$('assessmentSubject')?.focus();return true}
 if(action==='assessmentOpen'){
  const a=assessmentCatalog().find(a=>a.id===id);if(!a)return true;if(a.kind==='final'&&a.coveredNodes.some(id=>state.paused.includes(id))){msg('Mindestens ein Lernmodul dieses Kurses ist pausiert. Hebe die Pause auf oder wähle eine andere Prüfung.');return true}
  assessmentRun={entry:a,answers:[],answer:'',stage:'question'};msg('');render();$('assessmentQuestion')?.scrollIntoView({block:'nearest'});return true;
 }
 const r=assessmentRun;if(!r||r.stage!=='question')return true;const q=r.entry.questions[r.answers.length];
 if(action==='assessmentPick'&&q.type==='choice'){if(q.options[Number(id)]!==undefined)r.answer=q.options[Number(id)];render();document.querySelector('[data-action="assessmentPick"][data-id="'+Number(id)+'"]')?.focus();return true}
 if(action==='assessmentSubmit'||action==='assessmentSkip'){
  const answer=action==='assessmentSkip'?null:q.type==='number'?$('assessmentAnswer')?.value??'':r.answer;
  if(action==='assessmentSubmit'&&AssessmentEngine.grade(q,answer)===null){msg('Bitte eine gültige Antwort eingeben oder die Aufgabe überspringen.');return true}
  r.answers.push(answer);r.answer='';msg('');
  if(r.answers.length===r.entry.questions.length){r.stage='done';state=AssessmentEngine.record(state,r.entry,r.answers);persist()}
  render();return true;
 }
 return true;
}
