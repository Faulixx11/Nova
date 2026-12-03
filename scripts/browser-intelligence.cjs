'use strict';

const assert=require('node:assert/strict');

const cases=[
 {sid:1,id:'node:s1-n1',path:['Französisch','Zeitformen','Plus-que-parfait'],answer:'Vorvergangenheit',detail:'Das Plus-que-parfait ordnet ein schon abgeschlossenes Geschehen vor einem später erzählten Zeitpunkt ein. Die Vorvergangenheit lässt sich an zwei Ereignissen erkennen: Erst schloss Lea die Tür, danach ging sie fort.'},
 {sid:13,id:'topic:13:s13-t4',path:['Geometrie','Trigonometrie'],answer:'Sinus',detail:'Der Sinus setzt im rechtwinkligen Dreieck die Gegenkathete eines Winkels zur Hypotenuse ins Verhältnis. Bei gleichbleibendem Winkel bleibt dieses Verhältnis auch in einem größeren ähnlichen Dreieck erhalten.'},
 {sid:63,id:'topic:63:s63-t3',path:['Allgemeine Psychologie','Gedächtnis'],answer:'Arbeitsgedächtnis',detail:'Das Arbeitsgedächtnis hält eine kleine Menge an Informationen vorübergehend verfügbar. Beim Kopfrechnen können wir damit Zwischenergebnisse im Kopf behalten, während wir eine weitere Rechnung ausführen.'},
 {sid:71,id:'topic:71:s71-t5',path:['Volkswirtschaftslehre','Inflation'],answer:'Preisniveau',detail:'Inflation beschreibt einen Anstieg des allgemeinen Preisniveaus. Der Anstieg lässt sich nicht an einem einzelnen Preis erkennen: Ein Warenkorb fasst die Preise vieler Produkte zusammen und macht das Preisniveau vergleichbar.'},
 {sid:21,id:'topic:21:s21-t2',path:['Biologie','Genetik'],answer:'Genotyp',detail:'Der Genotyp beschreibt die genetische Ausstattung eines Individuums. Beobachtbare Merkmale können von genetischen Einflüssen und Umweltbedingungen abhängen, etwa beim Wachstum einer Pflanze.'}
];

