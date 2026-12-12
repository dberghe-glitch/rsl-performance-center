import {value} from './metrics.mjs';
import {IMPACT_FAMILIES,impactKey} from './impact-definitions.mjs';
export function normalizeImpact(resource,record){
  const family=IMPACT_FAMILIES[resource];
  if(!family||!Array.isArray(record.data))throw new Error('Invalid ASA impact component data');
  if(typeof record.minutes_played!=='number'||!Number.isFinite(record.minutes_played)||record.minutes_played<0)throw new Error('Invalid ASA impact minutes');
  const components=new Map();
  for(const item of record.data){
    if(!Object.hasOwn(family.actions,item.action_type)||components.has(item.action_type))throw new Error('Unknown or duplicate ASA impact action type');
    if(item.goals_added_raw!=null&&(typeof item.goals_added_raw!=='number'||!Number.isFinite(item.goals_added_raw)))throw new Error('Invalid ASA raw impact value');
    if(item.count_actions!=null&&(!Number.isInteger(item.count_actions)||item.count_actions<0))throw new Error('Invalid ASA impact action count');
    components.set(item.action_type,item);
  }
  const stats={},keys=[];
  for(const action of Object.keys(family.actions)){
    const item=components.get(action),key=impactKey(family,action);keys.push(key);
    stats[key]=value(item?.goals_added_raw,'published',{minutes:record.minutes_played,actions:item?.count_actions??null,note:'ASA model estimate; raw net value, not above-average.'});
  }
  const complete=keys.every(k=>stats[k].value!=null);
  stats[family.prefix+'_total']=value(complete?Math.round(keys.reduce((sum,k)=>sum+stats[k].value,0)*1e8)/1e8+0:null,'calculated',{minutes:record.minutes_played,inputs:keys,note:'Sum of all six ASA raw components; combines gains and losses.'});
  // Source minutes belong to this model, not a replacement for appearance minutes.
  return stats;
}
