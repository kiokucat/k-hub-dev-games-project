const cv=document.getElementById('c'),ctx=cv.getContext('2d'),WW=960,WH=540;
let W=960,H=540;
let LITE=0,LITE_A=0,FINL=0;let dprCap=2;function resize(){const d=Math.min(dprCap,window.devicePixelRatio||1);W=window.innerWidth;H=window.innerHeight;cv.width=Math.round(W*d);cv.height=Math.round(H*d);cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(d,0,0,d,0,0);}
resize();addEventListener('resize',resize);
const keys={},pressed={};try{tcHide=localStorage.getItem('smashTcHide')==='1';}catch(e){}
function tcToggle(){tcHide=!tcHide;try{localStorage.setItem('smashTcHide',tcHide?'1':'0');}catch(e){}}
let shots=[],quakes=[],fx=[],tcmd={},touchMode=false,tcOn=false,lastHb='',msOK=false;const UI=[];let VT={ox:0,oy:0,u:1};
const PT={x:-1,y:-1};addEventListener('pointermove',e=>{PT.x=e.clientX;PT.y=e.clientY;});
let keyCfg=null,helpOpen=false,helpTab=0,helpScroll=0,helpMax=0,paused=false,tut=null,tutBk=null,prac=false,pracBk=null,pracMax=false,pracIdle=false,pracNp=null,pracSel=null,tcHide=false,trT=0,prevSt='title',helpRect=null;
const SIZES=[{n:'小',k:.8},{n:'標準',k:1},{n:'大',k:1.5},{n:'特大',k:2}];
const FINS=[{n:'なし',m:0},{n:'ゆっくり',m:.6},{n:'ふつう',m:1},{n:'はやい',m:1.8}];
/* 切り札ゲージ: 自然増加/秒, 与ダメ倍率, 被ダメ倍率 (旧: 1.4 / 1.0 / 0.65 → かなり遅く) */
const METER={pas:.35,dealt:.5,taken:.35};
/* ノックバック倍率: 基本の飛び / ダメージ%ぶんの伸び (旧: 1.0 / 1.0) */
const KB0=1.8,KBS=1.2;
/* 切り札中の攻撃封印: 'all'=全員 / 'owner'=発動者のみ */
const FINAL_LOCK='all';
const TIMES=[{n:'1分',s:60},{n:'2分',s:120},{n:'3分',s:180},{n:'5分',s:300},{n:'10分',s:600}];
const KBMS=[.5,.75,1,1.25,1.5,2],HDS=[0,10,20,30,50,70,100,150],SERS=[1,3,5,7],SMT=['同じ','ランダム','順番'];
const HPS=[10,30,50,80,100,150,200,250,300,500,750,999];/* 体力制の最大HP */
const BZS=[{n:'とても狭い',k:.55},{n:'狭い',k:.75},{n:'標準',k:1},{n:'広い',k:1.3},{n:'とても広い',k:1.7}];/* デスライン(場外判定)の大きさ倍率 */
const RULE={stocks:3,size:1,fin:2,mode:0,time:2,inf:false,items:true,gim:true,lite:0,blk:3,kbm:2,hd:0,ser:0,smt:0,hp:4,bz:2};
try{const r=JSON.parse(localStorage.getItem('smashRule')||'{}');if(r.stocks>=1&&r.stocks<=10)RULE.stocks=r.stocks|0;if(r.size>=0&&r.size<SIZES.length)RULE.size=r.size|0;if(r.fin>=0&&r.fin<FINS.length)RULE.fin=r.fin|0;if(r.mode===1||r.mode===2)RULE.mode=r.mode;if(r.time>=0&&r.time<TIMES.length)RULE.time=r.time|0;if(r.inf===true&&RULE.mode===1)RULE.inf=true;if(r.items===false)RULE.items=false;if(r.gim===false)RULE.gim=false;if(r.lite===1||r.lite===2)RULE.lite=r.lite;if(r.blk>=0&&r.blk<=10)RULE.blk=r.blk|0;if(r.kbm>=0&&r.kbm<KBMS.length)RULE.kbm=r.kbm|0;if(r.hd>=0&&r.hd<HDS.length)RULE.hd=r.hd|0;if(r.ser>=0&&r.ser<SERS.length)RULE.ser=r.ser|0;if(r.smt>=0&&r.smt<SMT.length)RULE.smt=r.smt|0;if(r.hp>=0&&r.hp<HPS.length)RULE.hp=r.hp|0;if(r.bz>=0&&r.bz<BZS.length)RULE.bz=r.bz|0;}catch(e){}
LITE=RULE.lite;
function saveRule(){try{localStorage.setItem('smashRule',JSON.stringify(RULE));}catch(e){}try{if(state==='ruleedit'&&ruleList[ruleSel]){ruleList[ruleSel].r=ruleNorm(RULE);saveRuleList();}}catch(e){}}
const mFin=()=>FINS[RULE.fin].m,curK=()=>SIZES[RULE.size].k;
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
/* ===== ルール選択(保存ルール一覧) ===== */
const RULE_DEF={stocks:3,size:1,fin:2,mode:0,time:2,inf:false,items:true,gim:true,lite:0,blk:3,kbm:2,hd:0,ser:0,smt:0,hp:4,bz:2};
let ruleList=[],ruleSel=0;
function ruleNorm(r){const o=Object.assign({},RULE_DEF,r||{});o.stocks=clampN(o.stocks|0,1,10);o.size=clampN(o.size|0,0,SIZES.length-1);o.fin=clampN(o.fin|0,0,FINS.length-1);o.time=clampN(o.time|0,0,TIMES.length-1);o.mode=o.mode===1?1:o.mode===2?2:0;o.inf=o.inf===true&&o.mode===1;o.items=o.items!==false;o.gim=o.gim!==false;o.lite=clampN(o.lite|0,0,2);o.blk=clampN(o.blk|0,0,10);o.kbm=clampN(o.kbm|0,0,KBMS.length-1);o.hd=clampN(o.hd|0,0,HDS.length-1);o.ser=clampN(o.ser|0,0,SERS.length-1);o.smt=clampN(o.smt|0,0,SMT.length-1);o.hp=clampN(o.hp|0,0,HPS.length-1);o.bz=clampN(o.bz|0,0,BZS.length-1);return o;}
function ruleDefaults(){return[
 {name:'標準ルール',r:ruleNorm({})},
 {name:'タイム制 3分',r:ruleNorm({mode:1,time:2,inf:true})},
 {name:'1本勝負(残機1)',r:ruleNorm({stocks:1})},
 {name:'アイテムなし',r:ruleNorm({items:false,gim:false})},
 {name:'大ステージ',r:ruleNorm({size:2,stocks:5,blk:5})}];}
