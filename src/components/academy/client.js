export async function api(body,admin=false){
 const res=await fetch((admin?'/admin':'')+'/api/academy',{method:'POST',headers:{'content-type':'application/json','X-OC-Academy':'1'},credentials:'same-origin',body:JSON.stringify(body)});
 if(!res.ok)throw Object.assign(Error(({401:'Mã không còn hiệu lực hoặc phiên đã hết hạn.',403:'Không có quyền thực hiện hoặc lớp đã khóa.',409:'Tên đã dùng hoặc dữ liệu vừa thay đổi. Hãy tải lại.',429:'Đã đạt giới hạn 12 lượt trong 24 giờ.',503:'Chưa kết nối dữ liệu của lớp.'})[res.status]||'Chưa thể xử lý. Kiểm tra dữ liệu rồi thử lại.'),{status:res.status});
 return res.json();
}
