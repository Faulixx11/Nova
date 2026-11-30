'use strict';
const assert=require('node:assert/strict'),S=require('../app/search.js');
assert.equal(S.norm('Verschlußzeit!'),'verschlusszeit');
for(const [a,b] of [['verschluszeit','verschlusszeit'],['mathemtaik','mathematik'],['cache','cach'],['cache','coche']])assert.equal(S.oneEdit(a,b),true);
assert.equal(S.oneEdit('cache','cat'),false);
const entries=[{kind:'node',id:'a',key:'fotografie verschlusszeit',body:'belichtung',title:'Verschlusszeit'},{kind:'task',id:'b',key:'welche verschlusszeit',body:'fotografie',title:'Aufgabe'},{kind:'node',id:'c',key:'mathematik bruchrechnung',body:'zahlen',title:'Bruchrechnung'}];
const idx=S.prepare(entries);
assert.equal(S.top(idx,'verschlußzeit').node[0].id,'a');assert.equal(S.top(idx,'verschlußzeit').fallback,false);
assert.equal(S.top(idx,'verschluszeit').node[0].id,'a');assert.equal(S.top(idx,'verschluszeit').fallback,true);
assert.equal(S.top(idx,'mathe').node[0].id,'c');assert.equal(S.top(idx,'mathe').fallback,false);
assert.equal(S.top(idx,'mathemtaik').node[0].id,'c');assert.equal(S.top(idx,'mathemtaik').fallback,true);
assert.equal(S.top(idx,'fotografie belichtung').node[0].id,'a');
assert.equal(S.top(idx,'unauffindbar').matched,0);
// Synthetic scale is a performance fixture, never part of the production atlas.
const data=[];for(let i=0;i<21440;i++){data.push({kind:'node',id:'n'+i,key:'fach thema '+i,body:'gemeinsames prinzip',title:'Thema '+i});for(let j=0;j<4;j++)data.push({kind:'task',id:'q'+i+'-'+j,key:'aufgabe '+i+' '+j,body:'fach thema '+i,title:'Aufgabe'});}
const scaled=S.prepare(data);
function legacy(query){const q=S.norm(query),terms=q.split(' ');return data.map((x,i)=>({x,i,rank:(x.key===q?100:x.key.startsWith(q)?50:x.key.includes(q)?30:0)+terms.filter(t=>x.key.includes(t)).length*5+(x.kind==='node'?2:0)})).filter(({x})=>terms.every(t=>(x.key+' '+x.body).includes(t))).sort((a,b)=>b.rank-a.rank||a.i-b.i).map(z=>z.x);}
for(const query of ['fach','thema 9999','aufgabe 21439','gemeinsames prinzip']){
 const old=legacy(query),hit=S.top(scaled,query);assert.equal(hit.matched,old.length);
 assert.deepEqual(hit.node.map(x=>x.id),old.filter(x=>x.kind==='node').slice(0,10).map(x=>x.id));
 assert.deepEqual(hit.task.map(x=>x.id),old.filter(x=>x.kind==='task').slice(0,8).map(x=>x.id));
}
assert.equal(S.top(scaled,'fach').node.length,10);assert.equal(S.top(scaled,'fach').task.length,8);
console.log('Search exact/fuzzy fixtures and 107,200 synthetic-entry ranking parity passed');
