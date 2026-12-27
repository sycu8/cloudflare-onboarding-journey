import course from '../../src/components/academy/developer-labs.json' with {type:'json'}
const home='https://onboarding.orangecloud.vn/enterprise-training/developer-platform/'
const labs=new Map(course.units.map(d=>[d.host,d]))
const examHost='lab-exam-d.orangecloud.vn'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const css=`*{box-sizing:border-box}body{max-width:830px;padding:2rem 5vw 5rem;font:17px/1.52 system-ui,sans-serif;color:#22211d;margin:auto;overflow-wrap:anywhere}header{border-top:5px solid #f65b00;padding:1rem 0;display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap}small,header,output{font:14px/1.6 ui-monospace,monospace}a{color:#913700;text-underline-offset:4px}h1{font-size:clamp(2rem,5vw,3.2rem);line-height:1.09;letter-spacing:-.045em;margin:.35em 0}h2{font-size:1.32rem;line-height:1.24;margin-top:1.6em}label{display:block;padding:.52rem;background:#f8f7f5;margin:.36rem 0;cursor:pointer}label:has(:checked){background:#ffecd9}input{accent-color:#973800;margin-right:.6rem}fieldset{margin:1.4rem 0;border:none;padding:0;min-width:0}legend{font-weight:650;padding:0}button,summary{cursor:pointer;font:inherit;font-weight:620}button{border:0;background:#23211f;color:white;padding:.7rem 1rem;border-radius:5px;margin:.25rem .25rem .25rem 0}button[type=reset]{background:#eee;color:#231f20}output,aside{display:block;border-left:3px solid #ea5700;padding:.9rem 1.2rem;background:#fff4e7;margin:1rem 0}li{margin:.6em 0}details{border-top:1px solid #ddd;padding:.9rem 0}small{color:#873004}nav{display:flex;gap:1rem;flex-wrap:wrap;margin:1.5rem 0}button:focus-visible,a:focus-visible{outline:3px solid #ba4700;outline-offset:4px}`
function shell(title,content){return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} | Developer Platform</title><style>${css}</style><body><header>ORANGE CLOUD / DEVELOPER PLATFORM <a href="${home}">Course guide</a></header>${content}</body></html>`}
function options(q,n,labels){return `<fieldset><legend>${esc(q)}</legend>${labels.map((v,j)=>`<label><input type=radio name="q${n}" value="${j}" required>${esc(v)}</label>`).join('')}</fieldset>`}
function exam(advanced){
 const start=advanced?15:0,rows=course.exams.slice(start,start+15),name=advanced?'Advanced':'Essentials'
 return shell(name,`<small>PARTNER PRACTICE / INDEPENDENT ASSESSMENT</small><h1>${name} practice test</h1><nav><a href="/">Essentials</a><a href="/advanced">Advanced</a></nav><p>Choose one answer per question. Allow 25 minutes. Pass at 12 of 15. This independent practice set does not award a Cloudflare certification. Your selections stay in this tab.</p><form id="exam">${rows.map((r,i)=>options((i+1)+'. '+r.q,i,r.options)+`<div hidden data-key="${r.key}">${esc(r.why)}</div>`).join('')}<button>Score answers</button><button type="reset">Start again</button></form><output aria-live="polite" tabindex="-1">Answer all 15 questions before scoring.</output><script src="/check.js"></script>`)
}
const browser=`const f=document.querySelector('form'),o=document.querySelector('output'),initial=o.textContent;
const notes=[...f.querySelectorAll('[data-key]')]; const text=notes.map(n=>n.textContent);
function clear(){o.textContent=initial;notes.forEach(n=>n.hidden=true)}
f.onreset=clear;f.onchange=clear;
f.onsubmit=e=>{e.preventDefault();let a=new FormData(f)
if(f.id==='exam'){
 let score=0;notes.forEach((n,i)=>{let ok=a.get('q'+i)===n.dataset.key;score+=Number(ok);n.textContent=(ok?'Correct. ':'Review. ')+String.fromCharCode(65+Number(n.dataset.key))+' — '+text[i];n.hidden=false});
 o.textContent=score+' / 15 · '+Math.round(100*score/15)+'% · '+(score>=12?'Pass':'Review and retry')+'. Explanations are shown after each item.';
}else{const v=f.querySelector('input:checked');o.textContent=v.dataset.result+' · '+(v.dataset.fit==='1'?'Target met. Prove the control in your own sandbox.':'Compare with the expected observation and retry.');let row=document.createElement('li');row.textContent=v.parentElement.textContent+' → '+v.dataset.result;document.querySelector('#trail').append(row)}
o.focus()};
f.addEventListener('reset',()=>document.querySelector('#trail')?.replaceChildren());`
function lab(d,colo){return shell(d.title,`<small>${d.id} / ${d.unit} · Edge ${esc(colo)}</small><h1>${esc(d.title)}</h1><p>${esc(d.question)}</p>
<aside>This browser exercise uses synthetic observations. It makes no changes to your account. Complete the live task in your assigned environment.</aside>
<h2>1. Follow the request</h2><ol>${d.flow.map(([s,t])=>`<li><b>${esc(s)}</b> · ${esc(t)}</li>`).join('')}</ol>
<h2>2. Test one decision</h2><p>${esc(d.issue[0])}</p><form id="decision"><fieldset><legend>${esc(d.knob)}</legend>${d.choices.map(([label,result],idx)=>`<label><input type="radio" name="choice" required data-result="${esc(result)}" data-fit="${Number(idx===d.goal)}">${esc(label)}</label>`).join('')}</fieldset>
<button>Run simulation</button><button type="reset">Reset</button></form>
<output aria-live="polite" tabindex="-1">Select a configuration to see the trace.</output><ol id="trail"></ol>
<h2>3. Verify on your own service</h2><p>${esc(d.route)}</p><ol>${d.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p><b>Expected.</b> ${esc(d.verify)}</p><p><b>Control.</b> ${esc(d.control)}</p>
<details><summary>Restore and hand over</summary><p>${esc(d.issue[3])}</p><p>Record scope, UTC time, result, control and restored state. Exclude credentials.</p></details>
<nav><a href="${home}#${d.id}">Demo and case</a><a href="/health">Live edge metadata</a><a href="${d.doc}">Documentation</a></nav><script src="/check.js"></script>`)}
export default {async fetch(req){
 const url=new URL(req.url),item=labs.get(url.hostname),isExam=url.hostname===examHost
 const respond=(body,status=200,type='text/plain')=>new Response(req.method==='HEAD'?null:body,{status,headers:{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'"}})
 if(!item&&!isExam)return respond('Unknown lab',404)
 if(!['GET','HEAD'].includes(req.method))return respond('Read only',405)
 if(url.pathname==='/health')return respond(JSON.stringify({lab:item?.id||'exam-d',colo:req.cf?.colo??'local',mode:'practice'}),200,'application/json')
 if(url.pathname==='/check.js')return respond(browser,200,'application/javascript')
 if(isExam&&['/','/advanced','/advanced/'].includes(url.pathname))return respond(exam(url.pathname!=='/'),200,'text/html')
 if(item&&url.pathname==='/')return respond(lab(item,req.cf?.colo??'local'),200,'text/html')
 return respond('Not found',404)
}}
