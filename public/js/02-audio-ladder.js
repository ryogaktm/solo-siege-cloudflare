function baseAccSlots(){ return (CHARACTER&&(CHARACTER.mon==='ミジンコ'||CHARACTER.mon==='ミジンコリーダー'))?0:monIs('阿修羅')?6:3; }   // 阿修羅の体（合体含む）はアクセサリー6枠
/* ===== AUDIO ===== */
let audioCtx=null;
let sfxEnabled = localStorage.getItem('soloSiegeSfx')!=='off';
let bgmEnabled = localStorage.getItem('soloSiegeBgm')!=='off';
let bgmPlaying=false, bgmTimer=null, bgmStep=0;
function ensureAudio(){
  if(!audioCtx){
    try{ audioCtx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; }
  }
  if(audioCtx.state==='suspended') audioCtx.resume().catch(()=>{});
  return audioCtx;
}
function tone(freq, dur, opts={}){
  if(!sfxEnabled) return;
  const ctx=ensureAudio(); if(!ctx) return;
  const t0=ctx.currentTime;
  const osc=ctx.createOscillator();
  const gain=ctx.createGain();
  osc.type=opts.type||'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if(opts.slideTo) osc.frequency.exponentialRampToValueAtTime(opts.slideTo, t0+dur);
  const vol=opts.vol!=null?opts.vol:0.16;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0+0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0+dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(t0); osc.stop(t0+dur+0.03);
}
const SFX={
  place(){ tone(520,0.09,{type:'triangle',vol:0.13}); },
  host(){ tone(392,0.12,{type:'triangle',vol:0.1}); },
  skirmish(){ [0,70].forEach((d,i)=>setTimeout(()=>tone(494+i*110,0.16,{type:'triangle',vol:0.13}),d)); },
  battalion(){ [0,80,160].forEach((d,i)=>setTimeout(()=>tone(523+i*131,0.18,{type:'triangle',vol:0.14}),d)); },
  phalanx(){ [0,80,160].forEach((d,i)=>setTimeout(()=>tone(587+i*147,0.2,{type:'sine',vol:0.15}),d)); },
  wedge(){ [0,90,180,270].forEach((d,i)=>setTimeout(()=>tone(659+i*165,0.26,{type:'sine',vol:0.17}),d)); },
  combo(){ [0,100,200,300].forEach((d,i)=>setTimeout(()=>tone(660+i*147,0.22,{type:'sine',vol:0.16}),d)); },
  equipment(){ tone(300,0.14,{type:'sawtooth',vol:0.09,slideTo:180}); },
  wipe(){ tone(180,0.24,{type:'sawtooth',vol:0.11,slideTo:60}); },
  shuffle(){ [0,55,110].forEach((d,i)=>setTimeout(()=>tone(700-i*70,0.08,{type:'square',vol:0.07}),d)); },
  bossHit(){ tone(110,0.2,{type:'square',vol:0.13,slideTo:55}); },
  bossDefeat(){ [0,150,300].forEach((d,i)=>setTimeout(()=>tone(392+i*196,0.32,{type:'triangle',vol:0.17}),d)); },
  reward(){ [0,110,220].forEach((d,i)=>setTimeout(()=>tone(784+i*147,0.28,{type:'sine',vol:0.15}),d)); },
  warn(){ tone(880,0.08,{type:'square',vol:0.09}); },
  gameover(){ [440,392,349,294].forEach((f,i)=>setTimeout(()=>tone(f,0.35,{type:'sawtooth',vol:0.13}),i*190)); },
  defeat(){
    tone(90,0.5,{type:'sawtooth',vol:0.18,slideTo:40});
    setTimeout(()=>tone(70,0.6,{type:'square',vol:0.14,slideTo:30}),120);
  },
  tap(){ tone(700,0.05,{type:'sine',vol:0.06}); },
  comboTime(){ [0,90].forEach((d,i)=>setTimeout(()=>tone(988+i*220,0.12,{type:'sine',vol:0.12,slideTo:1400+i*220}),d)); },
};
function playSfx(name){ try{ if(SFX[name]) SFX[name](); }catch(e){} }
function track(eventName, params){
  try{ if(typeof gtag==='function') gtag('event', eventName, params||{}); }catch(e){}
}
const BGM_CHORDS=[
  {root:261.6, third:329.6, fifth:392.0}, // C
  {root:220.0, third:261.6, fifth:329.6}, // Am
  {root:349.2, third:440.0, fifth:523.2}, // F
  {root:392.0, third:493.9, fifth:587.3}, // G
  {root:293.7, third:349.2, fifth:440.0}, // Dm
  {root:246.9, third:311.1, fifth:369.9}, // B
  {root:329.6, third:415.3, fifth:493.9}, // E
  {root:220.0, third:277.2, fifth:329.6}, // A
];
const BGM_STEPS_PER_CHORD=10, BGM_STEP_MS=375;
const BGM_BASS_PAT=['root','fifth','third','fifth','root','third','fifth','third','root','fifth'];
const BGM_LEAD_PAT=[null,'fifth',null,'third',null,'root',null,'fifth',null,'third'];
function bgmTick(){
  if(!bgmEnabled || !bgmPlaying) return;
  const ctx=ensureAudio(); if(!ctx) return;
  const t0=ctx.currentTime;
  const chordLen=BGM_CHORDS.length*BGM_STEPS_PER_CHORD;
  const pos=bgmStep%chordLen;
  const chordIdx=Math.floor(pos/BGM_STEPS_PER_CHORD);
  const stepInChord=pos%BGM_STEPS_PER_CHORD;
  const chord=BGM_CHORDS[chordIdx];
  const freq=chord[BGM_BASS_PAT[stepInChord]];
  const osc=ctx.createOscillator(); const gain=ctx.createGain();
  osc.type='sine'; osc.frequency.setValueAtTime(freq,t0);
  gain.gain.setValueAtTime(0.0001,t0);
  gain.gain.exponentialRampToValueAtTime(0.04,t0+0.06);
  gain.gain.exponentialRampToValueAtTime(0.0001,t0+0.34);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(t0); osc.stop(t0+0.36);
  const leadKey=BGM_LEAD_PAT[stepInChord];
  if(leadKey){
    const osc2=ctx.createOscillator(); const gain2=ctx.createGain();
    osc2.type='triangle'; osc2.frequency.setValueAtTime(chord[leadKey]*2,t0);
    gain2.gain.setValueAtTime(0.0001,t0);
    gain2.gain.exponentialRampToValueAtTime(0.045,t0+0.02);
    gain2.gain.exponentialRampToValueAtTime(0.0001,t0+0.3);
    osc2.connect(gain2); gain2.connect(ctx.destination);
    osc2.start(t0); osc2.stop(t0+0.32);
  }
  if(stepInChord===0){
    const padDur=(BGM_STEPS_PER_CHORD*BGM_STEP_MS)/1000;
    const osc3=ctx.createOscillator(); const gain3=ctx.createGain();
    osc3.type='sine'; osc3.frequency.setValueAtTime(chord.root*2,t0);
    gain3.gain.setValueAtTime(0.0001,t0);
    gain3.gain.exponentialRampToValueAtTime(0.02,t0+padDur*0.3);
    gain3.gain.exponentialRampToValueAtTime(0.0001,t0+padDur*0.98);
    osc3.connect(gain3); gain3.connect(ctx.destination);
    osc3.start(t0); osc3.stop(t0+padDur);
  }
  bgmStep++;
  bgmTimer=setTimeout(bgmTick, BGM_STEP_MS);
}
function startBgm(){ if(bgmPlaying||!bgmEnabled) return; bgmPlaying=true; bgmTick(); }
function stopBgm(){ bgmPlaying=false; if(bgmTimer) clearTimeout(bgmTimer); }
function updateSoundButtons(){
  const sfxBtn=document.getElementById('sfxToggleBtn');
  const bgmBtn=document.getElementById('bgmToggleBtn');
  const titleSfxBtn=document.getElementById('titleSfxBtn');
  const titleBgmBtn=document.getElementById('titleBgmBtn');
  if(sfxBtn){ sfxBtn.textContent=`🔊 効果音：${sfxEnabled?'ON':'OFF'}`; sfxBtn.classList.toggle('muted',!sfxEnabled); }
  if(bgmBtn){ bgmBtn.textContent=`🎵 BGM：${bgmEnabled?'ON':'OFF'}`; bgmBtn.classList.toggle('muted',!bgmEnabled); }
  if(titleSfxBtn){ titleSfxBtn.textContent=sfxEnabled?'🔊':'🔇'; titleSfxBtn.classList.toggle('muted',!sfxEnabled); }
  if(titleBgmBtn){ titleBgmBtn.textContent=bgmEnabled?'🎵':'🔕'; titleBgmBtn.classList.toggle('muted',!bgmEnabled); }
}

