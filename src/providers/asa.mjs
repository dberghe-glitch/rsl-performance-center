import {normalizeImpact} from '../impact.mjs';
import {value,derive} from '../metrics.mjs';
export const ASA_BASE='https://app.americansocceranalysis.com/api/v1/';
export const ASA={id:'asa',name:'American Soccer Analysis',license:'CC BY-SA 4.0',minimumIntervalMs:2000};
export function resourceUrl(resource,params={}){
  const allowed=['teams','players','games','xgoals','xpass','goalkeepers','goals-added','goalkeeper-goals-added'];
  if(!allowed.includes(resource))throw new Error('Unknown ASA resource');
  const routes={xgoals:'players/xgoals',xpass:'players/xpass',goalkeepers:'goalkeepers/xgoals','goals-added':'players/goals-added','goalkeeper-goals-added':'goalkeepers/goals-added'};
  const url=new URL('mls/'+(routes[resource]||resource),ASA_BASE);
  if(!['players','teams'].includes(resource)){
    if(['goals-added','goalkeeper-goals-added'].includes(resource)){url.searchParams.set('above_replacement','false');url.searchParams.set('minimum_minutes','0');}
    if(params.team)url.searchParams.set('team_id',params.team.replace(/^asa:/,''));
    if(params.season&&!params.startDate&&!params.endDate)url.searchParams.set('season_name',params.season);
    if(params.stage)url.searchParams.set('stage_name',params.stage);
    if(params.startDate)url.searchParams.set('start_date',params.startDate);
    if(params.endDate)url.searchParams.set('end_date',params.endDate);
    if(['xgoals','xpass','goalkeepers','goals-added','goalkeeper-goals-added'].includes(resource))for(const k of ['split_by_games','split_by_teams','split_by_seasons'])url.searchParams.set(k,'true');
  }
  return url.href;
}
export async function retrieve(resource,params,fetcher=fetch){
  const url=resourceUrl(resource,params);
  const response=await fetcher(url,{headers:{Accept:'application/json','User-Agent':'RSLPerformanceCenter/0.1 (personal soccer analytics)'},signal:AbortSignal.timeout(30000),redirect:'error'});
  if(!response.ok){const error=new Error(`ASA HTTP ${response.status}`);error.retryAfter=response.headers.get('Retry-After');error.status=response.status;await response.body?.cancel();throw error;}
  const text=await response.text();if(text.length>15_000_000)throw new Error('ASA response exceeds safety limit');
  const records=JSON.parse(text);if(!Array.isArray(records))throw new Error('ASA response is not an array');
  return {url,text,records,retrievedAt:new Date().toISOString()};
}
export function normalizeStats(resource,r){
  if(['goals-added','goalkeeper-goals-added'].includes(resource))return normalizeImpact(resource,r);
  const stats={};const copy=(out,key)=>{if(Object.hasOwn(r,key))stats[out]=value(r[key]);};
  copy('minutes','minutes_played');
  if(resource==='xgoals')for(const [out,key]of Object.entries({shots:'shots',shots_on_target:'shots_on_target',goals:'goals',xg:'xgoals',key_passes:'key_passes',assists:'primary_assists',xa:'xassists'}))copy(out,key);
  if(resource==='xpass'){
    copy('passes_attempted','attempted_passes');copy('passes_over_expected','passes_completed_over_expected');
    if(r.pass_completion_percentage!=null){const fraction=Number(r.pass_completion_percentage);if(!Number.isFinite(fraction)||fraction<0||fraction>1)throw new Error('Invalid ASA pass fraction');stats.pass_accuracy=value(fraction*100);if(Number.isInteger(r.attempted_passes)&&r.attempted_passes>=0){
      const product=fraction*r.attempted_passes,rounded=Math.round(product);
      // Published precision is 4 decimals. Only reconstruct a unique integer within that rounding interval.
      const tolerance=r.attempted_passes*.00005+1e-8;
      if(tolerance<.5&&Math.abs(product-rounded)<=tolerance)stats.passes_completed=value(rounded,'calculated',{inputs:['ASA attempted_passes','ASA rounded pass_completion_percentage'],note:'Integer recovered from rounded published fraction'});
    }}
  }
  if(resource==='goalkeepers'){
    for(const k of ['shots_faced','goals_conceded','saves'])copy(k,k);
    if(r.goals_minus_xgoals_gk!=null)stats.xg_prevented=value(-r.goals_minus_xgoals_gk,'calculated',{inputs:['ASA goals_minus_xgoals_gk'],note:'ASA goalkeeper xG model, not provider post-shot xG'});
    // No clean-sheet claim without complete-match participation and replacement evidence.
  }
  for(const [k,s]of Object.entries(stats))if(s.value!=null&&s.value<0&&!['passes_over_expected','xg_prevented'].includes(k))throw new Error('Invalid negative statistic: '+k);
  return derive(stats,{goalkeeper:resource==='goalkeepers'||r.general_position==='GK'});
}
