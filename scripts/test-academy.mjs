import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {draw,assess,blueprint} from '../src/components/academy/paper.js';
import data from '../src/components/academy/bank.json' with {type:'json'};
import {build} from 'esbuild';
const output=await build({entryPoints:['src/lib/server/academy.js'],bundle:true,platform:'browser',format:'esm',write:false});
const {academy}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'));
const sqlite=new DatabaseSync(':memory:');
sqlite.exec(readFileSync('migrations/0004_partner_academy.sql','utf-8'));
const db={prepare(sql){const stmt=sqlite.prepare(sql);return {bind(...a){return {first:()=>stmt.get(...a),all:()=>({results:stmt.all(...a)}),run:()=>({meta:stmt.run(...a)})}}}}};
const origin='https://academy.example';
const call=async(body,cookie='',admin=false,status=200,o=origin)=>{
 const r=await academy(new Request(origin+'/api/academy',{method:'POST',headers:{'content-type':'application/json','X-OC-Academy':'1',origin:o,cookie},body:JSON.stringify(body)}),db,admin);
 assert.equal(r.status,status,body.op);
 assert.match(r.headers.get('Cache-Control'),/no-store/);
 return {...await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]};
};
const enter=key=>call({op:'enter',key});
const list=c=>call({op:'list'},c);
const all=Object.values(data.exams).flat();
assert.equal(new Set(all.map(x=>x.id)).size,1000);assert.equal(new Set(all.map(x=>x.q)).size,1000);
for(const q of all){assert.ok(q.a.length===q.left.length&&q.a.every(i=>q.opts[i]));assert.ok(q.ex.length>8)}
for(const exam of ['A','Z']){
 for(let i=0;i<100;i++){
  const qs=draw(data.exams,exam).map(id=>all.find(q=>q.id===id));
  assert.equal(qs.length,new Set(qs.map(x=>x.case)).size);
  assert.deepEqual(blueprint[exam].map((_,i)=>qs.filter(x=>x.d===i).length),blueprint[exam]);
 }
}
await call({op:'list'},'',false,401);
await call({op:'list'},'',false,403,'https://outside.example');
const org=async label=>enter((await call({op:'partner',label},'',true)).invite);
const a=await org('OC-A'),b=await org('OC-B');
await call({op:'class',track:'P',label:'Winter'},a.cookie);
const group=(await list(a.cookie)).classes[0].id;
const inv={op:'invite',label:'L01',cohort:group};
await call(inv,b.cookie,false,403);
const {invite}=await call(inv,a.cookie);const user=await enter(invite);
await call({op:'enter',key:invite},'',false,401);
const s=(await list(user.cookie)).me.id;
assert.equal((await list(b.cookie)).students.length,0);
await call({op:'progress',lesson:20,done:true},user.cookie);
assert.deepEqual((await list(user.cookie)).done,['20']);
const marks={op:'marks',person:s,lab:80,quiz:80,incident:80,talk:80,project:80,mandatory:1,attendance:16,app:80,zt:80};
for (const c of [b.cookie,user.cookie])await call(marks,c,false,403);
await call({...marks,lab:101},a.cookie,false,400);
await call(marks,a.cookie);
for (let exam of ['A','Z']){
 const test=await call({op:'start',exam},user.cookie);
 assert.equal((await call({op:'start',exam},user.cookie)).id,test.id);
 const answers=Object.fromEntries(test.order.slice(0,exam==='A'?48:68).map(k=>[k,all.find(q=>q.id===k).a]));
 const submit={op:'finish',exam,attempt:test.id,answers,score:100};
 assert.equal((await call(submit,user.cookie)).score,Object.keys(answers).length);
 assert.equal((await call({...submit,answers:{}},user.cookie)).score,Object.keys(answers).length);
}
const result=(await list(a.cookie)).students[0];assert.ok(assess(result,'P').ready);
for(const [k,v] of Object.entries({app:79,zt:79,bestA:47,bestZ:67,mandatory:0,attendance:15}))assert.ok(!assess({...result,[k]:v},'P').ready);
await call({op:'close',cohort:group},a.cookie);
await call({op:'start',exam:'Z'},user.cookie,false,403);
await call({op:'reset',person:s},b.cookie,false,403);
await call({op:'revoke',person:s},a.cookie);
await call({op:'list'},user.cookie,false,401);
await call({op:'enter',key:user.login},'',false,401);
assert.equal((await call({op:'list'},'',true)).partners.length,2);
console.log('PASS 1,000 items, 200 balanced exams, invite, logout, tenant boundaries, grading, thresholds and revocation');

