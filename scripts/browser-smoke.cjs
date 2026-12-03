'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const verifyOrigin=require('./browser-origin.cjs');
const verifyIntelligence=require('./browser-intelligence.cjs');
const verifyFoundry=require('./browser-foundry.cjs');
const verifyDistrict=require('./browser-district.cjs');
const verifyAccessibility=require('./browser-accessibility.cjs');
const verifyKnowledgeOS=require('./browser-knowledge-os.cjs');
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
  browser=await chromium.launch({headless:true,executablePath:process.env.NOVA_TEST_CHROMIUM,args:['--enable-unsafe-swiftshader']});
  if(process.env.NOVA_INTELLIGENCE_LIVE_ENDPOINT){
   await verifyIntelligence.live(browser,url,process.env.NOVA_INTELLIGENCE_LIVE_ENDPOINT,process.env.NOVA_INTELLIGENCE_LIVE_SUBJECT||'1');
   return;
  }
  if(process.env.NOVA_TEST_INTELLIGENCE_ONLY==='1'){await verifyIntelligence(browser,url);return}
  if(process.env.NOVA_TEST_ORIGIN_ONLY==='1'){await verifyOrigin(browser,url);return}
  if(process.env.NOVA_TEST_FOUNDRY_ONLY==='1'){await verifyFoundry(browser,url);return}
  if(process.env.NOVA_TEST_DISTRICT_ONLY==='1'){await verifyDistrict(browser,url);return}
  if(process.env.NOVA_TEST_KNOWLEDGE_ONLY==='1'){await verifyKnowledgeOS(browser,url);await verifyAccessibility(browser,url);return}
  const page=await browser.newPage({viewport:{width:1280,height:850}}),errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('dialog',d=>d.accept());
  await page.goto(url,{waitUntil:'load'});
  await page.locator('#app h1').waitFor({timeout:30000});
  assert.equal(await page.evaluate(()=>Engine.validate(CAT,DATA).length),0);
  assert.match(await page.locator('#app h1').textContent(),/Wissen, das bleibt/);
  assert.equal(await page.locator('#nav button').count(),6);
  const nav=async id=>{
   const parent={training:'lernen',play:'lernen',atlas:'entdecken',analyse:'profil',settings:'profil'}[id];
   await page.locator('nav button[data-id="'+(parent||id)+'"]').click();
   if(parent)await page.locator('.section-tools [data-id="'+id+'"]').click();
   await page.locator('#app h1').waitFor();
  };
  const solveStructured=async q=>{
   const fields=page.locator('[data-structured]');
   if(q.type==='estimate'){await fields.nth(0).fill(String(q.target-1));await fields.nth(1).fill(String(q.target+1))}
   else if(q.type==='multi'){for(const i of q.solution)await fields.nth(i).check()}
   else if(q.type==='cloze'){for(let i=0;i<q.blanks.length;i++)await fields.nth(i).fill(q.blanks[i][0])}
   else if(q.type==='order'){for(const i of q.solution)await page.locator('[data-action="activeOrder"][data-id="'+i+'"]').click()}
   else if(q.type==='match'){for(let i=0;i<q.solution.length;i++){await page.locator('[data-action="activeMatchLeft"][data-id="'+i+'"]').click();await page.locator('[data-action="activeMatchRight"][data-id="'+q.solution[i]+'"]').click()}}
   else throw Error('Unsupported structured type '+q.type);
  };
  await page.evaluate(()=>start('s166-2x04-critical-path'));
  await page.locator('[data-diagram="critical-path"] svg[role="img"]').waitFor();
  assert.ok(await page.locator('[data-diagram="critical-path"] svg').getAttribute('aria-label'));
  await page.locator('[data-action="bookToggle"]').click();
  await page.locator('[data-diagram="critical-path"]').waitFor();
  await page.setViewportSize({width:390,height:844});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'Static diagram mobile overflow');
  for(const d of require('../app/static-visuals.js').NOVA_STATIC_DIAGRAMS){
    await page.evaluate(id=>start(id),d.node);
    const diagram=page.locator('[data-diagram="'+d.id+'"] svg[role="img"]');await diagram.waitFor();
    assert.equal(await diagram.getAttribute('aria-label'),d.alt);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'Diagram overflow: '+d.id);
  }
  await page.setViewportSize({width:1280,height:850});
  await nav('training');
  await page.locator('#assessmentSubject').selectOption('11');
  await page.locator('[data-action="assessmentOpen"][data-id="case-budget"]').click();
  assert.match(await page.locator('#app h1').textContent(),/Klassenfahrt/);
  const assessmentBefore=await page.evaluate(()=>JSON.stringify([state.attempts,state.reviews]));
  await page.locator('#assessmentAnswer').fill('432');await page.locator('[data-action="assessmentSubmit"]').click();
  await page.locator('#assessmentAnswer').fill('1,75');await page.locator('[data-action="assessmentSubmit"]').click();
  assert.match(await page.locator('#assessmentScore').textContent(),/2 \/ 2 richtig/);
  assert.equal(await page.evaluate(()=>state.assessmentResults['case-budget'].score),2);
  assert.equal(await page.evaluate(()=>JSON.stringify([state.attempts,state.reviews])),assessmentBefore);
  await page.locator('[data-action="assessmentExit"]').first().click();
  await page.locator('[data-action="assessmentKind"][data-id="knowledge"]').click();
  await page.locator('#assessmentSubject').selectOption('12');
  await page.locator('[data-action="assessmentOpen"][data-id="test-tariff"]').click();
  await page.locator('#assessmentAnswer').fill('5');await page.locator('[data-action="assessmentSubmit"]').click();
  await page.locator('[data-action="assessmentPick"]').filter({hasText:'7x−12'}).click();await page.locator('[data-action="assessmentSubmit"]').click();
  await page.locator('[data-action="assessmentSkip"]').click();
  assert.match(await page.locator('#assessmentScore').textContent(),/2 \/ 3 richtig/);
  assert.equal(await page.evaluate(()=>state.assessmentResults['test-tariff'].skipped),1);
  await page.reload({waitUntil:'load'});await page.locator('#app h1').waitFor();
  await page.waitForFunction(()=>state.assessmentResults?.['test-tariff']?.score===2);
  assert.equal(await page.evaluate(()=>Engine.validBackup(state)),true);
  await nav('training');
  await page.locator('[data-action="assessmentKind"][data-id="final"]').click();
  const finalExam=await page.evaluate(()=>assessmentCatalog().find(a=>a.kind==='final'));
  assert.ok(finalExam&&finalExam.questions.length>=6);
  await page.locator('#assessmentSubject').selectOption(String(finalExam.subject));
  await page.locator('[data-action="assessmentOpen"][data-id="'+finalExam.id+'"]').click();
  assert.match(await page.locator('#app').textContent(),/KURSPRÜFUNG/);
  for(const q of finalExam.questions){
   if(q.type==='number')await page.locator('#assessmentAnswer').fill(q.answers[0]);
   else await page.locator('[data-action="assessmentPick"][data-id="'+q.options.indexOf(q.answers[0])+'"]').click();
   await page.locator('[data-action="assessmentSubmit"]').click();
  }
  assert.match(await page.locator('#app').textContent(),/Ergebnis nach Lernmodul/);
  assert.equal(await page.evaluate(id=>state.assessmentResults[id].score,finalExam.id),finalExam.questions.length);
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
  await page.locator('#globalSearch').fill('verschluszeit');
  assert.ok(await page.locator('#commandResults [data-action="searchTask"]').count()>0);
  assert.match(await page.locator('#commandResults').textContent(),/Ähnliche Suchbegriffe/);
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
  }else if(['multi','order','match','cloze','estimate'].includes(q.type)){await solveStructured(q)}else await page.locator('#answer').fill(q.answers[0]);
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
  await nav('lernen');assert.equal(await page.locator('.section-tools [data-id="play"]').count(),0);await nav('settings');
  await page.reload({waitUntil:'load'});await page.locator('#app h1').waitFor();
  await page.waitForFunction(()=>state.playEnabled===false&&state.minutes===22);
  assert.equal(await page.evaluate(()=>state.attempts.length),1);
  await page.locator('[data-action="playToggle"]').click();
  await page.setViewportSize({width:390,height:844});await nav('play');
  const expectedAdventures=require('../app/play.js').LEARNING_ADVENTURES.map(a=>a.id).sort();
  const actualAdventures=await page.locator('[data-action="playAdventureStart"]').evaluateAll(buttons=>buttons.map(b=>b.dataset.id).sort());
  assert.deepEqual(actualAdventures,expectedAdventures,'All authored adventures must be individually reachable');
  for(const id of ['map-library','sound-studio','debug-library','policy-workshop','fraction-kitchen'])assert.ok(actualAdventures.includes(id),'Missing new adventure '+id);
  await page.locator('[data-action="playAdventureStart"][data-id="paris"]').click();
  const beforeAdventure=await page.evaluate(()=>({attempts:state.attempts.length,reviews:JSON.stringify(state.reviews)}));
  await page.locator('[data-action="playAdventureChoose"][data-id="0"]').click();
  await page.locator('#adventureFeedback').waitFor();
  await page.waitForFunction(async()=>{if(!db)return false;return await new Promise(resolve=>{const q=db.transaction('user').objectStore('user').get('profile');q.onsuccess=()=>resolve(q.result?.adventureRuns?.paris?.picked===0);q.onerror=()=>resolve(false)})});
  await page.reload({waitUntil:'load'});await page.locator('[data-action="playAdventureResume"][data-id="paris"]').waitFor();
  await page.locator('[data-action="playAdventureResume"][data-id="paris"]').click();
  await page.locator('#adventureFeedback').waitFor();
  await page.locator('[data-action="playAdventureNext"]').click();
  for(const answer of [1,0,0]){await page.locator('[data-action="playAdventureChoose"][data-id="'+answer+'"]').click();await page.locator('#adventureFeedback').waitFor();await page.locator('[data-action="playAdventureNext"]').click();}
  assert.deepEqual(await page.evaluate(()=>({attempts:state.attempts.length,reviews:JSON.stringify(state.reviews)})),beforeAdventure);
  assert.match(await page.locator('#app').textContent(),/4 von 4 Entscheidungen richtig/);
  await page.locator('[data-action="playAdventureBack"]').click();
  await page.locator('[data-action="playAdventureStart"][data-id="chart-detective"]').click();
  await page.locator('[data-action="playAdventureChoose"][data-id="0"]').click();
  await page.locator('[data-action="playAdventureBack"]').click();
  assert.equal(await page.locator('[data-action="playAdventureResume"]').count(),2);
  await page.locator('[data-action="playAdventureResume"][data-id="paris"]').click();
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
  await page.locator('#cardsCount').selectOption('5');
  const expectedCards=await page.evaluate(()=>Math.min(5,bySubject(125).reduce((sum,n)=>sum+(n.flashcards||[]).length,0)));
  assert.ok(expectedCards>=2,'Trigonometrie test requires at least two cards');
  await page.locator('[data-action="cardsStart"]').click();
  assert.equal(await page.evaluate(()=>flashRun.entries.length),expectedCards);
  assert.ok(await page.evaluate(()=>flashRun.entries.every(e=>e.node.subject===125)));
  for(let i=0;i<expectedCards;i++){
   assert.equal(await page.locator('#flashAnswer').count(),0);
   await page.locator('[data-action="cardsReveal"]').click();await page.locator('#flashAnswer').waitFor();
   await page.locator('[data-action="cardsRate"][data-id="'+(i===0?'again':'good')+'"]').click();
  }
  assert.ok((await page.locator('#app').textContent()).includes((expectedCards-1)+' von '+expectedCards+' als gewusst bewertet'));
  await page.waitForFunction(count=>Object.keys(state.flashcardReviews).length===count,expectedCards);
  assert.deepEqual(await page.evaluate(()=>({attempts:state.attempts.length,reviews:JSON.stringify(state.reviews)})),beforeCards);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'Flashcard page overflows');
  await page.reload({waitUntil:'load'});await page.locator('#app h1').waitFor();
  await page.waitForFunction(count=>Object.keys(state.flashcardReviews||{}).length===count,expectedCards);
  assert.equal(await page.evaluate(()=>Object.values(state.flashcardReviews).filter(r=>r.lastResult==='Again').length),1);
  assert.equal(await page.evaluate(()=>Object.values(state.flashcardReviews).filter(r=>r.lastResult==='Good').length),expectedCards-1);
  await nav('heute');
  await page.locator('[data-action="nav"][data-id="karten"]').click();
  await page.locator('#cardsKind').selectOption('vocabulary');
  await page.locator('#cardsSubject').selectOption('101');
  await page.locator('#cardsCount').selectOption('5');
  assert.match(await page.locator('.flash-config').textContent(),/30 fällige oder neue Karten/);
  await page.locator('[data-action="cardsStart"]').click();
  assert.equal(await page.evaluate(()=>flashRun.entries.length),5);
  assert.ok(await page.evaluate(()=>flashRun.entries.every(e=>e.node.subject===101&&e.card.vocabulary)));
  assert.match(await page.locator('.flash-face h2').textContent(),/cidade/);
  await page.locator('[data-action="cardsReveal"]').click();
  assert.match(await page.locator('#flashAnswer').textContent(),/Stadt/);
  await page.locator('[data-action="cardsRate"][data-id="good"]').click();
  assert.equal(await page.evaluate(()=>state.flashcardReviews['s101-vocab10-cidade-v01'].lastResult),'Good');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'Vocabulary deck overflows');
  assert.ok(await page.evaluate(()=>{const v=E.vocabularyMetrics(CAT,DATA);return v.count>=360&&v.invalid===0;}),'Vocabulary audit must retain the original 360 entries and reject invalid metadata');
  assert.ok(await page.evaluate(()=>{const v=E.vocabularyMetrics(CAT,DATA);return ['Swahili','Hebräisch','Vietnamesisch','Persisch'].every(language=>(v.byLanguage[language]||0)>=8);}),'New language vocabulary must be reachable in the live audit');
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
  // The six primary sections remain available on a narrow phone.
  await page.setViewportSize({width:320,height:800});
  assert.equal(await page.locator('#nav button').count(),6);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'320px navigation overflow');
  await nav('entdecken');
  await page.locator('#search').fill('Kartografie');
  await page.locator('#results [data-action="subject"][data-id="62"]').click();
  await page.locator('[data-action="diagnostic"]').click();
  assert.equal(await page.evaluate(()=>session.diagnostic.subject),62);
  for(let n=0;n<3;n++)await page.locator('[data-action="skip"]').click();
  assert.match(await page.locator('#app h1').textContent(),/Dein Einstieg in Kartografie/);
  assert.match(await page.locator('#app').textContent(),/0 Aufgaben bewertet · 3 übersprungen/);

  await nav('play');
  await page.locator('[data-action="fieldMission"]').click();
  const fieldChoice='Nous comptons les oiseaux depuis avril.';
  await page.getByRole('button',{name:fieldChoice,exact:true}).click();
  await page.locator('[data-action="submit"]').click();
  await page.locator('[data-action="next"]').click();
  await page.locator('#answer').fill('60');
  // A refresh immediately after input must preserve the open mission and answer.
  await page.reload({waitUntil:'load'});
  await nav('heute');
  await page.locator('[data-action="resume"]').click();
  assert.equal(await page.locator('#answer').inputValue(),'60');
  await page.locator('[data-action="submit"]').click();
  await page.locator('[data-action="next"]').click();
  await page.locator('#answer').fill('430');
  await page.locator('[data-action="submit"]').click();
  await page.locator('[data-action="next"]').click();
  await page.locator('#answer').fill('Reihen beschriften und eine Datentabelle anbieten.');
  await page.locator('[data-action="submit"]').click();
  await page.locator('[data-action="next"]').click();
  assert.match(await page.locator('#app h1').textContent(),/Feldbuch abgeschlossen/);
  assert.match(await page.locator('#app').textContent(),/3 von 3 automatisch bewertbaren Stationen/);
  assert.ok(await page.evaluate(()=>state.reviews['s109-feldbuch-quadrat-q2']?.memory==='fsrs6-v1'));

  await nav('wissen');
  await page.locator('#materialForm summary').click();
  await page.locator('#materialSource').fill('Meine Testkarten');
  await page.locator('#materialText').fill('Dein Wort\tDie Antwort\nDein Wort\tDie Antwort\nZweite Frage\tZweite Antwort');
  await page.locator('[data-action="materialPreview"]').click();
  assert.match(await page.locator('#materialPreview').textContent(),/2 neue Karten · 1 Dubletten/);
  await page.locator('[data-action="materialConfirm"]').click();
  await page.locator('[data-action="materialLearn"]').click();
  await page.locator('[data-action="cardsReveal"]').click();
  assert.match(await page.locator('#flashAnswer').textContent(),/Die Antwort/);
  await page.locator('[data-action="cardsRate"][data-id="good"]').click();
  const privateData=await page.evaluate(()=>({decks:state.privateDecks,reviews:state.flashcardReviews}));
  const exportPage=await browser.newPage({acceptDownloads:true});
  try {
   await nav('profil');
   const [backup]=await Promise.all([page.waitForEvent('download'),page.locator('[data-action="export"]').click()]);
   await exportPage.goto(url+'#profil',{waitUntil:'load'});
   await exportPage.locator('#backup').setInputFiles(await backup.path());
   await exportPage.locator('[data-action="confirmImport"]').click();
   await exportPage.reload({waitUntil:'load'});
   await exportPage.waitForFunction(()=>state.privateDecks?.length===1 && !!db);
   assert.deepEqual(await exportPage.evaluate(()=>({decks:state.privateDecks,reviews:state.flashcardReviews})),privateData);
  } finally {await exportPage.close()}
  await nav('settings');
  await page.locator('[data-action="toggleDailyDiscovery"]').click();
  await nav('heute');
  const daily=page.getByRole('heading',{name:'Entdeckung des Tages'}).locator('..');
  const dailyLink=await daily.locator('[data-action="start"]').getAttribute('data-id');
  await page.reload({waitUntil:'load'});
  assert.equal(await daily.locator('[data-action="start"]').getAttribute('data-id'),dailyLink);

  await nav('training');
  await page.locator('#trainSubject').selectOption('11');
  await page.locator('#trainType').selectOption('estimate');
  await page.locator('[data-action="train"][data-id="subject"]').click();
  const estimate=await page.evaluate(()=>getItem(node(session.tasks[0].node),session.tasks[0].item));
  const bounds=page.locator('[data-structured="estimate"]');
  await bounds.first().fill('500');
  await bounds.last().fill('1');
  await page.locator('[data-action="submit"]').click();
  assert.match(await page.locator('#notice').textContent(),/Untergrenze muss kleiner/);
  await bounds.first().fill(String(estimate.target-1));
  await bounds.last().fill(String(estimate.target+1));
  await page.locator('[data-action="submit"]').click();
  assert.match(await page.locator('#app').textContent(),/Dein Bereich umfasst den tatsächlichen Wert/);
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
  await verifyKnowledgeOS(browser,url);
  await verifyAccessibility(browser,url);
  await verifyDistrict(browser,url);
  await verifyFoundry(browser,url);
  await verifyOrigin(browser,url);
  await verifyIntelligence(browser,url);
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(err=>{console.error(err);process.exitCode=1});
