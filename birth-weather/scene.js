// Draws the birth card as a seamless 7-second loop.
// set(options) prepares a card, render(t) draws the moment t (0 to T seconds). makeScene() gives a separate scene, so two can run side by side.
const makeScene=()=>{
const W=1080,H=1350,T=7,HZ=770,FLOOR=1050,VX=540,TAU=Math.PI*2;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const ease=p=>p<.5?2*p*p:1-(-2*p+2)**2/2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let ctx,o,sky,land,words,clouds,plants=[],drops=[],sprites,phase,wet,grey,R;
const BABY={x:415,y:925};

// ---------- colours ----------
const SKY={night:['#081537','#17305f','#3a5688'],dawn:['#2f62ad','#e79a8a','#ffd9a0'],dusk:['#4c3a80','#d9657a','#ffbe72'],day:['#1673c9','#58b4ea','#cfeefb']};
const DULL={night:['#0b1328','#1d2a45','#39496a'],dawn:['#44566f','#7f8896','#b9b3b0'],dusk:['#3d3d58','#75697c','#b39690'],day:['#4a6981','#86a0b0','#c6d3d8']};
const LEAF={plant:['#8fc63f','#74b235','#a4d455','#5e9c2f'],grow:['#2f8f2d','#3fa336','#237a27','#58b53f'],fill:['#4c9a30','#66aa39','#3c842b','#86b844'],rest:['#c2a55a','#a98c48','#b89a50','#8c7a42'],gold:['#b99a35','#cda83a','#9d8a31','#8f9a3a']};
const TALL={rest:24,plant:50,grow:112,fill:122,gold:116};

// ---------- one clump of rice, drawn in several sway positions ----------
function clump(stage,seed,sway){
 const [c,g]=mk(170,170),r=rnd(seed),n={rest:12,plant:7,grow:24,fill:25,gold:23}[stage],h=TALL[stage];
 g.translate(85,164);
 const leaf=(x0,len,lean,col,w)=>{const tx=x0+lean*len+sway*len*.13,ty=-len*(1-Math.abs(lean)*.28),mx=x0+lean*len*.25+sway*len*.03,my=-len*.62;
  g.fillStyle=col;g.beginPath();g.moveTo(x0-w,0);g.quadraticCurveTo(mx-w,my,tx,ty);g.quadraticCurveTo(mx+w,my,x0+w,0);g.fill()};
 for(let i=0;i<n;i++)leaf((r()-.5)*(stage==='plant'?8:stage==='rest'?15:20),h*(.68+r()*.36),(r()-.5)*(stage==='rest'?.3:stage==='plant'?.75:.95),LEAF[stage][r()*4|0],stage==='plant'?1.8:2.5);
 if(stage==='gold'||stage==='fill')for(let i=0;i<9;i++){ // drooping heads of grain
  const x0=(r()-.5)*16,d=r()<.5?-1:1,len=h*(.85+r()*.2),bx=x0+d*(8+r()*24)+sway*13,by=-len,droop=stage==='gold'?34+r()*14:20+r()*8,ex=bx+d*(18+r()*10)+sway*5,ey=by+droop;
  g.strokeStyle=stage==='gold'?'#b48f30':'#7aa63f';g.lineWidth=1.5;g.beginPath();g.moveTo(x0,0);g.quadraticCurveTo(x0,-len*.7,bx,by);g.quadraticCurveTo(ex,by-5,ex,ey);g.stroke();
  for(let k=0;k<=9;k++){const p=k/9,q=1-p,x=q*q*bx+2*q*p*ex+p*p*ex,y=q*q*by+2*q*p*(by-5)+p*p*ey;
   g.fillStyle=stage==='gold'?['#f2c84b','#e3b039','#ffdc73'][k%3]:['#c5d477','#b1c763','#d8df97'][k%3];
   for(const s of[-1,1]){g.beginPath();g.ellipse(x+s*2.7,y+1,1.9,4.1,s*.5,0,TAU);g.fill()}}}
 return c}

// ---------- scenery ----------
function cloudSprite(seed,light,shade){const[c,g]=mk(420,220),r=rnd(seed);
 const puff=(x,y,s,col,inner)=>{const k=g.createRadialGradient(x-s*.25,y-s*.35,s*.1,x,y,s);k.addColorStop(0,inner);k.addColorStop(.6,col);k.addColorStop(1,col+'00');g.fillStyle=k;g.beginPath();g.arc(x,y,s,0,TAU);g.fill()};
 for(let i=0;i<13;i++){const p=i/12;puff(60+p*300,152-Math.sin(p*Math.PI)*34+r()*14,34+r()*16,shade,shade)}
 for(let i=0;i<15;i++){const p=r();puff(80+p*260,132-Math.sin(p*Math.PI)*(38+r()*32),30+r()*30,light,light)}
 return c}
function ridge(g,base,amp,f,p,top,bottom,rough){const k=g.createLinearGradient(0,base-amp*1.4,0,HZ+10);k.addColorStop(0,top);k.addColorStop(1,bottom);g.fillStyle=k;g.beginPath();g.moveTo(0,HZ+12);
 for(let x=0;x<=W;x+=6)g.lineTo(x,base-Math.sin(x/f+p)*amp-Math.sin(x/f*2.7+p*2)*amp*.28-Math.sin(x/19+p)*rough-Math.sin(x/7.3)*rough*.5);g.lineTo(W,HZ+12);g.fill()}
function palm(g,x,y,h,lean,r){
 const tx=x+lean,ty=y-h;g.strokeStyle='#6a543c';g.lineCap='round';
 for(let i=0;i<20;i++){const p=i/20,q=(i+1)/20;g.lineWidth=11-p*5;g.beginPath();g.moveTo(x+lean*p*p,y-h*p);g.lineTo(x+lean*q*q,y-h*q);g.stroke()}
 g.lineCap='butt';
 for(let i=0;i<11;i++){const a=-Math.PI*1.12+i*(Math.PI*1.24/10)+(r()-.5)*.12,L=h*.34*(.9+r()*.25),ex=tx+Math.cos(a)*L,ey=ty+Math.sin(a)*L*.62+L*.34,cx=tx+Math.cos(a)*L*.55,cy=ty+Math.sin(a)*L*.75-8;
  for(let k=2;k<=16;k++){const p=k/16,q=1-p,X=q*q*tx+2*q*p*cx+p*p*ex,Y=q*q*ty+2*q*p*cy+p*p*ey,l=(1-Math.abs(p-.45)*1.25)*26+5;g.strokeStyle=['#2f6b2e','#3d7f35','#25592a'][k%3];g.lineWidth=2.6;g.beginPath();g.moveTo(X,Y);g.lineTo(X-6+Math.cos(a)*8,Y+l);g.moveTo(X,Y);g.lineTo(X+7+Math.cos(a)*8,Y+l*.75);g.stroke()}
  g.strokeStyle='#5d8a3c';g.lineWidth=2.4;g.beginPath();g.moveTo(tx,ty);g.quadraticCurveTo(cx,cy,ex,ey);g.stroke()}
 g.fillStyle='#7a5a2c';for(const[d,e]of[[-7,7],[6,9],[0,13]]){g.beginPath();g.arc(tx+d,ty+e,7,0,TAU);g.fill()}}
function hut(g,r){
 const x=96,y=905;g.fillStyle='rgba(20,30,10,.28)';g.beginPath();g.ellipse(x+105,y+3,150,14,0,0,TAU);g.fill();
 g.fillStyle='#51371f';for(const p of[6,66,128,190])g.fillRect(x+p,y-62,10,64);
 g.fillStyle='#7b5730';g.fillRect(x-10,y-70,222,11);
 g.fillStyle='#c49a5e';g.fillRect(x,y-164,202,95); // woven bamboo wall
 for(let i=0;i<17;i++)for(let j=0;j<8;j++){g.fillStyle=(i+j)%2?'rgba(120,80,35,.28)':'rgba(255,230,170,.2)';g.fillRect(x+i*12,y-164+j*12,12,(j===7?11:12))}
 g.fillStyle='rgba(60,35,10,.25)';g.fillRect(x+140,y-164,62,95);g.fillStyle='rgba(40,25,8,.35)';g.fillRect(x,y-164,202,16);
 const lit=phase==='night'||grey||phase==='dusk';
 g.fillStyle=lit?'#ffcf66':'#38281a';g.fillRect(x+22,y-138,48,40);g.fillStyle='#6b4a28';g.fillRect(x+44,y-138,4,40);g.fillRect(x+18,y-100,56,5);
 g.fillStyle=lit?'#f2b54f':'#2d2014';g.fillRect(x+112,y-146,42,77);
 g.strokeStyle='#6b4a28';g.lineWidth=6;g.beginPath();g.moveTo(x+116,y-66);g.lineTo(x+138,y+4);g.moveTo(x+150,y-66);g.lineTo(x+172,y+4);g.stroke();g.lineWidth=5;for(let i=1;i<5;i++){g.beginPath();g.moveTo(x+116+i*5,y-66+i*15);g.lineTo(x+150+i*5,y-66+i*15);g.stroke()}
 // nipa thatch
 const roof=(w0,w1,y0,y1)=>{for(let k=0;k<2;k++)for(let i=0;i<190;i++){const p=r(),q=.25+r()*.75;g.strokeStyle=['#8b6a3b','#a07d48','#6f5229','#b8935a'][r()*4|0];g.lineWidth=4;const a=x+101+(p-.5)*w0,b=x+101+(p-.5)*w1;g.beginPath();g.moveTo(a+(b-a)*(q-.25),y0+(y1-y0)*(q-.25));g.lineTo(a+(b-a)*q,y0+(y1-y0)*q+r()*7);g.stroke()}};
 g.fillStyle='#7d5d32';g.beginPath();g.moveTo(x-34,y-150);g.lineTo(x+56,y-258);g.lineTo(x+146,y-258);g.lineTo(x+236,y-150);g.fill();roof(90,268,y-258,y-152);
 g.fillStyle='#5b4224';g.fillRect(x+50,y-264,102,11)}
const inYard=(x,y)=>((x-190)/390)**2+((y-905)/50)**2<1;
const bundX=y=>VX+.86*(y-HZ),onBund=(x,y)=>Math.abs(x-bundX(y))<.075*(y-HZ)+3||(y>HZ+66&&y<HZ+79);

function build(){
 R=rnd(o.seed||77);wet=['storm','rain','drizzle'].includes(o.sky);grey=wet||o.sky==='cloudy';
 phase=o.hour<5||o.hour>=19?'night':o.hour<7?'dawn':o.hour>=17?'dusk':'day';
 const night=phase==='night',S=(grey?DULL:SKY)[phase];let g;[sky,g]=mk(W,H);
 let k=g.createLinearGradient(0,0,0,HZ);k.addColorStop(0,S[0]);k.addColorStop(.62,S[1]);k.addColorStop(1,S[2]);g.fillStyle=k;g.fillRect(0,0,W,HZ+5);
 if(night&&!grey){g.fillStyle='#fff';for(let i=0;i<190;i++){g.globalAlpha=.25+R()*.7;g.beginPath();g.arc(R()*W,R()*690,.7+R()*R()*2.4,0,TAU);g.fill()}g.globalAlpha=1}
 if(!grey){const sx=865,sy=phase==='day'?560:night?585:704,rad=night?56:phase==='day'?52:60,glow=night?'190,205,255':phase==='day'?'255,246,205':'255,190,110';
  k=g.createRadialGradient(sx,sy,rad*.6,sx,sy,420);k.addColorStop(0,`rgba(${glow},.75)`);k.addColorStop(.25,`rgba(${glow},.28)`);k.addColorStop(1,`rgba(${glow},0)`);g.fillStyle=k;g.fillRect(0,0,W,HZ);
  g.fillStyle=night?'#f7f3dc':phase==='day'?'#fffbe6':'#ffe2a0';g.beginPath();g.arc(sx,sy,rad,0,TAU);g.fill();
  if(night){g.fillStyle='rgba(170,170,150,.35)';for(const[a,b,s]of[[-18,-12,13],[16,8,17],[-6,24,9],[22,-22,7]]){g.beginPath();g.arc(sx+a,sy+b,s,0,TAU);g.fill()}}}
 // mountains, hazier with distance
 [land,g]=mk(W,H);
 const M=night?[['#24375f','#2f4670'],['#172a49','#203658'],['#0e2030','#13283a']]:grey?[['#8399a6','#a7b6bd'],['#5f7a80','#86999b'],['#3e5a4c','#56705c']]:phase==='day'?[['#7fa9c9','#b5d3df'],['#4f8a8d','#8fb9ab'],['#2f6b3f','#4f8a4d']]:[['#8a7fa5','#dba697'],['#5f6485','#a98186'],['#37503f','#5b6a4b']];
 ridge(g,690,46,150,.7,M[0][0],M[0][1],2);ridge(g,722,38,118,2.9,M[1][0],M[1][1],2.5);
 k=g.createLinearGradient(0,690,0,HZ);k.addColorStop(0,S[2]+'00');k.addColorStop(1,S[2]+'aa');g.fillStyle=k;g.fillRect(0,690,W,HZ-690); // mist
 for(let i=0;i<150;i++){const x=R()*W,s=7+R()*15;g.fillStyle=i%2?M[2][0]:M[2][1];g.beginPath();g.ellipse(x,HZ-s*.35,s*1.1,s,0,0,TAU);g.fill()} // tree line
 // flooded field mirrors the sky
 k=g.createLinearGradient(0,HZ,0,FLOOR);k.addColorStop(0,S[2]);k.addColorStop(.35,S[1]);k.addColorStop(1,S[0]);g.fillStyle=k;g.fillRect(0,HZ,W,H-HZ);
 g.save();g.globalAlpha=.4;g.translate(0,HZ*2);g.scale(1,-1);g.drawImage(land,0,HZ-90,W,90,0,HZ-90,W,90);g.restore();
 g.fillStyle=o.stage==='rest'?'rgba(122,100,62,.86)':o.stage==='plant'?'rgba(92,74,44,.3)':'rgba(44,62,24,.88)';g.fillRect(0,HZ,W,H-HZ);
 // far fields, a patchwork
 const far=LEAF[o.stage];for(let i=0;i<7;i++){const y=HZ+i*i*.75;for(let x=-40;x<W;){const w=70+R()*150;g.fillStyle=far[R()*4|0];g.globalAlpha=o.stage==='plant'?.45:.9;g.beginPath();g.moveTo(x,y);g.lineTo(x+w-5,y);g.lineTo(x+w-3+i*2,y+2+i*1.5);g.lineTo(x+i*2,y+2+i*1.5);g.fill();x+=w}}g.globalAlpha=1;
 // earth banks between the paddies
 const earth=(pts)=>{g.fillStyle='#6d5a36';g.beginPath();pts.forEach(p=>g.lineTo(...p));g.fill()};
 earth([[0,HZ+68],[W,HZ+68],[W,HZ+79],[0,HZ+79]]);earth([[bundX(HZ)-3,HZ],[bundX(HZ)+3,HZ],[bundX(H)+.075*(H-HZ),H],[bundX(H)-.075*(H-HZ),H]]);
 const grass=(x,y,s,n)=>{for(let i=0;i<n;i++){g.strokeStyle=['#6f9a3a','#5a8431','#86ad4a','#4a7029'][R()*4|0];g.lineWidth=Math.max(1,2.4*s);const a=x+(R()-.5)*22*s;g.beginPath();g.moveTo(a,y);g.quadraticCurveTo(a,y-9*s,a+(R()-.5)*14*s,y-(10+R()*12)*s);g.stroke()}};
 for(let x=0;x<W;x+=7)grass(x,HZ+72+R()*4,.45,2);
 for(let y=HZ+4;y<H;y+=2+(y-HZ)*.02){const s=(y-HZ)/360;for(let i=0;i<3;i++)grass(bundX(y)+(R()-.5)*.14*(y-HZ),y,s,2)}
 // rice, far to near. Distant rows are painted once, near rows sway
 sprites=[0,1,2,3].map(v=>[-1,-.66,-.33,0,.33,.66,1].map(s=>clump(o.stage,91+v*37,s)));plants=[];
 for(let y=HZ+20;y<1215;){const s=(y-HZ)/360,dx=(o.stage==='plant'?66:52)*s;
  for(let i=Math.floor(-VX/dx)-1;i<=(W-VX)/dx+1;i++){const x=VX+(i+.5)*dx+(R()-.5)*dx*.28,yy=y+(R()-.5)*5*s;if(inYard(x,yy)||onBund(x,yy)||x<-60||x>W+60)continue;
   const z=170*s*(.9+R()*.22),v=R()*4|0;if(s<.3)g.drawImage(sprites[v][3],x-z/2,yy-z*.965,z,z);else plants.push([x,yy,z,v])}
  y+=Math.max(2.6,(o.stage==='plant'?44:33)*s*s)}
 // yard
 k=g.createLinearGradient(0,855,0,955);k.addColorStop(0,'#7f9a48');k.addColorStop(1,'#5f7d38');g.fillStyle=k;g.beginPath();g.ellipse(190,905,390,50,0,0,TAU);g.fill();
 g.fillStyle='rgba(176,142,92,.75)';g.beginPath();g.ellipse(330,922,190,20,0,0,TAU);g.fill();
 for(let i=0;i<420;i++){const a=R()*TAU,q=Math.sqrt(R()),x=190+Math.cos(a)*q*388,y=905+Math.sin(a)*q*49;if(((x-330)/190)**2+((y-922)/20)**2>1)grass(x,y,.5,2)}
 palm(g,52,884,300,-26,R);palm(g,352,872,232,34,R);hut(g,R);
 // clouds
 const L=night?'#5a6d96':grey?'#dfe6ea':phase==='day'?'#ffffff':'#ffe3cf',D=night?'#37496f':o.sky==='storm'?'#66757f':grey?'#9babb5':phase==='day'?'#c3d9e8':'#c98f9b';
 clouds=[];const n=o.sky==='clear'?0:o.sky==='partly'?3:9;const C=[cloudSprite(5,L,D),cloudSprite(23,L,D),cloudSprite(61,L,D)];
 for(let i=0;i<n;i++)clouds.push({c:C[i%3],x:n===3?[90,560,840][i]:i*132-150+R()*60,y:n===3?[520,575,500][i]:455+R()*95,s:n===3?[.95,.6,.8][i]:1.05+R()*.4,a:14+R()*16,p:R()*TAU});
 drops=[];const cnt={storm:300,rain:170,drizzle:70}[o.sky]||0;for(let i=0;i<cnt;i++)drops.push([R()*1400,R(),8+(R()*4|0),.5+R()*.5]);
 if(!o.bare)text()}

// ---------- words ----------
function text(){let g;[words,g]=mk(W,H);
 const wrap=(t,x,y,w,lh)=>{let l='';for(const word of t.split(' ')){const n=l?l+' '+word:word;if(l&&g.measureText(n).width>w){g.fillText(l,x,y);y+=lh;l=word}else l=n}g.fillText(l,x,y);return y+lh};
 const lines=t=>{let k=1,l='';for(const w of t.split(' ')){const m=l?l+' '+w:w;if(l&&g.measureText(m).width>960){k++;l=w}else l=m}return k};
 g.fillStyle='#fff';g.shadowColor='rgba(8,25,50,.55)';g.shadowBlur=14;g.font='700 38px Figtree,sans-serif';wrap(o.when,60,92,960,46);
 let size=92;do{size-=4;g.font=`400 ${size}px "Lilita One",Figtree,sans-serif`}while((size>70&&lines(o.title)>2)||(size>52&&lines(o.title)>3));
 const y=wrap(o.title,60,125+size,960,size*1.04);g.font='700 40px Figtree,sans-serif';const fy=Math.min(y+4,480);wrap(o.facts,60,fy,960,48);
 g.shadowBlur=0;g.shadowColor='transparent';if(o.climate)gaugeBox(g,o.climate,60,fy+22);
 g.shadowBlur=0;g.shadowColor='transparent';g.fillStyle='#17301c';g.fillRect(0,FLOOR,W,H-FLOOR);const fit=(t,x,y,w,px,face)=>{do g.font=face.replace('#',px--);while(g.measureText(t).width>w&&px>18);g.fillText(t,x,y)};
 g.fillStyle='#ffd23f';fit(o.rice,60,1106,960,38,'700 #px Figtree,sans-serif');
 if(o.harvest)chart(g,o.harvest,fit);else if(o.riceYear)riceYear(g,o.riceYear);
 g.fillStyle='#b9cdbb';g.font='400 22px Figtree,sans-serif';g.fillText('Sources: Open-Meteo'+(o.climate?', CRU':'')+(o.harvest?', PSA':'')+(o.calendar?', RiceAtlas':''),60,1332)}
// Thermometer and rain gauge: the birth year (white mark) against this year (the fill, drawn moving in gauges())
const TH={lo:c=>Math.min(c.t0,c.t1)-.7,hi:c=>Math.max(c.t0,c.t1)+.4},frac=(c,v)=>(v-TH.lo(c))/(TH.hi(c)-TH.lo(c)),wet1=c=>Math.max(c.r0,c.r1)*1.15;
function gaugeBox(g,c,x,y){c.x=x;c.y=y;const small='600 25px Figtree,sans-serif';
 g.fillStyle='rgba(12,28,48,.66)';g.beginPath();g.roundRect(x,y,700,196,18);g.fill();g.font='400 22px Figtree,sans-serif';g.fillStyle='#d5e2ec';g.fillText(`${c.place}, whole year`,x+24,y+33);
 g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.roundRect(x+32,y+50,22,116,11);g.fill();g.beginPath();g.arc(x+43,y+164,19,0,TAU);g.fill();
 g.beginPath();g.roundRect(x+370,y+52,48,128,[4,4,10,10]);g.fill();
 const d=Math.round((c.t1-c.t0)*10)/10,q=Math.round((c.r0/c.r1-1)*100);
 const fit=(t,X,Y,w,px)=>{do g.font=`400 ${px--}px "Lilita One",Figtree,sans-serif`;while(g.measureText(t).width>w);g.fillText(t,X,Y)};
 // each line starts with its key: a white mark for the birth year, a dot for this year
 const line=(X,Y,t,now)=>{g.fillStyle=now||'#fff';if(now){g.beginPath();g.arc(X+8,Y-8,8,0,TAU);g.fill()}else g.fillRect(X,Y-10,16,4);g.font=small;g.fillStyle='#fff';g.fillText(t,X+26,Y)};
 line(x+80,y+76,`${c.now} ${c.past?'was':'is'}`,'#ff5a4e');line(x+80,y+160,d?'than when I was born':'as when I was born');
 line(x+440,y+76,`${c.year} had`);line(x+440,y+160,(q?'than ':'as ')+c.now,'#5cc3ff');g.fillStyle='#ffd23f';
 fit(d?`${Math.abs(d).toFixed(1)}°C ${d<0?'cooler':'warmer'}`:'just as warm',x+80,y+122,272,44);fit(q?`${Math.abs(q)}% ${q<0?'less':'more'} rain`:'as much rain',x+440,y+122,240,44)}
function gauges(g,c,t){const {x,y}=c,p=ease(clamp((t-.4)/1.1,0,1))*clamp((T-t)/.3,0,1),mix=(a,b)=>a+(b-a)*p;
 const bot=y+158,tall=100,ty=v=>bot-frac(c,v)*tall;g.fillStyle='#ff5a4e';g.beginPath();g.arc(x+43,y+164,14,0,TAU);g.fill();const l=ty(mix(c.t0,c.t1));g.beginPath();g.roundRect(x+37,l,12,y+160-l,6);g.fill();
 const ry=v=>y+176-v/wet1(c)*120,w=ry(mix(c.r0,c.r1));g.fillStyle='#5cc3ff';g.beginPath();g.moveTo(x+374,w);for(let k=0;k<=40;k+=4)g.lineTo(x+374+k,w+Math.sin(k*.32+t/T*TAU*4)*2);g.lineTo(x+414,y+168);g.quadraticCurveTo(x+414,y+176,x+406,y+176);g.lineTo(x+382,y+176);g.quadraticCurveTo(x+374,y+176,x+374,y+168);g.fill();
 g.fillStyle='#fff';g.fillRect(x+28,ty(c.t0)-2,30,4);g.fillRect(x+364,ry(c.r0)-2,60,4)}
// Rice calendar, for births without harvest records: when each crop grows and is harvested, with the birthday marked
function riceYear(g,c){const x0=60,w=960,X=d=>x0+(d-1)/365*w,rows=c.seasons.length,h=rows>2?30:38,gap=rows>2?8:12,y0=1146;
 const bar=(a,b,y,col)=>{g.fillStyle=col;const part=(p,q)=>{g.beginPath();g.roundRect(X(p),y,X(q)-X(p),h,6);g.fill()};if(b>=a)part(a,b);else{part(a,366);part(1,b)}},wrapDay=d=>((d-1)%365+365)%365+1;
 c.seasons.forEach((s,i)=>{const y=y0+i*(h+gap),mid=wrapDay(s.hk-20);bar(s.pk,mid,y,'#4f9a52');bar(mid,wrapDay(s.hk+10),y,'#e3b039')});
 g.textAlign='center';g.fillStyle='#b9cdbb';g.font='400 24px Figtree,sans-serif';'JFMAMJJASOND'.split('').forEach((m,i)=>g.fillText(m,x0+(i+.5)*w/12,1290));
 g.fillStyle='#fff';g.fillRect(X(c.day)-3,y0-10,6,rows*(h+gap)+8);g.beginPath();g.arc(X(c.day),y0-12,9,0,TAU);g.fill();g.textAlign='left';
 let k=640;for(const[t,col]of[['growing','#4f9a52'],['harvest','#e3b039'],['birthday','#fff']]){g.fillStyle=col;g.fillRect(k,1316,18,18);g.fillStyle='#b9cdbb';g.font='400 22px Figtree,sans-serif';g.fillText(t,k+26,1332);k+=130}}
// Harvest chart: one bar per year, the birth year in yellow, a dashed line at the average of the others
function chart(g,h,fit){const n=Math.abs(h.pc),x0=476,x1=918,base=1272,top=1168,max=Math.max(h.avg,...h.bars.map(b=>b[1]||0)),Y=v=>base-(base-top)*v/max,step=(x1-x0)/h.bars.length;
 g.fillStyle='#fff';fit(n<3?'Average':`${n}% ${h.pc>0?'above':'below'}`,60,1192,380,72,'400 #px "Lilita One",Figtree,sans-serif');
 fit(n<3?'rice harvest':'average rice harvest',60,1234,380,34,'600 #px Figtree,sans-serif');g.fillStyle='#b9cdbb';fit(`${h.place}, ${h.when}`,60,1274,380,28,'400 #px Figtree,sans-serif');
 h.bars.forEach(([y,v],i)=>{const x=x0+i*step,me=y===h.year;if(v!=null){g.fillStyle=me?'#ffd23f':'#5f8f68';g.beginPath();g.roundRect(x+4,Y(v),step-8,base-Y(v),[5,5,0,0]);g.fill()}
  if(me||i===0||i===h.bars.length-1){g.textAlign='center';g.fillStyle=me?'#ffd23f':'#b9cdbb';g.font=(me?'700':'400')+' 24px Figtree,sans-serif';g.fillText(y,x+step/2,base+28)}
  if(me){g.font='700 28px Figtree,sans-serif';g.fillText(v.toFixed(1),x+step/2,Math.min(Y(v),Y(h.avg))-10)}});
 g.textAlign='left';g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([9,7]);g.beginPath();g.moveTo(x0,Y(h.avg));g.lineTo(x1+4,Y(h.avg));g.stroke();g.setLineDash([]);
 g.fillStyle='#fff';g.font='600 24px Figtree,sans-serif';g.fillText('average',x1+12,Y(h.avg)+1);g.font='700 28px Figtree,sans-serif';g.fillText(h.avg.toFixed(1),x1+12,Y(h.avg)+30);g.font='400 20px Figtree,sans-serif';g.fillText('t/ha',x1+56,Y(h.avg)+30)}

// ---------- stork and baby ----------
function face(g,x,y,s,happy){g.fillStyle='#d99f6c';g.beginPath();g.arc(x,y,s,0,TAU);g.fill();g.fillStyle='#2b1b12';g.beginPath();g.arc(x,y-s*.12,s*.98,Math.PI*1.12,Math.PI*1.88);g.quadraticCurveTo(x,y-s*.45,x-s*.9,y-s*.45);g.fill();
 g.strokeStyle='#2b1b12';g.lineWidth=s*.11;g.lineCap='round';for(const d of[-1,1]){g.beginPath();happy?g.arc(x+d*s*.36,y+s*.08,s*.15,Math.PI,TAU):g.arc(x+d*s*.36,y+s*.02,s*.15,0,Math.PI);g.stroke()}
 g.beginPath();g.arc(x,y+s*.3,s*.24,.2,Math.PI-.2);g.stroke();g.fillStyle='rgba(226,90,80,.35)';for(const d of[-1,1]){g.beginPath();g.arc(x+d*s*.6,y+s*.32,s*.17,0,TAU);g.fill()}g.lineCap='butt'}
function sling(g,x,y){g.fillStyle='#f4f8ff';g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-20,y+22,x-52,y+44,x-44,y+76);g.quadraticCurveTo(x,y+118,x+44,y+76);g.bezierCurveTo(x+52,y+44,x+20,y+22,x,y);g.fill();
 g.strokeStyle='#b9cbe0';g.lineWidth=2.5;for(const d of[-24,-8,12,28]){g.beginPath();g.moveTo(x,y+8);g.quadraticCurveTo(x+d*.7,y+34,x+d,y+88-Math.abs(d)*.3);g.stroke()}
 face(g,x-4,y+60,21,false);g.fillStyle='#f4f8ff';g.beginPath();g.moveTo(x-44,y+74);g.quadraticCurveTo(x,y+72,x+44,y+72);g.quadraticCurveTo(x,y+118,x-44,y+74);g.fill();g.beginPath();g.ellipse(x-9,y-3,11,6,.5,0,TAU);g.ellipse(x+11,y-3,11,6,-.5,0,TAU);g.fill()}
