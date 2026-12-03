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
