'use strict';

const NovaFoundry = (() => {
 const infinity=typeof module==='undefined'?InfinityEngine:require('./infinity.js');
 const sizes={quick:1,standard:3,large:6,extended:10};
 const normalize=s=>String(s).normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
 const itemKey=item=>normalize(item.prompt);
 function dice(seed){
  let x=seed>>>0;
  return (a,b)=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return a+(x>>>8)%(b-a+1)};
 }
 function math(node,seed,level){
  const rand=dice(seed), mode=seed%3;
  const quantity=rand(2,20*level)*100, percent=rand(1,8*level)*2;
  let prompt,answer,feedback,hint;
  if(node.id==='s11-n1'){
   const part=quantity*percent/100;
   if(mode===0){
    prompt=`Eine Stadt zählt ${quantity} Haushalte. ${percent} % heizen mit Fernwärme. Wie viele Haushalte sind das?`;
    answer=part;hint='Multipliziere die Gesamtzahl mit dem Anteil als Dezimalzahl.';
    feedback=`${quantity} × ${percent}/100 = ${part} Haushalte.`;
   }else if(mode===1){
    prompt=`Von ${quantity} geliehenen Büchern sind ${part} Sachbücher. Wie groß ist der Anteil in Prozent?`;
    answer=percent;hint='Teile den Teil durch das Ganze und multipliziere mit 100.';
    feedback=`${part} ÷ ${quantity} × 100 = ${percent} %.`;
   }else{
    prompt=`Bei einer Zählung entsprechen ${part} Fahrräder genau ${percent} % aller Fahrzeuge. Wie viele Fahrzeuge wurden insgesamt gezählt?`;
    answer=quantity;hint='Teile den bekannten Teil durch den Anteil als Dezimalzahl.';
    feedback=`${part} ÷ (${percent}/100) = ${quantity} Fahrzeuge.`;
   }
  }else if(node.id==='s16-n1'){
   const start=rand(1,12), step=rand(2,6*level);
   const nums=[start,start+step,start+2*step,start+3*step,start+4*step];
   const median=nums[2];
   if(mode===0){
    prompt=`Fünf Wartezeiten in Minuten sind ${[nums[4],nums[2],nums[0],nums[3],nums[1]].join(', ')}. Wie groß ist ihr Median?`;
    answer=median;hint='Sortiere die Werte und wähle den mittleren.';
    feedback=`Sortiert: ${nums.join(', ')}. Der dritte Wert ist ${median}.`;
   }else if(mode===1){
    const high=nums[4]+25*level, mean=median+5*level;
    prompt=`Die geordneten Messwerte lauten ${nums.slice(0,4).join(', ')} und ${high}. Wie viel größer ist das arithmetische Mittel als der Median?`;
    answer=mean-median;hint='Berechne den Median und das Mittel separat.';
    feedback=`Der Median beträgt ${median}. Das arithmetische Mittel beträgt ${mean}. Die Differenz ist ${answer}.`;
   }else{
    prompt=`Die sortierten Tageswerte ${nums.join(', ')} werden erfasst. Der größte Wert steigt um ${rand(1,8)*10}. Wie lautet der neue Median?`;
    answer=median;hint='Die Änderung betrifft den letzten Rang.';
    feedback=`Die mittlere Rangposition ändert sich nicht. Ihr Wert bleibt ${median}.`;
   }
  }else if(node.id==='s21-k13-ecosystem-energy-lesson'){
   const baseline=10000*rand(1,6*level);
   const p=rand(1,5)*5, q=rand(1,6)*5;
   const first=baseline*p/100, second=first*q/100;
   if(mode===0){
    prompt=`Im Modell speichern Produzenten ${baseline} Energieeinheiten in Biomasse. Pflanzenfresser übernehmen ${p} %, ihre Fressfeinde anschließend ${q} % davon. Wie viele Einheiten werden auf der dritten Ebene gebunden?`;
    answer=second;hint='Berechne zuerst die Biomasseenergie der Pflanzenfresser.';
    feedback=`${baseline} × ${p}/100 = ${first}. Davon ergeben ${q} % genau ${second} Einheiten.`;
   }else if(mode===1){
    prompt=`Im Modell erreichen ${second} Energieeinheiten die dritte Ebene. Die Übertragung von der zweiten auf die dritte Ebene beträgt ${q} %. Wie viele Einheiten lagen auf der zweiten Ebene in Biomasse vor?`;
    answer=first;hint='Rechne den letzten Übergang rückwärts. Teile durch den Prozentsatz als Dezimalzahl.';
    feedback=`${second} ÷ (${q}/100) = ${first} Energieeinheiten.`;
   }else{
    prompt=`Im Modell liegen nach zwei Übergängen ${second} von ursprünglich ${baseline} Energieeinheiten als Biomasse auf der dritten Ebene vor. Wie viel Prozent der Ausgangsmenge sind das?`;
    answer=p*q/100;hint='Vergleiche die dritte Ebene mit der Ausgangsmenge.';
    feedback=`${second} ÷ ${baseline} × 100 = ${answer} %. Die Prozentsätze im Modell sind Annahmen.`;
   }
  }else return null;
  return {id:`${node.id}-foundry1-${seed}-${level}`, type:'number', level, points:2, generated:true,
   family:`${node.id}-g07-family`,reviewKey:`${node.id}-foundry1-review`,dimension:'Anwendung',prompt,answers:[String(answer)],feedback,hint};
 }
 function task(node,seed,level){
  if(!node||!Number.isInteger(seed)||seed<0||seed>2147483647||![1,2,3].includes(level))return null;
  return math(node,seed,level)||infinity.make(node.id,seed,level);
 }
 function resolve(node,id,seed=1){
  if(!node||typeof id!=='string')return null;
  if(id===node.id+'-foundry1-review')return math(node,seed,2);
  const prefix=node.id+'-foundry1-';
  if(!id.startsWith(prefix))return null;
  const match=/^(\d+)-([123])$/.exec(id.slice(prefix.length));
  return match?task(node,Number(match[1]),Number(match[2])):null;
 }
 function primitives(node){
  const base=[
   {id:node.id+':core',kind:'concept',title:'Kernprinzip',text:node.explanation},
   {id:node.id+':example',kind:'example',title:'Beispiel',text:node.example},
   {id:node.id+':trap',kind:'misconception',title:'Häufige Verwechslung',text:node.trap}
  ];
  for(const [i,s] of (node.studySections||[]).entries()){
   if(s&&typeof s.text==='string')base.push({id:node.id+':section:'+i,kind:'detail',title:s.title||'Vertiefung',text:s.text});
  }
  const texts=new Set();
  return base.filter(e=>{
   if(typeof e.text!=='string'||!e.text.trim()||texts.has(normalize(e.text)))return false;
   texts.add(normalize(e.text));return true;
  });
 }
 function create(node,index,existing,options={}){
  const seed=options.seed, level=options.level, amount=options.amount;
  if(!node||!Number.isInteger(seed)||seed<0||seed>2147483647||![1,2,3].includes(level)||!Number.isInteger(amount)||amount<1||amount>12)throw Error('Ungültige Einstellungen.');
  const known=new Set(existing.flatMap(p=>p.entries.filter(e=>e.kind==='question').map(e=>e.signature)));
  const covered=new Set(existing.flatMap(p=>p.entries.map(e=>e.ref)));
  const entries=[];
  const add=(kind,ref,extra={})=>entries.push({key:kind+':'+ref,kind,ref,...extra});
  for(const primitive of primitives(node).filter(p=>!covered.has(p.id)).slice(0,amount+1))add('text',primitive.id);
  for(const ref of [...new Set([...(node.prerequisites||[]),...(node.related||[])])].filter(id=>id!==node.id&&index.has(id)&&!covered.has(id)).slice(0,Math.min(3,amount)))add('link',ref);
  for(let i=0,count=0;i<Math.max(30,amount*12)&&count<amount;i++){
   const variant=(seed+i)%2147483648, q=task(node,variant,level);
   if(!q)break;
   const signature=itemKey(q);
   if(known.has(signature))continue;
   known.add(signature);
   add('question',q.id,{signature,variant});
   count++;
  }
  if(!entries.some(e=>e.kind==='question')){
   const authored=node.items.filter(q=>!covered.has(q.id)&&q.type!=='open').sort((a,b)=>Number(b.dimension==='Anwendung')-Number(a.dimension==='Anwendung'));
   for(const q of authored.slice(0,amount))add('atlas',q.id);
  }
  if(!entries.length)return null;
  return {version:1,id:`${node.id}:${node.version}:${seed}:${level}:${amount}`,topic:node.id,nodeVersion:node.version,
   seed,level,amount,createdAt:options.createdAt||new Date().toISOString(),entries,
   quality:'rule-validated'};
 }
 function safe(input,index){
  if(input?.version!==1||Object.keys(input).some(key=>!['version','id','topic','nodeVersion','seed','level','amount','createdAt','entries','quality'].includes(key))||typeof input.topic!=='string'||!Number.isFinite(Date.parse(input.createdAt))||
   !Array.isArray(input.entries)||!input.entries.length||input.entries.length>30||input.quality!=='rule-validated')return false;
  const node=index.get(input.topic);
  if(!node||node.version!==input.nodeVersion)return false;
  const {seed,level,amount}=input;
  if(!Number.isInteger(seed)||seed<0||seed>2147483647||![1,2,3].includes(level)||!Number.isInteger(amount)||amount<1||amount>12||
     input.id!==`${node.id}:${node.version}:${seed}:${level}:${amount}`)return false;
  const keys=new Set(), prompts=new Set();
  const allowed=new Set(primitives(node).map(p=>p.id));
  const links=new Set([...(node.related||[]),...(node.prerequisites||[])]);
  return input.entries.every(e=>{
   if(!e||typeof e.ref!=='string'||e.key!==e.kind+':'+e.ref||keys.has(e.key))return false;
   keys.add(e.key);
   const fields=Object.keys(e);
   if(fields.some(key=>!['key','kind','ref',...(e.kind==='question'?['signature','variant']:[])].includes(key)))return false;
   if(e.kind==='text')return allowed.has(e.ref);
   if(e.kind==='link')return index.has(e.ref)&&links.has(e.ref)&&e.ref!==node.id;
   if(e.kind==='atlas')return node.items.some(q=>q.id===e.ref&&q.type!=='open');
   if(e.kind!=='question')return false;
   const offset=(e.variant-seed+2147483648)%2147483648;
   if(offset>=Math.max(30,amount*12))return false;
   const q=task(node,e.variant,level);
   if(!q||q.id!==e.ref||q.answers.length!==1||!q.feedback||!q.hint||
    (q.type==='number'&&!Number.isFinite(Number(q.answers[0])))||itemKey(q)!==e.signature||prompts.has(e.signature))return false;
   prompts.add(e.signature);return true;
  });
 }
 return {sizes,create,task,resolve,primitives,safe};
})();
if(typeof module!=='undefined')module.exports=NovaFoundry;
