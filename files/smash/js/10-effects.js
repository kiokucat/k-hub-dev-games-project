/* ===== 超強化エフェクト層(追加) ===== */
(function(){
const X=[],TAU=Math.PI*2,R=Math.random,Q=()=>FINL?.25:LITE>=2?.3:LITE>=1?.4:.5;
const hot=d=>d>150?'#c77dff':d>110?'#ff3d3d':d>70?'#ff8a3d':d>40?'#ffd23f':'#ffffff';
const ov={t:9,col:'#fff',a:0,ln:0};
const add=o=>{o.t=0;X.push(o);if(X.length>260)X.splice(0,X.length-260);return o;};
const hook=(n,mk)=>{try{const o=window[n];if(typeof o==='function')window[n]=mk(o);}catch(e){}};
const puff=(x,y,n,s,col)=>{n=Math.max(1,Math.round(n*Q()));for(let i=0;i<n;i++){const d=i%2?1:-1;add({k:'puff',x:x+d*R()*10,y:y-2,vx:d*(40+R()*220*s),vy:-(8+R()*50),r:5+R()*8,d:.35+R()*.25,col:col||'#e9e2d2'});}};
function impact(a,t,o){
 const kb=Math.hypot(t.vx,t.vy),pw=Math.min(1.8,kb/1100),cx=t.x,cy=t.y+t.h/2,q=Q(),col=(a.ch&&a.ch.col)||'#fff',hc=hot(t.dmg);
 add({k:'star',x:cx,y:cy,r:46+pw*70,col,d:.22,rot:R()*TAU,n:8});
 fxRing(cx,cy,50+pw*90,hc,.3,7+pw*4);
 const ang=Math.atan2(t.vy,t.vx),n=Math.round((8+pw*14)*q);
 for(let i=0;i<n;i++){const b=i/n*TAU+R()*.3,r0=26+R()*20;fxAdd({k:'line',x:cx+Math.cos(b)*r0,y:cy+Math.sin(b)*r0,dx:Math.cos(b),dy:Math.sin(b),len:50+R()*90*(1+pw),lw:2+R()*3,col:i%3?'#fff':col,d:.22+R()*.1});}
 for(let i=0,m=FINL?0:Math.round(3*q*(1+pw));i<m;i++){const b=ang+(R()-.5)*.7;fxAdd({k:'line',x:cx,y:cy,dx:Math.cos(b),dy:Math.sin(b),len:140+R()*220*(1+pw),lw:3+R()*4,col:hc,d:.3});}
 fxBurst(cx,cy,hc,Math.round((10+pw*26)*q),120,520+pw*400,.55,4,500);
 fxBurst(cx,cy,col,Math.round(8*q),80,380,.4,3,0);
 ov.t=0;ov.col=hc;ov.a=Math.min(.3,.06+pw*.14);ov.ln=0;
 if(pw>.5){shake=Math.max(shake,.1+pw*.15);}
 if(pw>1.1&&q>.5)flash=Math.max(flash,.18);
}
hook('hurt',o=>function(a,t,p){const r=o(a,t,p);try{if(r&&state==='play')impact(a,t,p||{});}catch(e){}return r;});
hook('step',o=>function(dt){o(dt);
 if(state!=='play'||!players){X.length=0;return;}
 for(let i=X.length-1;i>=0;i--){X[i].t+=dt;if(X[i].t>=X[i].d)X.splice(i,1);}
 ov.t+=dt;const q=Q();
 for(const p of players){if(p.out||p.ko>0)continue;
  const g=!!p.ground,sp=Math.hypot(p.vx,p.vy),fy=p.y+p.h;
  if(p._g===undefined){p._g=g;p._vy=p.vy;p._sq=0;p._tr=0;p._ds=0;}
  if(g&&!p._g&&p._vy>380){const s=Math.min(1,p._vy/1500);p._sq=.24;p._sqk=.12+s*.28;puff(p.x,fy,6+s*10,.5+s);fxRing(p.x,fy,40+s*80,'#fff',.3,5,.25);}
  else if(!g&&p._g&&p.vy<-200)puff(p.x,fy,4,.5);
  else if(!g&&!p._g&&p.vy<-250&&p._vy>-60){fxRing(p.x,fy,44,'#fff',.3,4,.3);puff(p.x,fy,5,.8,'#ffffff');}
  if(g&&Math.abs(p.vx)>200&&(p._ds-=dt)<=0){p._ds=.07;puff(p.x-p.face*8,fy,1,.3);}
  if((sp>520||(p.stun>0&&sp>700))&&(p._tr-=dt)<=0){p._tr=.06;add({k:'tr',x:p.x,y:p.y,w:p.w,h:p.h,col:p.stun>0?hot(vdm(p)):(p.col||p.ch.col),d:.28});}
  if(p.stun>0&&sp>800)fxBurst(p.x,p.y+p.h/2,hot(vdm(p)),Math.ceil(2*q),20,120,.35,4,0);
  if(vdm(p)>100&&R()<.25*q)fxBurst(p.x+(R()-.5)*p.w,p.y+p.h*.6,hot(vdm(p)),1,10,60,.5,3,-200);
  p._sq=Math.max(0,p._sq-dt);p._g=g;p._vy=p.vy;}
});
hook('drawChar',o=>function(p){
 if(p._sq===undefined||p.out)return o(p);
 let sy=1,sx=1;
 if(p._sq>0){const k=Math.min(1,p._sq/.24)*(p._sqk||.2);sy=1-k;sx=1+k*.8;}
 else if(!p.ground){const s=Math.min(.18,Math.abs(p.vy||0)/5000);sy=1+s;sx=1-s*.6;}
 if(sx===1&&sy===1)return o(p);
 const bx=p.x,by=p.y+p.h;ctx.save();ctx.translate(bx,by);ctx.scale(sx,sy);ctx.translate(-bx,-by);o(p);ctx.restore();});
hook('drawFx',o=>function(top){o(top);
 ctx.save();
 if(!top&&LITE<1&&!FINL&&players){const tm=performance.now()/1000;
  for(const p of players){if(p.out||p.ko>0||!(p.dmg>=60))continue;
   const k=Math.min(1,(vdm(p)-60)/120),r=34+k*34+Math.sin(tm*6+p.i)*4,c=hot(vdm(p)),y=p.y+p.h/2,g=ctx.createRadialGradient(p.x,y,4,p.x,y,r);
   g.addColorStop(0,c+'66');g.addColorStop(1,c+'00');ctx.globalAlpha=.35+.35*k;ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,y,r,0,TAU);ctx.fill();}}
 for(const q of X){const r=q.t/q.d,a=1-r;ctx.save();
  if(!top){
   if(q.k==='tr'){ctx.globalAlpha=.45*a;ctx.fillStyle=q.col;ctx.beginPath();ctx.ellipse(q.x,q.y+q.h/2,q.w*.5*(1-r*.3),q.h*.55,0,0,TAU);ctx.fill();}
   else if(q.k==='puff'){ctx.globalAlpha=.5*a;ctx.fillStyle=q.col;ctx.beginPath();ctx.arc(q.x+q.vx*q.t*(1-r*.5),q.y+q.vy*q.t,q.r*(1+r*1.6),0,TAU);ctx.fill();}
  }else if(q.k==='star'){
   const R1=q.r*(.35+.65*Math.min(1,r*4));ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.fillStyle=q.col;ctx.translate(q.x,q.y);ctx.rotate(q.rot);ctx.beginPath();
   for(let i=0;i<q.n*2;i++){const rr=i%2?R1*.3:R1,b=i*Math.PI/q.n;if(i)ctx.lineTo(Math.cos(b)*rr,Math.sin(b)*rr);else ctx.moveTo(Math.cos(b)*rr,Math.sin(b)*rr);}
   ctx.closePath();ctx.fill();}
  ctx.restore();}
 ctx.restore();});
hook('draw',o=>function(){o();if(state!=='play')return;
 ctx.save();const cx=W/2,cy=H/2,mn=Math.min(W,H),mx=Math.max(W,H);
 if(ov.t<.35&&ov.a>0){const k=1-ov.t/.35,g=ctx.createRadialGradient(cx,cy,mn*.3,cx,cy,mx*.75);g.addColorStop(0,'#0000');g.addColorStop(1,ov.col);ctx.globalAlpha=ov.a*k;ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(ov.ln&&ov.t<.2){ctx.globalAlpha=.4*(1-ov.t/.2);ctx.fillStyle='#fff';
   for(let i=0;i<44;i++){const a=i/44*TAU,w=.012+(i*7%5)*.008,r0=mn*.4;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);ctx.lineTo(cx+Math.cos(a-w)*mx,cy+Math.sin(a-w)*mx);ctx.lineTo(cx+Math.cos(a+w)*mx,cy+Math.sin(a+w)*mx);ctx.fill();}}}
 ctx.globalCompositeOperation='lighter';
 for(const k of kos){if(k.t>=.3)continue;const e=k.t/.3,m=Math.max(W,H);
  ctx.globalAlpha=1-e;ctx.strokeStyle=k.col||'#fff';ctx.lineWidth=18*(1-e)+2;ctx.beginPath();ctx.arc(k.x,k.y,e*m*.5,0,TAU);ctx.stroke();
  ctx.strokeStyle='#fff';ctx.lineWidth=6*(1-e)+1;ctx.beginPath();ctx.arc(k.x,k.y,e*m*.32,0,TAU);ctx.stroke();
  ctx.lineWidth=3;for(let i=0;i<20;i++){const a=i/20*TAU+(k.seed||0),r0=40+e*m*.12,r1=r0+90+(i%4)*70;ctx.beginPath();ctx.moveTo(k.x+Math.cos(a)*r0,k.y+Math.sin(a)*r0);ctx.lineTo(k.x+Math.cos(a)*r1,k.y+Math.sin(a)*r1);ctx.stroke();}}
 ctx.restore();});
})();
/* ===== UIテーマ層(追加) ===== */
(function(){
const TAU=Math.PI*2;
const hook=(n,mk)=>{try{const o=window[n];if(typeof o==='function')window[n]=mk(o);}catch(e){}};
window.panel=function(x,y,w,h,o){o=o||{};const r=o.r===undefined?14:o.r;ctx.save();
 ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=18;ctx.shadowOffsetY=6;
 const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,o.c0||'rgba(40,52,118,.92)');g.addColorStop(1,o.c1||'rgba(12,16,42,.94)');
 ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();ctx.shadowColor='transparent';
 const hg=ctx.createLinearGradient(0,y,0,y+h*.5);hg.addColorStop(0,'rgba(255,255,255,.14)');hg.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=hg;ctx.fill();
 const sg=ctx.createLinearGradient(x,y,x+w,y+h);sg.addColorStop(0,o.st||'rgba(190,215,255,.75)');sg.addColorStop(1,'rgba(120,140,220,.3)');ctx.lineWidth=o.lw||2;ctx.strokeStyle=sg;ctx.stroke();
 if(o.top){const tg=ctx.createLinearGradient(x,0,x+w,0);tg.addColorStop(0,'rgba(255,255,255,0)');tg.addColorStop(.5,o.top);tg.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=tg;ctx.fillRect(x+10,y,w-20,3);}
 ctx.restore();};
hook('btn',o=>function(x,y,w,h,label,icn,fb,fn,op){op=op||{};
 try{const on=!op.off,rx=VT.ox+x*VT.u,ry=VT.oy+y*VT.u,hv=on&&PT.x>=rx&&PT.x<=rx+w*VT.u&&PT.y>=ry&&PT.y<=ry+h*VT.u;
  ctx.save();ctx.shadowColor=hv?(op.glow||'rgba(150,190,255,.9)'):'rgba(0,0,0,.5)';ctx.shadowBlur=hv?22:12;ctx.shadowOffsetY=hv?0:4;
  ctx.fillStyle='#10152e';ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(10,h/2.2));ctx.fill();ctx.restore();}catch(e){}
 return o(x,y,w,h,label,icn,fb,fn,op);});