// Exercise the Pages entry point against an isolated test issuer key. No network or real identity.
import {generateKeyPair,exportJWK,SignJWT} from 'jose';
const adminBundle=await build({entryPoints:['functions/admin/api/academy.js'],bundle:true,platform:'browser',format:'esm',write:false});
const {onRequest}=await import('data:text/javascript;base64,'+Buffer.from(adminBundle.outputFiles[0].contents).toString('base64'));
const issuer='https://cloudspacevn.cloudflareaccess.com';
const audience='e550515fd0f5064bc42998e8f6236f3da6376d7aaf2d41916e5e37c8d1180c98';
const {privateKey,publicKey}=await generateKeyPair('RS256');
const originalFetch=globalThis.fetch;
const url='https://onboarding.orangecloud.vn/admin/api/academy';
const fetches=[];
try {
 globalThis.fetch=async input=>{
  fetches.push(String(input));
  return Response.json({keys:[{...await exportJWK(publicKey),kid:'test',alg:'RS256',use:'sig'}]});
 };
 const check=async(status,{iss=issuer,aud=audience,email='owner@class.example',exp='5m',target=url}={})=>{
  const token=await new SignJWT({email}).setProtectedHeader({alg:'RS256',kid:'test'}).setSubject('test-admin').setIssuer(iss).setAudience(aud).setExpirationTime(exp).sign(privateKey);
  const request=new Request(target,{method:'POST',headers:{'content-type':'application/json','X-OC-Academy':'1',origin:new URL(target).origin,'Cf-Access-Jwt-Assertion':token},body:JSON.stringify({op:'list'})});
  const result=await onRequest({request,env:{WORKSHOP_ADMIN_EMAILS:'owner@class.example',ACADEMY:db}});
  assert.equal(result.status,status);
  if(status===200)assert.equal((await result.json()).partners.length,2);
 };
 await check(200);
 assert.deepEqual(fetches,[issuer+'/cdn-cgi/access/certs']);
 for(const opts of [{aud:'other'},{iss:'https://other.example'},{email:'user@class.example'},{target:origin+'/admin/api/academy'},{exp:1}])await check(403,opts);
 console.log('PASS Academy admin Access issuer, certificate URL, audience, email, hostname and expiration');
} finally {globalThis.fetch=originalFetch}

const lessons=JSON.parse(readFileSync('src/components/academy/lessons.json','utf8'));
assert.deepEqual(lessons.slice(0,12).map(l=>l.id),Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0')));
for(const [track,len] of [['E',15],['P',20]]) {
 const course=lessons.slice(0,12).concat(lessons.filter(l=>l.id.startsWith(track)&&l.id.length===3));
 assert.equal(course.length,len);
 assert.equal(course.at(-1).id,track+len);
}
for(const u of lessons){
 assert.equal(u.steps.length,6);
 assert.equal(u.signals.length,3);
 assert.ok(u.refs.every(r=>new URL(r[1]).hostname==='developers.cloudflare.com'));
 for(const k of ['fault','hint','diagnosis','coach','demo','misconception'])assert.ok(!(k in u));
}
for(const q of all) {
 assert.ok(q.less.every(k=>lessons.some(l=>l.id===k)));
 assert.doesNotMatch(q.ex,/[\u1ea0-\u1ef9ĐđưƯơƠ]/u);
}
console.log('PASS English edition, retained cohort codes and lesson links, no private incident prompts');

const foundation=JSON.parse(readFileSync('src/components/academy/foundations.json','utf8'));
assert.equal(Object.keys(foundation).length,26);
for(const {id} of lessons){
 const f=foundation[id];
 assert.equal(f.url,'https://lab-'+id.toLowerCase()+'.orangecloud.vn/');
 assert.equal(f.products.length,3);
 assert.equal(f.exercise.length,2);
 assert.ok(f.products.every(row=>row.length===3 && row.every(Boolean)));
}
await import('../workers/learning-labs/test.mjs');
