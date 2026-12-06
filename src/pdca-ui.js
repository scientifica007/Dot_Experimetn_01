import {PHASES,saveRecord,DataError} from './core.js';
import {newCycle,advanceCycle,finishCycle,recordStage,resolveCorrection,riskScore} from './pdca.js';

export function pdcaView(data,project,api,openOnly){
  const {node,text,t,action,selectControl,onCommit,onOpenFilter}=api;
  const box=(key,children,attrs={})=>node('section',attrs,[text('h3',t(key)),children]);
  const empty=()=>text('p',t('empty'));
  const local=values=>values.map(x=>[x,t(x)]);
  const today=new Date().toISOString().slice(0,10);
  const form=(submitKey,fields,save,id,buttonId)=>{
    const editorId=id+'-form', toggleId=id+'-toggle';
    const details=node('details',{},[text('summary',t(submitKey),{id:toggleId})]);
    const content=node('form',{id:editorId,novalidate:true,onsubmit:event=>{
      event.preventDefault();
      const form=event.currentTarget, values=new FormData(form);
      form.querySelectorAll('[aria-invalid]').forEach(c=>c.removeAttribute('aria-invalid'));
      form.querySelectorAll('.field-error,[role=alert]').forEach(e=>e.textContent='');
      try{
        const input={};
        for(const [key,type='text',options,initial] of fields){
          const raw=type==='multiple'?values.getAll(key):String(values.get(key)??'').trim();
          if(raw===''||Array.isArray(raw)&&!raw.length)throw new DataError('invalidField',key);
          input[key]=type==='number'?Number(raw):raw;
        }
        onCommit(save(input),buttonId??toggleId);
      }catch(error){
        const el=form.elements.namedItem(error.field==='actual'?'actualResult':error.field);
        if(el instanceof HTMLElement){
          el.setAttribute('aria-invalid','true');
          form.querySelector('#'+el.id+'-error').textContent=t(error.code??'invalidField');
          el.focus();
        }else form.querySelector('[data-general-error]').textContent=t(error.code??'storageWrite');
      }
    }},[
      ...fields.map(([key,type='text',options,initial])=>{
        const id=editorId+'-'+key;
        const attrs={id,name:key,required:true,'aria-describedby':id+'-error'};
        const control=type==='multiple'?node('div',{class:'checks',id},options.map(([value,label],i)=>node('div',{},[
          node('input',{type:'checkbox',name:key,value,id:id+'-'+i,checked:initial?.includes(value)}),text('label',label,{for:id+'-'+i})
        ]))):type==='select'?selectControl(attrs,[['','—'],...options],initial??''):type==='textarea'?text('textarea',initial??'',attrs):node('input',{...attrs,type,value:initial??(type==='date'?today:''),min:type==='number'?1:undefined,max:type==='number'?5:undefined});
        if(type==='multiple')return node('fieldset',{class:'field'},[text('legend',t(key)),control,text('p','',{role:'alert',class:'error'})]);
        return node('div',{class:'field'},[text('label',t(key),{for:id}),control,text('span','',{id:id+'-error',class:'field-error error','aria-live':'polite'})]);
      }),
      text('p','',{role:'alert',class:'error','data-general-error':''}),
      node('div',{class:'actions'},[text('button',t('save'),{type:'submit',class:'primary'}),action('cancel',()=>{details.open=false;details.querySelector('summary').focus();})])
    ]);
    details.append(content);
    return details;
  };
  const valuesFor=(key,label)=>data[key].filter(row=>row.projectId===project.id).map(x=>[x.id,x[label]]);
  const cycles=data.cycles.filter(x=>x.projectId===project.id).sort((a,b)=>a.number-b.number);
  const item=(key,value)=>node('p',{},[text('strong',t(key)+': '),text('span',value,{dir:'auto'})]);
  const riskFields=r=>[
    ['description','textarea',null,r?.description],['probability','number',null,r?.probability],['impact','number',null,r?.impact],
    ['mitigation','textarea',null,r?.mitigation],['responsible','text',null,r?.responsible],
    ['status','select',[['open',t('opened')],['closed',t('closed')]],r?.status??'open']
  ];
  const risks=data.risks.filter(x=>x.projectId===project.id&&(!openOnly||x.status==='open'));
  const cycleCard=cycle=>{
    const {id,phase}=cycle;
    const cycleTitleId='cycle-title-'+id;
    const get=key=>data[key].filter(x=>x.cycleId===id);
    const checks=get('checks'), activities=get('activities'), corrections=get('corrections');
    const failed=checks.filter(x=>x.result==='fail').map(x=>[x.id,x.indicator]);
    const cycleTasks=valuesFor('tasks','description').filter(([id])=>cycle.taskIds.includes(id));
    const run=(fn,errorId)=>{
      try{onCommit(fn(),cycleTitleId);}
      catch(error){document.getElementById(errorId).textContent=t(error.code??'storageWrite');}
    };
    const phaseError='phase-error-'+id;
    return node('article',{class:'card','data-cycle':cycle.number},[
      text('h4',t('cycle')+' '+cycle.number+' · '+t(phase),{id:cycleTitleId,tabindex:-1}),
      node('p',{},[text('bdi',cycle.startDate+' – '+cycle.endDate,{dir:'ltr'})]),
      text('p',cycle.status==='active'?t('active'):t(cycle.successful?'successful':'unresolved')),
      item('plan',cycle.plan),
      item('objectiveIds',valuesFor('objectives','metric').filter(([id])=>cycle.objectiveIds.includes(id)).map(([,v])=>v).join(' · ')),
      item('taskIds',cycleTasks.map(([,v])=>v).join(' · ')),
      cycle.actNotes&&item('actNotes',cycle.actNotes),
      activities.length?box('activities',activities.map(a=>node('div',{'data-activity':a.id},[item('description',a.description),item('taskId',cycleTasks.find(([id])=>id===a.taskId)?.[1]??a.taskId),item('outcome',a.outcome),item('recordedAt',a.recordedAt)]))):null,
      checks.length?box('checks',checks.map(c=>node('div',{'data-check':c.id},[item('indicator',c.indicator),item('expected',c.expected),item('actualResult',c.actual),item('result',t(c.result)),item('evidence',c.evidence)]))):null,
      corrections.length?box('corrections',corrections.map(c=>node('div',{'data-correction':c.id},[item('checkId',checks.find(x=>x.id===c.checkId)?.indicator??c.checkId),item('deviation',c.deviation),item('action',c.action),item('responsible',c.responsible),item('deadline',c.deadline),item('status',t(c.status==='open'?'opened':'resolved')),c.resolvedAt&&item('recordedAt',c.resolvedAt),c.status==='open'&&action('resolve',()=>run(()=>resolveCorrection(data,c.id),phaseError))]))):null,
      cycle.status==='active'&&phase==='do'&&form('newActivity',[['taskId','select',cycleTasks],['description','textarea'],['outcome','textarea']],input=>recordStage(data,'activities',id,input),id+'-do'),
      cycle.status==='active'&&phase==='check'&&form('newCheck',[['indicator'],['expected','textarea'],['actualResult','textarea'],['result','select',local(['pass','fail'])],['evidence','textarea']],({actualResult,...input})=>recordStage(data,'checks',id,{...input,actual:actualResult}),id+'-check'),
      cycle.status==='active'&&phase==='act'&&failed.length?form('newCorrection',[['checkId','select',failed],['deviation','textarea'],['action','textarea'],['responsible'],['deadline','date']],input=>recordStage(data,'corrections',id,input),id+'-act'):null,
      cycle.status==='active'&&(phase==='act'?form('finish',[['actNotes','textarea']],input=>finishCycle(data,id,input.actNotes),id+'-finish',cycleTitleId):
        action('advance',()=>run(()=>advanceCycle(data,id,PHASES[PHASES.indexOf(phase)+1]),phaseError))),
      text('p','',{role:'alert',class:'error',id:phaseError})
    ]);
  };
  return [
    box('cycles',[
      !cycles.some(c=>c.status==='active')&&form('newCycle',[['startDate','date'],['endDate','date'],['plan','textarea'],['objectiveIds','multiple',valuesFor('objectives','metric')],['taskIds','multiple',valuesFor('tasks','description')]],input=>newCycle(data,project.id,input),'new-cycle'),
      node('div',{class:'cards'},cycles.length?cycles.map(cycleCard):[empty()])
    ]),
    box('risks',[
      form('newRisk',riskFields(),input=>saveRecord(data,'risks',{...input,projectId:project.id}),'new-risk'),
      node('div',{class:'checks'},[node('input',{id:'open-risks',type:'checkbox',checked:openOnly,onchange:event=>onOpenFilter(event.target.checked)}),text('label',t('onlyOpen'),{for:'open-risks'})]),
      node('div',{class:'cards'},risks.length?risks.map(r=>node('article',{class:'card','data-risk':r.id},[
        text('h4',r.description,{dir:'auto'}),item('probability',r.probability),item('impact',r.impact),item('score',riskScore(r)),item('mitigation',r.mitigation),item('responsible',r.responsible),item('status',t(r.status==='open'?'opened':'closed')),
        form('edit',riskFields(r),input=>saveRecord(data,'risks',{...input,projectId:project.id,id:r.id}),'risk-'+r.id)
      ])):[empty()])
    ])
  ];
}
