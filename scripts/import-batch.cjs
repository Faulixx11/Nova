'use strict';
// A batch is authored content, not a generator of synthetic target counts.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const Engine=require('../engine/core.js');
const root=path.resolve(__dirname,'..');
const norm=x=>typeof x==='string'?x.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('de'):'';
const words=x=>(norm(x).match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)||[]);
const clone=x=>JSON.parse(JSON.stringify(x));
const fail=m=>{throw Error(m)};
const textList=x=>Array.isArray(x)&&x.length>0&&x.every(v=>typeof v==='string'&&v.trim());
function readAtlas(dir=root){
 const read=p=>fs.readFileSync(path.join(dir,p),'utf8').trim();
 const cat=read('atlas/catalog.js');
 if(!cat.startsWith('const CAT=')||!cat.endsWith(';'))fail('Invalid catalog');
 const files=fs.readdirSync(path.join(dir,'atlas')).filter(p=>/^data-\d+\.js$/.test(p)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
 if(!files.length)fail('No atlas chunks');
 const chunks=files.map(p=>{const s=read('atlas/'+p);if(!s.startsWith('NOVA_PARTS.push(')||!s.endsWith(');'))fail('Invalid chunk '+p);return JSON.parse(s.slice('NOVA_PARTS.push('.length,-2))});
 return {catalog:JSON.parse(cat.slice(10,-1)),data:JSON.parse(chunks.join('')),files,chunks};
}
function tokens(s){return new Set(words(s))}
function similarity(a,b){let common=0;for(const x of a)if(b.has(x))common++;return common/(a.size+b.size-common||1)}
function planBatch(originalCatalog,originalData,batch){
 if(batch?.schemaVersion!==1||!/^[a-z0-9][a-z0-9-]{2,63}$/.test(batch.id||'')||!Array.isArray(batch.nodes)||!batch.nodes.length)fail('Invalid batch schema');
 const catalog=clone(originalCatalog),data=clone(originalData);
 const baseErrors=Engine.validate(catalog,data);if(baseErrors.length)fail('Existing atlas invalid: '+baseErrors.slice(0,5).join('; '));
 const before=Engine.auditMetrics(catalog,data);
 const existing=new Map(data.nodes.map(n=>[n.id,n]));
 const subjects=new Map(catalog.subjects.map(s=>[s.id,s]));
 const ids=new Set(existing.keys()),prompts=new Set(),sections=new Set();
 const candidateIndex=new Map(),warnings=[];
 function indexTitle(n){
  const key=n.subject,entry={id:n.id,title:n.title,terms:tokens(n.title)};
  if(!candidateIndex.has(key))candidateIndex.set(key,[]);
  candidateIndex.get(key).push(entry);
 }
 for(const n of data.nodes){indexTitle(n);for(const q of n.items||[])prompts.add(norm(q.prompt));for(const s of n.studySections||[])if(norm(s.text))sections.add(norm(s.text))}
 const accepted=[];
 for(const raw of batch.nodes){
  const n=clone(raw),s=subjects.get(n.subject),id=n.id;
  if(!s||typeof id!=='string'||!id.startsWith('s'+s.id+'-'+batch.id+'-')||!/^[a-z0-9-]+$/.test(id)||ids.has(id))fail('Unknown subject, invalid namespace or duplicate node: '+id);
  if(n.status!=='draft'||n.version!==1)fail('New nodes must be version 1 drafts: '+id);
  if(!Number.isInteger(n.level)||n.level<1||n.level>5||!Number.isInteger(n.minutes)||n.minutes<1||n.minutes>60)fail('Invalid level/time: '+id);
  for(const key of ['title','goal','explanation','example','trap','deepening','source'])if(!norm(n[key]))fail('Missing '+key+': '+id);
  if(!Array.isArray(n.prerequisites)||!Array.isArray(n.related)||!n.prerequisites.every(x=>typeof x==='string')||!n.related.every(x=>typeof x==='string'))fail('Explicit references required: '+id);
  if(n.sourceStatus!=='unreviewed')fail('Do not claim automatic source review: '+id);
  if(!Array.isArray(n.studySections)||n.studySections.length<3||!n.studySections.every(x=>norm(x.title)&&norm(x.text)))fail('Missing study sections: '+id);
  if(!n.studySections.some(x=>Array.isArray(x.check)&&x.check.length===2&&x.check.every(norm)))fail('Missing self-check: '+id);
  const localBlocks=new Set(n.studySections.map(x=>norm(x.text)));
  if(localBlocks.size!==n.studySections.length)fail('Repeated teaching section: '+id);
  if([...localBlocks].some(x=>sections.has(x)))fail('Teaching section already in atlas or batch: '+id);
  // A floor catches stubs, not a proof of teaching quality.
  if([...localBlocks].reduce((a,b)=>a+words(b).length,0)<100)fail('Insufficient teaching depth (<100 distinct section words): '+id);
  if(!Array.isArray(n.items)||n.items.length<3)fail('At least three tasks required: '+id);
  const dimensions=new Set(n.items.map(q=>q.dimension));
  if(!dimensions.has('Abruf')||!dimensions.has('Transfer')||!['Anwendung','Verständnis'].some(x=>dimensions.has(x)))fail('Retrieval, understanding/application and transfer required: '+id);
  const families=new Set();
  for(const q of n.items){
   if(typeof q.id!=='string'||!q.id.startsWith(id+'-')||typeof q.family!=='string'||!q.family.startsWith(id+'-')||families.has(q.family)||!norm(q.prompt)||!textList(q.answers)||!norm(q.hint)||!norm(q.feedback))fail('Incomplete/duplicated task family: '+id);
   if(prompts.has(norm(q.prompt)))fail('Exact repeated task prompt: '+q.id);
   prompts.add(norm(q.prompt));families.add(q.family);
  }
  for(const candidate of candidateIndex.get(s.id)||[]){
   if(norm(candidate.title)===norm(n.title))fail('Exact repeated node title: '+id+' / '+candidate.id);
   if(similarity(candidate.terms,tokens(n.title))>=0.65)warnings.push({kind:'similar-title',node:id,existing:candidate.id});
  }
  // Existing topic is allowed; otherwise create a real new topic.
  let topic=s.topics.find(t=>t.id===n.topic);
  if(!topic){
   if(n.topic!==id+'-t')fail('Unknown topic: '+n.topic);
   if(s.topics.some(t=>norm(t.title)===norm(n.title)))fail('Existing topic label: '+id);
   topic={id:n.topic,title:n.title,children:[]};s.topics.push(topic);
  }
  topic.children.push({id,title:n.title,children:[]});
  s.nodeCount++;
  let course=s.courses.find(c=>c.level===n.level);if(!course){course={level:n.level,nodeIds:[]};s.courses.push(course)}
  course.nodeIds.push(id);ids.add(id);indexTitle(n);for(const x of localBlocks)sections.add(x);
  data.nodes.push(n);accepted.push(n);
 }
 for(const n of accepted)for(const id of [...n.prerequisites,...n.related])if(!ids.has(id)||id===n.id)fail('Invalid related/prerequisite reference '+n.id+' → '+id);
 const errors=Engine.validate(catalog,data);if(errors.length)fail('Batch validation failed: '+errors.slice(0,10).join('; '));
 const after=Engine.auditMetrics(catalog,data),expected=accepted.reduce((a,n)=>a+n.items.length,0);
 if(after.quality.countedTasks-before.quality.countedTasks!==expected)fail('Duplicate task signatures detected');
 if(after.quality.duplicateTopicLabels>before.quality.duplicateTopicLabels)fail('New duplicate main topic');
 const fields=['nodes','uniqueWords','studySections','selfChecks','visualNodes','sourceLinks'];
 const delta=Object.fromEntries(fields.map(k=>[k,after.stats[k]-before.stats[k]]));
 delta.tasks=after.quality.countedTasks-before.quality.countedTasks;
 delta.mainTopics=after.quality.countedTopics-before.quality.countedTopics;
 return {catalog,data,accepted,delta,warnings,remaining:after.gaps};
}
function writeBatch(atlas,plan,dir=root){
 const last=atlas.chunks.at(-1),marker='],"universeSummary":';
 // Preserve existing data, including its legacy summary fields, byte-for-byte.
 // The marker can contain whitespace in historical exports; use last-chunk boundary only.
 const match=last.match(/\]\s*,\s*"universeSummary"\s*:/);
 if(!match||last.indexOf(match[0])!==last.lastIndexOf(match[0]))fail('Unrecognized final chunk; no files written');
 const pos=match.index,append=(atlas.data?.nodes?.length===0||last.slice(0,pos).endsWith('"nodes":[')?'':',')+plan.accepted.map(n=>JSON.stringify(n).replace(/</g,'\\u003c')).join(',');
 const old=last.slice(0,pos),tail=append+last.slice(pos);
 const next='data-'+String(Number(atlas.files.at(-1).match(/\d+/)[0])+1).padStart(2,'0')+'.js';
 if(fs.existsSync(path.join(dir,'atlas',next)))fail('Next chunk already exists');
 const reconstructed=JSON.parse(atlas.chunks.slice(0,-1).join('')+old+tail);
 if(JSON.stringify(reconstructed)!==JSON.stringify(plan.data))fail('Roundtrip differs; no files written');
 const encode=s=>'NOVA_PARTS.push('+JSON.stringify(s)+');\n';
 const writes=[['atlas/catalog.js','const CAT='+JSON.stringify(plan.catalog).replace(/</g,'\\u003c')+';\n'],['atlas/'+atlas.files.at(-1),encode(old)],['atlas/'+next,encode(tail)]];
 for(const [p,s] of writes)fs.writeFileSync(path.join(dir,p),s,'utf8');
 return next;
}
if(require.main===module){
 try{
  const args=process.argv.slice(2),filename=args.find(x=>!x.startsWith('--'));
  if(!filename||args.some(x=>x.startsWith('--')&&!['--apply','--accept-similarity-review'].includes(x)))fail('Usage: node scripts/import-batch.cjs <batch.json> [--apply] [--accept-similarity-review]');
  const atlas=readAtlas(),batch=JSON.parse(fs.readFileSync(filename,'utf8')),p=planBatch(atlas.catalog,atlas.data,batch);
  console.log(JSON.stringify({batch:batch.id,delta:p.delta,warnings:p.warnings,remaining:p.remaining,applied:false},null,2));
  if(args.includes('--apply')){
   if(p.warnings.length&&!args.includes('--accept-similarity-review'))fail('Inspect similarity candidates before applying; override only after editorial review');
   if(execFileSync('git',['status','--porcelain','--','atlas','index.html','app/runtime.js'],{cwd:root,encoding:'utf8'}).trim())fail('Atlas/build working tree must be clean; commit or stash existing changes first');
   const chunk=writeBatch(atlas,p);
   execFileSync(process.env.PYTHON||'python3',['scripts/build.py'],{cwd:root,stdio:'inherit'});
   execFileSync(process.execPath,['scripts/audit.cjs'],{cwd:root,stdio:'inherit'});
   console.log('Applied '+batch.id+' → '+chunk+'; review git diff before commit. No source review implied.');
  }
 }catch(e){console.error(e.message);process.exitCode=1}
}
module.exports={readAtlas,planBatch,writeBatch};
