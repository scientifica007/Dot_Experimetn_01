import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
const src=new URL('../src/',import.meta.url), dist=new URL('../dist/',import.meta.url);
await rm(dist,{recursive:true,force:true});
await mkdir(dist);
const names=(await readdir(src)).sort();
const hash=createHash('sha256');
for(const name of names){
  hash.update(name+'\0');
  hash.update(await readFile(join(src.pathname,name)));
  hash.update('\0');
  if(name!=='sw.js')await cp(join(src.pathname,name),join(dist.pathname,name));
}
const revision=hash.digest('hex');
const paths=['./',...names.filter(name=>name!=='sw.js').map(name=>'./'+name)];
const worker=(await readFile(new URL('sw.js',src),'utf8')).replace('__PPMS_REVISION__',revision).replace('/*__PPMS_FILES__*/[]',JSON.stringify(paths));
await writeFile(new URL('sw.js',dist),worker);
console.log('PPMS shell revision '+revision);
