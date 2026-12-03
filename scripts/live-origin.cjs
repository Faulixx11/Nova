'use strict';
const fs=require('node:fs/promises');
const {generate,validPackage}=require('../engine/origin.js');
const {local}=require('../engine/origin-models.js');
(async()=>{
 const topics=process.argv.slice(2);
 if(!topics.length||!process.env.NOVA_ORIGIN_LOCAL)throw Error('Setze NOVA_ORIGIN_LOCAL auf einen lokalen Modellserver und übergib Themen.');
 const attachment=process.env.NOVA_ORIGIN_ATTACHMENT?JSON.parse(process.env.NOVA_ORIGIN_ATTACHMENT):null;
 if(attachment&&topics.length!==1)throw Error('Mit Themenzuordnung ist genau ein Thema erforderlich.');
 const provider=await local(process.env.NOVA_ORIGIN_LOCAL,AbortSignal.timeout(12000));
 if(process.env.NOVA_ORIGIN_TRACE==='1'){
  const call=provider.generate;
  provider.generate=async(...args)=>{
   const raw=await call(...args);
   console.log('Modellantwort zur Diagnose:',raw);
   return raw;
  };
 }
 let failed=false;
 for(const topic of topics){
  try{
   const earlier=process.env.NOVA_ORIGIN_PREVIOUS?[JSON.parse(await fs.readFile(process.env.NOVA_ORIGIN_PREVIOUS,'utf8'))]:[];
   const output=await generate({topic,provider,earlier,attachment,focus:process.env.NOVA_ORIGIN_FOCUS||'',signal:AbortSignal.timeout(600000),progress:step=>console.log(topic,step)});
   if(!validPackage(output))throw Error('Paket wurde bei der Speicherprüfung abgelehnt.');
   const dir=process.env.NOVA_ORIGIN_OUTPUT||'/tmp/nova-origin-runtime';
   await fs.mkdir(dir,{recursive:true});
   const file=dir+'/'+topic.normalize('NFKD').replace(/[^a-z0-9]+/gi,'-')+'.json';
   await fs.writeFile(file,JSON.stringify(output,null,2));
   console.log(JSON.stringify({topic,model:output.model,sources:output.sources.map(s=>s.revision),lessons:output.content.lessons.length,file}));
  }catch(error){failed=true;console.error(topic,error.cause?.message||error.message);}
 }
 process.exitCode=Number(failed);
})().catch(error=>{console.error(error);process.exitCode=1;});
