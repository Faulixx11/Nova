'use strict';

const assert=require('node:assert/strict');
const {fixture,sources}=require('./test-origin.cjs');
module.exports=async function verifyOrigin(browser,url){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 let research=0,model=0;
 try{
  await context.route('https://de.wikipedia.org/w/api.php**',route=>{
   research++;
   const query=new URL(route.request().url()).searchParams;
   return route.fulfill({json:{query:query.has('list')?{search:sources.map(({pageid})=>({pageid}))}:{pages:sources}}});
  });
  await context.route('http://127.0.0.1:8080/v1/**',route=>{
   if(route.request().url().endsWith('/models'))return route.fulfill({json:{data:[{id:'controlled-test'}]}});
   model++;
   assert.match(route.request().postDataJSON().messages[1].content,/S1\nSonnenuhr/);
   return route.fulfill({json:{choices:[{message:{content:JSON.stringify(fixture)}}]}});
  });
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(url,{waitUntil:'load'});
  await page.getByRole('button',{name:'Neues Thema recherchieren'}).click();
  await page.locator('#origin-topic').fill('Sonnenuhr');
  await page.locator('#origin-provider').selectOption('local');
  await page.locator('[name="consent"]').check();
  await page.getByRole('button',{name:'Recherchieren und Lektion erstellen'}).click();
  await page.locator('.origin-lesson').waitFor();
  assert.equal(research,3);
  assert.equal(model,1);
  await page.getByRole('radio',{name:'Schatten'}).check();
  await page.getByRole('button',{name:'Antwort prüfen'}).click();
  assert.match(await page.locator('.origin-lesson output').first().textContent(),/Richtig/);
  const selects=await page.locator('[data-origin-sequence] select').all();
  for(let i=0;i<selects.length;i++)await selects[i].selectOption(String(i));
  await page.getByRole('button',{name:'Reihenfolge vergleichen'}).click();
  assert.match(await page.locator('.origin-lesson output').nth(1).textContent(),/entspricht/);
  await page.getByRole('button',{name:'Lektion in Papierkorb',exact:true}).click();
  await page.getByRole('button',{name:'Antwort prüfen'}).waitFor({state:'detached'});
  await page.getByRole('button',{name:'Lektion wiederherstellen'}).click();
  await page.getByRole('button',{name:'Antwort prüfen'}).waitFor();
  await page.getByRole('button',{name:'In Papierkorb',exact:true}).click();
  await page.locator('.origin-lesson').waitFor({state:'detached'});
  await page.getByRole('button',{name:'Rückgängig',exact:true}).click();
  await page.locator('.origin-lesson').waitFor();
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:20000});
  await context.setOffline(true);
  await page.reload({waitUntil:'load'});
  await page.getByRole('button',{name:'Öffnen',exact:true}).click();
  await page.locator('.origin-lesson').waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2));
  assert.deepEqual(errors,[]);
  console.log('ORIGIN controlled browser test: research and model calls, activities, undo and offline persistence passed');
 }finally{await context.close();}
 if(process.env.NOVA_ORIGIN_LIVE_PACKAGE){
  const payload=JSON.parse(require('node:fs').readFileSync(process.env.NOVA_ORIGIN_LIVE_PACKAGE,'utf8'));
  const live=await browser.newContext();
  try{
   const proof=await live.newPage();
   proof.on('dialog',dialog=>dialog.accept());
   await proof.goto(url+'#origin');
   await proof.waitForFunction(()=>originRow!==null);
   await proof.locator('#origin-import').setInputFiles({
    name:'live.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({version:1,format:'nova-origin',packages:[payload]}))
   });
   await proof.waitForFunction(()=>document.querySelector('#origin-status')?.textContent.length>0);
   assert.match(await proof.locator('#origin-status').textContent(),/Import abgeschlossen/);
   await proof.waitForFunction(()=>navigator.serviceWorker.controller!==null);
   await live.setOffline(true);
   await proof.reload();
   if(payload.attachment){
    const target=payload.attachment.target;
    const [kind,id]=target.split(':');
    await proof.waitForFunction(()=>originRow!==null);
    await proof.evaluate(({kind,id})=>kind==='node'?start(id):change('subject',id),{kind,id});
    if(kind==='topic')await proof.getByText('Alle Themen und Unterthemen',{exact:true}).click();
    await proof.locator(`[data-intel-links="${target}"]`).getByRole('button',{name:payload.content.title,exact:true}).click();
   }else await proof.getByRole('button',{name:'Öffnen',exact:true}).click();
   await proof.locator('.origin-lesson').getByRole('heading',{name:payload.content.title,exact:true,level:2}).waitFor();
   const lesson=payload.content.lessons[0];
   await proof.locator('[data-origin-exercise="0"] input').nth(lesson.exercise.answer).check();
   await proof.getByRole('button',{name:'Antwort prüfen'}).first().click();
   assert.match(await proof.locator('[data-origin-exercise="0"] output').textContent(),/Richtig/);
   const fields=await proof.locator('[data-origin-sequence="0"] select').all();
   for(let i=0;i<fields.length;i++)await fields[i].selectOption(String(i));
   await proof.getByRole('button',{name:'Reihenfolge vergleichen'}).first().click();
   assert.match(await proof.locator('[data-origin-sequence="0"] output').textContent(),/entspricht/);
   const panel=payload.attachment?proof.locator('#intelligence-dialog'):proof.locator('#app');
   await panel.getByRole('button',{name:'In Papierkorb',exact:true}).click();
   await proof.locator('.origin-lesson').waitFor({state:'detached'});
   await panel.getByRole('button',{name:'Rückgängig',exact:true}).click();
   await proof.locator('.origin-lesson').waitFor();
   console.log('Live-generated package: browser import, reload, activities, trash and undo passed');
  }finally{await live.close();}
 }
};
