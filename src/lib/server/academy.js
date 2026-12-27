import {studio} from './studio.js';
import bank from '../../components/academy/bank.json';
import {draw,duration} from '../../components/academy/paper.js';

const questions = new Map(Object.values(bank.exams).flat().map(q=>[q.id,q]));
const secret = () => crypto.randomUUID().replaceAll('-','') + crypto.randomUUID().replaceAll('-','');
const hash = async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
const cookieName='__Host-ocacademy';
const fail = (status=400)=>{throw new Response(JSON.stringify({ok:false}),{status,headers:headers()})};
const headers=()=>({'content-type':'application/json; charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow'});
const reply=(data,session)=>new Response(JSON.stringify({ok:true,...data}),{headers:{...headers(),...(session===undefined?{}:{'set-cookie':cookieName+'='+session+'; Max-Age='+(session?28800:0)+'; Path=/; HttpOnly; Secure; SameSite=Strict'})}});
const label=s=>typeof s==='string'&&/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _.-]{0,57}$/u.test(s.trim())?s.trim():fail();
const id=s=>typeof s==='string'&&/^[0-9a-f-]{36}$/.test(s)?s:fail();
const valid=s=>typeof s==='string' && /^[0-9a-f]{64}$/.test(s);
const roster=`SELECT p.id,p.tenant,p.label,p.class_id,p.active,p.login IS NOT NULL AS joined,c.label AS cohort,c.track,
m.app,m.zt,m.lab,m.quiz,m.incident,m.talk,m.attendance,m.project,m.mandatory,
(SELECT max(a.score) FROM academy_attempts a WHERE a.person=p.id AND exam='A') bestA,
(SELECT max(a.score) FROM academy_attempts a WHERE a.person=p.id AND exam='Z') bestZ,
(SELECT count(*) FROM academy_progress g WHERE g.person=p.id) done
FROM academy_people p JOIN academy_classes c ON c.id=p.class_id AND p.tenant=c.tenant
LEFT JOIN academy_marks m ON m.person=p.id`;
export async function academy(request,db,admin=false){
 try {
  const url=new URL(request.url);
  if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||request.headers.get('X-OC-Academy')!=='1'||!request.headers.get('content-type')?.startsWith('application/json'))fail(403);
  if(!db)fail(503);
  if(Number(request.headers.get('content-length'))>16000)fail(413);
  const text=await request.text();
  if(text.length>16000)fail(413);
  const b=JSON.parse(text);
  if(!b||typeof b!=='object')fail();
  const op=b.op, now=Date.now(), until=now+7*86400000;
  const query=(sql,...args)=>db.prepare(sql).bind(...args);
  const all=async(...args)=>(await query(...args).all()).results;
  const first=(...args)=>query(...args).first();
  const change=async(...args)=>{const result=await query(...args).run();if(result.meta.changes!==1)fail(409)};
  async function invite(tenant,role,cohort=null){
   const code=secret();
   await change('INSERT INTO academy_people(id,tenant,role,label,class_id,invite,invite_until) VALUES(?,?,?,?,?,?,?)',role==='partner'?tenant:crypto.randomUUID(),tenant,role,label(b.label),cohort,await hash(code),until);
   return reply({invite:code});
  }
  async function manage(tenant,role){
   const person=id(b.person);
   const target=await first('SELECT * FROM academy_people WHERE id=? AND tenant=? AND role=?',person,tenant,role);
   if(!target)fail(403);
   const code=op==='reset'?secret():null;
   await change('UPDATE academy_people SET active=?,invite=?,invite_until=?,login=NULL,session=NULL,until_at=NULL WHERE id=? AND tenant=?',code?1:0,code?await hash(code):null,until,person,tenant);
   if(role==='partner')await query('UPDATE academy_people SET session=NULL,until_at=NULL WHERE tenant=?',tenant).run();
   return reply({invite:code});
  }
  if(admin){
   if(op==='partner')return await invite(crypto.randomUUID(),'partner');
   if(op==='reset'||op==='revoke')return await manage(id(b.person),'partner');
   if(op==='list')return reply({partners:await all(`SELECT p.id,p.label,p.active,p.login IS NOT NULL joined,
    (SELECT COUNT(*) FROM academy_classes c WHERE c.tenant=p.id) classes,
    (SELECT COUNT(*) FROM academy_people s WHERE s.tenant=p.id AND s.role='student' AND s.active=1) students
    FROM academy_people p WHERE p.role='partner' ORDER BY p.label`),students:await all(roster)});
   fail(403);
  }
  if(op==='enter'){
   const key=String(b.key||'').trim();
   if(!valid(key))fail(401);
   const dig=await hash(key);
   const p=await first('SELECT id,tenant,invite,role FROM academy_people WHERE active=1 AND (login=? OR (invite=? AND invite_until>?))',dig,dig,now);
   if(!p||!await first("SELECT 1 FROM academy_people WHERE id=? AND active=1 AND role='partner'",p.tenant))fail(401);
   const session=secret(),login=p.invite?secret():null;
   await change('UPDATE academy_people SET session=?,until_at=?,invite=NULL,invite_until=NULL,login=? WHERE id=? AND active=1 AND (invite=? OR login=?)',await hash(session),now+28800000,login?await hash(login):dig,p.id,dig,dig);
   return reply({login},session);
  }
  const sid=request.headers.get('Cookie')?.split(/;\s*/).find(c=>c.startsWith(cookieName+'='))?.split('=')[1];
  if(!valid(sid))fail(401);
  const p=await first(`SELECT p.id,p.tenant,p.label,p.role,p.class_id,t.label org FROM academy_people p JOIN academy_people t ON p.tenant=t.id WHERE p.active=1 AND t.active=1 AND p.session=? AND p.until_at>?`,await hash(sid),now);
  if(!p)fail(401);
  if(op==='logout'){
   await query('UPDATE academy_people SET session=NULL,until_at=NULL WHERE id=? AND session=?',p.id,await hash(sid)).run();
   return reply({},'');
  }
  if(p.role==='partner'){
   if(op==='labReport')return await studio({p,b,query,first,all,reply,fail,now});
   if(op==='list')return reply({me:p,classes:await all('SELECT * FROM academy_classes WHERE tenant=? ORDER BY label',p.id),students:await all(roster+' WHERE p.tenant=? ORDER BY c.label,p.label',p.id)});
   if(op==='class'&&['E','P'].includes(b.track)){
    await change('INSERT INTO academy_classes(id,tenant,label,track) VALUES(?,?,?,?)',crypto.randomUUID(),p.id,label(b.label),b.track);
    return reply({});
   }
   if(op==='reset'||op==='revoke')return await manage(p.id,'student');
   if(op==='invite'||op==='close'){
    const c=await first('SELECT * FROM academy_classes WHERE id=? AND tenant=?',id(b.cohort),p.id);
    if(!c)fail(403);
    if(op==='close'){
     await change('UPDATE academy_classes SET closed=? WHERE id=? AND tenant=?',c.closed?0:1,c.id,p.id);
     return reply({});
    }
    if(c.closed)fail(409);
    return await invite(p.id,'student',c.id);
   }
   if(op==='marks'){
    const t=await first(roster+' WHERE p.id=? AND p.tenant=? AND c.closed=0 AND p.active=1',id(b.person),p.id);
    if(!t)fail(403);
    const v=['app','zt','project','attendance','lab','quiz','incident','talk','mandatory'].map(k=>{
     const max=k==='attendance'?(t.track==='E'?15:20):k==='mandatory'?1:100;
     return Number.isInteger(b[k])&&b[k]>=0&&b[k]<=max?b[k]:fail();
    });
    await change('INSERT OR REPLACE INTO academy_marks(person,updated,app,zt,project,attendance,lab,quiz,incident,talk,mandatory) VALUES(?,?,?,?,?,?,?,?,?,?,?)',t.id,now,...v);
    return reply({});
   }
   fail(403);
  }
  const track=await first('SELECT * FROM academy_classes WHERE tenant=? AND id=?',p.tenant,p.class_id);
  if(!track)fail(403);
  if(['labOpen','labReset','labCheck','labReport'].includes(op))return await studio({p,b,track,query,first,all,reply,fail,now});
  if(op==='list')return reply({me:p,track,student:await first(roster+' WHERE p.id=?',p.id),done:(await all('SELECT lesson FROM academy_progress WHERE person=?',p.id)).map(x=>x.lesson),history:await all('SELECT exam,started,score FROM academy_attempts WHERE person=? AND submitted IS NOT NULL ORDER BY started DESC LIMIT 20',p.id)});
  if(track.closed)fail(403);
  if(op==='progress'){
   if(!Number.isInteger(b.lesson)||b.lesson<1||b.lesson>(track.track==='E'?15:20)||typeof b.done!=='boolean')fail();
   await query(b.done?'INSERT OR IGNORE INTO academy_progress(person,lesson) VALUES(?,?)':'DELETE FROM academy_progress WHERE person=? AND lesson=?',p.id,String(b.lesson)).run();
   return reply({});
  }
  if(op!=='start'&&op!=='finish')fail(403);
  if(!['A','Z'].includes(b.exam))fail();
  if(op==='start'){
   let a=await first('SELECT * FROM academy_attempts WHERE person=? AND exam=? AND submitted IS NULL',p.id,b.exam);
   if(a && now>a.deadline+30000){
    await query('UPDATE academy_attempts SET score=0,submitted=? WHERE id=? AND submitted IS NULL',now,a.id).run();a=null;
   }
   if(!a){
    if((await first('SELECT COUNT(*) n FROM academy_attempts WHERE person=? AND started>?',p.id,now-86400000)).n>=12)fail(429);
    a={id:crypto.randomUUID(),paper:JSON.stringify(draw(bank.exams,b.exam)),deadline:now+duration[b.exam]*60000};
    await change('INSERT INTO academy_attempts(id,person,exam,paper,started,deadline) VALUES(?,?,?,?,?,?)',a.id,p.id,b.exam,a.paper,now,a.deadline);
   }
   return reply({id:a.id,order:JSON.parse(a.paper),until:a.deadline});
  }
  if(op==='finish'){
   const a=await first('SELECT * FROM academy_attempts WHERE person=? AND id=? AND exam=?',p.id,id(b.attempt),b.exam);
   if(!a)fail(403);
   if(a.submitted)return reply({score:a.score});
   const score=now>a.deadline+30000?0:JSON.parse(a.paper).filter(k=>questions.get(k)?.a.every((v,j)=>b.answers?.[k]?.[j]===v)).length;
   await change('UPDATE academy_attempts SET score=?,submitted=? WHERE id=? AND person=? AND submitted IS NULL',score,now,a.id,p.id);
   return reply({score});
  }
  fail(403);
 }catch(e){
  if(e instanceof Response)return e;
  const status=e instanceof SyntaxError?400:/UNIQUE constraint/.test(String(e))?409:500;
  return new Response('{"ok":false}',{status,headers:headers()});
 }
}
