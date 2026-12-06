import {PHASES,requireCondition,saveRecord,validateData} from './core.js';

export function newCycle(data,projectId,input,id=crypto.randomUUID()){
  const number=data.cycles.filter(c=>c.projectId===projectId).length+1;
  return saveRecord(data,'cycles',{...input,projectId,number,phase:'plan',status:'active',successful:null,actNotes:'',completedAt:null},id);
}
const requireCycle=(data,id)=>{
  const cycle=data.cycles.find(x=>x.id===id);
  requireCondition(cycle,'orphan','cycleId');
  return cycle;
};
export function advanceCycle(data,id,target){
  const cycle=requireCycle(data,id);
  requireCondition(cycle.status==='active'&&PHASES[PHASES.indexOf(cycle.phase)+1]===target&&target!==undefined,'phaseOrder','phase');
  return saveRecord(data,'cycles',{...cycle,phase:target});
}
export function finishCycle(data,id,actNotes,now=new Date().toISOString()){
  const cycle=requireCycle(data,id);
  requireCondition(cycle.status==='active'&&cycle.phase==='act','phaseOrder','phase');
  return saveRecord(data,'cycles',{...cycle,actNotes,completedAt:now,status:'completed',successful:!data.corrections.some(x=>x.cycleId===id&&x.status==='open')});
}
export function recordStage(data,key,id,input,recordId=crypto.randomUUID(),now=new Date().toISOString()){
  const cycle=requireCycle(data,id);
  const phase={activities:'do',checks:'check',corrections:'act'}[key];
  requireCondition(cycle.status==='active'&&cycle.phase===phase,'phaseOrder','phase');
  const record={...input,cycleId:id};
  if(key==='activities')record.recordedAt=now;
  if(key==='corrections'){record.status='open';record.resolvedAt=null;}
  requireCondition(!data[key].some(x=>x.id===recordId),'duplicateId','id');
  return saveRecord(data,key,record,recordId);
}
export function resolveCorrection(data,id,now=new Date().toISOString()){
  const correction=data.corrections.find(x=>x.id===id);
  requireCondition(correction?.status==='open','invalidField','status');
  const next=structuredClone(data), cycle=requireCycle(next,correction.cycleId);
  const target=next.corrections.find(x=>x.id===id);
  target.status='resolved';
  target.resolvedAt=now;
  if(cycle.status==='completed')cycle.successful=!next.corrections.some(x=>x.cycleId===cycle.id&&x.status==='open');
  return validateData(next);
}
export const riskScore=risk=>risk.probability*risk.impact;