function currentHandMax(){ return HAND_MAX_BASE + handSlotBonus + accCount('hand')*accX(); }
const ROMAN = ['I','II','III','IV','V','VI'];
/* ----- 敵のはしご：スライム以外は強さ10倍、各敵の間に新モンスターを5体ずつ ----- */
const NEW_MONSTERS=[
  ['野ネズミの群れ','毒キノコの群れ','大グモの巣','コボルトの一団','洞窟のヘビ'],
  ['吸血コウモリの大群','ゴブリンの斥候','野盗の一団','巨大ムカデ','沼のリザードマン'],
  ['ゴブリンの戦士団','ホブゴブリンの群れ','墓場の亡霊','ゾンビの群れ','呪われた農夫たち'],
  ['骸骨弓兵団','動く鎧の群れ','死霊術師の一団','ジャックランタン','オークの斥候隊'],
  ['オークの戦士長','トロルの群れ','山賊王の軍','猛牛の戦車隊','暗黒の傭兵団'],
  ['暗黒騎士の精鋭','魔術師団','小竜の群れ','火を吹くワイバーン','竜騎士団'],
  ['氷の古竜','雷を操る竜','双頭の竜','山を砕く巨竜','巨人の先遣隊'],
  ['嵐の巨人族','炎の巨人王','悪魔の斥候','地獄の番犬','悪魔の軍団'],
  ['魔王の側近','魔王の親衛隊','暗黒の四天王','魔王の影','魔王の化身']
];
const TOP_MONSTERS=['深淵の魔王','終焉の魔王','滅びの化身','星を喰らうもの','次元を砕く者','時の支配者','世界の終わり','全てを無に帰すもの'];
const LOW_MONSTERS=['ハエの群れ','カエルの群れ','ミミズの群れ','アリの行列','コガネムシの群れ'];
const ROLE_INCL={'バタリオン':['バタリオン','ウェッジ','ロイヤルファランクス'],'ファランクス':['ファランクス','ロイヤルファランクス'],'スカーミッシュ':['スカーミッシュ','ウェッジ']};   // 条件の言い方に当てはまる役は全部数える（同じ色をそろえた＝バタリオン・ウェッジ・ロイヤルファランクス など）
const roleN=(S,role)=>(ROLE_INCL[role]||[role]).reduce((a,k)=>a+((S.roles||{})[k]||0),0);
const ROLE_D={'ウェッジ':'同じ色の連番','ロイヤルファランクス':'同じ色・同じ数字','ファランクス':'同じ数字','スカーミッシュ':'連番','バタリオン':'同じ色','ホスト':'役なし'};
const roleTx=role=>`「${role}」（${ROLE_D[role]}）の旗`;   // 条件文用：役名＋どういう役か
const ROLE_P={'ウェッジ':'同じ色の連番にした','ロイヤルファランクス':'同じ色・同じ数字をそろえた','ファランクス':'同じ数字をそろえた','スカーミッシュ':'連番にした','バタリオン':'同じ色をそろえた','ホスト':'役のない'};  // 役名→わかりやすい言い方（アクセサリー説明用）
const ENEMY_SCALE=0.9;
const HUMAN_INS=36; let HUMAN_IDX=38; const HUMAN_MON='元の身体';   // HUMAN_INS＝作る時の位置、HUMAN_IDX＝最下層にミジンコ系2体を足した後の位置
const INTRO_LEADER=1, INTRO_KING=2;   // ミジンコで始めた時の最初の2戦の敵   // 真ん中に出す人間（0始まりの位置）
const DISP_NAME={'巨大ムカデ':'アサシン','ミジンコ':'そこらへんのミジンコ','ミジンコリーダー':'ミジンコのボス','ミジンコキング':'史上最強のミジンコ','何匹かのスライム':'スライム','コウモリの群れ':'コウモリ','ゴブリンの集団':'若いオーク','ゴブリンの斥候':'ガンマン','骸骨戦士の集団':'侍','墓場の亡霊':'ガーゴイル','オークの軍勢':'メデューサ','暗黒騎士団':'暗黒騎士','地平線いっぱいの巨人族':'探究者','野ネズミの群れ':'野ネズミ','毒キノコの群れ':'毒キノコ','大グモの巣':'大グモ','コボルトの一団':'コボルト','吸血コウモリの大群':'吸血コウモリ','野盗の一団':'バイキング','ゴブリンの戦士団':'ゴブリン','ホブゴブリンの群れ':'ミイラ','ゾンビの群れ':'ゾンビ','ジャックランタン':'ジャックランタン','骸骨弓兵団':'農夫','動く鎧の群れ':'騎士','死霊術師の一団':'死霊術師','呪われた農夫たち':'モンク','オークの斥候隊':'ドラキュラ','オークの戦士長':'狼男','トロルの群れ':'トロル','山賊王の軍':'山賊王','猛牛の戦車隊':'猛牛の戦車','暗黒の傭兵団':'暗黒の傭兵','暗黒騎士の精鋭':'暗黒騎士の師匠','魔術師団':'マジシャン','小竜の群れ':'小竜','竜騎士団':'竜騎士','巨人の先遣隊':'先導者','嵐の巨人族':'革命者','悪魔の軍団':'悪魔の将軍','魔王の親衛隊':'魔王の親衛兵','暗黒の四天王':'最弱の四天王','ハエの群れ':'ハエ','カエルの群れ':'カエル','ミミズの群れ':'ミミズ','アリの行列':'アリ','コガネムシの群れ':'コガネムシ','双頭の竜':'阿修羅','炎の巨人王':'追従者','悪魔の斥候':'聖職者','地獄の番犬':'敗者','魔王の側近':'躍動者'}, dispName=id=>DISP_NAME[id]||id;
/* ===== モンスターを足す時の置き場 =====
   ここに { name:'新モンスター名', after:'この敵の次に入れる（今いる敵の名前）', spr:'MON_ARCHに足した絵のキー' } を書くと、
   前後の敵の強さの間（幾何平均）に1体入る。敵の特殊技・妨害は ENEMY_CFG、特殊技(自分で使う時)は MON_SKILL、表示名は DISP_NAME に足す。
   保存データは敵の名前で覚えているので、途中に足しても続きから再開できる。 */
