/* ===== アイテム(100種) ===== */
const ITEMS=[],IFAM={};
(function(){
 const A=(k,col,g,fw,list)=>{IFAM[k]=ITEMS.length;list.forEach(a=>ITEMS.push({id:ITEMS.length,k,col,g:a[2]||g,n:a[0],v:a[1],w:fw/list.length}));};
 A('heal','#ff5a7a','♥',3,[['ばんそうこう',10],['おにぎり',15],['りんご',20],['ハンバーガー',30],['ケーキ',40],['ポーション',50],['大ポーション',70],['エリクサー',100]]);
 A('inv','#ffd23f','★',1.2,[['スター',7],['ミニスター',3],['ゴールドスター',12],['一瞬の盾',1.5],['守りの羽',5]]);
 A('pow','#ff8a2e','力',1.5,[['力こぶ',[1.3,12]],['ダンベル',[1.5,12]],['剛腕',[1.8,10]],['狂戦士',[2.2,6]],['小さな力',[1.2,20]],['炎の拳',[1.6,10]]]);
 A('kb','#ffb347','飛',1.2,[['ホームラン棒',[1.3,15]],['大砲',[1.6,10]],['ハンマー',[2,6]],['爆ぜる拳',[1.45,12]]]);
 A('spd','#4fe0a0','速',1.5,[['ブーツ',[1.25,10]],['ターボ',[1.4,8]],['ロケット',[1.7,5]],['風の靴',[1.3,15]],['光速',[2,3]]]);
 A('jmp','#7fd0ff','跳',1.5,[['バネ',[1.15,15]],['ロケットシューズ',[1.4,10]],['ウサギの足',[1.25,15]],['羽根',[1.3,12]],['天使の翼',[1.5,8]]]);
 A('hvy','#9aa3b8','重',1.2,[['重り',[1.3,15]],['鉄球',[1.6,12]],['岩',[2,10]],['超合金',[2.6,7]],['ダイヤの鎧',[3,5]]]);
 A('bar','#5fe0ff','盾',1.2,[['守護の盾',[1,20]],['鉄壁',[2,20]],['聖なる壁',[3,20]],['金剛',[5,15]]]);
 A('met','#5fe0ff','必',1.5,[['ゲージ小',30],['ゲージ中',60],['ゲージ大',85],['切り札玉',100]]);
 A('up','#7aff7a','UP',.6,[['1UPキノコ',1],['2UPキノコ',2]]);
 A('bomb','#444a66','爆',2,[['ミニボム',{r:90,b:8,f:.8}],['ボム',{r:130,b:14,f:1}],['ビッグボム',{r:190,b:18,f:1.2}],['メガボム',{r:260,b:24,f:1.5}],['時限ボム',{r:170,b:20,f:2.5}],['即爆ボム',{r:130,b:12,f:.3}]]);
 A('frz','#9fe8ff','氷',1,[['霜',{r:140,s:.8}],['氷の結晶',{r:220,s:1.2}],['吹雪',{r:320,s:1.8}],['絶対零度',{r:9999,s:2.5}]]);
 A('shk','#ffe84a','雷',1,[['電撃',{r:200,b:8,n:99}],['稲妻',{n:1,b:10}],['落雷',{n:1,b:18}],['雷雲',{n:99,b:6}]]);
 A('wnd','#c8f5ff','風',1,[['そよ風',{r:200,k:450}],['突風',{r:300,k:650}],['衝撃波',{r:200,k:900}],['台風',{r:9999,k:700}]]);
 A('pul','#b46bff','引',.8,[['磁石',{r:300,k:500}],['引き寄せの鎖',{r:450,k:650}],['ブラックホール',{r:9999,k:800,b:5}]]);
 A('cur','#a040d0','呪',.8,[['呪いの人形',{n:1,d:25}],['毒薬',{n:99,d:15}],['疫病',{n:1,d:30}]]);
 A('wrp','#8f8fff','移',1,[['ワープ',{m:'top'}],['入れ替え',{m:'swap'}],['転送',{m:'rand'}],['瞬間移動',{m:'far'}]]);
 A('lch','#ff7a5c','上',1,[['ジャンプ台',-1100],['スーパーバネ',-1500],['ロケット発射',-2000]]);
 A('slo','#8a7a5a','遅',.9,[['泥沼',{r:250,s:4}],['重力波',{r:9999,s:3}],['眠り粉',{r:200,s:2}]]);
 A('vmp','#c02040','牙',.8,[['吸血牙',[.5,10]],['悪魔の杯',[.8,6]],['聖杯',[.3,20]]]);
 A('cn','#ffd23f','金',.8,[['金貨',1],['ダイヤ',2]]);
 A('mys','#ffffff','?',1,[['ハテナボックス',1],['福袋',3]]);
 A('ajp','#e8f0ff','羽',.8,[['ふわふわ羽',8],['天使の輪',12],['雲の靴',5]]);
 A('reg','#6fe07a','癒',1,[['薬草',[1,15]],['世界樹の葉',[3,10]],['聖水',[5,6]]]);
 A('trp','#7a4a8a','罠',.7,[['とげ玉',{b:8}],['バナナの皮',{b:2,k:600}],['ニセアイテム',{b:6,boom:1}]]);
 A('cmb','#ff3fa0','合',.5,[['ゴールデンスマッシュ',{pow:[1.5,8],kb:[1.5,8]}],['覚醒',{pow:[1.5,5],spd:[1.4,5],inv:5}]]);
})();
function idesc(d){const v=d.v;switch(d.k){
 case'heal':return v>=100?'ダメージ%を全回復':'ダメージ%を'+v+'回復';
 case'inv':return v+'秒間 無敵';case'pow':return v[1]+'秒間 攻撃力×'+v[0];case'kb':return v[1]+'秒間 吹っ飛ばし力×'+v[0];
 case'spd':return v[1]+'秒間 移動速度アップ(×'+v[0]+')';case'jmp':return v[1]+'秒間 ジャンプ力×'+v[0];case'hvy':return v[1]+'秒間 吹っ飛びにくさ×'+v[0];
 case'bar':return v[0]+'回だけ攻撃を防ぐ('+v[1]+'秒)';case'met':return'切り札ゲージ+'+v+'(ゲージ設定が「なし」だと出ません)';case'up':return'残機+'+v;
 case'bomb':return'触れると'+v.f+'秒後に爆発(範囲'+v.r+' / '+v.b+'%)';case'frz':return'周囲の敵を'+v.s+'秒凍結';
 case'shk':return(v.n>=99?'範囲内の敵全員':'敵'+v.n+'人')+'に雷('+v.b+'%)';case'wnd':return'周囲の敵を吹っ飛ばす';case'pul':return'敵を引き寄せる'+(v.b?'(+'+v.b+'%)':'');
 case'cur':return(v.n>=99?'敵全員':'敵1人')+'のダメージ%を+'+v.d;
 case'wrp':return{top:'ステージ中央の上空へ移動',swap:'敵とランダムに位置を入れ替え',rand:'ランダムな足場へ移動',far:'一番遠い敵のそばへ移動'}[v.m];
 case'lch':return'空高く打ち上がる';case'slo':return'周囲の敵を'+v.s+'秒間スローにする';case'vmp':return v[1]+'秒間 与ダメージの'+Math.round(v[0]*100)+'%を回復';
 case'cn':return'タイム制で+'+v+'pt';case'mys':return(v>1?v+'個の':'')+'ランダムな効果';case'ajp':return v+'秒間 空中ジャンプし放題';
 case'reg':return v[1]+'秒間 毎秒'+v[0]+'%回復';case'trp':return'拾うとダメージを受けるワナ!';case'cmb':return'攻撃力と吹っ飛ばし力など複合強化';}return'';}
