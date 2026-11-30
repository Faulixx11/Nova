'use strict';
// A single report for the masterprompt. Numerical progress is not release readiness.
const {execFileSync}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),baseline=require('../docs/10x-baseline.json'),spec=require('../docs/10x-experience-targets.json');
const {readAtlas}=require('./import-batch.cjs'),{supplementary}=require('./audit-10x.cjs'),E=require('../engine/core.js');
const {report:experiences}=require('./audit-learning-experiences.cjs'),{LEARNING_ADVENTURES}=require('../app/play.js');
const requiredSubjects=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222];
const fixed={subjects:222,nodes:21440,mainTopics:19130,uniqueWords:2549370,tasks:72200,studySections:57330,selfChecks:14820,subtopics:21400,practiceExamples:25980,explanations:31210,applicationTasks:32170,reviewMaterials:28910,flashcards:42880,vocabulary:3300,interactiveLearning:600,visualNodes:400,simulations:200,staticVisualizations:400,adventures:50,adventureDecisions:200,caseStudies:222,standaloneKnowledgeTests:222,finalExams:222,creativeFormats:40};
function row(current,target,measurement){
 if(current!==null&&(!Number.isInteger(current)||current<0))throw Error('Invalid measured count');
 return {current,target,gap:current===null?null:Math.max(0,target-current),status:current===null?'unmeasured':current>=target?'numeric_target_met':'in_progress',measurement};
}
function compile(core,supp,exp,subjectIds){
 const counts={...core.stats,...supp,tasks:core.quality.countedTasks,mainTopics:core.quality.countedTopics,subjects:subjectIds.length};
 const targets={...baseline.targets,...baseline.additionalTargets};
 const rows=Object.fromEntries(Object.entries(fixed).map(([k,min])=>{
  const target=Math.max(min,targets[k]||0,spec.rows[k]?.target||0);
  const c=Object.hasOwn(exp,k)?exp[k].current:Object.hasOwn(counts,k)?counts[k]:null;
  return [k,row(c,target,exp[k]?.measurement|| (k==='creativeFormats'?'Distinct pedagogical interaction formats with content, reachable UI, feedback and tests; no complete audited inventory yet.':k==='subjects'?'Retained subject IDs and numeric count, not proof of curriculum depth.':'Existing atlas audit; exact deduplication where implemented, not semantic review.'))];
 }));
 const available=new Set(subjectIds),missingSubjectIds=requiredSubjects.filter(id=>!available.has(id));
 return {schemaVersion:1,baselineCommit:baseline.baselineCommit,requiredSubjectSnapshot:'23101594a346b37487e547d9f5ffce23f8527ce1',missingSubjectIds,rows,allNumericalTargetsReached:!missingSubjectIds.length&&Object.values(rows).every(r=>r.status==='numeric_target_met'),quality:{drafts:core.stats.drafts,reviewedNodes:core.stats.reviewedNodes,missingSourceLinks:core.stats.missingSourceLinks,exactDuplicateTasks:core.quality.exactDuplicateTaskCount},releaseReadiness:'not_certified',limitations:'Full release requires independent editorial review, curriculum depth, semantic deduplication, adaptive learning evidence, accessibility, target-scale performance, migration and deployment verification. Unmeasured is not zero; categories overlap; never add counts or average them into an overall completion percentage.'};
}
function selfTest(){
 const core={stats:{nodes:10,drafts:10},quality:{countedTasks:5,countedTopics:3}},ex={vocabulary:{current:0,measurement:'fixture'}};
 const a=compile(core,{},ex,requiredSubjects);assert.equal(a.rows.subjects.status,'numeric_target_met');assert.equal(a.rows.creativeFormats.current,null);assert.equal(a.rows.nodes.gap,21430);assert.equal(a.rows.vocabulary.current,0);assert.equal(a.allNumericalTargetsReached,false);
 assert.equal(compile(core,{},ex,requiredSubjects.slice(1)).missingSubjectIds.length,1);assert.throws(()=>row(-1,1,'fixture'));assert.equal(row(8,4,'fixture').gap,0);
}
if(require.main===module){
 try{selfTest();const {catalog,data}=readAtlas();const errors=E.validate(catalog,data);if(errors.length)throw Error(errors.slice(0,5).join('; '));
 const result=compile(E.auditMetrics(catalog,data),supplementary({catalog,data}),experiences(LEARNING_ADVENTURES,catalog,data),catalog.subjects.map(s=>s.id));
 console.log(JSON.stringify({...result,measuredHead:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim()},null,2));
 if(result.missingSubjectIds.length||process.argv.includes('--require-targets')&&!result.allNumericalTargetsReached)process.exitCode=1;
 }catch(e){console.error('Master audit: '+e.message);process.exitCode=1}
}
module.exports={compile,row,selfTest};
