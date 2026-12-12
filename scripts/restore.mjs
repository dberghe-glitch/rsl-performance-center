import {openDatabase} from '../src/local-db.mjs';import {readFile,stat} from 'node:fs/promises';
const input=process.argv[2]||'data/rsl-data.sql',output=process.argv[3]||'data/rsl.sqlite';
try{await stat(output);throw new Error('Refusing to overwrite an existing database. Choose a new output path.');}catch(error){if(error.code!=='ENOENT')throw error;}
const db=openDatabase(output);
try{db.sqlite.exec('BEGIN IMMEDIATE');db.sqlite.exec(await readFile(input,'utf8'));db.sqlite.exec('COMMIT');const result=db.sqlite.prepare('PRAGMA integrity_check').get();if(result.integrity_check!=='ok')throw new Error('Restored database failed integrity check');console.log('Restored:',output);}catch(error){try{db.sqlite.exec('ROLLBACK');}catch{}throw error;}finally{db.close();}
