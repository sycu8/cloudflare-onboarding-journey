import course from './course.json';
const root=document.getElementById('oc-course');
if(root) startCourse(root,course);
function startCourse(root,{units,groups,exams}){
const el=id=>root.querySelector('#oc-'+id), quiz=el('quiz'), launch=el('launch');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const title={A:'Application Security Associate',Z:'Zero Trust Associate (beta)'},mins={A:90,Z:120},key='oc-enterprise-20261227-v1';
let state={done:[],runs:{}},active='',tick=0;
const warn=()=>{el('local').textContent='Trình duyệt không cho phép lưu. Giữ trang mở để tiếp tục bài làm.'};
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.runs&&Array.isArray(saved.done))state=saved}catch{warn()}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{warn()}}
const button=(id,label,primary=false,off=false)=>'<button type="button" data-do="'+id+'" class="'+(primary?'oc-main':'')+'" '+(off?'disabled':'')+'>'+label+'</button>';
const row=s=>'<div class="oc-row">'+s+'</div>';
const choice=q=>q.left.length===1;
const answered=(q,r)=>q.a.every((_,j)=>Number.isInteger(r.val[q.id]?.[j]));
const right=(q,r)=>q.a.every((a,j)=>r.val[q.id]?.[j]===a);
const number=n=>String(n).padStart(2,'0');
const progress=()=>el('progress').textContent='Đã tự ôn '+state.done.length+'/16 buổi';
el('units').innerHTML=units.map(u=>(u.n===1?'<h3>Tuần 1–4. Application Services</h3>':u.n===9?'<h3>Tuần 5–8. Zero Trust</h3>':'')+
'<details id="buoi-'+u.n+'"><summary>'+number(u.n)+' &nbsp; '+esc(u.title)+' <span class="oc-sub"> · '+esc(u.sector)+'</span></summary>'+
'<p><strong>'+esc(u.goals)+'</strong> &nbsp; '+esc(u.aim)+'</p><p>'+esc(u.case)+'</p><h4>'+esc(u.h1)+'</h4><p>'+esc(u.c1)+'</p><h4>'+esc(u.h2)+'</h4><p>'+esc(u.c2)+'</p><h4>Tự thực hành</h4><p>'+esc(u.try)+'</p><details><summary>'+esc(u.prompt)+'</summary><p>'+esc(u.why)+'</p></details><p>'+esc(u.after)+'</p>'+
row('<a href="'+u.url+'">Đọc bài nền tảng</a><a href="'+u.links[0]+'">Tài liệu kỹ thuật ↗</a>'+(u.n===4?'<a href="https://onboarding.orangecloud.vn/best-practices/">WAF Builder</a>':'')+'<label><input type="checkbox" data-done="'+u.n+'" '+(state.done.includes(u.n)?'checked':'')+'>Đã ôn</label>')+'</details>').join('');
progress();
function anchor(){const m=location.hash.match(/^#buoi-(\d+)$/);if(m){let t=document.getElementById('buoi-'+m[1]);if(t){t.open=true;t.scrollIntoView()}}}
window.addEventListener('hashchange',anchor);anchor();
function menu(){launch.hidden=!!active;launch.innerHTML=['A','Z'].map(c=>{const r=state.runs[c],n=exams[c].length;
return '<div class="oc-stat"><h3>'+title[c]+'</h3><p>'+n+' câu trong '+mins[c]+' phút. Mốc tự đánh giá '+Math.ceil(n*.8)+'/'+n+'.</p>'+row(button(c,r?(r.end?'Xem kết quả':'Tiếp tục bài làm'):'Bắt đầu đề '+c,true)+(r?.end?button('new'+c,'Làm lại đề '+c):''))+'</div>'}).join('')}
function enter(c,fresh=false){if(fresh&&!confirm('Thay kết quả cũ bằng lượt làm mới?'))return;
active=c;if(fresh||!state.runs[c]){const order=exams[c].map((_,i)=>i);for(let i=order.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
state.runs[c]={until:Date.now()+mins[c]*60000,val:{},flags:[],i:0,order,end:false};save()}
menu();show()}
function update(){if(!active)return;const r=state.runs[active];if(r.end)return;
const rem=Math.ceil((r.until-Date.now())/1000);if(rem<=0){r.end=true;save();show();return}
if(el('time'))el('time').textContent=number(Math.floor(rem/60))+':'+number(rem%60)}
function show(focus=true){clearInterval(tick);const c=active,r=state.runs[c],qs=r.order.map(i=>exams[c][i]),q=qs[r.i],n=qs.length,k=qs.filter(t=>answered(t,r)).length;
if(r.end){const a=qs.filter(t=>right(t,r)).length;
quiz.innerHTML='<h3>'+title[c]+' · '+a+'/'+n+' ('+(100*a/n).toFixed(1)+'%)</h3><p>'+(a>=n*.8?'Đạt mốc tự đánh giá':'Cần ôn lại')+'. Đã trả lời đủ '+k+'/'+n+' câu.</p>'+
'<ul class="oc-list">'+groups[c].map((g,j)=>{const sub=qs.filter(t=>t.d===j);return '<li>'+g+' &nbsp; '+sub.filter(t=>right(t,r)).length+'/'+sub.length+'</li>'}).join('')+'</ul>'+row(button('menu','Về danh sách đề',true)+button('wrong','Chỉ xem câu sai'))+
qs.map((t,j)=>'<details data-ok="'+right(t,r)+'"><summary>'+(right(t,r)?'Đúng':'Sai')+' · '+(j+1)+' · '+t.id+' &nbsp; '+esc(t.q)+'</summary>'+
t.left.map((l,i)=>'<p>'+ (l?'<strong>'+esc(l)+'</strong><br>':'')+'Bạn chọn '+esc(t.opts[r.val[t.id]?.[i]]??'—')+'<br>Đáp án đúng <strong>'+esc(t.opts[t.a[i]])+'</strong></p>').join('')+'<p>'+esc(t.ex)+'</p>'+row(t.less.map(x=>'<a href="#buoi-'+x+'">Ôn buổi '+x+'</a>').join(''))+'</details>').join('')}
else{let val=r.val[q.id]||[];
quiz.innerHTML=row('<strong>'+title[c]+'</strong><span class="oc-time" id="oc-time" role="timer"></span>'+button('menu','Quay lại, giờ vẫn chạy'))+
'<p>Câu '+(r.i+1)+'/'+n+' &nbsp; · &nbsp; Đã trả lời '+k+' &nbsp; · &nbsp; Đánh dấu '+r.flags.length+'</p>'+
'<div lang="en" role="group" aria-labelledby="oc-prompt"><h3 id="oc-prompt">'+esc(q.q)+'</h3>'+
(choice(q)?q.opts.map((s,i)=>'<label class="oc-opt"><input type="radio" name="oc-answer" data-part="0" value="'+i+'" '+(val[0]===i?'checked':'')+'>'+esc(s)+'</label>').join(''):q.left.map((l,j)=>'<label class="oc-opt">'+esc(l)+'<select data-part="'+j+'"><option value="">Select a match</option>'+q.opts.map((s,i)=>'<option value="'+i+'" '+(val[j]===i?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>').join(''))+'</div>'+
row(button('prev','Câu trước',false,r.i===0)+button('next','Câu tiếp',true,r.i===n-1)+button('flag',r.flags.includes(r.i)?'Bỏ đánh dấu':'Đánh dấu'))+
row('<label>Đi tới <select class="oc-pick" id="oc-jump">'+qs.map((t,j)=>'<option value="'+j+'" '+(j===r.i?'selected':'')+'>'+(j+1)+(r.flags.includes(j)?' ★':'')+(answered(t,r)?' ✓':' chưa xong')+'</option>').join('')+'</select></label>'+button('empty','Câu chưa xong',false,k===n)+button('finish','Nộp bài',true));
if(r.until<=Date.now()){r.end=true;save();show();return}update();tick=setInterval(update,1000)}
if(focus){quiz.focus({preventScroll:true});quiz.scrollIntoView()}}
root.addEventListener('change',e=>{const t=e.target;
if(t.dataset.done){let x=Number(t.dataset.done);state.done=state.done.filter(y=>y!==x);if(t.checked)state.done.push(x);save();progress();return}
if(!active)return;const r=state.runs[active];if(r.end)return;if(Date.now()>=r.until){update();return}
if(t.id==='oc-jump'){r.i=Number(t.value);save();show();return}
if(t.dataset.part!==undefined){let q=exams[active][r.order[r.i]],v=r.val[q.id]??=[];v[Number(t.dataset.part)]=t.value===''?null:Number(t.value);save();
const pos=[...quiz.querySelectorAll('[data-part]')].indexOf(t);show(false);quiz.querySelectorAll('[data-part]')[pos]?.focus({preventScroll:true})}});
root.addEventListener('click',e=>{const a=e.target.closest('button[data-do]')?.dataset.do;if(!a)return;
if(a==='A'||a==='Z'){enter(a);return}if(a.startsWith('new')){enter(a.slice(3),true);return}
if(a==='menu'){clearInterval(tick);active='';quiz.innerHTML='';menu();root.querySelector('#exam').scrollIntoView();return}
if(a==='wrong'){let only=e.target.textContent==='Chỉ xem câu sai';quiz.querySelectorAll('[data-ok="true"]').forEach(t=>t.hidden=only);e.target.textContent=only?'Xem tất cả':'Chỉ xem câu sai';return}
const r=state.runs[active];if(!r||r.end)return;
if(a==='prev')r.i--;if(a==='next')r.i++;if(a==='flag')r.flags=r.flags.includes(r.i)?r.flags.filter(j=>j!==r.i):[...r.flags,r.i];
if(a==='empty'){const j=r.order.findIndex(i=>!answered(exams[active][i],r));if(j>=0)r.i=j}
if(a==='finish'){const m=exams[active].filter(t=>!answered(t,r)).length;if(!confirm('Còn '+m+' câu chưa hoàn tất. Nộp bài ngay?'))return;r.end=true}
save();show()});
menu();
}
