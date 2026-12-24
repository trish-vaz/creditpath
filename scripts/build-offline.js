import {readFile,writeFile} from 'node:fs/promises';
const base=new URL('../',import.meta.url);
const read=name=>readFile(new URL(name,base),'utf8');
const [engine,css,app,html]=await Promise.all(['server/engine.js','public/styles.css','public/app.js','public/index.html'].map(read));
const offlineAPI=`let offlineProfile=structuredClone(demo);
try{const saved=localStorage.getItem('creditpath-demo-v2');if(saved)offlineProfile=JSON.parse(saved);}catch{}
async function api(path,body){const result=respond(offlineProfile,path,body);if(result.profile){offlineProfile=result.profile;try{localStorage.setItem('creditpath-demo-v2',JSON.stringify(offlineProfile));}catch{}}return result.payload;}`;
const replacement=app.replace(/^async function api\(path,body\)\{[^\n]*\}/m,offlineAPI);
if(replacement===app)throw Error('API replacement failed');
const js=engine.replace(/^export /gm,'')+'\n;(async()=>{\n'+replacement+'\n})();';
const result=html.replace('<link rel="stylesheet" href="/styles.css">','<style>'+css+'</style>').replace('<script type="module" src="/app.js"></script>','<script>'+js+'</script>');
await writeFile(new URL('CreditPath-Demo.html',base),result);