let ITEM_ON=ITEMS.map(()=>true);
try{const r=localStorage.getItem('smashItemOn');if(r&&r.length===ITEMS.length)ITEM_ON=r.split('').map(c=>c==='1');}catch(e){}
function saveItemOn(){try{localStorage.setItem('smashItemOn',ITEM_ON.map(b=>b?'1':'0').join(''));}catch(e){}}
let items=[],itemT=4,itemMenu=false,imSel=0;
const enemiesOf=p=>players.filter(q=>q!==p&&!q.out&&q.ko<=0&&!ally(p,q));
function itemSpawn(){
 if(items.length>=3||!plats.length)return;
 const pool=ITEMS.filter(d=>ITEM_ON[d.id]&&(d.k!=='met'||mFin()>0));if(!pool.length)return;
 let tw=0;for(const d of pool)tw+=d.w;let r=Math.random()*tw,d=pool[0];
 for(const q of pool){r-=q.w;if(r<=0){d=q;break;}}
 const pl=plats[Math.floor(Math.random()*plats.length)],top=Math.min(...plats.map(q=>q.y));
 items.push({d,x:pl.x+24+Math.random()*Math.max(1,pl.w-48),y:top-320,vy:0,age:0,on:null,fuse:-1,own:null});
 fxBurst(items[items.length-1].x,top-300,d.col,10,40,160,.5,4,0);
}
function boom(x,y,r,b,o){
 fxBurst(x,y,'#ffb347',34,120,520,.6,6,500);fxBurst(x,y,'#fff',14,80,300,.4,4,0);shake=Math.max(shake,.35);playHit(true);
 quakes.push({x,y:y+10,t:0,s:r/130});fxRing(x,y,r,'#ffb347',.35,8);
 for(const t of players){if(t.out||t.ko>0||t.inv>0)continue;const dx=t.x-x,dy=t.y+24-y;if(Math.hypot(dx,dy)>r)continue;
  hurt(o||t,t,{b,dir:Math.sign(dx)||1,k0:520,ks:9,ang:.95,sm:true,nm:true});}
}
function itemEff(d,p,dep){
 const v=d.v,k=d.k,E=enemiesOf(p),near=(q,r)=>Math.hypot(q.x-p.x,q.y-p.y)<=r,pick=(a,n)=>a.slice().sort(()=>Math.random()-.5).slice(0,n);
 switch(k){
  case'heal':p.dmg=v>=100?0:Math.max(0,p.dmg-v);fxBurst(p.x,p.y+20,'#ff8aa0',14,40,200,.5,4,-200);break;
  case'inv':p.inv=Math.max(p.inv,v);break;
  case'pow':p.powT=v[1];p.powM=v[0];break;
  case'kb':p.kbT=v[1];p.kbM=v[0];break;
  case'spd':p.spdT=v[1];p.spdM=v[0];break;
  case'jmp':p.jmT=v[1];p.jmM=v[0];break;
  case'hvy':p.hvT=v[1];p.hvM=v[0];break;
  case'bar':p.barN=v[0];p.barT=v[1];break;
  case'met':if(mFin()>0)p.meter=Math.min(100,p.meter+v);break;
  case'up':if(p.stocks<50)p.stocks+=v;break;
  case'frz':for(const q of E)if(near(q,v.r)&&q.inv<=0&&!q.shOn){q.frzCd=0;freeze(q,v.s);}break;
  case'shk':for(const q of pick(E.filter(q=>v.r===undefined||near(q,v.r)),v.n)){fxAdd({k:'bolt',pts:zig(q.x,q.y-420,q.y+24,70),col:'#ffe84a',d:.3});hurt(p,q,{b:v.b,dir:Math.sign(q.x-p.x)||1,k0:300,ks:6,ang:.9,sm:false,nm:true});}break;
  case'wnd':fxRing(p.x,p.y+24,Math.min(v.r,500),'#c8f5ff',.4,8);for(const q of E)if(near(q,v.r))hurt(p,q,{b:2,dir:Math.sign(q.x-p.x)||1,k0:v.k,ks:5,ang:.5,sm:true,nm:true});break;
  case'pul':for(const q of E)if(near(q,v.r)){q.vx=(Math.sign(p.x-q.x)||1)*v.k;q.vy=-220;if(v.b)q.dmg+=v.b;}fxRing(p.x,p.y+24,80,'#b46bff',.5,8);break;
  case'cur':for(const q of pick(E,v.n)){q.dmg+=v.d;q.mn='呪い!';q.mnt=.9;fxBurst(q.x,q.y+20,'#a040d0',12,40,180,.5,4,-100);}break;
  case'wrp':{const m=plats[0];fxBurst(p.x,p.y+20,'#8f8fff',14,60,260,.4,4,0);
   if(v.m==='top'){p.x=m.x+m.w/2;p.y=m.y-260;}
   else if(v.m==='rand'){const q=plats[Math.floor(Math.random()*plats.length)];p.x=q.x+q.w/2;p.y=q.y-60;}
   else if(E.length){let q=E[0];if(v.m==='swap')q=E[Math.floor(Math.random()*E.length)];else for(const e of E)if(Math.hypot(e.x-p.x,e.y-p.y)>Math.hypot(q.x-p.x,q.y-p.y))q=e;
    if(v.m==='swap'){const x=p.x,y=p.y;p.x=q.x;p.y=q.y;q.x=x;q.y=y;q.vx=q.vy=0;}else{p.x=q.x+(Math.random()<.5?-70:70);p.y=q.y;}}
   p.vx=p.vy=0;p.px=p.x;p.py=p.y;fxBurst(p.x,p.y+20,'#8f8fff',14,60,260,.4,4,0);break;}
  case'lch':p.vy=v;p.ground=false;fxBurst(p.x,p.y+48,'#ff9d7a',16,60,300,.4,4,300);break;
  case'slo':for(const q of E)if(near(q,v.r))q.slwT=v.s;break;
  case'vmp':p.vpT=v[1];p.vpM=v[0];break;
  case'cn':p.kc=(p.kc||0)+v;break;
  case'mys':if(dep<1){const pool=ITEMS.filter(d=>d.k!=='mys'&&d.k!=='bomb'&&(d.k!=='met'||mFin()>0));for(let i=0;i<v;i++){const q=pool[Math.floor(Math.random()*pool.length)];itemEff(q,p,1);p.mn=q.n+'!';}}break;
  case'ajp':p.ajT=v;break;
  case'reg':p.rgT=v[1];p.rgR=v[0];break;
  case'trp':if(v.boom)boom(p.x,p.y+24,90,v.b,p);else hurt(p,p,{b:v.b,dir:-p.face||1,k0:v.k||300,ks:6,ang:.8,sm:false,nm:true});break;
  case'cmb':if(v.pow){p.powT=v.pow[1];p.powM=v.pow[0];}if(v.kb){p.kbT=v.kb[1];p.kbM=v.kb[0];}if(v.spd){p.spdT=v.spd[1];p.spdM=v.spd[0];}if(v.inv)p.inv=Math.max(p.inv,v.inv);break;
 }
}
function itemGet(it,p){itemEff(it.d,p,0);if(it.d.k!=='mys'){p.mn=it.d.n+'!';}p.mnt=.9;fxBurst(p.x,p.y+20,it.d.col,12,40,220,.5,4,0);}
function updItems(dt){
 for(const p of players){
  if(p.powT>0)p.powT-=dt;if(p.kbT>0)p.kbT-=dt;if(p.hvT>0)p.hvT-=dt;if(p.barT>0)p.barT-=dt;if(p.vpT>0)p.vpT-=dt;
  if(p.spdT>0){p.spdT-=dt;if(p.stun<=0&&Math.abs(p.vx)>120&&Math.abs(p.vx)<560*p.spdM)p.vx*=1+(p.spdM-1)*.05;}
  if(p.jmT>0){p.jmT-=dt;if(p.stun<=0&&p.vy<-380&&(p.pvy||0)>p.vy+300)p.vy*=p.jmM;}
  p.pvy=p.vy;
  if(p.ajT>0){p.ajT-=dt;if(p.jumps<1&&!p.out&&p.ko<=0)p.jumps=1;}
  if(p.rgT>0){p.rgT-=dt;p.dmg=Math.max(0,p.dmg-p.rgR*dt);}
  if(p.slwT>0){p.slwT-=dt;p.vx*=Math.max(0,1-5*dt);}
 }
 if(!RULE.items||tut)return;
 itemT-=dt;if(itemT<=0){itemSpawn();itemT=7+Math.random()*6;}
 for(const it of items){
  it.age+=dt;
  if(it.on){if(it.on.vx)it.x+=it.on.vx*dt;if(blocks.indexOf(it.on)<0&&plats.indexOf(it.on)<0){it.on=null;}}
  if(!it.on){const pb=it.y+14;it.vy+=1500*dt;it.y+=it.vy*dt;
   for(const s of floors())if(it.vy>=0&&it.x>s.x&&it.x<s.x+s.w&&pb<=s.y+4&&it.y+14>=s.y){it.y=s.y-14;it.vy=0;it.on=s;break;}}
  if(it.fuse>=0){it.fuse-=dt;if(it.fuse<=0){it.dead=true;boom(it.x,it.y,it.d.v.r,it.d.v.b,it.own);}continue;}
  if(it.age>26||it.y>BZ.y1){it.dead=true;continue;}
  if(it.age<.5)continue;
  for(const p of players){if(p.out||p.ko>0)continue;
   if(Math.abs(p.x-it.x)<p.w/2+16&&it.y>p.y-16&&it.y<p.y+p.h+16){
    if(it.d.k==='bomb'){it.fuse=it.d.v.f;it.own=p;p.mn='爆弾!';p.mnt=.9;}
    else{itemGet(it,p);it.dead=true;}
    break;}}
 }
 items=items.filter(i=>!i.dead);
}
function drawItems(){
 const tm=performance.now();
 for(const p of players){if(p.out||p.ko>0)continue;
  if(p.powT>0){ctx.save();ctx.globalAlpha=(p.powT<2&&Math.floor(p.powT*8)%2)?.2:.55;ctx.strokeStyle='#ff8a2e';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(p.x,p.y+p.h/2,24+Math.sin(tm/120)*2,38,0,0,6.28);ctx.stroke();ctx.restore();}
  if(p.barN>0&&p.barT>0){ctx.save();ctx.globalAlpha=.5;ctx.strokeStyle='#5fe0ff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(p.x,p.y+p.h/2,30,44,0,0,6.28);ctx.stroke();ctx.restore();}
  if(p.inv>3){ctx.save();ctx.globalAlpha=.5;ctx.strokeStyle='#ffd23f';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(p.x,p.y+p.h/2,28,42,0,0,6.28);ctx.stroke();ctx.restore();}}
 for(const it of items){
  const d=it.d,bob=it.on?Math.sin(tm/260+it.x)*3:0,y=it.y-8+bob;
  if(it.age>22&&Math.floor(tm/120)%2)continue;
  ctx.save();ctx.translate(it.x,y);
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,22-bob,12,4,0,0,6.28);ctx.fill();
  if(!LITE){const g=ctx.createRadialGradient(0,0,4,0,0,26);g.addColorStop(0,d.col+'cc');g.addColorStop(1,d.col+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,26,0,6.28);ctx.fill();}
  const flash=it.fuse>=0&&Math.floor(it.fuse*10)%2;
  ctx.fillStyle=flash?'#ff5a5f':d.col;ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,14,0,6.28);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.strokeStyle='#000';ctx.lineWidth=3;ctx.font='bold '+(d.g.length>1?11:15)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeText(d.g,0,1);ctx.fillText(d.g,0,1);
  ctx.font='bold 10px system-ui';ctx.lineWidth=3;ctx.strokeText(d.n,0,-24);ctx.fillText(d.n,0,-24);
  if(it.fuse>=0){ctx.strokeStyle='rgba(255,90,95,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,it.d.v.r*(1-Math.min(1,it.fuse/it.d.v.f)),0,6.28);ctx.stroke();}
  ctx.textBaseline='alphabetic';ctx.restore();}
}
/* アイテム選択(スロット)画面 */
function imInput(){
 const N=ITEMS.length;
 if(pressed.ArrowLeft)imSel=(imSel+N-1)%N;if(pressed.ArrowRight)imSel=(imSel+1)%N;
 if(pressed.ArrowUp)imSel=(imSel+N-10)%N;if(pressed.ArrowDown)imSel=(imSel+10)%N;
 if(pressed.Space||pressed.Enter){ITEM_ON[imSel]=!ITEM_ON[imSel];saveItemOn();}
 if(pressed.KeyA){ITEM_ON.fill(true);saveItemOn();}if(pressed.KeyN){ITEM_ON.fill(false);saveItemOn();}
 if(pressed.Escape||pressed.KeyI)itemMenu=false;
}
function itemMenuScreen(){
 const W=960;ctx.textAlign='center';ctx.font='italic 900 30px system-ui';T2('アイテムスロット',W/2,40,'#ffd23f',7);
 const on=ITEM_ON.filter(Boolean).length;ctx.font='bold 13px system-ui';T2('出現させるアイテムを選択  ON '+on+' / '+ITEMS.length,W/2,60,'#cfe',3);
 const cw=90,ch=34;
 ITEMS.forEach((d,i)=>{const c=i%10,r=(i/10)|0,x=30+c*93,y=72+r*37,o=ITEM_ON[i],sel=i===imSel;
  vr(x,y,cw,ch,()=>{imSel=i;ITEM_ON[i]=!ITEM_ON[i];saveItemOn();});
  ctx.save();ctx.globalAlpha=o?1:.35;ctx.fillStyle='rgba(20,28,70,.92)';ctx.beginPath();ctx.roundRect(x,y,cw,ch,6);ctx.fill();
  ctx.lineWidth=sel?3:1.5;ctx.strokeStyle=sel?'#ffd23f':(o?d.col:'#667');ctx.stroke();
  ctx.fillStyle=d.col;ctx.beginPath();ctx.arc(x+16,y+17,11,0,6.28);ctx.fill();
  ctx.fillStyle='#fff';ctx.strokeStyle='#000';ctx.lineWidth=2.5;ctx.font='bold '+(d.g.length>1?9:12)+'px system-ui';ctx.textBaseline='middle';ctx.strokeText(d.g,x+16,y+18);ctx.fillText(d.g,x+16,y+18);
  ctx.textAlign='left';ctx.font='bold 10px system-ui';ctx.fillStyle='#fff';ctx.fillText(d.n,x+31,y+17,cw-34);ctx.textAlign='center';ctx.textBaseline='alphabetic';
  if(!o){ctx.strokeStyle='#f66';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+cw-14,y+7);ctx.lineTo(x+cw-6,y+15);ctx.moveTo(x+cw-6,y+7);ctx.lineTo(x+cw-14,y+15);ctx.stroke();}
  ctx.restore();});
 const d=ITEMS[imSel];panel(30,450,900,34,{top:d.col});ctx.font='bold 14px system-ui';T2(d.n+' … '+idesc(d)+(ITEM_ON[imSel]?'':'  [OFF]'),W/2,473,'#fff',4,880);
 btn(30,494,120,36,'全てON [A]','done_all','A',()=>{ITEM_ON.fill(true);saveItemOn();},{fs:13});
 btn(160,494,120,36,'全てOFF [N]','remove_done','N',()=>{ITEM_ON.fill(false);saveItemOn();},{fs:13});
 btn(W-150,494,120,36,'戻る [Esc]','arrow_back','←',()=>{itemMenu=false;},{fs:14});
 ctx.font='11px system-ui';T2('クリック/タップでON・OFF   キー: ←→↑↓ 選択  Space ON/OFF  A 全ON  N 全OFF  Esc 戻る',W/2,538,'#fff',3,900);
}

