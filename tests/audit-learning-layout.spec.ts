import { expect, test } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';
import { activities, questions, SHAHARIL_UNITS } from '../app/src/domain/content';

test('reading on a laptop has a wide column and one content scroll area', async ({page}) => {
  await page.setViewportSize({width:1410,height:767});
  await page.goto('/?demo=seed&reset=1&aktivitas=reading');
  await expect(page.locator('.reading-passage')).toBeVisible();
  await page.locator('.translation-toggle').click();
  await page.locator('.translation-toggle').click();
  const size=await page.locator('.lesson-screen').boundingBox();
  expect(size!.width).toBeGreaterThanOrEqual(700);
  expect(await page.locator('.reading-passage').evaluate(el=>getComputedStyle(el).overflowY)).toBe('visible');
  await expect(page.getByTestId('check-answer')).toBeInViewport();
  await page.screenshot({path:'/tmp/midad-audit-reading-laptop.png'});
});

test('primary journey action is visible on a short phone',async({page})=>{
  await page.setViewportSize({width:375,height:667});
  await page.addInitScript(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key:STORAGE_KEY,value:{...createProfile(),onboarded:true,curriculum:'shaharil',translation:true}});
  await page.goto('/');
  await expect(page.getByTestId('station-map')).toBeVisible();
  await expect(page.locator('.journey-action-dock .station-go')).toBeInViewport({ratio:1});
  await page.screenshot({path:'/tmp/midad-audit-journey-phone.png'});
});

test('completed practice actions fit on a short phone',async({page})=>{
  const unit=SHAHARIL_UNITS[0],activity=activities(unit)[0],bank=questions(unit,activity,'id',2);
  const profile={...createProfile(),onboarded:true,curriculum:'shaharil',translation:true,session:{unitId:1,activityId:activity.id,questionVersion:2,cursor:bank.length,answers:bank.map(q=>({questionId:q.id,correct:true,skipped:false,hinted:false})),hintAt:null}};
  await page.setViewportSize({width:375,height:667});
  await page.addInitScript(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key:STORAGE_KEY,value:profile});
  await page.goto(`/#/unit/1/lesson/${activity.id}`);
  await expect(page.locator('.result-screen')).toBeVisible();
  await expect(page.locator('.result-actions .md-btn').first()).toBeInViewport({ratio:1});
  await expect(page.locator('.result-actions .md-btn').last()).toBeInViewport({ratio:1});
  await page.screenshot({path:'/tmp/midad-audit-result-phone.png'});
});
