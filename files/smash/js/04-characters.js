/* ===== 固有技・ブロック設置・切り札 ===== */
let blocks=[],finals=[],cut=null,lavas=[];
/* 開始カウントダウン(3,2,1,GO)と復活台 */
let cntd=null;const CNT_NUM=3,CNT_LEN=3.8;/* 3秒カウント+GO表示 */
const RS_TIME=5,RS_FALL=140,RS_SAFE=1.5;/* 復活台の滞在秒 / ゆっくり降下の速さ / 着地後(または攻撃開始後)の無敵秒。復活直後も攻撃できる */
const UQ=[
 {n:'かなとこ落とし',d:'相手の頭上に金床を落とす',cd:3},
 {n:'つりばりフック',d:'釣り針で相手を引き寄せる',cd:2.5},
 {n:'丸太ころがし',d:'地面を転がる丸太を放つ',cd:3},
 {n:'トロッコ突撃',d:'トロッコに乗って突進',cd:3.5},
 {n:'毒びん',d:'当たった場所に毒の霧が残る',cd:4},
 {n:'爆薬樽',d:'跳ねる樽が時間差で爆発',cd:3.5},
 {n:'こおりの矢',d:'当たった相手を凍らせる',cd:4},
 {n:'おべんとう',d:'食べてダメージを14%回復(隙あり)',cd:8},
 {n:'ソードウェーブ',d:'貫通する剣圧を飛ばす',cd:3},
 {n:'手裏剣乱れ撃ち',d:'3方向に手裏剣を投げる',cd:3},
 {n:'大砲ぶっぱなし',d:'砲弾が当たって爆発(反動あり)',cd:4},
 {n:'ヒールショット',d:'自分と近くの味方を回復',cd:6},
 {n:'爆音ライブ',d:'周囲に衝撃波を放って吹き飛ばす',cd:4},
 {n:'ねらい撃ち',d:'高速の矢でまっすぐ貫く',cd:3},
 {n:'ミニメテオ',d:'空から小さな隕石を落とす',cd:3.5},
 {n:'フライパン投げ',d:'当たった相手を目まわしにする',cd:3.5},
 {n:'マグマ出し',d:'足元からマグマを噴き出し、周囲に溶岩だまりを残す',cd:5},
 {n:'アイスソード',d:'氷の剣で前方を斬りつけ、当たった相手を凍らせる',cd:4},
 {n:'コマ回し',d:'回転するコマを放つ。地面を滑りながら連続でヒットし、最後に弾き飛ばす',cd:3.5}];
const FINAL_INFO=[
 {n:'天の大鉄槌',d:'巨大なハンマーが3回落ちてくる'},
 {n:'大津波',d:'左右から大波が舞台を飲みこむ'},
 {n:'巨木の森',d:'相手の足元から大木が突き上がる'},
 {n:'暴走トロッコ便',d:'トロッコ列車が次々に突っ込む'},
 {n:'大錬成陣',d:'魔法陣に吸いこんで大爆発'},
 {n:'超発破',d:'爆薬の雨を降らせる'},
 {n:'大吹雪',d:'全員を凍らせて粉砕する'},
 {n:'大収穫祭',d:'巨大カボチャが降り注ぎ、自分は回復'},
 {n:'聖剣の十字斬り',d:'光の大剣が横一閃・縦一閃、最後は大十字斬り'},
 {n:'影分身の千斬り',d:'分身が次々に斬りつけ、最後に大技'},
 {n:'大海賊の一斉砲撃',d:'砲弾の雨で舞台を撃ちまくる'},
 {n:'奇跡の大手術',d:'自分と味方を癒やし、電気ショックで敵を撃つ'},
 {n:'爆音ワールドツアー',d:'衝撃波のライブで周囲を吹き飛ばす'},
 {n:'千本矢の雨',d:'矢の柱が舞台を横切り、最後に大きな一矢'},
 {n:'メテオストーム',d:'隕石が次々に降り注ぐ'},
 {n:'地獄の厨房フルコース',d:'炎の床とフライパンで敵を調理する'},
 {n:'マグマ砲',d:'大砲を3門だして向いている方向に溶岩を連射。溶岩は10秒残る'},
 {n:'アイスボンバー',d:'中央の上空から氷の槍を15本降らせ、最後に巨大な氷の槍が落ちる'},
 {n:'大独楽乱舞',d:'巨大なコマに変身して回転しながら暴れ回る。最後は大ジャンプで叩きつけ'}];
const solids=()=>blocks.length?[plats[0],...blocks]:[plats[0]];
const floors=()=>blocks.length?plats.concat(blocks):plats;
const foes=p=>players.filter(q=>q!==p&&!q.out&&q.ko<=0&&!ally(p,q));
const approach=(v,to,d)=>v<to?Math.min(to,v+d):Math.max(to,v-d);
const overlap=(ax,ay,aw,ah,b)=>ax<b.x+b.w&&ax+aw>b.x&&ay<b.y+b.h&&ay+ah>b.y;
/* --- ブロック --- */
function placeBlock(p){
 if(p.blk<=0||p.bkcd>0)return;const S=40;
 const b={x:p.ground?p.x+p.face*(p.w/2+S/2+4)-S/2:p.x-S/2,y:p.ground?p.y+p.h-S:p.y+p.h+1,w:S,h:S,solid:true,hp:3,t:8,cd:0,col:p.col,own:p};
 if(solids().some(q=>overlap(b.x,b.y,b.w,b.h,q)))return;
 if(players.some(o=>!o.out&&o.ko<=0&&overlap(b.x,b.y,b.w,b.h,{x:o.x-o.w/2,y:o.y,w:o.w,h:o.h})))return;
 blocks.push(b);p.blk--;p.bkcd=.3;if(!p.ground)p.vy=Math.min(p.vy,60);
 fxBurst(b.x+S/2,b.y+S/2,'#cb9d63',8,40,180,.3,3,500);
}
function hitBlocks(x,y,w,h){for(const b of blocks){if(b.cd>0||!overlap(x,y,w,h,b))continue;b.hp--;b.cd=.16;fxBurst(b.x+b.w/2,b.y+b.h/2,'#cb9d63',7,60,240,.35,4,700);}}
function updBlocks(dt){for(const b of blocks){b.t-=dt;b.cd=Math.max(0,b.cd-dt);}
 for(const b of blocks)if(b.t<=0||b.hp<=0){fxBurst(b.x+b.w/2,b.y+b.h/2,'#a07440',14,60,300,.5,5,800);const o=b.own;if(o&&o.blk<RULE.blk){o.blk++;o.blkT=0;o.mn='ブロック回復!';o.mnt=.6;fxRing(b.x+b.w/2,b.y+b.h/2,46,'#ffe9a8',.35,5);}}
 blocks=blocks.filter(b=>b.t>0&&b.hp>0);}
function freeze(o,t){if(o.frzCd>0)return;o.frz=t;o.stun=Math.max(o.stun,t);o.frzCd=t+2.5;o.vx=0;o.vy=0;fxBurst(o.x,o.y+24,'#d8f8ff',14,60,260,.4,4);}
/* --- 固有技 --- */
function startUnique(p){
 if(p.ucd>0||p.scd>0)return;const id=p.ch.id;
 if(id===1&&shots.some(q=>q.k==='hook'&&q.own===p))return;
 p.sp='uq';p.atk=0;p.hit=false;p.smash=false;p.fired=false;p.nh=0;p.dvOn=false;p.ucd=UQ[id].cd;p.mn=UQ[id].n+'!';p.mnt=.9;p.uhit={};
 if(id===0||id===14){const o=nearest(p);const near=o&&Math.abs(o.x-p.x)<450;p.tx=near?o.x:p.x+p.face*150;p.tfy=near?o.y-230:p.y-200;}
}
function uqUpd(p,dt){
 const t=p.atk,f=p.face,id=p.ch.id,cx=p.x,hy=p.y+20,c=p.ch.col;
 if(id!==3&&p.ground)p.vx*=.8;
 const fire=at=>t>=at&&!p.fired&&(p.fired=true);
 const throwIt=o=>shots.push(Object.assign({own:p,col:c,f,hit:{},x:cx+f*24,y:hy},o));
 if(id===0){if(fire(.18))throwIt({k:'anvil',x:p.tx,y:p.tfy,vx:0,vy:80,t:2.2});if(t>=.45)endSp(p,.2);}
 else if(id===1){if(fire(.1))throwIt({k:'hook',vx:f*800,vy:0,t:.46});if(t>=.45)endSp(p,.2);}
 else if(id===2){if(fire(.2))throwIt({k:'log',y:p.y+p.h-18,vx:f*370,vy:-80,t:2.4,rot:0});if(t>=.45)endSp(p,.2);}
 else if(id===3){p.vx=f*(t<.7?540:540*Math.max(0,1-(t-.7)*5));
  if(t>=p.nh){p.nh=t+.07;if(p.ground)fxBurst(cx-f*22,p.y+p.h,'#ffd23f',3,60,220,.25,2,600,Math.PI,6.28);}
  hitBox(p,cx-30,p.y+8,60,42,o=>{if(p.uhit[o.i])return;p.uhit[o.i]=1;hurt(p,o,{b:11,k0:390,ks:7,ang:.8,dir:f,sm:true,fx:'rock'});});
  if(t>=.85)endSp(p,.25);}
 else if(id===4){if(fire(.16))throwIt({k:'bottle',vx:f*360,vy:-430,t:3,g:1300});if(t>=.4)endSp(p,.2);}
 else if(id===5){if(fire(.18))throwIt({k:'barrel',vx:f*320,vy:-380,t:1.25,g:1400});if(t>=.45)endSp(p,.2);}
 else if(id===6){if(fire(.16))throwIt({k:'ice',vx:f*600,vy:0,t:1.1});if(t>=.42)endSp(p,.2);}
 else if(id>=8)uqNew(p,id,t,f,cx,hy,c,fire,throwIt);
 else{if(t>=p.nh&&t<.75){p.nh=t+.16;fxBurst(cx+f*14,p.y+16,'#d9a35e',4,30,130,.35,3,600);}
  if(fire(.75)){p.dmg=Math.max(0,p.dmg-14);fxRing(cx,p.y+24,60,'#6dff9a',.5,7);fxBurst(cx,p.y+24,'#6dff9a',16,60,240,.6,4,-200);p.mn='回復 14%';p.mnt=.9;}
  if(t>=.9)endSp(p,.2);}
}
/* 新職業(8〜15)の固有技 */
function uqNew(p,id,t,f,cx,hy,c,fire,throwIt){
 if(id===8){if(fire(.2))throwIt({k:'wave',vx:f*540,vy:0,t:.85});if(t>=.45)endSp(p,.2);}
 else if(id===9){if(fire(.14))for(const a of[-.14,0,.14])throwIt({k:'shuri',vx:f*Math.cos(a)*720,vy:Math.sin(a)*720,t:.9,rot:0});if(t>=.4)endSp(p,.2);}
 else if(id===10){if(fire(.25)){throwIt({k:'cball',vx:f*620,vy:-70,t:1.2,g:380,x:cx+f*36,y:p.y+24});p.vx=-f*190;shake=Math.max(shake,.12);fxBurst(cx+f*40,p.y+24,'#ffb347',10,60,300,.3,4);fxRing(cx+f*40,p.y+24,36,'#fff',.2,5);}if(t>=.55)endSp(p,.25);}
 else if(id===11){if(fire(.3)){p.dmg=Math.max(0,p.dmg-12);
   for(const q of players)if(q!==p&&ally(p,q)&&!q.out&&q.ko<=0&&Math.hypot(q.x-cx,q.y-p.y)<260){q.dmg=Math.max(0,q.dmg-10);fxBurst(q.x,q.y+24,'#8dffb0',10,40,200,.5,4,-200);}
   fxRing(cx,p.y+24,110,'#8dffb0',.5,8);fxBurst(cx,p.y+24,'#8dffb0',18,60,260,.6,4,-200);p.mn='回復 12%';p.mnt=.9;
   hitBox(p,cx-110,p.y-20,220,p.h+40,o=>hurt(p,o,{b:3,k0:260,ks:4,ang:.8,dir:Math.sign(o.x-cx)||f,sm:false,fx:'elec'}));}
  if(t>=.5)endSp(p,.2);}
 else if(id===12){if(fire(.1)){shake=Math.max(shake,.25);fxRing(cx,p.y+24,230,'#f0abfc',.5,10,1);fxRing(cx,p.y+24,150,'#fff',.4,6,1);fxGlow(cx,p.y+24,150,'#f0abfc',.3);fxBurst(cx,p.y+24,'#f0abfc',22,120,520,.5,4);
   hitBox(p,cx-190,p.y-50,380,p.h+100,o=>hurt(p,o,{b:8,k0:420,ks:7,ang:.7,dir:Math.sign(o.x-cx)||f,sm:true,fx:'blast'}));}
  if(t>=.5)endSp(p,.2);}
 else if(id===13){if(fire(.3))throwIt({k:'arrow',vx:f*1150,vy:0,t:.75,y:p.y+22});if(t>=.55)endSp(p,.2);}
 else if(id===14){if(fire(.2))throwIt({k:'meteor',x:p.tx+120,y:p.tfy-240,vx:-130,vy:260,g:900,t:2.2,rot:0});if(t>=.5)endSp(p,.2);}
 else if(id===15){if(fire(.25))throwIt({k:'pan',vx:f*400,vy:-430,t:2,g:1300,rot:0});if(t>=.5)endSp(p,.2);}
 else if(id===16){if(fire(.2))lavaGeyser(p);if(t>=.55)endSp(p,.25);}
  else if(id===17){if(fire(.1)){fxArc(cx+f*10,p.y+26,mir(-1.9,f),mir(.9,f),70,'#bff4ff',.28,14);fxBurst(cx+f*50,p.y+24,'#e8fbff',8,60,260,.3,3);}
   if(t>=.1&&t<=.3)p.vx=f*220;
   if(t>=.12&&t<=.34&&!p.hit&&hitBox(p,f>0?cx-10:cx-110,p.y-10,120,p.h+20,o=>{hurt(p,o,{b:7,k0:300,ks:5,ang:.7,dir:f,sm:true,fx:'ice'});freeze(o,.7);}))p.hit=true;
   if(t>=.5)endSp(p,.25);}
  else if(id===18){if(fire(.18)){throwIt({k:'koma',x:cx+f*26,y:p.y+p.h-16,vx:f*340,vy:-90,t:1.7,rot:0,tk:.05});fxBurst(cx+f*24,p.y+30,'#ffd23f',6,40,200,.3,3);}if(t>=.45)endSp(p,.2);}
  else endSp(p);
}
const UQS={anvil:1,hook:1,log:1,bottle:1,cloud:1,barrel:1,ice:1,wave:1,shuri:1,cball:1,arrow:1,meteor:1,pan:1,koma:1};
function boomAt(own,x,y,r,o){shake=Math.max(shake,.2);fxRing(x,y,r*1.2,'#ff8a3d',.4,9);fxGlow(x,y,r*1.2,'#ffb347',.3);
 fxBurst(x,y,'#ff7a2e',20,100,460,.5,5,-100);fxBurst(x,y,'#555',10,60,240,.7,6,-60);
 hitBox(own,x-r,y-r,r*2,r*2,q=>hurt(own,q,Object.assign({dir:Math.sign(q.x-x)||1,sm:true,fx:'fire'},o)));}
