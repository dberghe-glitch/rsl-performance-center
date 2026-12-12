import {snapshot,appearanceData,playerSummaries} from './analytics.mjs';
import {rows,first,run,iso} from './db.mjs';
import {METRIC_KEYS,RSL} from './metrics.mjs';
import {planJobs,runNextJob,enqueue} from './jobs.mjs';
const security={
  'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY',
  'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  'Permissions-Policy':'camera=(), microphone=(), geolocation=()'
};
export function secure(response){const headers=new Headers(response.headers);for(const[k,v]of Object.entries(security))headers.set(k,v);return new Response(response.body,{status:response.status,headers});}
export const json=(data,status=200,privateResponse=false)=>secure(new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':privateResponse?'no-store':'public, max-age=30'}}));
export function parseFilters(url){
  const team=url.searchParams.get('team')||RSL,season=url.searchParams.get('season')||'2026',competition=url.searchParams.get('competition')||'regular';
  if(!/^[-a-zA-Z0-9_:]{1,80}$/.test(team)||!/^\d{4}(-\d{2,4})?$/.test(season)||!['regular','playoffs','other','combined'].includes(competition))throw new Error('Invalid filters');
  return {team,season,competition};
}
async function authorized(request,env){
  if(!env.ADMIN_TOKEN||env.ADMIN_TOKEN.length<32)return false;
  const header=request.headers.get('Authorization')||'',candidate=header.startsWith('Bearer ')?header.slice(7):'';
  const digest=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));
  const [a,b]=await Promise.all([digest(candidate),digest(env.ADMIN_TOKEN)]);let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0;
}
async function body(request){
  if(!request.headers.get('Content-Type')?.startsWith('application/json'))throw new Error('Expected application/json');
  const reader=request.body?.getReader();if(!reader)throw new Error('Request body required');let size=0,chunks=[];
  while(true){const{done,value}=await reader.read();if(done)break;size+=value.length;if(size>32768){await reader.cancel();throw new Error('Request too large');}chunks.push(value);}
  const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}return JSON.parse(new TextDecoder().decode(bytes));
}
export async function api(request,env){
  const url=new URL(request.url),path=url.pathname,db=env.DB;
  const admin=path.startsWith('/api/admin/');
  if(admin){
    if(!(await authorized(request,env)))return json({error:'Administrator authorization required'},401,true);
    const origin=request.headers.get('Origin');if(origin&&origin!==(env.PUBLIC_ORIGIN||url.origin))return json({error:'Origin not allowed'},403,true);
  }
  if(!['GET','POST'].includes(request.method))return json({error:'Method not allowed'},405,admin);
  try{
    if(request.method==='GET'){
      if(path==='/api/health')return json({status:await first(db,'SELECT version FROM schema_migrations ORDER BY version DESC LIMIT 1')?'ok':'uninitialized',mode:env.MODE||'production',cloudUpdatesActive:env.CLOUD_UPDATES_ACTIVE==='true'});
      const filters=parseFilters(url);
      if(path==='/api/snapshot')return json(await snapshot(db,filters));
      if(path==='/api/appearances')return json(await appearanceData(db,filters));
      if(path.startsWith('/api/players/')){
        const id=decodeURIComponent(path.slice('/api/players/'.length));const appearances=(await appearanceData(db,filters)).filter(a=>a.player_id===id);const player=playerSummaries(appearances)[0];return player?json({...player,matches:appearances}):json({error:'Player not found in selected scope'},404);
      }
      if(path.startsWith('/api/matches/')){
        const id=decodeURIComponent(path.slice('/api/matches/'.length));const match=await first(db,'SELECT * FROM matches WHERE id=?',[id]);if(!match)return json({error:'Match not found'},404);
        const appearances=(await appearanceData(db,{...filters,season:match.season_id,competition:'combined'})).filter(a=>a.match_id===id);return json({match,appearances,lineupStatus:'Participating players; starts, formations and substitutions not supplied by ASA.'});
      }
      if(path==='/api/compare'){
        const ids=(url.searchParams.get('ids')||'').split(',').filter(Boolean);if(ids.length<2||ids.length>4)return json({error:'Choose between two and four players'},400);
        const players=playerSummaries((await appearanceData(db,filters)).filter(a=>ids.includes(a.player_id)));return json(players);
      }
      if(path==='/api/admin/status')return json({imports:await rows(db,'SELECT * FROM import_history ORDER BY started_at DESC LIMIT 100'),jobs:await rows(db,'SELECT * FROM collection_jobs ORDER BY due_at DESC LIMIT 100'),corrections:await rows(db,'SELECT * FROM stat_corrections ORDER BY created_at DESC LIMIT 100')},200,true);
      return json({error:'Endpoint not found'},404,admin);
    }
    if(!admin)return json({error:'Read-only endpoint'},405);
    const input=await body(request);
    if(path==='/api/admin/reimport'){
      const resource=input.resource;
      if(!['teams','players','games','xgoals','xpass','goalkeepers'].includes(resource))throw new Error('Invalid resource');
      const filters=parseFilters(new URL('https://local/?'+new URLSearchParams({team:input.team||RSL,season:input.season||'2026'})));
      await enqueue(db,crypto.randomUUID(),resource,{team:filters.team,season:filters.season},iso());
      return json({queued:true},202,true);
    }
    if(path==='/api/admin/run-job'){return json(await runNextJob(db),200,true);}
    if(path==='/api/admin/corrections'){
      if(!METRIC_KEYS.has(input.metric)||!['published','unavailable','estimated'].includes(input.state)||typeof input.reason!=='string'||input.reason.trim().length<8||input.reason.length>2000)throw new Error('Metric, state and a reason of 8–2000 characters are required');
      if(input.value!==null&&(typeof input.value!=='number'||!Number.isFinite(input.value)))throw new Error('Correction must be numeric or null');
      if(input.state==='unavailable'&&input.value!==null)throw new Error('Unavailable values must be null');
      if(input.state!=='unavailable'&&input.value===null)throw new Error('Published/estimated values require a number');
      if(input.value<0&&!['passes_over_expected','xg_prevented'].includes(input.metric))throw new Error('Negative value is not valid for this metric');
      if(!await first(db,'SELECT id FROM player_appearances WHERE id=?',[input.appearance_id]))throw new Error('Unknown appearance');
      const id=crypto.randomUUID();await run(db,'INSERT INTO stat_corrections VALUES(?,?,?,?,?,?,?,?)',[id,input.appearance_id,input.metric,input.value,input.state,input.reason.trim(),'administrator',iso()]);
      return json({id,created:true},201,true);
    }
    return json({error:'Endpoint not found'},404,true);
  }catch(error){return json({error:error instanceof SyntaxError?'Invalid JSON':error.message},400,admin);}
}
