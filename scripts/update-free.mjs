import {openDatabase} from '../src/local-db.mjs';
import {collectFree} from '../src/free-collector.mjs';
const args=process.argv.slice(2),arg=(key,fallback)=>args.includes(key)?args[args.indexOf(key)+1]:fallback;
const db=openDatabase(arg('--db','data/rsl.sqlite'));
try{console.log(JSON.stringify(await collectFree(db,{maxRequests:Number(arg('--max-requests','8'))}),null,2));}finally{db.close();}