/* 重力つきの物体を移動し、床に着いたら床を返す */
function fall(q,r,dt){const pb=q.y+r;q.vy+=(q.g||0)*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;
 if(q.vy>=0)for(const s of floors())if(q.x>s.x&&q.x<s.x+s.w&&pb<=s.y+3&&q.y+r>=s.y){q.y=s.y-r;return s;}return null;}
function updUq(q,dt){
 q.t-=dt;const own=q.own;
 const each=(w,h,fn)=>{for(const o of foes(own)){if(q.t<=0)break;if(o.inv>0||q.hit[o.i])continue;
  if(Math.abs(q.x-o.x)<o.w/2+w&&q.y+h>o.y&&q.y-h<o.y+o.h){q.hit[o.i]=1;fn(o);}}};
 if(q.k==='anvil'){q.vy+=2200*dt;q.y+=q.vy*dt;
  each(20,18,o=>hurt(own,o,{b:14,k0:330,ks:8,ang:-1.25,dir:Math.sign(o.x-q.x)||q.f,sm:true,fx:'meteor',pw:.35}));
  for(const s of floors())if(q.x>s.x&&q.x<s.x+s.w&&q.y+18>=s.y&&q.y+18-q.vy*dt<=s.y+3){q.t=0;fxRing(q.x,s.y,70,'#c9d0d8',.35,7,.25);fxBurst(q.x,s.y,'#a89570',14,80,320,.5,4,900,Math.PI,6.28);shake=Math.max(shake,.2);hitBlocks(q.x-20,s.y-4,40,12);break;}}
 else if(q.k==='hook'){q.x+=q.vx*dt;each(14,10,o=>{if(hurt(own,o,{b:5,k0:0,ks:0,ang:0,sm:false,fx:'star'})){o.vx=Math.max(-950,Math.min(950,(own.x+q.f*40-o.x)*3.6));o.vy=-430+(own.y-o.y)*1.4;o.stun=.42;}q.t=0;});
  if(own.out||own.ko>0||own.stun>0)q.t=0;}
 else if(q.k==='log'){q.g=1800;if(fall(q,18,dt))q.vy=0;q.rot+=dt*q.vx/18;
  each(18,18,o=>hurt(own,o,{b:10,k0:360,ks:7,ang:.75,dir:q.f,sm:true,fx:'rock'}));}
 else if(q.k==='bottle'){const s=fall(q,8,dt);q.rot=(q.rot||0)+dt*12;let hit=!!s;
  each(10,12,o=>{hurt(own,o,{b:5,k0:200,ks:4,ang:.7,dir:q.f,sm:false,fx:'blast'});hit=true;});
  if(hit){q.k='cloud';q.t=2.6;q.tick=0;q.vx=q.vy=0;fxRing(q.x,q.y,60,'#6dffb0',.35,6);}}
 else if(q.k==='cloud'){q.tick-=dt;
  if(Math.random()<dt*24)parts.push({x:q.x+(Math.random()-.5)*100,y:q.y-Math.random()*50,vx:0,vy:-30,t:.5,l:.5,col:Math.random()<.5?'#6dffb0':'#b46bff',s:3,g:0});
  if(q.tick<=0){q.tick=.4;hitBox(own,q.x-55,q.y-55,110,70,o=>hurt(own,o,{b:2.2,k0:40,ks:.5,ang:1.4,sm:false,fx:'star'}));}}
 else if(q.k==='barrel'){const vy=q.vy;if(fall(q,13,dt)){q.vy=Math.abs(vy)>150?-vy*.5:0;q.vx*=.7;}q.rot=(q.rot||0)+q.vx*dt/16;
  let hit=false;each(14,14,()=>{hit=true;});if(hit||q.t<=0){q.t=0;boomAt(own,q.x,q.y,80,{b:14,k0:420,ks:8,ang:.95});hitBlocks(q.x-80,q.y-80,160,160);}}
 else if(q.k==='ice'){q.x+=q.vx*dt;if(Math.random()<.8)parts.push({x:q.x,y:q.y+(Math.random()-.5)*10,vx:0,vy:30,t:.3,l:.3,col:'#d8f8ff',s:3,g:0});
  each(16,10,o=>{if(hurt(own,o,{b:6,k0:0,ks:0,ang:0,sm:false,fx:'star'}))freeze(o,1.1);q.t=0;});}
 else if(q.k==='wave'){q.x+=q.vx*dt;if(Math.random()<.8)parts.push({x:q.x-q.f*10,y:q.y+(Math.random()-.5)*40,vx:0,vy:0,t:.25,l:.25,col:'#dfe8ff',s:2.5,g:0});
  each(26,34,o=>hurt(own,o,{b:9,k0:340,ks:7,ang:.7,dir:q.f,sm:true,fx:'slash'}));hitBlocks(q.x-20,q.y-30,40,60);}
 else if(q.k==='shuri'){q.x+=q.vx*dt;q.y+=q.vy*dt;q.rot+=dt*35;each(10,10,o=>{hurt(own,o,{b:4,k0:200,ks:4,ang:.6,dir:q.f,sm:false,fx:'star'});q.t=0;});}
 else if(q.k==='cball'){let h=!!fall(q,12,dt);if(Math.random()<.8)parts.push({x:q.x,y:q.y,vx:0,vy:0,t:.3,l:.3,col:'#9aa3b8',s:3,g:0});each(14,14,()=>{h=true;});
  if(blocks.some(b=>overlap(q.x-12,q.y-12,24,24,b)))h=true;if(h||q.t<=0){q.t=0;boomAt(own,q.x,q.y,88,{b:13,k0:430,ks:8,ang:.9});hitBlocks(q.x-88,q.y-88,176,176);}}
 else if(q.k==='arrow'){q.x+=q.vx*dt;each(12,8,o=>{hurt(own,o,{b:9,k0:370,ks:8,ang:.45,dir:q.f,sm:true,fx:'slash'});q.t=0;});}
 else if(q.k==='meteor'){let h=!!fall(q,16,dt);if(Math.random()<.9)parts.push({x:q.x,y:q.y,vx:0,vy:0,t:.35,l:.35,col:Math.random()<.5?'#ff9d2e':'#ffd23f',s:5,g:0});each(18,18,()=>{h=true;});
  if(blocks.some(b=>overlap(q.x-16,q.y-16,32,32,b)))h=true;if(h||q.t<=0){q.t=0;boomAt(own,q.x,q.y,100,{b:15,k0:450,ks:9,ang:.95});hitBlocks(q.x-100,q.y-100,200,200);}}
 else if(q.k==='pan'){q.rot+=dt*16*q.f;const s2=fall(q,12,dt);each(16,14,o=>{if(hurt(own,o,{b:7,k0:250,ks:5,ang:1.1,dir:q.f,sm:false,fx:'rock'})){o.stun=Math.max(o.stun,.9);o.vx*=.3;}q.t=0;});if(s2){q.t=0;fxBurst(q.x,q.y,'#9ca3af',8,40,200,.3,3);}}
  else if(q.k==='koma'){q.g=1800;const lv=q.vy;if(fall(q,14,dt)){q.vy=Math.abs(lv)>260?-lv*.35:0;q.vx*=Math.pow(.5,dt);}q.rot=(q.rot||0)+dt*30;q.tk-=dt;
   if(q.tk<=0){q.tk=.17;hitBox(own,q.x-24,q.y-24,48,44,o=>hurt(own,o,{b:2.4,k0:130,ks:1.5,ang:.9,dir:q.f,sm:false,fx:'star'}));}
   if(q.t<.2&&!q.fin){q.fin=1;shake=Math.max(shake,.1);fxRing(q.x,q.y,50,'#ffd23f',.3,6);fxBurst(q.x,q.y,'#ffd23f',10,60,320,.4,4);hitBox(own,q.x-34,q.y-30,68,60,o=>hurt(own,o,{b:7,k0:360,ks:6,ang:.8,dir:q.f,sm:true,fx:'star'}));}
   if(Math.random()<.4)parts.push({x:q.x+(Math.random()-.5)*16,y:q.y+12,vx:-q.f*30,vy:-30,t:.25,l:.25,col:'#ffd23f',s:3,g:0});}
 if(q.k!=='anvil'&&q.k!=='cloud')for(const b of blocks){if(q.t>0&&(q.k==='hook'||q.k==='ice'||q.k==='shuri'||q.k==='arrow')&&overlap(q.x-6,q.y-6,12,12,b)){hitBlocks(q.x-6,q.y-6,12,12);q.t=0;}}
 if(q.x<BZ.x0||q.x>BZ.x1||q.y>BZ.y1)q.t=0;
}
function box(x,y,w,h,c,st){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);ctx.strokeStyle=st||'#1d1420';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);}
function drawCart(x,y){box(x-25,y-18,50,15,'#7c838c');box(x-28,y-22,56,6,'#a2aab4');for(const d of[-15,15]){box(x+d-6,y-6,12,10,'#33363d');box(x+d-2,y-3,4,4,'#c9d0d8');}}
function drawUq(q){
 if(q.k==='anvil'){box(-20,4,40,14,'#555c68');box(-9,-6,18,10,'#444a55');box(-24,-18,48,13,'#7a828f');box(-24,-18,48,4,'#aab2bd');}
 else if(q.k==='hook'){const o=q.own;ctx.strokeStyle='#eee';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(o.x+o.face*18-q.x,o.y+22-q.y);ctx.lineTo(0,0);ctx.stroke();
  ctx.scale(q.f,1);box(-4,-4,12,5,'#c9d0d8');box(5,-4,5,13,'#c9d0d8');box(-1,5,7,4,'#c9d0d8');}
 else if(q.k==='log'){ctx.rotate(q.rot);box(-18,-18,36,36,'#8a5a32');box(-12,-12,24,24,'#d9ac72','#8a5a32');box(-5,-5,10,10,'#b98550','#8a5a32');}
 else if(q.k==='bottle'){ctx.rotate(q.rot);box(-7,-5,14,14,'#6dffb0');box(-3,-12,6,7,'#d8c9a8');}
 else if(q.k==='cloud'){ctx.globalAlpha=Math.min(.45,q.t*.5);for(let i=0;i<7;i++){ctx.fillStyle=i%2?'#6dffb0':'#9a5fe0';ctx.fillRect(-55+i*14,-38+((i*17)%26),28,28);}}
 else if(q.k==='barrel'){ctx.rotate(q.rot||0);box(-13,-14,26,28,'#b5651d');box(-15,-8,30,4,'#44474f');box(-15,5,30,4,'#44474f');box(-2,-21,4,7,'#d8b878');box(-4,-26,8,6,Math.floor(q.t*12)%2?'#ffd23f':'#ff5a5f','#ff9d2e');}
 else if(q.k==='ice'){ctx.scale(q.f,1);box(-18,-3,26,6,'#bff4ff','#4aa3d8');box(6,-7,12,14,'#e8fcff','#4aa3d8');box(-22,-7,6,14,'#7fd8f0','#4aa3d8');}
 else if(q.k==='wave'){ctx.scale(q.f,1);ctx.globalAlpha=Math.min(1,q.t*3);ctx.lineCap='round';ctx.strokeStyle=q.col;ctx.lineWidth=14;ctx.beginPath();ctx.arc(-18,0,34,-1.15,1.15);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.stroke();}
 else if(q.k==='shuri'){ctx.rotate(q.rot);ctx.fillStyle='#cfd6e0';ctx.strokeStyle='#1d1420';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?4:12;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.stroke();}
 else if(q.k==='cball'){ctx.beginPath();ctx.arc(0,0,12,0,6.28);ctx.fillStyle='#2b2f3a';ctx.fill();ctx.strokeStyle='#8a90a8';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#8a90a8';ctx.beginPath();ctx.arc(-4,-4,3,0,6.28);ctx.fill();}
 else if(q.k==='arrow'){ctx.scale(q.f,1);ctx.fillStyle='#a9774a';ctx.fillRect(-24,-1.5,32,3);ctx.fillStyle='#d5dde4';ctx.beginPath();ctx.moveTo(8,-5);ctx.lineTo(18,0);ctx.lineTo(8,5);ctx.closePath();ctx.fill();ctx.fillStyle='#ef4444';ctx.fillRect(-26,-4,8,2.5);ctx.fillRect(-26,1.5,8,2.5);}
 else if(q.k==='meteor'){ctx.rotate(Math.atan2(q.vy,q.vx));const g=ctx.createLinearGradient(-60,0,10,0);g.addColorStop(0,'rgba(255,120,30,0)');g.addColorStop(1,'#ffb347');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(-28,0,38,11,0,0,6.28);ctx.fill();ctx.fillStyle='#ff7a2e';ctx.strokeStyle='#ffe08a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,16,0,6.28);ctx.fill();ctx.stroke();}
 else if(q.k==='pan'){ctx.rotate(q.rot);ctx.fillStyle='#3a3f48';ctx.strokeStyle='#1d1420';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,13,0,6.28);ctx.fill();ctx.stroke();ctx.fillStyle='#8a5a32';ctx.fillRect(12,-3,18,6);ctx.fillStyle='#6b7280';ctx.beginPath();ctx.arc(0,0,8,0,6.28);ctx.fill();}
  else if(q.k==='koma'){drawKoma3D(0,14,13,q.rot||0,Math.sin((q.rot||0)*.3)*.12,1);}
}
/* --- 切り札 --- */
const atkLocked=p=>finals.length>0&&(FINAL_LOCK==='all'||finals.some(f=>f.own===p));
function useFinal(p){p.meter=0;p.inv=Math.max(p.inv,2);p.sp='';p.atk=-1;p.shOn=false;p.roll=0;cut={own:p,t:0};playSnd('kill',.35,1.5);
 if(FINAL_LOCK==='all')for(const q of players)if(q!==p&&q.atk>=0){q.atk=-1;q.sp='';q.smash=false;q.vx*=.5;}}
const FINAL_LEN=[3.6,3.6,3.8,3.8,3.4,3.4,3.4,3.6,3.6,3.5,3.6,3.6,3.4,3.6,3.8,3.8,3.6,7,5.6];
function startFinal(p){const id=p.ch.id,f={own:p,id,t:0,n:0,tick:0,list:[],ev:[]},m=plats[0];
 if(id===7){p.dmg=Math.max(0,p.dmg-30);fxRing(p.x,p.y+24,90,'#6dff9a',.6,9);}
 f.x=m.x+m.w/2;f.y=m.y;
 if(id===4){const a=foes(p);if(a.length){f.x=a.reduce((s,o)=>s+o.x,0)/a.length;f.y=a.reduce((s,o)=>s+o.y+24,0)/a.length;}}
 if(id===16){const fc=p.face;f.cn=[[-130,40],[130,40],[0,-95]].map(([dx,dy])=>({x:p.x+dx,y:p.y+dy,f:fc,n:0}));}
 if(id===18){f.k={x:p.x,y:p.y+p.h-KOMA_R,vx:0,vy:0,g:1800,spin:0,lean:0,cd:{},tk:0,dash:0,dd:1,hop:.8};}
 if(id>=8&&id!==10&&id<16)mkEvents(f);finals.push(f);}
/* 新職業(8〜15)の切り札: 時間割のイベント(予告→判定→エフェクト)で構成 */
function mkEvents(f){
 const own=f.own,id=f.id,m=plats[0],cx=m.x+m.w/2,fr=i=>{const a=foes(own);return a.length?a[i%a.length]:null;};
 const E=(at,o)=>f.ev.push(Object.assign({at,lt:.7,col:'#ffffff',b:10,k0:380,ks:7,ang:.9,fx:'blast',vz:'beam',rc:()=>[]},o));
 const onF=(w,h,dy)=>()=>foes(own).map(o=>({x:o.x-w/2,y:o.y+o.h/2-h/2+(dy||0),w,h}));
 const pil=w=>()=>foes(own).map(o=>({x:o.x-w/2,y:-500,w,h:1700}));
 const band=(y,h)=>()=>[{x:m.x-700,y,w:m.w+1400,h}];
 if(id===8){
  E(.9,{col:'#dfe8ff',rc:band(m.y-150,170),b:12,k0:420,ks:7,ang:.6,fx:'slash'});
  E(1.8,{col:'#dfe8ff',rc:pil(100),b:14,k0:430,ks:8,ang:1.2,fx:'slash'});
  E(2.7,{big:1,col:'#fff4a8',rc:()=>[{x:cx-90,y:-500,w:180,h:1700},{x:m.x-700,y:m.y-260,w:m.w+1400,h:230}],b:24,k0:560,ks:10,ang:.9,fx:'meteor'});}
 else if(id===9){
  for(let i=0;i<10;i++)E(.7+i*.22,{lt:.12,vz:'cut',rc:()=>{const o=fr(i);return o?[{x:o.x-75,y:o.y-40,w:150,h:130}]:[];},b:5,k0:150,ks:3,ang:.7,fx:'slash'});
  E(3.0,{big:1,lt:.3,vz:'cut',rc:()=>{const o=fr(0);return o?[{x:o.x-150,y:o.y-90,w:300,h:210}]:[];},b:16,k0:520,ks:9,ang:.8,fx:'slash'});}
 else if(id===11){
  own.dmg=Math.max(0,own.dmg-35);for(const q of players)if(q!==own&&ally(own,q)&&!q.out&&q.ko<=0)q.dmg=Math.max(0,q.dmg-25);
  fxRing(own.x,own.y+24,120,'#8dffb0',.6,9);fxBurst(own.x,own.y+24,'#8dffb0',20,60,280,.7,4,-200);
  E(1.0,{col:'#fff59a',rc:pil(90),b:10,k0:360,ks:7,ang:1.3,fx:'elec'});
  E(1.8,{col:'#fff59a',rc:pil(90),b:12,k0:380,ks:7,ang:1.3,fx:'elec'});
  E(2.7,{big:1,col:'#ffffff',rc:pil(150),b:20,k0:520,ks:9,ang:1.2,fx:'elec'});}
 else if(id===12){
  for(const at of[.8,1.5,2.2])E(at,{lt:.15,vz:'pulse',from:1,col:'#f0abfc',rc:()=>[{x:own.x-480,y:own.y-360,w:960,h:720}],b:7,k0:380,ks:6,ang:.7,fx:'blast'});
  E(2.9,{big:1,lt:.4,vz:'pulse',from:1,col:'#ffffff',rc:()=>[{x:own.x-700,y:own.y-520,w:1400,h:1040}],b:20,k0:560,ks:10,ang:.8,fx:'blast'});}
 else if(id===13){
  for(let i=0;i<12;i++){const x=m.x-160+i*(m.w+320)/11;E(.6+i*.16,{lt:.5,col:'#b6f35a',rc:()=>[{x:x-40,y:-500,w:80,h:1700}],b:8,k0:330,ks:6,ang:1.2,fx:'star'});}
  E(3.0,{big:1,lt:.6,col:'#ffffff',rc:pil(160),b:20,k0:540,ks:9,ang:1.1,fx:'meteor'});}
 else if(id===14){
  for(const at of[.9,1.4,1.9,2.4])E(at,{lt:.6,vz:'meteor',col:'#ff8a3d',rc:onF(210,210,10),b:9,k0:340,ks:6,ang:1.0,fx:'fire'});
  E(2.95,{big:1,lt:.65,vz:'meteor',col:'#ffb347',rc:onF(380,380,0),b:22,k0:540,ks:9,ang:.95,fx:'fire'});}
 else if(id===15){
  own.dmg=Math.max(0,own.dmg-15);fxRing(own.x,own.y+24,90,'#ffb347',.6,8);
  E(1.0,{col:'#ff8a3d',rc:band(m.y-130,150),b:10,k0:360,ks:7,ang:1.4,fx:'fire'});
  E(1.9,{col:'#9ca3af',rc:onF(180,300,-20),b:14,k0:440,ks:8,ang:1.2,fx:'rock'});
  E(2.8,{big:1,col:'#ffb347',rc:band(m.y-200,230),b:22,k0:560,ks:10,ang:1.3,fx:'fire'});}
}
function finalEv(f,dt,t,hit,m){
 const own=f.own;
 for(const e of f.ev){
  if(!e.lk&&t>=e.at-e.lt){e.lk=true;e.rs=e.rc(f);}
  if(e.lk&&!e.fd&&t>=e.at){e.fd=true;const got=new Set();shake=Math.max(shake,e.big?.5:.22);if(e.big)flash=Math.max(flash,.22);
   for(const r of e.rs){
    hitBox(own,r.x,r.y,r.w,r.h,o=>{if(got.has(o))return;got.add(o);hit(o,{b:e.b,k0:e.k0,ks:e.ks,ang:e.ang,dir:e.from?(Math.sign(o.x-own.x)||own.face):(Math.sign(o.x-(r.x+r.w/2))||own.face),fx:e.fx,pw:e.big?.8:.25});});
    hitBlocks(r.x,r.y,r.w,r.h);
    const ex=r.x+r.w/2,ey=r.h>400?Math.max(m.y-120,Math.min(m.y+10,r.y+r.h/2)):r.y+r.h/2;
    fxBurst(ex,ey,e.col,e.big?26:12,100,520,.55,5,300);fxRing(ex,ey,Math.min(260,Math.max(60,r.w*.5)),e.col,.4,8,.5);}}}
}
function drawEv(e,t){
 if(!e.lk||!e.rs)return;const d=t-e.at,vz=e.vz,col=e.col;
 for(const r of e.rs){const cx=r.x+r.w/2,cy=r.y+r.h/2;ctx.save();
  if(d<0){const bl=.28+.22*Math.sin(t*40);
   if(vz==='meteor'){ctx.globalAlpha=.45+.3*Math.sin(t*30);ctx.strokeStyle=col;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(cx,cy+r.h*.35,r.w*.5,r.h*.12,0,0,6.28);ctx.stroke();
    if(d>-.6){const k=-d/.6;ctx.globalAlpha=1;ctx.fillStyle=col;ctx.strokeStyle='#ffe08a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx+k*160,cy-k*620,Math.max(14,r.w*.1),0,6.28);ctx.fill();ctx.stroke();}}
   else if(vz==='pulse'){ctx.globalAlpha=bl+.2;ctx.strokeStyle=col;ctx.lineWidth=4;ctx.setLineDash([10,8]);ctx.beginPath();ctx.ellipse(cx,cy,r.w/2,r.h/2,0,0,6.28);ctx.stroke();}
   else if(vz==='cut'){ctx.globalAlpha=.8;ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx-r.w*.4,cy-r.h*.4);ctx.lineTo(cx+r.w*.4,cy+r.h*.4);ctx.moveTo(cx+r.w*.4,cy-r.h*.4);ctx.lineTo(cx-r.w*.4,cy+r.h*.4);ctx.stroke();}
   else{ctx.globalAlpha=bl;ctx.fillStyle=col;ctx.fillRect(r.x,r.y,r.w,r.h);}
  }else if(d<.35){const a=1-d/.35;
   if(vz==='meteor'){ctx.globalAlpha=a;ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(cx,cy,r.w*.55,r.h*.5,0,0,6.28);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=8*a;ctx.beginPath();ctx.ellipse(cx,cy,r.w*(.4+d*1.2),r.h*(.35+d),0,0,6.28);ctx.stroke();}
   else if(vz==='pulse'){const k=.3+d/.35*.7;ctx.globalAlpha=a;ctx.strokeStyle=col;ctx.lineWidth=14*a+2;ctx.beginPath();ctx.ellipse(cx,cy,r.w/2*k,r.h/2*k,0,0,6.28);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=4*a;ctx.stroke();}
   else if(vz==='cut'){ctx.globalAlpha=a;ctx.lineCap='round';ctx.strokeStyle='#fff';ctx.lineWidth=8*a+1;ctx.beginPath();ctx.moveTo(cx-r.w*.5,cy+r.h*.5);ctx.lineTo(cx+r.w*.5,cy-r.h*.5);ctx.stroke();ctx.strokeStyle='#9fb4ff';ctx.lineWidth=4*a;ctx.beginPath();ctx.moveTo(cx-r.w*.5,cy-r.h*.4);ctx.lineTo(cx+r.w*.5,cy+r.h*.4);ctx.stroke();}
   else{ctx.globalAlpha=a*.9;ctx.fillStyle=col;ctx.fillRect(r.x,r.y,r.w,r.h);ctx.fillStyle='#fff';ctx.fillRect(r.x+r.w*.3,r.y,r.w*.4,r.h);}
  }
  ctx.restore();}
}
function pickFoe(f,i){const a=foes(f.own);return a.length?a[i%a.length]:null;}
/* ===== マグマン / アイスマン(16,17) ===== */
function floorBelow(x,y){let b=null;for(const q of floors()){if(x>q.x&&x<q.x+q.w&&q.y>=y-6&&(!b||q.y<b.y))b=q;}return b;}
/* 溶岩だまり: 足場の上に残り、触れた敵に一定間隔でダメージ(持ち主・味方には無害) */
function addLava(own,x,w,on,dur){
 const a=x-w/2,b=x+w/2;
 for(const l of lavas){if(l.on!==on||l.own!==own)continue;const cx=on.x+l.off,la=cx-l.w/2,lb=cx+l.w/2;
  if(a<=lb&&b>=la){const na=Math.min(a,la),nb=Math.max(b,lb);l.off=(na+nb)/2-on.x;l.w=nb-na;l.t=Math.max(l.t,dur);return;}}
 lavas.push({own,on,off:x-on.x,w,h:22,t:dur,age:0,tick:0});
}
function lavaRect(l){const cx=l.on.x+l.off;return{x:cx-l.w/2,y:l.on.y-l.h,w:l.w,h:l.h};}
function updLavas(dt){
 for(const l of lavas){l.t-=dt;l.age+=dt;l.tick-=dt;
  if(plats.indexOf(l.on)<0&&blocks.indexOf(l.on)<0){l.t=0;continue;}
  const r=lavaRect(l);
  if(l.tick<=0&&l.age>.15){l.tick=.4;hitBox(l.own,r.x,r.y,r.w,r.h,o=>hurt(l.own,o,{b:3,k0:230,ks:2,ang:1.35,dir:Math.sign(o.x-(r.x+r.w/2))||1,sm:false,nm:true,fx:'fire'}));}
  if(Math.random()<.2)fxBurst(r.x+Math.random()*r.w,r.y+4,'#ff9d2e',1,20,90,.5,3,-120);}
 lavas=lavas.filter(l=>l.t>0);
}
function drawLavas(){
 const n=performance.now()/1000;
 for(const l of lavas){if(!l.on)continue;const r=lavaRect(l),k=Math.min(1,l.age/.25),h=r.h*k,y=l.on.y-h;
  ctx.save();ctx.globalAlpha=Math.min(1,l.t/1);
  ctx.fillStyle='#ff4a12';ctx.fillRect(r.x,y,r.w,h);ctx.fillStyle='#ff9d2e';ctx.fillRect(r.x+3,y+3,Math.max(1,r.w-6),Math.max(1,h-6));
  ctx.fillStyle='#ffe27a';for(let i=0;i<Math.max(1,r.w/28|0);i++)ctx.fillRect(r.x+4+((i*31+n*26)%Math.max(4,r.w-14)),y+3+Math.sin(n*5+i*2)*2,7,4);
  ctx.strokeStyle='#7a1f0a';ctx.lineWidth=2;ctx.strokeRect(r.x,y,r.w,h);ctx.restore();}
}
function lavaGeyser(p){
 const cx=p.x,fy=p.y+p.h;shake=Math.max(shake,.25);
 fxRing(cx,fy,150,'#ff7a1f',.5,10,.3);fxGlow(cx,fy,150,'#ff9d2e',.3);
 fxBurst(cx,fy,'#ff7a1f',26,100,520,.6,5,500,Math.PI,6.28);fxBurst(cx,fy,'#ffd23f',12,60,380,.5,4,400,Math.PI,6.28);
 hitBox(p,cx-190,p.y-60,380,p.h+70,o=>hurt(p,o,{b:8,k0:380,ks:7,ang:1.25,dir:Math.sign(o.x-cx)||p.face,sm:true,fx:'fire'}));
 const fl=(p.ground&&p.on)?p.on:floorBelow(cx,fy);
 if(fl)for(const dx of[-110,110])addLava(p,cx+dx,100,fl,4);
}
function iceBlast(own,x,y,R,big,hit){
 shake=Math.max(shake,big?.6:.2);if(big){flash=Math.max(flash,.3);slow=Math.max(slow,.15);}
 fxRing(x,y,R*1.1,'#bff4ff',.4,big?14:8);fxGlow(x,y,R,'#e8fbff',.3);
 fxBurst(x,y,'#e8fbff',big?44:18,100,big?680:440,.6,5,500);fxBurst(x,y,'#7fd8ff',big?20:8,60,380,.5,4,300);
 hitBox(own,x-R,y-R,R*2,R*2,o=>hit(o,{b:big?24:9,k0:big?560:340,ks:big?10:6,ang:1.0,dir:Math.sign(o.x-x)||1,fx:'ice',pw:big?.9:.2}));
}
function finalNew(f,dt,t,at,hit,m){
 const own=f.own,cx=m.x+m.w/2;
 if(f.id===18){komaFinal(f,dt,t,at,hit,m);return;}
 if(f.id===16){
  f.cn.forEach((c,i)=>{while(c.n<8&&t>=.8+i*.12+c.n*.22){c.n++;const a=(Math.random()-.5)*.2,mx=c.x+c.f*44;
   f.list.push({x:mx,y:c.y-2,vx:c.f*Math.cos(a)*(520+Math.random()*140),vy:-190+Math.sin(a)*260,hit:{},done:false});
   fxBurst(mx,c.y,'#ffb347',8,60,300,.3,4);fxGlow(mx,c.y,44,'#ff9d2e',.15);shake=Math.max(shake,.08);}});
  for(const k of f.list){if(k.done)continue;const py=k.y;k.vy+=900*dt;k.x+=k.vx*dt;k.y+=k.vy*dt;
   if(Math.random()<.5)fxBurst(k.x,k.y,'#ff7a1f',1,10,70,.3,4,0);
   let got=false;hitBox(own,k.x-14,k.y-14,28,28,o=>{if(k.hit[o.i])return;k.hit[o.i]=1;got=true;hit(o,{b:8,k0:340,ks:6,ang:.85,dir:Math.sign(k.vx)||1,fx:'fire'});});
   const fl=k.vy>0?floors().find(q=>k.x>q.x&&k.x<q.x+q.w&&k.y+10>=q.y&&py+10<=q.y+4):null;
   if(fl){k.done=true;addLava(own,k.x,70+Math.random()*30,fl,10);fxBurst(k.x,fl.y,'#ff7a1f',12,60,320,.5,5,500,Math.PI,6.28);fxRing(k.x,fl.y,40,'#ff9d2e',.3,5);}
   else if(got){k.done=true;fxBurst(k.x,k.y,'#ffd23f',10,60,320,.4,4);}
   else if(k.y>BZ.y1||k.x<BZ.x0||k.x>BZ.x1)k.done=true;}
  return;}
 /* アイスマン: 中央の上空から氷の槍15本(約1.3秒で4本ペース) → 最後に巨大な槍 */
 while(f.n<15&&t>=.7+f.n*.32){const o=pickFoe(f,f.n),aim=o&&f.n%3!==2,sx=cx+(Math.random()-.5)*50,sy=cam.y-480,
   tx=aim?o.x+(Math.random()-.5)*70:m.x+Math.random()*m.w,ty=aim?o.y+o.h/2:m.y,dx=tx-sx,dy=Math.max(120,ty-sy),L=Math.hypot(dx,dy),v=980;
  f.list.push({x:sx,y:sy,vx:dx/L*v,vy:dy/L*v,R:95,big:false,done:false});f.n++;
  fxBurst(sx,sy,'#e8fbff',8,60,260,.35,4);fxRing(sx,sy,40,'#bff4ff',.25,5);}
 if(!f.gi&&t>=5.1){f.gi=true;f.list.push({x:cx,y:cam.y-300,vx:0,vy:1,R:260,big:true,wait:5.9,done:false});}
 for(const k of f.list){if(k.done)continue;
  if(k.big&&!k.go){k.y=cam.y-300;if(t<k.wait)continue;k.go=true;k.vy=1100;shake=Math.max(shake,.25);}
  const py=k.y,rr=k.big?70:20;k.x+=k.vx*dt;k.y+=k.vy*dt;
  if(Math.random()<.6)fxBurst(k.x-k.vx*.02,k.y-k.vy*.02,'#d8f8ff',1,10,70,.3,k.big?6:3,0);
  const h=foes(own).some(o=>o.inv<=0&&Math.abs(o.x-k.x)<o.w/2+rr&&Math.abs(o.y+o.h/2-k.y)<o.h/2+rr);
  const fl=floors().some(q=>k.x>q.x&&k.x<q.x+q.w&&k.y>=q.y&&py<=q.y+4);
  if(h||fl){k.done=true;iceBlast(own,k.x,k.y,k.R,k.big,hit);}
  else if(k.y>BZ.y1||k.x<BZ.x0||k.x>BZ.x1)k.done=true;}
}
function drawSpear(k){
 const s=k.big?3.2:1;ctx.save();ctx.translate(k.x,k.y);ctx.rotate(Math.atan2(k.vy,k.vx));
 ctx.fillStyle='rgba(190,240,255,.28)';ctx.beginPath();ctx.ellipse(-60*s,0,70*s,12*s,0,0,6.28);ctx.fill();
 ctx.fillStyle='#bff4ff';ctx.strokeStyle='#4aa3d8';ctx.lineWidth=2*Math.min(s,2);
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-34*s,-8*s);ctx.lineTo(-120*s,-4*s);ctx.lineTo(-120*s,4*s);ctx.lineTo(-34*s,8*s);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(-6*s,0);ctx.lineTo(-34*s,-3*s);ctx.lineTo(-110*s,-1.5*s);ctx.lineTo(-110*s,0);ctx.closePath();ctx.fill();
 ctx.restore();
}
function drawFinalNew(f,t){
 const m=plats[0],cx=m.x+m.w/2;
 if(f.id===18){drawKomaFinal(f,t);return;}
 if(f.id===16){
  const e=Math.min(1,t/.35),out=t>3?Math.max(0,(3.5-t)/.5):1;
  for(const c of f.cn){ctx.save();ctx.globalAlpha=Math.min(e,out);ctx.translate(c.x,c.y);const z=.4+.6*e;ctx.scale(c.f*z,z);
   box(-26,-4,28,18,'#3b3b44');box(-4,-9,46,16,'#4b4b57');box(36,-12,10,22,'#2a2a31');box(-22,12,10,10,'#222');box(-6,12,10,10,'#222');
   ctx.fillStyle='#ff7a1f';ctx.fillRect(40,-8,4,14);ctx.restore();}
  for(const k of f.list){if(k.done)continue;ctx.fillStyle='rgba(255,120,30,.35)';ctx.beginPath();ctx.arc(k.x,k.y,22,0,6.28);ctx.fill();
   ctx.fillStyle='#ff4a12';ctx.beginPath();ctx.arc(k.x,k.y,14,0,6.28);ctx.fill();ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(k.x,k.y,7,0,6.28);ctx.fill();}
  return;}
 const g=f.list.find(k=>k.big&&!k.done);
 if(g&&!g.go){ctx.fillStyle='rgba(127,216,255,'+(.2+.2*Math.sin(t*30))+')';ctx.fillRect(cx-g.R,m.y-8,g.R*2,12);}
 for(const k of f.list){if(!k.done)drawSpear(k);}
}
/* ===== コマン(18): 3Dのコマ(独楽)描画と切り札「大独楽乱舞」 ===== */
const KOMA_R=36;
/* コマの断面(回転体): [半径, 高さ]  先端が地面に接する */
const KOMA_P=[[0,0],[.12,.2],[.5,.52],[.92,.84],[1,1],[.9,1.17],[.52,1.33],[.16,1.38],[.14,1.88]];
const KOMA_C=[['#b7bdc9','#b7bdc9'],['#e0402f','#c4301f'],['#e0402f','#ffd23f'],['#ffd23f','#fff3b0'],['#2d6cdf','#f5f5f5'],['#2d6cdf','#f5f5f5'],['#f2c14e','#e8a93a'],['#d8d2c4','#d8d2c4']];
/* bx,by=先端(接地点)のワールド座標 / S=大きさ / spin=回転角 / lean=傾き */
function drawKoma3D(bx,by,S,spin,lean,alpha){
 if(S<.5)return;
 const N=12,P=KOMA_P,cl=Math.cos(lean),sl=Math.sin(lean),E=.42,ce=Math.cos(E),se=Math.sin(E),V=[];
 for(let j=0;j<P.length;j++){const row=[];for(let i=0;i<=N;i++){
  const a=spin+i*6.2832/N,r=P[j][0],y=P[j][1],x0=r*Math.cos(a),z0=r*Math.sin(a);
  const x1=x0*cl-y*sl,y1=x0*sl+y*cl,z1=z0,y2=y1*ce-z1*se,z2=y1*se+z1*ce;
  row.push([bx+x1*S,by-y2*S,z2,x1,y1,z1]);}V.push(row);}
 const items=[],LX=-.4,LY=.7,LZ=.6,LL=Math.hypot(LX,LY,LZ);
 for(let j=0;j<P.length-1;j++)for(let i=0;i<N;i++){
  const a=V[j][i],b=V[j][i+1],c=V[j+1][i+1],d=V[j+1][i];
  const ux=b[3]-a[3],uy=b[4]-a[4],uz=b[5]-a[5],wx=d[3]-a[3],wy=d[4]-a[4],wz=d[5]-a[5];
  let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
  const mx=(a[3]+b[3])/2,mz=(a[5]+b[5])/2;if(nx*mx+nz*mz<0){nx=-nx;ny=-ny;nz=-nz;}
  const cz=ny*se+nz*ce;if(cz<-.12)continue;
  const dot=Math.max(0,(nx*LX+ny*LY+nz*LZ)/LL),k=Math.round((.68+.5*dot)*14)/14;
  items.push({d:(a[2]+b[2]+c[2]+d[2])/4,p:[a,b,c,d],c:tone(KOMA_C[j][i&1],k)});}
 {const row=V[P.length-1],p=row.slice(0,N);let z=0;for(const q of p)z+=q[2];items.push({d:z/N+.01,p,c:tone('#e9e3d6',1)});}
 items.sort((x,y)=>x.d-y.d);
 ctx.save();ctx.globalAlpha*=alpha;ctx.lineJoin='round';ctx.lineWidth=1;
 for(const it of items){ctx.fillStyle=it.c;ctx.strokeStyle=it.c;ctx.beginPath();ctx.moveTo(it.p[0][0],it.p[0][1]);for(let i=1;i<it.p.length;i++)ctx.lineTo(it.p[i][0],it.p[i][1]);ctx.closePath();ctx.fill();ctx.stroke();}
 ctx.restore();
}
function komaFinal(f,dt,t,at,hit,m){
 const own=f.own,k=f.k,R=KOMA_R;if(!k)return;
 if(at(.25)){f.hide=true;shake=Math.max(shake,.15);flash=Math.max(flash,.15);fxRing(k.x,k.y,90,'#ffd23f',.45,9);fxRing(k.x,k.y,60,'#fff',.3,5);fxBurst(k.x,k.y,'#ffd23f',22,80,420,.5,4);fxGlow(k.x,k.y,90,'#ff9d2e',.3);}
 k.spin+=dt*(t<.5?8:13);
 const fs=foes(own);let o=null;for(const q of fs)if(!o||Math.abs(q.x-k.x)<Math.abs(o.x-k.x))o=q;
 const tx=o?o.x:m.x+m.w/2;
 if(t>=.5&&t<5.2){
  if(t<4.4){
   for(const T of[1.3,2.3,3.3])if(at(T)){k.dash=.38;k.dd=Math.sign(tx-k.x)||own.face;k.vy=Math.min(k.vy,-260);fxRing(k.x,k.y+R,70,'#fff',.25,5);}
   if(k.dash>0){k.dash-=dt;k.vx=k.dd*820;}
   else k.vx=approach(k.vx,(Math.abs(tx-k.x)>20?Math.sign(tx-k.x):0)*430,2600*dt);
   k.hop-=dt;
   if(k.gr&&k.hop<=0){const up=o&&o.y+o.h<k.y-60;k.vy=up?-930:-430;k.hop=up?.9:1;fxBurst(k.x,k.y+R,'#ffd23f',5,40,200,.3,3);}
  }else{
   if(at(4.4)){k.up=true;k.vy=-1150;fxRing(k.x,k.y+R,110,'#ffd23f',.4,8);fxBurst(k.x,k.y+R,'#fff',14,80,400,.4,4);}
   if(k.up&&!k.sl){k.vx=approach(k.vx,Math.max(-500,Math.min(500,(tx-k.x)*2.2)),3000*dt);}
   if(k.up&&!k.sl&&t>=4.95){k.sl=true;k.vx=0;k.vy=1700;}
  }
  k.tk-=dt;
  if(k.tk<=0&&!k.sl){k.tk=.1;const st=k.dash>0;
   hitBox(own,k.x-R-10,k.y-R-8,(R+10)*2,R*2+16,q=>{if((k.cd[q.i]||0)>t)return;k.cd[q.i]=t+(st?.3:.2);
    hit(q,st?{b:6,k0:330,ks:5,ang:.7,dir:Math.sign(q.x-k.x)||1,sm:true,fx:'star'}:{b:2.2,k0:120,ks:1.5,ang:.9,dir:Math.sign(q.x-k.x)||1,sm:false,fx:'star'});});}
 }
 const pg=k.gr;const fl=fall(k,R,dt);k.gr=!!fl;if(fl)k.vy=0;
 /* 端で止まる(メインステージ上に降りられる場合だけ足場から降りる) / 全足場の範囲外には出ない */
 if(fl&&((k.x<fl.x+6&&k.vx<0)||(k.x>fl.x+fl.w-6&&k.vx>0))){const nx=k.x+Math.sign(k.vx)*50;if(fl===m||!(nx>m.x+12&&nx<m.x+m.w-12))k.vx=0;}
 {let x0=1e9,x1=-1e9;for(const q of plats){if(q.x<x0)x0=q.x;if(q.x+q.w>x1)x1=q.x+q.w;}
  if(k.x<x0+6){k.x=x0+6;if(k.vx<0)k.vx=0;}else if(k.x>x1-6){k.x=x1-6;if(k.vx>0)k.vx=0;}
  if(!fl&&k.y+R<m.y+4){if(k.x<m.x-30&&k.vx<0&&k.y+R>m.y-200)k.vx=Math.max(k.vx,0);if(k.x>m.x+m.w+30&&k.vx>0&&k.y+R>m.y-200)k.vx=Math.min(k.vx,0);}}
 if(k.gr&&Math.random()<.6)fxBurst(k.x+(Math.random()-.5)*30,k.y+R,'#ffd23f',1,30,170,.3,3,300,Math.PI*1.1,Math.PI*1.9);
 if(k.gr&&!pg&&t>.5&&!k.sl&&Math.abs(k.vx)>10)fxRing(k.x,k.y+R,30,'#fff',.2,4);
 if(k.y>m.y+260||k.x<m.x-260||k.x>m.x+m.w+260){k.x=Math.max(m.x+40,Math.min(m.x+m.w-40,k.x));k.y=m.y-R-260;k.vy=0;k.vx*=.3;fxRing(k.x,k.y,60,'#fff',.3,5);}
 k.lean=Math.max(-.5,Math.min(.5,k.vx/1700))+Math.sin(t*9)*.07;
 if(k.sl&&!k.done&&(fl||t>=5.25)){k.done=true;const bx=k.x,by=k.y+R;shake=Math.max(shake,.6);flash=Math.max(flash,.3);slow=Math.max(slow,.15);
  fxRing(bx,by,280,'#ffd23f',.5,14,.3);fxRing(bx,by,180,'#fff',.35,8,.3);fxGlow(bx,by,280,'#ff9d2e',.35);
  fxBurst(bx,by,'#ffd23f',40,100,680,.6,5,500,Math.PI,6.28);fxBurst(bx,by,'#e0402f',24,80,480,.5,5,400,Math.PI,6.28);
  hitBox(own,bx-270,by-230,540,260,q=>hit(q,{b:20,k0:540,ks:10,ang:.95,dir:Math.sign(q.x-bx)||1,sm:true,fx:'blast',pw:.9}));}
 if(f.hide&&!k.back){own.x=k.x;own.y=k.y+R-own.h;own.vx=0;own.vy=0;own.inv=Math.max(own.inv,.3);own.atk=-1;own.sp='';}
 if(t>=5.3&&!k.back){k.back=true;f.hide=false;own.x=k.x;own.y=k.y+R-own.h;own.vx=0;own.vy=0;own.inv=Math.max(own.inv,1.2);fxRing(k.x,k.y,70,'#ffd23f',.4,8);fxBurst(k.x,k.y,'#fff',18,80,360,.5,4);}
}
function drawKomaFinal(f,t){
 const k=f.k;if(!k||!f.hide||k.back)return;
 const R=KOMA_R,sc=t<.5?.3+.7*Math.min(1,(t-.25)/.25):(t>5.2?Math.max(0,(5.3-t)/.1):1),S=R*1.06*sc,bx=k.x,by=k.y+R;
 const fl=floorBelow(k.x,by-6);
 if(fl){const h=Math.max(0,fl.y-by);ctx.save();ctx.globalAlpha=.32*Math.max(.3,1-h/600);ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(k.x,fl.y,R*sc*(1.1-Math.min(.5,h/700)),7,0,0,6.28);ctx.fill();ctx.restore();}
 const bk=by+(k.gr?0:0);
 drawKoma3D(bx,bk,S,k.spin-.5,k.lean,.22);
 drawKoma3D(bx,bk,S,k.spin-.25,k.lean,.35);
 drawKoma3D(bx,bk,S,k.spin,k.lean,1);
 ctx.save();ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=3;ctx.lineCap='round';ctx.setLineDash([26,40]);ctx.lineDashOffset=-t*420;
 ctx.beginPath();ctx.ellipse(bx+Math.sin(k.lean)*S*.9,bk-S*.9,S*1.45,S*.4,k.lean,0,6.28);ctx.stroke();ctx.restore();
}

function updFinals(dt){
 const m=plats[0];
 for(const f of finals){const own=f.own,pre=f.t;f.t+=dt;const at=x=>pre<x&&f.t>=x,t=f.t;
  const hit=(o,opt)=>hurt(own,o,Object.assign({nm:true,sm:true},opt));
  if(f.id>=16){finalNew(f,dt,t,at,hit,m);}
   else if(f.id>=8&&f.id!==10){finalEv(f,dt,t,hit,m);}
  else if(f.id===0){const T=[.8,1.7,2.7];
   for(let i=0;i<3;i++){const s=T[i]-.75;if(at(s+.001)){const o=pickFoe(f,i);f.list[i]={x:o?o.x:m.x+m.w/2,y:o?Math.min(m.y,o.y+o.h):m.y,at:T[i],big:i===2};}
    const h=f.list[i];if(h&&at(h.at)){const w=h.big?380:260;shake=Math.max(shake,h.big?.5:.3);flash=Math.max(flash,h.big?.25:.1);
     fxRing(h.x,h.y,w*.8,'#ffd23f',.5,12,.25);fxBurst(h.x,h.y,'#a89570',30,150,600,.7,6,900,Math.PI,6.28);fxGlow(h.x,h.y,w*.6,'#fff',.3);
     hitBox(own,h.x-w/2,h.y-200,w,240,o=>hit(o,{b:h.big?26:13,k0:h.big?560:300,ks:h.big?10:4,ang:h.big?1.1:1.3,fx:'rock',pw:h.big?1:.4}));hitBlocks(h.x-w/2,h.y-200,w,240);}}}
  else if(f.id===1){
   for(const[i,s,dir]of[[0,.2,own.face],[1,1.6,-own.face]]){if(at(s))f.list[i]={x:dir>0?m.x-380:m.x+m.w+380,y:m.y,f:dir,hit:{}};
    const w=f.list[i];if(!w)continue;w.x+=w.f*(m.w+760)/1.9*dt;
    if(Math.random()<.8)fxBurst(w.x+w.f*40,w.y-170-Math.random()*40,'#e8fbff',3,50,220,.5,5,600);
    hitBox(own,w.x-60,w.y-210,120,260,o=>{if(w.hit[o.i])return;w.hit[o.i]=1;hit(o,{b:19,k0:430,ks:8,ang:.6,dir:w.f,fx:'blast'});});}}
  else if(f.id===2){
   [.2,1.3,2.4].forEach((s,r)=>{if(at(s))for(const o of foes(own))f.list.push({x:o.x,y:o.x>m.x&&o.x<m.x+m.w?m.y:o.y+o.h+60,at:s+.6,r,hit:{}});});
   for(const k of f.list){if(at(k.at)){shake=Math.max(shake,.25);fxBurst(k.x,k.y,'#63c04a',22,80,420,.8,5,500,Math.PI,6.28);}
    if(t>=k.at&&t<k.at+.3)hitBox(own,k.x-42,k.y-330*Math.min(1,(t-k.at)/.12),84,340,o=>{if(k.hit[o.i])return;k.hit[o.i]=1;hit(o,{b:k.r===2?18:9,k0:k.r===2?520:260,ks:k.r===2?9:3,ang:1.4,fx:'rock'});});}}
  else if(f.id===3){
   for(let i=0;i<5;i++){const s=.1+i*.62;if(at(s)){const o=pickFoe(f,i),dir=i%2?-1:1;f.list.push({x:dir>0?cam.x-900:cam.x+900,y:o?o.y+o.h:m.y,f:dir,at:s+.55,hit:{},go:false});}}
   for(const k of f.list){if(t<k.at)continue;if(!k.go){k.go=true;k.x=k.f>0?cam.x-820:cam.x+820;k.px=k.x;shake=Math.max(shake,.2);}
    k.x+=k.f*1500*dt;if(Math.random()<.9)fxBurst(k.x,k.y,'#ffd23f',2,60,300,.3,3,700,Math.PI,6.28);
    hitBox(own,k.x-110,k.y-58,220,62,o=>{if(k.hit[o.i])return;k.hit[o.i]=1;hit(o,{b:12,k0:420,ks:7,ang:.75,dir:k.f,fx:'rock'});});}}
  else if(f.id===4){
   if(t<2.5){for(const o of foes(own)){const dx=f.x-o.x,dy=f.y-(o.y+24),d=Math.hypot(dx,dy);
      if(d<340&&o.inv<=0){o.x+=dx*Math.min(1,2.4*dt);o.y+=dy*Math.min(1,2.4*dt);o.vx*=.9;o.vy=Math.min(o.vy,0)*.9;o.ledge=null;o.cling=0;o.ground=false;}}
    f.tick-=dt;if(t>.4&&f.tick<=0){f.tick=.25;for(const o of foes(own))if(o.inv<=0&&Math.hypot(f.x-o.x,f.y-o.y-24)<220){o.dmg+=2.4;o.lh=own;o.lht=6;o.hs=.3;o.hamp=4;o.stun=Math.max(o.stun,.3);fxBurst(o.x,o.y+24,'#d9a6ff',6,60,220,.3,3);}}}
   if(at(2.6)){shake=.6;flash=.3;slow=Math.max(slow,.25);fxRing(f.x,f.y,360,'#fff',.5,16);fxRing(f.x,f.y,280,'#b46bff',.7,20);fxGlow(f.x,f.y,300,'#d9a6ff',.5);fxBurst(f.x,f.y,'#6dffb0',50,150,700,.8,6);
    hitBox(own,f.x-230,f.y-230,460,460,o=>hit(o,{b:20,k0:540,ks:9,ang:.85,fx:'blast'}));hitBlocks(f.x-230,f.y-230,460,460);}}
  else if(f.id===5||f.id===10){
   while(f.n<(f.id===10?12:18)&&t>=.1+f.n*.15){const o=pickFoe(f,f.n),aim=o&&f.n%3!==2;f.list.push({x:aim?o.x+(Math.random()-.5)*90:m.x+Math.random()*m.w,y:cam.y-460,vy:420,vx:0});f.n++;}
   for(const k of f.list){if(k.done)continue;k.vy+=700*dt;k.y+=k.vy*dt;
    let h=foes(own).some(o=>o.inv<=0&&Math.abs(o.x-k.x)<o.w/2+14&&k.y+14>o.y&&k.y-14<o.y+o.h);
    if(floors().some(s=>k.x>s.x&&k.x<s.x+s.w&&k.y+14>=s.y&&k.y+14-k.vy*dt<=s.y+3))h=true;
    if(h){k.done=true;const R2=f.id===10?92:68;boomAt(own,k.x,k.y,R2,{nm:true,b:f.id===10?13:9,k0:f.id===10?400:310,ks:f.id===10?8:6,ang:1.05});hitBlocks(k.x-R2,k.y-R2,R2*2,R2*2);}else if(k.y>BZ.y1)k.done=true;}}
  else if(f.id===6){
   if(Math.random()<.95)for(let i=0;i<5;i++)parts.push({x:cam.x+(Math.random()-.3)*1500,y:cam.y-380+Math.random()*760,vx:-own.face*-520,vy:90,t:.6,l:.6,col:'#e8fcff',s:2+Math.random()*3,g:0});
   f.tick-=dt;if(t<2&&f.tick<=0){f.tick=.4;for(const o of foes(own))if(o.inv<=0){if(o.shOn){o.sh-=.08;continue;}o.dmg+=2;o.lh=own;o.lht=6;o.hs=.3;o.hamp=3;o.vx*=.5;}}
   if(at(1.9))for(const o of foes(own))if(o.inv<=0&&!o.shOn){o.frzCd=0;freeze(o,1.05);o.ledge=null;o.cling=0;f.list.push(o);}
   if(t>=1.9&&t<2.8)for(const o of f.list){o.vx=0;o.vy=0;}
   if(at(2.8)){flash=.3;shake=.5;for(const o of f.list)if(!o.out&&o.ko<=0&&o.frz>0){o.frz=0;o.inv=0;fxBurst(o.x,o.y+24,'#bff4ff',26,150,560,.7,6,700);hit(o,{b:18,k0:500,ks:9,ang:1.0,dir:Math.sign(o.x-(m.x+m.w/2))||own.face,fx:'blast'});}}}
  else{
   while(f.n<8&&t>=.15+f.n*.33){const o=pickFoe(f,f.n);f.list.push({x:o?o.x+(Math.random()-.5)*60:m.x+Math.random()*m.w,y:cam.y-480,vy:260,hit:{},r:f.n===7?70:44});f.n++;}
   for(const k of f.list){if(k.done)continue;k.vy+=900*dt;k.y+=k.vy*dt;
    hitBox(own,k.x-k.r,k.y-k.r,k.r*2,k.r*2,o=>{if(k.hit[o.i])return;k.hit[o.i]=1;hit(o,{b:k.r>50?22:11,k0:k.r>50?520:320,ks:k.r>50?9:5,ang:.95,dir:Math.sign(o.x-k.x)||1,fx:'blast'});});
    if(k.x>m.x&&k.x<m.x+m.w&&k.y+k.r>=m.y&&k.y+k.r-k.vy*dt<=m.y+4){k.done=true;shake=Math.max(shake,.25);fxBurst(k.x,m.y,'#ff9d2e',24,100,460,.7,6,800,Math.PI,6.28);fxRing(k.x,m.y,k.r*2.2,'#ffd23f',.4,8,.3);}
    else if(k.y>BZ.y1)k.done=true;}}
 }
 finals=finals.filter(f=>f.t<FINAL_LEN[f.id]);
}
function drawFinals(){
 for(const f of finals){const t=f.t;ctx.save();
  if(f.id>=16)drawFinalNew(f,t);
   else if(f.id>=8&&f.id!==10)for(const e of f.ev)drawEv(e,t);
  else if(f.id===0)for(const h of f.list){if(!h)continue;const d=t-h.at;if(d<0){const bl=.3+.2*Math.sin(t*30),w=h.big?380:260;ctx.fillStyle='rgba(255,210,63,'+bl+')';ctx.fillRect(h.x-w/2,h.y-5,w,8);}
    if(d>-.22&&d<.3){const s=h.big?1.5:1,y=h.y-(d<0?(-d/.22)*520:0);ctx.globalAlpha=d>.15?(.3-d)/.15:1;
     box(h.x-13*s,y-250*s,26*s,150*s,'#8a5a32');box(h.x-110*s,y-110*s,220*s,110*s,'#8d98a3');box(h.x-110*s,y-110*s,220*s,22*s,'#c9d0d8');box(h.x-88*s,y-110*s,18*s,110*s,'#ff5a5f');box(h.x+70*s,y-110*s,18*s,110*s,'#ff5a5f');ctx.globalAlpha=1;}}
  else if(f.id===1)for(const w of f.list){if(!w)continue;ctx.globalAlpha=.85;
    for(let i=0;i<7;i++){const x=w.x-w.f*i*36,h=210-i*24+Math.sin(t*20+i)*10;ctx.fillStyle=i%2?'#2f8fd8':'#4db8ff';ctx.fillRect(x-20,w.y+50-h-50,40,h+50);ctx.fillStyle='#f0fcff';ctx.fillRect(x-20,w.y-h,40,16);}
    ctx.fillRect(w.x+w.f*18-16,w.y-200,32,22);}
  else if(f.id===2)for(const k of f.list){const d=t-k.at;if(d<0){ctx.fillStyle='rgba(95,217,122,'+(.3+.25*Math.sin(t*30))+')';ctx.fillRect(k.x-42,k.y-6,84,10);}
    else if(d<.8){const h=300*Math.min(1,d/.12);ctx.globalAlpha=d>.55?(.8-d)/.25:1;box(k.x-22,k.y-h,44,h,'#8a5a32');ctx.fillStyle='#6b4222';ctx.fillRect(k.x-10,k.y-h,6,h);
     box(k.x-60,k.y-h-30,120,44,'#3f9a55');box(k.x-40,k.y-h-64,80,34,'#5fd97a');box(k.x-20,k.y-h-88,40,24,'#7fe896');ctx.globalAlpha=1;}}
  else if(f.id===3)for(const k of f.list){if(!k.go){ctx.fillStyle='rgba(255,210,63,'+(.22+.18*Math.sin(t*30))+')';ctx.fillRect(cam.x-1200,k.y-44,2400,40);
      ctx.fillStyle='#fff';ctx.font='900 30px system-ui';ctx.textAlign='center';ctx.fillText(k.f>0?'▶▶▶':'◀◀◀',cam.x,k.y-13);}
    else for(let i=-1;i<=1;i++){const x=k.x+i*72;drawCart(x,k.y);box(x-17,k.y-42,34,20,i===k.f?'#ff9d2e':'#a89570');}}
  else if(f.id===4&&t<2.65){const r=220*Math.min(1,t*2.5);ctx.translate(f.x,f.y);ctx.lineWidth=5;
    for(const[k,sp,col,n]of[[1,1.2,'#b46bff',4],[.72,-2,'#6dffb0',3],[.4,3,'#fff2b0',4]]){ctx.save();ctx.rotate(t*sp);ctx.strokeStyle=col;ctx.beginPath();ctx.arc(0,0,r*k,0,6.28);ctx.stroke();
     ctx.beginPath();for(let i=0;i<=n;i++){const a=i*6.283/n;ctx.lineTo(Math.cos(a)*r*k,Math.sin(a)*r*k);}ctx.stroke();ctx.restore();}
    ctx.fillStyle='rgba(180,107,255,.16)';ctx.beginPath();ctx.arc(0,0,r,0,6.28);ctx.fill();}
  else if(f.id===5||f.id===10)for(const k of f.list){if(k.done)continue;if(f.id===10){ctx.fillStyle='#22252e';ctx.beginPath();ctx.arc(k.x,k.y,18,0,6.28);ctx.fill();ctx.strokeStyle='#8a90a8';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#8a90a8';ctx.beginPath();ctx.arc(k.x-6,k.y-6,4,0,6.28);ctx.fill();continue;}box(k.x-13,k.y-14,26,28,'#b5651d');box(k.x-15,k.y-3,30,6,'#44474f');box(k.x-4,k.y-26,8,9,'#ffd23f','#ff5a5f');}
  else if(f.id===6){ctx.fillStyle='rgba(190,240,255,'+(.22*Math.min(1,t*3,(3.4-t)*2))+')';ctx.fillRect(cam.x-2000,cam.y-1200,4000,2400);}
  else if(f.id===7)for(const k of f.list){if(k.done)continue;const r=k.r;box(k.x-r,k.y-r*.82,r*2,r*1.64,'#e8801c');ctx.fillStyle='#ffa43a';ctx.fillRect(k.x-r*.6,k.y-r*.8,r*.36,r*1.6);ctx.fillRect(k.x+r*.24,k.y-r*.8,r*.36,r*1.6);box(k.x-r*.14,k.y-r*1.14,r*.28,r*.34,'#4f8f3a');}
  ctx.restore();}
}
/* 発動カットイン */
function drawCut(){
 if(!cut)return;const p=cut.own,t=cut.t,u=Math.min(W/960,H/540),e=1-Math.pow(1-Math.min(1,t/.3),3);
 ctx.save();ctx.fillStyle='rgba(5,5,20,'+(.7*Math.min(1,t*8))+')';ctx.fillRect(0,0,W,H);
 ctx.translate(W/2,H/2);ctx.scale(u,u);const L=W/u;
 ctx.fillStyle=p.ch.col;ctx.fillRect(-L/2,-110,L*e,220);ctx.fillStyle='rgba(255,255,255,.5)';
 for(let i=0;i<14;i++){const x=((i*197-t*1900)%1600+1600)%1600-800;ctx.fillRect(x,-100+(i*47)%200,140,4);}
 ctx.save();ctx.beginPath();ctx.rect(-L/2,-250,L,360);ctx.clip();showChar(p.ch.id,-560+300*e,150,4.6,1,.55);ctx.restore();
 ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle='#111';
 const tx=(s,y,sz,col)=>{ctx.font='italic 900 '+sz+'px system-ui';ctx.lineWidth=sz*.18;ctx.strokeText(s,150+(1-e)*500,y,540);ctx.fillStyle=col;ctx.fillText(s,150+(1-e)*500,y,540);};
 tx('P'+(p.i+1)+' '+(p.nick||p.name)+' の切り札',-34,28,'#fff');tx(FINAL_INFO[p.ch.id].n,46,66,'#ffd23f');
 ctx.restore();
}
function gameSet(){
 const u=Math.min(W/960,H/540),t=overT,fo=Math.max(0,Math.min(1,(OVS-t)/.35)),ki=Math.min(1,t*5);
 ctx.save();
 const bh=ki*Math.min(78*u,H*.14)*fo;ctx.fillStyle='#000';ctx.fillRect(0,0,W,bh);ctx.fillRect(0,H-bh,W,bh);
 ctx.fillStyle='rgba(10,15,40,'+(.7*ki*fo)+')';ctx.fillRect(0,H/2-85*u-90*u*ki,W,180*u*ki);
 ctx.fillStyle='#fff';ctx.globalAlpha=.45*fo*Math.min(1,t*6);
 for(let i=0;i<10;i++){const yy=H/2-85*u+(hash(i+1)-.5)*170*u,len=(200+hash(i+5)*400)*u,xx=((t*1800*u*(.6+hash(i+9)))+hash(i)*W)%(W+len)-len;ctx.fillRect(xx,yy,len,2*u);}
 ctx.restore();
 ctx.save();ctx.translate(W/2,H/2-85*u);
 const e=Math.min(1,t/.3),s=(1+(1-e)*(1-e)*3)*(1+Math.sin(Math.min(1,t/.6)*Math.PI)*.07)*(1+(1-fo)*.25);
 ctx.rotate(-.05);ctx.scale(s*u,s*u);ctx.globalAlpha=Math.min(1,t*8)*fo;
 const ttl=endWhy==='time'?'TIME UP!':'GAME SET!';
 ctx.font='italic 900 110px system-ui';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=18;ctx.strokeStyle='#111';ctx.strokeText(ttl,0,38);
 const g=ctx.createLinearGradient(0,-50,0,50);g.addColorStop(0,'#fff6b0');g.addColorStop(.5,'#ffd23f');g.addColorStop(1,'#ff9d1f');
 ctx.fillStyle=g;ctx.shadowColor='#ffd23f';ctx.shadowBlur=24;ctx.fillText(ttl,0,38);ctx.shadowBlur=0;
 ctx.restore();
 if(t<.15){ctx.fillStyle='rgba(255,255,255,'+(.6*(1-t/.15))+')';ctx.fillRect(0,0,W,H);}
}
/* 勝利ポーズ画面(ゲームセット演出のあと、リザルトの前) */
function winScene(){
 const R=RES;if(!R)return;
 const u=Math.min(W/960,H/540),tt=Math.max(0,overT-OVS),a=Math.min(1,tt/.4),w0=R.dr?null:R.gs[0],wc=w0?(teamOn?TEAMS[w0.t].c:w0.ps[0].col):'#fff',now=performance.now();
 ctx.save();ctx.fillStyle='rgba(8,12,34,'+(.84*a)+')';ctx.fillRect(0,0,W,H);
 ctx.translate(W/2,H/2);ctx.rotate(tt*.2);ctx.globalAlpha=.16*a;ctx.fillStyle=wc;const L=Math.max(W,H);
 for(let i=0;i<16;i++){ctx.rotate(Math.PI*2/16);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(L,-L*.07);ctx.lineTo(L,L*.07);ctx.closePath();ctx.fill();}
 ctx.restore();
 ctx.save();
 for(let i=0;i<80;i++){const x=hash(i*7+1)*W+Math.sin(tt*2+i)*30*u,y=((tt*(110+hash(i*3+2)*190)*u+hash(i*5+3)*(H+60))%(H+60))-30;
  ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);ctx.rotate(tt*4+i);ctx.fillStyle=['#ffd23f','#ff5a5f','#4db8ff','#5fd97a','#fff'][i%5];ctx.fillRect(-4*u,-2*u,8*u,4*u);ctx.restore();}
 ctx.restore();
 const sl=Math.min(1,tt/.45),ex=1-Math.pow(1-sl,3);
 ctx.save();ctx.translate(W/2-(1-ex)*W*.6,H/2-135*u);ctx.rotate(-.05);ctx.scale(u,u);
 const txt=R.dr?'DRAW':(teamOn?TEAMS[w0.t].n+'チーム WIN!':'WIN!');
 ctx.font='italic 900 96px system-ui';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=16;ctx.strokeStyle='#111';ctx.strokeText(txt,0,0);ctx.fillStyle=wc;ctx.shadowColor=wc;ctx.shadowBlur=20;ctx.fillText(txt,0,0);
 ctx.restore();
 if(w0){const ps=teamOn?w0.ps.slice(0,4):[w0.ps[0]],n=ps.length,sp=200*u,sch=(n>1?2.4:3.2)*u;
  ps.forEach((p,i)=>{const cx=W/2+(i-(n-1)/2)*sp,pop=Math.min(1,Math.max(0,(tt-.3-i*.1)*3)),bob=Math.abs(Math.sin(now/260+i))*18*u;
   if(pop<=0)return;
   ctx.save();ctx.globalAlpha=pop;ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,H/2+154*u,(n>1?36:48)*u,9*u,0,0,6.283);ctx.fill();
   showChar(p.ch.id,cx,H/2+150*u-bob,sch,1,Math.sin(now/600+i)*.8);
   ctx.textAlign='center';ctx.font='bold '+Math.round(26*u)+'px system-ui';T2('P'+(p.i+1)+' '+(p.nick||p.name),cx,H/2+196*u,'#fff',5,190*u);
   ctx.restore();});}
 ctx.save();ctx.globalAlpha=.7*a;ctx.textAlign='center';ctx.font='bold '+Math.round(14*u)+'px system-ui';T2('タップ / Enter でスキップ',W/2,H-24*u,'#fff',3);ctx.restore();
}
let AC=null;const snd={};
function audioInit(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();}
function decodeSnd(n,buf){audioInit();if(!AC)return;try{AC.decodeAudioData(buf,b=>{snd[n]=b;},()=>{});}catch(e){}}
function playSnd(n,vol,rate){const b=snd[n];if(!b||!AC)return;try{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.value=vol==null?1:vol;s.connect(g);g.connect(AC.destination);s.start();}catch(e){}}
function playHit(sm){const L=['hit1','hit2','hit3'].filter(k=>snd[k]);if(!L.length)return;let k;
 if(sm)k=snd.hit3?'hit3':L[L.length-1];
 else{const lo=L.filter(x=>x!=='hit3'),P=lo.length?lo:L;k=P[Math.floor(Math.random()*P.length)];}
 playSnd(k,sm?1:.85,.96+Math.random()*.08);}
function b64buf(u){const bin=atob(u.split(',')[1]),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return a.buffer;}
function loadSndFile(f){const m=/^(hit[123]|kill)\.(ogg|wav|mp3|m4a)$/i.exec(f.name);if(!m)return false;const n=m[1].toLowerCase(),fr=new FileReader();
 fr.onload=()=>{const u=fr.result;try{localStorage.setItem('smashSnd_'+n,u);}catch(e){}decodeSnd(n,b64buf(u));};fr.readAsDataURL(f);return true;}
function handleFiles(fs,fb){for(const f of fs){if(loadSndFile(f))continue;if(/\.glb$/i.test(f.name))loadGlbFile(f,fb);}}
let BASE=null;try{BASE=new URL('./',location.href).href;}catch(e){}/* このhtmlと同じフォルダ基準の相対パス */
const LOADED={glb:[],snd:[]};
async function getAsset(names,ok){if(!BASE)return null;for(const n of names){try{const r=await fetch(new URL(n,BASE));if(!r.ok)continue;const b=await r.arrayBuffer();if(ok(b))return b;}catch(e){}}return null;}
(()=>{for(const n of['hit1','hit2','hit3','kill']){try{const u=localStorage.getItem('smashSnd_'+n);if(u)decodeSnd(n,b64buf(u));}catch(e){}}
 (async()=>{for(const n of['hit1','hit2','hit3','kill']){
  const ex=n==='kill'?['wav','ogg','mp3']:['ogg','wav','mp3'],c=[];for(const e of ex)c.push(n+'.'+e,'sounds/'+n+'.'+e);
  const b=await getAsset(c,b=>b.byteLength>100&&new Uint8Array(b)[0]!==60);
  if(b){decodeSnd(n,b);LOADED.snd.push(n);}}})();})();
const SFXV={jump: 2, land: 1, swing: 3, slash: 2, roll: 2, guard: 2, charge: 1, final: 1, shot: 2, rise: 1, boom: 2, burst: 1, magic: 1, item: 2, block: 2, count: 1, go: 1, set: 1, win: 1, pause: 1, ui_move: 2, ui_ok: 2, ui_go: 1, ui_back: 1, vs: 1},SFXN={},SFXT={};/* 効果音: 名前 -> バリエーション数 / 読めた音 / 連打制限 */
(()=>{const ok=b=>b.byteLength>100&&new Uint8Array(b)[0]!==60;for(const n in SFXV)for(let i=1;i<=SFXV[n];i++)getAsset(['sounds/'+n+i+'.wav','sounds/'+n+i+'.ogg'],ok).then(b=>{if(b){decodeSnd(n+i,b);(SFXN[n]=SFXN[n]||[]).push(n+i);}});})();
function sfx(n,v,r,fb){const l=SFXN[n],t=performance.now();if(l&&l.length){if(t-(SFXT[n]||0)<45)return;SFXT[n]=t;playSnd(l[Math.floor(Math.random()*l.length)],v,r);}else if(fb)playSnd(fb,v,r);}
function glbId(f,fb){const n=f.name.replace(/\.[^.]+$/,'').toUpperCase().trim(),i=CHARS.findIndex(c=>c.name===n);return i>=0?i:fb;}
function loadGlbFile(f,fb){const id=glbId(f,fb);if(id<0)return;const fr=new FileReader();fr.onload=()=>loadModel(id,fr.result);fr.readAsArrayBuffer(f);}
const multiIn=document.createElement('input');multiIn.type='file';multiIn.accept='.glb,.ogg,.wav,.mp3';multiIn.multiple=true;
multiIn.onchange=()=>{audioInit();handleFiles(multiIn.files,-1);multiIn.value='';};
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();audioInit();handleFiles(e.dataTransfer.files,state==='setup'&&cur>0?slotChar[cur-1]:-1);});
CHARS.forEach(async c=>{const l=c.name.toLowerCase();
 const b=await getAsset([l+'.glb','models/'+l+'.glb',c.name+'.glb','models/'+c.name+'.glb'],b=>b.byteLength>4&&new DataView(b).getUint32(0,true)===0x46546C67);
 if(b){loadModel(c.id,b);LOADED.glb.push(c.name);}});
