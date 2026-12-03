'use strict';

const NovaKnowledge = (() => {
 const VERSION = 1;
 const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value);
 const fresh = () => ({version:VERSION, route:null, active:null, cases:{}, forge:null, reality:null, drafts:{}, savedRoutes:{}, atlasRuns:{}, districtActions:{}});
 const byId = (list,id) => list.find(entry=>entry.id===id);
 const routeStart = ({goal,variant,minutes,journey=null}) =>
  ({goal,variant,minutes,journey,completed:[],startedAt:new Date().toISOString()});

 function read(profile) {
  const prior = profile.knowledgeOS;
  if (!plain(prior) || prior.version !== VERSION) return fresh();
  return {...fresh(),...prior};
 }

 function complete(store, activity) {
  const active = store.active;
  if (!active || active.activity!==activity) return store;
  const route=store.route;
  return {...store,active:null,route:route&&route.goal===active.goal
   ? {...route,completed:[...new Set([...route.completed,active.step])]} : route};
 }

 function journeySteps(journey,route,echoPlan) {
  const completed=new Set(route.completed);
  return journey.steps.filter(step=>!completed.has(step.id)).map(step=>{
   if(step.kind!=='echo')return step;
   const due=byId(echoPlan.queue,step.activity);
   const future=byId(echoPlan.future,step.activity);
   return {...step,available:!!due,due:future?.due??due?.due??null};
  });
 }

 function learningEvaluation(attempts) {
  const priorByNode=new Map(), samples=new Set(), methods=new Map();
  const day=86400000;
  const chronological=attempts.map(attempt=>({attempt,time:Date.parse(attempt.at)}))
   .filter(entry=>Number.isFinite(entry.time)).sort((a,b)=>a.time-b.time);
  for(const entry of chronological){
   const {attempt,time}=entry;
   const key=attempt.node+'@'+attempt.version;
   const training=priorByNode.get(key)||[];
   if(attempt.kind==='echo'&&Number.isFinite(attempt.score)){
    const prior=training.findLast(item=>time-item.time>=day&&item.attempt.family!==attempt.family&&
     item.attempt.context!==attempt.context);
    if(!prior)continue;
    const pair=JSON.stringify([key,prior.attempt.id,attempt.family]);
    if(samples.has(pair))continue;
    samples.add(pair);
    const category=prior.attempt.kind||'atlas';
    const stats=methods.get(category)||{category,checks:0,independent:0,successful:0,withHelp:0};
    stats.checks++;
    if(attempt.hint)stats.withHelp++;
    if(!attempt.hint&&attempt.weight>=.99){
     stats.independent++;
     if(attempt.score===1)stats.successful++;
    }
    methods.set(category,stats);
   }else if(attempt.score===1&&!attempt.hint&&attempt.weight>=.99){
    training.push(entry);
    priorByNode.set(key,training);
   }
  }
  return [...methods.values()].sort((a,b)=>b.checks-a.checks||a.category.localeCompare(b.category));
 }

 // Apply only changes made in this tab. The database supplies the most recent committed profile.
 function mergeProfile(base, local, latest) {
  if(!latest||base.profileWrite&&base.profileWrite===latest.profileWrite&&base.savedRevision===latest.savedRevision)return local;
  const same=(left,right)=>left===right||JSON.stringify(left)===JSON.stringify(right);
  function changes(before,after,current,keys){
   const merged={...current};
   for(const key of keys||new Set([...Object.keys(before),...Object.keys(after)])){
    if(same(before[key],after[key]))continue;
    if(Object.hasOwn(after,key))Object.defineProperty(merged,key,{value:after[key],writable:true,enumerable:true,configurable:true});
    else delete merged[key];
   }
   return merged;
  }
  const maps=['seen','reviews','flashcardReviews','assessmentResults','adventureRuns'];
  const separate=new Set([...maps,'attempts','knowledgeOS']);
  const result=changes(base,local,latest,[...new Set([...Object.keys(base),...Object.keys(local)])].filter(key=>!separate.has(key)));
  for(const key of maps){
   if(Object.hasOwn(local,key)||Object.hasOwn(latest,key))result[key]=changes(base[key]||{},local[key]||{},latest[key]||{});
  }
  const ids=new Map(latest.attempts.map(attempt=>[attempt.id,attempt]));
  const known=new Set(base.attempts.map(attempt=>attempt.id));
  for(const attempt of local.attempts){
   if(!known.has(attempt.id)&&!ids.has(attempt.id))ids.set(attempt.id,attempt);
  }
  result.attempts=[...ids.values()].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
  if(local.knowledgeOS||latest.knowledgeOS){
   const before=read(base),after=read(local),current=read(latest);
   const dictionaries=['cases','drafts','savedRoutes','atlasRuns','districtActions'];
   const branches=['forge','reality'];
   const nested=new Set([...dictionaries,...branches]);
   const knowledge=changes(before,after,current,Object.keys(after).filter(key=>!nested.has(key)));
   for(const key of dictionaries)knowledge[key]=changes(before[key]||{},after[key]||{},current[key]||{});
   for(const key of branches){
    if(after[key]||current[key]){
     const previous=before[key]||{},pending=after[key]||{},stored=current[key]||{};
     knowledge[key]={...changes(previous,pending,stored,Object.keys(pending).filter(field=>field!=='runs')),
      runs:changes(previous.runs||{},pending.runs||{},stored.runs||{})};
    }
   }
   if(knowledge.active&&(!knowledge.route||knowledge.active.goal!==knowledge.route.goal||
    Object.hasOwn(knowledge.active,'journey')&&knowledge.active.journey!==knowledge.route.journey))knowledge.active=null;
   result.knowledgeOS=knowledge;
  }
  result.savedRevision=Math.max(local.savedRevision,(latest.savedRevision||0)+1)+1;
  result.profileWrite=local.profileWrite;
  return result;
 }

 function validateJourneys(journeys,nodes,activities) {
  const nodeIndex=new Map(nodes.map(node=>[node.id,node]));
  const activityIndex=new Map(activities.map(activity=>[activity.id,activity]));
  const journeyIds=new Set(), errors=[];
  for(const journey of journeys){
   if(journeyIds.has(journey.id))errors.push('Doppelte Lernreise '+journey.id);
   journeyIds.add(journey.id);
   const steps=new Set();
   for(const step of journey.steps){
    if(steps.has(step.id))errors.push(journey.id+': doppelter Schritt '+step.id);
    steps.add(step.id);
    const node=nodeIndex.get(step.node);
    if(!node)errors.push(journey.id+': fehlender Lernknoten '+step.node);
    if(step.kind==='atlas' || step.kind==='diagnostic'){
     if(!node?.items.some(item=>item.id===step.item))errors.push(journey.id+': fehlende Aufgabe '+step.item);
    }else{
     const activity=activityIndex.get(step.activity);
     if(activity?.kind!==step.kind||activity.node!==step.node)errors.push(journey.id+': fehlende Aktivität '+step.activity);
    }
   }
  }
  return errors;
 }

 return {fresh,read,routeStart,complete,journeySteps,validateJourneys,learningEvaluation,mergeProfile};
})();
if(typeof module!=='undefined')module.exports=NovaKnowledge;
