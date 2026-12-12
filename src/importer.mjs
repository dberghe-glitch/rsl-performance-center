import {batch,rows,first,run,upsert,sha,iso} from './db.mjs';
import {normalizeStats} from './providers/asa.mjs';
import {aggregate} from './metrics.mjs';
import {rate,DEFAULT_CONFIG} from './ratings.mjs';
import {appearanceData} from './analytics.mjs';
const id=x=>'asa:'+x;
const utc=x=>x?new Date(x.replace(' UTC','Z').replace(' ','T')).toISOString():null;
export async function canonical(db,type,external){
  const alias=await first(db,'SELECT canonical_id FROM entity_aliases WHERE source_id=? AND entity_type=? AND external_id=?',['asa',type,external]);
  return alias?.canonical_id||id(external);
}
export async function importResource(db,resource,payload,params={}){
  if(!Array.isArray(payload.records))throw new Error('Import records must be an array');
  const start=iso(),historyId=crypto.randomUUID();
  await run(db,'INSERT INTO import_history(id,source_id,resource,started_at,status) VALUES(?,?,?,?,?)',[historyId,'asa',resource,start,'running']);
  try{
    const hash=await sha(payload.text),rawId='asa:'+await sha(payload.url+'|'+hash);
    const commands=[upsert('raw_source_records',{id:rawId,source_id:'asa',url:payload.url,retrieved_at:payload.retrievedAt,content_hash:hash,body:payload.text},'id',[])];
    let count=0;
    const aliasRows=await rows(db,"SELECT * FROM entity_aliases WHERE source_id='asa'");
    const aliases=new Map(aliasRows.map(a=>[a.entity_type+':'+a.external_id,a.canonical_id]));
    const cid=(type,external)=>aliases.get(type+':'+external)||id(external);
    const alias=(type,external,canonical)=>commands.push(upsert('entity_aliases',{source_id:'asa',entity_type:type,external_id:external,canonical_id:canonical},'source_id,entity_type,external_id',[]));
    if(resource==='teams')for(const r of payload.records){
      if(!r.team_id||!r.team_name)throw new Error('Invalid ASA team');
      commands.push(upsert('teams',{id:cid('team',r.team_id),name:r.team_name,abbreviation:r.team_abbreviation||null,league:'mls'}));alias('team',r.team_id,cid('team',r.team_id));count++;
    }
    else if(resource==='players'){
      const wanted=new Set((await rows(db,'SELECT id FROM players')).map(p=>p.id));
      for(const r of payload.records){if(!wanted.has(cid('player',r.player_id)))continue;
        commands.push(upsert('players',{id:cid('player',r.player_id),name:r.player_name,birth_date:r.birth_date||null,nationality:r.nationality||null,position:r.primary_general_position||null},'id'));alias('player',r.player_id,cid('player',r.player_id));count++;
      }
    }
    else if(resource==='games'){
      const team=params.team?.replace(/^asa:/,'');
      const knownTeams=new Set((await rows(db,'SELECT id FROM teams')).map(t=>t.id));
      const knownSeasons=new Set((await rows(db,'SELECT id FROM seasons')).map(s=>s.id));
      for(const r of payload.records){
        if(team&&r.home_team_id!==team&&r.away_team_id!==team)continue;
        if(!r.game_id||!r.season_name||!r.date_time_utc)throw new Error('Invalid ASA match');
        const season=String(r.season_name);
        if(!knownSeasons.has(season)){commands.push(upsert('seasons',{id:season,name:season,format:'Provider-discovered; official format review pending',format_verified:0}));knownSeasons.add(season);}
        if(!knownTeams.has(cid('team',r.home_team_id))||!knownTeams.has(cid('team',r.away_team_id)))throw new Error('Import team catalog before matches');
        let competition=params.stage==='Regular Season'?'mls-regular':params.stage==='Playoffs'?'mls-playoffs':typeof r.knockout_game==='boolean'?(r.knockout_game?'mls-playoffs':'mls-regular'):null;
        if(!competition)throw new Error('Unknown competition stage; refusing regular-season default');
        const status=r.status==='FullTime'?'finished':r.status==='Scheduled'?'scheduled':String(r.status||'unknown').toLowerCase();
        if(status==='finished'&&(r.home_score==null||r.away_score==null))throw new Error('Finished match has no score');
        commands.push(upsert('matches',{id:cid('match',r.game_id),season_id:season,competition_id:competition,home_team_id:cid('team',r.home_team_id),away_team_id:cid('team',r.away_team_id),kickoff:utc(r.date_time_utc),status,home_score:r.home_score??null,away_score:r.away_score??null,source_id:'asa',raw_id:rawId,source_updated_at:utc(r.last_updated_utc),expanded_minutes:r.expanded_minutes??null}));alias('match',r.game_id,cid('match',r.game_id));count++;
      }
    }
    else if(['xgoals','xpass','goalkeepers','goals-added','goalkeeper-goals-added'].includes(resource)){
      const games=new Map((await rows(db,'SELECT * FROM matches')).map(m=>[m.id,m]));
      const players=new Set((await rows(db,'SELECT id FROM players')).map(p=>p.id));
      const team=params.team?.replace(/^asa:/,'');
      for(const r of payload.records){
        if(team&&r.team_id!==team)continue;
        if(!r.player_id||!r.game_id||!r.team_id)throw new Error('Expected split-by-games ASA data with player/team IDs');
        const playerId=cid('player',r.player_id),matchId=cid('match',r.game_id),teamId=cid('team',r.team_id),game=games.get(matchId);
        if(!game)throw new Error('Statistics refer to an unknown match: '+r.game_id);
        if(game.home_team_id!==teamId&&game.away_team_id!==teamId)throw new Error('Statistics team does not participate in match');
        if(!players.has(playerId)){commands.push(upsert('players',{id:playerId,name:'Name pending · '+r.player_id,position:['goalkeepers','goalkeeper-goals-added'].includes(resource)?'GK':r.general_position||null},'id',[]));players.add(playerId);alias('player',r.player_id,playerId);}
        const appearanceId=playerId+'|'+matchId+'|'+teamId;
        const stats=normalizeStats(resource,r);
        commands.push(upsert('rosters',{team_id:teamId,player_id:playerId,season_id:game.season_id,first_seen:game.kickoff,last_seen:game.kickoff,source_id:'asa'},'team_id,player_id,season_id',[]));
        commands.push(['UPDATE rosters SET first_seen=MIN(first_seen,?),last_seen=MAX(last_seen,?) WHERE team_id=? AND player_id=? AND season_id=?',[game.kickoff,game.kickoff,teamId,playerId,game.season_id]]);
        commands.push(upsert('player_appearances',{id:appearanceId,player_id:playerId,match_id:matchId,team_id:teamId,position:['goalkeepers','goalkeeper-goals-added'].includes(resource)?'GK':r.general_position||null,minutes:r.minutes_played??null,source_id:'asa',raw_id:rawId},'id',['goals-added','goalkeeper-goals-added'].includes(resource)?[]:['position','minutes','raw_id']));
        commands.push(upsert('player_match_statistics',{appearance_id:appearanceId,source_id:'asa',family:resource,values_json:JSON.stringify(stats),raw_id:rawId,retrieved_at:payload.retrievedAt},'appearance_id,source_id,family'));
        if(resource==='goalkeepers')commands.push(upsert('goalkeeper_statistics',{appearance_id:appearanceId,source_id:'asa',values_json:JSON.stringify(stats),raw_id:rawId,retrieved_at:payload.retrievedAt},'appearance_id,source_id'));
        count++;
      }
    }else throw new Error('Unsupported resource');
    commands.push(['UPDATE import_history SET status=?,finished_at=?,records=?,raw_id=? WHERE id=?',['success',iso(),count,rawId,historyId]]);
    // One atomic normalized import; a failure cannot leave a half-imported response.
    await batch(db,commands);
    return {resource,records:count,rawId,historyId};
  }catch(error){await run(db,'UPDATE import_history SET status=?,finished_at=?,error=? WHERE id=?',['failed',iso(),error.message,historyId]);throw error;}
}
export async function refreshDerived(db){
  const statsRows=await rows(db,'SELECT a.*,m.season_id,m.competition_id,s.values_json,s.source_id AS stat_source FROM player_appearances a JOIN matches m ON m.id=a.match_id JOIN player_match_statistics s ON s.appearance_id=a.id');
  const appearances=new Map();
  for(const r of statsRows){const key=r.id+'|'+r.stat_source;if(!appearances.has(key))appearances.set(key,{...r,stats:{}});Object.assign(appearances.get(key).stats,JSON.parse(r.values_json));}
  const groups=new Map(),commands=[];
  for(const a of appearances.values()){
    const key=[a.player_id,a.team_id,a.season_id,a.competition_id,a.stat_source].join('|');
    if(!groups.has(key))groups.set(key,[]);groups.get(key).push(a);
  }
  const scopes=await rows(db,'SELECT DISTINCT a.team_id,m.season_id FROM player_appearances a JOIN matches m ON m.id=a.match_id');
  const uniqueAppearances=new Set();
  for(const scope of scopes)for(const a of await appearanceData(db,{team:scope.team_id,season:scope.season_id,competition:'combined'})){
    uniqueAppearances.add(a.id);const rating=a.rating;
    commands.push(upsert('custom_ratings',{appearance_id:a.id,config_id:DEFAULT_CONFIG.id,value:rating.value,confidence:rating.confidence,reason:rating.reason,calculated_at:iso()},'appearance_id,config_id'));
  }
  for(const group of groups.values()){
    const a=group[0];commands.push(upsert('player_season_statistics',{player_id:a.player_id,team_id:a.team_id,season_id:a.season_id,competition_id:a.competition_id,source_id:a.stat_source,values_json:JSON.stringify(aggregate(group)),calculated_at:iso()},'player_id,team_id,season_id,competition_id,source_id'));
  }
  await batch(db,commands);return {appearances:uniqueAppearances.size,seasonGroups:groups.size};
}
export async function recordFetchFailure(db,resource,error){
  await run(db,'INSERT INTO import_history(id,source_id,resource,started_at,finished_at,status,error) VALUES(?,?,?,?,?,?,?)',[crypto.randomUUID(),'asa',resource,iso(),iso(),'failed',error.message]);
}
