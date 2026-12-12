import {batch,upsert,iso} from './db.mjs';
import {DEFAULT_CONFIG} from './ratings.mjs';
export async function bootstrap(db){
  await batch(db,[
    upsert('data_sources',{id:'asa',name:'American Soccer Analysis',url:'https://www.americansocceranalysis.com/',license:'CC BY-SA 4.0',license_url:'https://creativecommons.org/licenses/by-sa/4.0/',enabled:1,notes:'Public documented summary API. Expanded minutes include added time. Primary assists only.'}),
    upsert('data_sources',{id:'manual',name:'Administrator corrections',url:'local:audited-corrections',license:null,license_url:null,enabled:1,notes:'Audited overlays; original provider facts retained.'}),
    ...[['mls-regular','MLS Regular Season','regular'],['mls-playoffs','MLS Cup Playoffs','playoffs'],['other','Other competitions','other']].map(([id,name,stage])=>upsert('competitions',{id,name,stage})),
    ...[
      ['2026','2026', '2026-02-21','2026-12-18','34 regular-season matches; conferences; separate playoff stage.','https://www.mlssoccer.com/news/mls-announces-2026-regular-season-schedule',1],
      ['2027','2027 Sprint','2027-02-19','2027-05-31','14 intra-conference matches; regular season ends May 8; eight playoff teams per conference.','https://www.mlssoccer.com/news/2027-mls-sprint-season-schedule-unveiled',1],
      ['2027-28','2027–28','2027-07-01','2028-05-31','Summer–spring; five divisions of six clubs; single league table. Dates are month bounds pending fixtures.','https://www.mlssoccer.com/news/mls-announces-new-competition-format-for-the-2027-28-mls-season',1]
    ].map(([id,name,start_date,end_date,format,verified_url,format_verified])=>upsert('seasons',{id,name,start_date,end_date,format,verified_url,format_verified})),
    upsert('rating_configurations',{id:DEFAULT_CONFIG.id,name:DEFAULT_CONFIG.name,version:DEFAULT_CONFIG.version,config_json:JSON.stringify(DEFAULT_CONFIG),created_at:iso()},'id',[])
  ]);
}