function saveRuleList(){try{localStorage.setItem('smashRuleList',JSON.stringify({list:ruleList,sel:ruleSel}));}catch(e){}}
try{const o=JSON.parse(localStorage.getItem('smashRuleList')||'null');if(o&&Array.isArray(o.list)&&o.list.length){ruleList=o.list.slice(0,18).map(x=>({name:String((x&&x.name)||'ルール').slice(0,14),r:ruleNorm(x&&x.r)}));ruleSel=clampN(o.sel|0,0,ruleList.length-1);}}catch(e){}
if(!ruleList.length){ruleList=ruleDefaults();ruleSel=0;}
function chgRule(k,d){
 if(k==='lite'){RULE.lite=(RULE.lite+1)%3;setLite();}
 else if(k==='items'){RULE.items=!RULE.items;}
 else if(k==='gim'){RULE.gim=!RULE.gim;}
 else if(k==='blk'){RULE.blk=clampN(RULE.blk+d,0,10);}
 else if(k==='mode'){RULE.mode=(RULE.mode+(d<0?2:1))%3;if(RULE.mode!==1)RULE.inf=false;}
 else if(k==='time'){RULE.time=clampN(RULE.time+d,0,TIMES.length-1);}
 else if(k==='stocks'){
  if(RULE.inf){if(d<0)RULE.inf=false;}
  else if(d>0&&RULE.stocks>=10){if(RULE.mode===1)RULE.inf=true;}
  else RULE.stocks=clampN(RULE.stocks+d,1,10);}
 else{const lim={size:[0,SIZES.length-1],fin:[0,FINS.length-1],kbm:[0,KBMS.length-1],hd:[0,HDS.length-1],ser:[0,SERS.length-1],smt:[0,SMT.length-1],hp:[0,HPS.length-1],bz:[0,BZS.length-1]}[k];RULE[k]=clampN(RULE[k]+d,lim[0],lim[1]);if(k==='size')applyPerf();}
 saveRule();}
