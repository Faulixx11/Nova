'use strict';

const NovaVault = (() => {
 const blank=topic=>({topic,version:1,initialized:false,packages:{},meta:{},past:[],future:[]});
 const absent={status:'trash',name:'',hidden:[]};
 function edit(row,updates){
  const before={},after={};
  for(const [id,value] of Object.entries(updates)){
   if(!Object.hasOwn(row.packages,id))throw Error('Paket fehlt.');
   const old=row.meta[id]||absent;
   if(Object.hasOwn(row.meta,id)&&JSON.stringify(old)===JSON.stringify(value))continue;
   before[id]=old;after[id]=value;
  }
  if(!Object.keys(before).length)return row;
  return {...row,meta:{...row.meta,...after},past:[...row.past,{before,after}],future:[]};
 }
 function add(row,packs,metadata={}){
  const existing=new Set(Object.values(row.packages).flatMap(p=>p.entries.map(e=>e.signature||e.key)));
  const additions={}, changes={};
  for(const p of packs){
   const old=row.packages[p.id]||additions[p.id];
   if(old){
    if(JSON.stringify(old.entries)!==JSON.stringify(p.entries)||(row.topic.startsWith('origin:')&&JSON.stringify(old)!==JSON.stringify(p)))throw Error('Paket-ID enthält unterschiedliche Inhalte.');
    continue;
   }
   for(const e of p.entries){
    const token=e.signature||e.key;
    if(existing.has(token))throw Error('Ein Inhalt ist in diesem Thema bereits vorhanden.');
    existing.add(token);
   }
   additions[p.id]=p;changes[p.id]=metadata[p.id]||{...absent,status:'active'};
  }
  if(!Object.keys(additions).length)return row;
  return edit({...row,packages:{...row.packages,...additions}},changes);
 }
 function change(row,id,action,value){
  const meta=row.meta[id];
  if(!meta)return row;
  if(action==='hide'&&!row.packages[id].entries.some(e=>e.key===value))return row;
  const hidden=action==='hide'?[...new Set([...meta.hidden,value])]:action==='unhide'?meta.hidden.filter(key=>key!==value):meta.hidden;
  const status=['active','trash','archived'].includes(action)?action:meta.status;
  const name=action==='name'?String(value).trim().slice(0,100):meta.name;
  return edit(row,{[id]:{status,name,hidden}});
 }
 function history(row,redo=false){
  const source=redo?row.future:row.past, op=source.at(-1);
  if(!op)return row;
  return {...row,meta:{...row.meta,...(redo?op.after:op.before)},past:redo?[...row.past,op]:row.past.slice(0,-1),
   future:redo?row.future.slice(0,-1):[...row.future,op]};
 }
 let connection;
 function open(){
  connection??=new Promise((resolve,reject)=>{
   const request=indexedDB.open('nova-foundry-v1',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('topics',{keyPath:'topic'});
   request.onsuccess=()=>{
    request.result.onversionchange=()=>{request.result.close();connection=null;};
    resolve(request.result);
   };
   request.onerror=()=>reject(request.error);
   request.onblocked=()=>reject(Error('Schließe ältere NOVA-Tabs, um den Speicher zu öffnen.'));
  }).catch(error=>{connection=null;throw error;});
  return connection;
 }
 async function transaction(topics,apply){
  const db=await open();
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('topics','readwrite'), store=tx.objectStore('topics'), results=[];
   let failure;
   tx.onabort=()=>reject(failure||tx.error||Error('Speicherung abgebrochen.'));
   tx.oncomplete=()=>resolve(results);
   for(const topic of [...new Set(topics)]){
    const get=store.get(topic);
    get.onsuccess=()=>{
     try{
      const previous=get.result||blank(topic), row=apply(previous);
      if(row!==previous)store.put(row);
      results.push(row);
     }catch(error){failure=error;tx.abort();}
    };
   }
  });
 }
 async function read(topic){
  const db=await open();
  return new Promise((resolve,reject)=>{
   const request=db.transaction('topics','readonly').objectStore('topics').get(topic);
   request.onsuccess=()=>resolve(request.result||blank(topic));
   request.onerror=()=>reject(request.error);
  });
 }
 async function readAll(namespace='foundry'){
  const db=await open();
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('topics','readonly'), req=tx.objectStore('topics').getAll();
   req.onsuccess=()=>resolve(req.result.filter(row=>row.topic.startsWith('origin:')===(namespace==='origin')));
   req.onerror=()=>reject(req.error);
  });
 }
 return {blank,edit,add,change,history,transaction,read,readAll};
})();
if(typeof module!=='undefined')module.exports=NovaVault;
