export const SCHEMA_VERSION = 1;
export const MAX_RECORDS = 10000;
export const MAX_BACKUP_BYTES = 8 * 1024 * 1024;
export const STORAGE_KEY = 'ppms.data.v1';
export const PROJECT_STATES = ['planned', 'active', 'completed'];
export const TASK_STATES = ['todo', 'doing', 'done'];
export const DIRECTIONS = ['increase', 'decrease'];
export const COLLECTIONS = ['projects', 'objectives', 'tasks', 'cycles', 'activities', 'checks', 'corrections', 'risks'];

export class DataError extends Error {
  constructor(code, field = '') {
    super(code);
    this.code = code;
    this.field = field;
  }
}

export function emptyData() {
  return {schemaVersion: SCHEMA_VERSION, ...Object.fromEntries(COLLECTIONS.map(key => [key, []]))};
}
export function requireCondition(ok, code, field) {
  if (!ok) throw new DataError(code, field);
}
const object = value => !!value && typeof value === 'object' && !Array.isArray(value);
const validId = value => typeof value === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(value);
export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
const word = (limit = 160, required = true) => value => typeof value === 'string' && value.length <= limit && (!required || value.trim().length > 0);
const choice = options => value => options.includes(value);
const finite = value => typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= 1e100;
const nullableId = value => value === null || validId(value);
const ids = v => Array.isArray(v) && v.every(validId) && new Set(v).size === v.length;
const time = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString() === v;
const score = v => Number.isInteger(v) && v >= 1 && v <= 5;
export const PHASES = ['plan','do','check','act'];
const schemas = {
  projects: {title:word(),description:word(4000,false),startDate:validDate,endDate:validDate,status:choice(PROJECT_STATES),archived:v=>typeof v==='boolean'},
  objectives: {projectId:validId,metric:word(),unit:word(80),baseline:finite,target:finite,actual:v=>v===null||finite(v),direction:choice(DIRECTIONS),dueDate:validDate},
  tasks: {projectId:validId,parentId:nullableId,description:word(4000),responsible:word(),dueDate:validDate,status:choice(TASK_STATES)},
  cycles: {projectId:validId,number:v=>Number.isInteger(v)&&v>0,startDate:validDate,endDate:validDate,phase:choice(PHASES),status:choice(['active','completed']),successful:v=>v===null||typeof v==='boolean',plan:word(4000),objectiveIds:ids,taskIds:ids,actNotes:word(4000,false),completedAt:v=>v===null||time(v)},
  activities: {cycleId:validId,taskId:validId,description:word(4000),outcome:word(4000),recordedAt:time},
  checks: {cycleId:validId,indicator:word(),expected:word(4000),actual:word(4000),result:choice(['pass','fail']),evidence:word(4000)},
  corrections: {cycleId:validId,checkId:validId,deviation:word(4000),action:word(4000),responsible:word(),deadline:validDate,status:choice(['open','resolved']),resolvedAt:v=>v===null||time(v)},
  risks: {projectId:validId,description:word(4000),probability:score,impact:score,mitigation:word(4000),responsible:word(),status:choice(['open','closed'])}
};

