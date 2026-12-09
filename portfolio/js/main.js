/* ===== js/main.js ===== */
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];

/* Dữ liệu */
const skills=[["HTML5 / CSS3",90],["JavaScript",80],["Responsive Design",85],["Git / GitHub",75],["Python",65],["Java",60]];
const projects=[
 {t:"Quản lý lịch học",c:"app",e:"📅",g:["#6c4cff","#ff4d8d"],d:"Ứng dụng web giúp sinh viên sắp xếp lịch học, nhắc deadline và xuất lịch ra file. Làm trong hackathon.",tech:["HTML","CSS","JavaScript"],l:"https://github.com/"},
 {t:"Website quán cà phê",c:"web",e:"☕",g:["#ff9f43","#ff4d8d"],d:"Trang giới thiệu quán cà phê với thực đơn lọc theo loại, giỏ hàng đơn giản và bản đồ liên hệ.",tech:["HTML","CSS","JS"],l:"https://github.com/"},
 {t:"Trò chơi rắn săn mồi",c:"game",e:"🐍",g:["#12b886","#6c4cff"],d:"Trò chơi Snake viết bằng Canvas, có bảng điểm, tăng tốc theo cấp và lưu điểm cao nhất.",tech:["JavaScript","Canvas"],l:"https://github.com/"},
 {t:"Máy nghe nhạc mini",c:"app",e:"🎵",g:["#ff4d8d","#ffc933"],d:"Trình phát nhạc có playlist, thanh tiến trình và hiệu ứng equalizer chạy theo bài hát.",tech:["JavaScript","Web Audio"],l:"https://github.com/"}
];

/* Skills */
$("#skillList").innerHTML=skills.map(([n,v])=>`<div class="skill card"><div class="row"><span>${n}</span><span>${v}%</span></div><div class="bar"><span data-w="${v}"></span></div></div>`).join("");
new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){$$("span[data-w]",e.target).forEach(b=>b.style.width=b.dataset.w+"%");o.unobserve(e.target)}}),{threshold:.3}).observe($("#skillList"));

/* Projects + lọc */
const cat={web:"Website",app:"Ứng dụng",game:"Trò chơi"};
$("#projectList").innerHTML=projects.map((p,i)=>`<button class="card proj" data-c="${p.c}" data-i="${i}"><div class="cover" style="background:linear-gradient(135deg,${p.g[0]},${p.g[1]})">${p.e}</div><div class="body"><h3>${p.t}</h3><div class="tags"><span>${cat[p.c]}</span>${p.tech.map(t=>`<span>${t}</span>`).join("")}</div><p>${p.d.slice(0,70)}…</p></div></button>`).join("");
$$(".chip").forEach(b=>b.addEventListener("click",()=>{
 $$(".chip").forEach(x=>x.classList.toggle("on",x===b));
 $$(".proj").forEach(c=>c.classList.toggle("hide",b.dataset.f!=="all"&&c.dataset.c!==b.dataset.f));
}));

/* Modal */
const modal=$("#modal");
const openM=i=>{const p=projects[i];$("#mCover").style.background=`linear-gradient(135deg,${p.g[0]},${p.g[1]})`;$("#mCover").textContent=p.e;$("#mTitle").textContent=p.t;$("#mDesc").textContent=p.d;$("#mTags").innerHTML=p.tech.map(t=>`<span>${t}</span>`).join("");$("#mLink").href=p.l;modal.classList.add("open");$("#mClose").focus()};
const closeM=()=>modal.classList.remove("open");
$("#projectList").addEventListener("click",e=>{const c=e.target.closest(".proj");if(c)openM(c.dataset.i)});
$("#mClose").onclick=closeM;
modal.addEventListener("click",e=>{if(e.target===modal)closeM()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeM()});

/* Menu mobile */
const menu=$("#menu"),burger=$("#burger");
burger.onclick=()=>{const o=menu.classList.toggle("open");burger.setAttribute("aria-expanded",o);burger.textContent=o?"✕":"☰"};
menu.addEventListener("click",e=>{if(e.target.tagName==="A"){menu.classList.remove("open");burger.textContent="☰"}});

/* Dark mode (nhớ lựa chọn) */
const root=document.documentElement,tb=$("#themeBtn");
const setTheme=t=>{root.dataset.theme=t;tb.textContent=t==="dark"?"☀️":"🌙";try{localStorage.setItem("theme",t)}catch(e){}};
let saved=null;try{saved=localStorage.getItem("theme")}catch(e){}
setTheme(saved||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"));
tb.onclick=()=>setTheme(root.dataset.theme==="dark"?"light":"dark");

/* Menu active theo cuộn trang */
const links=$$(".menu a");
new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+e.target.id))}),{rootMargin:"-45% 0px -50% 0px"}).observe&&
$$("main section").forEach(s=>new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+s.id))}),{rootMargin:"-45% 0px -50% 0px"}).observe(s));

/* Sáng tạo: máy nghe nhạc thật (Web Audio) + equalizer + đĩa quay */
const eq=$("#eq");eq.innerHTML=Array.from({length:16},(_,i)=>`<i style="animation-delay:${(i*.13).toFixed(2)}s;animation-duration:${(.6+(i%5)*.15).toFixed(2)}s"></i>`).join("");
let ctx,timer,playing=false;
const notes=[261.6,329.6,392,523.3,392,329.6,293.7,349.2,440,587.3,440,349.2];
function tone(f,t){const o=ctx.createOscillator(),g=ctx.createGain();o.type="triangle";o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.45);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.5)}
$("#playBtn").onclick=()=>{
 playing=!playing;
 $("#record").classList.toggle("playing",playing);eq.classList.toggle("on",playing);
 $("#playBtn").textContent=playing?"❚❚":"▶";$("#playBtn").setAttribute("aria-label",playing?"Tạm dừng":"Phát nhạc");
 if(playing){ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();let i=0;const step=()=>{tone(notes[i++%notes.length],ctx.currentTime)};step();timer=setInterval(step,420)}
 else clearInterval(timer);
};

/* Form + kiểm tra dữ liệu */
const form=$("#form");
const rules={name:v=>v.trim().length>=2||"Nhập họ tên (ít nhất 2 ký tự).",email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)||"Email chưa đúng định dạng, ví dụ ten@email.com.",text:v=>v.trim().length>=10||"Lời nhắn cần ít nhất 10 ký tự."};
form.addEventListener("submit",e=>{
 e.preventDefault();let ok=true;
 Object.keys(rules).forEach(id=>{const el=$("#"+id),r=rules[id](el.value),f=el.parentElement;f.classList.toggle("err",r!==true);$(".msg",f).textContent=r===true?"":r;if(r!==true)ok=false});
 $("#ok").classList.toggle("show",ok);if(ok)form.reset();
});
$$("#form input,#form textarea").forEach(el=>el.addEventListener("input",()=>{el.parentElement.classList.remove("err");$(".msg",el.parentElement).textContent=""}));
