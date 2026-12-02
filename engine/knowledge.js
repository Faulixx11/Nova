'use strict';

const NovaKnowledge = (() => {
 const VERSION = 1;
 const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value);
 const fresh = () => ({version:VERSION, route:null, active:null, cases:{}, forge:null, reality:null, drafts:{}, savedRoutes:{}});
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

 // A diagnostic signal is not a second competency event. Only rule-checked
 // contradictions/incorrect decisions qualify; omissions and open reflections do not.
 function activitySignal(kind,activity,run,result,index) {
  if(!activity?.id||!activity.node||!run||!result)return null;
  if(kind==='forge'){
   if(result.score!==0||!result.complete||!run.eventId)return null;
   const wrongAssignments=['order','groups','facts'].some(key=>{
    const row=result.measures?.[key];
    return row?.[1]>0&&row[0]<row[1];
   });
   if(!result.forbidden?.length&&!result.extras&&!wrongAssignments)return null;
   return {id:run.eventId+'-diagnosis',node:activity.node,item:activity.id,
    family:activity.id,score:0,hint:!!run.assisted,quality:'rule-checked',
    origin:{kind,activity:activity.id}};
  }
  if(kind==='reality'&&result.score===0&&run.id&&Number.isInteger(index)&&index>=0&&index<run.history.length){
   return {id:'reality-'+run.id+'-decision-'+index,node:activity.node,item:activity.id,
    family:activity.id,score:0,hint:!!result.hinted,quality:'rule-checked',
    origin:{kind,activity:activity.id,stage:result.stage,index}};
  }
  return null;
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

 return {fresh,read,routeStart,complete,journeySteps,validateJourneys,learningEvaluation,activitySignal};
})();
if(typeof module!=='undefined')module.exports=NovaKnowledge;
