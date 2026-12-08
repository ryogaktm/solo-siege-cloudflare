/* ===== 途中セーブ／つづきから ===== */
const SAVE_KEY='soloSiegeSave1';
const BUILD_ID='2026-11-18b';   // 遊んだ記録（デバッグログ）に残す版番号
/* ===== フリーズ見張り：戦闘中の「操作不能」状態が長く続いたら、記録を残して復旧する ===== */
(function(){
  let sig='', since=Date.now(), lastFix=0;
  setInterval(()=>{ try{
    if(document.visibilityState!=='visible'||typeof busy==='undefined'||gameEnded) { since=Date.now(); return; }
    const vis=[...document.querySelectorAll('.modal-bg')].some(m=>getComputedStyle(m).display!=='none');
    const cur=[busy,waveAdvancing,!!pending,inPrep,vis,bossHp,playerHp,turnCounter,hand.length,flags.filter(f=>f.closed).length].join('|');
    if(cur!==sig){ sig=cur; since=Date.now(); return; }
    if(!(busy||waveAdvancing)||vis) return;
    if(Date.now()-since<20000||Date.now()-lastFix<60000||(WAVES[stageIndex]&&WAVES[stageIndex].boss)) return;
    lastFix=Date.now();
    try{ dlog('freeze_detected',{busy,waveAdvancing,pending:pending&&pending.type,inPrep,bossHp,playerHp,stage:stageIndex+1,closed:flags.filter(f=>f.closed).length,turnCounter}); }catch(e){}
    if(bossHp<=0&&!inPrep){ finishWaveOutcome(true, WAVES[stageIndex]); }
    else if(playerHp<=0&&!inPrep){ playerLost(0); }
    else { busy=false; waveAdvancing=false; pending=null; render(); layoutHand(false); endCheck(); }
  }catch(e){} }, 2000);
})();
function saveGame(force){
  try{
    if(gameEnded||(!force&&!inPrep&&(busy||waveAdvancing))||pending||!CHARACTER) return;  // 準備画面（戦闘が終わった直後）は状態が安定しているので保存してよい
    const open=id=>{ const e=document.getElementById(id); return e && e.style.display==='flex'; };
    if(open('deckBuildModal')||open('endModal')) return;
    if(document.getElementById('appRoot').style.display==='none') return;
    const nmOf=i=>(i>=0&&WAVES[i])?WAVES[i].baseId:null;
    const st={v:1, lad:8, gn:growN, pk:pocket, gu:gloveUsed, lu:lanternUsed, hb:hpBonus, topUsed, hpStock, plAtkMult, ib:immortalBoost, autoQ, autoSeq, bashDmg, bashRateNow, bashHist, bashRateHist, nm:[nmOf(stageIndex),nmOf(lastDefeatedIdx),nmOf(nextStageIdx),Array.from(foughtIdx).map(nmOf)], mon:(possessOrig?possessOrig.mon:CHARACTER.mon)||null, mon2:(possessOrig?possessOrig.mon2:CHARACTER.mon2)||null, mon3:(possessOrig?possessOrig.mon3:CHARACTER.mon3)||null, intro:[introOn,introAdv], battleNo, lastDefeatedIdx, nextStageIdx, ch:CHARACTER.id, stageIndex, waveAttempt, bossHp, playerHp, playerHpMax, monAtkMult, wormUp, buzzTurns, fought:Array.from(foughtIdx), enemyTurn, poisonPenalty, poisonPer, enemySched, prevSnap, lastFi,
      score, totalScore, carryMap, renCarry, scSpent, haunt, hostCarry, carryDamage, lastPower, powerHist, coinUsed, spec:(slotStash?Object.assign({},spec,{mon:slotStash.n,[slotStash.key||'mon2']:spec.mon}):spec), guardOn, defendOn, freeShuffles, handSlotBonus, prep:inPrep, win:(force||(bossHp<=0&&!inPrep))?1:0, lastDealt, lg:(typeof lgExport==='function'?lgExport():null), acc:{slb:accSlotBonus, fz:gameFuse,so:shopOnce,hb:hpBonus,spk:specBonusK,spp:specProg,ast:accStat,spn:specPlusBought,sb:shopBought,glass:hpGlassSave,cond:accCond,panel,deckOffer,gold,sold:[...soldIds],shop:shopStock,stat:accStat,sealed:sealedCards,owned:accOwned,eq:accEq,seq:accSeq,deleted:[...deletedUids],colors:GAME_COLORS.slice()}, turnCounter, totalWaves, immortalKills,
      activeDeck:(pending&&pending.scout&&pending.used)?activeDeck.concat(hand.filter(c=>(pending.drawn||[]).includes(c.uid)).reverse()):activeDeck, grandDeck, hand:(pending&&pending.scout&&pending.used)?[...hand.filter(c=>!(pending.drawn||[]).includes(c.uid)).slice(0,pending.handIdx),pending.used,...hand.filter(c=>!(pending.drawn||[]).includes(c.uid)).slice(pending.handIdx)]:(pending&&pending.type==='replace_select'&&pending.used)?[...hand.slice(0,pending.handIdx),pending.used,...hand.slice(pending.handIdx)]:hand, flags, graveyard, stomach, pendingRewardCards, deckUids:[...deckUids], closeSeqCounter, uidN, FLAG_COUNT, victory};
    localStorage.setItem(SAVE_KEY, JSON.stringify(st));
  }catch(e){}
}
function clearSave(){ try{ localStorage.removeItem(SAVE_KEY); }catch(e){} refreshResumeBtn(); }
window.addEventListener('pagehide',()=>{ saveGame(); });
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') saveGame(); });
function hasSave(){ try{ return !!localStorage.getItem(SAVE_KEY); }catch(e){ return false; } }
function refreshResumeBtn(){ const b=document.getElementById('titleResumeBtn'), st=document.getElementById('titleStartBtn'); const h=hasSave(); if(b) b.style.display=h?'':'none'; if(st) st.style.display=h?'none':''; }  // セーブがある時は「つづきから」だけ
function resumeGame(){
  let st; try{ st=JSON.parse(localStorage.getItem(SAVE_KEY)); }catch(e){ st=null; }
  let ch=st && CHARACTERS.find(c=>c.id===st.ch);
  if(st&&ch&&st.mon){ const mi=st.mon==='ネクロマンサー'?HUMAN_IDX:WAVES.findIndex(w=>w.baseId===st.mon); if(mi>=0){ ch=makeMonChar(mi,st.mon); if(st.mon2) ch=fuseChar(ch,st.mon2,st.mon3); } }
  if(!st||!ch){ clearSave(); return; }
  ensureAudio(); window.__onTitle=false;
  CHARACTER=ch; applyEnemyNames();
  document.getElementById('titleScreen').style.display='none';
  document.getElementById('charScreen').style.display='none';
  document.getElementById('appRoot').style.display='';
  ['deckBuildModal','endModal','specModal','cardInfoBg','rehireModal','cardListModal','chestModal','prepModal','shopModal','accModal','pickModal'].forEach(i=>{ const e=document.getElementById(i); if(e) e.style.display='none'; });
  { const H=HUMAN_INS, N=LADDER_N;
    const T=i=>i>=H?i+1:i;                                    // 基本配置(人間なし・敵69体)→今の配置
    const R=i=>{ if(i<0) return -1; if(i>=69) return N+(i-69); return T(i); };          // lad4/6：人間なしの配置
    const R5=i=>{ if(i<0) return -1; if(i>=72){ return N+(i-72); } return i>=39?i-2:(i>=36?36:i); };   // lad5：人間3人を中間に入れた配置
    const R6=i=>{ if(i<0) return -1; if(i>=69){ const k=i-69; return N+(k===2?4:k); } return T(i); };  // lad6：人間ラスボス3人の配置
    if(st.lad===8||st.lad===7){ stageIndex=st.stageIndex; battleNo=st.battleNo||1; lastDefeatedIdx=st.lastDefeatedIdx; nextStageIdx=st.nextStageIdx; }
    else if(st.lad===6){ stageIndex=R6(st.stageIndex); battleNo=st.battleNo||1; lastDefeatedIdx=R6(st.lastDefeatedIdx); nextStageIdx=R6(st.nextStageIdx); }
    else if(st.lad===5){ stageIndex=R5(st.stageIndex); battleNo=st.battleNo||1; lastDefeatedIdx=R5(st.lastDefeatedIdx); nextStageIdx=R5(st.nextStageIdx); }
    else if(st.lad===4){ stageIndex=R(st.stageIndex); battleNo=st.battleNo||1; lastDefeatedIdx=R(st.lastDefeatedIdx); nextStageIdx=R(st.nextStageIdx); }
    else if(st.lad===3){ stageIndex=R(st.stageIndex+1); battleNo=st.battleNo||1; lastDefeatedIdx=st.lastDefeatedIdx>=0?R(st.lastDefeatedIdx+1):-1; nextStageIdx=st.nextStageIdx>=0?R(st.nextStageIdx+1):-1; }
    else if(st.lad===2){ stageIndex=R(st.stageIndex+6); battleNo=st.battleNo||1; lastDefeatedIdx=st.lastDefeatedIdx>=0?R(st.lastDefeatedIdx+6):-1; nextStageIdx=st.nextStageIdx>=0?R(st.nextStageIdx+6):-1; }
    else { stageIndex=BASE_IDX[Math.min(st.stageIndex,BASE_IDX.length-1)]; battleNo=1; lastDefeatedIdx=-1; nextStageIdx=-1; st.totalScore=0; }
    const Zf=f=>{ stageIndex=f(stageIndex); lastDefeatedIdx=lastDefeatedIdx>=0?f(lastDefeatedIdx):-1; nextStageIdx=nextStageIdx>=0?f(nextStageIdx):-1; };   // 最下層にミジンコ系2体を足した分のずれ
    if(st.lad===7) Zf(i=>i>=1?i+2:i); else if(st.lad>=2&&st.lad<=6) Zf(i=>i>=N?i:(i>=1?i+2:i));
    if(st.lad===8&&Array.isArray(st.nm)){   // 敵の名前で保存してあれば、途中に敵が増えていても名前で探し直す
      const byNm=n=>n?WAVES.findIndex(w=>w.baseId===n):-1;
      const a=byNm(st.nm[0]); if(a>=0) stageIndex=a;
      if(st.nm[1]!==undefined&&st.nm[1]!==null){ const b=byNm(st.nm[1]); if(b>=0) lastDefeatedIdx=b; } if(st.nm[2]){ const c=byNm(st.nm[2]); if(c>=0) nextStageIdx=c; }
      if(Array.isArray(st.nm[3])) st.fought=st.nm[3].map(byNm).filter(i=>i>=0);
    }
    if(st.lad===8&&st.intro){ introOn=!!st.intro[0]; introAdv=!!st.intro[1]; } else { introOn=false; introAdv=false; } }
  foughtIdx=new Set((st.lad===8&&Array.isArray(st.fought))?st.fought:[stageIndex]);
  growN=st.gn||0; pocket=st.pk||null; gloveUsed=st.gu||0; lanternUsed=!!st.lu; hpBonus=st.hb||0; waveAttempt=st.waveAttempt; bossHp=st.bossHp; displayedBossHp=st.bossHp; playerHp=st.playerHp; playerHpMax=st.playerHpMax; monAtkMult=st.monAtkMult||1; wormUp=st.wormUp||0; buzzTurns=st.buzzTurns||0; topUsed=!!st.topUsed; hpStock=st.hpStock||0; plAtkMult=st.plAtkMult||1; immortalBoost=!!st.ib; autoQ=st.autoQ||{}; autoSeq=st.autoSeq||0; bashDmg=st.bashDmg||DIS_PARAM.bashBase; bashRateNow=(st.bashRateNow>0)?st.bashRateNow:DIS_PARAM.bashRate; bashHist=Array.isArray(st.bashHist)&&st.bashHist.length?st.bashHist:[bashDmg]; bashRateHist=Array.isArray(st.bashRateHist)&&st.bashRateHist.length?st.bashRateHist:[bashRateNow];
  enemyTurn=st.enemyTurn; poisonPenalty=st.poisonPenalty; poisonPer=st.poisonPer; enemySched=stripDisabledEv(st.enemySched||{}); prevSnap=st.prevSnap; lastFi=st.lastFi;
  score=st.score; displayedScore=st.score; totalScore=st.totalScore; haunt=st.haunt||{}; scSpent=st.scSpent||{}; renCarry=st.renCarry||null; carryMap=st.carryMap||(st.carryColor&&st.carryCount?{[st.carryColor]:st.carryCount+1}:{}); carryDamage=st.carryDamage; hostCarry=st.hostCarry||0;
  { const ac=st.acc||{}; accSlotBonus=ac.slb||0; shopOnce=ac.so||{}; gameFuse=!!ac.fz; ACC_SLOTS=((CHARACTER&&(CHARACTER.mon==='ミジンコ'||CHARACTER.mon==='ミジンコリーダー'))?0:3)+accSlotBonus; deckOffer=ac.deckOffer||null; gold=ac.gold||0; soldIds=new Set(ac.sold||[]); shopStock=ac.shop||[]; accStat=Object.assign(blankBattleStat(),ac.stat||{}); accCond=Object.assign({n:0,cur:null,picks:0,used:[],ok:[],special:0},ac.cond||{}); panel=ac.panel||null; hpGlassSave=ac.glass||null; hpBonus=ac.hb||0; specBonusK=ac.spk||{}; specProg=ac.spp||{}; accStat=Object.assign(blankBattleStat(),ac.ast||{}); specPlusBought=ac.spn||0; shopBought=!!ac.sb; sealedCards=ac.sealed||[]; accOwned=(ac.owned||[]).filter(o=>accDef(o.id)); accEq=(ac.eq||[]).filter(a=>accOwned.some(o=>o.aid===a)).slice(0,ACC_SLOTS); accSeq=ac.seq||1; deletedUids=new Set(ac.deleted||[]); GAME_COLORS.length=0; (ac.colors||ALL_GAME_COLORS).forEach(c=>GAME_COLORS.push(c)); }
  spec=Object.assign({beg:0,punch:0,guard:0,cure:0,shuffle:0,bullet:0,mon:0,mon2:0,mon3:0},st.spec||{}); guardOn=st.guardOn; defendOn=!!st.defendOn; freeShuffles=st.freeShuffles; handSlotBonus=st.handSlotBonus; turnCounter=st.turnCounter; totalWaves=st.totalWaves; immortalKills=st.immortalKills;
  activeDeck=st.activeDeck; grandDeck=st.grandDeck; hand=st.hand; flags=st.flags; graveyard=st.graveyard; stomach=st.stomach||[]; pendingRewardCards=st.pendingRewardCards||[];
  deckUids=new Set(st.deckUids||[]); closeSeqCounter=st.closeSeqCounter||0; uidN=Math.max(uidN,st.uidN||1); victory=!!st.victory;
  lastDealt=st.lastDealt||0; lastPower=st.lastPower||0; powerHist=Array.isArray(st.powerHist)?st.powerHist.slice(-3):[]; coinUsed=st.coinUsed||0;
  try{   // 無限のチェーンネックレスは廃止：古いセーブに残っている橙のカード（数字・色の装備）と橙の色を消す
    const isO=c=>c&&c.color==='orange'&&!c.temp&&!c.enemyPlaced&&((c.kind==='troop')||(c.kind==='monster'&&c.sub==='mark'));
    [activeDeck,grandDeck,hand,graveyard,pendingRewardCards].forEach(arr=>{ if(!arr) return; for(let i=arr.length-1;i>=0;i--) if(isO(arr[i])){ if(deckUids) deckUids.delete(arr[i].uid); arr.splice(i,1); } });
    const k=GAME_COLORS.indexOf('orange'); if(k>=0) GAME_COLORS.splice(k,1);
    if(hpGlassSave&&!hasAcc('glass')) recalcHpMax();
  }catch(e){}
  try{ lgImport(st.lg); }catch(e){}
  picked=null; pending=null; gameEnded=false; busy=false; waveAdvancing=false; infoIdx=null; justClosed=[]; frozenMults={}; frozenHost={}; stageBgIdx=-1;
  FLAG_COUNT=st.FLAG_COUNT||(monIs('次元を砕く者')?6:CHARACTER.flags);
  bestTotal=loadHighScore(CHARACTER.id);
  clearKO(); applyBoardGrid();
  document.getElementById('bestTotalStat').textContent=rk(bestTotal);
  document.getElementById('topCharName').textContent=CHARACTER.name;
  document.getElementById('topCharSpr').innerHTML=charSpr(CHARACTER,50,true);
  document.getElementById('topCharBest').textContent=rk(bestTotal);
  try{ dlog('info',{msg:'セーブから再開',build:BUILD_ID,win:st.win?1:0,prep:st.prep?1:0}); }catch(e){}
  pickHowTip();
  inPrep=!!st.prep;
  if(!(st.acc&&st.acc.ast)){ accStat.w0=totalWaves; accStat.turn0=turnCounter; }   // 古いセーブは、再開した時点から数え直す
  if(!inPrep && !introNoAcc() && !isWeakBody()) ensurePanel();   // 古いセーブなど、パネルがまだない時
  if(inPrep && (accCond.picks>0||accCond.special>0)) setTimeout(()=>runAccPicks(true),500);   // アクセサリーを選ぶ途中でやめた時は、続きから
  const winResume=!inPrep && bossHp<=0 && (st.win || true);   // 敵を倒した後の保存は、必ず勝利の続きへ進める
  if(winResume){ busy=true; waveAdvancing=true; }   // 再開の描画で「勝利の保存」を上書きしないよう、先に操作不能にしておく
  render(); layoutHand(true);
  if(inPrep) showPrep(true);
  else if(winResume){   // 敵を倒した瞬間の保存：演出をやり直さず、勝利の続き（宝箱・準備）へ進む
    busy=true; waveAdvancing=true; window._atkAt=performance.now();
    setTimeout(()=>{ try{ finishWaveOutcome(true, WAVES[stageIndex]); }catch(e){ busy=false; waveAdvancing=false; } },700);
  }
  if(bgmEnabled) startBgm();
}
(function(){
  const r=window.render;
  window.render=function(){ const x=r.apply(this,arguments); try{ requestAnimationFrame(fitFlagResults); }catch(e){} try{ renderAccStrip(); const as=document.getElementById('accStrip'); if(as) as.style.display=''; if(!inPrep&&!gameEnded&&!window.__onTitle){ try{ renSync(); renPreSync(); }catch(e){} try{ renChanceMark(); }catch(e){} } if(panel&&!inPrep&&!gameEnded&&!window.__onTitle){ try{ checkGoalAnnounce(false); }catch(e){} } renderCondBar(); }catch(e){} if(window.__onTitle) return x; if(gameEnded) clearSave(); else saveGame(); return x; };
  const i0=window.init;
  window.init=function(){ window.__onTitle=false; clearSave(); const rv=i0.apply(this,arguments); startBattleGoals(); if(isWeakBody()) setTimeout(()=>showComment('良いカードが無かったら墓地に捨てて交換出来るよ。'),900); return rv; };   // ミジンコ・リーダーの説明セリフ
  document.getElementById('titleResumeBtn').onclick=resumeGame;
  const bk=document.getElementById('charBackBtn'); if(bk){ const o=bk.onclick; bk.onclick=function(){ if(o) o.apply(this,arguments); refreshResumeBtn(); }; }
  refreshResumeBtn();
})();

