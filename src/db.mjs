export async function rows(db,sql,params=[]){return (await db.prepare(sql).bind(...params).all()).results;}
export async function first(db,sql,params=[]){return db.prepare(sql).bind(...params).first();}
export async function run(db,sql,params=[]){return db.prepare(sql).bind(...params).run();}
export async function batch(db,statements){if(!statements.length)return;return db.batch(statements.map(([sql,args=[]])=>db.prepare(sql).bind(...args)));}
export function upsert(table,obj,conflict='id',updateKeys=Object.keys(obj).filter(k=>!conflict.split(',').includes(k))){
  const keys=Object.keys(obj);return [`INSERT INTO ${table} (${keys.join(',')}) VALUES (${keys.map(()=>'?').join(',')}) ON CONFLICT(${conflict}) DO ${updateKeys.length?'UPDATE SET '+updateKeys.map(k=>`${k}=excluded.${k}`).join(','):'NOTHING'}`,Object.values(obj)];
}
export async function sha(text){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(x=>x.toString(16).padStart(2,'0')).join('');}
export const iso=()=>new Date().toISOString();