const EXTRA_MONSTERS=[
  {name:'二股竜',after:'双頭の竜',spr:'three_dragon'},   // 双頭の竜（表示は阿修羅）のすぐ後ろに、元の二股竜を1体足す
  {name:'海賊王',after:'山賊王の軍',spr:'pirate_king'},
  {name:'空賊王',after:'海賊王',spr:'sky_pirate_king'},
  {name:'四天王もどき',after:'魔王の親衛隊',base:'魔王の親衛隊',t:0.333,spr:'k_mock'},
  {name:'四天王候補生首席',after:'四天王もどき',base:'魔王の親衛隊',t:0.667,spr:'k_cand'},
  {name:'普通の四天王',after:'暗黒の四天王',base:'暗黒の四天王',t:0.111,spr:'k_plain'},
  {name:'たまたま四天王',after:'普通の四天王',base:'暗黒の四天王',t:0.222,spr:'k_chance'},
  {name:'影の四天王',after:'たまたま四天王',base:'暗黒の四天王',t:0.333,spr:'k_shadow'},
  {name:'アンチ四天王',after:'影の四天王',base:'暗黒の四天王',t:0.444,spr:'k_anti'},
  {name:'四天王を継ぐ者',after:'アンチ四天王',base:'暗黒の四天王',t:0.556,spr:'k_heir'},
  {name:'四天王を超えた男',after:'四天王を継ぐ者',base:'暗黒の四天王',t:0.667,spr:'k_called'},
  {name:'四天王の元締め',after:'四天王を超えた男',base:'暗黒の四天王',t:0.778,spr:'k_boss'},
  {name:'最強の四天王',after:'四天王の元締め',base:'暗黒の四天王',t:0.889,spr:'k_best'},
  // 100体にするための10体（それぞれ、すぐ前の敵と次の元からいる敵の真ん中の強さ）
  {name:'ナメクジ',after:'ミミズの群れ',spr:'slug'},
  {name:'スケルトン',after:'大グモの巣',spr:'skeleton'},
  {name:'幽霊',after:'コウモリの群れ',spr:'ghost'},
  {name:'ゴーレム',after:'ホブゴブリンの群れ',spr:'golem'},
  {name:'忍者',after:'骸骨戦士の集団',spr:'ninja'},
  {name:'魔女',after:'オークの斥候隊',spr:'witch'},
  {name:'ミノタウロス',after:'トロルの群れ',spr:'minotaur'},
  {name:'クラーケン',after:'空賊王',base:'山賊王の軍',t:0.75,spr:'kraken'},
  {name:'グリフォン',after:'古龍',spr:'griffin'},
  {name:'キメラ',after:'悪魔の軍団',spr:'chimera'}
], MON_SPR_EXTRA={};
const REMOVED_MONSTERS=[];   // ここに名前を入れると、その敵は出なくなる
const CURVE_FROM='骸骨戦士の集団', CURVE_TO='深淵の魔王';   // 強さをなめらかに並べ直す範囲（この2体の間。内部名：骸骨戦士の集団＝画面では「侍」）
const WAVES=(()=>{
  const base=BALANCE.enemies.map((e,i)=>i===0?{...e}:{...e,hp:e.hp*10,atk:e.atk*10,grow:Math.round(e.grow*100)/10});
  const out=[];
  { const e=base[0], f=Math.pow(1/8,6/6); out.push({...e,name:'ミジンコ',hp:Math.round(e.hp*f),atk:Math.round(e.atk*f),grow:Math.round(e.grow*f*10)/10,tier:0,isNew:true,hue:-6*35}); }  // 全ての敵の前に置く最弱の敵（最初に使えるモンスター）
  LOW_MONSTERS.forEach((nm,j)=>{ const f=Math.pow(1/8,(5-j)/6), e=base[0];
    out.push({...e,name:nm,hp:Math.round(e.hp*f),atk:Math.round(e.atk*f),grow:Math.round(e.grow*f*10)/10,tier:0,isNew:true,hue:-(5-j)*35}); });
  base.forEach((e,i)=>{
    out.push({...e,tier:i,isNew:false});
    if(i<base.length-1){
      const n=base[i+1];
      for(let k=1;k<=5;k++){
        const t=k/6, g=(a,b)=>a*Math.pow(b/a,t);
        out.push({...e,name:NEW_MONSTERS[i][k-1],hp:Math.round(g(e.hp,n.hp)/10)*10,atk:Math.round(g(e.atk,n.atk)),grow:Math.round(g(e.grow,n.grow)*10)/10,
          tier:i,isNew:true,hue:k*50,immortal:false,enrageAt:undefined});
      }
    }
  });
  { const top=base[base.length-1]; TOP_MONSTERS.forEach((nm,j)=>{ const m=Math.pow(2,j+1);
      out.push({...top,name:nm,hp:top.hp*m,atk:top.atk*m,grow:Math.round(top.grow*m*10)/10,tier:base.length-1,isNew:true,hue:(j+1)*40,immortal:false}); }); }
  { const a=out[HUMAN_INS-1], b=out[HUMAN_INS], g=(x,y)=>Math.sqrt(x*y);   // 真ん中あたりに人間を1人だけ登場させる（前後の敵の強さの間）
    out.splice(HUMAN_INS,0,{...a,name:HUMAN_MON,hp:Math.round(g(a.hp,b.hp)/10)*10,atk:Math.round(g(a.atk,b.atk)),grow:Math.round(g(a.grow,b.grow)*10)/10,isNew:true,immortal:false,enrageAt:undefined,hue:0}); }
  { const a=out[0], b=out[1], g=(x,y,t)=>x*Math.pow(y/x,t);   // 最下層：ミジンコ＜ミジンコリーダー＜ミジンコキング＜ハエの群れ
    const mk=(nm,t)=>({...a,name:nm,hp:Math.round(g(a.hp,b.hp,t)),atk:Math.round(g(a.atk,b.atk,t)),grow:Math.round(g(a.grow,b.grow,t)*10)/10,isNew:true,immortal:false,enrageAt:undefined,hue:0});
    out.splice(1,0,mk('ミジンコリーダー',1/3),mk('ミジンコキング',2/3)); }
  { const iF=out.findIndex(w=>w.name==='ハエの群れ'), a=out[iF], b=out[iF+1], g=(x,y)=>Math.sqrt(x*y);   // 蚊：ハエとカエルの間に1体足す（その分、吸血コウモリを外して総数は同じ）
    out.splice(iF+1,0,{...a,name:'蚊',hp:Math.round(g(a.hp,b.hp)),atk:Math.round(g(a.atk,b.atk)),grow:Math.round(g(a.grow,b.grow)*10)/10,isNew:true,immortal:false,enrageAt:undefined,hue:0});
    const iB=out.findIndex(w=>w.name==='吸血コウモリの大群'); if(iB>=0) out.splice(iB,1); }
  REMOVED_MONSTERS.forEach(n=>{ const i=out.findIndex(w=>w.name===n); if(i>=0) out.splice(i,1); });
  { const exNames=new Set(EXTRA_MONSTERS.map(x=>x.name));
  EXTRA_MONSTERS.forEach(x=>{ const ii=out.findIndex(w=>w.name===x.after); if(ii<0) return;
    const bi=out.findIndex(w=>w.name===(x.base||x.after)); const a=out[bi]; let bj=bi+1; while(bj<out.length&&exNames.has(out[bj].name)) bj++; const b=out[bj]||a;   // 前後の「もともといる敵」の強さの間
    const t=(x.t===undefined)?0.5:x.t, g=(u,v)=>u*Math.pow(v/u,t);
    out.splice(ii+1,0,{...a,name:x.name,hp:Math.round(g(a.hp,b.hp)),atk:Math.round(g(a.atk,b.atk)),grow:Math.round(g(a.grow,b.grow)*10)/10,isNew:true,immortal:false,enrageAt:undefined,hue:0});
    if(x.spr) MON_SPR_EXTRA[x.name]=[x.spr]; }); }
  out.forEach(w=>{ w.hp=Math.round(w.hp*ENEMY_SCALE); w.atk=Math.round(w.atk*ENEMY_SCALE); w.grow=Math.round(w.grow*ENEMY_SCALE*10)/10; });  // 全体の強さ調整（0.9＝10%弱く）
  { const ia=out.findIndex(w=>w.name===CURVE_FROM), id=out.findIndex(w=>w.name===CURVE_TO);   // 侍〜深淵の魔王の強さを、なめらかに（毎回同じ割合で）上がるように並べ直す。両端の強さはそのまま
    if(ia>=0&&id>ia+1){ const A=out[ia], D=out[id], g=(x,y,t)=>x*Math.pow(y/x,t);
      for(let i=ia+1;i<id;i++){ const t=(i-ia)/(id-ia), w=out[i]; w.hp=Math.round(g(A.hp,D.hp,t)); w.atk=Math.round(g(A.atk,D.atk,t)); w.grow=Math.round(g(A.grow,D.grow,t)*10)/10; } } }
  out.forEach((w,i)=>{ w.lv=i+1; w.rank=out.length-i; w.threshold=w.hp; });
  return out;
})();
HUMAN_IDX=WAVES.findIndex(w=>w.name===HUMAN_MON);   // 敵を足しても位置がずれないよう、名前から探す
const LADDER_N=WAVES.length;  // 通常の敵の数（ラスボスはこの外）
/* 妨害の出始め・宇宙人の出現ラインなど「強さ(lv)で決めている数字」は、敵が84体だった時の順位で書いてある。
   後から足した10体でlvがずれないよう、「84体の時にn番目だった敵」の今のlvに読み替える */
