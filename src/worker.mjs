import {api,secure,json} from './api.mjs';
import {runNextJob,planJobs} from './jobs.mjs';
export default {
  async fetch(request,env){
    if(new URL(request.url).pathname.startsWith('/api/')){if(!env.DB)return json({error:'Database is not configured'},503);return api(request,env);}
    return secure(await env.ASSETS.fetch(request));
  },
  async scheduled(controller,env,ctx){
    if(env.CLOUD_UPDATES_ACTIVE!=='true')return;
    ctx.waitUntil((async()=>{if(controller.cron==='0 8 * * *')await planJobs(env.DB,new Date(controller.scheduledTime));else await runNextJob(env.DB);})());
  }
};
