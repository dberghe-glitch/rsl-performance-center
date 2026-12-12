import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {secure} from '../src/api.mjs';
const root=resolve(process.env.RSL_SITE_DIRECTORY||'dist'),mount=process.env.RSL_PREVIEW_MOUNT||'/',port=Number(process.env.PORT||4173);
if(!mount.startsWith('/')||!mount.endsWith('/'))throw new Error('Preview mount must begin and end with /');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
  let response;
  try{
    const url=new URL(req.url,'http://127.0.0.1:'+port);
    if(!['GET','HEAD'].includes(req.method)){response=new Response('Read-only website',{status:405});}
    else if(!url.pathname.startsWith(mount)){response=new Response('Not found',{status:404});}
    else{
      const relative=decodeURIComponent(url.pathname.slice(mount.length)),file=resolve(root,relative||'index.html');
      if(!file.startsWith(root+'/')||relative.startsWith('.')&&relative!=='.nojekyll')response=new Response('Not found',{status:404});
      else{try{response=new Response(await readFile(file),{headers:{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-cache'}});}catch{response=new Response('Not found',{status:404});}}
    }
  }catch{response=new Response('Not found',{status:404});}
  const secured=secure(response);res.writeHead(secured.status,Object.fromEntries(secured.headers));res.end(req.method==='HEAD'?undefined:Buffer.from(await secured.arrayBuffer()));
});
server.listen(port,'127.0.0.1',()=>console.log(`Free RSL site: http://127.0.0.1:${port}${mount} (static files only; no API server)`));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)));
