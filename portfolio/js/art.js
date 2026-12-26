// Đồ họa pixel: vẽ sẵn một lần vào canvas phụ, mỗi khung hình chỉ ghép lại.
const make=(w,h,fn)=>{const o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d');fn(g,(col,x,y,a=1,b=1)=>{g.fillStyle=col;g.fillRect(x,y,a,b);});return o;};
// Viền tối quanh sprite
const outline=s=>make(s.width+2,s.height+2,g=>{for(const [x,y] of [[0,1],[2,1],[1,0],[1,2]])g.drawImage(s,x,y);g.globalCompositeOperation='source-in';g.fillStyle='#0b1022';g.fillRect(0,0,s.width+2,s.height+2);g.globalCompositeOperation='source-over';g.drawImage(s,1,1);});
const rnd=(i,n)=>((Math.sin(i*91.7)*43758.5)%1+1)%1*n|0;

// ---- Nhân vật: 3 hướng x 4 bước ----
function hero(dir,f){return outline(make(16,24,(g,r)=>{
  const lift=f===1?[2,0]:f===3?[0,2]:[0,0], sw=f===1?1:f===3?-1:0;
  [[4,lift[0]],[9,lift[1]]].forEach(([x,l])=>{r('#263a6b',x,17,3,5-l);r('#e9ecf8',x,22-l,3,2);});
  r('#3a86ff',3,10,10,8);r('#2563c9',3,16,10,2);r('#64e8ff',3,10,10,1);
  r('#2f70dd',1,11+sw,2,5);r('#2f70dd',13,11-sw,2,5);r('#f1c29a',1,16+sw,2,2);r('#f1c29a',13,16-sw,2,2);
  r('#f1c29a',4,3,8,7);r('#d99d78',5,9,6,1);
  r('#5a3424',3,1,10,4);r('#7b4a2e',5,0,6,2);r('#9a6238',6,1,3,1);
  if(dir==='up'){r('#5a3424',3,4,10,5);r('#8b5cf6',4,11,8,6);r('#a98bff',5,12,6,1);r('#ffd166',7,14,2,2);}
  else if(dir==='down'){r('#5a3424',3,4,1,4);r('#5a3424',12,4,1,4);r('#10172b',5,6,2,2);r('#10172b',9,6,2,2);r('#fff',5,6);r('#fff',9,6);r('#e8837a',4,8);r('#e8837a',11,8);r('#ffd166',7,12,2,3);}
  else{r('#5a3424',3,4,4,5);r('#10172b',10,6,2,2);r('#fff',10,6);r('#8b5cf6',2,11,3,6);}
}));}
const HERO={};for(const d of ['down','up','side'])HERO[d]=[0,1,2,3].map(f=>hero(d,f));

// ---- Cây và công trình ----
const blob=(r,col,cx,cy,rx,ry)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(1-y*y/(ry*ry+1)));r(col,cx-w,cy+y,w*2,1);}};
const TREES=[['#155445','#1f7a52','#3fb06c'],['#3b2a6e','#5b43a8','#8b6ce0'],['#1a5a63','#24848a','#4fc3b0']].map(([a,b,c2])=>outline(make(28,36,(g,r)=>{
  r('#4a3326',11,24,6,12);r('#6b4a33',12,24,2,11);
  blob(r,a,14,18,13,10);blob(r,b,13,14,11,9);blob(r,b,14,7,8,7);blob(r,c2,10,10,5,4);blob(r,c2,13,4,4,3);
  for(let i=0;i<18;i++)r(i%2?c2:a,5+rnd(i,18),7+rnd(i+40,18),2,1);
})));
const solids=[];
function house(z){return outline(make(96,104,(g,r)=>{
  const win=(x,y,w=12,h=12)=>{r('#3a2a22',x-1,y-1,w+2,h+2);r('#ffd166',x,y,w,h);r('#fff3b0',x,y,w/2|0,h/2|0);r('#3a2a22',x+w/2|0,y,1,h);r('#3a2a22',x,y+h/2|0,w,1);};
  const wall=(x,y,w,h)=>{r(z.wall,x,y,w,h);for(let j=y+4;j<y+h;j+=6){r('#0002',x,j,w,1);for(let i=x+(j%12?3:9);i<x+w;i+=12)r('#0002',i,j-5,1,5);}r('#fff3',x,y,3,h);r('#0004',x+w-5,y,5,h);};
  const gable=(y,h,half)=>{for(let i=0;i<h;i++){const w=8+(half-8)*i/h|0;r(z.roof,48-w,y+i,w*2,1);if(i%5===4)r('#0004',48-w,y+i,w*2,1);r('#fff4',48-w,y+i,3,1);r('#0004',48+w-4,y+i,4,1);}r('#0006',48-half,y+h,half*2,3);};
  const door=()=>{r('#2a1b18',39,82,18,22);r('#7a4b32',41,84,14,20);r('#8f5a3b',41,84,6,20);r('#ffd166',51,94,2,2);r('#9aa3bd',36,101,24,3);};
  const id=z.id;
  if(id==='projects'){ [[8,30,28,'#4a6fb5'],[60,40,28,'#6a5ab5'],[30,8,36,'#3f5f9f']].forEach(([x,y,w,col])=>{r(col,x,y,w,104-y);r('#fff4',x,y,w,2);r('#0005',x+w-5,y,5,104-y);for(let j=y+6;j<76;j+=9)for(let i=x+4;i<x+w-7;i+=8)r((i+j)%5?'#64e8ff':'#ffd166',i,j,4,5);});r('#aab',47,0,2,8);r('#ff6b7a',46,0,4,3); }
  else if(id==='goal'){ wall(30,34,36,70);wall(14,70,68,34);gable(16,18,24);r('#cfe',47,2,2,14);r('#64e8ff',45,0,6,5);for(const y of [42,56,70]){r('#64e8ff',34,y,28,3);}win(19,82);win(65,82); }
  else if(id==='arcade'){ r('#44306b',22,24,52,80);r('#ff4fa3',22,24,5,80);r('#ff4fa3',69,24,5,80);r('#ffd166',26,12,44,14);r('#10172b',28,34,40,30);r('#64e8ff',34,40,6,6);r('#ff4fa3',52,48,8,4);r('#8b5cf6',42,54,10,4);r('#8b5cf6',26,68,44,8);r('#fff',34,70,3,3);r('#ff6b7a',52,70,4,3);r('#ffd166',60,70,4,3); }
  else if(id==='contact'){ r('#5a4a86',18,88,60,16);for(let a=0;a<6.3;a+=.12){r(a%1<.5?'#c44dff':'#7c5cbf',48+Math.cos(a)*30-4|0,54+Math.sin(a)*36-4|0,9,9);} }
  else{ wall(10,52,76,52);
    if(id==='education'){gable(24,26,46);for(const x of [14,30,62,78]){r('#f5f7ff',x,56,6,48);r('#0003',x+4,56,2,48);}r('#aab',47,4,2,22);r('#ffd166',49,5,14,9);blob(r,'#fff',48,40,6,6);r('#10172b',48,36,1,5);r('#10172b',48,40,4,1);}
    else{gable(id==='skills'?18:26,id==='skills'?32:24,46);win(17,64);win(67,64);}
    if(id==='home'){r('#8a4b3c',66,20,10,20);r('#333',65,18,12,4);win(42,58);}
    if(id==='about'){for(const x of [16,66]){r('#6b4a33',x,79,16,5);for(let i=0;i<4;i++)r(i%2?'#ff6b9a':'#ffd166',x+2+i*4,76,3,3);}}
    if(id==='achievements'){r('#ffd166',40,34,16,10);r('#ffd166',45,44,6,6);r('#ffd166',41,50,14,3);r('#fff3b0',42,35,3,8);r('#ffd166',36,35,4,5);r('#ffd166',56,35,4,5);}
    if(id==='skills'){for(const [x,y] of [[12,88],[76,84],[20,44]]){blob(r,'#3fb06c',x,y,7,8);blob(r,'#8ff0b0',x-2,y-2,3,3);}r('#64e8ff',44,32,8,10);r('#dff',45,33,2,6);}
  }
  if(!['arcade','contact'].includes(id))door();
}));}