module.exports=async function verifyIntelligence(browser,url){
 const context=await browser.newContext({viewport:{width:375,height:812},isMobile:true,hasTouch:true});
 let active=cases[0], calls=0, wikipediaCalls=0, followup=false, repaired=false, reuse=false;
 const request='Erkläre dieses Konzept an einem konkreten Alltagsbeispiel.';
 const submit=async(page,dialog,useSaved=false)=>{
  await dialog.locator('#intel-request').fill(request);
  if(!(await dialog.locator('#intel-provider').isVisible()))await dialog.locator('summary').first().click();
  await dialog.locator('#intel-provider').selectOption('local');
  if(useSaved)await dialog.locator('[name=useSavedSources]').check();
  await dialog.locator('[name=consent]').check();
  await dialog.getByRole('button',{name:'Generieren',exact:true}).click();
  await page.waitForFunction(()=>!originBusy);
  assert.match(await dialog.locator('#intelligence-status').textContent(),/1 Kapitel gespeichert/,'Generierung für '+active.path.join(' › '));
 };
 try{
  await context.route('https://de.wikipedia.org/w/api.php**',route=>{
   wikipediaCalls++;
   const query=new URL(route.request().url()).searchParams;
   const title=active.path.at(-1), pages=[1,2].map(n=>({
    pageid:n,title,revisions:[{revid:20+n,timestamp:'2026-03-01T10:00:00Z'}],
    extract:followup?active.detail+' Dies ist eine Quelle zu Fallbeispielen. Im Fallbeispiel gelten vereinfachende Annahmen und die Merkmale müssen separat untersucht werden.':active.detail
   }));
   return route.fulfill({json:{query:query.has('list')?{search:pages.map(({pageid})=>({pageid}))}:{pages}}});
  });
  await context.route('http://127.0.0.1:8080/v1/**',route=>{
   if(route.request().url().endsWith('/models'))return route.fulfill({json:{data:[{id:'controlled-test'}]}});
   calls++;
   const payload=route.request().postDataJSON();
   const body=payload.messages[1].content;
   const title=active.path.at(-1);
   const target=followup?active.child:active.id;
   const path=followup?[...active.path,title+' im Alltag']:active.path;
   assert.ok(body.includes(JSON.stringify(target)));
   assert.ok(body.includes(JSON.stringify(path)));
   assert.ok(body.includes(request));
   assert.equal(JSON.parse(body).evidence[0][0],'S1');
   assert.doesNotMatch(body,/PRIVATE_SEED_NOTE/);
   const lesson={
    title:followup?'Zweites Szenario':'Beispiel zu '+title,
    text:reuse?'Beim Wachstum einer Pflanze kommen mehrere Einflüsse zusammen. Die genetische Ausstattung beschreibt, welche Voraussetzungen vorliegen. Nährstoffe aus dem Boden gehören zur Umwelt und beeinflussen, wie sich ein Merkmal beobachten lässt.':followup?'Ein Fallbeispiel erleichtert die Überprüfung. Wir betrachten zunächst die Annahmen und trennen die einzelnen Merkmale. Danach können wir mögliche andere Erklärungen für das beobachtete Ergebnis vergleichen.':active.detail.split(' ').reverse().join(' ').replace(/[.:]/g,'')+'.',
    citations:['S1'],
    exercise:{prompt:reuse?'Wie heißt die genetische Ausstattung eines Individuums?':'Welcher Begriff ist in der Quelle erklärt?',options:[active.answer,'Quarz','Niederschlag'],answer:0,feedback:'Der Begriff steht in dem genannten Abschnitt.',citation:'S1'},
    sequence:{prompt:'Ordne die Untersuchung des Beispiels.',steps:reuse?['Genetische Ausstattung bestimmen','Umweltbedingungen vergleichen','Merkmale beobachten']:['Das Konzept beschreiben','Den Fall untersuchen','Die Erklärung vergleichen'],explanation:'Die Erklärung lässt sich schrittweise auf den Fall anwenden.'}
   };
   const schema=payload.response_format.schema.properties;
   const {exercise,sequence,...text}=lesson;
   const draft=schema.text?{...text,title:reuse?'Einflüsse auf die Pflanze':followup?'Anwendung vertiefen':title+' im Alltag',goal:'Das ausgewählte Lernkonzept anhand eines Fallbeispiels erklären.'}:{exercise,sequence};
   if(!schema.text){
    assert.ok(payload.messages[2].content.includes(text.text));
    if(active.sid===1&&!repaired){
     repaired=true;
     draft.exercise={...exercise,citation:'invented-source'};
    }
   }
   return route.fulfill({json:{choices:[{message:{content:JSON.stringify(draft)}}]}});
  });
  const page=await context.newPage(), errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(url,{waitUntil:'load'});
  await page.waitForFunction(()=>originRow!==null);
  const seed=await page.evaluate(()=>{
   state.notes.push({title:'PRIVATE_SEED_NOTE',text:'PRIVATE_SEED_NOTE'});
   return {attempts:state.attempts.length,nodes:nodes.length};
  });
  const dialog=page.locator('#intelligence-dialog');
  for(const entry of cases){
   active=entry;
   await page.evaluate(({sid,id})=>id.startsWith('node:')?start(id.slice(5)):change('subject',String(sid)),entry);
   if(entry.id.startsWith('topic:'))await page.getByText('Alle Themen und Unterthemen',{exact:true}).click();
   await page.locator(`#app [data-action="intel-open"][data-id="${entry.id}"]`).click();
   assert.match(await dialog.textContent(),new RegExp(entry.path.join(' › ')));
   await submit(page,dialog);
   const exercise=dialog.locator('[data-origin-exercise]');
   await exercise.getByRole('radio',{name:entry.answer,exact:true}).check();
   await exercise.getByRole('button',{name:'Antwort prüfen'}).click();
   assert.match(await exercise.locator('output').textContent(),/Richtig/);
   assert.equal(await dialog.locator('[data-origin-sequence] select').count(),3);
   await dialog.getByRole('button',{name:'Schließen',exact:true}).click();
   await page.locator(`#app [data-intel-links="${entry.id}"]`).getByRole('button',{name:entry.path.at(-1)+' im Alltag',exact:true}).waitFor();
   if(entry.sid===1){
    const prompt=await page.evaluate(()=>{change('begin','');return getItem(node(session.tasks[0].node),session.tasks[0].item).prompt;});
    await page.getByRole('button',{name:'KI zur Aufgabe fragen'}).click();
    assert.ok((await dialog.textContent()).includes(prompt));
    assert.match(await dialog.locator('#intel-request').inputValue(),/neuen Beispiel/);
    await dialog.getByRole('button',{name:'Schließen',exact:true}).click();
   }
  }
  assert.equal(calls,11);
  assert.equal(wikipediaCalls,20);
  reuse=true;
  await page.locator('#app [data-action="intel-open"][data-id="topic:21:s21-t2"]').click();
  await submit(page,dialog,true);
  await dialog.getByRole('heading',{name:'Einflüsse auf die Pflanze'}).waitFor();
  assert.equal(wikipediaCalls,20);
  await dialog.getByRole('button',{name:'Schließen',exact:true}).click();
  reuse=false;
  assert.deepEqual(await page.evaluate(()=>({attempts:state.attempts.length,nodes:nodes.length})),seed);
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
  await context.setOffline(true);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>originRow!==null);
  await page.evaluate(()=>change('subject','21'));
  await page.getByText('Alle Themen und Unterthemen',{exact:true}).click();
  await page.locator('[data-intel-links="topic:21:s21-t2"]').getByRole('button',{name:'Genetik im Alltag'}).click();
  await dialog.getByRole('heading',{name:'Genetik im Alltag'}).waitFor();
  await dialog.locator('.line').filter({has:page.getByRole('button',{name:'Genetik im Alltag',exact:true})}).getByRole('button',{name:'In Papierkorb',exact:true}).click();
  await dialog.getByRole('heading',{name:'Genetik im Alltag'}).waitFor({state:'detached'});
  await dialog.getByRole('button',{name:'Rückgängig',exact:true}).click();
  await dialog.getByRole('heading',{name:'Genetik im Alltag'}).waitFor();
  await dialog.getByRole('button',{name:'Wiederholen',exact:true}).click();
  await dialog.getByRole('heading',{name:'Genetik im Alltag'}).waitFor({state:'detached'});
  await dialog.getByRole('button',{name:'Rückgängig',exact:true}).click();
  await dialog.getByRole('heading',{name:'Genetik im Alltag'}).waitFor();
  await context.setOffline(false);
  followup=true;
  const nested=dialog.locator('[data-action=intel-open][data-id^="lesson:"]');
  active.child=await nested.getAttribute('data-id');
  await nested.click();
  await submit(page,dialog);
  await dialog.getByRole('heading',{name:'Anwendung vertiefen'}).waitFor();
  assert.equal(calls,15);
  const downloaded=page.waitForEvent('download');
  await dialog.getByRole('button',{name:'KI-Sektion exportieren',exact:true}).click();
  const file=await downloaded;
  const exported=JSON.parse(require('node:fs').readFileSync(await file.path(),'utf8'));
  assert.equal(exported.format,'nova-origin');
  assert.deepEqual(exported.packages.map(p=>p.attachment.target).sort(),[active.child,active.id].sort());
  await dialog.getByRole('button',{name:'‹ Übergeordnete Sektion'}).click();
  await dialog.locator('.line').filter({has:page.getByRole('button',{name:'Genetik im Alltag',exact:true})}).getByRole('button',{name:'In Papierkorb',exact:true}).click();
  await page.waitForFunction(()=>originMatches('Anwendung vertiefen').length===0);
  await dialog.getByRole('button',{name:'Rückgängig',exact:true}).click();
  await page.waitForFunction(()=>originMatches('Anwendung vertiefen').length===1);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.deepEqual(errors,[]);
  console.log('INTELLIGENCE controlled browser test: five Atlas sections, scoped prompts, local persistence, trash, undo and recursive generation passed');
 }finally{await context.close();}
};

