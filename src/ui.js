import {openStore,saveRecord,objectiveProgress,taskProgress,portfolio,searchRows,PROJECT_STATES,TASK_STATES,DIRECTIONS} from './core.js';
import {enableOffline} from './offline.js';
import {backupView} from './backup-ui.js';
import {reportView} from './report.js';
import {pdcaView} from './pdca-ui.js';
import {LOCALES,LANGUAGE_KEY,translate} from './i18n.js';

const root=document.querySelector('#app');
let language='en', store, projectId=null, editing=null, query='', scope='all', taskState='all', archiveFilter='active', notice='', fault='', restoreFocus='', openRisks=false, reportAt=null, backupMode=null, offlineKey='offlinePreparing';
try {const previous=localStorage.getItem(LANGUAGE_KEY);if(LOCALES.includes(previous))language=previous;}catch{}
try {store=openStore(localStorage);}catch(e){fault=e.code??'storageRead';}

const t=k=>translate(language,k);
const text=(tag,value,attrs={})=>node(tag,attrs,[String(value)]);
function node(tag,attrs={},children=[]){
  const element=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){
    if(k.startsWith('on')&&typeof v==='function')element.addEventListener(k.slice(2),v);
    else if(v!==null&&v!==false&&v!==undefined)element.setAttribute(k,v===true?'':String(v));
  }
  element.append(...children.flat().filter(x=>x!=null&&x!==false));
  return element;
}
const action=(key,handler,attrs={})=>text('button',t(key),{type:'button',onclick:handler,...attrs});
const empty=()=>text('p',t('empty'));
const numeric=value=>value===null?t('na'):new Intl.NumberFormat(language,{maximumFractionDigits:1}).format(value);
const percent=value=>value===null?t('na'):new Intl.NumberFormat(language,{style:'percent',maximumFractionDigits:1}).format(value/100);
const dateRange=(start,end)=>text('bdi',start+' – '+end,{dir:'ltr'});
const dates=(project)=>node('p',{},[t(project.archived?'archived':project.status)+' · ',dateRange(project.startDate,project.endDate)]);
const today=()=>new Date().toISOString().slice(0,10);
const labels={en:'English',fr:'Français',ar:'العربية'};
function selectControl(attrs,options,value){
  const result=node('select',attrs,options.map(([id,label])=>text('option',label,{value:id})));
  result.value=value;
  return result;
}
const localChoices=keys=>keys.map(x=>[x,t(x)]);
function labelled(name,control){
  const id=control.id||'control-'+(control.name||name);
  control.id=id;
  return node('div',{class:'labelled'},[text('label',t(name),{for:id}),control]);
}
function switchView(id){
  projectId=id;reportAt=null;backupMode=null;openRisks=false;editing=null;query='';scope='all';taskState='all';notice='';render('page-heading');
}
function changeEditor(key,record,parent=null,trigger=''){
  editing={key,record,parent};restoreFocus=trigger;notice='';render('edit-heading');
}
function stopEditor(){editing=null;render(restoreFocus||'page-heading');}
function render(focusId=''){
  const data=store?.get(), project=data?.projects.find(p=>p.id===projectId);
  document.documentElement.lang=language;
  document.documentElement.dir=language==='ar'?'rtl':'ltr';
  document.title=t('brand')+' · PPMS';
  const main=node('main',{id:'main-content',tabindex:-1,class:'wrap'+(reportAt?' report-mode':'')},[
    text('h2',project?.title??t('projects'),{id:'page-heading',tabindex:-1,dir:'auto',class:'no-print'}),
    text('p',fault?t(fault):notice,{class:fault?'notice error no-print':'notice no-print',role:fault?'alert':'status'}),
    !data?null:editing?editor(data):reportAt&&project?reportView(data,project,reportAt,{node,text,t,action,percent,numeric,close:()=>{
      reportAt=null;render('open-report');
    }}):project?projectView(data,project):portfolioView(data)
  ]);
  root.replaceChildren(text('a',t('skip'),{class:'skip no-print',href:'#main-content',onclick:event=>{
    event.preventDefault();document.getElementById('main-content').focus();
  }}),node('header',{},[node('div',{class:'wrap bar'},[
    node('div',{},[text('h1',t('brand')),text('small',t('descriptor')),text('span',t(offlineKey),{id:'offline-state',role:'status',class:'offline-state'})]),
    labelled('language',selectControl({id:'language',onchange:event=>{
      const value=event.target.value;
      try{localStorage.setItem(LANGUAGE_KEY,value);language=value;notice='';}
      catch{notice=t('storageWrite');}
      render('language');
    }},LOCALES.map(x=>[x,labels[x]]),language))
  ])]),main);
  if(focusId)document.getElementById(focusId)?.focus();
}
function filters(data,project=null){
  const search=node('input',{type:'search',name:'query',value:query,dir:'auto'});
  const searchFilter=node('form',{class:'filters',onsubmit:event=>{
    event.preventDefault();
    const values=new FormData(event.currentTarget);
    query=String(values.get('query'));
    if(project)taskState=String(values.get('taskState'));
    else{
      scope=String(values.get('scope'));archiveFilter=String(values.get('archiveFilter'));taskState=String(values.get('taskState'));
    }
    render('apply-filter');
  }},[
    labelled('search',search),
    !project&&labelled('filterProject',selectControl({name:'scope'},[['all',t('all')],...data.projects.map(p=>[p.id,p.title])],scope)),
    !project&&labelled('projects',selectControl({name:'archiveFilter'},localChoices(['active','archived','all']),archiveFilter)),
    labelled('filterState',selectControl({name:'taskState'},localChoices(['all',...TASK_STATES]),taskState)),
    text('button',t('filter'),{class:'primary',id:'apply-filter',type:'submit'})
  ]);
  return searchFilter;
}
function stats(label,value){
  return node('div',{class:'summary'},[text('h3',t(label)),node('p',{},[percent(value.percent)+' ',text('bdi','('+numeric(value.done)+' / '+numeric(value.total)+')',{dir:'ltr'})])]);
}
function portfolioView(data){
  const p=portfolio(data);
  const scoped=data.projects.filter(x=>(scope==='all'||scope===x.id)&&(archiveFilter==='all'||x.archived===(archiveFilter==='archived')));
  const tasks=data.tasks.filter(x=>scoped.some(p=>p.id===x.projectId)&&(taskState==='all'||x.status===taskState));
  const visibleProjects=searchRows(scoped,query,['title','description']);
  const visibleTasks=searchRows(tasks,query,['description','responsible']);
  return [
    node('div',{class:'actions'},[action('newProject',()=>changeEditor('projects',null,null,'new-project'),{id:'new-project',class:'primary'})]),
    node('section',{},[text('h3',t('projectCount')+': '+numeric(p.projects)),stats('completion',p)]),
    filters(data),
    node('section',{id:'project-results'},[text('h3',t('projects')),node('div',{class:'cards'},visibleProjects.length?visibleProjects.map(x=>projectCard(data,x)): [empty()])]),
    node('section',{id:'task-results'},[text('h3',t('tasks')),node('div',{class:'cards'},visibleTasks.length?visibleTasks.map(x=>taskCard(x,data.projects.find(p=>p.id===x.projectId)?.title)): [empty()])]),
    backupView(data,backupMode,{node,text,t,action,labelled,numeric,commit:x=>store.commit(x),reset:()=>store.reset(),setMode:(mode,focus)=>{
      backupMode=mode;notice='';render(focus);
    },announce:(key,focus)=>{
      backupMode=null;query='';scope='all';taskState='all';archiveFilter='active';notice=t(key);render(focus);
    }})
  ];
}
function projectCard(data,p){
  const details=taskProgress(data.tasks.filter(x=>x.projectId===p.id));
  return node('article',{class:'card','data-project':p.id},[
    text('h3',p.title,{dir:'auto'}),text('p',p.description,{dir:'auto'}),
    dates(p),
    text('p',t('completion')+': '+percent(details.percent)+' ('+numeric(details.done)+' / '+numeric(details.total)+')'),
    node('div',{class:'actions'},[
      action('open',()=>switchView(p.id)),
      action('edit',()=>changeEditor('projects',p,null,'edit-'+p.id),{id:'edit-'+p.id}),
      action(p.archived?'restore':'archive',()=>persist(data,'projects',{...p,archived:!p.archived},'page-heading'))
    ])
  ]);
}
function taskCard(task,title=null){
  return node('article',{class:'card'+(task.parentId?' task-sub':''),'data-task':task.id},[
    text('h3',task.description,{dir:'auto'}),title&&text('p',title,{dir:'auto'}),
    text('p',task.responsible+' · '+task.dueDate,{dir:'auto'}),text('p',t(task.status)),
    projectId&&node('div',{class:'actions'},[
      action('edit',()=>changeEditor('tasks',task,null,'edit-'+task.id),{id:'edit-'+task.id}),
      !task.parentId&&action('newSubtask',()=>changeEditor('tasks',null,task.id,'sub-'+task.id),{id:'sub-'+task.id})
    ])
  ]);
}
function projectView(data,p){
  const own=data.tasks.filter(x=>x.projectId===p.id);
  const tasks=searchRows(own.filter(x=>taskState==='all'||x.status===taskState),query,['description','responsible']);
  const objectives=data.objectives.filter(x=>x.projectId===p.id);
  return [
    node('div',{class:'actions'},[action('back',()=>switchView(null)),action('report',()=>{reportAt=new Date().toISOString();render('close-report');},{id:'open-report'}),action('edit',()=>changeEditor('projects',p,null,'edit-'+p.id),{id:'edit-'+p.id}),action(p.archived?'restore':'archive',()=>persist(data,'projects',{...p,archived:!p.archived},'page-heading'))]),
    text('p',p.description,{dir:'auto'}),dates(p),
    stats('completion',taskProgress(own)),
    node('section',{},[text('h3',t('objectives')),action('newObjective',()=>changeEditor('objectives',null,null,'new-objective'),{class:'primary',id:'new-objective'}),
      node('div',{class:'cards'},objectives.length?objectives.map(o=>node('article',{class:'card','data-objective':o.id},[
        text('h3',o.metric,{dir:'auto'}),text('p',o.id,{dir:'ltr'}),
        text('p',t('baseline')+': '+numeric(o.baseline)+' · '+t('target')+': '+numeric(o.target)+' · '+t('actual')+': '+numeric(o.actual)+' '+o.unit,{dir:'auto'}),
        text('p',t('progress')+': '+percent(objectiveProgress(o))+' · '+o.dueDate),
        action('edit',()=>changeEditor('objectives',o,null,'edit-'+o.id),{id:'edit-'+o.id})
      ])):[empty()])]),
    node('section',{},[text('h3',t('tasks')),action('newTask',()=>changeEditor('tasks',null,null,'new-task'),{class:'primary',id:'new-task'}),filters(data,p),
      node('div',{class:'cards',id:'task-results'},tasks.length?tasks.map(x=>taskCard(x)): [empty()])]),
    ...pdcaView(data,p,{node,text,t,action,selectControl,onCommit:(next,focus)=>{
      store.commit(next);notice=t('saved');render(focus);
    },onOpenFilter:value=>{openRisks=value;render('open-risks');}},openRisks)
  ];
}

