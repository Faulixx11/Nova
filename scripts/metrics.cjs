'use strict';
function auditMetrics(catalog,data){
 const targets={subjects:100,nodes:2250,tasks:7200,mainTopics:1900,uniqueWords:250000};
 const stats={subjects:catalog.subjects.length,nodes:data.nodes.length,tasks:0,mainTopics:0,words:0,uniqueWords:0,duplicateBlocks:0,missingSourceLinks:0,drafts:0,studySections:0,selfChecks:0,sourceLinks:0,reviewedNodes:0,visualNodes:0};
 const rows=catalog.subjects.map(s=>({id:s.id,title:s.title,nodes:0,tasks:0,mainTopics:s.topics.length,uniqueWords:0,studySections:0,selfChecks:0,sourceLinks:0,reviewedNodes:0,visualNodes:0,levels:{},statuses:{},taskTypes:{},duplicateBlocks:0,missingPrerequisites:0}));
 const byId=new Map(rows.map(s=>[s.id,s])),seen=new Set(),prompts=new Map();
 const inc=(o,k)=>{o[k]=(o[k]||0)+1};
 const normalize=s=>s.trim().replace(/\s+/g," ");
 const count=s=>(s.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)||[]).length;
 stats.mainTopics=rows.reduce((a,s)=>a+s.mainTopics,0);
 for(const n of data.nodes){
  const row=byId.get(n.subject),items=n.items||[],sections=n.studySections||[];
  stats.tasks+=items.length;stats.studySections+=sections.length;stats.selfChecks+=sections.filter(s=>Array.isArray(s.check)&&s.check.length>=2&&s.check.every(x=>typeof x==="string"&&x.trim())).length;
  const hasSource=/^https?:\/\//.test(n.source||""),reviewed=["factually_reviewed","released"].includes(n.status),visual=!!(n.infinityVisual||n.visual);
  stats.sourceLinks+=Number(hasSource);stats.missingSourceLinks+=Number(!hasSource);stats.reviewedNodes+=Number(reviewed);stats.visualNodes+=Number(visual);stats.drafts+=Number(n.status==="draft");
  if(row){row.nodes++;row.tasks+=items.length;row.studySections+=sections.length;row.selfChecks+=sections.filter(s=>Array.isArray(s.check)&&s.check.length>=2&&s.check.every(x=>typeof x==="string"&&x.trim())).length;row.sourceLinks+=Number(hasSource);row.reviewedNodes+=Number(reviewed);row.visualNodes+=Number(visual);row.missingPrerequisites+=Number(!n.prerequisites?.length);inc(row.levels,n.level??"unknown");inc(row.statuses,n.status||"unknown");for(const q of items)inc(row.taskTypes,q.type||"unknown")}
  for(const q of items){if(typeof q.prompt!=="string"||!q.prompt.trim())continue;const key=normalize(q.prompt).toLocaleLowerCase("de");const p=prompts.get(key)||[];p.push(q.id);prompts.set(key,p)}
  for(const t of [n.explanation,n.example,n.trap,n.method,n.deepening,...sections.map(s=>s.text)]){
   if(typeof t!=="string"||!t.trim())continue;const k=normalize(t),w=count(k);stats.words+=w;
   if(!seen.has(k)){seen.add(k);stats.uniqueWords+=w;if(row)row.uniqueWords+=w}else{stats.duplicateBlocks++;if(row)row.duplicateBlocks++}
  }
 }
 const gaps=Object.fromEntries(Object.entries(targets).map(([k,v])=>[k,Math.max(0,v-stats[k])]));
 const reference={nodes:targets.nodes/targets.subjects,tasks:targets.tasks/targets.subjects,mainTopics:targets.mainTopics/targets.subjects,uniqueWords:targets.uniqueWords/targets.subjects};
 const subjects=rows.map(s=>({...s,sourceLinkCoverage:s.nodes?s.sourceLinks/s.nodes:0,reviewCoverage:s.nodes?s.reviewedNodes/s.nodes:0,indicativeCoverage:Object.keys(reference).reduce((a,k)=>a+Math.min(1,s[k]/reference[k]),0)/4})).sort((a,b)=>a.indicativeCoverage-b.indicativeCoverage||a.id-b.id);
 const repeatedPromptGroups=[...prompts.values()].filter(p=>p.length>1);
 return {stats,targets,gaps,allNumericalTargetsReached:Object.values(gaps).every(n=>n===0),subjects,quality:{repeatedPromptGroups:repeatedPromptGroups.length,repeatedPromptExamples:repeatedPromptGroups.slice(0,20),method:"Unique words count exact normalized teaching blocks once globally, in storage order; semantic duplicates require human review. Source links are not verified citations. Reference per subject is an indicative prioritization, not a curriculum requirement. Missing prerequisite count includes legitimate introductory nodes. Repeated prompts are review candidates, not automatically duplicates."}};
}
module.exports={auditMetrics};
