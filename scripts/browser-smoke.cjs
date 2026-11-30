'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const server=http.createServer(async(req,res)=>{
 try{
  let pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':decodeURIComponent(pathname)));
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}
  const data=await fs.readFile(file);const ext=path.extname(file);res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'}[ext]||'application/octet-stream'});res.end(data);
 }catch{res.writeHead(404);res.end('Not found')}
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;const url='http://127.0.0.1:'+server.address().port+'/';
 try{
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:850}}),errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('dialog',d=>d.accept());
  await page.goto(url,{waitUntil:'load'});
  await page.locator('#app h1').waitFor({timeout:30000});
  assert.equal(await page.evaluate(()=>Engine.validate(CAT,DATA).length),0);
  assert.match(await page.locator('#app h1').textContent(),/Wissen, das bleibt/);
  const nav=async id=>{await page.locator('nav button[data-id="'+id+'"]').click();await page.locator('#app h1').waitFor()};
  const solveStructured=async q=>{
   const fields=page.locator('[data-structured]');
   if(q.type==='multi'){for(const i of q.solution)await fields.nth(i).check()}
   else if(q.type==='cloze'){for(let i=0;i<q.blanks.length;i++)await fields.nth(i).fill(q.blanks[i][0])}
   else if(q.type==='order'){for(const i of q.solution)await page.locator('[data-action="activeOrder"][data-id="'+i+'"]').click()}
   else if(q.type==='match'){for(let i=0;i<q.solution.length;i++){await page.locator('[data-action="activeMatchLeft"][data-id="'+i+'"]').click();await page.locator('[data-action="activeMatchRight"][data-id="'+q.solution[i]+'"]').click()}}
   else throw Error('Unsupported structured type '+q.type);
  };
  await nav('entdecken');
  await page.locator('#search').waitFor();
  assert.match(await page.locator('#app').textContent(),new RegExp((await page.evaluate(()=>CAT.subjects.length))+' Wissensgebiete'));
  await page.locator('#search').fill('Bildungsdiagnostik');
  const finalSubject=page.locator('#results [data-action="subject"][data-id="222"]');
  assert.equal(await finalSubject.count(),1);
  await finalSubject.click();
  assert.match(await page.locator('#app h1').textContent(),/Bildungsdiagnostik/);
  assert.equal(await page.evaluate(()=>bySubject(222).length),await page.evaluate(()=>subject(222).nodeCount));
  assert.ok(await page.evaluate(()=>CAT.subjects.length>=200&&CAT.subjects.every(s=>s.nodeCount>0)));
  await nav('entdecken');
  await page.locator('#search').fill('Dänisch');
  const danish=page.locator('#results [data-action="subject"][data-id="145"]');
  assert.equal(await danish.count(),1);
  await danish.click();
  assert.match(await page.locator('#app h1').textContent(),/Dänisch/);
  assert.equal(await page.evaluate(()=>bySubject(145).length),await page.evaluate(()=>subject(145).nodeCount));
  assert.ok(await page.evaluate(()=>CAT.subjects.some(s=>s.id===166&&s.title==='Projektmanagement')));
  await nav('entdecken');
  await page.locator('#search').fill('Portugiesisch');
  const newSubject=page.locator('#results [data-action="subject"][data-id="101"]').first();
  await newSubject.click();
  assert.match(await page.locator('#app h1').textContent(),/Portugiesisch/);
  assert.equal(await page.evaluate(()=>bySubject(101).length),await page.evaluate(()=>subject(101).nodeCount));
  assert.ok(await page.evaluate(()=>bySubject(101).some(n=>n.id==='s101-2x02-regular-ar-verbs')));
  await page.evaluate(()=>start('s101-2x01-ser-estar','practice','s101-2x01-ser-estar-q1'));
  await page.locator('#answer').fill('estar');
  await page.locator('[data-action="submit"]').click();
  await page.waitForFunction(()=>session.stage==='feedback');
  assert.equal(await page.evaluate(()=>session.result),1);
  // Restore the clean fixture state before the existing learning-flow checks.
  await page.evaluate(()=>{state.attempts=[];state.reviews={};persist()});
  // Every new interactive model must render actual finite values at all supported slider positions.
  await page.evaluate((modes)=>{for(const mode of modes){const c=modelConfigs[mode];if(!c)throw Error('Missing model '+mode);const outputs=new Set();for(let x=c[2];x<=c[3]+1e-8;x+=c[4]){const html=modelMarkup(mode,Math.min(x,c[3]));if(!html.includes('<svg')||!html.includes('model-caption')||/NaN|Infinity|undefined/.test(html))throw Error('Invalid visualization '+mode);outputs.add(html)}if(outputs.size<2)throw Error('Static model '+mode);if(!DATA.nodes.some(n=>n.infinityVisual===mode))throw Error('Model not linked '+mode);}},["unitCircle","decayCurve","quadraticOpt","calibration","acousticWave","thinLens","gasLaw","flowArea","parallelR","energyDuration","headway","capacity","compoundGrowth","ageRatio","rasterPixels","sampling","alphaBlend","proportional","effectiveStress","bezier"]);
  assert.ok(await page.evaluate(()=>CAT.subjects.length>=200&&CAT.subjects.every(s=>s.nodeCount>0&&s.courses.some(c=>c.nodeIds.length))));
  assert.ok(await page.evaluate(()=>DATA.nodes.some(n=>n.subject>200)));
  await nav('analyse');
  const metrics=await page.evaluate(()=>Engine.auditMetrics(CAT,DATA).quality);
  const auditCard=page.locator('[data-audit-counted-tasks]');
  assert.equal(await auditCard.getAttribute('data-audit-counted-tasks'),String(metrics.countedTasks));
  assert.equal(await auditCard.getAttribute('data-audit-counted-topics'),String(metrics.countedTopics));
  assert.match(await auditCard.textContent(),/exakte Dubletten abgezogen/);
  assert.equal(await auditCard.locator('[role="progressbar"]').count(),Object.keys(await page.evaluate(()=>Engine.auditMetrics(CAT,DATA).targets)).length);
  assert.match(await auditCard.textContent(),/NOVA 10X/);
  assert.equal(await auditCard.locator('[role="progressbar"][aria-label="Wissensgebiete"]').getAttribute('aria-valuemax'),'205');
  assert.equal(await auditCard.locator('[role="progressbar"][aria-label="Selbstchecks"]').getAttribute('aria-valuemax'),'14820');
  await page.locator('[data-action="coverageDetail"]').click();
  assert.match(await page.locator('#app h1').textContent(),/Produktionsstand/);
  await nav('atlas');
  assert.ok(await page.locator('.atlas-tile').count()>0);
  await page.locator('.atlas-tile').first().click();
  assert.equal(await page.locator('.atlas-tile[aria-pressed="true"]').count(),1);
  assert.equal(await page.locator('.atlasbranches .branch').count(),1);
  await page.locator('[data-action="atlasTopic"][data-id=""]').click();
  assert.ok(await page.locator('.atlasbranches .branch').count()>1);
  await page.locator('#searchBtn').click();
  await page.locator('#globalSearch').fill('verschlußzeit');
  assert.ok(await page.locator('#commandResults [data-action="searchTask"]').count()>0);
  await page.locator('#closeSearch').click();
  await nav('entdecken');
  const koreanSubject=page.locator('[data-action="subject"][data-id="113"]');
  assert.equal(await koreanSubject.count(),1);
  assert.ok(await koreanSubject.locator('xpath=../..').locator('img.subject-cover').count());
  await koreanSubject.click();
  assert.match(await page.locator('#app h1').textContent(),/Koreanisch/);
  await nav('atlas');
  await page.locator('#atlasSelect').selectOption('113');
  assert.equal(await page.locator('.atlas-tile').count(),await page.evaluate(()=>subject(113).topics.length));
  assert.ok(await page.evaluate(()=>bySubject(113).some(n=>n.id==='s113-2x06-polite-endings')));
  await page.locator('.atlas-tile').first().click();
  assert.equal(await page.locator('.atlasbranches .branch').count(),1);
  await nav('play');
  assert.equal(await page.locator('[data-action="playLaunch"]').count(),9);
  await page.locator('[data-action="playLaunch"][data-id="mixed"]').click();
  await page.waitForFunction(()=>session&&session.mode==='play-mixed'&&session.stage==='question');
  const q=await page.evaluate(()=>getItem(node(session.tasks[session.index].node),session.tasks[session.index].item));
  if(q.type==='choice'){
   await page.locator('[data-action="choose"]').filter({hasText:q.answers[0]}).first().click();
  }else if(['multi','order','match','cloze'].includes(q.type)){await solveStructured(q)}else await page.locator('#answer').fill(q.answers[0]);
  await page.locator('[data-action="submit"]').click();
  await page.waitForFunction(()=>session.stage==='feedback');
  assert.equal(await page.evaluate(()=>session.result),1);
  assert.equal(await page.evaluate(()=>state.attempts.length),1);
  await page.locator('[data-action="next"]').click();
  for(let n=0;n<20&&await page.evaluate(()=>session.stage!=='done');n++){
   await page.locator('[data-action="skip"]').click();
  }
  assert.equal(await page.evaluate(()=>session.stage),'done');
  assert.match(await page.locator('#app h1').textContent(),/abgeschlossen/);
  await nav('play');
  await page.locator('[data-action="playLaunch"][data-id="lab"]').click();
  await page.locator('#playLabSlider').waitFor();
  await page.locator('#playLabSlider').evaluate(el=>{el.value='2';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))});
  await page.locator('[data-action="playReveal"]').click();
  assert.match(await page.locator('.play-lab .callout').textContent(),/y = 8/);
  await nav('heute');await page.locator('#customMinutes').fill('22');await page.locator('[data-action="customMinutes"]').click();
  assert.equal(await page.evaluate(()=>state.minutes),22);
  await page.locator('#adaptiveScope').selectOption('1');
  assert.equal(await page.locator('#adaptiveScope').inputValue(),'1');
  await page.locator('summary').filter({hasText:'Geplante Themen ansehen'}).click();
  await page.locator('[data-action="adaptiveStart"]').click();
  assert.equal(await page.evaluate(()=>session.mode),'adaptive');
  assert.ok(await page.evaluate(()=>session.tasks.length>0&&session.tasks.every(t=>node(t.node).subject===1)));
  assert.ok(await page.evaluate(()=>session.tasks.reduce((sum,t)=>sum+t.estimatedMinutes,0)<=22));
  await nav('settings');await page.locator('[data-action="playToggle"]').click();
  assert.equal(await page.locator('nav [data-id="play"]').count(),0);
  await page.reload({waitUntil:'load'});await page.locator('#app h1').waitFor();
  await page.waitForFunction(()=>state.playEnabled===false&&state.minutes===22);
  assert.equal(await page.evaluate(()=>state.attempts.length),1);
  await page.locator('[data-action="playToggle"]').click();
  await page.setViewportSize({width:390,height:844});await nav('play');
  assert.equal(await page.locator('[data-action="playAdventureStart"]').count(),5);
  await page.locator('[data-action="playAdventureStart"][data-id="paris"]').click();
  for(const answer of [0,1,0,0]){await page.locator('[data-action="playAdventureChoose"][data-id="'+answer+'"]').click();await page.locator('#adventureFeedback').waitFor();await page.locator('[data-action="playAdventureNext"]').click();}
  assert.match(await page.locator('#app').textContent(),/4 von 4 Entscheidungen richtig/);
  await page.locator('[data-action="playAdventureBack"]').click();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'Adventure navigation overflows');
  assert.equal(await page.locator('[data-action="playLaunch"]').count(),9);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'Mobile page overflows');
  await nav('heute');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'Mobile dashboard overflows');
  const beforeCards=await page.evaluate(()=>({attempts:state.attempts.length,reviews:JSON.stringify(state.reviews)}));
  await page.locator('[data-action="nav"][data-id="karten"]').click();
  await page.locator('#cardsSubject').selectOption('125');
  assert.ok(await page.evaluate(()=>bySubject(125).some(n=>n.id==='s125-10x02-addition')));
  await page.locator('[data-action="cardsStart"]').click();
  assert.equal(await page.locator('#flashAnswer').count(),0);
  await page.locator('[data-action="cardsReveal"]').click();await page.locator('#flashAnswer').waitFor();
  await page.locator('[data-action="cardsRate"][data-id="again"]').click();
  assert.equal(await page.locator('#flashAnswer').count(),0);
  await page.locator('[data-action="cardsReveal"]').click();await page.locator('[data-action="cardsRate"][data-id="good"]').click();
  assert.match(await page.locator('#app').textContent(),/1 von 2 als gewusst bewertet/);
  await page.waitForFunction(()=>Object.keys(state.flashcardReviews).length===2);
  assert.deepEqual(await page.evaluate(()=>({attempts:state.attempts.length,reviews:JSON.stringify(state.reviews)})),beforeCards);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'Flashcard page overflows');
  await page.reload({waitUntil:'load'});await page.locator('#app h1').waitFor();
  await page.waitForFunction(()=>Object.keys(state.flashcardReviews||{}).length===2);
  assert.equal(await page.evaluate(()=>Object.values(state.flashcardReviews).filter(r=>r.lastResult==='Again').length),1);
  await nav('heute');
  for(const type of ['multi','order','match','cloze']){
   const q=await page.evaluate(type=>{const n=nodes.find(n=>n.items.some(q=>q.type===type));const q=n.items.find(q=>q.type===type);start(n.id,'practice',q.id);return q},type);
   await solveStructured(q);await page.locator('[data-action="submit"]').click();await page.waitForFunction(()=>session.stage==='feedback');assert.equal(await page.evaluate(()=>session.result),1);
  }
  const prediction=await page.evaluate(()=>{const n=nodes.find(n=>n.infinityVisual&&ACTIVE_PREDICTIONS[n.infinityVisual]);if(!n)throw Error('Missing prediction model node');const c=ACTIVE_PREDICTIONS[n.infinityVisual];start(n.id,'learn');return {mode:n.infinityVisual,target:c.target,answer:c.answer}});
  const beforePrediction=await page.evaluate(()=>({attempts:state.attempts.length,reviews:JSON.stringify(state.reviews)}));
  await page.locator('#activePredictionAnswer').fill(String(prediction.answer));
  await page.locator('[data-action="activePredictionSubmit"]').click();
  assert.match(await page.locator('.active-prediction .feedback').textContent(),/Vorhersage stimmt/);
  assert.equal(Number(await page.locator('#infinityRange').inputValue()),prediction.target);
  assert.deepEqual(await page.evaluate(()=>({attempts:state.attempts.length,reviews:JSON.stringify(state.reviews)})),beforePrediction);
  await page.locator('[data-action="activePredictionReset"]').click();
  assert.equal(await page.locator('#activePredictionAnswer').inputValue(),'');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'Mobile prediction overflows');
  const before=await page.evaluate(()=>({attempts:state.attempts.length,reviews:JSON.stringify(state.reviews)}));
  await page.evaluate(()=>{const n=nodes.find(n=>n.id==='s68-evo05-cue');start(n.id,'learn')});
  await page.locator('#guideCheckAnswer').fill('Abrufhinweis');
  assert.equal(await page.locator('#guideCheckSolution').count(),0);
  await page.locator('[data-action="guideReveal"]').click();
  assert.match(await page.locator('#guideCheckSolution').textContent(),/Abrufhinweis/);
  await page.locator('[data-action="guideNext"]').click();
  await page.locator('[data-action="guidePrev"]').click();
  assert.equal(await page.locator('#guideCheckAnswer').inputValue(),'Abrufhinweis');
  assert.equal(await page.locator('#guideCheckSolution').count(),1);
  await page.locator('[data-action="guideReset"]').click();
  assert.equal(await page.locator('#guideCheckAnswer').inputValue(),'');
  assert.equal(await page.locator('#guideCheckSolution').count(),0);
  assert.deepEqual(await page.evaluate(()=>({attempts:state.attempts.length,reviews:JSON.stringify(state.reviews)})),before);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'Mobile selfcheck overflows');
  assert.deepEqual(errors,[]);
  const offlineContext=await browser.newContext();
  try{
   const offline=await offlineContext.newPage();
   await offline.goto(url,{waitUntil:'load'});
   await offline.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:30000});
   await offlineContext.setOffline(true);
   await offline.reload({waitUntil:'load'});
   await offline.locator('#app h1').waitFor({timeout:30000});
   assert.match(await offline.locator('#app h1').textContent(),/Wissen, das bleibt/);
   assert.equal(await offline.evaluate(()=>Engine.validate(CAT,DATA).length),0);
   await offline.locator('nav [data-id="entdecken"]').click();
   await offline.locator('#app h1').waitFor();
   assert.match(await offline.locator('#app h1').textContent(),/Entdecken/);
  }finally{await offlineContext.close()}
  console.log('Desktop/mobile NOVA browser smoke test passed');
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(err=>{console.error(err);process.exitCode=1});
