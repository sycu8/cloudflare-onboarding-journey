import application from '../../src/components/academy/product-A.json' with {type:'json'}
import workforce from '../../src/components/academy/product-Z.json' with {type:'json'}
const labs=new Map([...application,...workforce].map(o=>[o.host,o]))
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const shuffled=items=>items.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
const base='https://onboarding.orangecloud.vn/enterprise-training/products/'
function page(o,url,trace){
 const t=o.lesson
 const attempt=url.searchParams.get('v')
 const items=shuffled(o.hops.map(([a])=>a))
 const answer=attempt&&/^[0-4]{5}[0-2]$/.test(attempt)?[...attempt].map(Number):null
 const count=answer?answer.slice(0,5).filter((x,i)=>i===x).length:0
 const right=answer&&answer[5]===o.answer
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${escape(o.title)} · ${o.id}</title><style>body{font:18px/1.55 system-ui;margin:auto;width:min(89%,770px);padding:3em 0;color:#202027}h1{font-size:clamp(2rem,6vw,3.7rem);line-height:1.09;letter-spacing:-.035em}h2{margin:1.8em 0 .5em}aside{border-left:4px solid #fb8021;background:#fff6eb;padding:1em;margin:1em 0}a{color:#943900}select,label{display:block;font:inherit;width:100%;max-width:100%;margin:.45em 0 1em}select{background:white;padding:.5em;color:inherit}button{font:inherit;background:#161616;color:white;padding:.6em 1em;cursor:pointer;border:0;margin-right:1em}small,code{overflow-wrap:anywhere}summary{cursor:pointer}li{padding:.4em}</style>
 <a href="${base}#${o.id}">← Field guide / ${o.id}</a><h1>${escape(o.title)}</h1>
 <p>${escape(t[1])} ${escape(t[2])}</p>
 <details><summary>Read the distinction</summary><p>${escape(t[3])}</p></details>
 <aside>Live HTTP request · ${trace.colo} · ${trace.protocol} · ${trace.tls}<br>Ray ID <code>${trace.ray}</code> · <a href="/health">Inspect JSON</a></aside>
 <p>Inspect this request in the browser Network tab. Save the status, Ray ID and UTC time. These values describe this website. The exercises below use training scenarios.</p>
 ${answer?`<aside id="score"><b>${count*10+(right?50:0)}/100</b> · ${count}/5 matches · ${right?'Decision correct':'Review the decision'}<p>${right?escape(t[17]):escape(t[13])}</p>${count<5?'Revisit '+o.hops.filter((h,i)=>answer[i]!==i).map(h=>escape(h[0])).join(', '):'All stages matched.'}</aside>`:''}
 <form><h2>1. Identify each step</h2>Match each observation to its place in the workflow. Use each label once.
 ${o.hops.map(([,b],i)=>`<label>${i+1}. ${escape(b)}<select required><option value="">Choose a stage</option>${items.map(x=>{const v=o.hops.findIndex(h=>h[0]===x);return '<option value="'+v+'" '+(answer&&answer[i]===v?'selected':'')+'>'+escape(x)+'</option>'}).join('')}</select></label>`).join('')}
 <h2>2. Run the product lab</h2><strong>${escape(t[5])}</strong>
 <p>Use only your assigned Enterprise sandbox. Substitute your own training zone for Z. Never enter credentials on this page.</p>
 <ol>${t.slice(6,12).map(x=>'<li>'+escape(x)+'</li>').join('')}</ol>
 <h2>3. Make a decision</h2><p>${escape(o.q)}</p>
 ${o.choices.map((v,i)=>'<label><input type="radio" required name="decision" value="'+i+'" '+(answer&&answer[5]===i?'checked':'')+'> '+escape(v)+'</label>').join('')}
 <button>Check exercise</button><a href="/">Reset</a><p><small>Only step matches and the decision are scored here. Your instructor checks the actual configuration and evidence.</small></p></form>
 <h2>4. Diagnose and restore</h2><p>${escape(t[12])}</p><details><summary>Inspect the evidence and compare your diagnosis</summary><p>${escape(t[13])}</p><p>${escape(t[14])}</p></details>
 <p><b>Rollback.</b> ${escape(t[15])}</p><p>Record the restored state, test outcome and owner. Remove secrets from all evidence.</p>
 <p><a href="https://lab-${o.station.toLowerCase()}.orangecloud.vn/">Related scenario ${o.station}</a> · <a href="https://onboarding.orangecloud.vn/academy/">Class workspace</a></p>
 <script src="/check.js"></script></html>`
}
export default{async fetch(req){
 const u=new URL(req.url),o=labs.get(u.hostname)
 const reply=(body,type='text/plain',status=200)=>new Response(req.method==='HEAD'?null:body,{status,headers:{'content-type':type+'; charset=utf-8','referrer-policy':'no-referrer','x-robots-tag':'noindex, nofollow','cache-control':'private, no-store','x-content-type-options':'nosniff','content-security-policy':"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"}})
 if(!o)return reply('Unknown lab','text/plain',404)
 if(!['GET','HEAD'].includes(req.method))return reply('Read only','text/plain',405)
 const trace={lab:o.id,colo:escape(req.cf?.colo??'local'),protocol:escape(req.cf?.httpProtocol??'local'),tls:escape(req.cf?.tlsVersion??'local'),ray:escape(req.headers.get('cf-ray')||'local'),utc:new Date().toISOString()}
 if(u.pathname==='/health')return reply(JSON.stringify(trace),'application/json')
 if(u.pathname==='/check.js')return reply("document.querySelector('form').onsubmit=e=>{e.preventDefault();const v=Array.from(document.querySelectorAll('select'),x=>x.value).join('')+new FormData(e.target).get('decision');location.href='/?v='+v+'#score'}",'text/javascript')
 if(u.pathname!=='/')return reply('Missing exercise','text/plain',404)
 return reply(page(o,u,trace),'text/html')
}}
