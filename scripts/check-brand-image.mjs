import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {transform} from 'sucrase';import {EventEmitter} from 'node:events';
const source=transform(await readFile('api/brand-image.ts','utf8'),{transforms:['typescript']}).code;const {handleBrandImage}=await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
class Res extends EventEmitter{statusCode=0;body='';setHeader(){}end(s=''){this.body+=s;}}
const req=(body={prompt:'An original unlabelled coffee cup',aspect:'4:5'})=>({method:'POST',headers:{},socket:{remoteAddress:Math.random().toString()},body});
const original=globalThis.fetch;let calls=[];
try{
 globalThis.fetch=async(url,options)=>{calls.push(JSON.parse(options.body));return new Response(JSON.stringify({candidates:[{content:{parts:[{inlineData:{mimeType:'image/png',data:'aGVsbG8='}}]}}]}),{status:200});};
 const good=new Res();await handleBrandImage(req(),good,'fake-key','test-image-model');assert.equal(good.statusCode,200);assert.match(good.body,/data:image\/png;base64/);assert.deepEqual(calls[0].generationConfig.responseModalities,['TEXT','IMAGE']);assert.equal(calls[0].generationConfig.imageConfig.aspectRatio,'4:5');assert.equal(calls.length,1);
 const bad=new Res();await handleBrandImage(req({prompt:'hello',references:[{dataUrl:'https://not-an-embedded-image'}]}),bad,'fake-key');assert.equal(bad.statusCode,400);assert.equal(calls.length,1);
 globalThis.fetch=async()=>{calls.push('busy');return new Response(JSON.stringify({error:{message:'Quota exceeded, limit: 0'}}),{status:429});};const quota=new Res();await handleBrandImage(req(),quota,'fake-key');assert.equal(quota.statusCode,429);assert.equal(JSON.parse(quota.body).unavailable,true);const paused=new Res();await handleBrandImage(req(),paused,'fake-key');assert.equal(paused.statusCode,429);assert.equal(calls.length,2,'Quota failure must not trigger repeated image calls.');
 console.log('Brand image API: one request, structured image output, reference validation and quota circuit protection passed.');
}finally{globalThis.fetch=original;}
