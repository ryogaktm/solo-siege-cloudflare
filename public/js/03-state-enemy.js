/* ================= STATE ================= */
let activeDeck=[], grandDeck=[], hand=[], flags=[], graveyard=[];
let score=0, totalScore=0, displayedScore=0, picked=null, pending=null, gameEnded=false, busy=false, infoIdx=null, bestTotal=0, turnCounter=0;
const MEM_STORE={};
function lsGet(k){ try{ const v=localStorage.getItem(k); if(v!==null&&v!==undefined) return v; }catch(e){} return (k in MEM_STORE)?MEM_STORE[k]:null; }
function lsSet(k,v){ MEM_STORE[k]=String(v); try{ localStorage.setItem(k,String(v)); }catch(e){} }
const HIGH_SCORE_KEY='soloSiegeHighScore2';
function loadHighScore(charId){
  try{ return parseInt(lsGet(HIGH_SCORE_KEY+'_'+charId))||0; } catch(e){ return 0; }
}
function saveHighScore(charId, v){
  try{ lsSet(HIGH_SCORE_KEY+'_'+charId, String(v)); } catch(e){}
}
(function(){ try{ if(localStorage.getItem('soloSiegeLad4')) return; CHARACTERS.forEach(c=>{ const v=loadHighScore(c.id); if(v>0) saveHighScore(c.id,v+1); }); localStorage.setItem('soloSiegeLad4','1'); }catch(e){} })();   // ミジンコ追加で敵の段が1つずれた分の補正
(function(){ try{ if(!localStorage.getItem('soloSiegeLad5')||localStorage.getItem('soloSiegeLad6')) return; CHARACTERS.forEach(c=>{ const v=loadHighScore(c.id), i=v-1; if(i>=39) saveHighScore(c.id,v-3); else if(i>=36) saveHighScore(c.id,36); }); localStorage.setItem('soloSiegeLad6','1'); }catch(e){} })();   // 人間を中間に入れた版で保存された順位を元に戻す
(function(){ try{ if(localStorage.getItem('soloSiegeLad7')) return; CHARACTERS.forEach(c=>{ const v=loadHighScore(c.id); if(v-1>=HUMAN_INS) saveHighScore(c.id,v+1); }); localStorage.setItem('soloSiegeLad7','1'); }catch(e){} })();   // 人間を1人入れた分、敵の段が1つずれた補正
(function(){ try{ if(localStorage.getItem('soloSiegeLad8')) return; CHARACTERS.forEach(c=>{ const v=loadHighScore(c.id); if(v>=2) saveHighScore(c.id,v+2); }); localStorage.setItem('soloSiegeLad8','1'); }catch(e){} })();   // 最下層にミジンコリーダー・キングを足した分の補正
(function(){ try{ if(localStorage.getItem('soloSiegeLad9')) return; CHARACTERS.forEach(c=>{ const v=loadHighScore(c.id); if(v>=62) saveHighScore(c.id,v+10); }); localStorage.setItem('soloSiegeLad9','1'); }catch(e){} })();   // 四天王系を10体足した分の補正（魔王の影より上は10段ずれる）
(function(){ try{ if(localStorage.getItem('soloSiegeLad10')) return; const ix=WAVES.findIndex(w=>w.name==='二股竜'); CHARACTERS.forEach(c=>{ const v=loadHighScore(c.id); if(ix>=0&&v-1>=ix) saveHighScore(c.id,v+1); }); localStorage.setItem('soloSiegeLad10','1'); }catch(e){} })();   // 二股竜を1体足したので、それより上まで進んでいた記録を1つずらす
function loadOverallHighScore(){
  return Math.max(0, ...CHARACTERS.map(c=>loadHighScore(c.id)));
}
let stageIndex=0, waveAttempt=1, bossHp=0, displayedBossHp=0, victory=false, waveAdvancing=false, freeShuffles=0, pendingRewardCards=[], handSlotBonus=0;
let totalWaves=0, immortalKills=0, carryDamage=0;
let tutDiscarded=false;   // ミジンコの案内：墓地へ捨てて交換できた
let introOn=false, introAdv=false;   // ミジンコで始めた時だけ、最初にリーダー→キングと戦う
let battleNo=1, lastDefeatedIdx=-1, nextStageIdx=-1, lastDealt=0, lastPower=0, powerHist=[], coinUsed=0;   // powerHist＝最近の攻撃力（飛び級の行き先を、たまたま出た最高の1撃でなく、安定した攻撃力で決めるため）
const IMMORTAL_KILLS_TO_WIN=2;
let anyDragActive=false;
/* ===== バトル状態 ===== */
const BUZZ_TURNS=1;   // ハエ「ブーン」の効果ターン数
let monAtkMult=1, wormUp=0, buzzTurns=0, stomach=[], topUsed=false;
const MONSK={moonCost:1, moonMul:2, trollCost:1, trollAtk:10000, orcCost:1, copyBase:1, mummyCost:1, armedCost:3, possessCost:1, possessTurns:3, stoneCost:1, stoneTurns:3, gargoyleCost:5, gargoyleHp:1/3, zombieCost:5, farmerHeal:100, samuraiMul:100, samuraiMax:5, wormSpec:3, monkHalf:0.5, monkBoost:2};   // 21〜28の特殊技の数字（SC＝スーパーコンボ）
let warnedDisTurn=-1;   // 妨害の予告を出したターン（同じ妨害で2回出さない）
let waveSerial=0, boneUsedAt=null;   // waveSerial＝一斉攻撃のたびに1増える通し番号／boneUsedAt＝骨の盾を使ったwaveの番号
let zombieRevive=false, monkQ=[], farmerHealAt=0, wallOn=false, mummyOn=false, copyN=0, armedOn=false, stoneLeft=0, possessUntil=0, possessOrig=null;   // copyN＝このwaveの模造品の回数／armedOn＝完全武装／stoneLeft＝石化の残りターン／possess＝憑依   // 蘇りの準備／ためる（次の攻撃の倍率）／収穫祭の回復予定ターン／仲間の壁／ミイラの宝（この戦いの金系アクセサリー売値2倍）
let hpStock=0, plAtkMult=1, immortalBoost=false;   // 体力ストック：HPが0になっても1つ消費して復活する（初期値0／その戦いの間だけ。次の敵に進むと元に戻る）。plAtkMult＝細胞分裂で下がる自分の攻撃力倍率（その戦いの間）
function phxReady(){ return hasAcc('sp_phoenix')&&(accStat.phx||0)<accCount('sp_phoenix'); }
function zombieAuto(){ try{ if(!monIs('ゾンビ')) return false; const v=CHARACTER.combo?(carryNext()['green']||0):(carryMap['green']||0); return v>=wormCost(MONSK.zombieCost); }catch(e){ return false; } }
let zombieHalfNext=false, zombieMaxStash=0, zombieTurnsPend=0;   // ゾンビ：蘇った次の戦いは、最大HPが半分
function tryRevive(){ if(phxReady()){ accStat.phx=(accStat.phx||0)+1; playerHp=Math.max(1,Math.ceil(playerHpMax/2)); try{ clearKO(); }catch(e){} hint('🪶 不死鳥の羽！ 体力が半分で生き返った！',true); playSfx('combo'); return true; } if(immortalReady){ immortalReady=false; if(!immortalBoost){ immortalBoost=true; plAtkMult*=2; } playerHp=playerHpMax; try{ clearKO(); }catch(e){} hint('♾ 不死身！ 体力が全回復して生き返った！ここから先、ずっと攻撃力2倍！',true); playSfx('combo'); return true; } if(!zombieRevive&&zombieAuto()){ scPay('green',MONSK.zombieCost,()=>MONSK.zombieCost); zombieHalfNext=true; zombieTurnsPend=5; playerHp=Math.max(1,Math.ceil(playerHpMax/2)); try{ clearKO(); }catch(e){} hint('🧟 蘇り！ 緑のスーパーコンボを払って、体力が半分で生き返った！（5ターン消費・次の戦いは最大HPが半分）',true); playSfx('combo'); return true; }
  if(zombieRevive){ zombieRevive=false; playerHp=Math.max(1,Math.ceil(playerHpMax/2)); try{ clearKO(); }catch(e){} dlog('action',{name:'zombie_revive'}); hint('🧟 蘇り！ 体力が半分で生き返った！',true); return true; } if(!(hpStock>0)) return false; hpStock--; playerHp=playerHpMax; try{ clearKO(); }catch(e){} dlog('action',{name:'hp_stock_revive',left:hpStock}); hint(`💖 体力ストックを1つ使って復活した！体力が全回復（残りストック${hpStock}）`,true); playSfx('combo'); return true; }   // topUsed＝首席アタックを今回のゲームで使ったか（敵が変わっても戻らない）
