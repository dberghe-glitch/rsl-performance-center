export const DEFAULT_CONFIG={
  id:'rsl-v1',name:'RSL role rating',version:1,minMinutes:30,minCoverage:.7,minDimensions:3,minSeasonRatedFraction:.6,
  // Absolute benchmarks avoid misleading percentiles in a small club sample.
  features:{goals:[.65,'per90'],xg:[.6,'per90'],xa:[.4,'per90'],key_passes:[3,'per90'],pass_accuracy:[100,'percent'],passes_over_expected:[4,'signed90'],duel_win_pct:[100,'percent'],tackles_won:[4,'per90'],interceptions:[3,'per90'],clearances:[7,'per90'],recoveries:[10,'per90'],shots_on_target:[2,'per90'],save_pct:[100,'percent'],xg_prevented:[1,'signed90'],crosses_claimed:[3,'per90']},
  roles:{
    GK:{save_pct:.3,xg_prevented:.3,pass_accuracy:.15,crosses_claimed:.15,clearances:.1},
    CB:{pass_accuracy:.15,passes_over_expected:.1,duel_win_pct:.25,tackles_won:.15,interceptions:.15,clearances:.2},
    FB:{pass_accuracy:.1,duel_win_pct:.2,tackles_won:.2,interceptions:.15,xa:.2,key_passes:.15},
    DM:{pass_accuracy:.15,passes_over_expected:.15,duel_win_pct:.2,tackles_won:.2,interceptions:.2,recoveries:.1},
    CM:{pass_accuracy:.15,passes_over_expected:.15,duel_win_pct:.15,recoveries:.15,xa:.2,key_passes:.2},
    AM:{pass_accuracy:.1,duel_win_pct:.1,xa:.3,key_passes:.25,xg:.15,goals:.1},
    W:{duel_win_pct:.1,xa:.2,key_passes:.2,xg:.2,goals:.2,shots_on_target:.1},
    ST:{goals:.3,xg:.25,shots_on_target:.15,xa:.1,key_passes:.1,duel_win_pct:.1}
  }
};
export function rate(stats,position,minutes,config=DEFAULT_CONFIG){
  const weights=config.roles[position];
  if(!weights)return {value:null,confidence:0,reason:'Match role unavailable',config:config.id};
  const available=Object.entries(weights).filter(([key])=>stats[key]?.value!=null&&['published','calculated'].includes(stats[key]?.state));
  const total=Object.values(weights).reduce((a,x)=>a+x,0);
  const coverage=available.reduce((a,[,w])=>a+w,0)/total;
  if(minutes<config.minMinutes||coverage<config.minCoverage||available.length<config.minDimensions)return {value:null,confidence:coverage,reason:minutes<config.minMinutes?'Insufficient minutes':'Insufficient role-specific coverage',config:config.id};
  let score=0,weight=0;
  for(const [key,w]of available){const [benchmark,kind]=config.features[key];let v=stats[key].value;if(kind==='per90'||kind==='signed90')v*=90/minutes;let normalized=kind==='signed90'?.5+v/(2*benchmark):v/benchmark;score+=Math.max(0,Math.min(1,normalized))*w;weight+=w;}
  return {value:Math.round((3+7*score/weight)*100)/100,confidence:coverage,reason:null,config:config.id,features:available.map(([k])=>k)};
}
