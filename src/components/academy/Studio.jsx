import React,{useState,useEffect} from 'react';
import {api} from './client';
import './studio.css';

function Observed({data}){
 return <dl>{Object.entries(data).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{String(v)}</dd></div>)}</dl>
}
function report(rows){
 const data=[['Học viên','Lab','Cao nhất','Gần nhất','Số lần kiểm tra','UTC'],...rows.map(r=>[r.label,r.station,r.best,r.latest,r.checks,new Date(r.updated).toISOString()])];
 const csv=data.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));a.download='Lab-studio.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
export function LabSummary({group}){
 const [rows,set]=useState(null),[msg,say]=useState('');
 async function load(){say('Đang tải…');try{const res=await api({op:'labReport',cohort:group});set(res.rows);say('')}catch(e){say(e.message)}}
 return <details className="oc-studio"><summary>Điểm thực hành tự động theo lớp</summary>
 <p>Khóa lớp sẽ thu hồi môi trường đang chạy. Điểm luyện tập được giữ riêng với điểm thi và điểm giảng viên.</p>
 <button onClick={load}>Xem điểm lab</button>{rows?.length>0&&<button onClick={()=>report(rows)}>Xuất CSV lab</button>}
 <p role="status">{msg}</p>{rows?.length===0&&<p>Chưa có lượt kiểm tra.</p>}
 {rows?.map(r=><div className="studio-line" key={r.label+r.station}><strong>{r.label} / {r.station}</strong> · Cao nhất {r.best}/100 · Gần nhất {r.latest}/100 · {r.checks} lần</div>)}</details>
}
export default function Studio({closed}){
 const [info,setInfo]=useState(null),[pick,select]=useState('EDGE-A'),[lab,open]=useState(null),[values,configure]=useState(''),[target,choose]=useState(0),[busy,wait]=useState(false),[msg,say]=useState('');
 const refresh=async()=>setInfo(await api({op:'labReport'}));
 useEffect(()=>{refresh().catch(e=>say(e.message))},[]);
 async function send(op){
  if(busy)return;
  wait(true);say('');
  try{
   const r=await api({op,station:pick,values,target,lease:lab?.lease,rev:lab?.rev});
   if(op==='labReset'){open(null);say('Đã thu hồi phiên lab. Điểm đã ghi được giữ lại.')}
   else{open(r);configure(r.values);if(op==='labOpen')choose(0)}
   if(op==='labCheck')await refresh()
  }catch(e){
   if([403,409,401].includes(e.status))open(null);
   say(({429:'Chờ hai giây trước khi kiểm tra lại.',409:'Phiên lab đã thay đổi hoặc hết hạn. Hãy mở lại.',503:'Không xác minh được website lab. Thử lại sau. Lượt này chưa tính điểm.'})[e.status]||e.message)
  }finally{wait(false)}
 }
 return <section className="oc-studio">
 <div className="ac-index">LAB STUDIO</div><h3>Phòng thực hành cá nhân</h3><a href="/enterprise-training/products/">Xem hướng dẫn 50 bài sản phẩm →</a>
 <p>Mỗi lab có phiên riêng trong 4 giờ. Bài trên website dùng dữ liệu mô phỏng. Hai bài EDGE chạy chính sách thử nghiệm trên máy chủ lớp. Không nhập API token hoặc dữ liệu thật. Điểm luyện tập không thay thế bài thi thực hành Enterprise.</p>
 {closed?<p>Lớp đã khóa. Các phiên lab đã thu hồi.</p>:info&&<>
 <label>Chọn bài<select aria-label="Chọn bài lab" value={pick} disabled={busy} onChange={e=>{select(e.target.value);open(null);say('')}}>
 {info.catalog.map(c=><option key={c.s} value={c.s}>{c.s} · {c.name}</option>)}</select></label>
 <button className="primary" disabled={busy} onClick={()=>send('labOpen')}>{lab?'Tải lại phiên':'Mở môi trường lab'}</button>
 {lab&&<>
 <button disabled={busy} onClick={()=>confirm('Thu hồi phiên hiện tại và bỏ cấu hình đang làm? Điểm đã chấm vẫn được giữ.')&&send('labReset')}>Đặt lại lab</button>
 <p>Hết hạn {new Date(lab.expires).toLocaleString('vi-VN')} · Phiên bản {lab.rev}</p>
 <div lang="en" className="studio-spec">
 {lab.edge?<><h4>{pick==='EDGE-A'?'Protect checkout and separate cache variants':'Protect the staff portal'}</h4>
 <p>{pick==='EDGE-A'?'The application accepts POST /order. Old clients still post to /old. Stop marked orders and keep help open. Never reuse a receipt. Keep language variants independent while serving a repeated public object from storage.':'Restrict the application to employees on current devices. Only the service on 8080 is listening. Stop a marked upload at inspection and keep the help page available. This exercise uses synthetic claims.'}</p>
 <ol>{lab.targets.map((t,i)=><li key={t.test}>{t.test} → {t.status} {t.outcome}{lab.completed.includes(i)?' ✓':''}</li>)}</ol></>:<>
 <p>Reproduce each target on the station. Several configurations can produce the same observation. Select the settings yourself. The server checks a fresh response for every run.</p>
 <a href={'https://lab-'+pick.toLowerCase()+'.orangecloud.vn/'} target="_blank" rel="noopener noreferrer">Open station {pick} ↗</a>
 <div>{lab.targets.map((t,i)=><button key={i} disabled={busy} aria-pressed={target===i} onClick={()=>choose(i)}>Target {i+1}{lab.completed.includes(i)?' ✓':''}</button>)}</div>
 <Observed data={lab.targets[target]}/></>}
 <div className="studio-controls">{lab.controls.map((f,i)=>{
 const [k,...v]=f.split('|');
 return <label key={k}>{k}<select disabled={busy} value={values[i]} onChange={e=>configure(values.slice(0,i)+e.target.value+values.slice(i+1))}>{v.map((x,j)=><option value={j} key={j}>{x}</option>)}</select></label>
 })}</div></div>
 <button className="primary" disabled={busy} onClick={()=>send('labCheck')}>{lab.edge?'Áp dụng và chạy 6 phép thử':'Kiểm tra cấu hình'}</button>
 <div role="status"><strong>Điểm phiên {lab.score}/100 · {lab.completed.length}/{lab.targets.length} phép thử đạt</strong>
 {lab.last&&(lab.edge?<ul lang="en">{lab.last.actual.map(x=><li key={x.test}>{x.pass?'Pass':'Review'} · {x.test} → {x.result}</li>)}</ul>:<><p>Mục tiêu {lab.last.target+1} · {lab.last.pass?'Khớp':'Chưa khớp'} · {lab.last.colo}</p><Observed data={lab.last.sample}/></>)}</div>
 </>}</>}
 {msg&&<p role="alert">{msg}</p>}
 {info?.rows?.length>0&&<details><summary>Lịch sử chấm lab</summary>{info.rows.map(x=><p key={x.station}>{x.station} · Cao nhất {x.best}/100 · Gần nhất {x.latest}/100 · {x.checks} lần</p>)}</details>}
 </section>
}
