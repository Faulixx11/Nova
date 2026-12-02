/* Local, rubric-based diagnosis. Hypotheses carry uncertainty and never certify competence. */
const NovaDebugger = (() => {
 const taxonomy = Object.freeze({
  gap:'Wissenslücke', forgotten:'Unsicherer Abruf', prerequisite:'Unsichere Voraussetzung',
  concept:'Begriffsverwechslung', rule:'Regelverwechslung', model:'Unpassendes mentales Modell',
  generalization:'Zu weit angewandte Regel', sequence:'Verfahrensreihenfolge', arithmetic:'Rechenschritt',
  language:'Sprachliche Form', transfer:'Übertragung auf einen neuen Kontext', slip:'Mögliches Versehen',
  interpretation:'Aufgabeninterpretation', argument:'Argumentationslücke', source:'Quellenbewertung',
  defective:'Unklare Aufgabenstellung', ambiguous:'Mehrdeutige Antwort', assessment:'Unsichere Bewertung'
 });
 const day = 86400000;
 const normalize = value => String(value ?? '').normalize('NFC').trim().toLowerCase().replace(/\s+/gu,' ').replace(/[’‘]/gu,"'");
 const time = value => typeof value === 'number' ? value : Date.parse(value);
 const taskKinds = ['diagnostic', 'contrast', 'repair', 'transfer'];
 const safeText = value => typeof value === 'string' && value.trim().length > 0;
 const indexCache = new WeakMap();
 
 function taskFor(profile, kind) {
  const descriptor = profile[kind];
  return {
   ...descriptor, id: profile.id + '-' + kind, family: profile.id + '-' + kind,
   node: profile.node, kind, profile: profile.id, context: descriptor.context || kind,
   dimension: kind === 'transfer' ? 'Transfer' : 'Anwendung',
   explanation: kind === 'contrast' ? profile.explanation : undefined,
   alternative: kind === 'contrast' ? profile.alternative : undefined,
   example: kind === 'contrast' ? profile.example : undefined,
   counterexample: kind === 'contrast' ? profile.counterexample : undefined,
   status: profile.status
  };
 }

 function indexes(profiles) {
  if(indexCache.has(profiles)) return indexCache.get(profiles);
  const byId = new Map(), byTrigger = new Map(), byNode = new Map(), tasks = [];
  for(const profile of profiles) {
   byId.set(profile.id,profile);
   if(!byNode.has(profile.node)) byNode.set(profile.node,[]);
   byNode.get(profile.node).push(profile);
   for(const trigger of profile.triggers) {
    if(!byTrigger.has(trigger.item)) byTrigger.set(trigger.item,[]);
    byTrigger.get(trigger.item).push({profile, trigger});
   }
   for(const kind of taskKinds) tasks.push(taskFor(profile,kind));
  }
  const lookup = {byId,byTrigger,byNode,tasks};
  indexCache.set(profiles,lookup);
  return lookup;
 }

 function matchesAnswer(answer, accepted, type) {
  const clean = normalize(answer);
  if(!clean) return false;
  if(type === 'number') {
   const decimal = value => {
    const input = normalize(value).replace('−','-').replace(',','.');
    return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(input) ? Number(input) : NaN;
   };
   const value = decimal(clean);
   return Number.isFinite(value) && accepted.some(entry => Math.abs(decimal(entry) - value) < 1e-8);
  }
  return accepted.some(entry => normalize(entry) === clean);
 }

 function analyze(event, profiles, {attempts = [], prerequisiteState, maxHypotheses = 3} = {}) {
  if(event?.quality === 'invalid') {
   return {status:'unassessed', hypotheses:[], reason:'Die Aufgabenstellung war keine verlässliche Bewertungsgrundlage.'};
  }
  const unassessed = {status:'unassessed',hypotheses:[],reason:'Die Antwort lässt sich hier fachlich nicht zuverlässig zuordnen.'};
  if(!event || event.quality === 'ambiguous' || event.reliability === 'low' || event.uncertainty > .25) return unassessed;
  if(event.score !== 0 && event.score !== null) return {status:'no-error',hypotheses:[],reason:''};
  const {byTrigger,byNode} = indexes(profiles);
  const exact = (byTrigger.get(event.item) || []).filter(({profile})=>profile.node===event.node);
  const knownFreePattern = event.score===null && exact.some(({trigger})=>
   trigger.type==='free' && matchesAnswer(event.answer,trigger.answers,'free'));
  if(event.score===null && !knownFreePattern) return unassessed;
  const candidates = exact.length ? exact : (byNode.get(event.node) || []).map(profile=>({profile,trigger:null}));
  const otherFamily = attempts.some(prior=>prior.id!==event.id && prior.node===event.node && prior.family && event.family &&
   prior.family!==event.family && prior.score===0 && !prior.hint);
  const hypotheses = candidates.map(({profile,trigger})=>{
   const fingerprint = trigger && matchesAnswer(event.answer, trigger.answers, trigger.type);
   const prerequisites = profile.prerequisites.filter(key=>prerequisiteState?.(key)==='gap');
   const strength = (fingerprint && !event.hint ? 4 : trigger ? 2 : 0)+(prerequisites.length ? 1 : 0);
   return {
    profile: profile.id, strength, confidence: strength>=4?'plausible':'open', prerequisites,
    reason: fingerprint ? 'Die Antwort passt zu einem bekannten Muster. Eine kurze Folgeaufgabe kann es prüfen.' :
     prerequisites.length ? 'Bei einer fachlichen Voraussetzung gab es Schwierigkeiten. Eine Folgeaufgabe kann den Zusammenhang prüfen.' :
     otherFamily ? 'Zu diesem Knoten gab es in einer anderen Aufgabe eine Schwierigkeit. Die Ursache bleibt offen.' :
     'Diese Erklärung ist fachlich denkbar. Die Antwort allein reicht für eine Zuordnung nicht aus.'
   };
  }).sort((a,b)=>b.strength-a.strength).slice(0,Math.max(1,Math.min(3,maxHypotheses)));
  return {status:hypotheses.length?'open':'insufficient',hypotheses,
   reason:knownFreePattern?'Diese Kurzantwort passt zu einem hinterlegten Fehlermuster. Die Bewertung der ursprünglichen Antwort bleibt offen.':
    hypotheses.length?'Eine falsche Antwort kann mehrere Ursachen haben.':'Für diese Antwort ist keine passende Folgeaufgabe hinterlegt.'};
 }

 function budget(minutes) {
  return Math.max(0,Math.min(3,Number.isFinite(minutes)?Math.floor(minutes):2));
 }

 function open(event,profiles,options={}) {
  const analysis = analyze(event,profiles,options);
  const diagnosisBudget = budget(options.minutes);
  return {
   version:1,id:String(event?.id || ''),node:event?.node || '',item:event?.item || '',
   phase:analysis.hypotheses.length && diagnosisBudget?'diagnose':'done',
   status:analysis.status,reason:analysis.reason,
   hypotheses:analysis.hypotheses,
   diagnosisBudget,profile:null,history:[],createdAt:new Date(Number.isFinite(time(event?.at))?time(event.at):Date.now()).toISOString()
  };
 }


 // Curated, activity-specific hints are deliberately kept separate from competence evidence.
 // A construction or simulation error suggests a hypothesis, never a confirmed cause.
 function validateActivitySignals(activities,profiles){
  const errors=[],byId=indexes(profiles).byId;
  for(const activity of activities){
   if(activity.diagnosticSignals===undefined)continue;
   if(!Array.isArray(activity.diagnosticSignals)){errors.push(activity.id+': invalid diagnostic signals');continue;}
   for(const signal of activity.diagnosticSignals){
    const fail=()=>errors.push(activity.id+': invalid diagnostic signal '+(signal?.profile||''));
    if(!signal||byId.get(signal.profile)?.node!==activity.node||!safeText(signal.reason)){fail();continue;}
    const modes=['edge','before','field','stage'].filter(k=>Object.hasOwn(signal,k));
    if(modes.length!==1){fail();continue;}
    if(modes[0]==='edge'){
     const e=signal.edge;
     if(!Array.isArray(e)||e.length!==3||!Object.hasOwn(activity.tiles||{},e[0])||!Object.hasOwn(activity.tiles||{},e[2])||e[0]===e[2]||
        !activity.relations?.includes(e[1])||activity.solutions?.some(s=>s.edges?.some(x=>JSON.stringify(x)===JSON.stringify(e))))fail();
    }else if(modes[0]==='before'){
     const p=signal.before;
     if(!Array.isArray(p)||p.length!==2||p[0]===p[1]||!p.every(x=>activity.sequence?.includes(x))||
        activity.solutions?.some(s=>s.order&&s.order.indexOf(p[0])<s.order.indexOf(p[1])))fail();
    }else if(modes[0]==='field'){
     const [id,value]=Array.isArray(signal.field)?signal.field:[];
     if(!Array.isArray(signal.field)||signal.field.length!==2||!Object.hasOwn(activity.fields?.[id]?.options||{},value)||
        activity.solutions?.some(solution=>solution.facts?.[id]===value))fail();
    }else{
     if(!activity.stages?.[signal.stage]?.options?.some(o=>o.id===signal.option&&o.correct===false))fail();
    }
   }
  }
  return errors;
 }
 function fromActivity(activity,kind,id,signals,profiles,options={}){
  const diagnosisBudget=budget(options.minutes);
  if(!diagnosisBudget||!safeText(id)||id.length>240)return null;
  const byId=indexes(profiles).byId,seen=new Set(),hypotheses=[];
  for(const s of signals){
   if(byId.get(s.profile)?.node!==activity.node||seen.has(s.profile))continue;
   seen.add(s.profile);
   hypotheses.push({profile:s.profile,strength:2,confidence:'open',prerequisites:[],reason:s.reason});
  }
  if(!hypotheses.length)return null;
  const at=time(options.at);
  return {version:1,id,node:activity.node,item:activity.id,phase:'diagnose',status:'open',
   reason:'Ein beobachteter Fehler passt zu einer möglichen fachlichen Ursache. Erst eine Folgeaufgabe kann diese Hypothese prüfen.',
   hypotheses:hypotheses.slice(0,3),diagnosisBudget,profile:null,history:[],
   createdAt:new Date(Number.isFinite(at)?at:Date.now()).toISOString(),
   source:{kind,activity:activity.id}};
 }
 function forgeCase(task,run,result,profiles,options={}){
  if(!task||!run||run.assisted||!result?.complete||result.score!==0||!Array.isArray(task.diagnosticSignals))return null;
  const draft=run.draft;
  if(!draft)return null;
  const signals=task.diagnosticSignals.filter(s=>{
   if(Array.isArray(s.field))return draft.facts?.[s.field[0]]===s.field[1];
   if(s.edge)return draft.edges?.some(e=>JSON.stringify(e)===JSON.stringify(s.edge));
   if(s.before&&Array.isArray(draft.order)){
    const a=draft.order.indexOf(s.before[0]),b=draft.order.indexOf(s.before[1]);
    return a>=0&&b>=0&&a<b;
   }
   return false;
  });
  return fromActivity(task,'forge',run.eventId,signals,profiles,options);
 }
 function realityCase(scenario,run,view,profiles,options={}){
  const latest=view?.results?.at(-1),decision=run?.history?.at(-1);
  if(!scenario||!run||!latest||!decision||!safeText(run.id)||latest.score!==0||latest.hinted||
     view.results.length!==run.history.length||!Array.isArray(scenario.diagnosticSignals))return null;
  const signals=scenario.diagnosticSignals.filter(s=>s.stage===latest.stage&&s.option===decision.option);
  return fromActivity(scenario,'reality','reality-diagnose-'+run.id+'-'+run.history.length,signals,profiles,options);
 }

 function next(caseState,profiles,{minutes}={}) {
  if(!caseState) return null;
  const {byId} = indexes(profiles);
  if(caseState.phase==='diagnose') {
   const limit = minutes===undefined ? caseState.diagnosisBudget : Math.min(caseState.diagnosisBudget,budget(minutes));
   if(caseState.history.length>=limit) return null;
   const candidate = caseState.hypotheses.find(h=>byId.has(h.profile) && !caseState.history.some(a=>a.profile===h.profile));
   return candidate ? taskFor(byId.get(candidate.profile),'diagnostic') : null;
  }
  const profile = byId.get(caseState.profile);
  if(!profile || !['contrast','repair','transfer'].includes(caseState.phase)) return null;
  return taskFor(profile,caseState.phase);
 }

 function evaluate(task,answer) {
  const clean = normalize(answer);
  if(!clean || (task.type==='choice' && !matchesAnswer(clean,task.options,'choice')) ||
     (task.type==='number' && !/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/u.test(clean.replace('−','-')))) {
   return {score:null,feedback:'Gib zunächst eine passende Antwort ein.'};
  }
  const score = Number(matchesAnswer(clean,task.answers,task.type));
  if(task.type==='free' && !score && !matchesAnswer(clean,task.wrong||[],'free')) {
   return {score:null,feedback:'Diese Formulierung ist anhand der hinterlegten Kurzantworten nicht sicher bewertbar.'};
  }
  return {score,feedback:task.feedback};
 }

 function respond(caseState, task, answer, profiles, {hint=false, skipped=false, at=Date.now()} = {}) {
  const expected = next(caseState,profiles);
  if(!task || expected?.id!==task.id || !Number.isFinite(time(at))) return {caseState,result:null};
  const result = skipped ? {score:null,feedback:expected.feedback} : evaluate(expected,answer);
  if(result.score===null&&!skipped) return {caseState,result};
  const stamp = new Date(time(at)).toISOString();
  const entry = {
   item:expected.id,profile:expected.profile,context:expected.context,family:expected.family,
   kind:expected.kind,score:result.score,hint:!!hint,at:stamp
  };
  if(expected.kind==='diagnostic') {
   const matched = result.score===0 && !hint && matchesAnswer(answer,expected.signals||[] ,expected.type);
   let hypotheses = caseState.hypotheses.map(h=>h.profile===expected.profile ?
    {...h, confidence:matched?'supported':result.score===1&&!hint?'weakened':'open',
     reason:matched?'Das Muster ist auch in einer gezielten Folgeaufgabe aufgetreten. Es bleibt eine Arbeitshypothese.':
      result.score===1&&!hint?'Die zugehörige Folgeaufgabe wurde ohne Hilfe gelöst.':'Die Folgeaufgabe erlaubt keine eindeutige Zuordnung.'} : h);
   const history = [...caseState.history,entry];
   const available = hypotheses.some(h=>!history.some(a=>a.profile===h.profile));
   if(available && history.length<caseState.diagnosisBudget) return {caseState:{...caseState,hypotheses,history},result};
   const supported = hypotheses.filter(h=>h.confidence==='supported');
   const profile = supported.length===1 ? supported[0].profile : null;
   return {caseState:{...caseState,hypotheses,history,profile,
    phase:profile?'contrast':'done',status:profile?'learning':'insufficient',
    reason:profile?'Ein Fehlermuster ist in der Folgeaufgabe erneut aufgetreten. Die nächste Aufgabe stellt zwei Fälle gegenüber.':
     supported.length?'Mehrere Ansätze bleiben plausibel. Nutze die Erklärung zum gesamten Lernknoten.':
     'Die Folgeaufgaben ergeben kein klares Muster. Ein einzelner Fehler bleibt offen.'},result};
  }
  const history = [...caseState.history,entry];
  if(expected.kind==='contrast') {
   return {caseState:{...caseState,history,phase:'repair',status:'learning'},result};
  }
  if(expected.kind==='repair') {
   const independent = result.score===1 && !hint;
   return {caseState:{...caseState,history,phase:'done',status:independent?'awaiting-transfer':'needs-review',
    due:independent?new Date(time(at)+day).toISOString():undefined,
    reason:independent?(expected.type==='choice'?'Passende Antwort gewählt. Eine spätere Aufgabe prüft die eigenständige Anwendung.':
     'Selbstständig angewendet. Eine spätere Aufgabe in einem anderen Kontext kann den Fortschritt bestätigen.'):

     'Der Ansatz bleibt ein Übungsthema. Die Erklärung steht weiterhin am Lernknoten zur Verfügung.'},result};
  }
  return {caseState,result};
 }

 function verify(caseState,event,profiles) {
  if(caseState?.status!=='awaiting-transfer' || !event || event.kind!=='echo' || event.score!==1 || event.hint ||
     !(event.independent===true || event.weight>=.99) || !event.context || !event.family || event.node!==caseState.node ||
     !Number.isFinite(time(event.at)) || !Number.isFinite(time(caseState.due)) || time(event.at)<time(caseState.due)) return caseState;
  const profile = indexes(profiles).byId.get(caseState.profile);
  const last = caseState.history.findLast(a=>a.kind==='repair'&&a.score===1&&!a.hint);
  if(!profile || !last || event.family===last.family || event.context===last.context ||
     ![profile.id+'-transfer',...(profile.verification || [])].includes(event.item)) return caseState;
  return {...caseState,status:'resolved',resolvedAt:new Date(time(event.at)).toISOString(),resolvedBy:event.id,
   reason:'Der Ansatz wurde später auch in einer anderen Aufgabe ohne Hilfe angewendet.'};
 }

 function reviewTask(caseState,profiles,now=Date.now()) {
  if(caseState?.status!=='awaiting-transfer' || !(time(now)>=time(caseState.due))) return null;
  const profile = indexes(profiles).byId.get(caseState.profile);
  return profile ? taskFor(profile,'transfer') : null;
 }

 function library(cases, profiles) {
  const {byId} = indexes(profiles);
  const entries = new Map();
  for(const entry of cases || []) {
   const key = entry.profile || entry.node;
   const previous = entries.get(key);
   const count = (previous?.count || 0)+1;
   const latest = previous && time(previous.createdAt)>time(entry.createdAt) ? previous : entry;
   entries.set(key,{
    ...latest,count,title:byId.get(latest.profile)?.title || 'Ansatz noch offen',
    label:({'open':'Ursache offen',learning:'In Bearbeitung','needs-review':'Weiter üben',
     'awaiting-transfer':'Später überprüfen',resolved:'In neuer Anwendung bestätigt',insufficient:'Ursache offen',
     unassessed:'Bewertung offen'})[latest.status] || 'Ursache offen'
   });
  }
  return [...entries.values()].sort((a,b)=>time(b.createdAt)-time(a.createdAt));
 }

 function validate(profiles,nodes) {
  const errors = [], byNode = new Map(nodes.map(node=>[node.id,node])), ids = new Set();
  for(const profile of profiles) {
   const id = profile?.id || '(ohne ID)', node = byNode.get(profile?.node);
   if(!/^[a-z][a-z0-9-]*$/u.test(id) || ids.has(id)) errors.push(id+': ungültige oder doppelte ID');
   ids.add(id);
   if(!node || !Object.hasOwn(taxonomy,profile?.category)) errors.push(id+': ungültiger Lernknoten oder Fehlertyp');
   if(!['title','explanation','alternative','example','counterexample'].every(key=>safeText(profile?.[key])) ||
      !['author-draft','source_checked','reviewed'].includes(profile?.status)) errors.push(id+': unvollständiges Profil');
   if(!Array.isArray(profile?.prerequisites) || profile.prerequisites.some(ref=>!byNode.has(ref)||ref===profile.node)) errors.push(id+': ungültige Voraussetzung');
   if(!Array.isArray(profile?.triggers) || !profile.triggers.length) errors.push(id+': Auslöser fehlt');
   for(const trigger of profile?.triggers || []) {
    const item = node?.items.find(i=>i.id===trigger.item);
    if(!item || !Array.isArray(trigger.answers) || !trigger.answers.length ||
       trigger.answers.some(s=>!safeText(s)||matchesAnswer(s,item.answers||[],item.type)) ||
       item?.type==='choice' && trigger.answers.some(s=>!item.options.includes(s))) errors.push(id+': unzulässiger Auslöser '+trigger.item);
   }
   const prompts = new Set();
   for(const key of taskKinds) {
    const task = profile?.[key];
    if(!task || !['number','choice','free'].includes(task.type) || !['prompt','hint','feedback','context'].every(field=>safeText(task[field])) ||
       !Array.isArray(task.answers) || !task.answers.length || !task.answers.every(safeText)) {
     errors.push(id+': unvollständige Aufgabe '+key);
     continue;
    }
    const prompt = normalize(task.prompt);
    if(prompts.has(prompt)) errors.push(id+': wiederholte Aufgabe '+key);
    prompts.add(prompt);
    if(task.type==='choice' && (!Array.isArray(task.options)||new Set(task.options.map(normalize)).size!==task.options.length||
       task.options.length<2||!task.answers.every(a=>task.options.includes(a))||task.answers.length>=task.options.length)) errors.push(id+': ungültige Auswahl '+key);
    if(key==='transfer' && task.type==='choice') errors.push(id+': Transfer braucht eine eigenständige Antwort');
    if(key==='diagnostic' && (!Array.isArray(task.signals)||!task.signals.length||
       task.signals.some(s=>!safeText(s)||matchesAnswer(s,task.answers,task.type)||task.type==='choice'&&!task.options.includes(s)))) errors.push(id+': kein trennendes Fehlersignal');
   }
   if(profile?.repair?.context === profile?.transfer?.context) errors.push(id+': gleicher Übungs- und Transferkontext');
  }
  return errors;
 }
 return {taxonomy,analyze,open,next,respond,reviewTask,verify,library,validate,evaluate,validateActivitySignals,forgeCase,realityCase,tasks:profiles=>indexes(profiles).tasks};
})();
if(typeof module!=='undefined') module.exports=NovaDebugger;
