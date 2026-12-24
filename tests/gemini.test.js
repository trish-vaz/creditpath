import test from 'node:test';
import assert from 'node:assert/strict';
import {demo} from '../server/engine.js';
import {chatWithGemini,creditContext,aiConfig} from '../server/gemini.js';
const env={GEMINI_API_KEY:'test-synthetic-key',GEMINI_MODEL:'gemini-3.8-flash'};
test('without a key assistant is explicitly rule-based and makes no network request',async()=>{
 const r=await chatWithGemini(demo,{question:'What is my credit usage?'},{env:{},fetchImpl:()=>{throw Error('unexpected call')}});
 assert.equal(r.source,'rules');assert.match(r.answer,/60%/);
});
test('Gemini receives grounded profile and history, then labels model answer',async()=>{
 let request;
 const r=await chatWithGemini(demo,{question:'Can you explain that another way?',history:[{role:'user',text:'What is credit usage?'},{role:'bot',text:'You have 60% usage.'}]},{env,fetchImpl:async(url,opts)=>{
 request={url,opts};return {ok:true,json:async()=>({candidates:[{content:{parts:[{thought:true,text:'hidden'},{text:'You have used 60% of your combined limits.'}]}}]})};
 }});
 assert.equal(r.source,'gemini');assert.equal(r.answer,'You have used 60% of your combined limits.');
 assert.match(request.url,/gemini-3\.8-flash:generateContent$/);assert.equal(request.opts.headers['x-goog-api-key'],env.GEMINI_API_KEY);
 const b=JSON.parse(request.opts.body);assert.equal(b.contents[1].role,'model');assert.match(b.systemInstruction.parts[0].text,/"percent":60/);assert.ok(!request.opts.body.includes('Aarav'));assert.ok(!request.opts.body.includes('4821'));
});
test('quota failures use labeled fallback',async()=>{
 const r=await chatWithGemini(demo,{question:'What is my credit usage?'},{env,fetchImpl:async()=>({ok:false,status:429})});
 assert.equal(r.source,'rules');assert.match(r.notice,/quota/);
});
test('network failure returns safe fallback without exposing API key',async()=>{
 const r=await chatWithGemini(demo,{question:'What is my credit usage?'},{env,fetchImpl:async()=>{throw Error(env.GEMINI_API_KEY)}});
 assert.equal(r.source,'rules');assert.ok(!JSON.stringify(r).includes(env.GEMINI_API_KEY));
});
test('invalid input is rejected before contacting API',async()=>assert.rejects(chatWithGemini(demo,{question:''},{env,fetchImpl:()=>{throw Error('unexpected network request')}}),/question/));
test('empty model response falls back',async()=>{
 const r=await chatWithGemini(demo,{question:'What is my credit usage?'},{env,fetchImpl:async()=>({ok:true,json:async()=>({candidates:[]})})});
 assert.equal(r.source,'rules');
});
test('overloaded Gemini model switches to alternate model and returns real provider label',async()=>{
 let calls=[];
 const r=await chatWithGemini(demo,{question:'Why is my score low?'},{env,sleep:async()=>{},fetchImpl:async(url)=>{calls.push(url);return calls.length===1?{ok:false,status:503}:{ok:true,json:async()=>({candidates:[{content:{parts:[{text:'A grounded answer'}]}}]})}}});
 assert.equal(calls.length,2);assert.notEqual(calls[0],calls[1]);assert.equal(r.source,'gemini');assert.equal(r.model,'gemini-3.6-flash');
});
test('persistent 503 returns labeled fallback after three attempts',async()=>{
 let count=0;
 const r=await chatWithGemini(demo,{question:'What is my credit usage?'},{env,sleep:async()=>{},fetchImpl:async()=>{count++;return {ok:false,status:503}}});
 assert.equal(count,3);assert.equal(r.source,'rules');assert.match(r.notice,/503/);
});
test('invalid key is not retried',async()=>{
 let count=0;const r=await chatWithGemini(demo,{question:'What is my credit usage?'},{env,sleep:async()=>{},fetchImpl:async()=>{count++;return {ok:false,status:401}}});assert.equal(count,1);assert.match(r.notice,/authentication/);
});
