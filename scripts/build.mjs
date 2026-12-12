import {spawnSync} from 'node:child_process';
const root=new URL('../',import.meta.url);
const files=['public/app.js','public/help.js','public/data-client.js','public/sw.js','src/impact.mjs','src/impact-definitions.mjs','src/static-site.mjs','src/free-collector.mjs'];
for(const file of files){const checked=spawnSync(process.execPath,['--check',new URL(file,root).pathname],{encoding:'utf8'});if(checked.status!==0)throw new Error(checked.stderr);}
const result=spawnSync(process.execPath,[new URL('scripts/build-static.mjs',root).pathname,...process.argv.slice(2)],{stdio:'inherit',cwd:root});
if(result.status!==0)process.exit(result.status||1);
console.log('Free static build verified. No server, hosting service, paid provider or deployment activated.');
