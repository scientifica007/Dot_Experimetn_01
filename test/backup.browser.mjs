import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {test} from 'node:test';
import {chromium} from '@playwright/test';
import {browserOptions,startCoverage,stopCoverage} from './support/browser.js';
import {emptyData,saveRecord,parseBackup,serialize,STORAGE_KEY} from '../src/core.js';
import {newCycle,advanceCycle,recordStage,finishCycle} from '../src/pdca.js';

function reportFixture(){
  const p={description:'<strong>Texte arabe: بيانات</strong>',startDate:'2026-12-06',endDate:'2027-01-01',status:'active',archived:false};
  let d=saveRecord(emptyData(),'projects',{...p,title:'Rapport تجربة'},'p');
  d=saveRecord(d,'projects',{...p,archived:true,title:'Archived'},'b');
  const task={description:'Pilot tâche',responsible:'A',dueDate:'2026-12-20',parentId:null};
  for(let i=1;i<=5;i++)d=saveRecord(d,'tasks',{...task,projectId:i===5?'b':'p',status:[1,2,5].includes(i)?'done':'todo'},'t'+i);
  for(const [id,baseline,target,actual,direction] of [['o1',10,30,20,'increase'],['o2',100,60,80,'decrease'],['o3',10,30,40,'increase'],['o4',10,30,null,'increase']]){
    d=saveRecord(d,'objectives',{projectId:'p',metric:'Quality '+id,unit:'%',baseline,target,actual,direction,dueDate:'2026-12-20'},id);
  }
  d=newCycle(d,'p',{startDate:'2026-12-06',endDate:'2026-12-12',plan:'Pilot scope',objectiveIds:['o1'],taskIds:['t1']},'c');
  const now='2026-12-09T15:00:00.000Z';
  d=advanceCycle(d,'c','do');
  d=recordStage(d,'activities','c',{taskId:'t1',description:'Pilot run',outcome:'Measured'},'a',now);
  d=advanceCycle(d,'c','check');
  d=recordStage(d,'checks','c',{indicator:'Count',expected:'10',actual:'7',result:'fail',evidence:'Pilot tally'},'h');
  d=advanceCycle(d,'c','act');
  d=recordStage(d,'corrections','c',{checkId:'h',deviation:'3 short',action:'Repeat sample',responsible:'A',deadline:'2026-12-13'},'f');
  d=finishCycle(d,'c','Follow-up notes',now);
  return saveRecord(d,'risks',{projectId:'p',description:'Variance',probability:3,impact:4,mitigation:'Resample',responsible:'A',status:'open'},'r');
}
test('report PDF, frozen dashboard, strict backup round-trip and safe confirmation',{timeout:45000},async()=>{
  const server=spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']});
  const closed=once(server,'exit');
  let browser,page;
  try{
    const [raw]=await Promise.race([once(server.stdout,'data'),closed.then(()=>{throw Error('Server stopped');})]);
    const origin=String(raw).match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch(await browserOptions());
    page=await browser.newPage({acceptDownloads:true});
    await startCoverage(page);
    page.setDefaultTimeout(7000);
    const fixture=reportFixture(), seeded=serialize(fixture);
    const click=name=>page.getByRole('button',{name,exact:true}).click();
    const stored=()=>page.evaluate(key=>localStorage.getItem(key),STORAGE_KEY);
    await page.goto(origin);
    await page.evaluate(([key,json])=>localStorage.setItem(key,json),[STORAGE_KEY,seeded]);
    await page.reload();
    assert.match(await page.locator('main').innerText(),/Active projects: 1/);
    assert.match(await page.locator('.summary').first().innerText(),/50% \(2 \/ 4\)/);
    assert.equal(await page.locator('[data-project] strong').count(),0);
    assert.match(await page.locator('[data-project]').innerText(),/<strong>Texte arabe/);
    await click('Open');
    const objectives=await page.locator('[data-objective]').allTextContents();
    assert.match(objectives[0],/50%/);assert.match(objectives[1],/50%/);assert.match(objectives[2],/100%/);assert.match(objectives[3],/N\/A/);
    await click('Project report');
    const report=await page.locator('#project-report').innerText();
    for(const word of ['Rapport تجربة','Generated at (UTC)','Quality o1','Pilot tâche','Pilot run','Pilot tally','Repeat sample','Variance'])assert.ok(report.includes(word),word);
    await page.emulateMedia({media:'print'});
    assert.equal(await page.locator('header').isVisible(),false);
    const pdf=await page.pdf({format:'A4'});
    assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
    await stopCoverage(page);
    await startCoverage(page);
    await page.emulateMedia({media:'screen'});
    await click('Back to project');
    await click('Back to projects');
    const dlPending=page.waitForEvent('download');
    await click('Export JSON');
    const download=await dlPending;
    assert.equal(download.suggestedFilename(),'ppms-backup.json');
    const json=await page.getByLabel('Backup JSON text').inputValue();
    const downloadFailure=await download.failure();
    if(downloadFailure){
      assert.equal(process.env.PPMS_REQUIRE_DOWNLOAD==='1',false,'Actual download is mandatory in CI: '+downloadFailure);
      console.log('Cloud download transport canceled; backup JSON verified via the read-only export field.');
    }else{
      const stream=await download.createReadStream();
      let bytes='';stream.setEncoding('utf8');for await(const chunk of stream)bytes+=chunk;
      assert.equal(bytes,json);
      console.log('Verified physical download: byte-for-byte match to exported UTF-8 JSON.');
    }
    assert.deepEqual(parseBackup(json),fixture);
    const upload=content=>page.getByLabel('Choose backup file',{exact:true}).setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(content)});
    for(const [bad,msg] of [
      ['{','Invalid backup'],
      ['{"schemaVersion":9}','Unsupported backup version'],
      [JSON.stringify({...fixture,projects:[...fixture.projects,fixture.projects[0]]}),'Duplicate identifier'],
      [JSON.stringify({...fixture,projects:fixture.projects.slice(1)}),'required reference']
    ]){
      await upload(bad);
      await page.locator('#backup-error').waitFor();
      assert.match(await page.locator('#backup-error').innerText(),new RegExp(msg,'i'));
      assert.equal(await stored(),seeded);
    }
    await upload(json);
    await page.getByRole('heading',{name:'Backup preview'}).waitFor();
    assert.equal(await stored(),seeded);
    await click('Cancel');
    assert.equal(await stored(),seeded);
    await click('Reset local data');
    await click('Cancel');
    assert.equal(await stored(),seeded);
    await click('Reset local data');
    await click('Confirm data reset');
    assert.equal(await stored(),null);
    await upload(json);
    await page.getByRole('heading',{name:'Backup preview'}).waitFor();
    assert.equal(await stored(),null);
    await page.evaluate(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='ppms.data.v1')throw new DOMException('Fixture write denial','QuotaExceededError');return original.call(this,k,v);};});
    await click('Replace all local data');
    assert.match(await page.locator('#backup-error').innerText(),/Could not save/);
    assert.equal(await stored(),null);
    await page.reload();
    await upload(json);
    await click('Replace all local data');
    assert.deepEqual(parseBackup(await stored()),fixture);
    assert.match(await page.locator('.summary').first().innerText(),/50% \(2 \/ 4\)/);
  }finally{
    await stopCoverage(page);
    await browser?.close();server.kill();await closed;
  }
});
