// NEWTON QUEST: intro cinematic vẽ hoàn toàn bằng Canvas 2D.
(()=>{
const KEY='nqIntroSeen', TAU=Math.PI*2;
const seen=()=>{try{return sessionStorage.getItem(KEY)}catch{return null}};
const clamp=v=>Math.max(0,Math.min(1,v)), ease=v=>(v=clamp(v))*v*(3-2*v), mix=(a,b,t)=>a+(b-a)*t;
const rand=(a,b)=>a+Math.random()*(b-a);
// Font pixel 5x7 riêng cho logo
const F={N:'17,25,25,21,19,19,17',E:'31,16,16,30,16,16,31',W:'17,17,17,21,21,27,17',T:'31,4,4,4,4,4,4',O:'14,17,17,17,17,17,14',Q:'14,17,17,17,21,18,13',U:'17,17,17,17,17,17,14',S:'15,16,16,14,1,1,30'};
const CELLS=[];
['NEWTON','QUEST'].forEach((word,line)=>[...word].forEach((ch,i)=>F[ch].split(',').forEach((row,y)=>{
  for(let x=0;x<5;x++) if(+row&(16>>x)) CELLS.push({x:(i-word.length/2)*6+x+.5,y:line*9+y,line});
})));

function play(){
  if(document.getElementById('intro')) return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root=document.createElement('div'); root.id='intro';
  root.setAttribute('role','dialog'); root.setAttribute('aria-modal','true'); root.setAttribute('aria-label','Newton Quest intro');
  root.innerHTML='<canvas aria-hidden="true"></canvas><h1>Newton Quest</h1><p class="ni-line">“Every great discovery begins with a question.”</p><button class="ni-enter">ENTER MY WORLD</button><button class="ni-skip">SKIP INTRO</button>';
  const behind=[...document.querySelectorAll('header,main,footer')];
  behind.forEach(e=>e.inert=true);
  document.body.append(root); document.body.classList.add('intro-lock');
  const cv=root.querySelector('canvas'), g=cv.getContext('2d'), line=root.querySelector('.ni-line'), enter=root.querySelector('.ni-enter'), skip=root.querySelector('.ni-skip');
  let W,H,S,cx,gy,tree,raf,t0=null,exitAt=null,hit=false,closing=false,px=0,last=0;
  let sparks=[];
  const stars=Array.from({length:130},()=>[Math.random(),Math.random()*.75,rand(0,TAU)]);
  const logo=CELLS.map(c=>({...c,a:rand(0,TAU),r:rand(.25,1),d:rand(0,.45)}));
  const R=(c,x,y,w=1,h=1,ctx=g)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);};
  const disc=(c,x,y,r,ctx=g)=>{for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));R(c,x-w,y+j,w*2+1,1,ctx);}};
  const glow=(x,y,r,col)=>{if(r<1)return;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'transparent');g.globalCompositeOperation='lighter';g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.globalCompositeOperation='source-over';};

  function makeTree(){
    const o=document.createElement('canvas');o.width=200;o.height=180;const c=o.getContext('2d');
    for(let y=60;y<180;y++){const w=22+Math.max(0,y-155)*1.1+(y%7<3?2:0),x=90-w/2+Math.sin(y/17)*3;R('#2b1c2e',x,y,w|0,1,c);R('#4d3140',x+4,y,w*.4|0,1,c);R('#8a5a55',x+w-3,y,3,1,c);}
    for(const [dx,dy] of [[-1,-.6],[1,-.55],[-.45,-1],[.6,-.9]]) for(let i=0;i<48;i++) R('#35222f',86+dx*i,92+dy*i,9-i/8|0,6,c);
    const leaves=[[52,66,34],[100,44,42],[150,68,34],[78,40,30],[132,38,28],[32,82,22],[170,86,22],[104,70,32]];
    for(const [col,off,k] of [['#0c2c3a',5,1],['#14505a',0,.86],['#1f7a68',-6,.55],['#46b58a',-10,.22]]) for(const [x,y,r] of leaves) disc(col,x+off/2,y+off,r*k|0,c);
    for(let i=0;i<420;i++){const [x,y,r]=leaves[i%8],a=i*2.4,d=r*Math.sqrt((i*.618)%1);R(['#0c2c3a','#2a8f75','#64d6a0'][i%3],x+Math.cos(a)*d,y+Math.sin(a)*d,3,2,c);}
    for(const [x,y] of [[46,80],[70,52],[128,66],[158,82],[112,30],[34,70]]) apple(x,y,0,c);
    return o;
  }
  function apple(x,y,rot,c=g){
    c.save();c.translate(Math.round(x),Math.round(y));c.rotate(rot);
    disc('#5a0f24',0,0,5,c);disc('#e8364f',0,0,4,c);R('#ff8a5c',-3,-2,2,2,c);R('#fff',-2,-2,1,1,c);R('#6b4a33',0,-8,1,4,c);R('#64d68a',1,-8,3,2,c);
    c.restore();
  }
  function newton(x,y,startled,t){
    const r=(c,a,b,w,h)=>R(c,x+a,y+b,w,h);
    const br=startled?0:Math.round(Math.sin(t*2)*.6+.4);
    r('#0b1022',7,15+br,18,17-br);r('#5b3fa8',8,16+br,16,15-br);r('#8b5cf6',19,17+br,4,13-br);
    r('#2a2350',2,28,24,6);r('#3d3470',2,28,18,2);r('#120d22',0,31,8,5);r('#ffd166',3,32,2,1);
    r('#c9c4d8',8,2,17,17);r('#eeeaf6',9,1,14,6);r('#c9c4d8',6,8,5,13);r('#c9c4d8',23,8,4,14);r('#8f89a8',7,18,4,4);r('#8f89a8',23,19,3,4);
    r('#f4c7a1',10,6,12,11);r('#d99d78',11,16,10,1);r('#fff',14,17,5,6);r('#ffd166',16,24,1,1);r('#ffd166',16,27,1,1);
    if(startled){r('#fff',12,9,3,3);r('#fff',18,9,3,3);r('#10172b',13,10,1,1);r('#10172b',19,10,1,1);r('#7a2430',15,13,3,3);
      r('#5b3fa8',3,12,4,9);r('#f4c7a1',2,8,4,4);r('#FFD166',29,-4,3,9);r('#FFD166',29,7,3,3);}
    else{r('#6b4a5a',12,11,3,1);r('#6b4a5a',18,11,3,1);r('#b8695a',15,14,3,1);r('#8b5cf6',6,21,5,6);r('#7a2f3a',7,23,15,7);r('#fff3d6',8,23,13,3);r('#f4c7a1',6,26,3,3);r('#f4c7a1',20,26,3,3);}
  }
  function burst(x,y,n,cols,sp){for(let i=0;i<n;i++){const a=rand(0,TAU),v=rand(.3,1)*sp;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,l:rand(.5,1.3),c:cols[i%cols.length]});}}

  function backdrop(t){
    const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#060a1c');sky.addColorStop(.6,'#151c4a');sky.addColorStop(1,'#33235c');
    g.fillStyle=sky;g.fillRect(0,0,W,H);
    for(const [x,y,p] of stars){g.globalAlpha=.35+.65*Math.abs(Math.sin(t*1.3+p));R(p>5?'#64e8ff':'#fff',x*W+px*2,y*H,p>5.9?2:1,p>5.9?2:1);}
    g.globalAlpha=1;
    const mx=W*.8+px*3,my=H*.2;glow(mx,my,60,'#8b5cf655');disc('#f3e9c6',mx,my,13);disc('#d8cba8',mx+4,my-3,3);disc('#d8cba8',mx-4,my+5,2);
    for(const [col,base,amp,d] of [['#1c2358',.72,30,6],['#121a40',.79,20,11]]) for(let x=0;x<W;x+=3){
      const y=H*base-Math.abs(Math.sin((x+px*d)/47+d))*amp-Math.sin((x+px*d)/19)*5;R(col,x,y,3,H-y|0);}
  }
  function world(t){
    backdrop(t);
    const tx=cx-90+px*4;
    glow(cx,gy-80,Math.min(W,170),'#64e8ff22');
    g.drawImage(tree,Math.round(tx-10),gy-178);
    R('#12343c',0,gy,W,H-gy);R('#2a8f75',0,gy,W,2);
    for(let x=0;x<W;x+=7){R('#1f6a5c',x,gy-2-(x%3),1,3);R('#0c262e',(x*13)%W,gy+6+(x*7)%Math.max(8,H-gy-8),3,1);}
    // vệt sáng trăng
    g.globalCompositeOperation='lighter';g.fillStyle='#7fb8ff0d';
    for(const o of [0,34]){g.beginPath();g.moveTo(W*.8-o,0);g.lineTo(W*.8-o+16,0);g.lineTo(cx-o+20,gy);g.lineTo(cx-o-20,gy);g.fill();}
    g.globalCompositeOperation='source-over';
    const nx=cx+18, jolt=t>2.5&&t<3 ? Math.round(Math.sin((t-2.5)*TAU)*4):0;
    newton(nx,gy-35-jolt,t>2.5&&t<4.2,t);
    glow(nx+16,gy-20,45,'#ffb84726');
    for(let i=0;i<14;i++){const x=(i*47+Math.sin(t+i)*12+W)%W,y=gy-8-(i*19%70)+Math.sin(t*1.4+i*2)*6;R('#ffd166',x,y);glow(x,y,5,'#ffd16655');}
  }
  // Vị trí quả táo theo thời gian
  function applePos(t){
    const hx=cx+34, hy=gy-39, top=gy-108;
    if(t<1.6) return [hx+(t>1?Math.round(Math.sin(t*40)):0),top,0];
    if(t<2.5) {const k=(t-1.6)/.9;return [hx,mix(top,hy,k*k),0];}
    const k=clamp((t-2.5)/1.3);return [hx+22*k,hy-30*k-Math.sin(k*Math.PI)*16,k*TAU];
  }
  function orb(x,y,r,t){
    glow(x,y,r*4,'#64e8ff99');disc('#1a6c9c',x,y,r);disc('#64e8ff',x,y,r*.72|0);disc('#eafdff',x-1,y-1,r*.36|0);
    for(let i=0;i<20;i++){const a=t*3+i*TAU/20;R(i%3?'#64e8ff':'#ffd166',x+Math.cos(a)*r*1.7,y+Math.sin(a)*r*.6,2,2);}
  }
  function portal(e){
    const open=ease((e-.5)/.8), zoom=1+Math.pow(clamp((e-1.5)/1.1),3)*14, r=Math.min(W,H)*.3*open*zoom, x=W/2, y=H/2;
    if(r<2) return;
    glow(x,y,r*1.8,'#64e8ff88');disc('#07233f',x,y,r|0);
    for(let i=0;i<220;i++){const d=((i*.618-e*.35)%1+1)%1,a=i*.5+e*3+d*5,s=zoom>3?4:2;R(['#64e8ff','#2a7fd0','#eafdff','#8b5cf6'][i%4],x+Math.cos(a)*d*r,y+Math.sin(a)*d*r,s,s);}
    glow(x,y,r*.6,'#eafdffaa');
    for(let i=0;i<28;i++){const a=i*TAU/28,s=Math.max(3,r*.17|0),ax=x+Math.cos(a)*r,ay=y+Math.sin(a)*r;R('#0b1022',ax-s/2-1,ay-s/2-1,s+2,s+2);R('#41508f',ax-s/2,ay-s/2,s,s);R(i%4?'#8091d0':'#64e8ff',ax-s/2,ay-s/2,s,Math.max(1,s/4|0));}
  }

  function frame(now){
    if(t0===null)t0=now;
    const dt=Math.min(.05,(now-(last||now))/1000);last=now;
    const t=reduce?9:(now-t0)/1000, e=exitAt===null?-1:(now-exitAt)/1000;
    const [ax,ay,rot]=applePos(t);
    const zk=ease((t-3.8)/1)*(1-ease((t-5.6)/1.2)), z=1+zk*3.2+(e>1.5?(e-1.5)*1.5:0);
    const fk=ease((t-3.8)/1)*(1-ease((t-5.6)/1.2));
    const shake=!reduce&&t>2.5&&t<2.9?(2.9-t)*10:0;
    g.save();
    g.translate(W/2+rand(-shake,shake),H/2+rand(-shake,shake));g.scale(z,z);g.translate(-mix(W/2,ax,fk),-mix(H/2,ay,fk));
    world(t);
    if(t<4.6){glow(ax,ay,t>3.8?26:10,'#ff8a5c77');apple(ax,ay,rot);}
    else if(t<5.6) orb(ax,ay,mix(4,9,ease((t-4.6)/.6))|0,t);
    if(t>2.5&&t<3.1) glow(cx+34,gy-36,60*(1-(t-2.5)/.6)+8,'#ffe08a');
    if(!hit&&t>2.5&&!reduce){hit=true;burst(cx+34,gy-37,70,['#ffd166','#ff9a3c','#fff3b0'],70);}
    for(const p of sparks){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=70*dt;if(p.l>0)R(p.c,p.x,p.y,p.l>.6?2:1,p.l>.6?2:1);}
    sparks=sparks.filter(p=>p.l>0);
    g.restore();

    if(t>5.4){ // logo ghép từ các pixel năng lượng
      R(`rgba(5,8,24,${.62*ease((t-5.6)/1.5)})`,0,0,W,H);
      const k=Math.max(2,Math.floor(Math.min(W*.86/35,H*.28/16))), ly=Math.round(H*.14);
      if(t<6.2) orb(W/2,H/2,Math.max(1,(1-(t-5.4)/.8)*34)|0,t);
      if(t>7) glow(W/2,ly+k*8,k*22,'#8b5cf644');
      const out=e<0?0:ease(e/.9);
      for(const p of logo){
        const q=ease((t-5.4-p.d)/1.5), far=Math.sin(q*Math.PI)*p.r*W*.35;
        let x=mix(W/2,W/2+p.x*k,q)+Math.cos(p.a)*far, y=mix(H/2,ly+p.y*k,q)+Math.sin(p.a)*far;
        x+=Math.cos(p.a)*out*p.r*W; y+=Math.sin(p.a)*out*p.r*H+out*out*30;
        g.globalAlpha=1-out;
        const done=q>=1&&!out, sheen=done&&Math.abs(p.x+p.y-((t*16)%70-30))<2;
        if(done) R('#4c2a9e',x+1,y+Math.ceil(k/2),k,k);
        R(sheen?'#fff':done?(p.line?'#64e8ff':'#ffd166'):(p.d>.22?'#64e8ff':'#ffd166'),x,y,k,k);
        if(done) R('#ffffff88',x,y,k,1);
      }
      g.globalAlpha=1;
    }
    if(e>0){portal(e);if(e>2.2){R(`rgba(200,250,255,${clamp((e-2.2)/.4)})`,0,0,W,H);if(e>2.6)close();}}
    if(e<0){line.classList.toggle('show',t>7.3);
      if(t>8.1&&!enter.classList.contains('show')){enter.classList.add('show');enter.focus({preventScroll:true});}}
    g.fillStyle='#000';g.globalAlpha=1-clamp(reduce?1:t/.9);g.fillRect(0,0,W,H);g.globalAlpha=1;
    if(!reduce||e>=0) raf=requestAnimationFrame(frame);
  }

  function resize(){
    const w=root.clientWidth,h=root.clientHeight;
    S=Math.max(2,Math.floor(Math.min(w/180,h/250)));
    W=cv.width=Math.ceil(w/S);H=cv.height=Math.ceil(h/S);cv.style.width=W*S+'px';cv.style.height=H*S+'px';
    g.imageSmoothingEnabled=false;cx=Math.round(W/2)-10;gy=Math.round(H*.83);
    if(reduce) raf=requestAnimationFrame(frame);
  }
  function close(){
    if(closing)return;closing=true;
    try{sessionStorage.setItem(KEY,'1')}catch{}
    root.classList.add('off');document.body.classList.remove('intro-lock');behind.forEach(e=>e.inert=false);
    removeEventListener('resize',resize);removeEventListener('keydown',key);
    setTimeout(()=>{cancelAnimationFrame(raf);root.remove();document.getElementById('game')?.focus({preventScroll:true});},reduce?0:650);
  }
  const key=e=>{if(e.key==='Escape')close();};
  enter.onclick=()=>{
    if(exitAt!==null)return;
    if(reduce)return close();
    enter.classList.add('lit');exitAt=performance.now();
    setTimeout(()=>{enter.classList.remove('show');line.classList.remove('show');},350);
  };
  skip.onclick=close;
  root.onpointermove=e=>{if(!reduce)px=e.clientX/root.clientWidth-.5;};
  addEventListener('resize',resize);addEventListener('keydown',key);
  tree=makeTree();resize();skip.focus({preventScroll:true});
  if(!reduce) raf=requestAnimationFrame(frame);
}
window.NQIntro={play};
document.getElementById('replay').onclick=play;
if(!seen()) play();
})();
