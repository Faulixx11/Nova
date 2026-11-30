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
