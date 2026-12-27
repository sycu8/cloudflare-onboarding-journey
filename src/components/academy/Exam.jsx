import React,{useEffect,useState,useRef} from 'react';
import data from './bank.json';
import {duration,shuffle,draw} from './paper';
import {api} from './client';
const titles={A:'Application Security Associate',Z:'Zero Trust Associate (beta)'};
const map=new Map(Object.values(data.exams).flat().map(q=>[q.id,q]));
const correct=(q,a)=>q.a.every((v,i)=>v===a?.[i]);
const done=(q,a)=>q.a.every((_,i)=>Number.isInteger(a?.[i]));
function stored(key){try{return JSON.parse(localStorage.getItem(key)||'{}')}catch{return {}}}
const make=(order,until,id,exam)=>({order,until,id,exam,answers:{},flags:[],pos:0,completed:false});
export default function Exam({member,onFinish}){
 const key=member?'oc-class-quiz-'+member:'oc-training-2027-v2';
 const [runs,setRuns]=useState({}),[which,select]=useState(''),[level,setLevel]=useState(0),[section,setSection]=useState('A'),[filter,setFilter]=useState(-1);
 const [busy,setBusy]=useState(false),[msg,say]=useState(''),[errors,showErrors]=useState(false),[now,time]=useState(Date.now);
 const box=useRef(null),guard=useRef(false);
 useEffect(()=>{const s=stored(key);if(s&&typeof s==='object'&&Object.values(s).every(r=>r?.order?.length&&r.order.every(k=>map.has(k))))setRuns(s)},[key]);
 function store(k,r){const updated={...runs,[k]:r};setRuns(updated);try{localStorage.setItem(key,JSON.stringify(updated))}catch{say('Không thể lưu trên trình duyệt. Giữ nguyên trang này.')}}
 const run=runs[which],cur=run&&map.get(run.order[run.pos]);
 const focus=()=>setTimeout(()=>{box.current?.scrollIntoView({block:'start'});box.current?.focus({preventScroll:true})},0);
 async function open(k,fresh=false){
  if(busy)return;
  say('');showErrors(false);setBusy(true);
  try{
   const c=k==='practice'?section:k;
   let r=runs[k];
   if(member && (!r?.completed||fresh)){
    const s=await api({op:'start',exam:c});
    if(r?.id!==s.id)r=make(s.order,s.until,s.id,c);
   }else if(!r||fresh){
    let order=k==='practice'?shuffle(data.exams[c].filter(q=>(!level||q.level===level)&&(filter<0||q.d===filter))).slice(0,10).map(q=>q.id):draw(data.exams,c);
    if(!order.length)throw Error('Không có câu ở bộ lọc này. Chọn mức khác.');
    r=make(order,Date.now()+60000*(k==='practice'?15:duration[c]),null,c);
   }
   store(k,r);time(Date.now());select(k);focus();
  }catch(e){say(e.message)}finally{setBusy(false)}
 }
 async function finish(){
  if(guard.current||!run||run.completed)return;
  guard.current=true;setBusy(true);say('');
  try{
   const score=member?(await api({op:'finish',attempt:run.id,exam:run.exam,answers:run.answers})).score:run.order.filter(id=>correct(map.get(id),run.answers[id])).length;
   store(which,{...run,completed:true,score});onFinish?.();focus();
  }catch(e){say(e.message+' Bấm Nộp bài để thử gửi lại.')}finally{guard.current=false;setBusy(false)}
 }
 useEffect(()=>{
   if(!run||run.completed)return;
   const id=setInterval(()=>{const t=Date.now();time(t);if(t>=run.until){clearInterval(id);finish()}},500);
   return ()=>clearInterval(id);
 },[run,which]);
 useEffect(()=>{
  if(!which||run?.completed)return;
  const k=which,vis=()=>{if(Date.now()>=run.until)finish()};
  document.addEventListener('visibilitychange',vis);
  return ()=>document.removeEventListener('visibilitychange',vis)
 },[run,which]);
 const choices=run?.order.map(x=>map.get(x))||[],n=choices.length;
 const answered=run?choices.filter(q=>done(q,run.answers[q.id])).length:0;
 const seconds=Math.max(0,Math.ceil(((run?.until||0)-now)/1000));
 const put=(updates,scroll=false)=>{if(Date.now()<run.until&&!busy){store(which,{...run,...updates});if(scroll)focus()}else if(!busy)finish()};
 function pick(j,x){const v=[...(run.answers[cur.id]||[])];v[j]=x;put({answers:{...run.answers,[cur.id]:v}})}
 const back=<button type="button" onClick={()=>{if(run&&!run.completed&&!confirm('Đồng hồ vẫn chạy khi quay lại. Tiếp tục?'))return;select('');say('');focus()}}>Danh sách đề</button>;
 return <div className="oc-exam" ref={box} tabIndex={-1}>
  {msg&&<p role="alert">{msg}</p>}
  {!run?<>{['A','Z'].map(c=><div key={c} className="ac-row"><div><div className="ac-index">Đề {c} / 500 câu trong ngân hàng</div><h3>{titles[c]}</h3><p>{c==='A'?'60 câu · 90 phút · Đạt từ 48':'85 câu · 120 phút · Đạt từ 68'} câu đúng</p></div><div>
   <button disabled={busy} className="primary" data-exam={c} onClick={()=>open(c)}>{runs[c]?.completed?'Xem kết quả':runs[c]?'Tiếp tục':'Làm đề '+c}</button>
   {runs[c]?.completed&&<button disabled={busy} onClick={()=>open(c,true)}>Sinh đề mới</button>}</div></div>)}
  {!member&&<div className="ac-study"><h3>Luyện theo chủ đề</h3><p>Tối đa 10 câu trong 15 phút. Các lượt luyện nhanh chỉ dùng để tự kiểm tra.</p>
   <label>Chuyên đề<select value={section} onChange={e=>{setSection(e.target.value);setFilter(-1)}}><option value="A">Application Security</option><option value="Z">Zero Trust</option></select></label>
   <label>Nhóm kiến thức<select value={filter} onChange={e=>setFilter(+e.target.value)}><option value={-1}>Tất cả</option>{data.groups[section].map((g,i)=><option key={g} value={i}>{g}</option>)}</select></label>
   <label>Độ khó<select value={level} onChange={e=>setLevel(+e.target.value)}>{['Hỗn hợp','Nền tảng','Vận dụng','Phân tích'].map((t,i)=><option key={t} value={i}>{t}</option>)}</select></label>
   <button disabled={busy} onClick={()=>{if(!runs.practice||runs.practice.completed||confirm('Thay lượt luyện đang làm?'))open('practice',true)}}>Tạo lượt luyện</button>
   {runs.practice&&<button onClick={()=>open('practice')}>{runs.practice.completed?'Xem lượt vừa làm':'Tiếp tục luyện'}</button>}</div>}
  </>:run.completed?<><h3>{titles[run.exam]} · {run.score}/{n} ({(run.score*100/n).toFixed(1)}%)</h3>
   <p>{run.score>=.8*n?'Đạt mốc 80%':'Cần ôn lại'} · Đã trả lời {answered}/{n}</p>
   {member&&run.score!==choices.filter(q=>correct(q,run.answers[q.id])).length&&<p>Điểm máy chủ khác bản lưu cục bộ. Kiểm tra thời hạn nộp và thiết bị đã gửi bài.</p>}
   {data.groups[run.exam].map((g,j)=>{const sub=choices.filter(q=>q.d===j);return sub.length?<p key={g}>{g} — {sub.filter(q=>correct(q,run.answers[q.id])).length}/{sub.length}</p>:null})}
   {back}<button onClick={()=>showErrors(!errors)}>{errors?'Xem tất cả':'Chỉ xem câu sai'}</button>
   {choices.map((q,i)=>{const v=run.answers[q.id],ok=correct(q,v);if(errors&&ok)return null;return <details key={q.id}><summary>{ok?'Đúng':'Sai'} · {i+1} · {q.q}</summary>
    {q.left.map((s,j)=><p key={j}>{s&&<b>{s} — </b>}Bạn chọn {q.opts[v?.[j]]||'chưa trả lời'}. Đáp án đúng <b>{q.opts[q.a[j]]}</b></p>)}
    <p lang="en">{q.ex}</p>{q.less.map(k=><a key={k} href={'/enterprise-training/#bai-'+k}>Ôn bài {k} → </a>)}</details>})}</>:<>
   <div className="ac-index">Câu {run.pos+1}/{n}　 Đã làm {answered}　 Đã đánh dấu {run.flags.length}　 <strong role="timer">{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</strong></div>
   <fieldset disabled={!seconds||busy} key={cur.id} lang="en"><legend>{cur.q}</legend>
   {cur.a.length===1?cur.opts.map((s,i)=><label key={i} className="ac-opt"><input name={cur.id} type="radio" checked={run.answers[cur.id]?.[0]===i} onChange={()=>pick(0,i)}/> {s}</label>):cur.left.map((s,i)=><label key={i} className="ac-opt">{s}<select value={run.answers[cur.id]?.[i]??''} onChange={e=>pick(i,e.target.value===''?null:+e.target.value)}><option value="">Select a match</option>{cur.opts.map((x,j)=><option value={j} key={x}>{x}</option>)}</select></label>)}</fieldset>
   <button disabled={run.pos===0} onClick={()=>put({pos:run.pos-1},true)}>Câu trước</button><button className="primary" disabled={run.pos>=n-1} onClick={()=>put({pos:run.pos+1},true)}>Câu tiếp</button>
   <button onClick={()=>put({flags:run.flags.includes(cur.id)?run.flags.filter(k=>k!==cur.id):[...run.flags,cur.id]})}>{run.flags.includes(cur.id)?'Bỏ đánh dấu':'Đánh dấu'}</button>
   <label>Đi tới <select value={run.pos} onChange={e=>put({pos:+e.target.value},true)}>{choices.map((q,i)=><option value={i} key={i}>{i+1} {run.flags.includes(q.id)?'★':''} {done(q,run.answers[q.id])?'✓':'chưa xong'}</option>)}</select></label>
   <button disabled={busy} onClick={()=>{if(!seconds||confirm('Còn '+(n-answered)+' câu chưa xong. Nộp bài?'))finish()}}>Nộp bài</button>{back}
  </>}
 </div>
}
