'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {planReplay}=require('./replay-batches.cjs'),{writeBatch,readAtlas}=require('./import-batch.cjs');
const catalog={schemaVersion:1,subjects:[{id:1,title:'Fixture',nodeCount:0,topics:[],courses:[]}]};
const data={schemaVersion:1,nodes:[],universeSummary:{}};
// Purely synthetic test fixtures; not added to the learning corpus.
const texts=[
 [
 'Eine Beobachtung beginnt mit einem festgelegten Zeitfenster und einer klaren Definition des beobachteten Ereignisses. Ohne gemeinsame Definition können zwei Personen dasselbe Geschehen unterschiedlich zählen und anschließend scheinbar widersprüchliche Ergebnisse erhalten. Deshalb wird das Beobachtungsprotokoll vor der eigentlichen Messung festgelegt.',
 'In einem fiktiven Übungsprotokoll werden drei kurze Abschnitte einer Beobachtung getrennt erfasst. Jeder Abschnitt besitzt einen dokumentierten Anfang und ein Ende. Nach der Beobachtung vergleichen zwei Personen ihre Aufzeichnungen und markieren Stellen, an denen unterschiedliche Zuordnungen entstanden sind.',
 'Eine bloße Übereinstimmung der Gesamtsumme beweist noch keine Übereinstimmung der einzelnen Beobachtungen. Die Auswertung sollte deshalb sowohl das Ergebnis als auch die Zuordnung einzelner Ereignisse betrachten. Unklare Kategorien können anschließend präzisiert werden, bevor eine weitere Untersuchung beginnt.'
 ],
 [
 'Ein Vergleich von zwei fiktiven Datenreihen benötigt eine gemeinsam definierte Bezugsgröße. Eine absolute Veränderung beschreibt die Differenz zwischen Ausgangswert und Endwert, während eine relative Veränderung diese Differenz auf den ursprünglichen Wert bezieht. Beide Angaben beantworten unterschiedliche Fragen.',
 'Im Rechenbeispiel wächst eine Reihe von vierzig auf fünfzig und eine andere von hundert auf hundertzwanzig. Obwohl die zweite Veränderung absolut größer ist, erreicht die erste Reihe relativ ein stärkeres Wachstum. Dadurch wird deutlich, dass die Rangfolge vom Vergleichsmaß abhängen kann.',
 'Vor einem Vergleich werden Zeitraum, Maßeinheit und Bezugsgröße auf Übereinstimmung geprüft. Ein fehlender Ausgangswert kann eine relative Berechnung unmöglich machen. Auch bei kleinen Ausgangswerten ist besondere Vorsicht geboten, denn prozentuale Angaben können dann sehr groß werden, obwohl die absolute Differenz gering bleibt.'
 ]
];
function batch(id,title,i,prerequisites=[]){
 const nid='s1-'+id+'-test',t=texts[i];
 return {schemaVersion:1,id,nodes:[{id:nid,subject:1,topic:nid+'-t',title,goal:'Fiktives Verfahren erklären',explanation:t[0],example:t[1],trap:t[2],deepening:t[2],source:'Fixture only',sourceStatus:'unreviewed',status:'draft',version:1,level:1,minutes:12,prerequisites,related:[],studySections:t.map((text,j)=>({title:'Abschnitt '+j,text,...(j===2?{check:['Fixture '+id,'Antwort '+id]}:{})})),items:['Abruf','Verständnis','Transfer'].map((dimension,j)=>({id:nid+'-q'+j,family:nid+'-f'+j,type:j===2?'open':'free',dimension,prompt:id+' Frage '+j,answers:['Antwort '+j],feedback:'Rückmeldung '+j,hint:'Hinweis '+j,points:1}))}]};
}
const a=batch('fixture-one','Beobachtungsprotokoll',0),b=batch('fixture-two','Relative Veränderungen',1,[a.nodes[0].id]);
const all=planReplay(catalog,data,[a,b]);
assert.equal(all.accepted.length,2);assert.equal(all.delta.nodes,2);assert.equal(all.delta.tasks,6);
assert.equal(data.nodes.length,0);assert.equal(catalog.subjects[0].nodeCount,0);
assert.throws(()=>planReplay(catalog,data,[b,a]),/Invalid related|Unbekannter Knoten/);
const first=planReplay(catalog,data,[a]);
const replay=planReplay(first.catalog,first.data,[a,b]);
assert.equal(replay.skipped.length,1);assert.equal(replay.accepted.length,1);assert.deepEqual(replay.data,all.data);
const noop=planReplay(all.catalog,all.data,[a,b]);
assert.equal(noop.accepted.length,0);assert.equal(noop.delta.nodes,0);assert.equal(noop.delta.tasks,0);
const edit=JSON.parse(JSON.stringify(a));edit.nodes[0].goal='Edited goal';
assert.throws(()=>planReplay(all.catalog,all.data,[edit]),/Existing node differs/);
assert.throws(()=>planReplay(catalog,data,[a,a]),/Repeated batch ID/);
assert.throws(()=>planReplay(catalog,data,[{...a,schemaVersion:9}]),/Invalid batch schema/);
const duplicate=JSON.parse(JSON.stringify(b));duplicate.nodes[0].items[0].prompt=a.nodes[0].items[0].prompt;
assert.throws(()=>planReplay(catalog,data,[a,duplicate]),/Exact repeated task prompt/);
const broken=JSON.parse(JSON.stringify(all.catalog));broken.subjects[0].courses=[];
assert.throws(()=>planReplay(broken,all.data,[a]),/not reachable/);
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nova-replay-'));
try{
 fs.mkdirSync(path.join(dir,'atlas'));
 fs.writeFileSync(path.join(dir,'atlas/catalog.js'),'const CAT='+JSON.stringify(catalog)+';\n');
 fs.writeFileSync(path.join(dir,'atlas/data-00.js'),'NOVA_PARTS.push('+JSON.stringify(JSON.stringify(data))+');\n');
 const atlas=readAtlas(dir);const chunk=writeBatch(atlas,all,dir);
 assert.equal(chunk,'data-01.js');
 const actual=readAtlas(dir);assert.deepEqual(actual.data,all.data);assert.deepEqual(actual.catalog,all.catalog);
 assert.equal(planReplay(actual.catalog,actual.data,[a,b]).accepted.length,0);
}finally{fs.rmSync(dir,{recursive:true,force:true});}
console.log('Multi-batch replay fixtures passed: dependency order, idempotency, divergence, duplicate prompts, reachability and roundtrip.');