// ---- Bản đồ nền ----
let ground, sprites;
const POND={x:330,y:262,rx:48,ry:26};
function build(){
  const path=new Set(), T=8;
  const lay=(x0,y0,x1,y1)=>{for(let x=Math.min(x0,x1)/T|0;x<=Math.max(x0,x1)/T|0;x++)for(let y=Math.min(y0,y1)/T|0;y<=Math.max(y0,y1)/T|0;y++){path.add(x+','+y);path.add((x+1)+','+y);path.add(x+','+(y+1));path.add((x+1)+','+(y+1));}};
  for(const z of zones){const q=door(z);lay(q.x,q.y,480,q.y);lay(480,q.y,480,350);}
  ground=make(W,H,(g,r)=>{
    r('#1f5c56',0,0,W,H);
    for(let i=0;i<5200;i++){const x=rnd(i,W),y=rnd(i+9000,H);r(['#256b60','#1a514d','#2b7865','#23635b'][i%4],x,y,i%7?3:8,2);if(i%11===0){r('#57a878',x,y-3,1,3);r('#57a878',x+2,y-2,1,2);}if(i%61===0){const f=['#ffd166','#ff8fb8','#cdd6ff'][i%3];r(f,x-1,y,3,1);r(f,x,y-1,1,3);r('#fff',x,y);}}
    for(const k of path){const [a,b]=k.split(',').map(Number);r('#6d5b4b',a*T-2,b*T-2,T+4,T+4);}
    for(const k of path){const [a,b]=k.split(',').map(Number),x=a*T,y=b*T;r('#b59e7c',x,y,T,T);r(['#cbb592','#a89172','#c2ac89'][(a*3+b)%3],x+1,y+1+(a%2),5,4);r('#e0cda8',x+2,y+2+(a%2),2,1);}
    blob(r,'#c9b27e',POND.x,POND.y,POND.rx+6,POND.ry+6);blob(r,'#2a6fb0',POND.x,POND.y,POND.rx,POND.ry);blob(r,'#3a86cf',POND.x-6,POND.y-4,POND.rx-14,POND.ry-10);
    for(const [x,y,a,b] of [[0,0,W,18],[0,H-6,W,6],[0,0,10,H],[W-10,0,10,H]]){r('#c9b27e',x-3,y-3,a+6,b+6);r('#1a3f73',x,y,a,b);}
  });
  sprites=zones.map(z=>({img:house(z),x:z.x-9,y:z.y+z.h-105,base:z.y+z.h}));
  for(let i=0;i<520&&solids.length<90;i++){
    const x=24+rnd(i+3,W-48), y=50+rnd(i+700,H-66), forest=x<300&&y>340;
    if(!forest&&i%3)continue;
    const near=[...path].some(k=>{const [a,b]=k.split(',').map(Number);return Math.abs(a*T-x)<22&&b*T>y-40&&b*T<y+18;});
    if(near||zones.some(z=>x>z.x-34&&x<z.x+z.w+34&&y>z.y-50&&y<z.y+z.h+55)||Math.hypot(x-POND.x,y-POND.y)<75||Math.hypot(x-secret.x,y-secret.y)<50||solids.some(s=>Math.hypot(s.x-x,s.y-y)<22))continue;
    solids.push({x,y});sprites.push({img:TREES[forest?i%2*2:i%3],x:x-15,y:y-35,base:y});
  }
}
const glow=(x,y,rad,col)=>{const g=c.createRadialGradient(x,y,1,x,y,rad);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2);};
const LAMPS=[[458,330],[502,372],[300,188],[610,188],[458,450],[360,330],[600,372],[502,120]];
function draw(now){
  c.setTransform(1,0,0,1,-Math.round(cam.x),-Math.round(cam.y));c.imageSmoothingEnabled=false;
  c.drawImage(ground,0,0);
  for(let i=0;i<14;i++){const a=now/900+i*2.3;if(Math.sin(a)>.2)rect('#bfefff',POND.x-34+rnd(i,68),POND.y-14+rnd(i+5,28),5,1);}
  const moving=p.t>0, frame=moving?Math.floor(p.t*(keys.shift?14:9))%4:0;
  const dir=p.side?'side':p.back?'up':'down';
  const list=[...sprites,{base:p.y,hero:true},...LAMPS.map(([x,y])=>({base:y,lamp:x}))].sort((a,b)=>a.base-b.base);
  for(const s of list){
    if(s.lamp){rect('#10172b',s.lamp-1,s.base-20,3,20);rect('#ffd166',s.lamp-3,s.base-26,7,7);}
    else if(s.hero){rect('#0005',p.x-7,p.y-2,14,4);const img=HERO[dir][frame], by=Math.round(p.y-25+(!moving&&now%1600<800?1:0));c.save();c.translate(Math.round(p.x),by);if(dir==='side'&&p.dir<0)c.scale(-1,1);c.drawImage(img,-9,0);c.restore();}
    else c.drawImage(s.img,s.x,s.y);
  }
  // Ánh sáng đêm
  c.fillStyle='#10103a33';c.fillRect(cam.x,cam.y,cv.width+2,cv.height+2);
  c.globalCompositeOperation='lighter';
  for(const [x,y] of LAMPS)glow(x,y-22,34,'#ffb84744');
  const pulse=Math.sin(now/400)*5;
  glow(310,572,34+pulse,'#c44dff88');glow(490,490,26+pulse,'#64e8ff77');glow(630,305,30,'#ff4fa333');
  for(let i=0;i<40;i++){const x=(rnd(i,W)+Math.sin(now/1200+i)*14),y=rnd(i+77,H)+Math.cos(now/900+i)*10;rect('#d8ff9a',x,y,2,2);glow(x,y,6,'#a6ff7044');}
  c.globalCompositeOperation='source-over';
  for(let i=0;i<4;i++){const t=(now/900+i/4)%1;c.fillStyle=`rgba(220,225,245,${.6-t*.6})`;c.fillRect(zones[0].x+62+Math.sin(t*6)*4,zones[0].y-34-t*30,3+t*5,3+t*5);}
  c.font='bold 10px monospace';c.textAlign='center';
  for(const z of zones){const t=(visited.has(z.id)?'✓ ':'')+z.name,w=c.measureText(t).width+10,x=z.x+40,y=z.y+z.h-112;rect('#ffd166',x-w/2-1,y-1,w+2,15);rect('#10172b',x-w/2,y,w,13);c.fillStyle='#fff';c.fillText(t,x,y+10);}
  rect('#a98bff',secret.x,secret.y+Math.sin(now/300)*2,3,3);
  if(near){const y=p.y-42+Math.sin(now/200)*2;rect('#ffd166',p.x-22,y,44,13);c.fillStyle='#10172b';c.fillText('Nhấn E',p.x,y+10);}
}
