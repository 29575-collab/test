const $ = s => document.querySelector(s);
const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback } catch { return fallback } };
const save = (k,v) => localStorage.setItem(k, JSON.stringify(v));
let user = read("tun_user", null);
let requests = read("tun_requests", [
 {id:1,name:"นักเรียนตัวอย่าง",reason:"ติดต่อธุระผู้ปกครอง",date:"2026-12-02",time:"13:00",status:"รออนุมัติ"}
]);
let news = read("tun_news", [
 {title:"แจ้งกำหนดการกิจกรรมวิชาการ",body:"ติดตามรายละเอียดกิจกรรมและกำหนดการจากประกาศของโรงเรียน",date:"2026-11-30"},
 {title:"ประชาสัมพันธ์ข่าวสารโรงเรียน",body:"เว็บไซต์ TUN Connect รวบรวมข่าวสารไว้ในที่เดียว",date:"2026-11-30"}
]);
let events = read("tun_events", [
 {title:"กิจกรรมวิชาการ",date:"2026-12-04"},
 {title:"ประชุมระดับชั้น",date:"2026-12-08"}
]);
let teachers = read("tun_teachers", [
 {name:"ครูสมใจ ใจดี",subject:"ฝ่ายวิชาการ",contact:"teacher1@example.com"},
 {name:"ครูวิชัย ตั้งใจ",subject:"ฝ่ายกิจการนักเรียน",contact:"teacher2@example.com"},
 {name:"ครูสุดา แสงทอง",subject:"ครูที่ปรึกษา",contact:"teacher3@example.com"}
]);
let adminTab = "users";
let users = read("tun_users", [
 {name:"นักเรียนตัวอย่าง",role:"student"},
 {name:"ครูสมใจ ใจดี",role:"teacher"},
 {name:"ผู้ดูแลระบบ",role:"admin"}
]);
function persist(){save("tun_requests",requests);save("tun_news",news);save("tun_events",events);save("tun_teachers",teachers);save("tun_users",users)}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function roleName(r){return {student:"Student · นักเรียน",teacher:"Teacher · ครู",admin:"Admin · ผู้ดูแลระบบ"}[r]}
function enter(name,role){user={name:name||"ผู้ใช้งาน",role};save("tun_user",user);users.push({name:user.name,role});save("tun_users",users);$("#loginModal").classList.add("hidden");render()}
function login(){enter($("#loginName").value.trim(),$("#loginRole").value)}
$("#loginBtn").onclick=login;$("#switchUser").onclick=()=>$("#loginModal").classList.remove("hidden");
function setPage(page){document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));renderPage(page)}
$("#mainNav").addEventListener("click",e=>{const b=e.target.closest("[data-page]");if(b)setPage(b.dataset.page)});
function page(title,html){$("#pageTitle").textContent=title;$("#pageContent").innerHTML=html}
function home(){page("หน้าหลัก",`
 <div class="card" style="background:linear-gradient(115deg,#12345d,#2676d2);color:white;border:0;padding:25px"><small style="color:#d3e8ff">ยินดีต้อนรับสู่ TUN Connect</small><h2 style="margin:9px 0">สวัสดี ${esc(user.name)} 👋</h2><p style="color:#e0efff;margin:0">เชื่อมต่อนักเรียน ครู และข่าวสารของโรงเรียนไว้ในที่เดียว</p></div>
 <div class="grid" style="margin-top:15px"><div class="card stat"><div><small>คำร้องทั้งหมด</small><strong>${requests.length}</strong></div><div class="stat-icon">▤</div></div><div class="card stat"><div><small>ข่าวประชาสัมพันธ์</small><strong>${news.length}</strong></div><div class="stat-icon">▣</div></div><div class="card stat"><div><small>กิจกรรมที่กำหนด</small><strong>${events.length}</strong></div><div class="stat-icon">▦</div></div></div>
 <div class="section-head"><h2>บริการด่วน</h2></div><div class="quick-actions"><button class="quick" onclick="setPage('teachers')">♧<b>ติดต่อครู</b><small>ค้นหารายชื่อครู</small></button><button class="quick" onclick="setPage('requests')">▤<b>ยื่นคำร้อง</b><small>ขออนุญาตออกนอกโรงเรียน</small></button><button class="quick" onclick="setPage('calendar')">▦<b>ดูกิจกรรม</b><small>ตรวจสอบกำหนดการ</small></button></div>
 <div class="section-head"><h2>ข่าวสารล่าสุด</h2><button class="secondary" onclick="setPage('news')">ดูทั้งหมด</button></div><div class="item-list">${news.slice(0,2).map(n=>`<div class="card announcement"><small>${esc(n.date)}</small><h3 style="margin-top:7px">${esc(n.title)}</h3><p>${esc(n.body)}</p></div>`).join("")||'<div class="card">ยังไม่มีข่าวประชาสัมพันธ์</div>'}</div>`)}
