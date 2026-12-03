'use strict';
const $=id=>document.getElementById(id), E=Engine, esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const config={name:'NOVA',version:'2.0-dev',preview:true};let state=E.initial(), db=null, durable=false, page='heute', selected=null, session=null, category='all', query='', available=false, pending=null;
let learnListLimit=80;const categories=CAT.categories, subjects=CAT.subjects, nodes=DATA.nodes.filter(n=>!['rejected','archived','needs_review'].includes(n.status)), subjectIndex=new Map(subjects.map(s=>[s.id,s])), nodeIndex=new Map(nodes.map(n=>[n.id,n])), categoryIndex=new Map(categories.map(c=>[c.id,c])), subjectNodes=new Map(subjects.map(s=>[s.id,[]])), subject=id=>subjectIndex.get(Number(id)), node=id=>nodeIndex.get(id), cat=id=>categoryIndex.get(id), bySubject=id=>(subjectNodes.get(id)||[]).slice(), navs=[['heute','Heute','◉'],['entdecken','Entdecken','◇'],['lernen','Lernen','▤'],['training','Training','▷'],['play','NOVA PLAY','✦'],['lab','Knowledge Lab','◈'],['wiederholen','Wiederholen','↻'],['karten','Karteikarten','▤'],['atlas','Wissensatlas','◇'],['wissen','Wissen','⌘'],['analyse','Analyse','▥'],['profil','Profil','◌'],['settings','Einstellungen','⚙'],['lernreise','Lernpfad','▤'],['forge','Werkstätten','◇'],['reality','Simulationen','◈'],['fehler','Fehlerbibliothek','▥'],['transfer','Transfer','↻'],['himmelsarchiv','Himmelsarchiv','◈'],['themenlabor','Themenlabor','◇'],['origin','KI-Recherche','◇']];
for(const n of nodes)subjectNodes.get(n.subject)?.push(n);
const button=(text,action,cls='',id='')=>`<button type="button" class="${cls}" data-action="${esc(action)}" data-id="${esc(id)}">${esc(text)}</button>`;const heading=(k,t,desc)=>`<div class="eyebrow">${esc(k)}</div><h1>${esc(t)}</h1><p>${esc(desc)}</p>`;const banner=()=>`<div class="banner">Entwicklungsstand: Lerninhalte sind lokale Entwürfe. Übungsergebnisse sind keine fachlich freigegebenen Kompetenznachweise.</div>`;
const sourceLink=n=>/^https?:\/\//.test(n.source||'')?`<a href="${esc(n.source)}" target="_blank" rel="noopener noreferrer">${n.sourceStatus==='general_research_pointer'?'Allgemeiner Rechercheeinstieg (kein Einzelbeleg)':'Quellenhinweis (ungeprüft)'}</a>`:'<span class="muted">Fachquelle noch nicht recherchiert.</span>';
const fmt=v=>new Date(v).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'});
function focusHeading() {
 const heading=$('app').querySelector('h1');
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
}
function nav(p) {
 courseSelection=null;
 page=p;
 session=null;
 if(p!=='karten')flashRun=null;
 if(p!=='play')adventureOpenId=null;
 if(p!=='training')assessmentRun=null;
 selected=null;
 query='';
 location.hash=p;
 render();
 window.scrollTo(0,0);
 focusHeading();
}
function msg(s){$('notice').hidden=!s;$('notice').textContent=s||''}
function readLocal(){try{const d=JSON.parse(localStorage.getItem('nova-os-v1'));if(E.validBackup(d)){state=d;durable=true;return true}return false}catch{return false}}
// IndexedDB commits asynchronously. Keep only an unfinished write across a tab reload.
let pendingWrite=null, committedLocal=null, saveLoop=null;
const recoveryKey = 'nova-pending-profile-v1';
function keepPendingWrite() {
 if (!pendingWrite) return;
 try {sessionStorage.setItem(recoveryKey, JSON.stringify(pendingWrite))} catch {}
}
window.addEventListener('pagehide',keepPendingWrite);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')keepPendingWrite()});
async function openDB() {
 let stored = null;
 try {
  db = await new Promise((ok,no)=>{
   const r = indexedDB.open('nova-knowledge-os',1);
   r.onupgradeneeded=()=>r.result.createObjectStore('user');
   r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('blocked'));
  });
  stored = await new Promise((ok,no)=>{
   const r=db.transaction('user').objectStore('user').get('profile');
   r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);
  });
 } catch {db=null}
 if (E.validBackup(stored)) {state=stored;durable=true}
 else readLocal();
 committedLocal=structuredClone(state);
 try {
  const raw=sessionStorage.getItem(recoveryKey);
  const saved=raw&&JSON.parse(raw);
  if(E.validBackup(saved?.base)&&E.validBackup(saved?.snapshot)){
   if(saved.snapshot.profileWrite!==state.profileWrite&&saved.base.profileGeneration===state.profileGeneration){
    state=saved.snapshot;
    committedLocal=saved.base;
    await persist(saved.replace===true);
    return;
   }
  }else if(E.validBackup(saved)&&saved.savedRevision>(state.savedRevision||0)&&!state.profileGeneration){
   state=saved;
   await persist();
   return;
  }
  sessionStorage.removeItem(recoveryKey);
 } catch {}
 if(!durable)await persist();
}
function resolveProfileWrite(write,latest){
 if(!E.validBackup(latest))return write.snapshot;
 if(write.replace)return {...write.snapshot,savedRevision:Math.max(write.snapshot.savedRevision,(latest.savedRevision||0)+1)};
 if(write.base.profileGeneration!==latest.profileGeneration)throw Error('Profil wurde in einem anderen Tab ersetzt.');
 return NovaKnowledge.mergeProfile(write.base,write.snapshot,latest);
}
async function writeProfile(write){
 if(db)return new Promise((ok,no)=>{
  const transaction=db.transaction('user','readwrite');
  const user=transaction.objectStore('user');
  const lookup=user.get('profile');
  let resolved;
  transaction.oncomplete=()=>ok(resolved);
  transaction.onabort=transaction.onerror=()=>no(transaction.error);
  lookup.onsuccess=()=>{
   try{
    resolved=resolveProfileWrite(write,lookup.result);
    user.put(resolved,'profile');
   }catch(error){no(error);transaction.abort()}
  };
 });
 const writeLocal=()=>{
  let latest=null;
  try{latest=JSON.parse(localStorage.getItem('nova-os-v1'))}catch{}
  const resolved=resolveProfileWrite(write,latest);
  localStorage.setItem('nova-os-v1',JSON.stringify(resolved));
  return resolved;
 };
 if(navigator.locks)return navigator.locks.request('nova-write-profile',writeLocal);
 return writeLocal();
}
async function flushProfileWrites(){
 try{
  while(pendingWrite){
   const write=pendingWrite;
   const saved=await writeProfile(write);
   committedLocal=write.snapshot;
   if(pendingWrite===write){
    state=saved;
    committedLocal=structuredClone(saved);
    pendingWrite=null;
    try{sessionStorage.removeItem(recoveryKey)}catch{}
   }else{
    pendingWrite={...pendingWrite,base:committedLocal,
     replace:pendingWrite.replace&&pendingWrite.snapshot.profileGeneration!==write.snapshot.profileGeneration};
   }
   durable=true;
  }
 }catch(error){
  keepPendingWrite();
  durable=false;
  msg(error?.message==='Profil wurde in einem anderen Tab ersetzt.'
   ?'Das Profil wurde in einem anderen Tab ersetzt. Exportiere diesen Stand oder lade den Tab neu.'
   :'Speicherung fehlgeschlagen. Exportiere dein Profil, um Datenverlust zu vermeiden.');
 }finally{saveLoop=null}
}
function persist(replace=false) {
 rememberKnowledgeAtlas(session);
 state.savedRevision=Math.max(Date.now(),(state.savedRevision||0)+1);
 state.profileWrite=knowledgeEventId();
 if(replace)state.profileGeneration=state.profileWrite;
 pendingWrite={base:pendingWrite?.base||committedLocal||E.initial(),snapshot:structuredClone(state),replace:replace||pendingWrite?.replace===true};
 saveLoop??=flushProfileWrites();
 return saveLoop;
}
function metric(label,v,desc){return `<div class="card"><span class="muted">${esc(label)}</span><div class="metric">${esc(v)}</div><small>${esc(desc)}</small></div>`}
function nodeLine(n,extra=''){return `<div class="line row between"><div><strong>${esc(n.title)}</strong><div class="muted">${esc(subject(n.subject).title)} · ${esc(E.stateLabel(state,n))} · ${n.items.length} Aufgaben</div>${extra}</div><div class="actions">${button('Öffnen','start','',n.id)}${foundryEntry(n)}</div></div>`}
function home(){
 const rec=E.recommend(state,nodes), due=E.due(state,nodes), best=rec[0];
 const today=new Date().toDateString(), attemptsToday=state.attempts.filter(a=>new Date(a.at).toDateString()===today).length;
 return heading('Dein Lernraum','Wissen, das bleibt.','Wähle deine nächste Entdeckung. Verstehe Zusammenhänge und trainiere nachhaltig.')
+`<section class="hero"><div class="nova-hero-content"><div class="eyebrow">${best?'Empfohlener nächster Schritt':'Deine Lernreise'}</div><h2>${esc(best?.node.title||'Entdecke ein Wissensgebiet')}</h2><p>${esc(best?.reason||'Wähle ein Wissensgebiet und probiere die gekennzeichneten Lernentwürfe aus')}. ${esc(best?.node.goal||'')}</p><div class="actions">${best?button(best.review?'Wiederholung starten':'Lektion öffnen',best.review?'review':'start','primary',best.review?.item||best.node.id):button('Entdecken','nav','primary','entdecken')}${best?button('Alle Lerngebiete','nav','ghost','entdecken'):''}</div></div><div class="nova-constellation" aria-hidden="true"><span>✦</span><i></i><i></i><i></i></div></section>`
+`<div class="grid nova-home-metrics">${metric('Heute bearbeitet',attemptsToday,'Versuche, kein Tageszwang')}${metric('Fällige Wiederholungen',due.length,'Fachübergreifende Warteschlange')}${metric('Wissensgebiete',subjects.length,`${nodes.length} Lernknoten im Entwurf`)}</div>`
+`<section class="card nova-session-settings"><div class="eyebrow">Dein Lernrhythmus</div><h2>Wie viel Zeit hast du?</h2><div class="row">${[5,10,15,20,30,45,60].map(m=>button(m+' Min.','minutes',state.minutes===m?'primary':'',m)).join('')}</div>${customTimeControl()}<small>Freiwillige Orientierung – du kannst jederzeit pausieren.</small></section>`
+adaptivePreview()
+`<div class="split"><section><h2>Deine Empfehlungen</h2><div class="card">${rec.map(r=>nodeLine(r.node,`<small>${esc(r.reason)}</small>`)).join('')||'Sobald fachlich geprüfte Module zu deinem Lernstand passen, findest du sie hier.'}</div></section><section><h2>Lernziele</h2><div class="card">${state.goals.length?state.goals.map(id=>`<div class="line row between"><span>${esc(subject(id)?.title||id)}</span>${button('Ansehen','subject','',id)}</div>`).join(''):'<p>Du hast noch keine Ziele gewählt. Entdecke ein Fach und setze ein Lernziel.</p>'}${button('Ziele verwalten','nav','ghost','entdecken')}</div></section></div>`+banner();
}
const icons=['Aa','∑','◎','⌘','§','◷','◈','↗','✚','♫','◇'];
function filtered(){let q=query.toLowerCase();return subjects.filter(s=>(category==='all'||s.category===Number(category))&&(!available||s.nodeCount>0)&&(!q||[s.title,s.description,...bySubject(s.id).map(n=>n.title)].join(' ').toLowerCase().includes(q)));}
function cards(){return universeCards()}
function discover(){return heading('ATLAS · Wissenskatalog','Entdecken',subjects.length+' Wissensgebiete · geordnete Kurse, umfangreiche Lehrtexte und freie Themenwahl.')+`<div class="toolbar"><input aria-label="Wissensgebiete suchen" id="search" type="search" placeholder="Fach oder Thema suchen …" value="${esc(query)}"><select id="category" aria-label="Kategorie"><option value="all">Alle Kategorien</option>${categories.map(c=>`<option value="${c.id}" ${String(c.id)===category?'selected':''}>${esc(c.title)}</option>`).join('')}</select><label class="row"><input id="available" type="checkbox" ${available?'checked':''}> Nur mit Lerninhalten</label></div><div id="results">${cards()}</div>`}
function tree(t,sid){
 const n=node(t.id);
 const entry=intelligenceEntry(n?'node:'+n.id:'topic:'+sid+':'+t.id);
 const children=(t.children||[]).map(child=>tree(child,sid)).join('');
 if(n)return `<div class="line"><div class="row between"><span>${esc(t.title)} <small>Entwurf</small></span>${button('Lernen','start','',n.id)}</div>${entry}</div>${children}`;
 return `<details ${children?'open':''}><summary>${esc(t.title)} <small>${children?'· '+t.children.length+' Unterthema':'· geplant'}</small></summary>${entry}<div class="tree">${children||'<p>Noch kein Lernknoten erstellt.</p>'}</div></details>`;
}
function detail(){return universeDetail()}
function learning(){if(session)return sessionView()+knowledgeAtlasFeedback(session)+districtFeedback(session);return heading('SYNAPSE','Lernen','Wähle einen Lernknoten oder starte eine verfügbare Lernstrecke. Die Bewertung basiert auf tatsächlichen Antworten.')+originEntry()+knowledgeHomeEntry()+banner()+`<div class="card">${nodes.slice(0,learnListLimit).map(n=>nodeLine(n)).join('')+(learnListLimit<nodes.length?button('Weitere Lernmodule anzeigen','moreLearn','ghost'):'')}</div>`}
function start(nid,mode='learn',qid=null,ids=null){depthTab='understand';let n=node(nid);if(!n)return;let tasks=ids||n.items.map(i=>({node:n.id,item:i.id}));if(qid){if(qid.endsWith('-foundry1-review'))qid=NovaFoundry.resolve(n,qid,variantSeed())?.id||qid;if(qid.endsWith('-g07-review'))qid=InfinityEngine.make(nid,variantSeed(),2)?.id||qid;if(!getItem(n,qid))return;tasks=[{node:nid,item:qid}];}session={nid,mode,tasks,index:0,stage:mode==='learn'||mode==='reality-intervention'||mode==='adaptive'&&tasks[0]?.intro?'intro':'question',hint:false,answer:'',result:null,answers:[],responses:[],guideStep:0,helpLevel:0};page='lernen';selected=null;location.hash='lernen';if(mode==='learn'||mode==='reality-intervention'||mode==='adaptive'&&tasks[0]?.intro){state={...state,seen:{...state.seen,[n.id]:new Date().toISOString()}};persist()}render();window.scrollTo(0,0);if(mode==='learn')foundryPrime(n)}
function structuredView(q,s){
 if(q.type==='order'||q.type==='match')return activeStructuredView(q,s);
 let a;try{a=JSON.parse(s.answer);if(!Array.isArray(a))a=[]}catch{a=[]}
 const disabled=s.stage==='feedback'?' disabled':'',value=i=>a[i]??'';
 if(q.type==='estimate')return '<fieldset class="structured-fields estimate-fields"><legend>Gib einen Schätzbereich an.</legend>'+
  ['Untergrenze','Obergrenze'].map((label,i)=>'<label>'+label+'<input type="text" inputmode="decimal" autocomplete="off" data-structured="estimate" value="'+esc(value(i))+'"'+disabled+'></label>').join('')+
  '<small>Der Abstand zwischen den Grenzen darf höchstens '+esc(q.maxWidth.toLocaleString('de-DE'))+' betragen.</small></fieldset>';
 if(q.type==='multi')return '<fieldset class="structured-fields"><legend>Wähle alle zutreffenden Aussagen.</legend>'+q.options.map((x,i)=>'<label class="structured-option"><input type="checkbox" data-structured="multi" value="'+i+'"'+(a.includes(i)?' checked':'')+disabled+'><span>'+esc(x)+'</span></label>').join('')+'</fieldset>';
 if(q.type==='cloze')return '<div class="structured-fields"><p>Ergänze jede Lücke.</p>'+q.parts.map((x,i)=>esc(x)+(i<q.blanks.length?'<label class="cloze-field"><span class="sr-only">Lücke '+(i+1)+'</span><input type="text" data-structured="cloze" value="'+esc(value(i))+'" autocomplete="off" placeholder="Lücke '+(i+1)+'"'+disabled+'></label>':'')).join('')+'</div>';
 const labels=q.type==='match'?q.left:q.options.map((_,i)=>'Position '+(i+1));
 return '<fieldset class="structured-fields"><legend>'+ (q.type==='match'?'Ordne die passenden Begriffe zu.':'Wähle für jede Position einen unterschiedlichen Schritt.')+'</legend>'+labels.map((label,i)=>'<label class="structured-row"><span>'+esc(label)+'</span><select data-structured="'+q.type+'"'+disabled+'><option value="">Bitte wählen</option>'+q.options.map((o,j)=>'<option value="'+j+'"'+(value(i)===j?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select></label>').join('')+'</fieldset>';
}
function updateStructuredAnswer(){
 if(!session||session.stage!=='question')return;
 const q=getItem(node(session.tasks[session.index].node),session.tasks[session.index].item);if(!E.isStructured(q))return;
 const fields=Array.from(document.querySelectorAll('[data-structured]'));
 const a=q.type==='multi'?fields.filter(el=>el.checked).map(el=>Number(el.value)):fields.map(el=>['cloze','estimate'].includes(q.type)?el.value:el.value===''?null:Number(el.value));
 session.answer=JSON.stringify(a);state.resume=structuredClone(session);persist();
}
function sessionView(){let s=session,n=node(s.tasks[s.index]?.node||s.nid),q=getItem(n,s.tasks[s.index]?.item);const top=`<div class="learn"><div class="row between">${s.mode==='reality-intervention'?button('‹ Zurück zur Simulation','nav','ghost','reality'):s.mode==='foundry'?button('‹ Zum Themenlabor','nav','ghost','themenlabor'):s.mode==='district'?button('‹ Zur Siedlung','nav','ghost','himmelsarchiv'):s.knowledgeStep?button('‹ Zur Lernreise','kos-route','ghost'):button('‹ Lernübersicht','exit','ghost')}<span class="pill">${String(s.mode).startsWith('play-')?esc(playName(s.mode)):s.mode==='field-mission'?'Mission · Das Feldbuch':s.mode==='district'?'Lernauftrag · Himmelsarchiv':s.mode==='adaptive'?'Adaptive Lerneinheit':s.mode==='diagnostic'?'Wissenscheck':s.mode==='review'?'Wiederholung':s.mode==='practice'?'Training':s.mode==='exam'?'Prüfung':'Lerneinheit'} · Entwurf</span></div>`;if(s.stage==='done'&&s.mode==='field-mission')return fieldSummary(s,top);if(s.stage==='done'&&s.diagnostic)return diagnosticSummary(s,top);if(s.stage==='done'&&String(s.mode).startsWith('play-'))return playSummary(s,top);if(s.stage==='done'&&s.mode==='exam')return examSummary(s,top);if(s.stage==='done'){let correct=s.answers.filter(x=>x===1).length;return top+heading('Lernabschluss','Einheit abgeschlossen',`${correct} von ${s.answers.length} Antworten automatisch als richtig bewertet.`)+`<div class="card"><p>Unbewertbare Freitextantworten bleiben offen. Für geeignete freie und numerische Abrufe wurden Wiederholungen geplant. Wiedererkennung und offene Antworten erzeugen keinen selbstständigen Abrufnachweis.</p>${s.knowledgeStep?button('Zur Lernreise','kos-route','primary'):''} ${button('Zum Lernmodul','start','',s.nid)} ${button('Zur Übersicht','nav','primary','heute')} ${button('Wiederholungen','nav','','wiederholen')}</div></div>`}if(s.stage==='intro')return s.bookMode?bookView(n,top):infinityView(n,top.replace('</span></div>','</span></div><div class="actions">'+button('Lehrbuchmodus','bookToggle','ghost',n.id)+'</div>')+courseNav(n));if(s.stage==='intro')return top+heading(subject(n.subject).title,n.title,n.goal)+`<div class="card"><div class="eyebrow">01 · Kernprinzip</div><p class="lesson-body">${esc(n.explanation)}</p>${lessonVisual(n)}<div class="callout"><strong>Beispiel</strong><p>${esc(n.example)}</p></div><h3>Typische Verwechslung</h3><p>${esc(n.trap)}</p>${n.prerequisites?.length?`<div class="callout"><strong>Fachliche Voraussetzungen</strong>${n.prerequisites.map(id=>node(id)?nodeLine(node(id)):'').join('')}</div>`:''}${n.deepening?`<h3>Vertiefung</h3><p>${esc(n.deepening)}</p>`:''}${n.transfer?`<details><summary>Transfer & Selbstkontrolle</summary><p>${esc(n.transfer.prompt)}</p><details><summary>Musterlösung ansehen</summary><p>${esc(n.transfer.solution)}</p></details></details>`:''}<details><summary>Quellenhinweis (Prüfung offen)</summary>${sourceLink(n)}</details><div class="actions">${button('Übungen starten','begin','primary')}${button((state.favorites||[]).includes(n.id)?'Aus Sammlung entfernen':'Merken','favorite','',n.id)}${button(state.paused.includes(n.id)?'Wiederholungen aktivieren':'Wiederholungen pausieren','pause','',n.id)}</div></div></div>`;return top+heading(subject(n.subject).title,n.title,`Aufgabe ${s.index+1} von ${s.diagnostic?'höchstens '+s.diagnostic.limit:s.tasks.length} · ${q.type==='choice'?'Wiedererkennung':q.dimension}${q.level!==undefined?' · '+levelNames[q.level]:''}${s.mode==='exam'?' · '+(q.points||1)+' P.':''}`)+`<div class="bar"><span style="width:${100*s.index/s.tasks.length}%"></span></div><div class="card">${s.mode==='field-mission'?fieldContext(s):''}<h2 style="margin-top:0">${esc(q.prompt)}</h2>${n.reading?readingView(n):''}${E.isStructured(q)?structuredView(q,s):q.type==='open'?`<label class="muted" for="answer">Eigene Begründung oder Lösungsweg (Selbstkontrolle, keine automatische Bewertung)</label><textarea id="answer" rows="6" ${s.stage==='feedback'?'disabled':''}>${esc(s.answer)}</textarea>`:q.type==='choice'?q.options.map(a=>`<button class="option ${s.answer===a?'selected':''}" data-action="choose" data-id="${esc(a)}" ${s.stage==='feedback'?'disabled':''}>${esc(a)}</button>`).join(''):`<label class="muted" for="answer">${q.type==='number'?'Zahl eingeben (ohne Einheit)':'Kurze freie Antwort'}</label><input id="answer" type="text" autocomplete="off" value="${esc(s.answer)}" ${s.stage==='feedback'?'disabled':''}>`}${s.hint?`<div class="callout"><strong>Hinweis</strong><p>${esc(s.helpLevel>=3?'Musterlösung: '+q.answers.join(' / '):s.helpLevel>=2?(q.feedback||q.hint):q.hint)}</p></div>`:''}${s.stage==='feedback'?`<div class="feedback"><h3 class="${s.result===1?'good':s.result===0?'bad':''}">${s.result===1?'Richtig':s.result===0?'Noch nicht richtig':'Nicht automatisch bewertbar'}</h3><p>${q.type==='estimate'?'<strong>'+esc(E.estimateFeedback(q,s.answer))+'</strong> ':''}${esc(q.feedback)}</p><small>${q.type==='open'?'Selbstkontrolle: Vergleiche deine Begründung und die fachlichen Schritte. Keine Kompetenzpunkte vergeben.':'Erwartete Antwort: '+esc(q.answers.join(' / '))}</small></div>${s.result===1&&!s.hint&&E.isRetrieval(q)&&s.reviewAt?`<div class="callout"><small>Wie anspruchsvoll war der selbstständige Abruf?</small><div class="actions">${[['Hard','Schwierig'],['Good','Normal'],['Easy','Leicht']].map(([r,t])=>button(t,'memoryRating',s.rating===r?'primary':'',r)).join('')}</div></div>`:''}${s.result!==1&&q.type!=='open'&&s.mode!=='exam'?button(s.repair?'Erklärung schließen':'Erklärung noch einmal ansehen','repair','ghost'):''}${s.repair?`<div class="callout"><strong>Kernprinzip</strong><p>${esc(n.explanation)}</p><p>${esc(n.example)}</p><p>${esc(n.trap)}</p></div>`:''}${button(s.index+1===s.tasks.length?'Einheit abschließen':'Nächste Aufgabe','next','primary')}${q.generated&&s.mode!=='exam'?button('Weitere neue Variante','generate','',n.id):''}`:`<div class="actions">${button(s.mode==='exam'?'Antwort abgeben':q.type==='open'?'Mit Musterlösung vergleichen':'Antwort prüfen','submit','primary')}${s.mode==='exam'?'':button(s.helpLevel>=2?'Musterlösung ansehen':s.helpLevel===1?'Weitere Hilfe':'Hinweis','hint')}${button('Überspringen','skip','ghost')}</div>`}${s.mode==='exam'?'':button('KI zur Aufgabe fragen','intel-task','ghost')}</div></div>`}
function reviews(){let rs=Object.values(state.reviews).filter(r=>node(r.node)&&!state.paused.includes(r.node)),due=E.due(state,nodes),future=rs.filter(r=>Date.parse(r.due)>Date.now()).sort((a,b)=>a.due.localeCompare(b.due));const list=arr=>arr.map(r=>`<div class="line row between"><div><strong>${esc(node(r.node).title)}</strong><div class="muted">${esc(subject(node(r.node).subject).title)} · ${esc(fmt(r.due))}${E.recall(r)===null?' · Alttermin':` · geschätzter Abruf ${Math.round(E.recall(r)*100)} %`}</div></div>${button('Üben','review','',r.item)}</div>`).join('');return heading('MEMORY 2.0','Wiederholen','Geschätzte Abrufwahrscheinlichkeit · FSRS-6-Gedächtnismodell mit Standardparametern.')+echoPanel()+flashcardEntry()+memoryPanel(rs)+`<div class="grid two">${metric('Fällig',due.length,'Jetzt bearbeitbar')}${metric('Demnächst',future.length,'Künftige Aufgaben')}</div><h2>Jetzt wiederholen</h2>${due.length?button('Kurze Wiederholungsrunde','reviewRound','primary'):''}<div class="card">${list(due)||'<p>Keine fälligen Aufgaben. Lerne neue Inhalte oder beende deine Einheit.</p>'}</div><h2>Geplante Wiederholungen</h2><div class="card">${list(future)||'<p>Noch keine Termine geplant.</p>'}</div><h2>Pausierte Themen</h2><div class="card">${state.paused.map(id=>node(id)?`<div class="line row between">${esc(node(id).title)}${button('Aktivieren','pause','',id)}</div>`:'').join('')||'<p>Keine pausierten Themen.</p>'}</div>`}
function knowledgeResults(){let q=query.toLowerCase();let hits=nodes.filter(n=>!q||[n.title,n.explanation,subject(n.subject).title].join(' ').toLowerCase().includes(q));return `<div id="origin-search-results">${originSearch(query)}</div>`+`<div class="muted">${hits.length} Treffer</div>`+ (hits.slice(0,libraryLimit).map(n=>`<details class="card"><summary><strong>${esc(n.title)}</strong> <small>· ${esc(subject(n.subject).title)}</small></summary><p>${esc(n.explanation)}</p><p><strong>Beispiel:</strong> ${esc(n.example)}</p>${sourceLink(n)}<div class="actions">${button('Üben','start','',n.id)}${foundryEntry(n)}${intelligenceEntry('node:'+n.id)}${button((state.favorites||[]).includes(n.id)?'Gemerkt ✓':'Merken','favorite','',n.id)}</div></details>`).join('')||'<p>Keine passenden Lerninhalte.</p>')+(hits.length>libraryLimit?button('Weitere Ergebnisse anzeigen','moreLibrary',''): '')}
function knowledge(){return heading('ATLAS · Bibliothek','Wissen','Schlage Kernprinzipien nach, unabhängig von deinem Lernpfad.')+`<div class="toolbar"><input id="knowledgeSearch" aria-label="Wissen suchen" type="search" placeholder="Wissensknoten oder Begriff …" value="${esc(query)}"></div><div id="knowledgeResults" class="searchResults">${knowledgeResults()}</div><h2>Gemerktes Wissen</h2><div class="card">${(state.favorites||[]).map(id=>node(id)?nodeLine(node(id)):'').join('')||'<p>Noch keine gespeicherten Lerninhalte.</p>'}</div><h2>Private Notizen</h2><div class="card"><label for="noteTitle">Titel</label><input id="noteTitle" type="text"><label for="noteText">Notiz</label><textarea id="noteText" rows="3"></textarea><div class="actions">${button('Notiz speichern','note','primary')}</div>${state.notes.map((n,i)=>`<div class="line" id="private-note-${i}"><strong>${esc(n.title)}</strong><p>${esc(n.text)}</p>${button('Entfernen','deleteNote','ghost',i)}</div>`).join('')}</div>`}
function profile(){const attemptedNodes=new Set(state.attempts.map(a=>a.node));let active=nodes.filter(n=>state.seen[n.id]||attemptedNodes.has(n.id));return heading('KNOWLEDGE PASSPORT','Dein Wissensprofil','Private Lernhistorie und vorläufige Evidenz. Unbekanntes Wissen wird nicht als falsch gewertet.')+`<div class="grid">${metric('Entdeckte Lernknoten',active.length,'Gesehen oder bearbeitet')}${metric('Bewertete Versuche',state.attempts.filter(a=>a.score!==null).length,'Lokale Übungsnachweise')}${metric('Anwendung in freigegebenen Modulen',active.filter(n=>n.status==='released'&&E.mastery(state,n).level>=4).length,'Ab Kompetenzstufe 4')}</div><h2>Kompetenzdimensionen</h2>${active.map(n=>{let e=E.evidence(state,n),m=E.mastery(state,n);return `<div class="card" style="margin-bottom:12px"><div class="row between"><h3>${esc(n.title)}</h3><span class="pill">Stufe ${m.level} · ${esc(m.label)}</span></div>${E.DIM.map(d=>`<div class="line"><div class="row between"><span>${esc(d)}</span><small>${e[d].count?`${e[d].count} Versuche · ${e[d].independent} unabhängige Erfolge`:'Unbekannt'}</small></div></div>`).join('')}</div>`}).join('')||'<div class="card empty">Bearbeite eine Aufgabe, um erste Übungsnachweise zu sehen.</div>'}<h2>Lernhistorie</h2><div class="card tablewrap"><table><thead><tr><th>Zeitpunkt</th><th>Thema</th><th>Ergebnis</th><th>Gewicht</th></tr></thead><tbody>${state.attempts.slice(-30).reverse().map(a=>`<tr><td>${esc(fmt(a.at))}</td><td>${esc(node(a.node)?.title||a.node)}</td><td>${a.score===1?'Richtig':a.score===0?'Falsch':a.score===null?'Offen':Math.round(a.score*100)+' %'}</td><td>${a.weight.toFixed(2)}</td></tr>`).join('')}</tbody></table>${state.attempts.length?'':'<p>Noch keine Versuche.</p>'}</div><h2>Daten & Einstellungen</h2><div class="card"><p>Speicher: ${db?'IndexedDB':durable?'LocalStorage':'Nur Sitzung'}. Keine externe Übertragung.</p><div class="actions">${button('JSON-Backup exportieren','export','primary')}${button('Backup importieren','import')}${button('Lokale Daten löschen','reset','danger')}</div><input id="backup" type="file" accept="application/json,.json" hidden><div id="importPreview"></div><p class="muted">Import ersetzt erst nach Bestätigung das Profil. Die Backup-Datei bleibt bei dir.</p></div>`+banner()}
const secondarySections={training:'lernen',play:'lernen',lab:'lernen',karten:'wiederholen',atlas:'entdecken',analyse:'profil',settings:'profil',lernreise:'lernen',forge:'lernen',reality:'lernen',fehler:'wiederholen',transfer:'wiederholen',himmelsarchiv:'entdecken',themenlabor:'wissen',origin:'lernen'};
function sectionFor(id){return secondarySections[id]||id}
function sectionTools(id){
 const links=navs.filter(([key])=>secondarySections[key]===id && !['lab','karten','forge','reality','fehler','transfer','himmelsarchiv','themenlabor'].includes(key) && (key!=='play'||playEnabled()));
 return links.length?'<div class="section-tools" aria-label="Weitere Ansichten">'+links.map(([key,label])=>button(label,'nav','ghost',key)).join('')+'</div>':'';
}
function render(){let views={heute:enhancedHome,play:playView,lab:labView,entdecken:()=>selected?detail():discover().replace('<div class="toolbar">',districtEntry()+knowledgeDiscovery()+'<div class="toolbar">'),lernen:learning,wiederholen:reviews,karten:flashcardView,wissen:()=>originEntry()+knowledge()+knowledgeConnections()+materialLibrary(),profil:()=>profile()+knowledgeProfile(),training:training,atlas:atlas,analyse:()=>analytics()+knowledgeEvaluation()+universeCoverage(),settings:settings,lernreise:knowledgeRouteView,forge:()=>forgeView(),reality:()=>realityView(),fehler:debuggerView,transfer:echoView,himmelsarchiv:districtView,themenlabor:foundryView,origin:originView};const mainPage=sectionFor(page);$('nav').innerHTML=navs.filter(n=>sectionFor(n[0])===n[0]).map(([id,label,ico])=>`<button class="${mainPage===id?'active':''}" data-action="nav" data-id="${id}" ${mainPage===id?'aria-current="page"':''}><span class="ico" aria-hidden="true">${ico}</span>${label}</button>`).join('');$('crumb').textContent='Lernraum / '+(navs.find(n=>n[0]===page)?.[1]||'Heute');$('app').innerHTML=views[page]();const h=$('app').querySelector('h1');if(h && page!=='himmelsarchiv' && !(session||selected||assessmentRun||flashRun||adventureOpenId)){const after=h.nextElementSibling?.tagName==='P'?h.nextElementSibling:h;after.insertAdjacentHTML('afterend',sectionTools(page))}applyPreferences();mountDistrict();foundryMount();originMount();if(session){state.resume=session.stage==='done'?null:structuredClone(session);persist();}}
function change(action,id){if(intelligenceAction(action,id)||originAction(action,id)||foundryAction(action,id)||districtAction(action,id)||knowledgeAction(action,id)||forgeAction(action,id)||realityAction(action,id)||materialAction(action,id)||assessmentAction(action,id)||activeAction(action,id)||flashcardAction(action,id)||playAction(action,id)||universeAction(action,id))return;let s=session;switch(action){case 'toggleDailyDiscovery':state.dailyDiscovery=!state.dailyDiscovery;persist();render();document.querySelector('[data-action="toggleDailyDiscovery"]')?.focus();break;case 'priorityMode':if(['balanced','review','exploration'].includes(id)){state.priorityMode=id;persist();render()}break;case 'reviewRound':startReviewRound();break;case 'fieldMission':startFieldMission();break;case 'adaptiveStart':startAdaptive(adaptiveOptions());break;case 'customMinutes':{const v=Number($('customMinutes')?.value);if(!Number.isInteger(v)||v<5||v>60){msg('Bitte 5 bis 60 ganze Minuten wählen.');break}state={...state,minutes:v};persist();msg('');render();break}case 'moreLearn':learnListLimit+=80;render();break;case 'miniSubmit':case 'miniReveal':case 'miniRetry':miniAction(action);break;case 'generate':{const q=InfinityEngine.make(id,variantSeed(),Number($('genLevel')?.value||2));if(q)start(id,'practice',q.id);break}case 'trainGenerated':{const id=Number($('trainSubject')?.value),n=bySubject(id).find(n=>InfinityEngine.configs[n.id]);if(!n){msg('Für dieses Fach ist noch kein regelbasierter Laufzeitgenerator vorhanden.');break}const q=InfinityEngine.make(n.id,variantSeed(),2);start(n.id,'practice',q.id);break}case 'coverageDetail':$('app').innerHTML=universeCoverageDetail();break;case 'focusNote':{const t=$('focusNote')?.value.trim();if(t&&node(id)){state={...state,notes:[...state.notes,{title:node(id).title,text:t}]};persist();msg('Notiz gespeichert.');render()}break}case 'memoryRating':if(s?.stage==='feedback'&&s.result===1&&!s.hint){const task=s.tasks[s.index],n=node(task.node),q=getItem(n,task.item);if(E.isRetrieval(q)&&['Hard','Good','Easy'].includes(id)&&s.reviewAt){state={...state,reviews:{...state.reviews,[q.reviewKey||q.id]:E.memorySchedule(s.previousReview,n,q,1,false,s.reviewAt,state.retention??.9,id)}};s.rating=id;persist();render()}}break;case 'retention':state=E.changeRetention(state,Number(id));persist();render();break;case 'guideReveal':case 'guideReset':guideCheckAction(action);break;case 'guideNext':if(s&&s.stage==='intro'){s.guideStep=Math.min((s.guideStep||0)+1,guideSections(node(s.nid)).length-1);render()}break;case 'guidePrev':if(s&&s.stage==='intro'){s.guideStep=Math.max(0,(s.guideStep||0)-1);render()}break;case 'guideJump':if(s&&s.stage==='intro'){s.guideStep=Number(id);render()}break;case 'repair':if(s?.stage==='feedback'){s.repair=!s.repair;render()}break;case 'speakReading':speakReading(id);break;case 'depthTab':depthTab=id;render();break;case 'path':startPath(Number(id));break;case 'resume':resumeSession();break;case 'train':launchTraining(id);break;case 'favorite':toggleFavorite(id);break;case 'theme':state.theme=id;persist();render();break;case 'motion':state.reduced=!state.reduced;persist();render();document.querySelector('[data-action="motion"]')?.focus();break;case 'atlasSubject':atlasSubject=Number(id);atlasTopicFilter='';render();$('atlasSelect')?.focus();break;case 'atlasTopic':atlasTopicFilter=id;render();[...document.querySelectorAll('[data-action="atlasTopic"]')].find(b=>b.dataset.id===id)?.focus();break;case 'searchTask':{const n=nodes.find(x=>x.items.some(q=>q.id===id));if(n)start(n.id,'practice',id);break}case 'searchNote':nav('wissen');$('private-note-'+Number(id))?.scrollIntoView({block:'center'});break;case 'moreLibrary':libraryLimit+=60;$('knowledgeResults').innerHTML=knowledgeResults();break;case 'nav':nav(id);break;case 'subject':courseSelection=null;subjectLevel='all';page='entdecken';selected=Number(id);location.hash='entdecken';render();window.scrollTo(0,0);break;case 'goal':{let v=Number(id);state={...state,goals:state.goals.includes(v)?state.goals.filter(x=>x!==v):[...state.goals,v]};persist();render();break}case 'minutes':{const v=Number(id);if(Number.isInteger(v)&&v>=5&&v<=60){state={...state,minutes:v};persist();render()}break}case 'start':start(id);break;case 'review':{let r=state.reviews[id];if(r){const n=node(r.node),q=id.endsWith('-g07-review')?InfinityEngine.make(r.node,variantSeed(),2):getItem(n,id);if(q)start(r.node,'review',q.id);}break}case 'diagnostic':startDiagnostic(Number(id));break;case 'exit':session=null;render();break;case 'begin':s.stage='question';render();break;case 'choose':if(s.stage==='question'){s.answer=id;render()}break;case 'hint':if(s.mode==='exam')break;s.hint=true;s.helpLevel=Math.min(3,(s.helpLevel||0)+1);render();break;case 'submit':{if(!s||s.stage!=='question')break;let q=getItem(node(s.tasks[s.index].node),s.tasks[s.index].item);if(!E.structuredComplete(q,s.answer)){msg(q.type==='estimate'?'Gib zwei Zahlen ein. Die Untergrenze muss kleiner als die Obergrenze sein.':'Bitte fülle die Antwort vollständig aus oder überspringe die Aufgabe.');break}msg('');s.result=E.grade(q,s.answer);s.previousReview=state.reviews[q.reviewKey||q.id]||null;s.reviewAt=Date.now();s.rating='Good';const before=state;state=E.record(state,node(s.tasks[s.index].node),q,s.answer,s.hint,s.reviewAt,undefined,s.mode);if(state!==before)knowledgeAtlasEvent(s,s.tasks[s.index].node,q.id,state.attempts.at(-1));s.answers.push(s.result);if(s.mode==='exam'){(s.responses??=[]).push({index:s.index,answer:s.answer,score:s.result});advanceExam(s);break}s.stage='feedback';persist();render();const feedback=$('app').querySelector('.feedback');if(feedback){feedback.tabIndex=-1;feedback.focus()}break}case 'skip':case 'next':if(action==='skip'&&s.mode==='exam'){s.answers.push(null);(s.responses??=[]).push({index:s.index,answer:'',score:null});advanceExam(s);break}if(action==='skip')s.answers.push(null);if(s.diagnostic){advanceDiagnostic(s,action==='skip');break}const previous=s.tasks[s.index].node;s.index++;s.stage=s.index>=s.tasks.length?'done':'question';if(s.stage!=='done'&&(s.mode==='learn'&&s.tasks[s.index].node!==previous||s.mode==='adaptive'&&s.tasks[s.index].intro)){s.nid=s.tasks[s.index].node;s.stage='intro';s.guideStep=0;state={...state,seen:{...state.seen,[s.nid]:new Date().toISOString()}};}if(s.stage==='done'){state.resume=null;}s.activePick=null;s.hint=false;s.helpLevel=0;s.repair=false;s.answer='';s.result=null;render();break;case 'pause':state={...state,paused:state.paused.includes(id)?state.paused.filter(x=>x!==id):[...state.paused,id]};persist();render();break;case 'note':{let title=$('noteTitle').value.trim(),text=$('noteText').value.trim();if(!title||!text){msg('Bitte Titel und Notiz eingeben.');break}state={...state,notes:[...state.notes,{title,text}]};persist();msg('Notiz gespeichert.');render();break}case 'deleteNote':state={...state,notes:state.notes.filter((_,i)=>i!==Number(id))};persist();render();break;case 'export':{let url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));let a=document.createElement('a');a.href=url;a.download='nova-profil.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);break}case 'import':$('backup').click();break;case 'confirmImport':if(pending){const revision=state.savedRevision;state={...pending,savedRevision:revision};pending=null;adventureOpenId=null;assessmentRun=null;persist(true);msg('Backup übernommen.');render()}break;case 'cancelImport':pending=null;$('importPreview').innerHTML='';break;case 'reset':if(confirm('Alle persönlichen Daten in dieser NOVA-Version löschen?')){state={...E.initial(),savedRevision:state.savedRevision};adventureOpenId=null;assessmentRun=null;persist(true);render()}break;}}
document.addEventListener('click',e=>{if(e.target.closest('.skip-content')){e.preventDefault();$('mainContent').focus();$('mainContent').scrollIntoView();return}let b=e.target.closest('button[data-action]');if(b&&!b.disabled)change(b.dataset.action,b.dataset.id)});document.addEventListener('input',e=>{if(e.target.hasAttribute('data-structured'))updateStructuredAnswer();if(e.target.id==='guideCheckAnswer'&&session?.stage==='intro'){const key=session.nid+':'+(session.guideStep||0);session.guideChecks={...session.guideChecks,[key]:{...session.guideChecks?.[key],answer:e.target.value.slice(0,1000)}};state.resume=structuredClone(session);persist()}if(e.target.id==='playPrediction')labPrediction=e.target.value;if(e.target.id==='playLabSlider'){labValue=Number(e.target.value);labRevealed=false;$('playLabOutput').textContent=labValue.toLocaleString('de-DE');}if(e.target.id==='search'){query=e.target.value;$('results').innerHTML=cards()}if(e.target.id==='knowledgeSearch'){query=e.target.value;libraryLimit=60;$('knowledgeResults').innerHTML=knowledgeResults()}if(e.target.id==='answer'&&session){session.answer=e.target.value;state.resume=structuredClone(session);persist()} if(e.target.id==='globalSearch')commandResults(e.target.value)});document.addEventListener('change',async e=>{if(e.target.id==='assessmentSubject'){assessmentAction('assessmentSubject',e.target.value);return}if(e.target.id==='cardsKind'){flashcardAction('cardsKind',e.target.value);return}if(e.target.id==='cardsSubject'){flashcardAction('cardsScope',e.target.value);return}if(e.target.id==='cardsCount'){flashCount=Number(e.target.value);return}if(e.target.id==='adaptiveScope'){adaptiveScope=e.target.value;render();$('adaptiveScope')?.focus();return;}if(e.target.hasAttribute('data-structured'))updateStructuredAnswer();if(e.target.id==='playLabSlider'){render();$('playLabSlider')?.focus();return;}if(e.target.id==='subjectLevel'){subjectLevel=e.target.value;render()}if(e.target.id==='category'){category=e.target.value;$('results').innerHTML=cards()}if(e.target.id==='available'){available=e.target.checked;$('results').innerHTML=cards()}if(e.target.id==='backup'){try{let f=e.target.files[0];if(!f||f.size>20e6)throw Error('Datei fehlt oder zu groß');let d=JSON.parse(await f.text());if(!E.validBackup(d))throw Error('Ungültiges Profilformat');pending=d;$('importPreview').innerHTML=`<div class="feedback">Backup enthält ${d.attempts.length} Versuche und ${d.goals.length} Lernziele. Bestehende Daten werden ersetzt.<div class="actions">${button('Ersetzen bestätigen','confirmImport','primary')}${button('Abbrechen','cancelImport')}</div></div>`}catch(err){msg('Import abgelehnt: '+err.message)}}});document.addEventListener('keydown',e=>{if(page==='karten'&&flashRun&&!flashRun.revealed&&flashRun.index<flashRun.entries.length&&e.code==='Space'&&!e.repeat&&!e.target.closest('button,input,textarea,select,a,[contenteditable]')&&!$('command').open){e.preventDefault();change('cardsReveal','');return}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}if(e.key==='Enter'&&e.target.id==='assessmentAnswer'){change('assessmentSubmit','');return}if(e.key==='Enter'&&e.target.id==='answer'&&e.target.tagName!=='TEXTAREA')change('submit','')});$('profileBtn').onclick=()=>nav('profil');$('searchBtn').onclick=openSearch;$('closeSearch').onclick=()=>$('command').close();$('command').addEventListener('click',e=>{if(e.target.closest('button[data-action]'))$('command').close()});window.addEventListener('hashchange',()=>{let p=location.hash.slice(1);if(navs.some(n=>n[0]===p)&&p!==page){page=p;selected=null;session=null;if(p!=='karten')flashRun=null;if(p!=='play')adventureOpenId=null;if(p!=='training')assessmentRun=null;render()}});
/* Extended product surfaces; no network or private telemetry. */
let libraryLimit=60, atlasSubject=1;
function applyPreferences(){document.documentElement.dataset.theme=state.theme==='light'?'light':'dark';document.documentElement.dataset.motion=state.reduced?'reduced':'normal';}
function toggleFavorite(id){if(!node(id))return;const old=state.favorites||[];state={...state,favorites:old.includes(id)?old.filter(x=>x!==id):[...old,id]};persist();render();}
function resumeSession(){const r=state.resume;if(!r||!Array.isArray(r.tasks)||!r.tasks.length||r.index<0||r.index>=r.tasks.length||!['intro','question','feedback'].includes(r.stage)||!r.tasks.every(t=>getItem(node(t.node),t.item))){msg('Keine fortsetzbare Einheit vorhanden.');return}session=structuredClone(r);page='lernen';location.hash='lernen';render();window.scrollTo(0,0)}

/* NOVA Karteikarten: two-sided self-assessed recall with real FSRS scheduling. */
let flashRun=null,flashSubject='all',flashCount=10,flashKind='all';
const flashNodes=()=>state.privateDecks?.length?nodes.concat(state.privateDecks):nodes;
const flashKindOptions=[['all','Alle Karten'],['vocabulary','Nur Vokabeln'],['knowledge','Nur Wissenskarten']];
const flashAvailable=(kind='all')=>flashNodes().filter(n=>!state.paused.includes(n.id)&&n.flashcards?.some(c=>kind==='all'||(kind==='vocabulary'?!!c.vocabulary:!c.vocabulary)));
const flashScope=()=>flashSubject==='all'?null:Number(flashSubject);
function flashcardEntry(){
 const count=E.flashcardQueue(state,flashNodes(),null,Date.now(),Infinity).length,total=flashAvailable().reduce((a,n)=>a+n.flashcards.length,0),vocab=E.vocabularyMetrics(CAT,DATA).count;
 return '<section class="card flash-entry"><div><div class="eyebrow">Aktiver Abruf · Karteikarten</div><h2>Wissen abrufen statt nur lesen</h2><p>'+count+' fällige oder neue Karten · '+total+' verfügbare Karten, davon '+vocab+' eigenständige Vokabeleinträge im Atlas. Freiwillige Selbstkontrolle mit individuellen Wiederholungsterminen.</p></div>'+button('Karteikarten lernen','nav','primary','karten')+'</section>';
}
function flashcardView(){
 const title=heading('MEMORY · Aktiver Abruf','Karteikarten','Denke zuerst selbst an die Antwort. Decke die Rückseite auf und bewerte deinen Abruf.');
 const back=button('‹ Wiederholungen','nav','ghost','wiederholen');
 if(!flashRun){
  const available=flashAvailable(flashKind),ids=new Set(available.map(n=>n.subject)),eligible=E.flashcardQueue(state,flashNodes(),flashScope(),Date.now(),Infinity,flashKind).length;
  return title+back+'<section class="card flash-config"><label for="cardsKind">Kartenart</label><select id="cardsKind">'+flashKindOptions.map(([id,label])=>'<option value="'+id+'" '+(flashKind===id?'selected':'')+'>'+label+'</option>').join('')+'</select><label for="cardsSubject">Wissensgebiet</label><select id="cardsSubject"><option value="all" '+(flashSubject==='all'?'selected':'')+'>Alle Wissensgebiete</option>'+subjects.filter(s=>ids.has(s.id)).map(s=>'<option value="'+s.id+'" '+(String(s.id)===flashSubject?'selected':'')+'>'+esc(s.title)+'</option>').join('')+'</select><label for="cardsCount">Karten pro Einheit</label><select id="cardsCount">'+[5,10,20,40].map(n=>'<option value="'+n+'" '+(n===flashCount?'selected':'')+'>'+n+' Karten</option>').join('')+'</select><p>'+eligible+' fällige oder neue Karten im gewählten Bereich.</p>'+(eligible?button('Lernen starten','cardsStart','primary'):'<p>Keine fälligen oder neuen Karten. Du kannst später wiederkommen oder ein anderes Fach wählen.</p>')+'</section><p class="muted">Die Termine nutzen das vorhandene FSRS-6-Modell mit Standardparametern. Die Selbsteinschätzung zählt nicht als automatisch geprüfter Kompetenznachweis und erzeugt keine XP.</p>';
 }
 const r=flashRun,total=r.entries.length;
 if(r.index>=total){
  return title+back+'<section class="card"><div class="eyebrow">Einheit abgeschlossen</div><h2>'+r.known+' von '+total+' als gewusst bewertet</h2><p>Deine Bewertungen und Wiederholungstermine wurden zur lokalen Speicherung übergeben. Nicht gewusste Karten werden nach zehn Minuten erneut fällig; gewusste Karten erhalten ein adaptives Intervall.</p><div class="actions">'+button('Weitere Karten auswählen','cardsExit','primary')+button('Zum Lernraum','nav','ghost','heute')+'</div></section>';
 }
 const entry=r.entries[r.index],n=entry.node,c=entry.card;
 return title+button('‹ Karteikartenauswahl','cardsExit','ghost')+'<section class="card flash-stage"><div class="row between"><span class="eyebrow">'+esc(subject(n.subject)?.title||'Eigenes Material')+'</span><span class="pill">Karte '+(r.index+1)+' / '+total+'</span></div><div class="bar" role="progressbar" aria-label="Karteikarten-Fortschritt" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+r.index+'"><span style="width:'+100*r.index/total+'%"></span></div><div class="flash-face"><small>Vorderseite · '+(c.vocabulary?'Vokabel · ':'')+esc(n.title)+'</small><h2>'+esc(c.front)+'</h2>'+(r.revealed?'<div class="flash-answer" id="flashAnswer"><div class="eyebrow">Rückseite</div><p>'+esc(c.back)+'</p></div>':'<p class="muted">Versuche, die Antwort vollständig aus dem Gedächtnis zu formulieren.</p>')+'</div><div class="actions">'+(r.revealed?button('Nicht gewusst','cardsRate','ghost','again')+button('Gewusst','cardsRate','primary','good'):button('Antwort aufdecken','cardsReveal','primary'))+'</div><small>Selbstbeurteilung · keine automatische Kompetenzbewertung.</small></section>';
}
function flashcardAction(action,id){
 if(!action.startsWith('cards'))return false;
 if(action==='cardsExit'){flashRun=null;render();return true}
 if(action==='cardsKind'){flashKind=flashKindOptions.some(([key])=>key===id)?id:'all';if(flashSubject!=='all'&&!flashAvailable(flashKind).some(n=>n.subject===Number(flashSubject)))flashSubject='all';render();$('cardsKind')?.focus();return true}
 if(action==='cardsScope'){flashSubject=id;render();$('cardsSubject')?.focus();return true}
 if(action==='cardsStart'){
  flashSubject=$('cardsSubject')?.value||'all';const limit=Number($('cardsCount')?.value||10);flashCount=[5,10,20,40].includes(limit)?limit:10;
  const entries=E.flashcardQueue(state,flashNodes(),flashScope(),Date.now(),flashCount,flashKind);if(!entries.length){msg('Keine fälligen oder neuen Karten in diesem Bereich.');render();return true}
  msg('');flashRun={entries,index:0,known:0,revealed:false};render();return true;
 }
 const r=flashRun;if(!r||r.index>=r.entries.length)return true;
 if(action==='cardsReveal'&&!r.revealed){r.revealed=true;render();document.querySelector('[data-action="cardsRate"][data-id="good"]')?.focus();return true}
 if(action==='cardsRate'&&r.revealed&&['good','again'].includes(id)){
  const entry=r.entries[r.index],known=id==='good';
  state=E.gradeFlashcard(state,entry.node,entry.card.id,known);if(known)r.known++;
  r.index++;r.revealed=false;persist();render();document.querySelector('[data-action="cardsReveal"]')?.focus();
 }
 return true;
}

function dailyDiscoveryEntry(){
 const n=E.dailyDiscovery(state,nodes);
 if(!n)return '';
 return '<section class="card"><h2>Entdeckung des Tages</h2><p><strong>'+esc(n.title)+'</strong> · '+esc(subject(n.subject).title)+' · ca. '+(n.minutes||8)+' Min.'+
  (['factually_reviewed','released'].includes(n.status)?'':' · Entwurf')+'</p><p>'+esc(n.goal)+'</p>'+
  button('Thema öffnen','start','primary',n.id)+'</section>';
}
function enhancedHome(){let base=home();let r=state.resume;let resume=r&&node(r.nid)?`<div class="card resume row between"><div><div class="eyebrow">Dein Lernpfad</div><h3>${esc(node(r.nid).title)}</h3><small>${Math.min(r.index+1,r.tasks.length)} / ${r.tasks.length} Aufgaben</small></div>${button('Einheit fortsetzen','resume','primary')}</div>`:'';return base.replace('<section class="hero">',resume+'<section class="hero">').replace('</section>','</section>'+knowledgeHomeEntry())+originEntry()+districtEntry()+dailyDiscoveryEntry()+flashcardEntry()+(playEnabled()?'<section class="card play-entry"><div class="eyebrow">NOVA PLAY · Freiwilliges Wissensabenteuer</div><h2>Eine neue Mission entdecken</h2><p>Rätsel, fachübergreifende Expeditionen und interaktive Modelle.</p>'+button('Mission auswählen','nav','primary','play')+'</section>':'')+`<h2>Deine Werkzeuge</h2><div class="grid">${[['training','Training','Gezielt an deinen Wissenslücken arbeiten.'],['atlas','Wissensatlas','Beziehungen und Voraussetzungen erkunden.'],['analyse','Lernanalyse','Deine tatsächlichen Antworten auswerten.']].map(([id,t,d])=>`<div class="card tool"><h3>${t}</h3><p>${d}</p>${button('Öffnen','nav','',id)}</div>`).join('')}</div>`}
function training(){if(assessmentRun)return assessmentView();let wrong=state.attempts.filter(a=>a.score===0&&getItem(node(a.node),a.item));return heading('PRACTICE','Trainingszentrum','Wähle gezielt die nächste Herausforderung. Nicht bewertbare Antworten bleiben offen.')+assessmentEntry()+`<div class="grid two"><div class="card"><span class="symbol">↻</span><h2>Fehlertraining</h2><p>Arbeite an Aufgaben, bei denen dein letzter bewerteter Versuch falsch war.</p>${button('Fehler trainieren','train','primary','errors')}<small>${new Set(wrong.map(a=>a.item)).size} historisch fehlerhafte Aufgaben</small></div><div class="card"><span class="symbol">◈</span><h2>Gemischtes Training</h2><p>Unterschiedliche Lerngebiete kombinieren. Umfang richtet sich nach deiner Wahl.</p>${button('Training starten','train','primary','mixed')}</div></div><h2>Fachtraining</h2><div class="card"><label for="trainSubject">Wissensgebiet</label><select id="trainSubject">${subjects.map(s=>`<option value="${s.id}">${esc(s.title)}</option>`).join('')}</select><label for="trainType">Aufgabenformat</label><select id="trainType"><option value="all">Alle</option><option value="free">Freier Abruf</option><option value="number">Rechnen</option><option value="choice">Wiedererkennung</option><option value="open">Offene Transferaufgaben</option><option value="multi">Mehrfachauswahl</option><option value="order">Reihenfolge</option><option value="match">Zuordnung</option><option value="cloze">Lückentext</option><option value="estimate">Schätzbereich</option></select><label for="trainLevel">Niveau</label><select id="trainLevel"><option value="all">Alle / auch ältere Einheiten</option>${levelNames.map((x,i)=>`<option value="${i}">${esc(x)}</option>`).join('')}</select><label for="trainSize">Umfang</label><select id="trainSize"><option value="5">5 Aufgaben</option><option value="10">10 Aufgaben</option><option value="20">20 Aufgaben</option></select><div class="actions">${button('Fachtraining starten','train','primary','subject')}${button('Diagnose starten','train','','diagnose')}${button('Prüfung starten','train','','exam')}</div><div class="actions">${button('Dynamisches Aufgabenlabor','trainGenerated','ghost')}</div><small>Prüfung: Lösungen erst am Ende. Offene Aufgaben werden selbst anhand der Musterlösung geprüft.</small></div>`+banner()}
function launchTraining(mode){if(mode==='diagnose'){const type=$('trainType').value,level=$('trainLevel').value;startDiagnostic(Number($('trainSubject').value),{type:type==='all'?null:type,level:level==='all'?null:Number(level),limit:Math.min(5,Number($('trainSize').value))});return}let pool=nodes.flatMap(n=>n.items.map(i=>({node:n.id,item:i.id,family:i.family,type:i.type})));let count=Number($('trainSize')?.value||10);if(mode==='subject'||mode==='diagnose'||mode==='exam'){let id=Number($('trainSubject').value),type=$('trainType').value;let level=$('trainLevel')?.value||'all';pool=pool.filter(x=>node(x.node).subject===id&&(type==='all'||x.type===type)&&(level==='all'||node(x.node).level===Number(level)));}if(mode==='errors'){for(const a of state.attempts){const q=getItem(node(a.node),a.item);if(q?.generated&&!pool.some(x=>x.item===q.id))pool.push({node:a.node,item:q.id,family:q.family,type:q.type});}let last=new Map();for(let a of state.attempts)if(a.score!==null)last.set(a.item,a.score);pool=pool.filter(x=>last.get(x.item)===0)}pool=pool.filter(x=>!state.paused.includes(x.node));const last=new Map();for(let a of state.attempts)if(a.score!==null)last.set(a.item,a.score);pool=pool.map(x=>({...x,rank:last.get(x.item)===0?0:last.has(x.item)?2:1,shuffle:Math.random()})).sort((a,b)=>a.rank-b.rank||a.shuffle-b.shuffle);let families=new Set(),tasks=pool.filter(x=>!families.has(x.family)&&families.add(x.family)).slice(0,count);if(!tasks.length){msg('Keine passenden Aufgaben verfügbar. Wähle einen anderen Filter.');return}msg('');start(tasks[0].node,mode==='diagnose'?'diagnostic':mode==='exam'?'exam':'practice',null,tasks);}

let atlasTopicFilter="";
function atlas(){
 const s=subject(atlasSubject)||subjects[0], ns=bySubject(s.id);
 const grouped=new Map(s.topics.map(t=>[t.id,[]]));
 for(const n of ns){if(grouped.has(n.topic))grouped.get(n.topic).push(n);}
 const attempted=new Set(state.attempts.map(a=>a.node)),seen=n=>!!state.seen[n.id]||attempted.has(n.id);
 const dueSet=new Set(E.due(state,ns).map(r=>r.node));
 const used=ns.filter(seen).length;
 if(!grouped.has(atlasTopicFilter))atlasTopicFilter="";
 const visible=atlasTopicFilter?grouped.get(atlasTopicFilter):ns;
 const edges=visible.flatMap(n=>(n.prerequisites||[]).map(id=>({from:node(id),to:n}))).filter(e=>e.from);
 const groups=s.topics.filter(t=>!atlasTopicFilter||t.id===atlasTopicFilter);
 const titleFor=t=>esc(t.title);
 const groupButtons=s.topics.map(t=>{
  const list=grouped.get(t.id),count=list.filter(seen).length,waiting=list.filter(n=>dueSet.has(n.id)).length,pct=list.length?100*count/list.length:0;
  return '<button type="button" class="atlas-tile'+(atlasTopicFilter===t.id?' selected':'')+'" data-action="atlasTopic" data-id="'+esc(t.id)+'" aria-pressed="'+(atlasTopicFilter===t.id)+'"><span class="atlas-tile-name">'+titleFor(t)+'</span><span class="atlas-meter" aria-hidden="true"><span style="width:'+pct+'%"></span></span><small>'+count+'/'+list.length+' entdeckt'+(waiting?' · '+waiting+' fällig':'')+'</small></button>';
 }).join("");
 const renderNode=n=>'<button type="button" class="atlasnode '+(seen(n)?'seen':'')+'" data-action="start" data-id="'+esc(n.id)+'"><span aria-hidden="true">'+(dueSet.has(n.id)?'↻':seen(n)?'●':'○')+'</span><span class="atlas-node-text">'+esc(n.title)+'<small>'+esc(E.stateLabel(state,n))+(dueSet.has(n.id)?' · Wiederholung fällig':'')+'</small></span></button>';
 const related=visible.flatMap(n=>(n.related||[]).filter(id=>node(id)&&node(id).subject!==s.id).map(id=>'<div class="line row">'+button(n.title,'start','',n.id)+'<span aria-label="verwandt mit">↔</span>'+button(subject(node(id).subject).title+' / '+node(id).title,'start','',id)+'</div>')).join("");
 return heading('ATLAS','Wissensatlas','Erkunde echte Themenverbindungen. Entdeckung ist nicht dasselbe wie Beherrschung.')+
 '<div class="toolbar"><select id="atlasSelect" aria-label="Wissensgebiet auswählen" onchange="change(\'atlasSubject\',this.value)">'+subjects.map(x=>'<option value="'+x.id+'" '+(x.id===s.id?'selected':'')+'>'+esc(x.title)+'</option>').join("")+'</select></div>'+
 '<section class="atlas-explore"><div class="atlasroot"><div class="eyebrow">'+esc(cat(s.category).title)+'</div><h2>'+esc(s.title)+'</h2><small>'+used+' / '+ns.length+' entdeckt · '+dueSet.size+' fällig</small></div><div class="atlas-connect" aria-hidden="true"></div><div class="atlas-map" aria-label="Themen des Wissensgebiets">'+groupButtons+'</div></section>'+
 '<div class="row between"><h2 id="atlasResultsHeading">'+(atlasTopicFilter?titleFor(s.topics.find(t=>t.id===atlasTopicFilter)):'Alle Themen')+'</h2>'+button('Alle Themen anzeigen','atlasTopic','ghost','')+'</div><div class="atlasbranches">'+groups.map(t=>'<article class="card branch"><h3>'+titleFor(t)+'</h3>'+(grouped.get(t.id).map(renderNode).join("")||'<small>Noch kein Lernknoten.</small>')+'</article>').join("")+'</div>'+
 '<h2>Fachliche Querverbindungen</h2><div class="card">'+(related||'<p>Für diese Auswahl sind keine fachübergreifenden Verbindungen hinterlegt.</p>')+'</div><h2>Explizite Voraussetzungen</h2><div class="card">'+(edges.map(e=>'<div class="line row">'+button(e.from.title,'start','',e.from.id)+'<span aria-label="ist Voraussetzung für">→</span>'+button(e.to.title,'start','',e.to.id)+'</div>').join("")||'<p>Für diese Auswahl sind keine Voraussetzungen explizit verknüpft.</p>')+'</div>';
}
function analytics(){let all=state.attempts, scored=all.filter(a=>a.score!==null),right=scored.filter(a=>a.score===1).length;let act=subjects.map(s=>{let e=scored.filter(a=>node(a.node)?.subject===s.id);return {s,e,ok:e.filter(a=>a.score===1).length}}).filter(x=>x.e.length);let dates={};for(let a of scored){let d=a.at.slice(0,10);dates[d]??={all:0,right:0};dates[d].all++;dates[d].right+=a.score}let rows=Object.entries(dates).sort().slice(-14);let errors=new Map();for(let a of scored)errors.set(a.item,a);let gaps=[...errors.values()].filter(a=>a.score===0&&node(a.node));return heading('INSIGHTS','Lernanalyse','Echte Übungsdaten statt künstlicher Kompetenzpunkte. Die Inhalte sind noch nicht fachlich freigegeben.')+`<div class="grid">${metric('Bewertete Versuche',scored.length,`${all.length-scored.length} offene Antworten`)}${metric('Erfolgsquote',scored.length?Math.round(right/scored.length*100)+' %':'—','Nur bewertete Versuche')}${metric('Aktive Fächer',act.length,`${subjects.length} verfügbar`)}</div><h2>Entwicklung pro Lerntag (UTC)</h2><div class="card">${rows.length?rows.map(([d,x])=>`<div class="line"><div class="row between"><span>${esc(d)}</span><small>${x.right}/${x.all} richtig</small></div><div class="bar"><span style="width:${100*x.right/x.all}%"></span></div></div>`).join(''):'<p>Nach deiner ersten bewerteten Aufgabe erscheint hier die Auswertung.</p>'}</div><h2>Fachübersicht</h2><div class="card">${act.map(({s,e,ok})=>`<div class="line"><div class="row between"><strong>${esc(s.title)}</strong><small>${ok}/${e.length} richtig</small></div><div class="bar"><span style="width:${100*ok/e.length}%"></span></div></div>`).join('')||'<p>Keine Übungsdaten.</p>'}</div><h2>Aktuelle Fehler</h2><div class="card">${gaps.slice(0,30).map(a=>nodeLine(node(a.node),`<small>${esc(getItem(node(a.node),a.item)?.prompt||'')}</small>`)).join('')||'<p>Keine zuletzt falsch beantworteten Aufgaben.</p>'}${button('Fehlertraining','train','primary','errors')}</div><h2>Inhaltsabdeckung</h2><div class="card">${categories.map(c=>{let ss=subjects.filter(s=>s.category===c.id),n=nodes.filter(n=>ss.some(s=>s.id===n.subject));return `<div class="line row between"><strong>${esc(c.title)}</strong><small>${ss.length} Fächer · ${n.length} Entwürfe · ${n.filter(x=>x.status==='released').length} freigegeben</small></div>`}).join('')}</div>`;}
function settings(){return heading('WORKSPACE','Einstellungen','Dein lokaler Lernraum, deine Daten und deine Darstellung.')+`<div class="card"><h3>Darstellung</h3><div class="actions">${button('Dunkel','theme',state.theme!=='light'?'primary':'','dark')}${button('Hell','theme',state.theme==='light'?'primary':'','light')}${button(state.reduced?'Animationen reduzieren: An':'Animationen reduzieren: Aus','motion')}</div></div><h2>Spielerisches Lernen</h2><div class="card"><p>Du kannst NOVA PLAY und die XP-Anzeige jederzeit ausblenden. Lernfortschritt und Wiederholungen bleiben erhalten.</p>${button(playEnabled()?'NOVA PLAY: An':'NOVA PLAY: Aus','playToggle')}</div><h2>Entdeckung des Tages</h2><div class="card"><p>Ein wechselndes Thema auf der Heute-Seite. Du kannst es jederzeit überspringen.</p>${button(state.dailyDiscovery?'Tägliche Entdeckung ausblenden':'Tägliche Entdeckung anzeigen','toggleDailyDiscovery')}</div><h2>Empfehlungen</h2><section class="card"><p>Welches Ziel soll bei fachlich geprüften Lernempfehlungen stärker zählen?</p><div class="actions">${[['balanced','Ausgewogen'],['review','Wiederholen'],['exploration','Entdecken']].map(([id,label])=>button(label,'priorityMode',(state.priorityMode||'balanced')===id?'primary':'',id)).join('')}</div></section><h2>Lernzeit</h2><div class="card row">${[5,10,15,20,30,45].map(m=>button(m+' Min.','minutes',state.minutes===m?'primary':'',m)).join('')}${customTimeControl()}</div><h2>Datenschutz & Sicherung</h2><div class="card"><p>Alle Lernversuche und Einstellungen bleiben im Browser. Speicher: ${db?'IndexedDB':durable?'LocalStorage':'Sitzung'}. Beim Wechsel zu einer neuen HTML-Datei kann ein Backup-Import erforderlich sein.</p>${button('Backup & Datenverwaltung','nav','primary','profil')}</div>`;}
function openSearch(){$('globalSearch').value='';commandResults('');$('command').showModal();$('globalSearch').focus()}

let novaSearchIndex=null;
const searchNorm=v=>NovaSearch.norm(v);
function searchIndex(){
 if(novaSearchIndex)return novaSearchIndex;
 const entries=[];
 for(const n of nodes){
  if(["archived","rejected"].includes(n.status))continue;
  const title=subject(n.subject).title+" / "+n.title;
  entries.push({kind:"node",id:n.id,title,key:searchNorm(title),body:searchNorm([n.goal,n.explanation,n.example,n.trap].join(" "))});
  for(const q of n.items||[])entries.push({kind:"task",id:q.id,title:q.prompt,context:title,key:searchNorm(q.prompt),body:searchNorm(title)});
 }
 novaSearchIndex=NovaSearch.prepare(entries);
 return novaSearchIndex;
}
function commandResults(text){
 const q=searchNorm(text),terms=q.split(" ").filter(Boolean);
 const pageHits=navs.filter(x=>(x[0]!=="lab"&&x[0]!=="play"||playEnabled())&&(!q||searchNorm(x[1]).includes(q)));
 const matches=q?NovaSearch.top(searchIndex(),q):{node:[],task:[],matched:0,fallback:false};
 const noteHits=q?state.notes.map((n,i)=>({...n,i})).filter(n=>terms.every(t=>searchNorm(n.title+" "+n.text).includes(t))).slice(0,5):[];
 const resultRow=(x,action)=>'<button type="button" class="commandrow search-hit" data-action="'+action+'" data-id="'+esc(x.id)+'"><strong>'+esc(x.title)+'</strong>'+(x.context?'<small>'+esc(x.context)+'</small>':'')+'</button>';
 const lessons=matches.node,tasks=matches.task, generated=q?originMatches(text):[];
 $("commandResults").innerHTML='<div class="eyebrow">Navigation</div>'+pageHits.map(x=>button(x[1],"nav","commandrow",x[0])).join("")+
 (matches.fallback&&matches.matched?'<p class="muted" role="status">Ähnliche Suchbegriffe – mögliche Schreibvarianten oder Synonyme.</p>':"")+
 (lessons.length?'<div class="eyebrow search-group">Lerninhalte</div>'+lessons.map(x=>resultRow(x,"start")).join(""):"")+
 (generated.length?'<div class="eyebrow search-group">KI-Erweiterungen</div>'+generated.map(p=>resultRow({id:p.id,title:p.content.title,context:p.attachment?.path.join(' › ')||p.topic},"origin-open")).join(""):"")+
 (tasks.length?'<div class="eyebrow search-group">Aufgaben</div>'+tasks.map(x=>resultRow(x,"searchTask")).join(""):"")+
 (noteHits.length?'<div class="eyebrow search-group">Private Notizen</div>'+noteHits.map(n=>button(n.title||"Notiz","searchNote","commandrow",n.i)).join(""):"")+
 (!pageHits.length&&!matches.matched&&!noteHits.length&&!generated.length?'<p>Keine Treffer. Versuche einen kürzeren Fachbegriff.</p>':"");
}
function lessonVisual(n){if(!['s14-n1','s14-v04-6','s19-n1','s19-v04-1','s71-n1'].includes(n.id))return '';let mode=n.id==='s19-n1'?'wave':n.id==='s19-v04-1'?'force':n.id==='s71-n1'?'market':'parabola';let label={wave:'Amplitude A',force:'Resultierende Kraft F',market:'Nachfrageverschiebung',parabola:'Koeffizient a'}[mode];return `<section class="card visual"><h3>Interaktives Modell</h3><p>${esc({wave:'Verändere die Amplitude bei konstanter Periodendauer.',force:'Verändere die resultierende Kraft bei einer festen Modellmasse von 2 kg.',market:'Verschiebe die lineare Nachfragekurve; das Angebot bleibt gleich.',parabola:'Verändere a in y = a·x².'}[mode])}</p><label for="visualSlider">${label}</label><input id="visualSlider" type="range" min="${mode==='parabola'?-2:mode==='market'?-4:0}" max="${mode==='force'?12:mode==='market'?4:2}" step="${mode==='force'||mode==='market'?1:.1}" value="1" data-mode="${mode}"><div id="visualOutput">${visualPlot(mode,1)}</div></section>`}
function visualPlot(mode,v){v=Number(v);const W=440,H=184;const axes=`<path d="M30 90 H420 M225 10 V168" stroke="currentColor" opacity=".35" fill="none"/>`;let pts=[],other='',caption='';if(mode==='parabola'||mode==='wave'){for(let i=0;i<=100;i++){let x=-3+i*.06,y=mode==='parabola'?v*x*x:v*Math.sin(x*2);pts.push(`${(225+x*60).toFixed(1)},${(90-y*(mode==='parabola'?8:36)).toFixed(1)}`)}caption=mode==='parabola'?`a = ${v.toFixed(1)} · ${v===0?'y = 0':v>0?'nach oben geöffnet':'nach unten geöffnet'}`:`Amplitude = ${v.toFixed(1)} · Periode unverändert`;}if(mode==='force'){other=`<rect x="165" y="60" width="70" height="50" rx="8" fill="var(--active)" stroke="var(--accent)"/><path d="M235 85 H${235+v*12}" stroke="var(--accent)" stroke-width="4"/><text x="175" y="90" fill="currentColor">2 kg</text>`;caption=`F = ${v} N · a = ${(v/2).toFixed(1)} m/s²`;}if(mode==='market'){let x0=50,y0=154;other=`<path d="M${x0} 20 V${y0} H400" stroke="currentColor" opacity=".35" fill="none"/><path d="M70 140 L390 30" stroke="#73a9dc" stroke-width="3"/><path d="M70 ${30-v*5} L390 ${140-v*5}" stroke="var(--accent)" stroke-width="3"/><text x="68" y="17" fill="currentColor" font-size="11">Preis</text><text x="350" y="170" fill="currentColor" font-size="11">Menge</text>`;caption='Blau: Angebot · Violett: Nachfrage · Schematisches Modell';}return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(caption)}">${['wave','parabola'].includes(mode)?axes:''}${pts.length?`<polyline points="${pts.join(' ')}" stroke="var(--accent)" stroke-width="2.5" fill="none"/>`:''}${other}</svg><small>${esc(caption)}</small>`}
document.addEventListener('input',e=>{if(e.target.id==='visualSlider')$('visualOutput').innerHTML=visualPlot(e.target.dataset.mode,e.target.value)});

// v0.5: structured study and exam surfaces. Level is editorial, not accredited.
function readingView(n){return `<section class="reading-text"><div class="eyebrow">Originaler Übungstext</div><p lang="${esc(n.language||'la')}" dir="${n.language==='ar'?'rtl':'ltr'}">${esc(n.reading)}</p>${n.language?button('Text vorlesen (lokale Stimme)','speakReading','',n.id):''}<small>Eigener Übungstext, kein offizielles Prüfungsformat. ${n.language?'Optionale synthetische Aussprache; Verfügbarkeit hängt vom Browser ab.':''}</small></section>`}
function speakReading(id){const n=node(id);if(!n?.reading||!n.language||!window.speechSynthesis){msg('Keine lokale Sprachausgabe verfügbar.');return}const voice=window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().split('-')[0]===n.language.toLowerCase().split('-')[0]);if(!voice){msg('Keine passende lokale Stimme gefunden. Der Text bleibt lesbar.');return}let u=new SpeechSynthesisUtterance(n.reading);u.lang=n.language;u.voice=voice;u.rate=.9;window.speechSynthesis.cancel();window.speechSynthesis.speak(u)}
const levelNames=['Einstieg','Grundlagen','Schulniveau','Oberstufe','Universitäre Grundlagen','Fortgeschrittenes Studium','Spezialisierung'];let depthTab='understand',subjectLevel='all';
function depthView(n,top){const tabs=[['understand','Verstehen'],['method','Schritt für Schritt'],['example','Beispiel'],['trap','Fehler erkennen']];const body={understand:n.explanation,method:n.method,example:n.example,trap:n.trap}[depthTab]||n.explanation;return top+heading(subject(n.subject).title,n.title,n.goal)+`<div class="row"><span class="pill">${esc(levelNames[n.level])} · redaktionelle Einstufung</span><span class="pill">${n.minutes} Min. Orientierung</span></div><div class="depth-tabs" role="group" aria-label="Lernabschnitt">${tabs.map(([id,t])=>button(t,'depthTab',depthTab===id?'primary':'',id)).join('')}</div><section class="card depth-content"><div class="eyebrow">${esc(tabs.find(t=>t[0]===depthTab)?.[1])}</div><p class="lesson-body">${esc(body)}</p>${n.reading&&depthTab==='understand'?readingView(n):''}${depthTab==='understand'?`<details><summary>Alle Abschnitte im Überblick</summary>${tabs.slice(1).map(([id,t])=>`<h3>${esc(t)}</h3><p>${esc({method:n.method,example:n.example,trap:n.trap}[id])}</p>`).join('')}</details>`:''}${n.jurisdiction?`<small>${esc(n.jurisdiction)}</small>`:''}</section><div class="actions depth-next">${button('Übungen starten','begin','primary')}${button((state.favorites||[]).includes(n.id)?'Aus Sammlung entfernen':'Merken','favorite','',n.id)}${button(state.paused.includes(n.id)?'Wiederholungen aktivieren':'Wiederholungen pausieren','pause','',n.id)}</div><section class="card depth-foot"><h3>Verknüpfungen & Qualitätsstatus</h3>${(n.related||[]).map(id=>node(id)?nodeLine(node(id)):'').join('')}<details><summary>Quellen / Prüfstatus</summary>${sourceLink(n)}<p>Fachliche Einzelprüfung und vollständige Curriculumabdeckung sind offen.</p></details></section></div>`}
function subjectDepthPanel(s,ns){let deep=ns.filter(n=>n.depthVersion),filtered=deep.filter(n=>subjectLevel==='all'||n.level===Number(subjectLevel));return `<h2>Vertiefung & Lernpfad</h2><section class="card"><p>Die neuen Module besitzen eigene Erklärschritte, Beispiele, Fehleranalyse und eine offene Transferaufgabe. Das Niveau ist eine vorläufige Einordnung, kein Abschluss.</p><div class="row"><label for="subjectLevel">Niveau</label><select id="subjectLevel"><option value="all">Alle vorhandenen Vertiefungen</option>${levelNames.map((l,i)=>`<option value="${i}" ${subjectLevel===String(i)?'selected':''}>${esc(l)} (${deep.filter(n=>n.level===i).length})</option>`).join('')}</select>${button('Empfohlenen Lernpfad starten','path','primary',s.id)}</div>${filtered.map(n=>nodeLine(n,`<small>${esc(levelNames[n.level])} · ${n.items.filter(q=>q.type==='open').length} offene Transferaufgabe</small>`)).join('')||'<p>Für dieses Niveau sind noch keine neuen Vertiefungsmodule vorhanden.</p>'}<small>Der Lernpfad priorisiert fällige Wiederholungen und noch nicht sicher bearbeitete Aufgaben; kein vollständiger Studiengang.</small></section>`}
function startPath(id){startAdaptive({subject:Number(id),level:subjectLevel==='all'?null:Number(subjectLevel)})}
function customTimeControl(){return '<div class="row"><label for="customMinutes">Eigene Dauer</label><input id="customMinutes" type="number" min="5" max="60" step="1" value="'+state.minutes+'" style="max-width:85px">'+button('Übernehmen','customMinutes','ghost')+'</div>'}
let adaptiveScope='all';
function adaptiveOptions(){return adaptiveScope==='all'?{}:{subject:Number(adaptiveScope)}}
function adaptivePreview(){
 const p=E.buildLearningPlan(state,nodes,adaptiveOptions());
 const grouped=new Map();for(const t of p.tasks){const n=node(t.node);if(!n)continue;const key=t.phase+'|'+t.node;const prev=grouped.get(key);if(prev){prev.count++;prev.minutes+=t.estimatedMinutes}else grouped.set(key,{title:n.title,phase:t.phase,count:1,minutes:t.estimatedMinutes})}
 const detail='<details><summary>Geplante Themen ansehen</summary>'+[...grouped.values()].map(x=>'<div class="line"><strong>'+esc(x.title)+'</strong><small>'+esc(x.phase)+' · '+x.count+' Aufgaben · ca. '+x.minutes+' Min.</small></div>').join('')+'</details>';
 const scope='<label for="adaptiveScope">Fach für diese Einheit</label><select id="adaptiveScope"><option value="all">Alle Wissensgebiete</option>'+subjects.map(s=>'<option value="'+s.id+'"'+(adaptiveScope===String(s.id)?' selected':'')+'>'+esc(s.title)+'</option>').join('')+'</select>';
 return '<section class="card"><div class="eyebrow">Übungsplan · Entwurfsinhalte</div><h2>'+p.estimatedMinutes+' von '+p.minutes+' Minuten geplant</h2>'+scope+'<p>Du kannst diese Entwürfe freiwillig erproben. Fällige Wiederholungen, Wissenslücken, Voraussetzungen und Lernziele bestimmen die Auswahl.</p>'+p.phases.map(x=>'<div class="line row between"><span>'+esc(x.phase)+'</span><small>'+x.count+' Aufgaben · ca. '+x.minutes+' Min.</small></div>').join('')+(p.unplannedDue?'<p class="muted">'+p.unplannedDue+' weitere fällige Wiederholungen im gewählten Bereich bleiben offen.</p>':'')+(p.tasks.length?detail+button('Adaptive Einheit starten','adaptiveStart','primary'):'<p>Keine passende Aufgabe verfügbar.</p>')+'</section>';
}
function startAdaptive(opts={}){const p=E.buildLearningPlan(state,nodes,opts);if(!p.tasks.length){msg('Keine geeigneten Aufgaben im gewählten Bereich verfügbar.');return}if(state.resume&&state.resume.stage!=='done'&&!confirm('Eine neue Einheit ersetzt die aktuelle Fortsetzungsposition. Bereits gespeicherte Antworten bleiben erhalten. Fortfahren?'))return;msg('');start(p.tasks[0].node,'adaptive',null,p.tasks)}
function advanceExam(s){s.index++;s.stage=s.index>=s.tasks.length?'done':'question';s.answer='';s.hint=false;s.result=null;if(s.stage==='done')state.resume=null;persist();render()}
function examSummary(s,top){let rows=s.tasks.map((t,i)=>{let n=node(t.node),q=getItem(n,t.item),r=(s.responses||[]).find(x=>x.index===i);return {q,r}});let max=rows.filter(x=>x.q.type!=='open').reduce((a,x)=>a+(x.q.points||1),0);let score=rows.filter(x=>x.r?.score===1).reduce((a,x)=>a+(x.q.points||1),0);return top+heading('PRÜFUNGSAUSWERTUNG','Prüfung abgeschlossen',`${score} / ${max} automatisch überprüfbare Punkte (offene oder nicht sicher bewertbare Antworten separat).`)+`<div class="card">${rows.map(({q,r},i)=>`<details><summary>${i+1}. ${esc(q.prompt)}</summary><p>Deine Antwort: ${esc(E.displayAnswer(q,r?.answer)||'Übersprungen')}</p><p><strong>Musterlösung:</strong> ${esc(q.feedback)}</p><small>${r?.score===1?'Richtig':r?.score===0?'Nicht richtig':'Nicht bewertet / Selbstkontrolle'}</small></details>`).join('')}${button('Zum Training','nav','primary','training')}</div></div>`}

/* Guided lesson workspace; only present actual content, never invent missing levels. */
function guideSections(n){const own=n.studySections||[];if(own.length)return own;return [{title:'Kernprinzip',text:n.explanation},...(n.method?[{title:'Schritt für Schritt',text:n.method}]:[]),...(n.example?[{title:'Ausgearbeitetes Beispiel',text:n.example}]:[]),...(n.trap?[{title:'Fehler erkennen',text:n.trap}]:[]),...(n.deepening?[{title:'Vertiefung',text:n.deepening}]:[])];}
function guideCheck(n,i){
 const v=guideSections(n)[i];if(!Array.isArray(v?.check)||v.check.length<2)return '';
 const key=n.id+':'+i,entry=session.guideChecks?.[key],answer=typeof entry?.answer==='string'?entry.answer.slice(0,1000):'',revealed=entry?.revealed===true;
 return `<section class="callout guide-check" aria-label="Selbstcheck"><h3>Aktiver Selbstcheck</h3><p>${esc(v.check[0])}</p><label for="guideCheckAnswer">Deine Antwort (freiwillig)</label><textarea id="guideCheckAnswer" rows="3" maxlength="1000" placeholder="Versuche, die Antwort aus dem Gedächtnis zu formulieren.">${esc(answer)}</textarea><div class="actions">${button(revealed?'Lösung verbergen':'Musterlösung vergleichen','guideReveal','ghost')}${revealed?button('Erneut versuchen','guideReset','ghost'):''}</div>${revealed?`<div id="guideCheckSolution"><strong>Musterlösung</strong><p>${esc(v.check[1])}</p><small>Vergleiche Bedeutung und Begründung; dieser Selbstcheck zählt nicht als bewerteter Abruf.</small></div>`:'<small>Du kannst die Lösung auch ohne eigene Eingabe ansehen. Kein Einfluss auf Lernstatistik oder Wiederholungsplan.</small>'}</section>`;
}
function guideCheckAction(action){
 if(!session||session.stage!=='intro')return;
 const n=node(session.nid),i=session.guideStep||0,v=n&&guideSections(n)[i];
 if(!Array.isArray(v?.check)||v.check.length<2)return;
 const key=n.id+':'+i,old=session.guideChecks?.[key],input=$('guideCheckAnswer');
 const answer=(input?.value??old?.answer??'').slice(0,1000);
 session.guideChecks={...session.guideChecks,[key]:action==='guideReset'?{answer:'',revealed:false}:{answer,revealed:old?.revealed!==true}};
 render();if(action==='guideReset')$('guideCheckAnswer')?.focus();else document.querySelector('[data-action="guideReveal"]')?.focus();
}
function guidedView(n,top){let ss=guideSections(n),i=Math.max(0,Math.min(Number.isInteger(session.guideStep)?session.guideStep:0,ss.length-1)),v=ss[i];const fresh=!!n.studySections;return top+heading(subject(n.subject).title,n.title,n.goal)+`<div class="guided"><aside class="lesson-outline"><div class="eyebrow">Lernpfad · ${ss.length} Abschnitte</div>${ss.map((x,j)=>`<button data-action="guideJump" data-id="${j}" class="guide-link ${i===j?'current':''}"><span>${String(j+1).padStart(2,'0')}</span>${esc(x.title)}</button>`).join('')}<button class="guide-link" data-action="begin" data-id=""><span>→</span>Selbstständig üben</button><small>${fresh?'Vertiefter Lernentwurf':'Bestehender Einstieg · Ausbau offen'}</small></aside><div class="guide-main"><div class="row between"><span class="eyebrow">Abschnitt ${i+1} / ${ss.length}</span><span class="pill">${esc(levelNames[n.level??1])}</span></div><div class="bar"><span style="width:${100*(i+1)/(ss.length+1)}%"></span></div><section class="card guide-content"><h2>${esc(v.title)}</h2>${v.text.split('\n').filter(Boolean).map(t=>`<p class="lesson-body">${esc(t)}</p>`).join('')}${i===0?lessonVisual(n)+staticDiagramView(n):''}${n.reading&&i===0?readingView(n):''}${guideCheck(n,i)}</section><div class="actions guide-actions">${i?button('Zurück','guidePrev','ghost'):''}${i<ss.length-1?button('Weiter zum nächsten Abschnitt','guideNext','primary'):button('Jetzt selbstständig üben','begin','primary')}${i<ss.length-1?button('Direkt üben','begin','ghost'):''}</div><details class="card"><summary>Voraussetzungen, Quellen und Optionen</summary>${(n.prerequisites||[]).map(id=>node(id)?nodeLine(node(id)):'').join('')}${sourceLink(n)}<p>Fachlicher Prüfstatus: Entwurf</p><div class="actions">${button((state.favorites||[]).includes(n.id)?'Aus Sammlung entfernen':'Merken','favorite','',n.id)}${button(state.paused.includes(n.id)?'Wiederholungen aktivieren':'Wiederholungen pausieren','pause','',n.id)}</div></details></div></div></div>`;}
function memoryPanel(rs){let modeled=rs.filter(r=>E.recall(r)!==null),r=modeled.slice().sort((a,b)=>a.due.localeCompare(b.due))[0],ret=state.retention??.9;let max=r?Math.max(1,E.interval(r.stability,.85,r.memory)*1.3):1;const pts=r?Array.from({length:61},(_,i)=>`${36+270*i/60},${128-105*E.recall(r,Date.parse(r.last)+max*i/60*86400000)}`).join(' '):'';return `<section class="card memory-lab"><div class="eyebrow">Gedächtnismodell · FSRS-6-Formeln</div><h2>Dein Wiederholungsziel</h2><p>Das Modell nutzt veröffentlichte FSRS-6-Gedächtnisformeln mit Standardparametern und NOVA-Terminregeln. Ältere Modellzustände bleiben bis zum nächsten Abruf erhalten. Es kennt nicht den tatsächlichen Zeitpunkt des Vergessens. Höhere Ziele bedeuten häufigere Wiederholungen.</p><div class="actions">${[.85,.9,.95].map(x=>button(Math.round(x*100)+' %','retention',ret===x?'primary':'',x)).join('')}</div>${r?`<h3>${esc(node(r.node)?.title)}</h3><div class="row between"><small>Aktuell geschätzter Abruf</small><strong>${Math.round(E.recall(r)*100)} %</strong></div><svg viewBox="0 0 340 150" role="img" aria-label="Modellkurve für die Erinnerungswahrscheinlichkeit" style="width:100%;max-width:520px;display:block;margin:auto"><path d="M36 15V128H310" stroke="currentColor" fill="none" opacity=".4"/><line x1="36" x2="306" y1="${128-105*ret}" y2="${128-105*ret}" stroke="var(--warn)" stroke-dasharray="5 4"/><polyline points="${pts}" stroke="var(--accent)" stroke-width="2.5" fill="none"/><text x="5" y="26" font-size="10" fill="currentColor">100%</text><text x="15" y="130" font-size="10" fill="currentColor">0%</text><text x="36" y="144" font-size="10" fill="currentColor">0 d</text><text x="285" y="144" font-size="10" fill="currentColor">${Math.round(max)} d</text></svg><small>${r.memory==='fsrs6-v1'?'FSRS-6':'Älteres Modell'} · Stabilität: ${r.stability.toFixed(2)} Tage · Nächster Termin: ${esc(fmt(r.due))}</small>`:'<p class="muted">Noch keine modellierten Abrufe. Beantworte eine freie oder numerische Aufgabe, um deine ersten persönlichen Termine zu erhalten.</p>'}<p class="muted">${modeled.length} modellierte Einheiten · ${rs.length-modeled.length} vorhandene Alttermine ohne erfundene Historie. Keine persönliche Parameteroptimierung, keine garantierte Erinnerungsquote.</p></section>`;}

/* Focus workspace: authored instructional content, not a simulated AI tutor. */
const variantSeed=()=>Math.floor(Math.random()*2147483647);
const getItem=(n,id)=>InfinityEngine.resolve(n,id)||NovaFoundry.resolve(n,id);
const modelConfigs={past:['Zeitstrahl: Vorvergangenheit','Zeitpunkt des früheren Ereignisses',0,8,1,3],place:['Stellenwert-Labor','Ziffer',0,9,1,7],triangle:['Winkelsumme','Winkel α (Grad)',10,110,1,40],function:['Funktionsgraph','Koeffizient a',-3,3,.25,1],vector:['Vektoraddition','Zweite x-Komponente',-3,5,1,2],median:['Median und Mittelwert','Größter Wert',10,100,1,15],logic:['Wahrheitstafel','Wahrheitskombination',0,3,1,0],force:['Resultierende Kraft','Kraft nach rechts (N)',0,20,1,12],atom:['Isotope','Neutronen (Kohlenstoff)',5,8,1,6],chromosomes:['Chromosomen im Zellzyklus','Phase',0,2,1,0],orbit:['Keplers drittes Gesetz','Große Halbachse (relative Einheit)',1,4,.1,1],albedo:['Energieaufnahme','Albedo (%)',0,100,5,30],maximum:['Maximumsuche','Betrachtete Elemente',1,5,1,1],series:['Reihenschaltung (Modell)','Zweiter Widerstand (Ω)',1,12,1,4],density:['Bevölkerungsdichte','Fläche (km²)',10,200,10,50],supply:['Angebot & Nachfrage','Nachfrageabschnitt',24,42,1,30],staff:['Notenschrift','Position auf dem System',0,8,1,0],moment:['Drehmoment (Modell)','Hebelarm (m)',1,5,.25,2]};
function modelMarkup(mode,v){v=Number(v);const ink='currentColor',accent='var(--accent)',green='var(--green)',line=(x,y,x2,y2,c=ink,w=1)=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`,text=(x,y,t,c=ink,size=12)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="middle">${esc(t)}</text>`,circle=(x,y,r,c=accent)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,rect=(x,y,w,h,c=accent)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/>`,path=(d,c=accent,w=2)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;let svg='',caption='';
 switch(mode){
 case 'past':{svg=line(25,100,395,100,ink,2)+[0,2,4,6,8,10].map(i=>line(25+37*i,94,25+37*i,106)+text(25+37*i,123,i+' Uhr')).join('')+circle(25+37*v,100,7)+circle(25+37*9,100,7,green)+text(25+37*v,71,'vorher',accent)+text(25+37*9,71,'Bezugspunkt',green);caption=`Das Ereignis um ${v} Uhr liegt vor dem vergangenen Bezugspunkt um 9 Uhr. Das Plus-que-parfait markiert diese Vorzeitigkeit.`;break}
 case 'place':{['Tausender','Hunderter','Zehner','Einer'].forEach((t,i)=>{svg+=rect(24+i*96,45,87,74,i===1?'var(--active)':'var(--surface2)')+text(68+i*96,76,[3,v,0,4][i],i===1?accent:ink,25)+text(68+i*96,103,t,ink,11)});caption=`Die Zahl ${3004+v*100} enthält ${v} Hunderter. Beitrag: ${v} × 100 = ${v*100}.`;break}
 case 'triangle':{const a=v*Math.PI/180,b=40*Math.PI/180;const A=[42,145],B=[378,145],len=336*Math.sin(b)/Math.sin(a+b),C=[A[0]+len*Math.cos(a),A[1]-len*Math.sin(a)];const scale=Math.min(1,105/Math.max(1,A[1]-C[1]));const cx=210+(C[0]-210)*scale,cy=145+(C[1]-145)*scale,ax=210+(A[0]-210)*scale,bx=210+(B[0]-210)*scale;svg=path(`M${ax} 145 L${bx} 145 L${cx} ${cy} Z`)+text(ax+15,166,`${v}°`)+text(bx-15,166,'40°')+text(cx,cy-8,`${140-v}°`,green);caption=`α + β + γ = ${v}° + 40° + ${140-v}° = 180°.`;break}
 case 'function':{svg=line(25,100,395,100)+line(210,14,210,185);for(let i=-4;i<=4;i++)svg+=line(210+i*40,96,210+i*40,104)+text(210+i*40,118,i,ink,9);let pts=[];for(let i=0;i<=120;i++){let x=-4+i/15;let y=v*x*x;pts.push(`${210+x*40},${100-y*8}`)}svg+=`<defs><clipPath id="modelClip"><rect x="25" y="14" width="370" height="170"/></clipPath></defs><polyline points="${pts.join(' ')}" clip-path="url(#modelClip)" fill="none" stroke="${accent}" stroke-width="3"/>`;caption=`f(x) = ${v}x². f(2) = ${v*4}. ${v===0?'Konstante Nullfunktion.':v>0?'Nach oben geöffnet.':'Nach unten geöffnet.'}`;break}
 case 'vector':{const a=[3,1],b=[v,2],o=[135,150],f=(x,y)=>[o[0]+x*30,o[1]-y*30];const p=f(...a),end=f(a[0]+b[0],a[1]+b[1]);svg=line(20,150,400,150)+line(135,15,135,180)+line(...o,...p,accent,4)+line(...p,...end,green,4)+line(...o,...end,ink,2)+circle(...p,4)+circle(...end,5,green)+text(210,177,'a + b = ('+(3+v)+', 3)');caption=`(3, 1) + (${v}, 2) = (${3+v}, 3). Vektoraddition verbindet die aufeinanderfolgenden Verschiebungen.`;break}
 case 'median':{let arr=[1,2,3,4,v],avg=(10+v)/5;svg=line(25,115,395,115)+arr.map((x,i)=>circle(25+3.7*x,115,5,i===2?green:accent)).join('')+line(25+3.7*avg,65,25+3.7*avg,110,accent,2)+text(25+3.7*avg,55,`Mittel ${avg.toFixed(1)}`,accent)+text(85,145,'Median 3',green);caption=`Daten: 1, 2, 3, 4, ${v}. Median = 3; arithmetisches Mittel = ${avg.toFixed(1)}. Der Ausreißer verändert nur das Mittel deutlich.`;break}
 case 'logic':{let a=v<2,b=v%2===0;svg=rect(30,40,120,65,a?green:'var(--surface2)')+rect(270,40,120,65,b?green:'var(--surface2)')+text(90,76,'A: '+(a?'wahr':'falsch'),a?'#17251e':ink)+text(330,76,'B: '+(b?'wahr':'falsch'),b?'#17251e':ink)+line(150,72,270,72,ink,2)+circle(210,72,24,accent)+text(210,77,'∧','#181821',21)+text(210,150,'Ergebnis: '+(a&&b?'wahr':'falsch'),green,20);caption='Eine Konjunktion ist ausschließlich bei zwei wahren Aussagen wahr.';break}
 case 'force':{svg=rect(185,75,50,45,'var(--surface2)')+line(235,96,235+v*7,96,accent,4)+circle(235+v*7,96,5)+line(185,96,164,96,green,4)+circle(164,96,5,green)+text(292,70,`${v} N`)+text(140,70,'3 N')+text(210,155,`ΣF = ${v-3} N`,ink,19);caption=`Bei m=3 kg ergibt sich a=${((v-3)/3).toFixed(2)} m/s² (Vorzeichen: rechts positiv).`;break}
 case 'atom':{for(let i=0;i<6+v;i++){const angle=i*2.39996,r=11*Math.sqrt(i);svg+=circle(210+Math.cos(angle)*r,91+Math.sin(angle)*r,8,i<6?accent:green)}svg+=text(105,165,'6 Protonen',accent)+text(315,165,`${v} Neutronen`,green);caption=`Kohlenstoff-${6+v}: Ordnungszahl bleibt 6. Massenzahl = 6 + ${v} = ${6+v}. Schematisches Kernmodell, nicht maßstabsgetreu.`;break}
 case 'chromosomes':{const count=4;for(let i=0;i<count;i++){let x=55+i*100;svg+=v===1?path(`M${x-10} 60L${x+10} 120 M${x+10} 60L${x-10} 120`,accent,7):line(x,60,x,120,accent,7);svg+=circle(x,90,4,green)}svg+=text(210,160,`${count} Chromosomen / ${v===1?8:4} Chromatiden`);caption=['G1: vier Ein-Chromatid-Chromosomen.','Nach S-Phase: vier Zwei-Chromatiden-Chromosomen.','Nach Mitose: pro Tochterzelle wieder vier Ein-Chromatid-Chromosomen.'][v];break}
 case 'orbit':{let r=23*v;svg=circle(210,100,12,'#e7c56e')+`<circle cx="210" cy="100" r="${r}" stroke="${accent}" stroke-width="2" fill="none"/>`+circle(210+r,100,6,green);caption=`a = ${v.toFixed(1)} relativ, T = ${Math.pow(v,1.5).toFixed(2)} relativ. Kreisbahn als Spezialfall im Zweikörpermodell.`;break}
 case 'albedo':{let w=3.3*v;svg=rect(45,76,330,38,'var(--surface2)')+(w?rect(45,76,w,38,accent):'')+(330-w?rect(45+w,76,330-w,38,'#9b7955'):'')+text(210,50,'100 Einheiten einfallende Strahlung')+text(210,149,`${v} reflektiert · ${100-v} absorbiert`);caption='Vereinfachte Bilanz: Je höher die Albedo, desto weniger einfallende Strahlung wird bei gleichen übrigen Bedingungen aufgenommen.';break}
 case 'maximum':{let arr=[4,1,7,3,9],max=Math.max(...arr.slice(0,v));arr.forEach((a,i)=>{svg+=rect(25+i*77,130-a*9,65,a*9,i>=v?'var(--surface2)':a===max?green:accent)+text(57+i*77,149,a)});caption=`${v} von 5 Elementen betrachtet. Bisheriges Maximum: ${max}. Die Invariante gilt nach jedem Schritt.`;break}
 case 'series':{let i=12/(2+v);svg=path('M55 60 H365 V145 H55 Z',ink,2)+rect(115,45,65,30,accent)+rect(250,45,65,30,green)+text(147,65,'2 Ω','#191923')+text(282,65,`${v} Ω`,'#16241b')+text(210,137,'12 V')+text(210,184,`I = ${i.toFixed(2)} A`);caption=`Rges = ${2+v} Ω. U1 = ${(2*i).toFixed(2)} V; U2 = ${(v*i).toFixed(2)} V. Nur theoretisches Modell.`;break}
 case 'density':{let size=Math.sqrt(v/200)*130;svg=rect(210-size/2,90-size/2,size,size,'var(--surface2)');for(let i=0;i<36;i++){svg+=circle(210-size/2+((i%6)+.5)*size/6,90-size/2+(Math.floor(i/6)+.5)*size/6,2.4,accent)}caption=`10.000 Menschen (symbolische Punkte) auf ${v} km²: ${(10000/v).toFixed(1)} Einwohner/km². Gleiche Einwohnerzahl, veränderliche Fläche.`;break}
 case 'supply':{const p=(v-6)/3,q=6+p,x=q*9+30,y=175-p*10;svg=line(30,175,395,175)+line(30,20,30,175)+path(`M${30+v*9} 175 L30 ${175-v/2*10}`,accent)+path(`M84 175 L${30+21*9} 25`,green)+line(30,y,x,y,ink)+line(x,175,x,y,ink)+circle(x,y,5)+text(390,191,'Q')+text(20,20,'P')+text(300,20,'Nachfrage',accent)+text(110,20,'Angebot',green);caption=`Qd=${v}−2P; Qs=6+P. Gleichgewicht P=${p.toFixed(2)}, Q=${q.toFixed(2)}.`;break}
 case 'staff':{for(let i=0;i<5;i++)svg+=line(45,52+i*20,375,52+i*20,ink);let y=132-v*10;svg+=`<ellipse cx="210" cy="${y}" rx="11" ry="7" fill="${accent}" transform="rotate(-15 210 ${y})"/>`+line(220,y,220,y-38,accent,3)+text(210,174,['e','f','g','a','h','c','d','e','f'][v],accent,20);caption=`Violinschlüssel, Position ${v}: ${['e','f','g','a','h','c','d','e','f'][v]}. Die Linien werden von unten gezählt.`;break}
 case 'moment':{svg=line(40,100,380,100,ink,5)+path('M100 100 L82 132 H118 Z',green,2)+line(100+v*45,45,100+v*45,100,accent,4)+path(`M${100+v*45-7} 90L${100+v*45} 100L${100+v*45+7} 90`,accent,3)+text(100+v*45,34,'8 N',accent)+text(100+v*22.5,160,`${v} m`);caption=`Drehmomentbetrag = 8 N × ${v} m = ${8*v} Nm. Schematisches Hebelmodell.`;break}
 default:return expansionModel(mode,v);
 }return `<svg viewBox="0 0 420 200" role="img" aria-label="${esc(modelConfigs[mode]?.[0]||'Modell')}" xmlns="http://www.w3.org/2000/svg">${svg}</svg><p class="model-caption">${esc(caption)}</p>`}
function infinityModel(mode){const c=modelConfigs[mode];if(!c)return '';const saved=session?.activePredictions?.[session.nid+':'+mode],initial=saved?ACTIVE_PREDICTIONS[mode]?.target??c[5]:c[5];return `<section class="lab"><div class="eyebrow">Interaktives Lernlabor</div><h3>${esc(c[0])}</h3>${activePredictionView(mode)}<div id="infinityPlot">${modelMarkup(mode,initial)}</div><label for="infinityRange">${esc(c[1])}</label><input id="infinityRange" aria-label="${esc(c[1])}" type="range" min="${c[2]}" max="${c[3]}" step="${c[4]}" value="${initial}" data-model="${mode}"><p class="muted">Verändere einen Parameter, beobachte die Wirkung und erkläre den Zusammenhang.</p></section>`}
function generatorControls(n){if(!InfinityEngine.configs[n.id])return '';return `<div class="infinity-gen"><div class="eyebrow">Aufgabenlabor</div><h3>Neue Übungsvariante</h3><label for="genLevel">Parameterumfang</label><select id="genLevel"><option value="1">Einfach</option><option value="2" selected>Mittel</option><option value="3">Erweitert</option></select>${button('Neue Aufgabe erzeugen','generate','primary',n.id)}<small>Regelbasierte Varianten derselben Aufgabenfamilie, kein KI-Text und kein zusätzlicher unabhängiger Kompetenznachweis.</small></div>`}
function infinityView(n,top){const ss=guideSections(n);let i=Math.max(0,Math.min(session.guideStep||0,ss.length-1)),v=ss[i];const fresh=!!n.infinityVersion;const checkpoint=v.item?getItem(n,v.item):null;const checkKey=n.id+':'+i;let check=session.mini?.[checkKey];let stage=checkpoint?`<section class="microcheck"><div class="eyebrow">${checkpoint.type==='open'?'Transfer · Selbstkontrolle':'Aktiver Wissensabruf · Übung'}</div><h3>${esc(checkpoint.prompt)}</h3><label for="miniAnswer">Dein eigener Lösungsversuch</label><textarea rows="3" id="miniAnswer" ${check?.submitted?'disabled':''}>${esc(check?.answer||'')}</textarea>${check?.submitted?`<div class="feedback"><strong>${check.score===1?'Richtig':check.score===0?'Noch nicht richtig':'Selbstkontrolle / nicht automatisch bewertbar'}</strong><p>${esc(checkpoint.feedback)}</p><small>${esc(checkpoint.answers.join(' / '))}</small></div>${button('Neuen Versuch starten','miniRetry')}`:`<div class="actions">${button('Antwort prüfen','miniSubmit','primary')}${button('Musterlösung ansehen','miniReveal','ghost')}</div>`}<small>Dieser geführte Selbstcheck zählt nicht als unabhängiger Kompetenznachweis. Das anschließende Training speichert reguläre Versuche.</small></section>`:guideCheck(n,i);
 return top+`<div class="focus-heading"><div class="eyebrow">${esc(subject(n.subject).title)} / ${fresh?'INFINITY LERNMODUL':'Bestehender Lernentwurf'}</div><h1>${esc(n.title)}</h1><p>${esc(n.goal)}</p>${foundryEntry(n)}${intelligenceEntry('node:'+n.id)}</div><div class="focus-space"><aside class="focus-nav"><div class="eyebrow">Lernpfad</div><div class="focus-track">${ss.map((s,j)=>`<button class="guide-link ${i===j?'current':''}" ${i===j?'aria-current="step"':''} data-action="guideJump" data-id="${j}"><span>${String(j+1).padStart(2,'0')}</span>${esc(s.title.replace(/^\d+ · /,''))}</button>`).join('')}</div>${button('Selbstständig trainieren','begin','primary')}<small>${fresh?'Neu strukturierter Lernentwurf':'Inhaltlicher Tiefenausbau offen'}</small></aside><div class="focus-main"><div class="row between"><span class="eyebrow">${i+1} / ${ss.length} · Lernabschnitt</span><span class="pill">${esc(levelNames[n.level??1])}</span></div><div class="bar"><span style="width:${100*(i+1)/(ss.length+1)}%"></span></div><article class="card focus-lesson"><h2>${esc(v.title.replace(/^\d+ · /,''))}</h2>${v.text.split('\n').filter(Boolean).map(t=>`<p class="lesson-body">${esc(t)}</p>`).join('')}${n.infinityVisual&&i===0?infinityModel(n.infinityVisual):i===0?lessonVisual(n):''}${i===0?staticDiagramView(n):''}${n.reading&&i===0?readingView(n):''}${stage}</article><div class="actions focus-actions">${i?button('‹ Zurück','guidePrev','ghost'):''}${i<ss.length-1?button('Weiter zum nächsten Abschnitt','guideNext','primary'):button('Jetzt selbstständig üben','begin','primary')}${i<ss.length-1?button('Direkt üben','begin','ghost'):''}</div><details class="card"><summary>Fachliche Kurzreferenz & Quellen</summary><p>${esc(n.explanation)}</p>${n.method?`<p>${esc(n.method)}</p>`:''}${n.example?`<p>${esc(n.example)}</p>`:''}${n.trap?`<p>${esc(n.trap)}</p>`:''}${n.deepening?`<p>${esc(n.deepening)}</p>`:''}${sourceLink(n)}<p>Fachlicher Prüfstatus: Lernentwurf; keine unabhängige Freigabe.</p></details></div><aside class="focus-tutor"><div class="eyebrow">Lernassistent · lokal</div><h3>Wobei brauchst du Hilfe?</h3><div class="tutor-actions">${ss.map((s,j)=>[s,j]).filter(([s])=>['understand','method','example','contrast','recall','transfer'].includes(s.kind)||/Schritt|Beispiel|Fehler|Kernprinzip/.test(s.title)).map(([s,j])=>button(({understand:'Grundidee erklären',method:'Schritt für Schritt',example:'Beispiel ansehen',contrast:'Typische Fehler prüfen',recall:'Wissen selbst abrufen',transfer:'Transferaufgabe lösen'})[s.kind]||s.title,'guideJump','',j)).join('')||button('Zur Erklärung','guideJump','','0')}</div>${generatorControls(n)}${(n.prerequisites||[]).length?`<h3>Vorwissen</h3>${n.prerequisites.map(id=>node(id)?button(node(id).title,'start','',id):'').join('')}`:''}<h3>Verknüpfungen</h3>${(n.related||[]).slice(0,4).map(id=>node(id)?button(node(id).title,'start','',id):'').join('')||'<small>Keine geprüften Querverbindungen für diesen Knoten hinterlegt.</small>'}<div class="actions">${button((state.favorites||[]).includes(n.id)?'Nicht mehr merken':'Merken','favorite','',n.id)}${button(state.paused.includes(n.id)?'Wiederholung aktivieren':'Wiederholung pausieren','pause','',n.id)}</div><details><summary>Eigene Notiz</summary><label for="focusNote">Notiz zu ${esc(n.title)}</label><textarea id="focusNote" rows="3"></textarea>${button('Notiz speichern','focusNote','',n.id)}</details><small>Der Lernassistent navigiert zu vorhandenen Erklärungen und Aufgaben. Er ist keine generative KI.</small></aside></div></div>`;
}
function infinityCoverage(){const s=DATA.infinitySummary;return `<section class="card"><div class="eyebrow">Project Infinity · Inhaltsproduktion</div><h2>Fachliche Abdeckung</h2><p>${s.expandedNodes} von ${s.nodes} ursprünglichen Lernknoten wurden in dieser Version inhaltlich erweitert. ${s.expandedSubjects} von ${s.subjects} Fächern wurden dabei erreicht. Der gesamte Lehrtextbestand ist rechnerisch um ${Math.round((s.wordFactor-1)*100)} % gewachsen.</p><div class="bar"><span style="width:${100*s.expandedNodes/s.nodes}%"></span></div><p>25X-Ziel: ${s.numeric25xNodes} Knoten erreichen den rechnerischen Faktor; ${s.verified25xNodes} fachlich verifiziert. Curriculumvollständigkeit und unabhängige Fachprüfung bleiben offen.</p>${button('Produktion je Fach ansehen','coverageDetail','ghost')}</section>`}
function coverageDetail(){let html=heading('PROJECT INFINITY','Produktionsstand','Messwerte beschreiben tatsächliche Inhalte, keine fachliche Freigabe.');for(let s of subjects){let ns=bySubject(s.id),count=ns.filter(n=>n.infinityVersion).length;html+=`<div class="card row between"><div><strong>${esc(s.title)}</strong><small>${count} von ${ns.length} Knoten neu bearbeitet</small><div class="bar"><span style="width:${100*count/ns.length}%"></span></div></div>${button('Fach öffnen','subject','',s.id)}</div>`}return html}
function miniAction(action){let s=session;if(!s||s.stage!=='intro')return;let n=node(s.nid),i=s.guideStep||0,q=getItem(n,guideSections(n)[i]?.item);if(!q)return;let k=n.id+':'+i;s.mini??={};if(action==='miniRetry'){delete s.mini[k]}else{let answer=$('miniAnswer')?.value?.trim()||'';if(action==='miniSubmit'&&!answer){msg('Bitte versuche zunächst eine eigene Antwort.');return}s.mini[k]={answer,submitted:true,score:action==='miniReveal'?null:E.grade(q,answer)}}msg('');render()}
document.addEventListener('input',e=>{if(e.target.id==='infinityRange'){const t=e.target;$('infinityPlot').innerHTML=modelMarkup(t.dataset.model,t.value)}if(e.target.id==='miniAnswer'&&session?.stage==='intro'){const k=session.nid+':'+(session.guideStep||0);session.mini??={};session.mini[k]={answer:e.target.value,submitted:false};state.resume=structuredClone(session);persist()}});
function infinitySubjectPanel(s,ns){let fresh=ns.filter(n=>n.infinityVersion);return `<section class="card subject-infinity"><div class="eyebrow">Vertiefte Lernmodule · Project Infinity</div><h2>Dein Einstieg in ${esc(s.title)}</h2><p>${fresh.length} neu bearbeitete Module von ${ns.length} vorhandenen Knoten. Die restlichen Module bleiben zugänglich, sind aber noch nicht im gleichen Umfang ausgearbeitet.</p>${fresh.map(n=>nodeLine(n,`<small>${n.studySections.length} Lernabschnitte · ${n.items.length} gespeicherte Aufgaben${n.infinityVisual?' · interaktives Modell':''}</small>`)).join('')}</section>`}

/* Additional interactive teaching models: pure functions, no network or dynamic code. */
Object.assign(modelConfigs,{"unitCircle":["Einheitskreis","Winkel in Grad",0,360,15,30],"decayCurve":["Proportionaler Abbau","Abbaukonstante k",0.1,1,0.1,0.2],"quadraticOpt":["Quadratische Zielfunktion","Lage des Minimums a",-3,3,0.5,2],"calibration":["Lineare Sensorkennlinie","Offset b",-4,4,1,3],"acousticWave":["Schallwelle im Raum","Frequenz (Hz)",171.5,686,171.5,343],"thinLens":["Ideale Sammellinse","Gegenstandsweite (cm)",15,50,5,30],"gasLaw":["Isotherme Druck-Volumen-Beziehung","Volumen (L)",1,6,0.5,2],"flowArea":["Konstanter Volumenstrom","Querschnitt (dm²)",2,8,1,6],"parallelR":["Parallele Widerstände","Widerstand R₂ (Ω)",1,12,1,3],"energyDuration":["Idealisiertes Energiemodell","Leistung (kW)",1,12,1,3],"headway":["Gleichmäßiger Takt","Taktabstand (min)",4,30,2,10],"capacity":["Zulässiger Produktionsbereich","Kapazität C",4,20,2,12],"compoundGrowth":["Mathematisches Zinsmodell","Modellzins (%)",0,10,1,5],"ageRatio":["Altersstruktur (100 Modellpersonen)","Personen in Bezugsgruppe",40,90,5,60],"rasterPixels":["Raster eines 120-m-Gebiets","Pixelkante (m)",5,20,5,10],"sampling":["Abtastung eines 3-Hz-Signals","Abtastfrequenz (Hz)",4,16,2,12],"alphaBlend":["Lineare Kanalmischung","Alpha (%)",0,100,10,50],"proportional":["Proportionalregler (abstrakt)","Istwert y",4,16,1,7],"effectiveStress":["Gesamtspannung 100 kPa","Porenwasserdruck (kPa)",0,90,5,30],"bezier":["Quadratische Bézier-Kurve","Parameter t",0,1,0.05,0.5]});
function expansionModel(mode,v){
 const ink='currentColor',accent='var(--accent)',green='var(--green)',line=(x,y,x2,y2,c=ink,w=1)=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'"/>',txt=(x,y,t,c=ink,size=12)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" text-anchor="middle">'+esc(String(t))+'</text>',dot=(x,y,r=5,c=accent)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>',rect=(x,y,w,h,c=accent)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+c+'"/>',poly=(pts,c=accent,w=2)=>'<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>',fmt=x=>Number(x.toFixed(2)).toLocaleString('de-DE',{maximumFractionDigits:2}),seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 let s='',c='';
 const graph=(xmin,xmax,ymin,ymax,xlabel,ylabel,fn,point,fn2=null)=>{
   const X=x=>48+(x-xmin)/(xmax-xmin)*330,Y=y=>161-(y-ymin)/(ymax-ymin)*125;
   let out=line(48,161,378,161)+line(48,36,48,161)+txt(210,191,xlabel)+txt(49,20,ylabel,ink,10);
   for(let i=0;i<=4;i++){let x=xmin+(xmax-xmin)*i/4,y=ymin+(ymax-ymin)*i/4;out+=line(X(x),161,X(x),166)+txt(X(x),179,fmt(x),ink,10)+line(43,Y(y),48,Y(y))+txt(25,Y(y)+3,fmt(y),ink,10);}
   if(fn)out+=poly(seq(81,i=>{let x=xmin+(xmax-xmin)*i/80;return [X(x),Y(fn(x))]}));
   if(fn2)out+=poly(seq(81,i=>{let x=xmin+(xmax-xmin)*i/80;return [X(x),Y(fn2(x))]}),green,2);
   if(point)out+=line(X(point[0]),161,X(point[0]),Y(point[1]),green)+dot(X(point[0]),Y(point[1]),5,green);
   return {out,X,Y};
 };
 const bars=(a,b,labels,max=Math.max(a,b,1))=>line(42,155,378,155)+rect(70,155-100*a/max,105,100*a/max)+rect(245,155-100*b/max,105,100*b/max,green)+txt(122,145-100*a/max,fmt(a))+txt(297,145-100*b/max,fmt(b))+txt(122,179,labels[0])+txt(297,179,labels[1]);
 switch(mode){
 case 'unitCircle':{let rad=v*Math.PI/180,x=Math.cos(rad),y=Math.sin(rad);s=line(105,100,315,100)+line(210,12,210,188)+'<circle cx="210" cy="100" r="77" fill="none" stroke="'+ink+'"/>'+line(210,100,210+77*x,100-77*y,accent,3)+line(210+77*x,100,210+77*x,100-77*y,green,2)+dot(210+77*x,100-77*y)+txt(324,104,'x')+txt(210,10,'y');c='α = '+v+'°, cos α = '+fmt(x)+', sin α = '+fmt(y)+'.';break}
 case 'decayCurve':{let f=t=>100*Math.exp(-v*t);s=graph(0,10,0,100,'Zeit','Bestand',f,[5,f(5)]).out;c='y(5) = '+fmt(f(5))+'; Halbwertszeit = '+fmt(Math.log(2)/v)+'.';break}
 case 'quadraticOpt':{let f=x=>(x-v)**2+1;s=graph(-4,4,0,50,'x','f(x)',f,[v,1]).out;c='f(x) = (x − ('+fmt(v)+'))² + 1. Minimum bei x = '+fmt(v)+', f = 1.';break}
 case 'calibration':{let f=x=>2*x+v;s=graph(0,8,-4,20,'Eingang x','Signal y',f,[4,f(4)],x=>2*x).out;c='y = 2x + ('+v+'). Bei x = 4: y = '+f(4)+'. Grün: Referenz ohne Offset.';break}
 case 'acousticWave':{let lambda=343/v;s=graph(0,4,-1,1,'Entfernung (m)','Auslenkung',x=>Math.sin(2*Math.PI*x/lambda),null).out;c='λ = 343 / '+fmt(v)+' = '+fmt(lambda)+' m. Dargestellt sind vier Meter.';break}
 case 'thinLens':{let b=10*v/(v-10),m=b/v,scale=3,xO=210-v*scale,xI=210+b*scale,h=35; s=line(30,100,390,100)+line(210,25,210,175,ink,2)+line(xO,100,xO,100-h,accent,4)+line(xI,100,xI,100+h*m,green,4)+poly([[xO,100-h],[210,100-h],[xI,100+h*m]])+poly([[xO,100-h],[210,100],[xI,100+h*m]],green)+dot(180,100,3,ink)+dot(240,100,3,ink)+txt(xO,25,'Gegenstand')+txt(xI,190,'Bild');c='g = '+v+' cm, b = '+fmt(b)+' cm, |V| = '+fmt(m)+'.';break}
 case 'gasLaw':{let f=x=>200/x;s=graph(1,6,0,200,'V (L)','p (kPa)',f,[v,f(v)]).out;c='p = '+fmt(f(v))+' kPa; pV = 200 kPa·L.';break}
 case 'flowArea':{let w=10*v,sp=12/v;s=poly([[30,50],[150,50],[235,100-w/2],[390,100-w/2]],ink)+poly([[30,150],[150,150],[235,100+w/2],[390,100+w/2]],ink)+line(65,100,135,100,accent,4)+line(245,100,245+Math.min(130,20*sp),100,green,4)+txt(90,180,'Q = 12 L/s')+txt(315,180,'A = '+v+' dm²');c='Mittlere Geschwindigkeit v = 12 / '+v+' = '+fmt(sp)+' dm/s.';break}
 case 'parallelR':{let total=6*v/(6+v);s=line(30,100,65,100)+line(355,100,390,100)+line(65,55,65,145)+line(355,55,355,145)+line(65,55,160,55)+line(260,55,355,55)+line(65,145,160,145)+line(260,145,355,145)+rect(160,43,100,24)+rect(160,133,100,24,green)+txt(210,59,'6 Ω','#17251e')+txt(210,149,v+' Ω','#17251e')+txt(210,177,'Rges = '+fmt(total)+' Ω');c='Rges = (6 × '+v+') / (6 + '+v+') = '+fmt(total)+' Ω.';break}
 case 'energyDuration':{let t=12/v;s=graph(1,12,0,12,'Leistung (kW)','Dauer (h)',x=>12/x,[v,t]).out;c='12 kWh / '+v+' kW = '+fmt(t)+' h, bei idealisierter konstanter Abgabe.';break}
 case 'headway':{s=line(35,90,385,90)+seq(4,i=>dot(35+i*350/3,90,7)+txt(35+i*350/3,115,i*v+' min')).join('')+line(35,55,35+350/6,55,green,4)+txt(35+350/12,43,'h/2');c='Bei regelmäßigem Takt h = '+v+' min beträgt die erwartete Wartezeit '+fmt(v/2)+' min.';break}
 case 'capacity':{let g=graph(0,10,0,20,'Menge x','Menge y',null,null);let x=v/2;s=g.out+'<polygon points="'+[[g.X(0),g.Y(0)],[g.X(x),g.Y(0)],[g.X(0),g.Y(v)]].map(p=>p.join(',')).join(' ')+'" fill="'+accent+'" fill-opacity=".2" stroke="'+accent+'"/>'+txt(120,145,'zulässig');c='2x + y ≤ '+v+'. Achsenschnittpunkte: x='+fmt(x)+' und y='+v+'.';break}
 case 'compoundGrowth':{let f=t=>1000*(1+v/100)**t;s=graph(0,10,1000,2600,'Perioden','Betrag',f,[10,f(10)],t=>1000*(1+t*v/100)).out;c='Nach 10 Perioden: '+fmt(f(10))+' Einheiten. Grün: einfache Verzinsung.';break}
 case 'ageRatio':{s=bars(v,100-v,['15–64 Jahre','andere Altersgruppen'],100);c='Quotient = ('+(100-v)+' / '+v+') × 100 = '+fmt((100-v)*100/v)+'.';break}
 case 'rasterPixels':{let n=120/v,step=144/n;s=rect(138,24,144,144,'var(--surface2)');for(let iy=0;iy<n;iy++)for(let ix=0;ix<n;ix++){let x=(ix+.5)*step-72,y=(iy+.5)*step-72;let fill=x*x+y*y<1900?green:ink;s+=rect(138+ix*step,24+iy*step,Math.max(1,step-1),Math.max(1,step-1),fill)}s+=txt(210,188,'120 m × 120 m');c=fmt(n)+' × '+fmt(n)+' Pixel; Pixel-Fläche '+v*v+' m². Schematische Rasterabtastung.';break}
 case 'sampling':{let f=t=>Math.sin(6*Math.PI*t),g=graph(0,1,-1,1,'Zeit (s)','Signal',f,null);s=g.out+poly(seq(v+1,i=>[g.X(i/v),g.Y(f(i/v))]),green,1)+seq(v+1,i=>dot(g.X(i/v),g.Y(f(i/v)),3,green)).join('');c='fₛ = '+v+' Hz. '+(v>6?'Oberhalb':'Nicht oberhalb')+' der 6-Hz-Grenze im 3-Hz-Modell.';break}
 case 'alphaBlend':{let a=v/100,ch=a*.8+(1-a)*.2;s=rect(50,40,320,40,'var(--surface2)')+rect(50,40,320*a,40,accent)+txt(210,30,'Vordergrundgewicht '+v+' %')+rect(160,98,100,58,'rgb('+Math.round(255*ch)+','+Math.round(255*ch)+','+Math.round(255*ch)+')')+txt(210,180,'Linearer Kanalwert '+fmt(ch));c='C = '+fmt(a)+' × 0,8 + '+fmt(1-a)+' × 0,2 = '+fmt(ch)+'. Die Graustufe ist eine schematische Anzeige.';break}
 case 'proportional':{let e=10-v,u=2*e,g=graph(4,16,-12,12,'Istwert y','Stellgröße u',y=>2*(10-y),[v,u]);s=g.out;c='e = 10 − '+v+' = '+e+'; u = 2e = '+u+'.';break}
 case 'effectiveStress':{s=rect(80,70,260,55,'var(--surface2)')+rect(80,70,260*v/100,55,accent)+rect(80+260*v/100,70,260*(100-v)/100,55,green)+txt(210,45,'Gesamtspannung 100 kPa')+txt(105,150,'u = '+v)+txt(310,150,'σ′ = '+(100-v));c='σ′ = 100 − '+v+' = '+(100-v)+' kPa.';break}
 case 'bezier':{let X=x=>60+x*75,Y=y=>170-y*35,f=t=>[4*t,8*t*(1-t)],p=f(v);s=poly([[X(0),Y(0)],[X(2),Y(4)],[X(4),Y(0)]],ink,1)+poly(seq(61,i=>{let q=f(i/60);return[X(q[0]),Y(q[1])]}),accent,3)+dot(X(p[0]),Y(p[1]),6,green)+dot(X(0),Y(0),4,ink)+dot(X(2),Y(4),4,ink)+dot(X(4),Y(0),4,ink)+txt(X(2),Y(4)-10,'P₁');c='t = '+fmt(v)+'; B(t) = ('+fmt(p[0])+', '+fmt(p[1])+').';break}
 default:return '';
 }
 return '<svg viewBox="0 0 420 200" role="img" aria-label="'+esc(modelConfigs[mode][0])+'" xmlns="http://www.w3.org/2000/svg">'+s+'</svg><p class="model-caption">'+esc(c)+'</p>';
}

/* Knowledge Universe: local original SVG covers, ordered courses and a reading workspace. */
const coverMotifs=['FR · é','EN · th','ES · ñ','IT · ciao','DE · ä','LAT · ae','汉 · 字','あ · ア','ع · ب','Я · Ж','1 2 3','x + y','△ ∠','∫ f(x)','A · v','x̄ · σ','P(A)','∀ · ∃','F = ma','H₂O','DNA','☉ · ♄','◈ · △','☁ · ↗','CO₂','N · →','ATP','○ · ◌','❧ · O₂','◈ · ♧','01 10','{ }','< / >','▣ · UI','Q · K · V','▥ · σ','⛨ · ✓','SQL','{ ✓ }','⊕ · ↔','0 · 1','☁ · ▤','§ · ◉','DE · §','↔ · ◎','EU · ★','↔ · ◇','GG · §','§ · BGB','§ · Recht','§ · Amt','§ · Welt','● · ●','≡ · §','◷ · Welt','DE · ◷','EU · ◷','Α · Ω','◷ · 20','△ · ≋','▥ · ↔','N · E','ψ · ◉','◈ · ◌','● · ↔','↗ · ◇','O · C · E','↻ · ?','? · ∴','◇ · ≡','Q · P','€ · ▥','◇ · →','€ · %','Soll · Haben','◎ · ↗','▤ · ✓','≈ · ↔','骨 · ◇','O₂ · ♥','H₂O · C','↔ · ◉','Y · Y','n · %','♩ · ♫','♫ · ◷','▧ · ◇','Aa · ◇','◎ · f','▣ · ▶','Aa · “ ”','▤ · ◎','“ · ∴','↔ · “','∑ · ?','? · ✓','▤ · ◷','Aa · ↗','♧ · ↻','σ · ε','PT · ã','NL · ij','SV · å','PL · ł','IPA · ə','ℤ · mod','n · k','≈ · ≋','♧ · ↔','◇ · σ','▦ · ↗','▤ · #'];
const coverPalettes=[['#132b44','#5dc9cf'],['#182342','#a7b6ff'],['#122e30','#6bdbc0'],['#192540','#9cb3ff'],['#302641','#d4afff'],['#3b2b24','#e2b683'],['#302b44','#c5a5f2'],['#173529','#87d9a5'],['#15333e','#80cbe7'],['#38283b','#f2aec9'],['#2d3340','#ccd7a7']];
function cover(s,level=null){const [bg,ink]=coverPalettes[s.category-1],m=coverMotifs[s.id-1]||s.title.slice(0,12),a=level===null?s.id:s.id*7+level*13;let art='';const L=(x,y,x2,y2)=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}"/>`,C=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
 switch(s.category){case 1:art=`<path d="M208 47h108q16 0 16 16v68q0 16-16 16h-44l-28 25v-25h-36q-16 0-16-16V63q0-16 16-16z"/><path d="M295 94h112q12 0 12 12v53q0 12-12 12h-14v20l-28-20h-70q-12 0-12-12v-6"/>`;break;
 case 2:art=L(203,175,431,175)+L(250,28,250,191)+`<path d="M207 142 Q279 ${40+a%65} 323 120 T430 51"/><path d="M237 154 L365 63 L408 154 Z" stroke-dasharray="5 5"/>`+C(365,63,4);break;
 case 3:art=C(332,105,73)+C(332,105,36)+`<ellipse cx="332" cy="105" rx="115" ry="34" transform="rotate(${a%55-25} 332 105)"/><ellipse cx="332" cy="105" rx="115" ry="34" transform="rotate(${85+a%40} 332 105)"/>`+C(223,84,6)+C(412,144,5);break;
 case 4:art=`<rect x="250" y="46" width="155" height="115" rx="16"/><rect x="267" y="62" width="121" height="82" rx="8"/>`+Array.from({length:5},(_,i)=>L(222,60+i*22,250,60+i*22)+L(405,60+i*22,434,60+i*22)).join('')+L(295,161,295,187)+L(360,161,360,187);break;
 case 5:art=`<path d="M220 73L329 27l109 46zM226 156h206v18H226z"/>`+Array.from({length:4},(_,i)=>`<rect x="${244+i*49}" y="83" width="16" height="66" rx="3"/>`).join('');break;
 case 6:art=C(328,105,78)+`<ellipse cx="328" cy="105" rx="32" ry="78"/><ellipse cx="328" cy="105" rx="78" ry="30"/><path d="M250 105h156M328 27v156"/>`+C(372,75,6)+`<path d="M227 176q101-50 201-112" stroke-dasharray="5 5"/>`;break;
 case 7:art=Array.from({length:6},(_,i)=>{let x=327+Math.cos(i*Math.PI/3)*86,y=105+Math.sin(i*Math.PI/3)*67;return L(327,105,x,y)+C(x,y,11)}).join('')+C(327,105,27);break;
 case 8:art=L(219,180,430,180)+[0,1,2,3,4].map((x,i)=>`<rect x="${234+i*38}" y="${149-i*19+(a%3)*3}" width="22" height="${31+i*19-(a%3)*3}" rx="4"/>`).join('')+`<path d="M223 133L278 110L328 115L424 38"/><path d="M403 38h21v21"/>`;break;
 case 9:art=C(329,105,75)+`<path d="M217 106h59l18-34 25 65 21-45 16 14h83"/><path d="M329 30v150M254 105h150" stroke-dasharray="4 5"/>`;break;
 case 10:art=`<rect x="226" y="38" width="205" height="140" rx="8"/><path d="M226 145l48-45 48 32 46-75 63 88"/>`+C(278,70,12)+Array.from({length:4},(_,i)=>L(239,150+i*6,418,150+i*6)).join('');break;
 default:art=`<path d="M235 55h170v120H235zM260 42v26M380 42v26"/>`+[0,1,2].map((_,i)=>`<rect x="252" y="${81+i*30}" width="15" height="15" rx="3"/><path d="M254 ${88+i*30}l4 4 9-10"/>${L(279,88+i*30,389,88+i*30)}`).join('');}
 const label=level===null?'FACH':levelNames[level]?.toUpperCase()||'KURS';const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="210" viewBox="0 0 480 210"><defs><pattern id="g" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="${ink}" stroke-opacity=".09"/></pattern></defs><rect width="480" height="210" fill="${bg}"/><rect width="480" height="210" fill="url(#g)"/><circle cx="${300+a%100}" cy="105" r="${75+a%31}" fill="${ink}" opacity=".055"/><g fill="none" stroke="${ink}" stroke-width="2" opacity=".68" stroke-linecap="round" stroke-linejoin="round">${art}</g><rect x="24" y="26" width="130" height="24" rx="6" fill="${ink}" opacity=".13"/><text x="34" y="42" font-family="Arial,sans-serif" font-size="10" font-weight="bold" letter-spacing="1" fill="${ink}">${esc(label).slice(0,40)}</text><text x="24" y="120" font-family="Arial,sans-serif" font-size="${m.length>11?22:34}" font-weight="bold" fill="#f0f3ff">${esc(m)}</text><path d="M24 166h126" stroke="${ink}" stroke-width="2"/><text x="24" y="190" font-family="Arial,sans-serif" font-size="12" letter-spacing="1" fill="${ink}">NOVA / ${String(s.id).padStart(3,'0')}</text></svg>`;
 return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
function coverImg(s,level=null){return `<img class="subject-cover" loading="lazy" decoding="async" src="${cover(s,level)}" alt="${esc('Grafische Titelillustration: '+s.title+(level===null?'':' – '+levelNames[level]))}" width="480" height="210">`}
function universeCards(){let list=filtered();return `<div class="muted">${list.length} Wissensgebiete</div><div class="universe-grid">${list.map(s=>`<article class="card universe-card">${coverImg(s)}<div class="universe-card-body"><div class="eyebrow">${esc(cat(s.category).title)}</div><h3>${esc(s.title)}</h3><div class="muted">${s.courses.length} Kursstufen · ${s.nodeCount} Lektionen</div><p>${esc(s.description)}</p>${button('Fach erkunden','subject','primary',s.id)}</div></article>`).join('')||'<p>Keine passenden Wissensgebiete.</p>'}</div>`}
let courseSelection=null;
const readMap=()=>state.bookRead&&typeof state.bookRead==='object'?state.bookRead:{};
function courseFor(n){return subject(n.subject).courses.find(c=>c.nodeIds.includes(n.id));}
function courseNav(n){const c=courseFor(n);if(!c)return '';let i=c.nodeIds.indexOf(n.id),prev=c.nodeIds[i-1],next=c.nodeIds[i+1];return `<div class="course-next"><div class="muted">${esc(levelNames[c.level])} · Lektion ${i+1} von ${c.nodeIds.length}</div><div class="actions">${button('Kursübersicht','openCourse','ghost',n.subject+':'+c.level)}${prev?button('‹ Vorherige Lektion','bookOpen','',prev):''}${next?button('Nächste Lektion ›','bookOpen','primary',next):'<span class="pill">Letzte vorhandene Lektion</span>'}</div></div>`;}
function universeDetail(){const s=subject(selected);if(!s)return discover();const ns=bySubject(s.id),read=readMap(),chosen=courseSelection!==null?s.courses.find(c=>c.level===courseSelection):null;const tried=new Set(state.attempts.map(a=>a.node));let cards=s.courses.map(c=>{let done=c.nodeIds.filter(id=>read[id]).length;return `<article class="card universe-card">${coverImg(s,c.level)}<div class="universe-card-body"><div class="eyebrow">Kursstufe ${c.level+1} · Entwurf</div><h3>${esc(levelNames[c.level])}</h3><p>${c.nodeIds.length} vorhandene Lektionen · ${done} als gelesen markiert</p><div class="bar"><span style="width:${100*done/c.nodeIds.length}%"></span></div>${button('Kurs öffnen','openCourse','primary',s.id+':'+c.level)}</div></article>`}).join('');
 const hero=button('‹ Alle Wissensgebiete','nav','ghost','entdecken')+`<div class="universe-hero card">${coverImg(s)}<div><div class="eyebrow">${esc(cat(s.category).title)} / WISSENSGEBIET</div><h1>${esc(s.title)}</h1><p>${esc(s.description)}</p><p class="muted">${ns.length} Lektionen · ${s.topics.length} Themen · ${s.courses.length} vorhandene Kursstufen</p><div class="actions">${button('Beim Einstieg beginnen','bookOpen','primary',s.courses[0].nodeIds[0])}${button(state.goals.includes(s.id)?'Lernziel entfernen':'Als Lernziel hinzufügen','goal','',s.id)}${button('Freiwilliger Wissenscheck','diagnostic','',s.id)}</div>${intelligenceEntry('subject:'+s.id)}</div></div>`;
 if(!chosen)return hero+`<h2>Dein Lernweg</h2><p>Beginne bei der ersten vorhandenen Stufe oder wähle eine passende Vertiefung. Die Reihenfolge ist ein redaktioneller Entwurf; sie ist noch kein vollständiges Curriculum und keine GER-Einstufung.</p><div class="universe-grid">${cards}</div><details class="card"><summary>Alle Themen und Unterthemen</summary><div class="tree">${s.topics.map(t=>tree(t,s.id)).join('')}</div></details>`+banner();
 const first=chosen.nodeIds.find(id=>!read[id])||chosen.nodeIds[0];return hero+`<section class="card course-head"><div class="row between"><div><div class="eyebrow">GEORDNETER LERNWEG</div><h2>${esc(levelNames[chosen.level])}</h2><p>${chosen.nodeIds.length} Lektionen · ${chosen.nodeIds.filter(id=>read[id]).length} gelesen · ${chosen.nodeIds.filter(id=>tried.has(id)).length} mit Übungsversuchen</p></div>${button('Alle Kursstufen','openCourse','ghost',s.id+':all')}</div><div class="actions">${button('Kurs von vorn starten','bookOpen','',chosen.nodeIds[0])}${button('Lesen fortsetzen','bookOpen','primary',first)}</div><p class="muted">Abschlussziel: die ausgewiesenen Lernziele der Lektionen erklären und anhand eigener Aufgaben überprüfen. Lesen allein zählt nicht als Kompetenznachweis.</p></section><div class="course-timeline">${chosen.nodeIds.map((id,i)=>{let n=node(id);return `<article class="course-entry"><span class="course-number ${read[id]?'read':''}">${read[id]?'✓':String(i+1).padStart(2,'0')}</span><div><div class="eyebrow">${esc(s.topics.find(t=>t.id===n.topic)?.title||'Kapitel')}</div><h3>${esc(n.title)}</h3><p>${esc(n.goal)}</p><small>${n.items.length} Aufgaben · ${read[id]?'Gelesen':'Noch nicht als gelesen markiert'}${tried.has(id)?' · Übung bearbeitet':''}</small></div><div class="actions">${button('Lesen','bookOpen','primary',id)}${button('Geführt lernen','start','',id)}</div></article>`}).join('')}</div>`+banner();
}
function bookSections(n){const existing=guideSections(n);const candidates=[...existing,...[['Kernprinzip',n.explanation],['Methode',n.method],['Beispiele',n.example],['Typische Fehler',n.trap],['Vertiefung',n.deepening]].filter(x=>x[1]).map(([title,text])=>({title,text}))];let seen=new Set();return candidates.filter(s=>!s.item&&s.text&& !['Wende die Regel auf die folgenden Aufgaben an.','Verwechsle Wiedererkennung nicht mit selbstständiger Anwendung.'].includes(s.text)&&!seen.has(s.text)&&seen.add(s.text));}
function bookView(n,top){const secs=bookSections(n),mark=state.bookmarks?.[n.id];return top+`<div class="book-head"><div class="eyebrow">${esc(subject(n.subject).title)} · LEHRBUCH</div><h1>${esc(n.title)}</h1><p>${esc(n.goal)}</p>${foundryEntry(n)}${intelligenceEntry('node:'+n.id)}${courseNav(n)}<div class="actions">${button('Geführter Lernmodus','bookToggle','',n.id)}${button('Übungen starten','begin','primary')}${button(readMap()[n.id]?'Als ungelesen markieren':'Als gelesen markieren','bookRead','',n.id)}${button((state.favorites||[]).includes(n.id)?'Nicht mehr merken':'Merken','favorite','',n.id)}${Number.isInteger(mark)&&secs[mark]?button('Zum Lesezeichen','bookJump','',mark):''}</div></div><div class="book-layout"><nav class="book-toc" aria-label="Inhaltsverzeichnis"><div class="eyebrow">INHALTSVERZEICHNIS</div>${secs.map((s,i)=>button((i+1)+'. '+s.title.replace(/^\d+ · /,''),'bookJump',i===mark?'bookmarked':'',i)).join('')}<small>Die Reihenfolge ist eine Lesehilfe; Übungen bleiben separat.</small></nav><article class="card book-paper">${secs.map((s,i)=>`<section class="book-section" id="book-section-${i}"><div class="row between"><div class="eyebrow">ABSCHNITT ${String(i+1).padStart(2,'0')}</div>${button(mark===i?'Lesezeichen entfernen':'Lesezeichen setzen','bookMark','ghost',i)}</div><h2>${esc(s.title.replace(/^\d+ · /,''))}</h2>${s.text.split('\n').filter(Boolean).map(t=>`<p>${esc(t)}</p>`).join('')}${i===0?(n.infinityVisual?infinityModel(n.infinityVisual):lessonVisual(n)):''}${i===0?staticDiagramView(n):''}${i===0&&n.reading?readingView(n):''}</section>`).join('')}<section class="book-section"><h2>Weiterlernen</h2>${sourceLink(n)}<p class="muted">Lernentwurf. Unabhängige Fachprüfung und vollständige Curriculumabdeckung stehen aus.</p>${courseNav(n)}${button('Eigenständig üben','begin','primary')}</section></article></div>`;}
function universeAction(action,id){switch(action){case 'openCourse':{let [sid,lev]=id.split(':');page='entdecken';session=null;selected=Number(sid);courseSelection=lev==='all'?null:Number(lev);render();window.scrollTo(0,0);return true;}case 'bookOpen':start(id);if(session){session.bookMode=true;render();window.scrollTo(0,0)}return true;case 'bookToggle':if(session){session.bookMode=!session.bookMode;render();window.scrollTo(0,0)}return true;case 'bookRead':{let r={...readMap()};if(r[id])delete r[id];else r[id]=new Date().toISOString();state.bookRead=r;persist();render();return true;}case 'bookJump':$('book-section-'+Number(id))?.scrollIntoView({block:'start'});return true;case 'bookMark':{let k=session?.nid;if(!k)return true;let m={...(state.bookmarks||{})};let i=Number(id);if(m[k]===i)delete m[k];else m[k]=i;state.bookmarks=m;persist();render();$('book-section-'+i)?.scrollIntoView({block:'start'});return true;}default:return false;}}
let novaCoverageCache=null;
function novaMetrics(c,d){return Engine.auditMetrics(c,d)}
function currentCoverage(){return novaCoverageCache||(novaCoverageCache=novaMetrics(CAT,DATA))}
function universeCoverage(){
 const report=currentCoverage(),s=report.stats,q=report.quality,t=report.targets;
 const fmt=v=>v.toLocaleString('de-DE'),vocab=E.vocabularyMetrics(CAT,DATA),assessments=AssessmentEngine.counts(NOVA_ASSESSMENTS,CAT,DATA);
 const goals=[['Lehrwörter (exakte Textwiederholungen abgezogen)',s.uniqueWords,t.uniqueWords],['Lernknoten',s.nodes,t.nodes],['Aufgaben (exakte Dubletten abgezogen)',q.countedTasks,t.tasks],['Hauptthemen (eindeutige Bezeichnungen)',q.countedTopics,t.mainTopics],['Wissensgebiete',s.subjects,t.subjects],['Lernabschnitte',s.studySections,t.studySections],['Selbstchecks',s.selfChecks,t.selfChecks],['Knoten mit interaktivem Modell',s.visualNodes,t.visualNodes],['Karteikarten (exakte Dubletten abgezogen)',s.flashcards,t.flashcards]];
 return '<section class="card" data-audit-counted-tasks="'+q.countedTasks+'" data-audit-counted-topics="'+q.countedTopics+'"><div class="eyebrow">Knowledge Universe · Live-Bestandsaufnahme</div><h2>NOVA 10X · Ausbauziele</h2>'+goals.map(([label,val,target])=>'<p>'+esc(label)+': '+fmt(val)+' / '+fmt(target)+'</p><div class="bar" role="progressbar" aria-label="'+esc(label)+'" aria-valuemin="0" aria-valuemax="'+target+'" aria-valuenow="'+Math.min(val,target)+'"><span style="width:'+Math.min(100,100*val/target)+'%"></span></div>').join('')+'<h3>Ergänzende Erlebnisziele</h3><p data-audit-vocabulary="'+vocab.count+'">Vokabeln: '+fmt(vocab.count)+' / 3.300 · '+Object.keys(vocab.byLanguage).length+' Sprachfächer mit eigenständigen Einträgen.</p><div class="bar" aria-hidden="true"><span style="width:'+Math.min(100,100*vocab.count/3300)+'%"></span></div><p>Fallstudien: '+fmt(assessments.caseStudies)+' / 222 · Eigenständige Wissenstests: '+fmt(assessments.standaloneKnowledgeTests)+' / 222 · '+fmt(assessments.assessmentQuestions)+' separate Fragen. Kursprüfungen: '+fmt(assessments.finalExams)+' / 222 (bestehende Aufgaben, vollständige Abdeckung der ausgewählten Kursstufe).</p><div class="actions">'+button('Im Training öffnen','nav','ghost','training')+'</div><p class="muted">Vokabeln sind zugleich Karteikarten; beide Kategorien dürfen nicht zu einer Gesamtsumme addiert werden.</p><h3>Inhaltsqualität</h3><div class="grid"><div><strong>'+fmt(s.tasks)+'</strong><p>Gespeicherte Aufgaben · '+fmt(q.exactDuplicateTaskCount)+' nicht einzeln gezählt</p></div><div><strong>'+fmt(s.reviewedNodes)+'</strong><p>Als fachlich geprüft oder freigegeben gekennzeichnet</p></div><div><strong>'+fmt(s.missingSourceLinks)+'</strong><p>Knoten ohne URL-Quellenhinweis</p></div><div><strong>'+fmt(q.depth.under100Words)+'</strong><p>Knoten mit weniger als 100 Lehrwörtern</p></div></div><p class="muted">Die Zählung erkennt exakte normalisierte Dubletten; sinngleiche Inhalte und Quellenqualität benötigen redaktionelle Prüfung. Wortzahl allein ist kein Qualitätsnachweis. Der neue Karteikarten-Zielwert entspricht zwei Karten je angestrebtem Lernknoten; er ist kein 10-faches Nullziel.</p>'+button('Produktion je Fach ansehen','coverageDetail','ghost')+'</section>';
}
function universeCoverageDetail(){
 const report=currentCoverage(),fmt=v=>v.toLocaleString('de-DE');
 return heading('KNOWLEDGE UNIVERSE','Produktionsstand','Nach rechnerischer Abdeckung aufsteigend sortiert. Fachwerte sind Rohbestände; der globale Audit zieht exakte Dubletten ab.')+report.subjects.map(s=>'<div class="card row between"><div><strong>'+esc(s.title)+'</strong><p>'+fmt(s.mainTopics)+' Hauptthemen · '+fmt(s.nodes)+' Lernknoten · '+fmt(s.tasks)+' gespeicherte Aufgaben</p><p class="muted">'+fmt(s.nodes-s.sourceLinks)+' ohne Quellenlink · '+fmt(s.reviewedNodes)+' als fachlich geprüft oder freigegeben markiert</p></div>'+button('Fach öffnen','subject','',s.id)+'</div>').join('');
}

function planPlay(mode,nodes,state,subject,count=8,now=Date.now(),random=Math.random){
 const available=nodes.filter(n=>!state.paused.includes(n.id)&&!['needs_review','archived','rejected'].includes(n.status)),last=new Map();
 for(const a of state.attempts){let k=a.node+'\0'+a.item,p=last.get(k);if(!p||Date.parse(a.at)>=Date.parse(p.at))last.set(k,a)}
 const pools={expedition:[16,17,36,95,96],detective:[55,58,59,92,95,96],scenario:[61,62,70,71,77,99]};
 if(mode==='mystery'){let seen=new Set([...Object.keys(state.seen),...state.attempts.map(a=>a.node)]),ns=available.filter(n=>!seen.has(n.id));let outside=ns.filter(n=>!state.goals.includes(n.subject));if(outside.length)ns=outside;return {node:ns[Math.floor(random()*ns.length)]?.id,tasks:[]}}
 if(!['quest','boss','mastery','expedition','detective','scenario','mixed'].includes(mode))return {tasks:[]};
 let pool=available.filter(n=>['quest','boss','mastery'].includes(mode)?n.subject===Number(subject):pools[mode]?pools[mode].includes(n.subject):true).flatMap(n=>n.items.map(q=>({node:n.id,item:q.id,subject:n.subject,family:q.family||q.id,type:q.type,dimension:q.dimension,version:n.version})));
 if(mode==='mastery')pool=pool.filter(x=>{let a=last.get(x.node+'\0'+x.item);return a?.score===1&&!a.hint&&a.version===x.version&&now-Date.parse(a.at)>=86400000&&['free','number'].includes(x.type)});
 if(['boss','detective','scenario'].includes(mode))pool=pool.filter(x=>['Anwendung','Transfer','Verständnis'].includes(x.dimension));
 if(mode==='mixed')pool=pool.filter(x=>x.type!=='open');
 const rank=x=>{let a=last.get(x.node+'\0'+x.item);return ['boss','scenario'].includes(mode)?x.dimension==='Transfer'?0:x.dimension==='Anwendung'?1:2:a?.score===0?0:!a?1:2};
 pool=pool.map(x=>({...x,rank:rank(x),tie:random()}));const chosen=[],families=new Set(),perNode=new Map(),perSubject=new Map();
 const compare=(a,b)=>(perSubject.get(a.subject)||0)-(perSubject.get(b.subject)||0)||(perNode.get(a.node)||0)-(perNode.get(b.node)||0)||a.rank-b.rank||a.tie-b.tie;
 // Stable linear selection avoids sorting the full candidate pool for every task.
 while(chosen.length<Math.max(1,Math.min(20,Number(count)||8))){let x=null;for(const candidate of pool){if(families.has(candidate.family))continue;if(x===null||compare(candidate,x)<0)x=candidate;}if(x===null)break;chosen.push(x);families.add(x.family);perNode.set(x.node,(perNode.get(x.node)||0)+1);perSubject.set(x.subject,(perSubject.get(x.subject)||0)+1)}
 if(['boss','detective','scenario'].includes(mode)&&chosen.length&&!chosen.some(x=>x.dimension==='Transfer')){let t=pool.find(x=>x.dimension==='Transfer'&&!families.has(x.family));if(t)chosen[chosen.length-1]=t}
 return {node:chosen[0]?.node,tasks:chosen.map(({node,item})=>({node,item}))};
}

function playPoints(nodes,state){
 const items=new Map(nodes.flatMap(n=>n.items.map(q=>[n.id+'\0'+q.id,{n,q}]))),families=new Set(),subjects=new Set();
 for(const a of state.attempts){let p=items.get(a.node+'\0'+a.item);if(!p||a.score!==1||a.hint||!['free','number'].includes(p.q.type))continue;families.add(p.n.id+'\0'+p.q.family);subjects.add(p.n.subject)}
 let xp=families.size*10;return {xp,level:Math.floor(xp/100)+1,progress:xp%100,count:families.size,subjects:subjects.size};
}

function labModel(kind,x){
 if(kind==='parabola'){let a=Math.max(-2,Math.min(2,Number(x)||0));return {x:a,points:Array.from({length:41},(_,i)=>{let t=-2+i/10;return [t,a*t*t]}),answer:'Bei x = 2 ist y = '+Number((4*a).toFixed(2)).toLocaleString('de-DE')+'.',why:'Das Vorzeichen legt die Öffnungsrichtung fest, der Betrag bestimmt die Steilheit; bei a = 0 entsteht eine horizontale Gerade.'}}
 if(kind==='probability'){let p=Math.max(0,Math.min(1,Number(x)||0));return {x:p,points:[[0,(1-p)**2],[1,2*p*(1-p)],[2,p*p]],answer:'Genau ein Treffer: '+(200*p*(1-p)).toFixed(1).replace('.',',')+' %.',why:'Treffer–Fehler und Fehler–Treffer sind disjunkte Fälle. Bei unabhängigen Versuchen addieren sich ihre Wahrscheinlichkeiten.'}}
 let k=Math.max(.5,Math.min(3,Number(x)||.5));return {x:k,points:[[0,0],[k,0],[k,k],[0,k],[0,0]],answer:'Fläche: '+Number((k*k).toFixed(2)).toLocaleString('de-DE')+' Flächeneinheiten.',why:'Längen werden mit k multipliziert, Flächen mit k².'};
}
const PLAY_MODES=[["quest","Knowledge Quest","Fachmission mit unterschiedlichen Konzepten."],["expedition","Knowledge Expedition","Zahlen, Daten und wissenschaftliche Belege in fünf Fächern."],["boss","Boss Challenge","Anwendung und Transfer im gewählten Fach."],["detective","Detective Mode","Quellen, historische Aussagen und Argumente prüfen."],["lab","Knowledge Lab","Drei interaktive mathematische Modelle erkunden."],["mixed","Mixed Challenge","Ein abwechslungsreicher fachübergreifender Quizmix."],["mystery","Mystery Topic","Ein noch nicht entdecktes Lernmodul kennenlernen."],["scenario","Scenario Mode","Wissen zu Raum, Ressourcen, Entscheidungen und Umwelt anwenden."],["mastery","Mastery Challenge","Frühere selbstständige Lösungen nach mindestens einem Tag erneut abrufen."]];

let labKind='parabola',labValue=1,labPrediction='',labRevealed=false;
const playEnabled=()=>state.playEnabled!==false;
const playName=mode=>PLAY_MODES.find(m=>m[0]===String(mode).replace(/^play-/,''))?.[1]||'NOVA PLAY';

/* Curated scenario learning: real authored decisions, not inferred mastery. */
const LEARNING_ADVENTURES=[
 {
  "id": "paris",
  "icon": "🇫🇷",
  "field": "Französisch · A1",
  "title": "Ein Tag in Paris",
  "goal": "Höflich fragen, Fahrkarten verstehen und einfache Alltagssituationen bewältigen.",
  "stages": [
   [
    "Am Bahnhof",
    "Du möchtest eine Fahrkarte nach Lyon kaufen.",
    "Welche Bitte passt am Schalter?",
    [
     "Je voudrais un billet pour Lyon, s’il vous plaît.",
     "Je suis un billet pour Lyon.",
     "Je voudrais Lyon une gare."
    ],
    0,
    [
     "Je voudrais ist eine höfliche Wunschformel; un billet pour Lyon nennt das Ziel.",
     "Je suis bedeutet ich bin, nicht ich möchte.",
     "Die Wortstellung ergibt keine passende Bitte."
    ]
   ],
   [
    "Die Abfahrtsanzeige",
    "Auf der Anzeige steht: Départ 14 h 20, quai 3.",
    "Was bedeutet quai 3?",
    [
     "Der Preis ist 3 Euro.",
     "Der Zug fährt von Bahnsteig 3.",
     "Die Fahrt dauert drei Stunden."
    ],
    1,
    [
     "Ein Preis würde typischerweise mit Euro angegeben.",
     "Quai bedeutet im Bahnhofskontext Bahnsteig.",
     "Für die Dauer wären Angaben wie trois heures üblich."
    ]
   ],
   [
    "Nach dem Weg fragen",
    "Du suchst die Metrostation und sprichst eine fremde Person an.",
    "Welche Frage passt?",
    [
     "Où est la station de métro, s’il vous plaît ?",
     "Quel âge a la station ?",
     "Je ne suis pas la station."
    ],
    0,
    [
     "Où est leitet eine Ortsfrage ein; s’il vous plaît macht sie höflich.",
     "Quel âge fragt nach dem Alter.",
     "Das ist eine Verneinung, keine Frage nach dem Weg."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du stehst nun in einem Café und möchtest ein Wasser bestellen.",
    "Welche neue Bitte nutzt dasselbe sprachliche Muster?",
    [
     "Je voudrais une eau, s’il vous plaît.",
     "Où est une eau ?",
     "Je suis une eau."
    ],
    0,
    [
     "Die höfliche Wunschformel funktioniert auch beim Bestellen.",
     "Das fragt nach einem Ort statt nach einer Bestellung.",
     "Je suis bedeutet ich bin."
    ]
   ]
  ]
 },
 {
  "id": "forest",
  "icon": "🌿",
  "field": "Biologie · Ökologie",
  "title": "Das Waldlabor",
  "goal": "Nahrungsketten, limitierende Faktoren und ökologische Zusammenhänge untersuchen.",
  "stages": [
   [
    "Die Energiequelle",
    "Du beobachtest Gras, einen Pflanzenfresser und einen Fuchs.",
    "Welche Rolle hat das Gras in dieser Nahrungskette?",
    [
     "Produzent",
     "Konsument zweiter Ordnung",
     "Destruent"
    ],
    0,
    [
     "Pflanzen bauen durch Fotosynthese organische Stoffe aus anorganischen Ausgangsstoffen auf.",
     "Ein Konsument zweiter Ordnung frisst andere Konsumenten.",
     "Destruenten zersetzen organisches Material."
    ]
   ],
   [
    "Eine Veränderung",
    "Über längere Zeit nimmt das Nahrungsangebot für die Pflanzenfresser ab.",
    "Welche Aussage ist unter sonst ähnlichen Bedingungen am besten begründet?",
    [
     "Die Population wächst automatisch unbegrenzt.",
     "Weniger Nahrung kann das Populationswachstum begrenzen.",
     "Die Nahrung hat grundsätzlich keinen Einfluss."
    ],
    1,
    [
     "Ressourcen begrenzen Wachstum; unbegrenztes Wachstum ist nicht zu erwarten.",
     "Nahrung ist eine Ressource und kann Überleben und Fortpflanzung begrenzen.",
     "Das Nahrungsangebot kann einen wichtigen limitierenden Faktor darstellen."
    ]
   ],
   [
    "Ein zweiter Faktor",
    "Neben der Nahrung verändert sich auch die Temperatur.",
    "Wie untersuchst du den Einfluss der Nahrung möglichst sauber?",
    [
     "Alle Bedingungen gleichzeitig verändern.",
     "Nur einen einzelnen zufälligen Tag betrachten.",
     "Nahrungsangebot variieren und vergleichbare übrige Bedingungen anstreben."
    ],
    2,
    [
     "Gleichzeitige Veränderungen erschweren eine eindeutige Zuordnung.",
     "Eine einzelne Beobachtung kann zufällig oder untypisch sein.",
     "Ein kontrollierter Vergleich hilft, den Einfluss der untersuchten Variable zu trennen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "In einem Modell sinkt die Zahl einer Beuteart. Ein Räuber kann aber auch andere Beutearten nutzen.",
    "Welche Schlussfolgerung ist angemessen?",
    [
     "Die Räuberpopulation muss sofort verschwinden.",
     "Die Folgen hängen unter anderem von alternativer Nahrung ab.",
     "Beute und Räuber sind niemals miteinander verbunden."
    ],
    1,
    [
     "Die Annahme ignoriert alternative Nahrung und zeitverzögerte Reaktionen.",
     "Nahrungsnetze enthalten alternative Verbindungen; daraus folgt keine eindeutige Sofortprognose.",
     "Räuber-Beute-Beziehungen sind ökologische Wechselwirkungen."
    ]
   ]
  ]
 },
 {
  "id": "city",
  "icon": "🌧️",
  "field": "Geographie · Stadtplanung",
  "title": "Eine Stadt für Regen",
  "goal": "Oberflächenabfluss, Nutzungskonflikte und begründete Planungsentscheidungen verstehen.",
  "stages": [
   [
    "Das Quartier",
    "Nach starkem Regen sammelt sich Wasser auf versiegelten Flächen.",
    "Welche Maßnahme kann die Versickerung vor Ort verbessern?",
    [
     "Weitere undurchlässige Parkplätze bauen.",
     "Geeignete unversiegelte Grünflächen schaffen.",
     "Alle Grünflächen betonieren."
    ],
    1,
    [
     "Undurchlässige Beläge fördern gewöhnlich den direkten Abfluss.",
     "Geeignete Böden und Grünflächen können Wasser aufnehmen; die Wirkung hängt vom Standort ab.",
     "Betonierung reduziert in der Regel die Versickerungsmöglichkeit."
    ]
   ],
   [
    "Die Karte",
    "Zwei Flächen haben je 1.000 m². Auf jede fallen 10 mm Regen.",
    "Wie viel Regen fällt insgesamt auf beide Flächen?",
    [
     "2 m³",
     "20 m³",
     "200 m³"
    ],
    1,
    [
     "0,01 m mal 2.000 m² sind nicht 2 m³.",
     "2.000 m² mal 0,01 m ergeben 20 m³.",
     "200 m³ entsprächen bei 2.000 m² einer Regenhöhe von 100 mm."
    ]
   ],
   [
    "Interessen abwägen",
    "Ein Platz soll Aufenthaltsqualität bieten und zugleich Starkregen bewältigen helfen.",
    "Welcher Vorschlag berücksichtigt beide Ziele?",
    [
     "Bäume, Sitzplätze und geeignete versickerungsfähige Flächen prüfen.",
     "Nur das Aussehen bewerten.",
     "Nur eine Kennzahl betrachten und alle anderen Bedürfnisse ignorieren."
    ],
    0,
    [
     "Eine Mehrzielplanung verbindet Nutzbarkeit mit Wasserbewirtschaftung.",
     "Ästhetik allein sagt nichts über den Wasserabfluss aus.",
     "Ein einzelnes Kriterium bildet Nutzungskonflikte nicht vollständig ab."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein anderer Stadtteil besitzt schlecht durchlässigen Boden.",
    "Was ist bei der Übertragung deiner Planung wichtig?",
    [
     "Dieselben Maßnahmen garantieren dieselbe Wirkung.",
     "Boden, Gefälle und Ableitung vor einer Entscheidung prüfen.",
     "Die Regenmenge ist grundsätzlich unwichtig."
    ],
    1,
    [
     "Standortbedingungen können die Wirksamkeit verändern.",
     "Die lokale Prüfung verhindert eine unzulässige Übertragung von Ergebnissen.",
     "Regenmenge beeinflusst die zu bewältigende Wassermenge."
    ]
   ]
  ]
 },
 {
  "id": "market",
  "icon": "🧮",
  "field": "Mathematik · Wirtschaft",
  "title": "Der kleine Buchladen",
  "goal": "Stückkosten, Erlös, Gewinn und die Grenzen einfacher Modelle unterscheiden.",
  "stages": [
   [
    "Einkaufen",
    "Ein fiktiver Buchladen kauft 20 Notizbücher für insgesamt 60 €.",
    "Wie hoch sind die variablen Einkaufskosten je Stück?",
    [
     "3 €",
     "20 €",
     "1.200 €"
    ],
    0,
    [
     "60 € geteilt durch 20 ergeben 3 € je Stück.",
     "20 ist die Anzahl, nicht der Stückpreis.",
     "Hier wäre Multiplikation statt Division die falsche Operation."
    ]
   ],
   [
    "Verkaufen",
    "Alle 20 Notizbücher werden zu jeweils 5 € verkauft.",
    "Wie hoch ist der Erlös?",
    [
     "40 €",
     "100 €",
     "60 €"
    ],
    1,
    [
     "40 € ist die Differenz zwischen Erlös und Einkaufskosten.",
     "20 mal 5 € sind 100 € Erlös.",
     "60 € sind die Einkaufskosten."
    ]
   ],
   [
    "Die Rechnung",
    "Es fallen zusätzlich 25 € fixe Kosten an.",
    "Wie groß ist der Gewinn im vereinfachten Modell?",
    [
     "40 €",
     "15 €",
     "75 €"
    ],
    1,
    [
     "40 € berücksichtigt die zusätzlichen Fixkosten noch nicht.",
     "100 € minus 60 € minus 25 € ergeben 15 €.",
     "75 € zieht nur die Fixkosten vom Erlös ab."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein vergleichbarer Laden hat 50 € fixe Kosten und 2 € Deckungsbeitrag je verkauftem Stück.",
    "Wie viele Stücke müssen verkauft werden, um im Modell die Gewinnschwelle zu erreichen?",
    [
     "25",
     "50",
     "100"
    ],
    0,
    [
     "50 € geteilt durch 2 € je Stück ergeben 25 Stück.",
     "50 Stück würden bereits 100 € Deckungsbeitrag liefern.",
     "100 Stück würden die Fixkosten deutlich übersteigen."
    ]
   ]
  ]
 },
 {
  "id": "archive",
  "icon": "📚",
  "field": "Geschichte · Quellenkritik",
  "title": "Das Archiv der Stimmen",
  "goal": "Perspektiven, Entstehungskontexte und Belege anhand fiktiver Quellen unterscheiden.",
  "stages": [
   [
    "Zwei Berichte",
    "In einem fiktiven Archiv beschreiben eine Händlerin und ein Stadtrat dasselbe Marktgesetz unterschiedlich.",
    "Wie gehst du zuerst vor?",
    [
     "Einen Bericht allein wegen seiner Länge auswählen.",
     "Entstehungszeit, Rolle und Absicht beider Verfasser untersuchen.",
     "Alle Unterschiede als Fehler behandeln."
    ],
    1,
    [
     "Die Länge einer Quelle belegt nicht ihre Verlässlichkeit.",
     "Äußere und innere Quellenkritik berücksichtigen Entstehung und Perspektive.",
     "Verschiedene Perspektiven können unterschiedliche Erfahrungen sichtbar machen."
    ]
   ],
   [
    "Die Behauptung",
    "Ein Bericht nennt eine Verdopplung der Marktbesucher, ohne Zahlen anzugeben.",
    "Was wäre ein passender zusätzlicher Beleg?",
    [
     "Zeitnahe Besucherstatistiken mit vergleichbarer Erhebungsmethode.",
     "Eine spätere Zeichnung ohne Mengenangaben.",
     "Ein weiteres unüberprüftes Gerücht."
    ],
    0,
    [
     "Vergleichbare Statistiken können die konkrete Mengenbehauptung prüfen.",
     "Eine Zeichnung zeigt keine zuverlässigen Besucherzahlen.",
     "Ein Gerücht ersetzt keinen unabhängigen Mengenbeleg."
    ]
   ],
   [
    "Die Lücke",
    "Aus einer Woche sind keine Unterlagen erhalten.",
    "Wie gehst du mit dieser Lücke um?",
    [
     "Fehlende Zahlen nach Belieben ergänzen.",
     "Die Lücke benennen und die Schlussfolgerung begrenzen.",
     "Annehmen, dass in dieser Woche nichts geschah."
    ],
    1,
    [
     "Erfundene Angaben sind keine Belege.",
     "Quellenkritik macht Unsicherheiten sichtbar und vermeidet Überinterpretation.",
     "Nicht dokumentiert bedeutet nicht automatisch nicht geschehen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Zwei spätere Bücher wiederholen denselben ursprünglichen Bericht.",
    "Wie viele unabhängige ursprüngliche Belege liegen damit allein vor?",
    [
     "Drei",
     "Zwei",
     "Einer"
    ],
    2,
    [
     "Die Wiederholung erzeugt keine unabhängigen Ursprungsquellen.",
     "Die beiden Bücher stützen sich auf denselben Bericht.",
     "Gemeinsame Herkunft begrenzt die Unabhängigkeit der Belege."
    ]
   ]
  ]
 },
 {
  "id": "museum-label",
  "icon": "🏛️",
  "field": "Museologie · Quellenkritik",
  "title": "Das Rätsel der Museumsvitrine",
  "goal": "Objektgeschichte, Belege und Unsicherheit in einer Ausstellung unterscheiden.",
  "stages": [
   [
    "Eine alte Karte",
    "Ein Museum erhält eine Karte. Auf der Rückseite steht 1890; das Papier wurde noch nicht untersucht.",
    "Welche Aussage ist derzeit am besten belegt?",
    [
     "Die Karte wurde sicher 1890 hergestellt.",
     "Auf der Rückseite steht die Jahreszahl 1890.",
     "Das Papier stammt sicher aus derselben Zeit."
    ],
    1,
    [
     "Die Aufschrift kann nachträglich hinzugefügt worden sein.",
     "Das ist eine dokumentierbare Beobachtung ohne unbelegte Datierung.",
     "Die Materialdatierung ist noch nicht erfolgt."
    ]
   ],
   [
    "Zwei Quellen",
    "Ein Inventar von 1950 nennt die Karte. Eine jüngere Broschüre zitiert ausschließlich dieses Inventar.",
    "Wie viele unabhängige Belege für den Inventareintrag liegen hier vor?",
    [
     "Ein ursprünglicher Beleg.",
     "Zwei unabhängige Belege.",
     "Kein Beleg, weil das Inventar alt ist."
    ],
    0,
    [
     "Die Broschüre hängt vom Inventar ab und bestätigt es nicht unabhängig.",
     "Eine abgeleitete Quelle ist kein weiterer unabhängiger Ursprungsbeleg.",
     "Das Alter allein macht ein Dokument nicht wertlos."
    ]
   ],
   [
    "Die Beschriftung",
    "Die Herkunft vor 1950 ist unbekannt. Die Ausstellung soll trotzdem verständlich bleiben.",
    "Welche Beschriftung ist angemessen?",
    [
     "Unbekannte Herkunft als erwiesene Fälschung bezeichnen.",
     "Das fehlende Wissen verschweigen.",
     "Seit 1950 dokumentiert; frühere Herkunft ungeklärt."
    ],
    2,
    [
     "Fehlende Provenienz ist kein automatischer Fälschungsnachweis.",
     "Das würde die Beleglage unzutreffend darstellen.",
     "Die Beschriftung trennt dokumentiertes Wissen von einer offenen Frage."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Bei einem anderen Exponat nennt ein Händler 1870 als Entstehungsjahr, ohne Unterlagen vorzulegen.",
    "Wie gehst du mit dieser Angabe in der Ausstellung um?",
    [
     "Als Händlerangabe kennzeichnen und weitere Belege suchen.",
     "Als gesicherte Datierung übernehmen.",
     "Automatisch eine Datierung auf 1950 setzen."
    ],
    0,
    [
     "Die Quelle bleibt nachvollziehbar und die Unsicherheit sichtbar.",
     "Eine unbestätigte Angabe ist noch keine gesicherte Datierung.",
     "Eine andere willkürliche Jahreszahl verbessert die Beleglage nicht."
    ]
   ]
  ]
 },
 {
  "id": "chart-detective",
  "icon": "📊",
  "field": "Statistik · Datenkompetenz",
  "title": "Das Diagramm-Detektivbüro",
  "goal": "Bezugsgrößen, Diagrammskalen und voreilige Schlüsse prüfen.",
  "stages": [
   [
    "Der Vergleich",
    "Ein Schulprojekt zählt 20 Teilnehmende im Kurs A mit 40 Plätzen und 30 im Kurs B mit 100 Plätzen.",
    "Welcher Kurs hat den höheren Teilnahmeanteil?",
    [
     "Kurs A mit 50 Prozent.",
     "Kurs B mit 30 Prozent.",
     "Beide haben 25 Prozent."
    ],
    0,
    [
     "20 von 40 sind 50 Prozent; 30 von 100 sind 30 Prozent.",
     "Die absolute Zahl ist größer, aber der Anteil ist kleiner.",
     "Die beiden unterschiedlichen Bezugsgrößen ergeben verschiedene Anteile."
    ]
   ],
   [
    "Das Balkendiagramm",
    "Zwei Werte betragen 98 und 100. Ein Balkendiagramm beginnt bei 97.",
    "Welches Problem entsteht?",
    [
     "Beide Werte werden mathematisch gleich.",
     "Der sichtbare Längenvergleich übertreibt den Wertunterschied.",
     "Die Werte sind wegen der Achse automatisch falsch gemessen."
    ],
    1,
    [
     "Die Werte bleiben unterschiedlich, auch wenn die Achse verändert wird.",
     "Balkenlängen von eins und drei suggerieren ein Verhältnis, das für 98 und 100 nicht gilt.",
     "Eine ungeeignete Visualisierung ändert nicht automatisch die Messdaten."
    ]
   ],
   [
    "Die Erklärung",
    "In einer Beobachtung lernen Personen mit mehr Lernzeit im Mittel bessere Ergebnisse. Die Gruppen wurden nicht zufällig zugeteilt.",
    "Was folgt aus den Daten allein?",
    [
     "Mehr Lernzeit verursacht in jedem Fall bessere Ergebnisse.",
     "Alle anderen Einflussgrößen wurden ausgeschlossen.",
     "Es besteht ein beobachteter Zusammenhang; Kausalität ist noch offen."
    ],
    2,
    [
     "Vorwissen und andere Faktoren können den Zusammenhang beeinflussen.",
     "Ohne weitere Untersuchungen lassen sich Alternativerklärungen nicht ausschließen.",
     "Die Formulierung unterscheidet beobachtete Assoziation von einer kausalen Erklärung."
    ]
   ],
   [
    "Abschluss · Transfer",
    "In zwei Bibliotheken steigen Ausleihen von 100 auf 120 und von 400 auf 440.",
    "Welche Bibliothek hat relativ den größeren Zuwachs?",
    [
     "Die zweite, weil 40 größer als 20 ist.",
     "Die erste, weil 20 Prozent größer als 10 Prozent sind.",
     "Beide haben denselben prozentualen Zuwachs."
    ],
    1,
    [
     "Das verwechselt absoluten Zuwachs mit relativer Veränderung.",
     "20 geteilt durch 100 und 40 geteilt durch 400 ergeben 20 und 10 Prozent.",
     "Für den relativen Vergleich müssen die jeweiligen Ausgangswerte berücksichtigt werden."
    ]
   ]
  ]
 },
 {
  "id": "project-studio",
  "icon": "🗂️",
  "field": "Projektmanagement · Planung",
  "title": "Eine Ausstellung entsteht",
  "goal": "Abhängigkeiten, parallele Arbeit und überprüfbare Risiken erkennen.",
  "stages": [
   [
    "Die Aufgaben",
    "Texte dauern drei Tage, Bilder zwei Tage. Beides kann unabhängig beginnen; das Layout dauert danach einen Tag.",
    "Was ist die frühestmögliche Gesamtdauer?",
    [
     "Sechs Tage.",
     "Vier Tage.",
     "Zwei Tage."
    ],
    1,
    [
     "Das addiert Aufgaben, die parallel laufen können.",
     "Der längere parallele Weg dauert drei Tage, anschließend kommt ein Layouttag hinzu.",
     "Das Layout muss auf beide Vorarbeiten warten."
    ]
   ],
   [
    "Der Engpass",
    "Die Texte brauchen einen Tag länger. Alle übrigen Dauern und Abhängigkeiten bleiben gleich.",
    "Wie verschiebt sich der frühestmögliche Abschluss?",
    [
     "Gar nicht.",
     "Um drei Tage.",
     "Um einen Tag."
    ],
    2,
    [
     "Texte liegen auf dem längsten abhängigen Weg und besitzen hier keinen Puffer.",
     "Die Verzögerung beträgt einen Tag, nicht die ursprüngliche Textdauer.",
     "Der Textweg wächst von drei auf vier Tage und verschiebt den Abschluss entsprechend."
    ]
   ],
   [
    "Das Risiko",
    "Die Bilddateien könnten verspätet eintreffen. Das Team möchte rechtzeitig reagieren.",
    "Welcher Eintrag ist am hilfreichsten?",
    [
     "Bilder fehlen eventuell; Status zwei Tage vor Übergabe prüfen, zuständige Person benennen.",
     "Alles wird bestimmt rechtzeitig fertig.",
     "Risiko ohne Verantwortlichkeit oder Prüftermin notieren."
    ],
    0,
    [
     "Ein konkreter Auslöser, Prüftermin und eine Verantwortung ermöglichen gezieltes Handeln.",
     "Optimismus allein macht eine Verzögerung nicht überprüfbar.",
     "Ohne Zuständigkeit und Prüftermin kann das Risiko unbemerkt bleiben."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein anderes Projekt hat zwei unabhängige Wege von zwei und fünf Tagen, danach folgt ein gemeinsamer Abschlusstag.",
    "Wie viel Puffer hat der kürzere Weg im vereinfachten Plan?",
    [
     "Einen Tag.",
     "Drei Tage.",
     "Fünf Tage."
    ],
    1,
    [
     "Der Abschlusstag ist für beide Wege gleich und bestimmt nicht den Unterschied.",
     "Der kurze Weg kann sich um fünf minus zwei Tage verzögern, bevor er den Abschluss verschiebt.",
     "Fünf Tage sind die Dauer des längeren Weges, nicht der Puffer."
    ]
   ]
  ]
 },
 {
  "id": "logic-archive",
  "icon": "🧩",
  "field": "Logik · Argumentation",
  "title": "Das Archiv der Schlussfolgerungen",
  "goal": "Notwendige Bedingungen, gültige Schlüsse und Gegenmodelle unterscheiden.",
  "stages": [
   [
    "Der Archivcode",
    "Für jedes freigegebene Dokument gilt: Es besitzt eine Kennnummer. Ein Dokument besitzt eine Kennnummer.",
    "Welche Aussage ist zwingend?",
    [
     "Das Dokument ist freigegeben.",
     "Das Dokument ist gesperrt.",
     "Aus der Kennnummer allein folgt die Freigabe nicht."
    ],
    2,
    [
     "Eine Kennnummer kann auch bei nicht freigegebenen Dokumenten vorhanden sein.",
     "Die Regel erlaubt keinen Schluss auf eine Sperre.",
     "Die Kennnummer ist in der Regel notwendig, aber nicht als hinreichend festgelegt."
    ]
   ],
   [
    "Die fehlende Nummer",
    "Dieselbe Regel gilt. Ein Dokument besitzt keine Kennnummer.",
    "Was folgt logisch?",
    [
     "Es ist nicht freigegeben.",
     "Es ist freigegeben.",
     "Die Regel sagt nichts darüber."
    ],
    0,
    [
     "Wenn Freigabe eine Nummer voraussetzt, schließt die fehlende Nummer Freigabe aus.",
     "Das widerspricht der angegebenen notwendigen Bedingung.",
     "Die Kontraposition der Regel erlaubt gerade diesen Schluss."
    ]
   ],
   [
    "Ein Gegenmodell",
    "Jemand behauptet: Alle freigegebenen Dokumente haben eine Nummer, also sind alle nummerierten Dokumente freigegeben.",
    "Welche Beobachtung widerlegt diese Schlussform?",
    [
     "Ein freigegebenes Dokument mit Nummer.",
     "Ein nicht freigegebenes Dokument mit Nummer, während alle freigegebenen eine Nummer haben.",
     "Ein Dokument ohne Nummer, über dessen Freigabe nichts bekannt ist."
    ],
    1,
    [
     "Das ist mit beiden Behauptungen vereinbar und widerlegt die Umkehrung nicht.",
     "Die ursprüngliche Regel bleibt wahr, während ihre Umkehrung falsch ist.",
     "Ohne Freigabestatus liefert die Beobachtung kein passendes Gegenmodell."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Wenn eine Zahl durch vier teilbar ist, ist sie gerade. Die Zahl 14 ist gerade.",
    "Welche Schlussfolgerung ist korrekt?",
    [
     "14 ist durch vier teilbar.",
     "Jede gerade Zahl ist durch vier teilbar.",
     "Geradheit allein reicht nicht aus, um Teilbarkeit durch vier zu folgern."
    ],
    2,
    [
     "Vier passt nicht ganzzahlig in 14; die Regel ist nicht umkehrbar.",
     "14 ist ein Gegenbeispiel zur behaupteten allgemeinen Umkehrung.",
     "Die notwendige Bedingung Geradheit ist nicht automatisch hinreichend."
    ]
   ]
  ]
 },
 {
  "id": "map-library",
  "icon": "🗺️",
  "field": "Geoinformatik · Daten",
  "title": "Die Bibliothekskarte",
  "goal": "Räumliche Zuordnung und Erreichbarkeit unterscheiden.",
  "stages": [
   [
    "Daten verbinden",
    "Bibliotheken liegen als Punkte vor, Stadtteile als Flächen.",
    "Welche Beziehung verknüpft die Datensätze fachlich?",
    [
     "Alphabetische Reihenfolge",
     "Lage der Punkte in den Flächen",
     "Zeilennummern"
    ],
    1,
    [
     "Namen geben keine notwendige Lagebeziehung an.",
     "Die räumliche Verknüpfung nutzt die Lage der Einrichtungen.",
     "Unabhängige Tabellen müssen nicht dieselbe Reihenfolge besitzen."
    ]
   ],
   [
    "Grenzfälle",
    "Ein Punkt liegt genau auf einer gemeinsamen Stadtteilgrenze.",
    "Was muss vor der Zählung festgelegt werden?",
    [
     "Eine dokumentierte Zuordnungsregel",
     "Immer doppelt zählen",
     "Immer löschen"
    ],
    0,
    [
     "Eine klare Regel verhindert willkürliche Zuordnung.",
     "Doppelte Zählung kann die Gesamtsumme verfälschen.",
     "Grenzlage bedeutet nicht, dass die Einrichtung fehlt."
    ]
   ],
   [
    "Bezugsgrößen",
    "A hat vier Bibliotheken für 10.000 Menschen, B sechs für 30.000.",
    "Wo ist die Rate je 10.000 Einwohner größer?",
    [
     "B mit sechs",
     "Beide mit vier",
     "A mit vier gegenüber zwei"
    ],
    2,
    [
     "Sechs ist die absolute Anzahl, nicht die Rate.",
     "In B ergibt sechs geteilt durch drei den Wert zwei.",
     "Die Rate berücksichtigt die unterschiedliche Einwohnerzahl."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine Karte soll zeigen, ob Einwohner ihre Bibliothek gut erreichen.",
    "Welche Zusatzdaten sind am hilfreichsten?",
    [
     "Fußwege und Wohnorte",
     "Dateinamen der Karten",
     "Farben der Stadtteilgrenzen"
    ],
    0,
    [
     "Erreichbarkeit hängt von Wegen und räumlicher Bevölkerungsverteilung ab.",
     "Dateinamen liefern keine Information zu den Wegen.",
     "Grenzfarben verändern die Darstellung, nicht den Zugang."
    ]
   ]
  ]
 },
 {
  "id": "sound-studio",
  "icon": "🎼",
  "field": "Musik · Akustik",
  "title": "Das Klangstudio",
  "goal": "Frequenz, Amplitude und Klangfarbe auseinanderhalten.",
  "stages": [
   [
    "Schwingung",
    "Ein Signal wiederholt sich 440-mal pro Sekunde.",
    "Welche Frequenz hat es?",
    [
     "220 Hz",
     "440 Hz",
     "880 Hz"
    ],
    1,
    [
     "220 Hz bedeutet 220 Perioden pro Sekunde.",
     "Hertz gibt die Zahl der Perioden pro Sekunde an.",
     "880 Hz wären doppelt so viele Perioden."
    ]
   ],
   [
    "Amplitude",
    "Zwei Sinustöne haben dieselbe Frequenz, aber der zweite eine größere Amplitude.",
    "Welche Eigenschaft ändert sich?",
    [
     "Periodendauer halbiert sich",
     "Tonhöhe steigt eine Oktave",
     "Auslenkung steigt, Frequenz bleibt gleich"
    ],
    2,
    [
     "Die Periodendauer ist der Kehrwert der Frequenz.",
     "Eine Oktave würde doppelte Frequenz erfordern.",
     "Amplitude und Frequenz sind unabhängige Schwingungseigenschaften."
    ]
   ],
   [
    "Intervall",
    "Ein Ton steigt von 330 auf 660 Hz.",
    "Welches Intervall entspricht diesem Verhältnis?",
    [
     "Oktave",
     "Reine Quinte",
     "Halbton"
    ],
    0,
    [
     "Das Verhältnis zwei zu eins kennzeichnet eine Oktave.",
     "Eine reine Quinte besitzt das Verhältnis drei zu zwei.",
     "Ein Halbton hat ein wesentlich kleineres Frequenzverhältnis."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Zwei Instrumente spielen dieselbe Tonhöhe, klingen aber unterschiedlich.",
    "Was kann den Unterschied erklären?",
    [
     "Grundfrequenzen müssen verschieden sein",
     "Obertöne und zeitliche Klangentwicklung",
     "Tonhöhe bestimmt alle Klangeigenschaften"
    ],
    1,
    [
     "Unterschiedliche Klangfarben können dieselbe Tonhöhe besitzen.",
     "Spektrum und zeitlicher Verlauf tragen zur Klangfarbe bei.",
     "Tonhöhe ist nur eine Dimension der Klangwahrnehmung."
    ]
   ]
  ]
 },
 {
  "id": "debug-library",
  "icon": "💻",
  "field": "Informatik · Testen",
  "title": "Der verschwundene Suchtreffer",
  "goal": "Fehler reproduzieren und Regressionstests entwerfen.",
  "stages": [
   [
    "Fehlerbericht",
    "Eine Suche findet Haus, aber nicht haus.",
    "Welcher erste Schritt grenzt das Problem ein?",
    [
     "Alles neu schreiben",
     "Beide Eingaben mit gleichen Daten reproduzieren",
     "Bericht löschen"
    ],
    1,
    [
     "Ein lokaler Fehler rechtfertigt keinen vollständigen Neubau.",
     "Der kontrollierte Vergleich isoliert die unterschiedliche Schreibweise.",
     "Eine funktionierende Variante widerlegt den Fehler nicht."
    ]
   ],
   [
    "Ursache",
    "Die Suche soll Groß- und Kleinschreibung ignorieren, vergleicht aber exakt.",
    "Welche Änderung passt?",
    [
     "Nur Suchbegriff normalisieren",
     "Index löschen",
     "Suchbegriff und Vergleichstext gleich normalisieren"
    ],
    2,
    [
     "Einseitige Normalisierung kann weiterhin unterschiedliche Werte erzeugen.",
     "Ohne Daten kann die Suche nicht funktionieren.",
     "Beide Seiten brauchen dieselbe Vergleichsregel."
    ]
   ],
   [
    "Testfall",
    "Nun sollen Haus, haus und ein nicht vorhandener Begriff geprüft werden.",
    "Welches Ergebnis ist zu erwarten?",
    [
     "Beide Schreibweisen treffen, fremder Begriff nicht",
     "Alles trifft",
     "Nur Haus trifft"
    ],
    0,
    [
     "Positive und negative Fälle prüfen Korrektur und Abgrenzung.",
     "Beliebige Treffer würden falsche Ergebnisse verdecken.",
     "Das widerspricht der gewünschten Schreibweisenunabhängigkeit."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Später sollen Akzente bei der Suche berücksichtigt werden.",
    "Wie schützt du bestehende Funktionen?",
    [
     "Alle alten Tests löschen",
     "Alte Tests erhalten und neue Sprachfälle ergänzen",
     "Nur das Aussehen prüfen"
    ],
    1,
    [
     "Vorher funktionierende Fälle könnten unbemerkt ausfallen.",
     "Regressionstests schützen bestehendes Verhalten; neue Fälle prüfen die Erweiterung.",
     "Die Darstellung allein prüft keine Suchlogik."
    ]
   ]
  ]
 },
 {
  "id": "policy-workshop",
  "icon": "🏫",
  "field": "Politik · Evaluation",
  "title": "Die offene Schulbibliothek",
  "goal": "Leistungen und Wirkungen eines fiktiven Programms unterscheiden.",
  "stages": [
   [
    "Ziel",
    "Eine Schule erweitert die Öffnungszeiten, um Lernmaterial besser zugänglich zu machen.",
    "Was beschreibt unmittelbar eine angebotene Leistung?",
    [
     "Zusätzliche Öffnungsstunden",
     "Spätere Lernkompetenz",
     "Ursprüngliche Zahl der Klassen"
    ],
    0,
    [
     "Öffnungsstunden sind eine unmittelbar bereitgestellte Leistung.",
     "Kompetenzentwicklung wäre eine mögliche Wirkung.",
     "Die Klassenzahl ist eine Rahmenbedingung."
    ]
   ],
   [
    "Nutzung",
    "Die Besucherzahl steigt, Lernfortschritte wurden nicht erfasst.",
    "Welche Aussage ist belegt?",
    [
     "Alle haben bessere Noten",
     "Nutzung steigt; Lernwirkung bleibt unklar",
     "Keine Wirkung möglich"
    ],
    1,
    [
     "Dafür fehlen Messungen zur Lernentwicklung.",
     "Die Daten zeigen Nutzung, nicht automatisch Lernerfolg.",
     "Nicht gemessene Wirkungen sind weder belegt noch widerlegt."
    ]
   ],
   [
    "Zugang",
    "Ein Teil der Schüler kann die neuen Zeiten wegen Busverbindungen nicht nutzen.",
    "Welche Auswertung macht die Hürde sichtbar?",
    [
     "Nur die Gesamtsumme veröffentlichen",
     "Nichtbesucher als uninteressiert einstufen",
     "Zugangsbedingungen verschiedener Gruppen prüfen"
    ],
    2,
    [
     "Gesamtsummen können Unterschiede verdecken.",
     "Äußere Hindernisse können die Nutzung begrenzen.",
     "Die Auswertung prüft, für wen das Angebot erreichbar ist."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein anderer Standort meldet bessere Lernresultate, hatte aber gleichzeitig zusätzliche Nachhilfe.",
    "Was ist bei der Bewertung wichtig?",
    [
     "Nachhilfe als möglichen Einfluss berücksichtigen",
     "Alles den Öffnungszeiten zurechnen",
     "Messungen ignorieren"
    ],
    0,
    [
     "Gleichzeitige Änderungen erschweren eine eindeutige kausale Zuordnung.",
     "Die Daten trennen die beiden Einflüsse nicht automatisch.",
     "Die Messungen sind informativ, auch wenn ihre Interpretation begrenzt ist."
    ]
   ]
  ]
 },
 {
  "id": "fraction-kitchen",
  "icon": "🥣",
  "field": "Mathematik · Alltagskompetenz",
  "title": "Das Rezeptlabor",
  "goal": "Verhältnisse und Einheiten in fiktiven Rezeptmengen anwenden.",
  "stages": [
   [
    "Verhältnis",
    "Ein Rezeptmodell enthält 300 g Mehl für sechs Portionen.",
    "Wie viel Mehl entspricht drei Portionen?",
    [
     "100 g",
     "150 g",
     "200 g"
    ],
    1,
    [
     "100 g sind ein Drittel der Ausgangsmenge.",
     "Drei ist die Hälfte von sechs; entsprechend halbiert sich die Menge.",
     "200 g entsprechen zwei Dritteln der Ausgangsmenge."
    ]
   ],
   [
    "Skalierung",
    "Das Verhältnis Wasser zu Mehl ist 180:300.",
    "Wie viel Wasser entspricht 500 g Mehl?",
    [
     "180 g",
     "320 g",
     "300 g"
    ],
    2,
    [
     "180 g gehört zur ursprünglichen Mehlmenge.",
     "320 g entsprechen einem anderen Verhältnis.",
     "180 geteilt durch 300 mal 500 ergibt 300."
    ]
   ],
   [
    "Einheiten",
    "Eine weitere Zutat ist mit 0,25 kg angegeben.",
    "Wie viele Gramm sind das?",
    [
     "250 g",
     "25 g",
     "2.500 g"
    ],
    0,
    [
     "Ein Viertel von tausend Gramm sind 250 Gramm.",
     "25 g entsprechen 0,025 kg.",
     "2.500 g entsprechen 2,5 kg."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Das Rezept wird verdoppelt, die Schüssel bleibt gleich groß.",
    "Welche Aussage unterscheidet Rechnung und Praxis?",
    [
     "Schüsselvolumen verdoppelt sich",
     "Mengen skalieren proportional; Gefäßkapazität gesondert prüfen",
     "Alle Randbedingungen skalieren linear"
    ],
    1,
    [
     "Das Gefäß behält sein Volumen.",
     "Die Mengenrechnung garantiert keine passende Gefäßgröße.",
     "Nicht jede praktische Eigenschaft wächst proportional."
    ]
   ]
  ]
 },
 {
  "id": "electricity-audit",
  "icon": "💡",
  "field": "Physik · Energie",
  "title": "Die Stromrechnung entschlüsseln",
  "goal": "Leistung und Energie in einem fiktiven Verbrauchsmodell unterscheiden.",
  "stages": [
   [
    "Gerätevergleich",
    "Zwei Geräte mit 60 W und 120 W laufen gleich lange.",
    "Welches der beiden Geräte verbraucht mehr Energie?",
    [
     "60 W",
     "120 W",
     "Beide gleich"
    ],
    1,
    [
     "Geringere Leistung bedeutet bei gleicher Dauer weniger Energie.",
     "Energie ist Leistung mal Zeit; 120 W sind doppelt so viel.",
     "Die unterschiedlichen Leistungen führen zu verschiedenen Energiemengen."
    ]
   ],
   [
    "Verbrauch",
    "Eine Lampe hat 20 W Leistung und leuchtet fünf Stunden.",
    "Wie viele Wattstunden benötigt die Lampe?",
    [
     "100 Wh",
     "4 Wh",
     "25 Wh"
    ],
    0,
    [
     "20 W mal fünf Stunden ergeben 100 Wh.",
     "Division durch Zeit ergibt keine Energiemenge.",
     "Leistung und Zeit können nicht addiert werden."
    ]
   ],
   [
    "Zwei Programme",
    "Gerät A: 100 W für zwei Stunden; Gerät B: 250 W für eine halbe Stunde.",
    "Welches Programm benötigt die größere Energiemenge?",
    [
     "B",
     "Beide gleich",
     "A"
    ],
    2,
    [
     "B braucht 125 Wh, A dagegen 200 Wh.",
     "125 Wh und 200 Wh sind verschieden.",
     "A benötigt 200 Wh, B benötigt 125 Wh."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein fiktiver Tarif kostet 0,30 € pro kWh. Ein Gerät benötigt 2 kWh.",
    "Wie hoch sind seine reinen Energiekosten?",
    [
     "0,60 €",
     "6 €",
     "0,15 €"
    ],
    0,
    [
     "2 kWh mal 0,30 Euro pro kWh ergeben 0,60 Euro.",
     "Sechs Euro wären bei einem zehnmal höheren Preis richtig.",
     "Der Preis pro Energieeinheit wird mit der Menge multipliziert."
    ]
   ]
  ]
 },
 {
  "id": "translation-editor",
  "icon": "🌐",
  "field": "Sprachwissenschaft · Übersetzung",
  "title": "Die Redaktion der Bedeutungen",
  "goal": "Mehrdeutigkeit erkennen und passende Übersetzungen begründen.",
  "stages": [
   [
    "Flussufer",
    "I sat on the bank and watched the river.",
    "Welche Bedeutung von bank passt zum Flusskontext?",
    [
     "Geldinstitut",
     "Ufer",
     "Bankkonto"
    ],
    1,
    [
     "Der Flusskontext spricht gegen die finanzielle Bedeutung.",
     "Die Person sitzt am Flussufer; der Satz löst die Mehrdeutigkeit.",
     "Ein Konto ist kein Ort, an dem die Person sitzt."
    ]
   ],
   [
    "Fehlender Satz",
    "Ein Zettel enthält nur das Wort light.",
    "Wie löst du die Mehrdeutigkeit von light zuverlässig?",
    [
     "Immer Licht wählen",
     "Immer leicht wählen",
     "Satz oder Situation erfragen"
    ],
    2,
    [
     "Licht ist möglich, aber nicht die einzige Bedeutung.",
     "Leicht ist möglich, ohne Kontext jedoch nicht sicher.",
     "Der Satz kann Wortart und Bedeutung präzisieren."
    ]
   ],
   [
    "Bitte",
    "In einer E-Mail steht Could you send me the file?",
    "Welche Übertragung erhält die höfliche Bitte?",
    [
     "Könntest du mir die Datei schicken?",
     "Du kannst eine Datei schicken.",
     "Du hast die Datei geschickt."
    ],
    0,
    [
     "Diese Formulierung erhält die höfliche Bitte.",
     "Eine Aussage über Fähigkeit ist keine gleichwertige Bitte.",
     "Die Vergangenheitsform ändert die Bedeutung."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine einfache Aufgabe wird als a piece of cake beschrieben.",
    "Welche deutsche Übersetzung erhält die Bedeutung dieser Redewendung?",
    [
     "Ein Stück Kuchen",
     "Ganz einfach",
     "Eine Mahlzeit"
    ],
    1,
    [
     "Die wörtliche Übersetzung verfehlt hier die Redewendung.",
     "Die englische Redewendung bezeichnet etwas sehr Einfaches.",
     "Im gegebenen Kontext wird keine Mahlzeit beschrieben."
    ]
   ]
  ]
 },
 {
  "id": "design-studio-accessible",
  "icon": "🎨",
  "field": "Gestaltung · Barrierefreiheit",
  "title": "Das Plakat für alle",
  "goal": "Lesbarkeit, Hierarchie und redundante visuelle Hinweise prüfen.",
  "stages": [
   [
    "Entwurf",
    "Ort, Datum und Titel eines Plakats sind gleich groß.",
    "Wie verbesserst du die Informationshierarchie des Plakats?",
    [
     "Zufällig platzieren",
     "Titel hervorheben und Angaben gruppieren",
     "Alles kleiner schreiben"
    ],
    1,
    [
     "Zufällige Anordnung erschwert das Auffinden.",
     "Eine klare Hierarchie lenkt den Blick, Gruppierung erleichtert das Lesen.",
     "Kleinere Schrift löst das Hierarchieproblem nicht."
    ]
   ],
   [
    "Wegweiser",
    "Zwei Symbole unterscheiden sich ausschließlich durch Rot und Grün.",
    "Welche zusätzliche Kennzeichnung hilft unabhängig von Farbwahrnehmung?",
    [
     "Beschriftungen und unterschiedliche Symbole",
     "Ähnliche Farben",
     "Beschriftungen entfernen"
    ],
    0,
    [
     "Redundante Signale ermöglichen die Unterscheidung auch ohne Farben.",
     "Weitere ähnliche Farben lösen das Problem nicht.",
     "Beschriftungen tragen zur eindeutigen Interpretation bei."
    ]
   ],
   [
    "Mobilansicht",
    "Auf einem Smartphone überlagert ein langer Titel das Datum.",
    "Welche gezielte Layoutprüfung ist hier sinnvoll?",
    [
     "Nur Desktopansicht",
     "Nur Wortzahl",
     "Flexible Umbrüche in schmalen Ansichten"
    ],
    2,
    [
     "Der Fehler tritt gerade in der schmalen Ansicht auf.",
     "Wortzahl allein sagt nichts über das tatsächliche Layout.",
     "Flexible Darstellung und gezielte Tests decken den Fehler auf."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Quiz markiert richtige Antworten nur mit grünem Rahmen.",
    "Wie wird das Quizfeedback auch ohne Farbsignal verständlich?",
    [
     "Rahmen dünner machen",
     "Text Richtig und Symbol ergänzen",
     "Nur Hintergrund wechseln"
    ],
    1,
    [
     "Die Information bleibt weiterhin von Farbe abhängig.",
     "Text und Symbol vermitteln die Bedeutung unabhängig von Farbe.",
     "Ein anderer Hintergrund kann ebenfalls nur Farbinformation sein."
    ]
   ]
  ]
 },
 {
  "id": "water-lab",
  "icon": "💧",
  "field": "Chemie · Stofftrennung",
  "title": "Das Wasserproben-Labor",
  "goal": "Stofftrennung ausschließlich anhand sicherer Papiermodelle erklären.",
  "stages": [
   [
    "Modellgemisch",
    "Auf Papier sind Wasser, ungelöster Sand und gelöstes Salz dargestellt.",
    "Welches Verfahren trennt im Papiermodell den ungelösten Sand ab?",
    [
     "Filtration",
     "Magnettrennung",
     "Farbumschlag"
    ],
    0,
    [
     "Ein geeigneter Filter hält die Sandkörner zurück.",
     "Sand ist in diesem Modell nicht magnetisch.",
     "Ein Farbumschlag trennt keine Sandkörner ab."
    ]
   ],
   [
    "Gelöstes Salz",
    "Nach der modellierten Filtration bleibt Salz gelöst.",
    "Warum passiert das gelöste Salz einen gewöhnlichen Filter?",
    [
     "Es verschwindet",
     "Gelöste Teilchen gelangen mit der Flüssigkeit hindurch",
     "Der Filter zerstört das Salz"
    ],
    1,
    [
     "Gelöstes Salz bleibt Bestandteil der Lösung.",
     "Gewöhnliche Filter trennen größere ungelöste Teilchen, nicht gelöste Ionen.",
     "Es findet keine solche chemische Zerstörung statt."
    ]
   ],
   [
    "Massenverhältnis",
    "Modell A enthält 5 g Salz und 100 g Wasser; Modell B 10 g Salz und 100 g Wasser.",
    "Welche Modelllösung enthält relativ zum Wasser mehr Salz?",
    [
     "A",
     "Beide gleich",
     "B"
    ],
    2,
    [
     "Fünf Gramm sind bei gleicher Wassermenge weniger als zehn.",
     "Die Massenverhältnisse unterscheiden sich.",
     "Gleiche Wassermenge und mehr Salz bedeuten höheren Salzanteil."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Bild zeigt klares Wasser unbekannter Zusammensetzung nach Filtration.",
    "Was belegt die sichtbare Klarheit über die Trinkbarkeit?",
    [
     "Sichere Trinkbarkeit",
     "Keinen ausreichenden Nachweis",
     "Vollständige Entfernung gelöster Stoffe"
    ],
    1,
    [
     "Viele gelöste Stoffe oder Mikroorganismen sind nicht sichtbar.",
     "Klarheit allein ist kein ausreichender Nachweis der Trinkbarkeit.",
     "Gewöhnliche Filtration entfernt nicht zwingend gelöste Stoffe."
    ]
   ]
  ]
 },
 {
  "id": "budget-cooperative",
  "icon": "📊",
  "field": "Mathematik · Wirtschaft",
  "title": "Der Budgetrat der Bibliothek",
  "goal": "Fixe und variable Kosten in einem fiktiven Budget vergleichen.",
  "stages": [
   [
    "Kostenmodell",
    "Eine Veranstaltung kostet 30 € Raumpauschale plus 5 € Material je Person.",
    "Welcher Term beschreibt die Veranstaltungskosten für n Personen?",
    [
     "30 + 5n",
     "35n",
     "120 − 30n"
    ],
    0,
    [
     "Die Raumpauschale fällt einmal an, Material pro Person.",
     "Dieser Term würde die Pauschale pro Person berechnen.",
     "Dieser Term beschreibt nicht die angegebenen Kosten."
    ]
   ],
   [
    "Budgetgrenze",
    "Für die Veranstaltung stehen 120 € zur Verfügung.",
    "Wie viele Personen sind mit diesem Kostenmodell maximal finanzierbar?",
    [
     "24",
     "18",
     "30"
    ],
    1,
    [
     "24 Personen kosten allein 120 €, ohne Pauschale.",
     "Nach 30 € bleiben 90 €; geteilt durch fünf ergibt 18.",
     "30 Personen überschreiten die Budgetgrenze."
    ]
   ],
   [
    "Angebote",
    "A kostet 20 € plus 4 € je Person; B kostet 50 € pauschal. Zehn Personen kommen.",
    "Welches Angebot kostet bei zehn Personen weniger?",
    [
     "A",
     "Beide gleich",
     "B"
    ],
    2,
    [
     "A kostet 60 €, also mehr als B.",
     "60 Euro und 50 Euro sind nicht gleich.",
     "B kostet 50 €, A dagegen 60 €."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Dieselben Angebote gelten nun für fünf Personen.",
    "Welches Angebot ist bei fünf Personen günstiger?",
    [
     "A",
     "B",
     "Nicht vergleichbar"
    ],
    0,
    [
     "A kostet 40 €, B 50 €; die Menge verändert den Vergleich.",
     "Bei fünf Personen ist B teurer.",
     "Die Kostenangaben erlauben einen reinen Preisvergleich."
    ]
   ]
  ]
 },
 {
  "id": "historian-desk",
  "icon": "🗞️",
  "field": "Geschichte · Quellenkritik",
  "title": "Die Redaktion der Vergangenheit",
  "goal": "Beleg, Interpretation und Repräsentativität an fiktiven Quellen unterscheiden.",
  "stages": [
   [
    "Briefe",
    "Ein fiktiver Brief lobt eine Stadtfeier, ein anderer kritisiert den Lärm.",
    "Was belegen diese beiden Briefe über die Wahrnehmung der Feier?",
    [
     "Alle Einwohner waren begeistert",
     "Mindestens zwei unterschiedliche dokumentierte Perspektiven",
     "Die Feier fand sicher nie statt"
    ],
    1,
    [
     "Zwei Briefe belegen nicht die Meinung aller Einwohner.",
     "Die Dokumente belegen unterschiedliche Perspektiven ihrer Verfasser.",
     "Widersprüchliche Bewertungen beweisen nicht den Ausfall der Feier."
    ]
   ],
   [
    "Zeitabstand",
    "Ein Bericht entstand am Tag der Feier, einer vierzig Jahre später.",
    "Wie vergleichst du den zeitnahen Bericht und die spätere Erinnerung?",
    [
     "Entstehungssituation beider prüfen",
     "Spätere Quelle immer verwerfen",
     "Ältere Quelle immer für wahr halten"
    ],
    0,
    [
     "Beide Quellen haben unterschiedliche Stärken und mögliche Verzerrungen.",
     "Spätere Erinnerungen können nützlich sein, benötigen aber Kontext.",
     "Auch zeitnahe Berichte können einseitig oder fehlerhaft sein."
    ]
   ],
   [
    "Gegenprobe",
    "Ein Brief behauptet, die ganze Stadt habe teilgenommen.",
    "Welche Belege könnten die behauptete breite Teilnahme besser überprüfen?",
    [
     "Unbelegte Wiederholung",
     "Erfundene Zahl",
     "Unabhängige zeitgenössische Aufzeichnungen"
    ],
    2,
    [
     "Eine unbelegte Wiederholung ist kein unabhängiger Nachweis.",
     "Erfundene Zahlen sind keine historischen Belege.",
     "Unabhängige Quellen können die Aussage stützen, einschränken oder widerlegen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Die Teilnehmerzahl bleibt nach der Recherche unbekannt.",
    "Welche Formulierung trennt Quellenbehauptung und gesichertes Wissen?",
    [
     "Alle waren dort",
     "Ein Brief behauptet breite Teilnahme; die genaue Zahl ist unbelegt",
     "Die Zahl war null"
    ],
    1,
    [
     "Eine Quellenbehauptung ist nicht automatisch eine Tatsache.",
     "Die Formulierung trennt belegten Quelleninhalt von der offenen Sachfrage.",
     "Unbekannt bedeutet nicht null."
    ]
   ]
  ]
 },
 {
  "id": "data-quality-lab",
  "icon": "🔍",
  "field": "Informatik · Datenqualität",
  "title": "Die rätselhafte Umfrage",
  "goal": "Fehlende Werte, unplausible Eingaben und Stichproben beurteilen.",
  "stages": [
   [
    "Leerer Wert",
    "Eine fiktive Umfrage erfasst Lesezeiten in Minuten. Ein Eintrag ist leer.",
    "Wie kennzeichnest du den leeren Eintrag der Lesezeit?",
    [
     "Als gemessene Null",
     "Als fehlenden Wert",
     "Als größte Zahl"
    ],
    1,
    [
     "Ein fehlender Wert ist nicht dasselbe wie eine gemessene Null.",
     "Die Kennzeichnung trennt Unbekanntes von erhobenen Daten.",
     "Der größte Wert wäre eine willkürliche Ergänzung."
    ]
   ],
   [
    "Unplausibel",
    "Ein Eintrag nennt minus 30 Minuten Lesezeit am Vortag.",
    "Was machst du mit dieser negativen Zeitangabe?",
    [
     "Markieren und Erhebung prüfen",
     "Vorzeichen automatisch entfernen",
     "Ohne Prüfung übernehmen"
    ],
    0,
    [
     "Eine negative Dauer ist hier unplausibel; die Ursache bleibt zu prüfen.",
     "Die automatische Änderung könnte den tatsächlichen Fehler verschleiern.",
     "Die Bedeutung der Variablen schließt negative Dauern aus."
    ]
   ],
   [
    "Stichprobe",
    "Befragt wurde ausschließlich eine freiwillige Lese-AG.",
    "Was begrenzt Rückschlüsse der Lese-AG-Umfrage auf alle Schüler?",
    [
     "Nur die Tabellenlänge",
     "Nur die Schriftgröße",
     "Mögliche Auswahlverzerrung"
    ],
    2,
    [
     "Eine größere selektive Stichprobe behebt Auswahlverzerrung nicht automatisch.",
     "Die Schriftgröße beeinflusst die Repräsentativität nicht.",
     "Teilnehmer einer Lese-AG können sich systematisch von anderen unterscheiden."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Fünf Werte fehlen, zwanzig sind gültig.",
    "Wie berichtest du den Datenumfang der Umfrage transparent?",
    [
     "Fehlende als Null zählen und verschweigen",
     "20 gültige und fünf fehlende Werte nennen",
     "Alle 25 als vollständig gemessen bezeichnen"
    ],
    1,
    [
     "Das würde eine nicht belegte Annahme verschweigen.",
     "Die Angabe beider Zahlen macht den Umfang nachvollziehbar.",
     "Die Datenerhebung war nicht vollständig."
    ]
   ]
  ]
 },
 {
  "id": "ecosystem-garden",
  "icon": "🌱",
  "field": "Biologie · Versuchsplanung",
  "title": "Das Gartenexperiment",
  "goal": "Kontrollierte Vergleiche, Wiederholungen und alternative Erklärungen verstehen.",
  "stages": [
   [
    "Forschungsfrage",
    "Ein Modellversuch untersucht unterschiedliche Beleuchtungsdauer und Pflanzenwachstum.",
    "Welche unabhängige Variable verändert das Gartenexperiment?",
    [
     "Pflanzenart und Boden gleichzeitig",
     "Beleuchtungsdauer",
     "Alle Bedingungen zufällig"
    ],
    1,
    [
     "Mehrere gleichzeitige Änderungen erschweren die Zuordnung.",
     "Die Beleuchtungsdauer ist die untersuchte unabhängige Variable.",
     "Zufälliges Ändern aller Faktoren beantwortet die konkrete Frage nicht."
    ]
   ],
   [
    "Vergleich",
    "Die Lichtdauer unterscheidet sich; Wasser, Pflanzenart und Temperatur bleiben vergleichbar.",
    "Warum bleiben diese anderen Bedingungen im Gartenmodell vergleichbar?",
    [
     "Alternative Erklärungen verringern",
     "Ein bestimmtes Ergebnis garantieren",
     "Jede Messunsicherheit beseitigen"
    ],
    0,
    [
     "Vergleichbare Bedingungen erleichtern die Zuordnung zur untersuchten Variable.",
     "Kontrollierte Bedingungen garantieren kein gewünschtes Resultat.",
     "Messfehler können trotz kontrollierter Bedingungen auftreten."
    ]
   ],
   [
    "Wiederholung",
    "Eine Pflanze pro Gruppe liefert unterschiedliche Höhen.",
    "Warum sind mehrere Pflanzen je Gruppe aussagekräftiger?",
    [
     "Wachstum wird immer gleich",
     "Messungen entfallen",
     "Individuelle Unterschiede lassen sich besser abschätzen"
    ],
    2,
    [
     "Wiederholungen beseitigen biologische Variation nicht.",
     "Wiederholungen erfordern zusätzliche Messungen.",
     "Mehrere Beobachtungen zeigen die Streuung innerhalb einer Gruppe."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein anderes Experiment verändert gleichzeitig Lichtdauer und Wassermenge.",
    "Was lässt sich über den isolierten Lichteffekt aus diesem Vergleich sagen?",
    [
     "Licht ist zweifelsfrei die einzige Ursache",
     "Die Einflüsse lassen sich allein daraus nicht trennen",
     "Wasser hat grundsätzlich keinen Einfluss"
    ],
    1,
    [
     "Die veränderte Wassermenge ist eine alternative Erklärung.",
     "Bei gemeinsam veränderten Faktoren ist ihre Einzelwirkung nicht identifizierbar.",
     "Wasser kann das Pflanzenwachstum beeinflussen."
    ]
   ]
  ]
 },
 {
  "id": "planetarium",
  "field": "Astronomie",
  "icon": "🌙",
  "title": "Nachts im Planetarium",
  "goal": "Beleuchtung, Mondphasen und Beobachtungsperspektiven unterscheiden.",
  "stages": [
   [
    "Modell",
    "Eine Lampe beleuchtet eine Kugel im dunklen Raum.",
    "Wie viel der Kugeloberfläche wird idealisiert direkt beleuchtet?",
    [
     "Die ganze Kugel",
     "Ungefähr die Hälfte",
     "Nur der von dir sichtbare Teil"
    ],
    1,
    [
     "Die Rückseite erhält kein direktes Licht.",
     "Eine Lichtquelle beleuchtet die zugewandte Hälfte.",
     "Sichtbarkeit hängt von deiner Blickrichtung ab, Beleuchtung von der Lichtquelle."
    ]
   ],
   [
    "Perspektive",
    "Du gehst um die beleuchtete Kugel herum.",
    "Was verändert sich für dich?",
    [
     "Der sichtbare Anteil der beleuchteten Hälfte",
     "Die Leistung der Lampe",
     "Der Durchmesser der Kugel"
    ],
    0,
    [
     "Die Blickrichtung bestimmt, wie viel der hellen Hälfte sichtbar ist.",
     "Die Lampe bleibt bei diesem Modell unverändert.",
     "Die Kugel bleibt gleich groß."
    ]
   ],
   [
    "Erklärung",
    "Ein Besucher meint, jede Mondphase sei der Erdschatten.",
    "Wie korrigierst du das?",
    [
     "Der Mond erzeugt wechselnd eigenes Licht.",
     "Die Phasen entstehen durch wechselnde Beleuchtungsansicht; Erdschatten verursacht Mondfinsternisse.",
     "Die Sonne verändert täglich ihre Größe."
    ],
    1,
    [
     "Der Mond reflektiert vor allem Sonnenlicht.",
     "Mondphase und Finsternis sind unterschiedliche geometrische Situationen.",
     "Die Sonne muss ihre Größe nicht ändern."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Bei Vollmond ist die erdzugewandte Mondseite fast vollständig hell.",
    "Warum findet nicht jeden Vollmond eine Finsternis statt?",
    [
     "Die Erde wirft nie einen Schatten.",
     "Vollmond tritt nur bei Neumond auf.",
     "Die Mondbahn ist gegen die Erdbahnebene geneigt."
    ],
    2,
    [
     "Die Erde wirft einen Schatten, der bei einer Finsternis relevant ist.",
     "Vollmond und Neumond sind verschiedene Phasen.",
     "Meist verläuft der Mond oberhalb oder unterhalb des Erdschattens."
    ]
   ]
  ]
 },
 {
  "id": "survey-room",
  "field": "Statistik",
  "icon": "📊",
  "title": "Die Schulumfrage",
  "goal": "Stichprobenverzerrung, Bezugsgrößen und Schlussfolgerungen erkennen.",
  "stages": [
   [
    "Auswahl",
    "Eine Schule möchte die Zufriedenheit aller Jahrgänge untersuchen.",
    "Welche Stichprobe ist eher geeignet?",
    [
     "Nur freiwillige besonders unzufriedene Personen",
     "Nur Mitglieder der Schülervertretung",
     "Zufällig ausgewählte Personen aus allen Jahrgängen"
    ],
    2,
    [
     "Selbstselektion kann die Ergebnisse systematisch verzerren.",
     "Die Schülervertretung kann andere Erfahrungen als die übrigen Schüler haben.",
     "Die geschichtete Zufallsauswahl verbessert die Abdeckung der Jahrgänge."
    ]
   ],
   [
    "Rücklauf",
    "Von 100 eingeladenen Personen antworten 40.",
    "Was ist die Rücklaufquote?",
    [
     "60 %",
     "40 %",
     "100 %"
    ],
    1,
    [
     "60 Prozent ist der Anteil ohne Antwort.",
     "40 geteilt durch 100 entspricht 40 Prozent.",
     "Nicht alle eingeladenen Personen haben geantwortet."
    ]
   ],
   [
    "Auswertung",
    "30 von 40 Antwortenden sind zufrieden.",
    "Welche Aussage ist direkt durch die Daten gedeckt?",
    [
     "75 % der gesamten Schule sind sicher zufrieden.",
     "30 % der Antwortenden sind zufrieden.",
     "75 % der Antwortenden sind zufrieden."
    ],
    2,
    [
     "Die Übertragung auf die ganze Schule erfordert zusätzliche Annahmen.",
     "Die Prozentzahl bezieht sich auf 40 Antworten, nicht 100 Einladungen.",
     "30 von 40 entspricht 75 Prozent; die Bezugsgruppe ist entscheidend."
    ]
   ],
   [
    "Abschluss · Transfer",
    "In einem Jahrgang antworten besonders wenige Personen.",
    "Wie berichtest du das?",
    [
     "Unsicherheit und unterschiedliche Rückläufe offenlegen",
     "Fehlende Antworten als zufrieden zählen",
     "Den Jahrgang ohne Hinweis entfernen"
    ],
    0,
    [
     "Die unterschiedliche Beteiligung begrenzt die Aussagekraft des Vergleichs.",
     "Fehlende Werte sind keine beobachteten positiven Antworten.",
     "Eine stille Entfernung verändert die Grundgesamtheit."
    ]
   ]
  ]
 },
 {
  "id": "heat-house",
  "field": "Physik · Wärmelehre",
  "icon": "🏠",
  "title": "Das Modellhaus",
  "goal": "Wärmeübertragung und faire Experimente beurteilen.",
  "stages": [
   [
    "Vergleich",
    "Zwei gleich warme Modellhäuser stehen in einem kühleren Raum; eines ist gedämmt.",
    "Was bewirkt eine geeignete Dämmung?",
    [
     "Sie verhindert jeden Wärmeaustausch.",
     "Sie verringert die Rate des Wärmeverlustes.",
     "Sie erzeugt selbst dauerhaft Energie."
    ],
    1,
    [
     "Reale Dämmung verhindert Wärmeübertragung nicht vollständig.",
     "Die Temperatur des gedämmten Modells fällt unter gleichen Bedingungen langsamer.",
     "Dämmung ist keine Energiequelle."
    ]
   ],
   [
    "Messung",
    "Beide Modelle sollen verglichen werden.",
    "Welche Startbedingung ist sinnvoll?",
    [
     "Ein Modell in einen anderen Raum stellen",
     "Gleiche Ausgangstemperatur und gleicher Raum",
     "Unterschiedliche Starttemperaturen ohne Korrektur"
    ],
    1,
    [
     "Eine andere Umgebung führt zusätzliche Einflussgrößen ein.",
     "Vergleichbare Bedingungen isolieren die Wirkung der Dämmung.",
     "Unterschiede am Anfang erschweren die Zuordnung."
    ]
   ],
   [
    "Bilanz",
    "Ein Sensor meldet nach zehn Minuten 24 statt 20 Grad im gedämmten Modell.",
    "Was folgt aus der Messung allein?",
    [
     "Die Dämmung spart exakt 50 % Heizenergie.",
     "Das gedämmte Modell ist zu diesem Zeitpunkt wärmer.",
     "Das Ergebnis gilt für jedes reale Haus."
    ],
    1,
    [
     "Für Energieeinsparung fehlen Energieflüsse und weitere Daten.",
     "Die gemessenen Temperaturen erlauben genau diesen Vergleich.",
     "Maßstab und Randbedingungen begrenzen die Übertragbarkeit."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Haus verliert zusätzlich Wärme durch Luftaustausch.",
    "Welche Modellgrenze sollte untersucht werden?",
    [
     "Ob Celsius in Minuten umgerechnet werden kann",
     "Der Beitrag von Luftwechsel zusätzlich zur Wärmeleitung",
     "Nur die Farbe des Sensors"
    ],
    1,
    [
     "Temperatur und Zeit sind verschiedene Größen.",
     "Wärmeleitung und Luftaustausch sind getrennte Verlustmechanismen.",
     "Die Sensorfarbe beschreibt den Luftwechsel nicht."
    ]
   ]
  ]
 },
 {
  "id": "water-solution-lab",
  "field": "Chemie · Stoffe",
  "icon": "🧪",
  "title": "Das Wasserprotokoll",
  "goal": "Lösen, Stoffmenge und Trennprinzipien verstehen.",
  "stages": [
   [
    "Lösung",
    "In einem Gedankenexperiment lösen sich 5 g Salz in Wasser.",
    "Wo befindet sich das gelöste Salz?",
    [
     "Es ist aus dem Stoffsystem verschwunden.",
     "Nur als sichtbare Körner am Boden",
     "Als verteilte Ionen in der Lösung"
    ],
    2,
    [
     "Lösen beseitigt die Stoffmenge nicht.",
     "Eine homogene Lösung enthält keine sichtbaren Salzkörner.",
     "Bei Natriumchlorid verteilen sich hydratisierte Ionen im Wasser."
    ]
   ],
   [
    "Konzentration",
    "Die 5 g befinden sich in 0,5 L fertiger Lösung.",
    "Wie groß ist die Massenkonzentration?",
    [
     "10 g/L",
     "0,1 g/L",
     "2,5 g/L"
    ],
    0,
    [
     "5 g geteilt durch 0,5 L ergibt 10 g/L.",
     "Die richtige Einheit entsteht durch Masse geteilt durch Volumen.",
     "Masse mal Volumen liefert nicht die Massenkonzentration."
    ]
   ],
   [
    "Trennung",
    "Eine Probe enthält gelöstes Salz und sichtbare Sandkörner.",
    "Was kann ein gewöhnlicher Papierfilter trennen?",
    [
     "Die ausreichend großen Sandpartikel",
     "Salzionen aus der Lösung",
     "Wasser in Wasserstoff und Sauerstoff"
    ],
    0,
    [
     "Suspensionspartikel können im Filter zurückbleiben.",
     "Gelöste Ionen passieren üblicherweise einen solchen Filter.",
     "Filtration trennt keine chemischen Elemente aus Wasser."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Zwei klare Proben sehen gleich aus, enthalten aber verschieden viel gelöstes Salz.",
    "Welche Aussage trifft zu?",
    [
     "Klare Flüssigkeiten sind stets reines Wasser.",
     "Klarheit allein beweist gleiche Zusammensetzung nicht.",
     "Gleiche Farbe beweist gleiche Konzentration."
    ],
    1,
    [
     "Auch Lösungen vieler Stoffe sind durchsichtig.",
     "Optische Beobachtung allein reicht für die Bestimmung gelöster Stoffe nicht.",
     "Farblose Lösungen können verschiedene Konzentrationen haben."
    ]
   ]
  ]
 },
 {
  "id": "gene-library",
  "field": "Biologie · Genetik",
  "icon": "🧬",
  "title": "Die Bibliothek der Zelle",
  "goal": "DNA, RNA und Proteine funktional unterscheiden.",
  "stages": [
   [
    "Information",
    "Eine Körperzelle besitzt DNA, RNA und Proteine.",
    "Welche Rolle hat DNA im Grundmodell?",
    [
     "Sie ist ausschließlich Brennstoff.",
     "Sie speichert genetische Information.",
     "Sie ist identisch mit jedem Protein."
    ],
    1,
    [
     "DNA erfüllt primär eine Informationsfunktion.",
     "Die Basenfolge trägt genetische Information.",
     "Proteine bestehen aus Aminosäuren, DNA aus Nukleotiden."
    ]
   ],
   [
    "Abschrift",
    "Ein proteinkodierender Abschnitt wird transkribiert.",
    "Was entsteht zunächst?",
    [
     "Ein RNA-Transkript",
     "Ein vollständiger neuer Zellkern",
     "Ein fertiges Protein unmittelbar aus DNA"
    ],
    0,
    [
     "Die RNA wird anhand der DNA-Vorlage synthetisiert.",
     "Transkription kopiert einen Informationsabschnitt.",
     "Die Proteinherstellung benötigt einen weiteren Übersetzungsschritt."
    ]
   ],
   [
    "Übersetzung",
    "Ein Ribosom liest eine reife Boten-RNA.",
    "Welche Bausteine werden bei der Translation verknüpft?",
    [
     "Fettsäuren als notwendige Proteinbausteine",
     "Aminosäuren",
     "DNA-Doppelstränge"
    ],
    1,
    [
     "Fettsäuren sind keine normalen Proteinbausteine.",
     "Aminosäuren bilden die Polypeptidkette.",
     "DNA wird bei der Translation nicht als Produkt verknüpft."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Zwei Zelltypen besitzen weitgehend dieselbe DNA, produzieren aber unterschiedliche Proteine.",
    "Welche Erklärung ist möglich?",
    [
     "Jede Zelle besitzt zwingend völlig andere Gene.",
     "Unterschiedliche Gene werden unterschiedlich stark exprimiert.",
     "DNA hat mit der Proteinproduktion nichts zu tun."
    ],
    1,
    [
     "Verschiedene Zelltypen können dasselbe Genom besitzen.",
     "Regulation der Genexpression ermöglicht unterschiedliche Zellfunktionen.",
     "Die Information der Gene beeinflusst die Proteinbildung."
    ]
   ]
  ]
 },
 {
  "id": "translation-desk",
  "field": "Englisch",
  "icon": "🇬🇧",
  "title": "Der englische Reiseführer",
  "goal": "Zeitbezüge, Anweisungen und Bedeutungsunterschiede im Kontext erkennen.",
  "stages": [
   [
    "Ankunft",
    "Ein Hinweis lautet: The museum opens at nine.",
    "Welche Information steht dort?",
    [
     "Das Museum ist seit neun Jahren geöffnet.",
     "Das Museum öffnet um neun.",
     "Das Museum schließt um neun."
    ],
    1,
    [
     "At nine bezeichnet hier eine Uhrzeit.",
     "Das Simple Present beschreibt hier einen Öffnungszeitpunkt.",
     "Opens bedeutet öffnet, nicht schließt."
    ]
   ],
   [
    "Rückblick",
    "Im Reisebericht steht: We visited the gallery yesterday.",
    "Welche Zeitform ist das?",
    [
     "Future mit will",
     "Simple Past",
     "Present Progressive"
    ],
    1,
    [
     "Es steht kein will im Satz.",
     "Visited und yesterday markieren einen abgeschlossenen vergangenen Vorgang.",
     "Die Form be visiting fehlt."
    ]
   ],
   [
    "Bitte",
    "Du brauchst einen Stadtplan am Informationsschalter.",
    "Welche höfliche Frage ist idiomatisch?",
    [
     "Where yesterday a map?",
     "I am a map, please.",
     "Could I have a map, please?"
    ],
    2,
    [
     "Die dritte Wortfolge bildet keine sinnvolle Frage.",
     "I am beschreibt, was jemand ist.",
     "Could I have bittet höflich um etwas."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Schild sagt: The gallery is closed until Monday.",
    "Was ist die passende Interpretation?",
    [
     "Die Galerie ist nur montags geschlossen.",
     "Die Galerie schließt erst am Montag.",
     "Bis Montag ist die Galerie geschlossen."
    ],
    2,
    [
     "Until beschreibt hier das Ende eines Zeitraums.",
     "Is closed bezeichnet den bestehenden Zustand.",
     "Der geschlossene Zeitraum reicht bis Montag."
    ]
   ]
  ]
 },
 {
  "id": "logic-circuit",
  "field": "Informatik · Boolesche Logik",
  "icon": "💡",
  "title": "Die digitale Ausstellung",
  "goal": "Bedingungen, Wahrheitstabellen und Testfälle modellieren.",
  "stages": [
   [
    "Regel",
    "Ein Informationsbildschirm soll nur leuchten, wenn A und B wahr sind.",
    "Welcher Operator passt?",
    [
     "AND",
     "OR",
     "NOT A"
    ],
    0,
    [
     "AND ist nur bei zwei wahren Eingaben wahr.",
     "OR genügt bereits eine wahre Eingabe.",
     "NOT A ignoriert B vollständig."
    ]
   ],
   [
    "Testfall",
    "A ist wahr, B ist falsch.",
    "Welchen Wert hat A AND B?",
    [
     "Nicht definiert",
     "Wahr",
     "Falsch"
    ],
    2,
    [
     "Boolesche Operatoren sind hier vollständig definiert.",
     "Eine wahre Eingabe allein reicht nicht aus.",
     "Mindestens eine falsche Eingabe macht AND falsch."
    ]
   ],
   [
    "Alternative",
    "Ein Hinweis soll erscheinen, wenn mindestens einer der Sensorwerte wahr ist.",
    "Welche Bedingung passt?",
    [
     "A OR B",
     "A AND B",
     "NOT (A OR B)"
    ],
    0,
    [
     "Das inklusive OR umfasst auch zwei wahre Eingaben.",
     "AND verlangt beide Eingaben.",
     "Die Negation von OR ist nur bei beiden falschen Eingaben wahr."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du willst eine Regel mit zwei booleschen Eingaben vollständig testen.",
    "Wie viele verschiedene Eingabekombinationen gibt es?",
    [
     "Acht",
     "Vier",
     "Zwei"
    ],
    1,
    [
     "Acht Kombinationen wären für drei binäre Eingaben passend.",
     "Zwei unabhängige binäre Eingaben ergeben 2² Kombinationen.",
     "Zwei Kombinationen decken nicht die gesamte Wahrheitstabelle."
    ]
   ]
  ]
 },
 {
  "id": "museum-time",
  "field": "Geschichte · Chronologie",
  "icon": "🏛️",
  "title": "Die Zeitleiste im Museum",
  "goal": "Zeitabstände, Periodisierung und Kausalität unterscheiden.",
  "stages": [
   [
    "Ordnung",
    "Eine Ausstellung zeigt Dokumente von 1848, 1871 und 1919.",
    "Welche Reihenfolge ist chronologisch?",
    [
     "1919, 1848, 1871",
     "1848, 1871, 1919",
     "1871, 1919, 1848"
    ],
    1,
    [
     "1919 ist das jüngste genannte Jahr.",
     "Die Jahreszahlen steigen in dieser Reihenfolge.",
     "1848 muss am Beginn der Zeitleiste stehen."
    ]
   ],
   [
    "Abstand",
    "Die Kuratorin vergleicht 1848 mit 1871.",
    "Wie viele Jahre liegen zwischen den Jahreszahlen?",
    [
     "23",
     "13",
     "33"
    ],
    0,
    [
     "1871 − 1848 ergibt 23 Jahre.",
     "1871 minus 1848 ist nicht 13.",
     "Die Differenz beträgt weniger als drei Jahrzehnte."
    ]
   ],
   [
    "Quelle",
    "Eine rückblickende Erinnerung von 1970 schildert ein Ereignis aus 1919.",
    "Was ist bei der Datierung wichtig?",
    [
     "Rückblicke sind grundsätzlich wertlos.",
     "Ereigniszeit und Entstehungszeit unterscheiden.",
     "Die Quelle ist automatisch 1919 entstanden."
    ],
    1,
    [
     "Rückblicke können wertvoll sein, müssen aber kontextualisiert werden.",
     "Entstehungszeit und berichtete Zeit erfüllen verschiedene Funktionen.",
     "Die Erinnerung wurde erst 1970 aufgezeichnet."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Ereignis A liegt zeitlich vor B.",
    "Welche Schlussfolgerung ist allein daraus zulässig?",
    [
     "B hat immer dieselbe Ursache wie A.",
     "A hat B definitiv verursacht.",
     "A geht B zeitlich voraus; die Kausalität bleibt zu prüfen."
    ],
    2,
    [
     "Eine Reihenfolge beweist keine gemeinsame Ursache.",
     "Zeitliche Reihenfolge allein belegt keine Ursache.",
     "Für Kausalität sind weitere Belege und Mechanismen nötig."
    ]
   ]
  ]
 },
 {
  "id": "market-budget",
  "field": "Wirtschaft · Kosten",
  "icon": "🧾",
  "title": "Der Messestand",
  "goal": "Fixkosten, variable Kosten und Kostendeckung berechnen.",
  "stages": [
   [
    "Stand",
    "Ein fiktiver Messestand kostet 60 Euro, jedes Produkt weitere 2 Euro.",
    "Welche Kostenfunktion gilt bei x Stück?",
    [
     "2 + 60x",
     "60 + x",
     "60 + 2x"
    ],
    2,
    [
     "Hier wären die variablen und fixen Kosten vertauscht.",
     "Pro Stück fallen zwei statt eines Euro an.",
     "Die Fixkosten bleiben konstant, die Stückkosten wachsen linear."
    ]
   ],
   [
    "Menge",
    "Es werden 20 Stück hergestellt.",
    "Wie hoch sind die Gesamtkosten?",
    [
     "120 Euro",
     "100 Euro",
     "40 Euro"
    ],
    1,
    [
     "Die Fixkosten betragen 60 Euro; hinzu kommen 40 Euro.",
     "60 + 2 mal 20 ergibt 100 Euro.",
     "40 Euro sind nur die variablen Kosten."
    ]
   ],
   [
    "Erlös",
    "Der Verkaufspreis beträgt 5 Euro pro Stück; jedes Stück wird verkauft.",
    "Wie viel trägt ein zusätzliches Stück nach variablen Kosten zur Fixkostendeckung bei?",
    [
     "7 Euro",
     "5 Euro",
     "3 Euro"
    ],
    2,
    [
     "Variable Kosten werden abgezogen und nicht addiert.",
     "Der Erlös allein ignoriert die variablen Kosten.",
     "5 minus 2 ergibt einen Stückdeckungsbeitrag von 3 Euro."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Alle Annahmen bleiben gleich.",
    "Bei welcher verkauften Stückzahl sind Erlös und Gesamtkosten gleich?",
    [
     "20",
     "12",
     "30"
    ],
    0,
    [
     "60 geteilt durch 3 ergibt 20 Stück.",
     "12 Stück decken bei 3 Euro Beitrag nur 36 Euro Fixkosten.",
     "30 Stück ergeben bereits einen positiven Überschuss."
    ]
   ]
  ]
 },
 {
  "id": "library-debate",
  "field": "Philosophie · Argumentation",
  "icon": "💬",
  "title": "Das Argumentationsforum",
  "goal": "Behauptungen, Gründe und Einwände auseinanderhalten.",
  "stages": [
   [
    "These",
    "In einer Debatte heißt es: Die Bibliothek sollte länger öffnen.",
    "Welche Formulierung ist ein möglicher Grund?",
    [
     "Die Bibliothek sollte länger öffnen, weil sie länger öffnen sollte.",
     "Die Bibliothek hat ein Dach.",
     "Viele Lernende können sie erst am späten Nachmittag nutzen."
    ],
    2,
    [
     "Die Begründung wiederholt die These zirkulär.",
     "Die Dachinformation stützt die Öffnungsforderung nicht ohne weitere Verbindung.",
     "Der Grund stellt einen Bezug zum Zugang der Lernenden her."
    ]
   ],
   [
    "Einwand",
    "Längere Öffnung erfordert zusätzliches Personal.",
    "Welche Reaktion nimmt den Einwand ernst?",
    [
     "Die Person, die den Einwand nennt, abwerten.",
     "Personal spielt niemals eine Rolle.",
     "Kosten und Nutzen verschiedener Öffnungszeiten vergleichen."
    ],
    2,
    [
     "Ein Angriff auf die Person beantwortet das Argument nicht.",
     "Die Ressourcenfrage ist für die Umsetzung relevant.",
     "Der Vergleich macht den Zielkonflikt überprüfbar."
    ]
   ],
   [
    "Beleg",
    "Eine Umfrage zeigt, dass viele Teilnehmer längere Öffnung wünschen.",
    "Was stützt der Befund unmittelbar?",
    [
     "Unter den Befragten besteht entsprechendes Interesse.",
     "Die Kosten sind garantiert null.",
     "Jede einzelne Person befürwortet die Änderung."
    ],
    0,
    [
     "Die Reichweite des Belegs entspricht zunächst der befragten Gruppe.",
     "Eine Präferenzumfrage misst keine Personalkosten.",
     "Die Aussage über viele gilt nicht automatisch für alle."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine neue Regel erlaubt zwei zusätzliche Stunden an einem Wochentag.",
    "Wie lässt sich der Vorschlag fair bewerten?",
    [
     "Erfolg einfach voraussetzen.",
     "Jede Änderung wegen eines möglichen Einwands ausschließen.",
     "Vorab Kriterien festlegen und tatsächliche Nutzung sowie Aufwand prüfen."
    ],
    2,
    [
     "Eine Annahme ersetzt keine Auswertung.",
     "Ein Einwand kann auch durch eine begrenzte Alternative berücksichtigt werden.",
     "Vorab festgelegte Kriterien verbinden Ziele, Daten und Umsetzung."
    ]
   ]
  ]
 },
 {
  "id": "color-gallery",
  "field": "Kunst · Farbgestaltung",
  "icon": "🎨",
  "title": "Das Farbarchiv",
  "goal": "Farbton, Helligkeit und Kontrast als Gestaltungsmittel unterscheiden.",
  "stages": [
   [
    "Auswahl",
    "Zwei Farbflächen sind gleich hell, erscheinen aber blau und orange.",
    "Welche Eigenschaft unterscheidet sie unmittelbar?",
    [
     "Die Pixelanzahl",
     "Das Papierformat",
     "Der Farbton"
    ],
    2,
    [
     "Die Anzahl der Pixel bestimmt nicht allein den Farbton.",
     "Das Format erklärt die unterschiedlichen Farben nicht.",
     "Blau und Orange sind verschiedene Farbtöne."
    ]
   ],
   [
    "Lesbarkeit",
    "Eine Infotafel hat sehr ähnlichen Text- und Hintergrundhelligkeitswert.",
    "Welche Änderung kann die Lesbarkeit verbessern?",
    [
     "Nur den Dateinamen ändern",
     "Deutlicheren Helligkeitskontrast herstellen",
     "Textgröße halbieren"
    ],
    1,
    [
     "Der Dateiname beeinflusst die visuelle Darstellung nicht.",
     "Helligkeitsunterschiede helfen, Schrift und Hintergrund zu trennen.",
     "Kleinerer Text kann die Lesbarkeit weiter reduzieren."
    ]
   ],
   [
    "Signal",
    "Eine Legende verwendet nur Rot und Grün als Unterscheidung.",
    "Welche Ergänzung ist zugänglicher?",
    [
     "Symbole oder Textbezeichnungen zusätzlich verwenden.",
     "Alle Beschriftungen entfernen.",
     "Nur noch ähnlichere Farben verwenden."
    ],
    0,
    [
     "Mehrere Kodierungen vermitteln Bedeutung auch ohne Farberkennung.",
     "Ohne Beschriftung fehlen alternative Hinweise.",
     "Ähnlichere Farben erschweren eine Unterscheidung weiter."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Dasselbe Plakat wirkt auf einem anderen Bildschirm anders.",
    "Was sollte bei der Beurteilung geprüft werden?",
    [
     "Darstellung, Lichtbedingungen und Kontrast auf mehreren Geräten",
     "Ob alle Bildschirme dieselbe Größe haben",
     "Nur der Dateiname"
    ],
    0,
    [
     "Geräteeigenschaften und Umgebung können die wahrgenommene Darstellung beeinflussen.",
     "Die Bildschirmgröße allein erfasst keine Farbabweichungen.",
     "Der Name sagt nichts über Farbwiedergabe aus."
    ]
   ]
  ]
 },
 {
  "id": "transport-grid",
  "field": "Mathematik · Netzwerke",
  "icon": "🚉",
  "title": "Das fiktive Liniennetz",
  "goal": "Wege, Kantengewichte und Erreichbarkeit unterscheiden.",
  "stages": [
   [
    "Netz",
    "A ist mit B verbunden, B mit C; direkte Verbindung A–C fehlt.",
    "Wie erreicht man C von A?",
    [
     "Nur über C selbst",
     "Über B",
     "Gar nicht"
    ],
    1,
    [
     "C ist das Ziel, nicht der notwendige Zwischenpunkt.",
     "A–B–C ist ein Weg mit zwei Kanten.",
     "Die zwei vorhandenen Kanten bilden einen Weg."
    ]
   ],
   [
    "Gewichte",
    "A–B dauert 4 Minuten, B–C 7 Minuten.",
    "Wie lang dauert der Weg ohne Wartezeit?",
    [
     "28 Minuten",
     "3 Minuten",
     "11 Minuten"
    ],
    2,
    [
     "Multiplikation beschreibt nicht die Gesamtzeit eines Weges.",
     "Die Differenz der Gewichte ist nicht die Wegdauer.",
     "Die Kantengewichte werden entlang des Weges addiert."
    ]
   ],
   [
    "Alternative",
    "Eine direkte Verbindung A–C benötigt 15 Minuten.",
    "Welche Verbindung ist unter den Annahmen schneller?",
    [
     "Beide sind gleich schnell.",
     "Die direkte, weil sie nur eine Kante hat.",
     "Die Verbindung über B mit 11 Minuten."
    ],
    2,
    [
     "Die beiden Wegzeiten unterscheiden sich um vier Minuten.",
     "Weniger Kanten bedeuten bei unterschiedlichen Gewichten nicht weniger Zeit.",
     "11 Minuten sind kürzer als 15 Minuten."
    ]
   ],
   [
    "Abschluss · Transfer",
    "An B entstehen zusätzlich 6 Minuten Wartezeit.",
    "Welche Wahl ist nun schneller?",
    [
     "Direkt A–C mit 15 statt 17 Minuten",
     "Immer noch über B mit 11 Minuten",
     "Beide dauern 15 Minuten."
    ],
    0,
    [
     "Mit der zusätzlichen Wartezeit ist der direkte Weg kürzer.",
     "Die Wartezeit muss zur ursprünglichen Wegdauer addiert werden.",
     "Über B entstehen 11 + 6 = 17 Minuten."
    ]
   ]
  ]
 },
 {
  "id": "weather-office",
  "field": "Meteorologie",
  "icon": "☁️",
  "title": "Das Wetterbüro",
  "goal": "Wetter und Klimastatistik unterscheiden.",
  "stages": [
   [
    "Tagesbericht",
    "Eine Station meldet heute 12 °C und Regen.",
    "Welche Zeitskala beschreibt diese Messung?",
    [
     "Klima",
     "Wetter"
    ],
    1,
    [
     "Ein Tag genügt nicht für eine Klimastatistik.",
     "Der Messwert beschreibt den aktuellen atmosphärischen Zustand."
    ]
   ],
   [
    "Messreihe",
    "Die Station hat tägliche Messungen über 30 Jahre gesammelt.",
    "Was lässt sich anhand dieser Reihe untersuchen?",
    [
     "Langfristige lokale Temperaturverteilungen",
     "Ein exakter Regentag im nächsten Jahr"
    ],
    0,
    [
     "Viele Beobachtungen erlauben Aussagen über typische Werte.",
     "Eine historische Verteilung bestimmt keinen einzelnen zukünftigen Tag."
    ]
   ],
   [
    "Vergleich",
    "In einem wärmeren Monat fällt ein besonders kalter Tag auf.",
    "Widerspricht der kalte Tag einem höheren Monatsmittel?",
    [
     "Ja, jeder Tag müsste wärmer sein.",
     "Nein, beide sind miteinander vereinbar."
    ],
    1,
    [
     "Mittelwerte lassen Abweichungen einzelner Beobachtungen zu.",
     "Das Mittel hängt von allen Tageswerten ab."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Zwei Stationen haben unterschiedliche Höhenlagen.",
    "Was gehört in einen vorsichtigen Temperaturvergleich?",
    [
     "Nur der höchste einzelne Messwert",
     "Standort, Zeitraum und Messbedingungen"
    ],
    1,
    [
     "Ein Extremwert repräsentiert keinen vollständigen Temperaturvergleich.",
     "Die Höhenlage und Messpraxis beeinflussen den Vergleich."
    ]
   ]
  ]
 },
 {
  "id": "number-workshop",
  "field": "Mathematik · Algebra",
  "icon": "🔢",
  "title": "Die Zahlenwerkstatt",
  "goal": "Gleichungen modellieren und Lösungen kontrollieren.",
  "stages": [
   [
    "Auftrag",
    "Zwei gleich teure Hefte und ein Stift für 3 Euro kosten zusammen 11 Euro.",
    "Welche Gleichung beschreibt den Heftpreis x?",
    [
     "3x + 2 = 11",
     "2x + 3 = 11"
    ],
    1,
    [
     "Anzahl der Hefte und Stiftpreis sind vertauscht.",
     "Zwei Hefte kosten 2x; hinzu kommt der feste Stiftpreis."
    ]
   ],
   [
    "Umformung",
    "Du ziehst auf beiden Seiten der Gleichung 3 ab.",
    "Welche Gleichung entsteht dabei?",
    [
     "2x = 8",
     "x = 8"
    ],
    0,
    [
     "Elf minus drei ergibt acht; der Faktor bleibt erhalten.",
     "Der Faktor zwei verschwindet erst durch Division."
    ]
   ],
   [
    "Probe",
    "Ein Heft kostet nach der Rechnung 4 Euro.",
    "Welche Rechnung prüft die ursprüngliche Kaufbedingung?",
    [
     "4 + 3 = 7",
     "2 · 4 + 3 = 11"
    ],
    1,
    [
     "Hier fehlt das zweite gleich teure Heft.",
     "Die eingesetzte Lösung erfüllt die Ausgangsgleichung."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Drei Hefte und derselbe Stift kosten 18 Euro.",
    "Welcher neue Heftpreis folgt aus diesen Angaben?",
    [
     "5 Euro",
     "6 Euro"
    ],
    0,
    [
     "Nach Abzug des Stiftpreises bleiben fünfzehn Euro für drei Hefte.",
     "Achtzehn geteilt durch drei berücksichtigt den Stift nicht."
    ]
   ]
  ]
 },
 {
  "id": "map-scale",
  "field": "Kartografie",
  "icon": "🗺️",
  "title": "Die Ausstellungskarte",
  "goal": "Maßstäbe, Einheiten und Kartenverallgemeinerung anwenden.",
  "stages": [
   [
    "Legende",
    "Ein Plan hat den Maßstab 1:10.000.",
    "Was entspricht einem Zentimeter auf diesem Plan?",
    [
     "100 Meter",
     "10 Meter"
    ],
    0,
    [
     "Die Maßstabszahl gibt das Verhältnis gleichartiger Längeneinheiten an.",
     "Zehntausend Zentimeter entsprechen hundert Metern."
    ]
   ],
   [
    "Distanz",
    "Eine gerade Strecke misst auf dem Plan 3 cm.",
    "Wie lang ist die abgebildete Strecke in Wirklichkeit?",
    [
     "300 m",
     "3 km"
    ],
    0,
    [
     "Drei Zentimeter mal hundert Meter je Zentimeter ergibt dreihundert Meter.",
     "Drei Kilometer würden dreißig Zentimetern auf dem Plan entsprechen."
    ]
   ],
   [
    "Kartenauswahl",
    "Ein Gebäude soll mit seinen Eingängen dargestellt werden.",
    "Welche der beiden Karten kann mehr Gebäudedetails zeigen?",
    [
     "Eine grobe Weltübersicht",
     "Ein detaillierter Gebäudeplan"
    ],
    1,
    [
     "Eine Weltübersicht generalisiert kleine Strukturen stark.",
     "Ein großer Maßstab ermöglicht die Darstellung kleiner Details."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Die geplante Route folgt kurvigen Wegen.",
    "Warum genügt die Luftlinienentfernung zur Weglängenbestimmung nicht?",
    [
     "Der Maßstab gilt nur für gerade Wege.",
     "Der tatsächliche Weg kann länger sein."
    ],
    1,
    [
     "Ein Kartenmaßstab gilt auch für gekrümmte Strecken, die entsprechend gemessen werden.",
     "Kurven und Hindernisse beeinflussen die Länge der Route."
    ]
   ]
  ]
 },
 {
  "id": "audio-editor",
  "field": "Musik · Akustik",
  "icon": "🎼",
  "title": "Die Partitur im Tonstudio",
  "goal": "Frequenz, Amplitude und musikalische Intervalle unterscheiden.",
  "stages": [
   [
    "Ton",
    "Ein idealer Ton hat 220 Hz, ein zweiter 440 Hz.",
    "Welcher Ton hat die höhere Grundfrequenz?",
    [
     "Der erste",
     "Der zweite"
    ],
    1,
    [
     "Zweihundertzwanzig ist kleiner als vierhundertvierzig.",
     "Vierhundertvierzig Schwingungen pro Sekunde sind doppelt so viele."
    ]
   ],
   [
    "Intervall",
    "Die Frequenz des zweiten Tons ist doppelt so hoch.",
    "Welches musikalische Intervall entspricht 2:1?",
    [
     "Quinte",
     "Oktave"
    ],
    1,
    [
     "Eine reine Quinte besitzt das Verhältnis drei zu zwei.",
     "Das Frequenzverhältnis einer Oktave beträgt zwei zu eins."
    ]
   ],
   [
    "Signal",
    "Ein digitales Modell vergrößert die Amplitude bei konstanter Frequenz.",
    "Welche Größe verändert die Amplitudenskalierung direkt?",
    [
     "Grundfrequenz",
     "Signalstärke"
    ],
    1,
    [
     "Die Zahl der Schwingungen pro Sekunde bleibt vorgegeben.",
     "Die Amplitude verändert die Signalstärke, nicht die vorgegebene Frequenz."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Zwei Instrumente spielen dieselbe Grundfrequenz und klingen verschieden.",
    "Welche Eigenschaft erklärt unterschiedliche Klangfarben?",
    [
     "Nur die Grundfrequenz",
     "Obertonspektrum und zeitlicher Verlauf"
    ],
    1,
    [
     "Sie ist gleich und reicht daher nicht zur Erklärung aus.",
     "Spektrum und Einschwingvorgang prägen den Klangcharakter."
    ]
   ]
  ]
 },
 {
  "id": "database-desk",
  "field": "Informatik · Datenbanken",
  "icon": "🗃️",
  "title": "Der digitale Katalog",
  "goal": "Schlüssel, Beziehungen und Filter verstehen.",
  "stages": [
   [
    "Bestand",
    "Eine Bibliothek führt zwei Bücher mit gleichem Titel.",
    "Was identifiziert jeden Buchdatensatz eindeutig?",
    [
     "Stabile Buch-ID",
     "Der Titel allein"
    ],
    0,
    [
     "Ein eindeutiger Schlüssel unterscheidet Datensätze dauerhaft.",
     "Der Titel ist hier ausdrücklich nicht eindeutig."
    ]
   ],
   [
    "Beziehung",
    "Eine Ausleihtabelle soll auf ein Buch verweisen.",
    "Welche Information stellt die Beziehung her?",
    [
     "Buch-ID als Fremdschlüssel",
     "Anzahl aller Bücher"
    ],
    0,
    [
     "Der Fremdschlüssel verweist auf den zugehörigen Primärschlüssel.",
     "Eine Gesamtzahl identifiziert kein bestimmtes Buch."
    ]
   ],
   [
    "Filter",
    "Du suchst alle Bücher mit Erscheinungsjahr größer als 2000.",
    "Welche Bedingung schließt genau das Jahr 2000 aus, aber 2001 ein?",
    [
     "Jahr > 2000",
     "Jahr ≥ 2000"
    ],
    0,
    [
     "Ein strenger Größenvergleich schließt die Grenze selbst aus.",
     "Diese Bedingung schließt das Grenzjahr mit ein."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Der Titel eines Buchs wird korrigiert.",
    "Wie bleibt der Bezug bestehender Ausleihen stabil?",
    [
     "Fremdschlüssel auf den Titel umstellen",
     "Die unveränderte Buch-ID weiterverwenden"
    ],
    1,
    [
     "Titel sind nicht zwingend eindeutig oder unveränderlich.",
     "Eine stabile ID trennt Identität von veränderlichen Eigenschaften."
    ]
   ]
  ]
 },
 {
  "id": "language-pattern",
  "field": "Französisch · Grammatik",
  "icon": "🇫🇷",
  "title": "Der französische Tagesbericht",
  "goal": "Zeitformen in Alltagsberichten kontextbezogen einsetzen.",
  "stages": [
   [
    "Gestern",
    "Hier, j’ai visité le musée.",
    "Welche Form beschreibt den abgeschlossenen Museumsbesuch?",
    [
     "Imparfait",
     "Passé composé"
    ],
    1,
    [
     "Das Verb steht hier mit avoir und Partizip.",
     "Avoir im Präsens plus Partizip bildet hier das passé composé."
    ]
   ],
   [
    "Hintergrund",
    "Il faisait beau quand je suis arrivé.",
    "Welcher Satzteil liefert die Wetterbeschreibung im Hintergrund?",
    [
     "Il faisait beau",
     "Je suis arrivé"
    ],
    0,
    [
     "Das imparfait beschreibt hier die Wetterlage im Hintergrund.",
     "Das passé composé markiert hier das Eintreffen."
    ]
   ],
   [
    "Plan",
    "Demain, je vais prendre le train.",
    "Welche Konstruktion drückt den Reiseplan aus?",
    [
     "Aller im Präsens plus Infinitiv",
     "Avoir plus Partizip"
    ],
    0,
    [
     "Je vais prendre ist ein futur proche.",
     "Diese Konstruktion bildet häufig das passé composé."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du berichtest: Als ich ankam, regnete es.",
    "Welche französische Variante verbindet vergangenes Ereignis und Hintergrund passend?",
    [
     "Quand je suis arrivé, il pleuvait.",
     "Quand je vais arriver, il pleut."
    ],
    0,
    [
     "Passé composé bezeichnet das Ankommen; imparfait das Wetter.",
     "Das futur proche passt nicht zu einem bereits geschehenen Ereignis."
    ]
   ]
  ]
 },
 {
  "id": "feedback-studio",
  "field": "Psychologie · Lernen",
  "icon": "🧠",
  "title": "Das Lernexperiment",
  "goal": "Abrufübung, Rückmeldung und faire Lernvergleiche verstehen.",
  "stages": [
   [
    "Methode",
    "Zwei Gruppen lernen dieselben Begriffe. Eine liest erneut, die andere versucht sie abzurufen.",
    "Was kennzeichnet die Abrufgruppe?",
    [
     "Sie produziert Antworten aus dem Gedächtnis.",
     "Sie hat keine Lernziele."
    ],
    0,
    [
     "Aktiver Abruf unterscheidet sich vom erneuten Lesen der Vorlage.",
     "Beide Gruppen arbeiten an denselben Begriffen."
    ]
   ],
   [
    "Rückmeldung",
    "Ein Lernender ruft einen Begriff falsch ab.",
    "Welche Rückmeldung hilft bei der Fehlerkorrektur?",
    [
     "Die richtige Lösung mit Erklärung vergleichen",
     "Die falsche Antwort als richtig bestätigen"
    ],
    0,
    [
     "Korrigierendes Feedback macht Fehlvorstellungen sichtbar.",
     "Falsches Feedback kann einen Irrtum verstärken."
    ]
   ],
   [
    "Messung",
    "Du willst langfristiges Behalten vergleichen.",
    "Welcher zusätzliche Messzeitpunkt ist dafür relevant?",
    [
     "Nur unmittelbar vor dem Lernen",
     "Ein Test nach einer Verzögerung"
    ],
    1,
    [
     "Vorwissen misst nicht den späteren Lernzuwachs.",
     "Der verzögerte Test erfasst längerfristige Abrufleistung."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine Methode wirkt in einer kleinen Untersuchung besser.",
    "Welche Reichweite hat dieser Befund?",
    [
     "Garantierter Erfolg für alle Personen",
     "Ein Hinweis unter den untersuchten Bedingungen"
    ],
    1,
    [
     "Lernwirkung variiert zwischen Personen und Situationen.",
     "Ein einzelnes Experiment stützt eine begrenzte Aussage; Replikation stärkt die Evidenz."
    ]
   ]
  ]
 },
 {
  "id": "paper-bridge",
  "field": "Technik · Konstruktion",
  "icon": "🏗️",
  "title": "Das digitale Brückenmodell",
  "goal": "Lastverteilung, Modellvergleich und Randbedingungen verstehen.",
  "stages": [
   [
    "Modell",
    "Eine virtuelle Brücke liegt an beiden Enden auf Auflagern.",
    "Welche physikalische Größe beschreibt eine aufgebrachte mechanische Last?",
    [
     "Kraft",
     "Dateigröße"
    ],
    0,
    [
     "Mechanische Lasten werden unter anderem durch Kräfte beschrieben.",
     "Die Dateigröße ist keine mechanische Größe."
    ]
   ],
   [
    "Vergleich",
    "Zwei Varianten unterscheiden sich nur in der Querschnittsform.",
    "Warum ist ein solcher kontrollierter Modellvergleich hilfreich?",
    [
     "Der Einfluss der Form lässt sich besser isolieren.",
     "Alle Materialien werden dadurch gleich steif."
    ],
    0,
    [
     "Konstante übrige Bedingungen erleichtern die Zuordnung.",
     "Steifigkeit hängt auch von Materialeigenschaften ab."
    ]
   ],
   [
    "Auswertung",
    "Variante A biegt sich bei derselben Modelllast weniger durch.",
    "Welche Aussage ist unmittelbar durch die Simulation belegt?",
    [
     "A ist für jede reale Brücke geeignet.",
     "A zeigt in diesem Modell geringere Durchbiegung."
    ],
    1,
    [
     "Reale Konstruktionen erfordern viele weitere Nachweise.",
     "Die Aussage bleibt auf die untersuchte Modellbedingung beschränkt."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du änderst im Modell die Position der Last.",
    "Warum muss die Brückensimulation erneut ausgewertet werden?",
    [
     "Lastposition kann Kräfte und Verformungen verändern.",
     "Die Maßeinheiten ändern sich zwangsläufig."
    ],
    0,
    [
     "Geometrie und Lastposition beeinflussen die mechanische Antwort.",
     "Eine Ortsänderung ändert nicht automatisch eine Maßeinheit."
    ]
   ]
  ]
 },
 {
  "id": "ecosystem-pond",
  "field": "Ökologie · Gewässer",
  "icon": "🐟",
  "title": "Das Teichmodell",
  "goal": "Nahrungsnetze, Ressourcen und Mehrfachursachen untersuchen.",
  "stages": [
   [
    "Beobachtung",
    "In einem Teichmodell steigt die Zahl der Algen bei mehr verfügbaren Nährstoffen.",
    "Welche Hypothese zum Algenwachstum passt zum Befund?",
    [
     "Nährstoffe sind grundsätzlich bedeutungslos.",
     "Nährstoffe können limitierend sein."
    ],
    1,
    [
     "Der beobachtete Unterschied spricht gegen die pauschale Behauptung.",
     "Wenn Nährstoffe limitieren, kann mehr Angebot Wachstum ermöglichen."
    ]
   ],
   [
    "Nacht",
    "Im Modell betreiben Algen nachts keine lichtabhängige Fotosynthese.",
    "Welcher biologische Prozess kann nachts Sauerstoff verbrauchen?",
    [
     "Direkte Sonneneinstrahlung",
     "Zellatmung"
    ],
    1,
    [
     "In der Nachtsituation fehlt diese Einstrahlung.",
     "Organismen können bei der Zellatmung auch ohne Licht Sauerstoff verbrauchen."
    ]
   ],
   [
    "Vergleich",
    "Zwei Modellteiche haben unterschiedliche Temperaturen und Nährstoffmengen.",
    "Was erschwert die Zuordnung der Wachstumsunterschiede?",
    [
     "Beide Teiche besitzen Wasser.",
     "Zwei Einflussgrößen verändern sich gleichzeitig."
    ],
    1,
    [
     "Gemeinsame Eigenschaften sind nicht das zentrale Problem des Vergleichs.",
     "Ohne weitere Tests lassen sich die Wirkungen nicht trennen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein dritter Modelllauf hält die Temperatur konstant und variiert Nährstoffe.",
    "Welchen Effekt isoliert der neue Modelllauf besser?",
    [
     "Den Nährstoffeffekt bei gleicher Temperatur",
     "Nur den Einfluss der Temperatur"
    ],
    0,
    [
     "Die kontrollierte Variation reduziert eine wichtige Störgröße.",
     "Die Temperatur wird hier gerade nicht verändert."
    ]
   ]
  ]
 },
 {
  "id": "newsroom",
  "field": "Medienkompetenz",
  "icon": "📰",
  "title": "Die fiktive Redaktion",
  "goal": "Quelle, Beleg und Überschrift kritisch abgleichen.",
  "stages": [
   [
    "Meldung",
    "Die Überschrift Alle Stadtbewohner unterstützen den Park beruht auf einer Umfrage unter 25 Parkbesuchern.",
    "Welches methodische Problem hat diese Überschrift?",
    [
     "Umfragen sind grundsätzlich unbrauchbar.",
     "Sie verallgemeinert über die befragte Gruppe hinaus."
    ],
    1,
    [
     "Befragungen können begrenzte Aussagen stützen.",
     "Parkbesucher repräsentieren nicht automatisch alle Stadtbewohner."
    ]
   ],
   [
    "Quelle",
    "Eine zweite Seite zitiert lediglich dieselbe erste Umfrage.",
    "Ist das eine unabhängige Bestätigung der Ergebnisse?",
    [
     "Ja, es sind zwei Webseiten.",
     "Nein, beide beruhen auf derselben Erhebung."
    ],
    1,
    [
     "Unabhängigkeit hängt von der zugrunde liegenden Quelle ab.",
     "Mehrfaches Zitieren schafft keine unabhängige Datengrundlage."
    ]
   ],
   [
    "Überarbeitung",
    "Du willst die Parkmeldung präziser formulieren.",
    "Welche Überschrift begrenzt die Aussage auf ihre tatsächliche Bezugsgruppe?",
    [
     "Befragte Parkbesucher äußern sich positiv.",
     "Die Stadt ist ausnahmslos dafür."
    ],
    0,
    [
     "Die Aussage benennt die tatsächlich Befragten.",
     "Die Grundgesamtheit wurde nicht ausreichend untersucht."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine neue repräsentativ angelegte Umfrage erscheint mit dokumentierter Methode.",
    "Was prüfst du vor der Aktualisierung der Parkmeldung?",
    [
     "Stichprobe, Fragen, Datum und Unsicherheit",
     "Nur ob das Ergebnis zur alten Überschrift passt"
    ],
    0,
    [
     "Diese Merkmale bestimmen die Reichweite und Qualität des Befunds.",
     "Auch widersprechende Ergebnisse müssen berücksichtigt werden."
    ]
   ]
  ]
 },
 {
  "id": "space-archive",
  "field": "Geometrie · Körper",
  "icon": "📦",
  "title": "Das Verpackungsarchiv",
  "goal": "Volumen, Oberfläche und Skalierung unterscheiden.",
  "stages": [
   [
    "Würfel",
    "Eine würfelförmige Schachtel hat 4 cm Kantenlänge.",
    "Welches Innenvolumen hat der ideale Würfel?",
    [
     "64 cm³",
     "16 cm³"
    ],
    0,
    [
     "Vier hoch drei ergibt vierundsechzig Kubikzentimeter.",
     "Sechzehn Quadratzentimeter ist die Fläche einer Seite."
    ]
   ],
   [
    "Fläche",
    "Der Würfel hat sechs gleich große quadratische Flächen.",
    "Wie groß ist die gesamte Oberfläche dieses Würfels?",
    [
     "96 cm²",
     "64 cm²"
    ],
    0,
    [
     "Sechs mal vier zum Quadrat ergibt sechsundneunzig Quadratzentimeter.",
     "Vierundsechzig Kubikzentimeter beschreibt das Volumen."
    ]
   ],
   [
    "Skalierung",
    "Alle Kanten werden verdoppelt.",
    "Mit welchem Faktor wächst dadurch das Würfelvolumen?",
    [
     "4",
     "8"
    ],
    1,
    [
     "Vier ist der Faktor für die Oberfläche, nicht das Volumen.",
     "Zwei hoch drei entspricht der Vergrößerung in drei Raumrichtungen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine Verpackung soll doppeltes Volumen erhalten, ihre Form aber behalten.",
    "Welcher lineare Skalierungsfaktor verdoppelt das Volumen?",
    [
     "Kubikwurzel aus 2",
     "2"
    ],
    0,
    [
     "Der Faktor k muss die Gleichung k³ = 2 erfüllen.",
     "Der Kantenfaktor zwei würde das Volumen verachtfachen."
    ]
   ]
  ]
 },
 {
  "id": "resource-studio",
  "field": "Nachhaltigkeit · Lebenszyklus",
  "icon": "♻️",
  "title": "Das Materialstudio",
  "goal": "Vergleichseinheiten, Nutzungsdauer und Systemgrenzen beurteilen.",
  "stages": [
   [
    "Vergleich",
    "Zwei fiktive Produkte erfüllen dieselbe Funktion, halten aber unterschiedlich lange.",
    "Welche Vergleichseinheit berücksichtigt ihre unterschiedliche Lebensdauer?",
    [
     "Ein Produkt unabhängig von der Haltbarkeit",
     "Dieselbe erbrachte Nutzung, etwa 100 Anwendungen"
    ],
    1,
    [
     "Die erbrachte Nutzung unterscheidet sich bei diesem Vergleich.",
     "Eine gemeinsame Funktionseinheit berücksichtigt unterschiedliche Lebensdauern."
    ]
   ],
   [
    "Bilanz",
    "Produkt A benötigt in der Herstellung 20 fiktive Energieeinheiten und hält 100 Nutzungen.",
    "Wie viel Herstellungsenergie entfällt rechnerisch auf eine Anwendung von A?",
    [
     "0,2 Einheiten",
     "20 Einheiten"
    ],
    0,
    [
     "Zwanzig geteilt durch hundert ergibt null Komma zwei.",
     "Zwanzig Einheiten entfallen auf die gesamte Herstellung."
    ]
   ],
   [
    "Grenze",
    "Produkt B benötigt zusätzlich während jeder Nutzung Energie.",
    "Welche Phasen sind für eine vollständigere Energiebilanz relevant?",
    [
     "Herstellung und Nutzung nach gleichen Bilanzgrenzen",
     "Nur die Herstellung"
    ],
    0,
    [
     "Die Nutzungsenergie kann die Gesamtbilanz wesentlich verändern.",
     "Das lässt die zusätzliche Energie während der Nutzung aus."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Die Lebensdauer ist unbekannt.",
    "Wie lässt sich diese Unsicherheit in der Produktbilanz darstellen?",
    [
     "Eine beliebige Lebensdauer als sichere Tatsache angeben",
     "Mehrere plausible Lebensdauerannahmen vergleichen"
    ],
    1,
    [
     "Eine ungeprüfte Annahme ist keine gesicherte Beobachtung.",
     "Eine Sensitivitätsanalyse zeigt die Abhängigkeit von der Annahme."
    ]
   ]
  ]
 },
 {
  "id": "civic-budget",
  "field": "Politische Bildung",
  "icon": "🏛️",
  "title": "Der fiktive Jugendrat",
  "goal": "Zuständigkeiten, Zielkonflikte und transparente Entscheidungen unterscheiden.",
  "stages": [
   [
    "Antrag",
    "Ein Jugendrat kann über ein fiktives Projektbudget von 1.000 Euro beraten.",
    "Was sollte vor einem Projektbeschluss geklärt werden?",
    [
     "Nur welches Projekt den schönsten Namen hat",
     "Zuständigkeit, Budget und Entscheidungskriterien"
    ],
    1,
    [
     "Ein Name beschreibt weder Nutzen noch Kosten.",
     "Die Entscheidung braucht einen klaren Rahmen und vergleichbare Kriterien."
    ]
   ],
   [
    "Priorisierung",
    "Projekt A kostet 600 Euro, Projekt B 500 Euro. Beide sind nicht teilbar.",
    "Kann der Rat beide aus dem Budget finanzieren?",
    [
     "Nein, zusammen kosten sie 1.100 Euro.",
     "Ja, jedes einzelne Projekt ist günstiger als 1.000 Euro."
    ],
    0,
    [
     "Das verfügbare Budget würde um 100 Euro überschritten.",
     "Die gemeinsame Finanzierung hängt von der Summe ab."
    ]
   ],
   [
    "Beratung",
    "Zwei Gruppen gewichten Zugänglichkeit und Reichweite unterschiedlich.",
    "Wie kann der Rat den Zielkonflikt transparent machen?",
    [
     "Eine unterschiedliche Gewichtung als Rechenfehler behandeln",
     "Kriterien, Gewichtung und Begründung offenlegen"
    ],
    1,
    [
     "Die Wahl der Kriterien und ihrer Bedeutung enthält Wertentscheidungen.",
     "So können die Beteiligten die Entscheidung nachvollziehen und diskutieren."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Nach der Entscheidung liegen neue Informationen zu einem Projekt vor.",
    "Wie kann ein vorher festgelegtes Überprüfungsverfahren helfen?",
    [
     "Neue Belege anhand derselben Kriterien bewerten",
     "Neue Daten unabhängig von ihrer Relevanz ignorieren"
    ],
    0,
    [
     "Transparente Kriterien erlauben nachvollziehbare Korrekturen.",
     "Entscheidungen können durch wesentlich veränderte Tatsachen überprüfungsbedürftig werden."
    ]
   ]
  ]
 },
 {
  "id": "contract-model",
  "field": "Rechtskunde · Grundbegriffe",
  "icon": "⚖️",
  "title": "Der fiktive Büchertausch",
  "goal": "Tatsachen, Normen und rechtliche Schlussfolgerungen in einem abstrakten Beispiel trennen.",
  "stages": [
   [
    "Sachverhalt",
    "In einem erfundenen Regelsystem gilt: Wer ein Buch ausleiht, muss es am vereinbarten Tag zurückgeben. Mia vereinbart Freitag.",
    "Was ist im Beispiel eine Tatsache?",
    [
     "Mia vereinbart Freitag als Rückgabetag.",
     "Alle Ausleihenden sind zur Rückgabe verpflichtet."
    ],
    0,
    [
     "Die Vereinbarung ist Teil des beschriebenen Sachverhalts.",
     "Das ist die abstrakte Regel, nicht die einzelne Tatsache."
    ]
   ],
   [
    "Norm",
    "Die Modellregel verlangt Rückgabe am vereinbarten Tag.",
    "Was beschreibt diese Regel?",
    [
     "Eine allgemeine Anforderung an Ausleihende",
     "Einen Bericht über Mias tatsächliches Verhalten"
    ],
    0,
    [
     "Die Regel legt fest, was bei einer Ausleihe geschehen soll.",
     "Die Regel sagt nicht, wann Mia das Buch tatsächlich zurückgibt."
    ]
   ],
   [
    "Anwendung",
    "Mia gibt das Buch am Samstag zurück; eine Ausnahme ist im Modell nicht vorgesehen.",
    "Wie ist der Fall nach der Modellregel einzuordnen?",
    [
     "Es liegt zwingend ein tatsächlicher Straftatbestand vor.",
     "Die vereinbarte Frist wurde überschritten."
    ],
    1,
    [
     "Die fiktive Rückgaberegel trifft keine solche strafrechtliche Aussage.",
     "Samstag liegt nach dem vereinbarten Freitag."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine zweite Modellregel erlaubt ausdrücklich eine vereinbarte Fristverlängerung.",
    "Was muss für den neuen Fall zusätzlich geklärt werden?",
    [
     "Ob das Buch einen blauen Einband hat",
     "Ob eine wirksame Verlängerung nach den Modellregeln vereinbart wurde"
    ],
    1,
    [
     "Die Farbe ist nach den beschriebenen Regeln unerheblich.",
     "Die Ausnahme kann die anzuwendende Frist verändern."
    ]
   ]
  ]
 },
 {
  "id": "data-distribution",
  "field": "Statistik · Lageparameter",
  "icon": "📈",
  "title": "Das Wartezeitenlabor",
  "goal": "Mittelwert und Median in kleinen Datenreihen interpretieren.",
  "stages": [
   [
    "Daten",
    "Fünf fiktive Wartezeiten sind 2, 3, 3, 4 und 18 Minuten.",
    "Welcher Wert ist der Median der fünf Zeiten?",
    [
     "3 Minuten",
     "6 Minuten"
    ],
    0,
    [
     "Der mittlere Wert der sortierten Reihe ist die dritte Beobachtung.",
     "Sechs Minuten ist hier das arithmetische Mittel."
    ]
   ],
   [
    "Mittelwert",
    "Die Summe der fünf Werte beträgt 30 Minuten.",
    "Welches arithmetische Mittel ergibt die Wartezeitreihe?",
    [
     "3 Minuten",
     "6 Minuten"
    ],
    1,
    [
     "Das ist der Median, nicht die Summe geteilt durch fünf.",
     "Dreißig geteilt durch fünf ergibt sechs Minuten."
    ]
   ],
   [
    "Ausreißer",
    "Der größte Wert wird von 18 auf 38 Minuten geändert.",
    "Was geschieht mit dem Median dieser Reihe?",
    [
     "Er wächst um 20 Minuten.",
     "Er bleibt bei 3 Minuten."
    ],
    1,
    [
     "Der Median übernimmt nicht einfach die Änderung eines Extremwerts.",
     "Die mittlere Position in der sortierten Reihe verändert sich nicht."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du möchtest typische Wartezeit und seltene lange Wartezeit gemeinsam sichtbar machen.",
    "Welche Darstellung liefert mehr Information?",
    [
     "Median, Mittelwert und Verteilung der Beobachtungen",
     "Nur ein Mittelwert ohne weitere Angaben"
    ],
    0,
    [
     "Diese Kombination zeigt typische Werte und ungewöhnlich lange Wartezeiten.",
     "Ein einzelner Lageparameter verdeckt die Verteilung."
    ]
   ]
  ]
 },
 {
  "id": "search-sort",
  "field": "Informatik · Algorithmen",
  "icon": "🔎",
  "title": "Die Nummernkartei",
  "goal": "Lineare und binäre Suche an einer sortierten Liste vergleichen.",
  "stages": [
   [
    "Kartei",
    "Die Liste enthält 2, 5, 8, 12, 17, 21, 29.",
    "Welche Voraussetzung erfüllt sie für eine klassische binäre Suche?",
    [
     "Die Zahlen sind aufsteigend sortiert.",
     "Alle Zahlen besitzen dieselbe Stellenzahl."
    ],
    0,
    [
     "Die Sortierung erlaubt es, nach einem Vergleich eine Hälfte auszuschließen.",
     "Binäre Suche benötigt keine einheitliche Stellenzahl."
    ]
   ],
   [
    "Erster Schritt",
    "Der gesuchte Wert ist 21; zuerst wird der mittlere Wert 12 geprüft.",
    "Welche Hälfte enthält den gesuchten Wert?",
    [
     "Die linke Hälfte mit kleineren Zahlen",
     "Die rechte Hälfte mit größeren Zahlen"
    ],
    1,
    [
     "Ein Wert größer als zwölf liegt nicht in dieser Hälfte.",
     "Die Ordnung erlaubt das Ausschließen der kleineren Werte."
    ]
   ],
   [
    "Zweiter Schritt",
    "Die rechte Hälfte enthält 17, 21, 29.",
    "Was ergibt der Vergleich mit ihrem mittleren Wert?",
    [
     "Der Wert wurde gefunden.",
     "Die gesamte Liste muss neu sortiert werden."
    ],
    0,
    [
     "Der mittlere Wert stimmt mit dem Suchziel überein.",
     "Die vorhandene Sortierung reicht bereits für den Treffer aus."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine andere Kartei ist nicht sortiert und soll nur einmal durchsucht werden.",
    "Welche Strategie benötigt keine vorausgehende Sortierung?",
    [
     "Unveränderte binäre Suche",
     "Lineare Suche"
    ],
    1,
    [
     "Ohne Ordnung lässt sich keine Hälfte zuverlässig ausschließen.",
     "Ein sequentieller Vergleich kann unsortierte Einträge prüfen."
    ]
   ]
  ]
 },
 {
  "id": "energy-balance",
  "field": "Physik · Energie",
  "icon": "⚡",
  "title": "Das virtuelle Energiekonto",
  "goal": "Energieformen, Umwandlungen und Wirkungsgrad bilanzieren.",
  "stages": [
   [
    "Modell",
    "Ein virtuelles Gerät nimmt 100 J Energie auf und gibt 70 J in der gewünschten Form ab.",
    "Wie groß ist sein Wirkungsgrad im betrachteten Betrieb?",
    [
     "30 Prozent",
     "70 Prozent"
    ],
    1,
    [
     "Das ist der Anteil, der nicht in der gewünschten Form abgegeben wird.",
     "Siebzig Joule geteilt durch hundert Joule ergibt 0,7."
    ]
   ],
   [
    "Bilanz",
    "Die übrigen 30 J werden als Wärme an die Umgebung übertragen.",
    "Was geschieht mit dieser Energie?",
    [
     "Sie wurde im Gerät vernichtet.",
     "Sie erscheint als andere Energieabgabe in der Bilanz."
    ],
    1,
    [
     "Die Energiebilanz berücksichtigt auch nicht gewünschte Energieformen.",
     "Energie verschwindet nicht, wenn sie in einer anderen Form abgegeben wird."
    ]
   ],
   [
    "Vergleich",
    "Ein zweites Modell erhält 200 J und gibt 150 J in gewünschter Form ab.",
    "Welches Modell nutzt den größeren Anteil der Eingangsenergie?",
    [
     "Das erste mit 70 Prozent",
     "Das zweite mit 75 Prozent"
    ],
    1,
    [
     "Das zweite erreicht 150 geteilt durch 200, also 75 Prozent.",
     "Sein Verhältnis gewünschter Ausgabe zu Eingang ist größer."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du vergleichst Geräte mit unterschiedlicher gewünschter Funktion.",
    "Was ist vor einem Wirkungsgradvergleich zu definieren?",
    [
     "Welche Energieausgabe als nützlich gilt und welche Systemgrenze verwendet wird",
     "Nur die Farbe der Geräte"
    ],
    0,
    [
     "Die Definition des Nutzens beeinflusst den berechneten Wirkungsgrad.",
     "Die Farbe definiert weder Nutzen noch Bilanzgrenze."
    ]
   ]
  ]
 },
 {
  "id": "plant-window",
  "field": "Biologie · Pflanzenphysiologie",
  "icon": "🌱",
  "title": "Das Gewächshausmodell",
  "goal": "Fotosynthese, Zellatmung und limitierende Faktoren verstehen.",
  "stages": [
   [
    "Licht",
    "In einem Modell erhalten zwei Pflanzen dieselbe Wassermenge, aber unterschiedlich viel Licht.",
    "Welche Funktion erfüllt Licht bei der Fotosynthese?",
    [
     "Es liefert direkt alle Kohlenstoffatome.",
     "Es liefert Energie für die lichtabhängigen Prozesse."
    ],
    1,
    [
     "Kohlenstoff für Zucker stammt hauptsächlich aus aufgenommenem Kohlenstoffdioxid.",
     "Lichtenergie ermöglicht die Umwandlung in chemisch gebundene Energie."
    ]
   ],
   [
    "Kohlenstoff",
    "Die Pflanzen nehmen Kohlenstoffdioxid aus der Umgebung auf.",
    "Wofür wird der Kohlenstoff im Grundmodell verwendet?",
    [
     "Zum Aufbau organischer Verbindungen",
     "Nur für die Bildung von Sauerstoffgas"
    ],
    0,
    [
     "Fixierter Kohlenstoff kann in Zucker und weiteren organischen Stoffen gespeichert werden.",
     "Das Kohlenstoffatom ist kein Bestandteil eines Sauerstoffmoleküls."
    ]
   ],
   [
    "Dunkelheit",
    "Ein Modelllauf betrachtet die Pflanze bei Dunkelheit.",
    "Welche Aussage über ihre Zellatmung ist richtig?",
    [
     "Zellatmung findet grundsätzlich nur bei direkter Sonneneinstrahlung statt.",
     "Sie kann auch bei Dunkelheit weiter stattfinden."
    ],
    1,
    [
     "Das verwechselt Zellatmung mit lichtabhängigen Prozessen der Fotosynthese.",
     "Zellatmung benötigt nicht unmittelbar Licht."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Mehr Licht steigert die Fotosyntheserate im Modell nicht weiter.",
    "Welche zusätzliche Hypothese ist plausibel?",
    [
     "Ein anderer Faktor wie CO₂-Angebot kann limitieren.",
     "Licht hat bei Fotosynthese niemals eine Funktion."
    ],
    0,
    [
     "Mehrere Faktoren können die erreichbare Fotosyntheserate begrenzen.",
     "Der Befund betrifft einen bestimmten Bereich der Bedingungen."
    ]
   ]
  ]
 },
 {
  "id": "grammar-editor",
  "field": "Deutsch · Textanalyse",
  "icon": "📝",
  "title": "Die Textredaktion",
  "goal": "Aussage, Begründung und sprachliche Wirkung untersuchen.",
  "stages": [
   [
    "Text",
    "Ein Entwurf beginnt: Die Schulbibliothek braucht einen ruhigen Arbeitsbereich.",
    "Welche Funktion erfüllt dieser Satz im argumentativen Text?",
    [
     "Eine These oder Forderung",
     "Ein konkreter empirischer Nachweis"
    ],
    0,
    [
     "Der Satz formuliert den Standpunkt, der begründet werden soll.",
     "Der Satz enthält keine Daten oder Beobachtung als Beleg."
    ]
   ],
   [
    "Begründung",
    "Die nächste Zeile lautet: Viele Lernende arbeiten dort an längeren Texten.",
    "Welche Beziehung kann sie zur These herstellen?",
    [
     "Sie beweist automatisch alle Behauptungen des Textes.",
     "Sie liefert einen möglichen Grund für konzentriertes Arbeiten."
    ],
    1,
    [
     "Eine einzelne Begründung belegt nicht jeden weiteren Satz.",
     "Der genannte Bedarf kann die Forderung nach Ruhe stützen."
    ]
   ],
   [
    "Sprache",
    "Der Autor schreibt: Die Bibliothek ist ein Hafen der Ruhe.",
    "Welches Stilmittel wird hier verwendet?",
    [
     "Eine Metapher",
     "Eine wörtliche Ortsbeschreibung eines Seehafens"
    ],
    0,
    [
     "Das Bild überträgt die Vorstellung von Schutz und Ruhe auf die Bibliothek.",
     "Der Bibliothek wird bildlich eine Eigenschaft eines Hafens zugeordnet."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Gegenargument weist auf den Bedarf an Gruppenarbeit hin.",
    "Wie wird der Text differenzierter?",
    [
     "Den Einwand aufgreifen und getrennte Arbeitszonen erwägen",
     "Das Gegenargument ohne Begründung streichen"
    ],
    0,
    [
     "Der Vorschlag nimmt beide Bedürfnisse in die Argumentation auf.",
     "Ein relevanter Einwand sollte sachlich behandelt werden."
    ]
   ]
  ]
 },
 {
  "id": "time-zone-model",
  "field": "Geographie · Erdrotation",
  "icon": "🌍",
  "title": "Die Weltuhr-Ausstellung",
  "goal": "Längengrade, Rotation und vereinfachte Zeitmodelle verstehen.",
  "stages": [
   [
    "Rotation",
    "Die Erde dreht sich näherungsweise in 24 Stunden einmal um ihre Achse.",
    "Wie viele Längengrade entsprechen im idealisierten Modell einer Stunde?",
    [
     "24 Grad",
     "15 Grad"
    ],
    1,
    [
     "Die Stundenzahl ist nicht die Zahl der Längengrade pro Stunde.",
     "Dreihundertsechzig Grad geteilt durch vierundzwanzig ergibt fünfzehn."
    ]
   ],
   [
    "Modellzeit",
    "Ort B liegt im Modell 30 Grad östlich von Ort A.",
    "Wie groß ist der idealisierte Unterschied der lokalen Sonnenzeit?",
    [
     "Zwei Stunden",
     "Eine Stunde"
    ],
    0,
    [
     "Weiter östlich wird derselbe Sonnenstand im Tagesverlauf früher erreicht.",
     "Dreißig Grad entsprechen bei fünfzehn Grad pro Stunde zwei Stunden."
    ]
   ],
   [
    "Zeitzone",
    "Reale Staaten verwenden gesetzlich festgelegte Zeitzonen.",
    "Warum kann die amtliche Zeit vom reinen Längengradmodell abweichen?",
    [
     "Die Erdrotation hält an Staatsgrenzen an.",
     "Zeitzonengrenzen berücksichtigen politische und praktische Entscheidungen."
    ],
    1,
    [
     "Die physikalische Rotation ist nicht von Staatsgrenzen abhängig.",
     "Die gesetzliche Zeit muss nicht exakt der lokalen Sonnenzeit entsprechen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine fiktive Uhr zeigt UTC+2, eine andere UTC−3.",
    "Wie groß ist die Differenz der angezeigten Ortszeiten zum selben Zeitpunkt?",
    [
     "Fünf Stunden",
     "Eine Stunde"
    ],
    0,
    [
     "Zwei minus minus drei ergibt fünf Stunden Differenz.",
     "Die Vorzeichen der beiden UTC-Abweichungen müssen berücksichtigt werden."
    ]
   ]
  ]
 },
 {
  "id": "museum-symmetry",
  "field": "Mathematik · Symmetrie",
  "icon": "🪞",
  "title": "Die Ornamentwerkstatt",
  "goal": "Spiegelung, Drehung und Invarianten erkennen.",
  "stages": [
   [
    "Muster",
    "Ein geometrisches Quadrat wird an einer Diagonalen gespiegelt.",
    "Bleibt seine Form als Ganzes unverändert?",
    [
     "Nein, es wird zu einem Rechteck mit ungleichen Seiten.",
     "Ja, die Diagonale ist eine Symmetrieachse des Quadrats."
    ],
    1,
    [
     "Eine Spiegelung erhält Längen und Winkel.",
     "Die Spiegelung bildet das Quadrat auf sich selbst ab."
    ]
   ],
   [
    "Drehung",
    "Das Quadrat wird um seinen Mittelpunkt gedreht.",
    "Welcher Winkel ist eine nichttriviale Drehsymmetrie?",
    [
     "90 Grad",
     "45 Grad"
    ],
    0,
    [
     "Jede Vierteldrehung bildet das Quadrat auf sich selbst ab.",
     "Eine Drehung um 45 Grad bildet die ursprüngliche Ausrichtung nicht auf sich ab."
    ]
   ],
   [
    "Vergleich",
    "Ein Rechteck hat unterschiedliche Seitenlängen.",
    "Welche Drehung um den Mittelpunkt bildet es auf sich selbst ab?",
    [
     "180 Grad",
     "90 Grad"
    ],
    0,
    [
     "Eine halbe Drehung erhält die Lage des Rechtecks als Ganzes.",
     "Eine Vierteldrehung vertauscht die unterschiedlich langen Seitenrichtungen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Ornament besteht aus einer Form und ihrem Spiegelbild.",
    "Welche Größe bleibt bei der Spiegelung des einzelnen Elements gleich?",
    [
     "Orientierung im Sinn einer Händigkeit",
     "Flächeninhalt"
    ],
    1,
    [
     "Eine Spiegelung kann die Orientierung umkehren.",
     "Spiegelungen sind längen- und flächenerhaltende Abbildungen."
    ]
   ]
  ]
 },
 {
  "id": "measurement-lab",
  "field": "Messtechnik",
  "icon": "📏",
  "title": "Das Präzisionslabor",
  "goal": "Auflösung, Wiederholbarkeit und systematische Abweichung unterscheiden.",
  "stages": [
   [
    "Geräte",
    "Zwei virtuelle Anzeigen geben 10,2 cm und 10,24 cm aus.",
    "Was beschreibt die zusätzliche Dezimalstelle zunächst?",
    [
     "Automatisch einen kleineren systematischen Fehler",
     "Eine feinere angezeigte Auflösung"
    ],
    1,
    [
     "Die Abweichung von einer Referenz muss gesondert geprüft werden.",
     "Mehr Stellen unterscheiden kleinere angezeigte Werte, beweisen aber keine höhere Richtigkeit."
    ]
   ],
   [
    "Wiederholung",
    "Ein Gerät zeigt mehrfach denselben Wert 10,20 cm.",
    "Welche Eigenschaft deutet das an?",
    [
     "Gute Wiederholbarkeit unter diesen Bedingungen",
     "Garantierte Übereinstimmung mit einem Referenzwert"
    ],
    0,
    [
     "Gleiche Anzeigen sprechen für geringe Streuung in dieser Messreihe.",
     "Wiederholbarkeit ist nicht dasselbe wie Richtigkeit."
    ]
   ],
   [
    "Referenz",
    "Ein bekannter Referenzwert beträgt 10,00 cm; das Gerät zeigt wiederholt 10,20 cm.",
    "Welche Abweichung wird beobachtet?",
    [
     "+0,20 cm",
     "−0,20 cm"
    ],
    0,
    [
     "Messwert minus Referenzwert ergibt plus null Komma zwei Zentimeter.",
     "Der angezeigte Messwert liegt oberhalb der Referenz."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein zweiter Referenzwert ergibt eine andere Abweichung.",
    "Was sollte vor einer Korrektur über den gesamten Messbereich geprüft werden?",
    [
     "Ob die Gerätefarbe gleich bleibt",
     "Die Abweichung bei mehreren Referenzwerten"
    ],
    1,
    [
     "Die Farbe beschreibt nicht den Verlauf des Messfehlers.",
     "Der Fehler kann vom Messwert abhängen und ist nicht zwingend konstant."
    ]
   ]
  ]
 },
 {
  "id": "design-prototype",
  "field": "Produktgestaltung · Nutzerforschung",
  "icon": "🧩",
  "title": "Das Prototypenstudio",
  "goal": "Annahmen, Aufgabenbeobachtung und iterative Gestaltung unterscheiden.",
  "stages": [
   [
    "Hypothese",
    "Ein Prototyp besitzt zwei unterschiedliche Suchoberflächen.",
    "Wie formulierst du eine überprüfbare Frage?",
    [
     "Welche Oberfläche ist für alle Menschen für immer perfekt?",
     "Mit welcher Oberfläche finden Testpersonen einen vorgegebenen Eintrag zuverlässiger?"
    ],
    1,
    [
     "Die Formulierung ist unbeschränkt und besitzt keine klaren Messkriterien.",
     "Eine definierte Aufgabe ermöglicht einen vergleichbaren Test."
    ]
   ],
   [
    "Test",
    "Testpersonen sollen denselben Eintrag in beiden Varianten finden.",
    "Warum sollten die Aufgaben vergleichbar sein?",
    [
     "Unterschiede in der Aufgabe könnten die Auswertung verzerren.",
     "Weil unterschiedliche Aufgaben niemals Informationen liefern."
    ],
    0,
    [
     "Eine ähnliche Schwierigkeit erleichtert die Zuordnung zur Gestaltung.",
     "Verschiedene Aufgaben können nützlich sein, müssen aber berücksichtigt werden."
    ]
   ],
   [
    "Beobachtung",
    "Eine Variante ist schneller, führt jedoch häufiger zu falschen Treffern.",
    "Was zeigt diese Auswertung?",
    [
     "Schnelligkeit ist immer das einzige Qualitätsmerkmal.",
     "Es besteht möglicherweise ein Zielkonflikt zwischen Tempo und Genauigkeit."
    ],
    1,
    [
     "Fehlerquote und weitere Kriterien können ebenfalls wichtig sein.",
     "Beide Messgrößen sollten bei der Entscheidung berücksichtigt werden."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du verbesserst die Fehlermeldung im langsameren Prototyp.",
    "Wie prüfst du die Wirkung der Änderung?",
    [
     "Die Verbesserung allein aus dem neuen Aussehen ableiten",
     "Mit vergleichbaren Aufgaben erneut testen und beide Messgrößen erfassen"
    ],
    1,
    [
     "Eine Designänderung garantiert noch keinen besseren Nutzungserfolg.",
     "Ein Wiederholungstest macht Veränderungen in Tempo und Genauigkeit sichtbar."
    ]
   ]
  ]
 },
 {
  "id": "exchange-desk",
  "field": "Spanisch · Alltag",
  "icon": "🇪🇸",
  "title": "Die spanische Informationsstelle",
  "goal": "Ortsfragen, Uhrzeiten und höfliche Bitten im Alltag einsetzen.",
  "stages": [
   [
    "Anfrage",
    "Du suchst einen fiktiven Bahnhof in einer Stadt.",
    "Welche spanische Frage erkundigt sich nach seinem Ort?",
    [
     "¿Dónde está la estación?",
     "¿Cuánto cuesta la estación?"
    ],
    0,
    [
     "Dónde fragt nach einem Ort; está bezeichnet hier die Lage.",
     "Cuánto cuesta fragt nach einem Preis."
    ]
   ],
   [
    "Zeitplan",
    "Ein Schild lautet: El museo abre a las diez.",
    "Was steht auf dem Schild?",
    [
     "Das Museum öffnet um zehn.",
     "Das Museum schließt um zehn."
    ],
    0,
    [
     "A las diez benennt hier den Öffnungszeitpunkt.",
     "Abre bedeutet öffnet und nicht schließt."
    ]
   ],
   [
    "Bitte",
    "Du möchtest einen Stadtplan am Informationsschalter.",
    "Welche spanische Bitte ist passend?",
    [
     "Soy un mapa, por favor.",
     "Quisiera un mapa, por favor."
    ],
    1,
    [
     "Soy bedeutet ich bin und drückt keine Bestellung aus.",
     "Quisiera formuliert einen höflichen Wunsch; un mapa ist ein Stadtplan."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Hinweis lautet: La oficina está cerrada los domingos.",
    "Welche Einschränkung wird angegeben?",
    [
     "Die Informationsstelle öffnet ausschließlich sonntags.",
     "Die Informationsstelle ist sonntags geschlossen."
    ],
    1,
    [
     "Cerrada bedeutet geschlossen.",
     "Los domingos bezeichnet hier die wiederkehrenden Sonntage."
    ]
   ]
  ]
 }
];
let adventureOpenId=null;
// Persist a separate local draft per scenario; never treat it as mastery.
function checkedAdventureRun(run,a){
 if(!run||!a||run.version!==(a.version||1)||!Array.isArray(run.answers)||run.answers.length>a.stages.length)return null;
 const valid=(v,i)=>Number.isInteger(v)&&v>=0&&v<a.stages[i][3].length;
 if(!run.answers.every((v,i)=>valid(v,i)))return null;
 if(run.picked!==null&&(run.answers.length===a.stages.length||!valid(run.picked,run.answers.length)))return null;
 return run;
}
const savedAdventure=a=>checkedAdventureRun(state.adventureRuns?.[a.id],a);
function saveAdventure(a,run){state={...state,adventureRuns:{...state.adventureRuns,[a.id]:run}};persist();}
function adventureButton(a){
 const r=savedAdventure(a);
 if(!r)return button('Adventure starten','playAdventureStart','primary',a.id);
 const done=r.answers.length===a.stages.length;
 return '<small>'+ (done?'Abgeschlossen · freiwillige Auswertung':r.answers.length+' / '+a.stages.length+' Entscheidungen abgeschlossen')+'</small>'+button(done?'Auswertung ansehen':'Adventure fortsetzen','playAdventureResume','primary',a.id);
}
function adventureCards(){return '<section class="nova-adventures"><div class="eyebrow">NOVA · Learning Adventures</div><h2>Wissen erleben</h2><p>Entscheide in einer zusammenhängenden Situation und erhalte erklärendes Feedback. Ohne Zeitdruck.</p><div class="play-grid">'+LEARNING_ADVENTURES.map(a=>'<article class="card nova-adventure"><span class="adventure-icon" aria-hidden="true">'+esc(a.icon)+'</span><div class="eyebrow">'+esc(a.field)+'</div><h3>'+esc(a.title)+'</h3><p>'+esc(a.goal)+'</p><small>'+a.stages.length+' Entscheidungen · Lernentwurf</small>'+adventureButton(a)+'</article>').join('')+'</div></section>';}
function adventureView(){
 const a=LEARNING_ADVENTURES.find(x=>x.id===adventureOpenId),r=a&&savedAdventure(a);if(!r){adventureOpenId=null;return playView()}
 const i=r.answers.length,total=a.stages.length;
 const back=button('‹ Alle Missionen','playAdventureBack','ghost');
 if(i===total){const right=r.answers.filter((v,j)=>v===a.stages[j][4]).length;return back+heading('Learning Adventure · Abschluss',a.title,right+' von '+total+' Entscheidungen richtig. Die Ergebnisse dienen deiner Selbstkontrolle.')+'<section class="card"><h2>Dein Rückblick</h2>'+a.stages.map((s,j)=>'<div class="line"><strong>'+esc(s[0])+'</strong><p>'+esc(s[5][r.answers[j]])+'</p><small>Passende Lösung: '+esc(s[3][s[4]])+'</small></div>').join('')+'<p class="muted">Keine XP und kein Langzeit-Kompetenznachweis für diese Auswahlaufgaben. Trainiere anschließend selbstständigen Abruf im Lernsystem.</p><div class="actions">'+button('Adventure wiederholen','playAdventureStart','primary',a.id)+button('Weitere Lerngebiete','nav','ghost','entdecken')+'</div></section>'}
 const [title,context,prompt,options,correct,feedback]=a.stages[i];
 return back+heading(a.field+' · Learning Adventure',a.title,a.goal)+'<section class="card adventure-stage"><div class="row between"><span class="eyebrow">Abschnitt '+(i+1)+' / '+total+'</span><span class="pill">'+esc(title)+'</span></div><div class="bar" role="progressbar" aria-label="Adventure-Fortschritt" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+i+'"><span style="width:'+100*i/total+'%"></span></div><p class="adventure-context">'+esc(context)+'</p><h2>'+esc(prompt)+'</h2>'+(r.picked===null?options.map((o,j)=>button(o,'playAdventureChoose','option',j)).join(''):'<div class="callout" id="adventureFeedback" role="status"><strong>'+ (r.picked===correct?'Passende Entscheidung':'Noch nicht passend')+'</strong><p>'+esc(feedback[r.picked])+'</p><p><strong>Passende Lösung:</strong> '+esc(options[correct])+'</p>'+button(i===total-1?'Auswertung ansehen':'Weiter','playAdventureNext','primary')+'</div>')+'</section><p class="muted">Freiwilliger Lernentwurf · keine automatische Kompetenzbewertung.</p>';
}
function adventureAction(action,id){
 if(!action.startsWith('playAdventure'))return false;
 if(action==='playAdventureStart'||action==='playAdventureResume'){
  const a=LEARNING_ADVENTURES.find(x=>x.id===id);
  if(a){
   if(action==='playAdventureStart')saveAdventure(a,{version:a.version||1,answers:[],picked:null});
   if(savedAdventure(a)){adventureOpenId=a.id;render();window.scrollTo(0,0)}
  }return true;
 }
 if(action==='playAdventureBack'){adventureOpenId=null;render();return true}
 const a=LEARNING_ADVENTURES.find(x=>x.id===adventureOpenId),r=a&&savedAdventure(a),s=r&&a.stages[r.answers.length];if(!s)return true;
 if(action==='playAdventureChoose'&&r.picked===null){const i=Number(id);if(Number.isInteger(i)&&i>=0&&i<s[3].length){saveAdventure(a,{...r,picked:i});render()}}
 if(action==='playAdventureNext'&&r.picked!==null){saveAdventure(a,{...r,answers:[...r.answers,r.picked],picked:null});render()}
 return true;
}
function playView(){
 if(!playEnabled())return heading('NOVA PLAY','Spielmodus deaktiviert','Dein Lernfortschritt bleibt erhalten.')+button('Einstellungen','nav','primary','settings');
 if(adventureOpenId)return adventureView();
 let p=playPoints(nodes,state);
 return heading('NOVA PLAY','Dein Wissensabenteuer','Freiwillige Missionen ohne Zeitdruck, Strafmechanismen oder tägliche Pflicht.')+
 '<section class="card play-hero"><div><div class="eyebrow">Entdecken · Anwenden · Meistern</div><h2>Level '+p.level+'</h2><p>'+p.xp+' XP aus '+p.count+' unterschiedlichen selbstständig richtig gelösten Aufgabenfamilien.</p><div class="bar" role="progressbar" aria-label="XP zum nächsten Level" aria-valuenow="'+p.progress+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+p.progress+'%"></span></div><small>'+p.progress+' / 100 XP · '+p.subjects+' Wissensgebiete mit selbstständigen Lösungen</small></div><span class="play-orbit" aria-hidden="true">✦</span></section>'+
 '<div class="card play-controls"><div><label for="playSubject">Fach für Quest, Boss und Mastery</label><select id="playSubject">'+subjects.map(s=>'<option value="'+s.id+'" '+(state.goals[0]===s.id?'selected':'')+'>'+esc(s.title)+'</option>').join('')+'</select></div><div><label for="playCount">Aufgaben pro Mission</label><select id="playCount"><option value="5">5</option><option value="8" selected>8</option><option value="12">12</option></select></div></div>'+
 adventureCards()+'<h2>Missionen</h2><div class="play-grid">'+PLAY_MODES.map(([id,t,d],i)=>'<article class="card play-mode"><span class="eyebrow">MISSION '+String(i+1).padStart(2,'0')+'</span><h3>'+esc(t)+'</h3><p>'+esc(d)+'</p>'+button('Öffnen','playLaunch','primary',id)+'</article>').join('')+'</div>'+
 fieldMissionEntry()+
 '<h2>Persönliche Meilensteine</h2><div class="grid">'+[[p.count>=1,'Erster Funke','Eine Aufgabenfamilie selbstständig richtig gelöst.'],[p.count>=10,'Wissenssammler','Zehn unterschiedliche Aufgabenfamilien.'],[p.subjects>=5,'Brückenbauer','Eigenständige Lösungen in fünf Wissensgebieten.']].map(([done,t,d])=>'<div class="card"><small>'+(done?'✓ Erreicht':'Optionales Ziel')+'</small><h3>'+esc(t)+'</h3><p>'+esc(d)+'</p></div>').join('')+'</div><p class="muted">XP zählen nur unterschiedliche Aufgabenfamilien mit selbstständigen freien oder numerischen richtigen Antworten. Keine XP für Wiederholungsklicks, Auswahlfragen oder offene Selbstkontrolle. XP sind kein wissenschaftlich zertifizierter Kompetenznachweis.</p>';
}
function labView(){
 if(!playEnabled())return playView();
 const configs={parabola:['Parabel','Koeffizient a',-2,2,.25,'Was ist y bei x = 2?','s14-n1'],probability:['Zwei unabhängige Versuche','Trefferwahrscheinlichkeit p',0,1,.05,'Wie groß ist die Wahrscheinlichkeit für genau einen Treffer?','s17-k14-total-probability-lesson'],scale:['Flächenskalierung','Seitenlänge / Streckfaktor k',.5,3,.25,'Welche Fläche besitzt das Quadrat?','s13-k14-similarity-coordinate-lesson']};
 const [t,label,min,max,step,prompt,lesson]=configs[labKind],m=labModel(labKind,labValue),sx=x=>labKind==='parabola'?150+x*60:labKind==='probability'?50+x*100:45+x*70,sy=y=>labKind==='parabola'?110-y*12:labKind==='probability'?190-y*145:200-y*50;
 const graph=labKind==='probability'?m.points.map(([x,y])=>'<rect x="'+(sx(x)-25)+'" y="'+sy(y)+'" width="50" height="'+(190-sy(y))+'" rx="4" fill="var(--accent)"/><text x="'+sx(x)+'" y="211" text-anchor="middle" fill="currentColor">'+x+'</text>').join(''):'<polyline points="'+m.points.map(([x,y])=>sx(x)+','+sy(y)).join(' ')+'" fill="'+(labKind==='scale'?'var(--surface2)':'none')+'" stroke="var(--accent)" stroke-width="3"/>';
 const axes=labKind==='parabola'?'<path d="M20 110H280M150 12V208" stroke="var(--muted)" stroke-width="1"/>':'<path d="M25 200H280M25 15V200" stroke="var(--muted)" stroke-width="1"/>';
 return heading('NOVA PLAY · LAB','Knowledge Lab','Verändere einen Modellparameter, stelle eine Vermutung auf und prüfe sie.')+'<div class="actions">'+button('‹ Alle Missionen','nav','ghost','play')+Object.entries(configs).map(([k,v])=>button(v[0],'playLabKind',k===labKind?'primary':'',k)).join('')+'</div><section class="card play-lab"><h2>'+esc(t)+'</h2><label for="playLabSlider">'+esc(label)+': <output id="playLabOutput">'+m.x.toLocaleString('de-DE')+'</output></label><input id="playLabSlider" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+m.x+'"><svg viewBox="0 0 300 220" role="img" aria-label="'+esc(t)+' – Modellgrafik">'+axes+graph+'</svg><h3>'+esc(prompt)+'</h3><label for="playPrediction">Deine Vermutung (optional)</label><input id="playPrediction" autocomplete="off" value="'+esc(labPrediction)+'" placeholder="Vermutung eingeben">'+button(labRevealed?'Lösung verbergen':'Modell auswerten','playReveal','primary')+(labRevealed?'<div class="callout"><strong>'+esc(m.answer)+'</strong><p>'+esc(m.why)+'</p></div>':'')+(node(lesson)?'<div class="actions">'+button('Passende Lektion öffnen','start','ghost',lesson)+'</div>':'')+'<small>Exploration ohne Bewertung. Kompetenznachweise entstehen in der passenden Lektion.</small></section>';
}
function playAction(action,id){
 if(action==='playToggle'){state={...state,playEnabled:!playEnabled()};persist();render();return true}
 if(!action.startsWith('play'))return false;if(!playEnabled())return true;if(adventureAction(action,id))return true;
 if(action==='playLaunch'){
  if(id==='lab'){labKind='parabola';labValue=1;labPrediction='';labRevealed=false;nav('lab');return true}
  let p=planPlay(id,nodes,state,$('playSubject')?.value,$('playCount')?.value);
  if(!p.node){msg(id==='mastery'?'Noch keine geeigneten selbstständigen Lösungen von vor mindestens einem Tag in diesem Fach.':'Keine passenden unpausierten Lerninhalte verfügbar.');return true}
  msg('');if(id==='mystery'){start(p.node);return true}start(p.node,'play-'+id,null,p.tasks);return true;
 }
 if(action==='playLabKind'&&['parabola','probability','scale'].includes(id)){labKind=id;labValue=id==='probability'?.5:1;labPrediction='';labRevealed=false;render();return true}
 if(action==='playReveal'){labRevealed=!labRevealed;render();return true}return true;
}
function playSummary(s,top){
 let p=playPoints(nodes,state),right=s.answers.filter(x=>x===1).length,wrong=s.answers.filter(x=>x===0).length;
 return top+heading('NOVA PLAY',playName(s.mode)+' abgeschlossen','Deine Mission ist beendet. Nutze das Feedback oder lege eine Pause ein.')+'<div class="grid">'+metric('Richtig',right,'Automatisch bewertete Lösungen')+metric('Noch nicht richtig',wrong,'Gelegenheit zur Verbesserung')+metric('Offen / übersprungen',s.answers.length-right-wrong,'Keine automatische Bewertung')+'</div><div class="card"><h3>Dein Wissenslevel: '+p.level+'</h3><p>'+p.xp+' XP. Geeignete Wiederholungen wurden im Lernsystem eingeplant.</p><div class="actions">'+button('Missionen','nav','primary','play')+button('Wiederholungen','nav','ghost','wiederholen')+button('Zum Lernraum','nav','ghost','heute')+'</div></div></div>';
}
if(typeof module!=='undefined'&&module.exports)module.exports={planPlay,playPoints,labModel,LEARNING_ADVENTURES,checkedAdventureRun};

/* Active learning components. Authored tasks retain their original IDs and Engine grading. */
function activeSelection(q,answer,action,id){
 let a;try{a=JSON.parse(answer)}catch{a=[]}if(!Array.isArray(a))a=[];
 const valid=i=>Number.isInteger(i)&&i>=0&&i<q.options.length;
 if(q.type==='order'){
  a=a.filter(valid).filter((x,i,arr)=>arr.indexOf(x)===i);
  if(action==='undo')return a.slice(0,-1);
  if(action==='reset')return [];
  if(action==='add'&&valid(id)&&!a.includes(id))return [...a,id];
  return a;
 }
 if(q.type==='match'){
  a=Array.from({length:q.left.length},(_,i)=>valid(a[i])?a[i]:null);
  if(action==='reset')return a.map(()=>null);
  if(action==='pair'&&Array.isArray(id)&&Number.isInteger(id[0])&&id[0]>=0&&id[0]<a.length&&valid(id[1]))a[id[0]]=id[1];
  return a;
 }
 return a;
}
const ACTIVE_PREDICTIONS={
 triangle:{target:60,prompt:'Wenn α = 60° und β = 40° sind: Wie groß ist γ (in Grad)?',answer:80,why:'180 − 60 − 40 = 80.'},
 function:{target:2,prompt:'Für f(x) = 2x²: Welchen Wert hat f(2)?',answer:8,why:'2 × 2² = 8.'},
 median:{target:100,prompt:'Wie groß ist der Median der Werte 1, 2, 3, 4, 100?',answer:3,why:'Der dritte Wert der sortierten Liste bleibt 3.'},
 force:{target:9,prompt:'Im Modell wirken 9 N nach rechts und 3 N nach links. Wie groß ist die resultierende Kraft nach rechts (N)?',answer:6,why:'9 − 3 = 6 N.'},
 atom:{target:8,prompt:'Kohlenstoff besitzt 6 Protonen. Welche Massenzahl ergeben 8 Neutronen?',answer:14,why:'6 + 8 = 14; die Ordnungszahl bleibt 6.'},
 chromosomes:{target:1,prompt:'Wie viele Chromatiden hat die Modellzelle mit vier Chromosomen nach der DNA-Verdopplung?',answer:8,why:'Vier Chromosomen mit je zwei Chromatiden ergeben acht Chromatiden.'},
 albedo:{target:70,prompt:'Von 100 Strahlungseinheiten werden 70 reflektiert. Wie viele werden im vereinfachten Modell absorbiert?',answer:30,why:'100 − 70 = 30.'},
 density:{target:100,prompt:'10.000 Menschen leben auf 100 km². Wie viele Einwohner pro km² sind das?',answer:100,why:'10.000 / 100 = 100.'},
 unitCircle:{target:90,prompt:'Welchen Wert hat sin(90°)?',answer:1,why:'Am oberen Punkt des Einheitskreises ist die y-Koordinate 1.'},
 gasLaw:{target:4,prompt:'Bei konstantem pV = 200 kPa·L: Wie groß ist der Druck bei 4 L (kPa)?',answer:50,why:'200 / 4 = 50 kPa.'},
 calibration:{target:3,prompt:'Ein Sensor folgt y = 2x + 3. Welches Signal liefert x = 4?',answer:11,why:'2 × 4 + 3 = 11.'},
 headway:{target:20,prompt:'Bei gleichmäßigen 20 Minuten Takt und zufälliger Ankunft: Wie groß ist die mittlere Wartezeit (Minuten)?',answer:10,why:'Bei gleichverteilter Ankunft ist der Mittelwert des Intervalls 10.'},
 alphaBlend:{target:50,prompt:'Welche lineare Mischung ergibt 50 % von 0,8 und 50 % von 0,2?',answer:.5,why:'0,5 × 0,8 + 0,5 × 0,2 = 0,5.'},
 effectiveStress:{target:40,prompt:'Im vereinfachten Modell beträgt die Gesamtspannung 100 kPa, der Porenwasserdruck 40 kPa. Wie groß ist die effektive Spannung (kPa)?',answer:60,why:'100 − 40 = 60 kPa.'}
};
function evaluatePrediction(config,value){
 const v=String(value??'').trim();
 if(!config||!(/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/).test(v))return null;
 return Math.abs(Number(v.replace(',','.'))-config.answer)<1e-8;
}
function activeControl(label,action,id,pressed=false,disabled=false){
 return '<button type="button" class="active-tile'+(pressed?' active-selected':'')+'" data-action="'+esc(action)+'" data-id="'+esc(id)+'" aria-pressed="'+pressed+'"'+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
}
function activeStructuredView(q,s){
 let a=activeSelection(q,s.answer,'read'),locked=s.stage==='feedback';
 if(q.type==='order'){
  return '<section class="active-exercise" aria-label="Reihenfolge zusammenbauen"><div class="eyebrow">Bausteine · Reihenfolge</div><p>Wähle die Bausteine nacheinander. Du kannst Schritte rückgängig machen.</p><ol class="active-sequence" aria-label="Deine Reihenfolge">'+a.map(i=>'<li>'+esc(q.options[i])+'</li>').join('')+'</ol><div class="active-tiles">'+q.options.map((o,i)=>activeControl(o,'activeOrder',i,a.includes(i),locked||a.includes(i))).join('')+'</div><div class="actions">'+activeControl('Letzten Schritt entfernen','activeOrder','undo',false,locked||!a.length)+activeControl('Neu beginnen','activeOrder','reset',false,locked||!a.length)+'</div><small role="status">'+a.length+' von '+q.options.length+' Bausteinen gesetzt</small></section>';
 }
 if(q.type==='match'){
  const picked=s.activePick?.item===q.id?s.activePick.left:null;
  return '<section class="active-exercise" aria-label="Wissensverbindungen"><div class="eyebrow">Wissensnetz · Zuordnen</div><p>Wähle links einen Begriff und rechts seine Verbindung. Eine Zuordnung lässt sich jederzeit ersetzen.</p><div class="active-match"><div><strong>Begriffe</strong>'+q.left.map((l,i)=>activeControl(l+(a[i]!==null?' → '+q.options[a[i]]:''),'activeMatchLeft',i,picked===i,locked)).join('')+'</div><div><strong>Verbindungen</strong>'+q.options.map((o,i)=>activeControl(o,'activeMatchRight',i,picked!==null&&a[picked]===i,locked||picked===null)).join('')+'</div></div><div class="actions">'+activeControl('Verbindungen zurücksetzen','activeMatchReset','',false,locked)+'</div><small role="status">'+a.filter(i=>i!==null).length+' von '+q.left.length+' Verbindungen gesetzt</small></section>';
 }
 return '';
}
function activePredictionView(mode){
 const c=ACTIVE_PREDICTIONS[mode];if(!c||!session)return '';
 const saved=session.activePredictions?.[session.nid+':'+mode];
 return '<section class="active-exercise active-prediction"><div class="eyebrow">Entdecken · Vorhersage</div><h3>'+esc(c.prompt)+'</h3><label for="activePredictionAnswer">Deine Vorhersage</label><input id="activePredictionAnswer" type="text" inputmode="decimal" autocomplete="off" value="'+esc(saved?.answer||'')+'"'+(saved?' disabled':'')+'>'+ (saved?'<div class="feedback" role="status"><strong>'+ (saved.correct?'Vorhersage stimmt':'Vergleiche deine Vermutung')+'</strong><p>'+esc(c.why)+'</p><small>Das Modell zeigt jetzt den Zielwert. Geführter Selbstcheck, kein Kompetenznachweis.</small></div>'+button('Neu vorhersagen','activePredictionReset','ghost',mode):button('Vorhersage prüfen und Modell einstellen','activePredictionSubmit','primary',mode))+'</section>';
}
function activeAction(action,id){
 if(!action.startsWith('active'))return false;
 const s=session;if(!s)return true;
 if(action==='activePredictionSubmit'||action==='activePredictionReset'){
  const c=ACTIVE_PREDICTIONS[id],n=node(s.nid);if(!c||s.stage!=='intro'||n?.infinityVisual!==id)return true;
  const key=s.nid+':'+id;s.activePredictions??={};
  if(action==='activePredictionReset'){delete s.activePredictions[key];msg('');render();$('activePredictionAnswer')?.focus();return true}
  const answer=$('activePredictionAnswer')?.value||'',correct=evaluatePrediction(c,answer);
  if(correct===null){msg('Bitte gib eine Zahl ein.');return true}
  s.activePredictions[key]={answer:answer.slice(0,100),correct};msg('');render();return true;
 }
 if(s.stage!=='question')return true;
 const t=s.tasks[s.index],q=getItem(node(t.node),t.item);if(!q)return true;
 if(q.type==='order'&&action==='activeOrder'){
  s.answer=JSON.stringify(activeSelection(q,s.answer,['undo','reset'].includes(id)?id:'add',Number(id)));
 }else if(q.type==='match'){
  if(action==='activeMatchLeft'&&Number.isInteger(Number(id))&&Number(id)>=0&&Number(id)<q.left.length){s.activePick={item:q.id,left:Number(id)}}
  else if(action==='activeMatchRight'&&s.activePick?.item===q.id){s.answer=JSON.stringify(activeSelection(q,s.answer,'pair',[s.activePick.left,Number(id)]));s.activePick=null}
  else if(action==='activeMatchReset'){s.answer=JSON.stringify(activeSelection(q,s.answer,'reset'));s.activePick=null}
  else return true;
 }else return true;
 msg('');render();
 const controls=Array.from(document.querySelectorAll('.active-exercise button:not(:disabled)'));
 const preferred=action==='activeMatchLeft'?'activeMatchRight':action==='activeMatchRight'?'activeMatchLeft':action;
 (controls.find(b=>b.dataset.action===preferred&&b.dataset.id===id)||controls.find(b=>b.dataset.action===preferred)||controls[0]||document.querySelector('[data-action="submit"]'))?.focus();
 return true;
}
if(typeof module!=='undefined'&&module.exports)module.exports={activeSelection,ACTIVE_PREDICTIONS,evaluatePrediction};

/* Authored, static educational diagrams. No remote assets, user markup or script. */
const NOVA_STATIC_DIAGRAMS=[
 {
  "id": "critical-path",
  "node": "s166-2x04-critical-path",
  "title": "Zwei parallele Projektpfade",
  "purpose": "Erklärt den längsten abhängigen Weg und den zeitlichen Puffer.",
  "alt": "Start verzweigt zu A drei Tage und B zwei Tage. Beide führen zu C einem Tag. Der längere Pfad A und C dauert vier Tage, B besitzt einen Tag Puffer.",
  "caption": "A und B können gleichzeitig beginnen. C wartet auf beide; der längere Pfad bestimmt die früheste Gesamtdauer.",
  "svg": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M58 90 L125 43 M58 90 L125 137 M232 43 L304 90 M232 137 L304 90 M383 90 H430\"/><path d=\"M58 90 L125 43 M232 43 L304 90 M383 90 H430\" stroke=\"var(--accent)\" stroke-width=\"4\"/></g><g stroke=\"currentColor\" fill=\"var(--card)\"><rect x=\"4\" y=\"72\" width=\"54\" height=\"36\" rx=\"8\"/><rect x=\"125\" y=\"22\" width=\"107\" height=\"42\" rx=\"8\"/><rect x=\"125\" y=\"116\" width=\"107\" height=\"42\" rx=\"8\"/><rect x=\"304\" y=\"70\" width=\"79\" height=\"40\" rx=\"8\"/></g><g fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\"><text x=\"31\" y=\"94\">Start</text><text x=\"179\" y=\"47\">A · 3 Tage</text><text x=\"179\" y=\"141\">B · 2 Tage</text><text x=\"344\" y=\"94\">C · 1 Tag</text><text x=\"408\" y=\"72\">Ende</text><text x=\"220\" y=\"185\">Kritischer Pfad A + C = 4 Tage</text></g>"
 },
 {
  "id": "open-interval",
  "node": "s176-2x05-open-sets",
  "title": "Offenes Intervall und innere Umgebung",
  "purpose": "Zeigt den Unterschied zwischen einem offenen Rand und einem inneren Punkt.",
  "alt": "Zahlengerade von null bis vier. Offene Kreise bei eins und drei markieren das offene Intervall. Punkt zwei liegt darin, mit kleiner Umgebung von 1,5 bis 2,5.",
  "caption": "Für den inneren Punkt 2 existiert eine vollständig enthaltene Umgebung. Die Randpunkte 1 und 3 gehören nicht zum offenen Intervall.",
  "svg": "<path d=\"M30 105 H410\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M125 105 H315\" stroke=\"var(--accent)\" stroke-width=\"5\"/><path d=\"M172.5 68 H267.5 M172.5 63 V73 M267.5 63 V73\" stroke=\"currentColor\" stroke-width=\"2\"/><g fill=\"var(--card)\" stroke=\"var(--accent)\" stroke-width=\"3\"><circle cx=\"125\" cy=\"105\" r=\"7\"/><circle cx=\"315\" cy=\"105\" r=\"7\"/></g><circle cx=\"220\" cy=\"105\" r=\"5\" fill=\"currentColor\"/><g fill=\"currentColor\" font-size=\"13\" text-anchor=\"middle\"><text x=\"30\" y=\"135\">0</text><text x=\"125\" y=\"135\">1</text><text x=\"220\" y=\"135\">2</text><text x=\"315\" y=\"135\">3</text><text x=\"410\" y=\"135\">4</text><text x=\"220\" y=\"54\">Umgebung (1,5; 2,5)</text><text x=\"220\" y=\"165\">Offenes Intervall (1; 3)</text></g>"
 },
 {
  "id": "lake-zones",
  "node": "s155-2x04-thermal",
  "title": "Thermische Schichtung eines Sees",
  "purpose": "Verknüpft Wasserschichten mit dem typischen sommerlichen Temperaturgradienten.",
  "alt": "Seequerschnitt mit oberem warmem Epilimnion, mittlerem Metalimnion mit starkem Temperaturabfall und tiefem kühlerem Hypolimnion. Schematisch, ohne konkrete Messwerte.",
  "caption": "Schematischer sommerlicher Schichtungsfall: Die Temperatur nimmt besonders stark in der Sprungschicht ab. Die tatsächliche Schichtung hängt von See und Jahreszeit ab.",
  "svg": "<path d=\"M40 25 H400 L365 162 Q220 193 75 162 Z\" fill=\"#276d9e\" opacity=\".55\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M40 25 H400 L389 65 H51 Z\" fill=\"#e3a34d\" opacity=\".75\"/><path d=\"M51 65 H389 L376 111 H64 Z\" fill=\"#6ba6c7\" opacity=\".8\"/><path d=\"M64 111 H376 L365 162 Q220 193 75 162 Z\" fill=\"#3c70a9\" opacity=\".6\"/><g fill=\"currentColor\" font-size=\"13\" text-anchor=\"middle\"><text x=\"220\" y=\"50\">Epilimnion · wärmer</text><text x=\"220\" y=\"91\">Metalimnion · Sprungschicht</text><text x=\"220\" y=\"143\">Hypolimnion · kühler</text></g><path d=\"M51 65 H389 M64 111 H376\" stroke=\"currentColor\" stroke-dasharray=\"4 4\" opacity=\".6\"/>"
 },
 {
  "id": "raster-vector",
  "node": "s215-2x05-vector-raster",
  "title": "Dasselbe Gebiet als Vektor und Raster",
  "purpose": "Vergleicht eine kontinuierliche Polygongeometrie mit diskreten Zellen.",
  "alt": "Links ein dreieckiges Vektorpolygon mit drei Eckpunkten, rechts ein quadratisches Raster aus sechs mal sechs Zellen, in denen das Dreieck nur angenähert dargestellt ist.",
  "caption": "Vektordaten speichern Eckpunkte und Geometrie, Rasterdaten Zellwerte. Die Rasterdarstellung hängt von Zellgröße und Zuordnungsregel ab.",
  "svg": "<g stroke=\"currentColor\" fill=\"none\"><rect x=\"20\" y=\"25\" width=\"156\" height=\"156\"/><rect x=\"260\" y=\"25\" width=\"156\" height=\"156\"/><path d=\"M286 25V181 M312 25V181 M338 25V181 M364 25V181 M390 25V181 M260 51H416 M260 77H416 M260 103H416 M260 129H416 M260 155H416\" opacity=\".45\"/></g><path d=\"M46 155 L150 155 L98 51 Z\" fill=\"var(--accent)\" fill-opacity=\".26\" stroke=\"var(--accent)\" stroke-width=\"3\"/><g fill=\"var(--accent)\"><circle cx=\"46\" cy=\"155\" r=\"4\"/><circle cx=\"150\" cy=\"155\" r=\"4\"/><circle cx=\"98\" cy=\"51\" r=\"4\"/><path d=\"M312 77H364V103H390V155H286V103H312Z\" opacity=\".7\"/></g><g fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\"><text x=\"98\" y=\"15\">Vektorpolygon</text><text x=\"338\" y=\"15\">Raster (schematisch)</text></g>"
 },
 {
  "id": "insect-regions",
  "node": "s182-2x05-segments",
  "title": "Drei Körperabschnitte eines Insekts",
  "purpose": "Veranschaulicht Kopf, Thorax, Abdomen und die Anordnung der drei Beinpaare.",
  "alt": "Schematisches Insekt von der Seite. Kopf mit Fühlern, Thorax mit drei Beinpaaren, Abdomen hinten. Flügel sind nicht dargestellt.",
  "caption": "Die drei Beinpaare setzen am Thorax an. Der Kopf trägt unter anderem Sinnesorgane; das Abdomen enthält zahlreiche innere Organe. Vereinfachte Darstellung.",
  "svg": "<g stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.5\"><path d=\"M90 73 L53 37 L35 35 M90 84 L49 62 L30 63\"/><path d=\"M150 103 L112 151 L83 160 M180 110 L169 157 L145 175 M208 110 L243 156 L270 165\"/><path d=\"M150 101 L121 133 L103 141 M180 105 L188 135 L170 147 M208 105 L250 135 L273 140\" stroke-dasharray=\"4 3\"/></g><g stroke=\"currentColor\" stroke-width=\"2\"><ellipse cx=\"92\" cy=\"90\" rx=\"36\" ry=\"29\" fill=\"var(--accent)\" fill-opacity=\".35\"/><ellipse cx=\"180\" cy=\"91\" rx=\"55\" ry=\"34\" fill=\"var(--accent)\" fill-opacity=\".20\"/><ellipse cx=\"318\" cy=\"93\" rx=\"85\" ry=\"42\" fill=\"var(--accent)\" fill-opacity=\".10\"/></g><circle cx=\"76\" cy=\"85\" r=\"5\" fill=\"currentColor\"/><g fill=\"currentColor\" font-size=\"13\" text-anchor=\"middle\"><text x=\"92\" y=\"48\">Kopf</text><text x=\"180\" y=\"42\">Thorax</text><text x=\"318\" y=\"43\">Abdomen</text><text x=\"220\" y=\"194\">3 Beinpaare am Thorax</text></g>"
 },
 {
  "id": "group-cosets",
  "node": "s207-2x05-group",
  "title": "Addition modulo vier als endliche Gruppe",
  "purpose": "Zeigt den zyklischen Übergang durch Addition von eins und die Rückkehr zum neutralen Element.",
  "alt": "Vier Elemente null, eins, zwei und drei auf einem Kreis. Pfeilrichtung von null über eins und zwei zu drei und zurück zu null, jeweils plus eins modulo vier.",
  "caption": "In der Gruppe der Restklassen modulo 4 ist 0 das neutrale Element. Viermal +1 führt wieder zur Ausgangsklasse.",
  "svg": "<g fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"3\"><path d=\"M244 25 Q320 25 330 78 l-10 -9 m10 9 l5 -13 M330 112 Q320 169 244 169 l12 -7 m-12 7 l12 6 M196 169 Q120 169 110 112 l10 9 m-10 -9 l-5 13 M110 78 Q120 25 196 25 l-12 7 m12 -7 l-12 -6\"/></g><g stroke=\"currentColor\" fill=\"var(--card)\" stroke-width=\"2\"><circle cx=\"220\" cy=\"25\" r=\"22\"/><circle cx=\"330\" cy=\"95\" r=\"22\"/><circle cx=\"220\" cy=\"169\" r=\"22\"/><circle cx=\"110\" cy=\"95\" r=\"22\"/></g><g fill=\"currentColor\" font-size=\"16\" text-anchor=\"middle\"><text x=\"220\" y=\"31\">0</text><text x=\"330\" y=\"101\">1</text><text x=\"220\" y=\"175\">2</text><text x=\"110\" y=\"101\">3</text><text x=\"220\" y=\"95\">+1 mod 4</text></g>"
 },
 {
  "id": "entropy-coins",
  "node": "s178-2x05-entropy",
  "title": "Entropie einer binären Quelle",
  "purpose": "Vergleicht die Unsicherheit zweier gleich wahrscheinlicher Ereignisse mit einer sicheren Quelle.",
  "alt": "Kurve von p gleich null bis eins. Entropie null an beiden Enden, Maximum ein Bit bei p gleich 0,5. Bei p gleich 0,25 und 0,75 jeweils rund 0,81 Bit.",
  "caption": "H(p) = −p log₂ p − (1−p) log₂(1−p). Die Entropie ist bei gleich wahrscheinlichen Ausgängen maximal.",
  "svg": "<path d=\"M45 156 L405 156\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M45 156 L45 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><polyline points=\"45.0,156.0 53.8,135.8 62.5,121.6 71.3,109.9 80.0,99.7 88.8,90.8 97.5,82.8 106.3,75.7 115.0,69.4 123.8,63.7 132.5,58.6 141.3,54.2 150.0,50.2 158.8,46.8 167.5,43.9 176.3,41.5 185.0,39.5 193.8,38.0 202.5,36.9 211.3,36.2 220.0,36.0 228.8,36.2 237.5,36.9 246.2,38.0 255.0,39.5 263.8,41.5 272.5,43.9 281.3,46.8 290.0,50.2 298.8,54.2 307.5,58.6 316.3,63.7 325.0,69.4 333.8,75.7 342.5,82.8 351.3,90.8 360.0,99.7 368.8,109.9 377.5,121.6 386.3,135.8 395.0,156.0\" stroke=\"var(--accent)\" stroke-width=\"3\" fill=\"none\"/><path d=\"M220 36V156 M45 36H220\" stroke=\"currentColor\" stroke-dasharray=\"4 4\" opacity=\".6\"/><text x=\"45\" y=\"175\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >0</text><text x=\"220\" y=\"175\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >0,5</text><text x=\"395\" y=\"175\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >1</text><text x=\"26\" y=\"40\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >1</text><text x=\"26\" y=\"159\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >0</text><text x=\"220\" y=\"192\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Wahrscheinlichkeit p</text><text x=\"88\" y=\"15\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >H in Bit</text><text x=\"220\" y=\"27\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Maximum</text>"
 },
 {
  "id": "mycorrhiza-exchange",
  "node": "s181-2x05-mycorrhiza",
  "title": "Stoffaustausch zwischen Pflanze und Pilz",
  "purpose": "Verdeutlicht wechselseitige Stoffflüsse in vielen Mykorrhiza-Beziehungen.",
  "alt": "Eine Pflanze mit Wurzeln und ein Pilzmyzel sind verbunden. Ein Pfeil von der Pflanze zum Pilz bezeichnet organische Kohlenstoffverbindungen; ein gegenläufiger Pfeil bezeichnet Mineralstoffe, zum Beispiel Phosphat.",
  "caption": "In vielen Mykorrhiza-Symbiosen liefert die Pflanze organische Kohlenstoffverbindungen, der Pilz kann die Versorgung mit Mineralstoffen verbessern. Die tatsächliche Bilanz hängt vom Kontext ab.",
  "svg": "<g stroke=\"currentColor\" fill=\"none\" stroke-width=\"2\"><path d=\"M90 95 V42 M90 67 Q48 28 43 48 Q55 78 90 72 M90 57 Q128 21 135 43 Q121 67 90 65 M90 95 L50 137 M90 95 L72 149 M90 95 L116 153 M90 95 L139 130\"/><path d=\"M337 93 L315 115 L280 127 M315 115 L310 153 M337 93 L368 114 L394 140 M368 114 L365 153 M337 93 L346 146 M337 93 L293 78 M337 93 L380 78\"/></g><path d=\"M145 82 L290 82\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M282.80 85.48 L290 82 L282.80 78.52\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M290 126 L145 126\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M152.20 122.52 L145 126 L152.20 129.48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"218\" y=\"65\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Organischer Kohlenstoff</text><text x=\"218\" y=\"150\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Mineralstoffe</text><text x=\"90\" y=\"180\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Pflanzenwurzel</text><text x=\"337\" y=\"180\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Pilzmyzel</text>"
 },
 {
  "id": "tracheal-pathway",
  "node": "s182-10x09-tracheal",
  "title": "Verzweigter Weg im Tracheensystem",
  "purpose": "Zeigt den Gastransport bis in Zellnähe ohne den typischen Bluttransportweg eines Wirbeltiers.",
  "alt": "Links eine äußere Öffnung, das Stigma. Die größere Trachee verzweigt zu drei feinen Tracheolen, deren Enden neben drei schematischen Zellen liegen.",
  "caption": "Stigma → Trachee → Tracheolen → kurze Diffusionsstrecke zum Gewebe. Die Grafik zeigt vereinfacht einen Transportweg, keine anatomische Detailzeichnung.",
  "svg": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M40 25V170 M40 87H80 M40 113H80\"/><path d=\"M80 100H172 M172 100L260 48 M172 100H260 M172 100L260 152\" stroke=\"var(--accent)\" stroke-width=\"10\"/><path d=\"M260 48H325 M260 100H325 M260 152H325\" stroke=\"var(--accent)\" stroke-width=\"4\"/></g><circle cx=\"366\" cy=\"48\" r=\"22\" fill=\"var(--accent)\" fill-opacity=\".12\" stroke=\"currentColor\"/><path d=\"M329 48 L341 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M333.80 51.48 L341 48 L333.80 44.52\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"366\" cy=\"100\" r=\"22\" fill=\"var(--accent)\" fill-opacity=\".12\" stroke=\"currentColor\"/><path d=\"M329 100 L341 100\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M333.80 103.48 L341 100 L333.80 96.52\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"366\" cy=\"152\" r=\"22\" fill=\"var(--accent)\" fill-opacity=\".12\" stroke=\"currentColor\"/><path d=\"M329 152 L341 152\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M333.80 155.48 L341 152 L333.80 148.52\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"59\" y=\"187\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Stigma</text><text x=\"129\" y=\"84\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Trachee</text><text x=\"284\" y=\"25\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Tracheolen</text><text x=\"366\" y=\"187\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Zellen</text>"
 },
 {
  "id": "splicing-alternatives",
  "node": "s187-10x08-alternative-splicing",
  "title": "Alternatives Spleißen eines Modelltranskripts",
  "purpose": "Zeigt, wie aus derselben Vorläufer-RNA unterschiedliche Exonkombinationen entstehen können.",
  "alt": "Oben Vorläufer-RNA mit Exons eins, zwei und drei, verbunden durch Introns. Unten Variante A enthält alle drei Exons; Variante B enthält Exons eins und drei ohne Exon zwei.",
  "caption": "Je nach Spleißentscheidung entstehen unterschiedliche reife RNA-Varianten. Das Diagramm zeigt beispielhaft Exon-Skipping; nicht jede Variante ergibt zwangsläufig ein stabiles Protein.",
  "svg": "<text x=\"220\" y=\"17\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Vorläufer-RNA</text><path d=\"M80 43 L360 43\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"80\" y=\"31\" width=\"48\" height=\"25\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.18\" stroke=\"currentColor\"/><text x=\"104\" y=\"48\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Exon 1</text><rect x=\"196\" y=\"31\" width=\"48\" height=\"25\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.35\" stroke=\"currentColor\"/><text x=\"220\" y=\"48\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Exon 2</text><rect x=\"312\" y=\"31\" width=\"48\" height=\"25\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.18\" stroke=\"currentColor\"/><text x=\"336\" y=\"48\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Exon 3</text><text x=\"164\" y=\"68\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Intron</text><text x=\"276\" y=\"68\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Intron</text><path d=\"M220 72 L112 100\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M118.10 94.82 L112 100 L119.85 101.56\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M220 72 L328 100\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M320.15 101.56 L328 100 L321.90 94.82\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"112\" y=\"114\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Variante A</text><text x=\"328\" y=\"114\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Variante B</text><rect x=\"34\" y=\"126\" width=\"48\" height=\"25\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.18\" stroke=\"currentColor\"/><text x=\"58\" y=\"143\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Exon 1</text><rect x=\"82\" y=\"126\" width=\"48\" height=\"25\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.35\" stroke=\"currentColor\"/><text x=\"106\" y=\"143\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Exon 2</text><rect x=\"130\" y=\"126\" width=\"48\" height=\"25\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.18\" stroke=\"currentColor\"/><text x=\"154\" y=\"143\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Exon 3</text><rect x=\"280\" y=\"126\" width=\"48\" height=\"25\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.18\" stroke=\"currentColor\"/><text x=\"304\" y=\"143\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Exon 1</text><rect x=\"328\" y=\"126\" width=\"48\" height=\"25\" rx=\"3\" fill=\"var(--accent)\" fill-opacity=\"0.18\" stroke=\"currentColor\"/><text x=\"352\" y=\"143\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Exon 3</text><text x=\"106\" y=\"175\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >1 – 2 – 3</text><text x=\"328\" y=\"175\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >1 – 3</text>"
 },
 {
  "id": "cache-associative",
  "node": "s192-10x09-cache-ways",
  "title": "Blockkonflikt bei direkter Abbildung",
  "purpose": "Vergleicht einen Cache mit vier Einzelplätzen mit zwei Mengen zu je zwei Ways.",
  "alt": "Links vier direkte Plätze, Block null und vier beanspruchen beide Platz null. Rechts zwei Mengen mit je zwei Plätzen, Block null und vier können gleichzeitig in Menge null liegen.",
  "caption": "Bei modulo 4 kollidieren die Blöcke 0 und 4 auf Platz 0. Bei modulo 2 mit zwei Ways können beide in Menge 0 liegen. Andere Fehlerarten bleiben möglich.",
  "svg": "<text x=\"100\" y=\"16\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Direkt abgebildet</text><text x=\"333\" y=\"16\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >2-Way mengenassoziativ</text><rect x=\"20\" y=\"30\" width=\"68\" height=\"28\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"54\" y=\"48\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Block 0</text><rect x=\"112\" y=\"30\" width=\"68\" height=\"28\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"146\" y=\"48\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Block 4</text><path d=\"M54 58 L47 83\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M45.59 75.12 L47 83 L52.29 77.00\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M146 58 L47 83\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M53.13 77.86 L47 83 L54.84 84.61\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"20\" y=\"90\" width=\"40\" height=\"38\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"40\" y=\"113\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >0 / 4</text><rect x=\"63\" y=\"90\" width=\"40\" height=\"38\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"83\" y=\"113\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >1</text><rect x=\"106\" y=\"90\" width=\"40\" height=\"38\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"126\" y=\"113\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >2</text><rect x=\"149\" y=\"90\" width=\"40\" height=\"38\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"169\" y=\"113\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >3</text><text x=\"100\" y=\"148\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Konflikt auf Platz 0</text><rect x=\"252\" y=\"30\" width=\"68\" height=\"28\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"286\" y=\"48\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Block 0</text><rect x=\"344\" y=\"30\" width=\"68\" height=\"28\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"378\" y=\"48\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Block 4</text><path d=\"M286 58 L284 83\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M281.11 75.54 L284 83 L288.04 76.10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M378 58 L363 83\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M363.72 75.03 L363 83 L369.69 78.61\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"247\" y=\"88\" width=\"80\" height=\"40\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"287\" y=\"112\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >0</text><rect x=\"330\" y=\"88\" width=\"80\" height=\"40\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"370\" y=\"112\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >4</text><rect x=\"247\" y=\"135\" width=\"80\" height=\"28\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"287\" y=\"153\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >frei</text><rect x=\"330\" y=\"135\" width=\"80\" height=\"28\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"370\" y=\"153\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >frei</text><text x=\"329\" y=\"80\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Menge 0</text><text x=\"329\" y=\"180\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Menge 1</text>"
 },
 {
  "id": "glacier-equilibrium",
  "node": "s208-10x09-equilibrium-line",
  "title": "Gletscherbilanz entlang der Höhe",
  "purpose": "Verknüpft Akkumulation, Ablation und die modellhafte Nullgrenze der Jahresbilanz.",
  "alt": "Schematischer Höhenquerschnitt eines Gletschers. Obere Zone mit positiver Jahresbilanz, untere Zone mit negativer Jahresbilanz. Eine waagerechte Linie bei 3000 Metern markiert die Gleichgewichtslinie.",
  "caption": "Beispiel mit positiver Bilanz oberhalb und negativer Bilanz unterhalb von 3000 m. Lokale Bedingungen und Flächenverteilung sind für die Gesamtbilanz zusätzlich wichtig.",
  "svg": "<path d=\"M35 165 L126 28 L204 90 L265 44 L405 165 Z\" stroke=\"currentColor\" stroke-width=\"2\" fill=\"none\"/><path d=\"M126 28 L204 90 L265 44 L305 79 L268 101 L203 124 L150 153 L91 165 L57 165 Z\" fill=\"var(--accent)\" fill-opacity=\".26\" stroke=\"var(--accent)\" stroke-width=\"2\"/><path d=\"M15 99H425\" stroke=\"currentColor\" stroke-dasharray=\"5 4\" stroke-width=\"2\"/><text x=\"341\" y=\"88\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >3000 m · ELA</text><text x=\"210\" y=\"24\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Akkumulation (+)</text><text x=\"232\" y=\"150\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Ablation (−)</text><text x=\"220\" y=\"187\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Schematischer Höhenquerschnitt</text>"
 },
 {
  "id": "public-goods-matrix",
  "node": "s217-10x12-public-goods",
  "title": "Vier Gütertypen nach Nutzungsbedingungen",
  "purpose": "Klassifiziert Güter anhand zweier unabhängiger Kriterien.",
  "alt": "Zwei-mal-zwei-Matrix. Spalten ausschließbar und nicht ausschließbar, Zeilen rival und nicht rival. Rival und ausschließbar: privates Gut. Rival und nicht ausschließbar: Allmendegut. Nicht rival und ausschließbar: Clubgut. Nicht rival und nicht ausschließbar: öffentliches Gut.",
  "caption": "Die Kategorien beschreiben modellhafte Nutzungsbedingungen. Kapazität, Technologie und Institutionen können die Einstufung realer Güter verändern.",
  "svg": "<text x=\"203\" y=\"26\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Ausschließbar</text><text x=\"356\" y=\"26\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Nicht ausschließbar</text><text x=\"61\" y=\"77\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Rival</text><text x=\"61\" y=\"138\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Nicht rival</text><rect x=\"125\" y=\"40\" width=\"153\" height=\"56\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"201.5\" y=\"72\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Privates Gut</text><rect x=\"280\" y=\"40\" width=\"153\" height=\"56\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"356.5\" y=\"72\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Allmendegut</text><rect x=\"125\" y=\"98\" width=\"153\" height=\"56\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"201.5\" y=\"130\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Clubgut</text><rect x=\"280\" y=\"98\" width=\"153\" height=\"56\" rx=\"7\" stroke=\"var(--accent)\" stroke-width=\"3\" fill=\"var(--accent)\" fill-opacity=\".12\"/><text x=\"356\" y=\"130\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Öffentliches Gut</text><text x=\"278\" y=\"177\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Beide Kriterien getrennt prüfen</text>"
 },
 {
  "id": "period-structure",
  "node": "s218-10x09-period",
  "title": "Vordersatz und Nachsatz einer Periode",
  "purpose": "Veranschaulicht die Frage-Antwort-Wirkung eines klassischen Periodenmodells.",
  "alt": "Acht schematische Takte: Takte eins bis vier bilden den Vordersatz mit Halbschluss, Takte fünf bis acht den verwandten Nachsatz mit stärkerem Tonikaschluss. Keine konkrete Melodie.",
  "caption": "Ein typisches Modell ist 4 + 4 Takte, aber die Länge allein bestimmt die Form nicht. Entscheidend sind melodische Verwandtschaft und relative Schlusswirkung.",
  "svg": "<text x=\"110\" y=\"25\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Vordersatz</text><text x=\"330\" y=\"25\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Nachsatz</text><rect x=\"20\" y=\"45\" width=\"49\" height=\"62\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"currentColor\"/><text x=\"44.5\" y=\"81\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >1</text><rect x=\"70\" y=\"45\" width=\"49\" height=\"62\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"currentColor\"/><text x=\"94.5\" y=\"81\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >2</text><rect x=\"120\" y=\"45\" width=\"49\" height=\"62\" fill=\"var(--accent)\" fill-opacity=\"0.08\" stroke=\"currentColor\"/><text x=\"144.5\" y=\"81\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >3</text><rect x=\"170\" y=\"45\" width=\"49\" height=\"62\" fill=\"var(--accent)\" fill-opacity=\"0.08\" stroke=\"currentColor\"/><text x=\"194.5\" y=\"81\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >4</text><rect x=\"220\" y=\"45\" width=\"49\" height=\"62\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"currentColor\"/><text x=\"244.5\" y=\"81\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >5</text><rect x=\"270\" y=\"45\" width=\"49\" height=\"62\" fill=\"var(--accent)\" fill-opacity=\"0.2\" stroke=\"currentColor\"/><text x=\"294.5\" y=\"81\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >6</text><rect x=\"320\" y=\"45\" width=\"49\" height=\"62\" fill=\"var(--accent)\" fill-opacity=\"0.08\" stroke=\"currentColor\"/><text x=\"344.5\" y=\"81\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >7</text><rect x=\"370\" y=\"45\" width=\"49\" height=\"62\" fill=\"var(--accent)\" fill-opacity=\"0.08\" stroke=\"currentColor\"/><text x=\"394.5\" y=\"81\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >8</text><path d=\"M20 115Q119 155 219 115 M220 115Q320 155 420 115\" stroke=\"var(--accent)\" fill=\"none\" stroke-width=\"2\"/><text x=\"120\" y=\"155\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Halbschluss</text><text x=\"320\" y=\"155\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >stärkerer Tonikaschluss</text><text x=\"220\" y=\"190\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Ähnlicher Anfang – unterschiedliche Kadenzwirkung</text>"
 },
 {
  "id": "pareto-errors",
  "node": "s221-10x09-pareto",
  "title": "Häufigkeiten und kumulierte Fehleranteile",
  "purpose": "Macht den Unterschied zwischen Einzelhäufigkeit und kumuliertem Anteil sichtbar.",
  "alt": "Vier Balken mit 40, 25, 20 und 15 Fehlern. Kumulierte Anteile 40, 65, 85 und 100 Prozent. Insgesamt 100 Fehler.",
  "caption": "Die zwei häufigsten Kategorien ergeben 65 von 100 Fällen. Die Linie zeigt die kumulierten Anteile; Häufigkeit allein beweist weder Ursache noch Schadenshöhe.",
  "svg": "<path d=\"M40 160 L409 160\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M40 160 L40 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M409 160 L409 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"35\" y=\"12\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Fälle</text><text x=\"405\" y=\"12\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >%</text><text x=\"18\" y=\"34\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >50</text><text x=\"422\" y=\"34\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >100</text><text x=\"24\" y=\"163\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >0</text><text x=\"422\" y=\"163\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >0</text><rect x=\"69\" y=\"56\" width=\"46\" height=\"104\" fill=\"var(--accent)\" fill-opacity=\".35\" stroke=\"currentColor\"/><text x=\"92\" y=\"48\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >40</text><text x=\"92\" y=\"179\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Layout</text><rect x=\"157\" y=\"95\" width=\"46\" height=\"65\" fill=\"var(--accent)\" fill-opacity=\".35\" stroke=\"currentColor\"/><text x=\"180\" y=\"87\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >25</text><text x=\"180\" y=\"179\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Navigation</text><rect x=\"245\" y=\"108\" width=\"46\" height=\"52\" fill=\"var(--accent)\" fill-opacity=\".35\" stroke=\"currentColor\"/><text x=\"268\" y=\"100\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >20</text><text x=\"268\" y=\"179\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Speicher</text><rect x=\"333\" y=\"121\" width=\"46\" height=\"39\" fill=\"var(--accent)\" fill-opacity=\".35\" stroke=\"currentColor\"/><text x=\"356\" y=\"113\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >15</text><text x=\"356\" y=\"179\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Text</text><polyline points=\"92,108 180,75.5 268,49.5 356,30\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"/><circle cx=\"92\" cy=\"108\" r=\"4\" fill=\"currentColor\"/><text x=\"92\" y=\"96\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >40%</text><circle cx=\"180\" cy=\"75.5\" r=\"4\" fill=\"currentColor\"/><text x=\"180\" y=\"63.5\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >65%</text><circle cx=\"268\" cy=\"49.5\" r=\"4\" fill=\"currentColor\"/><text x=\"268\" y=\"37.5\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >85%</text><circle cx=\"356\" cy=\"30\" r=\"4\" fill=\"currentColor\"/><text x=\"356\" y=\"18\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >100%</text>"
 },
 {
  "id": "pdca-cycle",
  "node": "s221-2x05-pdca",
  "title": "PDCA als überprüfbarer Verbesserungszyklus",
  "purpose": "Zeigt, warum eine Maßnahme erst nach der Prüfung angepasst oder standardisiert wird.",
  "alt": "Vier Schritte als Kreis: Plan, Ziel und Hypothese; Do, begrenzt erproben; Check, Messwerte vergleichen; Act, anpassen oder standardisieren. Danach beginnt ein neuer Zyklus.",
  "caption": "Planen, umsetzen, prüfen und handeln: Die Prüfung verbindet die Maßnahme mit beobachteten Ergebnissen. Ein neuer Zyklus kann offene Ursachen weiter untersuchen.",
  "svg": "<rect x=\"150\" y=\"15\" width=\"140\" height=\"38\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"220\" y=\"38\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Plan · Ziel klären</text><rect x=\"304\" y=\"80\" width=\"130\" height=\"38\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"369\" y=\"103\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Do · erproben</text><rect x=\"150\" y=\"145\" width=\"140\" height=\"38\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"220\" y=\"168\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Check · messen</text><rect x=\"6\" y=\"80\" width=\"130\" height=\"38\" rx=\"7\" stroke=\"currentColor\" fill=\"var(--card)\"/><text x=\"71\" y=\"103\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Act · anpassen</text><path d=\"M290 34 L369 75\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M361.00 74.77 L369 75 L364.21 68.59\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M369 118 L290 162\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M294.60 155.45 L290 162 L297.99 161.53\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M150 162 L71 122\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M79.00 122.15 L71 122 L75.85 128.36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M71 80 L150 34\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M145.53 40.63 L150 34 L142.02 34.62\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"220\" y=\"95\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >Ergebnis prüfen</text><text x=\"220\" y=\"112\" fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\" >und weiterlernen</text>"
 },
 {
  "id": "ndvi-bands",
  "node": "s139-10x08-ndvi",
  "title": "Rote und nahinfrarote Reflexion",
  "purpose": "Zeigt den Kontrast zweier Reflexionswerte und die NDVI-Berechnung.",
  "alt": "Zwei Balken auf einer Reflexionsskala von 0 bis 1: Rot 0,2 und nahes Infrarot 0,6. NDVI gleich 0,5.",
  "caption": "Bei diesen beispielhaften Reflexionswerten beträgt (0,6 − 0,2) / (0,6 + 0,2) = 0,5. Der Index ist kein direkter Biomassenachweis.",
  "svg": "<g stroke=\"currentColor\" fill=\"none\"><path d=\"M75 20V140H405 M75 80H405 M75 20H405\" opacity=\".5\"/></g><rect x=\"123\" y=\"116\" width=\"82\" height=\"24\" fill=\"#b84a50\"/><rect x=\"266\" y=\"68\" width=\"82\" height=\"72\" fill=\"var(--accent)\"/><g fill=\"currentColor\" font-size=\"13\" text-anchor=\"middle\"><text x=\"50\" y=\"144\">0</text><text x=\"50\" y=\"84\">0,5</text><text x=\"50\" y=\"24\">1</text><text x=\"164\" y=\"108\">0,2</text><text x=\"307\" y=\"60\">0,6</text><text x=\"164\" y=\"158\">Rot</text><text x=\"307\" y=\"158\">Nahes IR</text><text x=\"220\" y=\"189\">NDVI = 0,5</text></g>"
 },
 {
  "id": "bezier-tangent",
  "node": "s144-10x08-cubic-bezier",
  "title": "Kontrollpunkte und Endtangenten",
  "purpose": "Unterscheidet Kurvenendpunkte von den zwei inneren Kontrollpunkten.",
  "alt": "Eine kubische Bézier-Kurve führt von P0 links unten zu P3 rechts unten. P1 und P2 liegen oben. Gestrichelte Segmente bilden das Kontrollpolygon; Endtangenten folgen P0–P1 und P2–P3.",
  "caption": "Die Kurve verläuft durch P0 und P3, im Allgemeinen nicht durch P1 und P2. Die äußeren Segmente des Kontrollpolygons geben die Endtangentenrichtungen an.",
  "svg": "<path d=\"M45 150 L125 25 L315 25 L395 150\" fill=\"none\" stroke=\"currentColor\" stroke-dasharray=\"5 5\" opacity=\".65\"/><path d=\"M45 150 C125 25 315 25 395 150\" stroke=\"var(--accent)\" stroke-width=\"4\" fill=\"none\"/><g fill=\"currentColor\"><circle cx=\"45\" cy=\"150\" r=\"5\"/><circle cx=\"125\" cy=\"25\" r=\"5\"/><circle cx=\"315\" cy=\"25\" r=\"5\"/><circle cx=\"395\" cy=\"150\" r=\"5\"/></g><g fill=\"currentColor\" font-size=\"13\" text-anchor=\"middle\"><text x=\"45\" y=\"171\">P0</text><text x=\"125\" y=\"15\">P1</text><text x=\"315\" y=\"15\">P2</text><text x=\"395\" y=\"171\">P3</text><text x=\"220\" y=\"115\">Bézier-Kurve</text><text x=\"220\" y=\"190\">Gestrichelt: Kontrollpolygon</text></g>"
 },
 {
  "id": "markov-balance",
  "node": "s180-10x08-stationary-distribution",
  "title": "Stationäre Flüsse zwischen zwei Zuständen",
  "purpose": "Veranschaulicht die Gleichheit der Übergangsflüsse im stationären Zweizustandsmodell.",
  "alt": "Zustand A mit Anteil 0,6 wechselt mit Wahrscheinlichkeit 0,2 nach B. B mit Anteil 0,4 wechselt mit Wahrscheinlichkeit 0,3 nach A. Beide Übergangsflüsse sind 0,12. Selbstübergänge sind 0,8 und 0,7.",
  "caption": "Die Verteilung (0,6; 0,4) bleibt erhalten, weil 0,6 × 0,2 = 0,4 × 0,3. Einzelne Pfade können weiterhin wechseln.",
  "svg": "<g stroke=\"currentColor\" fill=\"var(--card)\" stroke-width=\"2\"><circle cx=\"92\" cy=\"92\" r=\"40\"/><circle cx=\"348\" cy=\"92\" r=\"40\"/></g><g fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"><path d=\"M131 76H307 l-9 -5 m9 5 l-9 5 M309 108H133 l9 -5 m-9 5 l9 5\"/><path d=\"M68 60 Q10 0 110 18 L111 52 l-6 -9 m6 9 l5 -9 M324 60 Q270 0 365 18 L367 52 l-6 -9 m6 9 l5 -9\"/></g><g fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\"><text x=\"92\" y=\"89\">A</text><text x=\"92\" y=\"104\">0,6</text><text x=\"348\" y=\"89\">B</text><text x=\"348\" y=\"104\">0,4</text><text x=\"220\" y=\"66\">0,2</text><text x=\"220\" y=\"126\">0,3</text><text x=\"59\" y=\"15\">0,8</text><text x=\"311\" y=\"15\">0,7</text><text x=\"220\" y=\"175\">Beide Flüsse: 0,12</text></g>"
 },
 {
  "id": "area-species-curve",
  "node": "s185-10x08-species-area",
  "title": "Artenzahl und Fläche im Potenzmodell",
  "purpose": "Zeigt das nichtlineare Wachstum der Artenzahl bei wachsender Fläche.",
  "alt": "Schematischer Graph von S = 10 mal Quadratwurzel A. Markierte Punkte (1,10), (4,20), (9,30). Die Kurve steigt mit abnehmender Steigung.",
  "caption": "Die dargestellte Arten-Areal-Kurve ist ein Modellbeispiel, keine Vorhersage realer Artenzahlen für ein beliebiges Gebiet.",
  "svg": "<g fill=\"none\" stroke=\"currentColor\"><path d=\"M65 15V155H405\"/><path d=\"M65 115H405 M65 75H405 M65 35H405\" opacity=\".25\"/></g><path d=\"M65 155 Q65 135 103 115 Q154 89 216 75 Q300 50 405 35\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"3\"/><g fill=\"var(--accent)\"><circle cx=\"103\" cy=\"115\" r=\"5\"/><circle cx=\"216\" cy=\"75\" r=\"5\"/><circle cx=\"405\" cy=\"35\" r=\"5\"/></g><g fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\"><text x=\"103\" y=\"171\">1</text><text x=\"216\" y=\"171\">4</text><text x=\"405\" y=\"171\">9</text><text x=\"45\" y=\"119\">10</text><text x=\"45\" y=\"79\">20</text><text x=\"45\" y=\"39\">30</text><text x=\"23\" y=\"13\">S</text><text x=\"235\" y=\"192\">Fläche A</text><text x=\"292\" y=\"25\">S = 10√A</text></g>"
 },
 {
  "id": "merge-sort-tree",
  "node": "s193-10x08-merge-sort",
  "title": "Teilen und sortiert zusammenführen",
  "purpose": "Zeigt die zwei unterschiedlichen Phasen von Mergesort am Beispiel von vier Werten.",
  "alt": "Oben 7, 2, 5, 1. Aufgeteilt in 7,2 und 5,1. Sortierte Teilfolgen 2,7 und 1,5. Zusammengeführt ergibt 1,2,5,7.",
  "caption": "Die Teilfolgen werden rekursiv sortiert und anschließend in sortierter Reihenfolge zusammengeführt. Teilung allein sortiert nicht.",
  "svg": "<g fill=\"none\" stroke=\"currentColor\" opacity=\".7\"><path d=\"M220 33L110 52 M220 33L330 52 M110 75V108 M330 75V108 M110 132L220 153 M330 132L220 153\"/></g><g stroke=\"currentColor\" fill=\"var(--card)\"><rect x=\"155\" y=\"9\" width=\"130\" height=\"24\" rx=\"5\"/><rect x=\"65\" y=\"52\" width=\"90\" height=\"24\" rx=\"5\"/><rect x=\"285\" y=\"52\" width=\"90\" height=\"24\" rx=\"5\"/><rect x=\"65\" y=\"108\" width=\"90\" height=\"24\" rx=\"5\"/><rect x=\"285\" y=\"108\" width=\"90\" height=\"24\" rx=\"5\"/><rect x=\"155\" y=\"153\" width=\"130\" height=\"25\" rx=\"5\" stroke=\"var(--accent)\" stroke-width=\"2\"/></g><g fill=\"currentColor\" font-size=\"13\" text-anchor=\"middle\"><text x=\"220\" y=\"25\">7, 2, 5, 1</text><text x=\"110\" y=\"68\">7, 2</text><text x=\"330\" y=\"68\">5, 1</text><text x=\"110\" y=\"124\">2, 7</text><text x=\"330\" y=\"124\">1, 5</text><text x=\"220\" y=\"170\">1, 2, 5, 7</text><text x=\"220\" y=\"95\">rekursiv sortieren</text><text x=\"220\" y=\"193\">sortiert zusammenführen</text></g>"
 },
 {
  "id": "cosets-mod6",
  "node": "s207-10x09-cosets",
  "title": "Drei Nebenklassen in Z modulo 6",
  "purpose": "Zeigt die Zerlegung einer endlichen Gruppe in disjunkte gleich große Nebenklassen.",
  "alt": "Drei Kästen enthalten jeweils 0 und 3, 1 und 4, sowie 2 und 5. Alle sechs Restklassen erscheinen genau einmal.",
  "caption": "Die Untergruppe H = {0, 3} hat Ordnung 2. Die drei Nebenklassen haben jeweils zwei Elemente; 6 = 3 × 2.",
  "svg": "<g stroke=\"currentColor\" fill=\"var(--card)\" stroke-width=\"2\"><rect x=\"22\" y=\"50\" width=\"120\" height=\"105\" rx=\"10\"/><rect x=\"160\" y=\"50\" width=\"120\" height=\"105\" rx=\"10\"/><rect x=\"298\" y=\"50\" width=\"120\" height=\"105\" rx=\"10\"/></g><g fill=\"var(--accent)\" opacity=\".55\"><circle cx=\"60\" cy=\"108\" r=\"20\"/><circle cx=\"104\" cy=\"108\" r=\"20\"/><circle cx=\"198\" cy=\"108\" r=\"20\"/><circle cx=\"242\" cy=\"108\" r=\"20\"/><circle cx=\"336\" cy=\"108\" r=\"20\"/><circle cx=\"380\" cy=\"108\" r=\"20\"/></g><g fill=\"currentColor\" font-size=\"14\" text-anchor=\"middle\"><text x=\"82\" y=\"76\">H</text><text x=\"220\" y=\"76\">1 + H</text><text x=\"358\" y=\"76\">2 + H</text><text x=\"60\" y=\"113\">0</text><text x=\"104\" y=\"113\">3</text><text x=\"198\" y=\"113\">1</text><text x=\"242\" y=\"113\">4</text><text x=\"336\" y=\"113\">2</text><text x=\"380\" y=\"113\">5</text><text x=\"220\" y=\"184\">3 Nebenklassen × 2 Elemente</text></g>"
 },
 {
  "id": "entropy-tree",
  "node": "s178-10x09-conditional-entropy",
  "title": "Zwei Bit werden zu einem Bit",
  "purpose": "Veranschaulicht, wie Gruppeninformation die verbleibende Unsicherheit verringert.",
  "alt": "Vier gleich wahrscheinliche Nachrichten A, B, C, D. Ein Signal unterscheidet die Gruppen AB und CD. In jeder Gruppe bleiben zwei gleich wahrscheinliche Nachrichten.",
  "caption": "Vorher H(X) = 2 Bit. Ist nur die Gruppe bekannt, verbleibt H(X|Y) = 1 Bit. Die gegenseitige Information beträgt 1 Bit.",
  "svg": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M220 35L115 66 M220 35L325 66 M115 94L65 127 M115 94L165 127 M325 94L275 127 M325 94L375 127\"/></g><g fill=\"var(--card)\" stroke=\"var(--accent)\" stroke-width=\"2\"><rect x=\"155\" y=\"10\" width=\"130\" height=\"25\" rx=\"5\"/><rect x=\"65\" y=\"66\" width=\"100\" height=\"28\" rx=\"5\"/><rect x=\"275\" y=\"66\" width=\"100\" height=\"28\" rx=\"5\"/><circle cx=\"65\" cy=\"140\" r=\"13\"/><circle cx=\"165\" cy=\"140\" r=\"13\"/><circle cx=\"275\" cy=\"140\" r=\"13\"/><circle cx=\"375\" cy=\"140\" r=\"13\"/></g><g fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\"><text x=\"220\" y=\"27\">4 Möglichkeiten</text><text x=\"115\" y=\"84\">Gruppe AB</text><text x=\"325\" y=\"84\">Gruppe CD</text><text x=\"65\" y=\"144\">A</text><text x=\"165\" y=\"144\">B</text><text x=\"275\" y=\"144\">C</text><text x=\"375\" y=\"144\">D</text><text x=\"220\" y=\"185\">Nach Gruppeninformation: 2 Möglichkeiten</text></g>"
 },
 {
  "id": "control-chart-limits",
  "node": "s221-10x09-process-variation",
  "title": "Regelkarte mit zeitlicher Variation",
  "purpose": "Unterscheidet beobachtete Messwerte von modellabhängigen Eingriffsgrenzen.",
  "alt": "Eine schematische Messreihe mit sechs Werten innerhalb zweier gestrichelter Eingriffsgrenzen. Eine Mittellinie liegt dazwischen. Die x-Achse zeigt die Reihenfolge.",
  "caption": "Ein einzelner Wert innerhalb der Grenzen ist kein Beweis für Prozessstabilität. Auch Muster und der Erhebungskontext müssen geprüft werden; Spezifikationsgrenzen sind hier nicht dargestellt.",
  "svg": "<g fill=\"none\" stroke=\"currentColor\"><path d=\"M45 20V160H415\"/><path d=\"M45 85H415\" opacity=\".7\"/><path d=\"M45 35H415 M45 135H415\" stroke-dasharray=\"5 4\"/></g><path d=\"M70 97L132 75L194 104L256 65L318 92L380 53\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"3\"/><g fill=\"var(--accent)\"><circle cx=\"70\" cy=\"97\" r=\"4\"/><circle cx=\"132\" cy=\"75\" r=\"4\"/><circle cx=\"194\" cy=\"104\" r=\"4\"/><circle cx=\"256\" cy=\"65\" r=\"4\"/><circle cx=\"318\" cy=\"92\" r=\"4\"/><circle cx=\"380\" cy=\"53\" r=\"4\"/></g><g fill=\"currentColor\" font-size=\"12\"><text x=\"48\" y=\"30\">Obere Eingriffsgrenze</text><text x=\"48\" y=\"80\">Mittellinie</text><text x=\"48\" y=\"151\">Untere Eingriffsgrenze</text><text x=\"185\" y=\"186\">Messreihenfolge →</text></g>"
 },
 {
  "id": "moving-mean",
  "node": "s140-10x02-filters",
  "title": "Gleitender Mittelwert und kurzer Impuls",
  "purpose": "Vergleicht eine diskrete Spitze mit einem nachlaufenden Mittelwert der Länge drei.",
  "alt": "Oben diskrete Werte 0,0,9,0,0,0; unten ab vollständigem Fenster die gleitenden Mittelwerte 3,3,3,0. Die Spitze wird niedriger und zeitlich breiter.",
  "caption": "Bei einem Dreierfenster verteilt sich ein einzelner Impuls über drei Ausgabewerte. Die ersten beiden Mittelwerte bleiben ohne festgelegte Randbehandlung undefiniert.",
  "svg": "<g stroke=\"currentColor\" fill=\"none\"><path d=\"M65 20V78H405 M65 108V165H405\"/></g><g stroke=\"var(--accent)\" stroke-width=\"3\"><path d=\"M210 78V33 M210 165V150 M270 165V150 M330 165V150\"/></g><g fill=\"var(--accent)\"><circle cx=\"90\" cy=\"78\" r=\"4\"/><circle cx=\"150\" cy=\"78\" r=\"4\"/><circle cx=\"210\" cy=\"33\" r=\"4\"/><circle cx=\"270\" cy=\"78\" r=\"4\"/><circle cx=\"330\" cy=\"78\" r=\"4\"/><circle cx=\"390\" cy=\"78\" r=\"4\"/><circle cx=\"210\" cy=\"150\" r=\"4\"/><circle cx=\"270\" cy=\"150\" r=\"4\"/><circle cx=\"330\" cy=\"150\" r=\"4\"/><circle cx=\"390\" cy=\"165\" r=\"4\"/></g><g fill=\"currentColor\" font-size=\"12\"><text x=\"75\" y=\"15\">Original</text><text x=\"47\" y=\"37\">9</text><text x=\"47\" y=\"82\">0</text><text x=\"75\" y=\"103\">Mittelwert, Fenster 3</text><text x=\"47\" y=\"154\">3</text><text x=\"47\" y=\"169\">0</text><text x=\"78\" y=\"147\">noch undef.</text><text x=\"250\" y=\"190\">Zeit →</text></g>"
 }
];
const STATIC_DIAGRAM_BY_NODE=new Map(NOVA_STATIC_DIAGRAMS.map(d=>[d.node,d]));
function staticDiagramMetrics(catalog,data,diagrams=NOVA_STATIC_DIAGRAMS){
 const reachable=new Set(data.nodes.filter(n=>!['rejected','archived','needs_review'].includes(n.status)).map(n=>n.id));
 const courses=new Set(catalog.subjects.flatMap(s=>(s.courses||[]).flatMap(c=>c.nodeIds||[])));
 const ids=new Set(),images=new Set(),nodes=new Set();
 for(const d of diagrams){
  if(!d||!/^[-a-z0-9]+$/.test(d.id)||ids.has(d.id)||nodes.has(d.node)||!reachable.has(d.node)||!courses.has(d.node)||!['title','purpose','alt','caption','svg'].every(k=>typeof d[k]==='string'&&d[k].trim())||/<(?:script|foreignObject|iframe|image|use|a)\b|\bon\w+\s*=|(?:href|src)\s*=/i.test(d.svg))throw Error('Invalid static diagram '+d?.id);
  ids.add(d.id);nodes.add(d.node);images.add(d.svg.trim().replace(/\s+/g,' '));
 }
 return images.size;
}
function staticDiagramView(n){
 const d=STATIC_DIAGRAM_BY_NODE.get(n.id);if(!d)return '';
 return '<figure class="card static-diagram" data-diagram="'+esc(d.id)+'" style="margin:12px 0"><h3>'+esc(d.title)+'</h3><p>'+esc(d.purpose)+'</p><svg viewBox="0 0 440 200" width="100%" role="img" aria-label="'+esc(d.alt)+'">'+d.svg+'</svg><figcaption>'+esc(d.caption)+'</figcaption><details><summary>Textalternative</summary><p>'+esc(d.alt)+'</p></details></figure>';
}
if(typeof module!=='undefined'&&module.exports)module.exports={NOVA_STATIC_DIAGRAMS,staticDiagramMetrics};

'use strict';
// Original synthetic cases and independent knowledge checks. Editorial drafts.
const NOVA_ASSESSMENTS=[
  {
    "id": "case-budget",
    "subject": 11,
    "kind": "case",
    "version": 1,
    "title": "Klassenfahrt abrechnen",
    "context": "Eine Klasse sammelt Geld. 24 Personen zahlen je 18 €. Die Fahrt kostet 390 €. Der Überschuss wird gleichmäßig zurückgegeben.",
    "evidence": [
      "24 Beiträge à 18 €",
      "390 € Gesamtkosten",
      "24 gleich große Rückzahlungen"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-budget-1",
        "type": "number",
        "prompt": "Wie viel Euro wurden eingesammelt?",
        "answers": [
          "432"
        ],
        "feedback": "24 · 18 = 432.",
        "points": 1
      },
      {
        "id": "case-budget-2",
        "type": "number",
        "prompt": "Wie viel Euro erhält jede Person zurück?",
        "answers": [
          "1.75"
        ],
        "feedback": "(432 − 390) / 24 = 1,75.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-budget",
    "subject": 11,
    "kind": "knowledge",
    "version": 1,
    "title": "Grundrechenarten und Anteile",
    "objectives": [
      "Multiplikation und Prozentrechnung"
    ],
    "questions": [
      {
        "id": "test-budget-1",
        "type": "number",
        "prompt": "48 · 7 = ?",
        "answers": [
          "336"
        ],
        "feedback": "280 + 56 = 336.",
        "points": 1
      },
      {
        "id": "test-budget-2",
        "type": "number",
        "prompt": "15 % von 240 = ?",
        "answers": [
          "36"
        ],
        "feedback": "0,15 · 240 = 36.",
        "points": 1
      },
      {
        "id": "test-budget-3",
        "type": "choice",
        "prompt": "80 € werden auf 60 € reduziert. Welcher prozentuale Anstieg führt zurück auf 80 €?",
        "options": [
          "25 %",
          "33⅓ %",
          "20 %"
        ],
        "answers": [
          "33⅓ %"
        ],
        "feedback": "20 / 60 = 1/3; die Bezugsgröße ist der neue Preis.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-tariff",
    "subject": 12,
    "kind": "case",
    "version": 1,
    "title": "Welcher Tarif passt?",
    "context": "Ein fiktiver Kulturverein vergleicht Raumtarife. A verlangt 20 € Grundgebühr und 6 €/h, B verlangt 8 € und 9 €/h.",
    "evidence": [
      "A(h)=20+6h",
      "B(h)=8+9h",
      "Keine weiteren Gebühren"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-tariff-1",
        "type": "number",
        "prompt": "Bei wie vielen Stunden sind die Kosten gleich?",
        "answers": [
          "4"
        ],
        "feedback": "20 + 6h = 8 + 9h; h = 4.",
        "points": 1
      },
      {
        "id": "case-tariff-2",
        "type": "choice",
        "prompt": "Welcher Tarif ist bei sieben Stunden günstiger?",
        "options": [
          "A",
          "B",
          "Beide gleich"
        ],
        "answers": [
          "A"
        ],
        "feedback": "A kostet 62 €, B 71 €.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-tariff",
    "subject": 12,
    "kind": "knowledge",
    "version": 1,
    "title": "Lineare Gleichungen",
    "objectives": [
      "Äquivalenzumformungen und Terme"
    ],
    "questions": [
      {
        "id": "test-tariff-1",
        "type": "number",
        "prompt": "Löse 5x−7=18.",
        "answers": [
          "5"
        ],
        "feedback": "25/5=5.",
        "points": 1
      },
      {
        "id": "test-tariff-2",
        "type": "choice",
        "prompt": "Vereinfache 3(2x−4)+x.",
        "options": [
          "7x−12",
          "6x−4",
          "7x−4"
        ],
        "answers": [
          "7x−12"
        ],
        "feedback": "Ausmultiplizieren und gleichartige Terme addieren.",
        "points": 1
      },
      {
        "id": "test-tariff-3",
        "type": "number",
        "prompt": "Löse 2(x+3)=3x.",
        "answers": [
          "6"
        ],
        "feedback": "2x+6=3x.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-garden",
    "subject": 13,
    "kind": "case",
    "version": 1,
    "title": "Schulgarten vermessen",
    "context": "Der Garten besteht aus einem Rechteck mit 12 m × 8 m und einem außen anschließenden Dreieck mit Grundseite 8 m und senkrechter Höhe 5 m.",
    "evidence": [
      "Rechteck: 12 m × 8 m",
      "Dreieck: g=8 m, h=5 m",
      "Keine Überlappung"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-garden-1",
        "type": "number",
        "prompt": "Dreiecksfläche in m²?",
        "answers": [
          "20"
        ],
        "feedback": "8·5/2=20.",
        "points": 1
      },
      {
        "id": "case-garden-2",
        "type": "number",
        "prompt": "Gesamtfläche in m²?",
        "answers": [
          "116"
        ],
        "feedback": "96+20=116.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-garden",
    "subject": 13,
    "kind": "knowledge",
    "version": 1,
    "title": "Geometrische Größen",
    "objectives": [
      "Fläche, Ähnlichkeit und Satz des Pythagoras"
    ],
    "questions": [
      {
        "id": "test-garden-1",
        "type": "number",
        "prompt": "Rechtwinkliges Dreieck mit Katheten 6 und 8: Hypotenuse?",
        "answers": [
          "10"
        ],
        "feedback": "√(36+64)=10.",
        "points": 1
      },
      {
        "id": "test-garden-2",
        "type": "number",
        "prompt": "Längenfaktor 3: Flächenfaktor?",
        "answers": [
          "9"
        ],
        "feedback": "Flächen skalieren quadratisch.",
        "points": 1
      },
      {
        "id": "test-garden-3",
        "type": "choice",
        "prompt": "Welche Höhe gehört zur Dreiecksgrundseite?",
        "options": [
          "Eine beliebige schräge Seite.",
          "Die senkrechte Entfernung zur Gegenecke.",
          "Der Umfang."
        ],
        "answers": [
          "Die senkrechte Entfernung zur Gegenecke."
        ],
        "feedback": "Die Höhe muss zur gewählten Grundseite senkrecht stehen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-water",
    "subject": 14,
    "kind": "case",
    "version": 1,
    "title": "Wasserstand im Modellbecken",
    "context": "Der idealisierte Wasserstand folgt h(t)=2t²+3 in cm, t in Minuten. Der Zeitpunkt t=4 interessiert.",
    "evidence": [
      "h(t)=2t²+3",
      "t=4 min",
      "Momentane Rate = Ableitung"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-water-1",
        "type": "number",
        "prompt": "Wasserstand bei t=4 in cm?",
        "answers": [
          "35"
        ],
        "feedback": "2·16+3=35.",
        "points": 1
      },
      {
        "id": "case-water-2",
        "type": "number",
        "prompt": "Momentane Rate bei t=4 in cm/min?",
        "answers": [
          "16"
        ],
        "feedback": "h′(t)=4t.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-water",
    "subject": 14,
    "kind": "knowledge",
    "version": 1,
    "title": "Ableitungen",
    "objectives": [
      "Potenzregel, Tangente und Stammfunktion"
    ],
    "questions": [
      {
        "id": "test-water-1",
        "type": "number",
        "prompt": "f(x)=x³. Bestimme f′(2).",
        "answers": [
          "12"
        ],
        "feedback": "3·2²=12.",
        "points": 1
      },
      {
        "id": "test-water-2",
        "type": "choice",
        "prompt": "Was folgt aus f′(a)=0 allein?",
        "options": [
          "Ein globales Maximum.",
          "f(a)=0.",
          "Die Tangente ist waagerecht."
        ],
        "answers": [
          "Die Tangente ist waagerecht."
        ],
        "feedback": "Eine stationäre Stelle ist nicht zwingend ein Extremum.",
        "points": 1
      },
      {
        "id": "test-water-3",
        "type": "choice",
        "prompt": "Welche Stammfunktion gehört zu 6x?",
        "options": [
          "3x²+C",
          "6x²+C",
          "6+C"
        ],
        "answers": [
          "3x²+C"
        ],
        "feedback": "Ableitung von 3x² ist 6x.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-vectors",
    "subject": 15,
    "kind": "case",
    "version": 1,
    "title": "Punkt verschieben",
    "context": "Ein Zeichenprogramm verschiebt P=(1,2) nacheinander um u=(3,−1) und v=(−2,4).",
    "evidence": [
      "Start P=(1,2)",
      "u=(3,−1)",
      "v=(−2,4)"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-vectors-1",
        "type": "number",
        "prompt": "Endgültige x-Koordinate?",
        "answers": [
          "2"
        ],
        "feedback": "1+3−2=2.",
        "points": 1
      },
      {
        "id": "case-vectors-2",
        "type": "number",
        "prompt": "Endgültige y-Koordinate?",
        "answers": [
          "5"
        ],
        "feedback": "2−1+4=5.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-vectors",
    "subject": 15,
    "kind": "knowledge",
    "version": 1,
    "title": "Vektorrechnung",
    "objectives": [
      "Skalarprodukt, Norm und Abhängigkeit"
    ],
    "questions": [
      {
        "id": "test-vectors-1",
        "type": "number",
        "prompt": "Skalarprodukt (2,3)·(4,−1)?",
        "answers": [
          "5"
        ],
        "feedback": "8−3=5.",
        "points": 1
      },
      {
        "id": "test-vectors-2",
        "type": "choice",
        "prompt": "Welches Paar ist linear abhängig?",
        "options": [
          "(1,0) und (0,1)",
          "(1,2) und (2,4)",
          "(1,1) und (1,−1)"
        ],
        "answers": [
          "(1,2) und (2,4)"
        ],
        "feedback": "Der zweite Vektor ist ein Vielfaches des ersten.",
        "points": 1
      },
      {
        "id": "test-vectors-3",
        "type": "number",
        "prompt": "Länge des Vektors (5,12)?",
        "answers": [
          "13"
        ],
        "feedback": "√169=13.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-median",
    "subject": 16,
    "kind": "case",
    "version": 1,
    "title": "Wartezeiten in der Mensa",
    "context": "Eine Gruppe misst die Wartezeiten 3, 5, 6, 8 und 28 Minuten. Die letzte könnte durch eine kurzfristige Störung entstanden sein.",
    "evidence": [
      "Fünf Beobachtungen",
      "Sortierte Werte 3,5,6,8,28",
      "28 ist ein hoher Extremwert"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-median-1",
        "type": "number",
        "prompt": "Median in Minuten?",
        "answers": [
          "6"
        ],
        "feedback": "Die dritte von fünf sortierten Beobachtungen.",
        "points": 1
      },
      {
        "id": "case-median-2",
        "type": "choice",
        "prompt": "Welches Lagemaß ist robuster gegen den Extremwert?",
        "options": [
          "Median",
          "Arithmetisches Mittel",
          "Beide immer gleich"
        ],
        "answers": [
          "Median"
        ],
        "feedback": "Das Mittel ist 10; der Median bleibt bei 6.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-median",
    "subject": 16,
    "kind": "knowledge",
    "version": 1,
    "title": "Beschreibende Statistik",
    "objectives": [
      "Lagemaße, Spannweite, Stichproben"
    ],
    "questions": [
      {
        "id": "test-median-1",
        "type": "number",
        "prompt": "Arithmetisches Mittel von 2,4,9?",
        "answers": [
          "5"
        ],
        "feedback": "15/3=5.",
        "points": 1
      },
      {
        "id": "test-median-2",
        "type": "choice",
        "prompt": "Eine Zufallsstichprobe liefert…",
        "options": [
          "Eine Schätzung mit möglicher Zufallsschwankung.",
          "Immer den exakten Populationswert.",
          "Keine Information."
        ],
        "answers": [
          "Eine Schätzung mit möglicher Zufallsschwankung."
        ],
        "feedback": "Zufallsauswahl beseitigt Stichprobenunsicherheit nicht.",
        "points": 1
      },
      {
        "id": "test-median-3",
        "type": "number",
        "prompt": "Spannweite von 7,11,12,19?",
        "answers": [
          "12"
        ],
        "feedback": "19−7=12.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-museum",
    "subject": 17,
    "kind": "case",
    "version": 1,
    "title": "Zwei Karten ziehen",
    "context": "Aus einem Beutel mit drei blauen und sieben weißen Karten werden zweimal Karten mit Zurücklegen gezogen.",
    "evidence": [
      "3 blaue, 7 weiße Karten",
      "Ziehen mit Zurücklegen",
      "Gleich wahrscheinliche Karten"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-museum-1",
        "type": "number",
        "prompt": "Wahrscheinlichkeit für zweimal blau in Prozent?",
        "answers": [
          "9"
        ],
        "feedback": "0,3²=0,09.",
        "points": 1
      },
      {
        "id": "case-museum-2",
        "type": "number",
        "prompt": "Wahrscheinlichkeit für mindestens einmal blau in Prozent?",
        "answers": [
          "51"
        ],
        "feedback": "1−0,7²=0,51.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-museum",
    "subject": 17,
    "kind": "knowledge",
    "version": 1,
    "title": "Wahrscheinlichkeit",
    "objectives": [
      "Gegenereignis, Unabhängigkeit, Ergebnisse"
    ],
    "questions": [
      {
        "id": "test-museum-1",
        "type": "number",
        "prompt": "Wie viele Würfelergebnisse sind größer als 4?",
        "answers": [
          "2"
        ],
        "feedback": "5 und 6.",
        "points": 1
      },
      {
        "id": "test-museum-2",
        "type": "choice",
        "prompt": "Unabhängige Ereignisse A und B bedeuten bei P(B)>0…",
        "options": [
          "P(A|B)=P(A).",
          "A und B schließen einander aus.",
          "P(A)=P(B) zwingend."
        ],
        "answers": [
          "P(A|B)=P(A)."
        ],
        "feedback": "Die Information B ändert die Wahrscheinlichkeit A nicht.",
        "points": 1
      },
      {
        "id": "test-museum-3",
        "type": "number",
        "prompt": "P(A)=0,18. Gegenwahrscheinlichkeit in Prozent?",
        "answers": [
          "82"
        ],
        "feedback": "1−0,18=0,82.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-logic",
    "subject": 18,
    "kind": "case",
    "version": 1,
    "title": "Bibliotheksregel prüfen",
    "context": "Ein Raum ist reservierbar, wenn Ausweis UND Mindestalter 16 erfüllt sind. A hat einen Ausweis und ist 15; B hat einen Ausweis und ist 18.",
    "evidence": [
      "Konjunktion beider Bedingungen",
      "A: Ausweis, 15",
      "B: Ausweis, 18"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-logic-1",
        "type": "choice",
        "prompt": "Wer darf reservieren?",
        "options": [
          "Nur A",
          "Nur B",
          "Beide"
        ],
        "answers": [
          "Nur B"
        ],
        "feedback": "B erfüllt beide Bedingungen.",
        "points": 1
      },
      {
        "id": "case-logic-2",
        "type": "choice",
        "prompt": "Welche Änderung reicht für A?",
        "options": [
          "Zweiter Ausweis ohne Altersänderung",
          "Ausweis abgeben",
          "16 werden, Ausweis behalten"
        ],
        "answers": [
          "16 werden, Ausweis behalten"
        ],
        "feedback": "Beide Teile der Konjunktion müssen wahr sein.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-logic",
    "subject": 18,
    "kind": "knowledge",
    "version": 1,
    "title": "Aussagenlogik",
    "objectives": [
      "Konnektoren und Implikation"
    ],
    "questions": [
      {
        "id": "test-logic-1",
        "type": "choice",
        "prompt": "Wann ist inklusives A ODER B falsch?",
        "options": [
          "Beide wahr",
          "Beide falsch",
          "Genau eine wahr"
        ],
        "answers": [
          "Beide falsch"
        ],
        "feedback": "Eine wahre Teilaussage genügt.",
        "points": 1
      },
      {
        "id": "test-logic-2",
        "type": "choice",
        "prompt": "Negation von 'Alle Bücher sind rot'?",
        "options": [
          "Kein Buch ist rot.",
          "Alle Bücher sind blau.",
          "Mindestens ein Buch ist nicht rot."
        ],
        "answers": [
          "Mindestens ein Buch ist nicht rot."
        ],
        "feedback": "Ein Gegenbeispiel negiert die Allaussage.",
        "points": 1
      },
      {
        "id": "test-logic-3",
        "type": "choice",
        "prompt": "Aus A ⇒ B und B folgt…",
        "options": [
          "Weder A noch ¬A zwingend.",
          "A zwingend.",
          "¬A zwingend."
        ],
        "answers": [
          "Weder A noch ¬A zwingend."
        ],
        "feedback": "Die Umkehrung einer Implikation ist nicht automatisch gültig.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-motion",
    "subject": 19,
    "kind": "case",
    "version": 1,
    "title": "Wagen auf der Modellbahn",
    "context": "Ein idealisierter Wagen mit Masse 2 kg startet aus Ruhe und beschleunigt 6 s lang mit 0,5 m/s².",
    "evidence": [
      "m=2 kg",
      "a=0,5 m/s²",
      "v₀=0; t=6 s"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-motion-1",
        "type": "number",
        "prompt": "Resultierende Kraft in Newton?",
        "answers": [
          "1"
        ],
        "feedback": "F=ma=1 N.",
        "points": 1
      },
      {
        "id": "case-motion-2",
        "type": "number",
        "prompt": "Endgeschwindigkeit in m/s?",
        "answers": [
          "3"
        ],
        "feedback": "v=at=3.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-motion",
    "subject": 19,
    "kind": "knowledge",
    "version": 1,
    "title": "Kräfte und Bewegung",
    "objectives": [
      "Einheiten, Kinematik, Energie"
    ],
    "questions": [
      {
        "id": "test-motion-1",
        "type": "number",
        "prompt": "4 m/s gleichförmig für 12 s: Strecke in m?",
        "answers": [
          "48"
        ],
        "feedback": "s=vt.",
        "points": 1
      },
      {
        "id": "test-motion-2",
        "type": "choice",
        "prompt": "Kräftegleichgewicht bedeutet…",
        "options": [
          "Resultierende Kraft null.",
          "Alle Einzelkräfte null.",
          "Geschwindigkeit zwingend null."
        ],
        "answers": [
          "Resultierende Kraft null."
        ],
        "feedback": "Keine Beschleunigung im Inertialsystem.",
        "points": 1
      },
      {
        "id": "test-motion-3",
        "type": "number",
        "prompt": "Kinetische Energie von 2 kg bei 3 m/s in J?",
        "answers": [
          "9"
        ],
        "feedback": "½·2·9=9.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-cell",
    "subject": 21,
    "kind": "case",
    "version": 1,
    "title": "Zwei pflanzliche Zellproben",
    "context": "Pflanzenzellen kommen in zwei Lösungen. A enthält außen mehr osmotisch wirksame gelöste Stoffe als innen, B weniger. Wasser passiert die Membran leichter als diese Stoffe.",
    "evidence": [
      "A außen hypertonisch",
      "B außen hypotonisch",
      "Membran selektiv permeabel"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-cell-1",
        "type": "choice",
        "prompt": "Welche Probe verliert netto Wasser?",
        "options": [
          "A",
          "B",
          "Beide zwingend gleich"
        ],
        "answers": [
          "A"
        ],
        "feedback": "Wasser bewegt sich netto zur höheren wirksamen Konzentration.",
        "points": 1
      },
      {
        "id": "case-cell-2",
        "type": "choice",
        "prompt": "Was begrenzt das Aufquellen intakter Pflanzenzellen?",
        "options": [
          "Ribosom",
          "Zellwand",
          "Zellkern"
        ],
        "answers": [
          "Zellwand"
        ],
        "feedback": "Die Zellwand ermöglicht Turgordruck.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-cell",
    "subject": 21,
    "kind": "knowledge",
    "version": 1,
    "title": "Zellen und Vererbung",
    "objectives": [
      "Zellorganellen und DNA"
    ],
    "questions": [
      {
        "id": "test-cell-1",
        "type": "choice",
        "prompt": "Ort oxidativer ATP-Bildung in Eukaryoten?",
        "options": [
          "Mitochondrien",
          "Zellwand",
          "Golgi-Apparat"
        ],
        "answers": [
          "Mitochondrien"
        ],
        "feedback": "Die Atmungskette liegt an der inneren Mitochondrienmembran.",
        "points": 1
      },
      {
        "id": "test-cell-2",
        "type": "choice",
        "prompt": "Wo wird mRNA in eine Aminosäuresequenz übersetzt?",
        "options": [
          "Lysosom",
          "Ribosom",
          "Centriol"
        ],
        "answers": [
          "Ribosom"
        ],
        "feedback": "Ribosomen vermitteln Translation.",
        "points": 1
      },
      {
        "id": "test-cell-3",
        "type": "choice",
        "prompt": "Wie wird DNA repliziert?",
        "options": [
          "Durch Ersatz aller Basen",
          "Unmittelbar in Protein",
          "Semikonservativ"
        ],
        "answers": [
          "Semikonservativ"
        ],
        "feedback": "Je ein alter und ein neuer Strang pro Doppelhelix.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-orbit",
    "subject": 22,
    "kind": "case",
    "version": 1,
    "title": "Jahreszeiten eines Modellplaneten",
    "context": "Ein Planet umkreist einen Stern auf annähernd kreisförmiger Bahn. Seine Achse ist um 25° gegen die Senkrechte der Bahnebene geneigt. Am Ort A ist Norden maximal zum Stern geneigt.",
    "evidence": [
      "Geneigte Rotationsachse",
      "Näherungsweise Kreisbahn",
      "Nordhalbkugel zum Stern"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-orbit-1",
        "type": "choice",
        "prompt": "Welche Jahreszeit beginnt dort ungefähr?",
        "options": [
          "Winter auf der Nordhalbkugel",
          "Sommer auf der Nordhalbkugel",
          "Keine Jahreszeit möglich"
        ],
        "answers": [
          "Sommer auf der Nordhalbkugel"
        ],
        "feedback": "Um die Sommersonnenwende sind Tage lang und Einstrahlungswinkel groß.",
        "points": 1
      },
      {
        "id": "case-orbit-2",
        "type": "choice",
        "prompt": "Was erklärt gegenläufige Jahreszeiten?",
        "options": [
          "Tägliche Rotation allein",
          "Starker Abstandswechsel zwingend",
          "Achsneigung und wechselnde Einstrahlung"
        ],
        "answers": [
          "Achsneigung und wechselnde Einstrahlung"
        ],
        "feedback": "Beleuchtung beider Hemisphären verändert sich gegenläufig.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-orbit",
    "subject": 22,
    "kind": "knowledge",
    "version": 1,
    "title": "Sonnensystem und Licht",
    "objectives": [
      "Lichtlaufzeit und geometrische Anordnungen"
    ],
    "questions": [
      {
        "id": "test-orbit-1",
        "type": "choice",
        "prompt": "Ein Lichtjahr ist eine Einheit für…",
        "options": [
          "Zeit",
          "Entfernung",
          "Masse"
        ],
        "answers": [
          "Entfernung"
        ],
        "feedback": "Strecke des Lichts im Vakuum in einem Jahr.",
        "points": 1
      },
      {
        "id": "test-orbit-2",
        "type": "choice",
        "prompt": "Mondphasen entstehen gewöhnlich durch…",
        "options": [
          "Erdschatten bei jeder Phase.",
          "Änderung des Mondradius.",
          "Die wechselnde sichtbare beleuchtete Mondhälfte."
        ],
        "answers": [
          "Die wechselnde sichtbare beleuchtete Mondhälfte."
        ],
        "feedback": "Die Anordnung von Sonne, Erde und Mond bestimmt die sichtbare beleuchtete Fläche.",
        "points": 1
      },
      {
        "id": "test-orbit-3",
        "type": "choice",
        "prompt": "Warum sehen wir entfernte Sterne in vergangenen Zuständen?",
        "options": [
          "Licht braucht Laufzeit.",
          "Licht ist unbegrenzt schnell.",
          "Alle Sterne entstehen gleichzeitig."
        ],
        "answers": [
          "Licht braucht Laufzeit."
        ],
        "feedback": "Endliche Lichtgeschwindigkeit.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-rock",
    "subject": 23,
    "kind": "case",
    "version": 1,
    "title": "Gesteinsausstellung",
    "context": "Drei Proben werden beschrieben: A aus erstarrtem Magma; B verfestigte Sandlagen; C gerichtete Mineralanordnung bei Druck und Wärme ohne vollständiges Schmelzen.",
    "evidence": [
      "A: Erstarrung",
      "B: verfestigter Sand",
      "C: Umwandlung im festen Zustand"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-rock-1",
        "type": "choice",
        "prompt": "Zu welcher Gesteinsgruppe gehört B?",
        "options": [
          "Sedimentgestein",
          "Magmatit",
          "Metamorphit"
        ],
        "answers": [
          "Sedimentgestein"
        ],
        "feedback": "Ablagerung und Verfestigung von Sediment.",
        "points": 1
      },
      {
        "id": "case-rock-2",
        "type": "choice",
        "prompt": "Prozess bei C?",
        "options": [
          "Ausschließlich Verdunstung",
          "Metamorphose",
          "Vollständiges Schmelzen und Erstarren"
        ],
        "answers": [
          "Metamorphose"
        ],
        "feedback": "Veränderung von Mineralbestand oder Gefüge im festen Zustand.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-rock",
    "subject": 23,
    "kind": "knowledge",
    "version": 1,
    "title": "Gesteinskreislauf und Tektonik",
    "objectives": [
      "Gesteinsbildung und Plattengrenzen"
    ],
    "questions": [
      {
        "id": "test-rock-1",
        "type": "choice",
        "prompt": "Divergierende Plattengrenze bedeutet…",
        "options": [
          "Platten entfernen sich voneinander.",
          "Platten nähern sich ausschließlich.",
          "Erdrotation stoppt."
        ],
        "answers": [
          "Platten entfernen sich voneinander."
        ],
        "feedback": "Divergenz ist Auseinanderbewegung.",
        "points": 1
      },
      {
        "id": "test-rock-2",
        "type": "choice",
        "prompt": "Welche Verwitterung verändert die chemische Zusammensetzung?",
        "options": [
          "Reine Zerkleinerung",
          "Chemische Verwitterung",
          "Transport ohne Reaktion"
        ],
        "answers": [
          "Chemische Verwitterung"
        ],
        "feedback": "Lösung und Oxidation können Minerale verändern.",
        "points": 1
      },
      {
        "id": "test-rock-3",
        "type": "choice",
        "prompt": "Verfestigung lockerer Sedimente heißt…",
        "options": [
          "Sonnenfinsternis",
          "Kernfusion",
          "Diagenese"
        ],
        "answers": [
          "Diagenese"
        ],
        "feedback": "Verdichtung und Zementation gehören zur Diagenese.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-weather",
    "subject": 24,
    "kind": "case",
    "version": 1,
    "title": "Feuchte Luft vergleichen",
    "context": "Zwei Stationen messen 15 °C bei vergleichbarem Luftdruck. A meldet 90 % relative Feuchte, B 40 %.",
    "evidence": [
      "A: 15 °C, 90 %",
      "B: 15 °C, 40 %",
      "Vergleichbarer Druck"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-weather-1",
        "type": "choice",
        "prompt": "Welche Luft ist näher an der Sättigung?",
        "options": [
          "A",
          "B",
          "Beide gleich"
        ],
        "answers": [
          "A"
        ],
        "feedback": "90 % ist näher an 100 %.",
        "points": 1
      },
      {
        "id": "case-weather-2",
        "type": "choice",
        "prompt": "Was kann bei ausreichender Abkühlung von A passieren?",
        "options": [
          "Zwingende Erwärmung",
          "Kondensation",
          "Luftdruck wird null"
        ],
        "answers": [
          "Kondensation"
        ],
        "feedback": "Am Taupunkt kann Wasser kondensieren.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-weather",
    "subject": 24,
    "kind": "knowledge",
    "version": 1,
    "title": "Meteorologische Grundlagen",
    "objectives": [
      "Druck, Feuchte und Wolken"
    ],
    "questions": [
      {
        "id": "test-weather-1",
        "type": "choice",
        "prompt": "Ein Barometer misst…",
        "options": [
          "Luftdruck",
          "Niederschlag",
          "Windrichtung"
        ],
        "answers": [
          "Luftdruck"
        ],
        "feedback": "Barometer messen atmosphärischen Druck.",
        "points": 1
      },
      {
        "id": "test-weather-2",
        "type": "choice",
        "prompt": "Was fördert Wolkenbildung beim Aufsteigen feuchter Luft?",
        "options": [
          "Unbegrenzte Erwärmung",
          "Adiabatische Abkühlung",
          "Stopp der Verdunstung unabhängig von Feuchte"
        ],
        "answers": [
          "Adiabatische Abkühlung"
        ],
        "feedback": "Expansion kann zur Abkühlung bis zur Sättigung führen.",
        "points": 1
      },
      {
        "id": "test-weather-3",
        "type": "choice",
        "prompt": "Relative Feuchte bezeichnet…",
        "options": [
          "Masse des Luftvolumens.",
          "Windgeschwindigkeit.",
          "Verhältnis von vorhandenem zu Sättigungsdampfdruck."
        ],
        "answers": [
          "Verhältnis von vorhandenem zu Sättigungsdampfdruck."
        ],
        "feedback": "Der Sättigungsdampfdruck hängt von der Temperatur ab.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-climate",
    "subject": 25,
    "kind": "case",
    "version": 1,
    "title": "Zwei Klimaperioden vergleichen",
    "context": "Ein synthetischer Messort hat 30 Jahre lang 9,0 °C im Mittel und in den nächsten 30 Jahren 10,2 °C. Ein Winter der zweiten Periode war kälter als das erste Periodenmittel.",
    "evidence": [
      "Periode 1: 9,0 °C",
      "Periode 2: 10,2 °C",
      "Ein einzelner kalter Winter"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-climate-1",
        "type": "number",
        "prompt": "Differenz der Mittelwerte in °C?",
        "answers": [
          "1.2"
        ],
        "feedback": "10,2−9,0=1,2.",
        "points": 1
      },
      {
        "id": "case-climate-2",
        "type": "choice",
        "prompt": "Widerlegt der kalte Winter die Differenz der Periodenmittel?",
        "options": [
          "Ja, jeder Winter muss wärmer sein.",
          "Nein, einzelne Ereignisse können vom langfristigen Mittel abweichen.",
          "Ja, Mittelwerte dürfen keine kalten Winter enthalten."
        ],
        "answers": [
          "Nein, einzelne Ereignisse können vom langfristigen Mittel abweichen."
        ],
        "feedback": "Klima wird langfristig statistisch beschrieben.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-climate",
    "subject": 25,
    "kind": "knowledge",
    "version": 1,
    "title": "Klima und Rückkopplung",
    "objectives": [
      "Strahlung, Trends und Rückkopplung"
    ],
    "questions": [
      {
        "id": "test-climate-1",
        "type": "choice",
        "prompt": "Positive Rückkopplung bedeutet…",
        "options": [
          "Verstärkung einer anfänglichen Änderung.",
          "Vollständige Beseitigung jeder Änderung.",
          "Moralisch gute Folge."
        ],
        "answers": [
          "Verstärkung einer anfänglichen Änderung."
        ],
        "feedback": "Positiv ist eine mathematische Wirkungsrichtung.",
        "points": 1
      },
      {
        "id": "test-climate-2",
        "type": "choice",
        "prompt": "Sinkende Albedo bei gleicher Einstrahlung bewirkt…",
        "options": [
          "Weniger Absorption.",
          "Mehr Absorption.",
          "Keine Absorption."
        ],
        "answers": [
          "Mehr Absorption."
        ],
        "feedback": "Weniger reflektierter Anteil bedeutet mehr absorbierten Anteil.",
        "points": 1
      },
      {
        "id": "test-climate-3",
        "type": "choice",
        "prompt": "Was stützt eine Trendanalyse am besten?",
        "options": [
          "Ein ausgewählter Tag.",
          "Unbeschriftete Grafik.",
          "Konsistente lange Messreihe mit Unsicherheitsanalyse."
        ],
        "answers": [
          "Konsistente lange Messreihe mit Unsicherheitsanalyse."
        ],
        "feedback": "Vergleichbare Beobachtungen und Unsicherheiten sind erforderlich.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-plants",
    "subject": 29,
    "kind": "case",
    "version": 1,
    "title": "Bohnen im Lichtversuch",
    "context": "Zwei Gruppen gleicher Bohnensorte wachsen bei gleicher Erde, Wassermenge und Temperatur. A erhält mehr Licht. Der Zuwachs wird zwei Wochen lang gemessen.",
    "evidence": [
      "A: mehr Licht",
      "B: weniger Licht",
      "Sonstige genannte Bedingungen gleich"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-plants-1",
        "type": "choice",
        "prompt": "Welche Variable wird manipuliert?",
        "options": [
          "Sorte",
          "Wassermenge",
          "Lichtangebot"
        ],
        "answers": [
          "Lichtangebot"
        ],
        "feedback": "Nur das Lichtangebot wird gezielt verändert.",
        "points": 1
      },
      {
        "id": "case-plants-2",
        "type": "choice",
        "prompt": "Wie lässt sich die Aussagekraft erhöhen?",
        "options": [
          "Mehrere Pflanzen zufällig pro Gruppe zuordnen.",
          "Nur größte Pflanze auswählen.",
          "A gleichzeitig stärker düngen."
        ],
        "answers": [
          "Mehrere Pflanzen zufällig pro Gruppe zuordnen."
        ],
        "feedback": "Replikation und zufällige Zuordnung reduzieren alternative Erklärungen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-plants",
    "subject": 29,
    "kind": "knowledge",
    "version": 1,
    "title": "Pflanzenfunktion",
    "objectives": [
      "Photosynthese, Leitgewebe, Gasaustausch"
    ],
    "questions": [
      {
        "id": "test-plants-1",
        "type": "choice",
        "prompt": "Kohlenstoffquelle der Photosynthese?",
        "options": [
          "Stickstoffgas",
          "Helium",
          "Kohlenstoffdioxid"
        ],
        "answers": [
          "Kohlenstoffdioxid"
        ],
        "feedback": "CO₂ liefert den Kohlenstoff für organische Stoffe.",
        "points": 1
      },
      {
        "id": "test-plants-2",
        "type": "choice",
        "prompt": "Wassertransport von der Wurzel nach oben hauptsächlich durch…",
        "options": [
          "Xylem",
          "Phloem",
          "Epidermis allein"
        ],
        "answers": [
          "Xylem"
        ],
        "feedback": "Xylem transportiert Wasser und Mineralstoffe.",
        "points": 1
      },
      {
        "id": "test-plants-3",
        "type": "choice",
        "prompt": "Spaltöffnungen regulieren…",
        "options": [
          "Chromosomenzahl.",
          "Gasaustausch und Wasserverlust.",
          "Erdanziehung."
        ],
        "answers": [
          "Gasaustausch und Wasserverlust."
        ],
        "feedback": "Stomata beeinflussen CO₂-Aufnahme und Transpiration.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-search",
    "subject": 31,
    "kind": "case",
    "version": 1,
    "title": "Sortierte Titelliste durchsuchen",
    "context": "Eine Bibliothek führt eine alphabetische Liste mit 1024 unterschiedlichen Titeln. Ein Vergleich kann die Suche auf eine Hälfte einschränken.",
    "evidence": [
      "1024 sortierte Titel",
      "Vergleich mit der Mitte",
      "Gesuchte Position unbekannt"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-search-1",
        "type": "choice",
        "prompt": "Welches Verfahren nutzt die Sortierung?",
        "options": [
          "Zufälliges Durchmischen",
          "Liste vollständig kopieren",
          "Binäre Suche"
        ],
        "answers": [
          "Binäre Suche"
        ],
        "feedback": "Binäre Suche verwirft jeweils eine Hälfte.",
        "points": 1
      },
      {
        "id": "case-search-2",
        "type": "number",
        "prompt": "Wie oft muss man 1024 Positionen halbieren, bis eine übrig ist?",
        "answers": [
          "10"
        ],
        "feedback": "1024=2¹⁰; tatsächliche Vergleichszahl hängt von der Implementierung ab.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-search",
    "subject": 31,
    "kind": "knowledge",
    "version": 1,
    "title": "Algorithmen und Datenstrukturen",
    "objectives": [
      "Warteschlange, Suche und Wachstum"
    ],
    "questions": [
      {
        "id": "test-search-1",
        "type": "choice",
        "prompt": "FIFO bedeutet…",
        "options": [
          "Zuletzt eingefügt, zuerst entnommen.",
          "Immer sortiert.",
          "Zuerst eingefügt, zuerst entnommen."
        ],
        "answers": [
          "Zuerst eingefügt, zuerst entnommen."
        ],
        "feedback": "First in, first out.",
        "points": 1
      },
      {
        "id": "test-search-2",
        "type": "choice",
        "prompt": "Suche in unsortierter Liste ohne Zusatzindex?",
        "options": [
          "Lineares Durchsuchen",
          "Binärsuche ohne Vorbedingung",
          "Nur Halbierung nach Wert"
        ],
        "answers": [
          "Lineares Durchsuchen"
        ],
        "feedback": "Lineare Suche setzt keine Sortierung voraus.",
        "points": 1
      },
      {
        "id": "test-search-3",
        "type": "choice",
        "prompt": "Was wächst asymptotisch am langsamsten?",
        "options": [
          "n",
          "log₂(n)",
          "n²"
        ],
        "answers": [
          "log₂(n)"
        ],
        "feedback": "Logarithmisches Wachstum ist langsamer als lineares und quadratisches.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-debug",
    "subject": 32,
    "kind": "case",
    "version": 1,
    "title": "Summenprogramm reparieren",
    "context": "Pseudocode: summe=0; für jeden wert in [2,5,7]: summe=wert; gib summe zurück. Erwartet ist die Summe aller Werte.",
    "evidence": [
      "Liste [2,5,7]",
      "Zuweisung überschreibt Summe",
      "Erwartete Ausgabe 14"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-debug-1",
        "type": "number",
        "prompt": "Tatsächliche Ausgabe?",
        "answers": [
          "7"
        ],
        "feedback": "Die letzte Zuweisung überschreibt vorherige Werte.",
        "points": 1
      },
      {
        "id": "case-debug-2",
        "type": "choice",
        "prompt": "Welche Änderung behebt den Fehler?",
        "options": [
          "summe=0 je Durchlauf",
          "Liste umkehren ohne Zuweisungsänderung",
          "summe=summe+wert"
        ],
        "answers": [
          "summe=summe+wert"
        ],
        "feedback": "Der bisherige Summenwert muss erhalten bleiben.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-debug",
    "subject": 32,
    "kind": "knowledge",
    "version": 1,
    "title": "Programmieren und Testen",
    "objectives": [
      "Variablen, Schleifen und Randfälle"
    ],
    "questions": [
      {
        "id": "test-debug-1",
        "type": "number",
        "prompt": "Start x=3; viermal je 2 addieren. Endwert?",
        "answers": [
          "11"
        ],
        "feedback": "3+4·2=11.",
        "points": 1
      },
      {
        "id": "test-debug-2",
        "type": "choice",
        "prompt": "Guter Randfall für Summenfunktion?",
        "options": [
          "Nur eine bereits bekannte lange Liste",
          "Ausschließlich die Ausgabe selbst",
          "Leere Liste"
        ],
        "answers": [
          "Leere Liste"
        ],
        "feedback": "Prüft Initialwert und Verhalten ohne Iteration.",
        "points": 1
      },
      {
        "id": "test-debug-3",
        "type": "choice",
        "prompt": "Warum klare Funktionsschnittstellen?",
        "options": [
          "Separate Tests und Wiederverwendung werden leichter.",
          "Fehler sind logisch unmöglich.",
          "Immer globale Variablen nötig."
        ],
        "answers": [
          "Separate Tests und Wiederverwendung werden leichter."
        ],
        "feedback": "Klare Eingaben und Ausgaben erleichtern lokales Verständnis.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-access",
    "subject": 33,
    "kind": "case",
    "version": 1,
    "title": "Kursseite zugänglich machen",
    "context": "Eine Kursseite hat ein klickbares div ohne Tastaturfokus, ein Eingabefeld nur mit Platzhalter und eine informative Grafik ohne Alternativtext.",
    "evidence": [
      "Nicht fokussierbares div",
      "Kein label am Eingabefeld",
      "Informative Grafik ohne Alt-Text"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-access-1",
        "type": "choice",
        "prompt": "Wie das klickbare Symbol verbessern?",
        "options": [
          "Nur div vergrößern.",
          "Hintergrundbild hinzufügen.",
          "Semantisches button mit verständlichem Namen."
        ],
        "answers": [
          "Semantisches button mit verständlichem Namen."
        ],
        "feedback": "Native Schaltflächen bieten passende Semantik und Tastaturbedienung.",
        "points": 1
      },
      {
        "id": "case-access-2",
        "type": "choice",
        "prompt": "Wie Eingabefeld zuverlässig benennen?",
        "options": [
          "Zugeordnetes sichtbares label.",
          "Nur Farbe.",
          "Nur verschwindender Platzhalter."
        ],
        "answers": [
          "Zugeordnetes sichtbares label."
        ],
        "feedback": "Ein label bleibt auch nach Eingabe verständlich.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-access",
    "subject": 33,
    "kind": "knowledge",
    "version": 1,
    "title": "HTML und CSS",
    "objectives": [
      "Semantik, Darstellung, Alt-Text"
    ],
    "questions": [
      {
        "id": "test-access-1",
        "type": "choice",
        "prompt": "Zentrale Hauptüberschrift typischerweise?",
        "options": [
          "span",
          "br",
          "h1"
        ],
        "answers": [
          "h1"
        ],
        "feedback": "h1 markiert eine Überschrift erster Ebene.",
        "points": 1
      },
      {
        "id": "test-access-2",
        "type": "choice",
        "prompt": "CSS dient vor allem…",
        "options": [
          "Darstellung und Layout.",
          "HTTP-Verschlüsselung.",
          "Datenbanktransaktionen."
        ],
        "answers": [
          "Darstellung und Layout."
        ],
        "feedback": "CSS beschreibt Präsentation.",
        "points": 1
      },
      {
        "id": "test-access-3",
        "type": "choice",
        "prompt": "Rein dekoratives Bild: was ist häufig angemessen?",
        "options": [
          "Erfundener langer Text",
          "alt=\"\"",
          "Dateisystem als Beschreibung"
        ],
        "answers": [
          "alt=\"\""
        ],
        "feedback": "Assistive Technik kann dekorative Bilder mit leerem Alt-Text überspringen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-classifier",
    "subject": 35,
    "kind": "case",
    "version": 1,
    "title": "Pflanzenfotos klassifizieren",
    "context": "Von 100 Testbildern zeigen 40 Art A und 60 Art B. Das Modell erkennt 30 A korrekt, stuft 15 B fälschlich als A ein. Alle anderen gelten als B.",
    "evidence": [
      "40 A, 60 B",
      "30 korrekt erkannte A",
      "15 falsch als A erkannte B"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-classifier-1",
        "type": "number",
        "prompt": "Anzahl korrekter Klassifikationen?",
        "answers": [
          "75"
        ],
        "feedback": "30+45=75.",
        "points": 1
      },
      {
        "id": "case-classifier-2",
        "type": "number",
        "prompt": "Recall für A in Prozent?",
        "answers": [
          "75"
        ],
        "feedback": "30/40=0,75.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-classifier",
    "subject": 35,
    "kind": "knowledge",
    "version": 1,
    "title": "Modellbewertung",
    "objectives": [
      "Generalisierung, Datenaufteilung, Accuracy"
    ],
    "questions": [
      {
        "id": "test-classifier-1",
        "type": "choice",
        "prompt": "Warum Testdaten nicht für Training nutzen?",
        "options": [
          "Unverzerrtere Bewertung neuer Daten.",
          "Modell soll nichts vorhersagen.",
          "Trainingsfehler werden null."
        ],
        "answers": [
          "Unverzerrtere Bewertung neuer Daten."
        ],
        "feedback": "Die Testmenge soll Generalisierung messen.",
        "points": 1
      },
      {
        "id": "test-classifier-2",
        "type": "choice",
        "prompt": "Overfitting bedeutet…",
        "options": [
          "Immer zu geringe Modellkomplexität.",
          "Gute Trainingsanpassung bei schlechterer Generalisierung.",
          "Garantiert perfekte Vorhersage."
        ],
        "answers": [
          "Gute Trainingsanpassung bei schlechterer Generalisierung."
        ],
        "feedback": "Das Modell lernt trainingsspezifische Strukturen oder Rauschen.",
        "points": 1
      },
      {
        "id": "test-classifier-3",
        "type": "number",
        "prompt": "80 von 100 korrekt: Accuracy in Prozent?",
        "answers": [
          "80"
        ],
        "feedback": "Korrekte geteilt durch alle Vorhersagen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-missing",
    "subject": 36,
    "kind": "case",
    "version": 1,
    "title": "Fehlende Umfragedaten",
    "context": "100 fiktive Rückmeldungen liegen vor. Bei 20 fehlt die Bewertung. Unter 80 vorhandenen Bewertungen sind 60 positiv.",
    "evidence": [
      "100 Rückmeldungen",
      "20 fehlend",
      "60 von 80 vorhandenen positiv"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-missing-1",
        "type": "number",
        "prompt": "Positive Bewertungen unter vorhandenen in Prozent?",
        "answers": [
          "75"
        ],
        "feedback": "60/80=0,75.",
        "points": 1
      },
      {
        "id": "case-missing-2",
        "type": "choice",
        "prompt": "Wie viele der 100 könnten positiv sein?",
        "options": [
          "Genau 75.",
          "Mindestens 60, höchstens 80.",
          "Genau 60 ohne Ausnahme."
        ],
        "answers": [
          "Mindestens 60, höchstens 80."
        ],
        "feedback": "Die 20 fehlenden können zwischen 0 und 20 weitere positive sein.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-missing",
    "subject": 36,
    "kind": "knowledge",
    "version": 1,
    "title": "Datenanalyse und Fehlerquellen",
    "objectives": [
      "Leakage, Visualisierung und Korrelation"
    ],
    "questions": [
      {
        "id": "test-missing-1",
        "type": "choice",
        "prompt": "Was ist Datenleck bei Modellbewertung?",
        "options": [
          "Ziel- oder Testinformation gelangt unzulässig ins Training.",
          "Tippfehler in Farbe.",
          "Nur numerische Daten."
        ],
        "answers": [
          "Ziel- oder Testinformation gelangt unzulässig ins Training."
        ],
        "feedback": "Leakage kann Leistung künstlich erhöhen.",
        "points": 1
      },
      {
        "id": "test-missing-2",
        "type": "choice",
        "prompt": "Grafik für zwei metrische Variablen?",
        "options": [
          "Kreisdiagramm ohne beide Variablen",
          "Streudiagramm",
          "Ein einziges Symbol"
        ],
        "answers": [
          "Streudiagramm"
        ],
        "feedback": "Ein Streudiagramm stellt Beobachtungspaare dar.",
        "points": 1
      },
      {
        "id": "test-missing-3",
        "type": "choice",
        "prompt": "Korrelation allein zeigt…",
        "options": [
          "Immer direkte Ursache.",
          "Identische Variablen.",
          "Keine gesicherte Kausalrichtung."
        ],
        "answers": [
          "Keine gesicherte Kausalrichtung."
        ],
        "feedback": "Drittvariablen oder umgekehrte Kausalität sind möglich.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-library-db",
    "subject": 38,
    "kind": "case",
    "version": 1,
    "title": "Bücher und Ausleihen verknüpfen",
    "context": "Buch enthält buch_id und titel. Ausleihe enthält ausleihe_id, buch_id und datum. Ein Buch kann mehrere historische Ausleihen haben.",
    "evidence": [
      "Buch(buch_id,titel)",
      "Ausleihe(ausleihe_id,buch_id,datum)",
      "1:n-Beziehung"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-library-db-1",
        "type": "choice",
        "prompt": "Primärschlüssel der Ausleihe?",
        "options": [
          "ausleihe_id",
          "datum",
          "titel"
        ],
        "answers": [
          "ausleihe_id"
        ],
        "feedback": "Eine eindeutige ID unterscheidet jede Ausleihe.",
        "points": 1
      },
      {
        "id": "case-library-db-2",
        "type": "choice",
        "prompt": "Fremdschlüssel zum Buch?",
        "options": [
          "datum",
          "buch_id",
          "ausleihe_id"
        ],
        "answers": [
          "buch_id"
        ],
        "feedback": "buch_id verweist auf den Schlüssel der Buchtabelle.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-library-db",
    "subject": 38,
    "kind": "knowledge",
    "version": 1,
    "title": "Relationale Daten",
    "objectives": [
      "JOIN, Aggregation und Schlüssel"
    ],
    "questions": [
      {
        "id": "test-library-db-1",
        "type": "choice",
        "prompt": "SQL-Operator zur Tabellenverknüpfung?",
        "options": [
          "JOIN",
          "DROP",
          "ORDER BY allein"
        ],
        "answers": [
          "JOIN"
        ],
        "feedback": "JOIN verknüpft passende Zeilen.",
        "points": 1
      },
      {
        "id": "test-library-db-2",
        "type": "choice",
        "prompt": "COUNT(*) in einer Gruppe zählt…",
        "options": [
          "Den Durchschnitt von Text.",
          "Ihre Zeilen.",
          "Die maximale Spaltenzahl."
        ],
        "answers": [
          "Ihre Zeilen."
        ],
        "feedback": "COUNT(*) zählt alle Zeilen.",
        "points": 1
      },
      {
        "id": "test-library-db-3",
        "type": "choice",
        "prompt": "Welcher Schlüssel muss eindeutig sein?",
        "options": [
          "Jeder beliebige Fremdschlüssel",
          "Jeder Textwert",
          "Primärschlüssel"
        ],
        "answers": [
          "Primärschlüssel"
        ],
        "feedback": "Primärschlüssel identifizieren Datensätze eindeutig.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-release",
    "subject": 39,
    "kind": "case",
    "version": 1,
    "title": "Suchfilter ausliefern",
    "context": "Ein Team entwickelt einen Suchfilter auf einem Branch. Alte Lernprofile sollen weiterhin funktionieren; automatisierte Tests und Rollback sind vorhanden.",
    "evidence": [
      "Separater Branch",
      "Bestehende Lernprofile",
      "Rollback möglich"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-release-1",
        "type": "choice",
        "prompt": "Welche Vorgehensweise ist sinnvoll?",
        "options": [
          "Review, Tests, Integration und Verifikation.",
          "Lernprofile löschen und danach testen.",
          "Hauptbranch ohne Prüfung ersetzen."
        ],
        "answers": [
          "Review, Tests, Integration und Verifikation."
        ],
        "feedback": "Kontrollierte Integration reduziert Risiken.",
        "points": 1
      },
      {
        "id": "case-release-2",
        "type": "choice",
        "prompt": "Welcher Test prüft den Profilerhalt direkt?",
        "options": [
          "Nur Schriftfarbe.",
          "Regressionstest mit altem Profil.",
          "Wetterfunktion."
        ],
        "answers": [
          "Regressionstest mit altem Profil."
        ],
        "feedback": "Ein vorhandenes Profil prüft Rückwärtskompatibilität.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-release",
    "subject": 39,
    "kind": "knowledge",
    "version": 1,
    "title": "Softwarequalität",
    "objectives": [
      "Unit-Tests, Regression und Review"
    ],
    "questions": [
      {
        "id": "test-release-1",
        "type": "choice",
        "prompt": "Unit-Test prüft typischerweise…",
        "options": [
          "Eine abgegrenzte Funktion.",
          "Nur das gesamte Produktionsnetz.",
          "Alle möglichen Systeme."
        ],
        "answers": [
          "Eine abgegrenzte Funktion."
        ],
        "feedback": "Kleine Einheiten möglichst isoliert.",
        "points": 1
      },
      {
        "id": "test-release-2",
        "type": "choice",
        "prompt": "Regression ist…",
        "options": [
          "Garantierter Geschwindigkeitsgewinn.",
          "Verschlechterung zuvor funktionierenden Verhaltens.",
          "Dokumentation ohne Code."
        ],
        "answers": [
          "Verschlechterung zuvor funktionierenden Verhaltens."
        ],
        "feedback": "Eine Änderung kann vorhandene Funktionalität beschädigen.",
        "points": 1
      },
      {
        "id": "test-release-3",
        "type": "choice",
        "prompt": "Pull Request dient…",
        "options": [
          "Verbergen aller Commits.",
          "Abschalten von Tests.",
          "Prüfung und nachvollziehbarer Integration."
        ],
        "answers": [
          "Prüfung und nachvollziehbarer Integration."
        ],
        "feedback": "Er bündelt Änderungen und Diskussion.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-representation",
    "subject": 43,
    "kind": "case",
    "version": 1,
    "title": "Sitze im Jugendparlament",
    "context": "Ein fiktives Parlament hat 100 Stimmen und 10 Sitze. A erhält 50, B 30 und C 20. Je 10 Stimmen ergeben im idealisierten Verfahren einen Sitz.",
    "evidence": [
      "A:50 B:30 C:20",
      "10 Sitze",
      "Keine Sperrklausel im Modell"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-representation-1",
        "type": "number",
        "prompt": "Sitze für B?",
        "answers": [
          "3"
        ],
        "feedback": "30/10=3.",
        "points": 1
      },
      {
        "id": "case-representation-2",
        "type": "choice",
        "prompt": "Was zeigt das Verhältnisprinzip hier?",
        "options": [
          "Größte Liste erhält alle Sitze.",
          "Alle Listen gleich viele Sitze.",
          "Sitzanteile folgen den Stimmenanteilen."
        ],
        "answers": [
          "Sitzanteile folgen den Stimmenanteilen."
        ],
        "feedback": "Die Sitzverteilung ist proportional.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-representation",
    "subject": 43,
    "kind": "knowledge",
    "version": 1,
    "title": "Politische Institutionen",
    "objectives": [
      "Institution, Machtbegrenzung und Aussagen"
    ],
    "questions": [
      {
        "id": "test-representation-1",
        "type": "choice",
        "prompt": "Politische Institution ist…",
        "options": [
          "Beliebige private Vorliebe.",
          "Stabiles Regel- oder Organisationsgefüge politischer Entscheidungen.",
          "Ausschließlich Wahlstimme."
        ],
        "answers": [
          "Stabiles Regel- oder Organisationsgefüge politischer Entscheidungen."
        ],
        "feedback": "Institutionen strukturieren Entscheidungen.",
        "points": 1
      },
      {
        "id": "test-representation-2",
        "type": "choice",
        "prompt": "Gewaltenteilung dient…",
        "options": [
          "Abschaffung jeder Kontrolle.",
          "Vereinheitlichung von Meinungen.",
          "Machtbegrenzung und Kontrolle."
        ],
        "answers": [
          "Machtbegrenzung und Kontrolle."
        ],
        "feedback": "Aufteilung kann Machtkonzentration begrenzen.",
        "points": 1
      },
      {
        "id": "test-representation-3",
        "type": "choice",
        "prompt": "Normative vs. empirische Aussagen?",
        "options": [
          "Normative bewerten, empirische sind an Beobachtungen prüfbar.",
          "Immer identisch.",
          "Empirische dürfen keine Daten nutzen."
        ],
        "answers": [
          "Normative bewerten, empirische sind an Beobachtungen prüfbar."
        ],
        "feedback": "Es handelt sich um unterschiedliche Begründungsarten.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-levels",
    "subject": 46,
    "kind": "case",
    "version": 1,
    "title": "Handeln auf mehreren Ebenen",
    "context": "Ein Workshop diskutiert eine Fragestellung mit grenzüberschreitenden Wirkungen und die Öffnungszeit einer lokalen Bibliothek. Thema ist Subsidiarität bei nicht ausschließlichen EU-Zuständigkeiten.",
    "evidence": [
      "Grenzüberschreitendes Problem",
      "Lokale Öffnungszeit",
      "Zuständigkeit muss geprüft werden"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-levels-1",
        "type": "choice",
        "prompt": "Welche Frage liefert eher einen Grund für gemeinsames Handeln?",
        "options": [
          "Einzelne Bibliotheksöffnungszeit.",
          "Keine Frage betrifft mehrere Ebenen.",
          "Grenzüberschreitende Fragestellung."
        ],
        "answers": [
          "Grenzüberschreitende Fragestellung."
        ],
        "feedback": "Gemeinsames Handeln kann bei grenzüberschreitenden Wirkungen Mehrwert haben.",
        "points": 1
      },
      {
        "id": "case-levels-2",
        "type": "choice",
        "prompt": "Was ist zusätzlich zu prüfen?",
        "options": [
          "Zuständigkeit, Subsidiarität und Verhältnismäßigkeit.",
          "Anzahl der Bibliotheken allein.",
          "Ob alle Entscheidungen zentralisiert werden."
        ],
        "answers": [
          "Zuständigkeit, Subsidiarität und Verhältnismäßigkeit."
        ],
        "feedback": "EU-Handeln setzt übertragene Zuständigkeit voraus.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-levels",
    "subject": 46,
    "kind": "knowledge",
    "version": 1,
    "title": "EU-Institutionen",
    "objectives": [
      "Institutionelle Aufgaben und Rechtsakte"
    ],
    "questions": [
      {
        "id": "test-levels-1",
        "type": "choice",
        "prompt": "Wer vertritt Regierungen im ordentlichen Gesetzgebungsverfahren?",
        "options": [
          "Europäischer Gerichtshof",
          "Europäische Zentralbank",
          "Rat der Europäischen Union"
        ],
        "answers": [
          "Rat der Europäischen Union"
        ],
        "feedback": "Rat und Parlament wirken an Gesetzgebung mit.",
        "points": 1
      },
      {
        "id": "test-levels-2",
        "type": "choice",
        "prompt": "Typische Rolle der Kommission?",
        "options": [
          "Initiativrecht in vielen Bereichen.",
          "Ersetzt nationale Parlamente.",
          "Entscheidet allein jede Wahl."
        ],
        "answers": [
          "Initiativrecht in vielen Bereichen."
        ],
        "feedback": "Sie legt typischerweise Legislativvorschläge vor.",
        "points": 1
      },
      {
        "id": "test-levels-3",
        "type": "choice",
        "prompt": "Verordnung gegenüber Richtlinie?",
        "options": [
          "Beide immer freiwillig.",
          "Verordnung gilt unmittelbar; Richtlinie bindet hinsichtlich des Ziels und erfordert regelmäßig Umsetzung.",
          "Richtlinie nie verbindlich."
        ],
        "answers": [
          "Verordnung gilt unmittelbar; Richtlinie bindet hinsichtlich des Ziels und erfordert regelmäßig Umsetzung."
        ],
        "feedback": "Art. 288 AEUV unterscheidet Rechtswirkungen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-survey",
    "subject": 53,
    "kind": "case",
    "version": 1,
    "title": "Vereinsbeteiligung erfragen",
    "context": "Ein Fragebogen für alle Jugendlichen im Stadtteil wird ausschließlich in einer aktiven Vereinsgruppe geteilt. 80 % der 50 Antwortenden nehmen regelmäßig teil.",
    "evidence": [
      "Nur aktive Gruppe erreicht",
      "50 Antworten",
      "80 % regelmäßig aktiv"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-survey-1",
        "type": "choice",
        "prompt": "Naheliegende Verzerrung?",
        "options": [
          "Die Zahl 80 % ist verboten.",
          "Befragung unmöglich.",
          "Auswahlverzerrung."
        ],
        "answers": [
          "Auswahlverzerrung."
        ],
        "feedback": "Teilnahmebereitschaft hängt möglicherweise mit Aktivität zusammen.",
        "points": 1
      },
      {
        "id": "case-survey-2",
        "type": "choice",
        "prompt": "Unmittelbar gestützte Aussage?",
        "options": [
          "80 % der Antwortenden nehmen regelmäßig teil.",
          "80 % aller Jugendlichen nehmen teil.",
          "Alle Nichtantwortenden sind Vereinsmitglieder."
        ],
        "answers": [
          "80 % der Antwortenden nehmen regelmäßig teil."
        ],
        "feedback": "Die Daten beschreiben zunächst die tatsächlich Befragten.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-survey",
    "subject": 53,
    "kind": "knowledge",
    "version": 1,
    "title": "Soziologische Forschung",
    "objectives": [
      "Normen, Operationalisierung und Methoden"
    ],
    "questions": [
      {
        "id": "test-survey-1",
        "type": "choice",
        "prompt": "Soziale Norm bedeutet…",
        "options": [
          "Physikalischer Messwert.",
          "Unveränderliche biologische Eigenschaft.",
          "Geteilte Verhaltenserwartung."
        ],
        "answers": [
          "Geteilte Verhaltenserwartung."
        ],
        "feedback": "Normen koordinieren Erwartungen.",
        "points": 1
      },
      {
        "id": "test-survey-2",
        "type": "choice",
        "prompt": "Operationalisierung dient…",
        "options": [
          "Übersetzen abstrakter Konzepte in beobachtbare Indikatoren.",
          "Erfinden von Daten.",
          "Abschaffen theoretischer Fragen."
        ],
        "answers": [
          "Übersetzen abstrakter Konzepte in beobachtbare Indikatoren."
        ],
        "feedback": "Verbindet Begriffe mit Messverfahren.",
        "points": 1
      },
      {
        "id": "test-survey-3",
        "type": "choice",
        "prompt": "Methode für individuelle Deutungen?",
        "options": [
          "Nur anonyme Summenzahl",
          "Qualitatives leitfadengestütztes Interview",
          "Würfelwurf"
        ],
        "answers": [
          "Qualitatives leitfadengestütztes Interview"
        ],
        "feedback": "Interviews vertiefen Bedeutungen und Perspektiven.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-river",
    "subject": 60,
    "kind": "case",
    "version": 1,
    "title": "Abfluss nach Regen",
    "context": "Zwei Einzugsgebiete gleicher Größe erhalten gleichen Niederschlag. A ist weitgehend versiegelt, B durchlässig und bewachsen. Alle übrigen Modellbedingungen sind gleich.",
    "evidence": [
      "A versiegelt",
      "B durchlässig und bewachsen",
      "Gleicher Niederschlag"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-river-1",
        "type": "choice",
        "prompt": "Wo ist rascher Oberflächenabfluss wahrscheinlicher?",
        "options": [
          "B",
          "A",
          "Zwingend gleich"
        ],
        "answers": [
          "A"
        ],
        "feedback": "Versiegelung hemmt Versickerung.",
        "points": 1
      },
      {
        "id": "case-river-2",
        "type": "choice",
        "prompt": "Geeignete Messreihe?",
        "options": [
          "Farbe der Legende.",
          "Buchstaben im Ortsnamen.",
          "Abflussganglinie am Auslass nach Regen."
        ],
        "answers": [
          "Abflussganglinie am Auslass nach Regen."
        ],
        "feedback": "Die Ganglinie zeigt zeitliche Abflussreaktion.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-river",
    "subject": 60,
    "kind": "knowledge",
    "version": 1,
    "title": "Wasser und Landschaft",
    "objectives": [
      "Wasserscheide, Ablagerung und Infiltration"
    ],
    "questions": [
      {
        "id": "test-river-1",
        "type": "choice",
        "prompt": "Wasserscheide ist…",
        "options": [
          "Horizontale Linie jeder Karte.",
          "Grenze zwischen Einzugsgebieten.",
          "Ein Regentropfen."
        ],
        "answers": [
          "Grenze zwischen Einzugsgebieten."
        ],
        "feedback": "Sie trennt Abflussgebiete.",
        "points": 1
      },
      {
        "id": "test-river-2",
        "type": "choice",
        "prompt": "Sedimente lagern sich häufig ab, wenn…",
        "options": [
          "Strömung zwingend schneller wird.",
          "Kein Material vorhanden ist.",
          "Transportkapazität abnimmt."
        ],
        "answers": [
          "Transportkapazität abnimmt."
        ],
        "feedback": "Sinkende Transportkapazität kann Ablagerung auslösen.",
        "points": 1
      },
      {
        "id": "test-river-3",
        "type": "choice",
        "prompt": "Infiltration bezeichnet…",
        "options": [
          "Eindringen von Wasser in Boden.",
          "Verdunstung aus Wolken.",
          "Plattenbewegung."
        ],
        "answers": [
          "Eindringen von Wasser in Boden."
        ],
        "feedback": "Wasser tritt in den Boden ein.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-commute",
    "subject": 61,
    "kind": "case",
    "version": 1,
    "title": "Wohnstandorte vergleichen",
    "context": "A hat Supermarkt in 400 m, Haltestelle in 250 m und Schule in 800 m. B hat dieselben Ziele in 2 km, 1,5 km und 2,5 km. Angaben zu Mietkosten und Barrieren fehlen.",
    "evidence": [
      "A:400/250/800 m",
      "B:2000/1500/2500 m",
      "Keine weiteren Qualitätsdaten"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-commute-1",
        "type": "choice",
        "prompt": "Welcher Ort hat nach Entfernungen bessere Naherreichbarkeit?",
        "options": [
          "A",
          "B",
          "Beide identisch"
        ],
        "answers": [
          "A"
        ],
        "feedback": "A liegt näher an allen drei Zielen.",
        "points": 1
      },
      {
        "id": "case-commute-2",
        "type": "choice",
        "prompt": "Welche Aussage wäre unzulässig?",
        "options": [
          "A liegt näher an den genannten Einrichtungen.",
          "A ist für jede Person in jeder Hinsicht besser.",
          "Für Gesamtbewertung fehlen Daten."
        ],
        "answers": [
          "A ist für jede Person in jeder Hinsicht besser."
        ],
        "feedback": "Wohnqualität hängt von weiteren Faktoren ab.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-commute",
    "subject": 61,
    "kind": "knowledge",
    "version": 1,
    "title": "Siedlung und Mobilität",
    "objectives": [
      "Suburbanisierung, Erreichbarkeit, Segregation"
    ],
    "questions": [
      {
        "id": "test-commute-1",
        "type": "choice",
        "prompt": "Suburbanisierung ist…",
        "options": [
          "Verlagerung von Bevölkerung oder Funktionen ins Umland.",
          "Verschwinden jeder Stadt.",
          "Gebirgsentstehung."
        ],
        "answers": [
          "Verlagerung von Bevölkerung oder Funktionen ins Umland."
        ],
        "feedback": "Wachstum und Verlagerung im Umland.",
        "points": 1
      },
      {
        "id": "test-commute-2",
        "type": "choice",
        "prompt": "Was kann Erreichbarkeit trotz kurzer Luftlinie senken?",
        "options": [
          "Kürzere Distanz allein.",
          "Barriere ohne Übergang.",
          "Zusätzlicher direkter Weg."
        ],
        "answers": [
          "Barriere ohne Übergang."
        ],
        "feedback": "Wege und Zugänglichkeit bestimmen tatsächlichen Zugang.",
        "points": 1
      },
      {
        "id": "test-commute-3",
        "type": "choice",
        "prompt": "Räumliche Segregation meint…",
        "options": [
          "Zwingend gleiche Verteilung.",
          "Globale Temperaturänderung.",
          "Ungleichmäßige räumliche Verteilung sozialer Gruppen."
        ],
        "answers": [
          "Ungleichmäßige räumliche Verteilung sozialer Gruppen."
        ],
        "feedback": "Segregation beschreibt räumliche Trennung und Konzentration.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-scale",
    "subject": 62,
    "kind": "case",
    "version": 1,
    "title": "Strecke auf einer Karte",
    "context": "Eine Papierkarte hat Maßstab 1:25.000. Eine gerade Strecke misst 8 cm. Ein tatsächlicher Weg ist 2,6 km lang.",
    "evidence": [
      "1:25.000",
      "8 cm gerade Strecke",
      "2,6 km Weg"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-scale-1",
        "type": "number",
        "prompt": "Gerade Strecke in Kilometern?",
        "answers": [
          "2"
        ],
        "feedback": "8·25.000 cm = 2 km.",
        "points": 1
      },
      {
        "id": "case-scale-2",
        "type": "choice",
        "prompt": "Warum ist der Weg länger?",
        "options": [
          "Maßstab gilt nur für Farben.",
          "Eine Route kann nie länger sein.",
          "Wegenetz kann Umwege enthalten."
        ],
        "answers": [
          "Wegenetz kann Umwege enthalten."
        ],
        "feedback": "Luftlinie und Weglänge sind verschieden.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-scale",
    "subject": 62,
    "kind": "knowledge",
    "version": 1,
    "title": "Maßstab und Karten",
    "objectives": [
      "Umrechnung, Legenden, Projektionen"
    ],
    "questions": [
      {
        "id": "test-scale-1",
        "type": "number",
        "prompt": "1 cm bei 1:100.000 entspricht wie vielen km?",
        "answers": [
          "1"
        ],
        "feedback": "100.000 cm = 1 km.",
        "points": 1
      },
      {
        "id": "test-scale-2",
        "type": "choice",
        "prompt": "Eine Legende erklärt…",
        "options": [
          "Zukunft aller Orte.",
          "Alter der Leser.",
          "Symbole und Farben."
        ],
        "answers": [
          "Symbole und Farben."
        ],
        "feedback": "Grafische Zeichen werden Bedeutungen zugeordnet.",
        "points": 1
      },
      {
        "id": "test-scale-3",
        "type": "choice",
        "prompt": "Warum verzerrt eine ebene Weltkarte Eigenschaften?",
        "options": [
          "Gekrümmte Oberfläche lässt sich nicht verzerrungsfrei ebnen.",
          "Jeder Maßstab ist falsch.",
          "Nur Beschriftungen verzerren."
        ],
        "answers": [
          "Gekrümmte Oberfläche lässt sich nicht verzerrungsfrei ebnen."
        ],
        "feedback": "Projektionen bewahren manche Eigenschaften zulasten anderer.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-attention",
    "subject": 64,
    "kind": "case",
    "version": 1,
    "title": "Lernen mit Unterbrechungen",
    "context": "In einem Modellversuch werden Personen zufällig zwei Gruppen zugeordnet. A arbeitet ohne Unterbrechung, B erhält regelmäßige neutrale Hinweise. Aufgaben und Zeit sind gleich.",
    "evidence": [
      "Zufällige Zuweisung",
      "A ohne, B mit Unterbrechung",
      "Gleiche Aufgaben und Zeit"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-attention-1",
        "type": "choice",
        "prompt": "Manipulierte Variable?",
        "options": [
          "Aufgabeninhalt",
          "Bearbeitungszeit",
          "Unterbrechungsbedingung"
        ],
        "answers": [
          "Unterbrechungsbedingung"
        ],
        "feedback": "Die Unterbrechung ist die unabhängige Variable.",
        "points": 1
      },
      {
        "id": "case-attention-2",
        "type": "choice",
        "prompt": "Welche Messung passt?",
        "options": [
          "Fehlerzahl nach gleicher Regel.",
          "Lieblingsfarbe.",
          "Nur Namen."
        ],
        "answers": [
          "Fehlerzahl nach gleicher Regel."
        ],
        "feedback": "Eine einheitliche Operationalisierung ermöglicht Vergleich.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-attention",
    "subject": 64,
    "kind": "knowledge",
    "version": 1,
    "title": "Aufmerksamkeit und Gedächtnis",
    "objectives": [
      "Arbeitsgedächtnis, Abrufhinweise, Störvariablen"
    ],
    "questions": [
      {
        "id": "test-attention-1",
        "type": "choice",
        "prompt": "Arbeitsgedächtnis dient…",
        "options": [
          "Unbegrenzter dauerhafter Speicherung.",
          "Nur Muskelbewegungen.",
          "Vorübergehendem Aufrechterhalten und Verarbeiten von Information."
        ],
        "answers": [
          "Vorübergehendem Aufrechterhalten und Verarbeiten von Information."
        ],
        "feedback": "Es unterstützt aktuelle Verarbeitung bei begrenzter Kapazität.",
        "points": 1
      },
      {
        "id": "test-attention-2",
        "type": "choice",
        "prompt": "Beispiel für Abrufhinweis?",
        "options": [
          "Stichwort hilft beim Erinnern einer Definition.",
          "Nur Lösung erneut lesen.",
          "Beliebige Zahl löscht Wissen."
        ],
        "answers": [
          "Stichwort hilft beim Erinnern einer Definition."
        ],
        "feedback": "Hinweise können Zugang zu gespeichertem Wissen erleichtern.",
        "points": 1
      },
      {
        "id": "test-attention-3",
        "type": "choice",
        "prompt": "Was verbessert experimentelle Gruppenvergleiche?",
        "options": [
          "Nur gewünschtes Ergebnis berichten.",
          "Störvariablen kontrollieren.",
          "Bedingungen nach Ergebnis ändern."
        ],
        "answers": [
          "Störvariablen kontrollieren."
        ],
        "feedback": "Kontrolle reduziert alternative Erklärungen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-recall",
    "subject": 68,
    "kind": "case",
    "version": 1,
    "title": "Zwei Lernpläne vergleichen",
    "context": "Plan A: dreimal lesen am selben Tag. Plan B: verstehen, an drei Tagen abrufen, Feedback nutzen. Ein gemeinsamer Test erfolgt nach einer Woche.",
    "evidence": [
      "A geballtes Lesen",
      "B verteilter Abruf mit Feedback",
      "Verzögerter Test"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-recall-1",
        "type": "choice",
        "prompt": "Welche Prinzipien kombiniert B?",
        "options": [
          "Nur passives Markieren.",
          "Nur längere Bildschirmzeit.",
          "Verteiltes Lernen und aktiven Abruf."
        ],
        "answers": [
          "Verteiltes Lernen und aktiven Abruf."
        ],
        "feedback": "B verteilt selbstständige Abrufgelegenheiten.",
        "points": 1
      },
      {
        "id": "case-recall-2",
        "type": "choice",
        "prompt": "Warum nach einer Woche testen?",
        "options": [
          "Längerfristigen Abruf besser erfassen.",
          "Identische Ergebnisse garantieren.",
          "Strategien bedeutungslos machen."
        ],
        "answers": [
          "Längerfristigen Abruf besser erfassen."
        ],
        "feedback": "Verzögerung trennt kurzfristige Vertrautheit eher von nachhaltigem Abruf.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-recall",
    "subject": 68,
    "kind": "knowledge",
    "version": 1,
    "title": "Lernstrategien",
    "objectives": [
      "Abruf, Feedback und Verteilung"
    ],
    "questions": [
      {
        "id": "test-recall-1",
        "type": "choice",
        "prompt": "Aktiver Abruf ist…",
        "options": [
          "Absatz erneut markieren.",
          "Lösung zuerst vollständig lesen.",
          "Frage ohne Blick auf die Lösung beantworten."
        ],
        "answers": [
          "Frage ohne Blick auf die Lösung beantworten."
        ],
        "feedback": "Wissen aus dem Gedächtnis rekonstruieren.",
        "points": 1
      },
      {
        "id": "test-recall-2",
        "type": "choice",
        "prompt": "Warum Feedback nach Fehlversuch?",
        "options": [
          "Falsche Antwort korrigieren und weiteren Abruf unterstützen.",
          "Person kann nie lernen.",
          "Jede Übung ersetzen."
        ],
        "answers": [
          "Falsche Antwort korrigieren und weiteren Abruf unterstützen."
        ],
        "feedback": "Feedback hilft korrigieren, garantiert aber kein Behalten.",
        "points": 1
      },
      {
        "id": "test-recall-3",
        "type": "choice",
        "prompt": "Verteiltes Lernen bedeutet…",
        "options": [
          "Alle Wiederholungen in einer Sitzung.",
          "Mehrere kürzere Sitzungen mit Abständen.",
          "Nie wiederholen."
        ],
        "answers": [
          "Mehrere kürzere Sitzungen mit Abständen."
        ],
        "feedback": "Übungsgelegenheiten werden zeitlich verteilt.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-argument",
    "subject": 69,
    "kind": "case",
    "version": 1,
    "title": "Ein Argument über Bücher",
    "context": "Prämisse 1: Alle Bücher in Regal X sind katalogisiert. Prämisse 2: Band B steht in X. Schlussfolgerung: B ist katalogisiert.",
    "evidence": [
      "Allaussage",
      "Einzelfall erfüllt Bedingung",
      "Schlussfolgerung über B"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-argument-1",
        "type": "choice",
        "prompt": "Wie ist die Schlussform zu beurteilen?",
        "options": [
          "Nur zufällige Assoziation.",
          "Deduktiv gültig.",
          "Ungültig, weil Bücher keine Prämissen sind."
        ],
        "answers": [
          "Deduktiv gültig."
        ],
        "feedback": "Die Allaussage wird korrekt angewendet.",
        "points": 1
      },
      {
        "id": "case-argument-2",
        "type": "choice",
        "prompt": "Was ist separat zu prüfen?",
        "options": [
          "Länge des Satzes.",
          "Beliebtheit der Schlussfolgerung.",
          "Ob die Prämissen zutreffen."
        ],
        "answers": [
          "Ob die Prämissen zutreffen."
        ],
        "feedback": "Gültigkeit und Wahrheit der Prämissen unterscheiden sich.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-argument",
    "subject": 69,
    "kind": "knowledge",
    "version": 1,
    "title": "Erkenntnis und Argumentation",
    "objectives": [
      "Gegenbeispiele, Wissen und normative Fragen"
    ],
    "questions": [
      {
        "id": "test-argument-1",
        "type": "choice",
        "prompt": "Gegenbeispiel zu Allaussage?",
        "options": [
          "Beliebige Zustimmung.",
          "Ein Fall ohne die behauptete Eigenschaft.",
          "Wiederholung der Behauptung."
        ],
        "answers": [
          "Ein Fall ohne die behauptete Eigenschaft."
        ],
        "feedback": "Ein Gegenbeispiel widerlegt die Allaussage.",
        "points": 1
      },
      {
        "id": "test-argument-2",
        "type": "choice",
        "prompt": "Erkenntnistheorie untersucht…",
        "options": [
          "Nur Schriftgrößen.",
          "Nur Planetenmasse.",
          "Bedingungen und Grenzen von Wissen."
        ],
        "answers": [
          "Bedingungen und Grenzen von Wissen."
        ],
        "feedback": "Sie fragt nach Wissen und Rechtfertigung.",
        "points": 1
      },
      {
        "id": "test-argument-3",
        "type": "choice",
        "prompt": "Welche Frage ist normativ?",
        "options": [
          "Was sollte gerechterweise getan werden?",
          "Wie viele Stühle sind da?",
          "Wann wurde der Brief geschrieben?"
        ],
        "answers": [
          "Was sollte gerechterweise getan werden?"
        ],
        "feedback": "Normative Fragen betreffen Sollensmaßstäbe.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-sharing",
    "subject": 70,
    "kind": "case",
    "version": 1,
    "title": "Gemeinsamen Lernrechner verteilen",
    "context": "Vier Personen brauchen einen Rechner für unterschiedliche Aufgaben. Zwei haben zu Hause keinen eigenen Rechner. Alle benötigen mindestens kurze Bearbeitungszeit.",
    "evidence": [
      "Begrenzte Ressource",
      "Unterschiedlicher Bedarf",
      "Mindestzugang für alle erforderlich"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-sharing-1",
        "type": "choice",
        "prompt": "Welche Lösung berücksichtigt bedarfsorientierte Gerechtigkeit?",
        "options": [
          "Grundzeit für alle und nachvollziehbare Zusatzzeit nach Bedarf.",
          "Alle Zeit der ersten Person.",
          "Dauerhafter Ausschluss nach Zufall."
        ],
        "answers": [
          "Grundzeit für alle und nachvollziehbare Zusatzzeit nach Bedarf."
        ],
        "feedback": "Mindestzugang und bedarfsbezogene Zusatzzeit berücksichtigen Chancen.",
        "points": 1
      },
      {
        "id": "case-sharing-2",
        "type": "choice",
        "prompt": "Welche Frage bleibt für die Abwägung wichtig?",
        "options": [
          "Wie lässt sich jede Begründung vermeiden?",
          "Wie werden Bedarf und Gleichbehandlung begründet?",
          "Wer hat den längsten Namen?"
        ],
        "answers": [
          "Wie werden Bedarf und Gleichbehandlung begründet?"
        ],
        "feedback": "Ethische Urteile brauchen offengelegte Kriterien.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-sharing",
    "subject": 70,
    "kind": "knowledge",
    "version": 1,
    "title": "Ethische Perspektiven",
    "objectives": [
      "Konsequenz, Pflicht und Konflikt"
    ],
    "questions": [
      {
        "id": "test-sharing-1",
        "type": "choice",
        "prompt": "Konsequentialistische Frage?",
        "options": [
          "Welche Folgen haben Alternativen?",
          "Welche Schriftart?",
          "Wie viele Buchstaben?"
        ],
        "answers": [
          "Welche Folgen haben Alternativen?"
        ],
        "feedback": "Folgen sind der zentrale Beurteilungsmaßstab.",
        "points": 1
      },
      {
        "id": "test-sharing-2",
        "type": "choice",
        "prompt": "Pflichtenethische Frage?",
        "options": [
          "Welche Handlung ist zufällig kürzer?",
          "Welche moralischen Pflichten gelten?",
          "Wie warm ist die Luft?"
        ],
        "answers": [
          "Welche moralischen Pflichten gelten?"
        ],
        "feedback": "Deontologische Ansätze fokussieren Pflichten und Regeln.",
        "points": 1
      },
      {
        "id": "test-sharing-3",
        "type": "choice",
        "prompt": "Ethischer Konflikt ist…",
        "options": [
          "Jede Multiplikation.",
          "Frage ohne Werte.",
          "Spannung zwischen begründbaren moralischen Ansprüchen."
        ],
        "answers": [
          "Spannung zwischen begründbaren moralischen Ansprüchen."
        ],
        "feedback": "Werte oder Pflichten können unterschiedliche Handlungen nahelegen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-capacity",
    "subject": 71,
    "kind": "case",
    "version": 1,
    "title": "Fiktiver Markt für Schulhefte",
    "context": "Bei 2 € werden 80 Hefte nachgefragt und 40 angeboten. Bei 4 € werden 40 nachgefragt und 80 angeboten. Andere Bedingungen bleiben gleich.",
    "evidence": [
      "Preis 2 €: N80/A40",
      "Preis 4 €: N40/A80",
      "Sonstige Modellbedingungen konstant"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-capacity-1",
        "type": "choice",
        "prompt": "Zustand bei 2 €?",
        "options": [
          "Angebotsüberschuss von 40.",
          "Nachfrageüberschuss von 40.",
          "Gleichgewicht."
        ],
        "answers": [
          "Nachfrageüberschuss von 40."
        ],
        "feedback": "80−40=40.",
        "points": 1
      },
      {
        "id": "case-capacity-2",
        "type": "choice",
        "prompt": "Was zeigt der Wechsel zu 4 €?",
        "options": [
          "Beide sinken.",
          "Beide bleiben gleich.",
          "Nachfrage sinkt, Angebot steigt."
        ],
        "answers": [
          "Nachfrage sinkt, Angebot steigt."
        ],
        "feedback": "Die beiden Datenpaare zeigen gegenläufige Mengenänderungen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-capacity",
    "subject": 71,
    "kind": "knowledge",
    "version": 1,
    "title": "Knappheit und Märkte",
    "objectives": [
      "Opportunitätskosten und Nachfrage"
    ],
    "questions": [
      {
        "id": "test-capacity-1",
        "type": "choice",
        "prompt": "Opportunitätskosten sind…",
        "options": [
          "Nur gezahlte Euro.",
          "Entgangener Nutzen der besten nicht gewählten Alternative.",
          "Alle denkbaren Kosten unabhängig von Wahl."
        ],
        "answers": [
          "Entgangener Nutzen der besten nicht gewählten Alternative."
        ],
        "feedback": "Sie beziehen sich auf die beste aufgegebene Alternative.",
        "points": 1
      },
      {
        "id": "test-capacity-2",
        "type": "choice",
        "prompt": "Nachfragefunktion verbindet…",
        "options": [
          "Nur Lagerbestand.",
          "Nur Unternehmenszahl.",
          "Preis und nachgefragte Menge ceteris paribus."
        ],
        "answers": [
          "Preis und nachgefragte Menge ceteris paribus."
        ],
        "feedback": "Sie zeigt nachgefragte Mengen bei Preisen.",
        "points": 1
      },
      {
        "id": "test-capacity-3",
        "type": "number",
        "prompt": "Nachfrage 120, Angebot 90: Überschuss der Nachfrage?",
        "answers": [
          "30"
        ],
        "feedback": "120−90=30.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-rhythm",
    "subject": 85,
    "kind": "case",
    "version": 1,
    "title": "Takt in einer Ensembleprobe",
    "context": "Ein 4/4-Takt enthält zwei Viertelnoten und eine punktierte Viertelnote. Ein restlicher Notenwert fehlt.",
    "evidence": [
      "Vier Viertelzählzeiten",
      "Zwei Viertelnoten",
      "Punktierte Viertelnote"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-rhythm-1",
        "type": "number",
        "prompt": "Belegte Viertelzählzeiten?",
        "answers": [
          "3.5"
        ],
        "feedback": "2+1,5=3,5.",
        "points": 1
      },
      {
        "id": "case-rhythm-2",
        "type": "choice",
        "prompt": "Welche einzelne Note füllt den Rest?",
        "options": [
          "Achtelnote",
          "Halbe Note",
          "Ganze Note"
        ],
        "answers": [
          "Achtelnote"
        ],
        "feedback": "Eine Achtel entspricht einer halben Viertelzählzeit.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-rhythm",
    "subject": 85,
    "kind": "knowledge",
    "version": 1,
    "title": "Rhythmus und Harmonie",
    "objectives": [
      "Notenwerte, Intervalle, Dreiklänge"
    ],
    "questions": [
      {
        "id": "test-rhythm-1",
        "type": "number",
        "prompt": "Halbtonschritte einer reinen Quinte?",
        "answers": [
          "7"
        ],
        "feedback": "Die gleichstufige Quinte hat sieben Halbtöne.",
        "points": 1
      },
      {
        "id": "test-rhythm-2",
        "type": "choice",
        "prompt": "C-Dur-Dreiklang?",
        "options": [
          "C–E–G",
          "C–Es–G",
          "C–F–A"
        ],
        "answers": [
          "C–E–G"
        ],
        "feedback": "Grundton, große Terz und reine Quinte.",
        "points": 1
      },
      {
        "id": "test-rhythm-3",
        "type": "number",
        "prompt": "Wie viele Achtel entsprechen einer halben Note?",
        "answers": [
          "4"
        ],
        "feedback": "Zwei Viertel sind vier Achtel.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-sources",
    "subject": 95,
    "kind": "case",
    "version": 1,
    "title": "Bericht zu einem Modellversuch",
    "context": "Eine Gruppe hat einen Fachaufsatz mit dokumentiertem Verfahren, ein anonymes Forum ohne Daten und drei eigene dokumentierte Messungen.",
    "evidence": [
      "A: Aufsatz mit Methode",
      "B: anonymes Forum ohne Daten",
      "Eigene Stichprobe n=3"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-sources-1",
        "type": "choice",
        "prompt": "Welcher methodische Bezug ist zunächst besser?",
        "options": [
          "A",
          "B allein",
          "Keine dokumentierte Quelle jemals"
        ],
        "answers": [
          "A"
        ],
        "feedback": "Dokumentation ermöglicht Überprüfung, garantiert aber keine Fehlerfreiheit.",
        "points": 1
      },
      {
        "id": "case-sources-2",
        "type": "choice",
        "prompt": "Wie die drei Messungen berichten?",
        "options": [
          "Endgültiger Beweis für alle Fälle.",
          "Transparent mit kleiner Stichprobe und begrenzter Aussagekraft.",
          "Nur wenn sie die These bestätigen."
        ],
        "answers": [
          "Transparent mit kleiner Stichprobe und begrenzter Aussagekraft."
        ],
        "feedback": "Kleine Stichprobe begrenzt Schlussfolgerungen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-sources",
    "subject": 95,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenschaftliches Arbeiten",
    "objectives": [
      "Hypothese, Methode, Zitation"
    ],
    "questions": [
      {
        "id": "test-sources-1",
        "type": "choice",
        "prompt": "Hypothese ist…",
        "options": [
          "Begründete prinzipiell prüfbare Annahme.",
          "Nie überprüfbares Ergebnis.",
          "Beliebiger Dateiname."
        ],
        "answers": [
          "Begründete prinzipiell prüfbare Annahme."
        ],
        "feedback": "Beobachtungen können sie stützen oder infrage stellen.",
        "points": 1
      },
      {
        "id": "test-sources-2",
        "type": "choice",
        "prompt": "Nachvollziehbarer Methodenabschnitt ermöglicht…",
        "options": [
          "Glauben ohne Daten.",
          "Prüfung und gegebenenfalls Replikation.",
          "Quellen verbergen."
        ],
        "answers": [
          "Prüfung und gegebenenfalls Replikation."
        ],
        "feedback": "Transparenz ermöglicht kritische Prüfung.",
        "points": 1
      },
      {
        "id": "test-sources-3",
        "type": "choice",
        "prompt": "Übernommene Aussage sollte…",
        "options": [
          "Als eigene Entdeckung gelten.",
          "Ohne Quelle erscheinen.",
          "Mit passender Quelle belegt werden; direkte Zitate kennzeichnen."
        ],
        "answers": [
          "Mit passender Quelle belegt werden; direkte Zitate kennzeichnen."
        ],
        "feedback": "Zitation macht Herkunft und Beleglage nachvollziehbar.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-claims",
    "subject": 96,
    "kind": "case",
    "version": 1,
    "title": "Eine auffällige Grafik prüfen",
    "context": "Eine Grafik zeigt A=49 und B=51. Die y-Achse beginnt bei 48. Ein Text behauptet, B sei mehr als dreimal so groß wie A.",
    "evidence": [
      "A=49",
      "B=51",
      "Achsenbeginn 48"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-claims-1",
        "type": "number",
        "prompt": "Absolute Differenz?",
        "answers": [
          "2"
        ],
        "feedback": "51−49=2.",
        "points": 1
      },
      {
        "id": "case-claims-2",
        "type": "choice",
        "prompt": "Was ist problematisch?",
        "options": [
          "Balkenhöhen überzeichnen den Unterschied; 51 ist nicht dreimal 49.",
          "Zahlen sind nicht vergleichbar.",
          "Abgeschnittene Achsen beweisen immer Fälschung."
        ],
        "answers": [
          "Balkenhöhen überzeichnen den Unterschied; 51 ist nicht dreimal 49."
        ],
        "feedback": "Die Zahlen müssen unabhängig von optischer Darstellung geprüft werden.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-claims",
    "subject": 96,
    "kind": "knowledge",
    "version": 1,
    "title": "Kritisches Denken",
    "objectives": [
      "Fehlschlüsse, Kausalität, Unsicherheit"
    ],
    "questions": [
      {
        "id": "test-claims-1",
        "type": "choice",
        "prompt": "Welches ersetzt ein Argument durch einen persönlichen Angriff?",
        "options": [
          "Rechnung enthält konkreten Fehler.",
          "Daten stützen Aussage nicht.",
          "Person unsympathisch, also These falsch."
        ],
        "answers": [
          "Person unsympathisch, also These falsch."
        ],
        "feedback": "Ad hominem ersetzt sachliche Prüfung.",
        "points": 1
      },
      {
        "id": "test-claims-2",
        "type": "choice",
        "prompt": "Sinnvolle Frage zu Kausalbehauptung?",
        "options": [
          "Welche alternative Erklärung könnte dieselbe Beobachtung verursachen?",
          "Ist die Behauptung beliebt?",
          "Ist der Satz kurz?"
        ],
        "answers": [
          "Welche alternative Erklärung könnte dieselbe Beobachtung verursachen?"
        ],
        "feedback": "Alternative Erklärungen sind zentral.",
        "points": 1
      },
      {
        "id": "test-claims-3",
        "type": "choice",
        "prompt": "Gute, nicht abschließende Evidenz verlangt…",
        "options": [
          "Absolute Sicherheit.",
          "Vorläufige Schlussfolgerung mit Unsicherheit.",
          "Evidenz ignorieren."
        ],
        "answers": [
          "Vorläufige Schlussfolgerung mit Unsicherheit."
        ],
        "feedback": "Schlussfolgerung der Belegstärke anpassen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-teaching",
    "subject": 98,
    "kind": "case",
    "version": 1,
    "title": "Unterricht über Diagramme",
    "context": "Ziel: Lernende erkennen verzerrende Skalierung und begründen sie. Entwurf A lässt Definitionen abschreiben; B lässt Diagramme vergleichen, begründen und Feedback nutzen.",
    "evidence": [
      "Beobachtbares Transferziel",
      "A: Abschreiben",
      "B: Vergleichen und Begründen"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-teaching-1",
        "type": "choice",
        "prompt": "Welcher Entwurf passt unmittelbar besser?",
        "options": [
          "A allein",
          "B",
          "Beide ohne Bezug gleichwertig"
        ],
        "answers": [
          "B"
        ],
        "feedback": "B übt die Handlungen des Lernziels.",
        "points": 1
      },
      {
        "id": "case-teaching-2",
        "type": "choice",
        "prompt": "Welcher Transfercheck ist geeigneter?",
        "options": [
          "Musterlösung abschreiben.",
          "Nur Überschrift wiederholen.",
          "Neues Diagramm ohne bekannte Lösung beurteilen."
        ],
        "answers": [
          "Neues Diagramm ohne bekannte Lösung beurteilen."
        ],
        "feedback": "Neues Beispiel prüft Übertragung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-teaching",
    "subject": 98,
    "kind": "knowledge",
    "version": 1,
    "title": "Didaktische Planung",
    "objectives": [
      "Formative Beurteilung, Lernziele, Scaffolding"
    ],
    "questions": [
      {
        "id": "test-teaching-1",
        "type": "choice",
        "prompt": "Formative Beurteilung dient…",
        "options": [
          "Ausschließlich Zeugnisnote.",
          "Steuerung des laufenden Lernprozesses.",
          "Unveränderlicher Einstufung."
        ],
        "answers": [
          "Steuerung des laufenden Lernprozesses."
        ],
        "feedback": "Sie unterstützt nächste Lernschritte.",
        "points": 1
      },
      {
        "id": "test-teaching-2",
        "type": "choice",
        "prompt": "Welches Ziel ist beobachtbar?",
        "options": [
          "Mathe irgendwie verstehen.",
          "Alles perfekt wissen.",
          "Lineare Gleichung lösen und Schritte begründen."
        ],
        "answers": [
          "Lineare Gleichung lösen und Schritte begründen."
        ],
        "feedback": "Beobachtbare Handlungen machen Kriterien planbar.",
        "points": 1
      },
      {
        "id": "test-teaching-3",
        "type": "choice",
        "prompt": "Scaffolding bedeutet…",
        "options": [
          "Vorübergehende passende, schrittweise reduzierte Unterstützung.",
          "Dauerhaft jede Antwort vorgeben.",
          "Unterstützung verweigern."
        ],
        "answers": [
          "Vorübergehende passende, schrittweise reduzierte Unterstützung."
        ],
        "feedback": "Fördert zunehmende Selbstständigkeit.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-water-quality",
    "subject": 99,
    "kind": "case",
    "version": 1,
    "title": "Teich im Umweltmonitoring",
    "context": "Ein synthetischer Nährstoffindikator steigt von 2 mg/l auf 6 mg/l nach Regen. Andere mögliche Einträge wurden nicht untersucht.",
    "evidence": [
      "Vorher 2 mg/l",
      "Nachher 6 mg/l",
      "Regen, andere Ursachen ununtersucht"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-water-quality-1",
        "type": "number",
        "prompt": "Um welchen Faktor steigt der Messwert?",
        "answers": [
          "3"
        ],
        "feedback": "6/2=3.",
        "points": 1
      },
      {
        "id": "case-water-quality-2",
        "type": "choice",
        "prompt": "Was ist allein gestützt?",
        "options": [
          "Einzige Ursache sicher bekannt.",
          "Wert ist nach Regen höher; genaue Ursache unsicher.",
          "Teich enthält keine Lebewesen."
        ],
        "answers": [
          "Wert ist nach Regen höher; genaue Ursache unsicher."
        ],
        "feedback": "Zeitliche Folge ist noch kein eindeutiger Kausalnachweis.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-water-quality",
    "subject": 99,
    "kind": "knowledge",
    "version": 1,
    "title": "Ökosysteme und Monitoring",
    "objectives": [
      "Eutrophierung, Indikatoren, Messdesign"
    ],
    "questions": [
      {
        "id": "test-water-quality-1",
        "type": "choice",
        "prompt": "Eutrophierung ist…",
        "options": [
          "Nährstoffanreicherung, die Organismenwachstum verändern kann.",
          "Gefrieren von Wasser.",
          "Vollständiger Nährstoffverzicht."
        ],
        "answers": [
          "Nährstoffanreicherung, die Organismenwachstum verändern kann."
        ],
        "feedback": "Übermäßige Einträge können Algenwachstum und Sauerstoffhaushalt beeinflussen.",
        "points": 1
      },
      {
        "id": "test-water-quality-2",
        "type": "choice",
        "prompt": "Warum wiederholt an mehreren Orten messen?",
        "options": [
          "Garantiert fehlerfreie Geräte.",
          "Zeitliche und räumliche Schwankungen besser erfassen.",
          "Kalibrierung unnötig machen."
        ],
        "answers": [
          "Zeitliche und räumliche Schwankungen besser erfassen."
        ],
        "feedback": "Replikation und Abdeckung verbessern Beschreibung.",
        "points": 1
      },
      {
        "id": "test-water-quality-3",
        "type": "choice",
        "prompt": "Umweltindikator ist…",
        "options": [
          "Vollständige Erklärung aller Ursachen.",
          "Nur Name eines Geräts.",
          "Messbare Größe mit Hinweisen auf einen Umweltzustand."
        ],
        "answers": [
          "Messbare Größe mit Hinweisen auf einen Umweltzustand."
        ],
        "feedback": "Indikatoren haben begrenzte Aussagekraft.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-fr-visit",
    "subject": 1,
    "kind": "case",
    "version": 1,
    "title": "Une visite au musée",
    "context": "Eine französische Nachricht kündigt einen Museumsbesuch an: « Le musée ouvre à neuf heures. Nous prenons le bus à huit heures et demie. »",
    "evidence": [
      "ouvre à neuf heures",
      "à huit heures et demie"
    ],
    "objectives": [
      "Uhrzeiten und häufige Verben im Alltag verstehen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Wann öffnet das französische Museum?",
        "options": [
          "8:00 Uhr",
          "9:30 Uhr",
          "9:00 Uhr"
        ],
        "answers": [
          "9:00 Uhr"
        ],
        "feedback": "Neuf heures bezeichnet neun Uhr; ouvre heißt öffnet.",
        "points": 1,
        "id": "case-fr-visit-1"
      },
      {
        "type": "choice",
        "prompt": "Wann nimmt die Gruppe laut Nachricht den Bus?",
        "options": [
          "9:30 Uhr",
          "8:30 Uhr",
          "8:15 Uhr"
        ],
        "answers": [
          "8:30 Uhr"
        ],
        "feedback": "Huit heures et demie bedeutet halb neun im Deutschen.",
        "points": 1,
        "id": "case-fr-visit-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-fr-visit",
    "subject": 1,
    "kind": "knowledge",
    "version": 1,
    "title": "Französisch: Artikel, Verben und Zeitangaben",
    "objectives": [
      "Bestimmte Artikel unterscheiden",
      "Präsens und passé composé erkennen"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welcher bestimmte Artikel passt zu école im Singular?",
        "options": [
          "les",
          "l’",
          "le"
        ],
        "answers": [
          "l’"
        ],
        "feedback": "Vor Vokal beginnt der bestimmte Singularartikel mit l’.",
        "points": 1,
        "id": "test-fr-visit-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Form ist die 1. Person Singular von être im Präsens?",
        "options": [
          "je suis",
          "je es",
          "je sommes"
        ],
        "answers": [
          "je suis"
        ],
        "feedback": "Je suis ist die unregelmäßige Form von être.",
        "points": 1,
        "id": "test-fr-visit-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Form berichtet über einen abgeschlossenen Einkauf?",
        "options": [
          "J’achète un livre demain.",
          "Je vais acheter un livre.",
          "J’ai acheté un livre."
        ],
        "answers": [
          "J’ai acheté un livre."
        ],
        "feedback": "Avoir plus Partizip acheté bildet hier das passé composé.",
        "points": 1,
        "id": "test-fr-visit-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-en-library",
    "subject": 2,
    "kind": "case",
    "version": 1,
    "title": "A library notice",
    "context": "Ein englisches Bibliotheksschild lautet: « Return books by Friday. The reading room is closed on Saturday, but the main desk stays open. »",
    "evidence": [
      "Return books by Friday",
      "reading room closed on Saturday",
      "main desk stays open"
    ],
    "objectives": [
      "Fristen und Ausnahmen aus einem kurzen englischen Text entnehmen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Bis wann sollen die Bücher zurückgegeben werden?",
        "options": [
          "Bis Samstag",
          "Bis Freitag",
          "Erst nach Freitag"
        ],
        "answers": [
          "Bis Freitag"
        ],
        "feedback": "By Friday setzt die Frist auf spätestens Freitag.",
        "points": 1,
        "id": "case-en-library-1"
      },
      {
        "type": "choice",
        "prompt": "Welcher Bereich bleibt am Samstag offen?",
        "options": [
          "The main desk",
          "The reading room",
          "Neither area"
        ],
        "answers": [
          "The main desk"
        ],
        "feedback": "But signalisiert den Gegensatz: Der Hauptschalter bleibt offen.",
        "points": 1,
        "id": "case-en-library-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-en-library",
    "subject": 2,
    "kind": "knowledge",
    "version": 1,
    "title": "English: time and meaning",
    "objectives": [
      "Simple past und present perfect unterscheiden",
      "Modalverben im Kontext erkennen"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Which sentence describes a finished event yesterday?",
        "options": [
          "I visited the library yesterday.",
          "I have visited the library yesterday.",
          "I visit the library tomorrow."
        ],
        "answers": [
          "I visited the library yesterday."
        ],
        "feedback": "A finished past time such as yesterday normally goes with the simple past.",
        "points": 1,
        "id": "test-en-library-1"
      },
      {
        "type": "choice",
        "prompt": "What does You must return it mean?",
        "options": [
          "You are forbidden to return it.",
          "You returned it already.",
          "You are required to return it."
        ],
        "answers": [
          "You are required to return it."
        ],
        "feedback": "Must expresses an obligation here.",
        "points": 1,
        "id": "test-en-library-2"
      },
      {
        "type": "choice",
        "prompt": "Choose the natural question for an unknown location.",
        "options": [
          "How many is the reading room?",
          "Where is the reading room?",
          "When is the reading room?"
        ],
        "answers": [
          "Where is the reading room?"
        ],
        "feedback": "Where asks about a place.",
        "points": 1,
        "id": "test-en-library-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-es-meeting",
    "subject": 3,
    "kind": "case",
    "version": 1,
    "title": "Una cita en la plaza",
    "context": "Eine Nachricht lautet: « Nos vemos en la plaza a las cinco. Si llueve, vamos a la biblioteca. » Die Verabredung hängt vom Wetter ab.",
    "evidence": [
      "a las cinco",
      "en la plaza",
      "si llueve: biblioteca"
    ],
    "objectives": [
      "Einfache Orts-, Zeit- und Bedingungsangaben verstehen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Wo treffen sich die Personen normalerweise?",
        "options": [
          "Auf dem Platz",
          "Am Flughafen",
          "Im Supermarkt"
        ],
        "answers": [
          "Auf dem Platz"
        ],
        "feedback": "En la plaza bezeichnet den Treffpunkt auf dem Platz.",
        "points": 1,
        "id": "case-es-meeting-1"
      },
      {
        "type": "choice",
        "prompt": "Wohin geht die Gruppe, falls es regnet?",
        "options": [
          "Zum Bahnhof",
          "Ins Museum",
          "In die Bibliothek"
        ],
        "answers": [
          "In die Bibliothek"
        ],
        "feedback": "Si llueve bedeutet falls es regnet; biblioteca ist die Bibliothek.",
        "points": 1,
        "id": "case-es-meeting-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-es-meeting",
    "subject": 3,
    "kind": "knowledge",
    "version": 1,
    "title": "Spanisch: grundlegende Satzmuster",
    "objectives": [
      "Fragewörter verwenden",
      "Ser und estar kontextbezogen erkennen"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welches spanische Fragewort fragt nach einem Zeitpunkt?",
        "options": [
          "¿Dónde?",
          "¿Quién?",
          "¿Cuándo?"
        ],
        "answers": [
          "¿Cuándo?"
        ],
        "feedback": "Cuándo fragt wann; dónde nach dem Ort und quién nach einer Person.",
        "points": 1,
        "id": "test-es-meeting-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Formulierung gibt einen aktuellen Standort an?",
        "options": [
          "Tengo en casa.",
          "Estoy en casa.",
          "Soy en casa."
        ],
        "answers": [
          "Estoy en casa."
        ],
        "feedback": "Estar wird für den Standort einer Person verwendet.",
        "points": 1,
        "id": "test-es-meeting-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Form bedeutet Wir sprechen Spanisch?",
        "options": [
          "Hablamos español.",
          "Hablan español.",
          "Hablo español."
        ],
        "answers": [
          "Hablamos español."
        ],
        "feedback": "Hablamos ist die erste Person Plural von hablar.",
        "points": 1,
        "id": "test-es-meeting-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-it-station",
    "subject": 4,
    "kind": "case",
    "version": 1,
    "title": "Un incontro alla stazione",
    "context": "Die Nachricht « Il treno arriva alle dieci. Aspetto davanti alla stazione. » beschreibt eine Ankunft und einen konkreten Treffpunkt.",
    "evidence": [
      "arriva alle dieci",
      "davanti alla stazione"
    ],
    "objectives": [
      "Ortsangaben und Ankunftszeit im Italienischen verstehen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Wann kommt der Zug in der italienischen Nachricht an?",
        "options": [
          "Um zwei Uhr",
          "Um zwölf Uhr",
          "Um zehn Uhr"
        ],
        "answers": [
          "Um zehn Uhr"
        ],
        "feedback": "Alle dieci bedeutet um zehn Uhr.",
        "points": 1,
        "id": "case-it-station-1"
      },
      {
        "type": "choice",
        "prompt": "Wo wartet die schreibende Person?",
        "options": [
          "Im Zug",
          "Vor dem Bahnhof",
          "Hinter dem Bahnhof"
        ],
        "answers": [
          "Vor dem Bahnhof"
        ],
        "feedback": "Davanti a bedeutet vor; alla stazione ist hier die Ortsangabe.",
        "points": 1,
        "id": "case-it-station-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-it-station",
    "subject": 4,
    "kind": "knowledge",
    "version": 1,
    "title": "Italienisch: einfache Alltagssätze",
    "objectives": [
      "Artikel und Präsensformen erkennen"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welcher Artikel passt zu libro im bestimmten Singular?",
        "options": [
          "i",
          "il",
          "la"
        ],
        "answers": [
          "il"
        ],
        "feedback": "Libro ist ein maskulines Singularwort: il libro.",
        "points": 1,
        "id": "test-it-station-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Form von parlare gehört zu io im Präsens?",
        "options": [
          "parlo",
          "parli",
          "parlano"
        ],
        "answers": [
          "parlo"
        ],
        "feedback": "Die erste Person Singular lautet parlo.",
        "points": 1,
        "id": "test-it-station-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Frage erkundigt sich nach dem Preis?",
        "options": [
          "Dove sei?",
          "Come ti chiami?",
          "Quanto costa?"
        ],
        "answers": [
          "Quanto costa?"
        ],
        "feedback": "Quanto costa fragt, wie viel etwas kostet.",
        "points": 1,
        "id": "test-it-station-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-de-argument",
    "subject": 5,
    "kind": "case",
    "version": 1,
    "title": "Ein ruhiger Lernraum",
    "context": "Eine Schulzeitung fordert einen stillen Lernraum. Sie begründet dies mit störenden Gesprächen und nennt als Einwand den Bedarf an Gruppenarbeit.",
    "evidence": [
      "These: stiller Lernraum",
      "Grund: störende Gespräche",
      "Einwand: Gruppenarbeit"
    ],
    "objectives": [
      "These, Begründung und Gegenargument in einem Sachtext unterscheiden."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Aussage ist die These des Schulzeitungsbeitrags?",
        "options": [
          "Gruppenarbeit ist eine Wortart.",
          "Die Schule sollte einen stillen Lernraum anbieten.",
          "In Lernräumen gibt es Stühle."
        ],
        "answers": [
          "Die Schule sollte einen stillen Lernraum anbieten."
        ],
        "feedback": "Die These formuliert die Forderung, die anschließend begründet wird.",
        "points": 1,
        "id": "case-de-argument-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Lösung berücksichtigt beide im Text genannten Bedürfnisse?",
        "options": [
          "Getrennte Zonen für ruhige Arbeit und Gruppenarbeit",
          "Alle Gruppenarbeit grundsätzlich verbieten",
          "Den Einwand nicht erwähnen"
        ],
        "answers": [
          "Getrennte Zonen für ruhige Arbeit und Gruppenarbeit"
        ],
        "feedback": "Getrennte Bereiche nehmen den Zielkonflikt ernst, statt ein Bedürfnis auszublenden.",
        "points": 1,
        "id": "case-de-argument-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-de-argument",
    "subject": 5,
    "kind": "knowledge",
    "version": 1,
    "title": "Deutsch: sprachliche Analyse",
    "objectives": [
      "Stilmittel identifizieren",
      "Satzglieder und Textfunktionen unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welches Stilmittel enthält der Satz Der Morgen ist ein neuer Anfang, ein unbeschriebenes Blatt?",
        "options": [
          "Metapher",
          "Alliteration",
          "Rhetorische Frage"
        ],
        "answers": [
          "Metapher"
        ],
        "feedback": "Das unbeschriebene Blatt überträgt bildlich die Möglichkeit eines Neubeginns.",
        "points": 1,
        "id": "test-de-argument-1"
      },
      {
        "type": "choice",
        "prompt": "Welches Satzglied ist in Die Kinder lesen das Buch das Buch?",
        "options": [
          "Subjekt",
          "Prädikat",
          "Akkusativobjekt"
        ],
        "answers": [
          "Akkusativobjekt"
        ],
        "feedback": "Das Buch antwortet auf die Frage wen oder was lesen die Kinder.",
        "points": 1,
        "id": "test-de-argument-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Formulierung leitet in einer Erörterung einen Einwand ein?",
        "options": [
          "Zum ersten Mal erscheint der Buchstabe A …",
          "Allerdings ist zu berücksichtigen, dass …",
          "Daraus folgt eindeutig und ohne Prüfung …"
        ],
        "answers": [
          "Allerdings ist zu berücksichtigen, dass …"
        ],
        "feedback": "Allerdings markiert eine Einschränkung oder einen Gegensatz.",
        "points": 1,
        "id": "test-de-argument-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-latin-message",
    "subject": 6,
    "kind": "case",
    "version": 1,
    "title": "Eine lateinische Schulnotiz",
    "context": "In einem erfundenen lateinischen Text steht: « Puella librum legit. Amicus epistulam scribit. » Zwei Personen führen unterschiedliche Tätigkeiten aus.",
    "evidence": [
      "puella = Mädchen",
      "librum = Buch (Akkusativ)",
      "legit = liest",
      "amicus = Freund; scribit = schreibt"
    ],
    "objectives": [
      "Subjekt, Objekt und Verb in einfachen lateinischen Sätzen erkennen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Wer liest im ersten lateinischen Satz?",
        "options": [
          "Das Mädchen",
          "Der Freund",
          "Das Buch"
        ],
        "answers": [
          "Das Mädchen"
        ],
        "feedback": "Puella steht im Nominativ und ist Subjekt des Satzes.",
        "points": 1,
        "id": "case-latin-message-1"
      },
      {
        "type": "choice",
        "prompt": "Was schreibt der Freund im zweiten Satz?",
        "options": [
          "Ein Buch",
          "Eine Tür",
          "Einen Brief"
        ],
        "answers": [
          "Einen Brief"
        ],
        "feedback": "Epistulam ist die Akkusativform von epistula, Brief.",
        "points": 1,
        "id": "case-latin-message-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-latin-message",
    "subject": 6,
    "kind": "knowledge",
    "version": 1,
    "title": "Latein: Kasus und Verbformen",
    "objectives": [
      "Nominativ und Akkusativ unterscheiden",
      "Einfache Präsensformen erkennen"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Funktion hat der Nominativ in einem typischen Aussagesatz?",
        "options": [
          "Er bezeichnet immer den Ort.",
          "Er kennzeichnet zwingend das Akkusativobjekt.",
          "Er bezeichnet das Subjekt."
        ],
        "answers": [
          "Er bezeichnet das Subjekt."
        ],
        "feedback": "Der Nominativ ist der typische Kasus des Subjekts.",
        "points": 1,
        "id": "test-latin-message-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Form bedeutet sie tragen in der 3. Person Plural von portare?",
        "options": [
          "porto",
          "portant",
          "portat"
        ],
        "answers": [
          "portant"
        ],
        "feedback": "Die Endung -nt markiert hier die dritte Person Plural.",
        "points": 1,
        "id": "test-latin-message-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Form ist der Akkusativ Singular von rosa?",
        "options": [
          "rosam",
          "rosa",
          "rosae"
        ],
        "answers": [
          "rosam"
        ],
        "feedback": "Die a-Deklination bildet den Akkusativ Singular hier auf -am.",
        "points": 1,
        "id": "test-latin-message-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-chem-solution",
    "subject": 20,
    "kind": "case",
    "version": 1,
    "title": "Zwei beschriftete Salzlösungen",
    "context": "In einem rein rechnerischen Laborprotokoll stehen zwei fertige wässrige Salzlösungen: A enthält 8 g Salz in 0,4 L, B enthält 12 g in 0,8 L.",
    "evidence": [
      "A: 8 g, 0,4 L",
      "B: 12 g, 0,8 L",
      "Massenkonzentration = Masse / Volumen"
    ],
    "objectives": [
      "Massenkonzentrationen berechnen und vergleichen."
    ],
    "questions": [
      {
        "type": "number",
        "prompt": "Berechne die Massenkonzentration von Lösung A in g/L.",
        "answers": [
          "20"
        ],
        "feedback": "8 g geteilt durch 0,4 L ergibt 20 g/L.",
        "points": 1,
        "id": "case-chem-solution-1"
      },
      {
        "type": "choice",
        "prompt": "Welche der beiden Salzlösungen hat die höhere Massenkonzentration?",
        "options": [
          "A",
          "B",
          "Beide gleich"
        ],
        "answers": [
          "A"
        ],
        "feedback": "A: 20 g/L; B: 12/0,8 = 15 g/L.",
        "points": 1,
        "id": "case-chem-solution-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-chem-solution",
    "subject": 20,
    "kind": "knowledge",
    "version": 1,
    "title": "Chemie: Stoffe und Teilchen",
    "objectives": [
      "Ordnungszahl und Ionen unterscheiden",
      "Gemische nach Eigenschaften einordnen"
    ],
    "questions": [
      {
        "type": "number",
        "prompt": "Ein neutrales Atom hat 8 Protonen. Wie viele Elektronen besitzt es?",
        "answers": [
          "8"
        ],
        "feedback": "Im neutralen Atom stimmen Protonen- und Elektronenzahl überein.",
        "points": 1,
        "id": "test-chem-solution-1"
      },
      {
        "type": "choice",
        "prompt": "Was unterscheidet zwei Isotope desselben Elements?",
        "options": [
          "Die Protonenzahl",
          "Die Definition der Ordnungszahl",
          "Die Neutronenzahl"
        ],
        "answers": [
          "Die Neutronenzahl"
        ],
        "feedback": "Isotope haben gleiche Protonenzahl, aber unterschiedliche Neutronenzahl.",
        "points": 1,
        "id": "test-chem-solution-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Beschreibung passt zu einer vollständig gelösten homogenen Salzlösung?",
        "options": [
          "Sie besteht zwingend aus einem einzigen Reinstoff.",
          "Die Zusammensetzung ist makroskopisch gleichmäßig.",
          "Es liegen stets sichtbare Salzkristalle am Boden."
        ],
        "answers": [
          "Die Zusammensetzung ist makroskopisch gleichmäßig."
        ],
        "feedback": "Eine homogene Lösung ist ein Gemisch mit gleichmäßiger makroskopischer Zusammensetzung.",
        "points": 1,
        "id": "test-chem-solution-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-neuro-sum",
    "subject": 26,
    "kind": "case",
    "version": 1,
    "title": "Das vereinfachte Neuronenmodell",
    "context": "Ein digitales Rechenmodell besitzt eine Auslöseschwelle von 5. Erregende Beiträge sind +4 und +3; ein hemmender Beitrag ist −2. Die Beiträge werden addiert.",
    "evidence": [
      "Schwelle = 5",
      "Eingänge +4, +3 und −2",
      "Auslösung bei Summe ≥ Schwelle"
    ],
    "objectives": [
      "Erregende und hemmende Beiträge in einem vereinfachten Modell bilanzieren."
    ],
    "questions": [
      {
        "type": "number",
        "prompt": "Welche Gesamtsumme ergibt sich aus den drei Modellbeiträgen?",
        "answers": [
          "5"
        ],
        "feedback": "4 + 3 − 2 = 5.",
        "points": 1,
        "id": "case-neuro-sum-1"
      },
      {
        "type": "choice",
        "prompt": "Wird die Auslöseschwelle im ausdrücklich definierten Modell erreicht?",
        "options": [
          "Ja, die Summe ist gleich der Schwelle.",
          "Nein, die Summe ist negativ.",
          "Nur wenn der hemmende Beitrag ignoriert wird."
        ],
        "answers": [
          "Ja, die Summe ist gleich der Schwelle."
        ],
        "feedback": "Die Modellregel lässt Gleichheit mit der Schwelle zu.",
        "points": 1,
        "id": "case-neuro-sum-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-neuro-sum",
    "subject": 26,
    "kind": "knowledge",
    "version": 1,
    "title": "Neurowissenschaften: Signalgrundlagen",
    "objectives": [
      "Signalrichtung und Synapsen unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Struktur empfängt typischerweise zahlreiche synaptische Eingänge?",
        "options": [
          "Dendriten",
          "Die Myelinscheide als alleinige Empfangsstelle",
          "Ein Blutgefäß"
        ],
        "answers": [
          "Dendriten"
        ],
        "feedback": "Dendriten sind wichtige Empfangsbereiche vieler Neuronen.",
        "points": 1,
        "id": "test-neuro-sum-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Aufgabe hat eine chemische Synapse?",
        "options": [
          "Mechanische Verlängerung der DNA",
          "Herstellung von Knochengewebe",
          "Signalübertragung mittels Botenstoffen"
        ],
        "answers": [
          "Signalübertragung mittels Botenstoffen"
        ],
        "feedback": "Neurotransmitter vermitteln Signale an der synaptischen Kontaktstelle.",
        "points": 1,
        "id": "test-neuro-sum-2"
      },
      {
        "type": "choice",
        "prompt": "Was beschreibt ein Rechenmodell mit addierten Eingängen nicht vollständig?",
        "options": [
          "Die vorgegebene Modellschwelle",
          "Die gesamte zeitliche und biophysikalische Dynamik realer Neuronen",
          "Die vereinbarte Additionsregel"
        ],
        "answers": [
          "Die gesamte zeitliche und biophysikalische Dynamik realer Neuronen"
        ],
        "feedback": "Reale neuronale Integration umfasst unter anderem Zeitverlauf, Ort und Membraneigenschaften.",
        "points": 1,
        "id": "test-neuro-sum-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-biochem-enzyme",
    "subject": 27,
    "kind": "case",
    "version": 1,
    "title": "Das Enzymdiagramm",
    "context": "Ein fiktiver Datensatz zeigt bei gleicher Enzymmenge die Reaktionsraten 2, 5 und 5 für steigende Substratkonzentrationen. Andere Bedingungen sind konstant.",
    "evidence": [
      "Substrat niedrig: Rate 2",
      "mittel: Rate 5",
      "hoch: Rate 5"
    ],
    "objectives": [
      "Sättigung einer enzymkatalysierten Reaktion als Modellinterpretation erkennen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Änderung ist von mittlerer zu hoher Substratkonzentration beobachtet?",
        "options": [
          "Die gemessene Rate bleibt gleich.",
          "Die Rate verdoppelt sich.",
          "Die Rate sinkt auf null."
        ],
        "answers": [
          "Die gemessene Rate bleibt gleich."
        ],
        "feedback": "Beide angegebenen Raten betragen 5.",
        "points": 1,
        "id": "case-biochem-enzyme-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Erklärung ist mit diesem vereinfachten Verlauf vereinbar?",
        "options": [
          "Enzyme werden grundsätzlich als Reaktionsprodukte verbraucht.",
          "Substratkonzentration ist immer ohne Wirkung.",
          "Die verfügbaren Enzymkapazitäten können zunehmend ausgelastet sein."
        ],
        "answers": [
          "Die verfügbaren Enzymkapazitäten können zunehmend ausgelastet sein."
        ],
        "feedback": "Sättigung ist eine plausible Erklärung, der Datensatz allein beweist jedoch keinen vollständigen Mechanismus.",
        "points": 1,
        "id": "case-biochem-enzyme-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-biochem-enzyme",
    "subject": 27,
    "kind": "knowledge",
    "version": 1,
    "title": "Biochemie: Moleküle und Katalyse",
    "objectives": [
      "Proteinstruktur und katalytische Rolle unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Aus welchen Grundbausteinen bestehen gewöhnliche Proteinketten?",
        "options": [
          "Monosacchariden ausschließlich",
          "Nukleotiden",
          "Aminosäuren"
        ],
        "answers": [
          "Aminosäuren"
        ],
        "feedback": "Aminosäuren werden über Peptidbindungen zu Polypeptiden verknüpft.",
        "points": 1,
        "id": "test-biochem-enzyme-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Wirkung hat ein Katalysator auf die Aktivierungsbarriere?",
        "options": [
          "Er erhöht zwingend die Gleichgewichtskonstante.",
          "Er eröffnet einen Reaktionsweg mit niedrigerer Aktivierungsbarriere.",
          "Er macht Energieerhaltung ungültig."
        ],
        "answers": [
          "Er eröffnet einen Reaktionsweg mit niedrigerer Aktivierungsbarriere."
        ],
        "feedback": "Katalyse verändert die Geschwindigkeit, nicht das thermodynamische Gleichgewicht.",
        "points": 1,
        "id": "test-biochem-enzyme-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Ebene beschreibt die Reihenfolge der Aminosäuren eines Proteins?",
        "options": [
          "Primärstruktur",
          "Quartärstruktur",
          "Membranpotential"
        ],
        "answers": [
          "Primärstruktur"
        ],
        "feedback": "Die Primärstruktur ist die Aminosäuresequenz.",
        "points": 1,
        "id": "test-biochem-enzyme-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-micro-image",
    "subject": 28,
    "kind": "case",
    "version": 1,
    "title": "Das mikroskopische Bildarchiv",
    "context": "In einem fiktiven Bildarchiv zeigt Bild A einzelne Zellen mit Zellkern, Bild B zelluläre Strukturen ohne abgegrenzten Zellkern. Bild C zeigt Virusteilchen schematisch.",
    "evidence": [
      "A: abgegrenzter Zellkern",
      "B: kein abgegrenzter Zellkern",
      "C: Virusteilchen"
    ],
    "objectives": [
      "Zellorganisation und Viren anhand abstrakter Merkmale vergleichen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welches Bild ist mit einer typischen eukaryotischen Zellorganisation vereinbar?",
        "options": [
          "B",
          "C",
          "A"
        ],
        "answers": [
          "A"
        ],
        "feedback": "Ein abgegrenzter Zellkern ist ein typisches Merkmal eukaryotischer Zellen.",
        "points": 1,
        "id": "case-micro-image-1"
      },
      {
        "type": "choice",
        "prompt": "Warum sollte Bild C nicht als Nachweis eigenständiger zellulärer Vermehrung gelten?",
        "options": [
          "Jedes Virus besitzt einen abgegrenzten Zellkern.",
          "Viren benötigen geeignete Wirtszellen zur Vermehrung.",
          "Viren sind stets Pflanzenzellen."
        ],
        "answers": [
          "Viren benötigen geeignete Wirtszellen zur Vermehrung."
        ],
        "feedback": "Virusteilchen sind keine eigenständig vermehrungsfähigen Zellen.",
        "points": 1,
        "id": "case-micro-image-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-micro-image",
    "subject": 28,
    "kind": "knowledge",
    "version": 1,
    "title": "Mikrobiologie: Zellformen und Begriffe",
    "objectives": [
      "Prokaryoten, Eukaryoten und Viren unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Struktur ist bei Bakterien typischerweise nicht vorhanden?",
        "options": [
          "Genetisches Material",
          "Ein membranumgrenzter Zellkern",
          "Eine Zellmembran"
        ],
        "answers": [
          "Ein membranumgrenzter Zellkern"
        ],
        "feedback": "Bakterien sind Prokaryoten; sie besitzen DNA, aber keinen membranumgrenzten Zellkern.",
        "points": 1,
        "id": "test-micro-image-1"
      },
      {
        "type": "choice",
        "prompt": "Was bezeichnet das Mikrobiom im allgemeinen Sinn?",
        "options": [
          "Die Gemeinschaft von Mikroorganismen in einem betrachteten Lebensraum und je nach Definition ihre genetischen Merkmale",
          "Ein einzelnes sichtbares Organ",
          "Die Gesamtheit aller Gesteine"
        ],
        "answers": [
          "Die Gemeinschaft von Mikroorganismen in einem betrachteten Lebensraum und je nach Definition ihre genetischen Merkmale"
        ],
        "feedback": "Der Begriff beschreibt mikrobiologische Gemeinschaften in einem bestimmten Kontext.",
        "points": 1,
        "id": "test-micro-image-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Aussage über Größenmessungen mikroskopischer Objekte ist korrekt?",
        "options": [
          "Bildgröße auf dem Monitor ist immer die reale Objektgröße.",
          "Eine größere Bildschirmdarstellung verändert die reale Zelle.",
          "Ein Maßstabsbalken oder eine Kalibrierung ist für quantitative Längenangaben wichtig."
        ],
        "answers": [
          "Ein Maßstabsbalken oder eine Kalibrierung ist für quantitative Längenangaben wichtig."
        ],
        "feedback": "Kalibrierung verbindet Bildabstand und physische Länge.",
        "points": 1,
        "id": "test-micro-image-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-zoo-traits",
    "subject": 30,
    "kind": "case",
    "version": 1,
    "title": "Das vergleichende Tierbildarchiv",
    "context": "Zwei fiktive Bildkarten zeigen Vordergliedmaßen mit ähnlichem Knochen-Grundbauplan, aber unterschiedlichen Funktionen. Eine dritte Karte zeigt eine ähnliche Funktion mit anderem Grundbauplan.",
    "evidence": [
      "A und B: ähnlicher Knochen-Grundbauplan",
      "A und C: ähnliche Funktion",
      "Abstammung wird zusätzlich anhand weiterer Belege geprüft"
    ],
    "objectives": [
      "Homologie und Analogie als unterschiedliche Vergleichsperspektiven einordnen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welches Kartenpaar liefert einen ersten Hinweis auf mögliche Homologie?",
        "options": [
          "A und B",
          "A und C ausschließlich wegen der Funktion",
          "Alle Paare zwingend gleichermaßen"
        ],
        "answers": [
          "A und B"
        ],
        "feedback": "Ein übereinstimmender Grundbauplan ist ein Hinweis auf gemeinsame evolutionäre Herkunft; weitere Belege sind wichtig.",
        "points": 1,
        "id": "case-zoo-traits-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Aussage ist bei gleicher Funktion und unterschiedlichem Grundbauplan angemessen?",
        "options": [
          "Gleiche Funktion beweist unmittelbar gleiche Abstammung.",
          "Die Merkmale dürfen nicht verglichen werden.",
          "Eine analoge Entwicklung ist möglich."
        ],
        "answers": [
          "Eine analoge Entwicklung ist möglich."
        ],
        "feedback": "Funktionsähnlichkeit kann durch unabhängige Anpassung entstehen.",
        "points": 1,
        "id": "case-zoo-traits-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-zoo-traits",
    "subject": 30,
    "kind": "knowledge",
    "version": 1,
    "title": "Zoologie: Bau und Funktion",
    "objectives": [
      "Anatomische Vergleiche und Anpassung erklären"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was bezeichnet eine Homologie im evolutionären Sinn?",
        "options": [
          "Ausschließlich gleiche heutige Funktion",
          "Beliebige äußere Ähnlichkeit",
          "Ähnlichkeit aufgrund gemeinsamer Abstammung eines Merkmals"
        ],
        "answers": [
          "Ähnlichkeit aufgrund gemeinsamer Abstammung eines Merkmals"
        ],
        "feedback": "Homologie bezieht sich auf den gemeinsamen Ursprung eines Merkmals.",
        "points": 1,
        "id": "test-zoo-traits-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Information unterstützt eine fundierte Abstammungshypothese zusätzlich zur Form?",
        "options": [
          "Die Reihenfolge der Bilddateien",
          "Vergleich weiterer Merkmale und genetischer Befunde",
          "Nur die Größe eines Fotos"
        ],
        "answers": [
          "Vergleich weiterer Merkmale und genetischer Befunde"
        ],
        "feedback": "Unabhängige Merkmalsdaten stärken oder widerlegen evolutionäre Hypothesen.",
        "points": 1,
        "id": "test-zoo-traits-2"
      },
      {
        "type": "choice",
        "prompt": "Warum kann ein Merkmal in unterschiedlichen Umwelten verschiedene Vorteile haben?",
        "options": [
          "Seine Wirkung hängt von Bedingungen und Wechselwirkungen ab.",
          "Umweltbedingungen haben nie Bedeutung.",
          "Jedes Merkmal ist überall gleich günstig."
        ],
        "answers": [
          "Seine Wirkung hängt von Bedingungen und Wechselwirkungen ab."
        ],
        "feedback": "Anpassungsvorteile sind kontextabhängig.",
        "points": 1,
        "id": "test-zoo-traits-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-app-offline",
    "subject": 34,
    "kind": "case",
    "version": 1,
    "title": "Die Offline-Lernnotiz",
    "context": "Eine fiktive Lern-App speichert Notizen zunächst lokal. Bei fehlender Verbindung sollen bestehende Notizen weiter lesbar bleiben. Neue Notizen werden später synchronisiert.",
    "evidence": [
      "Lokale Daten vorhanden",
      "Netzwerk zeitweise nicht verfügbar",
      "Synchronisierung nach Wiederverbindung vorgesehen"
    ],
    "objectives": [
      "Offline-first-Verhalten und Fehlerfälle bei Synchronisierung beurteilen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was sollte die App beim Verbindungsabbruch mit bereits lokal gespeicherten Notizen tun?",
        "options": [
          "Sie ohne Rückfrage löschen.",
          "Eine leere Liste als endgültigen Datenbestand speichern.",
          "Sie weiterhin anzeigen."
        ],
        "answers": [
          "Sie weiterhin anzeigen."
        ],
        "feedback": "Lokale Daten ermöglichen Lesen ohne Netz; fehlende Verbindung ist kein Beweis für Löschung.",
        "points": 1,
        "id": "case-app-offline-1"
      },
      {
        "type": "choice",
        "prompt": "Welcher zusätzliche Fall muss beim späteren Synchronisieren berücksichtigt werden?",
        "options": [
          "Eine Notiz enthält einen Punkt.",
          "Dieselbe Notiz wurde auf zwei Geräten unterschiedlich geändert.",
          "Das App-Symbol besitzt eine Farbe."
        ],
        "answers": [
          "Dieselbe Notiz wurde auf zwei Geräten unterschiedlich geändert."
        ],
        "feedback": "Konkurrierende Änderungen brauchen eine nachvollziehbare Konfliktstrategie.",
        "points": 1,
        "id": "case-app-offline-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-app-offline",
    "subject": 34,
    "kind": "knowledge",
    "version": 1,
    "title": "App-Entwicklung: Zustand und Robustheit",
    "objectives": [
      "Zustand, Fehlerbehandlung und Persistenz unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was ist persistenter Anwendungszustand?",
        "options": [
          "Ausschließlich eine Animation",
          "Daten, die über eine gewöhnliche Sitzung hinaus gespeichert werden",
          "Nur der aktuelle Mauszeiger"
        ],
        "answers": [
          "Daten, die über eine gewöhnliche Sitzung hinaus gespeichert werden"
        ],
        "feedback": "Persistenz ermöglicht Wiederherstellung nach dem Schließen oder Neuladen.",
        "points": 1,
        "id": "test-app-offline-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Benutzeroberfläche passt zu einem laufenden Speichervorgang?",
        "options": [
          "Eine wahrheitsgemäße Statusanzeige bis zum Ergebnis",
          "Immer sofort Gespeichert anzeigen",
          "Alle Eingaben als verloren melden"
        ],
        "answers": [
          "Eine wahrheitsgemäße Statusanzeige bis zum Ergebnis"
        ],
        "feedback": "Der angezeigte Status sollte dem tatsächlichen Speicherergebnis entsprechen.",
        "points": 1,
        "id": "test-app-offline-2"
      },
      {
        "type": "choice",
        "prompt": "Was ist ein geeigneter Regressionstest nach einer Änderung der Notizfunktion?",
        "options": [
          "Nur die Hintergrundfarbe ansehen",
          "Den Test erst nach Datenverlust definieren",
          "Eine Notiz erstellen, neu laden und unverändert wiederfinden"
        ],
        "answers": [
          "Eine Notiz erstellen, neu laden und unverändert wiederfinden"
        ],
        "feedback": "Der Test prüft die bereits zugesicherte Persistenzfunktion.",
        "points": 1,
        "id": "test-app-offline-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-robot-feedback",
    "subject": 40,
    "kind": "case",
    "version": 1,
    "title": "Der virtuelle Positionierwagen",
    "context": "Ein Simulationswagen soll Position 10 erreichen. Der virtuelle Regler nutzt die Abweichung e = Soll − Ist und den Modellwert u = 2e. Bei Istwert 7 ist ein neuer Stellwert zu berechnen.",
    "evidence": [
      "Sollwert = 10",
      "Istwert = 7",
      "u = 2 · (Soll − Ist)"
    ],
    "objectives": [
      "Soll-Ist-Abweichung und proportionale Stellgröße im rein digitalen Modell bestimmen."
    ],
    "questions": [
      {
        "type": "number",
        "prompt": "Wie groß ist die Abweichung e des Positionierwagens?",
        "answers": [
          "3"
        ],
        "feedback": "10 − 7 = 3.",
        "points": 1,
        "id": "case-robot-feedback-1"
      },
      {
        "type": "number",
        "prompt": "Welchen Stellwert u berechnet der virtuelle Regler?",
        "answers": [
          "6"
        ],
        "feedback": "u = 2 · 3 = 6.",
        "points": 1,
        "id": "case-robot-feedback-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-robot-feedback",
    "subject": 40,
    "kind": "knowledge",
    "version": 1,
    "title": "Robotik: Rückkopplung im Modell",
    "objectives": [
      "Messwert, Sollwert und Regelabweichung verstehen"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Information liefert ein virtueller Positionssensor im Regelkreis?",
        "options": [
          "Zwingend das zukünftige Ergebnis",
          "Den gemessenen Istwert",
          "Ausschließlich den Sollwert"
        ],
        "answers": [
          "Den gemessenen Istwert"
        ],
        "feedback": "Rückkopplung nutzt einen gemessenen Zustand zum Vergleich mit dem Ziel.",
        "points": 1,
        "id": "test-robot-feedback-1"
      },
      {
        "type": "number",
        "prompt": "Soll = 4, Ist = 6: Welche Abweichung ergibt Soll minus Ist?",
        "answers": [
          "-2"
        ],
        "feedback": "4 − 6 = −2; das Vorzeichen zeigt die Richtung der Abweichung.",
        "points": 1,
        "id": "test-robot-feedback-2"
      },
      {
        "type": "choice",
        "prompt": "Warum garantiert ein höherer Reglerfaktor nicht automatisch eine bessere reale Regelung?",
        "options": [
          "Messwerte werden dadurch überflüssig.",
          "Ein Reglerfaktor verändert keine Stellgröße.",
          "Dynamik, Verzögerung und Stabilität müssen berücksichtigt werden."
        ],
        "answers": [
          "Dynamik, Verzögerung und Stabilität müssen berücksichtigt werden."
        ],
        "feedback": "Stärkere Rückkopplung kann je nach System ungünstige Schwingungen oder Instabilität erzeugen.",
        "points": 1,
        "id": "test-robot-feedback-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-cloud-service",
    "subject": 42,
    "kind": "case",
    "version": 1,
    "title": "Ein fiktiver Lernservice",
    "context": "Ein Dienst betreibt zwei Serverinstanzen hinter einer Verteilungskomponente. Eine Instanz meldet sich als nicht verfügbar; gespeicherte Lerndaten liegen in einem getrennten Datenspeicher.",
    "evidence": [
      "Zwei Dienstinstanzen",
      "Eine Instanz nicht verfügbar",
      "Separater Datenspeicher"
    ],
    "objectives": [
      "Verfügbarkeit, Ausfallschutz und Datenspeicherung unterscheiden."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Maßnahme ist im abstrakten Modell bei einem gesunden zweiten Server sinnvoll?",
        "options": [
          "Neue Anfragen an die gesunde Instanz verteilen.",
          "Alle gespeicherten Lernprofile löschen.",
          "Die fehlerhafte Instanz als gesund markieren."
        ],
        "answers": [
          "Neue Anfragen an die gesunde Instanz verteilen."
        ],
        "feedback": "Eine Verteilungskomponente kann bei Gesundheitsprüfungen nicht verfügbare Instanzen auslassen.",
        "points": 1,
        "id": "case-cloud-service-1"
      },
      {
        "type": "choice",
        "prompt": "Warum ersetzt eine zweite Serverinstanz keine Datensicherung?",
        "options": [
          "Datensicherung verändert stets die Serveranzahl.",
          "Zwei Instanzen machen Daten unveränderlich.",
          "Beide können denselben beschädigten oder gelöschten Datenbestand verwenden."
        ],
        "answers": [
          "Beide können denselben beschädigten oder gelöschten Datenbestand verwenden."
        ],
        "feedback": "Redundante Ausführung und Wiederherstellung gespeicherter Daten sind verschiedene Aufgaben.",
        "points": 1,
        "id": "case-cloud-service-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-cloud-service",
    "subject": 42,
    "kind": "knowledge",
    "version": 1,
    "title": "Cloud Computing: grundlegende Architektur",
    "objectives": [
      "Skalierung, Zustand und Verfügbarkeit unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was bedeutet horizontale Skalierung eines Dienstes?",
        "options": [
          "Einer Instanz nur einen neuen Namen geben",
          "Alle Anfragen dauerhaft blockieren",
          "Weitere Instanzen für die Arbeitslast hinzufügen"
        ],
        "answers": [
          "Weitere Instanzen für die Arbeitslast hinzufügen"
        ],
        "feedback": "Horizontale Skalierung erweitert die Zahl der beteiligten Instanzen.",
        "points": 1,
        "id": "test-cloud-service-1"
      },
      {
        "type": "choice",
        "prompt": "Warum ist ein Wiederherstellungstest für Datensicherungen wichtig?",
        "options": [
          "Er macht Sicherungskopien unnötig.",
          "Er prüft, ob die gespeicherten Kopien tatsächlich nutzbar sind.",
          "Er beweist jede denkbare Sicherheitseigenschaft."
        ],
        "answers": [
          "Er prüft, ob die gespeicherten Kopien tatsächlich nutzbar sind."
        ],
        "feedback": "Eine Sicherung ist erst praktisch brauchbar, wenn eine Wiederherstellung funktioniert.",
        "points": 1,
        "id": "test-cloud-service-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Aussage beschreibt eine Zustandsabhängigkeit verteilter Anwendungen?",
        "options": [
          "Eine Instanz kann für Nutzerdaten auf einen gemeinsamen oder synchronisierten Speicher angewiesen sein.",
          "Jede Anfrage löscht zwingend den Zustand.",
          "Verteilte Anwendungen kennen niemals persistenten Zustand."
        ],
        "answers": [
          "Eine Instanz kann für Nutzerdaten auf einen gemeinsamen oder synchronisierten Speicher angewiesen sein."
        ],
        "feedback": "Zustand muss bei mehreren Instanzen ausdrücklich geplant werden.",
        "points": 1,
        "id": "test-cloud-service-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-history-chronology",
    "subject": 55,
    "kind": "case",
    "version": 1,
    "title": "Ein fiktives Weltgeschichtsarchiv",
    "context": "Eine Ausstellung ordnet ein Handelsdokument von 1600, einen Bericht von 1750 und eine rückblickende Erinnerung von 1900 über ein Ereignis im Jahr 1750.",
    "evidence": [
      "Handelsdokument entstanden 1600",
      "Bericht entstanden 1750",
      "Erinnerung entstanden 1900, Thema 1750"
    ],
    "objectives": [
      "Entstehungszeit, Ereigniszeit und zeitlichen Abstand unterscheiden."
    ],
    "questions": [
      {
        "type": "number",
        "prompt": "Wie viele Jahre liegen zwischen der Entstehung der Erinnerung und dem geschilderten Ereignis?",
        "answers": [
          "150"
        ],
        "feedback": "1900 − 1750 = 150 Jahre.",
        "points": 1,
        "id": "case-history-chronology-1"
      },
      {
        "type": "choice",
        "prompt": "Welches Dokument ist im Modell zeitgleich mit dem Ereignis von 1750 entstanden?",
        "options": [
          "Das Handelsdokument von 1600",
          "Der Bericht von 1750",
          "Die Erinnerung von 1900"
        ],
        "answers": [
          "Der Bericht von 1750"
        ],
        "feedback": "Der Bericht trägt dasselbe Jahr; seine Aussagekraft muss dennoch geprüft werden.",
        "points": 1,
        "id": "case-history-chronology-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-history-chronology",
    "subject": 55,
    "kind": "knowledge",
    "version": 1,
    "title": "Weltgeschichte: historisches Arbeiten",
    "objectives": [
      "Chronologie und Quellenkontext analysieren"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was ist eine Periodisierung in der Geschichtswissenschaft?",
        "options": [
          "Die automatische Datierung eines unbekannten Objekts",
          "Eine begründete Einteilung historischer Zeiträume",
          "Die Behauptung, alle Regionen hätten gleichzeitig dieselbe Entwicklung"
        ],
        "answers": [
          "Eine begründete Einteilung historischer Zeiträume"
        ],
        "feedback": "Periodisierungen helfen beim Strukturieren, sind aber abhängig von Kriterien und Regionen.",
        "points": 1,
        "id": "test-history-chronology-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Information ist beim Vergleich zweier historischer Berichte besonders relevant?",
        "options": [
          "Entstehungskontext, Perspektive und Überlieferung",
          "Nur die Seitenzahl",
          "Ausschließlich die Schriftgröße"
        ],
        "answers": [
          "Entstehungskontext, Perspektive und Überlieferung"
        ],
        "feedback": "Quellenkritik untersucht Herkunft, Bedingungen und Aussageinteressen.",
        "points": 1,
        "id": "test-history-chronology-2"
      },
      {
        "type": "choice",
        "prompt": "Was erlaubt die zeitliche Abfolge zweier historischer Ereignisse allein?",
        "options": [
          "Den sicheren Nachweis einer Ursache",
          "Die vollständige Erklärung aller Folgen",
          "Die Feststellung, welches Ereignis früher stattfand"
        ],
        "answers": [
          "Die Feststellung, welches Ereignis früher stattfand"
        ],
        "feedback": "Chronologie ist für Kausalitätsfragen wichtig, reicht aber nicht als Nachweis einer Ursache.",
        "points": 1,
        "id": "test-history-chronology-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-eu-map",
    "subject": 57,
    "kind": "case",
    "version": 1,
    "title": "Die historische Europakarte",
    "context": "Ein fiktives Archiv stellt Karten derselben Region aus zwei unterschiedlichen Jahren nebeneinander. Die Legenden definieren Verwaltungsgrenzen und Sprachgebiete getrennt.",
    "evidence": [
      "Zwei unterschiedliche Bezugsjahre",
      "Verwaltungsgrenzen und Sprachgebiete sind getrennte Kategorien"
    ],
    "objectives": [
      "Historische Karten als kontextabhängige Darstellungen vergleichen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was muss vor dem Vergleich der beiden Europakarten geprüft werden?",
        "options": [
          "Bezugsjahr, Legende und räumliche Abdeckung",
          "Nur die Farbe des Papiers",
          "Ob beide Dateien gleich heißen"
        ],
        "answers": [
          "Bezugsjahr, Legende und räumliche Abdeckung"
        ],
        "feedback": "Verschiedene Jahre und Legenden können unterschiedliche historische Aussagen enthalten.",
        "points": 1,
        "id": "case-eu-map-1"
      },
      {
        "type": "choice",
        "prompt": "Folgt aus einer eingezeichneten Verwaltungsgrenze automatisch eine einheitliche Sprache?",
        "options": [
          "Ja, jede Grenze entspricht zwingend einer Sprache.",
          "Ja, wenn die Linie dick genug ist.",
          "Nein, Verwaltungsgrenzen und Sprachverteilungen sind verschiedene Kategorien."
        ],
        "answers": [
          "Nein, Verwaltungsgrenzen und Sprachverteilungen sind verschiedene Kategorien."
        ],
        "feedback": "Politische oder administrative Grenzen bestimmen Sprachverteilung nicht automatisch.",
        "points": 1,
        "id": "case-eu-map-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-eu-map",
    "subject": 57,
    "kind": "knowledge",
    "version": 1,
    "title": "Europäische Geschichte: Räume und Wandel",
    "objectives": [
      "Historische Kategorien und zeitlichen Kontext unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Warum ist ein heutiger Staatsname für einen mittelalterlichen historischen Raum nicht automatisch passend?",
        "options": [
          "Alle Staaten hatten immer dieselben Grenzen.",
          "Staatsnamen besitzen grundsätzlich kein Alter.",
          "Politische Räume, Grenzen und Begriffe können sich verändert haben."
        ],
        "answers": [
          "Politische Räume, Grenzen und Begriffe können sich verändert haben."
        ],
        "feedback": "Gegenwärtige Kategorien können ältere Zustände unzulässig vereinfachen.",
        "points": 1,
        "id": "test-eu-map-1"
      },
      {
        "type": "choice",
        "prompt": "Welches Verfahren hilft, grenzüberschreitende Entwicklungen zu untersuchen?",
        "options": [
          "Alle regionalen Unterschiede ignorieren",
          "Quellen mehrerer betroffener Regionen vergleichen",
          "Nur eine moderne Landkarte betrachten"
        ],
        "answers": [
          "Quellen mehrerer betroffener Regionen vergleichen"
        ],
        "feedback": "Vergleichende Quellenarbeit kann Perspektiven und Verflechtungen sichtbar machen.",
        "points": 1,
        "id": "test-eu-map-2"
      },
      {
        "type": "choice",
        "prompt": "Was beschreibt historische Migration im allgemeinen Sinn?",
        "options": [
          "Räumliche Wanderung von Menschen in einem historischen Kontext",
          "Nur eine Änderung des Kartentitels",
          "Zwingend eine Veränderung der Erdrotation"
        ],
        "answers": [
          "Räumliche Wanderung von Menschen in einem historischen Kontext"
        ],
        "feedback": "Migration umfasst unterschiedliche Bewegungen von Menschen und ihre Bedingungen.",
        "points": 1,
        "id": "test-eu-map-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-ancient-inscription",
    "subject": 58,
    "kind": "case",
    "version": 1,
    "title": "Die erfundene antike Inschrift",
    "context": "Ein Museum zeigt eine fiktive Inschrift, deren Text den Bau eines Gebäudes lobt. Daneben liegen eine beschädigte Rechnung und ein späterer Bericht aus einer anderen Perspektive.",
    "evidence": [
      "Inschrift: lobende Selbstdarstellung",
      "Rechnung: fragmentarisch",
      "Bericht: später entstanden"
    ],
    "objectives": [
      "Aussageabsicht und begrenzte Beweiskraft unterschiedlicher antiker Quellen prüfen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Aussageabsicht ist bei der lobenden Inschrift besonders zu beachten?",
        "options": [
          "Sie ist zwingend eine neutrale Statistik.",
          "Sie besitzt automatisch keine historische Bedeutung.",
          "Sie könnte Ansehen oder Legitimation fördern."
        ],
        "answers": [
          "Sie könnte Ansehen oder Legitimation fördern."
        ],
        "feedback": "Öffentliche Inschriften können Selbstdarstellung enthalten; dies ist Teil der Quellenkritik.",
        "points": 1,
        "id": "case-ancient-inscription-1"
      },
      {
        "type": "choice",
        "prompt": "Wie ist mit der beschädigten Rechnung umzugehen?",
        "options": [
          "Die Rechnung allein als vollständigen Nachweis ansehen.",
          "Erhaltene Angaben und nicht rekonstruierbare Lücken trennen.",
          "Alle fehlenden Zahlen frei ergänzen."
        ],
        "answers": [
          "Erhaltene Angaben und nicht rekonstruierbare Lücken trennen."
        ],
        "feedback": "Fehlende Angaben müssen als unsicher gekennzeichnet werden.",
        "points": 1,
        "id": "case-ancient-inscription-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-ancient-inscription",
    "subject": 58,
    "kind": "knowledge",
    "version": 1,
    "title": "Antike Geschichte: Quellenarten",
    "objectives": [
      "Materielle und schriftliche Überlieferung unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was ist Archäologie im historischen Kontext?",
        "options": [
          "Die Vorhersage zukünftiger Herrscher",
          "Die Untersuchung materieller Hinterlassenschaften vergangener Gesellschaften",
          "Nur das Erfinden alter Geschichten"
        ],
        "answers": [
          "Die Untersuchung materieller Hinterlassenschaften vergangener Gesellschaften"
        ],
        "feedback": "Archäologische Befunde ergänzen schriftliche und andere Quellen.",
        "points": 1,
        "id": "test-ancient-inscription-1"
      },
      {
        "type": "choice",
        "prompt": "Warum kann eine erhaltene Inschrift eine gesellschaftliche Minderheit stärker sichtbar machen als andere Gruppen?",
        "options": [
          "Zugang zu Schrift und öffentlichen Denkmälern war nicht gleich verteilt.",
          "Alle Personen hinterlassen zwangsläufig gleich viele Inschriften.",
          "Inschriften zeigen stets einen Zufallsquerschnitt."
        ],
        "answers": [
          "Zugang zu Schrift und öffentlichen Denkmälern war nicht gleich verteilt."
        ],
        "feedback": "Überlieferung kann soziale Selektionsprozesse enthalten.",
        "points": 1,
        "id": "test-ancient-inscription-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Aussage ist bei unsicherer Datierung einer antiken Quelle angemessen?",
        "options": [
          "Ohne Belege ein exaktes Datum behaupten.",
          "Datierung grundsätzlich für unwichtig erklären.",
          "Einen begründeten Zeitbereich und die Unsicherheit angeben."
        ],
        "answers": [
          "Einen begründeten Zeitbereich und die Unsicherheit angeben."
        ],
        "feedback": "Datierungsbereiche zeigen, welche zeitliche Genauigkeit die vorhandenen Befunde tragen.",
        "points": 1,
        "id": "test-ancient-inscription-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-psych-memory",
    "subject": 63,
    "kind": "case",
    "version": 1,
    "title": "Das Abrufexperiment",
    "context": "In einer fiktiven Untersuchung erhalten zwei Gruppen denselben Lernstoff. Gruppe A liest erneut, Gruppe B versucht den Abruf mit anschließendem Feedback. Nach zwei Tagen folgt ein gleicher Test.",
    "evidence": [
      "Gleicher Lernstoff",
      "A: erneutes Lesen; B: Abruf mit Feedback",
      "Gleicher verzögerter Test"
    ],
    "objectives": [
      "Lernmethoden und Aussagegrenzen kontrollierter Vergleiche beurteilen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Variable unterscheidet die beiden Gruppen im beschriebenen Lernexperiment?",
        "options": [
          "Die Lernmethode",
          "Der Testzeitpunkt",
          "Der vorgegebene Lernstoff"
        ],
        "answers": [
          "Die Lernmethode"
        ],
        "feedback": "Die Gruppen unterscheiden sich in der Lernaktivität, während die übrigen Angaben gleich gehalten werden.",
        "points": 1,
        "id": "case-psych-memory-1"
      },
      {
        "type": "choice",
        "prompt": "Was sollte vor einer allgemeinen Aussage über Lernwirksamkeit zusätzlich beachtet werden?",
        "options": [
          "Nur die Anzahl der Wörter in der Überschrift",
          "Ob Gruppe B einen besseren Namen hat",
          "Stichprobe, Vorwissen und statistische Unsicherheit"
        ],
        "answers": [
          "Stichprobe, Vorwissen und statistische Unsicherheit"
        ],
        "feedback": "Ein begrenzter Vergleich lässt sich nicht ohne Prüfung auf alle Personen und Inhalte übertragen.",
        "points": 1,
        "id": "case-psych-memory-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-psych-memory",
    "subject": 63,
    "kind": "knowledge",
    "version": 1,
    "title": "Allgemeine Psychologie: Gedächtnis und Aufmerksamkeit",
    "objectives": [
      "Kodierung, Abruf und Messung unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was bedeutet Abruf in einem Gedächtnismodell?",
        "options": [
          "Eine Information zwingend erstmals wahrnehmen",
          "Eine Testperson zufällig auswählen",
          "Gespeicherte Information wieder verfügbar machen"
        ],
        "answers": [
          "Gespeicherte Information wieder verfügbar machen"
        ],
        "feedback": "Abruf bezeichnet den Zugang zu bereits gespeicherter Information.",
        "points": 1,
        "id": "test-psych-memory-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Eigenschaft beschreibt die Reliabilität einer psychologischen Messung?",
        "options": [
          "Nur die Länge eines Fragebogens",
          "Zuverlässigkeit oder Konsistenz der Messung",
          "Zwingend die Richtigkeit jeder theoretischen Interpretation"
        ],
        "answers": [
          "Zuverlässigkeit oder Konsistenz der Messung"
        ],
        "feedback": "Reliabilität betrifft Messzuverlässigkeit; Validität ist eine andere Anforderung.",
        "points": 1,
        "id": "test-psych-memory-2"
      },
      {
        "type": "choice",
        "prompt": "Warum ist eine Pause zwischen Lernen und Gedächtnistest informativ?",
        "options": [
          "Sie kann zeigen, was nach einer Verzögerung noch abrufbar ist.",
          "Sie garantiert eine perfekte Erinnerung.",
          "Sie eliminiert alle Unterschiede im Vorwissen."
        ],
        "answers": [
          "Sie kann zeigen, was nach einer Verzögerung noch abrufbar ist."
        ],
        "feedback": "Ein verzögerter Test untersucht Behalten jenseits der unmittelbaren Leistung.",
        "points": 1,
        "id": "test-psych-memory-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-social-cooperation",
    "subject": 65,
    "kind": "case",
    "version": 1,
    "title": "Die fiktive Gruppenentscheidung",
    "context": "Eine Gruppe bewertet zwei Vorschläge. Zuerst stimmen alle öffentlich ab, danach werden unabhängige anonyme Rückmeldungen gesammelt. Die Verteilungen unterscheiden sich.",
    "evidence": [
      "Öffentliche Abstimmung",
      "Unabhängige anonyme Rückmeldungen",
      "Unterschiedliche Verteilungen"
    ],
    "objectives": [
      "Sozialen Einfluss als mögliche Erklärung prüfen, ohne individuelle Motive zu unterstellen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Erklärung ist mit den unterschiedlichen Abstimmungsverteilungen vereinbar?",
        "options": [
          "Anonymität macht alle Antworten zwangsläufig falsch.",
          "Der soziale Kontext kann Antworten beeinflussen.",
          "Jede Person hat sicher absichtlich gelogen."
        ],
        "answers": [
          "Der soziale Kontext kann Antworten beeinflussen."
        ],
        "feedback": "Öffentliche und anonyme Bedingungen können unterschiedliche soziale Erwartungen mit sich bringen.",
        "points": 1,
        "id": "case-social-cooperation-1"
      },
      {
        "type": "choice",
        "prompt": "Welche zusätzliche Untersuchung würde die Erklärung systematischer prüfen?",
        "options": [
          "Zufällig verschiedene Gruppen den Abstimmungsbedingungen zuweisen",
          "Nur den Namen der Gruppe ändern",
          "Alle Minderheitenantworten entfernen"
        ],
        "answers": [
          "Zufällig verschiedene Gruppen den Abstimmungsbedingungen zuweisen"
        ],
        "feedback": "Randomisierte Bedingungen können alternative Erklärungen reduzieren.",
        "points": 1,
        "id": "case-social-cooperation-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-social-cooperation",
    "subject": 65,
    "kind": "knowledge",
    "version": 1,
    "title": "Sozialpsychologie: Einfluss und Zuschreibung",
    "objectives": [
      "Gruppennormen, Attribution und Aussagegrenzen unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was bezeichnet eine Gruppennorm im allgemeinen Sinn?",
        "options": [
          "Eine geteilte Verhaltenserwartung in einer Gruppe",
          "Eine unveränderliche biologische Eigenschaft",
          "Eine mathematische Maßeinheit"
        ],
        "answers": [
          "Eine geteilte Verhaltenserwartung in einer Gruppe"
        ],
        "feedback": "Normen betreffen soziale Erwartungen, die in Gruppen unterschiedlich sein können.",
        "points": 1,
        "id": "test-social-cooperation-1"
      },
      {
        "type": "choice",
        "prompt": "Warum sollte beobachtetes Verhalten nicht automatisch ausschließlich durch Persönlichkeit erklärt werden?",
        "options": [
          "Situationen sind immer bedeutungslos.",
          "Persönlichkeit existiert grundsätzlich nicht.",
          "Auch Situationen und Rahmenbedingungen können Verhalten beeinflussen."
        ],
        "answers": [
          "Auch Situationen und Rahmenbedingungen können Verhalten beeinflussen."
        ],
        "feedback": "Attributionen sollten mögliche situative und personenbezogene Faktoren berücksichtigen.",
        "points": 1,
        "id": "test-social-cooperation-2"
      },
      {
        "type": "choice",
        "prompt": "Was ist ein Vorteil anonym erhobener Einstellungen gegenüber einer öffentlichen Runde?",
        "options": [
          "Die Stichprobengröße wächst automatisch.",
          "Sozialer Antwortdruck kann reduziert werden.",
          "Alle Messfehler verschwinden garantiert."
        ],
        "answers": [
          "Sozialer Antwortdruck kann reduziert werden."
        ],
        "feedback": "Anonymität kann bestimmte Antwortverzerrungen vermindern, aber nicht jede Fehlerquelle beseitigen.",
        "points": 1,
        "id": "test-social-cooperation-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-design-signage",
    "subject": 88,
    "kind": "case",
    "version": 1,
    "title": "Der Ausstellungswegweiser",
    "context": "Ein fiktives Museum testet zwei Wegweiser: A verwendet ausschließlich kleine farbige Punkte; B kombiniert klaren Text, Symbole und unterscheidbare Farben. Beide nennen dieselben Ziele.",
    "evidence": [
      "A: kleine farbige Punkte",
      "B: Text, Symbole und unterscheidbare Farben",
      "Gleiche Zielinformationen"
    ],
    "objectives": [
      "Visuelle Hierarchie, Zugänglichkeit und vergleichbare Nutzertests beurteilen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welcher Wegweiser bietet zusätzliche Möglichkeiten, die Bedeutung ohne Farberkennung zu verstehen?",
        "options": [
          "A",
          "Keiner der beiden",
          "B"
        ],
        "answers": [
          "B"
        ],
        "feedback": "Text und Symbole geben neben der Farbe weitere erkennbare Hinweise.",
        "points": 1,
        "id": "case-design-signage-1"
      },
      {
        "type": "choice",
        "prompt": "Welcher Test prüft die tatsächliche Orientierung im Museum am besten?",
        "options": [
          "Den Wegweiser ausschließlich nach Dateigröße beurteilen",
          "Testpersonen dieselben Ziele mit beiden Varianten finden lassen",
          "Nur die Zahl der Farben zählen"
        ],
        "answers": [
          "Testpersonen dieselben Ziele mit beiden Varianten finden lassen"
        ],
        "feedback": "Eine vergleichbare Orientierungsaufgabe misst die Nutzungsqualität direkter.",
        "points": 1,
        "id": "case-design-signage-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-design-signage",
    "subject": 88,
    "kind": "knowledge",
    "version": 1,
    "title": "Design: visuelle Kommunikation",
    "objectives": [
      "Hierarchie, Kontrast und Redundanz unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was bezeichnet visuelle Hierarchie in einer Informationsgestaltung?",
        "options": [
          "Ein Verbot aller Überschriften",
          "Die erkennbare Gewichtung und Anordnung von Informationen nach Bedeutung",
          "Ausschließlich die Zahl der verwendeten Farben"
        ],
        "answers": [
          "Die erkennbare Gewichtung und Anordnung von Informationen nach Bedeutung"
        ],
        "feedback": "Größe, Kontrast, Position und Abstände können Wichtigkeit sichtbar machen.",
        "points": 1,
        "id": "test-design-signage-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Entscheidung kann Textlesbarkeit verbessern?",
        "options": [
          "Ausreichenden Kontrast zwischen Text und Hintergrund vorsehen",
          "Alle Buchstaben enger übereinander setzen",
          "Nur die Dateiendung ändern"
        ],
        "answers": [
          "Ausreichenden Kontrast zwischen Text und Hintergrund vorsehen"
        ],
        "feedback": "Ein deutlich unterscheidbarer Vorder- und Hintergrund unterstützt die Lesbarkeit.",
        "points": 1,
        "id": "test-design-signage-2"
      },
      {
        "type": "choice",
        "prompt": "Warum sollte eine Bedeutung nicht ausschließlich über eine Rot-Grün-Unterscheidung vermittelt werden?",
        "options": [
          "Rot und Grün sind immer mathematisch identisch.",
          "Farbe kann grundsätzlich nie Bedeutung vermitteln.",
          "Menschen können Farben unterschiedlich wahrnehmen."
        ],
        "answers": [
          "Menschen können Farben unterschiedlich wahrnehmen."
        ],
        "feedback": "Redundante Text- oder Formsignale machen die Information zugänglicher.",
        "points": 1,
        "id": "test-design-signage-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-fr-cafe",
    "subject": 1,
    "kind": "case",
    "version": 1,
    "title": "Au café: eine Bestellung verstehen",
    "context": "Camille liest in einem fiktiven Café: « Un thé, 3 €. Un jus d'orange, 4 €. Je voudrais un thé, s'il vous plaît. »",
    "evidence": [
      "thé = Tee",
      "jus d'orange = Orangensaft",
      "Je voudrais leitet einen Wunsch ein"
    ],
    "objectives": [
      "Höfliche Bestellungen und Preisangaben verstehen"
    ],
    "questions": [
      {
        "id": "case-fr-cafe-1",
        "type": "choice",
        "prompt": "Welches Getränk bestellt Camille im Café?",
        "options": [
          "Tee",
          "Orangensaft",
          "Kaffee"
        ],
        "answers": [
          "Tee"
        ],
        "feedback": "Un thé ist ein Tee; je voudrais drückt einen Wunsch aus.",
        "points": 1
      },
      {
        "id": "case-fr-cafe-2",
        "type": "number",
        "prompt": "Wie viel Euro kosten in diesem Café ein Tee und ein Orangensaft zusammen?",
        "answers": [
          "7"
        ],
        "feedback": "3 + 4 = 7.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-fr-cafe",
    "subject": 1,
    "kind": "knowledge",
    "version": 1,
    "title": "Französische Alltagssätze",
    "objectives": [
      "Artikel, Fragewörter und höfliche Wünsche"
    ],
    "questions": [
      {
        "id": "test-fr-cafe-1",
        "type": "choice",
        "prompt": "Ergänze auf Französisch: ___ est la gare ? (Wo ist der Bahnhof?)",
        "options": [
          "Quand",
          "Où",
          "Combien"
        ],
        "answers": [
          "Où"
        ],
        "feedback": "Où fragt nach einem Ort.",
        "points": 1
      },
      {
        "id": "test-fr-cafe-2",
        "type": "choice",
        "prompt": "Welche Formulierung ist eine höfliche französische Bitte?",
        "options": [
          "Je voudrais un verre d'eau.",
          "Je suis un verre d'eau.",
          "J'habite un verre d'eau."
        ],
        "answers": [
          "Je voudrais un verre d'eau."
        ],
        "feedback": "Je voudrais + Nomen dient als höfliche Wunschformel.",
        "points": 1
      },
      {
        "id": "test-fr-cafe-3",
        "type": "choice",
        "prompt": "Welcher Artikel passt zu maison in einer unbestimmten Wortgruppe?",
        "options": [
          "un",
          "une",
          "des"
        ],
        "answers": [
          "une"
        ],
        "feedback": "Maison ist feminin und Singular: une maison.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-en-library-p64",
    "subject": 2,
    "kind": "case",
    "version": 1,
    "title": "An announcement at the library",
    "context": "A fictional library notice says: The library closes at 4 p.m. on Friday. Return borrowed books at the desk before closing. The reading room is open until 3:30 p.m.",
    "evidence": [
      "Friday closing: 4 p.m.",
      "Reading room closes: 3:30 p.m.",
      "Return books at the desk"
    ],
    "objectives": [
      "Extract key information from a short announcement"
    ],
    "questions": [
      {
        "id": "case-en-library-p64-1",
        "type": "choice",
        "prompt": "Where should a visitor return borrowed books according to the notice?",
        "options": [
          "At the desk",
          "In the reading room",
          "Outside the building"
        ],
        "answers": [
          "At the desk"
        ],
        "feedback": "The notice explicitly says at the desk.",
        "points": 1
      },
      {
        "id": "case-en-library-p64-2",
        "type": "number",
        "prompt": "How many minutes earlier does the reading room close than the library?",
        "answers": [
          "30"
        ],
        "feedback": "From 3:30 to 4:00 is 30 minutes.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-en-library-p64",
    "subject": 2,
    "kind": "knowledge",
    "version": 1,
    "title": "English tenses and instructions",
    "objectives": [
      "Distinguish simple past, present perfect and polite requests"
    ],
    "questions": [
      {
        "id": "test-en-library-p64-1",
        "type": "choice",
        "prompt": "Complete the sentence: I ___ my homework yesterday.",
        "options": [
          "have finished",
          "finished",
          "finish"
        ],
        "answers": [
          "finished"
        ],
        "feedback": "Yesterday specifies a completed past time; use simple past.",
        "points": 1
      },
      {
        "id": "test-en-library-p64-2",
        "type": "choice",
        "prompt": "Choose a polite request for opening a window.",
        "options": [
          "Open you the window?",
          "You opened the window.",
          "Could you open the window, please?"
        ],
        "answers": [
          "Could you open the window, please?"
        ],
        "feedback": "Could you + base form is a polite request.",
        "points": 1
      },
      {
        "id": "test-en-library-p64-3",
        "type": "choice",
        "prompt": "Which sentence uses the present perfect?",
        "options": [
          "She has lost her key.",
          "She lost her key yesterday.",
          "She will lose her key."
        ],
        "answers": [
          "She has lost her key."
        ],
        "feedback": "Has + past participle forms the present perfect.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-es-market",
    "subject": 3,
    "kind": "case",
    "version": 1,
    "title": "En el mercado: Preise und Mengen",
    "context": "Eine fiktive Marktanzeige nennt: « Una manzana cuesta dos euros. Un kilo de peras cuesta cuatro euros. Quiero dos manzanas. »",
    "evidence": [
      "manzana = Apfel",
      "pera = Birne",
      "cuesta = kostet"
    ],
    "objectives": [
      "Einfache spanische Preis- und Mengenangaben verstehen"
    ],
    "questions": [
      {
        "id": "case-es-market-1",
        "type": "choice",
        "prompt": "Was möchte die Person laut Quiero dos manzanas kaufen?",
        "options": [
          "Zwei Äpfel",
          "Zwei Birnen",
          "Eine Banane"
        ],
        "answers": [
          "Zwei Äpfel"
        ],
        "feedback": "Dos manzanas bedeutet zwei Äpfel.",
        "points": 1
      },
      {
        "id": "case-es-market-2",
        "type": "number",
        "prompt": "Wie viele Euro kosten die beiden Äpfel im fiktiven Markt?",
        "answers": [
          "4"
        ],
        "feedback": "Zwei Äpfel zu je zwei Euro kosten vier Euro.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-es-market",
    "subject": 3,
    "kind": "knowledge",
    "version": 1,
    "title": "Spanisch: einfache Satzbildung",
    "objectives": [
      "Numerus, Gegenwartsform und Ortsfragen"
    ],
    "questions": [
      {
        "id": "test-es-market-1",
        "type": "choice",
        "prompt": "Welche Form ergänzt: Yo ___ español. (Ich spreche Spanisch.)",
        "options": [
          "hablas",
          "hablo",
          "hablan"
        ],
        "answers": [
          "hablo"
        ],
        "feedback": "In der ersten Person Singular lautet hablar im Präsens hablo.",
        "points": 1
      },
      {
        "id": "test-es-market-2",
        "type": "choice",
        "prompt": "Was ist der Plural von la casa?",
        "options": [
          "las casas",
          "los casa",
          "la casas"
        ],
        "answers": [
          "las casas"
        ],
        "feedback": "Artikel und Nomen erhalten den femininen Plural.",
        "points": 1
      },
      {
        "id": "test-es-market-3",
        "type": "choice",
        "prompt": "Welche Frage fragt nach einem Ort?",
        "options": [
          "¿Cuándo es?",
          "¿Cuánto cuesta?",
          "¿Dónde está?"
        ],
        "answers": [
          "¿Dónde está?"
        ],
        "feedback": "Dónde bedeutet wo.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-it-station-p64",
    "subject": 4,
    "kind": "case",
    "version": 1,
    "title": "Alla stazione: eine Fahrkarte lesen",
    "context": "Eine fiktive Fahrkarte trägt die Angaben: « Partenza: 10:15. Arrivo: 11:00. Binario 2. » Eine Reisende sucht den richtigen Bahnsteig.",
    "evidence": [
      "partenza = Abfahrt",
      "arrivo = Ankunft",
      "binario = Gleis"
    ],
    "objectives": [
      "Zeitangaben und zentrale Reisewörter auf Italienisch verstehen"
    ],
    "questions": [
      {
        "id": "case-it-station-p64-1",
        "type": "choice",
        "prompt": "Welches Gleis steht auf der italienischen Fahrkarte?",
        "options": [
          "Gleis 1",
          "Gleis 2",
          "Gleis 10"
        ],
        "answers": [
          "Gleis 2"
        ],
        "feedback": "Binario 2 bezeichnet Gleis 2.",
        "points": 1
      },
      {
        "id": "case-it-station-p64-2",
        "type": "number",
        "prompt": "Wie viele Minuten liegen zwischen Abfahrt und Ankunft?",
        "answers": [
          "45"
        ],
        "feedback": "Von 10:15 bis 11:00 vergehen 45 Minuten.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-it-station-p64",
    "subject": 4,
    "kind": "knowledge",
    "version": 1,
    "title": "Italienisch: Artikel und Präsens",
    "objectives": [
      "Genus, regelmäßige Verben und Fragewörter"
    ],
    "questions": [
      {
        "id": "test-it-station-p64-1",
        "type": "choice",
        "prompt": "Welcher Artikel gehört zu libro in der bestimmten Einzahl?",
        "options": [
          "la",
          "le",
          "il"
        ],
        "answers": [
          "il"
        ],
        "feedback": "Libro ist maskulin: il libro.",
        "points": 1
      },
      {
        "id": "test-it-station-p64-2",
        "type": "choice",
        "prompt": "Ergänze: Io ___ italiano. (Ich spreche Italienisch.)",
        "options": [
          "parlo",
          "parli",
          "parlano"
        ],
        "answers": [
          "parlo"
        ],
        "feedback": "Parlare hat in der ersten Person Singular die Form parlo.",
        "points": 1
      },
      {
        "id": "test-it-station-p64-3",
        "type": "choice",
        "prompt": "Welche Frage bedeutet Wo ist das Hotel?",
        "options": [
          "Quanto costa l'hotel?",
          "Dov'è l'hotel?",
          "Quando parte il treno?"
        ],
        "answers": [
          "Dov'è l'hotel?"
        ],
        "feedback": "Dove bedeutet wo; dov'è ist die verkürzte Form von dove è.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-de-argument-p64",
    "subject": 5,
    "kind": "case",
    "version": 1,
    "title": "Der Schulhofvorschlag",
    "context": "Ein fiktiver Text argumentiert: « Der Schulhof braucht mehr Sitzplätze. In der Pause sind alle sechs Bänke häufig belegt. Zusätzliche Bänke könnten mehr Sitzmöglichkeiten schaffen. »",
    "evidence": [
      "These: mehr Sitzplätze nötig",
      "Beobachtung: sechs Bänke häufig belegt",
      "Vorschlag: zusätzliche Bänke"
    ],
    "objectives": [
      "These, Begründung und Schlussfolgerung unterscheiden"
    ],
    "questions": [
      {
        "id": "case-de-argument-p64-1",
        "type": "choice",
        "prompt": "Welcher Satz formuliert im Schulhoftext die zentrale These?",
        "options": [
          "Der Schulhof braucht mehr Sitzplätze.",
          "Alle Bänke bestehen aus Holz.",
          "Die Pause beginnt um zehn Uhr."
        ],
        "answers": [
          "Der Schulhof braucht mehr Sitzplätze."
        ],
        "feedback": "Die These ist die Behauptung, für die der Text argumentiert.",
        "points": 1
      },
      {
        "id": "case-de-argument-p64-2",
        "type": "choice",
        "prompt": "Welche Ergänzung würde die Behauptung zur Bankbelegung am besten überprüfbar machen?",
        "options": [
          "Eine unbelegte Wiederholung",
          "Beobachtungszahlen an mehreren Pausentagen",
          "Eine andere Schriftgröße"
        ],
        "answers": [
          "Beobachtungszahlen an mehreren Pausentagen"
        ],
        "feedback": "Systematische Beobachtungen stützen die Behauptung besser als eine Wiederholung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-de-argument-p64",
    "subject": 5,
    "kind": "knowledge",
    "version": 1,
    "title": "Deutsch: Satzglieder und Argumente",
    "objectives": [
      "Haupt- und Nebensatz, Belege und Konnektoren erkennen"
    ],
    "questions": [
      {
        "id": "test-de-argument-p64-1",
        "type": "choice",
        "prompt": "Welches Satzglied ist die Bibliothekarin in Die Bibliothekarin sortiert Bücher?",
        "options": [
          "Subjekt",
          "Akkusativobjekt",
          "Adverbialbestimmung"
        ],
        "answers": [
          "Subjekt"
        ],
        "feedback": "Wer sortiert? Die Bibliothekarin; sie ist das Subjekt.",
        "points": 1
      },
      {
        "id": "test-de-argument-p64-2",
        "type": "choice",
        "prompt": "Welche Konjunktion leitet in Ich bleibe zu Hause, ___ es regnet einen kausalen Nebensatz ein?",
        "options": [
          "obwohl",
          "weil",
          "damit"
        ],
        "answers": [
          "weil"
        ],
        "feedback": "Weil drückt einen Grund aus.",
        "points": 1
      },
      {
        "id": "test-de-argument-p64-3",
        "type": "choice",
        "prompt": "Was unterscheidet ein Beispiel von einer These?",
        "options": [
          "Beide müssen immer identisch formuliert sein.",
          "Ein Beispiel ist grundsätzlich ein Gegenargument.",
          "Ein Beispiel veranschaulicht eine Behauptung konkret."
        ],
        "answers": [
          "Ein Beispiel veranschaulicht eine Behauptung konkret."
        ],
        "feedback": "Ein Beispiel kann eine These illustrieren, ist aber nicht die These selbst.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-latin-message-p64",
    "subject": 6,
    "kind": "case",
    "version": 1,
    "title": "Eine lateinische Schulnotiz: Lesen und Sehen",
    "context": "In einer fiktiven Leseübung stehen die Sätze: « Puella librum legit. Puer puellam videt. » Die Wortliste hilft bei der Übersetzung.",
    "evidence": [
      "puella = Mädchen",
      "librum = Buch im Akkusativ",
      "legit = liest; videt = sieht"
    ],
    "objectives": [
      "Nominativ und Akkusativ bei einfachen Sätzen unterscheiden"
    ],
    "questions": [
      {
        "id": "case-latin-message-p64-1",
        "type": "choice",
        "prompt": "Wer liest im Satz Puella librum legit?",
        "options": [
          "Das Mädchen",
          "Der Junge",
          "Das Buch"
        ],
        "answers": [
          "Das Mädchen"
        ],
        "feedback": "Puella ist hier Nominativ Singular und Subjekt.",
        "points": 1
      },
      {
        "id": "case-latin-message-p64-2",
        "type": "choice",
        "prompt": "Wen sieht der Junge laut Puer puellam videt?",
        "options": [
          "Ein Buch",
          "Das Mädchen",
          "Den Jungen"
        ],
        "answers": [
          "Das Mädchen"
        ],
        "feedback": "Puellam ist Akkusativ Singular und direktes Objekt.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-latin-message-p64",
    "subject": 6,
    "kind": "knowledge",
    "version": 1,
    "title": "Latein: Kasus und Verben",
    "objectives": [
      "Formen der a-Deklination und Präsensformen erkennen"
    ],
    "questions": [
      {
        "id": "test-latin-message-p64-1",
        "type": "choice",
        "prompt": "Welche Form ist Akkusativ Singular von puella?",
        "options": [
          "puellae",
          "puellam",
          "puellas"
        ],
        "answers": [
          "puellam"
        ],
        "feedback": "Die Endung -am markiert hier den Akkusativ Singular.",
        "points": 1
      },
      {
        "id": "test-latin-message-p64-2",
        "type": "choice",
        "prompt": "Welche Übersetzung passt zu servus laborat?",
        "options": [
          "Der Sklave arbeitet.",
          "Die Sklaven arbeiten.",
          "Der Sklave arbeitete."
        ],
        "answers": [
          "Der Sklave arbeitet."
        ],
        "feedback": "Laborat ist dritte Person Singular Präsens.",
        "points": 1
      },
      {
        "id": "test-latin-message-p64-3",
        "type": "choice",
        "prompt": "Welche Form ist Nominativ Plural von amica?",
        "options": [
          "amicam",
          "amicarum",
          "amicae"
        ],
        "answers": [
          "amicae"
        ],
        "feedback": "Die a-Deklination hat im Nominativ Plural die Endung -ae.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-zh-books",
    "subject": 7,
    "kind": "case",
    "version": 1,
    "title": "Mandarin: Bücher in der Bibliothek",
    "context": "Eine fiktive Beschriftung lautet « 三本书 » (sān běn shū). Daneben steht « 图书馆 » (túshūguǎn). Die Wortliste erklärt die verwendeten Zeichen.",
    "evidence": [
      "三 sān = drei",
      "本 běn = Zählwort für Bücher",
      "书 shū = Buch; 图书馆 = Bibliothek"
    ],
    "objectives": [
      "Zahlwortgruppen und einfache Ortswörter lesen"
    ],
    "questions": [
      {
        "id": "case-zh-books-1",
        "type": "number",
        "prompt": "Wie viele Bücher bezeichnet 三本书?",
        "answers": [
          "3"
        ],
        "feedback": "三 bedeutet drei; 本 ist hier das Zählwort.",
        "points": 1
      },
      {
        "id": "case-zh-books-2",
        "type": "choice",
        "prompt": "Welcher Ort ist 图书馆 (túshūguǎn)?",
        "options": [
          "Bahnhof",
          "Bibliothek",
          "Restaurant"
        ],
        "answers": [
          "Bibliothek"
        ],
        "feedback": "图书馆 bezeichnet eine Bibliothek.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-zh-books",
    "subject": 7,
    "kind": "knowledge",
    "version": 1,
    "title": "Mandarin: Zahlen und Grundwörter",
    "objectives": [
      "Zahlzeichen, Fragepartikel und Personenwörter"
    ],
    "questions": [
      {
        "id": "test-zh-books-1",
        "type": "choice",
        "prompt": "Welches Schriftzeichen steht für fünf?",
        "options": [
          "二",
          "五",
          "八"
        ],
        "answers": [
          "五"
        ],
        "feedback": "五 (wǔ) bedeutet fünf.",
        "points": 1
      },
      {
        "id": "test-zh-books-2",
        "type": "choice",
        "prompt": "Welche Partikel bildet häufig eine Ja-Nein-Frage am Satzende?",
        "options": [
          "吗 (ma)",
          "的 (de)",
          "和 (hé)"
        ],
        "answers": [
          "吗 (ma)"
        ],
        "feedback": "吗 kann an einen Aussagesatz angefügt werden, um eine Ja-Nein-Frage zu bilden.",
        "points": 1
      },
      {
        "id": "test-zh-books-3",
        "type": "choice",
        "prompt": "Was bedeutet 我 (wǒ)?",
        "options": [
          "du",
          "er",
          "ich"
        ],
        "answers": [
          "ich"
        ],
        "feedback": "我 ist das Personalpronomen der ersten Person Singular.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-ja-classroom",
    "subject": 8,
    "kind": "case",
    "version": 1,
    "title": "Japanisch: eine kurze Klassenzimmernachricht",
    "context": "Eine fiktive Nachricht lautet « これは本です。 » (kore wa hon desu). Auf dem nächsten Zettel steht « それはペンです。 » (sore wa pen desu).",
    "evidence": [
      "これ kore = dies hier",
      "本 hon = Buch",
      "ペン pen = Stift"
    ],
    "objectives": [
      "Demonstrativa und einfache Nominalsätze verstehen"
    ],
    "questions": [
      {
        "id": "case-ja-classroom-1",
        "type": "choice",
        "prompt": "Was wird im ersten japanischen Satz bezeichnet?",
        "options": [
          "Ein Buch",
          "Ein Tisch",
          "Ein Stift"
        ],
        "answers": [
          "Ein Buch"
        ],
        "feedback": "本 bedeutet Buch.",
        "points": 1
      },
      {
        "id": "case-ja-classroom-2",
        "type": "choice",
        "prompt": "Welcher Gegenstand steht im zweiten Satz?",
        "options": [
          "Ein Heft",
          "Ein Stift",
          "Eine Uhr"
        ],
        "answers": [
          "Ein Stift"
        ],
        "feedback": "ペン ist das Lehnwort pen für einen Stift.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-ja-classroom",
    "subject": 8,
    "kind": "knowledge",
    "version": 1,
    "title": "Japanisch: Kana und Satzstruktur",
    "objectives": [
      "Hiragana, Katakana und Themenpartikel unterscheiden"
    ],
    "questions": [
      {
        "id": "test-ja-classroom-1",
        "type": "choice",
        "prompt": "Welche Schreibweise ist Katakana?",
        "options": [
          "あ",
          "ア",
          "本"
        ],
        "answers": [
          "ア"
        ],
        "feedback": "ア ist Katakana; あ ist Hiragana.",
        "points": 1
      },
      {
        "id": "test-ja-classroom-2",
        "type": "choice",
        "prompt": "Welche Partikel kennzeichnet häufig das Satzthema und wird dann wa gelesen?",
        "options": [
          "は",
          "を",
          "に"
        ],
        "answers": [
          "は"
        ],
        "feedback": "は wird als Themenpartikel wa ausgesprochen.",
        "points": 1
      },
      {
        "id": "test-ja-classroom-3",
        "type": "choice",
        "prompt": "Was bedeutet ありがとう (arigatō)?",
        "options": [
          "Guten Morgen",
          "Auf Wiedersehen",
          "Danke"
        ],
        "answers": [
          "Danke"
        ],
        "feedback": "ありがとう ist eine Dankesformel.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-ar-library",
    "subject": 9,
    "kind": "case",
    "version": 1,
    "title": "Arabisch: eine kurze Wegbeschriftung",
    "context": "In einer fiktiven Einrichtung stehen die Schilder « مكتبة » (maktaba) und « باب » (bāb). Eine Wortliste erklärt beide Begriffe.",
    "evidence": [
      "مكتبة = Bibliothek oder Buchhandlung, hier Bibliothek",
      "باب = Tür",
      "Die Schrift verläuft grundsätzlich von rechts nach links"
    ],
    "objectives": [
      "Einfache Beschriftungen mit Kontext deuten"
    ],
    "questions": [
      {
        "id": "case-ar-library-1",
        "type": "choice",
        "prompt": "Welches der beiden Schilder bezeichnet hier die Bibliothek?",
        "options": [
          "باب",
          "مكتبة",
          "كِتاب"
        ],
        "answers": [
          "مكتبة"
        ],
        "feedback": "مكتبة kann Bibliothek oder Buchhandlung bedeuten; die Situation legt Bibliothek fest.",
        "points": 1
      },
      {
        "id": "case-ar-library-2",
        "type": "choice",
        "prompt": "Was bedeutet باب (bāb)?",
        "options": [
          "Tür",
          "Buch",
          "Schule"
        ],
        "answers": [
          "Tür"
        ],
        "feedback": "باب bedeutet Tür.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-ar-library",
    "subject": 9,
    "kind": "knowledge",
    "version": 1,
    "title": "Arabisch: Schrift und einfache Wörter",
    "objectives": [
      "Schreibrichtung, Begrüßung und Artikelpräfix"
    ],
    "questions": [
      {
        "id": "test-ar-library-1",
        "type": "choice",
        "prompt": "In welche Richtung läuft die arabische Buchstabenschrift gewöhnlich?",
        "options": [
          "Von links nach rechts",
          "Von oben nach unten",
          "Von rechts nach links"
        ],
        "answers": [
          "Von rechts nach links"
        ],
        "feedback": "Arabische Buchstaben werden grundsätzlich von rechts nach links geschrieben.",
        "points": 1
      },
      {
        "id": "test-ar-library-2",
        "type": "choice",
        "prompt": "Welche Form ist eine verbreitete Begrüßung?",
        "options": [
          "مرحبا (marḥaban)",
          "كتاب (kitāb)",
          "باب (bāb)"
        ],
        "answers": [
          "مرحبا (marḥaban)"
        ],
        "feedback": "مرحبا ist eine gebräuchliche Begrüßung.",
        "points": 1
      },
      {
        "id": "test-ar-library-3",
        "type": "choice",
        "prompt": "Welches Präfix markiert im Standardarabischen den bestimmten Artikel?",
        "options": [
          "الـ (al-)",
          "و (wa-)",
          "بـ (bi-)"
        ],
        "answers": [
          "الـ (al-)"
        ],
        "feedback": "الـ ist der bestimmte Artikel; die Aussprache kann sich vor Sonnenbuchstaben anpassen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-ru-classroom",
    "subject": 10,
    "kind": "case",
    "version": 1,
    "title": "Russisch: eine Nachricht über Schulsachen",
    "context": "Eine fiktive Leseübung enthält « Это книга. Это тетрадь. » (Eto kniga. Eto tetrad'). Ein Glossar hilft beim Entschlüsseln.",
    "evidence": [
      "это = das ist",
      "книга = Buch",
      "тетрадь = Heft"
    ],
    "objectives": [
      "Einfache russische Identifikationssätze verstehen"
    ],
    "questions": [
      {
        "id": "case-ru-classroom-1",
        "type": "choice",
        "prompt": "Was bezeichnet Это книга?",
        "options": [
          "Das ist ein Buch.",
          "Das ist ein Heft.",
          "Das ist ein Stift."
        ],
        "answers": [
          "Das ist ein Buch."
        ],
        "feedback": "Книга bedeutet Buch.",
        "points": 1
      },
      {
        "id": "case-ru-classroom-2",
        "type": "choice",
        "prompt": "Welches Wort bezeichnet im zweiten Satz ein Heft?",
        "options": [
          "это",
          "книга",
          "тетрадь"
        ],
        "answers": [
          "тетрадь"
        ],
        "feedback": "Тетрадь bedeutet Heft.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-ru-classroom",
    "subject": 10,
    "kind": "knowledge",
    "version": 1,
    "title": "Russisch: Schrift und Grundwörter",
    "objectives": [
      "Kyrillische Zeichen, Pronomen und Begrüßung"
    ],
    "questions": [
      {
        "id": "test-ru-classroom-1",
        "type": "choice",
        "prompt": "Welche lateinische Lautentsprechung hat das russische Zeichen М in мама?",
        "options": [
          "m",
          "t",
          "s"
        ],
        "answers": [
          "m"
        ],
        "feedback": "Das kyrillische М entspricht hier dem Laut m.",
        "points": 1
      },
      {
        "id": "test-ru-classroom-2",
        "type": "choice",
        "prompt": "Was bedeutet я (ja)?",
        "options": [
          "du",
          "ich",
          "wir"
        ],
        "answers": [
          "ich"
        ],
        "feedback": "Я ist das Personalpronomen der ersten Person Singular.",
        "points": 1
      },
      {
        "id": "test-ru-classroom-3",
        "type": "choice",
        "prompt": "Welche Form ist eine informelle russische Begrüßung?",
        "options": [
          "Спасибо",
          "Пожалуйста",
          "Привет"
        ],
        "answers": [
          "Привет"
        ],
        "feedback": "Привет bedeutet informell Hallo.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-chem-particles",
    "subject": 20,
    "kind": "case",
    "version": 1,
    "title": "Die Teilchenmodell-Werkstatt",
    "context": "Ein Papiermodell zeigt ein Gefäß mit Wasser und gelösten Zuckerteilchen sowie ein zweites mit ungelöstem Sand. Es geht nur um die Interpretation des Modells.",
    "evidence": [
      "Zucker ist im Modell gleichmäßig verteilt",
      "Sandteilchen sind als separate feste Phase sichtbar",
      "Keine chemische Reaktion wird dargestellt"
    ],
    "objectives": [
      "Homogene und heterogene Gemische unterscheiden"
    ],
    "questions": [
      {
        "id": "case-chem-particles-1",
        "type": "choice",
        "prompt": "Wie wird die modellierte Zuckerlösung eingeordnet?",
        "options": [
          "Homogenes Gemisch",
          "Reines Element",
          "Heterogenes Gemisch mit sichtbaren Schichten"
        ],
        "answers": [
          "Homogenes Gemisch"
        ],
        "feedback": "Die gelösten Teilchen sind gleichmäßig verteilt; es handelt sich um eine Lösung.",
        "points": 1
      },
      {
        "id": "case-chem-particles-2",
        "type": "choice",
        "prompt": "Welche Aussage trifft auf den dargestellten Sand im Wasser zu?",
        "options": [
          "Der Sand wurde zu Wasser.",
          "Es liegt ein heterogenes Gemisch vor.",
          "Die Mischung ist zwingend eine chemische Verbindung."
        ],
        "answers": [
          "Es liegt ein heterogenes Gemisch vor."
        ],
        "feedback": "Nicht gelöste Sandteilchen bilden eine separate Phase.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-chem-particles",
    "subject": 20,
    "kind": "knowledge",
    "version": 1,
    "title": "Chemische Grundbegriffe",
    "objectives": [
      "Stoff, Teilchen und chemische Veränderung unterscheiden"
    ],
    "questions": [
      {
        "id": "test-chem-particles-1",
        "type": "choice",
        "prompt": "Woraus besteht ein chemisches Element nach der atomaren Definition?",
        "options": [
          "Atomen gleicher Protonenzahl",
          "Atomen mit stets gleicher Neutronenzahl",
          "Ausschließlich Molekülen mit zwei Atomen"
        ],
        "answers": [
          "Atomen gleicher Protonenzahl"
        ],
        "feedback": "Die Ordnungszahl, also die Protonenzahl, definiert das Element.",
        "points": 1
      },
      {
        "id": "test-chem-particles-2",
        "type": "choice",
        "prompt": "Welche Veränderung ist ein physikalischer Zustandswechsel?",
        "options": [
          "Rosten von Eisen",
          "Schmelzen von Eis",
          "Bildung eines neuen Stoffes aus zwei Reaktionspartnern"
        ],
        "answers": [
          "Schmelzen von Eis"
        ],
        "feedback": "Beim Schmelzen bleibt Wasser chemisch Wasser.",
        "points": 1
      },
      {
        "id": "test-chem-particles-3",
        "type": "choice",
        "prompt": "Welche Aussage passt zu einer Suspension?",
        "options": [
          "Sie enthält nur ein einziges Atom.",
          "Alle Bestandteile sind chemisch gebunden.",
          "Feststoffteilchen sind in einer Flüssigkeit verteilt."
        ],
        "answers": [
          "Feststoffteilchen sind in einer Flüssigkeit verteilt."
        ],
        "feedback": "Eine Suspension ist ein heterogenes Gemisch aus Feststoff und Flüssigkeit.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-number-theory",
    "subject": 106,
    "kind": "case",
    "version": 1,
    "title": "Die gemeinsamen Veranstaltungsrhythmen",
    "context": "Ein fiktives Kulturhaus plant zwei regelmäßige Kursangebote. Kurs A findet alle 6 Tage statt, Kurs B alle 8 Tage. Beide starten am selben Tag.",
    "evidence": [
      "Rhythmus A: 6 Tage",
      "Rhythmus B: 8 Tage",
      "Gesucht: nächster gemeinsamer Termin"
    ],
    "objectives": [
      "Kleinstes gemeinsames Vielfaches und Teilbarkeit anwenden"
    ],
    "questions": [
      {
        "id": "case-number-theory-1",
        "type": "number",
        "prompt": "Nach wie vielen Tagen finden die beiden Kurse erstmals wieder am selben Tag statt?",
        "answers": [
          "24"
        ],
        "feedback": "Das kleinste gemeinsame Vielfache von 6 und 8 ist 24.",
        "points": 1
      },
      {
        "id": "case-number-theory-2",
        "type": "number",
        "prompt": "Wie oft findet Kurs A innerhalb der folgenden 24 Tage statt, ohne den Starttag mitzuzählen?",
        "answers": [
          "4"
        ],
        "feedback": "24 / 6 = 4 Termine.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-number-theory",
    "subject": 106,
    "kind": "knowledge",
    "version": 1,
    "title": "Zahlentheorie: Teiler und Vielfache",
    "objectives": [
      "Primzahlen, größten gemeinsamen Teiler und Rest berechnen"
    ],
    "questions": [
      {
        "id": "test-number-theory-1",
        "type": "number",
        "prompt": "Wie groß ist der größte gemeinsame Teiler von 18 und 30?",
        "answers": [
          "6"
        ],
        "feedback": "18 = 2·3²; 30 = 2·3·5. Gemeinsame Faktoren: 2·3 = 6.",
        "points": 1
      },
      {
        "id": "test-number-theory-2",
        "type": "choice",
        "prompt": "Welche der folgenden Zahlen ist eine Primzahl?",
        "options": [
          "21",
          "29",
          "39"
        ],
        "answers": [
          "29"
        ],
        "feedback": "29 hat außer 1 und 29 keine positiven Teiler; 21 und 39 sind durch 3 teilbar.",
        "points": 1
      },
      {
        "id": "test-number-theory-3",
        "type": "number",
        "prompt": "Welcher Rest bleibt bei 47 geteilt durch 6?",
        "answers": [
          "5"
        ],
        "feedback": "47 = 7·6 + 5.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-combinatorics",
    "subject": 107,
    "kind": "case",
    "version": 1,
    "title": "Die Ausstellungskarten",
    "context": "Eine fiktive Ausstellung entwirft Eintrittskarten mit einer von drei Hintergrundfarben und einem von vier Symbolen. Jede Farbe darf mit jedem Symbol kombiniert werden.",
    "evidence": [
      "3 Farben",
      "4 Symbole",
      "Jede Kombination ist erlaubt"
    ],
    "objectives": [
      "Produktregel und eingeschränkte Auswahl anwenden"
    ],
    "questions": [
      {
        "id": "case-combinatorics-1",
        "type": "number",
        "prompt": "Wie viele verschiedene Farb-Symbol-Kombinationen sind möglich?",
        "answers": [
          "12"
        ],
        "feedback": "Für jede der drei Farben gibt es vier Symbole: 3·4 = 12.",
        "points": 1
      },
      {
        "id": "case-combinatorics-2",
        "type": "number",
        "prompt": "Wie viele Kombinationen bleiben, wenn eine Farbe vollständig entfällt?",
        "answers": [
          "8"
        ],
        "feedback": "Zwei verbleibende Farben mal vier Symbole ergeben acht Kombinationen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-combinatorics",
    "subject": 107,
    "kind": "knowledge",
    "version": 1,
    "title": "Kombinatorik: Anordnen und Auswählen",
    "objectives": [
      "Mit und ohne Reihenfolge zählen"
    ],
    "questions": [
      {
        "id": "test-combinatorics-1",
        "type": "number",
        "prompt": "Wie viele Reihenfolgen gibt es für vier verschiedene Bücher?",
        "answers": [
          "24"
        ],
        "feedback": "4! = 4·3·2·1 = 24.",
        "points": 1
      },
      {
        "id": "test-combinatorics-2",
        "type": "number",
        "prompt": "Wie viele ungeordnete Zweiergruppen lassen sich aus fünf verschiedenen Personen bilden?",
        "answers": [
          "10"
        ],
        "feedback": "5·4/2 = 10, weil jede Gruppe in zwei Reihenfolgen gezählt würde.",
        "points": 1
      },
      {
        "id": "test-combinatorics-3",
        "type": "choice",
        "prompt": "Wann ist die Reihenfolge bei einer Auswahl relevant?",
        "options": [
          "Bei einer unnummerierten Zweiergruppe",
          "Bei der Vergabe von erstem und zweitem Platz",
          "Bei einer Menge aus zwei Farben"
        ],
        "answers": [
          "Bei der Vergabe von erstem und zweitem Platz"
        ],
        "feedback": "Erster und zweiter Platz sind unterschiedliche Rollen; ein Tausch ändert das Ergebnis.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-archive-origin",
    "subject": 112,
    "kind": "case",
    "version": 1,
    "title": "Das Archiv der Vereinsakten",
    "context": "Ein fiktiver Verein übergibt zwei Aktenordner: Protokolle des Vorstands und die persönliche Korrespondenz eines Mitglieds. Ein Archiv möchte ihren Entstehungszusammenhang dokumentieren.",
    "evidence": [
      "Ordner A entstand beim Vereinsvorstand",
      "Ordner B entstand bei einer Privatperson",
      "Beide enthalten Dokumente zum selben Jahr"
    ],
    "objectives": [
      "Provenienz von bloßer thematischer Ähnlichkeit unterscheiden"
    ],
    "questions": [
      {
        "id": "case-archive-origin-1",
        "type": "choice",
        "prompt": "Welche Erschließung bewahrt den Entstehungszusammenhang besser?",
        "options": [
          "Alle Dokumente allein nach Farbe mischen",
          "Die Herkunft beider Bestände getrennt dokumentieren",
          "Jedes Dokument ohne Herkunftsangabe ablegen"
        ],
        "answers": [
          "Die Herkunft beider Bestände getrennt dokumentieren"
        ],
        "feedback": "Das Provenienzprinzip berücksichtigt die Herkunft und den Entstehungszusammenhang.",
        "points": 1
      },
      {
        "id": "case-archive-origin-2",
        "type": "choice",
        "prompt": "Was beweist das gemeinsame Entstehungsjahr allein?",
        "options": [
          "Dass beide Bestände denselben Urheber haben",
          "Dass die Dokumente inhaltlich identisch sind",
          "Nur eine zeitliche Gemeinsamkeit"
        ],
        "answers": [
          "Nur eine zeitliche Gemeinsamkeit"
        ],
        "feedback": "Ein gemeinsames Jahr sagt nichts Zwingendes über Urheber oder Inhalt aus.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-archive-origin",
    "subject": 112,
    "kind": "knowledge",
    "version": 1,
    "title": "Archivwissenschaft: Bestandserhaltung",
    "objectives": [
      "Provenienz, Metadaten und Prüfsummen"
    ],
    "questions": [
      {
        "id": "test-archive-origin-1",
        "type": "choice",
        "prompt": "Was bezeichnet Provenienz bei Archivgut?",
        "options": [
          "Herkunft und Entstehungszusammenhang",
          "Dateigröße in Bytes",
          "Preis einer Archivbox"
        ],
        "answers": [
          "Herkunft und Entstehungszusammenhang"
        ],
        "feedback": "Provenienz beschreibt, aus welchem Kontext Archivgut stammt.",
        "points": 1
      },
      {
        "id": "test-archive-origin-2",
        "type": "choice",
        "prompt": "Was kann ein Vergleich von Prüfsummen bei einer unveränderten digitalen Archivdatei prüfen?",
        "options": [
          "Ob alle Aussagen wahr sind",
          "Ob die Bitfolge gleich geblieben ist, mit den Grenzen des Hashverfahrens",
          "Ob der Text gut formuliert ist"
        ],
        "answers": [
          "Ob die Bitfolge gleich geblieben ist, mit den Grenzen des Hashverfahrens"
        ],
        "feedback": "Eine Prüfsumme dient der Integritätskontrolle, nicht der inhaltlichen Beurteilung.",
        "points": 1
      },
      {
        "id": "test-archive-origin-3",
        "type": "choice",
        "prompt": "Welche Angabe ist ein Beispiel für beschreibende Metadaten?",
        "options": [
          "Die zufällige Bildschirmhelligkeit",
          "Ein nicht dokumentierter Kopiervorgang",
          "Titel und Erstellungsdatum eines Dokuments"
        ],
        "answers": [
          "Titel und Erstellungsdatum eines Dokuments"
        ],
        "feedback": "Titel und Datum helfen, ein Dokument zu identifizieren und einzuordnen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-linguistic-ambiguity",
    "subject": 115,
    "kind": "case",
    "version": 1,
    "title": "Die doppeldeutige Meldung",
    "context": "Ein fiktives Redaktionsteam liest den Satz « Die Reporterin sah den Mann mit dem Fernglas. » Unklar ist, wer das Fernglas verwendet oder besitzt.",
    "evidence": [
      "Lesart A: Reporterin verwendet das Fernglas",
      "Lesart B: Mann besitzt das Fernglas",
      "Der ursprüngliche Satz lässt beide Lesarten zu"
    ],
    "objectives": [
      "Syntaktische Mehrdeutigkeit erkennen und auflösen"
    ],
    "questions": [
      {
        "id": "case-linguistic-ambiguity-1",
        "type": "choice",
        "prompt": "Wodurch entsteht die Mehrdeutigkeit der Meldung mit dem Fernglas?",
        "options": [
          "Durch die mögliche Zuordnung der Präpositionalgruppe zu verschiedenen Satzteilen",
          "Durch eine unterschiedliche Schreibweise des Wortes Mann",
          "Durch fehlende Großschreibung des Satzanfangs"
        ],
        "answers": [
          "Durch die mögliche Zuordnung der Präpositionalgruppe zu verschiedenen Satzteilen"
        ],
        "feedback": "Die Präpositionalgruppe kann das Sehen oder den Mann näher bestimmen.",
        "points": 1
      },
      {
        "id": "case-linguistic-ambiguity-2",
        "type": "choice",
        "prompt": "Welche Umformulierung legt eindeutig fest, dass die Reporterin das Fernglas benutzt?",
        "options": [
          "Die Reporterin sah mit einem Fernglas den Mann.",
          "Der Mann mit dem Fernglas wurde gesehen.",
          "Die Reporterin sah den Mann, der ein Fernglas trug."
        ],
        "answers": [
          "Die Reporterin sah mit einem Fernglas den Mann."
        ],
        "feedback": "Die vorangestellte Werkzeugangabe bezieht sich hier auf das Sehen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-linguistic-ambiguity",
    "subject": 115,
    "kind": "knowledge",
    "version": 1,
    "title": "Sprachwissenschaft: Laut, Wort und Satz",
    "objectives": [
      "Phoneme, Morpheme und syntaktische Funktionen unterscheiden"
    ],
    "questions": [
      {
        "id": "test-linguistic-ambiguity-1",
        "type": "choice",
        "prompt": "Welche Wortpaarung unterscheidet im Deutschen die Phoneme /b/ und /p/ in sonst gleicher Umgebung?",
        "options": [
          "Bein – Pein",
          "Haus – Häuser",
          "laufen – gelaufen"
        ],
        "answers": [
          "Bein – Pein"
        ],
        "feedback": "Bein und Pein unterscheiden sich am Wortanfang durch /b/ und /p/.",
        "points": 1
      },
      {
        "id": "test-linguistic-ambiguity-2",
        "type": "choice",
        "prompt": "Was ist ein Morphem?",
        "options": [
          "Eine beliebige Buchstabenfolge",
          "Eine kleinste bedeutungs- oder funktionstragende sprachliche Einheit",
          "Ein vollständiger Absatz"
        ],
        "answers": [
          "Eine kleinste bedeutungs- oder funktionstragende sprachliche Einheit"
        ],
        "feedback": "Morpheme tragen lexikalische Bedeutung oder grammatische Funktion.",
        "points": 1
      },
      {
        "id": "test-linguistic-ambiguity-3",
        "type": "choice",
        "prompt": "Welche Untersuchung betrifft Syntax?",
        "options": [
          "Messung der Stimmlippenfrequenz",
          "Bestimmung einer Druckfarbe",
          "Untersuchung der Satzgliedstellung"
        ],
        "answers": [
          "Untersuchung der Satzgliedstellung"
        ],
        "feedback": "Syntax untersucht unter anderem die Struktur und Anordnung von Satzgliedern.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-graph-route",
    "subject": 116,
    "kind": "case",
    "version": 1,
    "title": "Der Bücherwagen im Modellnetz",
    "context": "Eine Bibliothek modelliert vier Räume A, B, C und D als ungerichteten Graphen. Korridore verbinden A–B, B–C, C–D und A–D. Jede Kante kostet einen Schritt.",
    "evidence": [
      "Knoten A, B, C, D",
      "Kanten A–B, B–C, C–D, A–D",
      "Alle Kanten haben gleiche Kosten"
    ],
    "objectives": [
      "Weg, Grad und minimale Kantenzahl bestimmen"
    ],
    "questions": [
      {
        "id": "case-graph-route-1",
        "type": "number",
        "prompt": "Wie viele Schritte benötigt ein kürzester Weg von A nach C im Modellnetz?",
        "answers": [
          "2"
        ],
        "feedback": "A–B–C und A–D–C haben jeweils zwei Kanten; eine direkte Kante fehlt.",
        "points": 1
      },
      {
        "id": "case-graph-route-2",
        "type": "number",
        "prompt": "Wie groß ist der Grad des Knotens B in diesem Netz?",
        "answers": [
          "2"
        ],
        "feedback": "B ist mit A und C verbunden.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-graph-route",
    "subject": 116,
    "kind": "knowledge",
    "version": 1,
    "title": "Graphentheorie: grundlegende Strukturen",
    "objectives": [
      "Zusammenhang, Bäume und Knotengrade erkennen"
    ],
    "questions": [
      {
        "id": "test-graph-route-1",
        "type": "choice",
        "prompt": "Was bedeutet es, dass ein ungerichteter Graph zusammenhängend ist?",
        "options": [
          "Jeder Knoten ist von jedem anderen über einen Weg erreichbar.",
          "Jeder Knoten muss mit jedem anderen direkt verbunden sein.",
          "Der Graph darf keine Kanten enthalten."
        ],
        "answers": [
          "Jeder Knoten ist von jedem anderen über einen Weg erreichbar."
        ],
        "feedback": "Zusammenhang verlangt Wege, nicht zwingend direkte Kanten.",
        "points": 1
      },
      {
        "id": "test-graph-route-2",
        "type": "number",
        "prompt": "Wie viele Kanten hat ein Baum mit sieben Knoten?",
        "answers": [
          "6"
        ],
        "feedback": "Ein endlicher Baum mit n Knoten hat n−1 Kanten.",
        "points": 1
      },
      {
        "id": "test-graph-route-3",
        "type": "number",
        "prompt": "Ein einfacher ungerichteter Graph besitzt fünf Kanten. Wie groß ist die Summe aller Knotengrade?",
        "answers": [
          "10"
        ],
        "feedback": "Jede Kante trägt zwei zur Gradsumme bei.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-zh-cafe",
    "subject": 7,
    "kind": "case",
    "version": 1,
    "title": "Eine Mandarin-Nachricht im Café",
    "context": "Ein fiktiver Dialog am Empfang lautet: « 你好！我叫李明。我要一杯茶。谢谢！ » Eine Person stellt sich vor und bestellt ein Getränk. Die Aufgabe nutzt vereinfachte Schriftzeichen.",
    "evidence": [
      "你好 (nǐ hǎo)",
      "我叫李明 (wǒ jiào Lǐ Míng)",
      "我要一杯茶 (wǒ yào yì bēi chá)"
    ],
    "objectives": [
      "Einfache Begrüßung und Getränkebestellung verstehen."
    ],
    "questions": [
      {
        "id": "case-zh-cafe-1",
        "type": "choice",
        "prompt": "Welches Getränk wird bestellt?",
        "options": [
          "Kaffee",
          "Tee",
          "Milch"
        ],
        "answers": [
          "Tee"
        ],
        "feedback": "茶 (chá) bedeutet Tee.",
        "points": 1
      },
      {
        "id": "case-zh-cafe-2",
        "type": "choice",
        "prompt": "Welche Bedeutung hat « 我叫李明 »?",
        "options": [
          "Ich heiße Li Ming.",
          "Ich komme aus Berlin.",
          "Ich möchte bezahlen."
        ],
        "answers": [
          "Ich heiße Li Ming."
        ],
        "feedback": "我叫 + Name ist eine häufige Form der Selbstvorstellung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-zh-cafe",
    "subject": 7,
    "kind": "knowledge",
    "version": 1,
    "title": "Mandarin: Pronomen, Zahlen und Fragepartikel",
    "objectives": [
      "Grundzeichen und die Funktion der Fragepartikel 吗 erkennen."
    ],
    "questions": [
      {
        "id": "test-zh-cafe-1",
        "type": "choice",
        "prompt": "Welches Zeichen bezeichnet in « 我是学生 » die erste Person?",
        "options": [
          "是",
          "我",
          "学生"
        ],
        "answers": [
          "我"
        ],
        "feedback": "我 (wǒ) bedeutet ich.",
        "points": 1
      },
      {
        "id": "test-zh-cafe-2",
        "type": "choice",
        "prompt": "Welches Zeichen steht für die Zahl drei?",
        "options": [
          "二",
          "五",
          "三"
        ],
        "answers": [
          "三"
        ],
        "feedback": "三 (sān) bedeutet drei.",
        "points": 1
      },
      {
        "id": "test-zh-cafe-3",
        "type": "choice",
        "prompt": "Welche Funktion hat 吗 am Ende eines Aussagesatzes?",
        "options": [
          "Es kann eine Ja-Nein-Frage bilden.",
          "Es bezeichnet immer die Vergangenheit.",
          "Es macht aus jedem Nomen einen Plural."
        ],
        "answers": [
          "Es kann eine Ja-Nein-Frage bilden."
        ],
        "feedback": "吗 (ma) markiert typischerweise eine Ja-Nein-Frage.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-ja-classroom-p66",
    "subject": 8,
    "kind": "case",
    "version": 1,
    "title": "Japanische Vorstellung im Kurs",
    "context": "Eine kurze fiktive Vorstellung lautet: « はじめまして。わたしはアンナです。ドイツからきました。よろしくおねがいします。 » Die Teilnehmerin begegnet ihrer neuen Lerngruppe.",
    "evidence": [
      "わたしはアンナです。",
      "ドイツからきました。",
      "よろしくおねがいします。"
    ],
    "objectives": [
      "Selbstvorstellung und Herkunft in einem japanischen Kurztext verstehen."
    ],
    "questions": [
      {
        "id": "case-ja-classroom-p66-1",
        "type": "choice",
        "prompt": "Wie heißt die Sprecherin?",
        "options": [
          "Yuki",
          "Anna",
          "Mika"
        ],
        "answers": [
          "Anna"
        ],
        "feedback": "アンナ ist die Katakana-Schreibweise von Anna.",
        "points": 1
      },
      {
        "id": "case-ja-classroom-p66-2",
        "type": "choice",
        "prompt": "Aus welchem Land kommt sie?",
        "options": [
          "Deutschland",
          "Japan",
          "Kanada"
        ],
        "answers": [
          "Deutschland"
        ],
        "feedback": "ドイツ bedeutet Deutschland; から markiert hier die Herkunft.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-ja-classroom-p66",
    "subject": 8,
    "kind": "knowledge",
    "version": 1,
    "title": "Japanisch: Partikeln und Höflichkeitsformen",
    "objectives": [
      "Thematische Partikel, Zielmarkierung und einfache Höflichkeitsform erkennen."
    ],
    "questions": [
      {
        "id": "test-ja-classroom-p66-1",
        "type": "choice",
        "prompt": "Welche Partikel markiert in « わたしは学生です » das Thema?",
        "options": [
          "を",
          "は",
          "で"
        ],
        "answers": [
          "は"
        ],
        "feedback": "は wird als Themenpartikel wa ausgesprochen.",
        "points": 1
      },
      {
        "id": "test-ja-classroom-p66-2",
        "type": "choice",
        "prompt": "Welche Partikel markiert in « 学校へ行きます » die Richtung?",
        "options": [
          "へ",
          "が",
          "の"
        ],
        "answers": [
          "へ"
        ],
        "feedback": "へ wird als Partikel e ausgesprochen und kann die Bewegungsrichtung markieren.",
        "points": 1
      },
      {
        "id": "test-ja-classroom-p66-3",
        "type": "choice",
        "prompt": "Welche Form passt als höfliche Nichtvergangenheitsform von 食べる?",
        "options": [
          "食べた",
          "食べない",
          "食べます"
        ],
        "answers": [
          "食べます"
        ],
        "feedback": "食べます ist die höfliche bejahende Nichtvergangenheitsform.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-ar-greeting",
    "subject": 9,
    "kind": "case",
    "version": 1,
    "title": "Arabischer Empfangsdialog",
    "context": "Ein kurzer fiktiver Dialog im modernen Standardarabisch: « مرحبًا، اسمي نور. أنا من ألمانيا. شكرًا. » Eine Person begrüßt die Gesprächspartner und nennt Name und Herkunft.",
    "evidence": [
      "مرحبًا (marḥaban)",
      "اسمي نور (ismī Nūr)",
      "أنا من ألمانيا (anā min Almāniyā)"
    ],
    "objectives": [
      "Name und Herkunft aus einer einfachen arabischen Vorstellung erkennen."
    ],
    "questions": [
      {
        "id": "case-ar-greeting-1",
        "type": "choice",
        "prompt": "Welchen Namen nennt die Person?",
        "options": [
          "Nūr",
          "Salmā",
          "ʿUmar"
        ],
        "answers": [
          "Nūr"
        ],
        "feedback": "اسمي نور bedeutet mein Name ist Nūr.",
        "points": 1
      },
      {
        "id": "case-ar-greeting-2",
        "type": "choice",
        "prompt": "Aus welchem Land kommt die Person laut Dialog?",
        "options": [
          "Ägypten",
          "Deutschland",
          "Jordanien"
        ],
        "answers": [
          "Deutschland"
        ],
        "feedback": "ألمانيا bezeichnet Deutschland.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-ar-greeting",
    "subject": 9,
    "kind": "knowledge",
    "version": 1,
    "title": "Arabisch: Grundwortschatz und Präpositionen",
    "objectives": [
      "Einfache Personalpronomen, Fragewort und Herkunftspräposition erkennen."
    ],
    "questions": [
      {
        "id": "test-ar-greeting-1",
        "type": "choice",
        "prompt": "Welches Wort bedeutet « ich » im Standardarabischen?",
        "options": [
          "هو",
          "أنا",
          "نحن"
        ],
        "answers": [
          "أنا"
        ],
        "feedback": "أنا (anā) ist das Personalpronomen der ersten Person Singular.",
        "points": 1
      },
      {
        "id": "test-ar-greeting-2",
        "type": "choice",
        "prompt": "Welches Fragewort bedeutet « wo »?",
        "options": [
          "متى",
          "كيف",
          "أين"
        ],
        "answers": [
          "أين"
        ],
        "feedback": "أين (ayna) fragt nach dem Ort.",
        "points": 1
      },
      {
        "id": "test-ar-greeting-3",
        "type": "choice",
        "prompt": "Welche Präposition bezeichnet in « من ألمانيا » die Herkunft?",
        "options": [
          "من",
          "في",
          "إلى"
        ],
        "answers": [
          "من"
        ],
        "feedback": "من (min) bedeutet hier aus bzw. von.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-ru-travel",
    "subject": 10,
    "kind": "case",
    "version": 1,
    "title": "Russische Fahrgastinformation",
    "context": "Eine fiktive Mitteilung lautet: « Поезд отправляется в восемь часов. Билет стоит десять евро. Вокзал находится рядом с парком. » Ein Fahrgast möchte Zeit, Preis und Ort verstehen.",
    "evidence": [
      "Поезд отправляется в восемь часов.",
      "Билет стоит десять евро.",
      "Вокзал находится рядом с парком."
    ],
    "objectives": [
      "Zahlen und Ortsangaben aus einem russischen Kurztext erschließen."
    ],
    "questions": [
      {
        "id": "case-ru-travel-1",
        "type": "choice",
        "prompt": "Wann fährt der Zug laut Mitteilung ab?",
        "options": [
          "Um zehn Uhr",
          "Um acht Uhr",
          "Um sechs Uhr"
        ],
        "answers": [
          "Um acht Uhr"
        ],
        "feedback": "В восемь часов bedeutet um acht Uhr.",
        "points": 1
      },
      {
        "id": "case-ru-travel-2",
        "type": "choice",
        "prompt": "Wo liegt der Bahnhof laut Mitteilung?",
        "options": [
          "Neben dem Park",
          "Neben der Schule",
          "Am Flughafen"
        ],
        "answers": [
          "Neben dem Park"
        ],
        "feedback": "Рядом с парком bedeutet neben dem Park.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-ru-travel",
    "subject": 10,
    "kind": "knowledge",
    "version": 1,
    "title": "Russisch: Pronomen, Präsens und Grundwortschatz",
    "objectives": [
      "Häufige Formen der ersten Person, Verbkongruenz und Ortsfrage erkennen."
    ],
    "questions": [
      {
        "id": "test-ru-travel-1",
        "type": "choice",
        "prompt": "Welches russische Pronomen bedeutet « wir »?",
        "options": [
          "я",
          "ты",
          "мы"
        ],
        "answers": [
          "мы"
        ],
        "feedback": "Мы ist die erste Person Plural.",
        "points": 1
      },
      {
        "id": "test-ru-travel-2",
        "type": "choice",
        "prompt": "Welche Form ergänzt « Я ___ книгу » von читать?",
        "options": [
          "читаю",
          "читает",
          "читают"
        ],
        "answers": [
          "читаю"
        ],
        "feedback": "Я читаю bedeutet ich lese.",
        "points": 1
      },
      {
        "id": "test-ru-travel-3",
        "type": "choice",
        "prompt": "Welches Fragewort fragt nach dem Ort, an dem etwas ist?",
        "options": [
          "когда",
          "где",
          "почему"
        ],
        "answers": [
          "где"
        ],
        "feedback": "Где bedeutet wo; когда bedeutet wann, почему warum.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-ndvi-orchard",
    "subject": 139,
    "kind": "case",
    "version": 1,
    "title": "Spektralvergleich eines Modellfeldes",
    "objectives": [
      "NDVI berechnen",
      "Messgröße von biologischer Interpretation trennen"
    ],
    "questions": [
      {
        "id": "case-depth14-ndvi-orchard-1",
        "type": "number",
        "prompt": "Welchen NDVI besitzt Fläche A?",
        "answers": [
          "0.5"
        ],
        "feedback": "(0,6 − 0,2)/(0,6 + 0,2) = 0,5.",
        "points": 1
      },
      {
        "id": "case-depth14-ndvi-orchard-2",
        "type": "choice",
        "prompt": "Was folgt aus den beiden Reflexionswerten von Fläche B?",
        "options": [
          "Ihr NDVI ist null.",
          "Sie besitzt zwingend keine Pflanzen.",
          "Ihre Biomasse ist genau null."
        ],
        "answers": [
          "Ihr NDVI ist null."
        ],
        "feedback": "Zähler null, Nenner positiv; eine ökologische Diagnose benötigt weitere Informationen.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Zwei fiktive Flächen werden bei gleichem Beleuchtungsmodell verglichen. Die Messwerte sind normierte Oberflächenreflexionen, nicht direkt gemessene Pflanzenmassen.",
    "evidence": [
      "Fläche A: Rot 0,2; nahes Infrarot 0,6.",
      "Fläche B: Rot 0,3; nahes Infrarot 0,3."
    ]
  },
  {
    "id": "test-depth14-ndvi-orchard",
    "subject": 139,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: NDVI berechnen und Messgröße von biologischer Interpretation trennen",
    "objectives": [
      "NDVI berechnen",
      "Messgröße von biologischer Interpretation trennen"
    ],
    "questions": [
      {
        "id": "test-depth14-ndvi-orchard-1",
        "type": "number",
        "prompt": "NDVI bei Rot 0,1 und nahem Infrarot 0,9?",
        "answers": [
          "0.8"
        ],
        "feedback": "(0,9 − 0,1)/(0,9 + 0,1) = 0,8.",
        "points": 1
      },
      {
        "id": "test-depth14-ndvi-orchard-2",
        "type": "choice",
        "prompt": "Welche beiden Spektralbereiche werden beim üblichen NDVI kombiniert?",
        "options": [
          "Blau und thermisches Infrarot",
          "Mikrowellen und Ultraviolett",
          "Rot und nahes Infrarot"
        ],
        "answers": [
          "Rot und nahes Infrarot"
        ],
        "feedback": "Der normierte Differenzindex nutzt rote und nahinfrarote Reflexion.",
        "points": 1
      },
      {
        "id": "test-depth14-ndvi-orchard-3",
        "type": "choice",
        "prompt": "Was begrenzt einen Vergleich von NDVI-Bildern unterschiedlicher Aufnahmetage?",
        "options": [
          "Jede Vegetation reflektiert exakt dieselbe Menge.",
          "Atmosphäre, Beleuchtung und Sensorbedingungen können sich unterscheiden.",
          "Der Index besitzt grundsätzlich nur zwei mögliche Werte."
        ],
        "answers": [
          "Atmosphäre, Beleuchtung und Sensorbedingungen können sich unterscheiden."
        ],
        "feedback": "Vergleichbarkeit setzt geeignete Korrekturen und Kontextinformationen voraus.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-pulse-window",
    "subject": 140,
    "kind": "case",
    "version": 1,
    "title": "Das gefilterte Messprotokoll",
    "objectives": [
      "Gleitendes Mittel anwenden",
      "Filterverzögerung und Grenzen erklären"
    ],
    "questions": [
      {
        "id": "case-depth14-pulse-window-1",
        "type": "number",
        "prompt": "Welcher Mittelwert gehört zum dritten Messwert der Sensorfolge?",
        "answers": [
          "4"
        ],
        "feedback": "(2+2+8)/3=4.",
        "points": 1
      },
      {
        "id": "case-depth14-pulse-window-2",
        "type": "choice",
        "prompt": "Was passiert bei diesem Dreierfenster mit der kurzen Spitze?",
        "options": [
          "Sie beeinflusst drei aufeinanderfolgende vollständige Fenster.",
          "Sie verschwindet ohne jede Änderung aller Ausgaben.",
          "Sie wird auf den neunfachen Wert verstärkt."
        ],
        "answers": [
          "Sie beeinflusst drei aufeinanderfolgende vollständige Fenster."
        ],
        "feedback": "Die Spitze ist in den Fenstern 1–3, 2–4 und 3–5 enthalten.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein fiktiver Sensor liefert sechs diskrete Werte. Ein nachlaufender gleitender Mittelwert soll einzelne kurze Spitzen abmildern, ohne eine nicht definierte Randbehandlung anzunehmen.",
    "evidence": [
      "Messfolge: 2, 2, 8, 2, 2, 2.",
      "Fensterbreite: drei aufeinanderfolgende Werte, beginnend beim dritten Messwert."
    ]
  },
  {
    "id": "test-depth14-pulse-window",
    "subject": 140,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Gleitendes Mittel anwenden und Filterverzögerung und Grenzen erklären",
    "objectives": [
      "Gleitendes Mittel anwenden",
      "Filterverzögerung und Grenzen erklären"
    ],
    "questions": [
      {
        "id": "test-depth14-pulse-window-1",
        "type": "number",
        "prompt": "Welchen Dreiermittelwert ergeben 3, 6 und 12?",
        "answers": [
          "7"
        ],
        "feedback": "Die Summe 21 geteilt durch drei ergibt sieben.",
        "points": 1
      },
      {
        "id": "test-depth14-pulse-window-2",
        "type": "choice",
        "prompt": "Warum sind die ersten zwei Ausgabewerte eines nachlaufenden Dreierfensters ohne Randregel nicht definiert?",
        "options": [
          "Alle Eingangswerte sind automatisch null.",
          "Die Abtastfrequenz ist stets unendlich.",
          "Es fehlen frühere Stichproben."
        ],
        "answers": [
          "Es fehlen frühere Stichproben."
        ],
        "feedback": "Ein vollständiges Fenster benötigt drei Werte.",
        "points": 1
      },
      {
        "id": "test-depth14-pulse-window-3",
        "type": "choice",
        "prompt": "Welcher Nachteil kann bei stärkerer Glättung auftreten?",
        "options": [
          "Die zeitliche Auflösung steigt zwangsläufig.",
          "Kurze echte Änderungen werden abgeschwächt.",
          "Alle Messfehler werden exakt erkannt."
        ],
        "answers": [
          "Kurze echte Änderungen werden abgeschwächt."
        ],
        "feedback": "Glättung kann wichtige zeitliche Details verdecken.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-curve-editor",
    "subject": 144,
    "kind": "case",
    "version": 1,
    "title": "Die Kurve für das Museumslogo",
    "objectives": [
      "Endpunkte und Kontrollpunkte unterscheiden",
      "Endtangenten erklären"
    ],
    "questions": [
      {
        "id": "case-depth14-curve-editor-1",
        "type": "choice",
        "prompt": "Welcher innere Kontrollpunkt bestimmt zusammen mit P0 die Starttangente?",
        "options": [
          "P1",
          "P2",
          "P3"
        ],
        "answers": [
          "P1"
        ],
        "feedback": "Die Ableitung bei t=0 ist 3(P1−P0).",
        "points": 1
      },
      {
        "id": "case-depth14-curve-editor-2",
        "type": "choice",
        "prompt": "Muss die kubische Kurve bei diesem Modell durch P1 und P2 verlaufen?",
        "options": [
          "Ja, immer durch beide.",
          "Nur P2 ist zwingend ein Kurvenpunkt.",
          "Nein, im Allgemeinen nicht."
        ],
        "answers": [
          "Nein, im Allgemeinen nicht."
        ],
        "feedback": "Die inneren Kontrollpunkte steuern die Form; sie sind normalerweise keine Interpolationspunkte.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein Gestaltungsteam verwendet eine kubische Bézier-Kurve mit vier Kontrollpunkten. Es möchte die Austrittsrichtung am Anfang ändern, ohne die beiden Endpunkte zu verschieben.",
    "evidence": [
      "P0=(0,0), P1=(1,2), P2=(3,2), P3=(4,0).",
      "Die Endpunkte sollen P0 und P3 bleiben."
    ]
  },
  {
    "id": "test-depth14-curve-editor",
    "subject": 144,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Endpunkte und Kontrollpunkte unterscheiden und Endtangenten erklären",
    "objectives": [
      "Endpunkte und Kontrollpunkte unterscheiden",
      "Endtangenten erklären"
    ],
    "questions": [
      {
        "id": "test-depth14-curve-editor-1",
        "type": "number",
        "prompt": "Wie viele Kontrollpunkte besitzt eine kubische Bézier-Kurve?",
        "answers": [
          "4"
        ],
        "feedback": "Der Grad drei benötigt vier Kontrollpunkte.",
        "points": 1
      },
      {
        "id": "test-depth14-curve-editor-2",
        "type": "choice",
        "prompt": "Welche Kombination ergibt den Endpunkt bei Parameter t=1?",
        "options": [
          "Mittelwert aller Kontrollpunkte",
          "P3",
          "P0"
        ],
        "answers": [
          "P3"
        ],
        "feedback": "Am rechten Parameterende bleibt nur das Gewicht von P3.",
        "points": 1
      },
      {
        "id": "test-depth14-curve-editor-3",
        "type": "choice",
        "prompt": "Wo liegt die gesamte Bézier-Kurve für t zwischen null und eins?",
        "options": [
          "In der konvexen Hülle ihrer Kontrollpunkte.",
          "Immer auf einer Geraden zwischen P0 und P3.",
          "Zwingend außerhalb des Kontrollpolygons."
        ],
        "answers": [
          "In der konvexen Hülle ihrer Kontrollpunkte."
        ],
        "feedback": "Die Bernstein-Gewichte sind nichtnegativ und summieren sich zu eins.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-project-room",
    "subject": 166,
    "kind": "case",
    "version": 1,
    "title": "Die parallele Ausstellungsvorbereitung",
    "objectives": [
      "Abhängigkeiten erkennen",
      "Kritischen Pfad und Puffer bestimmen"
    ],
    "questions": [
      {
        "id": "case-depth14-project-room-1",
        "type": "number",
        "prompt": "Wie viele Tage beträgt die früheste Projektdauer im Ausstellungsmodell?",
        "answers": [
          "8"
        ],
        "feedback": "Maximal 6 Tage Vorarbeit plus 2 Tage Abnahme.",
        "points": 1
      },
      {
        "id": "case-depth14-project-room-2",
        "type": "number",
        "prompt": "Wie viele Tage Puffer besitzt der Plakatpfad im Modell?",
        "answers": [
          "2"
        ],
        "feedback": "Die Plakate dauern zwei Tage weniger als die parallele Beschriftung.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein fiktiver Verein plant eine Ausstellung. Plakate und Raumbeschriftung können gleichzeitig erstellt werden; die abschließende Abnahme benötigt beide Ergebnisse.",
    "evidence": [
      "Plakate: 4 Tage; Raumbeschriftung: 6 Tage.",
      "Abnahme: 2 Tage nach Abschluss beider Vorarbeiten."
    ]
  },
  {
    "id": "test-depth14-project-room",
    "subject": 166,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Abhängigkeiten erkennen und Kritischen Pfad und Puffer bestimmen",
    "objectives": [
      "Abhängigkeiten erkennen",
      "Kritischen Pfad und Puffer bestimmen"
    ],
    "questions": [
      {
        "id": "test-depth14-project-room-1",
        "type": "choice",
        "prompt": "Was beschreibt der kritische Pfad bei festgelegten Abhängigkeiten?",
        "options": [
          "Die größte Zahl gleichzeitig aktiver Personen.",
          "Den Pfad mit den billigsten Aufgaben.",
          "Den längsten zeitlich abhängigen Vorgangspfad."
        ],
        "answers": [
          "Den längsten zeitlich abhängigen Vorgangspfad."
        ],
        "feedback": "Er bestimmt unter den Modellannahmen die früheste Fertigstellung.",
        "points": 1
      },
      {
        "id": "test-depth14-project-room-2",
        "type": "choice",
        "prompt": "Welche Eigenschaft macht ein Abnahmekriterium prüfbar?",
        "options": [
          "Eine beliebige nachträgliche Änderung der Zieldefinition.",
          "Beobachtbare Bedingung und klarer erwarteter Zustand.",
          "Möglichst viele unbestimmte Qualitätsadjektive."
        ],
        "answers": [
          "Beobachtbare Bedingung und klarer erwarteter Zustand."
        ],
        "feedback": "Prüfbare Kriterien ermöglichen nachvollziehbare Abnahmeentscheidungen.",
        "points": 1
      },
      {
        "id": "test-depth14-project-room-3",
        "type": "choice",
        "prompt": "Was ist bei einem neuen Projektumfang unmittelbar zu untersuchen?",
        "options": [
          "Auswirkungen auf Termine, Ressourcen und abhängige Aufgaben.",
          "Nur die Dateinamen der Dokumente.",
          "Ob alle bisherigen Tests gelöscht werden können."
        ],
        "answers": [
          "Auswirkungen auf Termine, Ressourcen und abhängige Aufgaben."
        ],
        "feedback": "Änderungsmanagement prüft Folgen, bevor ein Umfang angepasst wird.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-compact-exhibit",
    "subject": 176,
    "kind": "case",
    "version": 1,
    "title": "Der mathematische Intervallvergleich",
    "objectives": [
      "Offenheit und Kompaktheit unterscheiden",
      "Heine-Borel korrekt anwenden"
    ],
    "questions": [
      {
        "id": "case-depth14-compact-exhibit-1",
        "type": "choice",
        "prompt": "Welche der beiden Mengen A und B ist kompakt?",
        "options": [
          "Nur B",
          "Beide Mengen",
          "Nur A"
        ],
        "answers": [
          "Nur A"
        ],
        "feedback": "A ist abgeschlossen und beschränkt, B ist nicht abgeschlossen in R.",
        "points": 1
      },
      {
        "id": "case-depth14-compact-exhibit-2",
        "type": "choice",
        "prompt": "Warum bilden die Mengen (1/n,1), n≥2, keine endliche Überdeckung von B?",
        "options": [
          "B enthält den Randpunkt 0.",
          "Jede endliche Auswahl lässt hinreichend kleine positive Zahlen frei.",
          "Die einzelnen Intervalle sind alle leer."
        ],
        "answers": [
          "Jede endliche Auswahl lässt hinreichend kleine positive Zahlen frei."
        ],
        "feedback": "Die kleinste linke Grenze der ausgewählten Intervalle bleibt positiv.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Eine mathematische Ausstellung zeigt zwei Teilmengen der reellen Zahlengeraden. Besucher sollen unterscheiden, welche topologischen Eigenschaften aus den eingezeichneten Endpunkten folgen.",
    "evidence": [
      "A=[0,1], B=(0,1); übliche Topologie der reellen Zahlen.",
      "Betrachtet werden die Mengen jeweils mit ihrer Teilraumtopologie."
    ]
  },
  {
    "id": "test-depth14-compact-exhibit",
    "subject": 176,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Offenheit und Kompaktheit unterscheiden und Heine-Borel korrekt anwenden",
    "objectives": [
      "Offenheit und Kompaktheit unterscheiden",
      "Heine-Borel korrekt anwenden"
    ],
    "questions": [
      {
        "id": "test-depth14-compact-exhibit-1",
        "type": "choice",
        "prompt": "Was fordert die Überdeckungsdefinition eines kompakten Raums?",
        "options": [
          "Jede offene Überdeckung besitzt eine endliche Teilüberdeckung.",
          "Jede offene Menge enthält endlich viele Punkte.",
          "Jede Teilmenge ist automatisch offen."
        ],
        "answers": [
          "Jede offene Überdeckung besitzt eine endliche Teilüberdeckung."
        ],
        "feedback": "Kompaktheit betrifft die Auswahl endlich vieler Mengen aus einer Überdeckung.",
        "points": 1
      },
      {
        "id": "test-depth14-compact-exhibit-2",
        "type": "choice",
        "prompt": "Welche Eigenschaft besitzt das stetige Bild eines kompakten Raums?",
        "options": [
          "Es ist immer unendlich.",
          "Es ist in jedem Zielraum offen.",
          "Es ist kompakt."
        ],
        "answers": [
          "Es ist kompakt."
        ],
        "feedback": "Stetigkeit erhält Kompaktheit.",
        "points": 1
      },
      {
        "id": "test-depth14-compact-exhibit-3",
        "type": "choice",
        "prompt": "Warum darf Heine-Borel nicht blind auf beliebige topologische Räume übertragen werden?",
        "options": [
          "Der Begriff Beschränktheit ist in jeder Topologie automatisch definiert.",
          "Seine klassische Charakterisierung gilt für Teilmengen euklidischer Räume.",
          "Alle topologischen Räume sind identisch."
        ],
        "answers": [
          "Seine klassische Charakterisierung gilt für Teilmengen euklidischer Räume."
        ],
        "feedback": "Zusätzliche Struktur und Voraussetzungen sind notwendig.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-message-groups",
    "subject": 178,
    "kind": "case",
    "version": 1,
    "title": "Die Gruppenkennung",
    "objectives": [
      "Shannon-Entropie berechnen",
      "Bedingte Unsicherheit interpretieren"
    ],
    "questions": [
      {
        "id": "case-depth14-message-groups-1",
        "type": "number",
        "prompt": "Wie viele Bit Unsicherheit bestehen vor Empfang der Gruppenkennung?",
        "answers": [
          "3"
        ],
        "feedback": "log₂(8)=3.",
        "points": 1
      },
      {
        "id": "case-depth14-message-groups-2",
        "type": "number",
        "prompt": "Wie viele Bit bleiben nach eindeutiger Gruppenkennung über die Nachricht übrig?",
        "answers": [
          "2"
        ],
        "feedback": "Innerhalb der Gruppe gibt es vier gleich wahrscheinliche Möglichkeiten: log₂(4)=2.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein fiktiver Sender wählt mit gleicher Wahrscheinlichkeit eine von acht Nachrichten. Eine Kennung verrät sicher, in welcher von zwei gleich großen Gruppen die Nachricht liegt, aber nicht die Nachricht selbst.",
    "evidence": [
      "8 gleich wahrscheinliche Nachrichten.",
      "Zwei disjunkte Gruppen mit je vier Nachrichten."
    ]
  },
  {
    "id": "test-depth14-message-groups",
    "subject": 178,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Shannon-Entropie berechnen und Bedingte Unsicherheit interpretieren",
    "objectives": [
      "Shannon-Entropie berechnen",
      "Bedingte Unsicherheit interpretieren"
    ],
    "questions": [
      {
        "id": "test-depth14-message-groups-1",
        "type": "number",
        "prompt": "Wie viele Bit Entropie haben 16 gleich wahrscheinliche Ausgänge?",
        "answers": [
          "4"
        ],
        "feedback": "log₂(16)=4.",
        "points": 1
      },
      {
        "id": "test-depth14-message-groups-2",
        "type": "choice",
        "prompt": "Welche Beziehung gilt für eine unabhängige Beobachtung Y?",
        "options": [
          "H(X|Y)=H(X).",
          "H(X|Y) ist immer null.",
          "H(X|Y) ist immer doppelt so groß wie H(X)."
        ],
        "answers": [
          "H(X|Y)=H(X)."
        ],
        "feedback": "Unabhängige Beobachtungen ändern die Verteilung von X nicht.",
        "points": 1
      },
      {
        "id": "test-depth14-message-groups-3",
        "type": "choice",
        "prompt": "Welche Größe beschreibt die durchschnittliche Verringerung der Unsicherheit über X durch Y?",
        "options": [
          "Die Einheit Hertz",
          "Die Stichprobengröße allein",
          "Gegenseitige Information I(X;Y)"
        ],
        "answers": [
          "Gegenseitige Information I(X;Y)"
        ],
        "feedback": "I(X;Y)=H(X)−H(X|Y).",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-two-state-stationary",
    "subject": 180,
    "kind": "case",
    "version": 1,
    "title": "Das Ausleihzustandsmodell",
    "objectives": [
      "Übergangswahrscheinlichkeiten lesen",
      "Stationären Fluss und Verteilung unterscheiden"
    ],
    "questions": [
      {
        "id": "case-depth14-two-state-stationary-1",
        "type": "number",
        "prompt": "Welcher Anteil befindet sich in A, wenn die Verteilung stationär ist?",
        "answers": [
          "0.6"
        ],
        "feedback": "0,2p=0,3(1−p) ergibt p=0,6.",
        "points": 1
      },
      {
        "id": "case-depth14-two-state-stationary-2",
        "type": "number",
        "prompt": "Wie groß ist bei dieser stationären Verteilung der Fluss von B nach A je Schritt?",
        "answers": [
          "0.12"
        ],
        "feedback": "Der Anteil B beträgt 0,4; multipliziert mit 0,3 ergibt sich 0,12.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Eine vereinfachte Markov-Kette beschreibt zwei Zustände eines fiktiven Leihobjekts: verfügbar und ausgeliehen. Pro Zeitschritt sind die angegebenen Übergangswahrscheinlichkeiten konstant.",
    "evidence": [
      "A→B: 0,2; A→A: 0,8.",
      "B→A: 0,3; B→B: 0,7."
    ]
  },
  {
    "id": "test-depth14-two-state-stationary",
    "subject": 180,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Übergangswahrscheinlichkeiten lesen und Stationären Fluss und Verteilung unterscheiden",
    "objectives": [
      "Übergangswahrscheinlichkeiten lesen",
      "Stationären Fluss und Verteilung unterscheiden"
    ],
    "questions": [
      {
        "id": "test-depth14-two-state-stationary-1",
        "type": "choice",
        "prompt": "Was bedeutet die Markov-Eigenschaft im Zustandsmodell?",
        "options": [
          "Alle Zustände besitzen zwangsläufig dieselbe Wahrscheinlichkeit.",
          "Die bedingte Verteilung des nächsten Zustands hängt bei gegebenem aktuellem Zustand nicht zusätzlich von der früheren Zustandsfolge ab.",
          "Der nächste Zustand bleibt immer gleich."
        ],
        "answers": [
          "Die bedingte Verteilung des nächsten Zustands hängt bei gegebenem aktuellem Zustand nicht zusätzlich von der früheren Zustandsfolge ab."
        ],
        "feedback": "Der aktuelle Zustand enthält die relevante Information für den nächsten Übergang im Modell.",
        "points": 1
      },
      {
        "id": "test-depth14-two-state-stationary-2",
        "type": "choice",
        "prompt": "Was bedeutet eine stationäre Verteilung?",
        "options": [
          "Sie bleibt durch Anwendung der Übergangsmatrix unverändert.",
          "Jedes einzelne Objekt bleibt dauerhaft im selben Zustand.",
          "Alle Übergänge sind ausgeschlossen."
        ],
        "answers": [
          "Sie bleibt durch Anwendung der Übergangsmatrix unverändert."
        ],
        "feedback": "Stationäre Anteile können trotz individueller Wechsel bestehen.",
        "points": 1
      },
      {
        "id": "test-depth14-two-state-stationary-3",
        "type": "number",
        "prompt": "Wie groß ist die Wahrscheinlichkeit A→B→A bei Übergängen 0,2 und 0,3?",
        "answers": [
          "0.06"
        ],
        "feedback": "Die Pfadwahrscheinlichkeit ergibt sich als Produkt 0,2·0,3.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-habitat-sizes",
    "subject": 185,
    "kind": "case",
    "version": 1,
    "title": "Vergleich fiktiver Schutzflächen",
    "objectives": [
      "Arten-Areal-Modell anwenden",
      "Modellannahmen und Grenzen unterscheiden"
    ],
    "questions": [
      {
        "id": "case-depth14-habitat-sizes-1",
        "type": "number",
        "prompt": "Welche Artenzahl ergibt das Modell für A1=4?",
        "answers": [
          "16"
        ],
        "feedback": "8·√4=16.",
        "points": 1
      },
      {
        "id": "case-depth14-habitat-sizes-2",
        "type": "number",
        "prompt": "Welche Artenzahl ergibt das Modell für A2=9?",
        "answers": [
          "24"
        ],
        "feedback": "8·√9=24.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein Modell verwendet S=8·√A als Arten-Areal-Beziehung für zwei hypothetische Flächen. Das Modell dient nur zur Illustration, nicht zur Planung realer Schutzgebiete.",
    "evidence": [
      "Fläche A1=4 Flächeneinheiten.",
      "Fläche A2=9 Flächeneinheiten."
    ]
  },
  {
    "id": "test-depth14-habitat-sizes",
    "subject": 185,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Arten-Areal-Modell anwenden und Modellannahmen und Grenzen unterscheiden",
    "objectives": [
      "Arten-Areal-Modell anwenden",
      "Modellannahmen und Grenzen unterscheiden"
    ],
    "questions": [
      {
        "id": "test-depth14-habitat-sizes-1",
        "type": "choice",
        "prompt": "Was kennzeichnet ein Arten-Areal-Modell mit Exponent z=0,5?",
        "options": [
          "Die Artenzahl fällt immer mit zunehmender Fläche.",
          "Die Artenzahl wächst bei jeder Vergrößerung um denselben absoluten Betrag.",
          "Die Artenzahl wächst unterproportional mit der Fläche."
        ],
        "answers": [
          "Die Artenzahl wächst unterproportional mit der Fläche."
        ],
        "feedback": "Eine Vervierfachung der Fläche verdoppelt bei z=0,5 den Modellwert.",
        "points": 1
      },
      {
        "id": "test-depth14-habitat-sizes-2",
        "type": "choice",
        "prompt": "Warum können gleich große Lebensräume verschiedene Artenzahlen besitzen?",
        "options": [
          "Eine gleiche Fläche garantiert dieselben Arten.",
          "Lebensraumqualität, Isolation und Geschichte unterscheiden sich.",
          "Fläche bestimmt sämtliche Artenzahlen exakt."
        ],
        "answers": [
          "Lebensraumqualität, Isolation und Geschichte unterscheiden sich."
        ],
        "feedback": "Fläche allein erklärt nicht alle ökologischen Einflussgrößen.",
        "points": 1
      },
      {
        "id": "test-depth14-habitat-sizes-3",
        "type": "choice",
        "prompt": "Welche Aussage ist für die Auswertung einer modellierten Artenzahl angemessen?",
        "options": [
          "Modellschätzung und beobachtete Artenzahl getrennt kennzeichnen.",
          "Jeden berechneten Wert als reale Messung ausgeben.",
          "Modellannahmen aus der Dokumentation entfernen."
        ],
        "answers": [
          "Modellschätzung und beobachtete Artenzahl getrennt kennzeichnen."
        ],
        "feedback": "Modelle sind abstrahierte Beschreibungen und benötigen empirische Prüfung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-transcript-archive",
    "subject": 187,
    "kind": "case",
    "version": 1,
    "title": "Zwei Transkripte eines Modellgens",
    "objectives": [
      "Transkriptverarbeitung erklären",
      "RNA- und Proteinvarianten unterscheiden"
    ],
    "questions": [
      {
        "id": "case-depth14-transcript-archive-1",
        "type": "choice",
        "prompt": "Welche Verarbeitung erklärt die beiden reifen RNA-Varianten im Modell?",
        "options": [
          "Chromosomenverdopplung",
          "Austausch der gesamten DNA",
          "Alternatives Spleißen"
        ],
        "answers": [
          "Alternatives Spleißen"
        ],
        "feedback": "Unterschiedliche Exonwahl erzeugt verschiedene RNA-Produkte.",
        "points": 1
      },
      {
        "id": "case-depth14-transcript-archive-2",
        "type": "choice",
        "prompt": "Was folgt ohne weitere Information aus dem Fehlen von Exon B für die Proteinsequenz?",
        "options": [
          "Es existiert sicher kein Protein.",
          "Eine Veränderung ist möglich, aber nicht zwingend.",
          "Die Proteinsequenz muss doppelt so lang sein."
        ],
        "answers": [
          "Eine Veränderung ist möglich, aber nicht zwingend."
        ],
        "feedback": "Nicht alle RNA-Abschnitte werden translatiert; die Konsequenz hängt vom betroffenen Abschnitt ab.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein vereinfachtes Vorläufertranskript enthält drei Exons und zwei Introns. Bei zwei beobachteten reifen RNA-Varianten ist einmal der mittlere Exonabschnitt enthalten und einmal nicht.",
    "evidence": [
      "Vorläufer: A–Intron 1–B–Intron 2–C.",
      "Reife Varianten: A–B–C und A–C."
    ]
  },
  {
    "id": "test-depth14-transcript-archive",
    "subject": 187,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Transkriptverarbeitung erklären und RNA- und Proteinvarianten unterscheiden",
    "objectives": [
      "Transkriptverarbeitung erklären",
      "RNA- und Proteinvarianten unterscheiden"
    ],
    "questions": [
      {
        "id": "test-depth14-transcript-archive-1",
        "type": "choice",
        "prompt": "Welche RNA-Abschnitte werden beim beschriebenen gewöhnlichen Spleißen entfernt?",
        "options": [
          "Introns",
          "Sämtliche Exons",
          "Alle Nukleotide der reifen RNA"
        ],
        "answers": [
          "Introns"
        ],
        "feedback": "Introns werden entfernt und ausgewählte Exons verbunden.",
        "points": 1
      },
      {
        "id": "test-depth14-transcript-archive-2",
        "type": "choice",
        "prompt": "Welcher Vorgang erzeugt eine RNA anhand einer DNA-Vorlage?",
        "options": [
          "Translation",
          "Diffusion",
          "Transkription"
        ],
        "answers": [
          "Transkription"
        ],
        "feedback": "Die Transkription synthetisiert RNA anhand einer DNA-Vorlage.",
        "points": 1
      },
      {
        "id": "test-depth14-transcript-archive-3",
        "type": "choice",
        "prompt": "Welche Aufgabe erfüllt eine tRNA bei der Translation?",
        "options": [
          "Sie bestimmt die Zahl der Chromosomen.",
          "Sie vermittelt zwischen Codon und passender Aminosäure.",
          "Sie ersetzt das gesamte Ribosom."
        ],
        "answers": [
          "Sie vermittelt zwischen Codon und passender Aminosäure."
        ],
        "feedback": "Die passende tRNA trägt eine Aminosäure und erkennt über ihr Anticodon ein Codon.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-membrane-balance",
    "subject": 190,
    "kind": "case",
    "version": 1,
    "title": "Der Membranvergleich",
    "objectives": [
      "Passiven Nettotransport erklären",
      "Gleichgewicht von Bewegung unterscheiden"
    ],
    "questions": [
      {
        "id": "case-depth14-membrane-balance-1",
        "type": "choice",
        "prompt": "In welche Richtung erfolgt anfangs der passive Nettotransport des neutralen Stoffs?",
        "options": [
          "Von links nach rechts",
          "Von rechts nach links",
          "Es findet zwingend kein Transport statt"
        ],
        "answers": [
          "Von links nach rechts"
        ],
        "feedback": "Der Konzentrationsgradient begünstigt in diesem vereinfachten Modell den Nettotransport zur niedrigeren Konzentration.",
        "points": 1
      },
      {
        "id": "case-depth14-membrane-balance-2",
        "type": "choice",
        "prompt": "Was kann im dynamischen Gleichgewicht trotz fehlenden Nettotransports weiterhin geschehen?",
        "options": [
          "Jedes Teilchen steht vollständig still.",
          "Die Membran muss sich auflösen.",
          "Teilchen können in beide Richtungen wechseln."
        ],
        "answers": [
          "Teilchen können in beide Richtungen wechseln."
        ],
        "feedback": "Gleich große gegenläufige Flüsse können sich im Mittel ausgleichen.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Zwei vereinfachte Kammern sind durch eine Membran getrennt. Betrachtet wird ein neutraler Stoff, der über einen geeigneten passiven Kanal transportiert werden kann; weitere treibende Kräfte sind ausgeschlossen.",
    "evidence": [
      "Konzentration links: 8 Einheiten/L; rechts: 2 Einheiten/L.",
      "Keine zusätzliche aktive Energiezufuhr für den betrachteten Transport."
    ]
  },
  {
    "id": "test-depth14-membrane-balance",
    "subject": 190,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Passiven Nettotransport erklären und Gleichgewicht von Bewegung unterscheiden",
    "objectives": [
      "Passiven Nettotransport erklären",
      "Gleichgewicht von Bewegung unterscheiden"
    ],
    "questions": [
      {
        "id": "test-depth14-membrane-balance-1",
        "type": "choice",
        "prompt": "Was unterscheidet primär aktiven Transport von einfacher Diffusion?",
        "options": [
          "Er setzt keine Transportproteine oder Energie voraus.",
          "Er koppelt Transport unmittelbar an eine Energiequelle.",
          "Er findet ausschließlich entlang eines Konzentrationsgefälles statt."
        ],
        "answers": [
          "Er koppelt Transport unmittelbar an eine Energiequelle."
        ],
        "feedback": "Primär aktive Transporter können beispielsweise chemische Energie nutzen.",
        "points": 1
      },
      {
        "id": "test-depth14-membrane-balance-2",
        "type": "choice",
        "prompt": "Was bedeutet selektive Permeabilität einer biologischen Membran?",
        "options": [
          "Unterschiedliche Stoffe passieren sie unterschiedlich gut.",
          "Jeder Stoff passiert sie mit exakt gleicher Geschwindigkeit.",
          "Kein Stoff kann jemals eine Membran passieren."
        ],
        "answers": [
          "Unterschiedliche Stoffe passieren sie unterschiedlich gut."
        ],
        "feedback": "Membranstruktur und Transportproteine beeinflussen den Durchtritt.",
        "points": 1
      },
      {
        "id": "test-depth14-membrane-balance-3",
        "type": "choice",
        "prompt": "Welche Größe muss bei Ionen zusätzlich zum Konzentrationsgradienten berücksichtigt werden?",
        "options": [
          "Die Farbe des Gefäßes",
          "Die alphabetische Reihenfolge der Ionennamen",
          "Der elektrische Potentialunterschied"
        ],
        "answers": [
          "Der elektrische Potentialunterschied"
        ],
        "feedback": "Für geladene Teilchen ist der elektrochemische Gradient relevant.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-merge-list",
    "subject": 193,
    "kind": "case",
    "version": 1,
    "title": "Die sortierte Buchnummernliste",
    "objectives": [
      "Merge-Schritt nachvollziehen",
      "Sortierinvarianten und Laufzeit unterscheiden"
    ],
    "questions": [
      {
        "id": "case-depth14-merge-list-1",
        "type": "choice",
        "prompt": "Welche Folge entsteht aus den zwei sortierten Teilfolgen?",
        "options": [
          "9, 8, 6, 5, 2, 1",
          "1, 2, 5, 6, 8, 9",
          "2, 6, 9, 1, 5, 8"
        ],
        "answers": [
          "1, 2, 5, 6, 8, 9"
        ],
        "feedback": "Beim Zusammenführen wird jeweils das kleinste nächste Element gewählt.",
        "points": 1
      },
      {
        "id": "case-depth14-merge-list-2",
        "type": "number",
        "prompt": "Welches Element wird im beschriebenen Merge-Schritt als viertes ausgegeben?",
        "answers": [
          "6"
        ],
        "feedback": "Die ersten vier Elemente sind 1, 2, 5 und 6.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein vereinfachter Bibliotheksalgorithmus soll zwei bereits sortierte Teilfolgen zusammenführen. Jeweils die kleinsten noch nicht übernommenen Elemente stehen am Anfang ihrer Folge.",
    "evidence": [
      "Linke Teilfolge: 2, 6, 9.",
      "Rechte Teilfolge: 1, 5, 8."
    ]
  },
  {
    "id": "test-depth14-merge-list",
    "subject": 193,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Merge-Schritt nachvollziehen und Sortierinvarianten und Laufzeit unterscheiden",
    "objectives": [
      "Merge-Schritt nachvollziehen",
      "Sortierinvarianten und Laufzeit unterscheiden"
    ],
    "questions": [
      {
        "id": "test-depth14-merge-list-1",
        "type": "choice",
        "prompt": "Welche Voraussetzung benötigt der einfache lineare Merge-Schritt?",
        "options": [
          "Beide Eingabefolgen sind bereits sortiert.",
          "Die Eingabefolgen besitzen dieselbe Länge.",
          "Alle Elemente sind paarweise verschieden."
        ],
        "answers": [
          "Beide Eingabefolgen sind bereits sortiert."
        ],
        "feedback": "Mit sortierten Folgen genügt die Prüfung der jeweils nächsten Elemente.",
        "points": 1
      },
      {
        "id": "test-depth14-merge-list-2",
        "type": "choice",
        "prompt": "Welche asymptotische Laufzeit hat gewöhnliches Mergesort für n Elemente?",
        "options": [
          "O(1)",
          "O(2^n)",
          "O(n log n)"
        ],
        "answers": [
          "O(n log n)"
        ],
        "feedback": "Logarithmisch viele Teilungsebenen mit linearer Zusammenführungsarbeit ergeben n log n.",
        "points": 1
      },
      {
        "id": "test-depth14-merge-list-3",
        "type": "choice",
        "prompt": "Wie bleibt Mergesort bei gleichen Schlüsseln stabil?",
        "options": [
          "Bei jeder Gleichheit wird die gesamte Folge umgedreht.",
          "Bei Gleichheit wird zuerst das frühere Element aus der linken Teilfolge übernommen.",
          "Gleiche Schlüssel werden vollständig gelöscht."
        ],
        "answers": [
          "Bei Gleichheit wird zuerst das frühere Element aus der linken Teilfolge übernommen."
        ],
        "feedback": "Stabilität erhält die relative Reihenfolge gleichwertiger Elemente.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-uncertainty-bars",
    "subject": 194,
    "kind": "case",
    "version": 1,
    "title": "Zwei Schätzungen im Vereinsbericht",
    "objectives": [
      "Punktschätzung und Unsicherheit lesen",
      "Grenzen visueller Inferenz erkennen"
    ],
    "questions": [
      {
        "id": "case-depth14-uncertainty-bars-1",
        "type": "number",
        "prompt": "Wie groß ist die Differenz der Punktschätzungen B minus A?",
        "answers": [
          "2"
        ],
        "feedback": "14−12=2; das ist eine Differenz der Schätzwerte.",
        "points": 1
      },
      {
        "id": "case-depth14-uncertainty-bars-2",
        "type": "choice",
        "prompt": "Was lässt sich allein aus der Überlappung der beiden Intervalle ableiten?",
        "options": [
          "Sie überlappen; ein konkreter Signifikanztest benötigt weitere Angaben.",
          "Die Gruppenwerte sind sicher exakt gleich.",
          "Ein Unterschied ist grundsätzlich unmöglich."
        ],
        "answers": [
          "Sie überlappen; ein konkreter Signifikanztest benötigt weitere Angaben."
        ],
        "feedback": "Für eine statistische Prüfung der Differenz sind Methode, Abhängigkeit und Standardfehler relevant.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein fiktiver Bericht zeigt zwei Punktschätzungen mit 95-%-Konfidenzintervallen. Die Grafik soll verständlich sein, ohne aus der bloßen Überlappung einen Signifikanztest abzuleiten.",
    "evidence": [
      "Gruppe A: Schätzung 12; Intervall 9–15.",
      "Gruppe B: Schätzung 14; Intervall 11–17."
    ]
  },
  {
    "id": "test-depth14-uncertainty-bars",
    "subject": 194,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Punktschätzung und Unsicherheit lesen und Grenzen visueller Inferenz erkennen",
    "objectives": [
      "Punktschätzung und Unsicherheit lesen",
      "Grenzen visueller Inferenz erkennen"
    ],
    "questions": [
      {
        "id": "test-depth14-uncertainty-bars-1",
        "type": "choice",
        "prompt": "Welche Darstellungsform unterstützt den genauen Vergleich numerischer Werte oft besonders gut?",
        "options": [
          "Ausschließlich zufällige Flächenformen",
          "Dekorative Symbole ohne Skala",
          "Positionen auf einer gemeinsamen Skala"
        ],
        "answers": [
          "Positionen auf einer gemeinsamen Skala"
        ],
        "feedback": "Positionskodierungen auf gemeinsamer Skala ermöglichen vergleichsweise präzise Vergleiche.",
        "points": 1
      },
      {
        "id": "test-depth14-uncertainty-bars-2",
        "type": "choice",
        "prompt": "Was muss bei einem Konfidenzintervall in einer Grafik erläutert werden?",
        "options": [
          "Dass die Intervallgrenzen immer absolute Gewissheiten sind.",
          "Intervallart, Konfidenzniveau und relevante Methode.",
          "Nur die gewählte Schriftfarbe."
        ],
        "answers": [
          "Intervallart, Konfidenzniveau und relevante Methode."
        ],
        "feedback": "Fehlerbalken können verschiedene statistische Bedeutungen besitzen.",
        "points": 1
      },
      {
        "id": "test-depth14-uncertainty-bars-3",
        "type": "choice",
        "prompt": "Wann kann eine abgeschnittene Balkenachse eine irreführende Wirkung haben?",
        "options": [
          "Wenn Balkenlängen dadurch relative Unterschiede übertreiben.",
          "Wenn die Achse korrekt mit null beginnt.",
          "Wenn die Legende lesbar ist."
        ],
        "answers": [
          "Wenn Balkenlängen dadurch relative Unterschiede übertreiben."
        ],
        "feedback": "Balken kodieren Werte über Länge; eine veränderte Basis beeinflusst deren visuelle Relation.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-authority-catalog",
    "subject": 203,
    "kind": "case",
    "version": 1,
    "title": "Zwei gleichnamige Autoren",
    "objectives": [
      "Normdaten zur Identifikation einsetzen",
      "Identität von Namensähnlichkeit unterscheiden"
    ],
    "questions": [
      {
        "id": "case-depth14-authority-catalog-1",
        "type": "choice",
        "prompt": "Welche Information hilft am zuverlässigsten bei der eindeutigen Zuordnung?",
        "options": [
          "Die Farbe des Buchumschlags",
          "Nur die Anzahl der Buchstaben des Namens",
          "Der dokumentierte eindeutige Normdatenidentifikator"
        ],
        "answers": [
          "Der dokumentierte eindeutige Normdatenidentifikator"
        ],
        "feedback": "Ein Identifikator verweist auf einen bestimmten Normdatensatz.",
        "points": 1
      },
      {
        "id": "case-depth14-authority-catalog-2",
        "type": "choice",
        "prompt": "Wie gehst du mit einer Publikation um, deren Zuordnung nicht ausreichend belegt ist?",
        "options": [
          "Den Normdatensatz der anderen Person löschen.",
          "Unsicherheit kennzeichnen und weitere Quellen prüfen.",
          "Sie automatisch beiden Personen eindeutig zuschreiben."
        ],
        "answers": [
          "Unsicherheit kennzeichnen und weitere Quellen prüfen."
        ],
        "feedback": "Unbelegte Zusammenführungen können Fehlzuordnungen in den gesamten Katalog übertragen.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein fiktiver Bibliothekskatalog enthält zwei Personen mit identischem Namen. Die vorhandenen Publikationen sollen eindeutig der jeweiligen Person zugeordnet werden, ohne allein nach dem Namen zu entscheiden.",
    "evidence": [
      "Person A publiziert zur Musikgeschichte; Person B zur Pflanzenökologie.",
      "Für beide existieren getrennte dokumentierte Normdatensätze."
    ]
  },
  {
    "id": "test-depth14-authority-catalog",
    "subject": 203,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Normdaten zur Identifikation einsetzen und Identität von Namensähnlichkeit unterscheiden",
    "objectives": [
      "Normdaten zur Identifikation einsetzen",
      "Identität von Namensähnlichkeit unterscheiden"
    ],
    "questions": [
      {
        "id": "test-depth14-authority-catalog-1",
        "type": "choice",
        "prompt": "Wozu dienen Normdaten in einem Bibliothekskatalog?",
        "options": [
          "Sie machen Entitäten und Namensvarianten konsistent identifizierbar.",
          "Sie ersetzen sämtliche bibliografischen Angaben.",
          "Sie garantieren, dass keine zwei Personen gleich heißen."
        ],
        "answers": [
          "Sie machen Entitäten und Namensvarianten konsistent identifizierbar."
        ],
        "feedback": "Normdaten unterstützen Verknüpfung und eindeutige Referenzierung.",
        "points": 1
      },
      {
        "id": "test-depth14-authority-catalog-2",
        "type": "choice",
        "prompt": "Warum können verschiedene Schreibweisen zu demselben Personendatensatz gehören?",
        "options": [
          "Alle verschiedenen Namen bezeichnen automatisch dieselbe Person.",
          "Ein Name ist immer eine unveränderliche eindeutige Kennung.",
          "Namen können Varianten, Transliterationen und frühere Formen besitzen."
        ],
        "answers": [
          "Namen können Varianten, Transliterationen und frühere Formen besitzen."
        ],
        "feedback": "Varianten müssen durch nachvollziehbare Informationen derselben Entität zugeordnet werden.",
        "points": 1
      },
      {
        "id": "test-depth14-authority-catalog-3",
        "type": "choice",
        "prompt": "Was ist der Unterschied zwischen einem bibliografischen Datensatz und einem Personennormdatensatz?",
        "options": [
          "Ein Normdatensatz darf nie mit Publikationen verknüpft werden.",
          "Der erste beschreibt eine Publikation, der zweite eine identifizierte Person.",
          "Beide beschreiben grundsätzlich nur Regalnummern."
        ],
        "answers": [
          "Der erste beschreibt eine Publikation, der zweite eine identifizierte Person."
        ],
        "feedback": "Unterschiedliche Entitätstypen erfüllen unterschiedliche Katalogfunktionen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-exhibit-object",
    "subject": 204,
    "kind": "case",
    "version": 1,
    "title": "Das lückenhafte Objektetikett",
    "objectives": [
      "Provenienz von Vermutung unterscheiden",
      "Unsicherheit verständlich kommunizieren"
    ],
    "questions": [
      {
        "id": "case-depth14-exhibit-object-1",
        "type": "choice",
        "prompt": "Welche Formulierung ist auf dem Etikett fachlich vertretbar?",
        "options": [
          "Seit 1920 dokumentiert; frühere Herkunft unbekannt.",
          "Die gesamte Objektgeschichte ist lückenlos belegt.",
          "Das Objekt wurde sicher 1920 hergestellt."
        ],
        "answers": [
          "Seit 1920 dokumentiert; frühere Herkunft unbekannt."
        ],
        "feedback": "Der Inventareintrag belegt einen Erwerb, nicht Herstellungsdatum oder frühere Geschichte.",
        "points": 1
      },
      {
        "id": "case-depth14-exhibit-object-2",
        "type": "choice",
        "prompt": "Welche zusätzliche Recherche könnte die Provenienzlücke gezielt verkleinern?",
        "options": [
          "Eine passende Herkunftsgeschichte erfinden.",
          "Die Lücke aus der Dokumentation entfernen.",
          "Zeitgenössische Kaufunterlagen und frühere Sammlungsinventare prüfen."
        ],
        "answers": [
          "Zeitgenössische Kaufunterlagen und frühere Sammlungsinventare prüfen."
        ],
        "feedback": "Weitere belastbare Dokumente können frühere Stationen belegen oder Unsicherheit reduzieren.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein fiktives Museum bereitet ein Etikett für eine historische Schale vor. Ein alter Inventareintrag dokumentiert einen Erwerb, enthält aber keine Angaben zur Zeit davor.",
    "evidence": [
      "Inventareintrag von 1920: Erwerb aus einer Privatsammlung.",
      "Herkunft vor 1920 und Herstellungsort nicht dokumentiert."
    ]
  },
  {
    "id": "test-depth14-exhibit-object",
    "subject": 204,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Provenienz von Vermutung unterscheiden und Unsicherheit verständlich kommunizieren",
    "objectives": [
      "Provenienz von Vermutung unterscheiden",
      "Unsicherheit verständlich kommunizieren"
    ],
    "questions": [
      {
        "id": "test-depth14-exhibit-object-1",
        "type": "choice",
        "prompt": "Was bedeutet Provenienz eines Museumsobjekts?",
        "options": [
          "Nur sein heutiger Versicherungswert.",
          "Seine dokumentierte Herkunfts- und Besitzgeschichte.",
          "Ausschließlich seine aktuelle Ausstellungsbeleuchtung."
        ],
        "answers": [
          "Seine dokumentierte Herkunfts- und Besitzgeschichte."
        ],
        "feedback": "Provenienz umfasst nachvollziehbare Stationen der Objektgeschichte.",
        "points": 1
      },
      {
        "id": "test-depth14-exhibit-object-2",
        "type": "choice",
        "prompt": "Welche Funktion erfüllt eine gute Objektbeschriftung?",
        "options": [
          "Sie verbindet beobachtbare Eigenschaften, belegte Informationen und verständlichen Kontext.",
          "Sie ersetzt die wissenschaftliche Dokumentation vollständig.",
          "Sie stellt jede Hypothese als gesicherte Tatsache dar."
        ],
        "answers": [
          "Sie verbindet beobachtbare Eigenschaften, belegte Informationen und verständlichen Kontext."
        ],
        "feedback": "Eine Beschriftung soll verständlich und zugleich evidenzbewusst sein.",
        "points": 1
      },
      {
        "id": "test-depth14-exhibit-object-3",
        "type": "choice",
        "prompt": "Warum sollten Objektbeschreibung und Interpretation unterscheidbar bleiben?",
        "options": [
          "Interpretationen sind grundsätzlich verboten.",
          "Beobachtungen benötigen keine Dokumentation.",
          "Besucher können Belege und Schlussfolgerungen nachvollziehen."
        ],
        "answers": [
          "Besucher können Belege und Schlussfolgerungen nachvollziehen."
        ],
        "feedback": "Transparenz erleichtert kritische Einordnung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-coset-cards",
    "subject": 207,
    "kind": "case",
    "version": 1,
    "title": "Die Restklassenkartei",
    "objectives": [
      "Nebenklassen bilden",
      "Lagrange-Satz anwenden"
    ],
    "questions": [
      {
        "id": "case-depth14-coset-cards-1",
        "type": "choice",
        "prompt": "Welche Elemente enthält die Nebenklasse 2+H?",
        "options": [
          "2 und 3",
          "2 und 5",
          "0 und 2"
        ],
        "answers": [
          "2 und 5"
        ],
        "feedback": "2+0=2 und 2+3=5 modulo 6.",
        "points": 1
      },
      {
        "id": "case-depth14-coset-cards-2",
        "type": "number",
        "prompt": "Wie viele Nebenklassen besitzt H in dieser Gruppe?",
        "answers": [
          "3"
        ],
        "feedback": "Die Gruppenordnung 6 geteilt durch die Untergruppenordnung 2 ergibt 3.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Eine mathematische Kartei enthält die sechs Elemente der additiven Gruppe Z modulo 6. Die Untergruppe H besteht aus den Elementen 0 und 3; die Kartei soll in linke Nebenklassen aufgeteilt werden.",
    "evidence": [
      "G={0,1,2,3,4,5} mit Addition modulo 6.",
      "H={0,3}."
    ]
  },
  {
    "id": "test-depth14-coset-cards",
    "subject": 207,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Nebenklassen bilden und Lagrange-Satz anwenden",
    "objectives": [
      "Nebenklassen bilden",
      "Lagrange-Satz anwenden"
    ],
    "questions": [
      {
        "id": "test-depth14-coset-cards-1",
        "type": "number",
        "prompt": "Wie groß ist der Index einer Untergruppe der Ordnung 5 in einer Gruppe der Ordnung 30?",
        "answers": [
          "6"
        ],
        "feedback": "30/5=6.",
        "points": 1
      },
      {
        "id": "test-depth14-coset-cards-2",
        "type": "choice",
        "prompt": "Was gilt für zwei linke Nebenklassen derselben Untergruppe?",
        "options": [
          "Sie sind gleich oder disjunkt.",
          "Sie überlappen stets teilweise.",
          "Sie enthalten zwingend das neutrale Element."
        ],
        "answers": [
          "Sie sind gleich oder disjunkt."
        ],
        "feedback": "Nebenklassen bilden eine Partition der Gruppe.",
        "points": 1
      },
      {
        "id": "test-depth14-coset-cards-3",
        "type": "choice",
        "prompt": "Welche Schlussfolgerung erlaubt der Lagrange-Satz über eine Gruppe der Ordnung 14?",
        "options": [
          "Sie besitzt zwingend eine Untergruppe jeder beliebigen Ordnung.",
          "Jede Teilmenge mit sieben Elementen ist eine Untergruppe.",
          "Sie kann keine Untergruppe der Ordnung 3 besitzen."
        ],
        "answers": [
          "Sie kann keine Untergruppe der Ordnung 3 besitzen."
        ],
        "feedback": "Die Ordnung einer Untergruppe muss die Gruppenordnung teilen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-catchment-map",
    "subject": 209,
    "kind": "case",
    "version": 1,
    "title": "Die vereinfachte Abflusskarte",
    "objectives": [
      "Wasserscheiden und Einzugsgebiete zuordnen",
      "Grenzen der Oberflächentopografie erklären"
    ],
    "questions": [
      {
        "id": "case-depth14-catchment-map-1",
        "type": "choice",
        "prompt": "Welcher Geländebereich trennt in diesem Modell die beiden oberirdischen Abflussrichtungen?",
        "options": [
          "Die tiefste Stelle eines Tals",
          "Der Höhenrücken",
          "Das Bett eines der Nebenbäche"
        ],
        "answers": [
          "Der Höhenrücken"
        ],
        "feedback": "Der Rücken bildet die topografische Wasserscheide.",
        "points": 1
      },
      {
        "id": "case-depth14-catchment-map-2",
        "type": "choice",
        "prompt": "Welche Flächen tragen zum topografischen Einzugsgebiet des Pegels in Tal A bei?",
        "options": [
          "Die zum Pegel entwässernden Teileinzugsgebiete beider Bäche.",
          "Alle Flächen im gegenüberliegenden Tal.",
          "Nur die Wasseroberfläche am Pegel."
        ],
        "answers": [
          "Die zum Pegel entwässernden Teileinzugsgebiete beider Bäche."
        ],
        "feedback": "Ein Einzugsgebiet umfasst die zum betrachteten Auslass entwässernden Landflächen.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein fiktiver Landschaftsquerschnitt zeigt zwei Täler, getrennt durch einen Höhenrücken. In einem Tal vereinigen sich zwei Bäche vor einem Pegel; unterirdische Fließwege werden nicht dargestellt.",
    "evidence": [
      "Tal A und B liegen auf unterschiedlichen Seiten des Höhenrückens.",
      "Zwei Nebenbäche im Tal A vereinigen sich vor dem Pegel."
    ]
  },
  {
    "id": "test-depth14-catchment-map",
    "subject": 209,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Wasserscheiden und Einzugsgebiete zuordnen und Grenzen der Oberflächentopografie erklären",
    "objectives": [
      "Wasserscheiden und Einzugsgebiete zuordnen",
      "Grenzen der Oberflächentopografie erklären"
    ],
    "questions": [
      {
        "id": "test-depth14-catchment-map-1",
        "type": "choice",
        "prompt": "Welche Information fehlt für die zuverlässige Abgrenzung unterirdischer Fließwege?",
        "options": [
          "Die Schriftgröße auf der Karte.",
          "Nur die Farbe der Gewässerlinien.",
          "Geologische und hydraulische Eigenschaften des Untergrunds."
        ],
        "answers": [
          "Geologische und hydraulische Eigenschaften des Untergrunds."
        ],
        "feedback": "Grundwasserbewegung kann von oberirdischer Topografie abweichen.",
        "points": 1
      },
      {
        "id": "test-depth14-catchment-map-2",
        "type": "choice",
        "prompt": "Was kann die Abflussmenge gleichermaßen großer Einzugsgebiete unterscheiden?",
        "options": [
          "Ausschließlich die Bezeichnung des Pegels.",
          "Niederschlag, Speicherung und Verdunstung.",
          "Nur die gewählte Kartensprache."
        ],
        "answers": [
          "Niederschlag, Speicherung und Verdunstung."
        ],
        "feedback": "Die Wasserbilanz hängt von mehreren hydrologischen Größen ab.",
        "points": 1
      },
      {
        "id": "test-depth14-catchment-map-3",
        "type": "choice",
        "prompt": "Was unterscheidet Abtragung von Ablagerung?",
        "options": [
          "Abtragung entfernt Material, Ablagerung lagert es an einem Ort ab.",
          "Beide Begriffe meinen grundsätzlich nur chemische Lösung.",
          "Ablagerung ist immer schneller als Abtragung."
        ],
        "answers": [
          "Abtragung entfernt Material, Ablagerung lagert es an einem Ort ab."
        ],
        "feedback": "Die Prozesse beschreiben verschiedene Phasen des Materialtransports.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-point-polygons",
    "subject": 215,
    "kind": "case",
    "version": 1,
    "title": "Die Stadtteilbibliotheken",
    "objectives": [
      "Räumliche Prädikate auswählen",
      "Mehrfachtreffer und Grenzfälle behandeln"
    ],
    "questions": [
      {
        "id": "case-depth14-point-polygons-1",
        "type": "choice",
        "prompt": "Was ist für die Zuordnung des Grenzpunkts vorab festzulegen?",
        "options": [
          "Die alphabetische Reihenfolge der Standortnamen.",
          "Die Farbe des Symbols als einziger Zuordnungsmaßstab.",
          "Ein geeignetes räumliches Prädikat und eine dokumentierte Grenzregel."
        ],
        "answers": [
          "Ein geeignetes räumliches Prädikat und eine dokumentierte Grenzregel."
        ],
        "feedback": "Unterschiedliche Prädikate behandeln Grenzlagen unterschiedlich.",
        "points": 1
      },
      {
        "id": "case-depth14-point-polygons-2",
        "type": "choice",
        "prompt": "Wie vermeidest du Doppelzählungen des Punkts in der Überlappungsfläche?",
        "options": [
          "Alle Punkte in der Stadt grundsätzlich löschen.",
          "Eine transparente eindeutige Zuordnungsregel vor der Aggregation anwenden.",
          "Den Punkt automatisch in jeder Fläche voll zählen."
        ],
        "answers": [
          "Eine transparente eindeutige Zuordnungsregel vor der Aggregation anwenden."
        ],
        "feedback": "Die Aggregation muss Mehrfachtreffer bewusst behandeln.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Eine fiktive GIS-Auswertung verbindet Bibliotheksstandorte als Punkte mit Stadtteilflächen. Ein Punkt liegt genau auf einer gemeinsamen Grenze, ein anderer liegt in einer Überlappungsfläche.",
    "evidence": [
      "Punktdaten und Polygonflächen besitzen dieselbe Koordinatenreferenz.",
      "Eine eindeutige Zuordnung ist für die geplante Gesamtzählung erforderlich."
    ]
  },
  {
    "id": "test-depth14-point-polygons",
    "subject": 215,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Räumliche Prädikate auswählen und Mehrfachtreffer und Grenzfälle behandeln",
    "objectives": [
      "Räumliche Prädikate auswählen",
      "Mehrfachtreffer und Grenzfälle behandeln"
    ],
    "questions": [
      {
        "id": "test-depth14-point-polygons-1",
        "type": "choice",
        "prompt": "Was verbindet ein Spatial Join?",
        "options": [
          "Attribute anhand einer räumlichen Beziehung zwischen Geometrien.",
          "Dateien ausschließlich anhand ihres Erstellungsdatums.",
          "Nur Datensätze mit identischer Zeilennummer."
        ],
        "answers": [
          "Attribute anhand einer räumlichen Beziehung zwischen Geometrien."
        ],
        "feedback": "Geometrische Prädikate ersetzen oder ergänzen den klassischen Tabellenschlüssel.",
        "points": 1
      },
      {
        "id": "test-depth14-point-polygons-2",
        "type": "choice",
        "prompt": "Warum müssen Koordinatenreferenzsysteme vor einer räumlichen Analyse geprüft werden?",
        "options": [
          "Alle Koordinatenwerte sind automatisch Meter.",
          "Koordinatensysteme sind ausschließlich visuelle Farben.",
          "Koordinaten benötigen eine gemeinsame räumliche Interpretation."
        ],
        "answers": [
          "Koordinaten benötigen eine gemeinsame räumliche Interpretation."
        ],
        "feedback": "Unterschiedliche Referenzsysteme können gleiche Zahlen räumlich unterschiedlich interpretieren.",
        "points": 1
      },
      {
        "id": "test-depth14-point-polygons-3",
        "type": "choice",
        "prompt": "Wie unterscheidet sich Raster- von Vektordarstellung?",
        "options": [
          "Raster kennt grundsätzlich keine räumliche Lage.",
          "Raster speichert Zellwerte, Vektor geometrische Objekte.",
          "Vektor besteht immer nur aus Tonaufnahmen."
        ],
        "answers": [
          "Raster speichert Zellwerte, Vektor geometrische Objekte."
        ],
        "feedback": "Die Repräsentationen besitzen unterschiedliche geometrische Strukturen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-cadence-phrases",
    "subject": 218,
    "kind": "case",
    "version": 1,
    "title": "Der zweiteilige musikalische Entwurf",
    "objectives": [
      "Halbschluss und Tonikaauflösung erkennen",
      "Harmonie im Phrasenkontext interpretieren"
    ],
    "questions": [
      {
        "id": "case-depth14-cadence-phrases-1",
        "type": "choice",
        "prompt": "Wie bezeichnet die klassische Harmonielehre den Abschluss der ersten Phrase auf V?",
        "options": [
          "Halbschluss",
          "Authentischer Ganzschluss auf I",
          "Zwingend eine Modulation"
        ],
        "answers": [
          "Halbschluss"
        ],
        "feedback": "Ein Halbschluss endet auf der Dominante und kann Fortsetzung erwarten lassen.",
        "points": 1
      },
      {
        "id": "case-depth14-cadence-phrases-2",
        "type": "choice",
        "prompt": "Welche Schlusswirkung ist für die zweite Phrase im beschriebenen Kontext naheliegend?",
        "options": [
          "Ein vollständiger Verlust jeder Tonart.",
          "Eine notwendige Verdopplung des Tempos.",
          "Eine stärkere tonikale Auflösung."
        ],
        "answers": [
          "Eine stärkere tonikale Auflösung."
        ],
        "feedback": "Die Dominante-Tonika-Wendung kann die Phrase auf dem tonalen Zentrum abschließen.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Eine kurze fiktive Melodie steht in C-Dur. Die erste Phrase endet auf G-Dur, die zweite auf einer G-Dur–C-Dur-Wendung. Rhythmus und melodische Gestaltung lassen beide Phrasen als Abschlüsse erkennen.",
    "evidence": [
      "Erste Phrase: Abschluss auf der Dominante V.",
      "Zweite Phrase: Schlusswendung V–I."
    ]
  },
  {
    "id": "test-depth14-cadence-phrases",
    "subject": 218,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Halbschluss und Tonikaauflösung erkennen und Harmonie im Phrasenkontext interpretieren",
    "objectives": [
      "Halbschluss und Tonikaauflösung erkennen",
      "Harmonie im Phrasenkontext interpretieren"
    ],
    "questions": [
      {
        "id": "test-depth14-cadence-phrases-1",
        "type": "choice",
        "prompt": "Welche harmonische Funktion erfüllt in C-Dur der G-Dur-Dreiklang gewöhnlich?",
        "options": [
          "Subdominante IV",
          "Dominante V",
          "Tonika I"
        ],
        "answers": [
          "Dominante V"
        ],
        "feedback": "G ist die fünfte Stufe von C-Dur.",
        "points": 1
      },
      {
        "id": "test-depth14-cadence-phrases-2",
        "type": "choice",
        "prompt": "Warum ist nicht jede V–I-Wendung automatisch ein Phrasenschluss?",
        "options": [
          "Rhythmus, Melodie und formaler Kontext beeinflussen die Schlusswirkung.",
          "Akkorde besitzen niemals eine harmonische Funktion.",
          "V und I dürfen in derselben Phrase nicht vorkommen."
        ],
        "answers": [
          "Rhythmus, Melodie und formaler Kontext beeinflussen die Schlusswirkung."
        ],
        "feedback": "Die Kadenzwirkung hängt von ihrer musikalischen Platzierung ab.",
        "points": 1
      },
      {
        "id": "test-depth14-cadence-phrases-3",
        "type": "choice",
        "prompt": "Was beschreibt eine motivische Transformation?",
        "options": [
          "Die vollständige Entfernung sämtlicher Rhythmen.",
          "Nur die Umbenennung der Tonart im Titel.",
          "Eine erkennbare Abwandlung eines musikalischen Ausgangsmotivs."
        ],
        "answers": [
          "Eine erkennbare Abwandlung eines musikalischen Ausgangsmotivs."
        ],
        "feedback": "Motive können etwa durch Sequenz, Variation oder rhythmische Veränderung weiterentwickelt werden.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-process-signals",
    "subject": 221,
    "kind": "case",
    "version": 1,
    "title": "Die fiktive Werkstattkennzahl",
    "objectives": [
      "Eingriffs- und Spezifikationsgrenzen trennen",
      "Prozessfähigkeit nicht mit Stabilität verwechseln"
    ],
    "questions": [
      {
        "id": "case-depth14-process-signals-1",
        "type": "choice",
        "prompt": "Wie ist der beobachtete Wert 12 Minuten bezüglich der angegebenen Grenzen einzuordnen?",
        "options": [
          "Innerhalb der Kundenspezifikation.",
          "Unter der oberen Eingriffsgrenze, aber außerhalb der Kundenspezifikation.",
          "Oberhalb beider Grenzen."
        ],
        "answers": [
          "Unter der oberen Eingriffsgrenze, aber außerhalb der Kundenspezifikation."
        ],
        "feedback": "12 ist kleiner als 14, überschreitet jedoch die geforderten 11 Minuten.",
        "points": 1
      },
      {
        "id": "case-depth14-process-signals-2",
        "type": "choice",
        "prompt": "Was zeigt der Fall über statistische Stabilität?",
        "options": [
          "Sie allein garantiert keine Einhaltung der Spezifikation.",
          "Sie garantiert automatisch alle Kundenanforderungen.",
          "Sie schließt jede Schwankung aus."
        ],
        "answers": [
          "Sie allein garantiert keine Einhaltung der Spezifikation."
        ],
        "feedback": "Ein stabiler Prozess kann ungünstige Lage oder Streuung besitzen.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Eine Werkstatt betrachtet eine statistisch stabile Bearbeitungsdauer. Die Prozesswerte schwanken um eine Mittellinie, während der Kunde unabhängig davon eine maximale Bearbeitungsdauer verlangt.",
    "evidence": [
      "Mittellinie 10 Minuten; obere statistische Eingriffsgrenze 14 Minuten.",
      "Kundenspezifikation: höchstens 11 Minuten; ein beobachteter Wert beträgt 12 Minuten."
    ]
  },
  {
    "id": "test-depth14-process-signals",
    "subject": 221,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Eingriffs- und Spezifikationsgrenzen trennen und Prozessfähigkeit nicht mit Stabilität verwechseln",
    "objectives": [
      "Eingriffs- und Spezifikationsgrenzen trennen",
      "Prozessfähigkeit nicht mit Stabilität verwechseln"
    ],
    "questions": [
      {
        "id": "test-depth14-process-signals-1",
        "type": "choice",
        "prompt": "Welche Reihenfolge ist bei einer Regelkarte wesentlich?",
        "options": [
          "Die alphabetische Reihenfolge der Produktnamen.",
          "Eine Sortierung aller Werte von groß nach klein.",
          "Die tatsächliche zeitliche Messreihenfolge."
        ],
        "answers": [
          "Die tatsächliche zeitliche Messreihenfolge."
        ],
        "feedback": "Zeitliche Muster gehen durch Umsortierung verloren.",
        "points": 1
      },
      {
        "id": "test-depth14-process-signals-2",
        "type": "choice",
        "prompt": "Was folgt im PDCA-Zyklus nach der Durchführung eines geplanten Verbesserungsversuchs?",
        "options": [
          "Die Maßnahme unabhängig vom Ergebnis unbegrenzt wiederholen.",
          "Ergebnisse prüfen und mit dem Ziel vergleichen.",
          "Sämtliche Daten verwerfen."
        ],
        "answers": [
          "Ergebnisse prüfen und mit dem Ziel vergleichen."
        ],
        "feedback": "Check wertet die beobachteten Ergebnisse aus; Act leitet Konsequenzen ab.",
        "points": 1
      },
      {
        "id": "test-depth14-process-signals-3",
        "type": "choice",
        "prompt": "Welchen Zweck erfüllt ein Pareto-Diagramm von Fehlerkategorien?",
        "options": [
          "Häufige Fehlerkategorien und kumulierte Anteile sichtbar machen.",
          "Für jede Kategorie eine Ursache garantieren.",
          "Alle Kategorien mit gleicher Häufigkeit darstellen."
        ],
        "answers": [
          "Häufige Fehlerkategorien und kumulierte Anteile sichtbar machen."
        ],
        "feedback": "Die Darstellung unterstützt Priorisierung, ersetzt jedoch keine Ursachenanalyse.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-language-evidence",
    "subject": 222,
    "kind": "case",
    "version": 1,
    "title": "Die differenzierte Sprachdiagnostik",
    "objectives": [
      "Reliabilität und Validität unterscheiden",
      "Bewertungskriterien gezielt verbessern"
    ],
    "questions": [
      {
        "id": "case-depth14-language-evidence-1",
        "type": "choice",
        "prompt": "Welche Schlussfolgerung ist aus der konsistenten Worterkennung allein vertretbar?",
        "options": [
          "Sie beweist sämtliche Sprachkompetenzen vollständig.",
          "Sie schließt weitere Lernziele aus.",
          "Sie stützt die Zuverlässigkeit dieser Messung, nicht automatisch jede Aussage zur Sprechfähigkeit."
        ],
        "answers": [
          "Sie stützt die Zuverlässigkeit dieser Messung, nicht automatisch jede Aussage zur Sprechfähigkeit."
        ],
        "feedback": "Reliabilität einer Messung belegt nicht automatisch die Validität weiterreichender Interpretationen.",
        "points": 1
      },
      {
        "id": "case-depth14-language-evidence-2",
        "type": "choice",
        "prompt": "Welche Maßnahme adressiert die Abweichung zwischen den mündlichen Bewertungen unmittelbar?",
        "options": [
          "Die Bewertungen ohne Prüfung zufällig verändern.",
          "Gemeinsame Kriterien und kalibrierte Beispielbewertungen.",
          "Die Gesprächsaufgaben vollständig durch Worterkennung ersetzen."
        ],
        "answers": [
          "Gemeinsame Kriterien und kalibrierte Beispielbewertungen."
        ],
        "feedback": "Nachvollziehbare Kriterien und Kalibrierung können Übereinstimmung verbessern.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Eine fiktive Sprachschule vergleicht Ergebnisse eines schriftlichen Worterkennungstests mit zwei mündlichen Gesprächsaufgaben. Beide Verfahren sollen ihrem jeweiligen Zweck entsprechend interpretiert werden.",
    "evidence": [
      "Der Worterkennungstest liefert unter vergleichbaren Bedingungen konsistente Ergebnisse.",
      "Die mündlichen Bewertungen unterscheiden sich deutlich zwischen zwei Beurteilenden."
    ]
  },
  {
    "id": "test-depth14-language-evidence",
    "subject": 222,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Reliabilität und Validität unterscheiden und Bewertungskriterien gezielt verbessern",
    "objectives": [
      "Reliabilität und Validität unterscheiden",
      "Bewertungskriterien gezielt verbessern"
    ],
    "questions": [
      {
        "id": "test-depth14-language-evidence-1",
        "type": "choice",
        "prompt": "Was beschreibt Validität in der pädagogischen Diagnostik?",
        "options": [
          "Die begründete Interpretation und Verwendung eines Testergebnisses.",
          "Die Zahl der Fragen unabhängig vom Lernziel.",
          "Die unveränderliche Gesamtfähigkeit einer Person."
        ],
        "answers": [
          "Die begründete Interpretation und Verwendung eines Testergebnisses."
        ],
        "feedback": "Validität bezieht sich auf beabsichtigte Aussagen und deren Evidenz.",
        "points": 1
      },
      {
        "id": "test-depth14-language-evidence-2",
        "type": "choice",
        "prompt": "Welche Funktion hat eine formative Lernstandsdiagnostik?",
        "options": [
          "Immer eine endgültige Abschlussnote festlegen.",
          "Lerngelegenheiten nach dem Test grundsätzlich ausschließen.",
          "Nächste Lernschritte anhand von Rückmeldung unterstützen."
        ],
        "answers": [
          "Nächste Lernschritte anhand von Rückmeldung unterstützen."
        ],
        "feedback": "Formative Verfahren dienen der weiteren Lernentwicklung.",
        "points": 1
      },
      {
        "id": "test-depth14-language-evidence-3",
        "type": "choice",
        "prompt": "Was unterscheidet kriterienorientierte von normorientierter Bewertung?",
        "options": [
          "Kriterienorientierung verzichtet grundsätzlich auf Lernziele.",
          "Erstere vergleicht mit definierten Kriterien, letztere mit einer Bezugsgruppe.",
          "Beide vergleichen ausschließlich mit Zufallswerten."
        ],
        "answers": [
          "Erstere vergleicht mit definierten Kriterien, letztere mit einer Bezugsgruppe."
        ],
        "feedback": "Der Bezugsmaßstab bestimmt die Art der Interpretation.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-phonetic-voice",
    "subject": 105,
    "kind": "case",
    "version": 1,
    "title": "Das Phonetik-Transkript",
    "context": "Ein fiktives Transkript vergleicht die deutschen Lautpaare [s] und [z] sowie [f] und [v]. In beiden Paaren bleibt der Artikulationsort gleich, die Stimmlippenschwingung unterscheidet sich.",
    "evidence": [
      "[s] und [z]: alveolar",
      "[f] und [v]: labiodental",
      "[z] und [v]: stimmhaft"
    ],
    "objectives": [
      "Stimmhaftigkeit von Artikulationsort und -art trennen."
    ],
    "questions": [
      {
        "id": "case-spec20-phonetic-voice-1",
        "type": "choice",
        "prompt": "Welcher Unterschied erklärt im Modell den Gegensatz [f]–[v]?",
        "options": [
          "Stimmhaftigkeit",
          "Silbenzahl",
          "Vokalhöhe"
        ],
        "answers": [
          "Stimmhaftigkeit"
        ],
        "feedback": "[v] ist stimmhaft, [f] stimmlos; beide sind labiodentale Frikative.",
        "points": 1
      },
      {
        "id": "case-spec20-phonetic-voice-2",
        "type": "choice",
        "prompt": "Welcher Laut gehört zur stimmhaften Gruppe?",
        "options": [
          "[s]",
          "[f]",
          "[z]"
        ],
        "answers": [
          "[z]"
        ],
        "feedback": "[z] wird mit Stimmlippenschwingung artikuliert.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-phonetic-voice",
    "subject": 105,
    "kind": "knowledge",
    "version": 1,
    "title": "Phonetik: Lautbeschreibung",
    "objectives": [
      "Artikulationsmerkmale und Silbenstruktur unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-phonetic-voice-1",
        "type": "choice",
        "prompt": "Welches Merkmal beschreibt bei einem Vokal die Lage der Zunge von vorne nach hinten?",
        "options": [
          "Zungenvorder- bzw. -hinterlage",
          "Stimmhaftigkeitswechsel",
          "Silbenkoda"
        ],
        "answers": [
          "Zungenvorder- bzw. -hinterlage"
        ],
        "feedback": "Die horizontale Zungenposition gehört zur Vokalbeschreibung.",
        "points": 1
      },
      {
        "id": "test-spec20-phonetic-voice-2",
        "type": "choice",
        "prompt": "Welcher Bestandteil bildet typischerweise den Kern der Silbe?",
        "options": [
          "Ein Satzzeichen",
          "Ein Vokal oder silbischer Konsonant",
          "Jeder Anlautkonsonant"
        ],
        "answers": [
          "Ein Vokal oder silbischer Konsonant"
        ],
        "feedback": "Der Silbenkern trägt die Silbigkeit.",
        "points": 1
      },
      {
        "id": "test-spec20-phonetic-voice-3",
        "type": "choice",
        "prompt": "Wie nennt man kontextabhängige phonetische Varianten desselben Phonems?",
        "options": [
          "Synonyme",
          "Morpheme",
          "Allophone"
        ],
        "answers": [
          "Allophone"
        ],
        "feedback": "Allophone sind Realisierungsvarianten eines Phonems.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-ocean-density",
    "subject": 108,
    "kind": "case",
    "version": 1,
    "title": "Das Schichtprofil im Modellmeer",
    "context": "Ein Modellprofil zeigt oben 1023 kg/m³ und unten 1027 kg/m³. Beide Zahlen beschreiben Dichten in einem idealisierten statischen Wasserkörper. Wind und Strömung werden zunächst ignoriert.",
    "evidence": [
      "Obere Schicht: 1023 kg/m³",
      "Untere Schicht: 1027 kg/m³",
      "Keine erzwungene Durchmischung im Modell"
    ],
    "objectives": [
      "Dichteschichtung und Auftrieb qualitativ interpretieren."
    ],
    "questions": [
      {
        "id": "case-spec20-ocean-density-1",
        "type": "number",
        "prompt": "Wie groß ist die Dichtedifferenz in kg/m³?",
        "answers": [
          "4"
        ],
        "feedback": "1027 − 1023 = 4 kg/m³.",
        "points": 1
      },
      {
        "id": "case-spec20-ocean-density-2",
        "type": "choice",
        "prompt": "Welche Aussage beschreibt dieses Dichteprofil am besten?",
        "options": [
          "Dichteres Wasser liegt unten; die Schichtung ist statisch stabil.",
          "Das obere Wasser ist dichter.",
          "Dichte spielt bei Schichtung keine Rolle."
        ],
        "answers": [
          "Dichteres Wasser liegt unten; die Schichtung ist statisch stabil."
        ],
        "feedback": "Die dichtere Schicht liegt unter der leichteren.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-ocean-density",
    "subject": 108,
    "kind": "knowledge",
    "version": 1,
    "title": "Ozeanografie: Wasserbewegung und Schichtung",
    "objectives": [
      "Dichte, Auftrieb und Wellenbewegung unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-ocean-density-1",
        "type": "choice",
        "prompt": "Was kann die Dichte von Meerwasser beeinflussen?",
        "options": [
          "Nur die Farbe des Meeres",
          "Temperatur und Salzgehalt",
          "Ausschließlich die Windrichtung"
        ],
        "answers": [
          "Temperatur und Salzgehalt"
        ],
        "feedback": "Die Dichte hängt unter anderem von Temperatur, Salzgehalt und Druck ab.",
        "points": 1
      },
      {
        "id": "test-spec20-ocean-density-2",
        "type": "choice",
        "prompt": "Was bezeichnet küstennaher Auftrieb im Ozean?",
        "options": [
          "Aufstieg von tieferem Wasser in oberflächennahe Bereiche",
          "Eine permanente Umkehr der Erdrotation",
          "Ausschließlich die Verdunstung von Oberflächenwasser"
        ],
        "answers": [
          "Aufstieg von tieferem Wasser in oberflächennahe Bereiche"
        ],
        "feedback": "Auftrieb kann kühleres und nährstoffreiches Tiefenwasser nach oben bringen.",
        "points": 1
      },
      {
        "id": "test-spec20-ocean-density-3",
        "type": "choice",
        "prompt": "Was beschreibt eine idealisierte Welle im tiefen Wasser bei kleinen Amplituden?",
        "options": [
          "Alle Teilchen wandern mit Wellengeschwindigkeit unbegrenzt vorwärts.",
          "Die Teilchen führen näherungsweise orbitale Bewegungen aus.",
          "Die Wasseroberfläche ist überall unbewegt."
        ],
        "answers": [
          "Die Teilchen führen näherungsweise orbitale Bewegungen aus."
        ],
        "feedback": "Im linearen Tiefenwassermodell bewegen sich Wasserteilchen näherungsweise auf Kreisbahnen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-ecology-energy",
    "subject": 109,
    "kind": "case",
    "version": 1,
    "title": "Die Modell-Nahrungskette",
    "context": "Ein vereinfachtes Ökosystemmodell nimmt an, dass Produzenten 800 Energieeinheiten bereitstellen und im Mittel 10 % auf die jeweils nächste trophische Ebene übertragen werden. Der Prozentsatz ist eine Annahme, kein Naturgesetz.",
    "evidence": [
      "Produzenten: 800 Einheiten",
      "Übertragungsanteil im Modell: 10 %",
      "Zwei Übergänge bis zum Sekundärkonsumenten"
    ],
    "objectives": [
      "Energieübertragung und Grenzen eines vereinfachten trophischen Modells erklären."
    ],
    "questions": [
      {
        "id": "case-spec20-ecology-energy-1",
        "type": "number",
        "prompt": "Wie viele Energieeinheiten erreichen im Modell die Primärkonsumenten?",
        "answers": [
          "80"
        ],
        "feedback": "800 · 0,1 = 80.",
        "points": 1
      },
      {
        "id": "case-spec20-ecology-energy-2",
        "type": "number",
        "prompt": "Wie viele Einheiten erreichen bei erneut 10 % Übertragung die Sekundärkonsumenten?",
        "answers": [
          "8"
        ],
        "feedback": "80 · 0,1 = 8.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-ecology-energy",
    "subject": 109,
    "kind": "knowledge",
    "version": 1,
    "title": "Ökologie: Nische und Populationswachstum",
    "objectives": [
      "Habitat, Nische und Tragfähigkeit unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-ecology-energy-1",
        "type": "choice",
        "prompt": "Was beschreibt die ökologische Nische einer Art?",
        "options": [
          "Nur ihren Fundort",
          "Die Gesamtheit ihrer relevanten Umweltansprüche und Wechselwirkungen",
          "Nur ihre Körpergröße"
        ],
        "answers": [
          "Die Gesamtheit ihrer relevanten Umweltansprüche und Wechselwirkungen"
        ],
        "feedback": "Eine Nische beschreibt Bedingungen, Ressourcen und Beziehungen, nicht bloß den Ort.",
        "points": 1
      },
      {
        "id": "test-spec20-ecology-energy-2",
        "type": "choice",
        "prompt": "Was bedeutet Tragfähigkeit in einem einfachen Populationsmodell?",
        "options": [
          "Maximal langfristig tragbare Populationsgröße unter den Modellbedingungen",
          "Geschwindigkeit jedes einzelnen Tiers",
          "Die maximale Masse eines Organismus"
        ],
        "answers": [
          "Maximal langfristig tragbare Populationsgröße unter den Modellbedingungen"
        ],
        "feedback": "Die Tragfähigkeit hängt von Ressourcen und Bedingungen ab.",
        "points": 1
      },
      {
        "id": "test-spec20-ecology-energy-3",
        "type": "choice",
        "prompt": "Was bedeutet Sukzession in einer Pflanzengemeinschaft?",
        "options": [
          "Vollständige Unveränderlichkeit",
          "Eine zwingend gleichförmige Entwicklung aller Arten",
          "Zeitliche Veränderung der Artengemeinschaft"
        ],
        "answers": [
          "Zeitliche Veränderung der Artengemeinschaft"
        ],
        "feedback": "Sukzession beschreibt Veränderungen der Gemeinschaft im Zeitverlauf.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-materials-composite",
    "subject": 110,
    "kind": "case",
    "version": 1,
    "title": "Der Materialvergleich im Modelllabor",
    "context": "Ein Konstruktionsmodell verlangt geringe Masse und hohe Steifigkeit entlang einer Hauptbelastungsrichtung. Zur Auswahl stehen ein homogenes Material und ein Faserverbund aus Fasern und Matrix. Reale Bauteilfreigaben sind nicht Teil des Szenarios.",
    "evidence": [
      "Fasern bilden die Verstärkung",
      "Matrix verbindet und schützt die Fasern",
      "Eigenschaften können richtungsabhängig sein"
    ],
    "objectives": [
      "Matrix, Verstärkung und Anisotropie erklären."
    ],
    "questions": [
      {
        "id": "case-spec20-materials-composite-1",
        "type": "choice",
        "prompt": "Welche Komponente verbindet im Faserverbund die Fasern?",
        "options": [
          "Matrix",
          "Korngrenze",
          "Luftspalt"
        ],
        "answers": [
          "Matrix"
        ],
        "feedback": "Die Matrix umgibt die Fasern und überträgt Lasten zwischen ihnen.",
        "points": 1
      },
      {
        "id": "case-spec20-materials-composite-2",
        "type": "choice",
        "prompt": "Warum ist die Belastungsrichtung für einen Faserverbund wichtig?",
        "options": [
          "Fasern haben in jeder Richtung zwingend dieselbe Wirkung.",
          "Die wirksamen Eigenschaften können von der Faserausrichtung abhängen.",
          "Die Richtung ändert stets die chemische Elementzahl."
        ],
        "answers": [
          "Die wirksamen Eigenschaften können von der Faserausrichtung abhängen."
        ],
        "feedback": "Faserverstärkung kann richtungsabhängige mechanische Eigenschaften erzeugen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-materials-composite",
    "subject": 110,
    "kind": "knowledge",
    "version": 1,
    "title": "Werkstoffe: mechanische Eigenschaften",
    "objectives": [
      "Kornstruktur, Duktilität und Zähigkeit auseinanderhalten."
    ],
    "questions": [
      {
        "id": "test-spec20-materials-composite-1",
        "type": "choice",
        "prompt": "Was ist eine Korngrenze?",
        "options": [
          "Grenze zwischen unterschiedlich orientierten Kristallkörnern",
          "Immer ein makroskopischer Riss",
          "Ein ausschließlich flüssiger Bereich"
        ],
        "answers": [
          "Grenze zwischen unterschiedlich orientierten Kristallkörnern"
        ],
        "feedback": "Korngrenzen trennen Kristallbereiche verschiedener Orientierung.",
        "points": 1
      },
      {
        "id": "test-spec20-materials-composite-2",
        "type": "choice",
        "prompt": "Was beschreibt Duktilität?",
        "options": [
          "Elektrische Leitfähigkeit",
          "Fähigkeit zu plastischer Verformung vor dem Bruch",
          "Ausschließlich die Dichte"
        ],
        "answers": [
          "Fähigkeit zu plastischer Verformung vor dem Bruch"
        ],
        "feedback": "Duktile Werkstoffe können sich vor dem Bruch plastisch verformen.",
        "points": 1
      },
      {
        "id": "test-spec20-materials-composite-3",
        "type": "choice",
        "prompt": "Was gehört zur Bedeutung der Zähigkeit?",
        "options": [
          "Nur der Schmelzpunkt",
          "Nur der Elastizitätsmodul",
          "Aufnahme von Verformungsenergie bis zum Bruch"
        ],
        "answers": [
          "Aufnahme von Verformungsenergie bis zum Bruch"
        ],
        "feedback": "Zähigkeit verbindet Widerstand gegen Bruch mit Energieaufnahme.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-urban-access",
    "subject": 111,
    "kind": "case",
    "version": 1,
    "title": "Ein fiktives Stadtquartier",
    "context": "Ein Quartier mit 2400 Bewohnern umfasst 0,6 km². Ein Entwurf sieht nahe gelegene Einkaufsmöglichkeiten, eine Schule und Wohnungen vor. Ein alternatives Modell trennt sämtliche Nutzungen räumlich.",
    "evidence": [
      "2400 Bewohner",
      "Fläche: 0,6 km²",
      "Gemischte Nutzung als Planungsvariante"
    ],
    "objectives": [
      "Einwohnerdichte berechnen und Nutzungsmischung beurteilen."
    ],
    "questions": [
      {
        "id": "case-spec20-urban-access-1",
        "type": "number",
        "prompt": "Wie viele Bewohner pro km² hat das Modellquartier?",
        "answers": [
          "4000"
        ],
        "feedback": "2400 / 0,6 = 4000.",
        "points": 1
      },
      {
        "id": "case-spec20-urban-access-2",
        "type": "choice",
        "prompt": "Was ist ein mögliches, nicht garantiertes Ziel gemischter Nutzungen?",
        "options": [
          "Längere Wege für alle Bewohner erzwingen",
          "Alltagsziele näher zusammenbringen",
          "Jede städtische Belastung ausschließen"
        ],
        "answers": [
          "Alltagsziele näher zusammenbringen"
        ],
        "feedback": "Nutzungsmischung kann Wege verkürzen, hat aber auch Zielkonflikte.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-urban-access",
    "subject": 111,
    "kind": "knowledge",
    "version": 1,
    "title": "Stadtplanung: Dichte und Erreichbarkeit",
    "objectives": [
      "Flächenkennzahlen, Mobilität und Zugang unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-urban-access-1",
        "type": "choice",
        "prompt": "Was beschreibt Erreichbarkeit im planerischen Sinn?",
        "options": [
          "Nur die Höchstgeschwindigkeit eines Autos",
          "Wie gut relevante Ziele unter bestimmten Bedingungen erreichbar sind",
          "Nur die Anzahl geparkter Fahrzeuge"
        ],
        "answers": [
          "Wie gut relevante Ziele unter bestimmten Bedingungen erreichbar sind"
        ],
        "feedback": "Erreichbarkeit berücksichtigt Ziele, Zeit, Verkehrsmittel und Zugangsbedingungen.",
        "points": 1
      },
      {
        "id": "test-spec20-urban-access-2",
        "type": "choice",
        "prompt": "Welche Größe wird für die Einwohnerdichte benötigt?",
        "options": [
          "Einwohnerzahl und Bezugsfläche",
          "Nur Gebäudehöhe",
          "Nur Straßenlänge"
        ],
        "answers": [
          "Einwohnerzahl und Bezugsfläche"
        ],
        "feedback": "Einwohner pro Fläche ist die Definition.",
        "points": 1
      },
      {
        "id": "test-spec20-urban-access-3",
        "type": "choice",
        "prompt": "Warum muss ein Planungsentwurf mehrere Kriterien berücksichtigen?",
        "options": [
          "Es gibt stets genau ein konfliktfreies Ziel.",
          "Alle Bewohner haben identische Bedürfnisse.",
          "Verkehr, Wohnraum, Umwelt und soziale Ziele können in Konflikt stehen."
        ],
        "answers": [
          "Verkehr, Wohnraum, Umwelt und soziale Ziele können in Konflikt stehen."
        ],
        "feedback": "Planung wägt unterschiedliche Ziele und Auswirkungen ab.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-numeric-bisection",
    "subject": 117,
    "kind": "case",
    "version": 1,
    "title": "Die Nullstelle im Modellintervall",
    "context": "Ein Rechenprogramm sucht die positive Nullstelle von f(x)=x²−2. Das Startintervall ist [1;2]. Die Funktion ist dort stetig; die Randwerte haben entgegengesetzte Vorzeichen.",
    "evidence": [
      "f(1) = −1",
      "f(2) = 2",
      "f(1,5) = 0,25"
    ],
    "objectives": [
      "Bisektionsschritt durchführen und Intervallgarantie verstehen."
    ],
    "questions": [
      {
        "id": "case-spec20-numeric-bisection-1",
        "type": "choice",
        "prompt": "Welche Hälfte behält das Bisektionsverfahren nach dem ersten Schritt?",
        "options": [
          "[1,5; 2]",
          "[1; 1,5]",
          "[2; 3]"
        ],
        "answers": [
          "[1; 1,5]"
        ],
        "feedback": "Zwischen 1 und 1,5 wechseln die Funktionswerte das Vorzeichen.",
        "points": 1
      },
      {
        "id": "case-spec20-numeric-bisection-2",
        "type": "number",
        "prompt": "Wie breit ist das neue Intervall?",
        "answers": [
          "0.5"
        ],
        "feedback": "1,5 − 1 = 0,5.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-numeric-bisection",
    "subject": 117,
    "kind": "knowledge",
    "version": 1,
    "title": "Numerik: Näherungsfehler und Verfahren",
    "objectives": [
      "Fehlermaße und Voraussetzungen numerischer Verfahren erkennen."
    ],
    "questions": [
      {
        "id": "test-spec20-numeric-bisection-1",
        "type": "number",
        "prompt": "Wie groß ist der absolute Fehler bei Referenzwert 10 und Näherung 9,7?",
        "answers": [
          "0.3"
        ],
        "feedback": "Der Betrag der Differenz ist 0,3.",
        "points": 1
      },
      {
        "id": "test-spec20-numeric-bisection-2",
        "type": "number",
        "prompt": "Wie lautet der relative Fehler bezogen auf den Referenzwert 10 bei absolutem Fehler 0,3?",
        "answers": [
          "0.03"
        ],
        "feedback": "0,3/10 = 0,03, also 3 %.",
        "points": 1
      },
      {
        "id": "test-spec20-numeric-bisection-3",
        "type": "choice",
        "prompt": "Welche zusätzliche Größe nutzt das Newton-Verfahren typischerweise?",
        "options": [
          "Die Ableitung der Funktion",
          "Nur die Beschriftung der Achsen",
          "Immer den exakten Zielwert"
        ],
        "answers": [
          "Die Ableitung der Funktion"
        ],
        "feedback": "Der Newton-Schritt nutzt die lokale Tangentensteigung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-hydrology-budget",
    "subject": 119,
    "kind": "case",
    "version": 1,
    "title": "Die Modell-Wasserbilanz",
    "context": "Für ein fiktives Einzugsgebiet sind alle Größen als äquivalente Wasserhöhe in Millimetern angegeben. Niederschlag 900, Verdunstung 500, Abfluss 350. Weitere Zu- oder Abflüsse werden im Modell vernachlässigt.",
    "evidence": [
      "P = 900 mm",
      "ET = 500 mm",
      "Q = 350 mm"
    ],
    "objectives": [
      "Speicheränderung aus einer vereinfachten Wasserbilanz berechnen."
    ],
    "questions": [
      {
        "id": "case-spec20-hydrology-budget-1",
        "type": "number",
        "prompt": "Wie groß ist die Speicheränderung in mm?",
        "answers": [
          "50"
        ],
        "feedback": "ΔS = P − ET − Q = 50.",
        "points": 1
      },
      {
        "id": "case-spec20-hydrology-budget-2",
        "type": "choice",
        "prompt": "Wie ist das Vorzeichen der Speicheränderung zu deuten?",
        "options": [
          "Das Modell weist einen Speicherzuwachs aus.",
          "Der Speicher nimmt zwingend ab.",
          "Es existiert keine Wasserbilanz."
        ],
        "answers": [
          "Das Modell weist einen Speicherzuwachs aus."
        ],
        "feedback": "Bei positivem ΔS nimmt der gespeicherte Wasservorrat im Modell zu.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-hydrology-budget",
    "subject": 119,
    "kind": "knowledge",
    "version": 1,
    "title": "Hydrologie: Abfluss und Wahrscheinlichkeiten",
    "objectives": [
      "Abflussganglinie, Abflussbeiwert und jährliche Überschreitungswahrscheinlichkeit unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-hydrology-budget-1",
        "type": "choice",
        "prompt": "Was beschreibt eine Abflussganglinie?",
        "options": [
          "Die Zeitreihe des Abflusses an einem Messquerschnitt",
          "Nur die Form eines Berges",
          "Eine Liste von Bodenfarben"
        ],
        "answers": [
          "Die Zeitreihe des Abflusses an einem Messquerschnitt"
        ],
        "feedback": "Eine Ganglinie stellt Abflusswerte über die Zeit dar.",
        "points": 1
      },
      {
        "id": "test-spec20-hydrology-budget-2",
        "type": "choice",
        "prompt": "Was bedeutet ein vereinfachter Abflussbeiwert von 0,4?",
        "options": [
          "40 % des berücksichtigten Niederschlagsvolumens werden im Modell zu Abfluss.",
          "Die Hälfte jeder Wolke verschwindet.",
          "Das Modell enthält keinen Niederschlag."
        ],
        "answers": [
          "40 % des berücksichtigten Niederschlagsvolumens werden im Modell zu Abfluss."
        ],
        "feedback": "Der dimensionslose Beiwert bezieht das Abflussvolumen auf das Niederschlagsvolumen.",
        "points": 1
      },
      {
        "id": "test-spec20-hydrology-budget-3",
        "type": "choice",
        "prompt": "Welche Aussage ist bei 1 % jährlicher Überschreitungswahrscheinlichkeit unter konstanten Bedingungen korrekt?",
        "options": [
          "Das Ereignis tritt exakt alle 100 Jahre ein.",
          "Jedes Jahr hat modellhaft eine Wahrscheinlichkeit von 1 %; es gibt keinen festen Turnus.",
          "Nach einem Ereignis ist es für 99 Jahre ausgeschlossen."
        ],
        "answers": [
          "Jedes Jahr hat modellhaft eine Wahrscheinlichkeit von 1 %; es gibt keinen festen Turnus."
        ],
        "feedback": "Eine statistische Wiederkehrzeit ist kein periodischer Termin.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-hci-focus",
    "subject": 120,
    "kind": "case",
    "version": 1,
    "title": "Der Bedienbarkeitstest eines Formulars",
    "context": "Ein fiktives Lernformular speichert beim Klick. Die Rückmeldung erscheint erst unsichtbar in einem Statusfeld. Ein Tastaturnutzer kann den nächsten Button nicht erkennen, weil der Fokusindikator fehlt.",
    "evidence": [
      "Klick löst Speichervorgang aus",
      "Keine sichtbare Bestätigung",
      "Kein erkennbarer Tastaturfokus"
    ],
    "objectives": [
      "Rückmeldung und sichtbaren Fokus als unterschiedliche Anforderungen erklären."
    ],
    "questions": [
      {
        "id": "case-spec20-hci-focus-1",
        "type": "choice",
        "prompt": "Welche Verbesserung adressiert die Unsicherheit nach dem Speichern?",
        "options": [
          "Sichtbare und assistiv zugängliche Statusmeldung",
          "Alle Beschriftungen entfernen",
          "Jeden Button zufällig umsortieren"
        ],
        "answers": [
          "Sichtbare und assistiv zugängliche Statusmeldung"
        ],
        "feedback": "Rückmeldung macht die Wirkung einer Aktion nachvollziehbar.",
        "points": 1
      },
      {
        "id": "case-spec20-hci-focus-2",
        "type": "choice",
        "prompt": "Welche Verbesserung unterstützt die Tastaturbedienung unmittelbar?",
        "options": [
          "Den Fokus verstecken",
          "Einen deutlich sichtbaren Fokusindikator bereitstellen",
          "Die Enter-Taste grundsätzlich blockieren"
        ],
        "answers": [
          "Einen deutlich sichtbaren Fokusindikator bereitstellen"
        ],
        "feedback": "Der sichtbare Fokus zeigt, welches Element als Nächstes aktiviert wird.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-hci-focus",
    "subject": 120,
    "kind": "knowledge",
    "version": 1,
    "title": "HCI: Bedienkonzepte",
    "objectives": [
      "Mentales Modell, Signifier und Fehlertoleranz unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-hci-focus-1",
        "type": "choice",
        "prompt": "Was ist ein mentales Modell einer Benutzeroberfläche?",
        "options": [
          "Die Erwartung des Nutzers, wie das System funktioniert",
          "Nur der Quellcode des Systems",
          "Ein zwingend identisches Verständnis aller Nutzer"
        ],
        "answers": [
          "Die Erwartung des Nutzers, wie das System funktioniert"
        ],
        "feedback": "Mentale Modelle können sich vom tatsächlichen Systemverhalten unterscheiden.",
        "points": 1
      },
      {
        "id": "test-spec20-hci-focus-2",
        "type": "choice",
        "prompt": "Was ist ein Signifier in der Interaktionsgestaltung?",
        "options": [
          "Ein Hinweis, der eine mögliche Handlung erkennbar macht",
          "Eine zufällig versteckte Funktion",
          "Nur der Prozessor eines Geräts"
        ],
        "answers": [
          "Ein Hinweis, der eine mögliche Handlung erkennbar macht"
        ],
        "feedback": "Sichtbare Merkmale können Handlungsmöglichkeiten vermitteln.",
        "points": 1
      },
      {
        "id": "test-spec20-hci-focus-3",
        "type": "choice",
        "prompt": "Warum ist Rückgängig eine sinnvolle Fehlertoleranzfunktion?",
        "options": [
          "Sie beweist die Fehlerfreiheit aller Aktionen.",
          "Sie macht bestimmte Handlungen reversibel.",
          "Sie verhindert grundsätzlich jede falsche Entscheidung."
        ],
        "answers": [
          "Sie macht bestimmte Handlungen reversibel."
        ],
        "feedback": "Reversible Aktionen verringern die Konsequenzen korrigierbarer Fehlhandlungen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-archaeology-strata",
    "subject": 121,
    "kind": "case",
    "version": 1,
    "title": "Das fiktive Ausgrabungsprofil",
    "context": "Ein dokumentiertes, ungestörtes Profil zeigt drei übereinanderliegende Ablagerungen A unten, B in der Mitte und C oben. Ein späterer Schnitt D durchtrennt A und B und ist mit eigenem Material verfüllt.",
    "evidence": [
      "A liegt unter B",
      "B liegt unter C",
      "D schneidet A und B"
    ],
    "objectives": [
      "Relative Chronologie aus Überlagerung und Schnittbeziehung ableiten."
    ],
    "questions": [
      {
        "id": "case-spec20-archaeology-strata-1",
        "type": "choice",
        "prompt": "Welche Ablagerung ist nach dem Modell der ungestörten Überlagerung die älteste?",
        "options": [
          "C",
          "A",
          "B"
        ],
        "answers": [
          "A"
        ],
        "feedback": "In der ungestörten Folge liegt die älteste Ablagerung unten.",
        "points": 1
      },
      {
        "id": "case-spec20-archaeology-strata-2",
        "type": "choice",
        "prompt": "Was folgt aus der Schnittbeziehung für D?",
        "options": [
          "D ist jünger als die von ihm geschnittenen Schichten A und B.",
          "D muss älter als A sein.",
          "D liefert automatisch ein exaktes Kalenderdatum."
        ],
        "answers": [
          "D ist jünger als die von ihm geschnittenen Schichten A und B."
        ],
        "feedback": "Ein Schnitt ist jünger als die Strukturen, die er durchtrennt.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-archaeology-strata",
    "subject": 121,
    "kind": "knowledge",
    "version": 1,
    "title": "Archäologie: Kontext und Ordnung",
    "objectives": [
      "Fundkontext, relative Datierung und Seriation unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-archaeology-strata-1",
        "type": "choice",
        "prompt": "Warum wird die genaue Fundlage dokumentiert?",
        "options": [
          "Weil sie Beziehungen zu Schichten und anderen Funden erschließt",
          "Weil sie jedes Material automatisch datiert",
          "Weil sie den historischen Kontext überflüssig macht"
        ],
        "answers": [
          "Weil sie Beziehungen zu Schichten und anderen Funden erschließt"
        ],
        "feedback": "Der Fundkontext trägt zur Interpretation bei.",
        "points": 1
      },
      {
        "id": "test-spec20-archaeology-strata-2",
        "type": "choice",
        "prompt": "Was ist relative Chronologie?",
        "options": [
          "Die genaue Uhrzeit der Herstellung jedes Objekts",
          "Eine begründete Reihenfolge älterer und jüngerer Befunde",
          "Eine alphabetische Sortierung von Objektnamen"
        ],
        "answers": [
          "Eine begründete Reihenfolge älterer und jüngerer Befunde"
        ],
        "feedback": "Relative Datierung ordnet Befunde zeitlich, ohne zwingend ein Kalenderdatum zu liefern.",
        "points": 1
      },
      {
        "id": "test-spec20-archaeology-strata-3",
        "type": "choice",
        "prompt": "Was kann archäologische Seriation nutzen?",
        "options": [
          "Veränderungen in der Häufigkeit von Artefakttypen",
          "Nur das Gewicht eines einzelnen Steins",
          "Eine zufällige Reihenfolge ohne Vergleich"
        ],
        "answers": [
          "Veränderungen in der Häufigkeit von Artefakttypen"
        ],
        "feedback": "Seriation nutzt systematische Muster zur relativen Anordnung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-logistics-flow",
    "subject": 122,
    "kind": "case",
    "version": 1,
    "title": "Die Modell-Buchausgabe",
    "context": "Ein stabil betriebenes Ausleihsystem verarbeitet im Mittel 12 Bücher je Stunde. Im Prozess befinden sich durchschnittlich 18 Bücher, vom Eingang bis zur Bereitstellung. Das Modell nimmt langfristig stabile Flüsse an.",
    "evidence": [
      "Durchsatz 12 Bücher/Stunde",
      "Mittlerer Bestand im Prozess 18 Bücher",
      "Stationäre Modellbedingungen"
    ],
    "objectives": [
      "Little-Gesetz zur mittleren Durchlaufzeit anwenden."
    ],
    "questions": [
      {
        "id": "case-spec20-logistics-flow-1",
        "type": "number",
        "prompt": "Wie groß ist die mittlere Durchlaufzeit in Stunden?",
        "answers": [
          "1.5"
        ],
        "feedback": "W = L/λ = 18/12 = 1,5 h.",
        "points": 1
      },
      {
        "id": "case-spec20-logistics-flow-2",
        "type": "choice",
        "prompt": "Welche Aussage folgt bei unverändertem Durchsatz und doppelt so großem mittlerem Bestand?",
        "options": [
          "Die mittlere Durchlaufzeit halbiert sich.",
          "Sie verdoppelt sich unter denselben stabilen Bedingungen.",
          "Sie ist definitionsgemäß null."
        ],
        "answers": [
          "Sie verdoppelt sich unter denselben stabilen Bedingungen."
        ],
        "feedback": "W = L/λ; bei festem λ wächst W proportional zu L.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-logistics-flow",
    "subject": 122,
    "kind": "knowledge",
    "version": 1,
    "title": "Logistik: Bestands- und Zeitgrößen",
    "objectives": [
      "Wiederbeschaffungszeit, Meldebestand und Durchsatz unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-logistics-flow-1",
        "type": "choice",
        "prompt": "Was ist die Wiederbeschaffungszeit?",
        "options": [
          "Zeitraum vom Bestellauslösen bis zur Verfügbarkeit",
          "Anzahl aller Artikel im Katalog",
          "Immer die Lagerdauer des ältesten Artikels"
        ],
        "answers": [
          "Zeitraum vom Bestellauslösen bis zur Verfügbarkeit"
        ],
        "feedback": "Die Wiederbeschaffungszeit beschreibt die Wartezeit bis zur Nachlieferung.",
        "points": 1
      },
      {
        "id": "test-spec20-logistics-flow-2",
        "type": "number",
        "prompt": "Wie hoch ist der vereinfachte Meldebestand bei 5 Stück Tagesbedarf, 4 Tagen Lieferzeit und 3 Stück Sicherheitsbestand?",
        "answers": [
          "23"
        ],
        "feedback": "5 · 4 + 3 = 23 Stück.",
        "points": 1
      },
      {
        "id": "test-spec20-logistics-flow-3",
        "type": "choice",
        "prompt": "Welche Einheit passt zu einem Durchsatz?",
        "options": [
          "Stück pro Stunde",
          "Stunde pro Stückfläche",
          "Nur Quadratmeter"
        ],
        "answers": [
          "Stück pro Stunde"
        ],
        "feedback": "Durchsatz gibt eine Menge pro Zeit an.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-information-search",
    "subject": 124,
    "kind": "case",
    "version": 1,
    "title": "Die fiktive Katalogsuche",
    "context": "Ein Referenzkorpus enthält 25 relevante Dokumente. Die Suche liefert 20 Treffer, von denen 15 tatsächlich relevant sind. Relevanz wurde vor der Auswertung definiert.",
    "evidence": [
      "25 relevante Dokumente insgesamt",
      "20 gefundene Dokumente",
      "15 relevante Treffer"
    ],
    "objectives": [
      "Precision und Recall aus einer Trefferliste berechnen."
    ],
    "questions": [
      {
        "id": "case-spec20-information-search-1",
        "type": "number",
        "prompt": "Wie hoch ist die Precision in Prozent?",
        "answers": [
          "75"
        ],
        "feedback": "15/20 · 100 = 75.",
        "points": 1
      },
      {
        "id": "case-spec20-information-search-2",
        "type": "number",
        "prompt": "Wie hoch ist der Recall in Prozent?",
        "answers": [
          "60"
        ],
        "feedback": "15/25 · 100 = 60.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-information-search",
    "subject": 124,
    "kind": "knowledge",
    "version": 1,
    "title": "Informationswissenschaft: Suche und Metadaten",
    "objectives": [
      "Boolesche Operatoren, kontrolliertes Vokabular und invertierte Indizes unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-information-search-1",
        "type": "choice",
        "prompt": "Was bewirkt A AND B bei einer booleschen Suche?",
        "options": [
          "Nur Dokumente, die beide Bedingungen erfüllen",
          "Alle Dokumente, die keine Bedingung erfüllen",
          "Immer sämtliche Dokumente"
        ],
        "answers": [
          "Nur Dokumente, die beide Bedingungen erfüllen"
        ],
        "feedback": "AND bildet die Schnittmenge der Treffer.",
        "points": 1
      },
      {
        "id": "test-spec20-information-search-2",
        "type": "choice",
        "prompt": "Wozu dient ein kontrolliertes Vokabular?",
        "options": [
          "Zur zufälligen Erzeugung neuer Begriffe",
          "Zur konsistenten Erschließung mit definierten Benennungen",
          "Zum Löschen aller Metadaten"
        ],
        "answers": [
          "Zur konsistenten Erschließung mit definierten Benennungen"
        ],
        "feedback": "Definierte Benennungen erleichtern eine einheitliche Erschließung.",
        "points": 1
      },
      {
        "id": "test-spec20-information-search-3",
        "type": "choice",
        "prompt": "Was enthält ein invertierter Index typischerweise?",
        "options": [
          "Eine Zuordnung von Suchbegriffen zu Dokumentlisten",
          "Nur die Darstellung eines Buchcovers",
          "Ausschließlich die Benutzerpasswörter"
        ],
        "answers": [
          "Eine Zuordnung von Suchbegriffen zu Dokumentlisten"
        ],
        "feedback": "Der Index ordnet Terme den Dokumenten zu, in denen sie vorkommen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-trig-circle",
    "subject": 125,
    "kind": "case",
    "version": 1,
    "title": "Die Drehung im Einheitskreis",
    "context": "Ein Punkt P bewegt sich auf einem Einheitskreis. Der Winkel wird von der positiven x-Achse gegen den Uhrzeigersinn gemessen. In diesem Modell beträgt der Winkel 90 Grad.",
    "evidence": [
      "Radius r = 1",
      "Winkel 90°",
      "P = (cos α, sin α)"
    ],
    "objectives": [
      "Sinus und Kosinus als Koordinaten interpretieren."
    ],
    "questions": [
      {
        "id": "case-spec20-trig-circle-1",
        "type": "number",
        "prompt": "Welche x-Koordinate hat der Punkt bei 90°?",
        "answers": [
          "0"
        ],
        "feedback": "cos(90°) = 0.",
        "points": 1
      },
      {
        "id": "case-spec20-trig-circle-2",
        "type": "number",
        "prompt": "Welche y-Koordinate hat der Punkt bei 90°?",
        "answers": [
          "1"
        ],
        "feedback": "sin(90°) = 1.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-trig-circle",
    "subject": 125,
    "kind": "knowledge",
    "version": 1,
    "title": "Trigonometrie: Bogenmaß und Dreiecke",
    "objectives": [
      "Winkelumrechnung, Quadranten und Kosinussatz anwenden."
    ],
    "questions": [
      {
        "id": "test-spec20-trig-circle-1",
        "type": "number",
        "prompt": "Wie viele Grad entsprechen π/3 Radiant?",
        "answers": [
          "60"
        ],
        "feedback": "π Radiant entsprechen 180°, also π/3 = 60°.",
        "points": 1
      },
      {
        "id": "test-spec20-trig-circle-2",
        "type": "choice",
        "prompt": "Welches Vorzeichen hat cos(120°)?",
        "options": [
          "Positiv",
          "Negativ",
          "Exakt null"
        ],
        "answers": [
          "Negativ"
        ],
        "feedback": "120° liegt im zweiten Quadranten, in dem x bzw. Kosinus negativ ist.",
        "points": 1
      },
      {
        "id": "test-spec20-trig-circle-3",
        "type": "choice",
        "prompt": "Welche Formel ist der Kosinussatz für c gegenüber γ?",
        "options": [
          "c² = a²+b²−2ab cos γ",
          "c = a+b+γ",
          "c² = a²−b²+2ab sin γ"
        ],
        "answers": [
          "c² = a²+b²−2ab cos γ"
        ],
        "feedback": "Der Kosinussatz verallgemeinert den Satz des Pythagoras.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-metrology-offset",
    "subject": 128,
    "kind": "case",
    "version": 1,
    "title": "Die Kalibrierung eines Modellinstruments",
    "context": "Ein fiktives Messinstrument zeigt für einen Referenzwert 0 stets 0,4 an und für den Referenzwert 10 stets 10,4. Die Skalensteigung ist im Modell genau eins; alle Zahlen haben dieselbe Einheit.",
    "evidence": [
      "Referenz 0 → Anzeige 0,4",
      "Referenz 10 → Anzeige 10,4",
      "Ein konstanter Nullpunktversatz"
    ],
    "objectives": [
      "Systematischen Offset erkennen und eine Modellanzeige korrigieren."
    ],
    "questions": [
      {
        "id": "case-spec20-metrology-offset-1",
        "type": "number",
        "prompt": "Wie groß ist der konstante positive Anzeigeversatz?",
        "answers": [
          "0.4"
        ],
        "feedback": "Beide Anzeigen liegen um 0,4 über den Referenzwerten.",
        "points": 1
      },
      {
        "id": "case-spec20-metrology-offset-2",
        "type": "number",
        "prompt": "Welcher korrigierte Wert gehört zur Modellanzeige 7,9?",
        "answers": [
          "7.5"
        ],
        "feedback": "7,9 − 0,4 = 7,5.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-metrology-offset",
    "subject": 128,
    "kind": "knowledge",
    "version": 1,
    "title": "Messtechnik: Wiederholbarkeit und Unsicherheit",
    "objectives": [
      "Streuung, systematische Abweichung und Messunsicherheit unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-metrology-offset-1",
        "type": "choice",
        "prompt": "Was beschreibt gute Wiederholbarkeit?",
        "options": [
          "Geringe Streuung bei wiederholten Messungen unter gleichen Bedingungen",
          "Automatisch exakt richtige Messwerte",
          "Eine grundsätzlich fehlende Messunsicherheit"
        ],
        "answers": [
          "Geringe Streuung bei wiederholten Messungen unter gleichen Bedingungen"
        ],
        "feedback": "Wiederholbarkeit betrifft die Präzision unter definierten Bedingungen.",
        "points": 1
      },
      {
        "id": "test-spec20-metrology-offset-2",
        "type": "choice",
        "prompt": "Was kann eine systematische Abweichung verursachen?",
        "options": [
          "Einen reproduzierbaren Offset",
          "Immer exakt symmetrische zufällige Schwankungen",
          "Das völlige Fehlen eines Messsignals in jedem Fall"
        ],
        "answers": [
          "Einen reproduzierbaren Offset"
        ],
        "feedback": "Systematische Effekte verschieben Messwerte unter bestimmten Bedingungen.",
        "points": 1
      },
      {
        "id": "test-spec20-metrology-offset-3",
        "type": "choice",
        "prompt": "Warum ist bei einer berechneten Messgröße die Unsicherheitsfortpflanzung relevant?",
        "options": [
          "Sie berücksichtigt den Einfluss unsicherer Eingangsgrößen auf das Resultat.",
          "Sie ersetzt alle Einheiten durch Prozent.",
          "Sie garantiert eine fehlerfreie Messung."
        ],
        "answers": [
          "Sie berücksichtigt den Einfluss unsicherer Eingangsgrößen auf das Resultat."
        ],
        "feedback": "Die resultierende Unsicherheit hängt von Eingangsun­sicherheiten und Modellabhängigkeiten ab.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-acoustic-beats",
    "subject": 129,
    "kind": "case",
    "version": 1,
    "title": "Zwei Töne im virtuellen Klanglabor",
    "context": "Ein digitales Modell überlagert zwei Sinustöne mit 440 Hz und 444 Hz bei ähnlicher Amplitude. Es betrachtet die resultierende Schwebung; es wird kein realer Schallpegel vorgegeben.",
    "evidence": [
      "f₁ = 440 Hz",
      "f₂ = 444 Hz",
      "Ähnliche Amplituden"
    ],
    "objectives": [
      "Schwebungsfrequenz bestimmen und von Tonfrequenz trennen."
    ],
    "questions": [
      {
        "id": "case-spec20-acoustic-beats-1",
        "type": "number",
        "prompt": "Wie groß ist die Schwebungsfrequenz in Hz?",
        "answers": [
          "4"
        ],
        "feedback": "Der Betrag der Frequenzdifferenz ist 4 Hz.",
        "points": 1
      },
      {
        "id": "case-spec20-acoustic-beats-2",
        "type": "choice",
        "prompt": "Was wird bei der Schwebung periodisch verändert?",
        "options": [
          "Die Amplitudenhülle der Überlagerung",
          "Die Lichtgeschwindigkeit",
          "Die Dauer einer Sekunde"
        ],
        "answers": [
          "Die Amplitudenhülle der Überlagerung"
        ],
        "feedback": "Die wechselnde konstruktive und destruktive Überlagerung verändert die Hüllkurve.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-acoustic-beats",
    "subject": 129,
    "kind": "knowledge",
    "version": 1,
    "title": "Akustik: Wellen und Resonanz",
    "objectives": [
      "Frequenz, Wellenlänge und Moden unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-acoustic-beats-1",
        "type": "number",
        "prompt": "Wie lang ist eine Schallwelle bei 340 m/s und 170 Hz im Modell?",
        "answers": [
          "2"
        ],
        "feedback": "λ = v/f = 340/170 = 2 m.",
        "points": 1
      },
      {
        "id": "test-spec20-acoustic-beats-2",
        "type": "choice",
        "prompt": "Was bezeichnet einen Knoten einer idealen stehenden Welle?",
        "options": [
          "Einen Ort ohne Schwingungsauslenkung",
          "Immer den lautesten Ort",
          "Die Frequenz eines Signals"
        ],
        "answers": [
          "Einen Ort ohne Schwingungsauslenkung"
        ],
        "feedback": "Am Knoten ist die Auslenkungsamplitude null.",
        "points": 1
      },
      {
        "id": "test-spec20-acoustic-beats-3",
        "type": "choice",
        "prompt": "Welche Beobachtung erklärt der Dopplereffekt?",
        "options": [
          "Frequenzverschiebung durch relative Bewegung entlang der Ausbreitungsrichtung",
          "Veränderung des Materials durch bloßes Hören",
          "Eine Verdopplung aller Frequenzen unabhängig von Bewegung"
        ],
        "answers": [
          "Frequenzverschiebung durch relative Bewegung entlang der Ausbreitungsrichtung"
        ],
        "feedback": "Relative Bewegung kann die wahrgenommene Frequenz verändern.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-optical-lens",
    "subject": 130,
    "kind": "case",
    "version": 1,
    "title": "Das virtuelle Linsenbild",
    "context": "Ein ideales dünnes Sammellinsenmodell verwendet f=10 cm und Gegenstandsweite g=30 cm. Die positive Bildweite b folgt aus 1/f = 1/g + 1/b. Die Näherung gilt für kleine Strahlenwinkel.",
    "evidence": [
      "f = 10 cm",
      "g = 30 cm",
      "1/f = 1/g + 1/b"
    ],
    "objectives": [
      "Bildweite und Abbildungsmaßstab aus dem Linsenmodell bestimmen."
    ],
    "questions": [
      {
        "id": "case-spec20-optical-lens-1",
        "type": "number",
        "prompt": "Wie groß ist die Bildweite b in cm?",
        "answers": [
          "15"
        ],
        "feedback": "1/b = 1/10−1/30 = 1/15.",
        "points": 1
      },
      {
        "id": "case-spec20-optical-lens-2",
        "type": "number",
        "prompt": "Wie groß ist der Betrag des Abbildungsmaßstabs b/g?",
        "answers": [
          "0.5"
        ],
        "feedback": "15/30 = 0,5.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-optical-lens",
    "subject": 130,
    "kind": "knowledge",
    "version": 1,
    "title": "Optische Physik: Linsen und Brechung",
    "objectives": [
      "Bildorientierung und Bedingungen der Totalreflexion unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-optical-lens-1",
        "type": "choice",
        "prompt": "Welche Orientierung hat das reelle Bild einer idealen Sammellinse bei g > f?",
        "options": [
          "Umgekehrt",
          "Immer aufrecht",
          "Definitionsgemäß nicht darstellbar"
        ],
        "answers": [
          "Umgekehrt"
        ],
        "feedback": "Das reelle Bild ist im einfachen dünnen Linsenmodell umgekehrt.",
        "points": 1
      },
      {
        "id": "test-spec20-optical-lens-2",
        "type": "choice",
        "prompt": "Was ist eine notwendige Bedingung für Totalreflexion?",
        "options": [
          "Übergang vom optisch dichteren zum optisch dünneren Medium und hinreichend großer Einfallswinkel",
          "Jeder Übergang von Luft in Glas",
          "Einfallswinkel exakt null"
        ],
        "answers": [
          "Übergang vom optisch dichteren zum optisch dünneren Medium und hinreichend großer Einfallswinkel"
        ],
        "feedback": "Totalreflexion kann oberhalb des Grenzwinkels vom höheren zum niedrigeren Brechungsindex auftreten.",
        "points": 1
      },
      {
        "id": "test-spec20-optical-lens-3",
        "type": "choice",
        "prompt": "Welche Größe beschreibt der Brechungsindex n=c/v?",
        "options": [
          "Verhältnis von Vakuumlichtgeschwindigkeit zur Phasengeschwindigkeit im Medium",
          "Die Farbe jedes Körpers ohne Licht",
          "Nur die Linsengröße"
        ],
        "answers": [
          "Verhältnis von Vakuumlichtgeschwindigkeit zur Phasengeschwindigkeit im Medium"
        ],
        "feedback": "Der Brechungsindex hängt mit der Lichtausbreitung im Medium zusammen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-thermo-balance",
    "subject": 131,
    "kind": "case",
    "version": 1,
    "title": "Das virtuelle Energiekonto",
    "context": "Ein Modell eines geschlossenen Systems verwendet ΔU=Q−W, wobei Q die zugeführte Wärme und W die vom System verrichtete Arbeit bezeichnet. Das System nimmt 120 J Wärme auf und verrichtet 45 J Arbeit.",
    "evidence": [
      "Q = +120 J",
      "W = +45 J",
      "Vorzeichenkonvention: ΔU = Q − W"
    ],
    "objectives": [
      "Ersten Hauptsatz mit ausdrücklich definierter Vorzeichenkonvention anwenden."
    ],
    "questions": [
      {
        "id": "case-spec20-thermo-balance-1",
        "type": "number",
        "prompt": "Wie groß ist die Änderung der inneren Energie in Joule?",
        "answers": [
          "75"
        ],
        "feedback": "120−45 = 75 J.",
        "points": 1
      },
      {
        "id": "case-spec20-thermo-balance-2",
        "type": "choice",
        "prompt": "Welche Aussage gilt für die innere Energie im Modell?",
        "options": [
          "Sie steigt um 75 J.",
          "Sie fällt um 120 J.",
          "Sie ist stets unabhängig von Energieübertragungen."
        ],
        "answers": [
          "Sie steigt um 75 J."
        ],
        "feedback": "Ein positiver Bilanzwert kennzeichnet eine Zunahme.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-thermo-balance",
    "subject": 131,
    "kind": "knowledge",
    "version": 1,
    "title": "Thermodynamik: Zustandsgrößen",
    "objectives": [
      "Isotherme Änderung, Wärme und innere Energie trennen."
    ],
    "questions": [
      {
        "id": "test-spec20-thermo-balance-1",
        "type": "choice",
        "prompt": "Welche Zustandsgröße bleibt bei einer isothermen Änderung konstant?",
        "options": [
          "Temperatur",
          "Immer der Druck",
          "Immer das Volumen"
        ],
        "answers": [
          "Temperatur"
        ],
        "feedback": "Isotherm bedeutet konstante Temperatur.",
        "points": 1
      },
      {
        "id": "test-spec20-thermo-balance-2",
        "type": "choice",
        "prompt": "Wie ändert sich bei einem idealen Gas mit konstanter Temperatur die innere Energie?",
        "options": [
          "Sie ändert sich im idealen Modell nicht.",
          "Sie verdoppelt sich zwingend.",
          "Sie ist immer negativ."
        ],
        "answers": [
          "Sie ändert sich im idealen Modell nicht."
        ],
        "feedback": "Beim idealen Gas hängt die innere Energie nur von der Temperatur ab.",
        "points": 1
      },
      {
        "id": "test-spec20-thermo-balance-3",
        "type": "choice",
        "prompt": "Warum muss die Vorzeichenkonvention für Arbeit angegeben werden?",
        "options": [
          "Verschiedene Konventionen zählen Systemarbeit mit unterschiedlichem Vorzeichen.",
          "Joule haben in jeder Formel eine andere Dimension.",
          "Die Energieerhaltung hängt von der Sprache ab."
        ],
        "answers": [
          "Verschiedene Konventionen zählen Systemarbeit mit unterschiedlichem Vorzeichen."
        ],
        "feedback": "Die physikalische Bilanz bleibt gleich, aber die Definition von W entscheidet über das Vorzeichen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-demography-balance",
    "subject": 138,
    "kind": "case",
    "version": 1,
    "title": "Die fiktive Gemeindebilanz",
    "context": "Eine Gemeinde startet ein Jahr mit 20.000 Einwohnern. Im Jahresverlauf werden 160 Geburten, 200 Sterbefälle, 350 Zuzüge und 270 Fortzüge registriert. Weitere Bestandskorrekturen werden nicht betrachtet.",
    "evidence": [
      "Geburten 160, Sterbefälle 200",
      "Zuzüge 350, Fortzüge 270",
      "Anfangsbestand 20.000"
    ],
    "objectives": [
      "Natürliche und räumliche Bevölkerungsbewegung bilanzieren."
    ],
    "questions": [
      {
        "id": "case-spec20-demography-balance-1",
        "type": "number",
        "prompt": "Wie hoch ist der Wanderungssaldo?",
        "answers": [
          "80"
        ],
        "feedback": "350−270 = 80.",
        "points": 1
      },
      {
        "id": "case-spec20-demography-balance-2",
        "type": "number",
        "prompt": "Wie groß ist der Bevölkerungsbestand am Jahresende?",
        "answers": [
          "20040"
        ],
        "feedback": "20.000+160−200+350−270 = 20.040.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-demography-balance",
    "subject": 138,
    "kind": "knowledge",
    "version": 1,
    "title": "Demografie: Struktur und Vergleich",
    "objectives": [
      "Bevölkerungsbestand, Quotienten und Standardisierung verstehen."
    ],
    "questions": [
      {
        "id": "test-spec20-demography-balance-1",
        "type": "choice",
        "prompt": "Was ist die natürliche Bevölkerungsbilanz?",
        "options": [
          "Geburten minus Sterbefälle",
          "Zuzüge plus Fortzüge",
          "Fläche geteilt durch Einkommen"
        ],
        "answers": [
          "Geburten minus Sterbefälle"
        ],
        "feedback": "Die natürliche Bewegung umfasst Geburten und Sterbefälle.",
        "points": 1
      },
      {
        "id": "test-spec20-demography-balance-2",
        "type": "number",
        "prompt": "Wie viele ältere Personen pro 100 Personen im Bezugsalter ergeben 3000 ältere und 6000 Personen im Bezugsalter?",
        "answers": [
          "50"
        ],
        "feedback": "3000/6000 · 100 = 50.",
        "points": 1
      },
      {
        "id": "test-spec20-demography-balance-3",
        "type": "choice",
        "prompt": "Wozu dient Altersstandardisierung beim Vergleich von Raten?",
        "options": [
          "Zur Verringerung des Einflusses unterschiedlicher Altersstrukturen auf den Vergleich",
          "Zum automatischen Ausgleich sämtlicher gesellschaftlicher Unterschiede",
          "Zum vollständigen Löschen der Altersdaten"
        ],
        "answers": [
          "Zur Verringerung des Einflusses unterschiedlicher Altersstrukturen auf den Vergleich"
        ],
        "feedback": "Standardisierung verwendet gemeinsame Altersgewichte; andere Einflussfaktoren bleiben bestehen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-graphics-alpha",
    "subject": 141,
    "kind": "case",
    "version": 1,
    "title": "Zwei digitale Farbschichten",
    "context": "In einem vereinfachten linearen Farbmodell liegt eine rote Vordergrundschicht mit Wert 1 über einem Hintergrund mit Wert 0. Die Deckkraft α beträgt 0,25. Für den Kanal gilt C = α·V+(1−α)·H.",
    "evidence": [
      "Vordergrund V = 1",
      "Hintergrund H = 0",
      "Deckkraft α = 0,25"
    ],
    "objectives": [
      "Alpha-Komposition in einem explizit linearen Modell berechnen."
    ],
    "questions": [
      {
        "id": "case-spec20-graphics-alpha-1",
        "type": "number",
        "prompt": "Welcher Kanalwert entsteht im Modell?",
        "answers": [
          "0.25"
        ],
        "feedback": "0,25·1+0,75·0 = 0,25.",
        "points": 1
      },
      {
        "id": "case-spec20-graphics-alpha-2",
        "type": "number",
        "prompt": "Welcher Wert entstünde bei vollständiger Deckkraft α=1?",
        "answers": [
          "1"
        ],
        "feedback": "Dann trägt nur der Vordergrund zum Ergebnis bei.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-graphics-alpha",
    "subject": 141,
    "kind": "knowledge",
    "version": 1,
    "title": "Computergraphik: Pixel und Farbräume",
    "objectives": [
      "Raster, Vektoren und lineares Licht unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-graphics-alpha-1",
        "type": "choice",
        "prompt": "Woraus besteht ein Rasterbild?",
        "options": [
          "Aus einem Gitter diskreter Bildpunkte",
          "Ausschließlich aus mathematischen Kurven ohne Abtastung",
          "Nur aus Schriftmetadaten"
        ],
        "answers": [
          "Aus einem Gitter diskreter Bildpunkte"
        ],
        "feedback": "Rasterdaten speichern Werte pro Pixel.",
        "points": 1
      },
      {
        "id": "test-spec20-graphics-alpha-2",
        "type": "choice",
        "prompt": "Warum wird Antialiasing eingesetzt?",
        "options": [
          "Zur Verringerung sichtbarer Abtastartefakte an Kanten",
          "Zur absichtlichen Zerstörung aller Bilddetails",
          "Um jede Grafik unabhängig von Auflösung exakt zu machen"
        ],
        "answers": [
          "Zur Verringerung sichtbarer Abtastartefakte an Kanten"
        ],
        "feedback": "Antialiasing nähert die Pixelabdeckung an und reduziert Treppenartefakte.",
        "points": 1
      },
      {
        "id": "test-spec20-graphics-alpha-3",
        "type": "choice",
        "prompt": "Warum können sRGB-Kanalwerte nicht allgemein direkt als lineare Lichtwerte behandelt werden?",
        "options": [
          "sRGB verwendet eine nichtlineare Übertragungsfunktion.",
          "sRGB besteht nur aus Vektordaten.",
          "sRGB besitzt niemals Farbkanäle."
        ],
        "answers": [
          "sRGB verwendet eine nichtlineare Übertragungsfunktion."
        ],
        "feedback": "Die kodierten Werte müssen für lineare Lichtrechnung entsprechend umgerechnet werden.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-type-layout",
    "subject": 163,
    "kind": "case",
    "version": 1,
    "title": "Die Ausstellungstafel",
    "context": "Eine fiktive Ausstellungstafel enthält Titel, Zwischentitel und Fließtext. Alle Texte haben zunächst dieselbe Größe und Gewichtung. Der Entwurf soll Besuchern erlauben, zuerst Thema und dann Details zu erkennen.",
    "evidence": [
      "Titel, Zwischenüberschriften, Fließtext",
      "Derzeit identische visuelle Gewichtung",
      "Leser sollen Informationen schnell erfassen"
    ],
    "objectives": [
      "Typografische Hierarchie und Leseführung anhand eines Entwurfs verbessern."
    ],
    "questions": [
      {
        "id": "case-spec20-type-layout-1",
        "type": "choice",
        "prompt": "Welche Änderung unterstützt die gewünschte Hierarchie?",
        "options": [
          "Titel deutlich hervorheben und Zwischenüberschriften konsistent gestalten",
          "Alle Abstände entfernen",
          "Fließtext und Titel in zufällige Reihenfolge bringen"
        ],
        "answers": [
          "Titel deutlich hervorheben und Zwischenüberschriften konsistent gestalten"
        ],
        "feedback": "Unterschiedliche, konsistente visuelle Gewichtung schafft Orientierung.",
        "points": 1
      },
      {
        "id": "case-spec20-type-layout-2",
        "type": "choice",
        "prompt": "Was ist bei der Beurteilung einer geeigneten Zeilenlänge zu berücksichtigen?",
        "options": [
          "Nur der Name der Schrift",
          "Schriftgröße, Medium, Layout und Zielgruppe",
          "Ausschließlich die Zahl der Farben"
        ],
        "answers": [
          "Schriftgröße, Medium, Layout und Zielgruppe"
        ],
        "feedback": "Lesefluss hängt vom Zusammenspiel der typografischen Bedingungen ab.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-type-layout",
    "subject": 163,
    "kind": "knowledge",
    "version": 1,
    "title": "Typografie: Abstand und Lesefluss",
    "objectives": [
      "Kerning, Laufweite und Zeilenabstand unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-type-layout-1",
        "type": "choice",
        "prompt": "Was bezeichnet Kerning?",
        "options": [
          "Anpassung des Abstands bestimmter Buchstabenpaare",
          "Die Anzahl der Seiten",
          "Einheitliche Veränderung aller Zeilenhöhen"
        ],
        "answers": [
          "Anpassung des Abstands bestimmter Buchstabenpaare"
        ],
        "feedback": "Kerning korrigiert optische Abstände einzelner Zeichenpaare.",
        "points": 1
      },
      {
        "id": "test-spec20-type-layout-2",
        "type": "choice",
        "prompt": "Was bezeichnet Laufweite im typografischen Kontext?",
        "options": [
          "Allgemeine Zeichenabstandseinstellung eines Textbereichs",
          "Ausschließlich den Abstand zwischen Absätzen",
          "Nur die Höhe der Großbuchstaben"
        ],
        "answers": [
          "Allgemeine Zeichenabstandseinstellung eines Textbereichs"
        ],
        "feedback": "Die Laufweite verändert den allgemeinen Abstand zwischen Zeichen.",
        "points": 1
      },
      {
        "id": "test-spec20-type-layout-3",
        "type": "choice",
        "prompt": "Welcher Begriff betrifft den vertikalen Abstand aufeinanderfolgender Textzeilen?",
        "options": [
          "Beschnitt",
          "Zeilenabstand",
          "Kerning"
        ],
        "answers": [
          "Zeilenabstand"
        ],
        "feedback": "Zeilenabstand beschreibt die vertikale Anordnung der Zeilen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-translation-context",
    "subject": 165,
    "kind": "case",
    "version": 1,
    "title": "Die mehrdeutige Reiseinformation",
    "context": "Ein fiktiver englischer Text lautet: “The bank is closed on Sundays. The path along the river bank stays open.” Derselbe englische Ausdruck bank erscheint mit zwei verschiedenen Kontexten.",
    "evidence": [
      "bank is closed on Sundays",
      "path along the river bank",
      "Zwei unterschiedliche Referenten"
    ],
    "objectives": [
      "Lexikalische Mehrdeutigkeit anhand des Satzkontexts auflösen."
    ],
    "questions": [
      {
        "id": "case-spec20-translation-context-1",
        "type": "choice",
        "prompt": "Wie ist bank im ersten Satz in diesem Kontext am plausibelsten zu übersetzen?",
        "options": [
          "Bank als Finanzinstitution",
          "Flussufer",
          "Sitzbank im Fluss"
        ],
        "answers": [
          "Bank als Finanzinstitution"
        ],
        "feedback": "Öffnungszeiten am Sonntag sprechen hier für eine Institution.",
        "points": 1
      },
      {
        "id": "case-spec20-translation-context-2",
        "type": "choice",
        "prompt": "Wie ist river bank im zweiten Satz zu übersetzen?",
        "options": [
          "Geldinstitut",
          "Flussufer",
          "Schreibtisch"
        ],
        "answers": [
          "Flussufer"
        ],
        "feedback": "River bank bezeichnet das Ufer eines Flusses.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-translation-context",
    "subject": 165,
    "kind": "knowledge",
    "version": 1,
    "title": "Übersetzungswissenschaft: Funktion und Terminologie",
    "objectives": [
      "Kontext, Zieltextfunktion und Terminologiekonsistenz erklären."
    ],
    "questions": [
      {
        "id": "test-spec20-translation-context-1",
        "type": "choice",
        "prompt": "Was berücksichtigt eine funktionale Übersetzungsentscheidung besonders?",
        "options": [
          "Zweck, Adressaten und Verwendung des Zieltexts",
          "Nur die Buchstabenanzahl des Ausgangswortes",
          "Ausschließlich die Schriftfarbe"
        ],
        "answers": [
          "Zweck, Adressaten und Verwendung des Zieltexts"
        ],
        "feedback": "Die Übersetzungsfunktion kann beeinflussen, welche Formulierung angemessen ist.",
        "points": 1
      },
      {
        "id": "test-spec20-translation-context-2",
        "type": "choice",
        "prompt": "Wozu dient eine Terminologiedatenbank?",
        "options": [
          "Zur konsistenten Verwaltung fachlicher Begriffe und ihrer Benennungen",
          "Zum zufälligen Ersetzen jedes Wortes",
          "Zum Überspringen jeder fachlichen Prüfung"
        ],
        "answers": [
          "Zur konsistenten Verwaltung fachlicher Begriffe und ihrer Benennungen"
        ],
        "feedback": "Terminologiedatenbanken dokumentieren Begriffe, Benennungen und Kontextinformationen.",
        "points": 1
      },
      {
        "id": "test-spec20-translation-context-3",
        "type": "choice",
        "prompt": "Warum kann eine Wort-für-Wort-Übertragung fehlerhaft sein?",
        "options": [
          "Wortbedeutungen und grammatische Strukturen hängen vom Kontext und der Zielsprache ab.",
          "Alle Wörter sind in allen Sprachen eindeutig.",
          "Übersetzungen benötigen niemals Satzkontext."
        ],
        "answers": [
          "Wortbedeutungen und grammatische Strukturen hängen vom Kontext und der Zielsprache ab."
        ],
        "feedback": "Mehrdeutigkeit und unterschiedliche Sprachstrukturen erfordern Kontextentscheidungen.",
        "points": 1
      }
    ],
    "status": "draft"
  }
];
if(typeof module!=='undefined')module.exports=NOVA_ASSESSMENTS;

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

/* NOVA search: bounded result selection, exact-first retrieval, title-only typo fallback. */
const NovaSearch=(()=>{
 const norm=v=>String(v||"").toLocaleLowerCase("de-DE").normalize("NFD").replace(/\p{M}/gu,"").replace(/ß/g,"ss").replace(/[^\p{L}\p{N}]+/gu," ").trim();
 const synonyms=[['mathe','mathematik'],['geo','geographie','geografie'],['bio','biologie'],['grw','gemeinschaftskunde'],['karteikarte','flashcard'],['gedachtnis','memory'],['bruch','bruchrechnung'],['ableitung','differentialrechnung'],['wahrscheinlichkeit','probability']];
 const aliases=new Map();for(const group of synonyms)for(const word of group)aliases.set(word,group.filter(w=>w!==word));
 // One insertion, deletion, substitution or adjacent transposition; no costly unbounded edit-distance matrix.
 function oneEdit(a,b){
  if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;
  if(a.length===b.length){let i=0;while(i<a.length&&a[i]===b[i])i++;if(i===a.length)return true;
   return a.slice(i+1)===b.slice(i+1)||i+1<a.length&&a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
  }
  if(a.length>b.length)[a,b]=[b,a];let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(i)===b.slice(i+1);
 }
 function prepare(entries){
  const words=new Set();
  for(const entry of entries)for(const t of entry.key.split(' '))if(t.length>=4&&t.length<=48)words.add(t);
  return {entries,words:[...words].sort()};
 }
 function keep(list,hit,limit){
  if(list.length===limit&&hit.rank<=list[list.length-1].rank)return;
  let i=list.length;while(i>0&&hit.rank>list[i-1].rank)i--;
  list.splice(i,0,hit);if(list.length>limit)list.pop();
 }
 function top(index,text,limits={node:10,task:8}){
  const q=norm(String(text??'').slice(0,240)),terms=[...new Set(q.split(' ').filter(Boolean))].slice(0,12);
  if(!terms.length)return {node:[],task:[],matched:0,fallback:false};
  const scan=(groups,fallback)=>{
   const result={node:[],task:[],matched:0,fallback};
   for(const x of index.entries){
    const contains=t=>x.key.includes(t)||x.body.includes(t);
    if(!groups.every(g=>g.some(contains)))continue;
    result.matched++;
    const rank=(x.key===q?100:x.key.startsWith(q)?50:x.key.includes(q)?30:0)+terms.filter(t=>x.key.includes(t)).length*5+(x.kind==='node'?2:0);
    const limit=limits[x.kind]||0;
    if(limit>0)keep(result[x.kind],{...x,rank},limit);
   }return result;
  };
  const exact=scan(terms.map(t=>[t]),false);if(exact.matched)return exact;
  const groups=terms.map(t=>{
   const candidates=[t,...(aliases.get(t)||[])];
   if(t.length>=5&&t.length<=48){
    // Restrict correction candidates to actual indexed title tokens, in a stable order.
    const fixes=index.words.filter(w=>w!==t&&oneEdit(t,w)).slice(0,8);
    candidates.push(...fixes);
   }
   return [...new Set(candidates)];
  });
  return groups.some(g=>g.length>1)?scan(groups,true):exact;
 }
 return {norm,oneEdit,prepare,top};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=NovaSearch;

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

'use strict';

let materialPreview = null;

function materialLibrary() {
 const decks = state.privateDecks || [];
 return '<section class="card"><h2>Eigene Lernkarten</h2><p>Importiere Frage und Antwort als zwei Spalten, getrennt durch einen Tabulator. Die Karten bleiben in deinem lokalen Profil.</p>' +
  '<details id="materialForm"><summary>Karten importieren</summary><div class="material-form">' +
  '<label for="materialSource">Titel oder Quelle</label><input id="materialSource" maxlength="160" placeholder="z. B. Meine Unterrichtsnotizen">' +
  '<label for="materialSubject">Wissensgebiet</label><select id="materialSubject">' +
  subjects.map(s => '<option value="' + s.id + '">' + esc(s.title) + '</option>').join('') + '</select>' +
  '<label for="materialFile">Text- oder TSV-Datei (optional)</label><input type="file" id="materialFile" accept=".txt,.tsv,text/plain,text/tab-separated-values">' +
  '<label for="materialText">Eine Karte pro Zeile</label><textarea id="materialText" rows="5" maxlength="250000"></textarea>' +
  button('Vorschau prüfen','materialPreview') + '<div id="materialPreview" role="status"></div></div></details>' +
  decks.map(d => '<div class="line row between"><div><strong>' + esc(d.title) + '</strong><br><small>' +
   esc(subject(d.subject)?.title || 'Eigenes Material') + ' · ' + d.flashcards.length + ' Karten</small></div>' +
   button('Fällige Karten üben','materialLearn','',d.id) + '</div>').join('') + '</section>';
}

function clearMaterialPreview() {
 materialPreview = null;
 if ($('materialPreview')) $('materialPreview').replaceChildren();
}

document.addEventListener('input', event => {
 if (['materialText','materialSource','materialSubject'].includes(event.target.id)) clearMaterialPreview();
});
document.addEventListener('change', async event => {
 if (event.target.id !== 'materialFile') return;
 clearMaterialPreview();
 const file = event.target.files[0], field = $('materialText');
 if (!file || !field) return;
 if (file.size > 250000) {msg('Die Datei darf höchstens 250 KB groß sein.');return}
 try {
  const text = await file.text();
  if (field.isConnected && event.target.files[0] === file) {field.value = text;clearMaterialPreview();msg('')}
 } catch {msg('Die ausgewählte Datei konnte nicht gelesen werden.')}
});

function materialAction(action, id) {
 if (action === 'materialLearn') {
  const deck = state.privateDecks?.find(d => d.id === id);
  if (!deck) return true;
  const entries = E.flashcardQueue(state,[deck],null,Date.now(),20);
  if (!entries.length) {msg('Alle Karten dieses Sets sind für später eingeplant.');return true}
  nav('karten');
  flashRun = {entries, index:0, known:0, revealed:false};
  msg('');render();
  return true;
 }
 if (action !== 'materialPreview' && action !== 'materialConfirm') return false;
 const title = $('materialSource').value.trim(), subjectId = Number($('materialSubject').value);
 if (!title || title.length>160 || !subject(subjectId)) {msg('Gib eine Quelle mit bis zu 160 Zeichen und ein Wissensgebiet an.');return true}
 const result = E.parsePrivateCards($('materialText').value, state.privateDecks || [], subjectId);
 const signature = JSON.stringify([title,subjectId,result.cards]);
 if (action === 'materialPreview') {
  materialPreview = result.cards.length && !result.error ? signature : null;
  $('materialPreview').innerHTML = result.error ? esc(result.error) :
   '<p>' + result.cards.length + ' neue Karten · ' + result.duplicates + ' Dubletten</p>' +
   '<ol>' + result.cards.slice(0,6).map(c => '<li><strong>' + esc(c.front) + '</strong> — ' + esc(c.back) + '</li>').join('') + '</ol>' +
   (result.cards.length > 6 ? '<p>Die Vorschau zeigt die ersten sechs Karten.</p>' : '') +
   (materialPreview ? button('Privat speichern','materialConfirm','primary') : '');
  msg('');return true;
 }
 if (!materialPreview || signature !== materialPreview || result.error) {clearMaterialPreview();msg('Bitte prüfe die Vorschau erneut.');return true}
 const nonce = new Uint8Array(16);
 crypto.getRandomValues(nonce);
 const hex = Array.from(nonce,b=>b.toString(16).padStart(2,'0')).join('');
 const deckId = 'private-' + [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
 const deck = {id:deckId,title,subject:subjectId,version:1,flashcards:result.cards.map((c,i)=>({...c,id:deckId+'-'+i}))};
 const decks = [...(state.privateDecks || []),deck];
 if (!E.validPrivateDecks(decks)) {msg('Das Profil unterstützt bis zu 100 eigene Sets und insgesamt 2.000 Karten.');return true}
 state = {...state,privateDecks:decks};clearMaterialPreview();persist();render();msg('Kartenset im privaten Lernbereich hinzugefügt.');
 return true;
}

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
 const feedback = previous && !view.stage.terminal ? `<section class="card" aria-label="Rückmeldung"><h3>${esc(previous.label)}</h3><p>${esc(previous.feedback)}</p>${previous.event?`<p>${esc(previous.event)}</p>`:''}</section>` : '';
 const model = realityModel(scenario,view,run);
 const diagnostic = activityCaseButton('reality-diagnose-'+run.id+'-'+run.history.length);
 if (view.stage.terminal) {
  const evidence = NovaReality.evidence(scenario,run);
  const audit = view.results.map((result,index) => `<li><strong>${esc(result.label)}</strong><p>${esc(result.feedback)}</p>${result.event?`<p>${esc(result.event)}</p>`:''}${realityCompare(scenario,run,result,index)}</li>`).join('');
  const help = view.results.some(result=>result.score===0)?button('Passende Grundlage üben','reality-atlas','ghost',scenario.node):'';
  const recap = run.finished ? `<p class="muted">${evidence.score===null?'Keine regelbasierte Bewertung verfügbar.':`Bewertete Entscheidungen zu ${realityNumber.format(evidence.score*100)} % passend${evidence.hint?' · Hilfestellung genutzt':''}.`}</p>
   <p><strong>Dein Fazit</strong></p><p>${esc(run.reflection)}</p><small>Das Fazit dient deiner Selbstüberprüfung. Die gespeicherte Evidenz beruht auf den bewerteten Entscheidungen.</small>
   <div class="actions">${button('Zur Lernreise','kos-route','primary')}${button('Erneut simulieren','reality-reset-options')}</div>` :
   `<form id="reality-reflect-form"><label for="reality-reflection">${esc(scenario.reflection)}</label>
   <textarea id="reality-reflection" data-reality-field="reflection" maxlength="1600" rows="4" required>${esc(run.reflection)}</textarea><button type="submit" class="primary">Simulation abschließen</button></form>`;
  return top + model + `<section class="card">${selectedStage}<p>${esc(view.stage.prompt)}</p><ol>${audit}</ol>${recap}${help}${diagnostic}</section>` + (run.restarting ? realitySettings(scenario,run) : '');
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
 return top + feedback + model + `<section class="card">${selectedStage}<p>${esc(view.stage.prompt)}</p>${answerForm}${options}${help}${diagnostic}${scaffold}</section>` + startOptions;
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
 realityStore().runs[scenario.id]=run;
 storeActivityCase(NovaDebugger.realityCase(scenario,run,NovaReality.snapshot(scenario,run),NovaDebuggerContent,{minutes:state.knowledgeOS?.route?.minutes||state.minutes}));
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
  if(store.selected){
   const {run}=realityCurrent(id);
   if(!run)store.runs[id]=realityStart(scenario);
   else if(run.finished)completeKnowledgeStep(scenario.id);
  }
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

'use strict';

const DistrictScene = (() => {
 const layout=[[-5,-4],[0,-4],[5,-4],[-5,0],[0,0],[5,0],[-5,4],[0,4]];
 const reduced=()=>document.documentElement.dataset.motion==='reduced'||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const cameraState={angle:.73,zoom:1,view:'auto'};
 let dispose=null, updateSelection=null;
 function mount(stage,world,selection,select) {
  dispose?.();
  dispose=null;
  updateSelection=null;
  if(!stage)return;
  const surface=stage.querySelector('.district-terrain');
  const status=stage.querySelector('.district-status');
  const T=globalThis.THREE;
  if(!T){status.textContent='Grundstücksplan';return;}
  let renderer;
  try {
   renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  } catch {
   status.textContent='Grundstücksplan · 3D auf diesem Gerät nicht verfügbar';
   return;
  }
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.35;
  renderer.domElement.setAttribute('aria-hidden','true');
  renderer.domElement.dataset.render='webgl';
  surface.append(renderer.domElement);
  stage.classList.add('has-webgl');

  const scene=new T.Scene();
  scene.fog=new T.FogExp2(0x99a3cc,.013);
  const camera=new T.PerspectiveCamera(33,1,.1,220);
  const ambient=new T.HemisphereLight(0xc9dfff,0x697b66,2.1);
  scene.add(ambient);
  const sun=new T.DirectionalLight(0xffd0a6,3.2);
  sun.position.set(-11,20,7);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:50});
  sun.shadow.normalBias=.025;
  scene.add(sun);
  const rim=new T.DirectionalLight(0x86b9ff,1.9);
  rim.position.set(13,6,-14);
  scene.add(rim);

  const palette=new Map();
  function paint(color,extra={}){
   const key=JSON.stringify([color,extra]);
   if(!palette.has(key))palette.set(key,new T.MeshStandardMaterial({color,roughness:.71,...extra}));
   return palette.get(key);
  }
  const stone=paint(0xb9b0a2),cream=paint(0xffddaf);
  const wood=paint(0x8e503f),metal=paint(0x41607b,{metalness:.45}),glass=paint(0x77dedb,{roughness:.23,metalness:.2});
  const gold=paint(0xffc074,{metalness:.48,roughness:.33});
  const glow=paint(0x84f5ed,{emissive:0x48ade9,emissiveIntensity:1.75});
  const leaf=paint(0x537947),leafLight=paint(0x7baa5f),grass=paint(0x759c63),meadow=paint(0xa2b978),path=paint(0xc5ac78);
  const flame=paint(0xfdd682,{emissive:0xffa454,emissiveIntensity:1.7});
  const roofs=[0x4c5d85,0x444c78,0x5c7091].map(x=>paint(x));
  const shapes={
   cube:new T.BoxGeometry(1,1,1),
   stone:new T.DodecahedronGeometry(1,0),
   gem:new T.OctahedronGeometry(1,0),
   ball:new T.SphereGeometry(1,20,12),
   hex:new T.CylinderGeometry(1,1,1,6),
   cylinder:new T.CylinderGeometry(1,1,1,16),
   dome:new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),
   roof:new T.ConeGeometry(1,1,4),
   moss:new T.IcosahedronGeometry(1,1)
  };
  function mesh(parent,shape,mat,x,y,z,sx=1,sy=sx,sz=sx,shadows=true){
   const result=new T.Mesh(shape,mat);
   result.position.set(x,y,z);
   result.scale.set(sx,sy,sz);
   result.castShadow=shadows;
   result.receiveShadow=true;
   parent.add(result);
   return result;
  }
  const box=(p,m,x,y,z,w,h,d)=>mesh(p,shapes.cube,m,x,y,z,w,h,d);
  const post=(p,m,x,y,z,r,h)=>mesh(p,shapes.cylinder,m,x,y,z,r,h,r);
  const gem=(p,m,x,y,z,r,h=r)=>mesh(p,shapes.gem,m,x,y,z,r,h,r);
  const roof=(p,m,x,y,z,w,h,d)=>{
   const top=mesh(p,shapes.roof,m,x,y,z,w,h,d);
   top.rotation.y=Math.PI/4;
   return top;
  };
  function beam(p,m,x1,y1,z1,x2,y2,z2,width){
   const a=new T.Vector3(x1,y1,z1),b=new T.Vector3(x2,y2,z2);
   const midpoint=a.clone().add(b).multiplyScalar(.5);
   const result=box(p,m,midpoint.x,midpoint.y,midpoint.z,width,a.distanceTo(b),width);
   result.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
   return result;
  }
  let seed=41411;
  const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  function island(parent,x,y,z,w,d,depth){
   const topShape=new T.Shape();
   const edge=[];
   for(let i=0;i<32;i++){
    const t=i/32*Math.PI*2,roughness=.91+rng()*.16;
    const px=Math.cos(t)*w*roughness,pz=Math.sin(t)*d*roughness;
    edge.push(new T.Vector2(px,pz));
    if(i===0)topShape.moveTo(px,pz);else topShape.lineTo(px,pz);
   }
   topShape.closePath();
   const ground=mesh(parent,new T.ShapeGeometry(topShape),grass,x,y,z);
   ground.rotation.x=-Math.PI/2;
   const layers=[[1,0],[.94,-depth*.19],[.62,-depth*.59],[.28,-depth]];
   const positions=[],indices=[];
   for(const [scale,height] of layers){
    for(const point of edge)positions.push(x+point.x*scale,y+height,z-point.y*scale);
   }
   for(let row=0;row<layers.length-1;row++){
    for(let i=0;i<edge.length;i++){
     const a=row*edge.length+i,b=row*edge.length+(i+1)%edge.length,c=a+edge.length,d2=b+edge.length;
     indices.push(a,b,c,b,d2,c);
    }
   }
   const cliff=new T.BufferGeometry();
   cliff.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   cliff.setIndex(indices);
   const flat=cliff.toNonIndexed();
   cliff.dispose();
   flat.computeVertexNormals();
   const colors=[];
   for(let i=0;i<indices.length/3;i++){
    const color=new T.Color(i<64?0x65686a:0x504760).multiplyScalar(.77+rng()*.43);
    for(let k=0;k<3;k++)colors.push(color.r,color.g,color.b);
   }
   flat.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   mesh(parent,flat,paint(0xffffff,{vertexColors:true,side:T.DoubleSide}),0,0,0);
  }
  island(scene,0,0,0,11.3,8.7,5.1);
  const floaters=[[-16,-3.3,4,3.5,2.4],[-13,.9,-10,3.8,2.8],[13,-1.7,-9,4.7,3.1],[16,-4,5,4,3.6],[5,-3.9,-17,2.8,2.2]];
  const trees=[];
  function tree(parent,x,y,z,size){
   post(parent,wood,x,y+size*.46,z,size*.09,size*.92);
   for(let i=0;i<3;i++){
    const bush=mesh(parent,shapes.moss,i===0?leaf:leafLight,x+(i-1)*size*.24,y+size*(.84+i*.12),z+(i%2)*size*.18,size*.39,size*.46,size*.38);
    bush.rotation.y=rng()*4;
   }
  }
  for(const [x,y,z,w,d] of floaters){
   island(scene,x,y,z,w,d,w*.7);
   for(let i=0;i<5;i++)tree(scene,x+(rng()-.5)*w*1.35,y,z+(rng()-.5)*d*1.6,.65+rng()*.65);
  }
  for(let i=0;i<37;i++){
   const a=rng()*Math.PI*2,r=.79+rng()*.12;
   trees.push([Math.cos(a)*10.7*r,Math.sin(a)*8.55*r,.47+rng()*.9]);
  }
  for(const [x,z,size] of trees)tree(scene,x,0,z,size);
  for(let i=0;i<130;i++){
   const x=(rng()-.5)*17,z=(rng()-.5)*13;
   if(layout.some(([px,pz])=>Math.hypot(x-px,z-pz)<1.9)||Math.abs(z-2)<.8||Math.abs(x+2.5)<.5)continue;
   const pebble=mesh(scene,shapes.stone,i%4===0?cream:i%3===0?stone:meadow,x,.07,z,.06+rng()*.15,.06,.12);
   pebble.rotation.y=rng()*5;
  }
  for(const z of [-2,2])box(scene,path,0,.012,z,15,.025,.62);
  for(const x of [-7.4,-2.5,2.5,7.4])box(scene,path,x,.013,0,.55,.026,10);
  for(let i=0;i<15;i++){
   const x=i-7;
   for(const z of [-2,2])box(scene,meadow,x,.03,z+.12,.7,.027,.09);
  }
  const lake=mesh(scene,shapes.ball,glass,7.66,.018,4.91,.73,.11,.68,false);
  lake.castShadow=false;
  for(let i=0;i<9;i++){
   const angle=i/9*Math.PI*2;
   mesh(scene,shapes.stone,stone,7.66+Math.cos(angle)*.76,.11,4.91+Math.sin(angle)*.69,.13,.16,.13);
  }
  for(const [x,z] of [[-7.9,1.8],[-2.8,-1.7],[2.65,2.1],[7.6,-2.15]]){
   post(scene,stone,x,.1,z,.17,.22);
   post(scene,metal,x,.48,z,.055,.69);
   box(scene,metal,x,.86,z,.24,.14,.24);
   gem(scene,flame,x,.96,z,.13,.16);
  }
  function person(x,z,coat,rotation){
   const actor=new T.Group();
   actor.position.set(x,.04,z);
   actor.rotation.y=rotation;
   scene.add(actor);
   for(const px of [-.08,.08])box(actor,metal,px,.11,0,.10,.26,.12);
   mesh(actor,shapes.hex,paint(coat),0,.37,0,.18,.36,.15);
   mesh(actor,shapes.ball,cream,0,.66,0,.13,.14,.13);
   post(actor,wood,0,.75,0,.16,.06);
   for(const px of [-.19,.19])mesh(actor,shapes.ball,cream,px,.36,0,.063);
  }
  person(-3.2,-2.04,0xbd596d,-.25);
  person(-2.87,-1.94,0x617cba,1.8);

  function bridge(x,z,length,rotation){
   const bridge=new T.Group();
   bridge.position.set(x,-.1,z);
   bridge.rotation.y=rotation;
   scene.add(bridge);
   for(let i=0;i<length*3;i++){
    const at=i/3-length/2;
    box(bridge,wood,at,-Math.sin(i/(length*3)*Math.PI)*.38,0,.28,.13,1.2);
    if(i%3===0)for(const edge of [-.57,.57])post(bridge,stone,at,.29,edge,.045,.58);
   }
   for(const edge of [-.58,.58])beam(bridge,metal,-length/2,.48,edge,length/2,.48,edge,.04);
  }
  if(world.level.harbor)bridge(9.9,-1.5,4.6,-.38);
  if(world.chapter>=4)bridge(-9.8,-5.7,4.5,-.65);

  const animated=[];
  const selectedColor=paint(0x8cfff3,{emissive:0x51b9c9,emissiveIntensity:.75});
  function facade(parent,y,width,depth,level){
   for(const z of [-depth/2-.012,depth/2+.012]){
    for(let i=0;i<Math.min(level+1,4);i++){
     const x=(i-level/2)*width/(level+1);
     box(parent,metal,x,y,z,.27,.54,.07);
     box(parent,glow,x,y,z+(z>0?.048:-.048),.16,.33,.06);
    }
   }
  }
  function tower(parent,level,m){
   const h=1.5+level*.46;
   mesh(parent,shapes.hex,m,0,h/2,0,.87,h,.87);
   mesh(parent,shapes.hex,stone,0,h,0,.96,.16,.96);
   box(parent,glow,0,h-.45,.79,.19,.59,.05);
   return h;
  }
  function building(parent,key,l){
   const scale=1+(l-1)*.12;
   const hub=new T.Group();
   hub.scale.setScalar(scale);
   parent.add(hub);
   const accent=paint(NovaDistrict.byBuilding.get(key).color);
   const h=1.04+l*.24;
   if(key==='archive'){
    box(hub,stone,0,h/2,0,2.16,h,1.9);
    facade(hub,h*.67,1.9,1.9,l);
    roof(hub,roofs[0],0,h+.5,0,1.75,1,1.56);
    box(hub,wood,0,.41,.979,.48,.8,.08);
    for(const x of [-.91,.91])post(hub,cream,x,h/2,.91,.095,h);
    gem(hub,flame,0,h+1.12,0,.1,.18);
   }else if(key==='mill'){
    const t=tower(hub,l,cream);
    roof(hub,roofs[2],0,t+.34,0,1.12,.64,1.08);
    const rotor=new T.Group();
    rotor.position.set(0,t-.11,.96);
    hub.add(rotor);
    for(let i=0;i<4;i++){
     const arm=new T.Group();
     arm.rotation.z=i*Math.PI/2;
     rotor.add(arm);
     box(arm,wood,0,.64,0,.09,1.4,.11);
     box(arm,accent,.19,.85,0,.38,.77,.08);
    }
    mesh(rotor,shapes.ball,gold,0,0,.06,.16);
    animated.push([rotor,'z',.43]);
   }else if(key==='garden'){
    box(hub,cream,0,.34,0,2.4,.64,1.85);
    for(const x of [-.76,0,.76]){
     mesh(hub,shapes.dome,glass,x,.65,0,.45,.78,.85);
     post(hub,wood,x,.52,.78,.07,.8);
     gem(hub,accent,x,.83,.88,.13,.18);
    }
    for(const x of [-1.12,1.12])box(hub,accent,x,.2,.08,.28,.4,1.52);
   }else if(key==='workshop'){
    box(hub,wood,0,h/2,0,1.94,h,1.58);
    roof(hub,accent,0,h+.38,0,1.62,.75,1.40);
    facade(hub,.78,1.8,1.58,l);
    post(hub,stone,-.75,1.56,-.56,.23,1.96);
    post(hub,metal,-.75,2.56,-.56,.31,.16);
    box(hub,metal,.65,.23,1.09,.72,.44,.55);
    gem(hub,glow,.65,.52,1.09,.24,.21);
   }else if(key==='observatory'){
    const t=tower(hub,l,stone);
    mesh(hub,shapes.dome,accent,0,t,0,.95,.66,.95);
    const scope=new T.Group();
    scope.position.set(0,t+.54,0);
    scope.rotation.y=.62;
    hub.add(scope);
    beam(scope,metal,0,0,0,0,.62,.97,.35);
    mesh(scope,shapes.ball,glass,0,.62,.99,.23,.17,.13);
    animated.push([scope,'y',.15]);
   }else if(key==='harbor'){
    box(hub,stone,0,.34,0,2.5,.65,1.84);
    box(hub,wood,0,.73,.02,2.7,.17,2.1);
    for(const x of [-1.08,1.08])post(hub,metal,x,1.07,-.76,.10,.9);
    beam(hub,gold,-1.07,1.53,-.76,1.07,1.53,-.76,.11);
    const airship=new T.Group();
    airship.position.set(0,1.9,.26);
    hub.add(airship);
    mesh(airship,shapes.ball,accent,0,0,0,1.27,.41,.47);
    mesh(airship,shapes.ball,cream,-.17,.085,.02,.94,.33,.39);
    box(airship,wood,0,-.52,0,.78,.24,.37);
    for(const x of [-.3,.3])beam(airship,metal,x,-.49,0,x,-.23,0,.035);
    animated.push([airship,'y',.32]);
   }else if(key==='houses'){
    for(let i=0;i<3;i++){
     const x=(i-1)*.83,z=i===1?-.43:.28,hh=.65+i*.23;
     box(hub,cream,x,hh/2,z,.79,hh,.75);
     roof(hub,i===1?accent:roofs[1],x,hh+.3,z,.63,.6,.62);
     box(hub,flame,x,hh*.62,z+.39,.26,.23,.045);
    }
   }else{
    const t=tower(hub,l,cream);
    mesh(hub,shapes.hex,accent,0,t+.16,0,.68,.39,.68);
    gem(hub,flame,0,t+.63,0,.38,.68);
    const halo=mesh(hub,new T.TorusGeometry(.61,.022,6,56),glow,0,t+.57,0);
    halo.rotation.x=Math.PI/2;
    for(const x of [-.9,.9])post(hub,stone,x,.42,0,.18,.84);
   }
   if(l>1){
    for(const x of [-.93,.93])gem(hub,l===3?flame:glow,x,.35,.94,.09,.16);
    mesh(hub,shapes.hex,gold,0,.035,0,1.49,.07,1.49);
   }
  }
  const hits=[], rings=new Map();
  for(let i=0;i<layout.length;i++){
   const id=world.positions[i],b=NovaDistrict.byBuilding.get(id),l=world.level[id],[x,z]=layout[i];
   const p=new T.Group();
   p.position.set(x,0,z);
   scene.add(p);
   mesh(p,shapes.hex,stone,0,.105,0,1.76,.21,1.65);
   mesh(p,shapes.hex,meadow,0,.22,0,1.64,.06,1.53);
   if(l) {
    const structure=new T.Group();
    structure.position.y=.26;p.add(structure);building(structure,id,l);
   }else{
    const marker=post(p,metal,0,.43,0,.15,.46);
    marker.rotation.z=.14;
    gem(p,paint(b.color),0,.76,0,.24,.36);
    for(const dx of [-1.13,1.13])box(p,cream,dx,.25,0,.21,.08,.21);
   }
   const ring=mesh(p,new T.TorusGeometry(1.48,.043,8,66),selectedColor,0,.275,0);
   ring.rotation.x=Math.PI/2;
   ring.visible=id===selection;
   rings.set(id,ring);
   const target=mesh(p,shapes.cube,new T.MeshBasicMaterial({visible:false}),0,1,0,3.4,2.2,3.2,false);
   target.userData.id=id;
   hits.push(target);
  }

  const clouds=[0xfad3c5,0xd3c6e8,0xb7c2ef].map(color=>new T.MeshBasicMaterial({color,transparent:true,opacity:.30,depthWrite:false}));
  for(let i=0;i<36;i++){
   const x=(rng()-.5)*72,z=(rng()-.5)*66,y=-5.4-rng()*3;
   const puff=mesh(scene,shapes.ball,clouds[i%3],x,y,z,1.9+rng()*5,.31+rng()*1.3,1.1+rng()*3.8,false);
   puff.rotation.y=rng()*3;
  }
  const waterfall=new T.MeshBasicMaterial({color:0x9be2fc,transparent:true,opacity:.53,depthWrite:false});
  for(let i=0;i<7;i++){
   const jet=mesh(scene,shapes.cube,waterfall,7.65+i*.06,-1.99,4.91+i*.085,.15+rng()*.08,4.5,.10,false);
   jet.rotation.z=.083;
  }
  const sparkPositions=[];
  for(let i=0;i<180;i++)sparkPositions.push((rng()-.5)*47,rng()*8-1,(rng()-.5)*32);
  const spark=new T.BufferGeometry();
  spark.setAttribute('position',new T.Float32BufferAttribute(sparkPositions,3));
  scene.add(new T.Points(spark,new T.PointsMaterial({color:0xffd0a6,size:.065,opacity:.8,transparent:true})));

  const controls=stage.querySelector('.district-camera');
  function placeCamera(){
   const distance=29/cameraState.zoom,angle=cameraState.angle;
   camera.position.set(Math.sin(angle)*distance, 18/cameraState.zoom,Math.cos(angle)*distance);
   camera.lookAt(0,-.45,0);
  }
  function draw(){placeCamera();renderer.render(scene,camera);}
  updateSelection=id=>{
   for(const [key,ring] of rings)ring.visible=(id===key);
   draw();
  };
  function resize(){
   const {clientWidth:w,clientHeight:h}=surface;
   if(!w||!h)return;
   const max=renderer.capabilities.maxTextureSize;
   const cap=Math.min(3840/w,2160/h,max/Math.max(w,h));
   const ratio=cameraState.view==='4k'?cap:Math.min(cap,globalThis.devicePixelRatio||1,1.65);
   renderer.setPixelRatio(ratio);
   renderer.setSize(w,h,false);
   camera.aspect=w/h;
   camera.fov=w/h<1.1?48:33;
   camera.updateProjectionMatrix();
   const pixels=renderer.getDrawingBufferSize(new T.Vector2());
   status.textContent=`3D · ${pixels.x} × ${pixels.y} Pixel`;
   const quality=stage.querySelector('[data-camera="4k"]');
   quality.setAttribute('aria-pressed',String(cameraState.view==='4k'));
   draw();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(surface);
  let frame=0,last=0,visible=true;
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;});
  visibility.observe(surface);
  function tick(time){
   frame=requestAnimationFrame(tick);
   if(time-last<32||document.hidden||!visible||reduced())return;
   const delta=Math.min((time-last)/1000,.06);
   last=time;
   for(const [obj,axis,speed] of animated)obj.rotation[axis]+=delta*speed;
   draw();
  }
  if(animated.length)frame=requestAnimationFrame(tick);
  const ray=new T.Raycaster(), point=new T.Vector2();
  let pointer=null;
  function setZoom(f){cameraState.zoom=Math.max(.65,Math.min(1.5,cameraState.zoom*f));draw();}
  function press(event){
   const action=event.target.closest('button[data-camera]')?.dataset.camera;
   if(action==='left'||action==='right'){cameraState.angle+=action==='left'?-.34:.34;draw();}
   if(action==='plus'||action==='minus')setZoom(action==='plus'?1.16:.86);
   if(action==='4k'){cameraState.view=cameraState.view==='4k'?'auto':'4k';resize();}
   if(action==='fullscreen'&&stage.requestFullscreen){
    (document.fullscreenElement?document.exitFullscreen():stage.requestFullscreen()).catch(()=>{});
   }
  }
  function down(event){
   if(event.button!==0)return;
   pointer={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
   surface.setPointerCapture(event.pointerId);
  }
  function move(event){
   if(pointer?.id!==event.pointerId)return;
   const dx=event.clientX-pointer.x;
   if(Math.abs(dx)<4&&!pointer.moved)return;
   pointer.moved=true;
   cameraState.angle-=dx*.009;
   pointer.x=event.clientX;
   draw();
  }
  function up(event){
   if(pointer?.id!==event.pointerId)return;
   if(!pointer.moved&&Math.abs(event.clientY-pointer.y)<8){
    const bounds=surface.getBoundingClientRect();
    point.set((event.clientX-bounds.left)/bounds.width*2-1,-((event.clientY-bounds.top)/bounds.height)*2+1);
    ray.setFromCamera(point,camera);
    const hit=ray.intersectObjects(hits)[0];
    if(hit)select(hit.object.userData.id);
   }
   pointer=null;
  }
  const abort=new AbortController();
  const opts={signal:abort.signal};
  surface.addEventListener('pointerdown',down,opts);
  surface.addEventListener('pointermove',move,opts);
  surface.addEventListener('pointerup',up,opts);
  surface.addEventListener('pointercancel',()=>{pointer=null},opts);
  controls.addEventListener('click',press,opts);
  renderer.domElement.addEventListener('webglcontextlost',event=>{
   event.preventDefault();
   stage.classList.remove('has-webgl');
   status.textContent='Grundstücksplan · 3D-Verbindung unterbrochen';
  },opts);
  renderer.domElement.addEventListener('webglcontextrestored',()=>{
   stage.classList.add('has-webgl');
   resize();
  },opts);
  resize();
  dispose=()=>{
   cancelAnimationFrame(frame);
   observer.disconnect();
   visibility.disconnect();
   abort.abort();
   const geometries=new Set(Object.values(shapes)),materials=new Set(palette.values());
   scene.traverse(obj=>{
    if(obj.geometry)geometries.add(obj.geometry);
    if(obj.material)materials.add(obj.material);
   });
   for(const geometry of geometries)geometry.dispose();
   for(const material of materials)material.dispose();
   sun.shadow.map?.dispose();
   renderer.dispose();
   renderer.forceContextLoss();
  };
 }
 return {mount,setSelection:id=>updateSelection?.(id)};
})();

'use strict';

let selectedDistrict='archive';
let moveDistrictFrom=null;
let rendererLoad=null;
const districtVersions=new Map(nodes.map(n=>[n.id,n.version]));
const districtState=()=>NovaDistrict.replay(state.attempts,state.knowledgeOS?.districtActions,districtVersions);
const districtResources=(wood,sparks)=>[wood&&wood+' Bauholz',sparks&&sparks+' Lichtsplitter'].filter(Boolean).join(' · ');
const districtEntry=()=>`<section class="district-entry card">
 <div><h2>Das Himmelsarchiv</h2><p>Baue auf schwebenden Inseln eine Siedlung. Löse Lernaufträge und hilf Mira und Ivo, ein verlorenes Luftschiff nach Hause zu lotsen.</p></div>
 ${button('Himmelsarchiv öffnen','nav','primary','himmelsarchiv')}
</section>`;

function districtView(){
 const world=districtState(), b=NovaDistrict.byBuilding.get(selectedDistrict), level=world.level[b.id];
 const current=NovaDistrict.chapters[world.chapter];
 const canConfirm=current&&NovaDistrict.complete(world.level,current);
 const cost=NovaDistrict.cost(b,level);
 const locked=world.chapter<(NovaDistrict.requirements.get(b.id)||0);
 const affordable=world.materials.every((balance,i)=>balance>=cost[i]);
 const contracts=NovaDistrict.missions.filter(m=>m.chapter<=world.chapter&&!world.collected.has(m.item));
 const section=(bld,position)=>{
  const built=world.level[bld.id];
  return `<button type="button" class="district-plot" data-action="district-select" data-id="${esc(bld.id)}" aria-pressed="${selectedDistrict===bld.id}" style="--plot-color:${esc(bld.color)}"><span class="district-plot-icon" aria-hidden="true">${['⌂','✦','❧','▤','◉','⚓','⌂','☼'][NovaDistrict.buildings.indexOf(bld)]}</span><span>${esc(bld.name)}<small>Platz ${position+1} · ${built?'Stufe '+built:'Bauplatz'}</small></span></button>`;
 };
 return `<div class="district" aria-label="Himmelsarchiv">
  <div class="district-heading"><div><p class="district-eyebrow">NOVA · Aufbaugeschichte</p><h1>Das Himmelsarchiv</h1></div>
  <div class="district-wallet" aria-label="Baumaterial"><span><i class="district-resource timber" aria-hidden="true"></i><strong>${world.materials[0]}</strong> Bauholz</span><span><i class="district-resource crystal" aria-hidden="true"></i><strong>${world.materials[1]}</strong> Lichtsplitter</span></div></div>
  <section class="district-stage" aria-label="Inselkarte">
    <div class="district-terrain"><div class="district-sun"></div><div class="district-ridge"></div></div>
    <div class="district-ground-plan"><strong>Grundstücksplan</strong><div>${world.positions.map((id,i)=>section(NovaDistrict.byBuilding.get(id),i)).join('')}</div></div>
    <div class="district-map-label"><span>Schwebende Inseln</span><output class="district-status" aria-label="Renderauflösung">Grundstücksplan</output></div>
    <div class="district-camera" role="group" aria-label="Kamera">
      <button type="button" data-camera="left" aria-label="Kamera links drehen" title="Kamera links drehen">↶</button>
      <button type="button" data-camera="right" aria-label="Kamera rechts drehen" title="Kamera rechts drehen">↷</button>
      <button type="button" data-camera="minus" aria-label="Herauszoomen">−</button>
      <button type="button" data-camera="plus" aria-label="Hereinzoomen">+</button>
      <button type="button" data-camera="4k" aria-pressed="false" title="Bis zu 4K Renderauflösung">4K</button>
      <button type="button" data-camera="fullscreen" aria-label="Vollbild umschalten" title="Vollbild">⛶</button>
    </div>
    <div class="district-map-caption"><span class="district-cursor" aria-hidden="true"></span> ${esc(b.name)} ausgewählt</div>
  </section>
  <div class="district-below">
   <section class="district-board card">
    <header class="district-panel-heading"><div><p class="district-eyebrow">${current?'Kapitel '+(world.chapter+1)+' von '+NovaDistrict.chapters.length:'Geschichte abgeschlossen'}</p><h2>${esc(current?.title||'Wieder zu Hause')}</h2></div><b aria-hidden="true">${String(world.chapter+1).padStart(2,'0')}</b></header>
    <div class="district-narration"><span class="district-avatar" aria-hidden="true">${current?.speaker[0]||'M'}</span><div><strong>${esc(current?.speaker||'Mira · Kartografin')}</strong><p>${esc(current?.story||'Das Nordlicht führt das Luftschiff über den Wolken nach Hause. Jetzt, da die Besatzung einen sicheren Hafen hat, kannst du die Siedlung frei ausbauen.')}</p></div></div>
    ${current?`<p class="district-objective">${esc(current.objective)}</p><ul class="district-goals">${current.needs.map(([id,n])=>`<li>${esc(NovaDistrict.byBuilding.get(id).name)} <span>${Math.min(n,world.level[id])} / ${n}</span></li>`).join('')}</ul>
    ${canConfirm?button(world.chapter===NovaDistrict.chapters.length-1?'Die Geschichte abschließen':'Nächstes Kapitel öffnen','district-story','primary',current.id):''}`:''}
   </section>
   <section class="district-board card" aria-label="Gebäude">
    <header class="district-panel-heading"><div><p class="district-eyebrow">Bauplatz ${world.positions.indexOf(b.id)+1} · ${level?'Stufe '+level:'Unbebaut'}</p><h2 style="--plot-color:${esc(b.color)}">${esc(b.name)}</h2></div><b aria-hidden="true">⌂</b></header>
    <p>${esc(b.description)}</p>
    <div class="district-build-actions">
     ${locked?`<p>Ab Kapitel ${NovaDistrict.requirements.get(b.id)+1} verfügbar.</p>`:level===3?'<p>Stufe 3 ist der vollständige Ausbau.</p>':`<p>${esc(districtResources(...cost))}</p><button class="primary" type="button" data-action="district-build" data-id="${esc(b.id)}"${affordable?'':' disabled'}>${level?'Auf Stufe '+(level+1)+' ausbauen':'Gebäude errichten'}</button>`}
     ${moveDistrictFrom?button('Tausch abbrechen','district-move','ghost'):button('Bauplatz tauschen','district-move','ghost',b.id)}
    </div>
    ${moveDistrictFrom?`<p role="status">Wähle einen zweiten Platz, um mit ${esc(NovaDistrict.byBuilding.get(moveDistrictFrom).name)} zu tauschen.</p>`:''}
    <div class="district-plots" aria-label="Bauplatz wählen">${world.positions.map((id,i)=>section(NovaDistrict.byBuilding.get(id),i)).join('')}</div>
   </section>
  </div>
  <section class="district-board district-contracts card">
   <header class="district-panel-heading"><div><p class="district-eyebrow">Lernen und bauen</p><h2>Lernaufträge</h2></div><b aria-hidden="true">✦</b></header>
   <p>Jede selbstständig gelöste Auftragsaufgabe liefert einmal Baumaterial. Du kannst Themen vorher im Atlas nachlesen.</p>
   <div class="district-contract-grid">${contracts.map(m=>`<article><h3>${esc(m.title)}</h3><p>${esc(node(m.node)?.title)} · ${esc(districtResources(...m.reward))}</p><div>${button('Aufgabe öffnen','district-quest','primary',m.item)}${button('Grundlage lesen','start','ghost',m.node)}</div></article>`).join('')||'<p>Alle derzeit verfügbaren Aufträge sind erledigt.</p>'}</div>
   <p>Freies Lernen liefert weiteres Material. Drei neue selbstständig gelöste Aufgabenfamilien ergeben ein Bauholz. Fünf ergeben einen Lichtsplitter.</p>
   ${button('Weitere Themen finden','nav','ghost','entdecken')}
  </section>
 </div>`;
}

function loadDistrictRenderer(){
 if(globalThis.THREE)return Promise.resolve();
 rendererLoad??=new Promise((resolve,reject)=>{
  const inline=$('district-renderer-inline'),asset=$('district-renderer-asset');
  const script=document.createElement('script');
  if(inline){script.text=inline.textContent;document.head.append(script);resolve();return;}
  if(!asset){reject(Error('Renderer fehlt'));return;}
  script.src=asset.href;
  script.onload=resolve;
  script.onerror=()=>reject(Error('Renderer konnte nicht geladen werden'));
  document.head.append(script);
 }).catch(()=>{
  rendererLoad=null;
 });
 return rendererLoad;
}
function mountDistrict(){
 const stage=page==='himmelsarchiv'&&document.querySelector('.district-stage');
 DistrictScene.mount(null);
 if(!stage)return;
 const draw=()=>{
  if(stage.isConnected)DistrictScene.mount(stage,districtState(),selectedDistrict,id=>districtAction('district-select',id,true));
 };
 if(globalThis.THREE)draw();
 else loadDistrictRenderer().then(draw);
}

function refreshDistrictSelection(){
 const next=document.createElement('template');
 next.innerHTML=districtView();
 for(const selector of ['.district-below','.district-ground-plan','.district-map-caption']){
  document.querySelector(selector).replaceWith(next.content.querySelector(selector));
 }
 DistrictScene.setSelection(selectedDistrict);
}

function districtAction(action,id,fromMap=false){
 if(!action.startsWith('district-'))return false;
 if(action==='district-quest'){
  const world=districtState(), mission=NovaDistrict.missions.find(m=>m.item===id);
  if(!mission||world.chapter<mission.chapter||world.collected.has(id))return true;
  start(mission.node,'district',id);
  return true;
 }
 if(page!=='himmelsarchiv')return true;
 const world=districtState();
 const building=NovaDistrict.byBuilding.get(id);
 const store=knowledgeState(), actions=store.districtActions||{};
 const lastOrder=Object.values(actions).reduce((max,a)=>Math.max(max,a.order),0);
 const command={id:knowledgeEventId(),order:Math.max(Date.now(),lastOrder+1),target:id};
 if(action==='district-select'&&building){
  selectedDistrict=id;
  if(moveDistrictFrom&&moveDistrictFrom!==id){
   command.type='swap';command.target=moveDistrictFrom;command.with=id;
   moveDistrictFrom=null;
  }
 }
 if(action==='district-move')moveDistrictFrom=building?id:null;
 if(action==='district-build'&&building){command.type='build';command.level=world.level[id];}
 if(action==='district-story')command.type='story';
 if(command.type){
  const next=NovaDistrict.transact(state.attempts,actions,command,districtVersions);
  if(!next){msg('Diese Aktion ist mit dem aktuellen Bauplan nicht möglich.');return true;}
  store.districtActions=next;
  persist();
 }
 msg('');
 if(command.type)render();else refreshDistrictSelection();
 const panel=document.querySelector('.district [aria-label="Gebäude"]');
 const control=action==='district-story'?document.querySelector('.district-objective')||document.querySelector('.district-narration'):
  action==='district-select'?panel?.querySelector('[aria-pressed="true"]'):panel?.querySelector('h2');
 if(control&&!fromMap){if(!control.matches('button'))control.tabIndex=-1;control.focus({preventScroll:true});}
 return true;
}

function districtFeedback(run){
 if(run.mode!=='district'||run.stage!=='feedback')return '';
 const mission=NovaDistrict.missions.find(m=>m.item===run.tasks[run.index]?.item);
 if(!mission)return '';
 const world=districtState();
 return `<section class="district-return card">
  <p>${world.collected.has(mission.item)?`Auftrag erfüllt. Baumaterial ${esc(districtResources(...mission.reward))}.`:run.hint&&run.result===1?'Mit Hilfe gelöst. Ein selbstständig gelöster Versuch erfüllt den Auftrag.':'Lies die Rückmeldung und versuche es erneut, wenn du bereit bist.'}</p>
  ${button('Zur Siedlung','nav','primary','himmelsarchiv')}${world.collected.has(mission.item)?'':button('Auftrag erneut versuchen','district-quest','ghost',mission.item)}
 </section>`;
}

'use strict';

let foundryTopic=null, foundryRow=null, foundryError='', foundryJob=null, foundryEstimate=null;
let foundryLimit=12, foundryArchiveLimit=12;
const foundryUrlKey='nova-foundry-topic';
const foundryLabel='Themenlabor';
function foundryCurrent(){
 if(foundryTopic)return node(foundryTopic);
 try{return node(sessionStorage.getItem(foundryUrlKey));}catch{return null;}
}
function foundryLevels(n){
 const mastery=E.mastery(state,n).level;
 return mastery>=4?3:mastery>=2?2:1;
}
function foundryEntry(n){
 return n?button('Themenlabor öffnen','foundry-open','ghost',n.id):'';
}
function foundryExport(value,filename){
 const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download=filename;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function foundryBundle(rows){
 return {version:1,format:'nova-foundry',topics:rows.map(r=>({topic:r.topic,packages:Object.values(r.packages),meta:r.meta}))};
}
function foundryPack(n,p,meta,primitives){
 const identity=p.id;
 const action=(title,code,key)=>button(title,code,'ghost',JSON.stringify([identity,key]));
 const shown=p.entries.filter(e=>!meta.hidden.includes(e.key));
 const items=shown.map(e=>{
  const remove=action('In Papierkorb','foundry-hide',e.key);
  let body='';
  if(e.kind==='text'){
   const part=primitives.get(e.ref);
   if(part)body=`<details><summary>${esc(part.title)}</summary><p>${esc(part.text)}</p></details>`;
  }else if(e.kind==='link'){
   const other=node(e.ref);
   if(other)body=`<h3>${esc(other.title)}</h3><p>${esc(other.goal)}</p>${foundryEntry(other)}`;
  }else{
   const q=getItem(n,e.ref);
   if(q)body=`<p>${esc(q.prompt)}</p>${button('Jetzt bearbeiten','foundry-learn','primary',q.id)}`;
  }
  return body?`<li>${body}${remove}</li>`:'';
 }).join('');
 const title=meta.name||'Lernpaket';
 return `<article class="card foundry-package"><div class="row between"><div><h2>${esc(title)}</h2><p>${shown.length} Inhalte · ${esc(fmt(p.createdAt))}</p></div>
 ${meta.status==='active'?button('Paket üben','foundry-session','primary',p.id):button('Wiederherstellen','foundry-restore','primary',p.id)}</div>
 ${meta.status==='active'?`<ul class="foundry-items">${items||'<li>Dieses Paket enthält aktuell keine sichtbaren Inhalte.</li>'}</ul>`:''}
 <details><summary>Paket verwalten</summary><form data-foundry-rename="${esc(p.id)}"><label>Paketname<input name="name" maxlength="100" value="${esc(meta.name)}"></label><button type="submit">Name speichern</button></form>
 <div class="actions">${button('Paket exportieren','foundry-export-pack','ghost',p.id)}${meta.status==='active'?button('Archivieren','foundry-archive','ghost',p.id)+button('Paket in Papierkorb','foundry-trash','ghost',p.id):''}</div>
 ${meta.hidden.length?`<ul class="foundry-items">${meta.hidden.map(key=>`<li>${esc(primitives.get(key.slice(5))?.title||getItem(n,key.slice(key.indexOf(':')+1))?.prompt||node(key.slice(5))?.title||'Inhalt')}${action('Inhalt wiederherstellen','foundry-unhide',key)}</li>`).join('')}</ul>`:''}</details>
 </article>`;
}
function foundryModel(n){
 if(!['s11-n1','s16-n1'].includes(n.id))return '';
 const pct=n.id==='s11-n1';
 return `<section class="card foundry-model"><h2>${pct?'Prozentwerte ausprobieren':'Ausreißer untersuchen'}</h2>
 <p>${pct?'Der Grundwert bleibt bei 200. Wie groß ist der Anteil, wenn du den Prozentsatz verdoppelst?':'Die Werte sind 1, 2, 3, 4 und ein veränderbarer fünfter Wert. Was passiert mit dem Median, wenn nur der höchste Wert steigt?'}</p>
 <label>Deine Vermutung<input id="foundry-prediction" maxlength="300"></label>
 <label>${pct?'Prozentsatz':'Höchster Wert'}<input id="foundry-slider" type="range" min="5" max="90" value="10" data-kind="${pct?'percent':'median'}"></label>
 <div class="foundry-chart" id="foundry-chart"></div>
 <button type="button" class="ghost" data-action="foundry-reveal">Modell beobachten</button>
 <output id="foundry-out" aria-live="polite"></output></section>`;
}
function foundryObserve(){
 const range=$('foundry-slider'), chart=$('foundry-chart'), output=$('foundry-out');
 if(!range||!chart||!output)return;
 const v=Number(range.value), percent=range.dataset.kind==='percent';
 const series=percent?[v,100-v]:[1,2,3,4,v];
 const max=percent?100:Math.max(...series);
 chart.innerHTML=series.map(x=>`<span style="height:${Math.max(4,x/max*100)}%"><b>${x}${percent?' %':''}</b></span>`).join('');
 output.textContent=percent?`${v} % von 200 ergeben ${v*2}. Vergleiche das Ergebnis mit deiner Vermutung.`:
  `Median 3 · arithmetisches Mittel ${((10+v)/5).toLocaleString('de-DE')}. Vergleiche das Ergebnis mit deiner Vermutung.`;
}
function foundryView(){
 const n=foundryCurrent();
 if(!n)return heading('ATLAS',foundryLabel,'Wähle einen Lernknoten im Atlas.')+button('Wissen öffnen','nav','primary','wissen');
 const r=foundryRow?.topic===n.id?foundryRow:null;
 const primitives=new Map(NovaFoundry.primitives(n).map(p=>[p.id,p]));
 const packs=Object.values(r?.packages||{}).reverse(),meta=r?.meta||{};
 const active=packs.filter(p=>meta[p.id]?.status==='active'),saved=packs.filter(p=>meta[p.id]?.status!=='active');
 const successes=state.attempts.filter(a=>a.node===n.id&&a.version===n.version);
 const due=E.due(state,[n]);
 const worlds=NovaRealityContent.scenarios.filter(a=>a.node===n.id).slice(0,2);
 const forge=NovaForgeContent.filter(a=>a.node===n.id).slice(0,2);
 const cases=Object.values(state.knowledgeOS?.cases||{}).filter(c=>c.node===n.id).slice(-2);
 const student=NovaDebuggerContent.find(p=>p.node===n.id);
 return heading('ATLAS · '+foundryLabel,n.title,n.goal)
 +`<section class="card foundry-controls"><div class="row between"><div><h2>Lerninhalte</h2><p>${primitives.size} Wissensbausteine · ${active.length} aktive Pakete · ${due.length} fällige Wiederholungen</p></div>${button('Originallektion öffnen','start','ghost',n.id)}</div>
 <p>${esc(E.stateLabel(state,n))}${successes.at(-1)?.score===0?' · Eine Folgeaufgabe kann den letzten Fehler eingrenzen.':''}</p>
 ${foundryError?`<p class="callout" role="status">${esc(foundryError)}</p>`:''}
 ${foundryJob?button('Generierung abbrechen','foundry-cancel','ghost'):button('Weitere Lerninhalte generieren','foundry-more','primary',n.id)}
 <details><summary>Umfang und Schwierigkeit einstellen</summary><form id="foundry-config">
 <label>Umfang<select name="amount"><option value="1">Schnell</option><option value="3" selected>Standard</option><option value="6">Umfangreich</option><option value="10">Sehr umfangreich</option><option value="custom">Individuell</option></select></label>
 <label>Individueller Umfang<input name="custom" type="number" min="1" max="12" value="4"></label>
 <label>Schwierigkeit<select name="level"><option value="0">Automatisch</option><option value="1">Grundlagen</option><option value="2">Fortgeschritten</option><option value="3">Anspruchsvoll</option></select></label><button type="submit">Paket generieren</button></form></details>
 <div class="actions">${r?.past.length?button('Rückgängig','foundry-undo','ghost'):''}${r?.future.length?button('Änderung erneut anwenden','foundry-redo','ghost'):''}${button('Verwalten und sichern','foundry-manage','ghost')}</div></section>`
 +foundryModel(n)
 +(worlds.length||forge.length||cases.length||due.length?`<section class="card"><h2>Weiterlernen</h2><div class="actions">
 ${worlds.map(a=>button(a.title,'reality-start','ghost',a.id)).join('')}
 ${forge.map(a=>button(a.title,'forge-start','ghost',a.id)).join('')}
 ${cases.map(c=>button('Fehler genauer prüfen','kos-debug','ghost',c.id)).join('')}
 ${due.slice(0,2).map(d=>button('Fälligen Abruf üben','review','ghost',d.item)).join('')}</div></section>`:'')
 +(student?`<section class="card"><h2>Erkläre es einem Lernpartner</h2><p>Wie würdest du diesen Ansatz erklären?</p><blockquote>${esc(student.diagnostic.prompt)}</blockquote><label>Deine Erklärung<textarea maxlength="1500" rows="3"></textarea></label><details><summary>Mit der fachlichen Erklärung vergleichen</summary><p>${esc(student.explanation)}</p><p>${esc(student.counterexample)}</p><small>Selbstkontrolle · freie Erklärungen bleiben unbewertet.</small></details></section>`:'')
 +active.slice(0,foundryLimit).map(p=>foundryPack(n,p,meta[p.id],primitives)).join('')
 +(active.length>foundryLimit?button('Weitere Pakete anzeigen','foundry-show-more','ghost'):'')
 +`<details class="card" id="foundry-manage"><summary>Archiv, Papierkorb und Sicherung</summary>
 <p>Originale ATLAS-Inhalte und Lernnachweise bleiben bei diesen Änderungen erhalten.</p>
 ${button('Aktive Pakete in Papierkorb','foundry-reset','ghost')}${button('Thema exportieren','foundry-export','ghost')}${button('Alle Inhalte exportieren','foundry-export-all','ghost')}
 <label for="foundry-import">Inhaltssicherung importieren</label><input id="foundry-import" type="file" accept=".json,application/json">
 ${foundryEstimate?`<p>Geschätzter Browser-Speicher: ${esc(foundryEstimate)}</p>`:''}
 ${saved.slice(0,foundryArchiveLimit).map(p=>foundryPack(n,p,meta[p.id],primitives)).join('')||'<p>Der Papierkorb und das Archiv sind leer.</p>'}
 ${saved.length>foundryArchiveLimit?button('Weitere archivierte Pakete anzeigen','foundry-show-archive','ghost'):''}
 </details>`;
}
function foundryRefresh(n){
 if(page!=='themenlabor'||foundryCurrent()?.id!==n.id)return;
 render();
 const heading=$('app').querySelector('h1');
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
}
function compileFoundryTopic(n,prior,options={}){
   const packages=Object.values(prior.packages);
   let seed=packages.length?(packages.at(-1).seed+1009)%2147483648:1741;
   while(Object.hasOwn(prior.packages,`${n.id}:${n.version}:${seed}:${options.level||foundryLevels(n)}:${options.amount||3}`))seed=(seed+1009)%2147483648;
   const p=NovaFoundry.create(n,nodeIndex,packages,{seed,level:options.level||foundryLevels(n),amount:options.amount||3});
   if(p&&!NovaFoundry.safe(p,nodeIndex))throw Error('Das Paket hat die Inhaltsprüfung nicht bestanden.');

   return {...(p?NovaVault.add(prior,[p]):prior),initialized:true};
}
const primedTopics=new Set();
function foundryPrime(n){
 if(primedTopics.has(n.id))return;
 if(primedTopics.size>=100)primedTopics.delete(primedTopics.values().next().value);
 primedTopics.add(n.id);
 NovaVault.transaction([n.id],prior=>prior.initialized?prior:compileFoundryTopic(n,prior))
  .catch(()=>primedTopics.delete(n.id));
}
function foundryGenerate(n,options={},automatic=false){
 if(foundryJob)return;
 const job={topic:n.id,cancelled:false};
 foundryJob=job;
 foundryError='';
 foundryRefresh(n);
 return new Promise(resolve=>setTimeout(resolve,20)).then(async()=>{
  if(job.cancelled)return;
  const [row]=await NovaVault.transaction([n.id],prior=>{
   if(job.cancelled||automatic&&prior.initialized)return prior;
   const next=compileFoundryTopic(n,prior,options);
   if(!automatic&&Object.keys(next.packages).length===Object.keys(prior.packages).length){
    foundryError='Für diese Auswahl sind keine neuen geeigneten Inhalte verfügbar.';
   }
   return next;
  });
  if(foundryCurrent()?.id===n.id)foundryRow=row;
 }).catch(error=>{foundryError=error.name==='QuotaExceededError'?'Der Browser-Speicher ist voll. Exportiere gespeicherte Pakete.':error.message;})
 .finally(()=>{if(foundryJob===job)foundryJob=null;foundryRefresh(n);});
}
async function foundryEdit(n,fn){
 try{
  const [row]=await NovaVault.transaction([n.id],fn);
  foundryRow=row;foundryError='';
 }catch(error){foundryError=error.message;}
 foundryRefresh(n);
}
function foundryOpen(n){
 foundryTopic=n.id;
 foundryLimit=12;foundryArchiveLimit=12;
 foundryRow=null;
 foundryError='';
 if(foundryJob){foundryJob.cancelled=true;foundryJob=null;}
 try{sessionStorage.setItem(foundryUrlKey,n.id);}catch{}
 nav('themenlabor');
}
let foundryOpened=null;
function foundryMount(){
 if(page!=='themenlabor'){foundryOpened=null;return;}
 const n=foundryCurrent();
 if(!n||foundryOpened===n.id)return;
 foundryOpened=n.id;
 void foundryGenerate(n,{},true);
}
function foundryAction(action,id){
 if(!action.startsWith('foundry-'))return false;
 if(action==='foundry-open'){const n=node(id);if(n)foundryOpen(n);return true;}
 const n=foundryCurrent(), row=foundryRow;
 if(!n)return true;
 if(action==='foundry-learn'){start(n.id,'foundry',id);return true;}
 if(action==='foundry-reveal'){foundryObserve();return true;}
 if(action==='foundry-cancel'&&foundryJob){foundryJob.cancelled=true;foundryJob=null;foundryError='Generierung abgebrochen.';foundryRefresh(n);return true;}
 if(action==='foundry-more'){void foundryGenerate(n);return true;}
 if(action==='foundry-show-more'){foundryLimit+=12;foundryRefresh(n);return true;}
 if(action==='foundry-show-archive'){foundryArchiveLimit+=12;foundryRefresh(n);$('foundry-manage').open=true;return true;}
 if(action==='foundry-manage'){
  $('foundry-manage').open=true;$('foundry-manage').scrollIntoView();
  navigator.storage?.estimate?.().then(({usage,quota})=>{
   foundryEstimate=Number.isFinite(usage)&&Number.isFinite(quota)?`${Math.ceil(usage/1048576)} MB von etwa ${Math.round(quota/1048576)} MB`:null;
   if(foundryEstimate&&!$('foundry-storage')&&$('foundry-manage')){
    const meter=document.createElement('p');meter.id='foundry-storage';meter.textContent='Geschätzter Browser-Speicher: '+foundryEstimate;$('foundry-manage').append(meter);
   }
  }).catch(()=>{});
  return true;
 }
 if(action==='foundry-export-all'){void NovaVault.readAll().then(rows=>foundryExport(foundryBundle(rows),'nova-themenbibliothek.json')).catch(error=>msg(error.message));return true;}
 if(!row)return true;
 if(action==='foundry-export'){foundryExport(foundryBundle([row]),'nova-'+n.id+'.json');return true;}
 if(action==='foundry-export-pack'&&row.packages[id]){foundryExport(foundryBundle([{...row,packages:{[id]:row.packages[id]},meta:{[id]:row.meta[id]}}]),'nova-lernpaket.json');return true;}
 if(action==='foundry-session'){
  const p=row.packages[id];
  const items=p?.entries.filter(e=>['question','atlas'].includes(e.kind)&&!row.meta[id].hidden.includes(e.key)&&getItem(n,e.ref));
  if(items?.length){
   const budget=Math.max(1,Math.floor(state.minutes/2));
   const ranked=items.slice().sort((a,b)=>Number(state.attempts.some(x=>x.item===a.ref&&x.score===1))-Number(state.attempts.some(x=>x.item===b.ref&&x.score===1)));
   start(n.id,'foundry',null,ranked.slice(0,budget).map(e=>({node:n.id,item:e.ref})));
  }
  else msg('Öffne eine Erklärung oder generiere weitere Aufgaben.');
  return true;
 }
 if(action==='foundry-reset'){
  if(confirm('Alle aktiven Pakete dieses Themas in den Papierkorb verschieben?'))void foundryEdit(n,r=>NovaVault.edit(r,Object.fromEntries(Object.entries(r.meta).filter(([,m])=>m.status==='active').map(([key,m])=>[key,{...m,status:'trash'}]))));
 }else if(action==='foundry-undo'||action==='foundry-redo')void foundryEdit(n,r=>NovaVault.history(r,action==='foundry-redo'));
 else if(['foundry-archive','foundry-trash','foundry-restore'].includes(action))void foundryEdit(n,r=>NovaVault.change(r,id,{'foundry-archive':'archived','foundry-trash':'trash','foundry-restore':'active'}[action]));
 else if(action==='foundry-hide'||action==='foundry-unhide'){
  const [pack,key]=JSON.parse(id);
  void foundryEdit(n,r=>NovaVault.change(r,pack,action==='foundry-hide'?'hide':'unhide',key));
 }
 return true;
}
document.addEventListener('submit',event=>{
 const form=event.target;
 if(form.id!=='foundry-config'&&!form.dataset.foundryRename)return;
 event.preventDefault();
 const n=foundryCurrent(), data=new FormData(form);
 if(!n)return;
 if(form.dataset.foundryRename){void foundryEdit(n,r=>NovaVault.change(r,form.dataset.foundryRename,'name',data.get('name')));return;}
 const amount=data.get('amount')==='custom'?Number(data.get('custom')):Number(data.get('amount'));
 void foundryGenerate(n,{amount,level:Number(data.get('level'))});
});
document.addEventListener('input',event=>{
 if(event.target.id==='foundry-slider'&&$('foundry-out')?.textContent)foundryObserve();
});
document.addEventListener('change',async event=>{
 if(event.target.id!=='foundry-import')return;
 const n=foundryCurrent(),file=event.target.files?.[0];
 if(!n||!file)return;
 try{
  if(file.size>15e6)throw Error('Diese Inhaltssicherung ist größer als 15 MB.');
  const data=JSON.parse(await file.text());
  if(data?.format!=='nova-foundry'||data.version!==1||!Array.isArray(data.topics)||data.topics.length>2500)throw Error('Unbekanntes Sicherungsformat.');
  const values=new Map();
  for(const entry of data.topics){
   if(!entry||!Array.isArray(entry.packages)||values.has(entry.topic)||
      !entry.packages.every(p=>p.topic===entry.topic&&NovaFoundry.safe(p,nodeIndex)))throw Error('Die Sicherung enthält ungültige Inhalte oder eine unbekannte ATLAS-Version.');
      const metadata={};
   if(entry.meta!==undefined&&(typeof entry.meta!=='object'||entry.meta===null||Array.isArray(entry.meta)))throw Error('Ungültige Paketverwaltung.');
   for(const p of entry.packages){
    const m=entry.meta?.[p.id];
    if(!m)continue;
    if(!['active','trash','archived'].includes(m.status)||typeof m.name!=='string'||m.name.length>100||
       !Array.isArray(m.hidden)||m.hidden.some(key=>!p.entries.some(e=>e.key===key)))throw Error('Ungültige Paketverwaltung.');
    metadata[p.id]={status:m.status,name:m.name,hidden:[...new Set(m.hidden)]};
   }
   values.set(entry.topic,{packages:entry.packages,metadata});
  }
  const count=[...values.values()].reduce((sum,list)=>sum+list.packages.length,0);
  if(!confirm(`${count} Pakete aus ${values.size} Themen wurden geprüft. Neue Pakete übernehmen?`))return;
  const rows=await NovaVault.transaction([...values.keys()],r=>{
   const valuesForTopic=values.get(r.topic);
   const added=NovaVault.add(r,valuesForTopic.packages,valuesForTopic.metadata);
   return added===r?r:{...added,initialized:true};
  });
  foundryRow=rows.find(r=>r.topic===n.id)||foundryRow;
  foundryError='';
  foundryRefresh(n);msg('Import abgeschlossen. Identische Pakete wurden übersprungen.');
 }catch(error){msg('Import abgelehnt: '+error.message);}
});

'use strict';

const originShelf='origin:library';
let originRow=null, originBusy=null, originStatus='', originLoaded=false, originSelection=null;
let originFocus='', originTopic='', originProviderChoice='webllm', originEndpoint='http://127.0.0.1:8080', originConsent=false;
let originModel=null;
function originMatches(query){
 if(!originRow||!query.trim())return [];
 const q=NovaOrigin.normalized(query);
 if(!q)return [];
 return Object.values(originRow.packages).filter(p=>originRow.meta[p.id]?.status==='active'&&intelligenceVisible(p)&&
  NovaOrigin.normalized([p.content.title,p.topic,p.content.goal,...(p.attachment?.path||[])].join(' ')).includes(q)).slice(0,8);
}
function originSearch(query){
 return originMatches(query).map(p=>`<div class="line"><strong>${esc(p.content.title)}</strong> ${button('KI-Lektion öffnen','origin-open','ghost',p.id)}</div>`).join('');
}
const originEntry=()=>`<section class="card origin-entry"><h2>Was möchtest du lernen?</h2><p>Recherchiere ein neues Thema und erstelle eine quellenbasierte Lektion mit einem Sprachmodell.</p>${button('Neues Thema recherchieren','nav','primary','origin')}</section>`;
function originRender(){
 if(page==='origin')render();
 else{
  intelligenceRefresh();
  if($('origin-search-results'))$('origin-search-results').innerHTML=originSearch(query);
 }
}
function originMount(){
 if(originLoaded)return;
 originLoaded=true;
 NovaVault.read(originShelf).then(row=>{originRow=row;originRender();})
  .catch(error=>{originStatus=error.message;originRender();});
}
function originProviderOptions(){
 const options=Object.entries(NovaOriginModels.browserModels).map(([id,{label}])=>
  `<option value="${id}"${originProviderChoice===id?' selected':''}>${esc(label)}</option>`);
 return options.join('')+`<option value="local"${originProviderChoice==='local'?' selected':''}>Eigener lokaler Modellserver</option>`;
}
function originModelRequirements(){
 return 'WebLLM benötigt WebGPU mit Shader-f16. '+Object.values(NovaOriginModels.browserModels)
  .map(({label,memory,download})=>`${label}: ${memory} Grafikspeicher, ${download} Download`).join(' · ')+'. Modellgewichte unter Apache 2.0.';
}
function originView(){
 const row=originRow, items=Object.values(row?.packages||{}).reverse();
 const selected=items.find(p=>p.id===originSelection&&row.meta[p.id]?.status==='active');
 const form=`<form id="origin-form" class="card origin-form">
 <label for="origin-topic">Bildungsthema</label><input id="origin-topic" name="topic" required minlength="4" maxlength="160" value="${esc(originTopic)}" placeholder="z. B. Wie wurde ein Astrolabium verwendet?">
 <label for="origin-focus">Schwerpunkt (optional)</label><input id="origin-focus" name="focus" maxlength="160" value="${esc(originFocus)}" placeholder="z. B. Zeitablesung oder praktische Anwendung">
 <label for="origin-provider">Sprachmodell</label><select name="provider" id="origin-provider">
 ${originProviderOptions()}</select>
 <details${originProviderChoice==='local'?' open':''}><summary>Anbieter und Download</summary>
 <p>${esc(originModelRequirements())}</p>
 <label for="origin-endpoint">Lokale Serveradresse</label><input id="origin-endpoint" name="endpoint" type="url" value="${esc(originEndpoint)}">
 <p>Die Themensuche sendet den Suchbegriff an die deutschsprachige Wikipedia. Die Textgenerierung läuft lokal im gewählten Modell.</p></details>
 <label class="origin-check"><input name="consent" type="checkbox"${originConsent?' checked':''}> Internetrecherche und gegebenenfalls Modelldownload erlauben</label>
 ${originBusy?button('Abbrechen','origin-cancel','ghost'):'<button type="submit" class="primary">Recherchieren und Lektion erstellen</button>'}
 ${originModel&&!originBusy?button('Modell freigeben','origin-release','ghost'):''}</form>`;
 return heading('NOVA ORIGIN','Was möchtest du lernen?','Finde Quellen zu einem neuen Thema und erstelle daraus eine eigene Lernlektion.')
 +form+`<p role="status" id="origin-status">${esc(originStatus)}</p>`
 +(selected?originLesson(selected):'')
 +`<section class="card"><h2>Gespeicherte Themen</h2>
 ${button('ORIGIN-Sicherung exportieren','origin-export','ghost')}
 <label for="origin-import">ORIGIN-Sicherung importieren</label><input id="origin-import" type="file" accept=".json,application/json">
 ${row?.past.length?button('Rückgängig','origin-undo','ghost'):''}${row?.future.length?button('Änderung erneut anwenden','origin-redo','ghost'):''}
 ${items.filter(p=>row.meta[p.id].status==='active').map(p=>`<div class="line"><strong>${esc(p.content.title)}</strong><p>${esc(p.content.goal)}</p>${button('Öffnen','origin-open','primary',p.id)}${button('In Papierkorb','origin-trash','ghost',p.id)}</div>`).join('')||'<p>Erstellte Lektionen erscheinen hier.</p>'}
 <details><summary>Papierkorb</summary>${items.filter(p=>row.meta[p.id].status==='trash').map(p=>`<div class="line">${esc(p.content.title)} ${button('Wiederherstellen','origin-restore','ghost',p.id)}</div>`).join('')||'<p>Der Papierkorb ist leer.</p>'}</details></section>`;
}
function originLesson(pack){
 const hidden=originRow.meta[pack.id].hidden;
 return `<section class="card origin-lesson"><h2>${esc(pack.content.title)}</h2><p>${esc(pack.content.goal)}</p>
 <p>${pack.sources.length} Quellenabschnitte aus ${new Set(pack.sources.map(s=>s.revision)).size} Artikelrevisionen · ${pack.content.lessons.length} neue Lektion(en) · ${pack.content.lessons.length*2} Aktivitäten</p><p>KI-generiert · Quellenverweise und Aufgabenformat technisch geprüft · ${esc(pack.model)}. Fachliche Aussagen und Reihenfolgen können Fehler enthalten.</p>
 ${pack.attachment?'':button('Mehr neues Wissen generieren','origin-more','primary',pack.id)}
 ${pack.content.lessons.map((lesson,i)=>{
  const key=JSON.stringify([pack.id,i]);
  if(hidden.includes(String(i)))return `<div class="line"><strong>${esc(lesson.title)}</strong> ${button('Lektion wiederherstellen','origin-restore-lesson','ghost',key)}</div>`;
  const question=lesson.exercise, seq=lesson.sequence;
  const order=seq.steps.map((_,j)=>(j+1)%seq.steps.length).map(j=>`<option value="${j}">${esc(seq.steps[j])}</option>`).join('');
  return `<article>${lesson.title===pack.content.title?'':`<h3>${esc(lesson.title)}</h3>`}<p class="lesson-body">${esc(lesson.text)}</p>
  <p>Quellenabschnitte ${lesson.citations.map(id=>`${esc(pack.sources.find(s=>s.id===id)?.title||id)}`).join(' · ')}</p>
  <form data-origin-exercise="${i}" data-origin-package="${esc(pack.id)}"><fieldset><legend>${esc(question.prompt)}</legend>
  ${question.options.map((o,j)=>`<label class="origin-check"><input type="radio" name="answer" value="${j}" required>${esc(o)}</label>`).join('')}
  <button type="submit">Antwort prüfen</button><output aria-live="polite"></output></fieldset></form>
  <form data-origin-sequence="${i}" data-origin-package="${esc(pack.id)}"><fieldset><legend>${esc(seq.prompt)}</legend>${seq.steps.map((_,j)=>`<label>Position ${j+1}<select name="step" required><option value="">Bitte wählen</option>${order}</select></label>`).join('')}
  <button type="submit">Reihenfolge vergleichen</button><output aria-live="polite"></output></fieldset></form>${button('Lektion in Papierkorb','origin-hide-lesson','ghost',key)}${pack.attachment?intelligenceEntry('lesson:'+pack.id+':'+i):''}</article>`;
 }).join('')}
 <details><summary>Quellen und Revisionen</summary><p>Paket erstellt am ${esc(fmt(pack.createdAt))}. Ausschnitte aus der deutschsprachigen Wikipedia mit Attributionslink zur genauen Revision.</p>
 ${pack.sources.map(s=>`<article id="origin-${esc(s.id)}"><h3>${esc(s.title)}</h3><p>${esc(s.excerpt)}</p><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">Wikipedia · Revision ${s.revision}</a> · ${esc(s.license)}</article>`).join('')}</details></section>`;
}
async function originEdit(update){
 try{
  [originRow]=await NovaVault.transaction([originShelf],update);
 }catch(error){
  if($('intelligence-dialog')?.open)intelligenceStatus=error.message;
  else originStatus=error.message;
 }
 originRender();
 if($('intelligence-dialog')?.open)intelligenceRender();
}
function originExport(packages,filename){
 const meta=Object.fromEntries(packages.map(p=>[p.id,originRow.meta[p.id]]));
 foundryExport({version:1,format:'nova-origin',packages:packages.map(({entries,...pack})=>pack),meta},filename);
}
function originAction(action,id){
 if(!action.startsWith('origin-'))return false;
 if(action==='origin-cancel'){originBusy?.abort(new DOMException('Generierung abgebrochen.','AbortError'));return true;}
 if(action==='origin-release'){if(originBusy)return true;originModel?.close();originModel=null;originStatus='Modell freigegeben.';originRender();return true;}
 if(action==='origin-open'&&originRow?.packages[id]?.attachment){intelligenceOpen(originRow.packages[id].attachment.target,id);return true;}
 if(action==='origin-open'){originSelection=id;if(page==='origin')originRender();else nav('origin');return true;}
 if(action==='origin-export'){
  originExport(Object.values(originRow?.packages||{}),'nova-origin.json');return true;
 }
 if(action==='origin-trash'||action==='origin-restore')void originEdit(r=>NovaVault.change(r,id,action==='origin-trash'?'trash':'active'));
 if(action==='origin-hide-lesson'||action==='origin-restore-lesson'){
  const [packId,index]=JSON.parse(id);
  void originEdit(r=>{
   const meta=r.meta[packId];
   if(!meta||!r.packages[packId]?.content.lessons[index])return r;
   const key=String(index);
   const hidden=action==='origin-hide-lesson'?[...new Set([...meta.hidden,key])]:meta.hidden.filter(value=>value!==key);
   return NovaVault.edit(r,{[packId]:{...meta,hidden}});
  });
  return true;
 }
 if(action==='origin-undo'||action==='origin-redo')void originEdit(r=>NovaVault.history(r,action==='origin-redo'));
 if(action==='origin-more'){
  const topic=originRow?.packages[id]?.topic;
  if(topic){originTopic=topic;originFocus='';originRender();$('origin-focus')?.focus();}
 }
 return true;
}
async function originProvider(choice,endpoint,signal,progress){
 if(choice==='local')return NovaOriginModels.local(endpoint,signal);
 if(location.protocol==='file:')throw Error('Starte NOVA über HTTPS oder einen lokalen Webserver, um den Modell-Worker zu laden.');
 progress('WebGPU wird geprüft und das Modell wird vorbereitet.');
 const asset=document.querySelector('[data-origin-worker]');
 if(originModel?.id!==NovaOriginModels.browserModels[choice]?.id){
  originModel?.close();
  originModel=null;
 }
 originModel??=await NovaOriginModels.webLLM(asset?.href||new URL('app/origin-worker.js',location.href),signal,progress,choice);
 return originModel;
}
async function originSave(result,signal){
 if(!NovaOrigin.validPackage(result))throw Error('Das Paket besteht die Schema- und Referenzprüfung nicht.');
 [originRow]=await NovaVault.transaction([originShelf],r=>{
  if(signal.aborted)throw signal.reason;
  const compared=Object.values(r.packages);
  if(compared.some(p=>p.content.lessons.some(old=>result.content.lessons.some(l=>NovaOrigin.tooSimilar(old.text,l.text)))))throw Error('Eine sehr ähnliche Lektion ist bereits gespeichert.');
  if(result.attachment&&compared.some(p=>p.attachment?.target===result.attachment.target&&
   p.content.lessons.some(old=>result.content.lessons.some(l=>NovaOrigin.samePractice(old,l)))))throw Error('Eine ähnliche Übung ist in dieser Sektion bereits gespeichert.');
  return NovaVault.add(r,[{...result,entries:[]}]);
 });
}
async function originRun(form){
 if(originBusy)return;
 const data=new FormData(form);
 originTopic=String(data.get('topic')).trim();
 originFocus=String(data.get('focus')||'').trim();
 originProviderChoice=String(data.get('provider'));
 originEndpoint=String(data.get('endpoint'));
 originConsent=data.has('consent');
 if(!originConsent||!NovaOrigin.safeTopic(originTopic)){
  originStatus=!originConsent?'Bitte erlaube die Recherche ausdrücklich.':'Bitte gib ein geeignetes Bildungsthema ein.';
  originRender();return;
 }
 const controller=new AbortController();
 originBusy=controller;
 const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(600000)]);
 const progress=message=>{originStatus=message;if($('origin-status'))$('origin-status').textContent=message;};
 originRender();
 try{
  const provider=await originProvider(originProviderChoice,originEndpoint,signal,progress);
  const earlier=Object.values(originRow?.packages||{}).filter(p=>NovaOrigin.normalized(p.topic)===NovaOrigin.normalized(originTopic));
  const result=await NovaOrigin.generate({topic:originTopic,provider,signal,progress,earlier,focus:originFocus});
  progress('Die geprüfte Lektion wird gespeichert.');
  await originSave(result,signal);
  originSelection=result.id;
  originStatus='Die neue Lektion ist verfügbar.';
 }catch(error){
  if(signal.aborted){originModel?.close();originModel=null;}
  originStatus=error.name==='QuotaExceededError'?'Der Browserspeicher ist voll. Bestehende Inhalte bleiben erhalten.':error.message;
 }finally{originBusy=null;originRender();}
}
document.addEventListener('submit',event=>{
 const form=event.target;
 if(form.id==='origin-form'){event.preventDefault();void originRun(form);return;}
 const index=form.dataset.originExercise??form.dataset.originSequence;
 if(index===undefined)return;
 event.preventDefault();
 const lesson=originRow?.packages[form.dataset.originPackage]?.content.lessons[Number(index)];
 if(!lesson)return;
 const data=new FormData(form), out=form.querySelector('output');
 if(form.dataset.originExercise!==undefined){
  const q=lesson.exercise;
  out.textContent=(Number(data.get('answer'))===q.answer?'Richtig. ':'Lies die Begründung und die Quelle. ')+q.feedback;
 }else{
  const order=data.getAll('step');
  if(new Set(order).size!==order.length){out.textContent='Wähle jeden Schritt genau einmal.';return;}
  out.textContent=(order.every((v,i)=>Number(v)===i)?'Das entspricht der vorgeschlagenen Reihenfolge. ':'Vergleiche deine Reihenfolge mit dem Vorschlag. ')+lesson.sequence.explanation;
 }
});

document.addEventListener('change',async event=>{
 if(event.target.id!=='origin-import')return;
 const file=event.target.files?.[0];
 if(!file)return;
 try{
  if(file.size>8e6)throw Error('Sicherung größer als 8 MB.');
  const backup=JSON.parse(await file.text());
  if(backup?.format!=='nova-origin'||backup.version!==1||!Array.isArray(backup.packages)||
    !backup.packages.every(NovaOrigin.validPackage))throw Error('Ungültige ORIGIN-Sicherung.');
  const metadata={};
  if(backup.meta!==undefined&&(backup.meta===null||typeof backup.meta!=='object'||Array.isArray(backup.meta)))throw Error('Ungültiger Paketstatus.');
  for(const p of backup.packages){
   if(Object.hasOwn(backup.meta||{},p.id)){
    const state=backup.meta[p.id]?.status;
    if(!['active','trash'].includes(state))throw Error('Ungültiger Paketstatus.');
    const hidden=backup.meta[p.id].hidden;
    if(hidden!==undefined&&(!Array.isArray(hidden)||!hidden.every(i=>typeof i==='string'&&/^[0-3]$/.test(i)&&p.content.lessons[Number(i)])))throw Error('Ungültiger Lektionsstatus.');
    metadata[p.id]={status:state,name:'',hidden:[...new Set(hidden||[])]};
   }
  }
  if(!confirm(backup.packages.length+' geprüfte Pakete importieren?'))return;
  [originRow]=await NovaVault.transaction([originShelf],r=>NovaVault.add(r,backup.packages.map(p=>({...p,entries:[]})),metadata));
  originStatus='Import abgeschlossen. Identische Pakete wurden übersprungen.';
 }catch(error){originStatus=error.message;}
 originRender();
});

'use strict';

let intelligenceIndex;
let intelligenceTarget='', intelligencePackage='', intelligenceStatus='', intelligenceDraft=null, intelligenceActivity=null;
function intelligenceSections(){
 if(intelligenceIndex)return intelligenceIndex;
 const index=new Map(), topicIds=new Map();
 for(const s of subjects){
  const root='subject:'+s.id;
  index.set(root,{path:[s.title],children:s.topics.map(t=>t.title),parent:null});
  const visit=(t,parent,path)=>{
   const key='topic:'+s.id+':'+t.id;
   const next=[...path,t.title];
   index.set(key,{path:next,children:(t.children||[]).map(x=>x.title),parent});
   topicIds.set(s.id+':'+t.id,key);
   for(const child of t.children||[])visit(child,key,next);
  };
  for(const t of s.topics)visit(t,root,[s.title]);
 }
 for(const n of nodes){
  const parent=topicIds.get(n.subject+':'+n.id)||topicIds.get(n.subject+':'+n.topic)||'subject:'+n.subject;
  const path=index.get(parent).path;
  index.set('node:'+n.id,{path:path.at(-1)===n.title?path:[...path,n.title],parent,node:n});
 }
 intelligenceIndex=index;
 return index;
}
function intelligenceSection(target){
 if(!target.startsWith('lesson:'))return intelligenceSections().get(target);
 const [,packageId,index]=target.split(':');
 const pack=originRow?.packages[packageId], lesson=pack?.content.lessons[Number(index)];
 if(!lesson||!pack.attachment)return null;
 let root=pack;
 const seen=new Set([pack.id]);
 while(root.attachment?.target.startsWith('lesson:')){
  const [,id]=root.attachment.target.split(':');
  if(seen.has(id)||!originRow.packages[id])break;
  seen.add(id);
  root=originRow.packages[id];
 }
 return {path:[...pack.attachment.path,lesson.title].slice(-16),parent:pack.attachment.target,lesson,researchTopic:root.topic};
}
function intelligenceVisible(pack){
 const visited=new Set([pack.id]);
 let target=pack.attachment?.target;
 while(target?.startsWith('lesson:')){
  const [,id,index]=target.split(':');
  if(visited.has(id))return false;
  visited.add(id);
  const parent=originRow.packages[id], meta=originRow.meta[id];
  if(!parent?.content.lessons[Number(index)]||meta?.status!=='active'||meta.hidden.includes(index))return false;
  target=parent.attachment?.target;
 }
 return true;
}
function intelligencePacks(target){
 return Object.values(originRow?.packages||{}).filter(p=>p.attachment?.target===target);
}
function intelligenceExport(target){
 const children=[...intelligencePacks(target)], selected=new Map();
 for(const pack of children){
  if(selected.has(pack.id))continue;
  selected.set(pack.id,pack);
  for(const [index] of pack.content.lessons.entries())children.push(...intelligencePacks('lesson:'+pack.id+':'+index));
 }
 for(let parent=target;parent.startsWith('lesson:');){
  const [,id]=parent.split(':');
  const pack=originRow?.packages[id];
  if(!pack?.attachment||selected.has(id))break;
  selected.set(id,pack);
  parent=pack.attachment.target;
 }
 originExport([...selected.values()],'nova-ki-sektion.json');
}
function intelligenceLinks(target){
 return intelligencePacks(target).filter(p=>originRow.meta[p.id]?.status==='active')
  .map(p=>button(p.content.title,'origin-open','',p.id)).join('');
}
function intelligenceEntry(target){
 return `<div class="intelligence-entry">${button('Mit KI erweitern','intel-open','ghost',target)}<div class="actions" data-intel-links="${esc(target)}">${intelligenceLinks(target)}</div></div>`;
}
function intelligenceRefresh(){
 const links=new Map();
 for(const slot of document.querySelectorAll('[data-intel-links]')){
  const target=slot.dataset.intelLinks;
  if(!links.has(target))links.set(target,intelligenceLinks(target));
  if(slot.innerHTML!==links.get(target))slot.innerHTML=links.get(target);
 }
}
function intelligenceCatalog(section,activity){
 const n=section.node;
 return {
  children:section.children?.slice(0,12)||[],
  learningGoal:n?.goal,
  currentActivity:activity?{prompt:activity.prompt.slice(0,250),type:activity.type}:undefined,
  prerequisites:(n?.prerequisites||[]).slice(0,6).map(id=>node(id)?.title).filter(Boolean),
  existingText:String(section.lesson?.text||n?.explanation||'').slice(0,1000),
  existingTasks:(n?.items||[]).slice(0,5).map(q=>q.prompt.slice(0,140))
 };
}
function intelligenceSuggestions(section,active){
 const prerequisite=section.node?.prerequisites?.map(id=>node(id)?.title).find(Boolean);
 if(prerequisite)return [
  'Erkläre zuerst die Voraussetzung „'+prerequisite+'“. Zeige dann den Zusammenhang zu diesem Thema.',
  'Zeige ein neues Anwendungsbeispiel.'
 ];
 if(active.length)return [
  'Vertiefe einen Aspekt, den die gespeicherten Erweiterungen noch nicht erklären.',
  'Entwickle eine andere Übung zum gleichen Lernziel.'
 ];
 if(section.children?.length)return [
  'Vergleiche „'+section.children[0]+'“ mit einem verwandten Konzept.',
  'Entwickle ein zusätzliches Unterthema.'
 ];
 return ['Erkläre das Kernprinzip einfacher.','Zeige ein neues Anwendungsbeispiel.'];
}
function intelligenceOpen(target,packageId='',activity=null){
 if(!intelligenceSection(target))return;
 let dialog=$('intelligence-dialog');
 if(!dialog){
  dialog=document.createElement('dialog');
  dialog.id='intelligence-dialog';
  dialog.setAttribute('aria-labelledby','intelligence-title');
  document.body.append(dialog);
 }
 if(originBusy){
  if(!dialog.open&&intelligenceTarget===target)dialog.showModal();
  return;
 }
 intelligenceTarget=target;
 intelligencePackage=packageId;
 intelligenceActivity=activity;
 const previous=intelligencePacks(target).filter(p=>originRow.meta[p.id]?.status==='active').at(-1)?.attachment;
 intelligenceDraft=activity?{request:'Erkläre die Methode für diese Aufgabe an einem neuen Beispiel.'}:
  previous?{request:previous.request,level:previous.level,kind:previous.kind}:null;
 intelligenceStatus='';
 intelligenceRender();
 if(!dialog.open)dialog.showModal();
}
function intelligenceHistoryApplies(row,redo,target){
 const operation=(redo?row?.future:row?.past)?.at(-1);
 return !!operation&&Object.keys(operation.after).every(id=>row.packages[id]?.attachment?.target===target);
}
function intelligenceRender(){
 const dialog=$('intelligence-dialog'), section=intelligenceSection(intelligenceTarget);
 if(!dialog||!section)return;
 const draft=intelligenceDraft||{};
 const items=intelligencePacks(intelligenceTarget);
 const cached=items.filter(p=>originRow.meta[p.id]?.status==='active').at(-1)?.sources;
 const active=items.filter(p=>originRow.meta[p.id]?.status==='active');
 const trash=items.filter(p=>originRow.meta[p.id]?.status==='trash');
 const open=active.find(p=>p.id===intelligencePackage);
 const options=(values,current)=>values.map(v=>`<option${v===current?' selected':''}>${esc(v)}</option>`).join('');
 const suggestions=intelligenceSuggestions(section,active);
 const parent=intelligenceTarget.startsWith('lesson:')&&section.parent;
 dialog.innerHTML=`<header class="row between"><h2 id="intelligence-title">Mit KI erweitern</h2>${button('Schließen','intel-close','ghost')}</header>
 <p>${esc(section.path.join(' › '))}</p>
 ${intelligenceActivity?`<p>${esc(intelligenceActivity.prompt)}</p>`:''}
 ${parent?button('‹ Übergeordnete Sektion','intel-open','ghost',parent):''}
 <form id="intelligence-form" class="origin-form">
 <label for="intel-request">Was möchtest du zu diesem Thema zusätzlich lernen?</label>
 <textarea id="intel-request" name="request" autofocus required minlength="3" maxlength="2000" rows="4" placeholder="Beschreibe, was du vertiefen oder üben möchtest.">${esc(draft.request||'')}</textarea>
 <div class="actions">${suggestions.map(value=>button(value,'intel-suggest','ghost',value)).join('')}</div>
 <details${draft.kind&&draft.kind!=='Ausgewogen'?' open':''}><summary>Inhalt, Niveau und Sprachmodell</summary>
 <label for="intel-kind">Schwerpunkt</label><select id="intel-kind" name="kind">${options(NovaOrigin.kinds,draft.kind)}</select>
 <label for="intel-level">Niveau</label><select id="intel-level" name="level">${options(NovaOrigin.levels,draft.level)}</select>
 <label for="intel-count">Kapitel für diesen Durchlauf</label><select id="intel-count" name="count">${options(['1','2','4'],draft.count)}</select>
 <label for="intel-provider">Anbieter</label><select id="intel-provider" name="provider">
 ${originProviderOptions()}</select>
 <p>${esc(originModelRequirements())}</p>
 <label for="intel-endpoint">Lokale Serveradresse</label><input id="intel-endpoint" name="endpoint" type="url" value="${esc(originEndpoint)}">
 </details>
 ${cached?`<label class="origin-check"><input name="useSavedSources" type="checkbox"${draft.useSavedSources?' checked':''}> Gespeicherte Quellen dieser Sektion verwenden</label>`:''}
 <p>Bei einer neuen Recherche erhält Wikipedia den Namen der ausgewählten oder übergeordneten Sektion. Dein Lernwunsch und der Abschnittskontext gehen an das gewählte lokale Modell. Pro Kapitel sind eine Auswahlfrage und eine Sortieraufgabe verfügbar.</p>
 <label class="origin-check"><input name="consent" type="checkbox" required${draft.consent?' checked':''}> Gewählte Recherche und gegebenenfalls Modelldownload erlauben</label>
 ${originBusy?button('Abbrechen','origin-cancel','ghost'):'<button type="submit" class="primary">Generieren</button>'}
 ${originModel&&!originBusy?button('Browsermodell freigeben','intel-release','ghost'):''}
 </form>
 <p id="intelligence-status" role="status">${esc(intelligenceStatus)}</p>
 ${open?originLesson(open):''}
 <section><h3>Generierte Inhalte</h3>
 ${active.map(p=>`<div class="line">${button(p.content.title,'origin-open','',p.id)} ${button('In Papierkorb','origin-trash','ghost',p.id)}</div>`).join('')||'<p>Für diese Sektion sind noch keine Erweiterungen gespeichert.</p>'}
 ${intelligenceHistoryApplies(originRow,false,intelligenceTarget)?button('Rückgängig','intel-undo','ghost',intelligenceTarget):''}
 ${intelligenceHistoryApplies(originRow,true,intelligenceTarget)?button('Wiederholen','intel-redo','ghost',intelligenceTarget):''}
 ${items.length?button('KI-Sektion exportieren','intel-export','ghost',intelligenceTarget):''}
 ${trash.length?`<details><summary>Papierkorb</summary>${trash.map(p=>`<div class="line">${esc(p.content.title)} ${button('Wiederherstellen','origin-restore','ghost',p.id)}</div>`).join('')}</details>`:''}
 </section>`;
}
function intelligenceAction(action,id){
 if(action==='intel-open'){intelligenceOpen(id);return true;}
 if(action==='intel-task'){
  const n=node(session?.tasks[session.index]?.node), q=n&&getItem(n,session.tasks[session.index]?.item);
  if(q&&session.mode!=='exam')intelligenceOpen('node:'+n.id,'',q);
  return true;
 }
 if(action==='intel-export'){intelligenceExport(id);return true;}
 if(action==='intel-release'){
  if(!originBusy){originModel?.close();originModel=null;intelligenceStatus='Browsermodell freigegeben.';intelligenceRender();}
  return true;
 }
 if(action==='intel-suggest'){
  const field=$('intel-request');field.value=id;field.focus();return true;
 }
 if(action==='intel-undo'||action==='intel-redo'){
  const redo=action==='intel-redo';
  void originEdit(row=>intelligenceHistoryApplies(row,redo,id)?NovaVault.history(row,redo):row);
  return true;
 }
 if(action==='intel-close'){$('intelligence-dialog')?.close();return true;}
 return false;
}
document.addEventListener('submit',async event=>{
 if(event.target.id!=='intelligence-form')return;
 event.preventDefault();
 if(originBusy)return;
 const data=new FormData(event.target);
 const target=intelligenceTarget, section=intelligenceSection(target);
 if(!section)return;
 const draft={request:String(data.get('request')).trim(),level:data.get('level'),kind:data.get('kind'),count:data.get('count'),consent:data.has('consent'),useSavedSources:data.has('useSavedSources')};
 intelligenceDraft=draft;
 const {request,level,kind}=draft;
 const attachment={target,path:section.path,request,level,kind};
 const topic=section.path.at(-1);
 if(!draft.consent||!NovaOrigin.validAttachment(attachment)||!NovaOrigin.safeTopic(topic)){
  intelligenceStatus='Bitte gib einen geeigneten Bildungsauftrag ein und erlaube die Recherche.';
  intelligenceRender();return;
 }
 originProviderChoice=data.get('provider');
 originEndpoint=data.get('endpoint');
 const controller=new AbortController();
 originBusy=controller;
 const stepSignal=()=>AbortSignal.any([controller.signal,AbortSignal.timeout(600000)]);
 let signal=stepSignal();
 const count=['1','2','4'].includes(draft.count)?Number(draft.count):1;
 let saved=0;
 const progress=message=>{
  intelligenceStatus=`Kapitel ${Math.min(saved+1,count)} von ${count} · ${message}`;
  if($('intelligence-status'))$('intelligence-status').textContent=intelligenceStatus;
 };
 intelligenceRender();
 try{
  const provider=await originProvider(originProviderChoice,originEndpoint,signal,progress);
  const catalog=intelligenceCatalog(section,intelligenceActivity);
  const storedSources=draft.useSavedSources?
   intelligencePacks(target).filter(p=>originRow.meta[p.id]?.status==='active').at(-1)?.sources:null;
  if(draft.useSavedSources&&!storedSources)throw Error('Für diese Sektion sind keine Quellen gespeichert.');
  for(let i=0;i<count;i++){
   signal=stepSignal();
   const earlier=intelligencePacks(target);
   const result=await NovaOrigin.generate({topic,researchTopic:section.researchTopic||topic,provider,signal,progress,earlier,attachment,catalog,storedSources});
   progress('Das validierte Kapitel wird gespeichert.');
   await originSave(result,signal);
   intelligencePackage=result.id;
   saved++;
   intelligenceRefresh();
  }
  intelligenceStatus=`${saved} Kapitel gespeichert. Größere Aufträge kannst du hier in weiteren Durchläufen fortsetzen.`;
 }catch(error){
  if(signal.aborted){originModel?.close();originModel=null;}
  const message=error.name==='TimeoutError'?'Das Modell oder die Recherche hat das Zeitlimit für dieses Kapitel erreicht.':
   error.name==='QuotaExceededError'?'Der Browserspeicher ist voll.':error.message;
  intelligenceStatus=(saved?`${saved} Kapitel gespeichert. `:'')+message;
 }finally{originBusy=null;intelligenceRender();}
});

(async()=>{try{const errors=[...E.validate(CAT,DATA),...AssessmentEngine.validate(NOVA_ASSESSMENTS,CAT)];if(errors.length)throw Error('Inhaltsprüfung: '+errors.slice(0,5).join('; '));let p=location.hash.slice(1);if(navs.some(n=>n[0]===p))page=p;await openDB();render()}catch(err){console.error('NOVA startup',err);$('app').textContent='NOVA konnte nicht vollständig starten: '+err.message;}})();
