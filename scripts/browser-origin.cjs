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
   assert.match(route.request().postData(),/wiki-10-0/);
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
  await page.getByRole('button',{name:'In Papierkorb'}).click();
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
};
