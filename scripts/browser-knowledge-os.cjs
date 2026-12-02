'use strict';

const assert=require('node:assert/strict');

async function verifyConcurrentProfile(browser,url){
 const context=await browser.newContext();
 try{
  const first=await context.newPage(), second=await context.newPage();
  for(const tab of [first,second]){
   await tab.goto(url,{waitUntil:'load'});
   await tab.locator('#app h1').first().waitFor();
  }
  async function answer(tab,nodeId,item,result){
   await tab.evaluate(([id,q])=>start(id,'practice',q),[nodeId,item]);
   await tab.locator('#answer').fill(result);
   await tab.locator('[data-action="submit"]').click();
   await tab.evaluate(()=>saveLoop);
  }
  await Promise.all([
   answer(first,'s11-n1','s11-n1-i3','96'),
   answer(second,'s71-n1','s71-n1-07-recall','6')
  ]);
  await first.reload({waitUntil:'load'});
  await first.locator('#app h1').first().waitFor();
  const stored=await first.evaluate(()=>({items:state.attempts.map(a=>a.item).sort(),reviews:Object.keys(state.reviews).sort(),valid:Engine.validBackup(state)}));
  assert.deepEqual(stored,{
   items:['s11-n1-i3','s71-n1-07-recall'],reviews:['s11-n1-i3','s71-n1-07-recall'],valid:true
  });
  first.on('dialog',dialog=>dialog.accept());
  await first.locator('nav [data-id="profil"]').click();
  await first.locator('[data-action="reset"]').click();
  await first.evaluate(()=>saveLoop);
  await answer(second,'s11-n1','s11-n1-i2','100');
  assert.match(await second.locator('#notice').textContent(),/anderen Tab ersetzt/);
  await second.reload({waitUntil:'load'});
  await second.locator('#app h1').first().waitFor();
  assert.equal(await second.evaluate(()=>state.attempts.length),0,'A stale tab cannot bring back erased evidence');
 }finally{await context.close()}
}