/* ===== カード台帳（デバッグ用）：どのカードがどの効果でどう変わったか／戻りすぎ・消えたまま・勝手な増減を検出。画面には出さず、ログ(card_snap/card_change/card_audit)にだけ残す ===== */
const LG={last:null, exp:new Map(), mods:new Map()};
const LG_LOC={D:'山札',G:'大山札',H:'手札',Y:'墓地',F:'盤面',S:'胃袋',P:'報酬待ち',X:'封印',A:'アクセ保管'};
function lgDesc(c){
  if(c.kind==='troop'){
    const pv=c.origValue!==undefined?c.origValue:c.value, nm=k=>String(CNAME[k]||k||'?')[0];
    const pc=c.origColor!==undefined?c.origColor:c.color, pa=c.origColor!==undefined?c.origAlt:c.altColor, pm=c.origColor!==undefined?c.origMixed:c.mixed;
    return (pm?nm(pc)+'/'+nm(pa):nm(pc))+pv;
  }
  let x=c; if(c.origValue!==undefined&&c.value!==undefined) x=Object.assign({},c,{value:c.origValue});
  let n=''; try{ n=cardDisplayName(x); }catch(e){}
  if(!n) n=String(c.name||c.type||c.sub||c.kind);
  return n+(c.purchased?'*':'');
}
function lgMap(){
  const m=new Map();
  const add=(arr,loc)=>(arr||[]).forEach(c=>{ if(c&&c.uid!==undefined&&!c.temp&&!c.enemyPlaced&&!isCurse(c)&&!m.has(c.uid)) m.set(c.uid,{c,loc,d:lgDesc(c),tv:c.value,pv:(c.origValue!==undefined?c.origValue:c.value),cc:(c.origColor!==undefined?String(CNAME[c.color]||c.color)[0]:''),p:!!c.purchased}); });
  add(activeDeck,'D'); add(grandDeck,'G'); add(hand,'H'); add(graveyard,'Y'); add(stomach,'S'); add(pendingRewardCards,'P'); flags.forEach(f=>add(f.cards,'F')); add(sealedCards,'X'); accOwned.forEach(o=>add(o.held,'A'));
  return m;
}
function lgOp(cause,fn){
  let before=null; try{ before=lgMap(); }catch(e){}
  const r=fn();
  try{
    if(before){
      const after=lgMap(), ch=[], tmp=[], shop=/^shop/.test(cause);
      after.forEach((v,u)=>{
        const b=before.get(u);
        if(!b){ ch.push('＋'+v.d+'#'+u); LG.exp.set(u,cause); }
        else{
          if(b.d!==v.d){ ch.push(b.d+'→'+v.d+'#'+u); LG.exp.set(u,cause); if(shop) LG.mods.set(u,{from:(LG.mods.get(u)||{from:b.d}).from,to:v.d,cause,stage:stageIndex+1}); else LG.mods.delete(u); }
          if((v.tv!==v.pv && b.tv!==v.tv)||(v.cc&&b.cc!==v.cc)) tmp.push(v.d+'→('+(v.cc||'')+v.tv+')#'+u);
        }
      });
      before.forEach((b,u)=>{ if(!after.has(u)){ ch.push('－'+b.d+'#'+u); LG.exp.set(u,cause); LG.mods.delete(u); } });
      if(ch.length||tmp.length) dlog('card_change',{cause,stage:stageIndex+1,changes:ch,temp:tmp});
    }
  }catch(e){ try{ console.error('lgOp',e); }catch(_){} }
  return r;
}
function lgCheck(tag){
  try{
    const cur=lgMap(), prev=LG.last, anom=[], notes=[];
    const leak=(tag==='prep_in'||tag==='prep_out'||tag==='battle_start');
    if(prev){
      prev.forEach((b,u)=>{
        const v=cur.get(u);
        if(!v){
          if(LG.exp.has(u)) notes.push('－'+b.d+'#'+u+'('+LG.exp.get(u)+')');
          else if(b.p && (b.loc==='Y'||b.loc==='F'||b.loc==='S')) notes.push('使い切り:'+b.d+'#'+u);
          else if(deletedUids.has(u)) notes.push('削除:'+b.d+'#'+u);
          else if(!LG.mods.has(u)) anom.push('消えた:'+b.d+'#'+u+'(直前:'+(LG_LOC[b.loc]||b.loc)+')');
        } else if(b.d!==v.d && !LG.mods.has(u)){
          if(LG.exp.has(u)) notes.push(b.d+'→'+v.d+'#'+u+'('+LG.exp.get(u)+')');
          else anom.push('勝手に変化:'+b.d+'→'+v.d+'#'+u+'('+(LG_LOC[v.loc]||v.loc)+')');
        }
      });
      cur.forEach((v,u)=>{
        if(prev.has(u)) return;
        if(LG.exp.has(u)) notes.push('＋'+v.d+'#'+u+'('+LG.exp.get(u)+')');
        else if(v.p && (v.loc==='P'||v.loc==='D'||v.loc==='H')) notes.push('入手:'+v.d+'#'+u);
        else anom.push('勝手に増えた:'+v.d+'#'+u+'('+(LG_LOC[v.loc]||v.loc)+')');
      });
    }
    // ショップで強化したカードが、いまも強化されたままか
    const shopList=[]; let shopNG=0;
    [...LG.mods.keys()].forEach(u=>{
      const m=LG.mods.get(u), v=cur.get(u);
      if(!v){ if(LG.exp.has(u)||deletedUids.has(u)||(prev&&prev.has(u)&&!cur.has(u)&&LG.exp.has(u))){ LG.mods.delete(u); return; } shopNG++; shopList.push(m.from+'→'+m.to+'#'+u+' ✗消えた'); anom.push('ショップ強化カードが消えた:'+m.to+'#'+u); return; }
      const ok=v.d===m.to; if(!ok){ shopNG++; anom.push('ショップ強化が戻った/変わった:'+m.from+'→'+m.to+' のはずが '+v.d+'#'+u+'('+m.cause+')'); }
      shopList.push(m.from+'→'+m.to+'#'+u+' '+(ok?'✓':'✗'+v.d)); if(!ok) LG.mods.delete(u);   // 同じ異常を毎回出さない
    });
    if(leak) cur.forEach((v,u)=>{ if(v.c.origValue!==undefined||v.c.origColor!==undefined) anom.push('一時的な数字・色が残ったまま:'+v.d+'(いま'+v.tv+')#'+u+'('+(LG_LOC[v.loc]||v.loc)+')'); });
    // 山札の内訳（部隊は色別・数字順、それ以外は名前別の枚数）
    const cols={}, oth={}; let dn=0;
    cur.forEach((v,u)=>{
      if(!(deckUids.has(u)||v.p)) return; dn++;
      if(v.c.kind==='troop'){ const k=v.d.replace(/[0-9]+$/,''); (cols[k]=cols[k]||[]).push(+v.d.replace(/^\D+/,'')); }
      else oth[v.d]=(oth[v.d]||0)+1;
    });
    const deckTxt=Object.keys(cols).map(k=>k+':'+cols[k].sort((a,b)=>a-b).join(',')).join(' | ');
    const rows=[]; cur.forEach((v,u)=>rows.push('#'+u+' '+v.d+((v.tv!==v.pv||v.cc)?'('+v.cc+v.tv+')':'')+' '+v.loc+(deckUids.has(u)?'':'(外)')));
    dlog('card_snap',{tag,stage:stageIndex+1,battle:battleNo,baseline:!prev,total:cur.size,deckN:dn,deck:deckTxt,deckOther:oth,shop:shopList,cards:(tag==='start'||tag==='prep_in'||anom.length)?rows:undefined});
    if(prev) dlog('card_audit',{tag,stage:stageIndex+1,ok:anom.length===0,anom,notes,shopNG});
    LG.last=cur; LG.exp.clear();
  }catch(e){ try{ console.error('lgCheck',e); }catch(_){} }
}
function lgExport(){ try{ if(!LG.last) return null; const l=[]; LG.last.forEach((v,u)=>l.push([u,v.d,v.tv,v.loc,v.p?1:0,v.cc||''])); return {l,m:[...LG.mods.entries()],e:[...LG.exp.entries()]}; }catch(e){ return null; } }   // e＝直前までに「理由つきで起きた変化」（セーブ再開後も警告の誤検知が出ないように）
function lgImport(x){
  LG.exp.clear(); LG.last=null; LG.mods=new Map();
  try{ if(x&&x.e) x.e.forEach(([u,c])=>LG.exp.set(u,c)); }catch(e){}
  try{ if(x&&x.l){ const m=new Map(); x.l.forEach(r=>m.set(r[0],{c:null,d:r[1],tv:r[2],pv:r[2],loc:r[3],p:!!r[4],cc:r[5]||''})); LG.last=m; LG.mods=new Map(x.m||[]); } }catch(e){}
}
(function(){
  const wrap=(name,causeFn,after)=>{ const f=window[name]; if(typeof f!=='function') return; window[name]=function(){ let cz; try{ cz=causeFn?causeFn.apply(null,arguments):name; }catch(e){ cz=name; } return lgOp(cz,()=>f.apply(this,arguments)); }; };
  const cn=k=>String(CNAME[k]||k||'?')[0];
  wrap('applyColorPlus3',c=>'shop:'+cn(c)+'+1');
  wrap('applyColorChange3',(a,b)=>'shop:'+cn(a)+'→'+cn(b));
  wrap('applyAcc',o=>'acc装備:'+((accDef(o&&o.id)||{}).name||''));
  wrap('unapplyAcc',o=>'acc解除:'+((accDef(o&&o.id)||{}).name||''));
  wrap('syncSeal',()=>'acc:紫の封印/解除');
  wrap('resolveFusion',()=>'融合'); wrap('resolveDuplicate',()=>'複製'); wrap('resolveRehire',()=>'再雇用');
  wrap('useInspire',()=>'鼓舞'); wrap('useRevolution',()=>'大革命'); wrap('resolveSplit',()=>'分裂'); wrap('useWeaken',()=>'弱体化');
  const around=(name,pre,post)=>{ const f=window[name]; if(typeof f!=='function') return; window[name]=function(){ if(pre) pre.apply(this,arguments); const r=f.apply(this,arguments); if(post) post.apply(this,arguments); return r; }; };
  around('init',()=>{ LG.last=null; LG.exp.clear(); LG.mods=new Map(); });
  around('advanceToNextStage',()=>lgCheck('prep_out'),()=>lgCheck('battle_start'));
  around('showPrep',null,()=>lgCheck('prep_in'));
  around('finishWaveOutcome',(d)=>{ if(d) lgCheck('battle_end'); },null);
})();
