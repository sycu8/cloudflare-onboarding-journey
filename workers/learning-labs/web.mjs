export const style=`
:root{--accent:#b93703;--line:#d7d6d0;--text:#212321;color:var(--text);background:#faf9f6;font:16px/1.5 Inter,system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0}main,header>div,footer{max-width:1100px;width:92%;margin:auto}
header{border-bottom:1px solid var(--line);background:#fff}header>div,footer,.links,.actions{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
header>div{padding:20px 0}a{color:var(--accent);text-underline-offset:4px}
.tag,small,dt{font:600 13px/1.5 ui-monospace,Consolas,monospace;letter-spacing:.035em}
.tag{color:var(--accent);text-transform:uppercase}h1,h2,p,dl{margin:0}h1{font-size:clamp(38px,5.8vw,70px);line-height:1.04;letter-spacing:-.05em;margin:12px 0 24px}
h2{letter-spacing:-.025em;line-height:1.25;margin:4px 0 15px;font-size:25px}
.hero{padding:38px 0 26px}.hero p{max-width:830px;font-size:18px}
.grid{display:grid;grid-template-columns:1fr 1fr;border:1px solid var(--line);border-top:3px solid #f45b14;background:white}
.grid>div,form{padding:clamp(18px,3vw,36px);min-width:0}
.result{background:#222421;color:white}form label{display:block;font-size:15px;font-weight:620;margin:16px 0}
select,button{font:inherit;cursor:pointer;border:1px solid #94958e;padding:11px 14px;border-radius:5px;background:white;color:var(--text);max-width:100%}
select{margin-top:6px;display:block;width:100%;font-weight:450}
button{font-size:15px;font-weight:600}button:disabled{opacity:.55;cursor:default}
button.primary{background:#ff6929;color:#161511;border-color:#fc611c;flex:1}
button:hover{box-shadow:0 0 0 1px #262626} :focus-visible{outline:3px solid #0082e4;outline-offset:3px}
.result .tag{color:#ff9e70}.result p{color:#dededb;font-size:15px;margin:16px 0 0}
dl>div{display:grid;grid-template-columns:41% 1fr;gap:15px;padding:11px 0;border-top:1px solid #ffffff3b}dd{margin:0;font-weight:570;overflow-wrap:anywhere}
#live{font:13px/1.55 ui-monospace,monospace;color:#aee0bd;overflow-wrap:anywhere}.guide,.history{padding:28px 0;border-bottom:1px solid var(--line)}
.history p{margin:10px 0}summary{cursor:pointer;font-weight:620}details{padding:15px 0}li{margin:9px 0}
table{width:100%;border-collapse:collapse}td,th{text-align:left;border-bottom:1px solid var(--line);vertical-align:top;padding:10px 12px 10px 0;overflow-wrap:anywhere}
td{font-size:14px}.links{justify-content:start;margin:14px 0;line-height:1.85}footer{padding:25px 0 50px;font-size:14px}
@media(max-width:720px){.grid{grid-template-columns:1fr}.hero{padding-top:24px}.history th:first-child,.history td:first-child{display:none}td{width:50%}header>div,footer{font-size:14px}h2{font-size:22px}input,select{font-size:16px}}
`
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const home='https://onboarding.orangecloud.vn/enterprise-training/'
export function render(id,[brand,action,...fields],unit){
 const exam=!unit,anchor=exam?'incident':'bai-'+id
 const brief=exam?(id==='EXAM-A'?'Restore the order service without exposing receipts. Verify both paths and both identities with the incident commander.':'Restore finance access while keeping contractors outside. Test a fresh session on each route after recovery.'):unit.name
 return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${brand} · Lab ${id} | Orange Cloud</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/style.css"><script defer src="/run.js"></script></head><body data-id="${id}">
 <header><div><span class="tag">Orange Cloud &nbsp; / &nbsp; ${exam?'Incident room':'Lab '+id}</span><a href="${home}#${anchor}">← Về giáo trình</a></div></header>
 <main><section class="hero" lang="en"><small>${esc(brief)}</small><h1>${brand}</h1><p>${exam?'Use the revision assigned by the examiner. Record your diagnosis and request authorization before advancing the stage.':esc(unit.exercise[0])}</p></section>
 <section class="grid"><form id="panel"><span class="tag">${exam?'Bài thi thực hành':'Môi trường cá nhân'}</span><h2 lang="en">${action}</h2>
 ${fields.map((field,i)=>{const [name,...values]=field.split('|');return '<label lang="en">'+esc(name)+'<select name="s'+i+'">'+values.map((v,j)=>'<option value="'+j+'">'+esc(v)+'</option>').join('')+'</select></label>'}).join('')}
 <div class="actions"><button class="primary" type="submit">${exam?'Đọc bản ghi':'Chạy thử'}</button><button type="button" id="reset">Đặt lại</button></div></form>
 <div class="result" aria-live="polite"><span class="tag">Dữ liệu mô phỏng</span><h2 id="label">Kết quả giao dịch</h2><dl lang="en" id="records"></dl><p id="message">Chạy lần đầu với cấu hình mặc định, sau đó thay đổi một điều kiện.</p><p>Đường truyền thực tới Worker</p><p id="live"></p></div></section>
 <section class="guide"><h2>${exam?'Báo cáo chỉ huy sự cố':'Kiểm tra lại'}</h2><p lang="en">${exam?'Report the affected operation, evidence, next reversible action and the time of your next update. Ask a second operator to verify the result.':esc(unit.exercise[1])}</p>
 <div class="links"><a target="_blank" rel="noopener" href="/health">Xem HTTP và TLS ↗</a>${['01','03'].includes(id)?'<a href="/public/logo.css" target="_blank" rel="noopener">Tài nguyên cache ↗</a>':''}${id==='03'?'<a href="/receipt/alpha" target="_blank" rel="noopener">Receipt Alpha ↗</a><a href="/receipt/beta" target="_blank" rel="noopener">Receipt Beta ↗</a>':''}</div>
 ${exam?'':'<details><summary>Ôn cơ chế hoạt động</summary><p lang="en">'+esc(unit.theory)+'</p><ol lang="en">'+unit.products.map(([t,v])=>'<li><strong>'+esc(t)+'</strong>. '+esc(v)+'</li>').join('')+'</ol></details>'}
 <small>Chỉ dùng dữ liệu mẫu. Mỗi lần chạy bắt đầu từ trạng thái đã chọn. Thao tác này không thay đổi tài khoản Cloudflare hoặc ghi điểm vào lớp.</small></section>
 <section class="history"><div class="actions"><h2>Nhật ký thực hành</h2><button type="button" id="save" disabled>Tải bằng chứng</button></div>
 <p>Tối đa 30 lượt trong thẻ trình duyệt này. Đặt lại để xoá lịch sử của bài. Đây là bản ghi luyện tập, giảng viên chấm riêng phần cấu hình thật.</p>
 <table hidden><thead><tr><th>UTC</th><th>Điều kiện</th><th>Quan sát</th></tr></thead><tbody lang="en"></tbody></table></section>
 </main><footer><span>Orange Cloud / Partner Academy · 2027</span><a href="${home}#${anchor}">Tiếp tục học →</a></footer></body></html>`
}
export const client=String.raw`
const q=s=>document.querySelector(s), panel=q('#panel'),selects=[...panel.querySelectorAll('select')],id=document.body.dataset.id
let historyRows=[],key='lab-v3-'+id
const message=t=>q('#message').textContent=t
const row=(e,tag,text)=>{let n=document.createElement(tag);n.textContent=text;e.append(n);return n}
function render(){
 const last=historyRows[0];q('#records').replaceChildren()
 if(last){
  for(const [k,v] of Object.entries(last.sample)){
    const pair=row(q('#records'),'div','');row(pair,'dt',k);row(pair,'dd',v)
  }
  const t=last.trace
  q('#live').textContent=[t.utc,t.colo,t.tls,t.protocol,'Ray '+t.ray].join(' · ')
  message('Đã ghi lượt thử. So sánh với kết quả trước trong nhật ký.')
 }else{
  q('#live').textContent='—'
  message('Chạy lần đầu với cấu hình mặc định, sau đó thay đổi một điều kiện.')
 }
 q('tbody').replaceChildren()
 for(const r of historyRows){
  const tr=row(q('tbody'),'tr','')
  row(tr,'td',r.trace.utc.slice(11,19));row(tr,'td',r.settings.join(' · '));row(tr,'td',Object.entries(r.sample).map(([k,v])=>k+' = '+v).join(' · '))
 }
 q('table').hidden=!last
 q('#save').disabled=!last
}
try{
 const local=JSON.parse(sessionStorage.getItem(key)||'[]')
 if(Array.isArray(local)&&local[0]?.trace?.site===id){historyRows=local.slice(0,30);selects.forEach((s,i)=>s.selectedIndex=historyRows[0].inputs[i]);render()}
}catch{historyRows=[]}
panel.onsubmit=async e=>{
 e.preventDefault()
 const digits=selects.map(s=>s.value).join(''),settings=selects.map(s=>s.parentElement.firstChild.textContent+' = '+s.selectedOptions[0].textContent)
 for(const c of panel.elements)c.disabled=true
 try{
  const res=await fetch('/try/'+digits,{credentials:'omit',cache:'no-store'})
  if(!res.ok)throw Error()
  const data=await res.json()
  if(data.trace.site!==id||data.inputs.join('')!==digits)throw Error()
  historyRows=[{settings,...data},...historyRows].slice(0,30)
  render()
  try{sessionStorage.setItem(key,JSON.stringify(historyRows))}catch{message('Trình duyệt không lưu được lịch sử. Tải bằng chứng trước khi rời trang.')}
  if(matchMedia('(max-width: 720px)').matches)q('.result').scrollIntoView({block:'nearest'})
 }catch{message('Không đọc được giao dịch mới. Thử lại và kiểm tra kết nối.')}
 finally{for(const c of panel.elements)c.disabled=false}
}
q('#reset').onclick=()=>{HTMLFormElement.prototype.reset.call(panel);historyRows=[];try{sessionStorage.removeItem(key)}catch{}render()}
q('#save').onclick=()=>{
 const blob=new Blob([JSON.stringify({lab:id,mode:'practice',order:'oldest first',transactions:historyRows.slice().reverse()},null,2)],{type:'application/json'})
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='evidence-'+id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
`
