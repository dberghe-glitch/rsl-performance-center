import {rows,first} from './db.mjs';
import {METRICS,RSL,aggregate,derive,applicable} from './metrics.mjs';
import {rate,DEFAULT_CONFIG} from './ratings.mjs';
export async function appearanceData(db,{team=RSL,season='2026',competition='regular'}={}){
  const args=[team,season],stage=competition==='combined'?'':" AND c.stage=?";
  if(stage)args.push(competition);
  const appearances=await rows(db,`SELECT a.*,p.name,p.nationality,p.birth_date,p.jersey_number,p.position AS primary_position,m.season_id,m.competition_id,m.kickoff,m.home_team_id,m.away_team_id,m.home_score,m.away_score,m.status,c.stage,ht.name AS home_name,at.name AS away_name,ht.abbreviation AS home_abbr,at.abbreviation AS away_abbr FROM player_appearances a JOIN players p ON p.id=a.player_id JOIN matches m ON m.id=a.match_id JOIN competitions c ON c.id=m.competition_id JOIN teams ht ON ht.id=m.home_team_id JOIN teams at ON at.id=m.away_team_id WHERE a.team_id=? AND m.season_id=?${stage} ORDER BY m.kickoff`,args);
  const byId=new Map(appearances.map(a=>[a.id,{...a,stats:{},conflicts:[]}]));
  const stats=await rows(db,`SELECT s.* FROM player_match_statistics s JOIN player_appearances a ON a.id=s.appearance_id JOIN matches m ON m.id=a.match_id JOIN competitions c ON c.id=m.competition_id WHERE a.team_id=? AND m.season_id=?${stage} ORDER BY CASE WHEN s.source_id='asa' THEN 0 ELSE 1 END,s.source_id,s.family`,args);
  for(const s of stats){const a=byId.get(s.appearance_id);if(!a)continue;
    for(const [key,stat]of Object.entries(JSON.parse(s.values_json))){
      const enriched={...stat,source:s.source_id,raw_id:s.raw_id,retrieved_at:s.retrieved_at};
      if(a.stats[key]?.value!=null&&stat.value!=null&&a.stats[key].value!==stat.value){a.conflicts.push({metric:key,selected:a.stats[key],alternative:enriched});continue;}
      if(a.stats[key]?.value==null)a.stats[key]=enriched;
    }
  }
  const providerRatings=await rows(db,`SELECT pr.* FROM provider_ratings pr JOIN player_appearances a ON a.id=pr.appearance_id JOIN matches m ON m.id=a.match_id JOIN competitions c ON c.id=m.competition_id WHERE a.team_id=? AND m.season_id=?${stage}`,args);
  for(const r of providerRatings){const a=byId.get(r.appearance_id);if(a){a.provider_ratings??=[];a.provider_ratings.push(r);}}
  const corrections=await rows(db,`SELECT sc.* FROM stat_corrections sc JOIN player_appearances a ON a.id=sc.appearance_id JOIN matches m ON m.id=a.match_id JOIN competitions c ON c.id=m.competition_id WHERE a.team_id=? AND m.season_id=?${stage} ORDER BY sc.created_at,sc.rowid`,args);
  for(const c of corrections){const a=byId.get(c.appearance_id);if(a){a.stats[c.metric]={value:c.value,state:c.state,source:'manual',reason:c.reason,correction_id:c.id};a.corrected_metrics??=[];a.corrected_metrics.push(c.metric);}}
  for(const a of byId.values()){
    // Recompute derived values after correction of underlying counts.
    for(const metric of METRICS)if(metric.ratio&&(a.stats[metric.key]?.state==='calculated'||metric.ratio.some(k=>a.corrected_metrics?.includes(k)))&&!a.corrected_metrics?.includes(metric.key))delete a.stats[metric.key];
    const goalkeeper=(a.position||a.primary_position)==='GK';
    if(!goalkeeper)delete a.stats.distribution_accuracy;
    a.minutes=a.stats.minutes?.value??a.minutes;
    a.stats=derive(a.stats,{goalkeeper});a.rating=rate(a.stats,a.position||a.primary_position,a.minutes||0);
  }
  return [...byId.values()];
}
export function playerSummaries(appearances){
  const groups=new Map();for(const a of appearances){if(!groups.has(a.player_id))groups.set(a.player_id,[]);groups.get(a.player_id).push(a);}
  return [...groups].map(([id,records])=>{
    const p=records.at(-1),stats=aggregate(records),minutes=stats.minutes?.value||0;
    const rated=records.filter(a=>a.rating.value!=null),ratingMinutes=rated.reduce((s,a)=>s+(a.minutes||0),0);
    const ratedMinuteFraction=minutes?ratingMinutes/minutes:0,sufficient=ratingMinutes>0&&ratedMinuteFraction>=DEFAULT_CONFIG.minSeasonRatedFraction;
    const rating={value:sufficient?rated.reduce((s,a)=>s+a.rating.value*(a.minutes||0),0)/ratingMinutes:null,confidence:records.length?records.reduce((s,a)=>s+a.rating.confidence,0)/records.length:0,reason:sufficient?null:'Insufficient role-specific coverage across season minutes',ratedMatches:rated.length,totalMatches:records.length,ratedMinutes:ratingMinutes,ratedMinuteFraction};
    return {id,name:p.name,position:p.primary_position||p.position,nationality:p.nationality,birth_date:p.birth_date,jersey_number:p.jersey_number,appearances:records.length,minutes,stats,rating,form:records.slice(-5).map(a=>({match_id:a.match_id,kickoff:a.kickoff,rating:a.rating.value,goals:a.stats.goals?.value??null})),conflicts:records.flatMap(a=>a.conflicts).length};
  }).sort((a,b)=>b.minutes-a.minutes);
}
export async function matchData(db,{team=RSL,season='2026',competition='regular'}={}){
  const args=[team,team,season],stage=competition==='combined'?'':' AND c.stage=?';if(stage)args.push(competition);
  return rows(db,`SELECT m.*,c.stage,ht.name AS home_name,at.name AS away_name,ht.abbreviation AS home_abbr,at.abbreviation AS away_abbr FROM matches m JOIN competitions c ON c.id=m.competition_id JOIN teams ht ON ht.id=m.home_team_id JOIN teams at ON at.id=m.away_team_id WHERE (m.home_team_id=? OR m.away_team_id=?) AND m.season_id=?${stage} ORDER BY kickoff`,args);
}
export function coverageData(appearances,players,matches){
  let collected=0,expected=0;
  const categories=[...new Set(METRICS.map(m=>m.category))].map(category=>{
    let available=0,total=0;const fields=METRICS.filter(m=>m.category===category);
    for(const a of appearances)for(const field of fields){if(!applicable(field,a.position||a.primary_position))continue;total++;if(a.stats[field.key]?.value!=null&&['published','calculated'].includes(a.stats[field.key].state))available++;}
    collected+=available;expected+=total;
    return {category,collected:available,expected:total,percentage:total?100*available/total:null};
  });
  const count=a=>{let expected=0,collected=0;for(const m of METRICS){if(!applicable(m,a.position||a.primary_position))continue;expected++;if(a.stats[m.key]?.value!=null&&['published','calculated'].includes(a.stats[m.key].state))collected++;}return {collected,expected};};
  const matchCoverage=matches.map(m=>{const apps=appearances.filter(a=>a.match_id===m.id);const counts=apps.map(count);const c=counts.reduce((s,x)=>s+x.collected,0),e=counts.reduce((s,x)=>s+x.expected,0);return {id:m.id,label:`${m.home_abbr} v ${m.away_abbr}`,kickoff:m.kickoff,appearances:apps.length,minimumExpected:m.status==='finished'?11:null,exactExpected:null,collected:c,expected:e,percentage:e?100*c/e:null};});
  const playerCoverage=players.map(p=>{const counts=appearances.filter(a=>a.player_id===p.id).map(count);const c=counts.reduce((s,x)=>s+x.collected,0),e=counts.reduce((s,x)=>s+x.expected,0);return {id:p.id,name:p.name,collected:c,expected:e,percentage:e?100*c/e:null};});
  return {players:players.length,matches:matches.length,finishedMatches:matches.filter(m=>m.status==='finished').length,playerMatchRecords:appearances.length,collected,expected,percentage:expected?100*collected/expected:null,categories,matchesDetail:matchCoverage,playersDetail:playerCoverage,denominator:'Applicable fields across observed appearances; exact participating roster and official lineup reconciliation pending. Unavailable and estimated fields do not count as collected.',missing:METRICS.filter(m=>!appearances.some(a=>a.stats[m.key]?.value!=null)).map(m=>({key:m.key,label:m.label,category:m.category}))};
}
export async function snapshot(db,filters){
  const [appearances,matches,seasons,sources,updates,injuries,availability,teams]=await Promise.all([
    appearanceData(db,filters),matchData(db,filters),rows(db,'SELECT * FROM seasons ORDER BY start_date DESC'),rows(db,'SELECT * FROM data_sources'),rows(db,"SELECT id,source_id,resource,started_at,finished_at,status,records,error FROM import_history ORDER BY started_at DESC LIMIT 40"),rows(db,'SELECT i.*,p.name FROM injuries i JOIN players p ON p.id=i.player_id JOIN rosters r ON r.player_id=i.player_id WHERE r.team_id=? AND r.season_id=? GROUP BY i.id',[filters.team,filters.season]),rows(db,'SELECT av.*,p.name FROM availability av JOIN players p ON p.id=av.player_id JOIN rosters r ON r.player_id=av.player_id WHERE r.team_id=? AND r.season_id=? GROUP BY av.id',[filters.team,filters.season]),rows(db,'SELECT * FROM teams ORDER BY name')
  ]);
  const players=playerSummaries(appearances),coverage=coverageData(appearances,players,matches);
  const gkKeys=METRICS.filter(m=>m.goalkeeper).map(m=>"'"+m.key+"'").join(',');
  const outfieldKeys=METRICS.filter(m=>m.outfield).map(m=>"'"+m.key+"'").join(',');
  const scopeArgs=[filters.team,filters.season];if(filters.competition!=='combined')scopeArgs.push(filters.competition);
  const sourceFields=await rows(db,`SELECT s.source_id,COUNT(DISTINCT s.appearance_id) AS appearances,COUNT(DISTINCT s.appearance_id||'|'||j.key) AS collected FROM player_match_statistics s JOIN player_appearances a ON a.id=s.appearance_id JOIN matches m ON m.id=a.match_id JOIN competitions c ON c.id=m.competition_id JOIN json_each(s.values_json) j WHERE a.team_id=? AND m.season_id=?${filters.competition==='combined'?'':' AND c.stage=?'} AND json_extract(j.value,'$.value') IS NOT NULL AND json_extract(j.value,'$.state') IN ('published','calculated') AND (j.key NOT IN (${gkKeys}) OR a.position='GK') AND (j.key NOT IN (${outfieldKeys}) OR COALESCE(a.position,'')<>'GK') GROUP BY s.source_id`,scopeArgs);
  coverage.sources=sourceFields.map(s=>({...s,name:sources.find(p=>p.id===s.source_id)?.name||s.source_id,expected:coverage.expected,percentage:coverage.expected?s.collected/coverage.expected*100:null}));
  const finished=matches.filter(m=>m.status==='finished'),upcoming=matches.find(m=>m.status!=='finished'&&Date.parse(m.kickoff)>=Date.now());
  let wins=0,draws=0,losses=0,gf=0,ga=0;
  for(const m of finished){const home=m.home_team_id===filters.team,a=home?m.home_score:m.away_score,b=home?m.away_score:m.home_score;if(a==null||b==null)continue;gf+=a;ga+=b;if(a>b)wins++;else if(a===b)draws++;else losses++;}
  return {filters,team:teams.find(t=>t.id===filters.team),teams,seasons,players,matches,coverage,latest:finished.at(-1)||null,upcoming:upcoming||null,teamStats:{played:finished.length,wins,draws,losses,goalsFor:gf,goalsAgainst:ga,points:filters.competition!=='regular'?null:wins*3+draws},sources,updates,injuries,availability,lastSuccessfulUpdate:updates.filter(x=>x.status==='success').map(x=>x.finished_at).sort().at(-1)||null,metrics:METRICS,ratingConfig:DEFAULT_CONFIG,notices:['ASA minutes include stoppage time; per-90 values use that denominator.','Assists are ASA primary assists; provider definitions may differ.','ASA Goals Added values are published model estimates in goal units. Raw net components combine helpful and harmful actions. Goalkeepers use separate components. Impact per 90 uses minutes with that metric available; custom ratings are unchanged.','Roster lists season participants, including departed players; current registration is not verified.','ASA data adapted under CC BY-SA 4.0. Custom ratings are experimental and withheld when evidence is insufficient.']};
}