const projectFields=[['title'],['description','textarea',false],['startDate','date'],['endDate','date'],['status','select',true,localChoices]];
function editor(data){
  const {key,record,parent}=editing;
  const isProject=key==='projects', isObjective=key==='objectives';
  const fields=isProject?projectFields.map(x=>x[0]==='status'?['status','select',true,localChoices(PROJECT_STATES)]:x):
    isObjective?[['metric'],['unit'],['baseline','number'],['target','number'],['direction','select',true,localChoices(DIRECTIONS)],['actual','number',false],['dueDate','date']]:
    [['description','textarea'],['responsible'],['dueDate','date'],['status','select',true,localChoices(TASK_STATES)],
      ['parentId','select',false,[['',t('noParent')],...data.tasks.filter(x=>x.projectId===projectId&&!x.parentId&&x.id!==record?.id).map(x=>[x.id,x.description])]]];
  const form=node('form',{id:'editor',novalidate:true,onsubmit:event=>{
    event.preventDefault();
    const frm=event.currentTarget, values=new FormData(frm), input={...(record?.id?{id:record.id}:{})};
    for(const span of frm.querySelectorAll('.field-error'))span.textContent='';
    for(const field of frm.querySelectorAll('[aria-invalid]'))field.removeAttribute('aria-invalid');
    frm.querySelector('[role=alert]').textContent='';
    try{
      for(const [name,type,required=true] of fields){
        const raw=String(values.get(name)).trim();
        if(required&&!raw)throw {code:'invalidField',field:name};
        input[name]=type==='number'?(raw?Number(raw):null):name==='parentId'?(raw||null):raw;
      }
      if(isProject)input.archived=record?.archived??false;
      else input.projectId=projectId;
      store.commit(saveRecord(data,key,input));
      editing=null;notice=t('saved');render(restoreFocus||'page-heading');
    }catch(error){
      const msg=t(error.code??'invalidField');
      const field=fields.find(([name])=>name===error.field);
      if(field){
        const control=frm.elements.namedItem(error.field);
        control.setAttribute('aria-invalid','true');
        frm.querySelector('#error-'+error.field).textContent=msg;
        control.focus();
      }else frm.querySelector('[role=alert]').textContent=msg;
    }
  }},[
    text('h3',t(record?'edit':isProject?'newProject':isObjective?'newObjective':parent?'newSubtask':'newTask'),{id:'edit-heading',tabindex:-1}),
    ...fields.map(([name,type='text',required=true,options])=>{
      const attrs={name,id:'field-'+name,'aria-describedby':'error-'+name,required,dir:type==='date'||type==='number'?'ltr':'auto'};
      const value=record?.[name]??(name==='parentId'?parent??'':type==='select'?options[0][0]:type==='date'?today():'');
      const control=type==='select'?selectControl(attrs,options,value):type==='textarea'?text('textarea',value,attrs):node('input',{...attrs,type,value,step:type==='number'?'any':undefined});
      return node('div',{class:'field'},[text('label',t(name),{for:attrs.id}),control,text('span','',{class:'field-error error',id:'error-'+name,'aria-live':'polite'})]);
    }),
    text('p','',{role:'alert',class:'error'}),
    node('div',{class:'actions'},[text('button',t('save'),{class:'primary',type:'submit'}),action('cancel',stopEditor)])
  ]);
  return form;
}
function persist(data,key,input,id){
  try{store.commit(saveRecord(data,key,input));notice=t('saved');}
  catch(e){notice=t(e.code??'storageWrite');}
  render(id);
}
render();
void enableOffline(navigator.serviceWorker,key=>{
  offlineKey=key;
  const status=document.getElementById('offline-state');
  if(status)status.textContent=t(key);
});
