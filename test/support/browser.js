import {writeFile} from 'node:fs/promises';
import {basename,join} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import binary from '@sparticuz/chromium';

export async function browserOptions(options={}){
  if(process.env.PPMS_PLAYWRIGHT_BROWSER==='1')return options;
  return {...options,executablePath:process.env.PPMS_CHROMIUM_PATH || await binary.executablePath()};
}
export async function startCoverage(page){
  if(process.env.NODE_V8_COVERAGE)await page.coverage.startJSCoverage({resetOnNavigation:false});
}
export async function stopCoverage(page){
  const dir=process.env.NODE_V8_COVERAGE;
  if(!dir||!page||page.isClosed())return;
  const entries=await page.coverage.stopJSCoverage();
  const src=fileURLToPath(new URL('../../src/',import.meta.url));
  const result=entries.filter(x=>/^http:\/\/127\.0\.0\.1:\d+\/[a-z-]+\.js$/.test(x.url)&&!x.url.endsWith('/revision.js'))
    .map((entry,i)=>({scriptId:String(i),url:pathToFileURL(join(src,basename(entry.url))).href,functions:entry.functions}));
  await writeFile(join(dir,`coverage-${process.pid}-${Date.now()}-${randomUUID()}.json`),JSON.stringify({result}));
}
