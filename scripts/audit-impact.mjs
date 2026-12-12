import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {openDatabase} from '../src/local-db.mjs';
import {appearanceData,snapshot} from '../src/analytics.mjs';
import {rows,sha} from '../src/db.mjs';
import {IMPACT_FAMILIES,impactKey} from '../src/impact-definitions.mjs';
const args=process.argv.slice(2),arg=(k,f)=>args.includes(k)?args[args.indexOf(k)+1]:f;
const db=openDatabase(arg('--db','data/rsl.sqlite')),scope={team:arg('--team','asa:a2lqR4JMr0'),season:arg('--season','2026'),competition:'combined'};
try{
  const appearances=await appearanceData(db,scope),aliases=new Map((await rows(db,"SELECT * FROM entity_aliases WHERE source_id='asa'")).map(a=>[a.entity_type+'|'+a.external_id,a.canonical_id]));
  const canonical=(type,external)=>aliases.get(type+'|'+external)||'asa:'+external;
  const records=await rows(db,"SELECT s.*,r.body,r.content_hash,a.player_id,a.match_id,a.team_id FROM player_match_statistics s JOIN player_appearances a ON a.id=s.appearance_id JOIN matches m ON m.id=a.match_id JOIN raw_source_records r ON r.id=s.raw_id WHERE a.team_id=? AND m.season_id=? AND s.source_id='asa' AND s.family IN ('goals-added','goalkeeper-goals-added')",[scope.team,scope.season]);
  const rawCache=new Map(),familyCounts={},negative={};
  for(const record of records){
    if(!rawCache.has(record.raw_id)){
      assert.equal(await sha(record.body),record.content_hash);
      rawCache.set(record.raw_id,new Map(JSON.parse(record.body).map(r=>[[canonical('player',r.player_id),canonical('match',r.game_id),canonical('team',r.team_id)].join('|'),r])));
    }
    const original=rawCache.get(record.raw_id).get([record.player_id,record.match_id,record.team_id].join('|'));assert.ok(original,'Missing source binding');
    const stats=JSON.parse(record.values_json),family=IMPACT_FAMILIES[record.family];let total=0,complete=true;
    for(const action of Object.keys(family.actions)){
      const source=original.data.find(x=>x.action_type===action),key=impactKey(family,action),expected=source?.goals_added_raw??null;
      assert.equal(stats[key].value,expected==null?null:expected+0);assert.equal(stats[key].minutes,original.minutes_played);
      if(expected==null)complete=false;else total+=expected;
      if(expected<0)negative[key]=(negative[key]||0)+1;
    }
    const publishedTotal=stats[family.prefix+'_total'].value;
    if(complete){assert.ok(Number.isFinite(publishedTotal));assert.ok(Math.abs(publishedTotal-total)<1e-7);}else assert.equal(publishedTotal,null);
    if(publishedTotal<0)negative[family.prefix+'_total']=(negative[family.prefix+'_total']||0)+1;
    familyCounts[record.family]=(familyCounts[record.family]||0)+1;
  }
  const baselinePath=arg('--baseline',null);let baselineHash=null,coreUnchanged=null;
  if(baselinePath){
    const text=await readFile(baselinePath,'utf8'),baseline=new Map(JSON.parse(text).map(a=>[a.id,a]));baselineHash=await sha(text);assert.equal(appearances.length,baseline.size);
    for(const a of appearances){const b=baseline.get(a.id);assert.ok(b);assert.equal(a.minutes,b.minutes);assert.equal(a.position,b.position);assert.deepEqual(a.rating,b.rating);assert.deepEqual(Object.fromEntries(Object.entries(a.stats).filter(([k])=>!k.startsWith('gplus_')&&!k.startsWith('gk_gplus_'))),b.stats);}
    coreUnchanged=true;
  }
  const integrity=await rows(db,'PRAGMA integrity_check'),foreignKeys=await rows(db,'PRAGMA foreign_key_check');assert.equal(integrity[0].integrity_check,'ok');assert.equal(foreignKeys.length,0);
  const d=await snapshot(db,scope),report={checkedAt:new Date().toISOString(),scope,appearances:appearances.length,modelFamilies:familyCounts,sourceBindingsAndRawHashesVerified:true,sourceComponentValuesVerified:true,allAppearancesHaveApplicableImpact:appearances.length>0&&appearances.every(a=>a.stats[a.position==='GK'?'gk_gplus_total':'gplus_total']?.value!=null),coreObservationsAndRatingsUnchanged:coreUnchanged,baselineSHA256:baselineHash,negativeMatchValues:negative,fieldAvailabilityPercentage:d.coverage.percentage,integrity:'ok',foreignKeyErrors:0,pendingJobs:(await rows(db,"SELECT COUNT(*) AS n FROM collection_jobs WHERE status='pending'"))[0].n};
  await writeFile(arg('--output','docs/IMPACT_AUDIT_2026.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{db.close();}
