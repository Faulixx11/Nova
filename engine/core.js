/* Pure, reusable learning engine. Draft evidence is never a certified competency. */
const Engine=(()=>{
const DIM=['Verständnis','Abruf','Anwendung','Transfer','Langzeitstabilität']; const day=86400000;
const initial=()=>({schemaVersion:1,goals:[],paused:[],seen:{},attempts:[],reviews:{},flashcardReviews:{},notes:[],minutes:15,retention:.9});
const normalize=v=>String(v).normalize('NFC').trim().toLocaleLowerCase('de').replace(/[’‘]/g,"'").replace(/\s+/g,' ');
const isStructured=q=>['multi','order','match','cloze'].includes(q?.type);
const isRetrieval=q=>['free','number'].includes(q?.type);
const parseStructured=answer=>{try{const a=JSON.parse(answer);return Array.isArray(a)?a:[]}catch{return []}};
const validIndex=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
const unique=a=>new Set(a).size===a.length;
const textList=a=>Array.isArray(a)&&a.length>0&&a.length<=10&&a.every(x=>typeof x==='string'&&x.trim()&&x.length<=1000);
function validStructured(q){
 if(!isStructured(q))return true;
 if(q.type==='cloze')return Array.isArray(q.parts)&&q.parts.length>=2&&q.parts.length<=11&&q.parts.every(x=>typeof x==='string')&&Array.isArray(q.blanks)&&q.blanks.length===q.parts.length-1&&q.blanks.every(textList);
 if(!textList(q.options)||q.options.length<2||!unique(q.options.map(normalize))||!Array.isArray(q.solution)||!q.solution.every(v=>validIndex(v,q.options.length)))return false;
 if(q.type==='multi')return q.solution.length>=2&&q.solution.length<q.options.length&&unique(q.solution);
 if(q.type==='order')return q.solution.length===q.options.length&&unique(q.solution);
 return textList(q.left)&&q.solution.length===q.left.length;
}
function structuredComplete(q,answer){
 if(!isStructured(q))return !!String(answer).trim();
 if(!validStructured(q))return false;
 const a=parseStructured(answer);
 if(q.type==='cloze')return a.length===q.blanks.length&&a.every(x=>typeof x==='string'&&x.trim());
 if(q.type==='multi')return a.length>0&&unique(a)&&a.every(x=>validIndex(x,q.options.length));
 return a.length===q.solution.length&&a.every(x=>validIndex(x,q.options.length))&&(q.type!=='order'||unique(a));
}
function structuredGrade(q,answer){
 if(!structuredComplete(q,answer))return null;const a=parseStructured(answer);
 if(q.type==='cloze')return Number(a.every((x,i)=>q.blanks[i].some(v=>normalize(v)===normalize(x))));
 if(q.type==='multi')return Number(a.length===q.solution.length&&a.every(x=>q.solution.includes(x)));
 return Number(a.every((x,i)=>x===q.solution[i]));
}
function displayAnswer(q,answer){
 if(!isStructured(q)||!answer)return String(answer||'');
 const a=parseStructured(answer);if(q.type==='cloze')return a.map(x=>typeof x==='string'?x:'—').join(' / ');
 return a.map((v,i)=>(q.type==='match'?(q.left[i]||'')+': ':'')+(validIndex(v,q.options.length)?q.options[v]:'—')).join(' · ');
}
function grade(q,answer){if(isStructured(q))return structuredGrade(q,answer);const x=normalize(answer); if(!x||q.type==='open')return null;if(q.type==='number'){if(!/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(x))return null;return q.answers.some(a=>Math.abs(Number(a.replace(',','.'))-Number(x.replace(',','.')))<1e-8)?1:0;}if(q.type==='choice'&&!q.options.some(o=>normalize(o)===x))return null;return q.answers.some(a=>normalize(a)===x)?1:q.type==='free'&&!q.strictAnswer?null:0;}
function record(state,node,item,answer,hint,now=Date.now(),id=globalThis.crypto?.randomUUID?.()||String(now)+'-'+Math.random(),mode='learn'){
 if(state.attempts.some(a=>a.id===id))return state;let score=grade(item,answer);const repeat=state.attempts.some(a=>a.node===node.id&&a.version===node.version&&a.family===item.family&&a.score===1&&!a.hint);const weight=score===null?0:Math.min(isRetrieval(item)?1:.35,hint?.25:1,repeat?.2:1);const priorIndependent=state.attempts.filter(a=>a.node===node.id&&a.version===node.version&&a.item===item.id&&a.score===1&&!a.hint).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0];const delayed=!!(priorIndependent&&!hint&&score!==null&&isRetrieval(item)&&now-Date.parse(priorIndependent.at)>=day);let a={id,delayed,node:node.id,item:item.id,family:item.family,version:node.version,dimension:item.type==='choice'?'Verständnis':item.dimension,score,weight,hint:!!hint,at:new Date(now).toISOString(),mode,status:node.status};let reviews={...state.reviews};if(score!==null && isRetrieval(item)){const reviewId=item.reviewKey||item.id;const old=reviews[reviewId];reviews[reviewId]=memorySchedule(old,node,item,score,hint,now,state.retention??.9);}return {...state,attempts:[...state.attempts,a],reviews};}
// FSRS-6 published memory equations, default parameters; NOVA-specific interval policy.
// Reference: https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm/171208dfc00744516f2aa6305c5232582006a9f9
const W=[0.2172,1.1771,3.2602,16.1507,7.0114,0.57,2.0966,0.0069,1.5261,0.112,1.0178,1.849,0.1133,0.3127,2.2934,0.2191,3.0004,0.7536,0.3332,0.1437,0.2];
const F=Math.pow(.9,-1/W[20])-1,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),d0=g=>W[4]-Math.exp(W[5]*(g-1))+1;
function recall(r,now=Date.now()){
 if(!r?.memory||!Number.isFinite(r.stability)||r.stability<=0||!Number.isFinite(Date.parse(r.last)))return null;
 const t=Math.max(0,(now-Date.parse(r.last))/day)/r.stability;
 return r.memory==='fsrs6-v1'?Math.pow(1+F*t,-W[20]):Math.pow(.9,t);
}
function interval(stability,retention=.9,memory='fsrs6-v1'){
 return memory==='fsrs6-v1'?stability*(Math.pow(retention,-1/W[20])-1)/F:stability*Math.log(retention)/Math.log(.9);
}
function memorySchedule(old,node,item,score,hint,now,retention=.9,rating='Good'){
 const prev=old?.version===node.version?old:null,prior=prev?.memory==='fsrs6-v1'&&recall(prev,now)!==null?prev:null;
 const independent=score===1&&!hint,g=independent?({Hard:2,Good:3,Easy:4}[rating]||3):1;
 let stability=W[g-1],difficulty=clamp(d0(g),1,10);
 if(prior){
  const s=prior.stability,d=prior.difficulty,t=Math.max(0,(now-Date.parse(prior.last))/day),r=recall(prior,now);
  difficulty=clamp(W[7]*d0(4)+(1-W[7])*(d-W[6]*(g-3)*(10-d)/9),1,10);
  if(t<1){
   let multiplier=Math.exp(W[17]*(g-3+W[18]))*Math.pow(s,-W[19]);
   if(g>=3)multiplier=Math.max(1,multiplier);if(g===1)multiplier=Math.min(1,multiplier);
   stability=s*multiplier;
  }else if(g===1){
   stability=Math.min(s,W[11]*Math.pow(d,-W[12])*(Math.pow(s+1,W[13])-1)*Math.exp(W[14]*(1-r)));
  }else{
   stability=s*(1+Math.exp(W[8])*(11-d)*Math.pow(s,-W[9])*(Math.exp(W[10]*(1-r))-1)*(g===2?W[15]:1)*(g===4?W[16]:1));
  }
 }
 stability=clamp(stability,.01,3650);
 // Legacy model states are not reinterpreted as FSRS states: migrate on the next actual answer.
 // Local policy: short Again step; fractional day intervals; maximum ten years.
 const days=g===1?10/1440:clamp(interval(stability,retention),.04,3650);
 return {node:node.id,item:item.reviewKey||item.id,version:node.version,streak:independent?(prev?.streak||0)+1:0,due:new Date(now+days*day).toISOString(),last:new Date(now).toISOString(),stability,difficulty,memory:'fsrs6-v1',kind:item.dimension==='Abruf'?'Fakt/Abruf':'Anwendung',lapses:(prev?.lapses||0)+(g===1?1:0),lastResult:['','Again','Hard','Good','Easy'][g]};
}