/* ===== ステージギミック(16種類。ステージごとに1〜2個の組み合わせ) ===== */
const GIMS={
 wind:{n:'強風',s:'風の丘',d:'ときどき強い風が横に吹き、空中の体が流される'},
 lowg:{n:'低重力',s:'月面',d:'重力が弱く、ふわふわ長く飛ぶ'},
 ice:{n:'氷床',s:'氷原',d:'床がつるつる滑って止まりにくい'},
 conv:{n:'ベルト',s:'ベルト橋',d:'メインの床が流れ、ときどき逆向きになる'},
 bnc:{n:'バネ床',s:'バネ広場',d:'薄い足場に乗るとはね上げられる(下を押していると跳ねない)'},
 crm:{n:'崩れ床',s:'崩れ坂',d:'薄い足場は乗り続けると崩れ、少しして元に戻る'},
 gys:{n:'間欠泉',s:'間欠泉谷',d:'メインの床に泡が出たあと、柱が噴き上がる'},
 thn:{n:'落雷',s:'雷鳴台',d:'誰かの足元に警告が出て、雷が落ちる'},
 met:{n:'流星群',s:'流星丘',d:'空から火の玉が降ってきて爆発する'},
 bmp:{n:'バンパー',s:'バンパー場',d:'宙に浮く丸いバンパーが、触れた人を弾き飛ばす'},
 hel:{n:'回復泉',s:'癒しの泉',d:'光の輪の中にいると少しずつ回復(6秒ついて6秒消える)'},
 prt:{n:'ワープ',s:'ゲート広場',d:'メインの床の左右端にあるゲートが、おたがいにつながっている'},
 can:{n:'大砲',s:'砲台',d:'警告のあと、左右から砲弾が飛んでくる'},
 spn:{n:'回転バー',s:'回転場',d:'中央の回転バーに当たると弾かれる'},
 lav:{n:'溶岩',s:'溶岩道',d:'溶岩がせり上がり、メインの床まで届いて燃やす'},
 vtx:{n:'重力渦',s:'重力渦',d:'中央の渦に、空中で引き寄せられる'}};
