'use strict';
// Imports authored, versioned packages into existing NOVA catalog modules.
// Validate in a disposable workspace before touching the target; no network or new dependencies.
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const keys=['goals','errors','forge','reality','links','transfers','journeys'];
const checkPath='atlas/knowledge-import-checks.json';
const modules={
 goals:'atlas/genesis-content.js',errors:'atlas/debugger-content.js',
 forge:'atlas/forge-content.js',reality:'atlas/reality-content.js',
 links:'atlas/echo-content.js',transfers:'atlas/echo-content.js',journeys:'atlas/journeys.js'
};
const isObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const validId=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,159}$/.test(x);
const fail=message=>{throw Error(message);};
const normalized=x=>Array.isArray(x)?x.map(normalized):isObject(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,normalized(x[k])])):x;
const same=(a,b)=>JSON.stringify(normalized(a))===JSON.stringify(normalized(b));
const read=(dir,file)=>fs.readFileSync(path.join(dir,file),'utf8');
const readChecks=dir=>fs.existsSync(path.join(dir,checkPath))?JSON.parse(read(dir,checkPath)):{version:1,transfers:{},journeys:{}};
function loadCatalog(dir){
 const load=file=>{const target=path.resolve(dir,file);delete require.cache[require.resolve(target)];return require(target);};
 const echo=load(modules.links);
 return {goals:load(modules.goals),errors:load(modules.errors),forge:load(modules.forge),
  reality:load(modules.reality).scenarios,links:echo.links,transfers:echo.activities,journeys:load(modules.journeys)};
}
function prepare(pkg,current,previousChecks={version:1,transfers:{},journeys:{}}){
 if(!isObject(pkg)||pkg.version!==1||Object.keys(pkg).some(k=>!['version','checks',...keys].includes(k)))
  fail('Paketversion 1 und bekannte Kataloglisten erwartet.');
 if(!isObject(previousChecks)||previousChecks.version!==1||!isObject(previousChecks.transfers)||!isObject(previousChecks.journeys))fail('Ungültiger vorhandener Prüfkatalog.');
 const incomingChecks=pkg.checks??{};
 if(!isObject(incomingChecks)||Object.keys(incomingChecks).some(k=>!['transfers','journeys'].includes(k))||
    Object.values(incomingChecks).some(x=>!isObject(x)))fail('checks darf nur transfer- und lernreisebezogene Prüffälle enthalten.');
 const additions={},skipped={},checks={version:1,transfers:{...previousChecks.transfers},journeys:{...previousChecks.journeys}};
 for(const k of keys){
  const values=Object.hasOwn(pkg,k)?pkg[k]:[];
  if(!Array.isArray(values)||values.length>5000)fail(k+': Liste mit höchstens 5000 Einträgen erwartet.');
  const existing=new Map(current[k].map(entry=>[entry.id,entry])),seen=new Set();
  additions[k]=[];skipped[k]=0;
  for(const entry of values){
   if(!isObject(entry)||!validId(entry.id)||seen.has(entry.id))fail(k+': ungültige oder doppelte ID '+entry?.id);
   seen.add(entry.id);
   if(k==='goals'&&(Object.keys(entry).some(x=>!['id','title','targets','aliases'].includes(x))||
      typeof entry.title!=='string'||!entry.title.trim()||!Array.isArray(entry.targets)||!entry.targets.length||
      !Array.isArray(entry.aliases)||entry.aliases.some(a=>typeof a!=='string'||!a.trim())))fail('Unvollständige Zielvorlage '+entry.id);
   if(existing.has(entry.id)){
    if(!same(existing.get(entry.id),entry))fail(k+': ID-Konflikt '+entry.id+' (bestehende Inhalte werden nicht überschrieben).');
    skipped[k]++;continue;
   }
   additions[k].push(entry);
  }
  if(k!=='transfers'&&k!=='journeys')continue;
  const supplied=incomingChecks[k]??{};
  for(const [id,oracle] of Object.entries(supplied)){
   if(!seen.has(id))fail(k+': Prüffall ohne Paketeintrag '+id);
   if(k==='transfers'&&(typeof oracle!=='string'||!oracle.trim()))fail(k+': unabhängige erwartete Antwort fehlt '+id);
   if(k==='journeys'&&(!isObject(oracle)||!['atlas','diagnostic','forge','reality'].includes(oracle.kind)))fail(k+': unabhängiger Bereitschaftsprüffall fehlt '+id);
   if(Object.hasOwn(checks[k],id)&&!same(checks[k][id],oracle))fail(k+': Prüffall-Konflikt '+id);
   if(!existing.has(id))checks[k][id]=oracle;
  }
  for(const entry of additions[k])if(!Object.hasOwn(supplied,entry.id))fail(k+': unabhängiger Prüffall erforderlich '+entry.id);
 }
 return {additions,skipped,checks};
}
// JSON is parsed as data at runtime, never interpolated as executable source.
// Escaping < also protects the standalone inline-script build.
const literal=x=>'JSON.parse('+JSON.stringify(JSON.stringify(x)).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')+')';
function insert(source,anchor,replacement){
 const i=source.lastIndexOf(anchor);
 if(i<0)fail('Katalogformat geändert: '+anchor);
 return source.slice(0,i)+replacement+source.slice(i+anchor.length);
}
function catalogChanges(dir,plan){
 const changed=new Map(),add=plan.additions;
 for(const k of ['errors','forge','journeys']){
  if(!add[k].length)continue;
  const file=modules[k],source=read(dir,file);
  const marker='/* NOVA_IMPORT_ARRAY */;';
  changed.set(file,source.includes(marker)
   ?insert(source,marker,'.concat('+literal(add[k])+')'+marker)
   :insert(source,' ];\n})();',' ].concat('+literal(add[k])+')'+marker+'\n})();'));
 }
 if(add.goals.length){
  const file=modules.goals,source=read(dir,file),anchor=' return Object.freeze(rows.map(';
  const rows=add.goals.map(({id,title,targets,aliases})=>[id,title,targets,aliases]);
  changed.set(file,insert(source,anchor,' rows.push(...'+literal(rows)+');\n'+anchor));
 }
 if(add.reality.length){
  const file=modules.reality,source=read(dir,file),anchor=' return {worlds, scenarios};';
  changed.set(file,insert(source,anchor,' scenarios.push(...'+literal(add.reality)+');\n'+anchor));
 }
 if(add.links.length||add.transfers.length){
  const file=modules.links,source=read(dir,file),anchor='  return { version: 1, links, activities };';
  changed.set(file,insert(source,anchor,'  links.push(...'+literal(add.links)+');\n  activities.push(...'+literal(add.transfers)+');\n'+anchor));
 }
 if(add.transfers.length||add.journeys.length)changed.set(checkPath,JSON.stringify(plan.checks,null,2)+'\n');
 return changed;
}
function copyWorkspace(from,to){
 for(const name of ['atlas','engine','app','scripts','vendor','sw.js','manifest.webmanifest','index.html']){
  fs.cpSync(path.join(from,name),path.join(to,name),{recursive:true});
 }
}
function command(dir,exe,args){
 const result=spawnSync(exe,args,{cwd:dir,encoding:'utf8',timeout:120000,maxBuffer:16*1024*1024});
 if(result.error||result.status!==0)fail([exe,...args].join(' ')+' fehlgeschlagen:\n'+(result.error?.message||'')+'\n'+(result.stdout||'')+'\n'+(result.stderr||''));
 return {command:[exe,...args].join(' '),status:'passed'};
}
function run(dir,pkg,{apply=false,python=process.env.PYTHON||'python3'}={}){
 const plan=prepare(pkg,loadCatalog(dir),readChecks(dir));
 const changes=catalogChanges(dir,plan);
 const report={mode:apply?'apply':'preview',added:Object.fromEntries(keys.map(k=>[k,plan.additions[k].length])),skipped:plan.skipped,tests:[],files:[]};
 if(!changes.size)return report;
 const stage=fs.mkdtempSync(path.join(os.tmpdir(),'nova-kos-import-'));
 const originals=new Map([...changes.keys(),'index.html','NOVA.html'].map(file=>[file,fs.existsSync(path.join(dir,file))?fs.readFileSync(path.join(dir,file)):null]));
 try{
  copyWorkspace(dir,stage);
  for(const [file,content] of changes)fs.writeFileSync(path.join(stage,file),content,'utf8');
  for(const script of ['audit-knowledge-os.cjs','test-genesis.cjs','test-debugger.cjs','test-forge.cjs','test-reality.cjs','test-echo.cjs','test-journeys.cjs']){
   report.tests.push(command(stage,process.execPath,['scripts/'+script]));
  }
  report.tests.push(command(stage,python,['scripts/build.py']));
  // A content-only import may not change runtime source generation.
  if(!fs.readFileSync(path.join(stage,'app/runtime.js')).equals(fs.readFileSync(path.join(dir,'app/runtime.js'))))fail('Runtime war vor dem Import nicht aktuell. Erst bestehenden Build korrigieren.');
  const writes=new Map([...changes.keys(),'index.html','NOVA.html'].map(file=>[file,fs.readFileSync(path.join(stage,file))]));
  report.files=[...writes.keys()];
  if(!apply)return report;
  for(const [file,before] of originals){
   const target=path.join(dir,file),current=fs.existsSync(target)?fs.readFileSync(target):null;
   if(before===null?current!==null:current===null||!before.equals(current))fail('Datei während Prüfung geändert: '+file);
  }
  // Prepare all writes before replacing files; restore already replaced files on an I/O failure.
  const pending=[],committed=[];
  try{
   for(const [file,content] of writes){
    const target=path.join(dir,file),tmp=target+'.nova-import-'+process.pid;
    fs.writeFileSync(tmp,content,{flag:'wx'});
    pending.push({file,target,tmp});
   }
   for(const entry of pending){fs.renameSync(entry.tmp,entry.target);committed.push(entry);}
  }catch(error){
   for(const {file,target} of committed.reverse()){
    const before=originals.get(file);
    if(before===null)fs.rmSync(target,{force:true});else fs.writeFileSync(target,before);
   }
   throw error;
  }finally{for(const entry of pending)fs.rmSync(entry.tmp,{force:true});}
  return report;
 }finally{fs.rmSync(stage,{recursive:true,force:true});}
}
if(require.main===module){
 try{
  const [mode,pkgPath,...rest]=process.argv.slice(2);
  if(!['--preview','--apply'].includes(mode)||!pkgPath||rest.length)fail('Usage: node scripts/import-knowledge-os.cjs --preview|--apply package.json');
  if(fs.statSync(pkgPath).size>16*1024*1024)fail('Paket überschreitet 16 MiB.');
  console.log(JSON.stringify(run(root,JSON.parse(fs.readFileSync(pkgPath,'utf8')),{apply:mode==='--apply'}),null,2));
 }catch(error){console.error(error.message);process.exitCode=1;}
}
module.exports={prepare,catalogChanges,copyWorkspace,loadCatalog,run};
