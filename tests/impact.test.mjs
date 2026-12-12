import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeStats,resourceUrl} from '../src/providers/asa.mjs';
import {aggregate,displayValue,value,METRICS} from '../src/metrics.mjs';
import {IMPACT_FAMILIES} from '../src/impact-definitions.mjs';
import {fixtureDb,payload,xg,team,player,game} from './helpers.mjs';
import {importResource} from '../src/importer.mjs';
import {appearanceData,snapshot,coverageData,playerSummaries} from '../src/analytics.mjs';
import {rows,run} from '../src/db.mjs';
import {planJobs} from '../src/jobs.mjs';
// Synthetic impact records remain in disposable in-memory test databases.
const impact=(resource='goals-added',extra={})=>({player_id:player,game_id:game,team_id:team,general_position:'CM',minutes_played:95,data:Object.keys(IMPACT_FAMILIES[resource].actions).map((action_type,index)=>({action_type,goals_added_raw:index===0?-.2:.05,goals_added_above_avg:10,count_actions:index})),...extra});

test('impact uses signed raw components, retains real zeroes and sums only a complete model',()=>{
  const record=impact();record.data[1].goals_added_raw=0;
  const stats=normalizeStats('goals-added',record);
  assert.equal(stats.gplus_dribbling.value,-.2);assert.equal(stats.gplus_dribbling.minutes,95);
  assert.equal(stats.gplus_fouling.value,0);assert.equal(stats.gplus_fouling.actions,1);
  assert.equal(stats.gplus_total.value,0);assert.equal(stats.gplus_total.state,'calculated');
  assert.equal(stats.minutes,undefined);
  const missing=normalizeStats('goals-added',{...record,data:record.data.slice(1)});
  assert.equal(missing.gplus_dribbling.value,null);assert.equal(missing.gplus_total.value,null);
  record.data[0].goals_added_raw=null;assert.equal(normalizeStats('goals-added',record).gplus_total.value,null);
});

test('malformed impact components are rejected instead of fabricating a usable total',()=>{
  const good=impact();
  assert.throws(()=>normalizeStats('goals-added',{...good,data:[...good.data,good.data[0]]}),/duplicate/);
  assert.throws(()=>normalizeStats('goals-added',{...good,data:[{action_type:'Unknown',goals_added_raw:1}]}),/Unknown/);
  assert.throws(()=>normalizeStats('goals-added',{...good,data:[{...good.data[0],goals_added_raw:'bad'}]}),/Invalid/);
  assert.throws(()=>normalizeStats('goals-added',{...good,minutes_played:null}),/minutes/);
});

test('goalkeeper model and API routes remain separate from outfield impact',()=>{
  const stats=normalizeStats('goalkeeper-goals-added',impact('goalkeeper-goals-added'));
  assert.equal(stats.gk_gplus_claiming.value,-.2);assert.ok(!Object.hasOwn(stats,'gplus_total'));
  const url=new URL(resourceUrl('goalkeeper-goals-added',{team:'asa:'+team,season:'2027-28'}));
  assert.equal(url.pathname,'/api/v1/mls/goalkeepers/goals-added');assert.equal(url.searchParams.get('split_by_games'),'true');
  assert.equal(url.searchParams.get('season_name'),'2027-28');assert.equal(url.searchParams.get('above_replacement'),'false');assert.equal(url.searchParams.get('minimum_minutes'),'0');
});

test('partial impact per 90 uses covered model minutes and excludes other model roles',()=>{
  const records=[
    {position:'CM',minutes:100,stats:{minutes:value(100),gplus_total:value(-.2,'calculated',{minutes:90})}},
    {position:'CM',minutes:100,stats:{minutes:value(100)}},
    {position:'GK',minutes:90,stats:{minutes:value(90),gk_gplus_total:value(.3,'calculated',{minutes:90})}}
  ];
  const stats=aggregate(records);
  assert.equal(stats.gplus_total.expected,2);assert.equal(stats.gplus_total.partial,true);assert.equal(stats.gplus_total.minutes,90);
  assert.equal(displayValue(stats.gplus_total,290,'per90','gplus_total'),-.2);
  assert.equal(stats.gk_gplus_total.expected,1);assert.equal(stats.gk_gplus_total.partial,false);
  assert.equal(aggregate([records[2]]).gplus_total.state,'inapplicable');
});