function drawImg(img,cx,by,face,flash){let h=64,w=img.naturalWidth/img.naturalHeight*h;if(w>90){h=h*90/w;w=90;}ctx.save();if(flash)ctx.globalAlpha*=.6;ctx.translate(cx,by);ctx.scale(face,1);ctx.drawImage(img,-w/2,-h,w,h);ctx.restore();}
function setupInput(){
 if(cur<1)cur=1;if(cur>nPl)cur=nPl;
 const up=pressed.ArrowUp||pressed.KeyW,dn=pressed.ArrowDown||pressed.KeyS,lf=pressed.ArrowLeft||pressed.KeyA,rt=pressed.ArrowRight||pressed.KeyD,ci=cur-1,n=CHARS.length;
 if(lf)slotChar[ci]=(slotChar[ci]+n-1)%n;
 if(rt)slotChar[ci]=(slotChar[ci]+1)%n;
 if(up)slotChar[ci]=(slotChar[ci]+n-7)%n;
 if(dn)slotChar[ci]=(slotChar[ci]+7)%n;
 const am=charModel[slotChar[ci]];
 if(am){if(pressed.KeyZ)am.yawOff-=Math.PI/2;if(pressed.KeyX)am.yawOff+=Math.PI/2;if(pressed.KeyQ)am.scl=Math.max(.5,am.scl-.1);if(pressed.KeyE)am.scl=Math.min(1.3,am.scl+.1);}
 if(pressed.KeyC&&cur<=8&&!prac)cpuF[ci]=!cpuF[ci];
 if(pressed.KeyV)hatTog(ci);
 if(pressed.KeyR){delete charImg[slotChar[ci]];delete charModel[slotChar[ci]];saveImgs();}
 if(pressed.Enter){if(cur<nPl)cur++;else startGame();}
 if(pressed.Escape){if(cur>1)cur--;else state=prac?'title':'select';}
}
let rIdx=0,reScroll=0,reEns=true,reMax=0,rdrag=null,rdragMoved=false;
const RI={src:'',x:0,y:0,w:0,h:0,t:0,bad:{}};
const riEl=document.createElement('img');riEl.style.cssText='position:fixed;display:none;z-index:4;object-fit:contain;border-radius:8px;pointer-events:none;background:rgba(0,0,0,.35)';riEl.onerror=()=>{RI.bad[riEl.dataset.s]=1;riEl.style.display='none';};document.body.appendChild(riEl);
function goChars(){state='setup';cur=1;}
function applyRule(i){ruleSel=i;Object.assign(RULE,ruleNorm(ruleList[i].r));saveRule();saveRuleList();setLite();applyPerf();}
function ruleChoose(){applyRule(ruleSel);state='select';}
function ruleEdit(){Object.assign(RULE,ruleNorm(ruleList[ruleSel].r));rIdx=0;reScroll=0;reEns=true;state='ruleedit';}
function ruleNew(){if(ruleList.length>=18)return;let n=1;while(ruleList.some(x=>x.name==='新規ルール'+n))n++;ruleList.push({name:'新規ルール'+n,r:ruleNorm({})});ruleSel=ruleList.length-1;saveRuleList();ruleEdit();}
function ruleDup(){if(ruleList.length>=18)return;const o=ruleList[ruleSel];ruleList.splice(ruleSel+1,0,{name:(o.name+'2').slice(0,14),r:ruleNorm(o.r)});ruleSel++;saveRuleList();}
function ruleDel(){if(ruleList.length<=1)return;let ok=true;try{ok=confirm('「'+ruleList[ruleSel].name+'」を削除しますか?');}catch(e){}if(!ok)return;ruleList.splice(ruleSel,1);ruleSel=Math.min(ruleSel,ruleList.length-1);saveRuleList();}
function ruleRename(){let v;try{v=prompt('ルール名(14文字まで)',ruleList[ruleSel].name);}catch(e){return;}if(v===null)return;v=v.trim().slice(0,14);if(v){ruleList[ruleSel].name=v;saveRuleList();}}
function ruleListInput(){
 const n=ruleList.length;
 if(pressed.ArrowLeft||pressed.KeyA)ruleSel=(ruleSel+n-1)%n;
 if(pressed.ArrowRight||pressed.KeyD)ruleSel=(ruleSel+1)%n;
 if((pressed.ArrowUp||pressed.KeyW)&&ruleSel-3>=0)ruleSel-=3;
 if((pressed.ArrowDown||pressed.KeyS)&&ruleSel+3<n)ruleSel+=3;
 if(pressed.Enter)ruleChoose();
 else if(pressed.Escape)state='title';
 else if(pressed.KeyN)ruleNew();
 else if(pressed.KeyE)ruleEdit();
 else if(pressed.Delete)ruleDel();
}
/* ルール説明テーブル: t=見出し / d=説明文(\nで改行) / img=GIF・画像のパス or URL(空なら枠だけ表示)
   例) size:{...,img:'gif/size.gif'}  ※画像はこのHTMLからの相対パス、またはhttps://のURL */
