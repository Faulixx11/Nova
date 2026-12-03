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
