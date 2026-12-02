'use strict';

const assert=require('node:assert/strict');

async function textContrast(locator){
 return locator.evaluate(element=>{
  const channels=color=>(color.match(/[\d.]+/g)||[]).map(Number);
  const luminance=([red,green,blue])=>[red,green,blue].reduce((sum,value,index)=>{
   const channel=value/255;
   return sum+(channel<=.04045?channel/12.92:Math.pow((channel+.055)/1.055,2.4))*[.2126,.7152,.0722][index];
  },0);
  const foreground=luminance(channels(getComputedStyle(element).color));
  let background=0;
  for(let parent=element;parent;parent=parent.parentElement){
   const rgba=channels(getComputedStyle(parent).backgroundColor);
   if(rgba[3]===0)continue;
   background=luminance(rgba);
   break;
  }
  return (Math.max(foreground,background)+.05)/(Math.min(foreground,background)+.05);
 });
}

module.exports=async function verifyAccessibility(browser,url){
 const mobile=await browser.newContext({viewport:{width:320,height:780},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const desktop=await browser.newContext({viewport:{width:1280,height:850},reducedMotion:'no-preference'});
 const page=await mobile.newPage();
 const action=(name,id)=>page.locator(`[data-action="${name}"]${id?`[data-id="${id}"]`:''}`);
 const keyboard=async target=>{await target.focus();await page.keyboard.press('Enter')};
 const focus=async(target,message)=>assert.equal(await target.evaluate(el=>document.activeElement===el),true,message);
 const heading=name=>page.getByRole('heading',{level:1,name,exact:true});
 const fits=async label=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),label);
 try{
  await page.goto(url,{waitUntil:'load'});
  const main=page.getByRole('main');
  const nav=page.getByRole('navigation',{name:'Hauptnavigation'});
  await heading('Wissen, das bleibt.').waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'),'de');
  const names=['Heute','Entdecken','Lernen','Wiederholen','Wissen','Profil'];
  assert.equal(await nav.getByRole('button').count(),names.length);
  for(const name of names)assert.equal(await nav.getByRole('button',{name,exact:true}).count(),1);
  assert.equal(await nav.getByRole('button',{name:'Heute',exact:true}).getAttribute('aria-current'),'page');
  assert.equal(await nav.locator('[aria-current="page"]').count(),1);
  for(const entry of await nav.getByRole('button').all()){
   const box=await entry.boundingBox();
   assert.ok(box.width>=44&&box.height>=44,'Mobile navigation target is at least 44 CSS px');
  }

  await page.keyboard.press('Tab');
  const skip=page.getByRole('link',{name:'Zum Lerninhalt'});
  await focus(skip,'First Tab reveals the skip link');
  assert.ok((await skip.boundingBox()).y>=0,'Focused skip link is visible');
  assert.equal(await skip.evaluate(el=>getComputedStyle(el).outlineStyle),'solid');
  await page.keyboard.press('Enter');
  await focus(main,'Skip link focuses the main landmark');
  await page.keyboard.press('Tab');
  const search=page.getByRole('button',{name:/Suche/}).first();
  await focus(search,'Tab continues inside main');
  await page.keyboard.press('Enter');
  const dialog=page.getByRole('dialog',{name:'Globale Suche'});
  await dialog.waitFor();
  assert.match(await dialog.ariaSnapshot(),/searchbox ".+"/);
  await focus(dialog.getByRole('searchbox'),'Search starts on a named input');
  await page.keyboard.press('Escape');
  assert.equal(await dialog.count(),0);
  await focus(search,'Escape returns focus to the search opener');
  assert.equal(await search.evaluate(el=>getComputedStyle(el).transitionDuration),'0s','Reduced motion follows the operating system');

  await keyboard(nav.getByRole('button',{name:'Entdecken',exact:true}));
  await heading('Entdecken').waitFor();
  await focus(heading('Entdecken'),'Main navigation places focus on the new heading');
  assert.equal(await nav.getByRole('button',{name:'Entdecken',exact:true}).getAttribute('aria-current'),'page');
  await page.getByRole('button',{name:'Lernziel oder Lernreise wählen'}).tap();
  await heading('Dein Lernpfad').waitFor();
  await focus(heading('Dein Lernpfad'),'GENESIS entry places focus on the new heading');
  await keyboard(skip);
  await focus(main,'Skip works on a secondary route');
  assert.equal(new URL(page.url()).hash,'#lernreise','Skip preserves the current route');

  const form=page.locator('#kos-goal-form');
  const formTree=await form.ariaSnapshot();
  assert.match(formTree,/combobox "Zielvorlage"/);
  assert.match(formTree,/textbox "Oder eigenes Ziel"/);
  assert.match(formTree,/combobox "Lernpfad"/);
  assert.match(formTree,/spinbutton "Zeit pro Einheit in Minuten"/);
  await form.getByRole('combobox',{name:'Zielvorlage'}).selectOption('wirtschaft');
  await keyboard(form.getByRole('button',{name:'Lernpfad zusammenstellen'}));
  assert.equal(await page.evaluate(()=>document.activeElement.matches('#app h1, #app h2, #app h3, #app [data-action="kos-step"]')),true,'GENESIS announces the generated route by focusing a heading or first activity');
  await fits('GENESIS fits at 320 CSS px');

  await keyboard(action('kos-journey','wirtschaft-im-alltag'));
  await keyboard(action('kos-step','economy-diagnosis'));
  await page.locator('#answer').fill('100');
  await keyboard(action('submit'));
  await focus(page.locator('.learn .feedback'),'Atlas focuses the answer feedback');
  await keyboard(action('kos-debug'));
  const prompt=page.getByRole('combobox',{name:/Welcher Betrag ist jetzt der Grundwert/});
  await prompt.waitFor();
  const hints=page.getByRole('button',{name:'Hinweis',exact:true});
  await keyboard(hints);
  const shownHint=page.getByText('Welcher Preis gilt direkt vor der Erhöhung?',{exact:true});
  await shownHint.waitFor();
  await focus(shownHint,'DEBUGGER focuses the newly disclosed hint');
  await prompt.selectOption({label:'50 €'});
  await keyboard(action('kos-debug-check'));
  const feedback=page.locator('#app').getByRole('status');
  await feedback.waitFor();
  assert.match(await feedback.textContent(),/neue Bezugsgröße/);
  await focus(feedback,'DEBUGGER focuses reviewed answer feedback');
  await keyboard(action('kos-debug-next'));
  await focus(page.getByRole('textbox',{name:/Der Grundwert ist ausdrücklich 70/}),'DEBUGGER focuses the next named answer field');
  await fits('DEBUGGER fits at 320 CSS px');

  await keyboard(nav.getByRole('button',{name:'Entdecken',exact:true}));
  await page.getByRole('button',{name:'Werkstätten erkunden'}).tap();
  await keyboard(action('forge-start','forge-market-demand'));
  const workshop=heading('Mehr Wohnungen werden gesucht');
  await workshop.waitFor();
  await focus(workshop,'FORGE starts with focus on its heading');
  const relation=page.getByRole('group',{name:'Beziehungen'});
  const from=relation.getByRole('combobox',{name:'Von',exact:true});
  assert.match(await relation.ariaSnapshot(),/combobox "Beziehung"/);
  await from.selectOption('incoming');
  await relation.getByRole('combobox',{name:'Beziehung',exact:true}).selectOption('increases');
  await relation.getByRole('combobox',{name:'Nach',exact:true}).selectOption('demand');
  await keyboard(relation.getByRole('button',{name:'Verbinden'}));
  await focus(from,'FORGE returns focus to the relation editor after adding a connection');
  await keyboard(action('forge-check'));
  await focus(page.locator('#forge-result'),'FORGE announces its preliminary assessment');
  await fits('FORGE fits at 320 CSS px');

  await keyboard(nav.getByRole('button',{name:'Entdecken',exact:true}));
  await page.getByRole('button',{name:'Simulationen erkunden'}).tap();
  await keyboard(action('reality-start','city-housing-supply'));
  const simulation=heading('Wohnen im Nordviertel');
  await simulation.waitFor();
  await focus(simulation,'REALITY starts with focus on its heading');
  assert.equal(await page.getByRole('region',{name:'Modellzustand'}).count(),1);
  await keyboard(action('reality-choose','convert'));
  await focus(page.getByRole('heading',{name:'Deine nächste Entscheidung'}),'REALITY puts focus on the next decision');
  assert.match(await page.getByRole('region',{name:'Rückmeldung'}).textContent(),/Angebot steigt/);
  await keyboard(action('reality-choose','up'));
  await focus(page.getByRole('heading',{name:'Auswertung'}),'REALITY puts focus on the conclusion');
  assert.equal(await page.getByRole('textbox',{name:/Warum können Wohnungsbau und Zuzug/}).count(),1);
  await fits('REALITY fits at 320 CSS px');

  await page.goto(url+'#transfer',{waitUntil:'load'});
  await heading('Transferaufgaben').waitFor();
  assert.equal(await page.getByRole('heading',{level:2,name:'Wissen erneut anwenden'}).count(),1);
  await fits('ECHO fits at 320 CSS px');

  const wide=await desktop.newPage();
  await wide.goto(url+'#settings',{waitUntil:'load'});
  const toggle=wide.getByRole('button',{name:'Animationen reduzieren: Aus'});
  await toggle.waitFor();
  assert.ok(await toggle.evaluate(el=>getComputedStyle(el).transitionDuration.split(',').some(value=>parseFloat(value)>0)),'Transitions are enabled by default');
  await toggle.press('Enter');
  const selected=wide.getByRole('button',{name:'Animationen reduzieren: An'});
  await focus(selected,'Focus stays in settings after changing the motion preference');
  assert.equal(await selected.evaluate(el=>getComputedStyle(el).transitionDuration),'0s','In-app setting disables motion');
  await wide.reload({waitUntil:'load'});
  await selected.waitFor();
  assert.equal(await wide.locator('html').getAttribute('data-motion'),'reduced');

  for(const name of ['Dunkel','Hell']){
   await wide.getByRole('button',{name,exact:true}).click();
   const primary=wide.getByRole('button',{name,exact:true});
   const navigation=wide.getByRole('navigation',{name:'Hauptnavigation'});
   assert.ok(await textContrast(primary)>=4.5,name+' primary action text contrast');
   assert.ok(await textContrast(navigation.getByRole('button',{name:'Profil',exact:true}))>=4.5,name+' current navigation text contrast');
   assert.ok(await textContrast(navigation.getByRole('button',{name:'Wissen',exact:true}))>=4.5,name+' inactive navigation text contrast');
  }

  console.log('NOVA keyboard focus, accessible roles and labels, 320px touch reflow and reduced motion passed');
 }finally{
  await mobile.close();
  await desktop.close();
 }
};
