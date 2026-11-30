'use strict';
// Reproducible, read-only editorial backlog. No content or status is changed.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),baseline=require('../docs/10x-baseline.json');
function git(args){return execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:128*1024*1024})}
function readSnapshot(ref){
 const read=p=>ref?git(['show',ref+':'+p]):fs.readFileSync(path.join(root,p),'utf8');
 const files=(ref?git(['ls-tree','--name-only',ref,'atlas/']).trim().split('\n'):fs.readdirSync(path.join(root,'atlas')).map(p=>'atlas/'+p)).filter(p=>/^atlas\/data-\d+\.js$/.test(p)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
 if(!files.length)throw Error('Missing atlas chunks at '+(ref||'working tree'));
 const catalog=JSON.parse(read('atlas/catalog.js').trim().slice('const CAT='.length,-1));
 const data=JSON.parse(files.map(p=>JSON.parse(read(p).trim().slice('NOVA_PARTS.push('.length,-2))).join(''));
 return {catalog,data};
}
function planEditorial(before, current) {
 const norm=v=>typeof v==="string"?v.normalize("NFKC").trim().replace(/\s+/g," ").toLocaleLowerCase("de"):"";
 const words=v=>typeof v==="string"?(v.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)||[]).length:0;
 const index=({catalog,data})=>{
  const bySubject=new Map(catalog.subjects.map(s=>[s.id,{id:s.id,title:s.title,nodes:[],titles:new Set(),topics:new Set((s.topics||[]).map(t=>norm(t.title)).filter(Boolean))}]));
  for(const n of data.nodes){const s=bySubject.get(n.subject);if(!s)throw Error("Unknown subject: "+n.subject);s.nodes.push(n);if(norm(n.title))s.titles.add(norm(n.title));}
  return bySubject;
 };
 const previous=index(before), now=index(current);
 const missingSubjects=[...previous.keys()].filter(id=>!now.has(id));
 const currentIds=new Set(current.data.nodes.map(n=>n.id));
 const missingNodes=before.data.nodes.filter(n=>!currentIds.has(n.id)).map(n=>n.id);
 const rows=[...now.values()].map(s=>{
  const b=previous.get(s.id), base=b?.titles.size??0;
  const target=b?Math.max(1,10*base):10;
  const freshTitles=[...s.titles].filter(t=>!b?.titles.has(t)).length;
  const queue=s.nodes.map(n=>{
   const blocks=[n.explanation,n.example,n.trap,n.method,n.deepening,...(n.studySections||[]).map(x=>x.text)];
   const unique=new Map(blocks.filter(x=>norm(x)).map(x=>[norm(x),x]));
   const depth=[...unique.values()].reduce((a,x)=>a+words(x),0);
   const missingSource=!/^https?:\/\//i.test(n.source||"");
   const missingFeedback=(n.items||[]).filter(q=>!norm(q.feedback)).map(q=>q.id);
   const missingFields=["goal","explanation","example","trap","method"].filter(k=>!norm(n[k]));
   const reviewPending=!["factually_reviewed","released"].includes(n.status);
   return {id:n.id,title:n.title,depth,missingSource,missingFeedback,missingFields,reviewPending,
    priority:Number(depth<100)*3+Number(missingSource)*2+Number(missingFeedback.length>0)+Number(missingFields.length>0)+Number(reviewPending)};
  }).filter(x=>x.priority>0).sort((a,b)=>b.priority-a.priority||a.depth-b.depth||a.id.localeCompare(b.id));
  return {id:s.id,title:s.title,baselineDistinctTitles:base,currentDistinctTitles:s.titles.size,currentNodes:s.nodes.length,
   newDistinctTitles:freshTitles,indicativeTarget:target,indicativeGap:Math.max(0,target-s.titles.size),coverage:Math.min(1,s.titles.size/target),distinctMainTopics:s.topics.size,
   shortNodes:queue.filter(n=>n.depth<100).length,missingSourceLinks:queue.filter(n=>n.missingSource).length,
   pendingReview:queue.filter(n=>n.reviewPending).length,queue};
 }).sort((a,b)=>a.coverage-b.coverage||b.indicativeGap-a.indicativeGap||a.id-b.id);
 return {missingSubjects,missingNodes,unchangedBaselineSubjects:rows.filter(r=>previous.has(r.id)&&r.newDistinctTitles===0).map(r=>r.id),
  totalSubjects:now.size,totalNodes:current.data.nodes.length,rows};
}
function selfTest(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const n=(id,subject,title,extra={})=>({id,subject,title,explanation:"Ein kurzer Text.",source:"draft",status:"draft",items:[{id:id+"-q"}],...extra});
 const snap=(subjects,nodes)=>({catalog:{subjects:subjects.map(id=>({id,title:"Fach "+id,topics:[]}))},data:{nodes}});
 const before=snap([1,2],[n("a",1,"Alpha"),n("b",2,"Beta")]);
 const current=snap([1,3],[n("a",1,"Alpha"),n("c",1," ALPHA "),n("d",1,"Gamma"),n("e",3,"Delta")]);
 const r=planEditorial(before,current);
 assert(r.missingSubjects.join()==="2","lost subject");
 assert(r.missingNodes.join()==="b","lost node");
 const a=r.rows.find(x=>x.id===1);
 assert(a.currentDistinctTitles===2&&a.newDistinctTitles===1&&a.indicativeTarget===10,"dedup/growth");
 assert(a.shortNodes===3&&a.missingSourceLinks===3&&a.pendingReview===3,"quality queue");
 assert(r.rows[0].id===3,"prioritization");
 assert(planEditorial(before,before).unchangedBaselineSubjects.length===2,"unchanged subjects");
 return 6;
}
if(require.main===module){
 try{
  if(process.argv.includes('--self-test')){console.log('Editorial queue fixtures passed: '+selfTest());}
  else{
   const before=readSnapshot(baseline.baselineCommit),now=readSnapshot();
   const editorial=planEditorial(before,now);
   const {auditMetrics}=require('../engine/core.js');
   const audit=auditMetrics(now.catalog,now.data);
   const report={schemaVersion:1,baselineCommit:baseline.baselineCommit,measuredHead:git(['rev-parse','HEAD']).trim(),workingTree:git(['status','--porcelain']).trim()?'dirty':'clean',metrics:audit.stats,targets:audit.targets,gaps:audit.gaps,allNumericalTargetsReached:audit.allNumericalTargetsReached,quality:audit.quality,editorial,limitations:'Per-subject distinct title targets are planning proxies (10x baseline, or 10 for subjects added later); they are not hard curriculum or release requirements. Title identity does not establish semantic uniqueness. Short texts and missing links are review candidates, not automatic errors. Stored review status is not independently verified. All counts describe actual atlas data, not a release certification.'};
   console.log(JSON.stringify(report,null,2));
   if(editorial.missingSubjects.length||editorial.missingNodes.length||process.argv.includes('--require-targets')&&!audit.allNumericalTargetsReached)process.exitCode=1;
  }
 }catch(e){console.error('Editorial audit failed: '+e.message);process.exitCode=1}
}
module.exports={planEditorial,selfTest};