module.exports.live=async function verifyLiveIntelligence(browser,url,endpoint,subjectId){
 const test=cases.find(entry=>String(entry.sid)===subjectId);
 assert.ok(test,'Choose a pilot subject ID');
 const context=await browser.newContext({viewport:{width:375,height:812}});
 try{
  // Use the executor's network configuration for MediaWiki. The upstream response is live.
  await context.route('https://de.wikipedia.org/w/api.php**',async route=>{
   const response=await fetch(route.request().url(),{signal:AbortSignal.timeout(30000)});
   await route.fulfill({status:response.status,headers:{'content-type':'application/json','access-control-allow-origin':'*'},body:await response.text()});
  });
  const page=await context.newPage();
  const modelCalls=[];
  page.on('response',resp=>{
   if(resp.url()===new URL('/v1/chat/completions',endpoint).href)modelCalls.push(resp.status());
  });
  await page.goto(url,{waitUntil:'load'});
  await page.waitForFunction(()=>originRow!==null);
  const openSection=async()=>{
   await page.evaluate(({sid,id})=>id.startsWith('node:')?start(id.slice(5)):change('subject',String(sid)),test);
   if(test.id.startsWith('topic:'))await page.getByText('Alle Themen und Unterthemen',{exact:true}).click();
  };
  await openSection();
  await page.locator(`#app [data-action="intel-open"][data-id="${test.id}"]`).click();
  const dialog=page.locator('#intelligence-dialog');
  await dialog.locator('#intel-request').fill('Erkläre die Grundidee an einem konkreten Beispiel aus dem Alltag. Verwende einfache Sprache.');
  await dialog.locator('summary').first().click();
  await dialog.locator('#intel-provider').selectOption('local');
  await dialog.locator('#intel-endpoint').fill(endpoint);
  await dialog.locator('[name=consent]').check();
  await page.exposeFunction('reportIntelligenceProgress',status=>console.log(test.path.at(-1),status));
  await page.evaluate(()=>{
   let last='';
   const dialog=document.getElementById('intelligence-dialog');
   new MutationObserver(()=>{
    const status=document.getElementById('intelligence-status')?.textContent;
    if(status&&status!==last){last=status;void window.reportIntelligenceProgress(status);}
   }).observe(dialog,{subtree:true,childList:true});
  });
  await dialog.getByRole('button',{name:'Generieren',exact:true}).click();
  await page.waitForFunction(()=>!originBusy,{},{timeout:610000});
  const result=await dialog.locator('#intelligence-status').textContent();
  console.log(test.path.join(' › '),result,'HTTP-Modellantworten',modelCalls);
  assert.match(result,/1 Kapitel gespeichert/);
  assert.ok(modelCalls.length>=2&&modelCalls.every(code=>code===200));
  const pack=await page.evaluate(()=>originRow.packages[intelligencePackage]);
  assert.equal(pack.attachment.target,test.id);
  assert.deepEqual(pack.attachment.path,test.path);
  assert.ok(pack.sources.every(s=>s.url.endsWith('oldid='+s.revision)));
  console.log(JSON.stringify({title:pack.content.title,model:pack.model,citations:pack.content.lessons[0].citations}));
  if(process.env.NOVA_INTELLIGENCE_LIVE_OUTPUT)require('node:fs').writeFileSync(process.env.NOVA_INTELLIGENCE_LIVE_OUTPUT,JSON.stringify(pack,null,2));
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(()=>originRow!==null);
  await openSection();
  await page.locator(`#app [data-intel-links="${test.id}"] [data-id="${pack.id}"]`).click();
  await dialog.locator('[data-origin-exercise] input').nth(pack.content.lessons[0].exercise.answer).check();
  await dialog.getByRole('button',{name:'Antwort prüfen'}).click();
  assert.match(await dialog.locator('[data-origin-exercise] output').textContent(),/Richtig/);
  const selectors=await dialog.locator('[data-origin-sequence] select').all();
  for(const [i,select] of selectors.entries())await select.selectOption(String(i));
  await dialog.getByRole('button',{name:'Reihenfolge vergleichen'}).click();
  assert.match(await dialog.locator('[data-origin-sequence] output').textContent(),/entspricht/);
  await dialog.getByRole('button',{name:'In Papierkorb',exact:true}).click();
  await dialog.locator('.origin-lesson').waitFor({state:'detached'});
  await dialog.getByRole('button',{name:'Rückgängig',exact:true}).click();
  await dialog.locator('.origin-lesson').waitFor();
 }finally{await context.close();}
};
