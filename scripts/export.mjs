import {openDatabase} from '../src/local-db.mjs';
import {writeFile,mkdir} from 'node:fs/promises';
const db=openDatabase(process.argv[2]||'data/rsl.sqlite'),output=process.argv[3]||'data/rsl-data.sql';
const quote=v=>v==null?'NULL':typeof v==='number'?String(v):"'"+String(v).replaceAll("'","''")+"'";
const lines=['-- RSL dataset export. Adapted ASA data: CC BY-SA 4.0. See DATA_LICENSE.md.','-- Apply migrations first. Contains real imported data; no synthetic test fixtures.'];
try{
  const tables=['schema_migrations','data_sources','source_rate_limits','teams','players','seasons','competitions','entity_aliases','raw_source_records','matches','rosters','player_appearances','player_match_statistics','goalkeeper_statistics','provider_ratings','player_season_statistics','injuries','availability','import_history','rating_configurations','custom_ratings','data_completeness','collection_jobs','stat_corrections'];
  for(const table of tables){for(const row of db.sqlite.prepare('SELECT * FROM '+table).all()){
    const keys=Object.keys(row),body=table==='raw_source_records'?row.body:null;
    if(body)row.body='';
    lines.push('INSERT OR REPLACE INTO '+table+'('+keys.join(',')+') VALUES('+keys.map(k=>quote(row[k])).join(',')+');');
    // Keep statements below D1's 100KB limit while preserving the exact raw response.
    if(body)for(let i=0;i<body.length;i+=16000)lines.push('UPDATE raw_source_records SET body=body||'+quote(body.slice(i,i+16000))+' WHERE id='+quote(row.id)+';');
  }}
  await writeFile(output,lines.join('\n')+'\n');console.log(output,lines.length,'statements');
}finally{db.close();}
