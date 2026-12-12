import {stat,readFile,readdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
const args=process.argv.slice(2),site=resolve(args[0]||'dist'),archive=resolve(args[1]||'data/rsl-data.sql');
async function size(path){let total=0;for(const item of await readdir(path,{withFileTypes:true})){const child=join(path,item.name);if(item.isSymbolicLink())throw new Error('Publishing symlinks is not allowed');total+=item.isDirectory()?await size(child):(await stat(child)).size;}return total;}
const manifest=JSON.parse(await readFile(join(site,'data/manifest.json'),'utf8'));
if(manifest.budget!==0||manifest.capabilities?.paidServices!==false||manifest.capabilities?.admin!==false)throw new Error('Build violates free read-only policy');
const siteBytes=await size(site),archiveBytes=(await stat(archive)).size;
if(siteBytes>12*1024*1024)throw new Error('Site exceeds the free-profile 12 MB artifact cap; simplify the published data before deploying');
if(archiveBytes>40*1024*1024)throw new Error('Database archive exceeds the 40 MB hobby cap; review archive organization before continuing');
console.log(JSON.stringify({budget:0,siteBytes,archiveBytes,publicRepositoryRequired:true,paidFallback:false}));
