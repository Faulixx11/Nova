// NOVA: measure the actual atlas; never trust historical report totals.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8').trim();
const {auditMetrics}=require('./metrics.cjs'),Engine=require('../engine/core.js');
const rawCatalog=read('atlas/catalog.js');if(!rawCatalog.startsWith('const CAT=')||!rawCatalog.endsWith(';'))throw Error('Invalid catalog');
const catalog=JSON.parse(rawCatalog.slice(10,-1));
const files=fs.readdirSync(path.join(root,'atlas')).filter(p=>/^data-\d+\.js$/.test(p)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
const data=JSON.parse(files.map(p=>{const s=read('atlas/'+p);if(!s.startsWith('NOVA_PARTS.push(')||!s.endsWith(');'))throw Error('Invalid chunk '+p);return JSON.parse(s.slice('NOVA_PARTS.push('.length,-2))}).join(''));
const report=auditMetrics(catalog,data),errors=Engine.validate(catalog,data);
for(const s of catalog.subjects){const actual=data.nodes.filter(n=>n.subject===s.id);if(s.nodeCount!==actual.length)errors.push('Node count mismatch '+s.id);const ids=new Set(actual.map(n=>n.id));for(const c of s.courses||[])for(const id of c.nodeIds)if(!ids.has(id))errors.push('Invalid course node '+id)}
const scripts=[...read('index.html').matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"/g)].map(m=>m[1]);for(const f of files){if(scripts.filter(p=>p==='atlas/'+f).length!==1)errors.push('Missing or repeated loader '+f)}
const actual=scripts.filter(p=>/^atlas\/data-\d+\.js$/.test(p)).map(p=>p.slice(6));if(JSON.stringify(actual)!==JSON.stringify(files))errors.push('Atlas chunks out of order or stale');
for(const p of scripts){if(!fs.existsSync(path.join(root,p)))errors.push('Missing script '+p)}
const {subjects,...summary}=report;
const output={...summary,errors,...(process.argv.includes('--subjects')?{subjects}:{lowestCoverage:subjects.slice(0,10)})};
console.log(JSON.stringify(output,null,2));
if(errors.length||process.argv.includes('--require-targets')&&!report.allNumericalTargetsReached)process.exitCode=1;
