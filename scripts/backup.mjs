import {openDatabase} from '../src/local-db.mjs';
import {backup} from 'node:sqlite';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
export async function createBackup(input,output){
  const db=openDatabase(input);
  try{const integrity=db.sqlite.prepare('PRAGMA integrity_check').get();if(integrity.integrity_check!=='ok')throw new Error('Source database integrity check failed');await backup(db.sqlite,output);}finally{db.close();}
  const digest=createHash('sha256').update(await readFile(output)).digest('hex');await writeFile(output+'.sha256',digest+'  '+output.split('/').at(-1)+'\n');return {output,sha256:digest};
}
if(process.argv[1]===new URL(import.meta.url).pathname){await mkdir('backups',{recursive:true});console.log(await createBackup(process.argv[2]||'data/rsl.sqlite',process.argv[3]||'backups/rsl-'+new Date().toISOString().replaceAll(':','-')+'.sqlite'));}
