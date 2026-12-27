import React,{useEffect,useState} from 'react';
import {api} from './client';
import {assess} from './paper';
import foundation from './foundations.json';
import lessons from './lessons.json';
import Studio,{LabSummary} from './Studio';
import Exam from './Exam.jsx';
const tracks={E:'Essentials',P:'Advanced'};
const fields={lab:'Lab',quiz:'Quiz',incident:'Xử lý sự cố',project:'Dự án',talk:'Thuyết trình và tài liệu',attendance:'Số buổi tham dự',app:'Thực hành Application Services',zt:'Thực hành Zero Trust'};
const full=x=>x==='E'?15:20;
const course=x=>lessons.slice(0,12).concat(lessons.filter(l=>l.id.startsWith(x)&&l.id.length===3));
const status=r=>assess(r,r.track);
const outcome=r=>status(r).ready?'Đủ điểm tiếp quản':status(r).complete?'Đã hoàn thành khóa':'Chưa hoàn thành';
function gradeCard(r){return <p>Đề A <b>{r.bestA??'–'}/60</b> · Đề Z <b>{r.bestZ??'–'}/85</b> · Thực hành A <b>{r.app??'–'}</b> · Thực hành Z <b>{r.zt??'–'}</b><br/>Điểm khóa {status(r).total??'–'}/100 · {outcome(r)}</p>}
function download(rows,partners){
 const values=[['Đối tác','Lớp','Mã học viên','Khóa','Đã ôn','Đề A','Đề Z',...Object.values(fields),'Đủ tiêu chí dự án','Điểm tổng','Đánh giá'],...rows.map(x=>[partners.find(p=>p.id===x.tenant)?.label??"",x.cohort,x.label,tracks[x.track],x.done,x.bestA,x.bestZ,...Object.keys(fields).map(f=>x[f]),x.mandatory,status(x).total,outcome(x)])];
 const csv=values.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));a.download='Bao-cao-lop.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function nameField(title){return <label>{title}<input name="label" maxLength={58} required placeholder="Chữ, số, khoảng trắng hoặc dấu gạch"/></label>}