/* Dedicated self-assessed recall: scheduling is shared, competence evidence is not. */
function validFlashcardReviews(records){
 if(!records||typeof records!=='object'||Array.isArray(records))return false;
 return Object.entries(records).every(([id,r])=>r&&typeof r==='object'&&id===r.item&&typeof r.node==='string'&&Number.isInteger(r.version)&&r.version>0&&Number.isInteger(r.streak)&&r.streak>=0&&Number.isInteger(r.lapses)&&r.lapses>=0&&r.memory==='fsrs6-v1'&&Number.isFinite(r.stability)&&r.stability>0&&r.stability<=3650&&Number.isFinite(r.difficulty)&&r.difficulty>=1&&r.difficulty<=10&&Number.isFinite(Date.parse(r.last))&&Number.isFinite(Date.parse(r.due))&&['Again','Hard','Good','Easy'].includes(r.lastResult));
}

/* Vocabulary identity is language + headword + meaning. Generic recall cards are not vocabulary. */
function vocabularyKey(card,language){
 const v=card?.vocabulary,clean=x=>typeof x==='string'?x.normalize('NFKC').trim().replace(/\s+/g,' '):'';
 if(!v||typeof v!=='object'||Array.isArray(v)||!clean(v.language)||!clean(v.lemma)||!clean(v.sense)||!clean(v.translation)||clean(v.language)!==clean(language)||clean(card.back)!==clean(v.translation)||!clean(card.front)||!clean(card.front).includes(clean(v.lemma)))return null;
 return JSON.stringify([clean(v.language).toLocaleLowerCase('de'),clean(v.lemma),clean(v.sense).toLocaleLowerCase('de')]);
}
function vocabularyMetrics(catalog,data){
 const subjects=new Map((catalog.subjects||[]).filter(s=>s.category===1).map(s=>[s.id,s.title])),seen=new Set(),byLanguage={};let invalid=0,duplicates=0;
 for(const n of data.nodes||[]){
  if(['rejected','archived','needs_review'].includes(n.status))continue;
  for(const card of Array.isArray(n.flashcards)?n.flashcards:[]){
   if(card?.vocabulary===undefined)continue;
   const key=vocabularyKey(card,subjects.get(n.subject));
   if(!key){invalid++;continue}
   if(seen.has(key)){duplicates++;continue}
   seen.add(key);byLanguage[card.vocabulary.language]=(byLanguage[card.vocabulary.language]||0)+1;
  }
 }
 return {count:seen.size,byLanguage,invalid,duplicates};
}

