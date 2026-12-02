/* Shared, deterministic construction and assessment for all FORGE workshops. */
const NovaForge = (() => {
 const types = Object.freeze({
  model:'Wirkungsmodell', argument:'Argumentation', language:'Sprachbau',
  timeline:'Zeitstrahl', logic:'Logikwerkstatt', experiment:'Versuchsplanung',
  concept:'Begriffsbildung', system:'Systementwurf'
 });
 const relationNames = Object.freeze({
  increases:'erhöht', reduces:'verringert', delays:'wirkt verzögert auf',
  conditional:'ermöglicht bei erfüllter Bedingung', supports:'stützt',
  opposes:'spricht gegen', answers:'entkräftet', qualifies:'schränkt ein',
  causes:'trägt bei zu', enables:'ermöglicht', implies:'impliziert',
  disproves:'widerlegt', tests:'prüft', maps:'liefert Eingang für',
  returns:'führt zurück zu', blocks:'verhindert'
 });
 const idPattern = /^[a-z][a-z0-9-]{0,80}$/;
 const text = value => typeof value === 'string' && value.trim().length > 0;
 const validId = value => typeof value === 'string' && idPattern.test(value);
 const listIds = values => Array.isArray(values) && values.every(validId) && new Set(values).size === values.length;
 const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
 const validLabels = value => object(value) && Object.keys(value).length > 0 && Object.entries(value).every(([id,label]) => validId(id) && text(label));
 const key = edge => edge.join('|');
 const blank = () => ({edges:[],order:[],groups:{},facts:{}});
 const enableOrder = task => (task.sequence?.length ?? 0) > 0;
 const relationAllowed = (task,edge) => Array.isArray(edge) && edge.length === 3 && Array.isArray(task.relations) &&
  Object.hasOwn(task.tiles,edge[0]) && Object.hasOwn(task.tiles,edge[2]) &&
  edge[0] !== edge[2] && task.relations.includes(edge[1]);

 function validDraft(task,draft) {
  return object(draft) && Array.isArray(draft.edges) && draft.edges.length <= 60 &&
   draft.edges.every(edge => relationAllowed(task,edge)) &&
   new Set(draft.edges.map(key)).size === draft.edges.length &&
   listIds(draft.order) && draft.order.every(id => task.sequence?.includes(id)) &&
   object(draft.groups) && Object.entries(draft.groups).every(([tile,group]) =>
    (task.groupTiles ?? []).includes(tile) && Object.hasOwn(task.groupLabels ?? {},group)) &&
   object(draft.facts) && Object.entries(draft.facts).every(([field,choice]) =>
    Object.hasOwn(task.fields ?? {},field) && Object.hasOwn(task.fields[field].options,choice));
 }

 function validate(tasks,nodeIds,scenarioIds) {
  if (!Array.isArray(tasks)) return ['FORGE-Inhaltspaket muss eine Aufgabenliste enthalten'];
  const issues = [];
  const seen = new Set();
  for (const task of tasks) {
   if (!object(task)) {issues.push('FORGE-Aufgabe muss ein Objekt sein');continue;}
   const issue = message => issues.push(task.id + ' — ' + message);
   if (!validId(task.id) || seen.has(task.id)) issue('Ungültige oder doppelte Aktivitäts-ID');
   seen.add(task.id);
   if (!Object.hasOwn(types,task.type) || !validId(task.node) || (nodeIds && !nodeIds.has(task.node))) issue('Unbekannter Werkstatttyp oder ATLAS-Knoten');
   if (task.reality && (!validId(task.reality) || (scenarioIds && !scenarioIds.has(task.reality)))) issue('Unbekannte REALITY-Simulation');
   if (!validLabels(task.tiles) || ![task.title,task.prompt,task.hint,task.explanation,task.reflection,task.context].every(text) ||
       !Number.isInteger(task.minutes) || task.minutes < 1 || task.minutes > 60 || !Number.isInteger(task.version) || task.version < 1) {
    issue('Unvollständige Aufgabenbeschreibung');
    continue;
   }
   const before = issues.length;
   if (task.relations && (!listIds(task.relations) || task.relations.some(id => !Object.hasOwn(relationNames,id)))) issue('Unbekannte Beziehungsart');
   if (task.sequence && (!listIds(task.sequence) || task.sequence.some(id => !Object.hasOwn(task.tiles,id)))) issue('Ungültige Schritte');
   if (task.groupTiles && (!listIds(task.groupTiles) || !validLabels(task.groupLabels) || task.groupTiles.some(id => !Object.hasOwn(task.tiles,id)))) issue('Ungültige Gruppenkarten');
   if (task.fields && (!object(task.fields) || Object.entries(task.fields).some(([id,field]) => !validId(id) || !text(field?.label) || !validLabels(field.options)))) issue('Ungültige Eigenschaften');
   if (issues.length!==before) continue;
   if (!Array.isArray(task.solutions) || !task.solutions.length ||
       !Array.isArray(task.forbidden ?? []) || (task.forbidden ?? []).some(edge => !relationAllowed(task,edge))) {
    issue('Lösungsregeln fehlen oder sind ungültig');
    continue;
   }
   for (const solution of task.solutions) {
    const target = {...blank(),...solution};
    if (!object(solution) || !validDraft(task,target) || target.order.length !== (task.sequence?.length ?? 0) ||
        Object.keys(target.groups).length !== (task.groupTiles?.length ?? 0) ||
        Object.keys(target.facts).length !== Object.keys(task.fields ?? {}).length ||
        (!target.edges.length && !target.order.length && !Object.keys(target.groups).length && !Object.keys(target.facts).length) ||
        target.edges.some(edge => (task.forbidden ?? []).some(other => key(edge) === key(other)))) {
     issue('Eine Lösung ist unvollständig, unerreichbar oder widersprüchlich');
    }
   }
  }
  return issues;
 }

 function assess(task,draft) {
  if (!validDraft(task,draft)) return null;
  const submitted = draft.edges.length + draft.order.length + Object.keys(draft.groups).length + Object.keys(draft.facts).length;
  if (!submitted) return null;
  const studentEdges = new Set(draft.edges.map(key));
  const forbidden = (task.forbidden ?? []).filter(edge => studentEdges.has(key(edge)));
  const result = task.solutions.map(solution => {
   const expected = new Set((solution.edges ?? []).map(key));
   const matched = [...expected].filter(edge => studentEdges.has(edge)).length;
   const extras = [...studentEdges].filter(edge => !expected.has(edge)).length;
   const measures = {
    edges:[matched,expected.size,extras],
    order:[(solution.order ?? []).filter((id,index) => draft.order[index] === id).length,(solution.order ?? []).length,0],
    groups:[Object.entries(solution.groups ?? {}).filter(([id,value]) => draft.groups[id] === value).length,Object.keys(solution.groups ?? {}).length,0],
    facts:[Object.entries(solution.facts ?? {}).filter(([id,value]) => draft.facts[id] === value).length,Object.keys(solution.facts ?? {}).length,0]
   };
   const rows = Object.values(measures);
   const covered = rows.reduce((count,row) => count + row[0],0);
   const required = rows.reduce((count,row) => count + row[1],0);
   return {
    measures, covered, required, extras, forbidden,
    ratio:covered / (required + extras),
    correct:covered === required && extras === 0 && forbidden.length === 0,
    complete:(!enableOrder(task) || draft.order.length === task.sequence.length) &&
     Object.keys(draft.groups).length === (task.groupTiles?.length ?? 0) &&
     Object.keys(draft.facts).length === Object.keys(task.fields ?? {}).length &&
     (!task.relations?.length || draft.edges.length > 0)
   };
  }).sort((left,right) => right.ratio - left.ratio)[0];
  return result ? {...result,score:result.correct ? 1 : result.complete ? 0 : null} : null;
 }

 function initial(task) {
  return {version:task.version,draft:blank(),past:[],future:[],hint:false,assisted:false,checked:false,eventId:null,reflection:''};
 }

 function restore(task,run) {
  if (!object(run) || run.version !== task.version || !validDraft(task,run.draft) || !Array.isArray(run.past) ||
      !Array.isArray(run.future) || run.past.length > 40 || run.future.length > 40 ||
      ![...run.past,...run.future].every(draft => validDraft(task,draft)) ||
      typeof run.hint !== 'boolean' || typeof run.assisted !== 'boolean' || typeof run.checked !== 'boolean' ||
      (run.reflection!==undefined&&(typeof run.reflection!=='string'||run.reflection.length>1000)) ||
      (run.eventId !== null && (!text(run.eventId) || run.eventId.length > 180)) ||
      (run.checked && (!run.eventId || !assess(task,run.draft)))) return initial(task);
  return run;
 }

 function edit(task,run,command,argument) {
  if (command === 'hint') return {...run,hint:true,assisted:true};
  if (command === 'continue' && run.checked) return {...run,checked:false,eventId:null,assisted:true};
  if (run.checked) return run;
  const last = run.past.at(-1), next = run.future[0];
  if (command === 'undo') return last ? {...run,draft:last,past:run.past.slice(0,-1),future:[run.draft,...run.future]} : run;
  if (command === 'redo') return next ? {...run,draft:next,past:[...run.past,run.draft],future:run.future.slice(1)} : run;
  const {draft} = run;
  let updated = null;
  if (command === 'add' && relationAllowed(task,argument)) updated = {...draft,edges:[...draft.edges,argument]};
  if (command === 'remove' && Number.isInteger(argument)) updated = {...draft,edges:draft.edges.filter((_,index) => index !== argument)};
  if (command === 'append') updated = {...draft,order:[...draft.order,argument]};
  if (command === 'pop') updated = {...draft,order:draft.order.slice(0,-1)};
  if (command === 'place' && Array.isArray(argument)) {
   const [id,target] = argument;
   if (id===target || !task.sequence?.includes(id) || (target!==null&&!draft.order.includes(target))) return run;
   const order = draft.order.filter(current => current!==id);
   const index = target===null?order.length:order.indexOf(target);
   order.splice(index,0,id);
   updated = {...draft,order};
  }
  if ((command === 'groups' || command === 'facts') && Array.isArray(argument)) {
   updated = {...draft,[command]:{...draft[command]}};
   const [id,value] = argument;
   if (value) updated[command][id] = value;
   else delete updated[command][id];
  }
  if (command === 'clear') updated = blank();
  if (!updated || !validDraft(task,updated) || JSON.stringify(updated) === JSON.stringify(draft)) return run;
  return {...run,draft:updated,past:[...run.past.slice(-39),draft],future:[]};
 }

 return {types,relationNames,validate,validDraft,assess,initial,restore,edit};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = NovaForge;