const ADDED_100=new Set(['ナメクジ','スケルトン','幽霊','ゴーレム','忍者','魔女','ミノタウロス','クラーケン','グリフォン','キメラ']);
const LV84=n=>{ const base=WAVES.slice(0,LADDER_N).filter(w=>!ADDED_100.has(w.baseId||w.name)); const w=base[Math.max(1,Math.min(base.length,n))-1]; return w?w.lv:n; };
const FINAL_BOSSES=[['火星人','呪われた農夫たち','alien_mars'],['水星人','山を砕く巨竜','alien_mercury'],['金星人','山を砕く巨竜','alien_venus'],['土星人','暗黒の四天王','alien_saturn'],['太陽神','全てを無に帰すもの','alien_sun'],['月の民','大グモの巣','alien_moon']];   // [名前, 基準にする敵の名前, 絵]  // [名前, 基準にする敵の段(0始まり), 絵]（人間ラスボス案は一旦保留）
FINAL_BOSSES.forEach(([nm,refName],k)=>{ const r=WAVES.find(w=>w.name===refName), m=1.5;
  WAVES.push({...r,name:nm,hp:Math.round(r.hp*m),atk:Math.round(r.atk*m),grow:Math.round(r.grow*m*10)/10,isNew:true,immortal:false,boss:true,lv:0,rank:0,threshold:Math.round(r.hp*m)}); });
