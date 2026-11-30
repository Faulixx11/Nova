'use strict';
// Reproducible supplemental baseline: never redefine the starting snapshot.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),baseline=require('../docs/10x-baseline.json');
function git(args){return execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:64*1024*1024})}
function readSnapshot(ref){
 const read=p=>ref?git(['show',ref+':'+p]):fs.readFileSync(path.join(root,p),'utf8');
 const files=(ref?git(['ls-tree','--name-only',ref,'atlas/']).trim().split('\n'):fs.readdirSync(path.join(root,'atlas')).map(p=>'atlas/'+p)).filter(p=>/^atlas\/data-\d+\.js$/.test(p)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
 if(!files.length)throw Error('Missing atlas chunks at '+(ref||'working tree'));
 const catalog=JSON.parse(read('atlas/catalog.js').trim().slice('const CAT='.length,-1));
 const data=JSON.parse(files.map(p=>JSON.parse(read(p).trim().slice('NOVA_PARTS.push('.length,-2))).join(''));
 return {catalog,data};
}
function supplementary({catalog,data}){
 const norm=x=>typeof x==='string'?x.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('de'):'';
 const examples=new Set(),explanations=new Set(),applications=new Set(),reviews=new Set(),tests=new Set(),interactive=new Set(),subtopics=new Set(),cards=new Set();
 const add=(set,value)=>{const s=norm(value);if(s)set.add(s)};
 const signature=q=>JSON.stringify([q.type,norm(q.prompt),(q.answers||[]).map(norm).sort()]);
 const placeholder=/^(wende die regel auf die folgenden aufgaben an|vergleiche deine antwort|beispiel folgt)[.!]?$/i;
 for(const s of catalog.subjects){function walk(t,d){if(d>0&&norm(t.title))subtopics.add(s.id+'|'+norm(t.title));for(const c of t.children||[])walk(c,d+1)}for(const t of s.topics||[])walk(t,0)}
 for(const n of data.nodes){
  for(const c of n.flashcards||[]){if(norm(c.front)&&norm(c.back))cards.add(JSON.stringify([norm(c.front),norm(c.back)]))}
  add(explanations,n.explanation);if(norm(n.example)&&!placeholder.test(norm(n.example)))add(examples,n.example);
  for(const s of n.studySections||[]){if(s.kind==='example'&&!placeholder.test(norm(s.text)))add(examples,s.text);if(s.kind==='understand'||s.kind==='method')add(explanations,s.text);if(Array.isArray(s.check)&&s.check.length>=2&&s.check.every(norm)) {tests.add(JSON.stringify(s.check.map(norm)));if(s.kind==='recall')reviews.add(JSON.stringify(s.check.map(norm)))}}
  for(const q of n.items||[]){if(!norm(q.prompt)||!q.answers?.length)continue;const sig=signature(q);if(['Anwendung','Transfer'].includes(q.dimension))applications.add(sig);if(q.dimension==='Abruf'&&['free','number'].includes(q.type))reviews.add(sig);if(['multi','match','order','cloze'].includes(q.type))interactive.add(sig)}
  if(n.infinityVisual||n.visual)interactive.add('model:'+n.id);
 }
 return {subtopics:subtopics.size,flashcards:cards.size,practiceExamples:examples.size,explanations:explanations.size,applicationTasks:applications.size,reviewMaterials:reviews.size,knowledgeTests:tests.size,interactiveLearning:interactive.size};
}
if(require.main===module){
 try{const before=supplementary(readSnapshot(baseline.baselineCommit)),now=supplementary(readSnapshot());for(const [key,value] of Object.entries(baseline.additionalCategories||{})){if(value!==null&&before[key]!==value)throw Error('Supplementary baseline drift '+key)}const rows=Object.fromEntries(Object.entries(before).map(([key,v])=>[key,{baseline:v,target:v===null?null:v===0?(baseline.zeroTargets?.[key]??null):10*v,current:now[key],gap:v===null?null:v===0?(baseline.zeroTargets?.[key]?Math.max(0,baseline.zeroTargets[key]-now[key]):null):Math.max(0,10*v-now[key])}]));console.log(JSON.stringify({baselineCommit:baseline.baselineCommit,rows,limitations:'Structural exact-match proxies, not verified curricula. Dedicated flashcards count distinct front/back pairs; explicit nonzero goals are necessary for zero-baseline categories. Self-checks are question/answer checks, not whole examinations. Cross-format and semantic duplicates require review.'},null,2))}catch(e){console.error('Supplementary audit unavailable; fetch the pinned baseline commit (full history) before running.',e.message);process.exitCode=1}
}
module.exports={supplementary};
