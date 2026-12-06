/* ===== オリジナルのブロックモデル(外部ファイル不要) =====
   箱(キューブ)の組み合わせをCanvasに立体描画する。x=左右 y=上 z=正面。 */
const BX=(x,y,z,w,h,d,c,dec)=>({x,y,z,w,h,d,c,dec});
function mkModel(o){
 const leg=s=>({pv:[4*s,13,0],bx:[BX(4*s,0,.5,7.6,4,10,o.boots),BX(4*s,4,0,7.2,9,8.4,o.pants)]});
 const arm=s=>({pv:[11.2*s,27,0],bx:[BX(11.2*s,13,0,6,5,7,o.hand||o.skin),BX(11.2*s,18,0,6.4,10,7.6,o.sleeve||o.shirt)]});
 const M={legR:leg(-1),legL:leg(1),armR:arm(-1),armL:arm(1),
  body:{pv:[0,13,0],bx:[BX(0,13,0,16,15,10,o.shirt,o.bodyDec||[])]},
  head:{pv:[0,28,0],bx:[BX(0,28,0,22,21,19,o.skin,o.face||[])]}};
 for(const k in(o.add||{}))M[k].bx.push(...o.add[k]);
 return M;
}
const eyes=(c,w)=>[['f',4,9,4,5,'#ffffff'],['f',14,9,4,5,'#ffffff'],['f',5.5,10.5,2.5,3.5,c],['f',14,10.5,2.5,3.5,c]];
const hammer=[BX(-11.2,14,9,2.6,2.6,13,'#8a5a32'),BX(-11.2,9.5,19,9,11,7,'#9aa3ad',[['r',1,1,5,2,'#c9d0d8']])];
const MODELS=[
 /* 鍛冶屋 */ mkModel({skin:'#d9a074',shirt:'#c93f45',pants:'#4a4650',boots:'#2d2622',
  bodyDec:[['f',3,3,10,12,'#7a4a2a'],['f',4,0,2,3,'#7a4a2a'],['f',10,0,2,3,'#7a4a2a'],['f',6,8,4,3,'#5b351d']],
  face:[...eyes('#2b1a10'),['f',3,7,6,1.6,'#4a2a18'],['f',13,7,6,1.6,'#4a2a18']],
  add:{head:[BX(0,28,10.6,14,5,2.2,'#4a2a18'),BX(0,49,0,23,5,20,'#ff5a5f',[['f',3,1,4,2,'#ffd0d2'],['f',14,2,4,2,'#ffd0d2']]),BX(0,45,-11,8,6,3,'#ff5a5f')],armR:hammer}}),
 /* 漁師 */ mkModel({skin:'#e8bb93',shirt:'#2f6fb5',pants:'#243a5e',boots:'#1d1d24',
  bodyDec:[['f',7,0,2,15,'#1f4f86'],['f',4,3,2,2,'#ffd23f'],['f',4,8,2,2,'#ffd23f']],
  face:eyes('#1c2c44'),
  add:{head:[BX(0,28,10.8,18,7,2.6,'#e9eef2'),BX(0,49,0,31,3,28,'#4db8ff'),BX(0,52,0,19,7,17,'#4db8ff',[['f',0,5,19,2,'#1f4f86']])],
   armR:[BX(-11.2,14,12,1.8,1.8,20,'#8a5a32'),BX(-11.2,15.8,22,1.6,14,1.6,'#a9774a'),BX(-11.2,19,25,.7,11,.7,'#e9eef2'),BX(-11.2,17,25,2.4,2.4,2.4,'#ff5a5f')]}}),
 /* 木こり */ mkModel({skin:'#c98d62',shirt:'#3f9a55',pants:'#6b4a30',boots:'#33251a',
  bodyDec:[['f',3,0,2,15,'#256b38'],['f',11,0,2,15,'#256b38'],['f',0,4,16,2,'#256b38'],['f',0,11,16,2,'#7a5233']],
  face:eyes('#20140c'),
  add:{head:[BX(0,28,10.6,22,8,2.4,'#6b3d1f',[['f',8,1,6,2,'#3d2111']]),BX(0,49,0,23,7,20,'#5fd97a',[['f',0,4.5,23,2.5,'#2f8a48']]),BX(0,56,0,7,5,7,'#eafbe9')],
   armR:[BX(-11.2,14,10,2.6,2.6,15,'#a9774a'),BX(-11.2,13,18.5,2.8,13,4,'#8d98a3'),BX(-11.2,17,23,2,9,5,'#d5dde4')]}}),
 /* 鉱夫 */ mkModel({skin:'#a8714c',shirt:'#6d737d',pants:'#4c515b',boots:'#2b2b2f',sleeve:'#e8b52a',
  bodyDec:[['f',2,0,3,7,'#e8b52a'],['f',11,0,3,7,'#e8b52a'],['f',2,7,12,8,'#e8b52a'],['f',6,9,4,3,'#b8891a']],
  face:[...eyes('#1a100a'),['f',2,15,3,2,'#6a4630'],['f',9,17,5,1.6,'#5a2f22']],
  add:{head:[BX(0,49,0,25,6,22,'#ffd23f'),BX(0,55,0,17,4,15,'#ffd23f'),BX(0,49.5,12.2,7,6,3,'#7c838c',[['f',1.5,1,4,4,'#fffbd0']])],
   armR:[BX(-11.2,14,10,2.6,2.6,15,'#8a5a32'),BX(-11.2,8,18.5,3,16,3.4,'#aeb8c2'),BX(-11.2,23,16,2.6,3,4,'#d5dde4'),BX(-11.2,6,16,2.6,3,4,'#d5dde4')]}}),
 /* 錬金術師 */ mkModel({skin:'#efc9a8',shirt:'#7a43c4',pants:'#4b2a7e',boots:'#2a1a40',
  bodyDec:[['f',6,0,4,15,'#b46bff'],['f',0,10,16,2.4,'#e8c14a'],['f',7,10,2,2.4,'#fff2b0']],
  face:[['f',3,8,7,7,'#3a2a50'],['f',12,8,7,7,'#3a2a50'],['f',10,10,2,1.4,'#3a2a50'],['f',4.2,9.2,4.6,4.6,'#c8f4ff'],['f',13.2,9.2,4.6,4.6,'#c8f4ff'],['f',6,10.5,2,2.5,'#2a1a40'],['f',14,10.5,2,2.5,'#2a1a40'],['f',8,17,6,1.6,'#a8655a']],
  add:{head:[BX(0,32,-11.2,22,14,3,'#e8e4f4'),BX(0,49,0,29,2.6,26,'#5a2f9a'),BX(0,51.6,0,18,6,16,'#7a43c4',[['f',0,3,18,2,'#e8c14a']]),BX(0,57.6,-1,12,6,11,'#7a43c4'),BX(0,63.6,-3,6,6,6,'#b46bff')],
   armR:[BX(-11.2,12,6.5,6,8,6,'#6dffb0',[['f',1,1,2,3,'#e2fff0']]),BX(-11.2,20,6.5,3,3,3,'#d8c9a8')]}}),
 /* 爆破技師 */ mkModel({skin:'#8a5a3c',shirt:'#e8801c',pants:'#3d4048',boots:'#22242a',sleeve:'#44474f',hand:'#5b3a24',
  bodyDec:[['f',6,0,4,15,'#33363d'],['f',1,8,4,5,'#ffb35c'],['f',11,8,4,5,'#ffb35c'],['f',0,13,16,2,'#2a2c32']],
  face:[...eyes('#140c08'),['f',7,16,8,2,'#ffffff']],
  add:{head:[BX(0,49,0,23,4,20,'#241c1c'),BX(-6,53,1,7,5,8,'#241c1c'),BX(3,53,-2,8,7,8,'#241c1c'),BX(-5.5,43.5,10.8,8,6,2.4,'#ff9d2e',[['f',1.5,1.2,5,3.6,'#9fe8ff']]),BX(5.5,43.5,10.8,8,6,2.4,'#ff9d2e',[['f',1.5,1.2,5,3.6,'#9fe8ff']])],
   body:[BX(0,15,-8.2,13,12,6,'#6b4a30')],
   armR:[BX(-11.2,10,7,8,8,8,'#2b2e38',[['f',1.4,1.4,2.4,2.4,'#8a90a0']]),BX(-11.2,18,7,1.6,3,1.6,'#d8b878'),BX(-11.2,21,7,2.6,2.6,2.6,'#ffd23f')]}}),
 /* 氷の探検家 */ mkModel({skin:'#f0cdb0',shirt:'#1fb8aa',pants:'#2c4a63',boots:'#e8f4f8',hand:'#d9f6ff',
  bodyDec:[['f',7,0,2,15,'#e8fbff'],['f',0,12,16,3,'#e8fbff'],['f',2,5,4,3,'#12877c'],['f',10,5,4,3,'#12877c']],
  face:[...eyes('#12607a'),['f',2.5,15,3,2,'#f2a0a0'],['f',16.5,15,3,2,'#f2a0a0']],
  add:{head:[BX(0,49,0,27,5,23,'#38e0d0'),BX(0,46,10.8,25,3,2.6,'#ffffff'),BX(-12.6,30,0,3,19,20,'#38e0d0'),BX(12.6,30,0,3,19,20,'#38e0d0'),BX(0,30,-11.2,23,19,3,'#38e0d0'),BX(0,54,-2,10,4,10,'#ffffff')],
   body:[BX(0,25.2,5.8,18,4,2,'#ff7a5c')],
   armR:[BX(-11.2,8,8,2.4,28,2.4,'#7a8fa8'),BX(-11.2,36,8,6,8,6,'#bff4ff',[['f',1,1,2,4,'#ffffff']])]}}),
 /* 農家 */ mkModel({skin:'#f2c49c',shirt:'#ff7ac8',pants:'#8a4a6e',boots:'#6b3a24',
  bodyDec:[['f',3,4,10,11,'#fff4f8'],['f',4,0,2,4,'#fff4f8'],['f',10,0,2,4,'#fff4f8'],['f',6,8,4,3,'#ffb8dc']],
  face:[...eyes('#5a2038'),['f',2.5,15,3,2,'#ff8fa0'],['f',16.5,15,3,2,'#ff8fa0'],['f',8.5,16.5,5,1.6,'#a8484a'],['f',0,0,22,3.5,'#c2487c']],
  add:{head:[BX(-13.6,29,-1,5,16,8,'#c2487c'),BX(13.6,29,-1,5,16,8,'#c2487c'),BX(0,32,-11,22,15,3,'#c2487c'),BX(0,49,0,34,2.6,30,'#e8c66a'),BX(0,51.6,0,19,7,17,'#e8c66a',[['f',0,4,19,3,'#ff7ac8']])],
   armR:[BX(-11.2,14,12,2.4,2.4,19,'#a9774a'),BX(-11.2,8,22,8,8,2.6,'#8d98a3')]}}),
 /* 騎士 */ mkModel({skin:'#e8bb93',shirt:'#8e9bb0',pants:'#5b6578',boots:'#3b4252',sleeve:'#a8b5c9',hand:'#6b7686',
  bodyDec:[['f',2,2,12,11,'#c3ccd9'],['f',7,0,2,15,'#c9a227'],['f',0,13,16,2,'#7a4a2a']],
  face:eyes('#1c2c44'),
  add:{head:[BX(0,45,0,24,8,21,'#b8c4d6'),BX(0,53,-1,4,9,14,'#e11d48'),BX(-12.4,30,0,2.6,16,18,'#b8c4d6'),BX(12.4,30,0,2.6,16,18,'#b8c4d6'),BX(0,32,10.4,3,12,2,'#b8c4d6')],
   armR:[BX(-11.2,14,9,2.6,2.6,6,'#6b4a2a'),BX(-11.2,12.4,15,9,5.4,2,'#c9a227'),BX(-11.2,13.6,17,2.4,2.8,22,'#e2e8f0')],
   armL:[BX(14.4,7,3,3,22,15,'#3b82f6',[['r',2,3,11,15,'#fde047']])]}}),
 /* 忍者 */ mkModel({skin:'#e8bb93',shirt:'#2b3350',pants:'#232a42',boots:'#14182a',sleeve:'#2b3350',hand:'#1f2640',
  bodyDec:[['f',0,0,16,3,'#e11d48'],['f',0,12,16,3,'#e11d48']],
  face:eyes('#111827'),
  add:{head:[BX(0,41,0,23.4,9,20.4,'#1f2640',[['f',0,3.5,23.4,2.6,'#e11d48']]),BX(0,28,.2,22.6,7,19.8,'#2b3350'),BX(0,43,-11.5,6,5,3,'#e11d48'),BX(0,38,-12.5,3,10,3,'#e11d48')],
   body:[BX(0,6,-8,4,24,3,'#9aa3ad'),BX(0,26,-8.4,5,3,3,'#e11d48')],
   armR:[BX(-11.2,14,9,2.2,2.2,5,'#1f2640'),BX(-11.2,13.5,14,2,3.2,18,'#cfd6e0')]}}),
 /* 海賊 */ mkModel({skin:'#d9a074',shirt:'#f1f5f9',pants:'#3b2f2f',boots:'#2d2622',sleeve:'#f1f5f9',hand:'#d9a074',
  bodyDec:[['f',0,3,16,2,'#c0392b'],['f',0,8,16,2,'#c0392b'],['f',0,13,16,2,'#2a1a10'],['f',6,12.6,4,2.4,'#d4a017']],
  face:[...eyes('#2b1a10'),['f',3,8,7,7,'#111111'],['f',0,3,22,1.6,'#111111']],
  add:{head:[BX(0,49,0,30,4,22,'#1f2937'),BX(0,53,0,22,6,18,'#1f2937',[['f',8,1.5,6,3,'#f1f5f9']]),BX(0,28,10.4,14,5,2.2,'#2b1a10')],
   armR:[BX(-11.2,14,8,2.4,3,10,'#5a3a22'),BX(-11.2,15,18,2,2,8,'#444a55'),BX(-11.2,13,8,2.4,4,3,'#d4a017')]}}),
 /* 医者 */ mkModel({skin:'#f2c49c',shirt:'#f8fafc',pants:'#3b6b7a',boots:'#e2e8f0',sleeve:'#f8fafc',hand:'#f2c49c',
  bodyDec:[['f',7,0,2,15,'#cbd5e1'],['f',10,3,4,1.2,'#ef4444'],['f',11.4,1.6,1.2,4,'#ef4444']],
  face:eyes('#14323a'),
  add:{head:[BX(0,49,0,23,4,20,'#6ee7b7',[['f',9,1,5,2,'#ef4444']]),BX(0,28,10.4,16,7,2,'#a7f3d0'),BX(0,44,10.5,6,5,2,'#cbd5e1')],
   body:[BX(0,21,5.6,10,2,1.6,'#334155')],
   armR:[BX(-11.2,14,9,3,3,10,'#e2e8f0'),BX(-11.2,14.4,19,1,2,9,'#94a3b8')]}}),
 /* 吟遊詩人 */ mkModel({skin:'#efc9a8',shirt:'#c026d3',pants:'#fde68a',boots:'#7c2d12',sleeve:'#e879f9',hand:'#efc9a8',
  bodyDec:[['f',6,0,4,15,'#fde047'],['f',0,12,16,3,'#fde047']],
  face:[...eyes('#4a1d6b'),['f',8,16,6,1.6,'#a8484a']],
  add:{head:[BX(0,49,0,26,3,22,'#7c3aed'),BX(0,52,0,17,5,16,'#7c3aed'),BX(8,52,-3,3,13,3,'#fde047'),BX(10,62,-3,2,5,2,'#fde047')],
   armR:[BX(-11.2,13,9,2.6,2.6,5,'#8a5a32'),BX(-11.2,7,11,9,13,5,'#d97706',[['f',3.5,4.5,2,2.5,'#3a2410']]),BX(-11.2,20,12,1.8,14,2,'#8a5a32')]}}),
 /* 狩人 */ mkModel({skin:'#c98d62',shirt:'#4d7c0f',pants:'#78350f',boots:'#451a03',sleeve:'#3f6212',hand:'#c98d62',
  bodyDec:[['f',0,3,16,2,'#78350f'],['f',6,10,4,3,'#d4a017'],['f',0,12,16,3,'#78350f']],
  face:eyes('#14240a'),
  add:{head:[BX(0,49,0,24,5,21,'#3f6212'),BX(-12.6,30,0,3,19,20,'#3f6212'),BX(12.6,30,0,3,19,20,'#3f6212'),BX(0,30,-11.2,23,19,3,'#3f6212'),BX(8,50,-3,2,10,4,'#ef4444')],
   body:[BX(0,14,-8,6,18,4,'#78350f'),BX(-1.5,32,-8,1.5,4,1.5,'#d5dde4'),BX(1.5,32,-8,1.5,5,1.5,'#d5dde4')],
   armR:[BX(-11.2,4,10,2,30,2,'#92602d'),BX(-11.2,5,8,.8,28,.8,'#e8e8e8')]}}),
 /* 魔法使い */ mkModel({skin:'#efc9a8',shirt:'#4338ca',pants:'#312e81',boots:'#1e1b4b',sleeve:'#4f46e5',hand:'#efc9a8',
  bodyDec:[['f',3,3,3,3,'#fde047'],['f',10,8,3,3,'#fde047'],['f',0,12,16,3,'#fbbf24']],
  face:eyes('#1e1b4b'),
  add:{head:[BX(0,22,10.4,14,10,2.2,'#e5e7eb'),BX(0,49,0,34,2.6,30,'#312e81'),BX(0,51.6,0,20,8,18,'#4338ca',[['f',0,5,20,2,'#fbbf24']]),BX(0,59.6,-1,13,8,12,'#4338ca'),BX(0,67.6,-3,6,7,6,'#4338ca')],
   armR:[BX(-11.2,4,8,2.4,40,2.4,'#92602d'),BX(-11.2,44,8,7,7,7,'#38bdf8',[['f',1.5,1.5,2,2,'#ffffff']])]}}),
 /* 料理人 */ mkModel({skin:'#f2c49c',shirt:'#f8fafc',pants:'#334155',boots:'#1e293b',sleeve:'#f8fafc',hand:'#f2c49c',
  bodyDec:[['f',5,2.5,2,2,'#94a3b8'],['f',9,2.5,2,2,'#94a3b8'],['f',5,7,2,2,'#94a3b8'],['f',9,7,2,2,'#94a3b8'],['f',0,12,16,3,'#ef4444']],
  face:[...eyes('#3a2418'),['f',5,15,12,2.4,'#3a2418']],
  add:{head:[BX(0,49,0,22,4,20,'#f8fafc'),BX(0,53,0,26,12,23,'#ffffff')],
   armR:[BX(-11.2,14,9,2.6,2.6,9,'#3b3b3b'),BX(-11.2,12.4,18,10,3,12,'#4b5563',[['t',1,1,8,10,'#9ca3af']])]}}),
  /* マグマン */ mkModel({skin:'#4a2a22',shirt:'#3a1c18',pants:'#2b1512',boots:'#1a0c0a',sleeve:'#4a2a22',hand:'#ff7a1f',
   bodyDec:[['f',7,1,2,13,'#ff7a1f'],['f',2,9,12,2,'#ff7a1f'],['f',3,3,3,3,'#ffb347']],
   face:[...eyes('#ff3d00'),['f',6,15,10,2.4,'#ff7a1f']],
   add:{head:[BX(0,49,0,18,6,16,'#ff5a12'),BX(0,55,0,12,7,11,'#ff9d2e'),BX(0,62,0,6,6,6,'#ffe27a')],
    armR:[BX(-11.2,12,6,9,9,9,'#ff7a1f',[['f',2,2,3,3,'#ffe27a']])]}}),
  /* アイスマン */ mkModel({skin:'#d9f3ff',shirt:'#5aa9e6',pants:'#2f5f9e',boots:'#e8fbff',sleeve:'#8fd0f5',hand:'#d9f3ff',
   bodyDec:[['f',6,1,4,13,'#e8fbff'],['f',3,4,3,3,'#ffffff'],['f',10,9,3,3,'#ffffff'],['f',0,12,16,3,'#2f5f9e']],
   face:[...eyes('#1c4a8a'),['f',7,15,8,1.6,'#4a7fb8']],
   add:{head:[BX(0,49,0,24,4,21,'#bff4ff'),BX(-8,53,0,4,9,4,'#e8fbff'),BX(0,53,0,5,13,5,'#ffffff'),BX(8,53,0,4,9,4,'#e8fbff')],
    armR:[BX(-11.2,14,9,2.6,2.6,7,'#7a8fa8'),BX(-11.2,11.8,14,8,7.2,2.4,'#7fd8ff'),BX(-11.2,13.4,24,2.2,4.2,22,'#bff4ff',[['t',.2,1,1.8,20,'#ffffff']])]}}),
 /* コマン */ mkModel({skin:'#f2c49c',shirt:'#d63a2a',pants:'#27304f',boots:'#f5e6c8',sleeve:'#d63a2a',hand:'#f2c49c',
  bodyDec:[['f',0,12,16,3,'#ffd23f'],['f',5,3,6,6,'#ffffff'],['f',6.5,4.5,3,3,'#2d6cdf']],
  face:[...eyes('#3a2418'),['f',7,15,8,1.8,'#c0503a']],
  add:{head:[BX(0,40,0,23,4,20,'#ffffff'),BX(0,49,0,16,3,14,'#f2c14e'),BX(0,52,0,12,4,10,'#e0402f'),BX(0,56,0,7,5,7,'#2d6cdf'),BX(0,61,0,2.4,6,2.4,'#d8d2c4')],
   armR:[BX(-11.2,14,9,2.6,2.6,11,'#ffd23f'),BX(-11.2,12.4,20,6,6,6,'#e0402f')]}})];
