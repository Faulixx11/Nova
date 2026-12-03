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
