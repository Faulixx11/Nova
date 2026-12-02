'use strict';

const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const G=require('../engine/genesis.js');
const D=require('../engine/debugger.js');
const E=require('../engine/echo.js');
const F=require('../engine/forge.js');
const R=require('../engine/reality.js');
const K=require('../engine/knowledge.js');
const echo=require('../atlas/echo-content.js');
const reality=require('../atlas/reality-content.js');

const root=path.join(__dirname,'..','atlas');
const sandbox=vm.createContext({});
const files=['catalog.js','init.js',...fs.readdirSync(root).filter(name=>/^data-.*\.js$/.test(name)).sort(),'load.js'];
for(const name of files)vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),sandbox,{filename:name});
const nodes=vm.runInContext('DATA.nodes',sandbox);
const nodeIds=new Set(nodes.map(n=>n.id));
const subjects=new Map(nodes.map(n=>[n.id,n.subject]));

const base={
 version:1,
 goals:G.templates,
 errors:require('../atlas/debugger-content.js'),
 forge:require('../atlas/forge-content.js'),
 reality:reality.scenarios,
 links:echo.links,
 transfers:echo.activities,
 journeys:require('../atlas/journeys.js')
};
const keys=Object.keys(base).filter(key=>key!=='version');
const argv=process.argv.slice(2);
const strict=argv.includes('--require-targets');
if(strict)argv.splice(argv.indexOf('--require-targets'),1);
let pkg=base;
if(argv.length){
 if(argv[0]!=='--preview'||argv.length!==2)throw Error('Usage: node scripts/audit-knowledge-os.cjs [--preview package.json]');
 const preview=JSON.parse(fs.readFileSync(argv[1],'utf8'));
 if(preview?.version!==1||Object.keys(preview).some(key=>key!=='version'&&!keys.includes(key))||
    keys.some(key=>preview[key]!==undefined&&(!Array.isArray(preview[key])||preview[key].some(item=>!item||typeof item!=='object')))){
  throw Error('Inhaltspaket: Version 1 und Listen mit Objekten erwartet.');
 }
 pkg={version:1,...Object.fromEntries(keys.map(key=>[key,[...base[key],...(preview[key]||[])]]))};
}
const activities=[...pkg.forge,...pkg.reality.map(s=>({...s,kind:'reality'})),...pkg.transfers];
const problems=[];
const duplicates=(entries,label,key='id')=>{
 const ids=new Set();
 for(const entry of entries){
  if(typeof entry[key]!=='string'||!entry[key].trim()||ids.has(entry[key]))problems.push(label+': ungültiger oder doppelter Wert '+entry[key]);
  ids.add(entry[key]);
 }
};
duplicates(pkg.goals,'GENESIS');
duplicates(activities,'Aktivität');
duplicates(pkg.forge,'FORGE', 'prompt');
duplicates(D.tasks(pkg.errors).map(task=>({prompt:task.prompt.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')})),'DEBUGGER','prompt');
for(const goal of pkg.goals){
 if(typeof goal.title!=='string'||!goal.title.trim()||!Array.isArray(goal.targets)||!goal.targets.length||
    !goal.targets.every(id=>nodeIds.has(id))||!Array.isArray(goal.aliases)||!goal.aliases.every(alias=>typeof alias==='string'&&alias.trim()))problems.push('GENESIS: Lernziel unvollständig oder ungültiger Atlas-Verweis '+goal.id);
}
const scenarioIds=new Set(pkg.reality.map(s=>s.id));
problems.push(
 ...D.validate(pkg.errors,nodes),
 ...D.validateActivitySignals(activities,pkg.errors),
 ...F.validate(pkg.forge,nodeIds,scenarioIds),
 ...R.validateCatalog(pkg.reality,nodes),
 ...E.validate({version:1,links:pkg.links,activities:pkg.transfers},nodes),
 ...K.validateJourneys(pkg.journeys,nodes,activities)
);
for(const activity of pkg.transfers){
 for(const profile of activity.verifies||[]){
  if(!pkg.errors.some(error=>error.id===profile&&error.node===activity.node))problems.push('ECHO: unbekanntes Fehlerprofil '+profile);
 }
}
for(const journey of pkg.journeys){
 if(!pkg.goals.some(goal=>goal.id===journey.goal))problems.push('Lernreise: fehlende Zielvorlage '+journey.id);
 if(!Array.isArray(journey.prerequisites)||!journey.prerequisites.every(id=>nodeIds.has(id)))problems.push('Lernreise: ungültige Voraussetzungen '+journey.id);
 for(const [index,step] of journey.steps.entries())if(step.kind==='echo'&&!journey.steps.slice(0,index).some(prior=>prior.id===step.readinessStep&&prior.node===step.node))problems.push('Lernreise: fehlender vorgelagerter Transfer-Nachweis '+step.id);
}
const distinct=(entries,key)=>new Set(entries.map(key)).size;
const counts={
 goalTemplates:pkg.goals.length,routeVariants:Object.keys(G.variants).length,
 scenarios:pkg.reality.length,worlds:distinct(pkg.reality,s=>s.world),
 forgeActivities:pkg.forge.length,workshops:distinct(pkg.forge,t=>t.type),
 errorProfiles:pkg.errors.length,errorSubjects:distinct(pkg.errors,e=>subjects.get(e.node)),
 transferLinks:pkg.links.length,transferActivities:pkg.transfers.length,journeys:pkg.journeys.length
};
const targets={goalTemplates:100,routeVariants:5,scenarios:24,worlds:8,forgeActivities:80,workshops:8,errorProfiles:100,errorSubjects:12,transferLinks:100,transferActivities:50,journeys:10};
const deficits=Object.fromEntries(Object.entries(targets).map(([key,target])=>[key,Math.max(0,target-counts[key])]).filter(([,n])=>n>0));
const targetsMet=Object.keys(deficits).length===0;
console.log(JSON.stringify({version:1,mode:argv.length?'preview':'catalog',counts,targets,deficits,targetsMet,problems},null,2));
process.exitCode=problems.length||(strict&&!targetsMet)?1:0;
