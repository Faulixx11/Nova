'use strict';

const assert=require('node:assert/strict');

module.exports=async function verifyDistrict(browser,url){
 const context=await browser.newContext({viewport:{width:1440,height:1050},reducedMotion:'reduce'});
 try{
  const page=await context.newPage(),errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(url,{waitUntil:'load'});
  await page.getByRole('button',{name:'Himmelsarchiv öffnen',exact:true}).click();
  await page.getByRole('heading',{name:'Das Himmelsarchiv',exact:true}).waitFor();
  const map=page.getByRole('region',{name:'Inselkarte'});
  const canvas=map.locator('canvas[data-render="webgl"]');
  await canvas.waitFor({timeout:20000});
  if(process.env.NOVA_GAME_SCREENSHOT)await page.screenshot({path:process.env.NOVA_GAME_SCREENSHOT});
  await map.getByRole('button',{name:'Kamera links drehen'}).press('Enter');
  await map.getByRole('button',{name:'4K',exact:true}).press('Enter');
  const buffer=await canvas.evaluate(element=>[element.width,element.height]);
  assert.ok(buffer[0]>=3820&&buffer[0]<=3840&&buffer[1]<=2160,`actual GPU buffer: ${buffer}`);
  await map.getByRole('button',{name:'4K',exact:true}).press('Enter');
  async function complete(item,answer){
   await page.locator(`[data-action="district-quest"][data-id="${item}"]`).click();
   await page.locator('#answer').fill(answer);
   await page.locator('[data-action="submit"]').click();
   await page.locator('.district-return').getByRole('button',{name:'Zur Siedlung',exact:true}).click();
  }
  await complete('s11-n1-i1','30');
  await complete('s11-n1-i2','100');
  const wind=page.getByRole('button',{name:/Windwerk Platz/});
  await wind.click();
  const build=page.getByRole('button',{name:'Gebäude errichten'});
  assert.equal(await build.isEnabled(),true);
  await build.click();
  await page.getByRole('button',{name:'Nächstes Kapitel öffnen'}).click();
  await page.getByRole('heading',{name:'Ein Licht in den Wolken'}).waitFor();
  await page.getByRole('button',{name:'Bauplatz tauschen'}).click();
  await page.getByRole('button',{name:/Glasgarten Platz/}).click();
  await page.evaluate(()=>saveLoop);
  await page.reload({waitUntil:'load'});
  await page.getByRole('heading',{name:'Ein Licht in den Wolken'}).waitFor();
  assert.equal(await page.evaluate(()=>districtState().level.mill),1);
  assert.deepEqual(await page.evaluate(()=>districtState().positions.slice(1,3)),['garden','mill']);
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:20000});
  await context.setOffline(true);
  await page.reload({waitUntil:'load'});
  await page.getByRole('heading',{name:'Ein Licht in den Wolken'}).waitFor();
  await canvas.waitFor();
  assert.equal(await page.evaluate(()=>districtState().level.mill),1);
  assert.deepEqual(errors,[]);
 }finally{await context.close()}

 const mobile=await browser.newContext({viewport:{width:375,height:812},isMobile:true,hasTouch:true});
 try {
  await mobile.addInitScript(()=>{
   const original=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function (type,...args){
    return ['webgl','webgl2','experimental-webgl'].includes(type)?null:original.call(this,type,...args);
   };
  });
  const page=await mobile.newPage();
  await page.goto(url+'#himmelsarchiv',{waitUntil:'load'});
  const heading=page.getByRole('heading',{name:'Das Himmelsarchiv'});
  await heading.waitFor();
  const plan=page.locator('.district-ground-plan');
  await plan.getByText('Grundstücksplan',{exact:true}).waitFor();
  await plan.getByRole('button',{name:/Glasgarten Platz/}).tap();
  await page.getByRole('region',{name:'Gebäude'}).getByRole('heading',{name:'Glasgarten'}).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 }finally{await mobile.close()}
 const offlineFile=await browser.newContext({reducedMotion:'reduce'});
 try {
  const page=await offlineFile.newPage();
  await page.route('**/*',route=>route.request().isNavigationRequest()?route.continue():route.abort());
  await page.goto(url+'NOVA.html#himmelsarchiv',{waitUntil:'load'});
  await page.locator('canvas[data-render="webgl"]').waitFor({timeout:20000});
 }finally{await offlineFile.close()}
 console.log('Himmelsarchiv: real WebGL, 4K buffer, learning-to-building loop, saved chapter and layout, mobile fallback passed.');
};
