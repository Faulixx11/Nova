/* NOVA search: bounded result selection, exact-first retrieval, title-only typo fallback. */
const NovaSearch=(()=>{
 const norm=v=>String(v||"").toLocaleLowerCase("de-DE").normalize("NFD").replace(/\p{M}/gu,"").replace(/ß/g,"ss").replace(/[^\p{L}\p{N}]+/gu," ").trim();
 const synonyms=[['mathe','mathematik'],['geo','geographie','geografie'],['bio','biologie'],['grw','gemeinschaftskunde'],['karteikarte','flashcard'],['gedachtnis','memory'],['bruch','bruchrechnung'],['ableitung','differentialrechnung'],['wahrscheinlichkeit','probability']];
 const aliases=new Map();for(const group of synonyms)for(const word of group)aliases.set(word,group.filter(w=>w!==word));
 // One insertion, deletion, substitution or adjacent transposition; no costly unbounded edit-distance matrix.
 function oneEdit(a,b){
  if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;
  if(a.length===b.length){let i=0;while(i<a.length&&a[i]===b[i])i++;if(i===a.length)return true;
   return a.slice(i+1)===b.slice(i+1)||i+1<a.length&&a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
  }
  if(a.length>b.length)[a,b]=[b,a];let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(i)===b.slice(i+1);
 }
 function prepare(entries){
  const words=new Set();
  for(const entry of entries)for(const t of entry.key.split(' '))if(t.length>=4&&t.length<=48)words.add(t);
  return {entries,words:[...words].sort()};
 }
 function keep(list,hit,limit){
  if(list.length===limit&&hit.rank<=list[list.length-1].rank)return;
  let i=list.length;while(i>0&&hit.rank>list[i-1].rank)i--;
  list.splice(i,0,hit);if(list.length>limit)list.pop();
 }
 function top(index,text,limits={node:10,task:8}){
  const q=norm(String(text??'').slice(0,240)),terms=[...new Set(q.split(' ').filter(Boolean))].slice(0,12);
  if(!terms.length)return {node:[],task:[],matched:0,fallback:false};
  const scan=(groups,fallback)=>{
   const result={node:[],task:[],matched:0,fallback};
   for(const x of index.entries){
    const contains=t=>x.key.includes(t)||x.body.includes(t);
    if(!groups.every(g=>g.some(contains)))continue;
    result.matched++;
    const rank=(x.key===q?100:x.key.startsWith(q)?50:x.key.includes(q)?30:0)+terms.filter(t=>x.key.includes(t)).length*5+(x.kind==='node'?2:0);
    const limit=limits[x.kind]||0;
    if(limit>0)keep(result[x.kind],{...x,rank},limit);
   }return result;
  };
  const exact=scan(terms.map(t=>[t]),false);if(exact.matched)return exact;
  const groups=terms.map(t=>{
   const candidates=[t,...(aliases.get(t)||[])];
   if(t.length>=5&&t.length<=48){
    // Restrict correction candidates to actual indexed title tokens, in a stable order.
    const fixes=index.words.filter(w=>w!==t&&oneEdit(t,w)).slice(0,8);
    candidates.push(...fixes);
   }
   return [...new Set(candidates)];
  });
  return groups.some(g=>g.length>1)?scan(groups,true):exact;
 }
 return {norm,oneEdit,prepare,top};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=NovaSearch;
