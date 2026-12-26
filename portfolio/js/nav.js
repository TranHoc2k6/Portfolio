// HUD navbar: icon pixel 8x8, mục đang xem, trạng thái cuộn và menu mobile.
(()=>{
const ICONS={home:'183c7eff7e666600',about:'3c3c3c187effff00',goal:'407c7e7c404040e0',skills:'03070e5c38305880',education:'00e7bdbdbdff1800',projects:'a5ffffdbffe7e700',achievements:'7effbd7e3c183c7e',contact:'00ffc3a59981ff00',resume:'7c44744474447c00',search:'384444443 80c0600'.replace(' ',''),theme:'1c387070 70381c00'.replace(' ',''),sound:'1032f5f5f5321000'};
const svg=hex=>{let d='';hex.match(/../g).forEach((row,y)=>{for(let x=0;x<8;x++)if(parseInt(row,16)&(128>>x))d+=`M${x} ${y}h1v1h-1z`;});return `<svg viewBox="0 0 8 8" aria-hidden="true"><path d="${d}"/></svg>`;};
const bar=document.querySelector('.topbar'), nav=document.getElementById('nav'), burger=document.getElementById('burger');
const links=[...nav.querySelectorAll('a')];
links.forEach((a,i)=>{const id=a.id||a.hash.slice(1);a.innerHTML=`<i class="mark"></i>${svg(ICONS[id])}<span>${a.textContent}</span>`;a.style.setProperty('--i',i);});
document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=svg(ICONS[b.dataset.icon]));

const setActive=id=>links.forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
const sections=[...document.querySelectorAll('main>section')], visible=new Set();
let lockUntil=0, atEnd=false, observer;
const refresh=()=>{
  if(Date.now()<lockUntil) return;
  const s=atEnd?{id:'contact'}:sections.find(x=>visible.has(x));
  if(s) setActive(s.id==='world'?'home':s.id); // bản đồ game thuộc Home
};
const observe=()=>{
  observer?.disconnect(); visible.clear();
  const top=parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'))+12;
  observer=new IntersectionObserver(es=>{es.forEach(e=>visible[e.isIntersecting?'add':'delete'](e.target));refresh();},{rootMargin:`-${top}px 0px -50% 0px`});
  sections.forEach(s=>observer.observe(s));
};
observe();
// Cuối trang: section ngắn không lên tới vùng quan sát nên dùng footer làm mốc.
new IntersectionObserver(([e])=>{atEnd=e.isIntersecting&&scrollY>0;refresh();},{threshold:.9}).observe(document.querySelector('footer'));

const onScroll=()=>{ if(scrollY>40) bar.classList.add('scrolled'); else if(scrollY<8) bar.classList.remove('scrolled'); };
addEventListener('scroll',onScroll,{passive:true}); onScroll();

const menu=open=>{bar.classList.toggle('menu-open',open);burger.setAttribute('aria-expanded',open);burger.setAttribute('aria-label',open?'Đóng menu':'Mở menu');};
burger.onclick=()=>menu(!bar.classList.contains('menu-open'));
addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(a&&a.hash&&a.hash!=='#world'){lockUntil=Date.now()+900;setActive(a.hash.slice(1));setTimeout(refresh,950);}
  if(!burger.contains(e.target)&&(!nav.contains(e.target)||e.target.closest('a'))) menu(false);
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&bar.classList.contains('menu-open')){menu(false);burger.focus();}});
addEventListener('resize',()=>{if(innerWidth>699)menu(false);observe();});
})();
