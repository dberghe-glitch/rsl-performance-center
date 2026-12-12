import {openDatabase} from '../src/local-db.mjs';
import {bootstrap} from '../src/bootstrap.mjs';
import {importResource} from '../src/importer.mjs';
// SYNTHETIC TEST FIXTURES. These identifiers never enter the production database.
export const team='TESTTEAM',opponent='TESTOPP',player='TESTPLAYER',game='TESTGAME';
export const payload=(records,resource='test')=>({records,text:JSON.stringify(records),url:'https://fixtures.invalid/'+resource,retrievedAt:'2026-12-12T12:00:00.000Z'});
export async function fixtureDb(){const db=openDatabase(':memory:');await bootstrap(db);await importResource(db,'teams',payload([{team_id:team,team_name:'TEST RSL',team_abbreviation:'TST'},{team_id:opponent,team_name:'TEST Opponent',team_abbreviation:'OPP'}],'teams'));await importResource(db,'games',payload([{game_id:game,season_name:'2026',home_team_id:team,away_team_id:opponent,date_time_utc:'2026-12-10 20:00:00 UTC',home_score:2,away_score:1,status:'FullTime',knockout_game:false}],'games'),{team});return db;}
export const xg=(extra={})=>({player_id:player,game_id:game,team_id:team,general_position:'CM',minutes_played:95,shots:2,shots_on_target:1,goals:1,xgoals:.7,key_passes:3,primary_assists:1,xassists:.4,...extra});
