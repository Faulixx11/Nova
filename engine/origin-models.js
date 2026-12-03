'use strict';

const NovaOriginModels = (() => {
 const browserModels={
  webllm:{id:'Qwen2.5-1.5B-Instruct-q4f16_1-MLC',label:'WebLLM · Qwen 2.5 1,5B',memory:'1,6 GB',download:'ca. 1 GB'},
  'webllm-3b':{id:'Qwen2.5-3B-Instruct-q4f16_1-MLC',label:'WebLLM · Qwen 2.5 3B',memory:'2,5 GB',download:'ca. 2 GB'}
 };
 const str={type:'string'};
 const array=(items,minItems,maxItems)=>({type:'array',items,minItems,maxItems});
 const object=properties=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false});
 const exercise=object({prompt:str,options:array(str,3,3),answer:{type:'integer',minimum:0,maximum:2},feedback:str,citation:str});
 const sequence=object({prompt:str,steps:array(str,3,3),explanation:str});
 const schemas={
  package:object({title:str,goal:str,lessons:array(object({title:str,text:str,citations:array(str,1,3),exercise,sequence}),1,1)}),
  lesson:object({title:str,goal:str,text:str,citations:array(str,1,3)}),
  practice:object({exercise,sequence})
 };
 const settings=(stage='package',web=false)=>{
  const schema=schemas[stage];
  if(!schema)throw Error('Unbekannter Generierungsschritt.');
  return {temperature:.25,max_tokens:stage==='package'?850:620,response_format:{type:'json_object',schema:web?JSON.stringify(schema):schema}};
 };
 function completionText(choice){
  if(choice?.finish_reason==='length')throw new DOMException('Die Modellantwort hat das Ausgabelimit erreicht.','ModelOutputLimitError');
  return choice?.message?.content;
 }
 async function local(endpoint,signal,http=fetch){
  const base=new URL(endpoint);
  if(!['127.0.0.1','localhost','[::1]'].includes(base.hostname)||!['http:','https:'].includes(base.protocol)||
   base.username||base.password||base.search||base.hash||base.pathname!=='/')throw Error('Der Modellserver muss eine lokale Loopback-Adresse sein, z. B. http://127.0.0.1:8080.');
  const send=async(path,init={})=>{
   const response=await http(new URL('/v1/'+path,base),{signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',...init});
   if(!response.ok)throw Error('Der lokale Modellserver antwortete mit HTTP '+response.status+'.');
   return response.json();
  };
  const names=(await send('models')).data;
  const name=names?.find(entry=>typeof entry.id==='string'&&entry.id.length<=180)?.id;
  if(!name)throw Error('Der lokale Server meldet kein verfügbares Modell.');
  return {name:'Lokal · '+name,close(){},async generate(messages,abort,stage){
   const output=await send('chat/completions',{signal:abort,method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({model:name,messages,...settings(stage)})});
   return completionText(output.choices?.[0]);
  }};
 }
 async function webGpu(){
  const adapter=await globalThis.navigator?.gpu?.requestAdapter();
  return !!adapter?.features.has('shader-f16');
 }
 async function webLLM(workerUrl,signal,progress=()=>{},choice='webllm'){
  if(!Object.hasOwn(browserModels,choice))throw Error('Dieses Browsermodell wird nicht unterstützt.');
  const model=browserModels[choice].id;
  if(!(await webGpu()))throw Error('WebGPU mit Shader-f16 steht in diesem Browser nicht zur Verfügung.');
  if(signal?.aborted)throw signal.reason;
  const worker=new Worker(workerUrl,{type:'module'});
  let closed=false;
  const close=()=>{closed=true;worker.terminate();};
  function request(type,data,abort){
   return new Promise((resolve,reject)=>{
    if(closed||abort?.aborted){reject(abort?.reason||Error('Modell beendet.'));return;}
    const cleanup=()=>{worker.onmessage=null;worker.onerror=null;abort?.removeEventListener('abort',cancel);};
    const cancel=()=>{cleanup();close();reject(abort.reason);};
    worker.onmessage=({data})=>{
     if(data.type==='progress'){progress(String(data.value).slice(0,200));return;}
     cleanup();
     if(data.type==='error')reject(Error(data.value));else resolve(data.value);
    };
    worker.onerror=event=>{cleanup();reject(Error(event.message||'Modell-Worker konnte nicht geladen werden.'));};
    abort?.addEventListener('abort',cancel,{once:true});
    worker.postMessage({type,...data});
   });
  }
  try{await request('init',{model},signal);}
  catch(error){close();throw error;}
  return {name:'WebLLM · '+model,id:model,generate:async(messages,abort,stage)=>completionText(await request('generate',{messages,settings:settings(stage,true)},abort)),close};
 }
 return {browserModels,local,webLLM,webGpu};
})();
if(typeof module!=='undefined')module.exports=NovaOriginModels;