//   // stomach＝カエルが飲み込んだカード
function buzzGate(d){ if(!(buzzTurns>0)||!(d>0)) return d; if(Math.random()<0.5){ hint('ブーン！ひらりと躱した！',true); return 0; } hint('ブーン…分身が外れた！',true); return Math.max(d,playerHp); }
let playerHp=100, playerHpMax=100, enemyTurn=0, poisonPenalty=0, poisonPer=0, enemySched={}, lastFi=-1;
const bashMulNow=()=>Math.max(DIS_PARAM.bashMulMin, hand.filter(c=>c&&c.kind==='troop').length*DIS_PARAM.bashPerCard);   // 斧：当たった時にダメージが何倍になるか（手札の数字カードの枚数×0.3。0枚なら0倍＝次の攻撃は0）
function nextDisTurn(){ const pend0=atkPend(), base=pend0?prevSnap.t:enemyTurn; const ks=Object.keys(enemySched).map(Number).filter(t=>t>base&&isDisEv(enemySched[t])&&DIS_NAME[enemySched[t]]).sort((a,b)=>a-b); return ks[0]; }   // 次に来る妨害（攻撃力×2は含めない）の発動ターン
let jamArmed=false, bashDmg=200, bashRateNow=0.7, bashHist=[200], bashRateHist=[0.7];   // bashHist＝斧のダメージの推移／bashRateHist＝斧の命中率の推移（新waveで戻る）   // jamArmed＝アサシンの行動封じ待機中／bashDmg＝バイキングの物理で殴るの次のダメージ（当たるたびに2倍）
let bulletLeft=0;   // バレットタイムの残りターン（この間は時間が止まり、ターンも進まない）
let enemyFreeze=0, enemyPoisonPer=0, hpBonus=0, specBonusK={}, specProg={}, specPlusBought=0;   // specBonusK＝ストアで買った「特殊技+1」（持ち技ごと）／specPlusBought＝買った回数（値段が上がる）
//   // 反射の手鏡：敵の停止ターン数／敵が受ける毒（毎ターンの減少量）／栄養ドリンクの体力加算
const EVENT_INFO={
  rage:{icon:'🔥',label:'攻撃力×2',cls:'ev-rage'},
  seal:{icon:'🔒',label:'旗を封鎖',cls:'ev-seal'},
  poison:{icon:'☠',label:'毒',cls:'ev-poison'},
  half:{icon:'🛡',label:'防御（次の攻撃3割減）',cls:'ev-dis'},
  colnull:{icon:'🎨',label:'色封じ（特定色のコンボ無効）',cls:'ev-dis'},
  cfield:{icon:'💀',label:'カラフルフィールド',cls:'ev-dis'},
  pfield:{icon:'🌀',label:'パニックフィールド',cls:'ev-dis'},
  autonum:{icon:'🔢',label:'敵の数字カードの設置',cls:'ev-dis'},
  guard:{icon:'⬇',label:'コンボダウン（−1）',cls:'ev-dis'},
  bguard:{icon:'⬇',label:'大コンボダウン（−10）',cls:'ev-dis'},
  bomb:{icon:'💣',label:'時限ボム',cls:'ev-dis'},
  minus:{icon:'➖',label:'マイナスの武器',cls:'ev-dis'},
  null:{icon:'🚫',label:'無効の呪い',cls:'ev-dis'},
  freeze:{icon:'❄',label:'いてつくはどう',cls:'ev-dis'},
  dark:{icon:'🌑',label:'暗闇',cls:'ev-dis'},
  deatheater:{icon:'👹',label:'デスイーター',cls:'ev-dis'},
  arrow:{icon:'↗',label:'矢印パネル',cls:'ev-dis'},
  ghost:{icon:'🕳',label:'ワームホール',cls:'ev-dis'},
  minusrain:{icon:'🌧',label:'マイナスレイン',cls:'ev-dis'},
  wipe:{icon:'💥',label:'全滅（旗のカードが消える）',cls:'ev-dis'},
  assassin:{icon:'🗡',label:'暗殺（旗のカードが1枚墓地へ）',cls:'ev-dis'},
  blind:{icon:'🌫',label:'ブラインド（旗を黒い煙で覆う）',cls:'ev-dis'},
  punch:{icon:'👊',label:'物理攻撃（70%で70ダメージ）',cls:'ev-dis'},
  comboreset:{icon:'💥',label:'コンボリセット',cls:'ev-dis'},
  colhalf:{icon:'🎨',label:'色コンボ半減',cls:'ev-dis'}
};
/* ===== 呪いカード（毒・封鎖）：山札に混ざり、捨てられず、使うと効果が発動する ===== */
const CURSE_DEF={
  poison:{type:'curse_poison',name:'毒',short:'☠毒',desc:'使うと5ターンの間、毎ターン2ダメージを受ける。捨てられない（補充・差し替えで消すとスーパーコンボ−5）。シャッフルでのみ山札に戻せる。'},
  seal:{type:'curse_seal',name:'封鎖',short:'🔒封鎖',desc:'使うと好きな旗を1つ封鎖できる。捨てられない（補充・差し替えで消すとスーパーコンボ−5）。シャッフルでのみ山札に戻せる。'},
  bomb:{type:'curse_bomb',name:'時限ボム',short:'💣ボム',desc:'手札に来た時点から5ターンのカウント。その間に旗へ置いて役を揃えないと（持っていても）爆発してスーパーコンボ−20。捨てられない（補充・差し替えで消すとスーパーコンボ−5）。'},
  dark:{type:'curse_dark',name:'暗闇',short:'🌑暗闇',desc:'使うと数ターンの間、攻撃の予測表示が半分に見えなくなる。捨てられない（補充・差し替えで消すとスーパーコンボ−5）。'},
  minus:{type:'curse_minus',name:'マイナスの武器',short:'➖武器',desc:'（旧）'},
  wipe:{type:'curse_wipe',name:'全滅',short:'💥全滅',desc:'使うと好きな旗を1つ選び、そこのカードを全て墓地へ送る（自分のカードが消える）。捨てられない（補充・差し替えで消すとスーパーコンボ−5）。聖水で消せる。'},
  null:{type:'curse_null',name:'無効の呪い',short:'🚫無効',desc:'使うと5ターンの間、軍師カードの効果が無効になる。敵の呪い（毒・封鎖・ボム・暗闇）の効果も無効になる。捨てられない（補充・差し替えで消すとスーパーコンボ−5）。'}
};
/* ===== 敵の妨害行動（月の民を倒した後、強めの敵から）：数字はここで調整 ===== */
const DIS_START_LV=3;   // この強さ(lv)以上の敵から妨害を始める（72位→lv1 … 55位=lv18）
const DIS_PARAM={halfAtk:0.7, jamRate:0.7, bashRate:0.7, bashPerCard:0.3, bashMulMin:0, bashTurnDown:0.05, bashHitDown:0.1, bashRateMin:0.1, bashBase:200, venomDmg:2, punchRate:0.7, punchDmg:70, blindTurns:3, startTurn:6, assassinLv:22, midLv:58, minusRangeMid:[1,4], numMaxMid:6, earlyLv:13, earlyEvery:0.8, lateLv:40, lateEvery:0.25, softLv:28, softEvery:1.2, poisonTurns:5, removePenalty:5, bombPenalty:20, cfieldPenalty:5, colnullTurns:5, minusRange:[3,8], nullTurns:5, guardTurns:6, bguardTurns:4, bombFuse:5, bombKeep:0.5, darkTurns:5, halfTurns:6, rainTurns:10, harshLv:30, harshFavLv:48, every:0.40, wipeLv:8, softMul:1.1, wipeW:1};   // every＝妨害の間隔（敵のgap×この値）。妨害は最初の攻撃×2の半gap後から入り、順番は同じ敵との戦闘中は攻撃(wave)をまたいで続く
// 通常敵：[最低lv, 行動の順番]（該当する最大のlvの行を使う。攻撃×2の次の枠に、この順で1つずつ入る）
// half＝防御(次の攻撃3割減)／colnull＝色封じ(5ターン特定の色のコンボ無効)／guard,bguard＝コンボダウン(−1/−10：頻度は少なめ)／cfield＝カラフルフィールド／bomb＝時限ボム
const DIS_TIERS=[
  [3,['half']],
  [10,['half','autonum','colnull','autonum']],
  [14,['half','autonum','colnull','guard','autonum']],
  [16,['half','autonum','colnull','guard','autonum','comboreset']],
  [18,['half','autonum','colnull','guard','autonum','comboreset']],
  [28,['half','colnull','autonum','autonum','minusrain']],
  [38,['half','colnull','cfield','autonum','autonum','minusrain','arrow']],
  [48,['half','cfield','bomb','autonum','colnull','pfield','autonum','minus','null','guard','minusrain','arrow']],
  [58,['half','bomb','comboreset','cfield','autonum','pfield','colnull','autonum','minus','null','bguard','minusrain','arrow','ghost']],
  [LADDER_N-6,['half','bomb','comboreset','autonum','cfield','pfield','autonum','colnull','minus','null','dark','freeze','bguard','guard','minusrain','arrow','ghost']]
];
const DIS_BOSS={'火星人':['half','colnull','guard'],'水星人':['half','cfield','bomb','autonum','colnull','pfield','autonum','minus','null','bguard','minusrain','arrow'],'金星人':['half','comboreset','cfield','bomb','autonum','colnull','pfield','autonum','minus','null','dark','bguard','minusrain','arrow','ghost'],'土星人':['half','comboreset','cfield','bomb','autonum','colnull','pfield','autonum','minus','null','dark','freeze','bguard','guard','minusrain','arrow','ghost'],'太陽神':['half','comboreset','cfield','bomb','autonum','colnull','pfield','autonum','minus','null','dark','freeze','bguard','guard','minusrain','arrow','ghost']};
['assassinLv','midLv','earlyLv','lateLv','softLv','harshLv','harshFavLv','wipeLv'].forEach(k=>{ DIS_PARAM[k]=LV84(DIS_PARAM[k]); });
DIS_TIERS.forEach(t=>{ t[0]=LV84(t[0]-(t[0]>80?10:0)); });   // 最後の段（LADDER_N-6）は、84体の時の78番目
const DIS_OFF=['dark','deatheater'];   // 停止したい行動の名前を入れると、その行動は出なくなる
const DIS_NAME={punch:'物理攻撃(70%で70ダメージ)',blind:'ブラインド(旗を3ターン黒い煙で覆う)',assassin:'暗殺(旗のカード1枚が墓地へ)',ghost:'ワームホール(次に置いたカード1枚が一緒に墓地へ)',half:'防御(次の攻撃3割減)',colnull:'色封じ(5T特定色コンボ無効)',guard:'コンボダウン(−1)',bguard:'大コンボダウン(−10)',bomb:'時限ボム',cfield:'カラフルフィールド',pfield:'パニックフィールド',autonum:'敵の数字カード設置',minus:'マイナスの武器(装備)',freeze:'いてつくはどう',dark:'暗闇',colhalf:'色コンボ半減',null:'無効の呪い',comboreset:'コンボリセット(全コンボ0)',minusrain:'マイナスレイン(10T数字−1)',deatheater:'デスイーター(旗の1枚目を食う)',arrow:'矢印パネル(置いたカードが矢印の方向の旗へ滑る)',wipe:'全滅(旗を1つ空にするカード)'};
const EVENT_SHORT={punch:'殴る',blind:'煙',assassin:'暗殺',ghost:'ワーム',poison:'毒',seal:'封鎖',half:'防御',colnull:'色封じ',colhalf:'色半減',guard:'ｺﾝﾎﾞ↓',bguard:'ｺﾝﾎﾞ↓↓',bomb:'ボム',cfield:'カラフル',pfield:'パニック',autonum:'敵数字',minus:'マイナス',null:'無効',dark:'暗闇',freeze:'いてつく',comboreset:'ｺﾝﾎﾞ0',minusrain:'ﾏｲﾅｽ雨',deatheater:'ﾃﾞｽｲｰﾀｰ',arrow:'矢印',wipe:'全滅'};
const BIG_EVS=['colhalf','colnull','comboreset','bguard','half','freeze','minusrain','punch'];   // 急に来ると困る「大技」：数ターン前からカウントダウンで知らせる
const BIG_LEAD=3;
let bigWarned={};
function bigCountdown(){   // 大技が来る3・2・1ターン前に、画面の真ん中に大きなカウントダウンを出す
  for(let n=BIG_LEAD;n>=1;n--){
    const t=enemyTurn+n, ev=enemySched[t]; if(!ev||!BIG_EVS.includes(ev)) continue;
    const key=t+':'+n; if(bigWarned[key]) continue; bigWarned[key]=1;
    const inf=EVENT_INFO[ev]||{}, pn=PRE_NOTE[ev]?PRE_NOTE[ev]:'';
    hint(`⚠ あと${n}ターンで大技：${inf.icon||''}${inf.label||ev}${pn?'　'+pn:''}`,true);
    const bn=document.getElementById('evBanner'); if(bn){ bn.classList.add('dis'); bn.textContent=`⚠ あと${n}ターン ${inf.icon||''}${inf.label||''}`; bn.classList.remove('show'); void bn.offsetWidth; bn.classList.add('show'); }
    let ov=document.getElementById('bigCount'); if(!ov){ ov=document.createElement('div'); ov.id='bigCount'; document.body.appendChild(ov); }
    ov.className='n'+n; ov.innerHTML=`<div class="bc-ic">${inf.icon||'⚠'}</div><div class="bc-n">${n}</div><div class="bc-t">${inf.label||ev}</div>`;
    ov.style.display='flex'; ov.style.animation='none'; void ov.offsetWidth; ov.style.animation='bigCountIn 1.5s ease-out forwards';
    setTimeout(()=>{ if(ov.className==='n'+n) ov.style.display='none'; },1550);
    try{ playSfx('warn'); }catch(e){}
    if(n===1){ try{ document.body.animate([{boxShadow:'inset 0 0 0 rgba(255,40,40,0)'},{boxShadow:'inset 0 0 90px rgba(255,40,40,.75)'},{boxShadow:'inset 0 0 0 rgba(255,40,40,0)'}],{duration:900,iterations:2}); }catch(e){} }
    break;   // 同じターンに2つ重ねない（近い方だけ）
  }
}
const PRE_NOTE={colhalf:'選ばれた色のコンボが半分に！',colnull:'選ばれた色のコンボが使えなくなる！',freeze:'敵が時間を止める！',comboreset:'スーパーコンボが全部0に！',bomb:'時限ボムを手札に押し付けられる！'};
const isDisEv=ev=>ev!=='rage';   // 攻撃力×2だけ上のレーン。それ以外（毒・封鎖・妨害）は下のレーン
const poisonOn=()=>turnCounter<(dis.poisonUntil||0);
const isEnemyEq=c=>!!c&&c.enemyCard===true;   // 敵に押し付けられたマイナスの装備（捨てられない・墓地や山札には入らない）
const eqv=v=>v<0?String(v):v+'+';
const isMidGame=()=>{ const w=WAVES[stageIndex]; return !!w && !w.boss && w.lv<DIS_PARAM.midLv; };   // ゲーム中盤（強い数字を出さない）
function makeMinusEq(){ const r=isMidGame()?DIS_PARAM.minusRangeMid:DIS_PARAM.minusRange; return {kind:'monster',sub:'number',value:-(r[0]+Math.floor(Math.random()*(r[1]-r[0]+1))),enemyCard:true,uid:uid()}; }
// ===== 敵ごとの個性（ここだけ書き換えればOK）=====
// '敵の名前':{dis:[妨害の順番], gap:妨害の間隔(ターン。省略で通常), first:最初の妨害ターン(省略で通常)}
// 使える妨害: half colnull guard bguard bomb cfield pfield minus null dark freeze autonum(敵の数字カードを勝手に置く)
// 例) 'ゾンビ':{dis:['half','autonum'], gap:8},
// dis=その敵が使う妨害を順番に繰り返す／nums=敵の数字カード(autonum)で出す固定カード[色,数字]（順番に出る）。自由に書き換えてOK
const ENEMY_CFG={
  'コウモリ':{dis:['blind','wipe'],fav:['blind','blind','blind','blind'],gap:2},   // lv16：ブラインドを頻繁に（間隔2ターン＝以前の2倍の回数、ブラインドが約8割）
  'バイキング':{dis:['punch','half','colnull','autonum','guard','autonum','comboreset'],fav:['punch','punch']},   // lv18：物理で殴る（70%で70ダメージ）   // lv18
  'アサシン':{dis:['assassin','autonum','minus'],fav:['assassin','assassin','assassin']},   // lv19（旧・巨大ムカデ）：暗殺
  '沼のリザードマン':{dis:['pfield','autonum','minus','half'],fav:['pfield','pfield','pfield','pfield'],gap:3},   // lv20：パニックフィールドを他の敵の約2倍の多さで（間隔3ターン・約6割）
  '若いオーク':{dis:['half','colnull','autonum','guard','autonum','comboreset']},   // lv21
  'ゴブリン':{dis:['half','colnull','autonum','guard','autonum','comboreset']},   // lv22
  'ミイラ':{dis:['half','colnull','autonum','guard','autonum','comboreset']},   // lv23
  'ガーゴイル':{dis:['half','colnull','autonum','guard','autonum','comboreset']},   // lv24
  'ゾンビ':{dis:['half','colnull','autonum','guard','autonum','comboreset']},   // lv25
  'モンク':{dis:['half','colnull','autonum','guard','autonum','comboreset']},   // lv26
  '侍':{dis:['half','colnull','autonum','guard','autonum','comboreset']},   // lv27
  '農夫':{dis:['colnull','half','autonum','guard','comboreset','autonum'],nums:[['orange',1],['red',2],['green',3]]},   // lv28
  '騎士':{dis:['colnull','half','autonum','guard','comboreset','autonum'],nums:[['purple',1],['blue',3],['yellow',1]]},   // lv29
  '死霊術師':{dis:['half','colnull','autonum','guard','comboreset','autonum','minusrain'],nums:[['red',1],['green',4],['orange',3]]},   // lv30
  'ジャックランタン':{dis:['colnull','half','autonum','guard','comboreset','autonum','minusrain'],nums:[['blue',1],['yellow',1],['purple',1]]},   // lv31
  '海賊王':{dis:['bomb','autonum','cfield','half','minus','guard','autonum'],nums:[['blue',7],['yellow',3],['red',6]]},   // lv35
  'メデューサ':{dis:['colnull','half','autonum','guard','comboreset','autonum','minusrain'],nums:[['yellow',1],['purple',3],['blue',1]]},   // lv33
  '空賊王':{dis:['pfield','autonum','colnull','guard','minus','half','autonum'],nums:[['orange',5],['green',8],['purple',4]]},   // lv36
  'トロル':{dis:['half','colnull','autonum','guard','comboreset','autonum','minusrain'],nums:[['purple',1],['blue',1],['yellow',1]]},   // lv35
  '山賊王':{dis:['colnull','half','autonum','guard','comboreset','autonum','minusrain'],nums:[['red',1],['green',2],['orange',3]]},   // lv36
  '猛牛の戦車':{dis:['half','colnull','autonum','guard','comboreset','autonum','minusrain'],nums:[['blue',1],['yellow',3],['purple',1]]},   // lv37
  '暗黒の傭兵':{dis:['colnull','cfield','autonum','autonum','minusrain'],nums:[['orange',1],['red',5],['orange',6]]},   // lv38
  '元の身体':{dis:['colnull','autonum','cfield','autonum','minusrain'],nums:[['red',3],['orange',1],['red',2]]},   // lv39
  '暗黒騎士':{dis:['autonum','cfield','colnull','autonum','minusrain','arrow'],nums:[['yellow',5],['red',2],['blue',4]]},   // lv40
  '暗黒騎士の師匠':{dis:['colnull','half','autonum','cfield','autonum','minusrain','arrow'],nums:[['green',6],['purple',5],['green',4]]},   // lv41
  'マジシャン':{dis:['half','autonum','colnull','cfield','autonum','minusrain','arrow'],nums:[['orange',2],['green',1],['orange',2]]},   // lv42
  '小竜':{dis:['cfield','colnull','autonum','autonum','minusrain','arrow'],nums:[['blue',6],['purple',1],['blue',6]]},   // lv43
  '火を吹くワイバーン':{dis:['colnull','half','autonum','cfield','autonum','minusrain','arrow'],nums:[['yellow',2],['green',1],['blue',3]]},   // lv44
  '竜騎士':{dis:['colnull','cfield','autonum','autonum','minusrain','arrow','ghost'],nums:[['green',1],['purple',5],['purple',1]]},   // lv45
  '古龍':{dis:['cfield','autonum','colnull','autonum','minusrain','arrow','ghost'],nums:[['yellow',2],['green',1],['orange',1]]},   // lv46
  '氷の古竜':{dis:['cfield','autonum','colnull','autonum','minusrain','arrow','ghost'],nums:[['yellow',6],['purple',5],['red',6]]},   // lv47
  '雷を操る竜':{dis:['null','autonum','minus','autonum','minusrain','arrow','ghost'],nums:[['yellow',1],['purple',2],['red',3]]},   // lv48
  '阿修羅':{dis:['minus','guard','pfield','autonum','autonum','minusrain','arrow','ghost'],nums:[['blue',3],['purple',2],['orange',1]]},   // lv49
  '二股竜':{dis:['minus','guard','pfield','autonum','autonum','minusrain','arrow','ghost'],nums:[['blue',3],['purple',2],['orange',1]]},   // 阿修羅の隣に足した竜
  '山を砕く巨竜':{dis:['cfield','null','autonum','guard','autonum','minusrain','arrow','ghost'],nums:[['red',1],['purple',3],['orange',2]]},   // lv50
  '先導者':{dis:['pfield','minus','autonum','autonum','minusrain','arrow','ghost'],nums:[['green',1],['red',6],['orange',5]]},   // lv51
  '探究者':{dis:['colnull','null','autonum','autonum','minusrain','arrow','ghost'],nums:[['blue',4],['red',5],['blue',4]]},   // lv52
  '革命者':{dis:['cfield','minus','bomb','autonum','autonum','minusrain','arrow','ghost'],nums:[['purple',5],['red',4],['red',6]]},   // lv53
  '追従者':{dis:['colnull','guard','autonum','pfield','autonum','minusrain','arrow','ghost'],nums:[['orange',4],['green',1],['purple',2]]},   // lv54
  '聖職者':{dis:['null','pfield','autonum','autonum','minusrain','arrow','ghost'],nums:[['blue',5],['orange',4],['yellow',3]]},   // lv55
  '敗者':{dis:['autonum','null','colnull','autonum','bomb','minusrain','arrow','ghost'],nums:[['blue',3],['orange',3],['yellow',1]]},   // lv56
  '悪魔の将軍':{dis:['null','guard','minus','autonum','autonum','minusrain','arrow','ghost'],nums:[['purple',3],['blue',6],['red',1]]},   // lv57
  '全ての邪悪を背負った魔王':{dis:['cfield','pfield','autonum','bomb','autonum','half','minusrain','arrow','ghost']},   // lv58
  '躍動者':{dis:['colnull','minus','null','autonum','autonum','minusrain','arrow','ghost'],nums:[['red',9],['blue',9],['green',5]]},   // lv59
  '魔王の親衛兵':{dis:['autonum','cfield','pfield','autonum','bguard','half','comboreset','minusrain','arrow','ghost'],nums:[['purple',7],['red',10],['blue',8]]},   // lv60
  '最弱の四天王':{dis:['bomb','cfield','minus','autonum','comboreset','autonum','minusrain','arrow','ghost'],nums:[['yellow',4],['red',7],['red',6]]},   // lv61
  '魔王の影':{dis:['pfield','bguard','colnull','autonum','comboreset','autonum','minusrain','arrow','ghost'],nums:[['green',4],['green',10],['red',4]]},   // lv62
  '魔王の化身':{dis:['cfield','bguard','autonum','bomb','comboreset','autonum','minusrain','arrow','ghost'],nums:[['orange',4],['red',4],['green',8]]},   // lv63
  '不死身の魔王':{dis:['null','bguard','colnull','autonum','comboreset','autonum','minusrain','arrow','ghost'],nums:[['yellow',6],['green',7],['green',6]]},   // lv64
  '深淵の魔王':{dis:['null','cfield','autonum','pfield','autonum','minus','half','comboreset','minusrain','arrow','ghost']},   // lv65
  '終焉の魔王':{dis:['dark','colnull','autonum','comboreset','autonum','minusrain','arrow','ghost'],nums:[['blue',9],['orange',3],['yellow',9]]},   // lv66
  '滅びの化身':{dis:['cfield','bomb','autonum','guard','comboreset','autonum','minusrain','arrow','ghost'],nums:[['yellow',10],['red',8],['red',4]]},   // lv67
  '星を喰らうもの':{dis:['freeze','guard','dark','autonum','comboreset','autonum','minusrain','arrow','ghost'],nums:[['yellow',9],['orange',6],['purple',3]]},   // lv68
  '次元を砕く者':{dis:['freeze','bomb','autonum','comboreset','autonum','minusrain','arrow','ghost'],nums:[['blue',4],['orange',4],['yellow',8]]},   // lv69
  '時の支配者':{dis:['minus','bomb','autonum','comboreset','autonum','minusrain','arrow','ghost'],nums:[['purple',5],['red',7],['blue',3]]},   // lv70
  '世界の終わり':{dis:['guard','minus','colnull','autonum','comboreset','autonum','minusrain','arrow','ghost'],nums:[['orange',3],['blue',6],['green',9]]},   // lv71
  '全てを無に帰すもの':{dis:['cfield','freeze','half','autonum','comboreset','autonum','minusrain','arrow','ghost'],nums:[['purple',3],['red',9],['orange',3]]},   // lv72
  '水星人':{dis:['colnull','cfield','autonum','bguard'],nums:[['green',6],['purple',7],['yellow',4]]},   // lv★
  '金星人':{dis:['bomb','autonum','minus','bguard'],nums:[['purple',3],['orange',3],['green',9]]},   // lv★
  '土星人':{dis:['ghost','freeze','bomb','comboreset','colnull','minus','minusrain','arrow']},   // lv★
  '太陽神':{dis:['ghost','colnull','comboreset','cfield','autonum','minusrain','arrow'],nums:[['blue',10],['blue',9],['orange',8]]},   // lv★
};
function disEveryAt(w){   // 妨害の間隔の倍率：lateLv(40)を過ぎたら、最後の敵(lateEvery)に向けてだんだん短く（＝妨害が増える）
  if(w.boss||w.lv<=DIS_PARAM.lateLv) return DIS_PARAM.every;
  const t=Math.min(1,(w.lv-DIS_PARAM.lateLv)/Math.max(1,LADDER_N-DIS_PARAM.lateLv));
  return DIS_PARAM.every+(DIS_PARAM.lateEvery-DIS_PARAM.every)*t;
}
function disList(w){
  if(typeof comboRestricted==='function' && comboRestricted()) return [];
  let r=[];
  if(ENEMY_CFG[w.name]&&ENEMY_CFG[w.name].dis) r=ENEMY_CFG[w.name].dis;
  else if(w.boss) r=DIS_BOSS[w.name]||[];
  else if(w.lv>=DIS_START_LV) DIS_TIERS.forEach(t=>{ if(w.lv>=t[0]) r=t[1]; });
  if((w.boss||w.lv>=DIS_PARAM.wipeLv) && r.length && !r.includes('wipe')) r=[...r,'wipe'];   // 全滅カード：どの敵も出す
  if((w.boss||w.lv>=DIS_PARAM.assassinLv) && r.length && !r.includes('assassin')) r=[...r,'assassin'];
  if(!w.boss && r.length && !r.includes('arrow')) r=[...r,'arrow'];   // 矢印パネル：レベル1の基本の妨害。出始め以降の敵はみんな使う   // 暗殺：どの敵も出す（旗のカードが1枚墓地へ）
  if(!w.boss && w.lv>=DIS_PARAM.harshLv && w.lv%2===0 && r.includes('colnull') && !r.includes('colhalf')) r=[...r.slice(0,r.indexOf('colnull')+1),'colhalf',...r.slice(r.indexOf('colnull')+1)];   // 色コンボ半減：色封じを持つ敵のうち偶数レベルの敵に割り当てる（誰も使っていなかった妨害の再分配。個別に変えるときはENEMY_CFGのdisに書く）
  if(r.length&&w.events){ ['poison','seal'].forEach(k=>{ if(w.events[k]>0&&!r.includes(k)) r=[...r,k]; }); }   // 毒・封鎖の呪いカードは、最初から山札に入れず、妨害レーンの技として手札に押し付ける
  r=r.filter(k=>!DIS_OFF.includes(k));
  if(!w.boss){ const fav=(ENEMY_CFG[w.name]||{}).fav||[]; r=r.filter(k=>w.lv>=disFrom(k)||fav.includes(k)); }   // （その敵の得意技だけは例外）   // 妨害技のレベル表：その技の「出始め」より弱い敵は使わない
  { const ia=r.indexOf('autonum'); if(ia>1){ r=r.slice(); r.splice(ia,1); r.splice(1,0,'autonum'); } }   // 数字カードは2番目に前倒し（戦闘の前半から出す）
  if(!w.boss && w.lv<DIS_PARAM.harshLv){   // 序盤は、プレイでどうにかできる「旗（シート）の妨害」だけ。防御・コンボ系は出さない
    r=r.filter(k=>!HARSH_DIS.includes(k));
    SHEET_DIS.forEach(([t,minLv])=>{ if(w.lv>=minLv && !r.includes(t) && !DIS_OFF.includes(t)) r.push(t); });
  }
  return r;
}
const HARSH_DIS=['half','guard','bguard','comboreset','colnull','colhalf','null','freeze','dark'];   // 避けようがない妨害（防御＝次の攻撃3割減、コンボ減らし等）
// ── 妨害技のレベル表 ──  [難しさ(1やさしい〜5きつい), 出始めの敵(何番目の敵から使うか。1〜94)]
//  1＝置き方で避けられる／2＝旗1つが不自由になる／3＝カードや旗を失う／4＝数ターン全体に効く・攻撃が弱まる／5＝スーパーコンボを直接こわす
const DIS_LEVEL={
  autonum:[1,3], arrow:[1,6], blind:[1,16],
  cfield:[2,9], pfield:[2,12], minus:[2,15], punch:[2,20],
  bomb:[3,20], assassin:[3,24], wipe:[3,27], deatheater:[3,28],
  ghost:[2,14], minusrain:[4,34], half:[4,36], guard:[4,38], colhalf:[4,40],
  colnull:[5,44], comboreset:[5,50], null:[5,57], bguard:[5,69], freeze:[5,90], dark:[5,88]
};
const disFrom=k=>DIS_LEVEL[k]?DIS_LEVEL[k][1]:0, disLevel=k=>DIS_LEVEL[k]?DIS_LEVEL[k][0]:0;
const SHEET_DIS=['autonum','arrow','cfield','pfield','minus','bomb','assassin','ghost','minusrain'].map(t=>[t,disFrom(t)]);   // 序盤の敵に自動で足す「旗やカードに関わる妨害」（出始めはレベル表のとおり）
const SOFT_DIS=['arrow','autonum','cfield','pfield','minus','null','dark','bomb','wipe','assassin'];   // カードを押し付ける／場を荒らす妨害（頻度を少し上げる）。大きい不可逆な技（防御・コンボ減・色封じ・凍結・ワーム・デスイーター・マイナスレイン）は据え置き
let disCount={}, disLast=null;   // 敵ごとの妨害の発動回数（回数が少ない技から優先して出す＝どの技も満遍なく出る）
function disWeights(w,dl){
  const wt=disWeights0(w,dl), ec=ENEMY_CFG[w.name]||{};
  if(ec.fav&&ec.fav.length&&wt.wipe!==undefined&&wt.wipe<DIS_PARAM.wipeW) wt.wipe=DIS_PARAM.wipeW;   // 全滅は得意技でなくても普通に出る
  SOFT_DIS.forEach(t=>{ if(wt[t]>0) wt[t]*=DIS_PARAM.softMul; });
  return wt;
}
function disWeights0(w,dl){   // 敵ごとの「得意技」：ENEMY_CFG の fav:[...]（同じ技を並べるほど重い）か、無ければ名前から決まる偏りを使う（どの敵も得意技・準得意・苦手が固定）
  const types=[...new Set(dl)], wt={};
  const ec=ENEMY_CFG[w.name]||{};
  if(ec.fav&&ec.fav.length){ types.forEach(t=>{ wt[t]=0.4; }); ec.fav.forEach(t=>{ if(wt[t]!==undefined) wt[t]=(wt[t]<1?0:wt[t])+1; }); return wt; }
  let h=0; for(const ch of String(w.name)) h=(h*131+ch.charCodeAt(0))>>>0;
  types.forEach(t=>{ wt[t]=1; });
  const cand=((!w.boss && w.lv<DIS_PARAM.harshFavLv)?types.filter(t=>!HARSH_DIS.includes(t)):types).filter(t=>t!=='wipe');   // 全滅は得意技にならない（普通の頻度）   // 序盤は、避けようのない妨害を得意技にしない
  const n=cand.length; if(n<=0) return wt;
  if(n===1){ wt[cand[0]]=7; return wt; }
  const f1=h%n, f2=(f1+1+((h>>>5)%(n-1)))%n; wt[cand[f1]]=7; wt[cand[f2]]=3;
  if(n>=5){ const rest=cand.map((t,i)=>i).filter(i=>i!==f1&&i!==f2); wt[cand[rest[(h>>>9)%rest.length]]]=0; }
  if(!w.boss && w.lv<DIS_PARAM.harshFavLv) types.forEach(t=>{ if(HARSH_DIS.includes(t)) wt[t]=0.5; });   // 5種類以上なら1つは苦手（ほぼ出さない）
  return wt;
}
function pickDisSeq(dl,n,w){
  const wt=disWeights(w,dl), types=Object.keys(wt).filter(t=>wt[t]>0), out=[]; let l1=disLast, l2=null;
  for(let i=0;i<n;i++){
    let cs=types.slice(); if(l1&&l1===l2&&cs.length>1) cs=cs.filter(x=>x!==l1);   // 同じ技が3回続くのだけは避ける
    let tot=0; cs.forEach(t=>{ tot+=wt[t]; }); let r=Math.random()*tot, pick=cs[cs.length-1];
    for(const t of cs){ r-=wt[t]; if(r<=0){ pick=t; break; } }
    if(i===0 && disFired===0){ pick=types.slice().sort((a,b)=>wt[b]-wt[a])[0]; }   // 最初の1回は得意技
    out.push(pick); l2=l1; l1=pick;
  }
  return out;
}
let disFired=0, mushDmg=1, mushKill=false;   // mushDmg＝毒キノコの次のダメージ（敵ごとに1へリセット）
let dis={guardN:0,guardUntil:0,halfColor:null,halfUntil:0,darkUntil:0,nullUntil:0};
let haunt={};   // ワームホール：旗の番号→1（カードが1枚置かれるまで居続ける。置かれたカードと一緒に消える）
const disGuardOn=()=>dis.guardN>0 && enemyTurn<dis.guardUntil;
const disHalfOn=sym=>!!sym && dis.halfColor===sym && enemyTurn<dis.halfUntil;
const disDarkOn=()=>turnCounter<dis.darkUntil;
const nullOn=()=>turnCounter<dis.nullUntil;
const curseKind=c=>({curse_poison:'poison',curse_seal:'seal',curse_bomb:'bomb',curse_dark:'dark',curse_minus:'minus',curse_null:'null',curse_wipe:'wipe'})[c.type]||'seal';
const minusCands=()=>flags.map((f,i)=>({f,i})).filter(({f})=>!f.closed&&!isLocked(f)&&!f.negated);
const isEnemyCard=c=>isCurse(c)||isEnemyEq(c);
function bigFx(ic,t,sub,boom,ms){
  try{ const d=document.createElement('div'); d.className='big-fx'+(boom?' boom':''); d.innerHTML=`<div class="bf-ic">${ic}</div><div class="bf-t">${t}</div>${sub?`<div class="bf-s">${sub}</div>`:''}`; document.body.appendChild(d); if(ms) d.style.animationDuration=(ms/1000)+'s'; setTimeout(()=>d.remove(),ms||2500); }catch(e){}
}
let boomFx=null;
function comboLoss(pen,msg,col){
  if(hasAcc('combo_ins')){ pen=Math.ceil(pen*Math.max(0,1-ACC_NEW.ins*accX())); msg='🛟 コンボ保険で減る量が半分に！ '+msg; }   // 持ち越しのスーパーコンボを下げる（色の指定がなければ、持っている色からランダムに1色）
  let ks=Object.keys(carryMap);
  if(col==='all'){} else if(col) ks=ks.filter(k=>k===col); else if(ks.length) ks=[ks[Math.floor(Math.random()*ks.length)]];
  const lost=ks.map(k=>CNAME[k]+(carryMap[k]-Math.max(1,carryMap[k]-pen)>0?'×'+carryMap[k]+'→×'+Math.max(1,carryMap[k]-pen):'')).join(' ');
  ks.forEach(k=>{ carryMap[k]=Math.max(1,carryMap[k]-pen); });
  if(boomFx&&ks.length){ bigFx('💥',boomFx,'スーパーコンボ −'+pen+'　'+lost,true); try{ screenShake(); }catch(e){} }
  hint(ks.length?msg.replace('スーパーコンボが',col!=='all'?CNAME[ks[0]]+'のスーパーコンボが':'スーパーコンボが'):(col&&col!=='all'?`${CNAME[col]}のスーパーコンボは持っていないので、減らなかった。`:'減らせるスーパーコンボがなかった。'),true); playSfx('warn'); try{ screenShake(); }catch(e){}
  try{ render(); }catch(e){}
}
function applyComboPenalty(n){   // 敵のカードを消した代償
  const pen=DIS_PARAM.removePenalty*n;
  comboLoss(pen,`💥 敵のカードを${n}枚消した代償で、スーパーコンボが−${pen}された！`);
}
const pfCands=()=>{ const base=evCands('pfield').map(c=>c.i); flags.forEach((f,i)=>{ const m=flagMonster(f); if(!f.closed&&!isLocked(f)&&m&&!m.enemyCard&&!m.pf&&(m.sub==='number'||m.sub==='combined')&&m.value>0&&!base.includes(i)) base.push(i); }); return base; };   // パニックフィールドは、自分の力の装備の上にも置ける（装備は残り、数字の逆転が乗る）
function makePanicField(){ return {kind:'monster',sub:'pfield',enemyCard:true,accumulatedBonus:0,uid:uid()}; }
function makeColorField(col){ return {kind:'monster',sub:'cfield',color:col||GAME_COLORS[Math.floor(Math.random()*GAME_COLORS.length)],enemyCard:true,accumulatedBonus:0,uid:uid()}; }
const wipeCands=()=>flags.map((f,i)=>({f,i})).filter(({f})=>!f.closed);   // 空の旗にも使える
const bombCands=()=>flags.map((f,i)=>({f,i})).filter(({f})=>!f.closed&&!isLocked(f)&&!f.bomb);
function bombBoom(i){
  const f=flags[i]; if(!f) return; f.bomb=0;
  if(nullOn()){ hint('🚫 ボムは無効化されて不発だった。',true); return; }
  boomFx=`F${i+1}のボムが爆発！`;
  comboLoss(DIS_PARAM.bombPenalty,`💥 F${i+1}のボムが爆発！ 役が揃わなかった代償で、スーパーコンボが−${DIS_PARAM.bombPenalty}された！`,'all'); boomFx=null;
}
function tickBombs(){
  hand.filter(c=>c&&c.type==='curse_bomb').forEach(c=>{   // 手札に渡った時点から導火線は進む。手札に持ったままでも、時間が来れば爆発する
    c.fuse=(c.fuse==null?DIS_PARAM.bombFuse:c.fuse)-1;
    if(c.fuse<=0){ hand.splice(hand.indexOf(c),1);
      if(nullOn()) hint('🚫 手札のボムは無効化されて不発だった。',true);
      else { boomFx='手札のボムが爆発！'; comboLoss(DIS_PARAM.bombPenalty,`💥 手札のボムが爆発！ 置かずに持っていた代償で、スーパーコンボが−${DIS_PARAM.bombPenalty}された！`,'all'); boomFx=null; } }
    else if(c.fuse===1){ bigFx('💣','手札のボム あと1ターン！','次のターンに爆発する'); playSfx('warn'); }
  });
  flags.forEach((f,i)=>{ if(f.bomb&&!f.closed){ f.bomb--; if(f.bomb<=0) bombBoom(i); else if(f.bomb===1){ bigFx('💣',`F${i+1}のボム あと1ターン！`,'役を揃えないと次のターンに爆発する'); playSfx('warn'); } } });
}
function askComboPenalty(n, ok){
  const pen=DIS_PARAM.removePenalty*n, bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">⚠ 敵のカードを消します</div><div class="reward-sub" style="margin-top:8px">敵のカードを${n}枚消すと、<b style="color:var(--danger)">スーパーコンボが−${pen}</b>されます。<br>（今の積み上げ：${carryTxt()}）<br>よろしいですか？</div><div style="display:flex;gap:10px;margin-top:12px"><button class="btn" id="cpNo" style="flex:1">やめる</button><button class="btn" id="cpYes" style="flex:1">消す</button></div></div>`;
  document.body.appendChild(bg);
  bg.querySelector('#cpNo').onclick=()=>bg.remove();
  bg.querySelector('#cpYes').onclick=()=>{ bg.remove(); ok(); };
}
function giveHandCard(c){   // 鉄則：手札が上限をこえても勝手に1枚消さない。こえた分は、自分で選んで捨てる（trimHand）
  picked=null; hand.push(c);
  try{ trimHand(); }catch(e){}
  return true;
}
const isCurse=c=>!!c && c.curse===true;
function makeCurse(sub){ return {kind:'tactics',...CURSE_DEF[sub],curse:true,sub:undefined,uid:uid()}; }
function removeAllCurses(){
  hand=hand.filter(c=>!isCurse(c)&&!isEnemyEq(c)); activeDeck=activeDeck.filter(c=>!isCurse(c)); 
  grandDeck=grandDeck.filter(c=>!isCurse(c)); graveyard=graveyard.filter(c=>!isCurse(c)&&!isEnemyEq(c));
}
function addWaveCurses(){
  removeAllCurses();
  const ev=WAVES[stageIndex].events||{};
  const n=WAVES[stageIndex].tier>=6?2:1;
  const subs=[];   // 毒・封鎖の呪いは、山札には最初から入れない（妨害レーンから手札に来る）
  subs.forEach(k=>{
    const pos=Math.max(0,activeDeck.length-Math.floor(Math.random()*Math.min(25,activeDeck.length+1)));
    activeDeck.splice(Math.min(pos,activeDeck.length),0,makeCurse(k));
  });
}
const DISABLED_EVENTS=['comboreset'];   // 一旦無効にしている敵イベント（予定表から外す）。戻すときは空にする
const stripDisabledEv=sc=>{ Object.keys(sc).forEach(k=>{ if(DISABLED_EVENTS.includes(sc[k])) delete sc[k]; }); return sc; };
function genSchedule(){ const sc=stripDisabledEv(genSchedule0());
  return sc; }
