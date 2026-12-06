import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emptyData, validateData, validDate, saveRecord, openStore, parseBackup, serialize, portfolio, taskProgress, objectiveProgress, searchRows, STORAGE_KEY, MAX_BACKUP_BYTES } from '../src/core.js';

const project=(title='مشروع Référence',archived=false)=>({title,archived,description:'تجربة',startDate:'2026-12-06',endDate:'2027-01-01',status:'active'});
const task=(projectId,status,parentId=null)=>({projectId,status,parentId,description:'Équipe',responsible:'A',dueDate:'2026-12-20'});
const objective=(projectId,baseline,target,actual)=>({projectId,metric:'Quality',unit:'%',baseline,target,actual,direction:target>baseline?'increase':'decrease',dueDate:'2026-12-20'});

function fixture() {
  let d=saveRecord(emptyData(),'projects',project(),'a');
  d=saveRecord(d,'projects',project('Archived',true),'b');
  for (const [id,p,s,parent] of [['t1','a','done',null],['t2','a','done','t1'],['t3','a','doing',null],['t4','a','todo',null],['t5','b','done',null]]) {
    d=saveRecord(d,'tasks',task(p,s,parent),id);
  }
  for(const [id,b,t,a] of [['o1',10,30,20],['o2',100,60,80],['o3',10,30,40],['o4',10,30,null]]) {
    d=saveRecord(d,'objectives',objective('a',b,t,a),id);
  }
  return d;
}
const throws=(fn,code,field)=>assert.throws(fn,e=>e.code===code && (!field || field===e.field));

test('frozen reference fixture, archive and restore, both objective directions and no-task state',()=>{
  const d=fixture();
  assert.deepEqual(portfolio(d),{projects:1,done:2,total:4,percent:50});
  assert.deepEqual(d.objectives.map(objectiveProgress),[50,50,100,null]);
  assert.deepEqual(taskProgress([]),{done:0,total:0,percent:null});
  assert.deepEqual(portfolio(saveRecord(d,'projects',project('Restored'),'b')),{projects:2,done:3,total:5,percent:60});
  assert.equal(objectiveProgress(objective('a',10,30,0)),0);
});
test('calendar validity and cross-field constraints',()=>{
  assert.equal(validDate('2028-02-29'),true);
  assert.equal(validDate('2026-02-29'),false);
  assert.equal(validDate('2026-2-1'),false);
  const d=fixture();
  throws(()=>saveRecord(d,'projects',{...project(),endDate:'2025-12-20'},'a'),'dateOrder','endDate');
  throws(()=>saveRecord(d,'objectives',objective('a',1,1,1),'o5'),'objectiveDirection','target');
  throws(()=>saveRecord(d,'objectives',objective('a',1,2,Infinity),'o5'),'invalidField','actual');
  throws(()=>saveRecord(d,'tasks',task('a','done','absent'),'x'),'orphan','parentId');
  throws(()=>saveRecord(d,'tasks',task('b','done','t1'),'x'),'orphan','parentId');
  throws(()=>saveRecord(d,'tasks',task('a','done','t2'),'x'),'orphan','parentId');
});
test('Unicode search, strict bounded export/import and reference consistency',()=>{
  const d=fixture();
  assert.equal(searchRows(d.projects,'مَشروع',['title']).length,1);
  assert.equal(searchRows(d.tasks,'equipe',['description']).length,5);
  assert.equal(searchRows(d.projects,'no such project',['title']).length,0);
  assert.deepEqual(parseBackup(serialize(d)),d);
  throws(()=>parseBackup('{'),'invalidBackup');
  throws(()=>parseBackup('{"schemaVersion":2}'),'unsupportedVersion');
  throws(()=>parseBackup('x'.repeat(MAX_BACKUP_BYTES+1)),'backupLimit');
  throws(()=>validateData({...d,projects:[...d.projects,{...d.projects[0]}]}),'duplicateId');
  throws(()=>validateData({...d,projects:d.projects.slice(1)}),'orphan','projectId');
  throws(()=>validateData({...d,projects:[{...d.projects[0],unknown:'x'}]}),'invalidBackup');
});
test('persistence over adapter reopen; failed save/reset never pretend success',()=>{
  let map=new Map();
  let fail=false;
  const adapter={getItem:key=>map.get(key)??null,setItem(key,value){if(fail) throw Error('quota');map.set(key,value);},removeItem(key){if(fail) throw Error('denied');map.delete(key);}};
  const store=openStore(adapter), d=fixture();
  assert.deepEqual(store.get(),emptyData());
  store.commit(d);
  assert.deepEqual(openStore(adapter).get(),d);
  fail=true;
  throws(()=>store.commit(emptyData()),'storageWrite');
  throws(()=>store.reset(),'storageWrite');
  assert.deepEqual(store.get(),d);
  fail=false;
  store.reset();
  assert.deepEqual(openStore(adapter).get(),emptyData());
  map.set(STORAGE_KEY,'not JSON');
  throws(()=>openStore(adapter),'storageRead');
});