const GIDS=Object.keys(GIMS);
let GM={mods:[],g:1,fr:1,ac:1,ban:0,t:0,msg:'',mt:0};
const alivePl=()=>players.filter(p=>!p.out&&p.ko<=0);
const ENV={i:-1,ch:{pow:1,col:'#ffb347',id:-1,wt:1},smash:false,team:-1,dd:0,kc:0,meter:0,stk:0,name:'ギミック'};
/* 環境ダメージ: 最後に攻撃した人の情報(KO判定)は変えない */
function envHit(t,o){const lh=t.lh,lt=t.lht;const r=hurt(ENV,t,Object.assign({nm:true,sm:false},o));t.lh=lh;t.lht=lt;return r;}
function gimMsg(s){GM.msg=s;GM.mt=2;}
const gimOf=k=>GM.mods.find(o=>o.k===k);
function gimInit(){
 GM={mods:[],g:1,fr:1,ac:1,ban:0,t:0,msg:'',mt:0};
 const st=STAGES[sel];if(tut||!RULE.gim||!st.gims||!st.gims.length)return;
 const m=plats[0],mxf=f=>m.x+m.w*f;
 st.gims.forEach((id,gi)=>{
  const o={k:id,t:0,gi,list:[]};GM.mods.push(o);
  if(id==='lowg')GM.g=.55;
  else if(id==='ice'){GM.fr=.1;GM.ac=.45;for(const q of plats)q.ice=true;}
  else if(id==='conv'){m.cv=130*(gi%2?-1:1);o.fl=0;}
  else if(id==='bnc'){for(const q of plats)if(q!==m)q.bnc=true;}
  else if(id==='crm'){for(const q of plats)if(q!==m&&!q.mx){q.crm=true;q.cy0=q.y;q.cst=0;q.cdn=0;}}
  else if(id==='gys'){const n=m.w>520?4:3;o.gy=Array.from({length:n},(_,i)=>({f:(i+.5)/n,t:i*1.3+1,n:-1,hit:{}}));}
  else if(id==='thn')o.nx=2.5;
  else if(id==='met')o.nx=2;
  else if(id==='bmp')o.bp=[[.22,150],[.78,150],[.5,255]].map(a=>({x:mxf(a[0]),y:m.y-a[1],fl:0}));
  else if(id==='hel'){o.cx=mxf(.5);o.cy=m.y-60;}
  else if(id==='prt'){o.pa={x:mxf(.1),y:m.y-30};o.pb={x:mxf(.9),y:m.y-30};}
  else if(id==='can'){o.nx=2.5;o.sd=1;}
  else if(id==='spn'){o.cx=mxf(.5);o.cy=m.y-150;o.L=Math.min(170,Math.max(110,m.w*.3));o.a=0;o.ex=[o.cx-o.L,o.cy,o.cx+o.L,o.cy];}
  else if(id==='vtx'){o.cx=mxf(.5);o.cy=m.y-170;}
 });
 GM.ban=4.5;
}
const GIMF={
 wind(o,dt,m,A){const c=o.t%10,on=c>5&&c<9.5;o.dir=((Math.floor(o.t/10)+o.gi)%2)?1:-1;
  if(on&&!o.on)gimMsg(o.dir>0?'強風 →':'強風 ←');o.on=on;if(!on)return;
  for(const p of A)if(!p.ground&&!p.cling&&!p.ledge)p.x+=o.dir*110*dt;
  if(Math.random()<dt*45){const hw=W/2/sc(),hh=H/2/sc();fxAdd({k:'line',x:cam.x+(Math.random()-.5)*2*hw,y:cam.y+(Math.random()-.5)*2*hh,dx:o.dir,dy:0,len:110,col:'#fff',lw:2,d:.35});}},
 conv(o,dt,m){const n=Math.floor(o.t/8);if(n!==o.fl){o.fl=n;m.cv=-m.cv;gimMsg('ベルト逆回転!');}},
 crm(o,dt,m,A){for(const q of plats){if(!q.crm)continue;
  if(q.cdn>0){q.cdn-=dt;if(q.cdn<=0){q.y=q.cy0;q.cst=0;fxBurst(q.x+q.w/2,q.y,'#fff',8,40,160,.4,3);}continue;}
  const on=A.some(p=>p.ground&&p.on===q);q.cst=on?q.cst+dt:Math.max(0,q.cst-dt*.6);
  if(q.cst>=1.1){q.y=q.cy0+3000;q.cdn=3.2;q.cst=0;fxBurst(q.x+q.w/2,q.cy0,'#c9b98f',16,60,260,.6,5,900,Math.PI,6.28);}}},
 gys(o,dt,m){for(const g of o.gy){g.t+=dt;const n=Math.floor(g.t/6),c=g.t%6,x=m.x+m.w*g.f;if(n!==g.n){g.n=n;g.hit={};}
  if(c>4&&c<5&&Math.random()<dt*40)parts.push({x:x+(Math.random()-.5)*40,y:m.y,vx:0,vy:-60-Math.random()*60,t:.5,l:.5,col:'#cfeaff',s:2.5,g:200});
  if(c>=5&&c<5.7){hitBox(ENV,x-28,m.y-270,56,280,q=>{if(g.hit[q.i])return;g.hit[q.i]=1;envHit(q,{b:11,k0:360,ks:6,ang:1.45,dir:Math.sign(q.x-x)||1,fx:'blast'});});
   if(Math.random()<dt*50)fxBurst(x,m.y-Math.random()*240,'#cfeaff',2,30,120,.4,4,0);}}},
 thn(o,dt,m,A){o.nx-=dt;
  if(o.nx<=0&&A.length){o.nx=2.6+Math.random()*1.8;const p=A[Math.floor(Math.random()*A.length)],s={x:p.x+(Math.random()-.5)*40,gy:p.y+p.h,t:0};o.list.push(s);fxAdd({k:'warn',x:s.x,y:s.gy,d:.9});}
  for(const s of o.list){s.t+=dt;if(!s.done&&s.t>=.9){s.done=true;const tx=s.x,gy=s.gy;
   fxAdd({k:'bolt',pts:zig(tx,gy-760,gy,70),d:.35,col:'#fff59a'});fxRing(tx,gy,110,'#fff59a',.4,8,.25);fxGlow(tx,gy,140,'#fff59a',.3);
   fxBurst(tx,gy,'#fff59a',22,100,500,.5,4,300,Math.PI,6.28);shake=Math.max(shake,.3);flash=Math.max(flash,.12);
   hitBox(ENV,tx-38,gy-760,76,800,q=>envHit(q,{b:12,k0:400,ks:8,ang:1.15,dir:Math.sign(q.x-tx)||1,fx:'elec'}));}}
  o.list=o.list.filter(s=>s.t<1.2);},
 met(o,dt,m,A){o.nx-=dt;
  if(o.nx<=0&&A.length){o.nx=1.5+Math.random()*1.3;const p=A[Math.floor(Math.random()*A.length)],x=Math.random()<.5?p.x+(Math.random()-.5)*160:m.x+Math.random()*m.w;o.list.push({x,y:cam.y-H/2/sc()-60,vx:(Math.random()-.5)*160,vy:260,r:15});}
  for(const k of o.list){k.vy+=500*dt;k.x+=k.vx*dt;k.y+=k.vy*dt;
   if(Math.random()<.8)parts.push({x:k.x,y:k.y,vx:0,vy:0,t:.3,l:.3,col:Math.random()<.5?'#ff9d2e':'#ffd23f',s:4,g:0});
   let h=A.some(q=>q.inv<=0&&Math.abs(q.x-k.x)<q.w/2+k.r&&k.y+k.r>q.y&&k.y-k.r<q.y+q.h);
   if(!h)for(const s of floors())if(k.x>s.x&&k.x<s.x+s.w&&k.y+k.r>=s.y&&k.y+k.r-k.vy*dt<=s.y+4){h=true;break;}
   if(h){k.done=true;shake=Math.max(shake,.2);fxRing(k.x,k.y,80,'#ff8a3d',.4,8);fxGlow(k.x,k.y,90,'#ffb347',.25);fxBurst(k.x,k.y,'#ff7a2e',16,100,420,.5,5,-100);
    hitBox(ENV,k.x-70,k.y-70,140,140,q=>envHit(q,{b:10,k0:340,ks:6,ang:1.0,dir:Math.sign(q.x-k.x)||1,fx:'fire'}));}
   else if(k.y>BZ.y1)k.done=true;}
  o.list=o.list.filter(k=>!k.done);},
 bmp(o,dt,m,A){for(const b of o.bp){b.fl=Math.max(0,b.fl-dt*3);
  for(const p of A){if((p.bmcd||0)>0)continue;const dx=p.x-b.x,dy=p.y+24-b.y,d=Math.hypot(dx,dy);
   if(d<56){const nx=dx/(d||1),ny=dy/(d||1);p.vx=nx*720;p.vy=ny*720-120;p.stun=Math.max(p.stun,.12);p.ground=false;p.ledge=null;p.cling=0;p.bmcd=.25;b.fl=1;
    fxRing(b.x,b.y,50,'#ffd23f',.25,6);fxBurst(b.x+nx*30,b.y+ny*30,'#fff',6,60,200,.3,3);playSnd('hit1',.4,1.5);}}}},
 hel(o,dt,m,A){o.on=o.t%12<6;if(!o.on)return;
  for(const p of A)if(Math.hypot(p.x-o.cx,p.y+24-o.cy)<95){p.dmg=Math.max(0,p.dmg-6*dt);
   if(Math.random()<dt*10)parts.push({x:p.x+(Math.random()-.5)*20,y:p.y+30,vx:0,vy:-50,t:.6,l:.6,col:'#8dffb0',s:3,g:-30});}},
 prt(o,dt,m,A){for(const p of A){if((p.ptcd||0)>0)continue;
  for(const[a,b]of[[o.pa,o.pb],[o.pb,o.pa]]){if(Math.abs(p.x-a.x)<22&&Math.abs(p.y+24-a.y)<46){
   fxBurst(a.x,a.y,a===o.pa?'#4db8ff':'#ff9d2e',12,40,200,.4,3);
   p.x=b.x+(a===o.pa?-36:36);p.y+=b.y-a.y;p.px=p.x;p.py=p.y;p.ptcd=1;p.ledge=null;p.cling=0;
   fxRing(b.x,b.y,50,b===o.pa?'#4db8ff':'#ff9d2e',.35,6);fxBurst(b.x,b.y,'#fff',10,40,200,.4,3);break;}}}},
 can(o,dt,m){o.nx-=dt;
  if(o.nx<=0){o.nx=3+Math.random()*2.2;o.sd=-o.sd;o.list.push({w:.9,x:o.sd>0?m.x-400:m.x+m.w+400,y:m.y-(Math.random()<.4?130:34),vx:o.sd*600,hit:{}});}
  for(const k of o.list){if(k.w>0){k.w-=dt;continue;}
   k.x+=k.vx*dt;if(Math.random()<.7)parts.push({x:k.x,y:k.y,vx:0,vy:0,t:.25,l:.25,col:'#bbb',s:3,g:0});
   hitBox(ENV,k.x-18,k.y-18,36,36,q=>{if(k.hit[q.i])return;k.hit[q.i]=1;envHit(q,{b:9,k0:380,ks:6,ang:.5,dir:Math.sign(k.vx),fx:'blast'});});
   if(blocks.some(b=>overlap(k.x-18,k.y-18,36,36,b))){hitBlocks(k.x-18,k.y-18,36,36);k.dead=true;fxBurst(k.x,k.y,'#ccc',8,60,240,.4,4);}
   if(Math.abs(k.x-(m.x+m.w/2))>m.w/2+520)k.dead=true;}
  o.list=o.list.filter(k=>!k.dead);},
 spn(o,dt,m,A){o.a+=dt*1.15*(o.gi%2?-1:1);const L=o.L,c=Math.cos(o.a),s=Math.sin(o.a);o.ex=[o.cx-c*L,o.cy-s*L,o.cx+c*L,o.cy+s*L];
  for(const p of A){if((p.spcd||0)>0||p.inv>0)continue;const px=p.x,py=p.y+24,ax=o.ex[0],ay=o.ex[1],vx=o.ex[2]-ax,vy=o.ex[3]-ay;
   let u=((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy);u=Math.max(0,Math.min(1,u));const qx=ax+vx*u,qy=ay+vy*u;
   if(Math.hypot(px-qx,py-qy)<30){p.spcd=.7;envHit(p,{b:7,k0:380,ks:6,ang:.7,dir:Math.sign(px-qx)||1,fx:'slash'});}}},
 lav(o,dt,m,A){const s=.5-.5*Math.cos(o.t*6.283/18);o.lv=m.y+190-212*s;
  if(s>.55&&!o.w){o.w=1;gimMsg('溶岩が上昇中!');}if(s<.3)o.w=0;
  for(const p of A){if((p.lvcd||0)>0||p.inv>0)continue;
   if(p.y+p.h>o.lv+4&&p.y<m.y+m.h+20&&p.x>m.x-50&&p.x<m.x+m.w+50){p.lvcd=.45;envHit(p,{b:5,k0:300,ks:4,ang:1.5,dir:Math.random()<.5?-1:1,fx:'fire'});}}},
 vtx(o,dt,m,A){for(const p of A){if(p.ground||p.cling||p.ledge)continue;const dx=o.cx-p.x,dy=o.cy-(p.y+24),d=Math.hypot(dx,dy);
  if(d<420&&d>10){const f=(1-d/420)*95*dt;p.x+=dx/d*f;p.y+=dy/d*f*.7;}}}
};
function gimUpd(dt){
 if(!GM.mods.length)return;
 GM.t+=dt;GM.ban=Math.max(0,GM.ban-dt);GM.mt=Math.max(0,GM.mt-dt);
 const m=plats[0],A=alivePl();
 for(const p of A){p.bmcd=Math.max(0,(p.bmcd||0)-dt);p.ptcd=Math.max(0,(p.ptcd||0)-dt);p.spcd=Math.max(0,(p.spcd||0)-dt);p.lvcd=Math.max(0,(p.lvcd||0)-dt);}
 for(const o of GM.mods){o.t+=dt;const f=GIMF[o.k];if(f)f(o,dt,m,A);}
}
function gimBack(){
 if(!GM.mods.length)return;const t=performance.now()/1000,m=plats[0];
 for(const q of plats){
  if(q.ice){ctx.fillStyle='rgba(210,245,255,.4)';ctx.fillRect(q.x,q.y,q.w,6);ctx.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<q.w/45;i++)ctx.fillRect(q.x+((i*53+t*18)%q.w),q.y+1,9,2);}
  if(q.cv){ctx.save();ctx.beginPath();ctx.rect(q.x,q.y,q.w,10);ctx.clip();ctx.fillStyle='#ffd23f';ctx.fillRect(q.x,q.y,q.w,10);ctx.fillStyle='#3a2a10';
   const d=q.cv>0?1:-1,off=((t*60*d)%32+32)%32;
   for(let x=q.x-32+off;x<q.x+q.w;x+=32){ctx.beginPath();if(d>0){ctx.moveTo(x,q.y+1);ctx.lineTo(x+12,q.y+5);ctx.lineTo(x,q.y+9);}else{ctx.moveTo(x+12,q.y+1);ctx.lineTo(x,q.y+5);ctx.lineTo(x+12,q.y+9);}ctx.closePath();ctx.fill();}
   ctx.restore();}
  if(q.bnc){ctx.fillStyle='#ff5a9a';ctx.fillRect(q.x,q.y-4,q.w,5);ctx.fillStyle='#fff';for(let x=q.x+8;x<q.x+q.w-6;x+=22)ctx.fillRect(x,q.y-3,8,2);}
  if(q.crm){
   if(q.cdn>0){ctx.save();ctx.setLineDash([6,5]);ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;ctx.strokeRect(q.x,q.cy0,q.w,q.h);ctx.restore();}
   else if(q.cst>0){const r=Math.min(1,q.cst/1.1);ctx.fillStyle='rgba(255,70,30,'+(.15+.45*r)+')';ctx.fillRect(q.x,q.y,q.w,q.h);
    ctx.strokeStyle='#2a1408';ctx.lineWidth=2;ctx.beginPath();const n=2+Math.floor(r*5);for(let i=0;i<n;i++){const x=q.x+q.w*(i+.5)/n;ctx.moveTo(x,q.y);ctx.lineTo(x+4,q.y+4);ctx.lineTo(x-3,q.y+q.h);}ctx.stroke();}}
 }
 const warm=/灼熱|溶岩|火山/.test(STAGES[sel].name);
 for(const o of GM.mods){
  if(o.k==='gys')for(const g of o.gy){const x=m.x+m.w*g.f,c=g.t%6;
   if(c>4&&c<5){ctx.strokeStyle=warm?'#ffb347':'#cfeaff';ctx.lineWidth=2;for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(x,m.y-1,12+((t*30+i*14)%24),3,0,0,6.28);ctx.stroke();}}
   else if(c>=5&&c<5.7){const h=270*Math.min(1,(c-5)/.12),a=c>5.5?(5.7-c)/.2:1;ctx.save();ctx.globalAlpha=Math.max(0,a)*.9;ctx.fillStyle=warm?'#ff8a3d':'#8fe3ff';ctx.fillRect(x-24,m.y-h,48,h);ctx.fillStyle=warm?'#ffe08a':'#fff';ctx.fillRect(x-10,m.y-h,20,h);ctx.restore();}}
  else if(o.k==='hel'){if(o.on){const g=ctx.createRadialGradient(o.cx,o.cy,5,o.cx,o.cy,95);g.addColorStop(0,'rgba(140,255,170,.5)');g.addColorStop(1,'rgba(140,255,170,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(o.cx,o.cy,95,0,6.28);ctx.fill();
    ctx.strokeStyle='rgba(190,255,210,'+(.55+.25*Math.sin(t*4))+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(o.cx,o.cy,95,0,6.28);ctx.stroke();
    ctx.fillStyle='#eafff0';ctx.font='bold 26px system-ui';ctx.textAlign='center';ctx.fillText('+',o.cx,o.cy+9);}
   else{ctx.save();ctx.setLineDash([5,6]);ctx.strokeStyle='rgba(190,255,210,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(o.cx,o.cy,95,0,6.28);ctx.stroke();ctx.restore();}}
  else if(o.k==='prt')for(const[pt,c]of[[o.pa,'#4db8ff'],[o.pb,'#ff9d2e']]){ctx.save();ctx.translate(pt.x,pt.y);ctx.globalAlpha=.35;ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(0,0,18,40,0,0,6.28);ctx.fill();ctx.globalAlpha=1;
   ctx.strokeStyle=c;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,0,18,40,0,0,6.28);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,10*(.6+.4*Math.sin(t*6)),28,0,t*3,t*3+4);ctx.stroke();ctx.restore();}
  else if(o.k==='bmp')for(const b of o.bp){const r=28*(1+b.fl*.25);ctx.fillStyle='#ff4f8b';ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(b.x,b.y,r,0,6.28);ctx.fill();ctx.stroke();
   ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(b.x,b.y,r*.5,0,6.28);ctx.fill();ctx.strokeStyle='rgba(255,255,255,'+(b.fl*.9)+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(b.x,b.y,r+10*b.fl,0,6.28);ctx.stroke();}
  else if(o.k==='vtx'){ctx.save();ctx.translate(o.cx,o.cy);ctx.rotate(t*1.6);ctx.lineWidth=5;ctx.lineCap='round';
   for(let k=0;k<4;k++){ctx.strokeStyle='rgba(180,120,255,'+(.55-k*.1)+')';ctx.beginPath();ctx.arc(0,0,20+k*20,0,4.2);ctx.stroke();ctx.rotate(1.6);}
   ctx.fillStyle='#120a24';ctx.beginPath();ctx.arc(0,0,14,0,6.28);ctx.fill();ctx.restore();}
 }
}
function gimFront(){
 if(!GM.mods.length)return;const t=performance.now()/1000,m=plats[0];
 for(const o of GM.mods){
  if(o.k==='spn'){ctx.save();ctx.lineCap='round';const e=o.ex;ctx.strokeStyle='#e8f0ff';ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(e[0],e[1]);ctx.lineTo(e[2],e[3]);ctx.stroke();
   ctx.strokeStyle='#ff5a5f';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(e[0],e[1]);ctx.lineTo(e[2],e[3]);ctx.stroke();
   ctx.fillStyle='#ffd23f';ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(o.cx,o.cy,11,0,6.28);ctx.fill();ctx.stroke();ctx.restore();}
  else if(o.k==='can')for(const k of o.list){
   if(k.w>0){const x=k.vx>0?m.x-60:m.x+m.w+60;if(Math.floor(t*8)%2){ctx.fillStyle='#ff5a5f';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();const d=k.vx>0?1:-1;ctx.moveTo(x-14*d,k.y-16);ctx.lineTo(x+14*d,k.y);ctx.lineTo(x-14*d,k.y+16);ctx.closePath();ctx.fill();ctx.stroke();}}
   else{ctx.fillStyle='#2b3350';ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(k.x,k.y,18,0,6.28);ctx.fill();ctx.stroke();ctx.fillStyle='#8a90a8';ctx.beginPath();ctx.arc(k.x-5,k.y-6,5,0,6.28);ctx.fill();}}
  else if(o.k==='met')for(const k of o.list){const a=Math.atan2(k.vy,k.vx);ctx.save();ctx.translate(k.x,k.y);ctx.rotate(a);const g=ctx.createLinearGradient(-60,0,10,0);g.addColorStop(0,'rgba(255,120,30,0)');g.addColorStop(1,'#ffb347');
   ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(-26,0,36,10,0,0,6.28);ctx.fill();ctx.fillStyle='#ff7a2e';ctx.strokeStyle='#ffe08a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,k.r,0,6.28);ctx.fill();ctx.stroke();ctx.restore();}
  else if(o.k==='lav'&&o.lv!==undefined&&o.lv<m.y+m.h+20){const x0=m.x-60,x1=m.x+m.w+60,yb=m.y+m.h+20;ctx.save();ctx.globalAlpha=.88;
   const g=ctx.createLinearGradient(0,o.lv,0,yb);g.addColorStop(0,'#ffd23f');g.addColorStop(.15,'#ff7a1a');g.addColorStop(1,'#a8200a');ctx.fillStyle=g;
   ctx.beginPath();ctx.moveTo(x0,yb);for(let x=x0;x<=x1;x+=16)ctx.lineTo(x,o.lv+Math.sin(x*.05+t*3)*4);ctx.lineTo(x1,yb);ctx.closePath();ctx.fill();ctx.restore();}
 }
}
function drawGimBanner(){
 if(state!=='play'||!GM.mods.length||paused||helpOpen)return;const u=Math.min(W/960,H/540);
 if(GM.ban>0){const ls=GM.mods.map(o=>GIMS[o.k]),w=560*u,h=(40+ls.length*22)*u,x=W/2-w/2,y=H*.15;ctx.save();ctx.globalAlpha=Math.min(1,GM.ban*2);
  ctx.fillStyle='rgba(10,15,40,.88)';ctx.beginPath();ctx.roundRect(x,y,w,h,12*u);ctx.fill();ctx.lineWidth=2*u;ctx.strokeStyle='#ffd23f';ctx.stroke();
  ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='bold '+(15*u)+'px system-ui';T2('ステージギミック',W/2,y+22*u,'#ffd23f',4,w-20*u);
  ctx.font='bold '+(13*u)+'px system-ui';ls.forEach((g,i)=>T2(g.n+' … '+g.d,W/2,y+(44+i*22)*u,'#fff',3,w-24*u));ctx.restore();}
 else if(GM.mt>0){ctx.save();ctx.globalAlpha=Math.min(1,GM.mt*2);ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='italic 900 '+(26*u)+'px system-ui';T2('⚠ '+GM.msg,W/2,H*.18,'#ff8a3d',6);ctx.restore();}
}
function reset(){const m=plats[0],cx=m.x+m.w/2,gap=Math.min(90,(m.w-60)/nPl);players=Array.from({length:nPl},(_,i)=>mk(i,cx+(i-(nPl-1)/2)*gap,cpuF[i]));parts=[];shots=[];quakes=[];fx=[];tcmd={};winner=null;blocks=[];lavas=[];finals=[];cut=null;kos=[];endPend=null;kz=null;hstop=0;RES=null;items=[];itemT=4;}
function scaleStage(i,k){return STAGES[i].plats.map(q=>{const n=Object.assign({},q),w2=q.w*k,b0=q.bx!==undefined?q.bx:q.x;
 n.w=w2;n.x=480+(b0+q.w/2-480)*k-w2/2;if(q.bx!==undefined){n.bx=n.x;n.mx=q.mx*k;}return n;});}
function setBZ(){const k=curK(),b=(typeof tut!=='undefined'&&tut)?1:BZS[RULE.bz].k,cy=270;BZ={x0:480-1200*k*b,x1:480+1200*k*b,y0:cy+(-630-cy)*b,y1:cy+(1090-cy)*b};}
/* 体力制: ダメージ蓄積(p.dmg)が最大HPに達したらKO。ふっとび/演出は「HPの減り具合(%換算)」で計算 */
const hpOn=()=>RULE.mode===2&&!tut,hpMax=()=>HPS[RULE.hp],kbDmg=t=>hpOn()?45:t.dmg,vdm=t=>hpOn()?t.dmg*100/hpMax():t.dmg;
function startGame(isTut){if(prac&&isTut!==true){if(!pracBk)pracBk=Object.assign({},RULE);Object.assign(RULE,{mode:0,stocks:99,inf:false,ser:0,items:false,gim:false});nPl=2;cpuF[0]=false;cpuF[1]=true;teamOn=false;if(pracSel===null)pracSel=sel;if(!STAGES.some(s=>s.prac))STAGES.push(PRAC_STAGE);sel=STAGES.findIndex(s=>s.prac);}if(isTut!==true&&!window.__serNext){if(SERS[RULE.ser]>1)serNew();else SER=null;}if(isTut!==true){tut=null;if(teamOn&&new Set(slotTeam.slice(0,nPl)).size<2)autoTeam();}paused=false;helpOpen=false;applyPerf();if(STAGES[sel].rnd&&isTut!==true)genRandomStage();plats=scaleStage(sel,curK());setBZ();gt=0;tl=(RULE.mode===1&&!tut)?TIMES[RULE.time].s:0;endWhy='';for(const q of plats)if(q.mx){q.x=q.bx+Math.sin(q.ph)*q.mx;q.vx=0;}gimInit();reset();cam.x=480;cam.y=270;cam.z=1;cntd=null;
 if(!tut&&isTut!==true){const m=plats[0];for(const p of players){p.y=m.y-p.h;p.vy=0;p.ground=true;p.on=m;p.jumps=2;p.px=p.x;p.py=p.y;}cntd=prac?null:{t:0,last:-1};}
 state='play';}

/* CPUの安全装置: 向きの固定(左右チラつき防止) + 足場の上で動けなくなったときの脱出 */
function ai(p){
 const c=aiRaw(p);if(p.dummy)return c;
 const a=p.ai,dt=STEP,mvIn=(c.L===1||c.R===1);
 if(mvIn&&p.ground&&!p.ledge&&!p.cling&&!(c.A||c.B||c.Z||c.Q)){
  const d=c.L===1?-1:1;a.ct=(a.ct||0)-dt;
  if(a.cd&&d!==a.cd&&a.ct>0){c.L=a.cd<0?1:0;c.R=a.cd>0?1:0;}
  else{if(d!==a.cd)a.ct=.22;a.cd=d;}}
 else a.ct=(a.ct||0)-dt;
 if(p.ground&&p.stun<=0&&p.atk<0&&!p.sp&&!p.shOn&&p.roll<=0){
  a.mt=(a.mt||0)+(mvIn?dt:0);a.kt=(a.kt||0)+dt;
  if(a.kt>=.6){
   if(a.mt>.4&&Math.abs(p.x-(a.kx===undefined?1e9:a.kx))<10){
    const o=nearest(p);a.us=(a.us||0)+1;a.ut=3;
    let d=o?(o.x<p.x?-1:1):(Math.random()<.5?-1:1);if(a.us%2===0)d=-d;a.ud=d;a.un=.5;}
   a.kt=0;a.mt=0;a.kx=p.x;}
  if(a.un>0){a.un-=dt;c.L=a.ud<0?1:0;c.R=a.ud>0?1:0;c.A=0;c.B=null;c.sm=0;
   if(a.un>.38)c.J=1;if(a.us%3===0&&p.on&&!p.on.solid)c.D=1;}
 }else{a.kt=0;a.mt=0;a.kx=p.x;a.un=0;}
 if(a.ut>0){a.ut-=dt;if(a.ut<=0)a.us=0;}
 return c;}
function nearest(p){let b=null,bd=1e9;for(const q of players){if(q===p||q.ko>0||q.out||ally(p,q))continue;
 /* 近さ + 蓄積ダメージが高い相手を優先して狙う(撃墜しやすい) */
 const d=Math.abs(q.x-p.x)+Math.abs(q.y-p.y)*.5-Math.min(vdm(q),150)*(p.lv>=5?1.4:0);if(d<bd){bd=d;b=q}}return b}
/* ===== CPU AI (強化版) =====
   ・相手の動きを先読みして間合いを管理 / 飛び道具を見て防御・ジャンプ
   ・相手の攻撃の隙を狙う反撃 / 崖際での待ち伏せ(復帰阻止) / 高ダメージ相手に強攻撃でフィニッシュ
   ・連続攻撃(コンボ) / 復帰はジャンプ→上必殺→ブロック設置の順で粘る */
function aiRaw(p){
 const c={L:0,R:0,D:0,J:0,A:0,S:0,B:null,Q:0,blk:0,Z:0,U:0,sm:0},m=plats[0],mid=m.x+m.w/2;
 if(p.dummy)return c;
 const dt=STEP,lv=p.lv||5,F=.42+lv*.14,Rn=Math.random,hi=lv>=6,pro=lv>=8;
 const a=p.ai||(p.ai={sp:1+Rn()*2,up:2,at:.3,sh:0,jc:0,oa:0,rt:0,dir:0,dt:0,mv:0});
 a.sp-=dt;a.up-=dt;a.at-=dt;a.sh-=dt;a.jc-=dt;a.dt-=dt;
 /* 向き判定は不感帯つき: 相手が真上/真下で左右にチラつくのを防ぐ */
 const fd=dx=>{if(Math.abs(dx)>16)a.fd=dx<0?-1:1;return a.fd||p.face||1;},go=d=>{if(d<0)c.L=1;else c.R=1;};
 const ch=r=>Rn()<r*F*dt;/* r=回/秒 (レベルで増減) */
 if(p.ledge){if(p.ledge.t>.3&&ch(4)){if(Rn()<.55)c.J=1;else(p.ledge.s>0?c.L=2:c.R=2);}return c;}
 if(p.cling){if(ch(6))c.J=1;else(p.cling>0?c.R=1:c.L=1);return c;}
 /* --- 場外/復帰 --- */
 const off=((p.x<m.x-5||p.x>m.x+m.w+5)&&p.y+p.h>m.y-50)||p.y+p.h>m.y+8;
 if(off){
  const under=p.x>m.x-20&&p.x<m.x+m.w+20&&p.y>m.y+20;
  if(under)(p.x<mid?c.L=1:c.R=1);else(mid<p.x?c.L=1:c.R=1);
  const low=p.y+p.h>m.y+10,k=2+lv*.9;
  if(p.vy>60&&p.jumps>0&&low&&ch(8+k))c.J=1;
  else if(p.vy>60&&p.jumps<=0&&!p.upu&&p.y+p.h>m.y+(hi?5:30)&&ch(7+k))c.B='u';
  else if(p.vy>180&&(p.upu||p.jumps<=0)&&p.blk>0&&p.y+p.h>m.y+60&&ch(3+lv*.5))c.blk=1;
  return c;}
 const o=nearest(p);
 if(!o){if(Math.abs(mid-p.x)>40)(mid<p.x?c.L=1:c.R=1);return c;}
 const dy=o.y-p.y,oh=vdm(o),pv=hi?.22:.1;
 const px=o.x+(o.vx||0)*pv,rx=px-p.x,ax=Math.abs(o.x-p.x),dir=rx<0?-1:1;
 /* 相手の攻撃の終わりを覚えておく(反撃の隙) */
 if(o.atk>=0||o.sp)a.oa=.42;else a.oa-=dt;
 /* 相手が場外なら崖際で待つ(追って落ちない) */
 const oOff=o.y+o.h>m.y+30&&(o.x<m.x||o.x>m.x+m.w);
 const tx=oOff?clampN(o.x,m.x+34,m.x+m.w-34):px,mdx=tx-p.x,mdir=mdx<0?-1:1;
 const safe=d=>{const q=p.on;if(!p.ground||!q)return true;if(blocks.indexOf(q)>=0)return true;const nx=p.x+d*30;return nx>q.x-4&&nx<q.x+q.w+4;};
 /* --- 飛び道具が来たら防御かジャンプで避ける --- */
 if(lv>=3&&p.ground&&a.sh<=0){for(const s of shots){if(!s.own||s.own===p||ally(p,s.own))continue;
   const sx=p.x-s.x;if(Math.abs(sx)<280&&Math.sign(sx)===Math.sign(s.vx||0)&&Math.abs(p.y+p.h/2-s.y)<56&&ch(6+lv*.4)){if(Rn()<.55){a.sh=.3;}else c.J=1;break;}}}
 /* --- 防御: 相手の攻撃が近い --- */
 if(a.sh>0){c.S=1;return c;}
 if(p.ground&&p.sh>.25&&(o.atk>=0||o.sp)&&ax<115&&Math.abs(dy)<75&&ch(2.4+lv*.15)&&Rn()<(hi?.7:.5)){a.sh=.18+Rn()*.3;c.S=1;return c;}
 /* --- 切り札: 射程内の相手がいればためらわず --- */
 if(p.meter>=100&&ax<520&&ch(1.2+lv*.12)){c.Z=1;return c;}
 const inR=ax<80&&Math.abs(dy)<58;
 /* --- 反撃(相手の攻撃の後の隙) / コンボ継続 --- */
 const punish=a.oa>0&&o.atk<0&&!o.sp&&inR,combo=o.stun>0&&ax<100&&Math.abs(dy)<70;
 if((punish||combo)&&lv>=2&&(a.at<=(combo?.22:0))&&ch(combo?14:10)){
  c.A=1;go(fd(rx));
  const edge=o.x<m.x+110||o.x>m.x+m.w-110;
  if(dy<-40)c.U=1;else if(dy>40&&!p.ground)c.D=1;
  if(oh>(edge?55:95)&&Rn()<(hi?.7:.4))c.sm=1;
  a.at=(combo?.28:.45)+Rn()*.5/F;return c;}
 /* --- 崖際の待ち伏せ: 復帰してくる相手を弾く --- */
 if(oOff){
  const near=Math.abs(o.x-clampN(o.x,m.x,m.x+m.w))<170;
  if(Math.abs(mdx)>22&&safe(mdir))go(mdir);
  else if(near&&ax<110&&dy>-30&&ch(5)){c.A=1;go(fd(rx));if(oh>50)c.sm=1;a.at=.5;}
  else if(near&&p.bcd<=0&&ax<520&&a.sp<=0&&ch(1.2)){c.B='n';go(fd(rx));a.sp=2.2;}
  return c;}
 /* --- 移動(間合い管理) --- */
 const rng=hi?58:66,want=ax>rng;
 if(want){
  if(Math.abs(mdx)>10&&safe(mdir))go(mdir);
  else if(dy>90&&ax<260&&ch(1.5))go(mdir);/* 相手が下なら降りる */
  else if(Math.abs(dy)<70&&ax>130&&ch(4)){c.J=1;go(mdir);}/* 隣の足場へ跳ぶ */
 }else if(o.shOn&&ax<70&&Rn()<.05){/* ガード固めの相手には少し引いて崩す */go(-fd(rx));}
 /* --- 上下の追跡 --- */
 if(dy<-70){
  if(p.ground&&ax<90&&ch(5))c.J=1;
  else if(p.ground&&ax>=90&&ch(.8)&&p.on&&p.on===m)c.J=1;
  else if(!p.ground&&p.jumps>0&&p.vy>-60&&dy<-100&&ch(3.5))c.J=1;}
 if(dy>70&&p.ground&&p.on&&!p.on.solid&&ax<160&&ch(3))c.D=1;
 /* --- 通常攻撃(連打しない/ガード中の相手には控えめ) --- */
 if(inR&&a.at<=0&&ch(o.shOn?1.5:5+lv*.3)){
  c.A=1;go(fd(rx));
  if(dy<-40)c.U=1;else if(dy>40&&!p.ground)c.D=1;
  if(oh>(hi?55:70)&&Rn()<(hi?.45:.3))c.sm=1;
  a.at=.45+Rn()*.8/F;return c;}
 if(a.at>0&&ax<60&&Rn()<.012*F)go(-fd(rx));/* 攻撃後に少し離れる */
 /* --- 固有技(クールダウン制) --- */
 const id=p.ch.id;
 if(a.up<=0&&a.at<=.2&&p.ucd<=0&&ch(.7)&&(id===7||id===11?p.dmg>20&&ax>(id===11?160:220):id===0||id===14?ax<420:id===12||id===16?ax<190&&Math.abs(dy)<90:id===17?ax<150&&Math.abs(dy)<80:ax>60&&ax<330&&Math.abs(dy)<70)){
  c.Q=1;go(fd(rx));a.up=4+Rn()*4;return c;}
 /* --- 必殺技(長めのクールダウン、状況に合う候補からランダム) --- */
 if(a.sp<=0&&a.at<=.2&&ch(.9+lv*.05)){
  const g=p.ground,xc=(p.xcd||0)<=0,lvl=Math.abs(dy)<60,L=[];
  if(g&&xc&&ax<110&&lvl)L.push('xn');
  if(g&&xc&&ax>100&&ax<380)L.push('xu');
  if(g&&xc&&ax>120&&ax<420&&lvl)L.push('xs');
  if(g&&xc&&ax<250)L.push('xd');
  if(p.bcd<=0&&ax>140&&ax<520&&Math.abs(dy)<70)L.push('n');
  if(p.bcd<=0&&!g&&dy>40&&ax<300)L.push('n');
  if(ax>90&&ax<240&&Math.abs(dy)<50)L.push('s');
  if(!g&&ax>60&&ax<260&&dy>-20&&dy<200&&o.x>m.x&&o.x<m.x+m.w)L.push('s');
  if(!g&&dy>50&&ax<50&&p.x>m.x&&p.x<m.x+m.w)L.push('d');
  if(g&&ax<70&&Math.abs(dy)<40)L.push('d');
  if(dy<-90&&ax<60)L.push('u');
  if(L.length){c.B=L[(Rn()*L.length)|0];go(fd(rx));a.sp=(2.8+Rn()*3.2)/(.6+lv*.08);}}
 return c;
}
function hurt(a,t,o){o=o||{};if(a!==t&&ally(a,t))return false;
 if(a!==t&&t.barN>0&&t.barT>0){t.barN--;spark(t.x,t.y+24,'#5fe0ff');t.mn='バリア!';t.mnt=.6;return false;}
 const dir=o.dir!==undefined?o.dir:(Math.sign(t.x-a.x)||a.face),sm=o.sm!==undefined?o.sm:a.smash,
 base=(o.b!==undefined?o.b:(a.smash?13:6))*a.ch.pow*(a.powT>0?(a.powM||1.5):1),d=Math.round(base*(.85+Math.random()*.3)*10)/10;
 if(t.shOn&&t.stun<=0){t.sh-=d*.03;t.vx+=dir*120;spark(t.x,t.y+24,'#8ff');return false;}
 if(!o.nm&&mFin()>0){a.meter=Math.min(100,a.meter+d*METER.dealt*mFin());t.meter=Math.min(100,t.meter+d*METER.taken*mFin());}
 t.ledge=null;t.cling=0;t.sj=0;t.frz=0;
 t.dmg+=d;if(a.vpT>0&&a!==t)a.dmg=Math.max(0,a.dmg-d*(a.vpM||.5));a.dd=(a.dd||0)+d;t.tk=(t.tk||0)+d;if(a&&a!==t){t.lh=a;t.lht=6;}{const e1=vdm(t),d1=hpOn()?d*100/hpMax():d;if(e1>100&&e1-d1<=100)burnIgnite(t);}t.hs=.45;t.hamp=Math.min(7,2+d*.35);t.pst=.55;t.pamp=Math.min(16,5+d*.9);if(tut&&a.i===0&&t.i===1)tut.hits++;if(touchMode&&!t.cpu&&navigator.vibrate){try{navigator.vibrate(Math.min(70,15+d*3));}catch(e){}}playHit(sm);
 const k0=o.k0!==undefined?o.k0:(a.smash?480:300),ks=o.ks!==undefined?o.ks:(a.smash?10:6),
 kb=(k0*KB0+kbDmg(t)*ks*KBS)*(tut?1:KBMS[RULE.kbm])*(a.kbT>0?(a.kbM||1):1)/(t.ch.wt*(t.hvT>0?(t.hvM||1):1)),ang=o.ang!==undefined?o.ang:(a.smash?.75:.6);
 t.vx=dir*kb*Math.cos(ang);t.vy=-kb*Math.sin(ang);
 t.stun=.2+kb/3200;t.ground=false;t.y-=2;t.atk=-1;t.sp='';t.roll=0;t.shOn=false;
 shake=Math.max(shake,sm?.2:.08);hitFx(t.x,t.y+t.h/2,o.fx||(sm?'star':'spark'),dir,a.ch.col,o.pw||0);if((o.pw||0)>.6)slow=Math.max(slow,.12);
 return true;
}

