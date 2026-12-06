import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
const src=new URL('../src/',import.meta.url), dist=new URL('../dist/',import.meta.url);
await rm(dist,{recursive:true,force:true});
await mkdir(dist);
for(const name of (await readdir(src)).sort()) await cp(join(src.pathname,name),join(dist.pathname,name));
