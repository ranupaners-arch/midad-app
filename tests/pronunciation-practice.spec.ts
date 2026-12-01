import {test,expect} from '@playwright/test';
import {activities,SHAHARIL_UNITS,questions} from '../app/src/domain/content';
import {createProfile,STORAGE_KEY} from '../app/src/domain/progress';

async function open(page: import('@playwright/test').Page,activityId:string,supported=true){
 const unit=SHAHARIL_UNITS[0], all=activities(unit),a=all.find(a=>a.id===activityId)!;
 await page.addInitScript(({key,p,supported})=>{
  localStorage.setItem(key,JSON.stringify(p));
  class Speech {onresult:any;onend:any;onerror:any;start(){(window as any).__speech=this;}stop(){this.onresult?.({results:[[{transcript:(window as any).__transcript}]]});this.onend?.();}abort(){this.onend?.();}}
  Object.defineProperty(window,'SpeechRecognition',{value:supported?Speech:undefined,configurable:true});
  if(!supported)Object.defineProperty(window,'webkitSpeechRecognition',{value:undefined,configurable:true});
 },{key:STORAGE_KEY,supported,p:{...createProfile(),curriculum:'shaharil',onboarded:true,translation:true,completedActivities:all.slice(0,all.indexOf(a)).map(a=>`u1:${a.id}`)}});
 await page.setViewportSize({width:390,height:780});
 await page.goto(`/#/unit/1/lesson/${activityId}`);await expect(page.locator('.question-body')).toBeVisible();
}
for(const id of ['vocab-1','vocab-2','vocab-3'])test(`${id}: optional microphone recognizes speech without advancing or grading`,async({page})=>{
 await open(page,id);const target=questions(SHAHARIL_UNITS[0],activities(SHAHARIL_UNITS[0]).find(a=>a.id===id)!,'id',2)[0].text!.ar;
 await page.evaluate(t=>(window as any).__transcript=t,target);
 const before=await page.locator('.question-body').getAttribute('data-question-id');
 await page.locator('.pronunciation-practice .microphone-button').click();
 await expect(page.locator('.audio-button').first()).toBeDisabled();
 await page.locator('.pronunciation-practice .microphone-button').click();
 await expect(page.locator('.practice-result')).toContainText('Ucapan cocok');
 await expect(page.locator('.question-body')).toHaveAttribute('data-question-id',before!);
 expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).session.answers.length,STORAGE_KEY)).toBe(0);
 await expect(page.locator('.audio-label')).toHaveCount(0);
 await page.screenshot({path:`/tmp/midad-practice-${id}.png`});
});
test('reading: change practice sentence, finish recording and keep comprehension ungraded',async({page})=>{
 await open(page,'reading');await page.getByLabel('Kalimat yang dilatih').selectOption('1');
 const target=SHAHARIL_UNITS[0].readingContent!.lines[1].ar;await page.evaluate(t=>(window as any).__transcript=t,target);
 await expect(page.locator('.practice-target')).toContainText('نُور:');
 await page.locator('.pronunciation-practice .microphone-button').click();
 await expect(page.locator('.reading-listen')).toBeDisabled();
 await page.locator('.pronunciation-practice .microphone-button').click();
 await expect(page.locator('.practice-result')).toContainText('Ucapan cocok');
 await expect(page.getByTestId('check-answer')).toBeDisabled();
 expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).session.answers.length,STORAGE_KEY)).toBe(0);
 await expect(page.locator('.reading-ai,.reading-listen-ai,.audio-label')).toHaveCount(0);
 await page.screenshot({path:'/tmp/midad-practice-reading.png'});
});
test('hiwar displays the authored speaker beside the sentence',async({page})=>{
 await open(page,'dialogue');await expect(page.locator('.arabic-cue .dialogue-speaker')).toHaveText('رِزْقِي:');
 await expect(page.locator('.arabic-cue')).toContainText(SHAHARIL_UNITS[0].dialogue[0].ar);
 await expect(page.locator('.audio-label')).toHaveCount(0);
 await page.screenshot({path:'/tmp/midad-practice-dialogue.png'});
});

test('unsupported browser keeps a disabled microphone and a usable next action',async({page})=>{
 await open(page,'vocab-1',false);await expect(page.locator('.pronunciation-practice .microphone-button')).toBeDisabled();await expect(page.locator('.pronunciation-practice [role=status]')).toBeVisible();await expect(page.getByRole('button',{name:'مُتَابَعَة',exact:true})).toBeEnabled();
});
test('manual finish in hiwar processes the words instead of aborting them',async({page})=>{
 await open(page,'dialogue');await page.evaluate(t=>(window as any).__transcript=t,SHAHARIL_UNITS[0].dialogue[0].ar);await page.locator('.microphone-button').click();await page.locator('.microphone-button').click();await expect(page.locator('.feedback-panel.correct')).toBeVisible();
});
test('skipping while recording ignores a late result and awards no correct answer',async({page})=>{
 await open(page,'dialogue');await page.locator('.microphone-button').click();await page.evaluate(()=>(window as any).__late=(window as any).__speech.onresult);await page.locator('.speech-skip').click();await page.evaluate(t=>(window as any).__late({results:[[{transcript:t}]]}),SHAHARIL_UNITS[0].dialogue[0].ar);await expect(page.locator('.feedback-panel.skipped')).toBeVisible();const answers=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).session.answers,STORAGE_KEY);expect(answers).toHaveLength(1);expect(answers[0]).toMatchObject({correct:false,skipped:true});
});

test('a failed finish can be retried without leaving the microphone stuck',async({page})=>{
 await open(page,'vocab-1');await page.locator('.pronunciation-practice .microphone-button').click();await page.evaluate(()=>(window as any).__speech.stop=()=>{throw new Error('stop failed');});await page.locator('.pronunciation-practice .microphone-button').click();await expect(page.locator('.pronunciation-practice .speech-message')).toBeVisible();await page.locator('.pronunciation-practice .microphone-button').click();await expect(page.locator('.pronunciation-practice .microphone-button')).toHaveAttribute('aria-pressed','true');
});
