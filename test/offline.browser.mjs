import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {test} from 'node:test';
import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {browserOptions,startCoverage,stopCoverage} from './support/browser.js';
import {LOCALES,translate,translationKeys} from '../src/i18n.js';

const labels={
  en:['New project','Title','Save','Open','Project report'],
  fr:['Nouveau projet','Titre','Enregistrer','Ouvrir','Rapport de projet'],
  ar:['مشروع جديد','العنوان','حفظ','فتح','تقرير المشروع']
};

test('production shell reloads offline, locale inventory, responsive RTL, keyboard and accessibility',{timeout:90000},async()=>{
  const server=spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']});
  const closed=once(server,'exit');
  let browser,page;
  const evidence={locales:[],axe:[],keyboard:[],network:[]};
  const output=process.env.PPMS_BROWSER_EVIDENCE;
  try{
    if(output)await mkdir(output,{recursive:true});
    const [raw]=await Promise.race([once(server.stdout,'data'),closed.then(()=>{throw Error('Server stopped');})]);
    const origin=String(raw).match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch(await browserOptions());
    const context=await browser.newContext({viewport:{width:360,height:800}});
    page=await context.newPage();
    await startCoverage(page);
    page.setDefaultTimeout(8000);
    const seen=[];
    const pageErrors=[];
    context.on('request',r=>seen.push(r.url()));
    page.on('pageerror',e=>pageErrors.push(e.message));
    const button=(name,where=page)=>where.getByRole('button',{name,exact:true});
    const fill=(name,value,where=page)=>where.getByLabel(name,{exact:true}).fill(value);
    const disclosure=(name,where=page)=>where.locator('summary').getByText(name,{exact:true});
    const width=async()=>await page.evaluate(()=>({w:innerWidth,document:document.documentElement.scrollWidth}));
    const checkWidth=async()=>{const r=await width();assert.ok(r.document<=r.w,JSON.stringify(r));};
    const axe=async screen=>{
      const result=await new AxeBuilder({page}).analyze();
      const critical=result.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}));
      evidence.axe.push({screen,violations:result.violations.map(v=>({id:v.id,impact:v.impact})),critical});
      assert.deepEqual(critical,[],screen);
    };
    await page.goto(origin);
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    assert.equal(await page.locator('#offline-state').innerText(),'Offline ready');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Skip to content');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'main-content');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'new-project');
    assert.equal(await page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle),'solid');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'edit-heading');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'field-title');
    evidence.keyboard.push('Tab reveals skip link, Enter focuses main, Tab shows focus on New project, Enter opens editor, Tab reaches labeled title.');
    await button('Cancel').click();
    await axe('portfolio-en-360');
    await context.setOffline(true);
    await page.reload();
    assert.equal(await page.locator('#offline-state').innerText(),'Offline ready');
    for(const locale of LOCALES){
      for(const key of translationKeys())assert.ok(translate(locale,key).trim(),locale+': '+key);
      // The select's stable ID is deliberate; its label itself changes.
      await page.locator('#language').selectOption(locale);
      const [newProject,title,save,open,report]=labels[locale];
      assert.equal(await page.locator('html').getAttribute('lang'),locale);
      assert.equal(await page.locator('html').getAttribute('dir'),locale==='ar'?'rtl':'ltr');
      await page.reload();
      assert.equal(await page.locator('html').getAttribute('lang'),locale);
      await button(newProject).click();
      await checkWidth();
      await fill(title,locale==='ar'?'دورة الجودة':locale==='fr'?'Équipe qualité':'Quality cycle');
      await button(save).click();
      const projects=page.locator('[data-project]');
      await button(open,projects.last()).click();
      for(const [w,h] of [[360,800],[1366,768]]){
        await page.setViewportSize({width:w,height:h});await checkWidth();
        await button(report).click();await checkWidth();
        assert.equal(await page.locator('#project-report').evaluate(el=>getComputedStyle(el).direction),locale==='ar'?'rtl':'ltr');
        if(output&&locale==='ar')await page.screenshot({path:join(output,'report-ar-'+w+'.png')});
        if(locale==='ar'&&w===360)await axe('report-ar-360');
        await page.locator('#close-report').click();
      }
      if(locale==='fr')await axe('project-fr-1366');
      evidence.locales.push({locale,viewports:['360x800','1366x768'],report:true});
      await button(translate(locale,'back')).click();
      await page.setViewportSize({width:360,height:800});
    }
    await button('فتح',page.locator('[data-project]').last()).click();
    if(output)await page.screenshot({path:join(output,'project-ar-360.png')});
    await button('هدف جديد').click();
    await fill('المؤشر','الجودة');await fill('الوحدة','%');
    await fill('القيمة الابتدائية','10');await fill('الهدف','30');await fill('القيمة الفعلية','20');
    await button('حفظ').click();
    await button('مهمة جديدة').click();
    await fill('الوصف','اختبار محلي');await fill('المسؤول','فريق');
    await page.getByLabel('الحالة',{exact:true}).selectOption('done');
    await button('حفظ').click();
    await disclosure('دورة جديدة').click();
    let form=page.locator('#new-cycle-form');
    await fill('خطط','تحسين الجودة',form);
    await form.getByRole('checkbox',{name:'الجودة'}).check();
    await form.getByRole('checkbox',{name:'اختبار محلي'}).check();
    await button('حفظ',form).click();
    const cycle=page.locator('[data-cycle="1"]');
    await button('الانتقال إلى المرحلة التالية',cycle).click();
    await disclosure('سجّل نشاطًا',cycle).click();
    form=cycle.locator('form:visible');
    await form.getByLabel('المهمة المرتبطة').selectOption({label:'اختبار محلي'});
    await fill('الوصف','تشغيل الاختبار',form);await fill('الحصيلة','نجاح',form);
    await button('حفظ',form).click();
    await button('الانتقال إلى المرحلة التالية',cycle).click();
    await disclosure('سجّل تحققًا',cycle).click();
    form=cycle.locator('form:visible');
    await fill('اختبار أو مؤشر','الجودة',form);
    await fill('النتيجة المتوقعة','20',form);await fill('النتيجة الفعلية','20',form);
    await form.getByLabel('النتيجة',{exact:true}).selectOption('pass');
    await fill('الدليل','نتيجة محلية',form);
    await button('حفظ',form).click();
    await button('الانتقال إلى المرحلة التالية',cycle).click();
    await disclosure('إكمال الدورة',cycle).click();
    form=cycle.locator('form:visible');
    await fill('خلاصة مرحلة التصحيح','لا انحراف',form);await button('حفظ',form).click();
    assert.match(await cycle.innerText(),/ناجحة/);
    await checkWidth();
    await axe('cycle-ar-360');
    await button('العودة إلى المشاريع').click();
    await button('تصدير JSON').click();
    const json=await page.getByLabel('نص النسخة الاحتياطية JSON').inputValue();
    assert.match(json,/لا انحراف/);
    await page.getByLabel('اختر ملف النسخة الاحتياطية').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(json)});
    await button('استبدال كل البيانات المحلية').click();
    await page.reload();
    assert.match(await page.locator('main').innerText(),/دورة الجودة/);
    assert.equal(seen.filter(url=>/^https?:/.test(url)&&!url.startsWith(origin)).length,0);
    assert.deepEqual(pageErrors,[]);
    evidence.network=seen.filter(url=>/^https?:/.test(url));
    console.log(JSON.stringify({localeChecks:evidence.locales,axe:evidence.axe,offlineExternalRequests:0,keyboard:evidence.keyboard},null,2));
  }finally{
    if(output)await writeFile(join(output,'offline-accessibility.json'),JSON.stringify(evidence,null,2)+'\n');
    await stopCoverage(page);
    await browser?.close();server.kill();await closed;
  }
});
