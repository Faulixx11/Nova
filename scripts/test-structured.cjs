'use strict';
const assert=require('node:assert/strict'),E=require('../engine/core.js');
const q=(type,extra)=>({id:type,family:type,dimension:'Verständnis',type,answers:['Muster'],...extra});
const multi=q('multi',{options:['A','B','C'],solution:[0,2]}),order=q('order',{options:['A','B','C'],solution:[2,0,1]}),match=q('match',{left:['X','Y'],options:['A','B'],solution:[1,0]}),cloze=q('cloze',{parts:['a','b','c'],blanks:[['rot'],['blau','BLAU']]});
for(const [item,correct,wrong,incomplete] of [[multi,[2,0],[1,2],[]],[order,[2,0,1],[0,2,1],[0,0,1]],[match,[1,0],[0,1],[1,null]],[cloze,['Rot',' blau '],['gelb','blau'],['rot','']]]){
 assert.equal(E.grade(item,JSON.stringify(correct)),1);assert.equal(E.grade(item,JSON.stringify(wrong)),0);assert.equal(E.grade(item,JSON.stringify(incomplete)),null);assert.equal(E.structuredComplete(item,JSON.stringify(incomplete)),false);
 const s=E.record(E.initial(),{id:'n',version:1,status:'draft'},item,JSON.stringify(correct),false,Date.UTC(2026,0,1),'attempt');assert.equal(s.attempts[0].weight,.35);assert.deepEqual(s.reviews,{});assert.equal(s.attempts[0].delayed,false);
}
assert.equal(E.displayAnswer(match,'[1,0]'),'X: B · Y: A');
console.log('Structured task grading and evidence fixtures passed');