function teachersPage(){page("ติดต่อครู",`<div class="card"><h3>รายชื่อครู</h3><p>เลือกช่องทางติดต่อที่โรงเรียนกำหนด (ข้อมูลด้านล่างเป็นตัวอย่าง)</p><div class="teacher-list">${teachers.map(t=>`<div class="teacher"><div class="teacher-info"><div class="avatar">${esc(t.name[0])}</div><div><b>${esc(t.name)}</b><small>${esc(t.subject)}</small></div></div><a class="outline-btn" href="mailto:${encodeURIComponent(t.contact)}">ส่งอีเมล</a></div>`).join("")||"ยังไม่มีรายชื่อครู"}</div></div>`)}
function requestsPage(){let canReview=user.role!=="student";page("คำร้องออกนอกโรงเรียน",`
 <div class="card form-card"><h3>ยื่นคำร้องขออนุญาต</h3><p>กรอกข้อมูลให้ครบถ้วน แล้วส่งคำร้องเพื่อรอผู้มีสิทธิ์พิจารณา</p><form id="requestForm"><div class="field"><label>ชื่อ-นามสกุล</label><input name="name" required value="${esc(user.name)}"></div><div class="form-grid"><div class="field"><label>วันที่ต้องการออก</label><input type="date" name="date" required></div><div class="field"><label>เวลาที่ต้องการออก</label><input type="time" name="time" required></div></div><div class="field"><label>เหตุผล</label><textarea name="reason" required placeholder="ระบุเหตุผลในการขออนุญาต"></textarea></div><button class="primary">ส่งคำร้อง</button></form></div>
 <div class="section-head"><h2>${canReview?"คำร้องทั้งหมด":"คำร้องของฉัน"}</h2></div><div class="card table-wrap"><table><thead><tr><th>ผู้ยื่น</th><th>วันที่ / เวลา</th><th>เหตุผล</th><th>สถานะ</th>${canReview?"<th>การพิจารณา</th>":""}</tr></thead><tbody>${requests.filter(r=>canReview||r.name===user.name).map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.date)}<br>${esc(r.time)}</td><td>${esc(r.reason)}</td><td><span class="pill ${r.status==="ไม่อนุมัติ"?"rejected":r.status==="รออนุมัติ"?"pending":""}">${esc(r.status)}</span></td>${canReview?`<td><button class="secondary" onclick="review(${r.id},'อนุมัติแล้ว')">อนุมัติ</button> <button class="secondary" onclick="review(${r.id},'ไม่อนุมัติ')">ปฏิเสธ</button></td>`:""}</tr>`).join("")||`<tr><td colspan="5">ยังไม่มีคำร้อง</td></tr>`}</tbody></table></div>`);
$("#requestForm").onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));requests.unshift({...d,id:Date.now(),status:"รออนุมัติ"});persist();toast("ส่งคำร้องแล้ว");requestsPage()}}
function review(id,status){requests=requests.map(r=>r.id===id?{...r,status}:r);persist();requestsPage();toast("อัปเดตสถานะแล้ว")}
function calendarPage(){let d=new Date(),year=d.getFullYear(),month=d.getMonth(),first=new Date(year,month,1).getDay(),days=new Date(year,month+1,0).getDate();let cells=Array(first).fill(0).concat(Array.from({length:days},(_,i)=>i+1));page("ปฏิทินกิจกรรม",`<div class="card"><div class="section-head" style="margin-top:0"><h2>${new Intl.DateTimeFormat("th-TH",{month:"long",year:"numeric"}).format(d)}</h2><span class="pill">School Calendar</span></div><div class="calendar-grid">${["อา","จ","อ","พ","พฤ","ศ","ส"].map(x=>`<div class="day head">${x}</div>`).join("")}${cells.map(n=>{let date=n?`${year}-${String(month+1).padStart(2,"0")}-${String(n).padStart(2,"0")}`:"";let ev=events.filter(e=>e.date===date);return `<div class="day ${ev.length?"event":""}">${n||""}${ev.map(e=>`<em>${esc(e.title)}</em>`).join("")}</div>`}).join("")}</div></div><div class="section-head"><h2>รายการกิจกรรม</h2></div><div class="item-list">${events.sort((a,b)=>a.date.localeCompare(b.date)).map(e=>`<div class="card"><b>${esc(e.title)}</b><p>${esc(e.date)}</p></div>`).join("")||'<div class="card">ยังไม่มีกิจกรรม</div>'}</div>`)}
function newsPage(){page("ข่าวประชาสัมพันธ์",`<div class="item-list">${news.map(n=>`<div class="card announcement"><small>${esc(n.date)}</small><h3 style="margin-top:8px">${esc(n.title)}</h3><p>${esc(n.body)}</p></div>`).join("")||'<div class="card">ยังไม่มีข่าว</div>'}</div>`)}
function adminPage(){if(user.role!=="admin"){page("ไม่มีสิทธิ์เข้าถึง",'<div class="card">หน้านี้สำหรับผู้ดูแลระบบเท่านั้น</div>');return}let tabs=[["users","บัญชีผู้ใช้"],["news","ข่าวสาร"],["events","กิจกรรม"],["teachers","รายชื่อครู"],["requests","คำร้อง"]];let content="";
if(adminTab==="users")content=`<form id="userForm" class="form-grid"><div class="field"><label>ชื่อผู้ใช้</label><input name="name" required placeholder="ชื่อ-นามสกุล"></div><div class="field"><label>บทบาท</label><select name="role"><option value="student">นักเรียน</option><option value="teacher">ครู</option><option value="admin">Admin</option></select></div><div><button class="primary">เพิ่มผู้ใช้ในรายการ</button></div></form><div class="table-wrap"><table><tr><th>ชื่อ</th><th>บทบาท</th><th></th></tr>${users.map((u,i)=>`<tr><td>${esc(u.name)}</td><td>${roleName(u.role)}</td><td><button class="secondary" onclick="deleteItem('users',${i})">ลบ</button></td></tr>`).join("")}</table></div>`;
if(adminTab==="news")content=`<form id="newsForm" class="form-grid"><div class="field"><label>หัวข้อข่าว</label><input name="title" required></div><div class="field"><label>วันที่</label><input name="date" type="date" required></div><div class="field" style="grid-column:1/-1"><label>รายละเอียด</label><textarea name="body" required></textarea></div><div><button class="primary">เพิ่มข่าว</button></div></form>${news.map((n,i)=>`<div class="card" style="margin-top:10px"><b>${esc(n.title)}</b><p>${esc(n.body)}</p><button class="secondary" onclick="deleteItem('news',${i})">ลบข่าว</button></div>`).join("")}`;
if(adminTab==="events")content=`<form id="eventForm" class="form-grid"><div class="field"><label>ชื่อกิจกรรม</label><input name="title" required></div><div class="field"><label>วันที่</label><input name="date" type="date" required></div><div><button class="primary">เพิ่มกิจกรรม</button></div></form>${events.map((e,i)=>`<div class="card" style="margin-top:10px"><b>${esc(e.title)}</b><p>${esc(e.date)}</p><button class="secondary" onclick="deleteItem('events',${i})">ลบกิจกรรม</button></div>`).join("")}`;
if(adminTab==="teachers")content=`<form id="teacherForm" class="form-grid"><div class="field"><label>ชื่อครู</label><input name="name" required></div><div class="field"><label>กลุ่มงาน / วิชา</label><input name="subject" required></div><div class="field"><label>อีเมล</label><input name="contact" type="email" required></div><div><button class="primary">เพิ่มรายชื่อครู</button></div></form>${teachers.map((t,i)=>`<div class="card" style="margin-top:10px"><b>${esc(t.name)}</b><p>${esc(t.subject)} · ${esc(t.contact)}</p><button class="secondary" onclick="deleteItem('teachers',${i})">ลบรายชื่อ</button></div>`).join("")}`;
if(adminTab==="requests")content=`<div class="table-wrap"><table><tr><th>ผู้ยื่น</th><th>วันเวลา</th><th>เหตุผล</th><th>สถานะ</th></tr>${requests.map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.date)} ${esc(r.time)}</td><td>${esc(r.reason)}</td><td>${esc(r.status)}</td></tr>`).join("")}</table></div>`;
page("จัดการระบบ (Admin)",`<div class="card"><h3>แผงควบคุมผู้ดูแลระบบ</h3><p>จัดการข้อมูลตัวอย่างของเว็บไซต์จากหน้านี้</p><div class="admin-tabs">${tabs.map(t=>`<button class="${adminTab===t[0]?"active":""}" onclick="adminTab='${t[0]}';adminPage()">${t[1]}</button>`).join("")}</div>${content}</div>`);
if($("#userForm"))$("#userForm").onsubmit=e=>{e.preventDefault();users.push(Object.fromEntries(new FormData(e.target)));persist();adminPage();toast("เพิ่มผู้ใช้ในรายการแล้ว")};
if($("#newsForm"))$("#newsForm").onsubmit=e=>{e.preventDefault();news.unshift(Object.fromEntries(new FormData(e.target)));persist();adminPage();toast("เพิ่มข่าวแล้ว")};
if($("#eventForm"))$("#eventForm").onsubmit=e=>{e.preventDefault();events.push(Object.fromEntries(new FormData(e.target)));persist();adminPage();toast("เพิ่มกิจกรรมแล้ว")};
if($("#teacherForm"))$("#teacherForm").onsubmit=e=>{e.preventDefault();teachers.push(Object.fromEntries(new FormData(e.target)));persist();adminPage();toast("เพิ่มรายชื่อครูแล้ว")};
}
function deleteItem(key,i){if(!confirm("ยืนยันการลบรายการนี้?"))return;({users,news,events,teachers}[key]).splice(i,1);persist();adminPage();toast("ลบรายการแล้ว")}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderPage(p){({home,teachers:teachersPage,requests:requestsPage,calendar:calendarPage,news:newsPage,admin:adminPage}[p]||home)()}
function render(){if(!user){$("#loginModal").classList.remove("hidden");return}$("#displayName").textContent=user.name;$("#displayRole").textContent=roleName(user.role);$("#avatar").textContent=user.name[0]||"U";document.querySelectorAll(".admin-only").forEach(x=>x.classList.toggle("hidden",user.role!=="admin"));setPage("home")}
if(!user)$("#loginModal").classList.remove("hidden");else render();
