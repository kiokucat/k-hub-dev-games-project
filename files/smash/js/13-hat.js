/* ===== ハット(マリオオデッセイ風キャッピー) =====
   キャラ選択の「ハット」ボタン(Vキー)でON/OFF。
   ・空中で[防御]=ハットを投げる(↑/↓を押しながらで斜め上/斜め下に投げ分け)。最初の1回は投げた向きへ推進力
   ・ハットは前に飛び、先で回転しながら少し停滞 → 持ち主のもとへ戻ってくる(キャッチで再び投げられる)
   ・ハットの上に着地(落下中に踏む)=キャップジャンプ。上に跳ね上がり、直後のジャンプが高くなる(1回の滞空につき1回)
   ・ハットは相手に当たるとダメージ+吹っ飛ばし(1投につき同じ相手には1回)
   ・CPUも復帰・牽制に使う */
(function(){
const TAU=Math.PI*2,R=Math.random;
const RANGE=300,SPD=900,HOVER=1.1,BACK=950,HR=24,HJ_T=.9,MAXT=2,DASH=1150,DASH_T=.6;
const HATS=[];
const hook=(n,mk)=>{try{const o=window[n];if(typeof o==='function')window[n]=mk(o);}catch(e){}};
const on=p=>!tut&&hatOn[p.i]!==false;
const hatOf=p=>{for(const h of HATS)if(h.own===p&&!h.dead)return h;return null;};
const killHat=p=>{for(const h of HATS)if(h.own===p)h.dead=true;};
const colP=p=>p.col||p.ch.col;
function snd(){try{sfx('hat',.5,1.7,'hit1');}catch(e){}}

function throwHat(p,vdir){
 const d=p.face||1,ux=vdir<0?d*.62:vdir>0?d*.62:d,uy=vdir<0?-.78:vdir>0?.78:0,L=Math.hypot(ux,uy);
 HATS.push({own:p,x:p.x+d*20,y:p.y+p.h*.45,vx:ux/L,vy:uy/L,ph:0,t:0,dist:0,spin:0,hv:HOVER,hit:new Set()});
 p.hatN=(p.hatN||0)+1;
 if(p.hatN===1){p.vx=d*360*p.ch.spd;p.vy=Math.min(p.vy,-90);p.sj=.28;p.jp=false;}/* 推進力は最初の1回だけ */
 p.mn='ハット!';p.mnt=.6;snd();
 try{fxRing(p.x,p.y+p.h*.5,40,colP(p),.25,5,.6);fxBurst(p.x-d*12,p.y+p.h*.5,'#fff',6,60,220,.3,3,0);}catch(e){}
}
function capJump(q,h){
 q.hatB=true;q.hatJ=HJ_T;q.ground=false;q.on=null;
 q.vy=-860*q.ch.jmp;q.vx*=.5;q.jumps=Math.max(q.jumps,1);q.jp=false;
 q.mn='キャップジャンプ!';q.mnt=.8;snd();
 try{fxRing(h.x,h.y,64,'#ffe27a',.35,6);fxRing(h.x,h.y,36,'#fff',.25,4);fxBurst(h.x,h.y,'#ffe27a',14,80,360,.45,4,200);}catch(e){}
}

/* ---- プレイヤー更新の前処理 ---- */
function pre(p,dt){
 if(p.out||p.ko>0){killHat(p);p.hatN=0;p.hatB=false;p.hatJ=0;p.hd=0;return;}
 p.hd=p.hd||0;p.hatJ=Math.max(0,(p.hatJ||0)-dt);
 if(p.ground||p.ledge||p.cling){p.hatN=0;p.hatB=false;p.hatJ=0;p.hd=0;}
 if(!on(p)){return;}
 const k=p.keys,hu=!p.cpu;
 const sP=hu?!!pressed[k.s]:!!p.hatReq,jP=hu?!!pressed[k.u]:!!p.hatJreq;p.hatReq=0;p.hatJreq=0;
 /* キャップジャンプ直後の高ジャンプ */
 if(jP&&p.hatJ>0&&!p.ground&&!p.ledge&&!p.cling&&p.stun<=0){
  p.vy=-PH.jump*1.4*p.ch.jmp;p.hatJ=0;p.jp=false;if(hu)pressed[k.u]=false;
  try{fxRing(p.x,p.y+p.h,50,'#ffe27a',.3,5,.3);fxBurst(p.x,p.y+p.h,'#ffe27a',10,60,260,.4,3,0);}catch(e){}}
 const air=!p.ground&&!p.ledge&&!p.cling&&p.stun<=0&&p.atk<0&&!p.sp&&p.roll<=0&&!p.shOn&&!cut;
 if(sP&&air&&!hatOf(p)&&(p.hatN||0)<MAXT){
  const vd=hu?(keys[k.u]?-1:keys[k.d]?1:0):0;throwHat(p,vd);}
 else if(sP&&air&&hatOf(p)&&p.hd<=0){p.hd=DASH_T;p.mn='ハットへ!';p.mnt=.5;snd();}/* 2回目の防御=ハットへ空中ダッシュ */
 if(p.hd>0){
  const q=hatOf(p);
  if(!q||p.stun>0||p.ground||p.ledge||p.cling)p.hd=0;
  else{p.hd-=dt;const dx=q.x-p.x,dy=q.y-(p.y+p.h/2),L=Math.hypot(dx,dy);
   if(L<26){q.dead=true;p.hd=0;capJump(p,q);}
   else{p.vx=dx/L*DASH;p.vy=dy/L*DASH;if(Math.abs(dx)>10)p.face=dx<0?-1:1;p.atk=-1;p.sp='';p.sj=Math.max(p.sj,.08);p.jp=false;
    if(p.hd<=0){p.vx*=.4;p.vy*=.4;}}}}
}
hook('upd',o=>function(p,dt){try{pre(p,dt);}catch(e){}return o(p,dt);});

/* ---- ハット本体の更新(試合中のみ) ---- */
hook('updShots',o=>function(dt){o(dt);
 for(const h of HATS){
  h.t+=dt;const own=h.own;
  if(!own||own.out||own.ko>0){h.dead=true;continue;}
  if(h.ph===0){const m=SPD*dt;h.x+=h.vx*m;h.y+=h.vy*m;h.dist+=m;h.spin+=dt*26;
   if(BZ){h.x=Math.max(BZ.x0+60,Math.min(BZ.x1-60,h.x));h.y=Math.max(BZ.y0+60,Math.min(BZ.y1-60,h.y));}
   if(h.dist>=RANGE){h.ph=1;h.hv=HOVER;h.hit.clear();try{fxRing(h.x,h.y,46,'#fff',.3,4);}catch(e){}}}
  else if(h.ph===1){h.hv-=dt;h.spin+=dt*12;if(h.hv<=0){h.ph=2;h.hit.clear();}}
  else{const dx=own.x-h.x,dy=own.y+own.h/2-h.y,L=Math.hypot(dx,dy),m=BACK*dt;h.spin+=dt*20;
   if(L<=m+26){h.dead=true;try{fxRing(own.x,own.y+own.h/2,36,'#fff',.25,4);fxBurst(own.x,own.y+own.h/2,colP(own),6,40,160,.3,3,0);}catch(e){}continue;}
   h.x+=dx/L*m;h.y+=dy/L*m;}
  for(const q of players){if(q.out||q.ko>0||h.dead)continue;
   const near=Math.abs(q.x-h.x)<q.w/2+HR&&h.y>q.y-HR&&h.y<q.y+q.h+HR;if(!near)continue;
   if(q===own){/* 落下中にハットの上へ着地 → キャップジャンプ */
    if(h.t>.1&&!q.hatB&&q.stun<=0&&q.vy>=0&&q.y+q.h<=h.y+HR)capJump(q,h);}
   else if(!h.hit.has(q)&&q.inv<=0&&!ally(own,q)){h.hit.add(q);
    try{hurt(own,q,{b:5,k0:240,ks:5,ang:.55,dir:h.ph===0&&Math.abs(h.vx)>.1?(h.vx>0?1:-1):(Math.sign(q.x-h.x)||own.face),sm:false,fx:'spark'});}catch(e){}}}
 }
 for(let i=HATS.length-1;i>=0;i--)if(HATS[i].dead)HATS.splice(i,1);
});
hook('reset',o=>function(){HATS.length=0;return o.apply(this,arguments);});

/* ---- CPU: 復帰・牽制にハットを使う / 高ジャンプ ---- */
hook('ai',o=>function(p){const c=o(p);try{
 if(p.dummy||!on(p)||p.stun>0)return c;
 const lv=p.lv||5;if(lv<3)return c;
 if(p.hatJ>0&&!p.ground&&p.vy>-150&&p.vy<300&&R()<.3+lv*.05){p.hatJreq=1;c.J=0;}
 const hh=hatOf(p);
 if(hh&&!p.ground&&p.hd<=0&&hh.own===p&&(hh.ph===1||hh.t>.25)&&p.y+p.h>plats[0].y-80&&R()<.3)p.hatReq=1;
 if(p.ground||p.ledge||p.cling||hh||(p.hatN||0)>=MAXT)return c;
 const m=plats[0],mid=m.x+m.w/2,STEP60=1/60;
 const off=((p.x<m.x-5||p.x>m.x+m.w+5)&&p.y+p.h>m.y-60)||p.y+p.h>m.y+8;
 if(off){const toward=mid<p.x?-1:1;
  if(p.vy>-60&&Math.abs(p.x-mid)>50&&p.face===toward&&(p.jumps<=0||lv>=7)&&R()<.12+lv*.015)p.hatReq=1;}
 else if(lv>=4){const o2=nearest(p);
  if(o2){const dx=(o2.x-p.x)*p.face,dy=Math.abs(o2.y-p.y);if(dx>70&&dx<RANGE&&dy<50&&R()<(.4+lv*.05)*STEP60*3)p.hatReq=1;}}
}catch(e){}return c;});

/* ---- 描画(世界座標・前面) ---- */
function drawHat(h){
 const tm=performance.now()/1000,c=colP(h.own),ret=h.ph===2;
 ctx.save();
 ctx.translate(h.x,h.y);
 const gr=h.ph===1?42:30;
 if(LITE<2){const g=ctx.createRadialGradient(0,0,4,0,0,gr);g.addColorStop(0,c+'aa');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,gr,0,TAU);ctx.fill();}
 if(h.ph===1){ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,32+Math.sin(tm*8)*2,-Math.PI/2,-Math.PI/2+TAU*Math.max(0,h.hv/HOVER));ctx.stroke();}
 ctx.rotate(h.spin);ctx.lineWidth=2.5;ctx.strokeStyle='#111';
 ctx.fillStyle='#2b2f4a';ctx.beginPath();ctx.ellipse(0,5,21,6.5,0,0,TAU);ctx.fill();ctx.stroke();
 ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(-11,-14,22,19,5);ctx.fill();ctx.stroke();
 ctx.fillStyle='#fff';ctx.fillRect(-10.5,-3,21,4);
 ctx.restore();}
hook('drawFx',o=>function(top){o(top);if(!top||!HATS.length||state!=='play')return;for(const h of HATS)drawHat(h);});

/* ---- ヘルプに追記 ---- */
try{HELP_TXT[0].push(['h','ハット(キャッピー風)'],['p','キャラ選択の「ハット」ボタン(Vキー)でON/OFF。空中で防御ボタン=ハットを投げます(↑/↓を押しながらで斜め上/下)。最初の1回は投げた向きに推進力を得ます。ハットは先で回転して少し停滞し、持ち主のもとへ戻ります。ハットがある間にもう一度防御ボタン=ハットへ空中ダッシュ(触れるとキャップジャンプ)。落下中にハットの上へ着地するとキャップジャンプ!直後のジャンプが高くなります(1回の滞空につき1回)。ハットは相手に当たるとダメージを与えます。'] );}catch(e){}
})();