function genSchedule0(){
  const w=WAVES[stageIndex];
  if(w.fixed){ const s={}; Object.keys(w.fixed).forEach(k=>{ s[+k]=w.fixed[k]; }); return s; }
  const sched={};
  const evs=Object.assign({rage:1},w.events||{}); if(!(evs.rage>0)) evs.rage=1;
  const pool=Object.entries(evs).filter(([,v])=>v>0);
  const total=pool.reduce((s,x)=>s+x[1],0);
  let t=w.first+Math.floor(Math.random()*((w.firstRange||0)+1)), n=0;
  const others=pool.filter(([ty])=>ty!=='rage');
  const oTot=others.reduce((a,x)=>a+x[1],0);
  while(t<90){
    // 攻撃力×2は基本：1回目・3回目…は必ず入れ、間の回は他の特殊攻撃（無い敵は攻撃力×2）
    let type='rage';
    if(n%2===1){ n++; t+=w.gap; continue; } // 毒・封鎖は呪いカード（山札）になった
    sched[t]=type; n++;
    t+=w.gap; // 一定間隔
  }
  { const dl=disList(w);   // 妨害行動（月の民撃破後のみ）：攻撃×2とは別の枠に、最初の攻撃×2の半gap後から gap×every おきに入れる
    if(dl.length){ const soft=(!w.boss && w.lv<DIS_PARAM.softLv); const ec=ENEMY_CFG[w.name]||{}; const early=(!w.boss && w.lv<DIS_PARAM.earlyLv); /* 最初のほうの敵は妨害をゆっくり（初手の6ターン目からは出さない） */ const gp=ec.gap?Math.max(2,ec.gap):Math.max(2,Math.round(w.gap*(early?DIS_PARAM.earlyEvery:disEveryAt(w)*(soft?DIS_PARAM.softEvery:1))));  /* 火星人より弱い敵は妨害の間隔が倍 */ const tds=[]; for(let td=(ec.first||(early?w.first+Math.round(w.gap/2):DIS_PARAM.startTurn)); td<90; td+=gp){ if(!sched[td]) tds.push(td); } const seq=pickDisSeq(dl,tds.length,w); tds.forEach((td,i)=>{ sched[td]=seq[i]; }); } }
  if(w.enrageAt>0){ for(let k=0;k<3;k++) sched[w.enrageAt+k]='rage'; } // 終盤の敵は一定ターンを過ぎると3連続で攻撃力×2（狂暴化）
  return sched;
}
const SLOW_TURNS=10;   // 殴る：攻撃力の上昇を半分にする期間（ターン）
let slowWins=[];   // コボルトの殴る：[開始ターン,終了ターン]の間、攻撃力の上昇が半分
const slowN=k=>slowWins.filter(r=>k>r[0]&&k<=r[1]).length;   // コボルトの殴る：そのターンにかかっている重ね数
const slowLabel=(t,first)=>{ const w=slowWins.filter(r=>t>r[0]&&t<=r[1]); if(!w.length) return '⚔'; if(w.some(r=>r[1]===t)) return '終'; return first?('あと'+(Math.max(...w.map(r=>r[1]))-enemyTurn)):'⚔'; };   // 殴るの範囲：効く最後のマスに「終」、最初のマスに残りターン
const slowStyle=k=>{ const n=slowN(k); return n?` style="background:rgba(60,140,255,${Math.min(.8,.25*n)});border-color:rgba(130,190,255,.95)${slowWins.some(r=>r[1]===k)?';border-right:3px solid #fff':''}"`:''; };
function enemyAtkAt(t){
  const w=WAVES[stageIndex];
  let mult=1, te=t;
  for(let k=1;k<=t;k++){ const n=slowN(k); if(enemySched[k]==='rage') mult*=1+(BALANCE.rageMultiplier-1)*(hasAcc('rage_bell')?Math.max(0,1-ACC_NEW.bell*accX()):1)*Math.pow(0.5,n); if(n) te-=(1-Math.pow(0.5,n)); }   // 殴る：重ね掛けで1回なら上昇も攻撃力×2の増え分も1/2（×2→×1.5）、2回で1/4…
  const fk=FLAG_COUNT/BALANCE.flagCountAtkBase;
  return Math.round((w.atk + w.grow*(hasAcc('slow_chain')?Math.max(0,1-ACC_NEW.chain*accX()):1)*te)*fk*mult*monAtkMult*usurpMul);
}
const ACC_PARAM={quickTurns:12, quickMul:5, quickMulNoRole:5, quickTurns2:15, quickMul2:1.5, quickMulNoRole2:1.5};   // 早撃ちのブーツ：このターン以内に全部の旗を完成させて攻撃すると、総攻撃力がこの倍になる（倍の腕輪で増え分が2倍）
function quickMult(t,noRole){   // 12ターン以内：全部役あり×5／役なし混じり×2。15ターン以内：×1.5／×1.1（倍の腕輪で増え分が2倍）
  if(!hasAcc('quick_boots')) return 1;
  const m=t<=ACC_PARAM.quickTurns?(noRole?ACC_PARAM.quickMulNoRole:ACC_PARAM.quickMul):t<=ACC_PARAM.quickTurns2?(noRole?ACC_PARAM.quickMulNoRole2:ACC_PARAM.quickMul2):1;
  return 1+(m-1)*accX();
}
const hasNoRoleFlag=()=>flags.some(f=>f.closed&&!f.baseCombo);
function allRolesDone(){ return flags.length>0 && flags.every(f=>f.closed && f.baseCombo); }
function damageMult(){ return 1; }  // 役が揃っていなくてもHPの減りは増えない
function currentEnemyAtk(){ return enemyAtkAt(atkPend()?prevSnap.t:enemyTurn); }   // 一斉攻撃の直前は、敵が動く前の攻撃力を使う
const MB_COL={red:'#ff6a5a',orange:'#ffa94d',yellow:'#ffd84a',green:'#6fdc7a',blue:'#6aa8ff',purple:'#c58bff'};
function atkMultList(){   // 全体にかかる倍率（内訳と、常時表示で共通）
  const ms=[]; const add=(n,v)=>{ if(v!==1&&v!=null&&!isNaN(v)) ms.push([n,v]); };
  let qm=1; try{ qm=quickMult(waveTurns(),hasNoRoleFlag()); }catch(e){}
  add(`スピード（${waveTurns()}ターン）`,qm); add('🛡 敵の防御（次の攻撃3割減）',dis.halfNext?DIS_PARAM.halfAtk:1); add(immortalBoost&&plAtkMult>=2?'♾ 不死身の蘇り（攻撃力2倍）':'攻撃倍率（細胞分裂など）',plAtkMult); add('ためる',monkQ.length?monkQ[0]:1);
  add('闇の誓い',atkFx.oath?SKP.oath:1); add('突進',atkFx.rush?5:1); add('急降下',atkFx.dive?3:1); add('立証',provenOn()?2:1);
  let am=1; try{ am=accAtkMul(waveTurns()); }catch(e){} add('アクセサリー',am);
  return ms;
}
let MULT_BAR_ON=false;   // 倍率バーの常時表示（いったん非表示。出す時は true）
function updateMultBar(){   // 戦闘中、倍率がどのくらい乗っているかを常に出す
  const bar=document.getElementById('multBar'); if(!bar) return;
  if(!MULT_BAR_ON||gameEnded||!CHARACTER){ bar.style.display='none'; return; }
  const x=n=>'×'+(Math.round(n*100)/100), chips=[];
  const cn=carryNext(); Object.keys(cn).forEach(c=>{
    const tops=flags.filter(f=>f.closed&&f.symbolColor===c&&f.baseCombo).map(f=>flagMul(f)); const top=tops.length?Math.max(...tops):1;
    chips.push(`<span style="color:${MB_COL[c]||'#fff'}">●${(CNAME[c]||c).replace('旗','')} ${cn[c]}コンボ${top>1?'（旗'+x(top)+'）':''}</span>`); });
  const ms=atkMultList(), all=ms.reduce((a,[,v])=>a*v,1);
  ms.forEach(([n,v])=>chips.push(`<span style="color:${v<1?'#ff9a8a':'#9fe6a0'}">${n.replace(/（.*?）/,'')}${x(v)}</span>`));
  if(ms.length>1) chips.push(`<span style="color:${all<1?'#ff9a8a':'#ffe08a'}">＝全体${x(all)}</span>`);
  if(!chips.length) chips.push('<span style="opacity:.7">倍率：なし（×1）</span>');
  bar.innerHTML='📊 '+chips.join(' ／ '); bar.style.display='flex';
}
function showAtkBreakdown(){   // 今の攻撃力が、どんな倍率でできているかの内訳
  const old=document.getElementById('atkBreak'); if(old) old.remove();
  const f=n=>fmtCompact(Math.round(n)), x=n=>'×'+(Math.round(n*100)/100);
  const rows=[], sec=t=>rows.push(`<div style="margin:10px 0 3px;font-weight:900;color:var(--gold,#e8c050)">${t}</div>`), row=(a,b,cls)=>rows.push(`<div style="display:flex;justify-content:space-between;gap:8px;padding:2px 0;border-bottom:1px solid rgba(255,255,255,.08)${cls?';'+cls:''}"><span>${a}</span><b>${b}</b></div>`);
  const pen=poisonPenalty;
  let mark=0, fire=0, open=0; try{ if(!waveAdvancing){ mark=computeMarkSynergyBonus().bonus||0; fire=fireBonus()||0; open=openFlagAtk(); } }catch(e){}
  sec('① 旗の攻撃力（足し算）');
  row('完成した旗（スーパーコンボこみ）',f(score));
  if(mark) row('マークのそろい加点','+'+f(mark)); if(fire) row('🔥火炎放射','+'+f(fire)); if(open) row('未完成の旗のカード','+'+f(open)); if(pen) row('☠ 毒','−'+f(pen));
  const base=Math.max(0,score+mark+fire+open-pen); row('合計（基礎）',f(base),'font-size:15px');
  sec('② スーパーコンボ（いま続いている倍率）');
  const cn=carryNext(), cols=Object.keys(cn);
  if(!cols.length) row('なし','×1');
  cols.forEach(c=>row(`${CNAME[c]||c}の色`,`${cn[c]}コンボ`));
  const cl=flags.map((fl,i)=>({fl,i})).filter(o=>o.fl.closed&&o.fl.result);
  cl.forEach(o=>{ const m=flagMul(o.fl); row(`旗${o.i+1}：${o.fl.result.name||'役なし'}　${f(o.fl.result.base||0)}`,`${x(m)} ＝ ${f(flagShown(o.fl))}`); });
  if(hasAcc('color_bond')) row('🎀 色違いの絆','2色で ×3.5／3色で ×5／4色以上で ×6.5（旗の倍率に含む）');
  sec('③ 全体にかかる倍率（かけ算）');
  const ms=atkMultList();
  if(!ms.length) row('なし','×1'); ms.forEach(([n,v])=>row(n,x(v),v<1?'color:#ff9a8a':'color:#9fe6a0'));
  const total=liveAtk(); sec('結果'); row('いまの攻撃力（画面の数字）',f(total),'font-size:17px');
  const bg=document.createElement('div'); bg.id='atkBreak'; bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10002';
  bg.innerHTML=`<div class="reward-box" style="max-height:82vh;overflow:auto;text-align:left;font-size:13px"><div class="reward-title">📊 攻撃力の内訳</div>${rows.join('')}<button class="btn" id="abOk" style="width:100%;margin-top:12px">とじる</button></div>`;
  document.body.appendChild(bg); bg.querySelector('#abOk').onclick=()=>bg.remove(); bg.addEventListener('click',e=>{ if(e.target===bg) bg.remove(); });
}
function liveAtk(){
  let v=score;
  if(!waveAdvancing){ try{ v+=computeMarkSynergyBonus().bonus; }catch(e){} v+=fireBonus(); }
  if(!waveAdvancing) v+=openFlagAtk();
  return Math.max(0, v-poisonPenalty)*quickMult(waveTurns(),hasNoRoleFlag())*(dis.halfNext?DIS_PARAM.halfAtk:1)*plAtkMult*(monkQ.length?monkQ[0]:1)*(atkFx.oath?SKP.oath:1)*(atkFx.rush?5:1)*(atkFx.dive?3:1)*(provenOn()?2:1)*accAtkMul(waveTurns());
}
