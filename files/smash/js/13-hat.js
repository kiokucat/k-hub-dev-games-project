/* ===== ハット(追加) =====
   キャラ選択の「ハット」ボタン(Vキー)でON/OFF。
   ・空中で[防御]=向いている向きに推進力を得てハットを投げる(空中1回)
   ・最大距離でその場に停滞し、回転しながら数秒とどまる
   ・ハットがある間にもう一度[防御]=ハットへ空中ダッシュ
   ・停滞中のハットに触れると上向きの速度を得る → その直後のジャンプが高くなる
   ・CPUも復帰にハットを使う */
(function(){
const TAU=Math.PI*2,R=Math.random;
const RANGE=330,SPD=860,HOVER=3.2,HR=24,DASH=1150,DASH_T=.6,HJ_T=.9;
const HATS=[];
const hook=(n,mk)=>{try{const o=window[n];if(typeof o==='function')window[n]=mk(o);}catch(e){}};
const on=p=>!tut&&hatOn[p.i]!==false;
const hatOf=p=>{for(const h of HATS)if(h.own===p&&!h.dead)return h;return null;};
const killHat=p=>{for(const h of HATS)if(h.own===p)h.dead=true;};
const col=h=>(h.own&&(h.own.col||h.own.ch.col))||'#ffd23f';
function snd(){try{sfx('hat',.5,1.7,'hit1');}catch(e){}}

function throwHat(p){
 const d=p.face||1;
 HATS.push({own:p,x:p.x+d*20,y:p.y+p.h*.45,dir:d,ph:0,t:0,dist:0,spin:0,hv:HOVER});
 p.hatUsed=true;p.vx=d*360*p.ch.spd;p.vy=Math.min(p.vy,-90);p.sj=.28;p.jp=false;
 p.mn='ハット!';p.mnt=.6;snd();
 try{fxRing(p.x,p.y+p.h*.5,40,col({own:p}),.25,5,.6);fxBurst(p.x-d*12,p.y+p.h*.5,'#fff',6,60,220,.3,3,0);}catch(e){}
}
function boost(q,h){
 h.dead=true;q.hd=0;q.hatJ=HJ_T;q.ground=false;q.on=null;
 q.vy=-780*q.ch.jmp;q.vx*=.35;
 q.mn='ハットジャンプ!';q.mnt=.8;snd();
 try{fxRing(h.x,h.y,64,'#ffe27a',.35,6);fxRing(h.x,h.y,36,'#fff',.25,4);fxBurst(h.x,h.y,'#ffe27a',14,80,360,.45,4,200);}catch(e){}
}

/* ---- プレイヤー更新の前処理 ---- */
function pre(p,dt){
 if(p.out||p.ko>0){killHat(p);p.hd=0;p.hatJ=0;p.hatUsed=false;return;}
 p.hd=p.hd||0;p.hatJ=Math.max(0,(p.hatJ||0)-dt);p.hatCd=Math.max(0,(p.hatCd||0)-dt);
 if(p.ground||p.ledge||p.cling){p.hatUsed=false;p.hd=0;p.hatJ=0;}
 if(!on(p)){return;}
 const k=p.keys,hu=!p.cpu;
 const sP=hu?!!pressed[k.s]:!!p.hatReq,jP=hu?!!pressed[k.u]:!!p.hatJreq;p.hatReq=0;p.hatJreq=0;
 /* 停滞ハットのあとの高ジャンプ */
 if(jP&&p.hatJ>0&&!p.ground&&!p.ledge&&!p.cling&&p.stun<=0){
  p.vy=-PH.jump*1.4*p.ch.jmp;p.hatJ=0;p.jp=false;p.sj=Math.max(p.sj,0);if(hu)pressed[k.u]=false;
  try{fxRing(p.x,p.y+p.h,50,'#ffe27a',.3,5,.3);fxBurst(p.x,p.y+p.h,'#ffe27a',10,60,260,.4,3,0);}catch(e){}}
 const h=hatOf(p),air=!p.ground&&!p.ledge&&!p.cling&&p.stun<=0&&p.atk<0&&!p.sp&&p.roll<=0&&!p.shOn&&!cut;
 if(sP&&air){
  if(!h){if(!p.hatUsed&&p.hatCd<=0)throwHat(p);}
  else if(p.hd<=0){p.hd=DASH_T;p.mn='ハットへ!';p.mnt=.5;snd();}}
 if(p.hd>0){
  const q=hatOf(p);
  if(!q||p.stun>0||p.ground||p.ledge||p.cling){p.hd=0;}
  else{p.hd-=dt;const cx=p.x,cy=p.y+p.h/2,dx=q.x-cx,dy=q.y-cy,L=Math.hypot(dx,dy);
   if(L<26)boost(p,q);
   else{p.vx=dx/L*DASH;p.vy=dy/L*DASH;if(Math.abs(dx)>10)p.face=dx<0?-1:1;p.atk=-1;p.sp='';p.sj=Math.max(p.sj,.08);p.jp=false;
    if(p.hd<=0){p.vx*=.4;p.vy*=.4;}
    try{fxAdd({k:'ghost',x:p.x,y:p.y,w:p.w,h:p.h,col:col({own:p}),d:.25});}catch(e){}}}
 }
}
hook('upd',o=>function(p,dt){try{pre(p,dt);}catch(e){}return o(p,dt);});

/* ---- ハット本体の更新(試合中のみ) ---- */
hook('updShots',o=>function(dt){o(dt);
 for(const h of HATS){
  h.t+=dt;
  if(h.ph===0){const m=SPD*dt;h.x+=h.dir*m;h.dist+=m;h.spin+=dt*26;
   if(BZ){h.x=Math.max(BZ.x0+60,Math.min(BZ.x1-60,h.x));}
   if(h.dist>=RANGE){h.ph=1;h.hv=HOVER;try{fxRing(h.x,h.y,46,'#fff',.3,4);}catch(e){}}}
  else{h.hv-=dt;h.spin+=dt*10;if(h.hv<=0){h.dead=true;try{fxBurst(h.x,h.y,col(h),10,40,200,.4,3,0);}catch(e){}}}
  for(const q of players){if(q.out||q.ko>0||q.stun>0||h.dead)continue;
   if(Math.abs(q.x-h.x)<q.w/2+HR&&h.y>q.y-HR&&h.y<q.y+q.h+HR&&(h.ph===1||(q===h.own&&q.hd>0)))boost(q,h);}
 }
 for(let i=HATS.length-1;i>=0;i--)if(HATS[i].dead)HATS.splice(i,1);
});
hook('reset',o=>function(){HATS.length=0;return o.apply(this,arguments);});

/* ---- CPU: 復帰にハットを使う / 高ジャンプ ---- */
hook('ai',o=>function(p){const c=o(p);try{
 p.hd=p.hd||0;
 if(p.dummy||!on(p)||p.stun>0)return c;
 const lv=p.lv||5;if(lv<3)return c;
 if(p.hatJ>0&&!p.ground&&p.vy>-150&&p.vy<300&&R()<.3+lv*.05){p.hatJreq=1;c.J=0;}
 if(p.ground||p.ledge||p.cling)return c;
 const m=plats[0],mid=m.x+m.w/2,h=hatOf(p);
 const off=((p.x<m.x-5||p.x>m.x+m.w+5)&&p.y+p.h>m.y-60)||p.y+p.h>m.y+8;
 if(!off)return c;
 const toward=mid<p.x?-1:1;
 if(!h){if(!p.hatUsed&&p.hatCd<=0&&p.vy>-60&&Math.abs(p.x-mid)>50&&p.face===toward&&(p.jumps<=0||lv>=7)&&R()<.12+lv*.015)p.hatReq=1;}
 else if(h.own===p&&p.hd<=0&&(h.ph===1||h.t>.28)){
  const better=Math.abs(h.x-mid)<Math.abs(p.x-mid)||h.y<p.y;
  if(better&&R()<.3)p.hatReq=1;}
}catch(e){}return c;});

/* ---- 描画(世界座標・前面) ---- */
function drawHat(h){
 const tm=performance.now()/1000,hov=h.ph===1,c=col(h),blink=hov&&h.hv<.9&&Math.floor(h.hv*10)%2;
 ctx.save();
 if(h.own&&!h.own.out&&h.own.ko<=0&&LITE<2){ctx.globalAlpha=.35;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.setLineDash([6,8]);ctx.beginPath();ctx.moveTo(h.own.x,h.own.y+h.own.h/2);ctx.lineTo(h.x,h.y);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;}
 ctx.translate(h.x,h.y);if(blink)ctx.globalAlpha=.35;
 const gr=hov?42:30;
 if(LITE<2){const g=ctx.createRadialGradient(0,0,4,0,0,gr);g.addColorStop(0,c+'aa');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,gr,0,TAU);ctx.fill();}
 if(hov){ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,32+Math.sin(tm*8)*2,-Math.PI/2,-Math.PI/2+TAU*Math.max(0,h.hv/HOVER));ctx.stroke();}
 ctx.rotate(h.spin);ctx.lineWidth=2.5;ctx.strokeStyle='#111';
 ctx.fillStyle='#2b2f4a';ctx.beginPath();ctx.ellipse(0,5,21,6.5,0,0,TAU);ctx.fill();ctx.stroke();
 ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(-11,-14,22,19,5);ctx.fill();ctx.stroke();
 ctx.fillStyle='#fff';ctx.fillRect(-10.5,-3,21,4);
 ctx.restore();}
hook('drawFx',o=>function(top){o(top);if(!top||!HATS.length||state!=='play')return;for(const h of HATS)drawHat(h);});

/* ---- ヘルプに追記 ---- */
try{HELP_TXT[0].push(['h','ハット'],['p','キャラ選択の「ハット」ボタン(Vキー)でON/OFF。空中で防御ボタン=向いている向きに推進力を得てハットを投げ、最大距離でその場に回転しながら数秒停滞します。ハットがある間にもう一度防御ボタン=ハットへ空中ダッシュ。停滞中のハットに触れると上へ跳ね上がり、そのあとのジャンプが高くなります。'] );}catch(e){}
})();
