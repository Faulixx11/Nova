'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {planBatch,writeBatch}=require('./import-batch.cjs');
const catalog={schemaVersion:1,subjects:[{id:1,title:'Testfach',nodeCount:0,topics:[],courses:[]}]};
const data={schemaVersion:1,nodes:[],universeSummary:{}};
const make=()=>{const id='s1-fixture-example',text=[
'Bei einem ausdrücklich fiktiven Beispiel beschreibt eine Regel, wie verschiedene Eingaben anhand eines nachvollziehbaren Kriteriums einander zugeordnet werden. Die Definition unterscheidet den betrachteten Bereich von den Ergebnissen und benennt die Bedingungen, unter denen diese Zuordnung verwendet werden darf.',
'Ein Beispiel beginnt mit einer einfachen Zuordnung von drei verschiedenen Elementen zu zwei Gruppen. Man kann die Gruppenbezeichnungen anschließend vergleichen und prüfen, ob alle ursprünglichen Elemente weiterhin genau einmal im vorgesehenen Bereich vorkommen. Dadurch lässt sich die Struktur nachvollziehen.',
'Eine häufige Verwechslung besteht darin, eine mögliche Gruppierung für die einzige zulässige Gruppierung zu halten. Das hängt von den vorausgesetzten Regeln ab. Wenn sich die Kriterien ändern, muss die bisherige Einteilung nicht erhalten bleiben; sie ist dann erneut zu prüfen.'
];return {schemaVersion:1,id:'fixture',nodes:[{id,subject:1,topic:id+'-t',title:'Fiktive Zuordnung',goal:'Regeln vergleichen',explanation:text[0],example:text[1],trap:text[2],deepening:'Kriterien explizit dokumentieren.',source:'Fiktive Testdaten',sourceStatus:'unreviewed',status:'draft',version:1,level:1,minutes:12,prerequisites:[],related:[],studySections:text.map((t,i)=>({title:'Abschnitt '+i,text:t,...(i===2?{check:['Was kann sich ändern?','Die Kriterien.']}: {})})),items:['Abruf','Verständnis','Transfer'].map((dimension,i)=>({id:id+'-q'+i,family:id+'-f'+i,type:i===2?'open':'free',dimension,prompt:['Welche Regel gilt?','Was ist eine Gruppe?','Begründe eine neue Zuordnung.'][i],answers:['Beispielantwort '+i],feedback:'Konkrete Rückmeldung '+i,hint:'Hinweis '+i,points:1}))}]}};
const p=planBatch(catalog,data,make());
assert.equal(p.delta.nodes,1);assert.equal(p.delta.tasks,3);assert.equal(p.delta.mainTopics,1);assert.equal(p.delta.selfChecks,1);assert.equal(catalog.subjects[0].nodeCount,0);assert.equal(data.nodes.length,0);
const reject=(edit,regex)=>{const b=make();edit(b.nodes[0]);assert.throws(()=>planBatch(catalog,data,b),regex)};
reject(n=>n.sourceStatus='source_checked',/source review/);
reject(n=>n.studySections[1].text=n.studySections[0].text,/Repeated teaching/);
reject(n=>n.items[1].prompt=n.items[0].prompt,/repeated task/);
reject(n=>n.items[1].feedback='',/Incomplete/);
reject(n=>n.related=['unknown'],/Invalid related/);
reject(n=>n.prerequisites=[n.id],/Invalid related/);
reject(n=>n.status='released',/drafts/);
assert.throws(()=>planBatch(p.catalog,p.data,make()),/duplicate node/);
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nova-batch-'));
try{
 fs.mkdirSync(path.join(dir,'atlas'));const raw=JSON.stringify(data),f='data-00.js';
 fs.writeFileSync(path.join(dir,'atlas',f),'NOVA_PARTS.push('+JSON.stringify(raw)+');\n');
 const next=writeBatch({chunks:[raw],files:[f],data},p,dir);
 const decode=f=>JSON.parse(fs.readFileSync(path.join(dir,'atlas',f),'utf8').trim().slice('NOVA_PARTS.push('.length,-2));
 // Production atlas has nonempty nodes; fixture also exercises empty-array handling separately below.
 assert.deepEqual(JSON.parse(decode(f)+decode(next)),p.data);
}catch(e){throw e}finally{fs.rmSync(dir,{recursive:true,force:true})}
console.log('Editorial import fixtures passed');

// Validate the authored cross-disciplinary batch in CI.
require('./test-cross11-replay.cjs');
