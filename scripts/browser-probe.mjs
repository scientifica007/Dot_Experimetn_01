import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import chromiumBinary from '@sparticuz/chromium';

const server = createServer((req, res) => {
  if (req.url === '/sw.js') {
    res.setHeader('Content-Type', 'text/javascript');
    res.end(`self.addEventListener('install',e=>e.waitUntil(caches.open('probe').then(c=>c.add('/')).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.mode==='navigate')e.respondWith(caches.match('/'));});`);
    return;
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>PPMS</title><main><h1>اختبار الجدوى</h1><button>تجربة</button></main><script>navigator.serviceWorker.register("/sw.js");localStorage.setItem("ppms-probe","تجربة");</script></html>');
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.PPMS_CHROMIUM_PATH || await chromiumBinary.executablePath(), args: chromiumBinary.args });
  const context = await browser.newContext({ viewport: { width: 360, height: 800 } });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const scan = await new AxeBuilder({ page }).analyze();
  assert.deepEqual(scan.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id), []);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'BUTTON');
  await context.setOffline(true);
  await page.reload();
  assert.equal(await page.locator('h1').textContent(), 'اختبار الجدوى');
  assert.equal(await page.evaluate(() => localStorage.getItem('ppms-probe')), 'تجربة');
  assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
  console.log('PASS: service worker control, offline reload, Unicode local storage, RTL, keyboard focus, and axe serious/critical count = 0 on probe.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