function flashcardQueue(state,nodes,subjectId=null,now=Date.now(),limit=20,kind='all'){
 const due=[],fresh=[],reviews=state.flashcardReviews||{},paused=new Set(state.paused||[]);
 for(const n of nodes){
  if(paused.has(n.id)||['rejected','archived','needs_review'].includes(n.status)||(subjectId!==null&&n.subject!==Number(subjectId)))continue;
  for(const card of n.flashcards||[]){
   if(kind==='vocabulary'&&!card.vocabulary||kind==='knowledge'&&card.vocabulary)continue;
   const r=Object.hasOwn(reviews,card.id)?reviews[card.id]:null;
   const previous=r?.version===n.version&&r.node===n.id?r:null;
   const entry={node:n,card,review:previous};
   if(!previous)fresh.push(entry);else if(Date.parse(previous.due)<=now)due.push(entry);
  }
 }
 due.sort((a,b)=>a.review.due.localeCompare(b.review.due)||a.card.id.localeCompare(b.card.id));
 return due.concat(fresh).slice(0,Math.max(0,limit));
}
function gradeFlashcard(state,node,cardId,known,now=Date.now()){
 const card=node?.flashcards?.find(c=>c.id===cardId);
 if(!card||typeof known!=='boolean'||!Number.isFinite(now)||state.paused?.includes(node.id)||['rejected','archived','needs_review'].includes(node.status))return state;
 const old=state.flashcardReviews?.[card.id];
 const previous=old?.node===node.id?old:null;
 const r=memorySchedule(previous,node,{id:card.id,dimension:'Abruf'},known?1:0,false,now,state.retention??.9);
 return {...state,flashcardReviews:{...state.flashcardReviews,[card.id]:r}};
}

