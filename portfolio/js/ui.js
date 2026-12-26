const $ = s => document.querySelector(s);
const store = {get(k){try{return localStorage.getItem(k)}catch{return null}}, set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const card = (title, body) => `<article><h3>${title}</h3>${body}</article>`;
const grid = x => `<div class="grid">${x}</div>`;
const link = (url, text) => url.startsWith('http') ? `<a href="${url}" target="_blank" rel="noopener">${text}</a> ` : `<small>${text}: chưa có link</small> `;
function fill(id, html){ $('#'+id).innerHTML = html; }

fill('home', `<h2>Home Base</h2><p>Xin chào, mình là ${DATA.name}. ${DATA.role}.</p><p>Đi quanh bản đồ để làm nhiệm vụ, hoặc cuộn xuống để xem nhanh.</p>`);
fill('about', `<h2>Profile House</h2><img class="avatar" src="${DATA.avatar}" alt="Ảnh đại diện của ${DATA.name}"><h3>${DATA.name}</h3><p>Công nghệ thông tin, ${DATA.school}</p><p>${DATA.intro}</p>`);
fill('goal', `<h2>Future Island</h2><h3>${DATA.role}</h3><p lang="en">${DATA.goal}</p>`);
fill('skills', `<h2>Skill Laboratory</h2>` + grid(Object.entries(DATA.skills).map(([g,l]) => card(g, l.map(s => `<button title="${s}: nhóm ${g}">◆ ${s}</button>`).join(''))).join('')));
fill('education', `<h2>Knowledge Academy</h2><details open><summary>${DATA.school}</summary><p>Công nghệ thông tin, ${DATA.years} ${DATA.gpa && '· GPA '+DATA.gpa}</p></details><details><summary>Hoạt động và kinh nghiệm</summary><ul>${DATA.activities.map(a=>`<li>${a}</li>`).join('')}</ul></details><details><summary>Developer Journal</summary><p>${DATA.journal}</p></details>`);
fill('projects', `<h2>Project City</h2><p>${['All','Web','Backend','Networking','Data','Game'].map(f=>`<button data-filter="${f}">${f}</button>`).join('')}</p>` + grid(DATA.projects.map((p,i) => `<article data-tags="${p.tags.join(' ')}"><div class="preview" role="img" aria-label="Minh họa ${p.name}">${p.name.slice(0,2)}</div><h3>${p.name}</h3><p>${p.desc}</p><button data-project="${i}">View Details</button></article>`).join('')));
fill('achievements', `<h2>Achievement Hall</h2>` + grid([['Certificates',DATA.certificates],['Awards',DATA.awards],['Interests',DATA.interests]].map(([a,b])=>card('★ '+a,`<p>${b}</p>`)).join('')));
fill('links', `<p>${DATA.email} · ${link(DATA.github,'GitHub')} ${link(DATA.linkedin,'LinkedIn')}</p>`);
const pages = [['home','Home'],['about','About'],['goal','Career Goal'],['skills','Skills'],['education','Education'],['projects','Projects'],['achievements','Achievements'],['contact','Contact']];
fill('nav', pages.map(([id,t])=>`<a href="#${id}">${t}</a>`).join('') + '<a href="#" id="resume">Resume</a>');

let sound = false, audio;
function beep(f=440){ if(!sound) return; audio ||= new AudioContext(); const o=audio.createOscillator(), g=audio.createGain(); o.type='square'; o.frequency.value=f; g.gain.value=.04; o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime+.08); }
function toast(t){ const el=$('#toast'); el.textContent=t; el.style.display='block'; beep(880); clearTimeout(el.timer); el.timer=setTimeout(()=>el.style.display='none',3000); }
function show(html){ fill('content', html); if(!$('#box').open) $('#box').showModal(); beep(); }
function filter(f, root){ root.querySelectorAll('[data-tags]').forEach(a => a.hidden = f!=='All' && !a.dataset.tags.split(' ').includes(f)); }
function project(i){ const p=DATA.projects[i]; show(`<div class="preview">${p.name}</div><p>${p.desc}</p><p>Vai trò: ${p.role}</p><p>Công nghệ: ${p.tech}</p><p>Chức năng: ${p.features}</p><p>${link(p.github,'GitHub')}${link(p.demo,'Demo')}</p>`); }
function downloadCV(e){ e.preventDefault(); if(!DATA.cv) return toast('Chưa có file CV. Thêm đường dẫn vào js/data.js'); const a=document.createElement('a'); a.href=DATA.cv; a.download=''; a.click(); }
document.addEventListener('click', e => {
  const t=e.target;
  if(t.dataset.filter) filter(t.dataset.filter, t.closest('section'));
  if(t.dataset.project) project(t.dataset.project);
  if(t.closest('.snd')){ sound=!sound; document.querySelectorAll('.snd').forEach(b=>b.setAttribute('aria-pressed',sound)); beep(); }
});
$('#close').onclick = () => $('#box').close();
$('#cv').onclick = $('#resume').onclick = downloadCV;
if(store.get('light')==='1') document.body.classList.add('light');
$('#theme').onclick = () => store.set('light', document.body.classList.toggle('light')?'1':'0');
function palette(){ show(`<h2>Đi tới</h2><input id="q" placeholder="Gõ tên mục">` + pages.map(([id,t])=>`<a class="btn" href="#${id}">${t}</a>`).join('')); $('#q').oninput = e => document.querySelectorAll('#content a').forEach(a => a.hidden = !a.textContent.toLowerCase().includes(e.target.value.toLowerCase())); $('#content').onclick = e => { if(e.target.matches('a.btn')) $('#box').close(); }; }
$('#cmd').onclick = palette;
addEventListener('keydown', e => { if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k' && !$('#intro')){ e.preventDefault(); palette(); } });

const form=$('form');
form.oninput = () => $('#count').textContent = form.message.value.length+'/1000';
form.onsubmit = e => {
  e.preventDefault();
  const bad=[...form.querySelectorAll('input,textarea')].filter(f => { const no=!f.value.trim() || !f.checkValidity(); f.setAttribute('aria-invalid',no); return no; });
  const out=$('#status');
  if(bad.length){ out.textContent='Hãy điền đúng: '+bad.map(f=>f.name).join(', '); return bad[0].focus(); }
  if(!DATA.email.includes('@')){ out.textContent='Chủ trang chưa cấu hình email nên chưa thể gửi.'; return; }
  const b=form.querySelector('button'); b.disabled=true; out.textContent='Đang mở ứng dụng email...';
  setTimeout(()=>{ location.href=`mailto:${DATA.email}?subject=${encodeURIComponent(form.subject.value)}&body=${encodeURIComponent(form.message.value+'\n\n'+form.name.value+' <'+form.email.value+'>')}`; out.textContent='Đã yêu cầu mở email. Thư chỉ được gửi khi bạn bấm Gửi trong ứng dụng đó.'; form.reset(); form.oninput(); b.disabled=false; },400);
};