export default function Academy({admin=false}){
 const [d,set]=useState(null),[busy,wait]=useState(false),[focus,choose]=useState(''),[err,say]=useState(''),[code,show]=useState(''),[loaded,init]=useState(false);
 const refresh=async()=>{try{const res=await api({op:'list'},admin);set(res)}catch(e){if(e.status===401){set(null);return}say(e.message)}finally{init(true)}};
 useEffect(()=>{refresh()},[]);
 async function run(body){
  if(busy)return;
  wait(true);say('');show('');
  try{
   const res=await api(body,admin);
   if(body.op==='logout'){
    try{localStorage.removeItem('oc-class-quiz-'+d.me.id)}catch{}
    set(null);choose('');return;
   }
   if(res.login||res.invite)show({key:res.login||res.invite,personal:!!res.login});
   if(body.op==='marks')say('Đã lưu kết quả.');
   await refresh();
  }catch(e){if(e.status===401)set(null);say(e.message)}
  finally{wait(false)}
 }
 const form=(op,extra={})=>e=>{
  e.preventDefault();const body=Object.fromEntries(new FormData(e.currentTarget));
  if(op==='marks'){for(const k in fields)body[k]=Number(body[k]);body.mandatory=body.mandatory?1:0}
  if(op!=='marks')e.currentTarget.reset();
  run({op,...body,...extra});
 };
 const buttons=x=><>{x.active?<button disabled={busy} onClick={()=>confirm('Thu hồi mã và phiên của '+x.label+'?')&&run({op:'revoke',person:x.id})}>Thu hồi</button>:null}<button disabled={busy} onClick={()=>confirm('Vô hiệu mã cũ và cấp lại mã mời cho '+x.label+'?')&&run({op:'reset',person:x.id})}>Cấp lại mã</button></>;
 const rows=d?.students?.filter(x=>!focus||x.class_id===focus||x.tenant===focus)||[];
 const current=d?.classes?.find(c=>c.id===focus);
 const student=d?.me?.role==='student';
 return <div className="ac-app">
 {err&&<p role="alert">{err}</p>}
 {code&&<dialog open aria-label="Mã riêng" className="ac-secret"><h3>{code.personal?'Lưu khóa đăng nhập cá nhân':'Mã mời cá nhân'}</h3><p>{code.personal?'Mã mời vừa sử dụng đã hết hiệu lực. Lưu khóa này trong trình quản lý mật khẩu để đăng nhập lần sau.':'Mã chỉ dùng một lần trong 7 ngày. Giao riêng cho đúng người nhận.'}</p><code>{code.key}</code><p><button onClick={async()=>{try{await navigator.clipboard.writeText(code.key);say('Đã sao chép.')}catch{say('Chọn và sao chép mã thủ công.')}}}>Sao chép</button><button onClick={()=>{show('');say('')}}>Đã lưu, ẩn mã</button></p></dialog>}
 {!loaded?<p>Đang kiểm tra phiên…</p>:!d?admin?<p>Cần phiên quản trị Cloudflare Access hợp lệ trên tên miền chính.</p>:<>
 <h2>Vào lớp của đối tác</h2><p>Dùng mã mời lần đầu. Sau khi kích hoạt, lưu khóa cá nhân để đăng nhập lại. Mỗi người có một phiên hoạt động, tối đa 8 giờ.</p>
 <form onSubmit={form('enter')}><label>Mã mời hoặc khóa cá nhân<input type="password" name="key" required autoComplete="current-password" maxLength={80}/></label><button className="primary" disabled={busy}>Đăng nhập</button></form>
 <p><a href="/privacy/">Quyền riêng tư</a> · Nếu mất khóa, nhờ người quản lý lớp cấp lại. Hệ thống lưu mã học viên, tiến độ và điểm để báo cáo cho đối tác và Orange Cloud. Không nhập email hoặc thông tin khách hàng.</p>
 <a href="/enterprise-training/">Tự học không cần tài khoản →</a></>:<>
 {!admin&&<div className="ac-row"><div><span className="ac-index">{d.me.org}</span><h2>{student?d.me.label+' / '+d.track.label:'Quản lý lớp học'}</h2></div><button onClick={()=>run({op:'logout'})}>Đăng xuất</button></div>}
 {student?<><h3>{tracks[d.track.track]} · {d.done.length}/{full(d.track.track)} buổi đã ôn</h3>
 {gradeCard(d.student)}<p>Điểm đề là kết quả cao nhất của từng bài luyện trong lớp. Giảng viên xác minh kỹ năng trước khi cấp quyền.</p>
 <Studio key={d.me.id} closed={!!d.track.closed}/>
 <details><summary>Tiến độ tự học</summary>{course(d.track.track).map((l,i)=><div className="ac-row" key={l.id}><a href={'/enterprise-training/#bai-'+l.id} target="_blank" rel="noopener">{l.id}　{foundation[l.id].name}</a><a href={foundation[l.id].url} target="_blank" rel="noopener noreferrer">Lab {l.id} ↗</a><label><input type="checkbox" disabled={busy||!!d.track.closed} checked={d.done.includes(String(i+1))} onChange={e=>run({op:'progress',lesson:i+1,done:e.target.checked})}/> Đã ôn</label></div>)}</details>
 <p><a href="/enterprise-training/#incident" target="_blank" rel="noopener">Bài thi thực hành cùng giảng viên ↗</a></p>
 <details><summary>Lịch sử 20 lượt gần nhất</summary>{d.history.length?d.history.map(x=><p key={x.started}>{new Date(x.started).toLocaleString('vi-VN')} · Đề {x.exam} · {x.score}/{x.exam==='A'?60:85}</p>):<p>Chưa nộp bài.</p>}</details>
 {d.track.closed?<p>Lớp đã khóa.</p>:<><h2>Thi thử có lưu điểm</h2><p>Làm bài trên cùng trình duyệt và giữ trang mở. Đồng hồ tính cả khi đóng trang. Quá hạn nộp, lượt thi nhận 0 điểm. Đáp án tự chọn chỉ lưu trên máy đến khi gửi bài hoặc đăng xuất.</p><Exam key={d.me.id} member={d.me.id} onFinish={refresh}/></>}
 </>:<>
 {admin?<><form onSubmit={form('partner')}>{nameField('Tên đối tác')}<button className="primary" disabled={busy}>Cấp mã quản lý</button></form>
 {d.partners.map(p=><div className="ac-row" key={p.id}><div>{p.label} · {p.classes} lớp · {p.students} học viên · {!p.active?'Đã khóa':p.joined?'Đã kích hoạt':'Chờ kích hoạt'}</div><div>{buttons(p)}</div></div>)}</>:<>
 <form onSubmit={form('class')}>{nameField('Tên lớp mới')}<label>Chương trình<select name="track"><option value="E">Essentials</option><option value="P">Advanced</option></select></label><button className="primary" disabled={busy}>Tạo lớp</button></form></>}
 <h2>{admin?'Báo cáo theo đối tác':'Báo cáo lớp'}</h2>
 <select aria-label="Lọc báo cáo" value={focus} onChange={e=>choose(e.target.value)}><option value="">Tất cả</option>{(admin?d.partners:d.classes).map(c=><option key={c.id} value={c.id}>{c.label} {admin?'':tracks[c.track]+(c.closed?' (đã khóa)':'')}</option>)}</select>
 {current?<><LabSummary group={current.id} key={current.id}/><button disabled={busy} onClick={()=>confirm(current.closed?'Mở lại lớp với môi trường lab mới?':'Khóa lớp và thu hồi mọi phiên lab đang chạy? Điểm đã lưu vẫn được giữ.')&&run({op:'close',cohort:focus})}>{current.closed?'Mở lại lớp':'Khóa lớp'}</button>
 {!current.closed&&<form onSubmit={form('invite',{cohort:focus})}>{nameField('Mã học viên trong lớp')}<button disabled={busy} className="primary">Tạo mã mời</button></form>}</>:!admin&&<p>Chọn một lớp để cấp mã cho từng học viên.</p>}
 <p>{rows.length} hồ sơ · {rows.filter(r=>r.active&&r.joined).length} đang hoạt động · {rows.filter(r=>status(r).complete).length} hoàn thành · {rows.filter(r=>status(r).ready).length} đủ điểm tiếp quản</p>
 <button disabled={!rows.length} onClick={()=>download(rows,admin?d.partners:[d.me])}>Xuất CSV</button><button onClick={refresh}>Cập nhật</button>
 <p>Điểm khóa gồm lab 25%, quiz 15%, xử lý sự cố 15%, dự án 35% và thuyết trình 10%. Hoàn thành từ 70 điểm, đủ 80% số buổi và mọi tiêu chí bắt buộc của dự án. Tiếp quản cần thêm 80% riêng trên mỗi đề và mỗi bài thực hành.</p>
 {rows.map(r=><details key={r.id}><summary>{r.cohort} / {r.label} · {r.done}/{full(r.track)} buổi · {!r.active?'Đã khóa':!r.joined?'Chưa kích hoạt':outcome(r)}</summary>
 {gradeCard(r)}{!admin&&<>{buttons(r)}
 {r.active===1&&!d.classes.find(c=>c.id===r.class_id)?.closed&&<form onSubmit={form('marks',{person:r.id})}>
 {Object.entries(fields).map(([k,v])=><label key={k}>{v}<input name={k} type="number" min={0} max={k==='attendance'?full(r.track):100} defaultValue={r[k]??''} required/></label>)}
 <label><input type="checkbox" name="mandatory" defaultChecked={!!r.mandatory}/> Đạt mọi tiêu chí dự án</label>
 <button disabled={busy} className="primary">Lưu điểm</button></form>}</>}</details>)}
 </>}
 </>}</div>
}