function changeRetention(state,value,now=Date.now()){if(![.85,.9,.95].includes(value))return state;const adjust=records=>{let reviews={...records};for(const [id,r] of Object.entries(reviews)){if(recall(r,now)===null||r.lastResult==='Again')continue;reviews[id]={...r,due:new Date(Date.parse(r.last)+clamp(interval(r.stability,value,r.memory),.04,3650)*day).toISOString()}}return reviews};return {...state,retention:value,reviews:adjust(state.reviews),...(state.flashcardReviews?{flashcardReviews:adjust(state.flashcardReviews)}:{})}}
function evidence(state,node){let results={};for(const d of DIM){let a=1,b=1;let es=state.attempts.filter(x=>x.node===node.id&&x.version===node.version&&(d==='Langzeitstabilität'?x.delayed===true:x.dimension===d)&&x.score!==null);for(const x of es){const w=d==='Langzeitstabilität'?1:x.weight;a+=w*x.score;b+=w*(1-x.score)}results[d]={value:a/(a+b),count:es.length,independent:new Set(es.filter(x=>(d==='Langzeitstabilität'||x.weight>=.99)&&x.score===1&&!x.hint).map(x=>x.family)).size};}return results;}
function stateLabel(state,node){const es=evidence(state,node);if(!state.seen[node.id]&&!state.attempts.some(a=>a.node===node.id))return 'Unbekannt';if(es.Transfer.independent>=1&&es.Anwendung.independent>=2)return 'Transfer: vorläufig';if(es.Anwendung.independent>=2)return 'Anwendung: vorläufig';if(es.Abruf.independent>=2)return 'Abruf: vorläufig';return state.attempts.some(x=>x.node===node.id&&x.score===1)?'Erste Übungsnachweise':'Entdeckt';}
function due(state,nodes,now=Date.now()){let map=new Map(nodes.map(n=>[n.id,n]));return Object.values(state.reviews).filter(r=>map.has(r.node)&&map.get(r.node).version===r.version&&!state.paused.includes(r.node)&&Date.parse(r.due)<=now).sort((a,b)=>a.due.localeCompare(b.due));}
function buildLearningPlan(state,nodes,opts={}){
 const now=opts.now??Date.now(),limit=Number.isInteger(opts.minutes)?opts.minutes:state.minutes||15,minutes=Math.min(60,Math.max(5,limit));
 const active=nodes.filter(n=>!state.paused.includes(n.id)&&!['needs_review','archived','rejected'].includes(n.status)&&(opts.subject==null||n.subject===Number(opts.subject))&&(opts.level==null||n.level===Number(opts.level)));
 const all=new Map(nodes.map(n=>[n.id,n])),lookup=new Map(active.map(n=>[n.id,n])),latest=new Map(),evidence=new Set(),encountered=new Set(Object.keys(state.seen||{}));
 for(const a of state.attempts){let n=all.get(a.node);if(!n||a.version!==n.version)continue;encountered.add(a.node);const k=a.node+'\0'+a.item,p=latest.get(k);if(a.score!==null&&(!p||Date.parse(a.at)>=Date.parse(p.at)))latest.set(k,a);if(a.score===1&&!a.hint&&a.weight>=.99)evidence.add(a.node)}
 const tasks=[],used=new Set(),families=new Set(),phases=[];let total=0;
 const cost=q=>q.type==='open'?3:q.type==='number'||isStructured(q)?2:1;
 function add(n,q,phase,intro=0,cap=minutes){
  if(!q||used.has(n.id+'\0'+q.id)||families.has(q.family||q.id)||total+cost(q)+intro>cap)return false;
  used.add(n.id+'\0'+q.id);families.add(q.family||q.id);tasks.push({node:n.id,item:q.id,phase,intro:intro>0,estimatedMinutes:cost(q)+intro});total+=cost(q)+intro;
  const prev=phases.at(-1);if(prev?.phase===phase){prev.count++;prev.minutes+=cost(q)+intro}else phases.push({phase,count:1,minutes:cost(q)+intro});return true;
 }
 const reviews=Object.values(state.reviews||{}).filter(r=>lookup.has(r.node)&&lookup.get(r.node).version===r.version&&Date.parse(r.due)<=now).sort((a,b)=>Date.parse(a.due)-Date.parse(b.due));
 // Use the authored items only; generated review keys remain accessible in the regular review queue.
 const reviewCandidates=reviews.map(r=>({n:lookup.get(r.node),q:lookup.get(r.node).items.find(q=>q.id===r.item)})).filter(x=>x.q);
 const revisitCap=Math.max(2,Math.floor(minutes*.4));
 for(const {n,q} of reviewCandidates)add(n,q,'Wiederholen',0,revisitCap);
 const mistakes=[...latest.values()].filter(a=>a.score===0&&lookup.has(a.node)).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 for(const a of mistakes){let n=lookup.get(a.node);add(n,n.items.find(q=>q.id===a.item),'Fehler korrigieren',0,Math.max(total,Math.floor(minutes*.55)))}
 // Prefer ready prerequisites and goals, never hard-lock a topic.
 const candidates=active.filter(n=>!encountered.has(n.id)).map(n=>({n,missing:(n.prerequisites||[]).filter(id=>!evidence.has(id)&&!encountered.has(id)).length})).sort((a,b)=>a.missing-b.missing||Number(state.goals.includes(b.n.subject))-Number(state.goals.includes(a.n.subject))||(a.n.level??1)-(b.n.level??1)||a.n.id.localeCompare(b.n.id));
 for(const {n} of candidates){
  const intro=Math.max(2,Math.min(5,Math.round((n.minutes||8)/3))),qs=n.items.slice().sort((a,b)=>Number(a.type==='open')-Number(b.type==='open')||Number(a.type==='choice')-Number(b.type==='choice'));
  let started=false;for(const q of qs){if(add(n,q,'Neues verstehen und anwenden',started?0:intro,minutes)){started=true;if(total>=minutes-1)break}}
  if(started||total>=minutes-2)break;
 }
 // Fill remaining budget with varied practice, preferring application, known gaps and goals.
 const practiced=active.filter(n=>encountered.has(n.id)||tasks.some(t=>t.node===n.id));
 // Rotate among untouched and older task families instead of repeatedly filling
 // with the first alphabetical module. Due reviews and error repair run first.
 const familyLatest=new Map();for(const a of state.attempts){if(all.get(a.node)?.version!==a.version)continue;const k=a.node+'\0'+a.family,p=familyLatest.get(k);if(!p||Date.parse(a.at)>=Date.parse(p.at))familyLatest.set(k,a)}
 const counts=new Map(),types=new Map();for(const t of tasks){counts.set(t.node,(counts.get(t.node)||0)+1);const type=lookup.get(t.node)?.items.find(q=>q.id===t.item)?.type;types.set(type,(types.get(type)||0)+1)}
 const practice=practiced.flatMap(n=>n.items.map(q=>({n,q,last:familyLatest.get(n.id+'\0'+(q.family||q.id))})));
 const priority=x=>!x.last?0:x.last.score===0?1:2;
 while(total<minutes){
  const pool=practice.filter(({n,q})=>!used.has(n.id+'\0'+q.id)&&!families.has(q.family||q.id)&&total+cost(q)<=minutes);
  if(!pool.length)break;
  pool.sort((a,b)=>priority(a)-priority(b)||Number(state.goals.includes(b.n.subject))-Number(state.goals.includes(a.n.subject))||(counts.get(a.n.id)||0)-(counts.get(b.n.id)||0)||Number(!['Anwendung','Problemlösung','Transfer'].includes(a.q.dimension))-Number(!['Anwendung','Problemlösung','Transfer'].includes(b.q.dimension))||(types.get(a.q.type)||0)-(types.get(b.q.type)||0)||(Date.parse(a.last?.at||'1970-01-01')-Date.parse(b.last?.at||'1970-01-01'))||a.q.id.localeCompare(b.q.id));
  const {n,q}=pool[0];if(!add(n,q,'Anwenden und vertiefen'))break;counts.set(n.id,(counts.get(n.id)||0)+1);types.set(q.type,(types.get(q.type)||0)+1);
 }
 for(const {n,q} of reviewCandidates){if(total>=minutes)break;add(n,q,'Weitere Wiederholungen')}
 return {minutes,estimatedMinutes:total,tasks,phases,unplannedDue:reviews.length-reviewCandidates.filter(({n,q})=>used.has(n.id+'\0'+q.id)).length};
}
function adaptiveRecommendations(state,nodes,now=Date.now()){
 const nodeMap=new Map(nodes.map(n=>[n.id,n])),byNode=new Map(),reviewMap=new Map(),evidence=new Set(),known=new Set(Object.keys(state.seen||{}));
 for(const a of state.attempts){const n=nodeMap.get(a.node);if(!n||a.version!==n.version)continue;known.add(n.id);if(a.score===1&&!a.hint&&a.weight>=.99)evidence.add(n.id);if(a.score===null)continue;let m=byNode.get(n.id)||new Map(),old=m.get(a.family);if(!old||Date.parse(a.at)>=Date.parse(old.at))m.set(a.family,a);byNode.set(n.id,m)}
 for(const r of Object.values(state.reviews||{})){const n=nodeMap.get(r.node);if(!n||n.version!==r.version||Date.parse(r.due)>now||state.paused.includes(n.id))continue;let rs=reviewMap.get(n.id)||[];rs.push(r);reviewMap.set(n.id,rs)}
 return nodes.filter(n=>!state.paused.includes(n.id)&&!['needs_review','archived','rejected'].includes(n.status)).map(n=>{
  const rs=(reviewMap.get(n.id)||[]).sort((a,b)=>Date.parse(a.due)-Date.parse(b.due)),as=[...(byNode.get(n.id)?.values()||[])],wrong=as.filter(a=>a.score===0).length,independent=as.filter(a=>a.score===1&&!a.hint&&a.weight>=.99).length,missing=(n.prerequisites||[]).filter(id=>!evidence.has(id)&&!known.has(id)).length,goal=state.goals.includes(n.subject),newNode=!known.has(n.id);
  let score=rs.length?100+Math.min(10,rs.length)+Math.min(20,Math.max(0,(now-Date.parse(rs[0].due))/86400000)):wrong?60+Math.min(10,wrong):newNode?30:Math.max(5,20-independent*2);
  score+=goal?10:0;score-=Math.min(15,missing*5);score-=Math.max(0,(n.minutes||8)-(state.minutes||15))*.2;
  let reason=rs.length?rs.length+' fällige Wiederholungen':wrong?wrong+' zuletzt falsch gelöste Aufgabenfamilien':missing?missing+' noch nicht erkundete Voraussetzungen':newNode?(goal?'Neues Thema in deinem Lernziel':'Neues Grundprinzip'):'Weitere Anwendung und Vertiefung möglich';
  return {node:n,score,reason,review:rs[0]||null};
 }).sort((a,b)=>b.score-a.score||a.node.id.localeCompare(b.node.id)).slice(0,3)
}
function recommend(state,nodes,now=Date.now()){return adaptiveRecommendations(state,nodes,now)}
function validate(c,n){let errors=[],ids=new Set(),subjects=new Set(),topics=new Map(),nodes=new Map();const check=(id)=>{if(!id||ids.has(id))errors.push('Doppelte/fehlende ID '+id);ids.add(id)};if(c.schemaVersion!==1||n.schemaVersion!==1)errors.push('Schema-Version');for(const s of c.subjects||[]){check('subject:'+s.id);subjects.add(s.id);const walk=t=>{check(t.id);topics.set(t.id,s.id);(t.children||[]).forEach(walk)};(s.topics||[]).forEach(walk)}for(const x of n.nodes||[]){nodes.set(x.id,x);if(!subjects.has(x.subject)||topics.get(x.topic)!==x.subject||topics.get(x.id)!==x.subject)errors.push('Themenreferenz '+x.id);if(!x.title||!x.goal||!x.explanation||!x.source||!Number.isInteger(x.version)||!x.items?.length||!['draft','structurally_validated','source_checked','factually_reviewed','released','needs_review','rejected','archived'].includes(x.status))errors.push('Knoten '+x.id);for(const q of x.items||[]){check(q.id);if(!q.family||!q.answers?.length||!q.prompt||!['choice','number','free','open','multi','order','match','cloze'].includes(q.type)||!DIM.includes(q.dimension)||!validStructured(q))errors.push('Aufgabe '+q.id);if(q.type==='choice'&&!q.answers.every(a=>q.options.includes(a)))errors.push('Option '+q.id)}if(x.flashcards!==undefined&&!Array.isArray(x.flashcards))errors.push('Karteikartenformat '+x.id);else for(const c of x.flashcards||[]){check(c?.id);if(!c||typeof c.id!=='string'||!c.id.startsWith(x.id+'-')||typeof c.front!=='string'||!c.front.trim()||typeof c.back!=='string'||!c.back.trim()||normalize(c.front)===normalize(c.back))errors.push('Ungültige Karteikarte '+x.id)}}const v=vocabularyMetrics(c,n);if(v.invalid)errors.push('Ungültige Vokabeleinträge: '+v.invalid);let done=new Set(),visiting=new Set();function visit(id){if(visiting.has(id)){errors.push('Voraussetzungszyklus '+id);return}if(done.has(id))return;let x=nodes.get(id);if(!x){errors.push('Unbekannter Knoten '+id);return}visiting.add(id);(x.prerequisites||[]).forEach(visit);visiting.delete(id);done.add(id)}nodes.forEach(x=>visit(x.id));if(nodes.size!==(n.nodes||[]).length)errors.push('Doppelte Knoten');return errors;}
function validAdventureRuns(runs){
 if(!runs||typeof runs!=='object'||Array.isArray(runs)||Object.keys(runs).length>100)return false;
 return Object.entries(runs).every(([id,r])=>/^[a-z0-9][a-z0-9-]{0,63}$/.test(id)&&!['constructor','prototype'].includes(id)&&r&&typeof r==='object'&&Number.isInteger(r.version)&&r.version>=1&&r.version<=100&&Array.isArray(r.answers)&&r.answers.length<=100&&r.answers.every(v=>Number.isInteger(v)&&v>=0&&v<10)&&(r.picked===null||Number.isInteger(r.picked)&&r.picked>=0&&r.picked<10));
}
function validAssessmentResults(results){return !!(results&&typeof results==='object'&&!Array.isArray(results)&&Object.keys(results).length<=1000&&Object.entries(results).every(([id,r])=>/^(?:case|test|final)-[a-z0-9-]+$/.test(id)&&r&&Number.isInteger(r.version)&&r.version>=1&&r.version<=100&&Number.isInteger(r.total)&&r.total>=2&&r.total<=100&&Number.isInteger(r.score)&&r.score>=0&&r.score<=r.total&&Number.isInteger(r.skipped)&&r.skipped>=0&&r.skipped+r.score<=r.total&&Number.isInteger(r.attempts)&&r.attempts>=1&&r.attempts<=100000&&Number.isFinite(Date.parse(r.at))))}
function validBackup(s){return !!(s&&s.schemaVersion===1&&Array.isArray(s.goals)&&s.goals.every(Number.isInteger)&&Array.isArray(s.paused)&&s.paused.every(x=>typeof x==='string')&&s.seen&&typeof s.seen==='object'&&Array.isArray(s.attempts)&&s.attempts.length<100000&&s.attempts.every(a=>typeof a.id==='string'&&typeof a.node==='string'&&typeof a.item==='string'&&typeof a.family==='string'&&Number.isInteger(a.version)&&DIM.includes(a.dimension)&&[0,1,null].includes(a.score)&&Number.isFinite(a.weight)&&a.weight>=0&&a.weight<=1&&Number.isFinite(Date.parse(a.at)))&&new Set(s.attempts.map(a=>a.id)).size===s.attempts.length&&s.reviews&&typeof s.reviews==='object'&&Object.values(s.reviews).every(r=>typeof r.node==='string'&&typeof r.item==='string'&&Number.isInteger(r.version)&&Number.isInteger(r.streak)&&r.streak>=0&&Number.isFinite(Date.parse(r.due)))&&Array.isArray(s.notes)&&s.notes.every(n=>typeof n.title==='string'&&typeof n.text==='string')&&Number.isInteger(s.minutes)&&s.minutes>=5&&s.minutes<=60&&(!('playEnabled' in s)||typeof s.playEnabled==='boolean')&&(!('retention' in s)||[.85,.9,.95].includes(s.retention))&&Object.values(s.reviews).every(r=>!r.memory||(['adaptive-v1','fsrs6-v1'].includes(r.memory)&&Number.isFinite(r.stability)&&r.stability>0&&r.stability<=3650&&Number.isFinite(r.difficulty)&&r.difficulty>=1&&r.difficulty<=10&&Number.isFinite(Date.parse(r.last))))&&(!('favorites' in s)||Array.isArray(s.favorites)&&s.favorites.every(x=>typeof x==='string'))&&(!('theme' in s)||['light','dark'].includes(s.theme))&&(!('reduced' in s)||typeof s.reduced==='boolean')&&(!('flashcardReviews' in s)||validFlashcardReviews(s.flashcardReviews))&&(!('adventureRuns' in s)||validAdventureRuns(s.adventureRuns))&&(!('assessmentResults' in s)||validAssessmentResults(s.assessmentResults))&&(!s.resume||typeof s.resume.nid==='string'&&Array.isArray(s.resume.tasks)&&s.resume.tasks.length>0&&s.resume.tasks.length<=1000&&s.resume.tasks.every(t=>typeof t.node==='string'&&typeof t.item==='string')&&Number.isInteger(s.resume.index)&&s.resume.index>=0&&s.resume.index<s.resume.tasks.length&&['intro','question','feedback'].includes(s.resume.stage)&&typeof s.resume.answer==='string'&&Array.isArray(s.resume.answers))); }
function auditMetrics(catalog,data){
 // Fixed 10X baseline: commit 8af2caa0ad01c92746071344371228b0e88ea745. Subjects are retained; all existing domains must expand.
 const targets={"subjects":205,"nodes":21440,"tasks":72200,"mainTopics":19130,"uniqueWords":2549370,"studySections":57330,"selfChecks":14820,"visualNodes":400,"flashcards":42880};
 const stats={subjects:catalog.subjects.length,nodes:data.nodes.length,tasks:0,mainTopics:0,words:0,uniqueWords:0,duplicateBlocks:0,missingSourceLinks:0,drafts:0,studySections:0,selfChecks:0,sourceLinks:0,reviewedNodes:0,visualNodes:0,flashcards:0};
 const rows=catalog.subjects.map(s=>({id:s.id,title:s.title,nodes:0,tasks:0,mainTopics:s.topics.length,uniqueWords:0,studySections:0,selfChecks:0,sourceLinks:0,reviewedNodes:0,visualNodes:0,flashcards:0,levels:{},statuses:{},taskTypes:{},duplicateBlocks:0,missingPrerequisites:0}));
 const byId=new Map(rows.map(s=>[s.id,s])),seen=new Set(),prompts=new Map(),cardSignatures=new Set();
 const inc=(o,k)=>{o[k]=(o[k]||0)+1};
 const normalize=s=>s.trim().replace(/\s+/g," ");
 const count=s=>(s.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)||[]).length;
 stats.mainTopics=rows.reduce((a,s)=>a+s.mainTopics,0);
 for(const n of data.nodes){
  const row=byId.get(n.subject),items=n.items||[],sections=n.studySections||[];
  for(const c of n.flashcards||[]){if(typeof c.front!=='string'||typeof c.back!=='string'||!c.front.trim()||!c.back.trim())continue;const sig=JSON.stringify([c.front,c.back].map(v=>v.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('de')));if(!cardSignatures.has(sig)){cardSignatures.add(sig);if(row)row.flashcards++}}stats.tasks+=items.length;stats.studySections+=sections.length;stats.selfChecks+=sections.filter(s=>Array.isArray(s.check)&&s.check.length>=2&&s.check.every(x=>typeof x==="string"&&x.trim())).length;
  const hasSource=/^https?:\/\//.test(n.source||""),reviewed=["factually_reviewed","released"].includes(n.status),visual=!!(n.infinityVisual||n.visual);
  stats.sourceLinks+=Number(hasSource);stats.missingSourceLinks+=Number(!hasSource);stats.reviewedNodes+=Number(reviewed);stats.visualNodes+=Number(visual);stats.drafts+=Number(n.status==="draft");
  if(row){row.nodes++;row.tasks+=items.length;row.studySections+=sections.length;row.selfChecks+=sections.filter(s=>Array.isArray(s.check)&&s.check.length>=2&&s.check.every(x=>typeof x==="string"&&x.trim())).length;row.sourceLinks+=Number(hasSource);row.reviewedNodes+=Number(reviewed);row.visualNodes+=Number(visual);row.missingPrerequisites+=Number(!n.prerequisites?.length);inc(row.levels,n.level??"unknown");inc(row.statuses,n.status||"unknown");for(const q of items)inc(row.taskTypes,q.type||"unknown")}
  for(const q of items){if(typeof q.prompt!=="string"||!q.prompt.trim())continue;const key=normalize(q.prompt).toLocaleLowerCase("de");const p=prompts.get(key)||[];p.push(q.id);prompts.set(key,p)}
  for(const t of [n.explanation,n.example,n.trap,n.method,n.deepening,...sections.map(s=>s.text)]){
   if(typeof t!=="string"||!t.trim())continue;const k=normalize(t),w=count(k);stats.words+=w;
   if(!seen.has(k)){seen.add(k);stats.uniqueWords+=w;if(row)row.uniqueWords+=w}else{stats.duplicateBlocks++;if(row)row.duplicateBlocks++}
  }
 }
 // Content identity is independent of task ID, family and answer ordering for unordered formats.
 const plain=v=>typeof v==="string"?v.normalize("NFKC").trim().replace(/\s+/g," ").toLocaleLowerCase("de"):String(v??"");
 const ordered=v=>Array.isArray(v)?v.map(plain):[];
 const unordered=v=>[...new Set(ordered(v))].sort();
 const signature=q=>{
  const prompt=plain(q.prompt),type=q.type||"unknown",options=ordered(q.options);
  const solution=Array.isArray(q.solution)?q.solution.map(i=>options[i]??String(i)):[];
  let payload;
  if(type==="multi")payload=[unordered(options),unordered(solution)];
  else if(type==="order")payload=[unordered(options),solution];
  else if(type==="match")payload=[unordered(options),ordered(q.left).map((v,i)=>[v,solution[i]]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))];
  else if(type==="cloze")payload=[ordered(q.parts),(q.blanks||[]).map(unordered)];
  else payload=[unordered(options),unordered(q.answers)];
  return JSON.stringify([type,prompt,payload]);
 };
 const signatures=new Map(),topicSignatures=new Set(),topicDuplicates=[],qualityCounts={missingFeedback:0,missingHints:0,emptyStudySections:0,missingGoal:0,missingExample:0,missingTrap:0,missingMethod:0,sourceCheckedNodes:0,reviewedNodes:stats.reviewedNodes};
 const difficulty={},taskTypes={},nodeWords=[];
 for(const s of catalog.subjects)for(const t of s.topics){const key=JSON.stringify([s.id,plain(t.title)]);if(!plain(t.title))continue;if(topicSignatures.has(key))topicDuplicates.push(t.id);topicSignatures.add(key)}
 for(const n of data.nodes){
  inc(difficulty,n.level??"unknown");
  nodeWords.push([n.explanation,n.example,n.trap,n.method,n.deepening,...(n.studySections||[]).map(s=>s.text)].filter(x=>typeof x==="string").reduce((a,s)=>a+count(s),0));
  for(const [field,key] of [["goal","missingGoal"],["example","missingExample"],["trap","missingTrap"],["method","missingMethod"]])if(!plain(n[field]))qualityCounts[key]++;
  if(["source_checked","factually_reviewed","released"].includes(n.status))qualityCounts.sourceCheckedNodes++;
  for(const s of n.studySections||[])if(!plain(s.text))qualityCounts.emptyStudySections++;
  for(const q of n.items||[]){inc(taskTypes,q.type||"unknown");if(!plain(q.feedback))qualityCounts.missingFeedback++;if(!plain(q.hint))qualityCounts.missingHints++;if(!plain(q.prompt))continue;const key=signature(q),ids=signatures.get(key)||[];ids.push(q.id);signatures.set(key,ids)}
 }
 const exactDuplicateTaskGroups=[...signatures.values()].filter(g=>g.length>1);
 const countedTasks=signatures.size, countedTopics=topicSignatures.size;
 stats.flashcards=cardSignatures.size;
 const eligible={...stats,tasks:countedTasks,mainTopics:countedTopics};
 const gaps=Object.fromEntries(Object.entries(targets).map(([k,v])=>[k,Math.max(0,v-eligible[k])]));
 const depth={averageWords:nodeWords.length?Math.round(nodeWords.reduce((a,b)=>a+b,0)/nodeWords.length):0,under100Words:nodeWords.filter(w=>w<100).length,under50Words:nodeWords.filter(w=>w<50).length};
 const reference={nodes:targets.nodes/targets.subjects,tasks:targets.tasks/targets.subjects,mainTopics:targets.mainTopics/targets.subjects,uniqueWords:targets.uniqueWords/targets.subjects};
 const subjects=rows.map(s=>({...s,sourceLinkCoverage:s.nodes?s.sourceLinks/s.nodes:0,reviewCoverage:s.nodes?s.reviewedNodes/s.nodes:0,indicativeCoverage:Object.keys(reference).reduce((a,k)=>a+Math.min(1,s[k]/reference[k]),0)/4})).sort((a,b)=>a.indicativeCoverage-b.indicativeCoverage||a.id-b.id);
 const repeatedPromptGroups=[...prompts.values()].filter(p=>p.length>1);
 return {stats,targets,gaps,allNumericalTargetsReached:Object.values(gaps).every(n=>n===0),subjects,quality:{countedTasks,countedTopics,exactDuplicateTaskCount:stats.tasks-countedTasks,exactDuplicateTaskGroups:exactDuplicateTaskGroups.length,exactDuplicateTaskExamples:exactDuplicateTaskGroups.slice(0,20),duplicateTopicLabels:topicDuplicates.length,duplicateTopicExamples:topicDuplicates.slice(0,20),depth,difficulty,taskTypes,qualityCounts,repeatedPromptGroups:repeatedPromptGroups.length,repeatedPromptExamples:repeatedPromptGroups.slice(0,20),method:"Unique words count exact normalized teaching blocks once globally, in storage order; semantic duplicates require human review. Source links are not verified citations. Reference per subject is an indicative prioritization, not a curriculum requirement. Missing prerequisite count includes legitimate introductory nodes. Repeated prompts are review candidates, not automatically duplicates. Targets use exact normalized task signatures and distinct nonempty main-topic labels per subject, not raw stored counts. Different phrasing and cross-format duplicates still require editorial review. Depth counts all teaching words per node including repeated blocks; source_checked is a stored status, not independent evidence."}};
}

return {auditMetrics,DIM,initial,grade,isStructured,isRetrieval,structuredComplete,displayAnswer,record,evidence,stateLabel,due,recommend,buildLearningPlan,recall,interval,memorySchedule,changeRetention,flashcardQueue,gradeFlashcard,vocabularyMetrics,validate,validBackup};})();
if(typeof module!=='undefined')module.exports=Engine;
