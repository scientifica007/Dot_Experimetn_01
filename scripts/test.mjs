import {mkdirSync,readdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';

const suite=process.argv[2];
if(!['unit','browser'].includes(suite))throw new Error('Specify unit or browser');
const suffix=suite==='unit'?'.test.js':'.browser.mjs';
const files=readdirSync('test').filter(x=>x.endsWith(suffix)).sort().map(x=>'test/'+x);
if(!files.length)throw new Error('No tests were found');
mkdirSync('test-results',{recursive:true});
const job=spawnSync(process.execPath,[
  '--test','--test-concurrency=1',
  '--test-reporter=spec','--test-reporter-destination=stdout',
  '--test-reporter=junit',`--test-reporter-destination=test-results/${suite}.xml`,
  ...files
],{stdio:'inherit'});
if(job.error)throw job.error;
process.exitCode=job.status??1;
