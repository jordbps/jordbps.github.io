// Draws two births side by side with a five-round contest. Same controls as a scene: set, render, retext.
const Duel=(()=>{
const W=1080,H=1350,T=7,TOPY=150,BOTY=640,ROW=690,STEP=92,A=makeScene(),B=makeScene();
let ctx,o,off,og,frame;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),L='"Lilita One",Figtree,sans-serif',F='Figtree,sans-serif';
function fit(g,t,x,y,w,px,face){do g.font=face.replace('#',px--);while(g.measureText(t).width>w&&px>16);g.fillText(t,x,y)}
function still(){let g;frame=document.createElement('canvas');frame.width=W;frame.height=H;g=frame.getContext('2d');
 g.fillStyle='#17301c';g.fillRect(0,0,W,TOPY);g.fillRect(0,BOTY,W,H-BOTY);g.fillRect(536,TOPY,8,BOTY-TOPY);
 g.textAlign='center';g.fillStyle='#fff';fit(g,`${o.a.name} vs ${o.b.name}`,540,106,980,88,'400 #px '+L);
 [[o.a,0],[o.b,544]].forEach(([p,x])=>{g.fillStyle='rgba(12,28,48,.66)';g.fillRect(x,TOPY,536,88);g.fillStyle='#fff';fit(g,p.name,x+268,TOPY+38,500,34,'700 #px '+F);g.fillStyle='#d5e2ec';fit(g,p.line,x+268,TOPY+72,500,26,'400 #px '+F)});
 o.rounds.forEach((r,i)=>{const y=ROW+i*STEP;if(i){g.fillStyle='rgba(255,255,255,.12)';g.fillRect(60,y-32,960,2)}g.fillStyle='#d5e2ec';fit(g,r.label,540,y+26,400,31,'600 #px '+F)});
 g.fillStyle='#b9cdbb';g.font='400 22px '+F;g.fillText('Sources: Open-Meteo, PSA, World Bank, IRRI RiceAtlas',540,1332)}
function render(t,g=ctx){t=((t%T)+T)%T;
 for(const[s,x]of[[A,0],[B,544]]){s.render(t,og);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(off,46,455,536,BOTY-TOPY,x,TOPY,536,BOTY-TOPY)}
 g.drawImage(frame,0,0);g.textAlign='center';const out=clamp((T-t)/.3,0,1);
 o.rounds.forEach((r,i)=>{const p=clamp((t-.7-i*.75)/.3,0,1)*out,y=ROW+i*STEP;if(!p)return;g.globalAlpha=p;
  [[r.a,190,1],[r.b,890,-1]].forEach(([v,x,side])=>{const win=r.win===side;if(win){g.fillStyle='#ffd23f';g.beginPath();g.roundRect(x-130,y-20,260,68,34);g.fill()}g.fillStyle=win?'#17301c':'#fff';fit(g,v,x,y+30,236,44,(win?'400 #px '+L:'600 #px '+F))})});
 const q=clamp((t-4.7)/.35,0,1)*out;if(q){g.globalAlpha=q;g.save();g.translate(540,1226);const k=.8+.2*q+Math.sin(q*Math.PI)*.08;g.scale(k,k);g.fillStyle='#ffd23f';fit(g,o.result,0,24,980,92,'400 #px '+L);g.restore()}
 g.globalAlpha=1;g.textAlign='left'}
return{W,H,T,STILL:6,init(c){ctx=c.getContext('2d')},set(x){o=x;if(!off){off=document.createElement('canvas');off.width=W;off.height=H;og=off.getContext('2d')}A.set({...o.a.card,bare:true});B.set({...o.b.card,bare:true});still()},retext(){still()},render,top:()=>'#17301c',
 label:()=>`${o.a.name} (${o.a.line}) versus ${o.b.name} (${o.b.line}). `+o.rounds.map(r=>`${r.label}: ${r.a} against ${r.b}`).join('. ')+`. ${o.result}`}})();