hook('screens',o=>function(){
 const t=performance.now()/1000,w=W,h=H,n=LITE>=2?0:LITE>=1?3:6;
 ctx.save();
 const g=ctx.createLinearGradient(0,0,w,h);
 g.addColorStop(0,'hsl('+(232+Math.sin(t*.2)*14)+',55%,11%)');g.addColorStop(.5,'hsl('+(268+Math.sin(t*.15)*18)+',50%,17%)');g.addColorStop(1,'hsl('+(205+Math.sin(t*.25)*14)+',58%,12%)');
 ctx.globalAlpha=.9;ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;
 ctx.globalCompositeOperation='lighter';
 for(let i=0;i<n;i++){const s=i*97.3,x=((s*13+t*(8+i%5*4))%(w+200))-100,y=h+100-((s*7+t*(14+i%4*8))%(h+200)),r=36+(i%5)*24,c=i%3?'120,160,255':i%2?'255,140,220':'120,255,220',q=ctx.createRadialGradient(x,y,0,x,y,r);
  q.addColorStop(0,'rgba('+c+',.2)');q.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=q;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
 ctx.globalCompositeOperation='source-over';
 const v=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,10,.55)');ctx.fillStyle=v;ctx.fillRect(0,0,w,h);
 ctx.restore();return o();});
