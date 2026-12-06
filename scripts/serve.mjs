import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
const dist=new URL('../dist/',import.meta.url);
const types={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml'};
const port=Number(process.env.PORT??8765);
createServer(async(req,res)=>{
  const route=(req.url??'').split('?')[0];
  const name=route==='/'?'index.html':route.slice(1);
  if(!/^[\w.-]+\.(html|js|css|json|svg)$/.test(name)){res.writeHead(404).end();return;}
  const file=new URL(name,dist);
  try { if(!(await stat(file)).isFile()) throw Error('not file'); }
  catch { res.writeHead(404).end();return; }
  res.writeHead(200,{'content-type':types[name.split('.').at(-1)]+'; charset=utf-8','x-content-type-options':'nosniff','cache-control':'no-cache','content-security-policy':"default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});
  createReadStream(file).pipe(res);
}).listen(port,'127.0.0.1',function(){ console.log('PPMS at http://127.0.0.1:'+this.address().port+'/'); });
