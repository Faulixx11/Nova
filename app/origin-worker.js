'use strict';

/* Pinned runtime. The optional model and its WASM are cached by WebLLM. */
let engine;
self.onmessage=async({data})=>{
 try{
  if(data.type==='init'){
   const {CreateMLCEngine}=await import('https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/lib/index.js');
   engine=await CreateMLCEngine(data.model,{initProgressCallback:({text})=>self.postMessage({type:'progress',value:text})});
   self.postMessage({type:'ready'});
  }else if(data.type==='generate'&&engine){
   const reply=await engine.chat.completions.create({messages:data.messages,...data.settings});
   self.postMessage({type:'result',value:{finish_reason:reply.choices[0].finish_reason,message:{content:reply.choices[0].message.content}}});
  }
 }catch(error){self.postMessage({type:'error',value:String(error.message||error)});}
};