test('PDCA phase order, failure disposition, next cycle and risk score',async()=>{
  const {newCycle,advanceCycle,recordStage,finishCycle,resolveCorrection,riskScore}=await import('../src/pdca.js');
  const p={startDate:'2026-12-07',endDate:'2026-12-10',plan:'Pilot',objectiveIds:['o1'],taskIds:['t1']};
  const time='2026-12-10T15:00:00.000Z';
  let d=newCycle(fixture(),'a',p,'c1');
  throws(()=>advanceCycle(d,'c1','check'),'phaseOrder');
  throws(()=>newCycle(d,'a',p,'c2'),'cycleSequence');
  d=advanceCycle(d,'c1','do');
  throws(()=>advanceCycle(d,'c1','check'),'activityRequired');
  throws(()=>recordStage(d,'activities','c1',{taskId:'t2',description:'Pilot',outcome:'Done'},'a1',time),'orphan','taskId');
  d=recordStage(d,'activities','c1',{taskId:'t1',description:'Pilot',outcome:'Done'},'a1',time);
  assert.equal(d.activities[0].recordedAt,time);
  d=advanceCycle(d,'c1','check');
  throws(()=>advanceCycle(d,'c1','act'),'checkRequired');
  d=recordStage(d,'checks','c1',{indicator:'Quality',expected:'10',actual:'7',result:'fail',evidence:'Reviewed t1'},'ch1');
  d=advanceCycle(d,'c1','act');
  throws(()=>finishCycle(d,'c1','Checklist',time),'correctionRequired');
  d=recordStage(d,'corrections','c1',{checkId:'ch1',deviation:'3 short',action:'Review',responsible:'Team',deadline:'2026-12-11'},'cf1');
  throws(()=>finishCycle(d,'c1',' ',time),'actRequired');
  d=finishCycle(d,'c1','Documented disposition',time);
  assert.equal(d.cycles[0].successful,false);
  d=newCycle(d,'a',{...p,startDate:'2026-12-10',endDate:'2026-12-15'},'c2');
  assert.deepEqual(d.cycles.map(x=>x.number),[1,2]);
  d=resolveCorrection(d,'cf1','2026-12-11T15:00:00.000Z');
  assert.equal(d.cycles[0].successful,true);
  assert.equal(d.cycles[0].completedAt,time);
  assert.equal(d.checks[0].result,'fail');
  assert.equal(d.corrections[0].status,'resolved');
  assert.deepEqual(parseBackup(serialize(d)),d);
  const risk={projectId:'a',description:'Variation',probability:3,impact:4,mitigation:'Sample batch',responsible:'A',status:'open'};
  d=saveRecord(d,'risks',risk,'r1');
  assert.equal(riskScore(d.risks[0]),12);
  throws(()=>saveRecord(d,'risks',{...risk,probability:6},'r1'),'invalidField','probability');
});
