'use strict';
// Static assets only. Personal progress stays in existing local storage / IndexedDB.
const scope=new URL(self.registration.scope);
const version=new URL(self.location.href).searchParams.get("v")||"unversioned";
const prefix="nova-static:"+scope.pathname+":";
const cacheName=prefix+version;
const entry=new URL("index.html",scope).href;
const isLocalAsset=u=>u.origin===scope.origin&&u.pathname.startsWith(scope.pathname);
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const response=await fetch(entry,{cache:"reload"});
  if(!response.ok)throw Error("NOVA entry unavailable");
  const html=await response.clone().text();
  const assets=new Set([new URL("manifest.webmanifest",scope).href,new URL("app/nova-icon.svg",scope).href]);
  for(const match of html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)){
   const url=new URL(match[1],scope);
   if(isLocalAsset(url)&&url.pathname!==scope.pathname)assets.add(url.href);
  }
  const cache=await caches.open(cacheName);
  try{
   await cache.addAll([...assets].map(url=>new Request(url,{cache:"reload"})));
   await cache.put(entry,response.clone());
   await cache.put(scope.href,response);
  }catch(error){await caches.delete(cacheName);throw error}
 })());
});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
  await self.clients.claim();
 })());
});
self.addEventListener("fetch",event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=="GET"||!isLocalAsset(url))return;
 if(request.mode==="navigate"){
  if(url.pathname!==scope.pathname&&url.pathname!==new URL(entry).pathname)return;
  event.respondWith((async()=>{
   try{const response=await fetch(request);if(response.ok)return response;}catch{}
   const cached=await caches.open(cacheName);
   return await cached.match(entry)||new Response("NOVA ist offline noch nicht verfügbar.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
  })());return;
 }
 event.respondWith((async()=>{
  const cached=await caches.open(cacheName);
  return await cached.match(request)||fetch(request);
 })());
});
