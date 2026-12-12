import {rows,first,run,upsert,batch,iso} from './db.mjs';
import {retrieve} from './providers/asa.mjs';
import {importResource,refreshDerived,recordFetchFailure} from './importer.mjs';
import {RSL} from './metrics.mjs';
export function retryTime(attempt,error,now=Date.now()){
  const ra=error.retryAfter;let wait=Number(ra)*1000;
  if(!Number.isFinite(wait)||wait<=0)wait=ra?Date.parse(ra)-now:0;
  return new Date(now+Math.max(wait||0,Math.min(24*3600_000,60_000*2**attempt))).toISOString();
}
export async function enqueue(db,id,resource,params,due){const[sql,args]=upsert('collection_jobs',{id,resource,params_json:JSON.stringify(params),due_at:due,status:'pending'},'id',['due_at','params_json']);return run(db,sql+" WHERE collection_jobs.status='pending'",args);}
export async function planJobs(db,now=new Date(),team=RSL){
  const day=now.toISOString().slice(0,10);
  const tasks=[];
  tasks.push([`night:${day}:games:${team}`,'games',{team,startDate:'2026-01-01',endDate:new Date(+now+550*86400_000).toISOString().slice(0,10)},now.toISOString()]);
  tasks.push([`night:${day}:teams`,'teams',{},now.toISOString()],[`night:${day}:players`,'players',{},now.toISOString()]);
  const matches=await rows(db,"SELECT * FROM matches WHERE (home_team_id=? OR away_team_id=?) AND kickoff BETWEEN ? AND ?",[team,team,new Date(+now-3*86400_000).toISOString(),new Date(+now+86400_000).toISOString()]);
  for(const m of matches){
    const kickoff=Date.parse(m.kickoff),end=kickoff+(m.expanded_minutes||120)*60_000;
    for(const offset of [-2,-1,1,6,24]){
      const due=new Date(offset<0?kickoff+offset*3600_000:end+offset*3600_000).toISOString();
      const params={team,startDate:m.kickoff.slice(0,10),endDate:new Date(kickoff+86400_000).toISOString().slice(0,10)};
      for(const resource of offset<0?['games']:['games','xgoals','xpass','goalkeepers','goals-added','goalkeeper-goals-added'])tasks.push([`match:${m.id}:${offset}:${resource}:${team}`,resource,params,due]);
    }
  }
  // Nightly reconciliation includes older gaps/corrections via rotating historical day windows.
  const finished=await rows(db,"SELECT kickoff FROM matches WHERE (home_team_id=? OR away_team_id=?) AND status='finished' ORDER BY kickoff",[team,team]);
  if(finished.length){const index=Math.floor(+now/86400_000)%finished.length;const start=finished[index].kickoff.slice(0,10);for(const resource of ['xgoals','xpass','goalkeepers','goals-added','goalkeeper-goals-added'])tasks.push([`repair:${day}:${team}:${resource}`,resource,{team,startDate:start,endDate:new Date(Date.parse(start)+86400_000).toISOString().slice(0,10)},now.toISOString()]);}
  // Seed newly introduced impact families once for each configured season.
  const seasons=await rows(db,'SELECT id FROM seasons');
  for(const {id:season} of seasons)for(const resource of ['goals-added','goalkeeper-goals-added'])tasks.push([`impact-seed:v1:${team}:${season}:${resource}`,resource,{team,season},now.toISOString()]);
  await batch(db,tasks.map(([id,resource,params,due_at])=>{const[sql,args]=upsert('collection_jobs',{id,resource,params_json:JSON.stringify(params),due_at,status:'pending'},'id',['due_at','params_json']);return [sql+" WHERE collection_jobs.status='pending'"+(id.startsWith('impact-seed:')?" AND collection_jobs.attempts=0":""),args];}));
  return tasks.length;
}
export async function runNextJob(db,{now=new Date(),fetcher=fetch}={}){
  await run(db,"UPDATE collection_jobs SET status='pending',lease_until=NULL,lease_token=NULL WHERE status='running' AND lease_until<?",[now.toISOString()]);
  const job=await first(db,"SELECT * FROM collection_jobs WHERE status='pending' AND due_at<=? ORDER BY due_at LIMIT 1",[now.toISOString()]);
  if(!job)return {status:'idle'};
  const providerLease=await first(db,"INSERT INTO source_rate_limits(source_id,next_allowed_at) VALUES('asa',?) ON CONFLICT(source_id) DO UPDATE SET next_allowed_at=excluded.next_allowed_at WHERE source_rate_limits.next_allowed_at<=? RETURNING next_allowed_at",[new Date(+now+2000).toISOString(),now.toISOString()]);
  if(!providerLease)return {status:'provider-throttled'};
  const token=crypto.randomUUID();
  const claim=await run(db,"UPDATE collection_jobs SET status='running',lease_until=?,lease_token=?,attempts=attempts+1 WHERE id=? AND status='pending'",[new Date(+now+5*60_000).toISOString(),token,job.id]);
  if(!claim.meta.changes)return {status:'claimed-elsewhere'};
  try{
    const params=JSON.parse(job.params_json);let payload;
    try{payload=await retrieve(job.resource,params,fetcher);}catch(error){await recordFetchFailure(db,job.resource,error);throw error;}
    const imported=await importResource(db,job.resource,payload,params);
    if(['xgoals','xpass','goalkeepers','goals-added','goalkeeper-goals-added','players'].includes(job.resource))await refreshDerived(db);
    await run(db,"UPDATE collection_jobs SET status='complete',completed_at=?,lease_until=NULL,lease_token=NULL WHERE id=? AND lease_token=?",[iso(),job.id,token]);
    return {status:'complete',...imported};
  }catch(error){
    if(error.status===429)await run(db,"UPDATE source_rate_limits SET next_allowed_at=? WHERE source_id='asa'",[retryTime(job.attempts+1,error,+now)]);
    const attempts=job.attempts+1,status=attempts>=5||[400,401,403,404].includes(error.status)?'failed':'pending';
    await run(db,'UPDATE collection_jobs SET status=?,due_at=?,last_error=?,lease_until=NULL,lease_token=NULL WHERE id=? AND lease_token=?',[status,retryTime(attempts,error,+now),error.message,job.id,token]);
    return {status,error:error.message,job:job.id};
  }
}
