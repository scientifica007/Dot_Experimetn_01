import {objectiveProgress,taskProgress} from './core.js';
import {riskScore} from './pdca.js';

export function reportView(data,project,at,api){
  const {node,text,t,action,percent,numeric,close}=api;
  const p=project.id;
  const rows=key=>data[key].filter(x=>x.projectId===p);
  const field=(key,value)=>node('p',{},[text('strong',t(key)+': '),text('bdi',value,{dir:['generatedAt','startDate','endDate','dueDate','recordedAt','deadline'].includes(key)?'ltr':'auto'})]);
  const section=(key,items)=>node('section',{},[text('h3',t(key)),items.length?items:text('p',t('empty'))]);
  const card=children=>node('article',{class:'print-card'},children);
  const ref=(items,id,property)=>items.find(x=>x.id===id)?.[property]??id;
  const tasks=rows('tasks'), objectives=rows('objectives'), cycles=rows('cycles'), risks=rows('risks');
  const progress=taskProgress(tasks);
  return [
    node('div',{class:'actions no-print'},[action('returnProject',close,{id:'close-report'}),action('print',()=>window.print())]),
    node('article',{id:'project-report'},[
      text('h2',t('report')+': '+project.title,{dir:'auto'}),
      field('generatedAt',at),field('description',project.description),field('status',t(project.archived?'archived':project.status)),
      field('startDate',project.startDate),field('endDate',project.endDate),
      field('completion',percent(progress.percent)+' ('+numeric(progress.done)+' / '+numeric(progress.total)+')'),
      section('objectives',objectives.map(o=>card([
        field('metric',o.metric),field('unit',o.unit),field('baseline',numeric(o.baseline)),field('target',numeric(o.target)),
        field('actual',numeric(o.actual)),field('direction',t(o.direction)),field('progress',percent(objectiveProgress(o))),field('dueDate',o.dueDate)
      ]))),
      section('tasks',tasks.map(x=>card([field('description',x.description),field('responsible',x.responsible),field('dueDate',x.dueDate),field('status',t(x.status)),x.parentId&&field('parentId',ref(tasks,x.parentId,'description'))]))),
      section('cycles',cycles.map(c=>{
        const checked=data.checks.filter(x=>x.cycleId===c.id);
        return card([
          text('h4',t('cycle')+' '+c.number+' · '+t(c.phase)),
          field('status',t(c.status==='active'?'active':c.successful?'successful':'unresolved')),
          field('startDate',c.startDate),field('endDate',c.endDate),field('plan',c.plan),
          field('objectiveIds',c.objectiveIds.map(id=>ref(objectives,id,'metric')).join(' · ')),field('taskIds',c.taskIds.map(id=>ref(tasks,id,'description')).join(' · ')),
          section('activities',data.activities.filter(x=>x.cycleId===c.id).map(x=>card([field('description',x.description),field('taskId',ref(tasks,x.taskId,'description')),field('outcome',x.outcome),field('recordedAt',x.recordedAt)]))),
          section('checks',checked.map(x=>card([field('indicator',x.indicator),field('expected',x.expected),field('actualResult',x.actual),field('result',t(x.result)),field('evidence',x.evidence)]))),
          section('corrections',data.corrections.filter(x=>x.cycleId===c.id).map(x=>card([field('checkId',ref(checked,x.checkId,'indicator')),field('deviation',x.deviation),field('action',x.action),field('responsible',x.responsible),field('deadline',x.deadline),field('status',t(x.status==='open'?'opened':'resolved'))]))),
          c.actNotes&&field('actNotes',c.actNotes)
        ]);
      })),
      section('risks',risks.map(x=>card([
        field('description',x.description),field('probability',numeric(x.probability)),field('impact',numeric(x.impact)),field('score',numeric(riskScore(x))),
        field('mitigation',x.mitigation),field('responsible',x.responsible),field('status',t(x.status==='open'?'opened':'closed'))
      ])))
    ])
  ];
}
