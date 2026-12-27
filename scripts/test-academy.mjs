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

// End-to-end practice with the same deterministic station fixtures served by Workers.
sqlite.exec(readFileSync('migrations/0005_academy_studio.sql','utf-8'));
sqlite.exec(readFileSync('migrations/0005_academy_studio.sql','utf-8'));
const {experiments,run}=await import('../workers/learning-labs/cases.mjs');
const oldFetch=globalThis.fetch;
globalThis.fetch=async url=>{
 const u=new URL(url);
 const key=u.hostname.slice(4).split('.')[0].toUpperCase();
 assert.ok(Object.hasOwn(experiments,key));assert.equal(u.hostname,'lab-'+key.toLowerCase()+'.orangecloud.vn');
 const inputs=[...u.pathname.split('/').at(-1)].map(Number);
 return Response.json({trace:{site:key,colo:'SGN'},inputs,sample:run(key,inputs)})
};
const timing=Date.now;
let fake=Date.now();Date.now=()=>fake;
const groupUser=async (org,group,label)=>enter((await call({op:'invite',label,cohort:group},org)).invite);
await call({op:'class',track:'E',label:'Spring'},b.cookie);
const bc=(await list(b.cookie)).classes[0].id,eu=(await groupUser(b.cookie,bc,'SV02')).cookie,pu=user.cookie;
const stationCall=(c,s,status=200)=>call({op:'labOpen',station:s},c,false,status);
const check=(c,row,values,target=0,status=200)=>call({op:'labCheck',station:row.station,rev:row.rev,lease:row.lease,values,target,score:100},c,false,status);
await stationCall(pu,'E13',403);await stationCall(eu,'P13',403);await stationCall(pu,'__proto__',403);
await call({op:'labReport',cohort:group},b.cookie,false,403);
const p1=await stationCall(pu,'EDGE-A'),e1=await stationCall(eu,'EDGE-A');
assert.notEqual(p1.lease,e1.lease);await check(eu,p1,'1111',0,409);await check(pu,p1,'00000',0,400);
const wrong=await check(pu,p1,'0000');assert.ok(wrong.score<80);await check(pu,p1,'1111',0,409);
await check(pu,wrong,'1111',0,429);fake+=1600;
const right=await check(pu,wrong,'1111');assert.equal(right.score,100);
const z=await stationCall(pu,'EDGE-Z');assert.equal((await check(pu,z,'1111')).score,100);
const forgotten=await stationCall(eu,'01');
const oldBefore=await stationCall(pu,'01');assert.equal((await stationCall(pu,'01')).lease,oldBefore.lease);
fake+=14400005;await check(pu,oldBefore,'000',0,409);assert.notEqual((await stationCall(pu,'01')).lease,oldBefore.lease);
for(const [id,params] of Object.entries(experiments)){
 const actor=id.match(/^E\d/)?eu:pu;
 let lab=await stationCall(actor,id);
 const candidates=params.slice(2).reduce((acc,s)=>acc.flatMap(p=>s.split('|').slice(1).map((_,i)=>p+i)),['']);
 assert.ok(lab.targets.length>=2);
 for(let i=0;i<lab.targets.length;i++){
  const key=candidates.find(v=>JSON.stringify(run(id,[...v].map(Number)))===JSON.stringify(lab.targets[i]));
  fake+=1600;lab=await check(actor,lab,key,i);assert.ok(lab.last.pass)
 }
 assert.equal(lab.score,100,id);
}
const report=await call({op:'labReport',cohort:group},a.cookie);
assert.ok(report.rows.every(r=>r.label==='L01'&&r.best===100));
assert.ok(report.rows.length===27);
const recover=await stationCall(pu,'02');
await call({op:'labReset',station:'02',rev:recover.rev,lease:recover.lease},pu);
assert.notEqual((await stationCall(pu,'02')).lease,recover.lease);
const stale=await stationCall(pu,'08');
const before=sqlite.prepare('SELECT COUNT(*) n FROM academy_sandbox WHERE class_id=?').get(bc).n;
await call({op:'close',cohort:group},a.cookie);await stationCall(pu,'08',403);
assert.equal(sqlite.prepare('SELECT COUNT(*) n FROM academy_sandbox WHERE class_id=?').get(group).n,0);
assert.equal(sqlite.prepare('SELECT COUNT(*) n FROM academy_sandbox WHERE class_id=?').get(bc).n,before);
await call({op:'close',cohort:group},a.cookie);await check(pu,stale,'000',0,409);
assert.equal((await call({op:'labReport'},pu)).rows.length,27);
const newtry=await stationCall(eu,'08');
await call({op:'revoke',person:(await list(eu)).me.id},b.cookie);
assert.equal(sqlite.prepare('SELECT COUNT(*) n FROM academy_sandbox WHERE class_id=?').get(bc).n,0);
Date.now=timing;globalThis.fetch=oldFetch;
console.log('PASS 28 workshop stations, two policy apps, leases, bad configurations, server scoring, tenant isolation, reset, close and history');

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

{
 const p=JSON.parse(readFileSync('src/components/academy/practical.json','utf8'));
 const sessions=JSON.parse(readFileSync('src/components/academy/lessons.json','utf8'));
 const products=['A','Z'].flatMap(k=>JSON.parse(readFileSync('src/components/academy/product-'+k+'.json','utf8')));
 let cursor=0,hands=0;
 for (const [start,end,,,type] of p.schedule) {
  assert.equal(start,cursor);assert.ok(end>start);cursor=end;
  if(type==='lab')hands+=end-start;
 }
 assert.equal(cursor,150);assert.equal(hands,90);assert.equal(hands/cursor,.6);
 assert.equal(p.schedule[1][4],'demo');assert.equal(p.schedule[2][4],'lab');
 assert.equal(sessions.length,26);assert.equal(products.length,50);
 for(const {id} of sessions)assert.equal(p.sessions[id].length,3);
 for(const {id} of products)assert.equal(p.products[id].length,2);
 const ends=['03','06','09','12','E15','P15','P18','P20','TTT',...products.filter(x=>Number(x.id.slice(1))%5===0).map(x=>x.id)];
 assert.deepEqual(Object.keys(p.cases).sort(),ends.sort());
 assert.equal(new Set(Object.values(p.cases).map(x=>x[0])).size,19);
 for(const fields of Object.values(p.cases)){assert.equal(fields.length,8);assert.ok(fields.every(x=>x.trim()))}
 assert.ok(!('private' in p));
 console.log('PASS 90 learner minutes, 76 live demos and 19 module incidents');
}
await import('../workers/developer-labs/test.mjs');
