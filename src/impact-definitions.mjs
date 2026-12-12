// These are ASA raw Goals Added components, not above-average or g-minus values.
export const IMPACT_FAMILIES={
  'goals-added':{prefix:'gplus',category:'Estimated impact',goalkeeper:false,outfield:true,actions:{Dribbling:'Ball carrying & dribbling',Fouling:'Foul-related actions',Interrupting:'Defensive actions',Passing:'Passing',Receiving:'Receiving',Shooting:'Shooting'}},
  'goalkeeper-goals-added':{prefix:'gk_gplus',category:'Goalkeeper impact',goalkeeper:true,outfield:false,actions:{Claiming:'GK claiming',Fielding:'GK fielding',Handling:'GK handling',Passing:'GK passing',Shotstopping:'GK shot stopping',Sweeping:'GK sweeping'}}
};
export const impactKey=(family,action)=>family.prefix+'_'+action.toLowerCase();
export const IMPACT_METRICS=Object.values(IMPACT_FAMILIES).flatMap(f=>[
  {key:f.prefix+'_total',label:f.goalkeeper?'GK total impact (g+)':'Total impact (g+)'},
  ...Object.entries(f.actions).map(([action,label])=>({key:impactKey(f,action),label:label+' impact (g+)'}))
].map(m=>({...m,category:f.category,goalkeeper:f.goalkeeper,outfield:f.outfield,modelled:true,signed:true,decimals:4,unit:'goals added',ratio:null})));
