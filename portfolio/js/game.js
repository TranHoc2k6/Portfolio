const cv=$('#game'), c=cv.getContext('2d'), W=960, H=640;
// id, tên, x, y, màu mái, màu tường
const zones=[['home','Home Base',440,250,'#ff6b7a','#f3d9a4'],['about','Profile House',180,140,'#FFD166','#c98f65'],['skills','Coding Forest',150,420,'#2f9e68','#245c48'],['projects','Project City',700,140,'#3A86FF','#8fa8d8'],['education','Academy',440,70,'#8B5CF6','#d8cff5'],['achievements','Achievement Hall',740,400,'#e6a522','#fff0bd'],['goal','Future Island',450,500,'#64E8FF','#4b6cb7'],['contact','Contact Portal',270,540,'#c44dff','#3b2a68'],['arcade','Arcade',590,290,'#ff4fa3','#44306b']]
 .map(([id,name,x,y,roof,wall])=>({id,name,x,y,roof,wall,w:80,h:56}));
const secret={x:920,y:600};
const p={x:480,y:350,dir:1,back:false,t:0}, keys={}, cam={x:0,y:0};
let visited, target=null, last=0, near=null;
try{ visited=new Set(JSON.parse(store.get('quest'))||[]); }catch{ visited=new Set(); }
const total=zones.length-1;
const progress=()=>$('#quest').textContent=`Nhiệm vụ: đã khám phá ${visited.size}/${total} khu vực${visited.size===total?' · Huy hiệu World Explorer 🏆':''}`;
progress();
const rect=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
const hit=(x,y)=>x<10||y<20||x>W-10||y>H-6||((x-POND.x)/(POND.rx+4))**2+((y-POND.y)/(POND.ry+4))**2<1||solids.some(t=>Math.abs(t.x-x)<9&&Math.abs(t.y-y)<6)||zones.some(z=>x>z.x-6&&x<z.x+z.w+6&&y>z.y&&y<z.y+z.h);
const door=z=>({x:z.x+z.w/2,y:z.y+z.h+8});

function arcade(){
  let score=0,time=15;
  show(`<h2>Bug Hunt</h2><p id="hud">Bắt bug trong 15 giây</p><button id="bug">BUG</button><p><a href="#projects" id="go">Mở portfolio dự án</a></p>`);
  const bug=$('#bug'), hud=$('#hud');
  bug.onclick=()=>{score++;bug.style.marginLeft=Math.random()*70+'%';beep(600+score*20);};
  $('#go').onclick=()=>$('#box').close();
  const id=setInterval(()=>{ if(!bug.isConnected||!$('#box').open) return clearInterval(id); hud.textContent=`Điểm ${score} · còn ${--time}s`; if(!time){clearInterval(id);bug.disabled=true;} },1000);
}
function interact(){
  if(!near) return;
  target=null; for(const k in keys) keys[k]=false;
  if(near===secret) return show('<h2>Secret Room</h2><p>Bạn tìm ra phòng bí mật! “Mọi bug đều là một nhiệm vụ phụ.”</p>');
  if(near.id==='arcade') return arcade();
  show($('#'+near.id).innerHTML);
  const f=$('#content form'); if(f){ f.remove(); $('#content').insertAdjacentHTML('beforeend','<a class="btn" href="#contact" onclick="box.close()">Mở form liên hệ</a>'); }
  if(!visited.has(near.id)){ visited.add(near.id); store.set('quest',JSON.stringify([...visited])); progress(); toast(visited.size===total?'Mở khóa: World Explorer':'Hoàn thành: '+near.name); }
}
function update(dt){
  const speed=(keys.shift?190:110)*dt;
  let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0), dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
  if(dx||dy) target=null;
  else if(target){ const q=door(target), x=q.x-p.x, y=q.y-p.y, d=Math.hypot(x,y); if(d<4) target=null; else {dx=x/d;dy=y/d;} }
  const len=Math.hypot(dx,dy)||1, ox=p.x, oy=p.y, nx=p.x+dx/len*speed, ny=p.y+dy/len*speed;
  if(!hit(nx,p.y)) p.x=nx;
  if(!hit(p.x,ny)) p.y=ny;
  // Bị công trình chặn khi đi theo click thì dịch chuyển thẳng tới cửa.
  if(target && Math.hypot(p.x-ox,p.y-oy)<speed*.3){ Object.assign(p,door(target)); target=null; }
  if(dx||dy){ p.side=Math.abs(dx)>=Math.abs(dy); if(p.side) p.dir=Math.sign(dx); else p.back=dy<0; }
  p.t=dx||dy?p.t+dt:0;
  near=zones.find(z=>Math.hypot(door(z).x-p.x,door(z).y-p.y)<30) || (Math.hypot(secret.x-p.x,secret.y-p.y)<30?secret:null);
  const tx=Math.max(0,Math.min(W-cv.width,p.x-cv.width/2)), ty=Math.max(0,Math.min(H-cv.height,p.y-cv.height/2));
  cam.x+=(tx-cam.x)*Math.min(1,dt*6); cam.y+=(ty-cam.y)*Math.min(1,dt*6);
}
function loop(now){ const dt=Math.min(.05,(now-last)/1000); last=now; if(!$('#box').open&&!document.hidden&&!document.body.classList.contains('intro-lock')){update(dt);draw(now);} requestAnimationFrame(loop); }
build();
requestAnimationFrame(loop);
addEventListener('keydown',e=>{ if($('#box').open||e.target.matches('input,textarea,button,a')||$('#intro:not(.off)')) return; const k=e.key.toLowerCase(); if(k.startsWith('arrow')&&e.target===cv) e.preventDefault(); else if(k.startsWith('arrow')) return; keys[k]=true; if(k==='e') interact(); });
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
addEventListener('blur',()=>{for(const k in keys) keys[k]=false;});
cv.onclick=e=>{ cv.focus({preventScroll:true}); const r=cv.getBoundingClientRect(), x=(e.clientX-r.left)*cv.width/r.width+cam.x, y=(e.clientY-r.top)*cv.height/r.height+cam.y; target=zones.find(z=>x>z.x-8&&x<z.x+z.w+8&&y>z.y-20&&y<z.y+z.h+16)||null; };
document.querySelectorAll('[data-k]').forEach(b=>{ b.onpointerdown=()=>keys[b.dataset.k]=true; b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[b.dataset.k]=false; });
$('#act').onclick=interact;
