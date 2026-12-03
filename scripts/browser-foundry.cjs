'use strict';
const assert=require('node:assert/strict');
module.exports=async function verifyFoundry(browser,url){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
 try{
  const page=await context.newPage(), other=await context.newPage(), errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const open=async tab=>{
   await tab.goto(url+'#wissen',{waitUntil:'load'});
   await tab.locator('#knowledgeSearch').fill('Prozente als Anteile');
   const lesson=tab.locator('#knowledgeResults details').filter({hasText:'Prozente als Anteile'}).first();
   await lesson.locator('summary').click();
   await lesson.getByRole('button',{name:'Themenlabor öffnen'}).press('Enter');
   await tab.locator('.foundry-package').first().waitFor();
  };
  await Promise.all([open(page),open(other)]);
  const count=()=>page.evaluate(async()=>Object.keys((await NovaVault.readAll())[0].packages).length);
  assert.equal(await count(),1,'two tabs create one initial package');
  const failed=await page.evaluate(async()=>{
   try{await NovaVault.transaction(['s11-n1','s16-n1'],row=>{
    if(row.topic==='s16-n1')throw new DOMException('Test quota','QuotaExceededError');
    return {...row,initialized:false};
   });return false;}catch(error){return error.name==='QuotaExceededError';}
  });
  assert.equal(failed,true);
  assert.equal(await page.evaluate(async()=>(await NovaVault.readAll()).find(row=>row.topic==='s11-n1').initialized),true,'failed multi-topic write rolls back earlier writes');
  await page.evaluate(async()=>{
   const job=foundryGenerate(foundryCurrent());
   foundryAction('foundry-cancel','');
   await job;
  });
  assert.equal(await count(),1,'cancelled generation does not persist');
  await page.getByRole('button',{name:'Weitere Lerninhalte generieren'}).click();
  await page.waitForFunction(async()=>Object.keys((await NovaVault.readAll())[0].packages).length===2);
  assert.equal(await count(),2);
  const pkg=page.locator('.foundry-package').first();
  const attemptButton=pkg.getByRole('button',{name:'Jetzt bearbeiten'}).first();
  await attemptButton.click();
  const target=await page.evaluate(()=>getItem(node(session.tasks[0].node),session.tasks[0].item).answers[0]);
  await page.locator('#answer').fill(target);
  await page.locator('[data-action="submit"]').click();
  const evidence=await page.evaluate(()=>state.attempts.at(-1));
  assert.equal(evidence.score,1);
  assert.equal(evidence.node,'s11-n1');
  await page.getByRole('button',{name:'‹ Zum Themenlabor'}).click();
  await pkg.getByRole('button',{name:'In Papierkorb'}).first().click();
  await page.getByRole('button',{name:'Rückgängig',exact:true}).click();
  await page.getByRole('button',{name:'Änderung erneut anwenden',exact:true}).click();
  await pkg.getByText('Paket verwalten',{exact:true}).click();
  await pkg.getByRole('button',{name:'Paket in Papierkorb'}).click();
  await page.locator('#foundry-manage summary').first().click();
  await page.locator('#foundry-manage').getByRole('button',{name:'Wiederherstellen',exact:true}).first().click();
  assert.equal(await count(),2);
  assert.equal(await page.evaluate(()=>state.attempts.length),1);
  await page.getByRole('button',{name:'Verwalten und sichern'}).click();
  const [backup]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Thema exportieren',exact:true}).click()]);
  const imported=await browser.newContext();
  try{
   const fresh=await imported.newPage();
   fresh.on('dialog',dialog=>dialog.accept());
   await open(fresh);
   await fresh.getByRole('button',{name:'Verwalten und sichern'}).click();
   await fresh.locator('#foundry-import').setInputFiles(await backup.path());
   await fresh.waitForFunction(async()=>Object.keys((await NovaVault.readAll())[0].packages).length===2);
   await fresh.getByRole('button',{name:'Verwalten und sichern'}).click();
   await fresh.locator('#foundry-import').setInputFiles(await backup.path());
   await fresh.getByText('Import abgeschlossen.',{exact:false}).waitFor();
   assert.equal(await fresh.evaluate(async()=>Object.keys((await NovaVault.readAll())[0].packages).length),2);
   assert.equal(await fresh.evaluate(()=>state.attempts.length),0,'An exported content bundle does not copy the source learning profile');
  }finally{await imported.close()}
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:20000});
  await context.setOffline(true);
  await page.reload({waitUntil:'load'});
  await page.locator('.foundry-package').first().waitFor();
  assert.equal(await count(),2);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.deepEqual(errors,[]);
  console.log('Themenlabor: concurrent initial generation, variants, evidence, trash, undo/redo, restore, mobile and offline passed');
 }finally{await context.close();}
};