function exactKeys(value, keys) {
  return object(value) && Object.keys(value).length === keys.length && keys.every(key=>Object.hasOwn(value,key));
}
export function validateData(data) {
  requireCondition(object(data), 'invalidBackup');
  requireCondition(data.schemaVersion === SCHEMA_VERSION, 'unsupportedVersion', 'schemaVersion');
  requireCondition(exactKeys(data, ['schemaVersion',...COLLECTIONS]), 'invalidBackup');
  const all = new Set();
  const maps = {};
  for (const key of COLLECTIONS) {
    requireCondition(Array.isArray(data[key]) && data[key].length <= MAX_RECORDS, 'recordLimit', key);
    maps[key] = new Map();
    for (const record of data[key]) {
      const schema = schemas[key];
      requireCondition(object(record) && validId(record.id), 'invalidField', 'id');
      requireCondition(!all.has(record.id), 'duplicateId', 'id');
      for (const [field, check] of Object.entries(schema)) {
        requireCondition(Object.hasOwn(record, field) && check(record[field]), 'invalidField', field);
      }
      requireCondition(exactKeys(record,['id',...Object.keys(schema)]), 'invalidBackup', key);
      all.add(record.id);
      maps[key].set(record.id,record);
    }
  }
  const ref = (key,id,field) => {
    const record = maps[key].get(id);
    requireCondition(record, 'orphan', field);
    return record;
  };
  const projectRef = (key,id,parent,field)=>requireCondition(ref(key,id,field).projectId===parent,'orphan',field);
  for (const p of data.projects) requireCondition(p.startDate<=p.endDate,'dateOrder','endDate');
  for (const o of data.objectives) {
    ref('projects',o.projectId,'projectId');
    requireCondition(o.direction==='increase'?o.target>o.baseline:o.target<o.baseline,'objectiveDirection','target');
  }
  for (const t of data.tasks) {
    ref('projects',t.projectId,'projectId');
    if (t.parentId!==null) {
      const parent=ref('tasks',t.parentId,'parentId');
      requireCondition(parent.projectId===t.projectId && parent.parentId===null && parent.id!==t.id,'orphan','parentId');
    }
  }
  const byCycle = {};
  for (const key of ['activities','checks','corrections']) {
    byCycle[key] = new Map();
    for (const r of data[key]) {
      const cycle = ref('cycles',r.cycleId,'cycleId');
      if (!byCycle[key].has(r.cycleId)) byCycle[key].set(r.cycleId,[]);
      byCycle[key].get(r.cycleId).push(r);
      if (key==='activities') requireCondition(cycle.taskIds.includes(r.taskId),'orphan','taskId');
      if (key==='corrections') {
        const check = ref('checks',r.checkId,'checkId');
        requireCondition(check.cycleId===r.cycleId && check.result==='fail','orphan','checkId');
        requireCondition((r.resolvedAt!==null)===(r.status==='resolved'),'invalidField','resolvedAt');
      }
    }
  }
  const cyclesByProject = new Map();
  for (const c of data.cycles) {
    ref('projects',c.projectId,'projectId');
    requireCondition(c.startDate<=c.endDate,'dateOrder','endDate');
    for (const id of c.objectiveIds) projectRef('objectives',id,c.projectId,'objectiveIds');
    for (const id of c.taskIds) projectRef('tasks',id,c.projectId,'taskIds');
    const activities=byCycle.activities.get(c.id)??[], checks=byCycle.checks.get(c.id)??[], corrections=byCycle.corrections.get(c.id)??[];
    if (c.phase==='plan' || c.phase==='do') requireCondition(!checks.length,'phaseOrder','phase');
    if (c.phase==='plan') requireCondition(!activities.length,'phaseOrder','phase');
    if (c.phase!=='act') requireCondition(!corrections.length,'phaseOrder','phase');
    if (c.phase !== 'plan') requireCondition(c.objectiveIds.length && c.taskIds.length,'planLinks','phase');
    if (c.phase==='check' || c.phase==='act') requireCondition(activities.length,'activityRequired','phase');
    if (c.phase==='act') requireCondition(checks.length,'checkRequired','phase');
    if (c.status==='completed') {
      requireCondition(c.phase==='act','phaseOrder','phase');
      requireCondition(c.actNotes.trim() && c.completedAt,'actRequired','actNotes');
      const failed=checks.filter(x=>x.result==='fail');
      requireCondition(failed.every(x=>corrections.some(a=>a.checkId===x.id)),'correctionRequired','phase');
      requireCondition(c.successful===!corrections.some(x=>x.status==='open'),'invalidField','successful');
    } else requireCondition(c.successful===null && c.completedAt===null,'invalidField','successful');
    if (!cyclesByProject.has(c.projectId)) cyclesByProject.set(c.projectId,[]);
    cyclesByProject.get(c.projectId).push(c);
  }
  for (const cycles of cyclesByProject.values()) {
    cycles.sort((a,b)=>a.number-b.number);
    for (const [i,c] of cycles.entries()) {
      requireCondition(c.number===i+1 && (i===0 || (cycles[i-1].status==='completed' && cycles[i-1].endDate<=c.startDate)),'cycleSequence','startDate');
    }
  }
  for (const r of data.risks) ref('projects',r.projectId,'projectId');
  return data;
}

export function parseBackup(text) {
  requireCondition(typeof text==='string' && new TextEncoder().encode(text).length<=MAX_BACKUP_BYTES,'backupLimit');
  let data;
  try { data=JSON.parse(text); } catch { throw new DataError('invalidBackup'); }
  return validateData(data);
}
export function serialize(data) {
  const json=JSON.stringify(validateData(data),null,2)+'\n';
  requireCondition(new TextEncoder().encode(json).length<=MAX_BACKUP_BYTES,'backupLimit');
  return json;
}
export function openStore(adapter) {
  let state;
  try {
    const text=adapter.getItem(STORAGE_KEY);
    state=text===null?emptyData():parseBackup(text);
  } catch { throw new DataError('storageRead'); }
  return {
    get:()=>structuredClone(state),
    commit(next){
      const json=serialize(next);
      try { adapter.setItem(STORAGE_KEY,json); }
      catch { throw new DataError('storageWrite'); }
      state=JSON.parse(json);
    },
    reset(){
      try { adapter.removeItem(STORAGE_KEY); }
      catch { throw new DataError('storageWrite'); }
      state=emptyData();
    }
  };
}
export function saveRecord(data, key, input, id = input.id ?? crypto.randomUUID()) {
  requireCondition(COLLECTIONS.includes(key),'invalidField');
  const next=structuredClone(data);
  const index=next[key].findIndex(x=>x.id===id);
  const record={...input,id};
  if (index<0) next[key].push(record); else next[key][index]=record;
  return validateData(next);
}
export function objectiveProgress(record) {
  return record.actual===null?null:100*Math.max(0,Math.min(1,(record.actual-record.baseline)/(record.target-record.baseline)));
}
export function taskProgress(tasks) {
  const done=tasks.filter(x=>x.status==='done').length;
  return {done,total:tasks.length,percent:tasks.length?100*done/tasks.length:null};
}
export function portfolio(data) {
  const projects=data.projects.filter(x=>!x.archived);
  const active=new Set(projects.map(x=>x.id));
  return {projects:projects.length,...taskProgress(data.tasks.filter(x=>active.has(x.projectId)))};
}
export function searchRows(rows, query, fields) {
  const fold = x=>x.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
  const needle=fold(query.trim());
  return rows.filter(row=>fields.some(field=>fold(row[field]??'').includes(needle)));
}
