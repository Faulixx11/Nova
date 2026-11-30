'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const norm=s=>String(s??'').normalize('NFKC').trim().replace(/\s+/g,' ');
function loadModels(){
 const source=fs.readFileSync(path.resolve(__dirname,'../app/infinity.js'),'utf8');
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const sandbox={document:{addEventListener(){}},session:null,esc,activePredictionView:()=>'',ACTIVE_PREDICTIONS:{}};
 const ctx=vm.createContext(sandbox);
 const configs=vm.runInContext(source+'\n;modelConfigs;',ctx,{timeout:1000});
 const call=(name,key,value)=>{
  ctx.auditKey=key;ctx.auditValue=value;
  return vm.runInContext(name==='view'?'infinityModel(auditKey)':'modelMarkup(auditKey,auditValue)',ctx,{timeout:1000});
 };
 return {configs,render:(key,v)=>call('render',key,v),view:key=>call('view',key)};
}
function measure(catalog,data,model=loadModels()){
 const keys=new Map(),courseNodes=new Set(catalog.subjects.flatMap(s=>(s.courses||[]).flatMap(c=>c.nodeIds||[])));
 for(const n of data.nodes)if(courseNodes.has(n.id)&&!['archived','rejected','needs_review'].includes(n.status)&&typeof n.infinityVisual==='string'&&n.infinityVisual){
  if(!keys.has(n.infinityVisual))keys.set(n.infinityVisual,[]);
  keys.get(n.infinityVisual).push(n.id);
 }
 const included=[],excluded=[],signatures=new Set();
 for(const [key,nodeIds] of [...keys].sort(([a],[b])=>a.localeCompare(b))){
  try{
   if(!Object.hasOwn(model.configs,key))throw Error('missing registered model');
   const [title,label,min,max,step,initial]=model.configs[key];
   if(!norm(title)||!norm(label)||![min,max,step,initial].every(Number.isFinite)||min>=max||step<=0||initial<min||initial>max)throw Error('invalid parameter configuration');
   const values=[...new Set([min,initial,max,Math.min(max,min+step),Math.max(min,max-step)])];
   const outcomes=values.map(value=>{
    const html=model.render(key,value);
    if(typeof html!=='string'||/\b(?:NaN|undefined|Infinity)\b/.test(html))throw Error('invalid rendered outcome');
    const svg=html.match(/<svg\b[\s\S]*?<\/svg>/),caption=html.match(/<p class="model-caption">([\s\S]*?)<\/p>/);
    if(!svg||!caption||norm(caption[1]).length<12||!/\brole="img"/.test(svg[0]))throw Error('missing accessible visualization or explanation');
    return [norm(svg[0].replace(/\saria-label="[^"]*"/g,'')),norm(caption[1])];
   });
   if(new Set(outcomes.map(x=>x[0])).size<2||new Set(outcomes.map(x=>x[1])).size<2)throw Error('parameter does not change visualization and explanation');
   const view=model.view(key);
   if(typeof view!=='string'||!view.includes('data-model="'+key+'"')||!view.includes('type="range"')||!view.includes('id="infinityPlot"'))throw Error('not reachable through the interactive model view');
   const signature=JSON.stringify(outcomes);
   if(signatures.has(signature))throw Error('identical sampled outcomes already counted');
   signatures.add(signature);included.push({key,nodeIds,samples:values.length});
  }catch(e){excluded.push({key,nodeIds,reason:e.message});}
 }
 return {count:included.length,included,excluded,unlinkedRegistered:Object.keys(model.configs).filter(k=>!keys.has(k)).sort()};
}
function selfTest(){
 const config=['Model','Value',0,2,1,1],catalog={subjects:[{courses:[{nodeIds:['a','b','c','d','e']}]}]};
 const data={nodes:[{id:'a',infinityVisual:'one',status:'draft'},{id:'b',infinityVisual:'one',status:'draft'},{id:'c',infinityVisual:'clone',status:'draft'},{id:'d',infinityVisual:'bad',status:'draft'},{id:'e',infinityVisual:'unseen',status:'archived'},{id:'f',infinityVisual:'unseen',status:'draft'}]};
 const model={configs:{one:config,clone:config,bad:config,unseen:config},render:(key,v)=>'<svg role="img" aria-label="'+key+'"><text>'+(key==='bad'?0:v)+'</text></svg><p class="model-caption">Explanatory outcome '+(key==='bad'?0:v)+'</p>',view:key=>'<div id="infinityPlot"></div><input type="range" data-model="'+key+'">'};
 const r=measure(catalog,data,model);
 assert.equal(r.count,1);assert.equal(r.excluded.length,2);assert.ok(r.excluded.some(x=>x.reason.includes('identical')));assert.ok(r.excluded.some(x=>x.reason.includes('does not change')));assert.deepEqual(r.unlinkedRegistered,['unseen']);
 assert.equal(measure({subjects:[]},{nodes:[]},model).count,0);
}
if(require.main===module){
 selfTest();const {catalog,data}=require('./import-batch.cjs').readAtlas();console.log(JSON.stringify(measure(catalog,data),null,2));
}
module.exports={loadModels,measure,selfTest};