const RULE_INFO={
 mode:{t:'ルール(モード)',d:'勝敗の決め方です。\n・ストック制: 全員に同じ残機があり、先に使い切った人から脱落。最後まで残った人の勝ち\n・タイム制: 制限時間内に(撃墜数)-(撃墜された数+自滅数)が最も高い人の勝ち\n・体力制: 全員に同じ体力があり、そのぶんダメージを受けるとミス。被ダメでふっとびは強くならないが、場外でもミスになる',img:'gif/mode.gif'},
 stocks:{t:'ストック数',d:'ストック制・体力制でのミスできる回数(残機)です。使い切ると脱落します。\nタイム制では最大の次の「∞」で、残機なし(何度でも復活)になります。',img:'gif/stocks.gif'},
 time:{t:'制限時間',d:'タイム制の試合時間です。時間切れの時点でスコアが最も高い人が勝ちになります。',img:'gif/time.gif'},
 hp:{t:'体力',d:'体力制の最大体力です。受けたダメージ分だけ減り、0になるとミスになります。\n体力制では被ダメージによってふっとびが強くならず、画面外(デスライン)に出てもミスになります。',img:'gif/hp.gif'},
 size:{t:'ステージ大きさ',d:'ステージ全体の大きさです。大きいほど足場が広がりますが、描画は重くなります。',img:'gif/size.gif'},
 bz:{t:'デスラインの大きさ',d:'画面外に出るとミスになる境界(デスライン)の大きさです。\n狭いほど早く場外でミスになり、広いほど粘れます。ステージ大きさとは別に倍率がかかります。',img:'gif/bz.gif'},
 fin:{t:'切り札ゲージ',d:'切り札ゲージのたまる速さです。「なし」にするとゲージも切り札も使えなくなります。',img:'gif/fin.gif'},
 blk:{t:'ブロック数',d:'1人が出せるブロックの数です。0にするとブロックを使えません。',img:'gif/blk.gif'},
 kbm:{t:'ふっとび率',d:'ファイターがふっとぶ勢いにかかる倍率です(0.5倍〜2倍、標準は1倍)。\n大きいほど撃墜されやすくなります。',img:'gif/kbm.gif'},
 hd:{t:'開始ダメージ(ハンデ)',d:'試合開始時に最初から受けているダメージです。ハンデ用の設定です。\n体力制では最初から減っている体力として扱われ、最大体力の半分までに制限されます。',img:'gif/hd.gif'},
 ser:{t:'連戦(勝ち数勝負)',d:'連続して試合を行い、先に規定の勝ち数に届いた人が勝者になります。「1試合」なら単発の勝負です。',img:'gif/ser.gif'},
 smt:{t:'連戦のステージ',d:'連戦中のステージの選び方です。\n・同じ: 最初に選んだステージで続ける\n・ランダム: 試合ごとにランダム\n・順番: ステージ一覧の順に進む',img:'gif/smt.gif'},
 items:{t:'アイテム',d:'アイテムを出現させるかどうかです。「選択」ボタンで、出現させるアイテムを個別に選べます。',img:'gif/items.gif'},
 gim:{t:'ステージギミック',d:'ステージの仕掛け(地形の変化や登場するキャラクターなど)を有効にするかどうかです。OFFにすると仕掛けが発生しません。',img:'gif/gim.gif'},
 lite:{t:'軽量化',d:'描画を軽くする設定です。\n・自動: 状況に応じて調整\n・軽 / 最軽: 常に軽量表示にする',img:'gif/lite.gif'}
};
function ruleRows(){const tm=RULE.mode===1,hp=RULE.mode===2;return[
 {l:'モード',v:['残機制','タイム制','体力制'][RULE.mode],k:'mode'},
 {l:'残機',v:(tm&&RULE.inf)?'∞ 無限':RULE.stocks+' 機',k:'stocks',o1:!RULE.inf&&RULE.stocks<=1,o2:tm?RULE.inf:RULE.stocks>=10},
 {l:'制限時間',v:tm?TIMES[RULE.time].n:'―',k:'time',o1:!tm||RULE.time<=0,o2:!tm||RULE.time>=TIMES.length-1},
 {l:'最大HP',v:hp?String(HPS[RULE.hp]):'―',k:'hp',o1:!hp||RULE.hp<=0,o2:!hp||RULE.hp>=HPS.length-1},
 {l:'ステージ大きさ',v:SIZES[RULE.size].n+' ×'+SIZES[RULE.size].k,k:'size',o1:RULE.size<=0,o2:RULE.size>=SIZES.length-1},
 {l:'デスラインの大きさ',v:BZS[RULE.bz].n+' ×'+BZS[RULE.bz].k,k:'bz',o1:RULE.bz<=0,o2:RULE.bz>=BZS.length-1},
 {l:'切り札ゲージ',v:FINS[RULE.fin].n,k:'fin',o1:RULE.fin<=0,o2:RULE.fin>=FINS.length-1},
 {l:'ブロック数',v:RULE.blk===0?'なし':RULE.blk+' 個',k:'blk',o1:RULE.blk<=0,o2:RULE.blk>=10},
 {l:'ふっとび率',v:'×'+KBMS[RULE.kbm],k:'kbm',o1:RULE.kbm<=0,o2:RULE.kbm>=KBMS.length-1},
 {l:'開始ダメージ(ハンデ)',v:HDS[RULE.hd]+(hp?'':'%'),k:'hd',o1:RULE.hd<=0,o2:RULE.hd>=HDS.length-1},
 {l:'連戦(勝ち数勝負)',v:SERS[RULE.ser]>1?SERS[RULE.ser]+'試合':'1試合',k:'ser',o1:RULE.ser<=0,o2:RULE.ser>=SERS.length-1},
 {l:'連戦のステージ',v:SERS[RULE.ser]>1?SMT[RULE.smt]:'―',k:'smt',o1:SERS[RULE.ser]<=1||RULE.smt<=0,o2:SERS[RULE.ser]<=1||RULE.smt>=SMT.length-1},
 {l:'アイテム',v:RULE.items?'ON':'OFF',k:'items',tg:1},
 {l:'ステージギミック',v:RULE.gim?'ON':'OFF',k:'gim',tg:1},
 {l:'軽量化',v:['自動','軽','最軽'][RULE.lite],k:'lite',tg:1}];}