const HALF_UPTO=WAVES.findIndex(w=>w.name==='呪われた農夫たち');   // この敵まで（下位の敵）は強さ1/2
WAVES.forEach((w,i)=>{ if((!w.boss&&i<=HALF_UPTO)||w.name==='月の民'){ w.hp=Math.round(w.hp/2); w.atk=Math.round(w.atk/2); w.grow=Math.round(w.grow/2*10)/10; w.threshold=w.hp; } });  // 下位の順位（下位23体）は強さ1/2（火星人は2倍に戻した v142）
{ const mo=WAVES.find(w=>w.name==='月の民'), sp=WAVES.find(w=>w.name==='大グモの巣'&&!w.boss); if(mo&&sp){ mo.hp=sp.hp; mo.atk=sp.atk; mo.grow=sp.grow; mo.threshold=sp.hp; } }   // 月の民の強さは大グモと同じ
WAVES.forEach(w=>{ w.baseId=w.name; w.id=w.name; });   // 名前は表示用（「別の」が付くことがある）、idは種類の判定用
function applyEnemyNames(){
  ACC_SLOTS=baseAccSlots()+(accSlotBonus||0);
  const nec=!!(CHARACTER&&CHARACTER.mon===HUMAN_MON);   // 元の身体（人間）に戻っている時は、敵の人間枠がネクロマンサーに変わる
  WAVES.forEach((w,i)=>{ let id=w.baseId; if(i===HUMAN_IDX&&nec) id='ネクロマンサー'; w.id=id; w.name=(CHARACTER&&CHARACTER.mon===id?'別の':'')+dispName(id); });   // 自分と同じモンスターは「別の」〇〇
}
applyEnemyNames();
const HIDDEN_BOSSES=['土星人'];  // 一時的に出さないラスボス（空にすれば復活）
const alienBeatList=()=>{ try{ return JSON.parse(lsGet('soloSiegeAlienBeat')||'[]'); }catch(e){ return []; } };
const alienMetList=()=>{ try{ return JSON.parse(lsGet('soloSiegeAlienMet')||'[]'); }catch(e){ return []; } };   // 一度でも戦った宇宙人（勝っても負けても、もう現れない）
const alienMetAdd=id=>{ try{ const a=alienMetList(); if(!a.includes(id)){ a.push(id); lsSet('soloSiegeAlienMet',JSON.stringify(a)); } }catch(e){} };
const alienBeatAdd=id=>{ try{ const a=alienBeatList(); if(!a.includes(id)){ a.push(id); lsSet('soloSiegeAlienBeat',JSON.stringify(a)); } }catch(e){} };
/* 宇宙人は「勝っても負けても」手術を受けられる決まり。出会った記録(Met)だけあって手術の記録(Beat)が無い人（昔の版・戦闘中に閉じた等）を、起動時に直す */
function healAlienGifts(){ try{ const beat=alienBeatList(); alienMetList().forEach(id=>{ if(!beat.includes(id)){ alienBeatAdd(id); try{ unlockMon(id); }catch(e){} } }); }catch(e){} }
setTimeout(healAlienGifts,0);
/* 宇宙人の出現条件：①範囲の敵を最後に倒した ②ひとつ前の宇宙人を倒したことがある（火星人は範囲だけ）。満たさないときは一つ前の宇宙人。太陽神だけは、4戦目で最後の敵（lv72）を倒したときのみ */
const MOON_IDX=LADDER_N+5;
const moonUnlocked=()=>{ const b=alienBeatList(); return b.includes('月の民')||b.includes('火星人'); };   // 月の民（最初の宇宙人）を倒すと、コンボの制限と引き継ぎ無しが解除（火星人を倒した記録がある人は最初から解除）
const comboRestricted=()=>!moonUnlocked();
const COMBO_CAP=5;
const BASE_IDX=WAVES.map((w,i)=>(w.isNew||w.boss)?-1:i).filter(i=>i>=0);
const MAX_BATTLES=4;
const rk=v=>v>0?`${LADDER_N+1-v}位`:'―';  // 保存値（強さの段）→ 順位表示（1位が最強）
let foughtIdx=new Set();   // この挑戦で戦った敵（段）
/* 勝ったあとの「次の敵」のジャンプ：数字はここで調整 */
const JUMP_PARAM={histN:3, atkRatio:0.6, hpMul:2, refTurn:20, rageAdj:1.5, over:1, maxStep:99};   // atkRatio＝敵の標準攻撃力が自分の攻撃力のこの割合以下 / hpMul＝敵HPが自分の攻撃力のこの倍以下 / refTurn＝敵の標準攻撃力を測るターン / rageAdj＝攻撃力×2の分の見込み（20ターン目で約1.5倍）/ over＝倒せそうな敵からさらに何段上の「ちょっと敵わない」敵まで飛ぶか / maxStep＝一度に飛べる最大段数（99＝制限なし）
function jumpRefAtk(w){ return (w.atk+w.grow*JUMP_PARAM.refTurn)*(FLAG_COUNT/BALANCE.flagCountAtkBase)*monAtkMult*JUMP_PARAM.rageAdj; }
function pickJumpByPower(power, cur){   // 「この攻撃力なら、このくらいの敵は倒せそう」という一番強い敵（負けない条件＋2〜3回で倒せる条件）
  let best=cur+1;
  for(let i=cur+1;i<LADDER_N;i++){ const w=WAVES[i]; if(w.boss) break; if(jumpRefAtk(w)<=power*JUMP_PARAM.atkRatio && w.hp<=power*JUMP_PARAM.hpMul) best=i; }
  return Math.min(best, LADDER_N-1);
}
function pickJump(over){
  // オーバーキル量（とどめの攻撃が敵HPを超えた分）より「ちょっと強い」敵＝HPがそれを上回る最初の敵
  const cur=stageIndex;
  let old=LADDER_N-1; for(let i=cur+1;i<LADDER_N;i++){ if(WAVES[i].hp>over){ old=i; break; } }
  const byPow=Math.min(pickJumpByPower(lastPower,cur)+JUMP_PARAM.over, LADDER_N-1);   // 今のやり方と「攻撃力から予測」のやり方の、強い方
  const r=Math.min(Math.max(old,byPow), cur+Math.max(1,JUMP_PARAM.maxStep), LADDER_N-1);
  try{ dlog('action',{name:'pick_jump',over,power:lastPower,old,byPow,pick:r}); }catch(e){}
  return r;
}
const TACTIC_EXTRA = {
  alexander:'どの旗にも置ける万能カード。色・数字の条件を無視する。',
  darius:'旗の3枚目にだけ置ける万能カード。色・数字の条件を無視する。',
  scout:'3枚引いて、2枚選んで捨てる。',
  shuffle:'手札から好きな枚数を墓地へ送り、同じ枚数を引き直す。',
  holy:'取り除きたい呪いをタップして消す。旗をタップすると、その旗の敵の妨害が消える。ペナルティなし。',
  wipe:'指定した旗のカードをすべて墓地へ送る。',
  rehire:'墓地から1枚選んで手札に戻す。',
  guidance:'旗のカードを1枚選んで、別の旗に移す。',
  blank:'効果なし。墓地へ捨てて引き直そう。',
  curse_poison:'使うと5ターンの間、毎ターン2ダメージ。普通には捨てられない。',
  curse_seal:'使うと旗を1つ封鎖できる。普通には捨てられない。',
  conscript:'今の盤面ですぐ攻撃する。閉じた旗の役だけ得点になる。',
  revolution:'手札の部隊の数字が反転する（1↔10、2↔9…）。',
  split:'手札の部隊を1枚選ぶと、ランダムに2枚へ分裂する。',
  plead:'敵の技が'+PLEAD_TURNS+'ターン遅れる。',
  inspire:'手札の部隊・力の装備の数字が+3される。',
  duplicate:'手札のカードを1枚選んでコピーする。この戦いの間だけ有効。',
  fusion:'部隊を2枚選ぶ。高い方が10、低い方が余りになる（合計10以下なら1枚にまとまる）。',
};

