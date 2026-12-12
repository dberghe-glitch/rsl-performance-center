import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {openDatabase} from '../src/local-db.mjs';
import {bootstrap} from '../src/bootstrap.mjs';
import {api,secure} from '../src/api.mjs';
const root=resolve(new URL('../public',import.meta.url).pathname),db=openDatabase(process.env.RSL_DATABASE||'data/rsl.sqlite');
await bootstrap(db);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.json':'application/json'};
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://'+req.headers.host),headers=new Headers();for(const [k,v]of Object.entries(req.headers))if(v)headers.set(k,Array.isArray(v)?v.join(','):v);
    const init={method:req.method,headers};if(!['GET','HEAD'].includes(req.method)){init.body=req;init.duplex='half';}
    const request=new Request(url,init);let response;
    if(url.pathname.startsWith('/api/'))response=await api(request,{DB:db,ADMIN_TOKEN:process.env.ADMIN_TOKEN,MODE:'local',CLOUD_UPDATES_ACTIVE:'false'});
    else{
      const file=resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+'/')&&file!==root)throw new Error('Invalid path');
      let path=file===root?root+'/index.html':file;
      try{response=secure(new Response(await readFile(path),{headers:{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-cache'}}));}
      catch{if(extname(path))response=new Response('Not found',{status:404});else response=secure(new Response(await readFile(root+'/index.html'),{headers:{'Content-Type':types['.html']}}));}
    }
    res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
  }catch(error){res.writeHead(500,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'Server error'}));console.error(error.message);}
});
const port=Number(process.env.PORT||4173);server.listen(port,'127.0.0.1',()=>console.log(`RSL Player Performance Center: http://127.0.0.1:${port}`));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>{db.close();process.exit(0);}));
