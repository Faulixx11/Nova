'use strict';
const assert=require('node:assert/strict'),E=require('../engine/core.js');
const nodes=[{"id":"a","subject":1,"version":1,"minutes":6,"level":1,"prerequisites":[],"items":[{"id":"a-1","family":"a-f1","type":"free","dimension":"Abruf"},{"id":"a-2","family":"a-f2","type":"number","dimension":"Anwendung"},{"id":"a-3","family":"a-f3","type":"open","dimension":"Transfer"}]},{"id":"b","subject":2,"version":1,"minutes":6,"level":1,"prerequisites":[],"items":[{"id":"b-1","family":"b-f1","type":"free","dimension":"Abruf"},{"id":"b-2","family":"b-f2","type":"number","dimension":"Anwendung"},{"id":"b-3","family":"b-f3","type":"open","dimension":"Transfer"}]},{"id":"c","subject":1,"version":1,"minutes":6,"level":1,"prerequisites":["a"],"items":[{"id":"c-1","family":"c-f1","type":"free","dimension":"Abruf"},{"id":"c-2","family":"c-f2","type":"number","dimension":"Anwendung"},{"id":"c-3","family":"c-f3","type":"open","dimension":"Transfer"}]}],state={"goals":[1],"paused":[],"seen":{"b":"2026-01-01"},"minutes":10,"attempts":[{"node":"b","item":"b-1","family":"b-f1","version":1,"score":0,"weight":1,"hint":false,"at":"2026-01-01T00:00:00Z"}],"reviews":{"b-1":{"node":"b","item":"b-1","version":1,"due":"2026-01-02T00:00:00Z"}}},now=1767398400000;
const p=E.buildLearningPlan(state,nodes,{now});assert.equal(p.tasks[0].item,'b-1');assert.ok(p.estimatedMinutes<=10);assert.equal(new Set(p.tasks.map(t=>t.item)).size,p.tasks.length);assert.ok(p.tasks.some(t=>t.intro&&t.node==='a'));assert.equal(E.recommend(state,nodes.map(n=>({...n,status:'factually_reviewed'})),now)[0].node.id,'b');assert.ok(E.buildLearningPlan({...state,paused:['b']},nodes,{now}).tasks.every(t=>t.node!=='b'));assert.ok(E.buildLearningPlan(state,nodes,{now,subject:1}).tasks.every(t=>t.node!=='b'));
const n={id:'x',version:1,status:'draft'},q={id:'q',family:'f',type:'number',dimension:'Abruf',answers:['2']};let s=E.initial();s=E.record(s,n,q,'1',false,now,'a');s=E.record(s,n,q,'2',false,now+60000,'b');assert.equal(s.attempts[1].weight,1);s=E.record(s,n,q,'2',false,now+86460001,'c');assert.equal(s.attempts[2].delayed,true);assert.equal(E.evidence(s,n).Langzeitstabilität.independent,1);assert.equal(E.validBackup({...E.initial(),minutes:22}),true);console.log('Adaptive planning and evidence fixtures passed');

