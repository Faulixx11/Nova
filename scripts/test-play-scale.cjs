'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),{execFileSync}=require('node:child_process'),{performance}=require('node:perf_hooks'),path=require('node:path');
const {planPlay}=require('../app/play.js');
const root=path.resolve(__dirname,'..'),before=execFileSync('git',['show','8293a7c4bf358aa7308e89542314c385da31c8cc:app/play.js'],{cwd:root,encoding:'utf8'});
const context={module:{exports:{}},console};vm.runInNewContext(before,context);
const old=context.module.exports.planPlay;
const nodes=Array.from({length:21440},(_,i)=>({id:'synthetic-'+i,subject:i%222+1,version:1,items:Array.from({length:4},(_,j)=>({id:'q-'+i+'-'+j,family:'f-'+i+'-'+(j===3?2:j),type:j===3?'open':'free',dimension:j===0?'Abruf':j===1?'Verständnis':j===2?'Anwendung':'Transfer'}))}));
const now=Date.parse('2026-01-03T00:00:00Z'),state={paused:['synthetic-8'],goals:[1,16],seen:{'synthetic-0':true},attempts:nodes.slice(0,100).map(n=>({node:n.id,item:n.items[0].id,score:1,hint:false,version:1,at:'2026-01-01T00:00:00Z'}))};
const random=()=>{let x=12345;return()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)};
for(const mode of ['quest','boss','mastery','expedition','detective','scenario','mixed','mystery']){
 const t=performance.now(),expected=old(mode,nodes,state,1,20,now,random()),a=performance.now()-t;
 const u=performance.now(),actual=planPlay(mode,nodes,state,1,20,now,random()),b=performance.now()-u;
 assert.equal(JSON.stringify(actual),JSON.stringify(expected),mode+' changed selection');
 assert.equal(JSON.stringify(planPlay(mode,nodes,state,1,8,now,()=>0)),JSON.stringify(old(mode,nodes,state,1,8,now,()=>0)),mode+' changed tie behavior');
 console.log(mode+' equivalent: baseline '+a.toFixed(1)+'ms, scan '+b.toFixed(1)+'ms');
}
console.log('Target-scale synthetic planner test passed; fixture data is not part of the learning atlas.');