module.exports=async function verifyKnowledgeOS(browser,url){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 const action=(name,id)=>page.locator(`[data-action="${name}"]${id?`[data-id="${id}"]`:''}`);
 const route=()=>action('kos-route').first().click();
 const expectHeading=async text=>{await page.getByRole('heading',{name:text,exact:true}).first().waitFor()};
 const noOverflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'Mobile viewport overflow');
 try{
  await page.goto(url+'#entdecken',{waitUntil:'load'});
  await page.getByRole('button',{name:'Lernziel oder Lernreise wählen'}).click();
  await expectHeading('Dein Lernpfad');
  await page.locator('#kos-goal').selectOption('wirtschaft');
  await page.locator('#kos-variant').selectOption('PRACTICAL');
  await page.locator('#kos-interests').fill('Wohnraum, Stadtplanung');
  await page.locator('#kos-minutes').fill('10');
  await page.getByRole('button',{name:'Lernpfad zusammenstellen'}).click();
  assert.match(await page.locator('#app').textContent(),/10 Minuten verfügbar/);
  assert.equal(await page.evaluate(()=>state.knowledgeOS.route.variant),'PRACTICAL');

  await action('kos-journey','wirtschaft-im-alltag').click();
  await action('kos-step','economy-diagnosis').click();
  await page.locator('#answer').fill('100');
  await route();
  await action('kos-journey','fahrt-mit-zeitreserve').click();
  await action('kos-step','travel-check').click();
  await route();
  await action('kos-journey','wirtschaft-im-alltag').click();
  await action('kos-step','economy-diagnosis').click();
  assert.equal(await page.locator('#answer').inputValue(),'100');
  await action('submit').click();
  await action('kos-debug').click();
  const answers=['50 €','14','150 + 0,20 · 150','72'];
  await page.reload({waitUntil:'load'});
  await page.locator('#kos-debug-answer').waitFor();
  for(const answer of answers){
   const input=page.locator('#kos-debug-answer');
   if(await input.evaluate(el=>el.tagName==='SELECT'))await input.selectOption({label:answer});
   else await input.fill(answer);
   await action('kos-debug-check').click();
   await action('kos-debug-next').click();
  }
  assert.equal(await page.evaluate(()=>Object.values(state.knowledgeOS.cases)[0].status),'awaiting-transfer');
  await route();
  await action('kos-step','economy-model').click();
  await expectHeading('Mehr Wohnungen werden gesucht');
  const edge=async(from,rel,to)=>{
   await page.locator('#forge-from').selectOption(from);
   await page.locator('#forge-relation').selectOption(rel);
   await page.locator('#forge-to').selectOption(to);
   await action('forge-add').click();
  };
  await edge('incoming','increases','demand');
  await edge('rent','reduces','quantity');
  await action('forge-undo').focus();
  await page.keyboard.press('Enter');
  await action('forge-redo').focus();
  await page.keyboard.press('Enter');
  await page.reload({waitUntil:'load'});
  await expectHeading('Mehr Wohnungen werden gesucht');
  assert.equal(await page.locator('.forge-edges li').count(),2);
  await edge('rent','increases','supply');
  await action('forge-check').click();
  await route();
  await action('kos-step','economy-city').click();
  await expectHeading('Wohnen im Nordviertel');
  await noOverflow();
  await action('reality-choose','convert').click();
  await page.reload({waitUntil:'load'});
  await action('reality-choose','up').click();
  await page.locator('#reality-reflection').fill('Angebot und Nachfrage verändern die modellierte Knappheit. Eine Miete lässt sich daraus allein nicht berechnen.');
  await page.getByRole('button',{name:'Simulation abschließen'}).click();
  await route();
  assert.match(await page.locator('#app').textContent(),/Geplant für/);
  assert.equal(await action('kos-step','economy-delayed').count(),0);
  const twoDaysFromNow=new Date(Date.now()+2*86400000);
  await page.clock.setFixedTime(twoDaysFromNow);
  await page.reload({waitUntil:'load'});
  await action('kos-step','economy-delayed').click();
  const value=await page.evaluate(()=>NovaEchoContent.activities.find(a=>a.id==='echo-percent-energy').answer);
  await page.locator('#kos-echo-answer').fill(value);
  await action('kos-echo-check').click();
  await route();
  assert.match(await page.locator('#app').textContent(),/4 von 4 Stationen bearbeitet/);
  const results=await page.evaluate(()=>({
   duplicate:new Set(state.attempts.map(a=>a.id)).size!==state.attempts.length,
   caseStatus:Object.values(state.knowledgeOS.cases)[0].status,
   echo:state.attempts.find(a=>a.item==='echo-percent-energy')?.delayed,
   valid:Engine.validBackup(state)
  }));
  assert.deepEqual(results,{duplicate:false,caseStatus:'resolved',echo:true,valid:true});
  await noOverflow();
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:30000});
  await context.setOffline(true);
  await page.reload({waitUntil:'load'});
  await expectHeading('Dein Lernpfad');
  assert.match(await page.locator('#app').textContent(),/4 von 4 Stationen bearbeitet/);
  assert.deepEqual(errors,[]);
  const standalone=await browser.newPage();
  try{
   await standalone.route('**/*',request=>request.request().isNavigationRequest()?request.continue():request.abort());
   await standalone.goto(url+'NOVA.html#lernreise',{waitUntil:'load'});
   await standalone.getByRole('heading',{name:'Dein Lernpfad',exact:true}).waitFor();
   assert.ok(await standalone.evaluate(()=>NovaDebuggerContent.length>=100));
  }finally{await standalone.close()}
  await verifyConcurrentProfile(browser,url);
  console.log('NOVA 2 mobile guided journey, keyboard, persisted resume, delayed transfer and offline reload passed');
 }finally{await context.close()}
};