function wing(g,f,near){ // f: 1 fully up, -1 fully down
 const up=-f*150,mx=18,X=(p,w)=>-22+p*70+w;g.fillStyle=near?'#20252b':'#343b43';
 for(let i=0;i<8;i++){const p=.42+i*.083,bx=X(p,mx*p),by=-14+up*p,L=78-i*5;g.save();g.translate(bx,by);g.rotate(.15-f*.5*p+i*.02);g.beginPath();g.ellipse(L/2,0,L/2,9,0,0,TAU);g.fill();g.restore()}
 g.fillStyle=near?'#ffffff':'#dfe6ec';g.beginPath();g.moveTo(-40,-10);g.quadraticCurveTo(-34,-14+up*.6,30+18,-14+up);g.quadraticCurveTo(66,-10+up*.62,62,-6+up*.3);g.quadraticCurveTo(52,2,30,2);g.fill();
 g.strokeStyle='rgba(120,140,160,.4)';g.lineWidth=2;for(let i=1;i<4;i++){g.beginPath();g.moveTo(-20+i*16,-6);g.quadraticCurveTo(0+i*14,-10+up*.35,18+i*12,-12+up*.62);g.stroke()}}
function stork(g,x,y,f,carry,tilt){g.save();g.translate(x,y);g.rotate(tilt);
 g.strokeStyle='#d8432f';g.lineWidth=5;g.lineCap='round';for(const d of[0,7]){g.beginPath();g.moveTo(48,10+d);g.lineTo(112,17+d);g.lineTo(172,14+d*1.4);g.lineTo(188,20+d);g.stroke()}g.lineCap='butt';
 wing(g,f*.92,false);
 g.fillStyle='#20252b';g.beginPath();g.moveTo(50,-14);g.lineTo(108,-6);g.lineTo(104,8);g.lineTo(48,14);g.fill();
 const k=g.createLinearGradient(0,-30,0,30);k.addColorStop(0,'#fff');k.addColorStop(1,'#cfdae4');g.fillStyle=k;g.beginPath();g.ellipse(4,0,74,27,.05,0,TAU);g.fill();
 g.strokeStyle='#fbfdff';g.lineWidth=21;g.lineCap='round';g.beginPath();g.moveTo(-54,-4);g.bezierCurveTo(-84,-4,-92,-32,-126,-28);g.stroke();g.lineCap='butt';
 g.fillStyle='#fff';g.beginPath();g.ellipse(-130,-28,20,16,.1,0,TAU);g.fill();
 if(carry)sling(g,-190,-6);
 g.fillStyle='#e2572f';g.beginPath();g.moveTo(-143,-36);g.lineTo(-216,-10);g.lineTo(-143,-20);g.fill();g.fillStyle='#c4441f';g.beginPath();g.moveTo(-143,-26);g.lineTo(-216,-10);g.lineTo(-143,-19);g.fill();
 g.fillStyle='#20252b';g.beginPath();g.ellipse(-136,-31,5.5,4.5,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-137.5,-32.5,1.6,0,TAU);g.fill();
 wing(g,f,true);g.restore()}
