'use strict';
const assert=require('node:assert/strict');
const E=require('../engine/core.js');
const {readAtlas}=require('./import-batch.cjs');

const {catalog,data}=readAtlas();
assert.deepEqual(E.validate(catalog,data),[]);
const batch=require('../docs/feldbuch-batch.json');
const byId=new Map(data.nodes.map(n=>[n.id,n]));
for(const n of batch.nodes){
 assert.deepEqual(byId.get(n.id),n);
 for(const q of n.items){
  if(q.type==='open')assert.equal(E.grade(q,q.answers[0]),null);
  else for(const answer of q.answers)assert.equal(E.grade(q,answer),1);
 }
}
const make=(id,level,prerequisites=[])=>({id,subject:1,version:1,level,prerequisites,status:'draft',
 items:[{id:id+'-1',family:id+'-f1',type:'number',dimension:'Abruf',answers:['1']}]});
const basic=make('basic',0), middle=make('middle',1,['basic']), advanced=make('advanced',2);
const nodes=[basic,middle,advanced], first=E.nextDiagnostic(nodes);
assert.equal(first.node,'middle');
assert.equal(E.nextDiagnostic(nodes,[{...first,score:1,hint:false}]).node,'advanced');
assert.equal(E.nextDiagnostic(nodes,[{...first,score:0,hint:false}]).node,'basic');
assert.equal(E.nextDiagnostic(nodes,[],{type:'open'}),null);
assert.equal(E.nextDiagnostic(nodes,[],{paused:['middle']}).node,'advanced');
assert.deepEqual(E.recommend(E.initial(),nodes),[]);
assert.equal(E.recommend(E.initial(),nodes.map(n=>({...n,status:'released'}))).some(r=>r.node.id==='middle'),false);

let profile=E.initial();
const at=Date.UTC(2026,1,1), day=86400000;
assert.equal(E.mastery(profile,middle).level,0);
profile={...profile,seen:{middle:new Date(at).toISOString()}};
assert.equal(E.mastery(profile,middle).level,1);
const record=(q,answer,offset,id,hint=false)=>profile=E.record(profile,middle,q,answer,hint,at+offset*day,id);
const retrieval=middle.items[0];
record(retrieval,'1',0,'p1');
record({...retrieval,id:'variant'},'1',1,'p2');
assert.equal(E.mastery(profile,middle).level,2);
const apply={...retrieval,id:'apply',family:'apply',dimension:'Anwendung'};
const transfer={...retrieval,id:'transfer',family:'transfer',dimension:'Transfer'};
record(apply,'1',2,'p3');
assert.equal(E.mastery(profile,middle).level,4);
record(retrieval,'1',10,'p4');
record(apply,'1',10,'p5');
assert.equal(E.mastery(profile,middle).level,5);
record(transfer,'1',10,'p6',true);
assert.equal(E.mastery(profile,middle).level,5);
record(transfer,'1',11,'p7');
assert.equal(E.mastery(profile,middle).level,6);
assert.equal(E.mastery(profile,{...middle,version:2}).level,1);
assert.ok(E.validBackup(profile));

const parsed=E.parsePrivateCards('\uFEFFWort\tAntwort\r\nwort\tantwort\nWort\tAndere Antwort',[],1);
assert.equal(parsed.duplicates,1);
assert.equal(parsed.cards.length,2);
assert.ok(E.parsePrivateCards('kein Trennzeichen',[],1).error);
const id='private-12345678-1234-1234-1234-123456789012';
const deck={id,title:'Privat',subject:1,version:1,flashcards:parsed.cards.map((c,i)=>({...c,id:id+'-'+i}))};
assert.deepEqual(E.parsePrivateCards('wort\tAntwort',[deck],1),{cards:[],duplicates:1,error:null});
assert.equal(E.parsePrivateCards('wort\tAntwort',[deck],2).cards.length,1);
profile={...profile,privateDecks:[deck]};
profile=E.gradeFlashcard(profile,deck,deck.flashcards[0].id,true,at);
assert.ok(E.validBackup(JSON.parse(JSON.stringify(profile))));
assert.equal(E.flashcardQueue(profile,[deck],1,at).length,1);
assert.equal(E.validBackup({...profile,privateDecks:[deck,deck]}),false);

const reviewState={...E.initial(),reviews:Object.fromEntries([['a','basic'],['b','middle'],['c','advanced']].map(([item,node])=>[item,{item,node,version:1,due:new Date(at).toISOString()}]))};
assert.deepEqual(E.reviewRound(reviewState,[basic,middle,{...advanced,subject:2}],at).map(r=>r.item),['a','c','b']);
console.log('Verified diagnostics, mastery, recommendations, mixed reviews, private cards and Feldbuch content');
