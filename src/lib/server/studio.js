import {experiments,run} from '../../../workers/learning-labs/cases.mjs';

// Two small HTTP applications. The input actors and routes are synthetic.
// A configuration is evaluated per student. It is never a zone ruleset.
const workshops={
 'EDGE-A':['Checkout policy','Apply configuration',
 'Rewrite|Off|/old to /order','Block marked POST|All paths|/order only|Off',
 'Shared objects|All GETs|/public only|None','Cache identity|Ignore variant|Include variant'],
 'EDGE-Z':['Staff portal','Apply configuration',
 'Audience|All users|Employees only|Vendors only','Device|Ignore|Require fresh',
 'Upstream|8081|8080','Inspect synthetic marker|Off|Upload only|All paths']
};
const product=Object.freeze({...experiments,...workshops});
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const evaluate=(station,params)=>run(station,Array.from(params,Number));
const matches=(actual,desired)=>Object.keys(desired).length===Object.keys(actual).length&&Object.entries(desired).every(([k,x])=>Object.hasOwn(actual,k)&&actual[k]===x);
function scenarios(s){
 const inputs=product[s].slice(2).map(a=>a.split('|').slice(1));
 const variants=inputs.reduce((rows,values)=>rows.flatMap(x=>values.map((_,i)=>x+i)),['']);
 const unique=new Map();
 for(const key of variants){const out=evaluate(s,key);unique.set(JSON.stringify(out),out)}
 const set=[...unique.values()];
 for(let i=set.length-1;i>0;i--){
  const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);
  [set[i],set[j]]=[set[j],set[i]];
 }
 return set.slice(0,4)
}
const probes={
 'EDGE-A':[
  ['POST /old · marked','/old','marked',403,'blocked'],
  ['POST /help · marked','/help','marked',200,'help'],
  ['POST /order · clean','/order','clean',201,'created'],
  ['GET /private · buyer B','/private','B',200,'private B'],
  ['GET /public · fr after en','/public','fr',200,'public fr'],
  ['GET /public · repeat','/public','en',200,'reused en']
 ],
 'EDGE-Z':[
  ['Vendor · fresh','/app','vendor',403,'identity'],
  ['Employee · stale','/app','stale',403,'posture'],
  ['Employee · fresh','/app','staff',200,'connected'],
  ['Clean submission','/upload','staff',201,'accepted'],
  ['Marked submission','/upload','marker',403,'inspection'],
  ['Help page · marked control','/help','marker',200,'connected']
 ]
};
function http(site,conf,path,actor){
 const [a,b,c,d]=Array.from(conf,Number);
 const request=new Request('https://training.invalid'+path,{method:actor==='marked'||actor==='clean'||path==='/upload'?'POST':'GET',headers:{'X-Training-Actor':actor}});
 const respond=(status,body)=>new Response(body,{status,headers:{'cache-control':'private, no-store'}});
 const mark=request.headers.get('X-Training-Actor');
 let route=new URL(request.url).pathname;
 if(site==='EDGE-A'){
  if(a&&route==='/old')route='/order';
  if(request.method==='POST'){
   if(mark==='marked'&&(b===0||b===1&&route==='/order'))return respond(403,'blocked');
   return route==='/order'?respond(201,'created'):route==='/help'?respond(200,'help'):respond(404,'missing');
  }
  // Start each case with the same synthetic first reader.
  const store=new Map();
  const read=who=>{
   const key=route+(route==='/public'&&d?'/'+who:'');
   if(store.has(key))return 'reused '+store.get(key);
   if(!c||c===1&&route==='/public')store.set(key,who);
   return route.slice(1)+' '+who;
  };
  read(route==='/public'?'en':'A');
  return respond(200,read(mark));
 }
 if(mark==='marker'&&(d===2||d===1&&route==='/upload'))return respond(403,'inspection');
 if(a===1&&mark==='vendor'||a===2&&mark!=='vendor')return respond(403,'identity');
 if(b&&mark==='stale')return respond(403,'posture');
 if(!c)return respond(502,'upstream');
 return route==='/upload'?respond(201,'accepted'):respond(200,'connected')
}
export function catalog(track){
 return Object.keys(product).filter(s=>!/^([EP])\d+$/.test(s)||s.startsWith(track)).map(s=>({s,name:product[s][0]}))
}
export async function studio({p,b,track,query,first,all,reply,fail,now}){
 const station=b.station;
 if(b.op==='labReport'){
  if(p.role==='partner'){
   if(!await first('SELECT id FROM academy_classes WHERE id=? AND tenant=?',String(b.cohort),p.id))fail(403);
   return reply({rows:await all('SELECT p.label,r.station,r.best,r.latest,r.checks,r.updated FROM academy_lab_record r JOIN academy_people p ON p.id=r.person WHERE p.class_id=? AND p.tenant=? ORDER BY p.label,r.station',b.cohort,p.id)})
  }
  return reply({catalog:catalog(track.track),rows:await all('SELECT station,best,latest,checks,updated FROM academy_lab_record WHERE person=?',p.id)})
 }
 if(p.role!=='student'||track.closed||!own(product,station)||!catalog(track.track).some(x=>x.s===station))fail(403);
 const edge=own(workshops,station);
 const current=()=>first('SELECT * FROM academy_sandbox WHERE person=? AND class_id=? AND station=?',p.id,track.id,station);
 const view=row=>reply({station,lease:row.lease,expires:row.expires,rev:row.rev,controls:product[station].slice(2),edge,...JSON.parse(row.state)});
 let row=await current();
 if(b.op==='labOpen'){
  if(row&&row.expires>now)return view(row);
  const targets=edge?probes[station].map(([test,,,status,outcome])=>({test,status,outcome})):scenarios(station);
  const state=JSON.stringify({targets,score:0,completed:[],last:null,values:'0'.repeat(product[station].length-2)});
  await query(`INSERT INTO academy_sandbox(person,class_id,station,lease,expires,state)
   SELECT u.id,c.id,?,?,?,? FROM academy_people u JOIN academy_classes c ON u.class_id=c.id JOIN academy_people o ON u.tenant=o.id
   WHERE u.id=? AND c.id=? AND c.closed=0 AND u.active=1 AND o.active=1 AND u.session IS NOT NULL
   ON CONFLICT(person,station) DO UPDATE SET lease=excluded.lease,expires=excluded.expires,state=excluded.state,rev=0 WHERE academy_sandbox.expires<=?`,station,crypto.randomUUID(),now+14400000,state,p.id,track.id,now).run();
  row=await current();
  if(!row||row.expires<=now)fail(409);
  return view(row)
 }
 if(!row||row.lease!==b.lease||row.rev!==b.rev||row.expires<=now)fail(409);
 if(b.op==='labReset'){
  const r=await query('DELETE FROM academy_sandbox WHERE person=? AND station=? AND lease=? AND rev=?',p.id,station,row.lease,row.rev).run();
  if(r.meta.changes!==1)fail(409);
  return reply({})
 }
 if(b.op!=='labCheck')fail(400);
 const values=b.values;
 if(typeof values!=='string'||!/^\d+$/.test(values)||values.length!==product[station].length-2||[...values].some((s,k)=>Number(s)>=product[station][k+2].split('|').length-1))fail(400);
 const state=JSON.parse(row.state);
 if(state.checked&&now-state.checked<1200)fail(429);
 state.values=values;
 if(edge){
  const actual=[];
  for(const [test,path,actor,status,outcome] of probes[station]){
   const r=http(station,values,path,actor),got=await r.text();
   actual.push({test,result:r.status+' · '+got,pass:r.status===status&&got===outcome})
  }
  state.completed=actual.flatMap((x,j)=>x.pass?[j]:[]);
  state.last={actual};
 }else{
  const i=b.target;
  if(!Number.isInteger(i)||i<0||i>=state.targets.length)fail(400);
  const host='lab-'+station.toLowerCase()+'.orangecloud.vn';
  let data;
  try{
   const r=await fetch('https://'+host+'/try/'+values,{redirect:'error',signal:AbortSignal.timeout(6500)});
   if(!r.ok||!r.headers.get('content-type')?.startsWith('application/json'))fail(503);
   data=await r.json();
   if(data.trace?.site!==station||data.inputs?.join('')!==values||!matches(data.sample,evaluate(station,values)))fail(503);
  }catch{fail(503)}
  const pass=matches(data.sample,state.targets[i]);
  if(pass&&!state.completed.includes(i))state.completed.push(i);
  state.last={target:i,pass,sample:data.sample,colo:String(data.trace.colo).slice(0,8)}
 }
 state.checked=Date.now();
 state.score=Math.floor(100*state.completed.length/state.targets.length);
 const result=await query('UPDATE academy_sandbox SET state=?,rev=rev+1 WHERE person=? AND station=? AND lease=? AND rev=? AND expires>? AND EXISTS(SELECT 1 FROM academy_classes WHERE id=? AND closed=0)',JSON.stringify(state),p.id,station,row.lease,row.rev,state.checked,track.id).run();
 if(result.meta.changes!==1)fail(409);
 return view({...row,rev:row.rev+1,state:JSON.stringify(state)})
}
