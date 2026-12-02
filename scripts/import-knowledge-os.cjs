'use strict';

// Validated additive import. Existing editorial code and existing IDs are preserved.
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const root = path.join(__dirname, '..');
const specs = {
 goals: ['genesis-content.js','NovaGenesisContent',null,true],
 errors: ['debugger-content.js','NovaDebuggerContent'],
 forge: ['forge-content.js','NovaForgeContent'],
 reality: ['reality-content.js','NovaRealityContent','scenarios'],
 links: ['echo-content.js','NovaEchoContent','links'],
 transfers: ['echo-content.js','NovaEchoContent','activities'],
 journeys: ['journeys.js','NovaJourneys']
};
const keys = Object.keys(specs);
const canonical = value => Array.isArray(value) ? '['+value.map(canonical).join(',')+']'
 : value && typeof value==='object' ? '{'+Object.keys(value).sort().map(key=>JSON.stringify(key)+':'+canonical(value[key])).join(',')+'}'
 : JSON.stringify(value);
function plan(base,pkg) {
 if(!pkg||pkg.version!==1||Object.keys(pkg).some(key=>key!=='version'&&!keys.includes(key)))
  throw Error('Inhaltspaket: Version 1 und bekannte Kategorien erwartet.');
 const additions={version:1}, skipped={};
 for(const key of keys){
  const entries=Object.hasOwn(pkg,key)?pkg[key]:[];
  if(!Array.isArray(entries))throw Error(key+': Liste erwartet.');
  const known=new Map(base[key].map(entry=>[entry.id,entry]));
  const seen=new Set();
  additions[key]=[]; skipped[key]=0;
  for(const entry of entries){
   if(!entry||typeof entry!=='object'||Array.isArray(entry)||typeof entry.id!=='string'||!entry.id.trim())
    throw Error(key+': Objekt mit ID erwartet.');
   if(seen.has(entry.id))throw Error(key+': doppelte Paket-ID '+entry.id);
   seen.add(entry.id);
   if(known.has(entry.id)){
    if(canonical(known.get(entry.id))!==canonical(entry))throw Error(key+': bestehende ID mit abweichendem Inhalt '+entry.id);
    skipped[key]++;
   }else additions[key].push(entry);
  }
 }
 return {additions,skipped,counts:Object.fromEntries(keys.map(key=>[key,additions[key].length]))};
}
function extendSource(source, key, entries){
 if(!entries.length)return source;
 const [,name,property,freeze]=specs[key];
 const declaration='const '+name+' =';
 const mutable='let '+name+' =';
 if(source.includes(declaration))source=source.replace(declaration,mutable);
 else if(!source.includes(mutable))throw Error('Unbekannter Modulaufbau: '+name);
 // JSON is parsed as data, never executed as a JS object literal. Escape closing script tags for offline HTML.
 const literal=JSON.stringify(JSON.stringify(entries)).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
 const parsed='JSON.parse('+literal+')';
 const combined=name+(property?'.'+property:'')+'.concat('+parsed+')';
 const assignment=property?name+' = {...'+name+', '+property+': '+combined+'};'
   :name+' = '+(freeze?'Object.freeze('+combined+')':combined)+';';
 const anchor=/^if\s*\(typeof module\b/m;
 if(!anchor.test(source))throw Error('Modul-Export fehlt: '+name);
 return source.replace(anchor,match=>assignment+'\n'+match);
}
function catalog(){
 const out={};
 for(const [key,[file,,property]] of Object.entries(specs)){
  const content=require(path.join(root,'atlas',file));
  out[key]=property?content[property]:content;
 }
 return out;
}
function audit(args=[]){
 const result=cp.spawnSync(process.execPath,[path.join(root,'scripts','audit-knowledge-os.cjs'),...args],{encoding:'utf8',maxBuffer:16*1024*1024});
 if(result.error)throw result.error;
 if(result.status!==0)throw Error('Katalogaudit fehlgeschlagen:\n'+result.stdout+'\n'+result.stderr);
 return JSON.parse(result.stdout);
}
function run(args){
 if(args.length!==2||!['--preview','--apply'].includes(args[0]))throw Error('Usage: node scripts/import-knowledge-os.cjs --preview|--apply package.json');
 const {additions,skipped,counts}=plan(catalog(),JSON.parse(fs.readFileSync(args[1],'utf8')));
 const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'nova-kos-'));
 const originals=new Map(), changed=new Map();
 try{
  const preview=path.join(temp,'additions.json');
  fs.writeFileSync(preview,JSON.stringify(additions));
  const checked=audit(['--preview',preview]);
  for(const key of keys){
   if(!additions[key].length)continue;
   const file=path.join(root,'atlas',specs[key][0]);
   if(!originals.has(file))originals.set(file,fs.readFileSync(file,'utf8'));
   changed.set(file,extendSource(changed.get(file)??originals.get(file),key,additions[key]));
  }
  if(args[0]==='--apply'&&changed.size){
   const written=[];
   try{
    for(const [file,source] of changed){
     if(fs.readFileSync(file,'utf8')!==originals.get(file))throw Error('Datei gleichzeitig geändert: '+file);
     const staged=file+'.nova-import-'+process.pid;
     try{fs.writeFileSync(staged,source,{flag:'wx'});fs.renameSync(staged,file);}
     finally{if(fs.existsSync(staged))fs.unlinkSync(staged);}
     written.push(file);
    }
    const actual=audit();
    if(canonical(actual.counts)!==canonical(checked.counts))throw Error('Katalogzählung nach Import weicht von Vorschau ab.');
   }catch(error){
    for(const file of written.reverse()){
     if(fs.readFileSync(file,'utf8')===changed.get(file))fs.writeFileSync(file,originals.get(file));
     else console.error('Manuelle Wiederherstellung erforderlich: '+file);
    }
    throw error;
   }
  }
  console.log(JSON.stringify({version:1,mode:args[0],added:counts,skipped,projected:checked.counts,files:[...changed.keys()].map(file=>path.relative(root,file)),buildRequired:args[0]==='--apply'&&changed.size>0},null,2));
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
}
module.exports={plan,extendSource};
if(require.main===module){
 try{run(process.argv.slice(2));}catch(error){console.error(error.message);process.exitCode=1;}
}