test('impact import preserves core observations, custom ratings, provenance and idempotence',async()=>{
  const db=await fixtureDb();try{
    await importResource(db,'xgoals',payload([xg()]),{team});
    const before=(await appearanceData(db,{team:'asa:'+team}))[0];
    await importResource(db,'goals-added',payload([impact('goals-added',{minutes_played:90,general_position:'CB'})],'impact'),{team});
    const after=(await appearanceData(db,{team:'asa:'+team}))[0];
    assert.equal(after.minutes,before.minutes);assert.equal(after.position,before.position);assert.deepEqual(after.rating,before.rating);
    assert.deepEqual(after.stats.goals,before.stats.goals);assert.equal(after.stats.gplus_passing.source,'asa');assert.ok(after.stats.gplus_passing.raw_id);
    assert.equal(after.stats.gplus_passing.minutes,90);
    await importResource(db,'goals-added',payload([impact('goals-added',{minutes_played:90,general_position:'CB'})],'impact'),{team});
    assert.equal((await rows(db,"SELECT * FROM player_match_statistics WHERE family='goals-added'")).length,1);
    const profile=playerSummaries(await appearanceData(db,{team:'asa:'+team}))[0];assert.equal(profile.stats.gplus_total.minutes,90);
  }finally{db.close();}
});

test('impact invalid batch rolls back and does not replace an accepted family',async()=>{
  const db=await fixtureDb();try{
    await importResource(db,'xgoals',payload([xg()]),{team});
    await importResource(db,'goals-added',payload([impact()],'impact-good'),{team});
    const before=(await appearanceData(db,{team:'asa:'+team}))[0].stats.gplus_dribbling;
    await assert.rejects(importResource(db,'goals-added',payload([impact('goals-added',{data:[{action_type:'NEW',goals_added_raw:3}]})],'impact-bad'),{team}));
    assert.deepEqual((await appearanceData(db,{team:'asa:'+team}))[0].stats.gplus_dribbling,before);
    assert.equal((await rows(db,"SELECT * FROM import_history WHERE resource='goals-added' AND status='failed'")).length,1);
  }finally{db.close();}
});

test('impact coverage follows role applicability, regular/playoff scopes and missing data',async()=>{
  const db=await fixtureDb();try{
    await importResource(db,'games',payload([{game_id:'PLAYOFF-TEST',season_name:'2026',home_team_id:team,away_team_id:'TESTOPP',date_time_utc:'2026-12-11 20:00:00 UTC',home_score:0,away_score:1,status:'FullTime',knockout_game:true}]),{team});
    await importResource(db,'xgoals',payload([xg(),xg({game_id:'PLAYOFF-TEST'})]),{team});
    await importResource(db,'goals-added',payload([impact()]),{team});
    const regular=await snapshot(db,{team:'asa:'+team,season:'2026',competition:'regular'}),playoffs=await snapshot(db,{team:'asa:'+team,season:'2026',competition:'playoffs'});
    assert.ok(regular.players[0].stats.gplus_total.value!=null);assert.equal(playoffs.players[0].stats.gplus_total.value,null);
    const gk={position:'GK',stats:normalizeStats('goalkeeper-goals-added',impact('goalkeeper-goals-added'))};
    const coverage=coverageData([gk],[],[]),outfield=coverage.categories.find(c=>c.category==='Estimated impact'),goalkeeper=coverage.categories.find(c=>c.category==='Goalkeeper impact');
    assert.equal(outfield.expected,0);assert.equal(goalkeeper.expected,7);assert.equal(goalkeeper.collected,7);
  }finally{db.close();}
});

test('impact seed jobs are idempotent and completed seeds stay completed',async()=>{
  const db=await fixtureDb();try{
    const now=new Date('2026-12-12T10:00:00Z');await planJobs(db,now,'asa:'+team);
    const seeds=await rows(db,"SELECT * FROM collection_jobs WHERE id LIKE 'impact-seed:%'");assert.equal(seeds.length,6);
    await run(db,"UPDATE collection_jobs SET status='complete' WHERE id=?",[seeds[0].id]);
    await planJobs(db,now,'asa:'+team);assert.equal((await rows(db,"SELECT * FROM collection_jobs WHERE id LIKE 'impact-seed:%'")).length,6);
    assert.equal((await rows(db,'SELECT status FROM collection_jobs WHERE id=?',[seeds[0].id]))[0].status,'complete');
    const retryDue='2026-12-15T12:00:00Z';await run(db,"UPDATE collection_jobs SET attempts=1,due_at=? WHERE id=?",[retryDue,seeds[1].id]);await planJobs(db,now,'asa:'+team);assert.equal((await rows(db,'SELECT due_at FROM collection_jobs WHERE id=?',[seeds[1].id]))[0].due_at,retryDue);
    const post=await rows(db,"SELECT resource FROM collection_jobs WHERE id LIKE 'match:%' AND resource LIKE '%goals-added'");assert.ok(post.some(j=>j.resource==='goals-added'));assert.ok(post.some(j=>j.resource==='goalkeeper-goals-added'));
  }finally{db.close();}
});
