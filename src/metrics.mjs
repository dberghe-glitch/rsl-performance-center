import {IMPACT_METRICS} from './impact-definitions.mjs';
const groups = {
  General: ['minutes','starts','sub_appearances','goals','assists','xg','xa'],
  Passing: ['passes_attempted','passes_completed','passes_unsuccessful','pass_accuracy','forward_passes','backward_passes','progressive_passes','key_passes','through_balls','long_balls_attempted','long_balls_completed','crosses_attempted','crosses_completed','chances_created','big_chances_created','passes_final_third','passes_penalty_area','passes_over_expected'],
  Possession: ['duels','duels_won','duels_lost','duel_win_pct','ground_duels','aerial_duels','aerial_duel_win_pct','dribbles_attempted','dribbles_completed','dribble_success','possession_lost','dispossessions','recoveries','touches','touches_box'],
  Attacking: ['shots','shots_on_target','shots_off_target','blocked_shots','shooting_accuracy','conversion_rate','big_chances_missed'],
  Defending: ['tackles_attempted','tackles_won','tackle_success','interceptions','clearances','blocks','defensive_recoveries','errors_shot','errors_goal','fouls_committed','fouls_suffered','yellow_cards','red_cards'],
  Goalkeeping: ['saves','save_pct','shots_faced','goals_conceded','clean_sheets','xg_prevented','penalties_faced','penalties_saved','crosses_claimed','distribution_accuracy','long_ball_accuracy','sweeper_actions'],
};
const labels={minutes:'Minutes (incl. added time)',assists:'Primary assists',xg:'Expected goals',xa:'Expected primary assists',pass_accuracy:'Pass accuracy',shooting_accuracy:'Shooting accuracy',passes_over_expected:'Passes completed above expected',xg_prevented:'Expected goals prevented',duel_win_pct:'Duels won %',save_pct:'Save percentage'};
const ratios={pass_accuracy:['passes_completed','passes_attempted'],shooting_accuracy:['shots_on_target','shots'],conversion_rate:['goals','shots'],duel_win_pct:['duels_won','duels'],dribble_success:['dribbles_completed','dribbles_attempted'],tackle_success:['tackles_won','tackles_attempted'],save_pct:['saves','shots_faced'],long_ball_accuracy:['long_balls_completed','long_balls_attempted'],distribution_accuracy:['passes_completed','passes_attempted']};
export const METRICS=[...Object.entries(groups).flatMap(([category,keys])=>keys.map(key=>({key,category,label:labels[key]||key.replaceAll('_',' ').replace(/^./,s=>s.toUpperCase()),ratio:ratios[key]||null,goalkeeper:category==='Goalkeeping'}))),...IMPACT_METRICS];
export const applicable=(metric,position)=>!(metric.goalkeeper&&position!=='GK'||metric.outfield&&position==='GK');
export const METRIC_KEYS=new Set(METRICS.map(m=>m.key));
export const RSL='asa:a2lqR4JMr0';
export function value(n,state='published',extra={}){return n!==null&&n!==undefined&&Number.isFinite(Number(n))?{value:Number(n),state,...extra}:{value:null,state:'unavailable',...extra};}
export function derive(stats,{goalkeeper=false}={}){
  const out={...stats};
  const evidence=keys=>{const inputs=keys.map(k=>out[k]);const sources=[...new Set(inputs.flatMap(s=>s?.sources||[s?.source]).filter(Boolean))];return {inputs:keys,sources,source:sources.length===1?sources[0]:sources.length?'mixed':undefined,input_evidence:keys.map(k=>({metric:k,source:out[k]?.source,raw_id:out[k]?.raw_id,retrieved_at:out[k]?.retrieved_at})),retrieved_at:inputs.map(s=>s?.retrieved_at).filter(Boolean).sort().at(-1)};};
  const state=keys=>keys.some(k=>out[k]?.state==='estimated')?'estimated':'calculated';
  const compatible=(n,d)=>!out[n]?.source||!out[d]?.source||out[n].source===out[d].source||[out[n].source,out[d].source].includes('manual');
  for(const [key,[n,d]] of Object.entries(ratios))if((key!=='distribution_accuracy'||goalkeeper)&&compatible(n,d)&&out[key]?.value==null&&out[n]?.value!=null&&out[d]?.value>0)out[key]=value(100*out[n].value/out[d].value,state([n,d]),evidence([n,d]));
  if(compatible('passes_attempted','passes_completed')&&out.passes_attempted?.value!=null&&out.passes_completed?.value!=null)out.passes_unsuccessful=value(out.passes_attempted.value-out.passes_completed.value,state(['passes_attempted','passes_completed']),evidence(['passes_attempted','passes_completed']));
  if(compatible('duels','duels_won')&&out.duels?.value!=null&&out.duels_won?.value!=null)out.duels_lost=value(out.duels.value-out.duels_won.value,state(['duels','duels_won']),evidence(['duels','duels_won']));
  return out;
}
export function aggregate(rows){
  const result={};
  for(const metric of METRICS.filter(x=>!x.ratio)){
    const eligible=rows.filter(r=>applicable(metric,r.position||r.primary_position));
    const observed=eligible.map(r=>({row:r,stat:r.stats?.[metric.key]})).filter(x=>x.stat?.value!=null);
    const modelMinutes=metric.modelled?{minutes:observed.reduce((n,x)=>n+(x.stat.minutes??x.row.minutes??x.row.stats?.minutes?.value??0),0)}:{};
    const values=observed.map(x=>x.stat);
    result[metric.key]=values.length?value(values.reduce((a,x)=>a+x.value,0),values.some(x=>x.state==='estimated')?'estimated':'calculated',{...modelMinutes,collected:values.filter(x=>x.state!=='estimated').length,expected:eligible.length,partial:values.length<eligible.length,sources:[...new Set(values.map(x=>x.source).filter(Boolean))]}):{value:null,state:eligible.length?'unavailable':'inapplicable',collected:0,expected:eligible.length,...modelMinutes};
  }
  const derived=derive(result);
  for(const m of METRICS.filter(x=>x.ratio)){
    if(m.goalkeeper&&!rows.every(r=>(r.position||r.primary_position)==='GK')){derived[m.key]={value:null,state:'inapplicable'};continue;}
    const [n,d]=m.ratio;
    // Ratios must use numerator and denominator from the same observed matches.
    const paired=rows.filter(r=>r.stats?.[n]?.value!=null&&r.stats?.[d]?.value!=null&&(!r.stats[n].source||!r.stats[d].source||r.stats[n].source===r.stats[d].source||[r.stats[n].source,r.stats[d].source].includes('manual')));
    const num=paired.reduce((a,r)=>a+r.stats[n].value,0),den=paired.reduce((a,r)=>a+r.stats[d].value,0);
    derived[m.key]=den>0?value(num/den*100,paired.some(r=>r.stats[n].state==='estimated'||r.stats[d].state==='estimated')?'estimated':'calculated',{collected:paired.length,expected:rows.length,partial:paired.length<rows.length,inputs:[n,d]}):{value:null,state:'unavailable',collected:0,expected:rows.length};
  }
  return derived;
}
export function displayValue(stat,minutes,mode='total',metric){
  if(stat?.value==null)return null;
  const info=METRICS.find(m=>m.key===metric),denominator=info?.modelled?(stat.minutes??minutes):minutes;
  if(mode==='per90'&&!info?.ratio&&metric!=='minutes')return denominator>0?stat.value*90/denominator:null;
  return stat.value;
}
