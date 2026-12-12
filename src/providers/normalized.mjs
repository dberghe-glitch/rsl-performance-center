import {batch,first,run,upsert,sha,iso} from '../db.mjs';
import {METRIC_KEYS,derive} from '../metrics.mjs';
// Provider-neutral adapter contract. Sources must supply explicit canonical IDs;
// entity reconciliation is deliberate and never based on a fuzzy name match.
export async function importNormalized(db,feed){
  const source=feed.source;
  if(feed.schemaVersion!==1||!source?.permissionConfirmed||!/^[-a-z0-9_]{2,50}$/.test(source.id)||['asa','manual'].includes(source.id)||!source.name||!source.license||!source.licenseUrl||!source.url)throw new Error('A versioned feed and explicit permitted source/license are required');
  for(const url of [source.url,source.licenseUrl])if(new URL(url).protocol!=='https:')throw new Error('Source links must use HTTPS');
  const text=JSON.stringify(feed);if(text.length>1_900_000)throw new Error('Normalized feed too large; split into batches under 1.9 MB');
  const retrievedAt=feed.retrievedAt;if(!retrievedAt||!Number.isFinite(Date.parse(retrievedAt)))throw new Error('Source retrieval date required');
  const rawId=source.id+':'+await sha(text),historyId=crypto.randomUUID();
  await run(db,...upsert('data_sources',{id:source.id,name:source.name,url:source.url,license:source.license,license_url:source.licenseUrl,enabled:1,notes:'Explicitly permitted normalized feed; canonical IDs supplied by adapter.'}));
  await run(db,'INSERT INTO import_history(id,source_id,resource,started_at,status) VALUES(?,?,?,?,?)',[historyId,source.id,'normalized-feed',iso(),'running']);
  try{
    const commands=[upsert('raw_source_records',{id:rawId,source_id:source.id,url:source.url,retrieved_at:retrievedAt,content_hash:await sha(text),body:text},'id',[])];
    for(const mapping of feed.mappings||[]){
      const table={player:'players',team:'teams',match:'matches'}[mapping.entityType];if(!table||!await first(db,`SELECT id FROM ${table} WHERE id=?`,[mapping.canonicalId]))throw new Error('Alias requires an existing canonical entity');
      const existing=await first(db,'SELECT canonical_id FROM entity_aliases WHERE source_id=? AND entity_type=? AND external_id=?',[source.id,mapping.entityType,mapping.externalId]);if(existing&&existing.canonical_id!==mapping.canonicalId)throw new Error('Alias reassignment requires explicit identity review');
      commands.push(upsert('entity_aliases',{source_id:source.id,entity_type:mapping.entityType,external_id:mapping.externalId,canonical_id:mapping.canonicalId},'source_id,entity_type,external_id',[]));
    }
    for(const appearance of feed.appearances||[]){
      const original=await first(db,'SELECT * FROM player_appearances WHERE id=?',[appearance.appearanceId]);
      if(!original)throw new Error('Unknown canonical appearance; import team, player, match and appearance identity before stats');
      const stats={};
      for(const[key,s]of Object.entries(appearance.stats||{})){
        if(!METRIC_KEYS.has(key)||!['published','calculated','unavailable','estimated'].includes(s.state)||s.value!==null&&(typeof s.value!=='number'||!Number.isFinite(s.value)))throw new Error('Invalid metric or evidence state');
        if(s.state==='unavailable'&&s.value!==null||s.state!=='unavailable'&&s.value===null)throw new Error('Value and evidence state disagree');
        if(s.value<0&&!['passes_over_expected','xg_prevented'].includes(key))throw new Error('Invalid negative metric');
        if(s.state==='calculated'&&!s.inputs?.length)throw new Error('Calculated values require documented inputs');
        stats[key]={...s};
      }
      commands.push(upsert('player_match_statistics',{appearance_id:original.id,source_id:source.id,family:'normalized',values_json:JSON.stringify(derive(stats,{goalkeeper:original.position==='GK'})),raw_id:rawId,retrieved_at:retrievedAt},'appearance_id,source_id,family'));
      for(const rating of appearance.providerRatings||[]){if(!rating.name||!Number.isFinite(rating.value)||!Number.isFinite(rating.scale)||rating.scale<=0||rating.value<0||rating.value>rating.scale)throw new Error('Invalid provider rating scale');commands.push(upsert('provider_ratings',{appearance_id:original.id,source_id:source.id,name:rating.name,value:rating.value,scale:rating.scale,raw_id:rawId,retrieved_at:retrievedAt},'appearance_id,source_id,name'));}
    }
    commands.push(['UPDATE import_history SET finished_at=?,status=?,records=?,raw_id=? WHERE id=?',[iso(),'success',feed.appearances?.length||0,rawId,historyId]]);
    await batch(db,commands);return {source:source.id,records:feed.appearances?.length||0,rawId};
  }catch(error){await run(db,'UPDATE import_history SET status=?,finished_at=?,error=? WHERE id=?',['failed',iso(),error.message,historyId]);throw error;}
}
