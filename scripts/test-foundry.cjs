'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const F=require('../engine/foundry.js');
const V=require('../engine/vault.js');
const E=require('../engine/core.js');
const root=path.join(__dirname,'..','atlas'), sandbox=vm.createContext({});
const files=['catalog.js','init.js',...fs.readdirSync(root).filter(name=>/^data-.*\.js$/.test(name)).sort(),'load.js'];
for(const name of files)vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),sandbox,{filename:name});
const nodes=JSON.parse(vm.runInContext('JSON.stringify(DATA.nodes)',sandbox));
const index=new Map(nodes.map(n=>[n.id,n]));
const config={seed:1741,level:2,amount:6,createdAt:'2026-12-03T07:00:00Z'};

for(const id of ['s11-n1','s16-n1','s71-n1','s1-n1','s57-u08-printing-lesson','s21-k13-ecosystem-energy-lesson']){
 const node=index.get(id), initial=F.create(node,index,[],config);
 assert.ok(initial?.entries.length,id);
 assert.deepEqual(F.create(node,index,[],config),initial);
 assert.equal(F.safe(initial,index),true,id);
 const next=F.create(node,index,[initial],{...config,seed:2811});
 if(next){
  assert.equal(F.safe(next,index),true);
  assert.ok(next.entries.every(e=>!initial.entries.some(i=>i.key===e.key||e.signature&&e.signature===i.signature)));
 }
}
const n=index.get('s11-n1'), pack=F.create(n,index,[],config);
assert.throws(()=>F.create(n,index,[],{...config,level:5}),/Ungültige/);
assert.equal(F.safe({...pack,nodeVersion:123},index),false);
assert.equal(F.safe({...pack,entries:[...pack.entries,pack.entries[0]]},index),false);
assert.equal(F.safe({...pack,entries:[{kind:'link',key:'link:unknown',ref:'unknown'}]},index),false);
assert.equal(F.safe({...pack,entries:[{...pack.entries[0],html:'<script>bad</script>'}]},index),false);
const numeric=F.task(n,17,2);
assert.match(numeric.prompt,/Von|Fahrräder|Haushalte/);
const direct=numeric.prompt.match(/entsprechen (\d+) Fahrräder genau (\d+)/);
assert.ok(direct);
assert.equal(E.grade(numeric,String(Number(direct[1])*100/Number(direct[2]))),1);
assert.deepEqual(F.resolve(n,numeric.id),numeric);

let row=V.add(V.blank(n.id),[pack]);
const entry=pack.entries[0].key;
assert.equal(V.add(row,[pack]),row);
assert.throws(()=>V.add(row,[{...pack,entries:pack.entries.slice(1)}]),/unterschiedliche/);
row=V.change(row,pack.id,'hide',entry);
assert.deepEqual(row.meta[pack.id].hidden,[entry]);
row=V.change(row,pack.id,'trash');
assert.equal(row.meta[pack.id].status,'trash');
row=V.history(row);
assert.equal(row.meta[pack.id].status,'active');
row=V.history(row);
assert.deepEqual(row.meta[pack.id].hidden,[]);
row=V.history(row);
assert.equal(row.meta[pack.id].status,'trash');
row=V.history(row,true);
assert.equal(row.meta[pack.id].status,'active');
assert.equal(row.packages[pack.id].id,pack.id);
console.log('FOUNDRY six Atlas pilots, reproducible variants, solution, validation, version, Vault lifecycle and import conflicts passed');
const fromTrash=V.add(V.blank(n.id),[pack],{[pack.id]:{status:'trash',name:'',hidden:[]}});
assert.equal(fromTrash.meta[pack.id].status,'trash');
assert.equal(V.change(fromTrash,pack.id,'active').meta[pack.id].status,'active');

const ecology=index.get('s21-k13-ecosystem-energy-lesson');
for(const seed of [0,1,2]){
 const item=F.task(ecology,seed,2);
 const numbers=item.prompt.match(/\d+/g).map(Number);
 const expected=[(base,p,q)=>base*p*q/10000,(end,q)=>end*100/q,(end,base)=>end*100/base][seed](...numbers);
 assert.equal(E.grade(item,String(expected)),1);
}
