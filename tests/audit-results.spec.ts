import { test, expect } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';
import { activities, questions, SHAHARIL_UNITS } from '../app/src/domain/content';
for(const [correct,title] of [[0,'Mari ulangi bersama'],[15,'Terus berlatih'],[24,'Latihanmu bagus!']] as const){
  test(`practice reports ${correct}/30 graded answers without counting study cards`,async({page})=>{
    const unit=SHAHARIL_UNITS[0], activity=activities(unit)[0],bank=questions(unit,activity,'id',2);let n=0;
    const answers=bank.map(q=>({questionId:q.id,correct:q.kind==='study'||n++<correct,skipped:false,hinted:false}));
    const profile={...createProfile(),onboarded:true,curriculum:'shaharil',translation:true,session:{unitId:1,activityId:activity.id,questionVersion:2,cursor:bank.length,answers,hintAt:null}};
    await page.setViewportSize({width:375,height:667});
    await page.addInitScript(({key,p})=>localStorage.setItem(key,JSON.stringify(p)),{key:STORAGE_KEY,p:profile});
    await page.goto(`/#/unit/1/lesson/${activity.id}`);
    await expect(page.locator('h1')).toContainText(title);
    await expect(page.getByTestId('result-accuracy')).toContainText(`${correct} dari 30 jawaban benar`);
    await page.screenshot({path:`/tmp/midad-audit-score-${correct}.png`});
  });
}
test('wardrobe lock conditions carry readable units',async({page})=>{
 await page.setViewportSize({width:375,height:667});
 await page.addInitScript(({key,p})=>localStorage.setItem(key,JSON.stringify(p)),{key:STORAGE_KEY,p:{...createProfile(),onboarded:true,translation:true}});
 await page.goto('/#/wardrobe');
 await expect(page.locator('.animal-lock').filter({hasText:'الْوَحْدَةُ'})).toContainText('2');
 for(const label of await page.locator('.animal-lock').all()) expect(await label.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(12);
 await page.screenshot({path:'/tmp/midad-audit-wardrobe.png'});
});
test('the second pair of speakers has a new conversation label',async({page})=>{
 await page.goto('/?demo=seed&reset=1&baris=7');
 await expect(page.locator('.dialogue-scene')).toContainText('Percakapan 2');
});
