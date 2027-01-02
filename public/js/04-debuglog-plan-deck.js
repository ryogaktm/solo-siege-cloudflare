/* ================= DEBUG LOG ================= */
let dbgLog=[], dbgSeq=0;
const DBG_KEY='soloSiegeDebugLog';
try{ const sv=JSON.parse(localStorage.getItem(DBG_KEY)||'[]'); if(Array.isArray(sv)&&sv.length){ dbgLog=sv; dbgSeq=sv.reduce((m,e)=>Math.max(m,e.seq||0),0)+1; } }catch(e){}
function dbgCardStr(c){
  if(!c) return '?';
  if(c.kind==='troop') return (c.mixed?(c.color[0]+'/'+c.altColor[0]):c.color[0])+c.value+(c.temp?'*':'');
  if(c.kind==='wild') return 'W'+(c.label||'');
  if(c.kind==='monster') return 'M('+(c.sub||'')+(c.color?':'+c.color[0]:'')+(c.value!=null?c.value:'')+')';
  return 'T:'+(c.type||c.short||c.name||'');
}
function dbgFlagStr(f){
  let t=f.cards.map(dbgCardStr).join(' ');
  if(f.closed){
    t+=' ='+(f.result?f.result.base:0)+(f.result&&f.result.name?'['+f.result.name+']':'');
    if(f.baseCombo) t+=' 役';
    if(f.symbolColor) t+=' 象徴:'+f.symbolColor[0];
  }
  if(isLocked(f)) t+=' 🔒'+(f.lockedUntil-turnCounter);
  return t||'(空)';
}
function dbgSnap(){
  let live=0, eAtk=0;
  try{ live=liveAtk(); eAtk=currentEnemyAtk(); }catch(e){}
  return {
    stage:stageIndex+1, wave:waveAttempt, turn:turnCounter, enemyTurn:enemyTurn,
    pHp:Math.round(playerHp*10)/10, pHpMax:playerHpMax,
    eHp:Math.round(bossHp*10)/10, eName:(WAVES[stageIndex]||{}).name,
    myAtk:live, enemyAtk:eAtk, score:score, poisonPenalty:poisonPenalty, poisonPer:poisonPer,
    superCarry:carryTxt(), hand:hand.length, deck:activeDeck.length+grandDeck.length, grave:graveyard.length,
    flags:flags.map(dbgFlagStr)
  };
}
function dlog(type, data){
  try{
    const e=Object.assign({seq:++dbgSeq, t:Math.round(performance.now()/100)/10, type:type}, data||{});
    if(type!=='attack_calc'&&type!=='info'&&type.indexOf('card_')!==0) e.state=dbgSnap();
    dbgLog.push(e);
    if(dbgLog.length>6000) dbgLog.splice(0,1000);
    if(type==='stage_advance'||dbgSeq%25===0) dbgSave();
  }catch(err){ console.error('dlog',err); }
}
function dbgSave(){ try{ localStorage.setItem(DBG_KEY, JSON.stringify(dbgLog.slice(-2500))); }catch(e){} }
function dbgClear(){ dbgLog=[]; dbgSeq=0; dbgSave(); }
function dbgReset(){
  // 新しくゲームを始めても過去のログは消さない（「クリア」ボタンでだけ消える）
  try{
    dbgLog.push({seq:++dbgSeq,type:'game_start',time:new Date().toISOString(),character:(typeof CHARACTER!=='undefined'&&CHARACTER)?CHARACTER.id:'?',
      balance:JSON.parse(JSON.stringify(BALANCE)),flagCount:FLAG_COUNT,ua:navigator.userAgent,build:(typeof BUILD_ID!=='undefined'?BUILD_ID:'?')});
    dbgSave();
  }catch(e){}
}
window.addEventListener('pagehide',()=>{ dbgSave(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden) dbgSave(); });
const DBG_RECENT_GAMES=5;   // 書き出すログは、直近のこのゲーム数まで（ゲーム開始の区切りで数える）
function dbgRecent(){
  const idx=[]; dbgLog.forEach((e,i)=>{ if(e.type==='game_start') idx.push(i); });
  if(idx.length<=DBG_RECENT_GAMES) return dbgLog;
  return dbgLog.slice(idx[idx.length-DBG_RECENT_GAMES]);
}
function dbgText(){
  const rec=dbgRecent();
  const lines=['# SOLO SIEGE debug log  exported '+new Date().toISOString()+'  entries='+rec.length+'（直近'+DBG_RECENT_GAMES+'ゲームまで／全体'+dbgLog.length+'件）',
    '# 1行1イベント(JSON)。type: place/turn/flag_closed/attack_calc/enemy_event/action/stage_advance ...',''];
  rec.forEach(e=>lines.push(JSON.stringify(e)));
  return lines.join('\n');
}
function dbgSummary(){
  const atk=dbgRecent().filter(e=>e.type==='attack_calc'||e.type==='game_start'||e.type==='card_audit'||e.type==='card_change');
  return atk.map(a=>a.type==='game_start'?`—— ゲーム開始 ${a.time||''} ——`:a.type==='card_audit'?`#${a.seq} 〔${a.tag}〕カード照合：${a.ok?'異常なし':'異常'+a.anom.length+'件 → '+a.anom.join(' / ')}`:a.type==='card_change'?`#${a.seq} カード変化（${a.cause}）：${(a.changes||[]).join(' ')}${(a.temp&&a.temp.length)?' 一時:'+a.temp.join(' '):''}`:`#${a.seq} S${a.stage}-W${a.wave} 戦力${a.pAtk}(素点${a.scoreBefore}+超${a.superBonus}-毒${a.poison}) vs 敵${a.eAtk}(T${a.atkTurn}) 差${a.diff} → 敵HP ${a.eHpBefore}→${a.eHpAfter} / 自HP ${a.pHpBefore}→${a.pHpAfter}${a.dmgMult>1?' (×'+a.dmgMult+')':''}`).join('\n') || '（攻撃の記録はまだありません）';
}
function openDbgModal(){
  document.getElementById('dbgSummary').value=dbgSummary();
  document.getElementById('dbgModal').style.display='flex';
}
function dbgDownload(){
  const blob=new Blob([dbgText()],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
  a.download='solo-siege-debug-'+new Date().toISOString().replace(/[:.]/g,'-')+'.txt';
  document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500);
}
async function dbgCopy(){
  const txt=dbgText(); const btn=document.getElementById('dbgCopyBtn');
  try{ await navigator.clipboard.writeText(txt); btn.textContent='コピーしました ✓'; }
  catch(e){
    const ta=document.getElementById('dbgSummary'); ta.value=txt; ta.focus(); ta.select();
    try{ document.execCommand('copy'); btn.textContent='コピーしました ✓'; }catch(e2){ btn.textContent='全文を表示した→手動でコピー'; }
  }
  setTimeout(()=>{ btn.textContent='全ログをコピー'; },2500);
}
async function dbgShare(){
  const txt=dbgText();
  try{
    const file=new File([txt],'solo-siege-debug.txt',{type:'text/plain'});
    if(navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file],title:'SOLO SIEGE debug log'}); return; }
    if(navigator.share){ await navigator.share({title:'SOLO SIEGE debug log',text:txt}); return; }
  }catch(e){ if(e&&e.name==='AbortError') return; }
  dbgDownload();
}
let renCarry=null;   // 連撃の持ち越し：前のwaveの最後に完成した旗の最後の数字と、連撃の長さ {num,run}
let carryMap={}, scSpent={}, frozenMults={};   // scSpent＝この戦いで、盤面の役のコンボから払った分（次へ持ち越す数から引く）
//  // carryMap: 色→前のwaveまでに続いているスーパーコンボの直近の倍数（役のあった色は全部持ち越し。次のwaveでその色の役が無いと消える）
const carryTxt=()=>Object.keys(carryMap).map(c=>c[0]+'×'+carryMap[c]).join(',')||'-';
let defendOn=false;   // 防御カード：このwaveは攻撃せず、攻撃力×2で防御する
let usurpMul=1;   // 乗っ取り：そのwaveの敵の攻撃力（吸い取った分だけ下がる）
let waveSnap=null;   // 巻き戻し：waveの始まりの状態
function waveSnapTake(){ try{ waveSnap=JSON.parse(JSON.stringify({flags,hand,activeDeck,grandDeck,graveyard,enemyTurn,enemySched,carryMap,renCarry,scSpent,score,turnCounter,hostCarry,poisonPenalty,haunt,lastFi})); }catch(e){ waveSnap=null; } try{ turnSnaps=[]; turnSnapPush(); }catch(e){} }
let turnSnaps=[], lastSnapTurn=-1;   // 時戻し：1ターンごとの状態（そのwaveの中だけ。最大8つ）
function snapStateStr(){ return JSON.stringify({flags,hand,activeDeck,grandDeck,graveyard,enemyTurn,enemySched,carryMap,renCarry,scSpent,score,turnCounter,hostCarry,poisonPenalty,haunt,lastFi}); }
function turnSnapPush(){ try{ turnSnaps.push(snapStateStr()); if(turnSnaps.length>8) turnSnaps.shift(); lastSnapTurn=turnCounter; }catch(e){} }
function turnBackTarget(){ if(!turnSnaps.length||gameEnded) return null; if(lastSnapTurn===turnCounter) return turnSnaps.length>=2?{s:turnSnaps[turnSnaps.length-2],pop:1}:null; return {s:turnSnaps[turnSnaps.length-1],pop:0}; }
function turnBackDo(){   // 直前の1ターンを取り消す（盤面・手札・山札・敵のターン・スーパーコンボが戻る。体力・お金は戻らない）
  const t=turnBackTarget(); if(!t) return false;
  bulletLeft=0; enemyFreeze=0; prevSnap=null; guardOn=false; guardQ=false; resetBattleRound(); try{ clearKO(); }catch(e){}   // 先に戦いの状態を初期化してから、控えの状態を入れ直す
  const q=JSON.parse(t.s); flags=q.flags; hand=q.hand; activeDeck=q.activeDeck; grandDeck=q.grandDeck; graveyard=q.graveyard; enemyTurn=q.enemyTurn; enemySched=stripDisabledEv(q.enemySched||{}); carryMap=q.carryMap||{}; renCarry=q.renCarry||null; scSpent=q.scSpent||{}; score=q.score; displayedScore=q.score; turnCounter=q.turnCounter; hostCarry=q.hostCarry||0; poisonPenalty=q.poisonPenalty||0; haunt=q.haunt||{}; lastFi=q.lastFi;
  for(let i=0;i<t.pop;i++) turnSnaps.pop(); lastSnapTurn=turnCounter;
  try{ layoutHand(true); }catch(e){} return true;
}
let scarfWorst=0, scarfAt=Date.now(), scarfN=0;   // 時のスカーフ：このwaveで一番遅かったターンの段階（0=まだ/1=3秒/2=5秒/3=10秒/4=超過）
function scarfTier(sec){ return sec<=3?1:sec<=5?2:sec<=10?3:4; }
function scarfRestart(){ scarfAt=Date.now(); }
function scarfReset(){ scarfWorst=0; scarfN=0; scarfAt=Date.now(); }
let cheerOn=false;   // 応援：このwaveの間、置く数字カードは+1
let guardQ=false;   // 石の体：受けるダメージが半分ではなく4分の1
function guardMul(){ return guardOn?(guardQ?0.25:0.5):1; }
let spec={beg:0,punch:0,guard:0,cure:0,shuffle:0,bullet:0,back:0,mon:0,mon2:0,mon3:0}, guardOn=false; // spec = 使用済み回数
// スーパーコンボ＝象徴の色が同じ「役の旗」が2つ以上つながったとき、その旗を「閉じた順」に ×2, ×3, ×4… と掛ける。
// 前の攻撃から続いている場合は carryCount（これまでにつながった旗の数）の続きから数える（例：2つ決めた後は次の旗が×4）。
const SUPER_PARAM={keepSkipped:true};   // keepSkipped＝その色の役が無かったwaveがあっても、貯まった倍数は消えない（飛び飛びでも続く）。旗が1つだけなら×1のまま。元に戻すときはfalse
let closeSeqCounter=0;
function superMults(){
  if(waveAdvancing && frozenMults && Object.keys(frozenMults).length) return frozenMults;
  const groups={};
  flags.forEach((f,i)=>{ if(f.closed&&f.baseCombo&&f.symbolColor) (groups[f.symbolColor]=groups[f.symbolColor]||[]).push(i); });
  // つながり（同じマークのグループ）ごとに、閉じた順に ×(持ち越し+2), ×(持ち越し+3)…
  const m={};
  Object.values(groups).forEach(a=>{
    const col=flags[a[0]].symbolColor, cr=carryMap[col];
    if(a.length<2 && !cr){ if(hasAcc('first_ring')){ const mm=superMultFor(col,2); if(mm>1) m[a[0]]=mm; } return; }   // 初撃の指輪：×1を×2として数える
    a.sort((x,y)=>(flags[x].closeSeq||0)-(flags[y].closeSeq||0)||x-y);
    a.forEach((i,k)=>{ const mm=superMultFor(col, (cr||1)+k+1); if(mm>1) m[i]=mm; });
  });
  if(hasAcc('color_bond')){ const cs=new Set(Object.keys(m).map(i=>flags[i].symbolColor)); if(cs.size>=2){ const inc=cs.size>=4?5.5:cs.size>=3?4:2.5; Object.keys(m).forEach(i=>{ m[i]*=1+inc*accX(); }); } }   // 2色で×3.5／3色で×5／4色以上で×6.5   // 色違いの絆
  return m;
}
let hostCarry=0, frozenHost={};   // ホストの指輪：役のない旗の連続数（前のwaveから）
const hostMultFor=raw=>Math.pow(1+0.2*accX(), raw-1);
function hostIdxs(){
  if(!hasAcc('host_ring')||!CHARACTER.combo) return [];
  if(flags.some(f=>f.closed&&f.baseCombo)) return [];   // 役のある旗が1つでもあれば無効
  const a=[]; flags.forEach((f,i)=>{ if(f.closed&&f.result&&f.result.name==='ホスト') a.push(i); });
  return a.sort((x,y)=>(flags[x].closeSeq||0)-(flags[y].closeSeq||0)||x-y);
}
function hostMults(){
  if(waveAdvancing && Object.keys(frozenHost).length) return frozenHost;
  const a=hostIdxs(), m={};
  if(a.length<2 && !hostCarry) return m;
  a.forEach((i,k)=>{ m[i]=hostMultFor((hostCarry||1)+k+1); });
  return m;
}
function hostNext(){ const h=hostIdxs().length; if(!h) return 0; return (!hostCarry&&h<2)?1:(hostCarry||1)+h; }
// 次のwaveへ持ち越される色ごとの連続数（checkWaveOutcome と同じ計算）
function carryNext(){
  const cnt={}; flags.forEach(f=>{ if(f.closed&&f.baseCombo&&f.symbolColor) cnt[f.symbolColor]=(cnt[f.symbolColor]||0)+1; });
  const nm={}; Object.keys(cnt).forEach(c=>{ const cr=carryMap[c]; nm[c]=(!cr&&cnt[c]<2)?(hasAcc('first_ring')?2:1):(cr||1)+cnt[c]; });
    if(SUPER_PARAM.keepSkipped) Object.keys(carryMap).forEach(c=>{ if(!(c in nm)) nm[c]=carryMap[c]; });
  Object.keys(scSpent).forEach(c=>{ if(c in nm){ nm[c]-=scSpent[c]; if(nm[c]<1) delete nm[c]; } });   // 盤面の役のコンボから払った分
  return nm;
}
// コンボバリアの指輪：コンボが続いている間、受けるダメージが半分（倍の腕輪で1/4）
function barrierMult(){
  if(!hasAcc('combo_barrier')||!CHARACTER.combo) return 1;
  const on=Object.values(carryNext()).some(n=>n>=2);   // 役のある旗のスーパーコンボだけ（役のない旗の連続は含まない）
  return on?Math.pow(0.5,accX()):1;
}
function resetBattleRound(){
  scarfReset(); usurpMul=1; fireOn=false; cheerOn=false; try{ document.body.classList.remove('fire-on'); }catch(e){}
  gloveUsed=0; copyN=0; armedOn=false; mountOn=false;   // 模造品の倍化・完全武装は、1つのwaveの間だけ
  frozenMults={}; frozenHost={}; bashRateNow=DIS_PARAM.bashRate; bashRateHist=[bashRateNow];   // 斧の命中率は、攻撃して次のwaveになったら元に戻る
  dlog('info',{msg:'敵ラウンドリセット（攻撃後/次ステージ）',superCarryKept:carryTxt()});
  try{ flags.forEach(f=>{ f.blindUntil=0; f.eater=0; f.arrow=null; }); }catch(e){}
  enemyTurn=0; warnedDisTurn=-1; bigWarned={}; slowWins=[]; poisonPenalty=0; poisonPer=0; enemyFreeze=0; bulletLeft=0; enemyPoisonPer=0; dis={guardN:0,guardUntil:0,halfColor:null,halfUntil:0,darkUntil:0,nullUntil:0}; prevSnap=null; enemySched=genSchedule(); lastFi=-1;
}
function enemyEventFX(type){
  try{
    const st=document.getElementById('stage'), bn=document.getElementById('evBanner'), mo=document.getElementById('fighterMo');
    const txt={rage:'🔥 攻撃力アップ！',poison:'☠ 毒！',seal:'🔒 旗を封鎖！'}[type]||((EVENT_INFO[type]||{}).icon||'')+' '+((EVENT_INFO[type]||{}).label||'');
    const re=(el,c)=>{ if(!el) return; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
    const isDis=isDisEv(type);   // 妨害技：毎回はっきりわかるよう、画面全体の赤い点滅＋大きな帯で知らせる
    if(st){ ['fx-rage','fx-poison','fx-seal','fx-dis'].forEach(c=>st.classList.remove(c)); re(st,isDis?'fx-dis':'fx-'+type); }
    if(bn){ bn.classList.remove('dis'); if(isDis) bn.classList.add('dis'); bn.textContent=isDis?'⚠ 妨害！ '+txt:txt; re(bn,'show'); }
    if(mo && type==='rage'){ re(mo,'enraged'); setTimeout(()=>mo.classList.remove('enraged'),1000); }
  }catch(e){}
}
function sealCands(){
  return flags.map((f,i)=>({f,i})).filter(({f})=>!f.closed && !isLocked(f) && f.cards.length<3);
}
function hauntBlock(i,what){   // ワームホールが開いた旗に置かれるカードは、効果を出さずに消える（残り枚数が1減る）
  if(!(haunt[i]>0)) return false;
  haunt[i]--; const left=haunt[i]; if(left<=0) delete haunt[i];
  try{ dlog('haunt_void',{flag:i+1,card:what,残り:left}); }catch(e){}
  hint(`🕳 旗${i+1}に置かれた${what}は、ワームホールと一緒に消えた。`,true);
  try{ render(); }catch(e){}
  return true;
}
function gameAlert(msg){   // 画面に出るアラート（OKで閉じる）
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10001';
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">⚠ できません</div><div class="reward-sub" style="margin-top:8px;white-space:pre-line">${msg}</div><button class="btn" id="gaOk" style="width:100%;margin-top:12px">OK</button></div>`;
  document.body.appendChild(bg); bg.querySelector('#gaOk').onclick=()=>bg.remove();
}
let _shPrev=0;
function playerShieldPop(kind){ try{ const e=document.getElementById('plShield'); if(!e) return; e.classList.remove('pop','hit'); void e.offsetWidth; e.classList.add(kind||'pop'); setTimeout(()=>e.classList.remove('pop','hit'),700); }catch(err){} }
function syncPlayerShield(){   // 身を守る状態（骨の盾・仲間の壁・鉄壁・石の体・防御・山のように）の間、キャラのまわりにシールドを出す
  try{ const f=document.getElementById('fighterPl'), e=document.getElementById('plShield'); if(!f||!e) return;
    const w=Math.max(0,+wallOn||0), n=w+(guardOn?1:0)+(defendOn?1:0)+(mountOn?1:0);
    f.classList.toggle('shielded',n>0); e.setAttribute('data-n',n>1?String(n):'');
    if(n>_shPrev){ playerShieldPop('pop'); try{ playSfx('place'); }catch(x){} }
    _shPrev=n; }catch(err){} }
function syncGuardFx(){ try{ const m=document.getElementById('fighterMo'); if(m) m.classList.toggle('guarding',!!dis.halfNext); }catch(e){} }
function shieldAlert(){   // 防御：画面いっぱいの青い帯＋敵に盾マークを出し続ける
  try{ const el=document.getElementById('evSweep'); if(!el) return;
    el.innerHTML='<span style="font-size:min(22px,5.2vw);white-space:nowrap">🛡 敵が防御！ 次の攻撃は3割減</span>'; el.className='ev-sweep'; void el.offsetWidth; el.className='ev-sweep go shield'; }catch(e){}
}
/* ----- 敵の数字カード設置の「予定」：置くカード（色・数字）と置く旗は前もって決めておき、予測レーンと旗の右上に出す。旗が埋まったら、予定は別の旗へ移る ----- */
let autoQ={}, autoSeq=0;   // autoQ[種類]=[予定,...]：その種類の「これから来る予定」を順番に持つ。敵の攻撃でラウンドがリセットされても、発動するまで同じ予定（カード・旗）が残る
const FLAG_EVS=['arrow','autonum','minus','ghost','deatheater','assassin','pfield','cfield','blind'];   // 旗を狙う妨害：どの旗に何が起きるかを前もって決めて、旗の右上に出す
const EVFC_LABEL={arrow:{icon:'↗',txt:()=>'矢印'},minus:{icon:'➖',txt:pl=>'武器'+pl.v},ghost:{icon:'🕳',txt:()=>'ワーム'},deatheater:{icon:'👹',txt:()=>'居座る'},assassin:{icon:'🗡',txt:()=>'暗殺'},pfield:{icon:'🌀',txt:()=>'パニック'},cfield:{icon:'💀',txt:pl=>'カラフル'+((CNAME[pl&&pl.col]||'').replace('旗',''))},blind:{icon:'🌫',txt:()=>'ブラインド'}};
// ── 矢印パネル：8方向の矢印。その旗に置いたカードは、矢印の方向の旗へ滑る（はしの旗は反対側へ回りこむ）。1回で消える ──
const ARROW_DIRS=[[0,-1,'⬆','上',0],[1,-1,'↗','右上',45],[1,0,'➡','右',90],[1,1,'↘','右下',135],[0,1,'⬇','下',180],[-1,1,'↙','左下',225],[-1,0,'⬅','左',270],[-1,-1,'↖','左上',315]];
function arrowDest(fi,a){ const cols=FLAG_GRID_COLS[FLAG_COUNT]||3, rows=Math.ceil(FLAG_COUNT/cols)||1, x=fi%cols, y=Math.floor(fi/cols); const di=(((y+a.dy)%rows+rows)%rows)*cols+(((x+a.dx)%cols+cols)%cols); return di<FLAG_COUNT?di:fi; }
function makeArrow(fi,dirIdx){ const ok=ARROW_DIRS.filter(d=>arrowDest(fi,{dx:d[0],dy:d[1]})!==fi), d=(dirIdx!=null?ARROW_DIRS[dirIdx]:null)||ok[Math.floor(Math.random()*ok.length)]||ARROW_DIRS[2]; return {dx:d[0],dy:d[1],icon:d[2],name:d[3],deg:d[4]}; }
const arrowOn=f=>!!(f&&f.arrow&&!f.closed);
function arrowPath(card,fi){   // 置いたカードが通る旗（矢印が続けば、続けて滑る）
  const path=[fi]; let cur=fi; const ts=targetsBase(card);
  while(arrowOn(flags[cur])&&!(haunt[cur]>0)&&path.length<=FLAG_COUNT){
    const n=arrowDest(cur,flags[cur].arrow), nf=flags[n], nm=nf&&flagMonster(nf);
    const voidN=haunt[n]>0&&!nf.closed&&!isLocked(nf);   // ワームホールの旗へは、制限なしで滑れる（消える）
    if(n===cur||path.includes(n)||!(ts.includes(n)||voidN)) break;
    if(!voidN&&card.kind==='troop'&&nm&&(nm.sub==='cfield'||nm.sub==='combined')&&!satisfiesMonster(card,nf)) break;   // 色や数字の条件が合わない旗へは滑らない
    path.push(n); cur=n;
  }
  return path;
}
function arrowWarn(card,di){   // 移動先で起きることを、置く前に知らせる（鉄則：効果で役なしになる時は必ず知らせる）
  const f=flags[di], out=[], pm=flagMonster(f);
  if(haunt[di]>0) out.push('🕳 移動先はワームホール：カードは消えます');
  let v=card.value;
  if(card.kind==='troop'){ try{ v=placeValueFx(card).v; }catch(e){} if(pm&&(pm.sub==='pfield'||pm.pf)){ v=11-v; out.push(`🌀 移動先はパニックフィールド：数字が${v}になります`); } }
  if((card.kind==='troop'||isAlexanderCard(card)||isDariusCard(card))&&!pm&&f.cards.length===2&&f.cards.every(c=>c.kind==='troop'||c.kind==='wild')){
    try{ const ev=evaluate({cards:f.cards.concat(card.kind==='troop'?[Object.assign({},card,{value:v})]:[{kind:'wild',color:'wild',label:card.short,uid:card.uid}])}); if(ev&&ev.mult===1) out.push(`⚠ 矢印パネルで滑った先の旗${di+1}は、<b>役なし（ホスト）</b>になります`); }catch(e){}
  }
  return out;
}
function arrowSlide(u,fi,fromRect){   // 矢印パネルのある旗にカードを置いた：確認 → 滑るアニメーション → 移動先に置く
  const card=hand.find(c=>c.uid===u); if(!card) return;
  const path=arrowPath(card,fi), di=path[path.length-1], a=flags[fi].arrow, moved=path.length>1;
  const blocked=!moved?arrowDest(fi,a):-1, warns=arrowWarn(card,di);
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">${a.icon} 矢印パネル</div><div class="reward-sub" style="margin-top:8px">${moved?`このカードは矢印の方向へ滑って、<b style="color:var(--gold)">${path.map(i=>'旗'+(i+1)).join(' → ')}</b> に置かれます。`:`矢印の先の旗${blocked+1}には置けないので、カードは<b>この旗に残ります</b>。`}<br>（矢印パネルは消えます）${warns.length?'<br><br>'+warns.join('<br>'):''}</div><div style="display:flex;gap:10px;margin-top:16px"><button class="btn" id="arNo" style="flex:1">やめる</button><button class="btn" id="arYes" style="flex:1">置く</button></div></div>`;
  document.body.appendChild(bg); busy=true;
  bg.querySelector('#arNo').onclick=()=>{ bg.remove(); busy=false; picked=null; render(); layoutHand(false); };
  bg.querySelector('#arYes').onclick=()=>{
    bg.remove();
    try{ dlog('arrow_slide',{card:dbgCardStr(card),path:path.map(i=>i+1)}); }catch(e){}
    arrowAnim(u,path,fromRect,endRect=>{
      path.forEach(i=>{ if(flags[i]) flags[i].arrow=null; });   // 通った矢印パネルは消える
      busy=false; const i=hand.findIndex(c=>c.uid===u);
      if(moved) hint(`${a.icon} 矢印パネル！ カードが旗${di+1}へ滑った。`,true);
      if(i<0||!playOnFlag(i,di,endRect||fromRect,true)){ picked=null; render(); layoutHand(false); }
    });
  };
}
function arrowAnim(u,path,fromRect,done){   // 手札 → 矢印の旗 → 矢印の方向の旗へ、カードが滑っていく
  let fin=false; const end=r=>{ if(fin) return; fin=true; try{ g&&g.remove(); }catch(e){} done(r); };
  let g=null;
  try{
    const src=document.querySelector(`.hand .pcard[data-uid="${u}"]`), r0=fromRect||(src&&src.getBoundingClientRect());
    const fr=i=>{ const el=document.querySelector('.flag[data-index="'+i+'"]'); return el?el.getBoundingClientRect():null; };
    if(!src||!r0||path.some(i=>!fr(i))) return end(null);
    const w=Math.min(64,Math.max(40,(src.getBoundingClientRect().width||52))), h=w*1.42;
    g=src.cloneNode(true); g.removeAttribute('data-uid'); g.className=g.className.replace(/\b(picked|drag|sel)\b/g,'');
    g.style.cssText=`position:fixed;left:0;top:0;width:${w}px;height:${h}px;margin:0;z-index:9500;pointer-events:none;transition:none;box-shadow:0 6px 18px rgba(0,0,0,.55);transform:translate(${r0.left+r0.width/2-w/2}px,${r0.top+r0.height/2-h/2}px)`;
    document.body.appendChild(g); src.style.visibility='hidden';
    const pos=i=>{ const r=fr(i); return [r.left+r.width/2-w/2, r.top+r.height/2-h/2]; };
    const pts=[[r0.left+r0.width/2-w/2, r0.top+r0.height/2-h/2], ...path.map(pos)];
    let k=0;
    const step=()=>{
      if(k>=pts.length-1){ const [x,y]=pts[pts.length-1]; return end({left:x,top:y,width:w,height:h,right:x+w,bottom:y+h}); }
      const [x0,y0]=pts[k],[x1,y1]=pts[k+1], first=k===0;
      if(!first){ const pn=document.querySelector('.flag[data-index="'+path[k-1]+'"] .arrow-panel'); if(pn) pn.classList.add('go'); try{ playSfx('shuffle'); }catch(e){} }
      const an=g.animate([{transform:`translate(${x0}px,${y0}px) scale(1)`},{transform:`translate(${(x0+x1)/2}px,${(y0+y1)/2}px) scale(${first?1.08:1.18})`,offset:.5},{transform:`translate(${x1}px,${y1}px) scale(1)`}],{duration:first?ARROW_MS.drop:ARROW_MS.slide,easing:first?'ease-out':'cubic-bezier(.5,0,.2,1)',fill:'forwards'});
      k++; let nx=false; const go=()=>{ if(nx) return; nx=true; if(first){ try{ playSfx('place'); }catch(e){} } setTimeout(step, k<pts.length-1?ARROW_MS.pause:60); };
      an.onfinish=go; setTimeout(go,(first?ARROW_MS.drop:ARROW_MS.slide)+250);
    };
    step();
  }catch(e){ end(null); }
}
const ARROW_MS={drop:260,slide:520,pause:240};   // 矢印パネルのアニメーションの長さ（置く／滑る／矢印の上で止まる間）
const EATER_TURNS=3;   // デスイーターが旗に居座るターン数
const eaterOn=f=>(f.eater||0)>enemyTurn&&!f.closed;
function eaterEatPlaced(f,placed,mon,midx){   // デスイーターのいる旗にカードを置いた：置いたカードが食べられる
  if(!eaterOn(f)) return false;
  const k=f.cards.indexOf(placed); if(k<0) return false;
  if(mon&&midx>=0) f.cards[k]=mon; else f.cards.splice(k,1);
  if(!isEnemyEq(placed)&&!placed.temp) graveyard.push(placed);
  f.eater=0; try{ dlog('deatheater_eat_placed',{card:dbgCardStr(placed)}); }catch(e){}
  hint(`👹 デスイーターに、置いた${cardDisplayName(placed)}を食べられた…`,true); playSfx('warn'); return true;
}
function eaterExpire(){   // 時間切れ：その旗の1枚目が食べられる
  flags.forEach((f,i)=>{ if(f.eater&&f.eater<=enemyTurn){ f.eater=0; if(f.closed) return; const c=f.cards.find(x=>!isEnemyEq(x)); if(!c){ return; } f.cards.splice(f.cards.indexOf(c),1); if(!c.temp) graveyard.push(c); try{ dlog('deatheater',{flag:i+1,card:dbgCardStr(c),expire:1}); }catch(e){} hint(`👹 デスイーター！ 旗${i+1}に何も置かれなかったので、1枚目（${cardDisplayName(c)}）を食べられた…`,true); playSfx('warn'); try{ screenShake(); }catch(e){} } });
}
const blindOn=f=>(f.blindUntil||0)>enemyTurn;   // ブラインド：黒い煙で覆われている旗（カードは置けるが中身が見えない）
function evCands(type){
  return flags.map((f,i)=>({f,i})).filter(({f,i})=>{
    if(f.closed) return false;
    if(blindOn(f)&&type!=='blind') return false;   // 煙に覆われている旗は、敵の妨害の対象から外れる
    if(type==='blind') return !blindOn(f)&&!isLocked(f);
    if(type==='ghost') return !(haunt[i]>0);
    if(isLocked(f)) return false;
    if(type==='autonum') return !flagMonster(f)&&f.cards.length<=2;   // 2枚目を置かれても、予告の旗は動かさない（3枚目になる時はそのまま閉じる）
    if(type==='pfield'){ const m=flagMonster(f); return m?(!m.enemyCard&&!m.pf&&(m.sub==='number'||m.sub==='combined')&&m.value>0):f.cards.length<3; }   // パニックフィールド：空きのある旗、または自分の力の装備が乗った旗（装備に逆転がかかる。予告した旗に武器を置いても、旗は変わらない）
    if(type==='cfield') return !flagMonster(f)&&f.cards.length<3;
    if(type==='minus'){ const m=flagMonster(f); return f.cards.length<3&&(!m||m.sub==='number'||m.sub==='combined'); }
    if(type==='arrow') return !f.arrow&&f.cards.length<3;   // 矢印パネル：空きのある旗（すでに矢印のある旗は除く）
    if(type==='deatheater') return true;   // デスイーター：完成していない旗ならどこでも（カードがなくても予告を出す。居座った旗に置いたカードを食べる）
    return f.cards.length>0;   // 暗殺：カードのある旗
  });
}
function newAutoPlan(type){
  if(type==='minus') return {type,v:makeMinusEq().value,flag:null};
  if(type==='cfield'){   // 手札にいちばん少ない色を選ぶ（守りにくい盤面を意図的に作り、溜まったスーパーコンボを減らす）
    const cnt=Object.fromEntries(GAME_COLORS.map(c=>[c,0])); hand.forEach(c=>{ if(c&&c.kind==='troop'&&cnt[c.color]!=null) cnt[c.color]++; });
    const mn=Math.min(...GAME_COLORS.map(c=>cnt[c])), pool=GAME_COLORS.filter(c=>cnt[c]===mn);
    return {type,col:pool[Math.floor(Math.random()*pool.length)],flag:null}; }   // カラフルフィールドの色も、予測レーンの時点で決めておく
  if(type!=='autonum') return {type,flag:null};
  const nl=(ENEMY_CFG[WAVES[stageIndex].name]||{}).nums; let col,v;
  if(nl&&nl.length){ const pk2=nl[autoSeq%nl.length]; col=pk2[0]; v=pk2[1]; }   // 敵ごとの固定カードを順番に
  else { col=GAME_COLORS[Math.floor(Math.random()*GAME_COLORS.length)]; v=1+Math.floor(Math.random()*(isMidGame()?DIS_PARAM.numMaxMid:10)); }
  if(!GAME_COLORS.includes(col)) col=GAME_COLORS[(v+autoSeq)%GAME_COLORS.length];   // 敵ごとの固定カードにオレンジがあっても、今のゲームにオレンジは無いので別の色にする
  autoSeq++; return {type,col,v,flag:null};
}
const evOrd=(t,type,baseT)=>Object.keys(enemySched).filter(k=>+k>baseT&&+k<=t&&enemySched[k]===type).length-1;   // その種類の、これから来る何番目の予定か
function planAt(type,ord){ const q=(autoQ[type]=autoQ[type]||[]); while(q.length<=ord) q.push(newAutoPlan(type)); return q[Math.max(0,ord)]; }
function takeAutoPlan(type){ const q=(autoQ[type]=autoQ[type]||[]); return q.length?q.shift():newAutoPlan(type); }   // 発動：先頭の予定を使う
function autoTargetIdx(pl){   // 予定の旗が埋まった・封鎖された等で置けなくなったら、別の旗へ移す
  const cand=evCands(pl.type||'autonum');
  if(hasAcc('rod')&&cand.length){ const mn=Math.min(...cand.map(c=>flags[c.i].cards.length)), ks=cand.filter(c=>flags[c.i].cards.length===mn); if(pl.flag!==null&&ks.some(c=>c.i===pl.flag)) return pl.flag; pl.flag=ks[Math.floor(Math.random()*ks.length)].i; return pl.flag; }   // 避雷針：必ずカードが一番少ない旗
  if(pl.flag!==null&&cand.some(c=>c.i===pl.flag)) return pl.flag;
  const from=pl.flag; pl.flag=cand.length?cand[Math.floor(Math.random()*cand.length)].i:null;
  try{ if(from!==null&&from!==undefined) dlog('auto_move',{event:pl.type||'autonum',from:from+1,to:pl.flag===null?0:pl.flag+1,cands:cand.map(c=>c.i+1).join(','),flags:flags.map(f=>(f.closed?'閉':'')+f.cards.length+(isLocked(f)?'鎖':'')).join(' ')}); }catch(e){}   // 予告の旗が移った時の記録（原因調べ用）
  return pl.flag===null?-1:pl.flag;
}
function autoForecast(){   // 旗ごとの「あとNターンで何のカードが置かれる」予定
  const out={}; try{
    if(gameEnded||inPrep) return out;
    const pend0=atkPend(), baseT=pend0?prevSnap.t:enemyTurn, nClk=Math.min(8,Math.max(0,enemyFreeze));
    for(let k=1;k<=8-nClk;k++){
      const t=baseT+enemyOffs(k,pend0,baseT);
      const stepped=!hasAcc('glass')||(k===1?(pend0||t>enemyTurn):enemyOffs(k,pend0,baseT)>enemyOffs(k-1,pend0,baseT));
      const et=enemySched[t]; if(!stepped||!FLAG_EVS.includes(et)) continue;
      const pl=planAt(et,evOrd(t,et,baseT)), fi=autoTargetIdx(pl); if(fi<0) continue;
      (out[fi]=out[fi]||[]).push({k:k+nClk,type:et,col:pl.col,v:pl.v});
    }
  }catch(e){} return out;
}
const ENEMY_FLY_MS=650;   // 敵がカードをシートへ差し込む演出の長さ
function enemyCardFly(fi,card){   // 敵（右上）からカードが飛んできて、シートに差し込まれる
  try{
    const mo=document.getElementById('fighterMo'), fl=(fi==='hand')?document.querySelector('.handbar'):document.querySelector('.flag[data-index="'+fi+'"]'); if(!mo||!fl||!card) return;
    card.flying=true; try{ render(); }catch(e){}
    const fl2=((fi==='hand')?document.querySelector('.handbar'):document.querySelector('.flag[data-index="'+fi+'"]'))||fl, a=mo.getBoundingClientRect(), b=fl2.getBoundingClientRect();
    const el=document.createElement('div'); el.className='enemy-fly';
    el.style.cssText=`position:fixed;z-index:9000;pointer-events:none;width:46px;height:64px;left:${a.left+a.width/2-23}px;top:${a.top+a.height/2-32}px;border-radius:7px;border:2px solid #ff7a68;background:linear-gradient(145deg,#8a2424,#3a0e0e);box-shadow:0 0 14px rgba(255,90,70,.9)`;
    document.body.appendChild(el);
    const dx=b.left+b.width/2-(a.left+a.width/2), dy=b.top+b.height/2-(a.top+a.height/2);
    const done=()=>{ if(!el.isConnected) return; el.remove(); card.flying=false; try{ render(); }catch(e){} };
    const an=el.animate([{transform:'translate(0,0) scale(.5) rotate(-25deg)',opacity:.3},{transform:`translate(${dx*.55}px,${dy*.55-30}px) scale(1.15) rotate(150deg)`,opacity:1,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(.9) rotate(360deg)`,opacity:1}],{duration:ENEMY_FLY_MS,easing:'ease-in'});
    an.onfinish=done; setTimeout(done,ENEMY_FLY_MS+400);
  }catch(e){ try{ card.flying=false; }catch(_){} }
}
function applyEnemyEvent(type,target,viaCard){
  if(monIs('影の四天王')&&FLAG_EVS.includes(type)&&Math.random()<SKP.shadowMiss){ try{ takeAutoPlan(type); }catch(e){} hint(`👥 影分身！ 敵の${(EVENT_INFO[type]||{}).label||DIS_NAME[type]||type}は外れた。`,true); playSfx('combo'); return; }
  if(mountOn&&['guard','bguard','comboreset','colnull','colhalf'].includes(type)){ hint(`⛰ 山のように！ 敵の${(EVENT_INFO[type]||{}).label||type}を受け止めた。スーパーコンボは減らない。`,true); playSfx('combo'); return; }
  dlog('enemy_event',{event:type}); enemyEventFX(type);
  try{ accStat.evHit=accStat.evHit||{}; accStat.evHit[type]=(accStat.evHit[type]||0)+1; }catch(e){}   // 取得条件：受けた敵の攻撃を数える
  if(DIS_NAME[type]){ disFired++; disCount[type]=(disCount[type]||0)+1; disLast=type; }
  if(type==='guard'||type==='bguard'){
    dis.guardN=type==='guard'?1:10; dis.guardUntil=enemyTurn+(type==='guard'?DIS_PARAM.guardTurns:DIS_PARAM.bguardTurns);
    hint(`⬇ 敵の妨害！ コンボが−${dis.guardN}される（あと${dis.guardUntil-enemyTurn}ターン）`,true); playSfx('warn');
  } else if(type==='bomb'){
    { const bc0=makeCurse('bomb'); bc0.fuse=DIS_PARAM.bombFuse; giveHandCard(bc0); } hint(`💣 時限ボムを手札に押し付けられた！ もうカウントが始まっている。${DIS_PARAM.bombFuse}ターン以内に旗へ置いて役を揃えないと（置かずに持っていても）スーパーコンボ−${DIS_PARAM.bombPenalty}。`,true); playSfx('warn');
  } else if(type==='cfield'){   // カラフルフィールド：敵が旗に直接置く（色は予測レーンで見えている色）
    const cpl=takeAutoPlan('cfield'), cfi=autoTargetIdx(cpl);
    if(cfi<0){ hint('敵がカラフルフィールドを置こうとしたが、置ける旗がなかった。',true); }
    else if(!hauntBlock(cfi,'敵のカラフルフィールド')){
      const cf=makeColorField(cpl.col); cf.autoFresh=true; flags[cfi].cards.push(cf); enemyCardFly(cfi,cf);
      setTimeout(()=>{ cf.autoFresh=false; try{ render(); }catch(e){} },2200);
      hint(`💀 敵が旗${cfi+1}にカラフルフィールド（${CNAME[cf.color]}）を置いた！ その旗には${CNAME[cf.color]}のカードしか置けない（無理に置くと${CNAME[cf.color]}のスーパーコンボ−${DIS_PARAM.cfieldPenalty}）。`,true); playSfx('warn'); try{ render(); }catch(e){}
    }
  } else if(type==='autonum'){
    const pl=takeAutoPlan('autonum'), fi=autoTargetIdx(pl);
    if(fi<0){ hint('敵が数字カードを置こうとしたが、置ける旗がなかった（封鎖などで防いだ）。',true); }
    else {
      const f=flags[fi], col=pl.col, v=pl.v;
      if(hauntBlock(fi,'敵の数字カード')) return;
      const ac={kind:'troop',color:col,value:v,uid:uid(),temp:true,autoPlaced:true,autoFresh:true}; f.cards.push(ac); enemyCardFly(fi,ac); if(f.cards.length>=3&&!flagMonster(f)) closeCheck(fi,false);   // 中身は普通の数字カード。ただし「敵が置いた」とわかるよう赤い枠と「敵」の印を付け、置いた直後は光らせる
      setTimeout(()=>{ ac.autoFresh=false; try{ render(); }catch(e){} },2200);
      hint(`🔢 敵が勝手に旗${fi+1}へ数字カードを置いた！（${CNAME[col]}の${v}）`,true); playSfx('warn');
      try{ render(); }catch(e){}
    }
  } else if(type==='pfield'){
    const ppl=takeAutoPlan('pfield'); const pfrom=ppl.flag, pfi=autoTargetIdx(ppl);
    try{ dlog('pfield_fire',{予告の旗:pfrom===null?0:pfrom+1,置いた旗:pfi+1}); }catch(e){}
    if(pfi<0){ hint('敵がパニックフィールドを置こうとしたが、置ける旗がなかった。',true); }
    else if(!hauntBlock(pfi,'敵のパニックフィールド')){
      const em=flagMonster(flags[pfi]), pf=(em&&!em.enemyCard)?{}:makePanicField();
      if(em&&!em.enemyCard){ em.pf=true; enemyCardFly(pfi,pf); }   // 力の装備が乗った旗：装備の上にかかる（数字の逆転）
      else { pf.accumulatedBonus=0; pf.autoFresh=true; flags[pfi].cards.push(pf); enemyCardFly(pfi,pf); setTimeout(()=>{ pf.autoFresh=false; try{ render(); }catch(e){} },2200); }
      hint(`🌀 敵が旗${pfi+1}にパニックフィールドを置いた！ 次にその旗へ置くカードの数字が逆転（革命）する。`,true); playSfx('warn'); try{ render(); }catch(e){}
    }
  } else if(type==='half'){
    dis.halfNext=true; shieldAlert(); syncGuardFx(); hint('🛡 敵が防御の構え！ 次の攻撃のダメージが3割減る…',true); playSfx('warn');
  } else if(type==='minus'){
    { const mpl=takeAutoPlan('minus'), mfi=autoTargetIdx(mpl); const me=makeMinusEq(); me.value=mpl.v; const cand=mfi<0?[]:[{f:flags[mfi],i:mfi}]; if(!cand.length){ hint('敵がマイナスの武器を置こうとしたが、置ける旗がなかった（封鎖などで防いだ）。',true); } else { const f=cand[Math.floor(Math.random()*cand.length)].f, ex=flagMonster(f); if(hauntBlock(flags.indexOf(f),'マイナスの武器')) return; if(ex){ const tot=monsterBonusFor(ex)+me.value; if(tot===0){ f.cards.splice(f.cards.indexOf(ex),1); } else { Object.assign(ex,{sub:'number',value:tot,accumulatedBonus:tot,color:undefined}); } hint(`➖ 敵がマイナスの武器（${me.value}）を重ねた！ 旗の装備が合計${tot}になった。プラスの武器を重ねれば減らせる。`,true); } else { me.accumulatedBonus=me.value; f.cards.push(me); hint(`➖ 敵が旗にマイナスの武器（${me.value}）を勝手に置いた！ 数字カードを置くと、その旗の合計が${me.value}される。プラスの武器を重ねれば減らせる。`,true); } playSfx('warn'); try{ render(); }catch(e){} } } 
  } else if(type==='null'){
    giveHandCard(makeCurse('null')); hint('🚫 無効の呪いを手札に押し付けられた！',true); playSfx('warn');
  } else if(type==='wipe'){
    giveHandCard(makeCurse('wipe')); hint('💥 全滅のカードを手札に押し付けられた！ 使うと旗1つ分のカードが消える。聖水で消せる。',true); playSfx('warn');
  } else if(type==='dark'){
    giveHandCard(makeCurse('dark')); hint('🌑 暗闇のカードを手札に押し付けられた！',true); playSfx('warn');
  } else if(type==='arrow'){
    const apl=takeAutoPlan('arrow'), afi=autoTargetIdx(apl);
    if(afi<0){ hint('敵が矢印パネルを置こうとしたが、置ける旗がなかった。',true); }
    else if(!hauntBlock(afi,'敵の矢印パネル')){
      const a=makeArrow(afi); flags[afi].arrow=a; enemyCardFly(afi,{});
      try{ dlog('arrow_fire',{flag:afi+1,dir:a.name,to:arrowDest(afi,a)+1}); }catch(e){}
      hint(`${a.icon} 敵が旗${afi+1}に矢印パネルを置いた！ その旗に置いたカードは、${a.name}の旗${arrowDest(afi,a)+1}へ滑っていく。（1回で消える）`,true); playSfx('warn'); try{ render(); }catch(e){}
    }
  } else if(type==='deatheater'){
    const dpl=takeAutoPlan('deatheater'), dfi=autoTargetIdx(dpl);
    const cand=dfi<0?[]:[flags[dfi]];   // 封鎖中の旗は狙われない（封鎖で防げる）
    if(!cand.length){ hint('👹 デスイーターが現れたが、食べるカードがなかった（封鎖中の旗は守られる）。',true); }
    else {
      const f=cand[0], fi=flags.indexOf(f); f.eater=enemyTurn+EATER_TURNS;   // その旗の上に居座る：置いたカードを食べる／置かなければ時間切れで1枚目を食べる
      try{ dlog('deatheater',{flag:fi+1,until:f.eater}); }catch(e){}
      hint(`👹 デスイーターが旗${fi+1}に居座った！ ${EATER_TURNS}ターン以内にこの旗へカードを置くと、置いたカードが食べられる。置かなければ、時間切れで1枚目が食べられる。`,true); playSfx('warn'); try{ screenShake(); render(); }catch(e){}
    }
  } else if(type==='punch'){
    if(Math.random()<DIS_PARAM.punchRate){ const pd=buzzGate(DIS_PARAM.punchDmg); if(pd>0) hurtPlayer(pd,`👊 敵に殴られた！ ${pd}ダメージ！`); playSfx('warn'); }
    else { hint('👊 敵が殴りかかってきた！…でも外れた！',true); playSfx('warn'); }
  } else if(type==='blind'){
    const bpl=takeAutoPlan('blind'), bfi=autoTargetIdx(bpl);
    if(bfi<0){ hint('敵が旗を煙で覆おうとしたが、対象の旗がなかった。',true); }
    else { flags[bfi].blindUntil=enemyTurn+DIS_PARAM.blindTurns; hint(`🌫 敵のブラインド！ 旗${bfi+1}が${DIS_PARAM.blindTurns}ターンの間、黒い煙に覆われた。カードは置けるが中身は見えない。`,true); playSfx('warn'); try{ render(); }catch(e){} }
  } else if(type==='assassin'){
    const apl=takeAutoPlan('assassin'), afi=autoTargetIdx(apl);   // 完成済み・封鎖中の旗は狙われない。予定の旗の中から、ランダムに1枚
    const picks=[]; if(afi>=0) flags[afi].cards.forEach((c,ci)=>picks.push({f:flags[afi],i:afi,c,ci}));
    if(!picks.length){ hint('🗡 暗殺者が現れたが、狙えるカードがなかった。',true); try{ stageDmgPop('monster','🗡 暗殺…空振り',''); }catch(e){} }
    else {
      const pk=picks[Math.floor(Math.random()*picks.length)], nm=cardDisplayName(pk.c);
      pk.f.cards.splice(pk.ci,1);
      if(!isEnemyEq(pk.c)&&!pk.c.temp) graveyard.push(pk.c);
      try{ dlog('assassin',{flag:pk.i+1,card:dbgCardStr(pk.c)}); }catch(e){}
      hint(`🗡 暗殺！ 旗${pk.i+1}の「${nm}」が墓地へ送られた…`,true); playSfx('warn'); try{ stageDmgPop('monster','🗡 暗殺！ 旗'+(pk.i+1)+' '+nm+'が墓地へ',''); screenShake(); render(); }catch(e){}
    }
  } else if(type==='ghost'){
    const gpl=takeAutoPlan('ghost'), gfi=autoTargetIdx(gpl);
    const cand=gfi<0?[]:[gfi];
    if(!cand.length){ hint('🕳 ワームホールが現れたが、開ける旗がなかった。',true); }
    else { const i=cand[Math.floor(Math.random()*cand.length)]; haunt[i]=1;
      try{ dlog('ghost',{flag:i+1}); }catch(e){}
      hint(`🕳 ワームホールが旗${i+1}に開いた！ 次にその旗に置いたカードは、ワームホールと一緒に墓地へ行く。（何か置くまで消えない）`,true); playSfx('warn'); try{ screenShake(); render(); }catch(e){} }
  } else if(type==='minusrain'){
    dis.poisonUntil=Math.max(dis.poisonUntil||0,turnCounter+DIS_PARAM.rainTurns);
    hint(`🌧 マイナスレイン！ ${DIS_PARAM.rainTurns}ターンの間、置く数字カードがすべて−1される！`,true); playSfx('warn'); try{ screenShake(); render(); }catch(e){}
  } else if(type==='comboreset'){
    const had=Object.keys(carryMap).length>0 || flags.some(f=>f.closed&&f.baseCombo&&f.symbolColor);
    if(hasAcc('combo_ins')&&Object.keys(carryMap).length){ Object.keys(carryMap).forEach(c=>{ carryMap[c]=Math.max(1,Math.ceil(carryMap[c]/2)); }); hint('🛟 コンボ保険！ コンボリセットで減る量が半分になった。',true); try{ render(); }catch(e){} return; }
    carryMap={}; flags.forEach(f=>{ if(f.closed&&f.baseCombo) f.symbolColor=null; });
    if(had) bigFx('💥','コンボリセット！','スーパーコンボがすべて0に戻された',true);
    hint(had?'💥 コンボリセット！ スーパーコンボがすべて0に戻された…':'💥 コンボリセット！（今は積み上げたコンボがなかった）',true); playSfx('warn'); try{ screenShake(); render(); }catch(e){}
  } else if(type==='freeze'){
    const had=enemyFreeze>0||enemyPoisonPer>0;
    enemyFreeze=0; enemyPoisonPer=0; bulletLeft=0;
    hint(had?'❄ いてつくはどう！ 敵にかけた効果が消し飛んだ！':'❄ いてつくはどう！（効果はなかった）',true); playSfx('warn');
  } else if(type==='colhalf'||type==='colnull'){
    const ks=Object.keys(carryMap), cols=ks.length?ks.slice().sort((a,b)=>carryMap[b]-carryMap[a]):flags.filter(f=>f.symbolColor).map(f=>f.symbolColor);
    const col=(cols.length&&GAME_COLORS.includes(cols[0]))?cols[0]:GAME_COLORS[Math.floor(Math.random()*GAME_COLORS.length)];
    const nl=type==='colnull', tn=nl?DIS_PARAM.colnullTurns:DIS_PARAM.halfTurns;
    dis.halfColor=col; dis.halfUntil=enemyTurn+tn; dis.halfMul=nl?0:0.5;
    hint(`🎨 敵が${CNAME[col]}の力を封じた！ ${CNAME[col]}のコンボ${nl?'が無効':'威力が半分'}（あと${tn}ターン）`,true); playSfx('warn');
  } else if(type==='rage'){
    hint(`敵が怒り狂った！攻撃力が${BALANCE.rageMultiplier}倍に！（現在${currentEnemyAtk()}）`,true); playSfx('warn');
  } else if((type==='poison'||type==='seal')&&!viaCard){   // 妨害レーンの技：毒・封鎖の呪いカードを手札に押し付ける
    giveHandCard(makeCurse(type));
    hint(type==='poison'?'☠ 毒のカードを手札に押し付けられた！ 使うと毒をあびる。':'🔒 封鎖のカードを手札に押し付けられた！ 使うと旗を封鎖できる。',true); playSfx('warn');
  } else if(type==='poison'){
    dis.venomUntil=turnCounter+DIS_PARAM.poisonTurns;
    hint(`☠ 毒をあびた…${DIS_PARAM.poisonTurns}ターンの間、毎ターン${DIS_PARAM.venomDmg}ダメージを受ける！`,true); playSfx('warn');
  } else if(type==='seal'){
    const cand=sealCands().filter(({i})=>target!==undefined ? i===target : i!==lastFi);
    const sealedNow=flags.filter(f=>isLocked(f)).length;
    if(cand.length && sealedNow<FLAG_COUNT-1){
      const pick=cand[Math.floor(Math.random()*cand.length)];
      pick.f.lockedUntil=turnCounter+BALANCE.sealTurns;
      try{ dlog('seal',{flag:pick.i+1,残るカード:pick.f.cards.map(dbgCardStr).join(' ')}); }catch(e){}
      hint(`敵が旗${pick.i+1}を封鎖した！${BALANCE.sealTurns}ターン使えない。${pick.f.cards.length?'置いてあるカードはそのまま残るが、カードを追加できない…':''}（手札を捨てて引き直せばターンを進められる）`,true); playSfx('warn');
    }
  }
}
let uidN=1; const uid=()=>'u'+(uidN++);
let justClosed=[];
function cardDisplayName(c){
  if(c.kind==='troop') return c.mixed ? `${CNAME[c.color]}${CNAME[c.altColor]}${c.value}` : `${CNAME[c.color]}${c.value}`;
  if(c.kind==='wild') return c.label||'万能カード';
  if(c.kind==='monster') return monsterName(c);
  return c.name||c.type;
}

function addScore(n){ score+=n; }
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function drawFromPools(){
  if(activeDeck.length===0) lanternRefill();
  if(activeDeck.length===0) return null;   // 山札が尽きたら補充はない
  return activeDeck.pop();
}
const FLAG_GRID_COLS={4:2, 5:5, 6:3};
const FLAG_COUNT_LABEL={4:'四つの旗', 5:'五つの旗', 6:'六つの旗'};
function applyBoardGrid(){
  const cols=FLAG_GRID_COLS[FLAG_COUNT]||3;
  document.getElementById('board').style.gridTemplateColumns=`repeat(${cols}, minmax(0,1fr))`;
  const sub=document.getElementById('brandSub');
  if(sub) sub.textContent=FLAG_COUNT_LABEL[FLAG_COUNT]||`${FLAG_COUNT}つの旗`;
  fitBoardSize();
}
function fitBoardSize(){
  const ap=document.getElementById('appRoot'); if(!ap){ fitBoardCalc(); return; }
  const small=ap.clientHeight>0 && ap.clientHeight<780;
  ap.classList.toggle('compact',small); ap.classList.remove('tight');
  const sz=fitBoardCalc();
  if(sz!==null && sz<60){   // 旗の置き場が狭すぎてシートが潰れる時は、上の表示を詰めて盤面に高さを回す
    ap.classList.add('compact','tight'); fitBoardCalc();
  }
}
function fitBoardCalc(){
  const board=document.getElementById('board');
  const wrap=board && board.parentElement;
  if(!board||!wrap) return null;
  const cols=FLAG_GRID_COLS[FLAG_COUNT]||3;
  const rows=Math.ceil(FLAG_COUNT/cols)||1;
  const gap=10;
  const availW=wrap.clientWidth;
  const availH=wrap.clientHeight;
  if(availW<=0||availH<=0) return null;
  const rl=document.getElementById('predBox'), rlH=rl?rl.offsetHeight:0;
  const cellW=(availW-gap*(cols-1))/cols;
  const padTop=parseFloat(getComputedStyle(board).paddingTop)||0;   // 盤面の上の余白（予定バッジ用）も高さに数える。数えないと旗の下が切れる
  let cellH=(availH-rlH-padTop-gap*(rows-1))/rows;   // 盤面は空いている高さを全部使う（上下に余白を作らない）
  const sRaw=(cellH-18)/1.84;
  const s=Math.max(46, Math.min(96, (cellH-18)/1.84, cellW-14));
  cellH=Math.min(cellH, s*1.84+30);   // カードが最大サイズでも埋まらないほど縦長の画面では、枠だけ伸ばさない
  board.style.width=Math.max(0, cellW*cols+gap*(cols-1))+'px';
  board.style.gridAutoRows=Math.max(0, cellH)+'px';
  { const r=document.documentElement.style; r.setProperty('--slot-w',s+'px'); r.setProperty('--slot-h',s+'px'); r.setProperty('--slot-off',(s*0.42)+'px'); }
  return sRaw;
}
window.addEventListener('resize', ()=>{ try{ fitBoardSize(); }catch(e){} });
try{ if(window.ResizeObserver){ let _rp=0; new ResizeObserver(()=>{ cancelAnimationFrame(_rp); _rp=requestAnimationFrame(()=>{ try{ fitBoardSize(); }catch(e){} }); }).observe(document.getElementById('predBox')); } }catch(e){}   // 予測欄（攻撃力・倍率バッジ）の高さが変わったら、盤面を合わせ直して上が見切れないようにする
try{ const bw=document.getElementById('board').parentElement; if(window.ResizeObserver){ let _ro=0; new ResizeObserver(()=>{ try{ fitBoardSize(); }catch(e){} }).observe(document.getElementById('appRoot')); new ResizeObserver(()=>{ cancelAnimationFrame(_ro); _ro=requestAnimationFrame(()=>{ try{ fitBoardSize(); }catch(e){} }); }).observe(bw); } }catch(e){}
function freshFlags(){
  const arr=[]; for(let i=0;i<FLAG_COUNT;i++) arr.push({cards:[],closed:false,result:null,lockedUntil:0});
  return arr;
}
const START_DECKS=[['','バランス'],['n','数字'],['t','軍師'],['w','武器'],['a','防具']];   // 最初に選べる山札（横にスライドして見比べる）。n数字／t軍師／w武器／a防具
const START_BIAS={n:[1.5,2.5],t:[2,4],w:[2,6],a:[2,6]};   // 選んだ種類の割合を何倍にするか［ふつう, 極端編成］
const START_SHUFFLES=5;   // 最初の山札のシャッフルは、どの山札で使っても通して5回まで
let startDecks=[], startDecksN=[], startDecksX=[], startDeckIdx=0, startShufLeft=START_SHUFFLES, startExtreme=false;
function makeStartDeck(i,ex){ const [b,label]=START_DECKS[i], ok=randomizeStartDeck(b,ex); return {label:ok?label:label+'（なし）', active:activeDeck.slice(), grand:grandDeck.slice(), hand:hand.slice()}; }
function buildStartDecks(){   // 山札を先に全部作っておく（見比べても中身は変わらない。手札も山札ごとに固定）。ふつう用と極端編成用の2組
  startShufLeft=START_SHUFFLES; startExtreme=false;
  startDecksN=START_DECKS.map((_,i)=>makeStartDeck(i,false));
  startDecksX=START_DECKS.map((_,i)=>makeStartDeck(i,true));
  startDecks=startDecksN;
  applyStartDeck(0);
}
function applyStartDeck(i){
  const d=startDecks[i]; if(!d) return; startDeckIdx=i;
  activeDeck=d.active.slice(); grandDeck=d.grand.slice(); hand=d.hand.slice();
  [...activeDeck,...grandDeck,...hand].forEach(c=>{ c.inDeck=false; }); deckUids=new Set();
  [...activeDeck,...hand].forEach(c=>{ c.inDeck=true; deckUids.add(c.uid); });
}
function randomizeStartDeck(bias,extreme){ // 初期山札はランダム（大山札から40枚）。bias＝多めにする種類（n数字／t軍師／e装備）。その種類が無いキャラは普通の山札になり、falseを返す
  let biasOk=true;
  const all=[...grandDeck,...activeDeck,...hand].filter(c=>!isCurse(c)&&!c.startDup);   // 前の山札で足した「同じカードの増し分」は、作り直すとき捨てる
  all.forEach(c=>{ c.inDeck=false; });
  deckUids=new Set();
  shuffle(all);
  { // 数字・装備・軍師の割合は、新しいカードを足しても変わらないように、元のカード構成の割合に固定する（新カードは軍師の枠の中で入れ替わる）
    const cat=c=>c.kind==='troop'?'n':c.kind==='monster'?(c.sub==='number'?'w':'a'):'t';
    const base={n:GAME_COLORS.length*10,w:0,a:0,t:0};
    if(CHARACTER.equipment) MONSTERS.filter(m=>!(m.sub==='mark'&&!GAME_COLORS.includes(m.color))).forEach(m=>{ base[m.sub==='number'?'w':'a']+=m.count; });
    TACTICS_ON.forEach(t=>{
      if(t.isNew) return;
      if(t.type==='alexander'&&!CHARACTER.blueInf) return;
      if(t.type==='darius'&&!CHARACTER.redInf) return;
      if(t.type==='conscript'){ if(CHARACTER.id==='novice') return; }
      else if(t.type!=='alexander'&&t.type!=='darius'&&!CHARACTER.tactics) return;
      base.t+=t.count;
    });
    const KEYS=['n','w','a','t'];
    const pool={n:[],w:[],a:[],t:[]}; all.forEach(c=>pool[cat(c)].push(c));
    if(bias){ if(base[bias]>0&&pool[bias].length>0) base[bias]*=START_BIAS[bias][extreme?1:0]; else biasOk=false; }
    const total=Math.min(WAVE_DRAW,all.length), bs=KEYS.reduce((t,k)=>t+base[k],0);
    if((bias==='w'||bias==='a')&&biasOk&&bs>0){   // 武器・防具を増やす山札は、カードの種類が足りなくても、同じカードをもう1枚足して増やす
      const want=Math.round(total*base[bias]/bs), src=pool[bias].slice();
      for(let i=0;pool[bias].length<want&&src.length&&i<99;i++){ const o=src[i%src.length]; pool[bias].push({...o,uid:uid(),inDeck:false,startDup:true}); }
    }
    if(bs>0 && all.length>=WAVE_DRAW){
      const q={}, rem=[]; let used=0;
      KEYS.forEach(k=>{ const x=total*base[k]/bs; q[k]=Math.min(Math.floor(x),pool[k].length); used+=q[k]; rem.push([k,x-Math.floor(x)]); });
      rem.sort((a,b)=>b[1]-a[1]);
      for(let i=0;used<total&&i<16;i++){ const k=rem[i%KEYS.length][0]; if(q[k]<pool[k].length&&base[k]>0){ q[k]++; used++; } }
      const pick=[]; KEYS.forEach(k=>{ pick.push(...pool[k].slice(0,q[k])); });
      if(pick.length<total){ const have=new Set(pick.map(c=>c.uid)); for(const c of all){ if(pick.length>=total) break; if(!have.has(c.uid)) pick.push(c); } }
      shuffle(pick);
      const ps=new Set(pick.map(c=>c.uid));
      activeDeck=pick; grandDeck=all.filter(c=>!ps.has(c.uid));
    } else { activeDeck=all.slice(0,WAVE_DRAW); grandDeck=all.slice(WAVE_DRAW); }
  }
  activeDeck.forEach(c=>{ c.inDeck=true; deckUids.add(c.uid); });
  hand=[];
  for(let i=0;i<currentHandMax();i++){ const c=drawFromPools(); if(c) hand.push(c); }
  return biasOk;
}
function init(){
  powerHist=[]; coinUsed=0; scSpent={};
  applyEnemyNames();
  score=0; totalScore=0; displayedScore=0; picked=null; pending=null; gameEnded=false; busy=false; infoIdx=null; justClosed=[]; graveyard=[]; turnCounter=0; tutDiscarded=false; tutStep=0; tutT=0; introOn=false; introAdv=false; stageIndex=(CHARACTER.mon==='ミジンコ')?INTRO_LEADER:(CHARACTER.mon==='ミジンコリーダー')?INTRO_KING:BASE_IDX[0]; battleNo=1;   /* ミジンコはリーダー、リーダーはキングと戦う（キングからは普通） */ lastDefeatedIdx=-1; nextStageIdx=-1; lastDealt=0; waveAttempt=1; victory=false; waveAdvancing=false; freeShuffles=0; pendingRewardCards=[]; handSlotBonus=0; totalWaves=0; immortalKills=0; carryDamage=0;
  bestTotal=loadHighScore(CHARACTER.id);
  bossHp=WAVES[stageIndex].threshold; foughtIdx=new Set([stageIndex]);
  displayedBossHp=bossHp;
  orgMap=new Map(); fireOn=false; waveSerial=0; boneUsedAt=null; growN=0; pocket=null; gloveUsed=0; lanternUsed=false; lastAct=null; mountOn=false; atkFx={rush:false,oath:false}; defeatCause=''; stomach=[]; topUsed=false; clearKO(); stageBgIdx=-1; playerHpMax=CHARACTER.hp||100; playerHp=playerHpMax; applyWormBody(); hpStock=CHARACTER.hpStock||0; plAtkMult=1; immortalBoost=false; zombieRevive=false; monkQ=[]; farmerHealAt=0; wallOn=false; mummyOn=false; copyN=0; armedOn=false; stoneLeft=0; possessOrig=null; possessUntil=0; bashDmg=DIS_PARAM.bashBase; bashRateNow=DIS_PARAM.bashRate; bashHist=[bashDmg]; bashRateHist=[bashRateNow]; jamArmed=false; carryMap={}; haunt={}; hostCarry=0; mushDmg=1; spec={beg:0,punch:0,guard:0,cure:0,shuffle:0,bullet:0,back:0,mon:0,mon2:0,mon3:0}; guardOn=false; defendOn=false; dbgReset(); disFired=0; resetBattleRound();
  FLAG_COUNT=monIs('次元を砕く者')?6:CHARACTER.flags;   // 次元を砕く者：シートが6つ
  applyBoardGrid();
  resetAccessories();
  grandDeck=[];
  GAME_COLORS.forEach(c=>{ for(let v=1;v<=10;v++) grandDeck.push({kind:'troop',color:c,value:v,uid:uid()}); });
  TACTICS_ON.forEach(t=>{
    if(t.type==='alexander' && !CHARACTER.blueInf) return;
    if(t.type==='darius' && !CHARACTER.redInf) return;
    if(t.type==='conscript'){ if(CHARACTER.id==='novice') return; }
    else if(t.type!=='alexander' && t.type!=='darius' && !CHARACTER.tactics) return;
    for(let i=0;i<t.count;i++) grandDeck.push({kind:'tactics',...t,uid:uid()});
  });
  if(CHARACTER.equipment){
    MONSTERS.filter(m=>!(m.sub==='mark' && !GAME_COLORS.includes(m.color))).forEach(m=>{ for(let i=0;i<m.count;i++) grandDeck.push({kind:'monster',...m,uid:uid()}); });
  }
  shuffle(grandDeck);
  activeDeck=[]; hand=[]; deckUids=new Set();
  grandDeck.forEach(c=>{ c.inDeck=false; });
  buildStartDecks();
  renCarry=null; flags=freshFlags();
  addWaveCurses();
  document.getElementById('bestTotalStat').textContent=rk(bestTotal);
  document.getElementById('topCharName').textContent=CHARACTER.name;
  document.getElementById('topCharSpr').innerHTML=charSpr(CHARACTER,50,true);
  document.getElementById('topCharBest').textContent=rk(bestTotal);
  waveSnapTake(); pickHowTip();
  render(); layoutHand(true);
  if(CHARACTER&&['ミジンコ','ミジンコリーダー','ミジンコキング'].includes(CHARACTER.mon)){ try{ lgCheck('start'); }catch(e){} render(); layoutHand(true); }   // ミジンコは、最初の山札の確認も敵ランキングも出さず、そのまま戦闘画面にする
  else  { const openStartDeck=()=>{ showDeckBuild(0,'最初の山札',()=>{ try{ lgCheck('start'); }catch(e){} render(); layoutHand(true); openRanking(true,{onBack:openStartDeck}); }); dbPhase=2; renderDeckBuild(); }; openStartDeck(); } // 最初は山札を見せるだけ（入れ替えなし）。ランキングから戻るとここへ戻る
}
let deckUids=new Set(); // 山札メンバーのuid（盤面に置くとカードがコピーされるためフラグでなくuidで管理）
/* ===== 山札構築（1ゲーム通して同じ山札。大山札から入れ替え） ===== */
function livePur(c){ return !!c&&!!c.purchased&&!graveyard.includes(c)&&!flags.some(f=>f.cards.includes(c)); }   // 使い捨てカードは、使った（墓地・旗に出た）ら山札の一覧から消す
function allCardsUnique(){
  const seen=new Set(), out=[];
  [activeDeck,grandDeck,hand,graveyard,stomach,pendingRewardCards,...flags.map(f=>f.cards)].forEach(arr=>arr.forEach(c=>{
    if(c && !isCurse(c) && !seen.has(c.uid)){ seen.add(c.uid); c.inDeck=deckUids.has(c.uid); out.push(c); }
  }));
  return out;
}
const deckEligible=c=>!c.purchased && !c.temp;
function deckSortCmp(a,b){
  const ko=c=> c.kind==='troop'?0 : c.kind==='monster'?1 : 2;
  if(ko(a)!==ko(b)) return ko(a)-ko(b);
  if(a.kind==='troop'){ if(a.color!==b.color) return COLORS.indexOf(a.color)-COLORS.indexOf(b.color); return a.value-b.value; }
  if(a.kind==='monster') return (a.sub>b.sub)?1:(a.sub<b.sub?-1:(a.value||0)-(b.value||0));
  return (a.type>b.type)?1:-1;
}
let dbOut=new Set(), dbIn=new Set(), dbLimit=0, dbDone=null, dbPhase=1, dbAdded=new Set(), dbRemoved=[], dbFinalLabel='ゲーム開始';
function showDeckBuild(limit,title,done){
  dbOut=new Set(); dbIn=new Set(); dbLimit=limit; dbDone=done; dbPhase=1; dbAdded=new Set(); dbRemoved=[]; dbFinalLabel=/最初/.test(title)?'ゲーム開始':'次へ進む';
  document.getElementById('dbTitle').textContent=title;
  renderDeckBuild();
  document.getElementById('deckBuildModal').style.display='flex';
}
function renderDeckBuild(){
  const all=allCardsUnique().filter(deckEligible);
  if(dbPhase===2){ renderDeckResult(); return; }
  renderStartSlide(false);
  document.getElementById('dbRemWrap').style.display='none';
  document.getElementById('dbSec').innerHTML='入れ替えるカードを選択 <b id="dbCountOut">0/0</b>';
  const mk=(list,set,id)=>{
    const g=document.getElementById(id); g.innerHTML='';
    list.sort(deckSortCmp).forEach(c=>{
      const el=cardEl(c,true); el.classList.add('db-card'); if(set.has(c.uid)) el.classList.add('db-sel');
      el.onclick=()=>{
        if(set.has(c.uid)) set.delete(c.uid);
        else if(set.size<dbLimit) set.add(c.uid);
        renderDeckBuild();
      };
      g.appendChild(el);
    });
  };
  mk(all.filter(c=>c.inDeck),dbOut,'dbDeck');
  document.getElementById('dbCountOut').textContent=`${dbOut.size}/${dbLimit}`;
  const btn=document.getElementById('dbOk'); btn.disabled=false;
  btn.textContent = dbOut.size===0 ? 'このまま進む' : `${dbOut.size}枚入れ替えて進む`;
}
function renderDeckResult(){
  const all=allCardsUnique().filter(deckEligible).filter(c=>c.inDeck).sort(deckSortCmp);
  document.getElementById('dbTitle').textContent=(dbFinalLabel==='ゲーム開始')?'最初の山札':'最終的な山札';
  document.getElementById('dbSec').innerHTML=`山札 ${all.length}枚${dbAdded.size?'　<span style="color:#8ff0c4">緑枠＝大山札から入ったカード</span>':''}`;
  const g=document.getElementById('dbDeck'); g.innerHTML='';
  all.forEach(c=>{ const el=cardEl(c,true); el.classList.add('db-card'); if(dbAdded.has(c.uid)) el.classList.add('db-new'); g.appendChild(el); });
  const rw=document.getElementById('dbRemWrap'), rg=document.getElementById('dbRem');
  if(false){ rw.style.display=''; rg.innerHTML=''; dbRemoved.forEach(c=>{ const el=cardEl(c,true); el.classList.add('db-card','db-old'); rg.appendChild(el); }); } else rw.style.display='none';
  const btn=document.getElementById('dbOk'); btn.disabled=false; btn.textContent=dbFinalLabel;
  { const bk=document.getElementById('dbBack'); if(bk) bk.style.display=(dbFinalLabel==='ゲーム開始')?'':'none'; }
  renderStartSlide(dbFinalLabel==='ゲーム開始'&&startDecks.length>0);
}
function startDeckCount(d){ const c={n:0,t:0,w:0,a:0}; [...d.active,...d.hand].forEach(x=>{ c[x.kind==='troop'?'n':x.kind==='monster'?(x.sub==='number'?'w':'a'):'t']++; }); return c; }
function startSlideLabel(){
  const d=startDecks[startDeckIdx]; if(!d) return; const c=startDeckCount(d);
  document.getElementById('dbSec').innerHTML=`<span class="sd-hint">◀ ▶ 横にスライド、または矢印で選ぶ</span><span class="sd-name"><small>${startDeckIdx+1}/${startDecks.length}</small>${d.label}</span><span class="sd-chips"><span>数字<b>${c.n}</b></span><span>軍師<b>${c.t}</b></span><span>武器<b>${c.w}</b></span><span>防具<b>${c.a}</b></span></span>`;
  { const rb=document.getElementById('dbReshuffle'); if(rb){ rb.textContent=`🔀 この山札をシャッフル（残り${startShufLeft}/${START_SHUFFLES}回）`; rb.disabled=startShufLeft<=0; } }
  document.querySelectorAll('#dbDots i').forEach((el,i)=>el.classList.toggle('on',i===startDeckIdx));
}
document.getElementById('dbExtreme').onchange=e=>{ startExtreme=e.target.checked; startDecks=startExtreme?startDecksX:startDecksN; applyStartDeck(startDeckIdx); render(); layoutHand(true); try{ playSfx('place'); }catch(_){} renderStartSlide(true); };
document.getElementById('dbReshuffle').onclick=()=>{   // 選んでいる山札を作り直す（どの山札でも通して5回まで）
  if(startShufLeft<=0) return; startShufLeft--;
  startDecks[startDeckIdx]=makeStartDeck(startDeckIdx,startExtreme);
  applyStartDeck(startDeckIdx); render(); layoutHand(true); try{ playSfx('shuffle'); }catch(_){}
  renderStartSlide(true);
};
function renderStartSlide(on){   // 最初の山札：5つの山札を横に並べて、スライドで見比べる（止まった山札が選ばれる）。端はつながっていて、1つ目の左は最後の山札（ぐるっと回る）
  const sl=document.getElementById('dbSlide'), dots=document.getElementById('dbDots'), g=document.getElementById('dbDeck');
  const wr=document.getElementById('dbSlideWrap'); wr.style.display=on?'flex':'none'; document.getElementById('dbExtremeRow').style.display=on?'flex':'none'; document.getElementById('dbReshuffle').style.display=on?'':'none'; document.getElementById('dbExtreme').checked=startExtreme; dots.style.display=on?'flex':'none'; g.style.display=on?'none':'';
  if(!on) return;
  sl.innerHTML=''; dots.innerHTML='';
  const N=startDecks.length, order=N>1?[N-1,...startDecks.map((_,i)=>i),0]:[0];   // 両端に、反対側の山札の写しを置く
  const off=N>1?1:0;   // 本物の山札 i は、並びの i+off 番目
  order.forEach(i=>{ const d=startDecks[i];
    const pg=document.createElement('div'); pg.className='db-page cardgrid';
    [...d.active,...d.hand].sort(deckSortCmp).forEach(c=>{ const el=cardEl(c,true); el.classList.add('db-card'); pg.appendChild(el); });
    sl.appendChild(pg); });
  startDecks.forEach((d,i)=>{ const dot=document.createElement('i'); dot.onclick=()=>goPos(i+off); dots.appendChild(dot); });
  const pages=()=>[...sl.children];
  const leftOf=k=>{ const p=pages()[k]; return p?p.offsetLeft-(sl.clientWidth-p.offsetWidth)/2:0; };   // 並びの k 番目が真ん中に来る位置
  const posNow=()=>{ const ps=pages(), mid=sl.scrollLeft+sl.clientWidth/2; let b=0,bd=1e9; ps.forEach((p,k)=>{ const d=Math.abs(p.offsetLeft+p.offsetWidth/2-mid); if(d<bd){ bd=d; b=k; } }); return b; };
  const deckOf=k=>order[k];
  function goPos(k){ k=Math.max(0,Math.min(order.length-1,k)); sl.scrollTo({left:leftOf(k),behavior:'smooth'}); }
  const mark=k=>{ pages().forEach((p,j)=>p.classList.toggle('side',j!==k)); const one=N<=1; document.getElementById('dbPrev').disabled=one; document.getElementById('dbNext').disabled=one; };
  document.getElementById('dbPrev').onclick=()=>goPos(posNow()-1);
  document.getElementById('dbNext').onclick=()=>goPos(posNow()+1);
  let t=null;
  sl.onscroll=()=>{ clearTimeout(t); mark(posNow()); t=setTimeout(()=>{ let k=posNow();
      if(N>1&&(k===0||k===order.length-1)){ k=deckOf(k)+off; sl.scrollLeft=leftOf(k); }   // 写しの所で止まったら、本物の山札へ瞬間移動（見た目は同じ）
      mark(k); const i=deckOf(k);
      if(i!==startDeckIdx){ applyStartDeck(i); render(); layoutHand(true); try{ playSfx('place'); }catch(e){} } startSlideLabel(); },120); };
  startSlideLabel();
  mark(startDeckIdx+off);
  requestAnimationFrame(()=>{ sl.scrollLeft=leftOf(startDeckIdx+off); });
}
function applyDeckBuild(){
  const all=allCardsUnique().filter(deckEligible);
  const outs=all.filter(c=>dbOut.has(c.uid));
  const cands=shuffle(all.filter(c=>!c.inDeck));
  outs.forEach(c=>{ c.inDeck=false; deckUids.delete(c.uid); });
  const ins=cands.slice(0,outs.length); ins.forEach(c=>{ c.inDeck=true; deckUids.add(c.uid); });
  dbAdded=new Set(ins.map(c=>c.uid)); dbRemoved=outs;
  dlog('info',{msg:'山札構築',swapped:dbOut.size});
  dbPhase=2; renderDeckBuild();
}

