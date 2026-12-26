export const blueprint = { A: [18,21,21], Z: [13,13,20,20,19] };
export const duration = { A:90, Z:120 };
export function shuffle(seq){
 const a=seq.slice();
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
export function draw(exams,c){
 const result=blueprint[c].flatMap((limit,d)=>{
  const entries=shuffle(exams[c].filter(q=>q.d===d));
  const picked=[], used=new Set();
  for(const q of entries){
   if(used.has(q.case))continue;
   picked.push(q.id);used.add(q.case);
   if(picked.length===limit)break;
  }
  if(picked.length<limit) throw Error('Insufficient independent cases');
  return picked;
 });
 return shuffle(result);
}
export function assess(record,track){
 const {app,zt,project,quiz,lab,incident,talk,mandatory,attendance,bestA,bestZ}=record;
 const total=project==null?null:(25*lab+15*quiz+15*incident+35*project+10*talk)/100;
 const complete=total!==null && total>=70 && attendance>=Math.ceil(.8*(track==='P'?20:15)) && !!mandatory;
 return {total,complete,ready:!!(complete && bestA>=48 && bestZ>=68 && app>=80 && zt>=80)};
}