// Regression: when no due items or new nodes remain, rotate towards untouched families.
const rotationNodes=nodes.slice(0,2).map(n=>({...n,items:n.items.slice(0,2)}));
const rotationState={...E.initial(),goals:[],minutes:5,seen:{a:'2026-01-01',b:'2026-01-01'},attempts:rotationNodes[0].items.map(q=>({node:'a',item:q.id,family:q.family,version:1,score:1,weight:1,hint:false,at:'2026-01-02T00:00:00Z'}))};
const rotated=E.buildLearningPlan(rotationState,rotationNodes,{now});assert.equal(rotated.tasks[0].node,'b');assert.ok(rotated.estimatedMinutes<=5);assert.equal(new Set(rotated.tasks.map(t=>t.item)).size,rotated.tasks.length);
const balanced=E.buildLearningPlan({...rotationState,attempts:[]},rotationNodes,{now});assert.notEqual(balanced.tasks[0].node,balanced.tasks[1].node);console.log('Practice variety fixtures passed');


 // Deterministic generated-practice expansion: independent prompt-based answer oracles.
 const G=require('../engine/infinity.js'),{readAtlas}=require('./import-batch.cjs');
 const targetIds=["s106-2x01-euclidean-algorithm","s106-2x01-congruence","s106-2x06-divisor-count","s107-2x02-pigeonhole","s107-2x06-inclusion-exclusion","s116-2x01-degree","s116-2x01-trees","s117-2x01-rounding","s118-depthlab11-linkage","s119-2x01-water-balance","s125-10x07-radians","s127-2x03-quadratic-minimum","s128-2x03-calibration-offset","s129-10x02-interference","s134-2x03-energy-power","s135-2x03-headway-wait","s138-2x04-balance","s140-10x02-filters"];
 const oracles={
  's106-2x01-euclidean-algorithm':q=>{let [a,b]=nums(q);while(b){[a,b]=[b,a%b]}return a;},
  's106-2x01-congruence':q=>{let [n,m]=nums(q);return n%m;},
  's106-2x06-divisor-count':q=>{let [p,u,r,v,s,w]=nums(q);return (u+1)*(v+1)*(w+1);},
  's107-2x02-pigeonhole':q=>{let [n,k]=nums(q);return Math.ceil(n/k);},
  's107-2x06-inclusion-exclusion':q=>{let [a,b,c]=nums(q);return a+b-c;},
  's116-2x01-degree':q=>{return 2*nums(q)[0];},
  's116-2x01-trees':q=>{return nums(q)[0]-1;},
  's117-2x01-rounding':q=>{let [a,b]=nums(q);return Math.abs(b-a);},
  's118-depthlab11-linkage':q=>{let [r,n]=nums(q);return 100*r/n;},
  's119-2x01-water-balance':q=>{let [p,e,q0]=nums(q);return p-e-q0;},
  's125-10x07-radians':q=>{let [n,d]=nums(q);return 180*n/d;},
  's127-2x03-quadratic-minimum':q=>{let [k,h,c]=nums(q);return h;},
  's128-2x03-calibration-offset':q=>{let [m,b,x]=nums(q);return m*x+b;},
  's129-10x02-interference':q=>{let [a,b]=nums(q);return Math.abs(a-b);},
  's134-2x03-energy-power':q=>{let [p,t]=nums(q);return p*t;},
  's135-2x03-headway-wait':q=>{return nums(q)[0]/2;},
  's138-2x04-balance':q=>{let [s,b,d,i,o]=nums(q);return s+b-d+i-o;},
  's140-10x02-filters':q=>{let a=nums(q);return a.reduce((s,v)=>s+v,0)/a.length;},
 };
 function nums(q){return (q.prompt.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number)}
 const atlas=readAtlas(),byId=new Map(atlas.data.nodes.map(n=>[n.id,n]));
 let generated=0;
 for(const id of targetIds){
  const node=byId.get(id);assert.ok(node,'Missing generator lesson '+id);
  const variants=new Set();
  for(const level of [1,2,3])for(let seed=0;seed<64;seed++){
   const q=G.make(id,seed,level);assert.ok(q,id);assert.deepEqual(G.make(id,seed,level),q);
   assert.equal(q.family,id+'-g07-family');assert.equal(q.reviewKey,id+'-g07-review');
   assert.equal(q.type,'number');assert.ok(q.hint&&q.feedback);
   assert.equal(Number(q.answers[0]),oracles[id](q),q.prompt);
   assert.equal(E.grade(q,q.answers[0]),1);assert.equal(E.grade(q,String(Number(q.answers[0])+1)),0);
   assert.deepEqual(G.resolve(node,q.id),q);assert.equal(G.resolve(node,q.reviewKey,seed).family,q.family);
   variants.add(q.prompt);generated++;
  }
  assert.ok(variants.size>1,'Nonvarying family '+id);
  assert.equal(G.make(id,-1,1),null);assert.equal(G.make(id,0,4),null);
 }
 console.log('Generated practice fixtures passed: '+targetIds.length+' new families, '+generated+' deterministic cases');