function rulesInput(){
 const R=ruleRows(),n=R.length;
 if(pressed.ArrowUp||pressed.KeyW){rIdx=(rIdx+n-1)%n;reEns=true;}
 if(pressed.ArrowDown||pressed.KeyS){rIdx=(rIdx+1)%n;reEns=true;}
 const d=((pressed.ArrowRight||pressed.KeyD)?1:0)-((pressed.ArrowLeft||pressed.KeyA)?1:0);
 if(d){const r=R[rIdx];if(!(d<0?r.o1:r.o2))chgRule(r.k,r.tg?1:d);}
 if(pressed.KeyI)itemMenu=true;
 if(pressed.Enter||pressed.Escape)state='rules';
}
let players,kos=[],state='title',shake=0,parts=[],winner=null,sel=0;const cam={x:480,y:270,z:1};

function mk(i,x,cpu){return{i,nick:slotName[i]||'',urt:0,name:CHARS[slotChar[i]].ja,meter:0,ucd:0,bkcd:0,blk:RULE.blk,blkT:0,sj:0,cling:0,grip:2.2,ledge:null,ledgeCd:0,ledgeInv:false,frz:0,frzCd:0,jx:0,jy:0,ch:CHARS[slotChar[i]],x,y:100,vx:0,vy:0,w:32,h:48,face:i%2?-1:1,dmg:tut?0:(RULE.mode===2?Math.min(HDS[RULE.hd],Math.floor(HPS[RULE.hp]/2)):HDS[RULE.hd]),stocks:(RULE.mode===1&&RULE.inf)?99:RULE.stocks,kc:0,sdc:0,lh:null,lht:0,pst:0,pamp:0,sx:0,sy:0,sr:0,jumps:2,
 ground:false,atk:-1,smash:false,hit:false,stun:0,inv:0,sh:1,shOn:false,col:(teamOn&&!tut)?TEAMS[slotTeam[i]].c:PC[i],keys:i<4?KS[i]:KP[i-4],cpu:i>=8||cpu,team:slotTeam[i],lv:cpuLv[i],dd:0,tk:0,stk:0,outT:0,drop:0,ko:0,spawn:x,out:false,hs:0,hamp:0,bcd:0,scd:0,sp:'',roll:0,rdir:1,upu:false,mn:'',mnt:0,fired:false,xcd:0,nh:0,dvOn:false,dvf:0,tx:0,tfy:0}}
