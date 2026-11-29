// NOVA: measure the actual atlas; never trust historical report totals.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8').trim();
const catalog=JSON.parse(read('atlas/catalog.js').slice(10,-1));
const files=fs.readdirSync(path.join(root,'atlas')).filter(p=>/^data-\d+\.js$/.test(p)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
const data=JSON.parse(files.map(p=>{const s=read('atlas/'+p);if(!s.startsWith('NOVA_PARTS.push(')||!s.endsWith(');'))throw Error('Invalid chunk '+p);return JSON.parse(s.slice('NOVA_PARTS.push('.length,-2))}).join(''));
const Engine=require('../engine/core.js');
const metrics=function metrics(c,d){const seen=new Set(),r={subjects:c.subjects.length,nodes:d.nodes.length,tasks:0,mainTopics:c.subjects.reduce((a,s)=>a+s.topics.length,0),words:0,uniqueWords:0,duplicateBlocks:0,missingSourceLinks:0,drafts:0};for(const n of d.nodes){r.tasks+=n.items.length;if(n.status==="draft")r.drafts++;if(!/^https?:\/\//.test(n.source||""))r.missingSourceLinks++;for(const t of [n.explanation,n.example,n.trap,n.method,n.deepening,...(n.studySections||[]).map(s=>s.text)]){if(typeof t!=="string"||!t.trim())continue;const k=t.trim().replace(/\s+/g," "),w=(k.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)||[]).length;r.words+=w;if(!seen.has(k)){seen.add(k);r.uniqueWords+=w}else r.duplicateBlocks++}}return r};
const stats=metrics(catalog,data), targets={subjects:100,nodes:2250,tasks:7200,mainTopics:1900,uniqueWords:250000};
const errors=Engine.validate(catalog,data);
for(const s of catalog.subjects){const actual=data.nodes.filter(n=>n.subject===s.id);if(s.nodeCount!==actual.length)errors.push('Node count mismatch '+s.id);const ids=new Set(actual.map(n=>n.id));for(const c of s.courses||[])for(const id of c.nodeIds)if(!ids.has(id))errors.push('Invalid course node '+id)}
const gaps=Object.fromEntries(Object.entries(targets).map(([k,v])=>[k,Math.max(0,v-stats[k])]));
console.log(JSON.stringify({stats,targets,gaps,errors,allNumericalTargetsReached:Object.values(gaps).every(n=>n===0)},null,2));
if(errors.length||process.argv.includes('--require-targets')&&Object.values(gaps).some(n=>n>0))process.exitCode=1;