// New generator families: independent prompt-derived oracles, catalog reachability and grading.
{
 const extraOracles={
  "s11-k12-successive-percent-lesson": ([b,u,d])=>b*(1+u/100)*(1-d/100),
  "s13-u08-similarity-lesson": ([b,k])=>b*k**2,
  "s13-k09-vectorslines-lesson": ([x,y,X,Y])=>(Y-y)/(X-x),
  "s15-k09-z10-determinant-lesson": ([b,c,d,e])=>b*e-c*d,
  "s17-k09-z10-binomial-lesson": ([n,k])=>Array.from({length:2**n},(_,i)=>i.toString(2).replace(/0/g,'').length).filter(x=>x===k).length,
  "s17-k09-z12-variance-lesson": ([lo,hi])=>{const m=(lo+hi)/2;return ((lo-m)**2+(hi-m)**2)/2},
  "s35-k13-precision-recall-lesson": ([tp,fp])=>100*tp/(tp+fp),
  "s40-evo11-kinematics-velocity": ([v,t])=>v*t,
  "s62-v05-2": ([one,n,c])=>n*c/100,
  "s72-v05-2": ([f,v,p])=>f/(p-v),
  "s134-10x07-efficiency": ([input,out])=>100*out/input,
  "s143-10x02-soil-index": ([total,pore])=>100*pore/total,
  "s137-2x03-compound-growth": ([b,r])=>b+b*r/100+(b+b*r/100)*r/100
 };
 let count=0;
 for(const [id,oracle] of Object.entries(extraOracles)){
  const node=byId.get(id);assert.ok(node,'Missing generator lesson '+id);
  assert.ok(atlas.catalog.subjects.some(s=>s.courses.some(c=>c.nodeIds.includes(id))),'Missing course reference '+id);
  const variants=new Set();
  for(const level of [1,2,3])for(let seed=0;seed<64;seed++){
   const q=G.make(id,seed,level);assert.ok(q&&q.hint&&q.feedback,id);assert.deepEqual(G.make(id,seed,level),q);
   assert.ok(Math.abs(Number(q.answers[0])-oracle(nums(q)))<1e-8,q.prompt);
   assert.equal(E.grade(q,q.answers[0]),1);assert.equal(E.grade(q,String(Number(q.answers[0])+1)),0);
   assert.deepEqual(G.resolve(node,q.id),q);assert.equal(G.resolve(node,q.reviewKey,seed).family,q.family);
   assert.equal(q.family,id+'-g07-family');assert.equal(q.reviewKey,id+'-g07-review');
   variants.add(q.prompt);count++;
  }
  assert.ok(variants.size>1,'Nonvarying family '+id);
 }
 console.log('Additional practice fixtures passed: '+Object.keys(extraOracles).length+' families, '+count+' deterministic cases');
}

// Validate rendered quantities independently of the generator formulas.
{
 const engine=require('../engine/infinity.js');
 const ids=['s11-praxis-packen','s11-praxis-takt','s11-praxis-mischung','s16-praxis-mittelwertausgleich'];
 for(const [index,id] of ids.entries())for(let level=1;level<=3;level++)for(let seed=0;seed<100;seed++){
  const item=engine.make(id,seed,level),nums=item.prompt.match(/\d+/g).map(Number);
  const [u,v,w]=nums,answer=Number(item.answers[0]);
  assert.ok(Number.isInteger(answer)&&answer>0);
  if(index===0)assert.ok(answer*u>=v&&(answer-1)*u<v);
  if(index===1){
   let first=u;while(first%v)first+=u;
   assert.equal(first,answer);
  }
  if(index===2)assert.equal(answer*v,(w-answer)*u);
  if(index===3){
   const mean=nums.pop();
   assert.equal(nums.reduce((a,b)=>a+b,answer),mean*(nums.length+1));
  }
  assert.deepEqual(engine.resolve({id,items:[]},item.id),item);
 }
 const miss=(item,day,score=0)=>({node:'a',version:1,item,score,at:'2026-01-0'+day+'T00:00:00Z'});
 const first=attempts=>E.buildLearningPlan({...E.initial(),attempts},nodes,{minutes:10}).tasks[0].item;
 const history=[miss('a-2',4),miss('a-1',3),miss('a-1',1)];
 assert.equal(first(history),'a-1');
 assert.equal(first([...history,miss('a-1',2,1)]),'a-2');
}

// Every French variant must survive a review round-trip and accept its own answer.
{
 const engine=require('../engine/infinity.js');
 const french=Object.keys(engine.configs).filter(id=>engine.configs[id].startsWith('fr-'));
 assert.equal(french.length,12);
 for(const id of french){
  const prompts=new Map();
  for(let level=1;level<=3;level++)for(let seed=0;seed<600;seed++){
   const q=engine.make(id,seed,level);
   assert.equal(q.type,'free');
   assert.ok(q.feedback&&q.hint&&!q.prompt.includes('undefined'));
   assert.deepEqual(engine.resolve({id,items:[]},q.id),q);
   for(const a of q.answers)assert.equal(E.grade(q,a),1);
   assert.equal(E.grade(q,'xyz'),0);
   if(prompts.has(q.prompt))assert.deepEqual(q.answers,prompts.get(q.prompt));
   prompts.set(q.prompt,q.answers);
  }
  assert.ok(prompts.size>=6);
 }
}
