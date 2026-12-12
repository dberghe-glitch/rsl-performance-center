// Deletes only this run's temporary Pages artifact after deployment. The site and
// committed database archive remain. Avoids accumulating billable artifact storage.
const repository=process.env.GITHUB_REPOSITORY,id=process.env.RSL_PAGES_ARTIFACT_ID,token=process.env.GITHUB_TOKEN;
if(!/^[-a-zA-Z0-9_.]+\/[-a-zA-Z0-9_.]+$/.test(repository||'')||!/^\d+$/.test(id||'')||!token)throw new Error('Expected this workflow’s repository, artifact ID and scoped token');
const response=await fetch(`https://api.github.com/repos/${repository}/actions/artifacts/${id}`,{method:'DELETE',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}});
if(![204,404].includes(response.status))throw new Error('Temporary artifact cleanup failed: HTTP '+response.status);
console.log('Temporary Pages artifact removed; deployed files and database archive preserved.');
