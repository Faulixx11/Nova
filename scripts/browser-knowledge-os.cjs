'use strict';

const assert=require('node:assert/strict');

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
  await context.setOffline(false);
  await page.goto(url+'#entdecken',{waitUntil:'load'});
  await page.getByRole('button',{name:'Werkstätten erkunden'}).click();
  await action('forge-start','forge-market-demand').click();
  await action('forge-restart').click();
  await edge('rent','increases','demand');
  await action('forge-check').click();
  const forgeDiagnosis=page.getByRole('button',{name:'Mögliche Fehlerursache prüfen'});
  await forgeDiagnosis.click();
  await page.getByRole('button',{name:'Zur ursprünglichen Aktivität'}).click();
  await expectHeading('Mehr Wohnungen werden gesucht');
  assert.equal(await page.locator('.forge-edges li').count(),1);
  await page.goto(url+'#entdecken',{waitUntil:'load'});
  await page.getByRole('button',{name:'Simulationen erkunden'}).click();
  await action('reality-start','city-housing-supply').click();
  await action('reality-reset-options').click();
  await page.locator('#reality-seed-form button[type=submit]').click();
  await action('reality-choose','advertise').click();
  await page.getByRole('button',{name:'Mögliche Fehlerursache prüfen'}).click();
  await page.reload({waitUntil:'load'});
  await page.getByRole('button',{name:'Zur ursprünglichen Aktivität'}).click();
  await action('reality-choose','add').waitFor();
  const diagnostics=await page.evaluate(()=>Object.values(state.knowledgeOS.cases).filter(c=>c.origin).map(c=>c.origin.kind).sort());
  assert.deepEqual(diagnostics,['forge','reality']);
  assert.deepEqual(errors,[]);
  console.log('NOVA 2 mobile guided journey, keyboard, persisted resume, delayed transfer, offline reload and activity diagnostics passed');
 }finally{await context.close()}
};
