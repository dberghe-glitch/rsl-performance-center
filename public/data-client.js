// Read-only transport shared by the static site and the preserved local API.
export function createDataClient({baseUrl,staticMode=false,fetcher=fetch}){
  const base=new URL('./',baseUrl),packets=new Map();let manifestPromise;
  const error=(message,status=400)=>Object.assign(new Error(message),{status});
  async function load(relative){
    const url=new URL(relative,base);if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname))throw error('Data URL is outside this site');
    const response=await fetcher(url.href,{cache:'no-cache'});
    if(!response.ok)throw error('Published records could not be loaded. Reconnect and refresh.',response.status);
    return {data:await response.json(),offline:response.headers.get('X-RSL-Offline')==='true'};
  }
  async function catalog(fresh=false){
    if(fresh||!manifestPromise)manifestPromise=load('data/manifest.json').then(result=>{if(result.data.schemaVersion!==1||!Array.isArray(result.data.scopes))throw error('Unsupported published data format');return result;}).catch(e=>{manifestPromise=undefined;throw e;});
    return manifestPromise;
  }
  async function packet(filters,retry=true){
    const catalogResult=await catalog(),manifest=catalogResult.data;
    const key=[filters.team||manifest.team,filters.season,filters.competition].join('|');
    const entry=manifest.scopes.find(s=>s.key===key);if(!entry)throw error('No published records for this selection',404);
    const cacheKey=manifest.revision+'|'+key;
    if(!packets.has(cacheKey))packets.set(cacheKey,load(entry.path).then(result=>{
      if(result.data.revision!==manifest.revision)throw error('The published data changed while loading',409);
      return {...result,offline:result.offline||catalogResult.offline};
    }).catch(e=>{packets.delete(cacheKey);throw e;}));
    try{return await packets.get(cacheKey);}catch(e){if(retry&&[404,409].includes(e.status)){await catalog(true);return packet(filters,false);}throw e;}
  }
  async function get(path,query=new URLSearchParams()){
    const request=new URL(path.replace(/^\//,''),base);
    for(const [key,val]of query)if(!request.searchParams.has(key))request.searchParams.set(key,val);
    if(!staticMode){const response=await fetcher(request.href);if(!response.ok)throw error((await response.json().catch(()=>({}))).error||'Unable to load records',response.status);return {data:await response.json(),offline:response.headers.get('X-RSL-Offline')==='true'};}
    if(request.pathname.includes('/api/admin/'))throw error('This free site is read-only',403);
    const route=request.pathname.slice(base.pathname.length);
    const filters={team:request.searchParams.get('team')||undefined,season:request.searchParams.get('season')||'2026',competition:request.searchParams.get('competition')||'regular'};
    if(!/^\d{4}(-\d{2,4})?$/.test(filters.season)||!['regular','playoffs','combined'].includes(filters.competition))throw error('Invalid filters');
    if(route==='api/health'){
      const {data:m,offline}=await catalog();return {data:{status:'ok',mode:'static',cloudUpdatesActive:false,pipeline:m.pipeline,builtAt:m.generatedAt,revision:m.revision,capabilities:m.capabilities,budget:0},offline};
    }
    const scoped=await packet(filters),p=scoped.data;
    if(route==='api/snapshot')return {data:structuredClone(p.snapshot),offline:scoped.offline};
    if(route==='api/appearances')return {data:structuredClone(p.appearances),offline:scoped.offline};
    if(route.startsWith('api/players/')){
      const id=decodeURIComponent(route.slice('api/players/'.length)),player=p.snapshot.players.find(p=>p.id===id);
      if(!player)throw error('Player not found in selected scope',404);
      return {data:structuredClone({...player,matches:p.appearances.filter(a=>a.player_id===id)}),offline:scoped.offline};
    }
    if(route.startsWith('api/matches/')){
      const id=decodeURIComponent(route.slice('api/matches/'.length));
      let candidate=await packet({...filters,competition:'combined'});
      if(!candidate.data.snapshot.matches.some(m=>m.id===id)){
        const {data:m}=await catalog();for(const season of m.seasons){if(season===filters.season)continue;const other=await packet({...filters,season,competition:'combined'});if(other.data.snapshot.matches.some(m=>m.id===id)){candidate=other;break;}}
      }
      const match=candidate.data.snapshot.matches.find(m=>m.id===id);if(!match)throw error('Match not found',404);
      return {data:structuredClone({match,appearances:candidate.data.appearances.filter(a=>a.match_id===id),lineupStatus:'Recorded participants and match roles; confirmed starts and substitution times are unavailable.'}),offline:candidate.offline};
    }
    if(route==='api/compare'){
      const ids=[...new Set((request.searchParams.get('ids')||'').split(',').filter(Boolean))];if(ids.length<2||ids.length>4)throw error('Choose two to four different players');
      return {data:structuredClone(p.snapshot.players.filter(p=>ids.includes(p.id))),offline:scoped.offline};
    }
    throw error('Read-only route not found',404);
  }
  return {get,refresh:()=>{manifestPromise=undefined;packets.clear();},staticMode};
}
