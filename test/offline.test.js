import assert from 'node:assert/strict';
import { Script, createContext } from 'node:vm';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {enableOffline} from '../src/offline.js';

test('offline support reports unavailable and recovery, registration waits for control',async()=>{
  const values=[], report=v=>values.push(v);
  await enableOffline(undefined,report);
  assert.deepEqual(values,['offlineUnavailable']);
  values.length=0;
  let change;
  const sw={controller:null,addEventListener(name,fn){assert.equal(name,'controllerchange');change=fn;},register(path,options){assert.equal(path,'./sw.js');assert.equal(options.updateViaCache,'none');return Promise.resolve();}};
  await enableOffline(sw,report);
  assert.deepEqual(values,['offlinePreparing']);
  sw.controller={};
  change();
  assert.equal(values.at(-1),'offlineReady');
  sw.register=()=>Promise.reject(Error('fixture'));
  await enableOffline(sw,report);
  assert.equal(values.at(-1),'offlineReady');
  sw.controller=null;
  await enableOffline(sw,report);
  assert.equal(values.at(-1),'offlineUnavailable');
});

test('cache worker precaches, deletes only obsolete PPMS cache, ignores unrelated actions and falls back for a missing asset',async()=>{
  const url=new URL('../src/sw.js',import.meta.url);
  const source=await readFile(url,'utf8');
  const events={}, deleted=[], precached=[], fetched=[];
  const scope='http://127.0.0.1:8765/';
  const family='ppms-shell:'+scope+':';
  let claimed=0;
  const self={registration:{scope},addEventListener(name,fn){events[name]=fn;},clients:{claim(){claimed++;}}};
  const vm=createContext({
    self,URL,Request,
    importScripts(path){assert.equal(path,'./revision.js');self.PPMS_REVISION='test';self.PPMS_FILES=['./','./core.js'];},
    fetch(request){fetched.push(request.url);return 'network';},
    caches:{
      async open(key){assert.equal(key,family+'test');return {async addAll(reqs){precached.push(...reqs);},async match(req){return req.url.endsWith('/')?'shell':undefined;}};},
      async keys(){return ['other',family+'old',family+'test'];},
      async delete(key){deleted.push(key);}
    }
  });
  // Map V8 coverage to the complete maintained worker file.
  new Script(source,{filename:url.href}).runInContext(vm);
  let pending;
  events.install({waitUntil:p=>pending=p});await pending;
  assert.deepEqual(precached.map(r=>r.url),[scope,scope+'core.js']);
  assert.ok(precached.every(r=>r.cache==='reload'));
  events.activate({waitUntil:p=>pending=p});await pending;
  assert.deepEqual(deleted,[family+'old']);assert.equal(claimed,1);
  async function engage(url,method){
    let promise;
    events.fetch({request:{url,method},respondWith:p=>promise=p});
    return promise;
  }
  assert.equal(await engage(scope,'POST'),undefined);
  assert.equal(await engage('http://127.0.0.1:8766/','GET'),undefined);
  assert.equal(await engage(scope,'GET'),'shell');
  assert.equal(await engage(scope+'core.js','GET'),'network');
  assert.deepEqual(fetched,[scope+'core.js']);
});