function heart(g,x,y,s){g.beginPath();g.moveTo(x,y+s);g.bezierCurveTo(x-s*1.6,y-s*.2,x-s*.7,y-s*1.3,x,y-s*.4);g.bezierCurveTo(x+s*.7,y-s*1.3,x+s*1.6,y-s*.2,x,y+s);g.fill()}
function baby(g,t){const a=clamp((T-.05-t)/.3,0,1),q=clamp((t-2.95)/.35,0,1),b=1+Math.sin(q*Math.PI)*.13,w=Math.sin(t*TAU*1.6)*.35;
 g.save();g.globalAlpha=a;g.translate(BABY.x,BABY.y);g.scale(b,2-b);
 g.fillStyle='rgba(30,25,10,.3)';g.beginPath();g.ellipse(0,3,66,10,0,0,TAU);g.fill();
 g.strokeStyle='#d99f6c';g.lineWidth=11;g.lineCap='round';for(const d of[-1,1]){g.beginPath();g.moveTo(d*22,-34);g.lineTo(d*(44+w*8*d),-60-Math.abs(w)*22);g.stroke()}g.lineCap='butt';
 g.fillStyle='#f4f8ff';g.beginPath();g.moveTo(-56,-24);g.quadraticCurveTo(-58,4,0,4);g.quadraticCurveTo(58,4,56,-24);g.quadraticCurveTo(0,-46,-56,-24);g.fill();
 face(g,0,-54,25,true);
 g.fillStyle='#c9964f';g.beginPath();g.moveTo(-62,-20);g.quadraticCurveTo(-56,8,-34,8);g.lineTo(34,8);g.quadraticCurveTo(56,8,62,-20);g.quadraticCurveTo(0,-4,-62,-20);g.fill(); // woven basket
 g.strokeStyle='rgba(95,60,20,.55)';g.lineWidth=2;for(let i=-5;i<=5;i++){g.beginPath();g.moveTo(i*11,-12);g.lineTo(i*8.5,8);g.stroke()}g.beginPath();g.moveTo(-54,-6);g.quadraticCurveTo(0,8,54,-6);g.stroke();g.restore();
 g.fillStyle='#e8344e';for(let i=0;i<4;i++){const p=(t-3.3-i*.62)/1.7;if(p>0&&p<1){g.globalAlpha=Math.sin(p*Math.PI)*a;heart(g,BABY.x+[-34,30,-8,46][i]+Math.sin(p*7+i)*9,BABY.y-92-p*110,9+i%2*4)}}g.globalAlpha=1}