/* ステージが大きいほど描画解像度の上限を下げて軽くする */
function applyPerf(){const k=curK();let c=k>=2?1.25:k>=1.5?1.5:2;if(LITE>=1||window.SMASH_ONLINE)c=1;if(c!==dprCap){dprCap=c;resize();}}
applyPerf();
addEventListener('keydown',e=>{if(keyCfg){e.preventDefault();if(!e.repeat)cfgKey(e.code);return;}if(!keys[e.code])pressed[e.code]=true;keys[e.code]=true;
 if(e.code.startsWith('Arrow')||e.code==='Space'||e.code==='F1'||e.code==='F2'||e.code==='F3'||e.code==='F4')e.preventDefault();
 const m=/^Digit([1-4])$/.exec(e.code);if(m&&!tut&&!prac&&!helpOpen&&!paused){const n=m[1]-1;cpuF[n]=!cpuF[n];if(players[n])players[n].cpu=cpuF[n];}
 if(state==='setup'&&!helpOpen&&e.code==='KeyU'&&cur>0){uploadTarget=slotChar[cur-1];fileIn.click();}
 if(state==='setup'&&!helpOpen&&e.code==='KeyM')multiIn.click();audioInit();});
addEventListener('keyup',e=>{keys[e.code]=false});

const STAGES=[
 {name:'天空の遺跡',th:{a:'#5fb4f5',b:'#cfe9fb',c:'#eaf6ff',mtn:'#7e9fc4',water:'#4aa3d8'},plats:[{x:200,y:410,w:560,h:96,solid:true},{x:40,y:290,w:180,h:10},{x:740,y:290,w:180,h:10},{x:380,y:170,w:200,h:10}]},
 {name:'夕焼けの平原(フラット)',th:{a:'#ff8a5b',b:'#ffc58a',c:'#ffe9c9',mtn:'#b0627a',water:'#e0825a'},plats:[{x:160,y:410,w:640,h:96,solid:true}]},
 {name:'夜空の浮遊塔',th:{a:'#0b1030',b:'#2a2f6b',c:'#4b4a8a',mtn:'#2a2f5a',water:'#1c2a5e',night:true},plats:[{x:290,y:410,w:380,h:96,solid:true},{x:140,y:320,w:150,h:10},{x:670,y:320,w:150,h:10},{x:385,y:245,w:190,h:10},{x:300,y:140,w:130,h:10},{x:530,y:140,w:130,h:10}]},
 S('ファイナルフィールド(終点)',th('#05020f','#1a0f3a','#35206e','#1a0f3a','#10082a',1),{x:250,y:400,w:460},[]),
 S('三つの小島',th('#7ec8ff','#d6f0ff','#fff7e0','#8fb0d0','#4aa3d8'),{x:340,y:410,w:280},[{x:80,y:360,w:170},{x:710,y:360,w:170},{x:400,y:270,w:160},{x:230,y:200,w:120},{x:610,y:200,w:120}]),
 S('ピラミッド遺跡',th('#f7c97e','#ffe2a6','#fff0cc','#c9955a','#d9a35e'),{x:200,y:410,w:560},[{x:260,y:320,w:440},{x:340,y:230,w:280},{x:420,y:140,w:120}]),
 S('雲の階段',th('#9fd3ff','#e6f4ff','#ffffff','#b8d4ee','#7fb8e8'),{x:330,y:420,w:300},[{x:40,y:360,w:140},{x:200,y:300,w:130},{x:380,y:240,w:200},{x:630,y:300,w:130},{x:780,y:360,w:140},{x:90,y:230,w:110},{x:760,y:230,w:110}]),
 S('往復エレベーター',th('#ffb36b','#ffd9a0','#fff0d6','#c97a5a','#e29a62'),{x:240,y:410,w:480},[{bx:300,y:300,w:140,mx:150,sp:1.2,ph:0},{bx:660,y:300,w:140,mx:150,sp:1.2,ph:3.14},{x:400,y:190,w:160}]),
 S('氷の洞窟',th('#bfe9ff','#e8f8ff','#ffffff','#9fc6e0','#6fb5d8'),{x:220,y:410,w:520},[{x:100,y:320,w:140},{x:720,y:320,w:140},{x:300,y:250,w:150},{x:510,y:250,w:150},{x:405,y:150,w:150}]),
 S('火山の火口',th('#2b0b0b','#7a1f0a','#d9531e','#3a1410','#c8380f'),{x:290,y:410,w:380},[{x:90,y:330,w:160},{x:710,y:330,w:160},{bx:480,y:240,w:180,mx:200,sp:1.5,ph:0}]),
 S('森の枝道',th('#7ec97e','#c9f0b4','#eaffd9','#4f8f5a','#3aa07a'),{x:250,y:410,w:460},[{x:60,y:340,w:120},{x:230,y:290,w:100},{x:410,y:230,w:140},{x:630,y:290,w:100},{x:780,y:340,w:120},{x:140,y:190,w:100},{x:720,y:190,w:100},{x:430,y:120,w:100}]),
 S('宇宙ステーション',th('#05061a','#1a1f4a','#2d2a6e','#1a1f4a','#10143a',1),{x:280,y:410,w:400},[{bx:480,y:320,w:150,mx:260,sp:.9,ph:0},{x:100,y:260,w:150},{x:710,y:260,w:150},{x:405,y:170,w:150}]),
 S('砂漠のオアシス',th('#ffd27a','#ffe9b0','#fff6dc','#d9a35e','#4aa3d8'),{x:160,y:410,w:640},[{x:300,y:310,w:140},{x:520,y:310,w:140},{x:410,y:210,w:140}]),
 S('ツインタワー',th('#6aa8ff','#bcd8ff','#eaf3ff','#7e9fc4','#4aa3d8'),{x:340,y:410,w:280},[{x:80,y:330,w:140},{x:80,y:240,w:140},{x:80,y:150,w:140},{x:740,y:330,w:140},{x:740,y:240,w:140},{x:740,y:150,w:140},{x:400,y:230,w:160}]),
 S('水上の桟橋',th('#6fd0ff','#bff0ff','#e8fbff','#4a9ec0','#2a7fb8'),{x:130,y:430,w:700},[{x:230,y:340,w:130},{x:600,y:340,w:130},{x:415,y:250,w:130}]),
 S('空の大橋',th('#ff9ad5','#ffd0e8','#fff0f8','#c26fa0','#e87fb8'),{x:60,y:410,w:840},[{x:380,y:300,w:200}]),
 S('カオス足場',th('#2b1055','#5b2a9e','#c26bd6','#3a1c70','#2a1050',1),{x:300,y:420,w:360},[{bx:200,y:330,w:130,mx:120,sp:1.1,ph:0},{bx:760,y:330,w:130,mx:120,sp:1.1,ph:2},{bx:480,y:250,w:140,mx:260,sp:.8,ph:1},{bx:350,y:160,w:120,mx:120,sp:1.4,ph:4},{bx:610,y:160,w:120,mx:120,sp:1.4,ph:1}]),
 S('虹の彼方',th('#ff9ad5','#ffe29a','#a0ffe1','#b58ce0','#7fd0e8'),{x:230,y:410,w:500},[{x:90,y:330,w:150},{x:720,y:330,w:150},{x:300,y:250,w:130},{x:530,y:250,w:130},{x:410,y:170,w:140}]),
S('海底神殿',th('#0a3d6b','#1d78a8','#4fc3d9','#14507a','#0f6fa0'),{x:230,y:410,w:500},[{x:110,y:320,w:140},{x:710,y:320,w:140},{x:400,y:240,w:160},{x:300,y:150,w:110},{x:550,y:150,w:110}]),
S('雪山の頂',th('#8fc1e8','#e3f2fb','#ffffff','#9fb8cc','#bcd9ea'),{x:300,y:410,w:360},[{x:90,y:340,w:150},{x:720,y:340,w:150},{x:380,y:250,w:200},{x:440,y:150,w:80}]),
S('蒸気の工場',th('#4a3b30','#8a6a4a','#c9a06a','#5a4636','#7a5a3a'),{x:260,y:410,w:440},[{bx:200,y:320,w:130,mx:100,sp:1.3,ph:0},{bx:760,y:320,w:130,mx:100,sp:1.3,ph:3},{x:400,y:230,w:160},{bx:480,y:140,w:120,mx:180,sp:1,ph:1}]),
S('黄昏の城壁',th('#3a2a5a','#c0587a','#ffb877','#4a2f5e','#b44a6a'),{x:170,y:410,w:620},[{x:200,y:310,w:120},{x:640,y:310,w:120},{x:420,y:220,w:120},{x:170,y:210,w:80},{x:710,y:210,w:80}]),
S('星屑の回廊',th('#04051a','#1b1b5a','#4a2a8a','#1a1650','#0e1244',1),{x:350,y:420,w:260},[{x:60,y:350,w:150},{x:750,y:350,w:150},{x:230,y:270,w:130},{x:600,y:270,w:130},{x:405,y:190,w:150},{x:300,y:110,w:100},{x:560,y:110,w:100}]),
S('密林の遺跡',th('#2f7a4a','#8fd18a','#d9f5c2','#2e6a46','#2f8f6a'),{x:210,y:410,w:540},[{x:100,y:330,w:130},{x:730,y:330,w:130},{x:290,y:260,w:160},{x:510,y:260,w:160},{x:400,y:160,w:160}]),
S('溶岩の橋',th('#2a0808','#8a2208','#ff7a2a','#3a1008','#d9430f'),{x:150,y:410,w:660},[{x:300,y:320,w:120},{x:540,y:320,w:120},{bx:480,y:220,w:140,mx:220,sp:1.2,ph:0}]),
S('雲海の大闘技場',th('#7fb8ff','#d6ecff','#ffffff','#a8c8ee','#8fc0f0'),{x:80,y:410,w:800},[{x:150,y:310,w:140},{x:670,y:310,w:140},{x:400,y:230,w:160},{x:270,y:140,w:120},{x:570,y:140,w:120}]),
S('小さな浮島',th('#ffc4e0','#fff0c9','#e8fff0','#c9a0d0','#7fd0e8'),{x:400,y:410,w:160},[{x:230,y:330,w:110},{x:620,y:330,w:110},{x:410,y:240,w:140}]),
S('ジグザグ塔',th('#6a6aff','#b0b0ff','#e8e8ff','#7a7ac0','#5a5ac0'),{x:300,y:410,w:360},[{x:100,y:340,w:130},{x:730,y:340,w:130},{x:230,y:270,w:130},{x:600,y:270,w:130},{x:100,y:200,w:130},{x:730,y:200,w:130},{x:410,y:150,w:140}])];
let gt=0;
function th(a,b,c,m,w,n){return{a,b,c,mtn:m,water:w,night:!!n};}
function S(name,t,main,soft){return{name,th:t,plats:[Object.assign({solid:true},main,{h:96}),...soft.map(q=>Object.assign({h:10},q,q.bx!==undefined?{x:q.bx}:{}))]};}