const SHD_CACHE={};
function tone(c,k){const key=c+k;let v=SHD_CACHE[key];if(v)return v;const n=parseInt(c.slice(1),16),f=x=>Math.max(0,Math.min(255,Math.round(x*k)));
 return SHD_CACHE[key]='rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')';}
/* 面: [名前, 法線, 4頂点(左上,右上,右下,左下), 明るさ] */
const FACES=[['f',[0,0,1],[[0,1,1],[1,1,1],[1,0,1],[0,0,1]],1],['b',[0,0,-1],[[1,1,0],[0,1,0],[0,0,0],[1,0,0]],.7],
 ['r',[1,0,0],[[1,1,1],[1,1,0],[1,0,0],[1,0,1]],.8],['l',[-1,0,0],[[0,1,0],[0,1,1],[0,0,1],[0,0,0]],.74],
 ['t',[0,1,0],[[0,1,0],[1,1,0],[1,1,1],[0,1,1]],1.15],['d',[0,-1,0],[[0,0,1],[1,0,1],[1,0,0],[0,0,0]],.55]];
const ORDER=['legR','legL','body','head','armR','armL'];
/* g:描画先 / (x,y):足元 / s:拡大率 / yaw:向き / pose:各部位の回転[rx,rz] */
function drawVox(g,id,x,y,s,yaw,pose,white){
 const M=MODELS[id],cy=Math.cos(yaw),sy=Math.sin(yaw),ct=Math.cos(.2),st=Math.sin(.2),list=[];
 for(const name of ORDER){const part=M[name],r=(pose&&pose[name])||[0,0],cx=Math.cos(r[0]),sx=Math.sin(r[0]),cz=Math.cos(r[1]),sz=Math.sin(r[1]),pv=part.pv;
  const rot=(a,b,c)=>{const a1=a*cz-b*sz,b1=a*sz+b*cz,b2=b1*cx-c*sx,c2=b1*sx+c*cx,a3=a1*cy+c2*sy,c3=-a1*sy+c2*cy;return[a3,b2*ct-c3*st,b2*st+c3*ct];};
  const o=rot(-pv[0],-pv[1],-pv[2]),base=(()=>{const a=pv[0]*cy+pv[2]*sy,c=-pv[0]*sy+pv[2]*cy;return[a,pv[1]*ct-c*st,pv[1]*st+c*ct];})();
  for(const b of part.bx){
   const P=(i,j,k)=>{const v=rot(b.x+(i-.5)*b.w-pv[0],b.y+j*b.h-pv[1],b.z+(k-.5)*b.d-pv[2]);return[v[0]+base[0],v[1]+base[1],v[2]+base[2]];};
   const mid=P(.5,.5,.5);list.push({b,P,rot,z:mid[2]});}}
 list.sort((a,b)=>a.z-b.z);
 g.save();g.lineJoin='round';g.lineWidth=Math.max(.5,.55*s);
 const poly=pts=>{g.beginPath();pts.forEach((q,i)=>g[i?'lineTo':'moveTo'](x+q[0]*s,y-q[1]*s));g.closePath();};
 for(const it of list){const b=it.b;
  for(const F of FACES){const n=it.rot(F[1][0],F[1][1],F[1][2]);if(n[2]<=.02)continue;
   const q=F[2].map(c=>it.P(c[0],c[1],c[2])),col=white?'#ffffff':b.c;
   poly(q);g.fillStyle=tone(col,F[3]);g.fill();if(!LITE){g.strokeStyle='rgba(20,12,24,.38)';g.stroke();}
   if(b.dec&&!white&&LITE<2)for(const d of b.dec){if(d[0]!==F[0])continue;
    const fw=(F[0]==='r'||F[0]==='l')?b.d:b.w,fh=(F[0]==='t'||F[0]==='d')?b.d:b.h;
    const at=(u,v)=>{const a=u/fw,c=v/fh;return[0,1,2].map(i=>q[0][i]+(q[1][i]-q[0][i])*a+(q[3][i]-q[0][i])*c);};
    poly([at(d[1],d[2]),at(d[1]+d[3],d[2]),at(d[1]+d[3],d[2]+d[4]),at(d[1],d[2]+d[4])]);g.fillStyle=tone(d[5],F[3]);g.fill();}}}
 g.restore();
}
const ES=u=>{u=Math.max(0,Math.min(1,u));return 1-Math.pow(1-u,3);},LP=(a,b,u)=>a+(b-a)*u;
/* 通常攻撃(ジャブ / 強攻撃)のポーズ: 溜め → 踏み込み → 振り抜き → 戻り。ln=体の前傾(rad) */
function atkPose(p){
 const t=p.atk;
 if(!p.smash){
  if(t<.08){const u=t/.08;return{ra:LP(0,.7,u),la:-.5*u,rl:.25*u,ll:-.35*u,ln:-.08*u};}
  if(t<.2){const u=ES((t-.08)/.1);return{ra:LP(.7,-1.75,u),la:-.7,rl:.45,ll:-.5,ln:LP(-.08,.26,u)};}
  const u=Math.min(1,(t-.2)/.1);return{ra:LP(-1.75,0,u),la:LP(-.7,0,u),rl:LP(.45,0,u),ll:LP(-.5,0,u),ln:LP(.26,0,u)};}
 if(t<.25){const u=t/.25;return{ra:LP(0,2.3,ES(u)),la:LP(0,-.9,u),rl:.55*u,ll:-.6*u,ln:-.3*u};}
 if(t<.38){const u=ES((t-.25)/.13);return{ra:LP(2.3,5.0,u),la:-.9,rl:.7,ll:-.7,ln:LP(-.3,.5,u)};}
 const u=Math.min(1,(t-.38)/.22);return{ra:LP(5.0,6.283,u*u),la:LP(-.9,0,u),rl:LP(.7,0,u),ll:LP(-.7,0,u),ln:LP(.5,0,u)};
}
function voxPose(p){
 const t=performance.now()/1000+(p.i||0),sp=Math.min(1,Math.abs(p.vx||0)/260);
 let ra=0,la=0,rl=0,ll=0,az=.06,hd=0;
 if(p.ledge){ra=la=-2.95;rl=.25;ll=-.1;az=.1;}
 else if(p.cling){ra=-2.3;la=-1.7;rl=-.9;ll=-.35;}
 else if(p.stun>0){const w=Math.sin(t*28)*.35;ra=-1.2+w;la=-1.2-w;az=.9;rl=.5-w;ll=-.5+w;}
 else if(p.sp==='uq'&&p.ch.id===7){ra=-2.1+Math.sin(t*18)*.2;la=-.3;hd=-.15;}
 else if(p.sp==='uq'&&p.ch.id===3){ra=la=-1.2;rl=ll=-1.3;}
 else if(p.atk>=0){if(!p.sp){const a=atkPose(p);ra=a.ra;la=a.la;rl=a.rl;ll=a.ll;az=.1;}else{const k=Math.min(1,p.atk/(p.smash?.6:.38)),s=Math.sin(k*Math.PI);ra=-2.3*s;la=-.6*s;rl=.35*s;ll=-.35*s;}}
 else if(p.ground===false){ra=-.5;la=-.5;az=.55;rl=.55;ll=-.45;}
 else if(p.shOn){ra=la=-1.2;}
 else{const sw=Math.sin(p.wt||0)*.95*sp,b=Math.sin(t*2)*.05*(1-sp);ra=sw+b;la=-sw-b;rl=-sw;ll=sw;}
 return{armR:[ra,-az],armL:[la,az],legR:[rl,0],legL:[ll,0],head:[hd,0]};
}
/* ===== モデルを使ったアイコン ===== */
const voxIcons={},glbIcons={};
function voxIcon(id){let c=voxIcons[id];if(c)return c;c=voxIcons[id]=document.createElement('canvas');c.width=c.height=128;
 const s=[2.9,2.9,2.8,2.9,2.5,2.8,2.8,2.7,2.6,2.9,2.7,2.9,2.6,2.9,2.2,2.5,2.5,2.5,2.3][id]||2.6,mid=[41,43,43,43,47,43,43,42,46,41,45,42,46,42,52,47,47,47,49][id]||44;
 drawVox(c.getContext('2d'),id,64,64+mid*s,s,.5,null);return c;}