// ---------- one frame ----------
function render(t,g=ctx){const night=phase==='night';t=((t%T)+T)%T;const u=t/T;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
 g.drawImage(sky,0,0);
 for(const c of clouds)g.drawImage(c.c,c.x+Math.sin(u*TAU+c.p)*c.a,c.y,420*c.s,220*c.s);
 g.drawImage(land,0,0);
 if(o.stage==='plant'){g.fillStyle='#fff';for(let i=0;i<46;i++){const y=HZ+88+(i*73%270),s=(y-HZ)/360,x=(i*211)%W,a=Math.sin(u*TAU*2+i*1.9);if(a>0&&!inYard(x,y)&&!onBund(x,y)){g.globalAlpha=a*(night?.2:.4);g.fillRect(x-a*24*s,y,50*s*a,Math.max(1.2,2.6*s))}}g.globalAlpha=1}
 if(wet){g.strokeStyle='rgba(235,245,255,.5)';g.lineWidth=1.6;for(let i=0;i<26;i++){const y=HZ+90+(i*97%260),s=(y-HZ)/360,x=(i*317)%W,p=(u*7+i*.37)%1;if(inYard(x,y))continue;g.globalAlpha=1-p;g.beginPath();g.ellipse(x,y,28*s*p+1,8*s*p+.5,0,0,TAU);g.stroke()}g.globalAlpha=1}
 const gust=o.sky==='storm'?1:wet?.8:.62;
 for(const[x,y,z,v]of plants){const s=Math.sin(u*TAU*2-x*.0055+y*.007)*gust+Math.sin(u*TAU*5+x*.02)*.18;g.drawImage(sprites[v][clamp(Math.round(s*3)+3,0,6)],x-z/2,y-z*.965,z,z)}
 // light of the hour falls on the land
 const tint=night?'rgba(8,18,58,.56)':grey?(o.sky==='storm'?'rgba(38,52,66,.36)':'rgba(70,88,100,.2)'):phase==='day'?null:phase==='dawn'?'rgba(255,150,100,.15)':'rgba(190,70,70,.2)';
 if(tint){g.fillStyle=tint;g.fillRect(0,HZ,W,FLOOR-HZ)}
 if(night){const k=g.createRadialGradient(142,787,6,142,787,120);k.addColorStop(0,'rgba(255,205,100,.6)');k.addColorStop(1,'rgba(255,190,80,0)');g.fillStyle=k;g.fillRect(20,665,250,250);
  if(!wet)for(let i=0;i<18;i++){const a=Math.sin(u*TAU*(1+i%3)+i*2.1);if(a>0){g.globalAlpha=a;g.fillStyle='#e9ff8a';g.beginPath();g.arc((i*197+90)%W+Math.sin(u*TAU+i)*20,820+(i*71%270)+Math.cos(u*TAU+i)*13,3.4,0,TAU);g.fill()}}g.globalAlpha=1}
 if(t>=2.95)baby(g,t);
 const hx=BABY.x+190,hy=BABY.y-108;
 if(t<5.3){let x,y,tilt=0,f=Math.sin(t*TAU*1.5);
  if(t<2.6){const p=t/2.6,q=1-(1-p)**1.7;x=1290+(hx-1290)*q;y=520+(hy-520)*ease(p)+f*7;tilt=-.12*Math.sin(p*Math.PI)}
  else if(t<3.2){x=hx;y=hy+Math.sin((t-2.6)/.6*Math.PI)*8;f=Math.sin(t*TAU*2.4)*.8+.15}
  else{const p=(t-3.2)/2.1;x=hx-(hx+260)*p**1.5;y=hy-(o.climate&&!o.bare?95:340)*(1-(1-p)**2)+f*7;tilt=.2*Math.sin(p*Math.PI)}
  stork(g,x,y,f,t<2.95,tilt)}
 if(drops.length){const len=o.sky==='drizzle'?17:o.sky==='storm'?52:36,slant=o.sky==='storm'?.34:.16;g.strokeStyle=night?'rgba(190,210,245,.45)':'rgba(240,248,255,.6)';for(const w of[1.6,3]){g.lineWidth=w;g.beginPath();for(const[x,p,n,z]of drops)if((z>.75)===(w>2)){const y=470+((p+u*n)%1)*690,X=x-(y-470)*slant-60;g.moveTo(X,y);g.lineTo(X-len*z*slant,y+len*z)}g.stroke()}}
 if(!o.bare){g.drawImage(words,0,0);if(o.climate)gauges(g,o.climate,t)}}
return{W,H,T,top:()=>(grey?DULL:SKY)[phase][0],STILL:1.75,init(c){ctx=c.getContext('2d')},set(options){o=options;build()},retext(){text()},render,label:()=>[o.when,o.title,o.facts,o.rice,o.harvest?.text].filter(Boolean).map(s=>s.replace(/\.$/,'')).join('. ')+(o.climate?`. ${o.climate.text}`:'')+'. A stork flies over the rice paddies and leaves a baby in a basket beside a nipa hut.'}};
const Scene=makeScene();
