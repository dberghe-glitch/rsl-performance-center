import {readFile} from 'node:fs/promises';import {openDatabase} from '../src/local-db.mjs';import {bootstrap} from '../src/bootstrap.mjs';import {importNormalized} from '../src/providers/normalized.mjs';import {refreshDerived} from '../src/importer.mjs';
if(!process.argv[2])throw new Error('Usage: node scripts/import-normalized.mjs /path/to/permitted-feed.json [database]');
const db=openDatabase(process.argv[3]||'data/rsl.sqlite');
try{await bootstrap(db);console.log(await importNormalized(db,JSON.parse(await readFile(process.argv[2],'utf8'))));console.log(await refreshDerived(db));}finally{db.close();}
