import {openDatabase} from '../src/local-db.mjs';import {planJobs,runNextJob} from '../src/jobs.mjs';import {bootstrap} from '../src/bootstrap.mjs';
const db=openDatabase(process.env.RSL_DATABASE||'data/rsl.sqlite');
try{await bootstrap(db);if(process.argv.includes('--plan'))console.log('Planned:',await planJobs(db));else console.log(await runNextJob(db));}finally{db.close();}
