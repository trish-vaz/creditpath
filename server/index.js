import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {demo,respond} from './engine.js';
import {aiConfig,chatWithGemini} from './gemini.js';
const root=fileURLToPath(new URL('../public',import.meta.url));
const db=new DatabaseSync(process.env.DB_PATH||fileURLToPath(new URL('../creditpath.sqlite',import.meta.url)));
db.exec('CREATE TABLE IF NOT EXISTS profile(id INTEGER PRIMARY KEY, data TEXT NOT NULL)');
db.prepare('INSERT OR IGNORE INTO profile VALUES(1,?)').run(JSON.stringify(demo));
const load=()=>JSON.parse(db.prepare('SELECT data FROM profile WHERE id=1').get().data);
const save=p=>db.prepare('UPDATE profile SET data=? WHERE id=1').run(JSON.stringify(p));
const json=(res,code,payload)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(payload))};
async function body(req){let data='';for await(const chunk of req){data+=chunk;if(data.length>24000)throw Error('Request too large');}return JSON.parse(data||'{}')}
const server=http.createServer(async(req,res)=>{
 try {
 const url=new URL(req.url,'http://localhost'),p=load();
 if(url.pathname.startsWith('/api/')){
 const endpoint=url.pathname.slice(5);
 if(req.method==='GET'&&endpoint==='profile')return json(res,200,{...respond(p,endpoint).payload,ai:aiConfig()});
 if(req.method!=='POST')return json(res,404,{error:'Not found'});
 const b=await body(req);
 if(endpoint==='chat')return json(res,200,await chatWithGemini(p,b));
 const result=respond(p,endpoint,b);
 if(result.profile)save(result.profile);
 return json(res,200,result.profile?{...result.payload,ai:aiConfig()}:result.payload);
 }
 const names={'/':'index.html','/app.js':'app.js','/styles.css':'styles.css'};
 if(!names[url.pathname])return json(res,404,{error:'Not found'});
 const ext=path.extname(names[url.pathname]),type={'.html':'text/html','.js':'text/javascript','.css':'text/css'}[ext];res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});res.end(await readFile(path.join(root,names[url.pathname])));
 }catch(e){json(res,400,{error:e.message||'Invalid request'})}
});
server.listen(Number(process.env.PORT||4173),'127.0.0.1',()=>console.log('CreditPath running at http://127.0.0.1:'+(process.env.PORT||4173)));
