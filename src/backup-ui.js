import {COLLECTIONS,MAX_BACKUP_BYTES,parseBackup,serialize,DataError} from './core.js';

export function backupView(data,mode,api){
  const {node,text,t,action,labelled,setMode,announce,commit,reset,numeric}=api;
  const exportData=()=>{
    try{
      const json=serialize(data);
      const blob=new Blob([json],{type:'application/json;charset=utf-8'});
      const href=URL.createObjectURL(blob);
      const link=node('a',{href,download:'ppms-backup.json'});
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(href),60000);
      setMode({exported:json},'exported-json');
    }catch(error){setMode({error:error.code??'invalidBackup'},'import-file');}
  };
  return node('section',{class:'summary',id:'backup'},[
    text('h3',t('backup')),
    node('div',{class:'actions'},[
      action('exportBackup',exportData,{id:'export-backup'}),
      action('reset',()=>setMode({reset:true},'backup-preview'),{id:'reset-backup'}),
      labelled('importFile',node('input',{type:'file',accept:'.json,application/json',id:'import-file',onchange:async event=>{
        const file=event.target.files?.[0];
        if(!file)return;
        try{
          if(file.size>MAX_BACKUP_BYTES)throw new DataError('backupLimit');
          const backup=parseBackup(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()));
          if(event.target.isConnected)setMode({backup},'backup-preview');
        }catch(error){if(event.target.isConnected)setMode({error:error.code??'invalidBackup'},'backup-error');}
      }}))
    ]),
    mode?.exported&&node('div',{class:'field'},[
      text('p',t('exported'),{role:'status'}),
      labelled('exportText',text('textarea',mode.exported,{id:'exported-json',readonly:true,dir:'ltr'})),
      action('cancel',()=>setMode(null,'export-backup'))
    ]),
    mode?.error&&text('p',t(mode.error),{role:'alert',class:'error',id:'backup-error',tabindex:-1}),
    mode?.backup&&node('div',{class:'card'},[
      text('h4',t('backupPreview'),{id:'backup-preview',tabindex:-1}),
      text('p',t('storedDataWarning')),
      node('ul',{},COLLECTIONS.map(k=>text('li',t(k)+': '+numeric(mode.backup[k].length)))),
      node('div',{class:'actions'},[action('confirmReplace',()=>{
        try{commit(mode.backup);announce('restored','export-backup');}
        catch(error){setMode({...mode,error:error.code??'storageWrite'},'backup-error');}
      },{class:'primary'}),action('cancel',()=>setMode(null,'import-file'))])
    ]),
    mode?.reset&&node('div',{class:'card'},[
      text('h4',t('reset'),{id:'backup-preview',tabindex:-1}),text('p',t('resetWarning')),
      node('div',{class:'actions'},[action('confirmReset',()=>{
        try{reset();announce('resetDone','reset-backup');}
        catch(error){setMode({...mode,error:error.code??'storageWrite'},'backup-error');}
      },{class:'primary'}),action('cancel',()=>setMode(null,'reset-backup'))])
    ])
  ]);
}
