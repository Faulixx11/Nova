'use strict';

const NovaDistrict = (() => {
 const buildings = [
  {id:'archive',name:'Himmelsarchiv',title:'Karten und Erinnerungen',color:'#f9ba72',starts:1,cost:[1,1],description:'Die alten Karten ergeben zusammen den Weg zum Leuchtturm.'},
  {id:'mill',name:'Windwerk',title:'Energie für die Insel',color:'#7aefe2',cost:[2,0],description:'Die Windräder liefern Energie für Werkstatt und Häuser.'},
  {id:'garden',name:'Glasgarten',title:'Wasser und Pflanzen',color:'#b8ee85',cost:[2,0],description:'Hier wird Regenwasser für die Pflanzen gesammelt.'},
  {id:'workshop',name:'Werkstatt',title:'Neue Bauweisen',color:'#ff9d87',cost:[2,1],description:'Mechanik hilft, die schwimmenden Inseln zu verbinden.'},
  {id:'observatory',name:'Sternwarte',title:'Signale am Himmel',color:'#bcabff',cost:[2,1],description:'Die Sternwarte liest Lichtsignale aus der Ferne.'},
  {id:'harbor',name:'Lufthafen',title:'Reisen zwischen Inseln',color:'#8cc8ff',cost:[2,2],description:'Hier ankern die ersten Luftschiffe der Siedlung.'},
  {id:'houses',name:'Wohnterrassen',title:'Platz für die Besatzung',color:'#f4b7a5',cost:[2,0],description:'Die höheren Terrassen geben den Neuankömmlingen Platz.'},
  {id:'beacon',name:'Nordlicht',title:'Der Leuchtturm',color:'#ffe6a2',cost:[3,2],description:'Das Licht weist Luftschiffen den sicheren Weg durch die Wolken.'}
 ];
 const byBuilding = new Map(buildings.map(b=>[b.id,b]));
 const chapters = [
  {id:'landfall',title:'Die letzte Karte',speaker:'Mira · Kartografin',story:'Der Sturm hat alle Karten bis auf einen Fetzen mitgenommen. Darauf ist diese Insel verzeichnet. Wenn wir ein Windwerk bauen, können wir das Archiv wieder mit Energie versorgen.',
   objective:'Baue das Windwerk.',needs:[['mill',1]],requires:[['mill',0]],reward:[1,0]},
  {id:'signal',title:'Ein Licht in den Wolken',speaker:'Ivo · Funker',story:'Seit heute Morgen blinkt ein Licht auf der Nachbarinsel. Wasser und Vorräte reichen bald nur noch für einen Flug. Der Glasgarten verschafft uns Zeit, während die Werkstatt den Empfänger repariert.',
   objective:'Baue den Glasgarten und die Werkstatt.',needs:[['garden',1],['workshop',1]],requires:[['garden',1],['workshop',1]],reward:[1,1]},
  {id:'coordinates',title:'Die zweite Stimme',speaker:'Mira · Kartografin',story:'Das Blinken war eine Nachricht. Ein Luftschiff hat die Richtung verloren. Wir brauchen die Sternwarte für die Koordinaten und ein höheres Archiv, um die Nachricht mit der alten Karte abzugleichen.',
   objective:'Baue die Sternwarte und verbessere das Archiv auf Stufe 2.',needs:[['observatory',1],['archive',2]],requires:[['observatory',2]],reward:[1,1]},
  {id:'crossing',title:'Über dem Wolkenmeer',speaker:'Ivo · Funker',story:'Die Koordinaten stimmen. Unter der Wolkendecke stehen noch die Pfeiler der alten Brücke. Ein Lufthafen und ein stärkeres Windwerk geben uns die Reichweite für den ersten Flug.',
   objective:'Baue den Lufthafen und verbessere das Windwerk auf Stufe 2.',needs:[['harbor',1],['mill',2]],requires:[['harbor',3]],reward:[1,1]},
  {id:'home',title:'Heimwärts zum Nordlicht',speaker:'Mira · Kartografin',story:'Wir haben das Luftschiff gefunden. Seine Besatzung wartet auf ein Zeichen und braucht einen Ort zum Bleiben. Schalte das Nordlicht ein und errichte die Wohnterrassen.',
   objective:'Baue die Wohnterrassen und den Leuchtturm Nordlicht.',needs:[['houses',1],['beacon',1]],requires:[['beacon',4]],reward:[0,0]}
 ];
 const mission=(node,item,title,chapter,splitter=false)=>({node,item,title,chapter,reward:splitter?[1,1]:[1,0]});
 const missions=[
  mission('s11-n1','s11-n1-i1','Holzvorräte einschätzen',0),
  mission('s11-n1','s11-n1-i2','Fläche für das Windwerk berechnen',0),
  mission('s12-n1','s12-n1-i1','Die unbekannte Materialmenge bestimmen',0),
  mission('s16-n1','s16-n1-i1','Messwerte zusammenfassen',0,true),
  mission('s11-n1','s11-n1-06-a','Den Preis für Glaspaneele berechnen',1),
  mission('s21-k13-ecosystem-energy-lesson','s21-k13-ecosystem-energy-lesson-q2','Energie im Glasgarten verfolgen',1,true),
  mission('s12-n1','s12-n1-i2','Die Werkstattlieferung aufteilen',1),
  mission('s19-n1','s19-n1-06-a','Die Frequenz des Empfängers berechnen',1,true),
  mission('s16-n1','s16-n1-i2','Ein stabiles Messsignal bestimmen',2,true),
  mission('s19-k12-oscillator-parameter-lesson','s19-k12-oscillator-parameter-lesson-q1','Die Dauer eines Signals berechnen',2),
  mission('s19-k12-oscillator-parameter-lesson','s19-k12-oscillator-parameter-lesson-q2','Das Sternwarten-Modell kalibrieren',2,true),
  mission('s11-n1','s11-n1-i3','Zwei Änderungen im Archiv abgleichen',2),
  mission('s97-v05-2','s97-v05-2-i1','Einen Zeitpuffer für den Flug einplanen',3,true),
  mission('s71-n1','s71-n1-07-recall','Einen Preis für die Hafenlieferung bestimmen',3),
  mission('s19-n1','s19-n1-07-recall','Die Frequenz des Flugmessers auswerten',3,true),
  mission('s12-n1','s12-n1-i3','Die Reichweite aus Messwerten ableiten',3),
  mission('s11-t5-grundlagen','s11-t5-grundlagen-i2','Den Anteil für die Wohnterrassen berechnen',4,true),
  mission('s19-k12-oscillator-parameter-lesson','s19-k12-oscillator-parameter-lesson-q3','Eine Feder am Leuchtturm testen',4,true)
 ];
 const missionItems=new Set(missions.map(m=>m.item));
 const byChapter=new Map(chapters.map((chapter,i)=>[chapter.id,i]));
 const requirements=new Map(chapters.flatMap(chapter=>chapter.requires));
 const plots=buildings.map(({id})=>id);
 const complete=(levels,chapter)=>chapter.needs.every(([id,level])=>levels[id]>=level);
 const cost=(building,level)=>[building.cost[0]+level,building.cost[1]+Number(level===2)];
 function replay(attempts=[],actions={},versions){
  const level=Object.fromEntries(buildings.map(b=>[b.id,b.starts||0]));
  const positions=plots.slice();
  const proven=attempts.filter(a=>a.score===1&&!a.hint&&a.weight>=.99&&
   (!versions||versions.get(a.node)===a.version));
  const successes=new Set(proven.map(a=>a.node+':'+a.item));
  const extra=new Set(proven.filter(a=>!missionItems.has(a.item)).map(a=>a.node+':'+a.family)).size;
  const materials=[Math.floor(extra/3),Math.floor(extra/5)], entries=[], applied=new Set();
  let chapter=0;
  const collected=new Set();
  function unlockMissions(){
   for(const mission of missions){
    if(mission.chapter>chapter||collected.has(mission.item)||!successes.has(mission.node+':'+mission.item))continue;
    collected.add(mission.item);
    materials[0]+=mission.reward[0];materials[1]+=mission.reward[1];
   }
  }
  unlockMissions();
  const ordered=Object.values(actions).filter(validAction)
   .sort((a,b)=>a.order-b.order||a.id.localeCompare(b.id));
  for(const action of ordered){
   if(applied.has(action.id))continue;
   applied.add(action.id);
   if(action.type==='story'){
    const current=chapters[chapter];
    if(byChapter.get(action.target)!==chapter||!current||!complete(level,current))continue;
    materials[0]+=current.reward[0];materials[1]+=current.reward[1];
    entries.push(action.id);chapter++;unlockMissions();
   }else if(action.type==='swap'){
    if(action.target===action.with)continue;
    const i=positions.indexOf(action.target),j=positions.indexOf(action.with);
    [positions[i],positions[j]]=[positions[j],positions[i]];entries.push(action.id);
   }else{
    const b=byBuilding.get(action.target),old=level[b.id];
    const price=cost(b,old);
    if(old!==action.level||old>=3||chapter<(requirements.get(b.id)||0)||price.some((n,i)=>n>materials[i]))continue;
    materials[0]-=price[0];materials[1]-=price[1];level[b.id]++;
    entries.push(action.id);
   }
  }
  return {level,positions,chapter,materials,entries,collected,extra};
 }
 function validAction(a){
  if(!a||typeof a.id!=='string'||!a.id||a.id.length>120||!Number.isSafeInteger(a.order)||a.order<0)return false;
  if(a.type==='story')return byChapter.has(a.target);
  if(!byBuilding.has(a.target))return false;
  if(a.type==='swap')return byBuilding.has(a.with)&&a.with!==a.target;
  return a.type==='build'&&Number.isInteger(a.level)&&a.level>=0&&a.level<3;
 }
 function transact(attempts,actions,action,versions){
  if(!validAction(action)||Object.hasOwn(actions,action.id))return null;
  const command={...actions,[action.id]:action};
  return replay(attempts,command,versions).entries.includes(action.id)?command:null;
 }
 function validate(nodes){
  const index=new Map(nodes.map(n=>[n.id,n]));
  const items=new Set();
  return missions.flatMap(m=>{
   const n=index.get(m.node), q=n?.items.find(i=>i.id===m.item);
   if(!q||!['number','free'].includes(q.type)||items.has(q.family))return [m.item];
   items.add(q.family);
   return [];
  });
 }
 return {buildings,chapters,missions,byBuilding,requirements,plots,complete,cost,replay,validAction,transact,validate};
})();
if(typeof module!=='undefined')module.exports=NovaDistrict;
