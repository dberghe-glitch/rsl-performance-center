import {mkdir,cp,rm,readFile,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
const root=new URL('../',import.meta.url);
const files=['public/app.js','public/sw.js','src/worker.mjs','src/api.mjs','src/jobs.mjs','src/importer.mjs','src/analytics.mjs','src/providers/asa.mjs'];
for(const file of files){const checked=spawnSync(process.execPath,['--check',new URL(file,root).pathname],{encoding:'utf8'});if(checked.status!==0)throw new Error(checked.stderr);}
await rm(new URL('dist/',root),{recursive:true,force:true});await mkdir(new URL('dist/',root),{recursive:true});
for(const dir of ['src','public','migrations'])await cp(new URL(dir+'/',root),new URL('dist/'+dir+'/',root),{recursive:true});
await cp(new URL('wrangler.jsonc',root),new URL('dist/wrangler.jsonc',root));
await writeFile(new URL('dist/BUILD.json',root),JSON.stringify({name:'RSL Player Performance Center',version:'0.1.0',runtime:'Cloudflare Workers + D1',entry:'src/worker.mjs',assets:'public',deployment:'NOT DEPLOYED',scheduler:'INACTIVE'},null,2)+'\n');
console.log('Build verified: dist/ — portable Cloudflare source package. No deployment performed.');
