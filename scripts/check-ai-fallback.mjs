import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {EventEmitter} from 'node:events';
import {transform} from 'sucrase';
const source=transform(await readFile('api/ai.ts','utf8'),{transforms:['typescript']}).code;
const {handleAi}=await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
class Res extends EventEmitter{headers={};statusCode=0;body='';headersSent=false;writableEnded=false;setHeader(k,v){this.headers[k]=v;}write(v){this.headersSent=true;this.body+=v;}end(v=''){this.body+=v;this.writableEnded=true;}}
const request=(effort='good')=>({method:'POST',headers:{},socket:{remoteAddress:`test-${effort}`},body:{system:'Return valid JSON',prompt:'A fictional coffee film',task:'planning',effort,maxTokens:1000}});
const original=globalThis.fetch;let calls=[];
try{
 globalThis.fetch=async(url,options)=>{calls.push({url,body:JSON.parse(options.body)});if(String(url).includes('freemodel'))throw new TypeError('simulated transport failure');return new Response(JSON.stringify({candidates:[{content:{parts:[{text:'private thought',thought:true},{text:'{"title":"Coffee"}'}]}}]}),{status:200});};
 const res=new Res();await handleAi(request(),res,undefined,'fake-gemini','fake-freemodel','freemodel');assert.equal(res.statusCode,200);assert.equal(res.headers['X-AI-Fallback'],'gemini');assert.equal(calls.length,2);assert.match(res.body,/Coffee/);assert.ok(!res.body.includes('private thought'));assert.equal(calls[1].body.generationConfig.responseMimeType,'application/json');
 calls=[];const best=new Res();await handleAi(request('best'),best,undefined,'fake-gemini','fake-freemodel','freemodel');assert.equal(best.statusCode,503);assert.equal(calls.length,1);assert.ok(!calls.some(c=>String(c.url).includes('googleapis')));
 calls=[];globalThis.fetch=async(url,options)=>{calls.push({url});return new Response(JSON.stringify({error:{message:'Invalid credentials'}}),{status:401});};const denied=new Res();await handleAi(request('good'),denied,undefined,'fake-gemini','fake-freemodel','freemodel');assert.equal(denied.statusCode,401);assert.equal(calls.length,1);
 calls=[];const cancelled=new Res();globalThis.fetch=async(url)=>{calls.push({url});cancelled.emit('close');throw new DOMException('Cancelled','AbortError');};await handleAi(request('good'),cancelled,undefined,'fake-gemini','fake-freemodel','freemodel');assert.equal(calls.length,1);assert.equal(cancelled.body,'');
 console.log('AI fallback: default transport failure, JSON output, thought filtering, higher-effort selection and credential errors passed.');
}finally{globalThis.fetch=original;}
