'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const I=require('./import-knowledge-os.cjs');
const root=path.resolve(__dirname,'..');
const base=I.loadCatalog(root);
const goal={id:'import-fixture-prozent-und-angebot',title:'Prozentgrundlagen und Wohnungsangebot gemeinsam erklären (Importtest)',targets:['s11-n1','s71-n1'],aliases:['import fixture prozent wohnungsangebot']};
const pkg={version:1,goals:[goal]};
assert.equal(I.prepare(pkg,base).additions.goals.length,1);
assert.equal(I.prepare({version:1,goals:[base.goals[0]]},base).skipped.goals,1);
assert.throws(()=>I.prepare({version:1,goals:[{...base.goals[0],title:'Konflikt'}]},base),/ID-Konflikt/);
assert.throws(()=>I.prepare({version:1,goals:[goal,goal]},base),/doppelte ID/);
assert.throws(()=>I.prepare({version:1,transfers:[{id:'echo-new'}]},base),/Prüffall erforderlich/);
assert.throws(()=>I.prepare({version:1,journeys:[{id:'new-journey'}]},base),/Prüffall erforderlich/);
assert.throws(()=>I.prepare({version:2},base),/Paketversion/);
// Preserve main's seven-catalog coverage and additionally require explicit ECHO/journey oracles.
const all={version:1,goals:[{...goal,id:'fixture-goal'}],errors:[{...base.errors[0],id:'fixture-error'}],forge:[{...base.forge[0],id:'fixture-forge'}],reality:[{...base.reality[0],id:'fixture-reality'}],links:[{...base.links[0],id:'fixture-link'}],transfers:[{...base.transfers[0],id:'echo-fixture-transfer'}],journeys:[{...base.journeys[0],id:'fixture-journey'}],checks:{transfers:{'echo-fixture-transfer':'independent test answer'},journeys:{'fixture-journey':{kind:'atlas',answer:'test'}}}};
const staged=I.catalogChanges(root,I.prepare(all,base));
assert.equal(staged.size,7);
for(const [file,source] of staged){
 if(!file.endsWith('.js'))continue;
 const module={exports:{}};new Function('module','exports',source)(module,module.exports);
 const value=module.exports,original=require(path.join(root,file));
 if(Array.isArray(value)){assert.deepEqual(value.slice(0,-1),original,file);assert.ok(value.at(-1).id.startsWith('fixture-'));}
 else for(const key of (Array.isArray(value.scenarios)?['scenarios']:['links','activities'])){assert.deepEqual(value[key].slice(0,-1),original[key],file);assert.ok(value[key].at(-1).id.includes('fixture-'));}
}
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nova-import-test-'));
try{
 I.copyWorkspace(root,dir);
 const source=path.join(dir,'atlas/genesis-content.js');
 const before=fs.readFileSync(source,'utf8');
 const preview=I.run(dir,pkg);
 assert.equal(preview.added.goals,1);
 assert.equal(preview.tests.length,8);
 assert.equal(fs.readFileSync(source,'utf8'),before,'preview must not write');
 assert.throws(()=>I.run(dir,{version:1,goals:[{...goal,targets:['not-a-real-node']}]}),/fehlgeschlagen/);
 assert.equal(fs.readFileSync(source,'utf8'),before,'invalid package must not write');
 const applied=I.run(dir,pkg,{apply:true});
 assert.equal(applied.added.goals,1);
 assert.deepEqual(I.loadCatalog(dir).goals.at(-1),goal);
 assert.equal(I.run(dir,pkg,{apply:true}).skipped.goals,1);
 assert.equal(I.run(dir,pkg,{apply:true}).files.length,0);
 assert.ok(fs.existsSync(path.join(dir,'NOVA.html')));
 // Array catalogs must support subsequent independent batches, not only identical replays.
 const fixture={...base.errors[0],id:'import-fixture-array'};
 const first=I.catalogChanges(dir,I.prepare({version:1,errors:[fixture]},I.loadCatalog(dir)));
 const catalogFile=path.join(dir,'atlas/debugger-content.js');
 fs.writeFileSync(catalogFile,first.get('atlas/debugger-content.js'));
 assert.equal(I.loadCatalog(dir).errors.at(-1).id,fixture.id);
 const second=I.catalogChanges(dir,I.prepare({version:1,errors:[{...fixture,id:'import-fixture-array-two'}]},I.loadCatalog(dir)));
 fs.writeFileSync(catalogFile,second.get('atlas/debugger-content.js'));
 assert.equal(I.loadCatalog(dir).errors.at(-1).id,'import-fixture-array-two');
 assert.equal(I.loadCatalog(root).goals.some(x=>x.id===goal.id),false);
 console.log('Knowledge OS import: validated preview, atomic preparation, apply, replay and rejected invalid data passed.');
}finally{fs.rmSync(dir,{recursive:true,force:true});}

assert.throws(()=>I.prepare({version:1,goals:null},base),/Liste/);