hook('screens0',o=>function(){
 const t=performance.now()/1000,tl=state==='title';
 if(tl){ctx.save();ctx.globalCompositeOperation='lighter';
  const g=ctx.createRadialGradient(480,115,10,480,115,340);g.addColorStop(0,'rgba(255,200,80,.32)');g.addColorStop(1,'rgba(255,200,80,0)');ctx.fillStyle=g;ctx.fillRect(0,0,960,330);
  ctx.restore();}
 const r=o();
 return r;});
})();
/* ===== メニュー&パネル刷新層(追加) ===== */
(function(){
const TAU=Math.PI*2;
const hook=(n,mk)=>{try{const o=window[n];if(typeof o==='function')window[n]=mk(o);}catch(e){}};
hook('drawPause',o=>function(){o();
 try{const f=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const info=[['ステージ',(STAGES[sel]&&STAGES[sel].name)||'-'],['人数',nPl+'人'],['残機',(RULE.mode===1&&RULE.inf)||RULE.stocks>=50?'∞':RULE.stocks+'機'],['ブロック',RULE.blk?RULE.blk+'個':'なし'],['経過',f(gt)],['残り時間',tl>0?f(tl):'無制限']];
  let kk=[];try{kk=[['移動',kn('l')+' '+kn('r')],['ジャンプ',kn('u')],['攻撃',kn('a')],['防御',kn('s')],['必殺技',kn('b')],['固有技',kn('q')],['ブロック',kn('blk')],['切り札',kn('z')]];}catch(e){}
  const side=(x,ttl,rows,c)=>{panel(x,86,236,414,{st:c,top:c});ctx.save();ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.font='italic 900 20px system-ui';T2(ttl,x+18,122,c,5);
   rows.forEach((r,i)=>{const y=162+i*(rows.length>7?34:42);ctx.fillStyle='rgba(255,255,255,.06)';ctx.fillRect(x+12,y-18,212,30);
    ctx.font='bold 12px system-ui';ctx.fillStyle='#9fb4e8';ctx.textAlign='left';ctx.fillText(r[0],x+20,y+2);
    ctx.fillStyle='#fff';ctx.textAlign='right';ctx.font='bold 14px system-ui';ctx.fillText(String(r[1]),x+216,y+2,120);});ctx.restore();};
  side(WW/2-440,'MATCH',info,'#7fe6ff');if(kk.length)side(WW/2+204,'CONTROLS',kk,'#ffb3d9');
 }catch(e){}});
hook('resultDraw',o=>function(t){const r=o(t);
 try{if(t>0&&LITE<2){const n=LITE>=1?18:44,w=winner&&winner.col;ctx.save();
  for(let i=0;i<n;i++){const x=(i*79.3)%960+Math.sin(t*1.5+i)*18,y=((t*(70+i%5*32)+i*61)%640)-50;
   ctx.save();ctx.translate(x,y);ctx.rotate(t*(2+i%3)+i);ctx.globalAlpha=Math.min(1,t*1.5)*.85;ctx.fillStyle=(i%3===0&&w)?w:'hsl('+(i*47%360)+',85%,62%)';ctx.fillRect(-5,-2.5,10,5);ctx.restore();}
  ctx.restore();}}catch(e){}
 return r;});
hook('drawCount',o=>function(){o();
 try{if(!cntd||state!=='play'||paused||helpOpen)return;
  const t=cntd.t,go=t>=CNT_NUM,f=go?t-CNT_NUM:t%1,u=Math.min(W/960,H/540),k=CNT_NUM-Math.floor(t),col=go?'#7dffb0':k===3?'#ff6a6a':k===2?'#ffd23f':'#6ad0ff';
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,1-f*1.6)*.7;ctx.strokeStyle=col;ctx.lineWidth=14*(1-f)+2;
  ctx.beginPath();ctx.arc(W/2,H*.36,(60+f*340)*u,0,TAU);ctx.stroke();ctx.restore();}catch(e){}});
})();

