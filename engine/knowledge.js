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

 return {fresh,read,routeStart,complete,journeySteps,validateJourneys};
})();
if(typeof module!=='undefined')module.exports=NovaKnowledge;
