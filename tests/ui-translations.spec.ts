import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {createProfile,STORAGE_KEY} from '../app/src/domain/progress';
import {activities,questions,SHAHARIL_UNITS} from '../app/src/domain/content';
import type {Profile} from '../app/src/domain/types';

const complete = (language:'id'|'en'='id'):Profile=>({...createProfile(),curriculum:'shaharil',onboarded:true,translation:true,language,
 rewardedUnits:[1,2,3],completedActivities:SHAHARIL_UNITS.flatMap(u=>activities(u).map(a=>`u${u.id}:${a.id}`)),mastery:Object.fromEntries(SHAHARIL_UNITS.flatMap(u=>u.words.map(w=>[w.idKey,3]))),bestScores:{1:100,2:100,3:100}});
async function seed(page:Page,profile:Profile){await page.setViewportSize({width:390,height:844});await page.addInitScript(({key,profile})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(profile));},{key:STORAGE_KEY,profile});}

for(const language of ['id','en'] as const)test(`all shipped pages have translated visible Arabic UI (${language})`,async({page})=>{
 await seed(page,complete(language));const missing:string[]=[];page.on('console',m=>{if(m.text().includes('missing UI translation'))missing.push(m.text());});
 const routes=['/','/profile','/wardrobe','/summary','/review','/map','/demo/oman',...SHAHARIL_UNITS.flatMap(u=>[`/unit/${u.id}`,`/unit/${u.id}/words`,...['vocab-1','vocab-2','vocab-3','dialogue','reading','practice'].map(a=>`/unit/${u.id}/lesson/${a}`)])];
 for(const route of routes){await page.goto('/#'+route);const lesson = route.match(/^\/unit\/(\d+)\/lesson\/(.+)$/);
   if(lesson){const u=SHAHARIL_UNITS[Number(lesson[1])-1],a=activities(u).find(a=>a.id===lesson[2])!;await expect(page.locator('.question-body')).toHaveAttribute('data-question-id',questions(u,a,language,2)[0].id);}
   else {const cls=route==='/profile'?'.profile-screen':route==='/wardrobe'?'.wardrobe-screen':route==='/summary'?'.summary-screen':route==='/review'?'.review-screen':route==='/map'?'.globe-page':route==='/demo/oman'?'.demo-oman':route.endsWith('/words')?'.vocabulary-screen':route.startsWith('/unit/')?'.unit-screen':'.journey-screen';await expect(page.locator(cls)).toBeVisible();}
   await page.evaluate(()=>document.fonts.ready);
   for(const text of await page.locator('.ui-text:visible').all())await expect(text.locator(`> .translation[lang=${language}]`), route+': '+await text.textContent()).toBeAttached();
   const gaps=await page.evaluate(()=>{const gaps:string[]=[];const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const value=walker.currentNode.textContent?.trim()??'',el=walker.currentNode.parentElement;
    if(!/[\u0621-\u064a]/.test(value)||!el||!el.checkVisibility()||el.closest('svg,.ui-text,.translation,.answer-options,.word-bank,.word-answer,.word-picture,.logo-word,.correct-answer'))continue;
    if(el.closest('.arabic-cue')&&document.querySelector('.translation-toggle')?.hasAttribute('disabled'))continue;
    let translated=false;for(let node:Element|null=el,i=0;node&&i<3;i++,node=node.parentElement)if([...node.children].some(c=>c.classList.contains('translation'))){translated=true;break;}if(!translated)gaps.push(value);
   }return gaps;});expect(gaps,route).toEqual([]);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route).toBe(true);
 }
 expect(missing).toEqual([]);
});

test('toggle controls new labels and native options in both languages',async({page})=>{
 await seed(page,{...complete(),translation:false});await page.goto('/#/profile');await expect(page.locator('.profile-screen')).toBeVisible();await expect(page.locator('.ui-text .translation')).toHaveCount(0);
 await page.locator('.translation-toggle').click();await expect(page.locator('.profile-screen')).toContainText('Pengaturan');await expect(page.locator('#theme option[value=light]')).toContainText('Terang');
 await page.locator('#translation-language').selectOption('en');await expect(page.locator('#theme option[value=light]')).toContainText('Light');await expect(page.locator('.profile-screen')).toContainText('Settings');
 await page.locator('.translation-toggle').click();await expect(page.locator('.ui-text .translation')).toHaveCount(0);await expect(page.locator('#theme option[value=light]')).toHaveText('فَاتِحٌ');
});

for(const kind of ['quiz','meaning'] as const)test(`${kind}: UI translations do not reveal answer translations`,async({page})=>{
 const profile=complete(),unit=SHAHARIL_UNITS[0],activity=activities(unit).find(a=>a.id===(kind==='quiz'?'quiz':'vocab-1'))!;
 if(kind==='meaning'){const bank=questions(unit,activity,'id',2);profile.session={unitId:1,activityId:activity.id,questionVersion:2,cursor:10,answers:bank.slice(0,10).map(q=>({questionId:q.id,correct:true,skipped:false,hinted:false})),hintAt:null};}
 await seed(page,profile);await page.goto(`/#/unit/1/lesson/${activity.id}`);await expect(page.locator('.question-body')).toBeVisible();await expect(page.locator('.translation-toggle')).toBeDisabled();
 await expect(page.locator('.answer-options .translation,.question-cue .translation')).toHaveCount(0);await expect(page.getByTestId('check-answer')).toContainText('Periksa');await expect(page.locator('.question-title > .translation')).toBeVisible();
});

test('account confirmations and import errors have translations',async({page})=>{
 await seed(page,complete());await page.goto('/#/profile');await page.locator('.reset-button').click();await expect(page.locator('dialog[open] .dialog-header')).toContainText('Reset progres?');await page.getByRole('button',{name:/Pertahankan progres saya/}).click();
 await page.locator('input[type=file]').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{bad')});await expect(page.locator('[role=status]')).toContainText('Berkas tidak terbaca');
});
