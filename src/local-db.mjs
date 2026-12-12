import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
export function openDatabase(path){
  if(path!==':memory:')mkdirSync(dirname(path),{recursive:true});
  const sqlite=new DatabaseSync(path);sqlite.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
  sqlite.exec(readFileSync(new URL('../migrations/0001_initial.sql',import.meta.url),'utf8'));
  sqlite.prepare('INSERT OR IGNORE INTO schema_migrations VALUES(1,?)').run(new Date().toISOString());
  const prepare=(sql)=>{let params=[];const statement=sqlite.prepare(sql);return {bind(...args){params=args;return this;},async all(){return {results:statement.all(...params)};},async first(){return statement.get(...params)||null;},async run(){const info=statement.run(...params);return {success:true,meta:{changes:Number(info.changes),last_row_id:Number(info.lastInsertRowid)}};},_run(){return statement.run(...params);}};};
  return {sqlite,prepare,async batch(statements){sqlite.exec('BEGIN IMMEDIATE');try{const result=statements.map(s=>({success:true,meta:s._run()}));sqlite.exec('COMMIT');return result;}catch(e){sqlite.exec('ROLLBACK');throw e;}},close(){sqlite.close();}};
}