let icam=null;
function glbIcon(id,md){const key=md.yawOff+'/'+md.scl;let e=glbIcons[id];if(e&&e.md===md&&e.key===key)return e.c;
 if(!icam){icam=new THREE.OrthographicCamera(-.34,.34,.34,-.34,.1,20);icam.position.set(0,.76,5);icam.lookAt(0,.76,0);}
 if(curRoot!==md.root){if(curRoot)gscene.remove(curRoot);gscene.add(md.root);curRoot=md.root;}
 md.root.rotation.set(0,.5+md.yawOff,0);md.root.scale.setScalar(md.scl);
 if(md.limbs)for(const k in md.limbs)md.limbs[k].rotation.set(0,0,0);
 gr.render(gscene,icam);const c=document.createElement('canvas');c.width=c.height=128;c.getContext('2d').drawImage(gr.domElement,0,0,128,128);
 glbIcons[id]={md,key,c};return c;}
function drawIcon(id,x,y,sz,bgc,rad){
 const ch=CHARS[id],md=charModel[id],im=charImg[id];ctx.save();ctx.beginPath();ctx.roundRect(x,y,sz,sz,rad===undefined?sz*.14:rad);
 ctx.fillStyle=bgc||ch.col;ctx.fill();ctx.save();ctx.clip();ctx.fillStyle='rgba(10,12,30,.42)';ctx.fillRect(x,y,sz,sz);
 if(md&&gr)ctx.drawImage(glbIcon(id,md),x,y,sz,sz);
 else if(im&&im.img.complete&&im.img.naturalWidth){const iw=im.img.naturalWidth/im.img.naturalHeight*sz;ctx.drawImage(im.img,x+sz/2-iw/2,y,iw,sz);}
 else ctx.drawImage(voxIcon(id),x,y,sz,sz);
 ctx.restore();ctx.lineWidth=Math.max(1,sz*.04);ctx.strokeStyle='#fff';ctx.stroke();ctx.restore();
}
/* キャラ本体(読み込んだ3D/画像があれば優先、なければブロックモデル) */
function drawChar(p){
 const id=p.ch.id,md=charModel[id],im=charImg[id];
 if(md&&gr)drawModel(md,p);
 else if(im&&im.img.complete&&im.img.naturalWidth)drawImg(im.img,p.x,p.y+p.h,p.face,p.stun>0);
 else{const yw=p.yaw===undefined?p.face*.95:p.yaw,fl=yw<0?-1:1;
  ctx.save();ctx.translate(p.x,p.y+p.h);ctx.scale(fl,1);if(p.atk>=0&&!p.sp&&p.stun<=0)ctx.rotate(atkPose(p).ln);
  drawVox(ctx,id,0,0,1,Math.abs(yw),voxPose(p),p.stun>0&&Math.floor(performance.now()/70)%2===0);ctx.restore();}
}
/* メニュー用の立ちモデル */
function showChar(id,x,y,s,face,yaw){ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 drawChar({i:id,ch:CHARS[id],x:0,y:-48,w:32,h:48,vx:0,vy:0,face:face||1,yaw,atk:-1,stun:0,ground:true,wt:0});ctx.restore();}
