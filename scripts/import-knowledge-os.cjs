'use strict';
// A validated, append-only authoring tool for the existing NOVA 2 content modules.
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const files={
 goals:'atlas/genesis-content.js',errors:'atlas/debugger-content.js',
 forge:'atlas/forge-content.js',reality:'atlas/reality-content.js',
 links:'atlas/echo-content.js',transfers:'atlas/echo-content.js',journeys:'atlas/journeys.js'
};
const keys=Object.keys(files);
function insertOnce(source,marker,addition){
 const start=source.indexOf(marker);
 if(start<0||source.indexOf(marker,start+marker.length)>=0)throw Error('Authoring anchor absent or ambiguous: '+marker);
 return source.slice(0,start)+addition+source.slice(start);
}
const json=value=>'JSON.parse('+JSON.stringify(JSON.stringify(value)).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')+')';
function validateShape(pkg){
 if(!pkg||pkg.version!==1||Object.keys(pkg).some(key=>key!=='version'&&!keys.includes(key)))throw Error('Version 1 und bekannte Pakettypen erforderlich.');
 if(!keys.some(key=>Array.isArray(pkg[key])&&pkg[key].length))throw Error('Paket enthält keine neuen Inhalte.');
 for(const key of keys){
  if(pkg[key]!==undefined&&(!Array.isArray(pkg[key])||pkg[key].some(item=>!item||typeof item!=='object'||Array.isArray(item))))throw Error('Ungültige Liste: '+key);
 }
 for(const goal of pkg.goals||[]){
  if(!Array.isArray(goal.aliases)||goal.aliases.some(a=>typeof a!=='string'||!a.trim()))throw Error('Zielvorlage benötigt aliases als Liste von Texten: '+goal.id);
 }
}
function plan(pkg,read){
 validateShape(pkg);
 const changed=new Map();
 const load=key=>changed.get(files[key])??read(files[key]);
 for(const key of keys){
  const entries=pkg[key]||[];
  if(!entries.length)continue;
  const source=load(key);
  let replacement;
  if(key==='goals'){
   const rows=entries.map(({id,title,targets,aliases})=>[id,title,targets,aliases]);
   replacement=insertOnce(source,' return Object.freeze(rows.map',' rows.push(...'+json(rows)+');\n');
  }else if(key==='reality'){
   replacement=insertOnce(source,' return {worlds, scenarios};',' scenarios.push(...'+json(entries)+');\n');
  }else if(key==='links'||key==='transfers'){
   const variable=key==='links'?'links':'activities';
   replacement=insertOnce(source,'  return { version: 1, links, activities };','  '+variable+'.push(...'+json(entries)+');\n');
  }else{
   // Add entries after the existing closure, before its CommonJS export. The browser
   // sees the same array; no parsing or reserialization of prior authored records.
   const name={errors:'NovaDebuggerContent',forge:'NovaForgeContent',journeys:'NovaJourneys'}[key];
   const marker='if (typeof module';
   const compactMarker='if(typeof module';
   const anchor=source.includes(marker)?marker:compactMarker;
   replacement=insertOnce(source,anchor,name+'.push(...'+json(entries)+');\n');
  }
  changed.set(files[key],replacement);
 }
 return changed;
}
function run(command,args,cwd=root){
 const result=spawnSync(command,args,{cwd,encoding:'utf8',maxBuffer:16*1024*1024});
 if(result.error)throw result.error;
 if(result.status!==0)throw Error(command+' '+args.join(' ')+' failed:\n'+result.stdout+'\n'+result.stderr);
 return result.stdout;
}
function apply(pkgPath,{write=false,repository=root}={}){
 const absolute=path.resolve(pkgPath);
 const pkg=JSON.parse(fs.readFileSync(absolute,'utf8'));
 const sourceSnapshots=new Map();
 const changes=plan(pkg,name=>{
  if(!sourceSnapshots.has(name))sourceSnapshots.set(name,fs.readFileSync(path.join(repository,name)));
  return sourceSnapshots.get(name).toString('utf8');
 });
 const before=JSON.parse(run(process.execPath,['scripts/audit-knowledge-os.cjs','--preview',absolute],repository));
 if(!write)return {mode:'preview',counts:before.counts,files:[...changes.keys()]};
 const backups=new Map();
 const affected=[...changes.keys(),'index.html','app/runtime.js','NOVA.html'];
 for(const name of affected){const p=path.join(repository,name);backups.set(name,sourceSnapshots.has(name)?sourceSnapshots.get(name):fs.existsSync(p)?fs.readFileSync(p):null);}
 // All proposed code must parse before any source is changed.
 for(const [name,source] of changes){
  const check=spawnSync(process.execPath,['--check','-'],{input:source,encoding:'utf8'});
  if(check.status!==0||check.error)throw Error('Invalid generated module '+name+': '+(check.stderr||check.error));
 }
 const written=[];
 try{
  for(const [name,source] of changes){
   const file=path.join(repository,name);
   if(!fs.readFileSync(file).equals(backups.get(name)))throw Error('Concurrent source change: '+name);
   written.push(name);fs.writeFileSync(file,source,'utf8');
  }
  const after=JSON.parse(run(process.execPath,['scripts/audit-knowledge-os.cjs'],repository));
  if(JSON.stringify(after.counts)!==JSON.stringify(before.counts))throw Error('Preview and committed catalog counts differ.');
  // The checked-in runtime and entry are generated by the established build process.
  for(const name of ['index.html','app/runtime.js','NOVA.html'])written.push(name);
  run(process.env.PYTHON||'python',['scripts/build.py'],repository);
  return {mode:'applied',counts:after.counts,files:[...changes.keys()]};
 }catch(error){
  for(const name of written.reverse()){
   const file=path.join(repository,name),old=backups.get(name);
   if(old===null)fs.rmSync(file,{force:true});else fs.writeFileSync(file,old);
  }
  throw error;
 }
}
if(require.main===module){
 try{
  const args=process.argv.slice(2);
  if(args.length!==2||!['--preview','--apply'].includes(args[0]))throw Error('Usage: node scripts/import-knowledge-os.cjs --preview|--apply package.json');
  console.log(JSON.stringify(apply(args[1],{write:args[0]==='--apply'}),null,2));
 }catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={plan,apply,validateShape};
