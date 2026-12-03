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