/* ---- monster cards ---- */
const MONSTERS = [
  {sub:'number', value:4, count:1},
  {sub:'number', value:5, count:1},
  {sub:'number', value:6, count:1},
  {sub:'number', value:7, count:1},
  {sub:'number', value:8, count:1},
  {sub:'number', value:9, count:1},
  {sub:'mark', color:'red', count:1},
  {sub:'mark', color:'orange', count:1},
  {sub:'mark', color:'yellow', count:1},
  {sub:'mark', color:'green', count:1},
  {sub:'mark', color:'blue', count:1},
  {sub:'mark', color:'purple', count:1},
];
function monsterName(m){
  if(m.pf&&(m.sub==='number'||m.sub==='combined')) return '🌀逆転 '+monsterName(Object.assign({},m,{pf:false}));   // パニックフィールドが乗っている装備：数字が逆転する印を出す
  if(m.sub==='necro') return '鍛治職人';
  if(m.sub==='combined') return `${CNAME[m.color]}・${m.value}以上の装備`;
  if(m.sub==='number') return m.value<0?`${m.value}の呪いの装備`:`${m.value}以上の力の装備`;
  if(m.sub==='cfield') return `${CNAME[m.color]}のカラフルフィールド`;
  if(m.sub==='pfield') return 'パニックフィールド';
  return `${CNAME[m.color]}の装備`;
}
function monsterBonusFor(m){
  let b=(m.accumulatedBonus!=null)?m.accumulatedBonus:(m.sub==='number' ? m.value : 5);
  if(armedOn&&(m.sub==='number'||m.sub==='combined')&&!isEnemyEq(m)) b*=2;   // 騎士：完全武装（このwaveの武器カードの攻撃力が2倍。置く条件は元の数字のまま）
  return b;
}

const GRADE_LIST=['D-','D','D+','C-','C','C+','B-','B','B+','A-','A','A+','S-','S','S+'];
function flagGrade(base){
  const maxRef=120;
  const ratio=Math.max(0,Math.min(1,base/maxRef));
  const idx=Math.min(GRADE_LIST.length-1, Math.floor(ratio*GRADE_LIST.length));
  return GRADE_LIST[idx];
}
function isGlobalEffect(c){ return GLOBAL_TACTIC_TYPES.includes(c.type) || c.sub==='necro'; }
function flagMonster(f){ return f.cards.find(c=>c&&c.kind==='monster'); }

