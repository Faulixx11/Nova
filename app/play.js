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
 while(chosen.length<Math.max(1,Math.min(20,Number(count)||8))){let eligible=pool.filter(x=>!families.has(x.family));if(!eligible.length)break;eligible.sort((a,b)=>(perSubject.get(a.subject)||0)-(perSubject.get(b.subject)||0)||(perNode.get(a.node)||0)-(perNode.get(b.node)||0)||a.rank-b.rank||a.tie-b.tie);let x=eligible[0];chosen.push(x);families.add(x.family);perNode.set(x.node,(perNode.get(x.node)||0)+1);perSubject.set(x.subject,(perSubject.get(x.subject)||0)+1)}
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
function playView(){
 if(!playEnabled())return heading('NOVA PLAY','Spielmodus deaktiviert','Dein Lernfortschritt bleibt erhalten.')+button('Einstellungen','nav','primary','settings');
 let p=playPoints(nodes,state);
 return heading('NOVA PLAY','Dein Wissensabenteuer','Freiwillige Missionen ohne Zeitdruck, Strafmechanismen oder tägliche Pflicht.')+
 '<section class="card play-hero"><div><div class="eyebrow">Entdecken · Anwenden · Meistern</div><h2>Level '+p.level+'</h2><p>'+p.xp+' XP aus '+p.count+' unterschiedlichen selbstständig richtig gelösten Aufgabenfamilien.</p><div class="bar" role="progressbar" aria-label="XP zum nächsten Level" aria-valuenow="'+p.progress+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+p.progress+'%"></span></div><small>'+p.progress+' / 100 XP · '+p.subjects+' Wissensgebiete mit selbstständigen Lösungen</small></div><span class="play-orbit" aria-hidden="true">✦</span></section>'+
 '<div class="card play-controls"><div><label for="playSubject">Fach für Quest, Boss und Mastery</label><select id="playSubject">'+subjects.map(s=>'<option value="'+s.id+'" '+(state.goals[0]===s.id?'selected':'')+'>'+esc(s.title)+'</option>').join('')+'</select></div><div><label for="playCount">Aufgaben pro Mission</label><select id="playCount"><option value="5">5</option><option value="8" selected>8</option><option value="12">12</option></select></div></div>'+
 '<h2>Missionen</h2><div class="play-grid">'+PLAY_MODES.map(([id,t,d],i)=>'<article class="card play-mode"><span class="eyebrow">MISSION '+String(i+1).padStart(2,'0')+'</span><h3>'+esc(t)+'</h3><p>'+esc(d)+'</p>'+button('Öffnen','playLaunch','primary',id)+'</article>').join('')+'</div>'+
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
 if(!action.startsWith('play'))return false;if(!playEnabled())return true;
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
if(typeof module!=='undefined'&&module.exports)module.exports={planPlay,playPoints,labModel};
