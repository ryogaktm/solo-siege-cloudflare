/* ================= RULES ================= */
const ptv=c=>val(c)*(c.moon?MONSK.moonMul:1);   // 点数に使う数字（月光で出た数字カードは2倍。置く条件・役の判定は元の数字のまま）
const val=c=>c.voided?0:c.kind==='wild'?(c.rv?c.rv.value:8):(c.kind==='monster'?((c.sub==='number'||c.sub==='combined')?c.value:0):accVal(c));
const BATTLE_GOLD_MULT=1.5;   // バトルで獲得できるお金（役のお金・戦闘後の条件ボーナス）の倍率。数字はここで調整
const YAKU_GOLD={'スカーミッシュ':8,'バタリオン':8,'ファランクス':12,'ウェッジ':20,'ロイヤルファランクス':40,'ホスト':0};   // 役を作った時に入るお金
function orderedSeqs(cs){   // 置いた順に1ずつ上がる（下がる）並びのうち、いまのカードに合うもの（♾️はどの数字にもなれる）。[[先頭の数字, 向き]…]
  const r=[]; for(const d of [1,-1]) for(let st=1;st<=10;st++){
    let ok=true; for(let i=0;i<cs.length&&ok;i++){ const v=st+d*i; if(v<1||v>10){ ok=false; break; } const c=cs[i]; if(isWildCard(c)) continue; if(val(c)!==v) ok=false; }
    if(ok) r.push([st,d]);
  } return r;
}
function evaluate(f){
  const cs=f.cards; if(cs.length<3) return null;
  let sum=0;   // ♾️が何の数字になるかは役が決まってから分かるので、合計はそのあとで出す   // 装備の数字（換装で旗に溜まった分）は普通の数字と同じ扱い：役の倍率もスーパーコンボも掛かる
  // ♾️（万能）は役を成立させる側に自由に化ける（点数は強さ8のまま）
  const reals=cs.filter(c=>!isWildCard(c));
  const rv=reals.map(val).sort((a,b)=>a-b);
  const colorSets=reals.map(cardColors);
  const same=reals.length===0 || colorSets[0].some(color=>colorSets.every(set=>set.includes(color)));
  const toak=new Set(rv).size<=1;
  let runOK = new Set(rv).size===rv.length && (rv.length===0 || (rv[rv.length-1]-rv[0])<=2);
  let orderFail=false;
  if(runOK&&hasAcc('order_ring')&&cs.length>=3&&!orderedSeqs(cs).length){ runOK=false; orderFail=true; }   // 順番のリング：置いた順に5→6→7（7→6→5）と並んでいない連番は、連番にならない
  let name,mult,tier;
  if(runOK&&same){name='ウェッジ';mult=5;tier='wedge';} else if(toak&&same){name='ロイヤルファランクス';mult=10;tier='wedge';} else if(toak){name='ファランクス';mult=3.5;tier='phalanx';}
  else if(same){name='バタリオン';mult=2.5;tier='battalion';} else if(runOK){name='スカーミッシュ';mult=3;tier='skirmish';} else {name='ホスト';mult=1;tier='host';}
  if(cs.some(c=>c.voided)){ name='ホスト'; mult=1; tier='host'; }   // ワームホール
  try{ wildResolve({cards:cs,result:{name}},wildPrevNum(f),wildOpenFirsts(f)); }catch(e){}   // ♾️は役を成立させる数字になる（その数字で点数も数える）
  sum=cs.reduce((s,c)=>s+(c.enemyPlaced?0:ptv(c)),0)+(f.eqBonus||0);
  { const rk={'ウェッジ':'wedge','ロイヤルファランクス':'royal','ファランクス':'phalanx','スカーミッシュ':'skirmish','バタリオン':'battalion'}[name]; if(rk && hasAcc('role_'+rk)) mult*=(1+(rk==='wedge'?1:0.5)*accX());   // 同色連番のブレスレットだけ2倍、ほかは1.5倍
     if(rk && hasAcc('yaku_only')) mult*=(1+0.5*accX()); }   // 役のみの指輪：役のある旗は1.5倍
  if(hasAcc('order_ring')&&runOK&&(name==='ウェッジ'||name==='スカーミッシュ')) mult*=(1+0.5*accX());   // 順番のリング：順番どおりに並べて連番が成り立った旗は1.5倍
  let accM=1; const accNote=[];   // 旗の作り方で強くなるアクセサリー（役の倍率とは別に、旗の攻撃力にかかる。役なし判定は変わらない）
  if(accEq.length){
    const k=accX();
    const dup=(()=>{ for(let i=0;i<reals.length;i++) for(let j=i+1;j<reals.length;j++){ if(val(reals[i])===val(reals[j])||colorSets[i].some(c=>colorSets[j].includes(c))) return true; } return false; })();
    if(name==='ホスト'&&hasAcc('almost_ring')&&dup){ accM*=1+ACC_NEW.almost*k; accNote.push('💍あと一歩の指輪'); }
    if(hasAcc('big_bracelet')&&sum>=ACC_NEW.bigSum){ accM*=1+ACC_NEW.bigInc*k; accNote.push('💪大きい数字の腕輪'); }
    if(hasAcc('small_bracelet')&&sum<=ACC_NEW.smallSum){ accM*=1+ACC_NEW.smallInc*k; accNote.push('🐜小さい数字の腕輪'); }
    if(hasAcc('rainbow_brooch')&&reals.length===3&&colorSets.every((a,i)=>colorSets.every((b,j)=>i===j||!a.some(c=>b.includes(c))))){ accM*=1+ACC_NEW.rainbow*k; accNote.push('🌈虹のブローチ'); }
  }
  return {name,mult,tier,base:Math.round(sum*mult*accM),sum,accM,accNote,orderFail};
}
function resultTier(result){
  if(!result) return 'host';
  if(result.isMonster) return 'monster';
  return result.tier||'host';
}
function tierClass(tier){ return tier||'host'; }
function tierColorByTier(tier){
  return {wedge:'#e2c06a',phalanx:'#f0ead2',battalion:'#8ff0c4',skirmish:'#9fd0ff',host:'#cfcfcf',monster:'#e06aa8'}[tier]||'#cfcfcf';
}

function isLocked(f){ return f.lockedUntil>turnCounter; }
function isAlexanderCard(c){ return c.type==='alexander' || c.short==='青♾️' || c.label==='青♾️'; }
function isDariusCard(c){ return c.type==='darius' || c.short==='赤♾️' || c.label==='赤♾️'; }
function isWildCard(c){ return c.kind==='wild' || isAlexanderCard(c) || isDariusCard(c); }
function cardColors(c){ return c.voided ? ['void'+c.uid] : (c.mixed ? [c.color, c.altColor] : [c.color]); }
function colorsMatch(c1, c2){ return cardColors(c1).some(x=>cardColors(c2).includes(x)); }
function pastelize(hex, whiteMix){
  const r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
  const nr=Math.round(r+(255-r)*whiteMix), ng=Math.round(g+(255-g)*whiteMix), nb=Math.round(b+(255-b)*whiteMix);
  return `rgb(${nr},${ng},${nb})`;
}
const MIXED_SHAPE='<circle cx="50" cy="50" r="34"/>';
function sanitizeCard(c){
  if(c.kind==='tactics' && c.type==='wipe' && !c.curse){ c.type='holy'; c.name='聖水'; c.short='聖水'; c.desc=TACTICS.find(t=>t.type==='holy').desc; }
  if(c.kind==='tactics' && !c.name){
    let ref = TACTICS.find(t=>t.type===c.type);
    if(!ref) ref = TACTICS.find(t=>t.type==='alexander');
    c.type=ref.type; c.name=ref.name; c.short=ref.short; c.desc=ref.desc;
  }
  if(c.kind==='wild' && !c.label){
    c.label='青♾️';
  }
  return c;
}
function sanitizeHandAndDeck(){
  hand.forEach(sanitizeCard);
  activeDeck.forEach(sanitizeCard);
  flags.forEach(f=>{
    f.cards = f.cards.filter(c=>c!=null);
    f.cards.forEach(sanitizeCard);
  });
}
function wildColor(c){
  const isDarius = isDariusCard(c);
  return isDarius ? '#e05a4a' : '#5aa8e0';
}
function monOK(card,f){   // 普通に置く時と同じ判断：カラフルフィールドは違う色でも置ける（スーパーコンボが減るだけ）。数字の条件つきの旗は、数字だけ満たせば置ける
  const m=flagMonster(f); if(!m) return true;
  if(card.kind==='troop'&&m.sub==='cfield') return true;
  if(card.kind==='troop'&&m.sub==='combined'&&((m.pf?11-val(card):val(card))>=m.value)) return true;
  return satisfiesMonster(card,f);
}
function satisfiesMonster(card, f){
  const m=flagMonster(f); if(!m) return true;
  if(isWildCard(card)) return true;
  const vv=(m.pf&&card.kind==='troop')?11-val(card):val(card);   // パニックフィールドが乗っている旗は、逆転後の数字で判定する
  if(m.sub==='combined') return vv>=m.value && card.color===m.color;
  if(m.sub==='number') return vv>=m.value;
  if(m.sub==='mark'||m.sub==='cfield') return card.color===m.color;
  return true;
}
function yakuFits(card, f){   // 役のみの指輪：置いたあとに役が成り立つ（または、あと1枚で成り立つ余地がある）カードだけ置ける
  if(isWildCard(card)) return true;
  { const pm=flagMonster(f); if(pm&&(pm.sub==='pfield'||pm.pf)&&card.kind==='troop') card=Object.assign({},card,{value:11-card.value}); }   // パニックフィールドの旗は、逆転後の数字で役を判定する
  if(card.kind==='troop'){ try{ const pv=placeValueFx(card).v; if(pv!==card.value) card=Object.assign({},card,{value:pv}); }catch(e){} }   // マイナスレインなど、置いた時に変わる数字で役を判定する
  const cur=f.cards.filter(c=>c&&c.kind!=='monster');
  if(cur.length===0) return true;
  const ok=cs=>{ const r=evaluate({cards:cs,eqBonus:0}); return !!r && r.name!=='ホスト'; };
  if(cur.length>=2) return ok([cur[0],cur[1],card]);
  for(const col of COLORS) for(let v=1;v<=10;v++) if(ok([cur[0],card,{kind:'troop',color:col,value:v}])) return true;
  return false;
}
function fitsFormation(card, f){
  if(!card) return false;
  if(hasAcc('yaku_only')) return yakuFits(card,f);
  return true; // 役が無くても自由に置ける
}
function cardSatisfiesEquipment(card, eq){
  if(eq.sub==='combined') return card.value>=eq.value && card.color===eq.color;
  if(eq.sub==='number') return card.value>=eq.value;
  if(eq.sub==='mark') return card.color===eq.color;
  return true;
}
function equipmentReachable(eq, f){
  if(f.cards.length===0) return true;
  for(const color of COLORS){
    for(let v=1; v<=10; v++){
      const hyp={kind:'troop', color, value:v};
      if(fitsFormation(hyp, f) && cardSatisfiesEquipment(hyp, eq)) return true;
    }
  }
  return false;
}
// ★ゲームの鉄則：カードの置ける・置けないは、「最終的にどの旗に、どんな数字・マークで置かれるか」で決める。
//   ・ワームホールの旗：置いたカードは消える（旗に残らない）ので、役のみの指輪・装備・カラフル・パニックなど、中身の制限は全部なし
//   ・矢印パネルの旗：置いたカードは滑って別の旗に置かれるので、その旗の制限だけで判断する（矢印の旗自身の制限は見ない）
function placeableKind(card){ return card.kind==='troop'||isAlexanderCard(card)||isDariusCard(card)||(card.kind==='monster'&&card.sub!=='necro'); }
function targetsFor(card){
  const base=targetsBase(card);
  if(isCurse(card)||!placeableKind(card)) return base;
  const out=new Set(base);
  flags.forEach((f,i)=>{
    if(f.closed||isLocked(f)) return;
    if(haunt[i]>0){ out.add(i); return; }   // 消えるので、制限なし
    if(arrowOn(f)){ const p=arrowPath(card,i); if(p.length>1) out.add(i); }   // 滑って別の旗に置かれる：置き先で判断済み
  });
  return [...out].sort((a,b)=>a-b);
}
function targetsBase(card){   // 置かれた旗そのものの制限だけで判断（ワームホール・矢印の特例は targetsFor が見る）
  const out=[];
  flags.forEach((f,i)=>{
    if(isCurse(card) && haunt[i]>0 && !f.closed){ out.push(i); return; }   // ワームホールの旗：呪いカードも置ける（一緒に消える）
    if(card.type==='promote'){ if(f.cards.some(c=>promotable(c))) out.push(i); return; }
    if(isDropTactic(card)){   // 軍師カード：旗にドラッグして発動できる（装備のある旗・完成した旗でもOK）
      if(card.type==='guidance'){ if(guidanceTargets(0).includes(i)) out.push(i); return; }
      if(tacticUsable(card)) out.push(i); return;
    }   // 昇格：数字カード（数字のある装備も）がある旗ならどこでも（完成した旗・装備のある旗もOK）
    if(card.type==='wipe'){
      if(f.cards.length>0||isLocked(f)) out.push(i);   // 敵に封鎖された旗にも使える（封鎖も解ける）
      return;
    }
    if(card.type==='curse_bomb'){ if(!f.closed&&!isLocked(f)&&!f.bomb) out.push(i); return; }
    if(card.kind==='monster' && card.sub==='mark'){   // 色の装備：役が固まった旗の上にも置ける（最後に置いたカードのマークが変わり、役が変わる）
      if(isLocked(f)) return;
      const mon0=flagMonster(f);
      if(mon0&&mon0.sub==='cfield'&&!f.closed){ out.push(i); return; }   // カラフルフィールドの旗には、色の装備でそのフィールドの色を変えられる
      if(f.cards.some(c=>c.kind==='troop') && (!mon0 || mon0.sub==='number' || mon0.sub==='pfield' || mon0.color===card.color)) out.push(i);   // パニックフィールドの旗でも、奥のカードのマークを変えられる
      return;
    }
    if(f.closed||isLocked(f)) return;
    const mon=flagMonster(f);
    if(card.kind==='troop'||isAlexanderCard(card)){
      if(mon){ if((mon.sub==='cfield'&&card.kind==='troop') || (mon.sub==='combined'&&card.kind==='troop'&&((mon.pf?11-val(card):val(card))>=mon.value)) || (satisfiesMonster(card,f) && fitsFormation(card,f))) out.push(i); }   // 色の条件だけなら、違う色でも置ける（スーパーコンボが減る）
      else if(f.cards.length<3 && fitsFormation(card,f)) out.push(i);
    }
    else if(isDariusCard(card)){
      if(mon){ if(satisfiesMonster(card,f) && fitsFormation(card,f)) out.push(i); }
      else if(f.cards.length===2 && fitsFormation(card,f)) out.push(i);
    }
    else if(card.kind==='monster' && card.sub==='mark'){
      // 数字カードが置いてあれば使える。力の装備（武器）が乗っていても染められる。色指定の装備がある旗には、同じ色の装備だけ
      if((f.cards.some(c=>c.kind==='troop') && (!mon || mon.sub==='number' || mon.color===card.color)) || (mon&&mon.sub==='cfield'&&mon.color===card.color)) out.push(i);   // 同じ色の敵のカラフルフィールド（妨害）は、同じ色のマーク装備で相殺できる
    }
    else if(card.kind==='monster' && (card.sub==='cfield'||card.sub==='pfield')){
      if(!mon && f.cards.length<3) out.push(i);
    }
    else if(card.kind==='monster' && card.sub!=='necro'){
      if(mon && mon.sub==='cfield' && card.sub==='number' && card.value>0){ out.push(i); }   // カラフルフィールドの上に力の装備を重ねると、「その色で、その数字以上」の条件になる
      else if(mon && (mon.sub==='cfield'||mon.sub==='pfield')){ /* 敵のフィールドカードの旗には、それ以外の装備は重ねられない */ }
      else if(mon){
        if(card.sub==='number'){
          const existingNum = (mon.sub==='number'||mon.sub==='combined') ? mon.value : -Infinity;
          if(card.value<0||card.value>=existingNum) out.push(i);   // マイナスの装備はどの装備にも重ねられる（相殺）
        } else if(card.sub==='mark'){
          if(mon.sub==='number') out.push(i);
        }
      } else if(f.cards.length<3 && equipmentReachable(card, f)){
        out.push(i);
      }
    }
  });
  return out;
}
function isDropTactic(c){ return !!c&&c.kind==='tactics'&&!isCurse(c)&&!isAlexanderCard(c)&&!isDariusCard(c)&&c.type!=='promote'&&c.type!=='curse_bomb'&&c.type!=='wipe'; }
function tacticUsable(c){   // 軍師カードを今使えるか（旗へのドラッグの可否に使う）
  if(isGlobalEffect(c)) return true;
  if(c.type==='duplicate') return hand.length>=2;
  if(c.type==='split'||c.type==='redye') return hand.some(x=>x.kind==='troop');
  if(c.type==='fusion') return hand.filter(x=>x.kind==='troop').length>=2;
  if(c.type==='holy') return holyAny(c.uid);
  if(c.type==='guidance') return guidanceTargets(0).length>0;
  return true;
}
function canPlayAnything(){
  return hand.some(c=>targetsFor(c).length>0||isGlobalEffect(c)||(c.type==='guidance'&&guidanceTargets(0).length>0)||(c.type==='duplicate'&&hand.length>=2)||c.type==='holy'||((c.type==='split'||c.type==='redye')&&hand.some(x=>x.kind==='troop'))||(c.type==='fusion'&&hand.filter(x=>x.kind==='troop').length>=2)||isCurse(c));
}

/* ================= AUTO REFILL ================= */
function autoRefill(n){
  const results=[];
  for(let i=0;i<n;i++){
    if(hand.length>=currentHandMax()) break;
    const card=drawFromPools();
    if(!card) break;
    hand.push(card);
    const fromEl = document.getElementById('deckPileBtn');
    results.push({uid:card.uid, fromRect: fromEl?fromEl.getBoundingClientRect():null});
  }
  return results;
}

/* ================= ACTIONS ================= */
let prevSnap=null, conscriptPend=false;
function atkPend(){ return !!prevSnap&&flags.length>0&&(conscriptPend||flags.every(f=>f.closed)); }   // 一斉攻撃が「今のターンの敵の行動より前」に起きる状態（全部の旗が完成、または突撃）。表示や攻撃力は、敵が動く前の値を使う
let parryFlag=null;   // パリイのきっかけになった旗（そのマークの色のスーパーコンボを増やす）
let parryNow=false;   // パリイ：このターンに置いたカードで役が揃った。同じタイミングで来た敵の妨害わざをはじき返す
function willYaku(f){ try{ if(!f||f.closed||f.negated||f.cards.length<3||flagMonster(f)) return false; const r=evaluate(f); return !!(r&&r.mult>1); }catch(e){ return false; } }
function parryFire(type){   // パリイ：妨害わざを打ち消す（旗を狙う妨害は、その予定も使い切る）
  try{ if(FLAG_EVS.includes(type)) takeAutoPlan(type); }catch(e){}
  const inf=EVENT_INFO[type]||{}, nm=(inf.label||DIS_NAME[type]||type).replace(/（.*$/,'').replace(/\(.*$/,'');
  try{ accStat.parry=(accStat.parry||0)+1; }catch(e){}
  try{ dlog('parry',{event:type}); }catch(e){}
  try{ bigFx('⚔','パリイ！',`役が揃った瞬間、${inf.icon||''}${nm}をはじき返した`); }catch(e){}
  hint(`⚔ パリイ！ 役が揃ったのと同じタイミングで来た敵の${inf.icon||''}${nm}を打ち消した！`,true); playSfx('combo');
  try{   // パリイ成功：その旗の色のスーパーコンボ+1（パリイの籠手を装備していれば+3）
    const col=parryFlag&&flagSymbolColor(parryFlag); if(col){ const n=(hasAcc('parry_gauntlet')?ACC_NEW.parryGauntlet:1)*(hasAcc('parry_gauntlet')?accX():1);
      carryMap[col]=(carryMap[col]||0)+n; setTimeout(()=>{ hint(`⚔ パリイ成功！ ${CNAME[col].replace('旗','')}のスーパーコンボ+${n}`,true); },700); }
  }catch(e){}
}
const waveTurns=()=>Math.max(0,turnCounter-((typeof accStat!=='undefined'&&accStat&&accStat.turn0)||0));   // このwaveで自分が使ったターン数（画面の「ターンN/12」と同じ数え方。早撃ちのブーツ・じっくりのサンダルはこれで判定）
function advanceTurn(usedCard){
  if(usedCard&&hasAcc('time_scarf')){ const t=scarfTier((Date.now()-scarfAt)/1000); scarfWorst=Math.max(scarfWorst,t); scarfN++; }   // 時のスカーフ：カードを置くまでの秒数を記録
  scarfAt=Date.now();
  if(usedCard&&!usedCard.curse&&!isCurse(usedCard)&&!(mimicFree)){ if(usedCard.kind==='tactics') lastAct={type:'tactic',t:usedCard.type}; else if(usedCard.kind==='troop'||(usedCard.kind==='monster'&&!usedCard.enemyCard)||usedCard.kind==='wild') lastAct={type:'card',card:{...usedCard}}; }
  if(usedCard&&usedCard.kind==='tactics'&&!isCurse(usedCard)) { accStat.tac=(accStat.tac||0)+1; accStat.tacBy=accStat.tacBy||{}; accStat.tacBy[usedCard.type]=(accStat.tacBy[usedCard.type]||0)+1; checkGoalAnnounce(false); }
  if(usedCard&&usedCard.kind==='monster'&&!usedCard.enemyCard&&usedCard.sub==='number'){ const v=+usedCard.value||0; if(v>=5) accStat.eq5=(accStat.eq5||0)+1; if(v>=8) accStat.eq8=(accStat.eq8||0)+1; checkGoalAnnounce(false); }   // 取得条件：数字の装備カードを使った数
  prevSnap={t:enemyTurn,pp:poisonPenalty,wt:waveTurns()};
  if(CHARACTER&&CHARACTER.monSkill&&CHARACTER.monSkill.kind==='bash') { bashRateNow=Math.max(DIS_PARAM.bashRateMin,bashRateNow-DIS_PARAM.bashTurnDown); bashRateHist.push(bashRateNow); if(bashRateHist.length>30) bashRateHist.shift(); }   // 斧：1ターン進むごとに命中率が下がる
  const bt=bulletLeft>0;   // バレットタイム中は時間が止まる：ターンも、敵も、毒・封鎖・ボムの時間も進まない
  if(bt){ bulletLeft--; if(enemyFreeze>0) enemyFreeze--; }
  else { turnCounter++; if(buzzTurns>0) buzzTurns--; if(!gameEnded&&playerHp>0&&turnCounter<=(dis.venomUntil||0)&&(dis.venomUntil||0)>0&&!nullOn()){ const vd=buzzGate(DIS_PARAM.venomDmg); if(vd>0) hurtPlayer(vd,`☠ 毒で${vd}ダメージ！（あと${dis.venomUntil-turnCounter}ターン）`); } }
  if(!bt&&farmerHealAt&&turnCounter>=farmerHealAt&&playerHp>0){ farmerHealAt=0; healPlayer(MONSK.farmerHeal); hint(`🌾 収穫祭！ 体力が${MONSK.farmerHeal}回復した！`,true); playSfx('combo'); }
  if(!bt) flags.forEach(f=>{ if(f.lockedUntil && f.lockedUntil<=turnCounter) f.lockedUntil=0; });
  let stepped=!bt && (!hasAcc('glass') || turnCounter%2===0);   // 背水のピアス：敵は2ターンに1回しか動かない
  if(!bt && enemyFreeze>0){ enemyFreeze--; stepped=false; }   // 反射の手鏡：封鎖を返された敵は動けない
  if(!bt && stoneLeft>0){ stoneLeft--; stepped=false; }   // メデューサ：石化（ターンは進むが、敵の攻撃力の上昇と妨害は止まる）
  if(!bt && possessOrig && turnCounter>=possessUntil) possessRevert();   // 憑依の時間切れ
  if(!bt&&CHARACTER&&monIs('アリ')&&playerHp>0) { const g=Math.max(1,Math.round(playerHpMax/100)); hpBonus+=g; recalcHpMax(); }   /* アリ：毎ターン最大体力が1%ふえる（現在の体力も同じだけ）。最大体力のボーナスに積むので、栄養ドリンクやアクセサリーで再計算しても消えない */
  if(CHARACTER&&monIs('毒キノコ')){   // 毒の胞子：数字カードを置くと今のダメージを与えて2倍に。それ以外の行動だと、次のダメージが半分になる（最小1）
    if(usedCard&&usedCard.kind==='troop'){
      const md=mushDmg; mushDmg=Math.min(mushDmg*2,1e15);
      if(enemyPoisonPer<=0&&bossHp>0){ bossHp=Math.max(0,bossHp-md); animateBossHp(bossHp,350); if(bossHp<=0) mushKill=true; hint(`🍄 毒の胞子！ 敵のHPが${fmtCompact(md)}減った（次は${fmtCompact(mushDmg)}）`,false); }
    } else { mushDmg=Math.max(1,Math.floor(mushDmg/2)); }
  }
  if(!bt && enemyPoisonPer>0 && bossHp>1){ bossHp=Math.max(1,bossHp-enemyPoisonPer); animateBossHp(bossHp,350); }   // 反射の手鏡：毒を返された敵は毎ターン弱る（攻撃で倒す）
  if(!bt) tickBombs();
  let ev=null;
  if(stepped){
    for(let k=0;k<accX();k++){   // 倍の腕輪：敵のターンも2倍の速さで進む
      enemyTurn++; try{ eaterExpire(); }catch(e){}
      if(poisonPer>0) poisonPenalty+=poisonPer;
      const e1=enemySched[enemyTurn];
      if(e1){ if(parryNow&&isDisEv(e1)){ parryFire(e1); ev=(ev?ev+'+':'')+'parry:'+e1; } else { applyEnemyEvent(e1); ev=ev?ev+'+'+e1:e1; } }
    }
  }
  if(stepped&&!gameEnded){ try{ bigCountdown(); }catch(e){} }
  if(stepped&&!gameEnded){ const lead=hasAcc('foresight')?ACC_NEW.foresight:1, nt=enemyTurn+lead, ne=enemySched[nt]; if(ne&&isDisEv(ne)&&!BIG_EVS.includes(ne)&&warnedDisTurn!==nt){ warnedDisTurn=nt; try{ const inf=EVENT_INFO[ne]||{}; const pn=PRE_NOTE[ne]?'　'+PRE_NOTE[ne]:''; hint(`⚠ ${lead>1?lead+'ターン後':'次のターン'}、妨害が来る：${inf.icon||''}${inf.label||ne}${pn}`,true); const bn=document.getElementById('evBanner'); if(bn){ bn.classList.add('dis'); bn.textContent=`⚠ ${lead>1?lead+'ターン後':'次のターン'} ${inf.icon||''}${inf.label||''}${pn}`; bn.classList.remove('show'); void bn.offsetWidth; bn.classList.add('show'); } playSfx('warn'); }catch(e){} } }   // 妨害が来る1ターン前に、予測を見ていなくても気づけるよう知らせる
  dlog('turn',{used:dbgCardStr(usedCard)+(usedCard&&usedCard.kind?'':''), onFlag:lastFi, event:ev||null, enemyAtkNow:currentEnemyAtk()});
  lastFi=-1;
}

/* ================= TIME PRESSURE ================= */
function flagSymbolColor(f){
  // ♾️（万能）は、直前に置かれたカードの色として扱う（2枚目の色）。先に何も無い時だけ♾️自身の色。
  const res=[]; let last=null;
  f.cards.forEach((c,i)=>{
    if(c.kind==='troop'){ res[i]=c.color; last=c.color; }
    else if(isWildCard(c)){
      const prev=res.filter(Boolean);
      res[i]=prev.length>0 ? prev[prev.length-1] : (isDariusCard(c)?'red':'blue');
      last=res[i];
    }
  });
  return last;
}
const yakuGold=yn=>Math.round((YAKU_GOLD[yn]||0)*BATTLE_GOLD_MULT*(hasAcc('abacus')?1+ACC_NEW.abacusInc*accX():1));
const flagSig=f=>f.cards.map(c=>(c.kind||'')+(c.color||'')+(c.altColor||'')+(c.value||0)+(c.voided?'v':'')).join('|');
const TRICK_MUL=1.5;   // 妙手：手札から出す以外（誘導・昇格・防具・敵の妨害など）で役が決まった旗の攻撃力の倍率
function trickFx(fi,name){ setTimeout(()=>{ let wait=0; try{ if(document.querySelector('.big-fx,.ren-fx')) wait=2000; }catch(e){}   // 連撃・パリイの大きな文字が出ている時は、そのあとに出す
  setTimeout(()=>{ try{ if(!gameEnded) bigFx('✨','妙手！',`旗${fi+1}：手札から出さずに「${name}」が決まった（攻撃力${TRICK_MUL}倍）`); }catch(e){} },wait); },500); try{ dlog('trick',{flag:fi+1,role:name,base:flags[fi].result.base}); }catch(e){} }
let refreshingFlags=false;
function refreshClosedFlags(byOwnSkill){   // byOwnSkill：自分の特殊技で手札のカードを旗に出した時（妙手の対象外）
    // どのカード効果でも、完成した旗の中身が変わったら、役と点を計算し直す（役が上がれば役ボーナスのゴールドも出る）
  if(refreshingFlags) return; refreshingFlags=true;
  try{ flags.forEach((f,fi)=>{
    if(!f.closed||!f.result) return;
    const sig=flagSig(f);
    if(f.sig===undefined){ f.sig=sig; f.rawBase=evaluate(f).base; return; }   // 古いセーブ：いまの中身を基準にする
    if(sig===f.sig) return;
    const old=f.result, nr=evaluate(f); let k=(f.rawBase>0&&old.base>0)?old.base/f.rawBase:1; f.rawBase=nr.base;
    const yakuNow=!f.negated&&nr.mult>1; let trickNew=false;
    if(f.trick&&!yakuNow){ k/=TRICK_MUL; f.trick=false; }   // 役が崩れたら、妙手の倍率もなくなる
    else if(!f.trick&&yakuNow&&!byOwnSkill&&nr.name!==old.name&&nr.mult>(old.mult||1)){ k*=TRICK_MUL; f.trick=trickNew=true; }   // 完成した旗の中身が変わって、役が決まった（上がった）
    if(f.negated){ nr.base=-Math.abs(nr.base||nr.sum||0); nr.mult=1; } else nr.base=Math.round(nr.base*k);
    const diff=nr.base-old.base; f.result=nr; f.sig=sig; f.baseCombo=nr.mult>1; if(f.baseCombo) f.comboMult=nr.mult; else delete f.comboMult;
    f.sheetSum=nr.sum; f.symbolColor=flagSymbolColor(f); if(diff) addScore(diff);
    const yg=yakuGold(nr.name), more=Math.max(0,yg-(f.yakuPaid||0));
    if(more>0){ gold+=more; f.yakuPaid=yg; }
    if(old.name!==nr.name){ try{ const RR=accStat.roles; if(f.roleCounted&&old.name&&RR[old.name]>0) RR[old.name]--; if(nr.name){ RR[nr.name]=(RR[nr.name]||0)+1; f.roleCounted=true; } else f.roleCounted=false; }catch(e){} }   // 役が変わったら、獲得条件の「役の回数」も変える
    if(old.name!==nr.name||diff) hint(`✨ 旗${fi+1}：${old.name||'役なし'}→${nr.name||'役なし'}（${diff>=0?'+':''}${diff}）${more>0?` 役ボーナス +${more}G`:''}`,true);
    if(trickNew) trickFx(fi,nr.name);
    dlog('flag_reeval',{flag:fi+1,from:old.name,to:nr.name,diff,gold:more});
  }); }catch(e){} finally{ refreshingFlags=false; }
}
/* 連撃：役を完成させた順に旗へ 1・2・3・4 と番号が付く。n番目の旗の最後の数字と、n+1番目の旗の最初の数字が同数か連番なら、n+1番目の旗の攻撃力が上がる。つながった順に×1.5・×3・×4.5…と増えていく。
   1番目からつながっているところまでが連撃で、途切れたらそこで止まる（1番目と4番目のように、番号が離れた旗どうしは関係ない）。
   つながるカードを旗の最初に置いた瞬間に予告の演出が出る。その旗の役が揃わなければ不発。
   インフィニティ：旗の最初に出したら成立しない／最後に出したら、その前のカードの数字として数える／全部インフィニティなら数字なし */
const REN_STEP=0.5;   // 連撃の倍率：つながった順に ×1.5・×2・×2.5…（0.5ずつ増える）
const renMulAt=k=>Math.round((1+REN_STEP*k)*100)/100;
const renIsWild=c=>{ try{ return c.kind==='wild'||isWildCard(c); }catch(e){ return false; } };
function renNumOf(c){ if(!c||c.voided||c.kind!=='troop') return null; const v=+c.value; return isNaN(v)?null:v; }
/* ♾️は、旗の役が決まった時点で、その役を成立させる数字とマークに化ける（c.rv に入れて表示と連撃に使う。点数は8のまま）。旗が空になる・戦いが終わると元のカードに戻る */
function wildResolve(f,prevNum,nextFirst){
  const wi=[], reals=[];
  f.cards.forEach((c,i)=>{ if(c&&isWildCard(c)) wi.push(i); else if(c&&c.kind==='troop'&&!c.voided) reals.push(c); });
  if(!wi.length) return;
  const name=f.result&&f.result.name, vals=reals.map(c=>+c.value);
  const perms=a=>a.length<=1?[a]:a.flatMap((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(r=>[x].concat(r)));
  let opts=[wi.map(()=>8)];   // ♾️が取れる数字の候補（役が成り立つ範囲で）
  if(name==='ウェッジ'||name==='スカーミッシュ'){   // 連番：3つ続く並びが複数あるときは、全部候補にする
    opts=[]; for(let st=1;st<=8;st++){ const set=[st,st+1,st+2]; if(vals.every(v=>set.includes(v))){ const rest=set.filter(v=>!vals.includes(v)); perms(rest.slice(0,wi.length)).forEach(pm=>opts.push(wi.map((_,k)=>pm[k]!=null?pm[k]:set[2]))); } }
    if(hasAcc('order_ring')){ opts=orderedSeqs(f.cards).map(([st,d])=>wi.map(i=>st+d*i)); }   // 順番のリング：置いた順に並ぶ数字だけ
    if(!opts.length) opts=[wi.map(()=>8)];
  } else if(name==='ロイヤルファランクス'||name==='ファランクス'){ if(vals.length) opts=[wi.map(()=>vals[0])]; }
  else { const ex=new Set(); [prevNum].concat(nextFirst||[]).forEach(n=>{ if(n!=null) [n-1,n,n+1].forEach(t=>{ if(t>=1&&t<=10) ex.add(t); }); }); ex.forEach(t=>opts.push(wi.map(()=>t))); }   // 数字が決まらない役は、つながる数字にもなれる
  const numAt=(arr,i)=>{ const c=f.cards[i], k=wi.indexOf(i); return k>=0?arr[k]:(c&&c.kind==='troop'&&!c.voided?+c.value:null); };
  let best=null, bs=-1, bsum=-1;
  opts.forEach(arr=>{
    const fi=numAt(arr,0), la=numAt(arr,f.cards.length-1);
    const sc=(prevNum!=null&&fi!=null&&Math.abs(prevNum-fi)<=1?2:0)+(la!=null&&(nextFirst||[]).some(n=>Math.abs(la-n)<=1)?1:0), sm=arr.reduce((x,y)=>x+y,0);
    if(sc>bs||(sc===bs&&sm>bsum)){ best=arr; bs=sc; bsum=sm; }   // つながる方を優先、どちらも同じなら数字の大きい方
  });
  let col=null;
  if(name==='ウェッジ'||name==='ロイヤルファランクス'||name==='バタリオン'){ const sets=reals.map(cardColors); if(sets.length){ const cm=sets[0].filter(x=>sets.every(st=>st.includes(x))); col=cm[0]||null; } }
  if(!col) col=reals.length?reals[0].color:null;
  wi.forEach((i,k)=>{ const c=f.cards[i]; c.rv={value:best[k],color:col||(isDariusCard(c)?'red':'blue')}; });
}
function wildPrevNum(f){   // この旗の前に完成した旗の最後の数字（いちばん前の旗は、前のwaveからの持ち越し）
  const order=flags.filter(g=>g.closed&&g.result&&g.closeSeq!=null).sort((x,y)=>x.closeSeq-y.closeSeq), i=order.indexOf(f);
  const pv=i>0?order[i-1]:(i<0&&order.length?order[order.length-1]:null);
  if(pv){ const lc=pv.cards[pv.cards.length-1]; return lc?renNumOf2(lc):null; }
  return renCarry?renCarry.num:null;
}
function wildOpenFirsts(f){ const r=[]; flags.forEach(g=>{ if(g!==f&&!g.closed&&g.cards[0]){ const n=renNumOf2(g.cards[0]); if(n!=null&&!isWildCard(g.cards[0])) r.push(n); } }); return r; }   // まだ開いている旗の最初のカードの数字（♾️が最後に来る旗は、これとつながる数字を優先する）
function wildSync(){   // 旗が空・未完成なら元の♾️に戻す。完成した旗で数字が決まっていない♾️があれば決める（決まった数字は、あとで変わらない）
  try{
    flags.forEach(f=>{ if(!(f.closed&&f.result&&!f.result.isMonster)) f.cards.forEach(c=>{ if(c&&c.rv) delete c.rv; }); else if(f.cards.some(c=>c&&isWildCard(c)&&!c.rv)) wildResolve(f,wildPrevNum(f),wildOpenFirsts(f)); });
  }catch(e){}
}
function renFirstNum(f){ return renNumOf2(f.cards[0]); }
function renLastNum(f){ return renNumOf2(f.cards[f.cards.length-1]); }
function renNumOf2(c){ return renIsWild(c)?(c.rv?c.rv.value:8):renNumOf(c); }   // ♾️は画面に出ている点数の8として数える
function renLink(a,b){ const x=renLastNum(a), y=renFirstNum(b); return x!=null&&y!=null&&Math.abs(x-y)<=1; }
function renRuns(){ wildSync();   // 完成順に見て、前の旗（最初の旗は、前のwaveから持ち越した数字）とつながれば連撃が続く（×1.5・×2…）。つながらなければ、その旗から数え直す
  const order=flags.filter(f=>f.closed&&f.result&&f.closeSeq!=null).sort((a,b)=>a.closeSeq-b.closeSeq), st=new Map(), mul=new Map(); let run=renCarry?renCarry.run:0, maxRun=run;
  order.forEach((f,i)=>{
    let linked=null;
    if(i>0) linked=renLink(order[i-1],f); else if(renCarry){ const b=renFirstNum(f); linked=b!=null&&Math.abs(renCarry.num-b)<=1; }
    if(linked===null){ run=1; st.set(f,'start'); }
    else if(linked){ run++; st.set(f,'ok'); mul.set(f,renMulAt(run-1)); }
    else { run=1; st.set(f,'fail'); }
    if(run>maxRun) maxRun=run;
  });
  return {order,st,mul,run,maxRun};
}
function renBaseNum(){ const o=renRuns().order; if(o.length) return renLastNum(o[o.length-1]); return renCarry?renCarry.num:null; }   // 次の旗につなげる相手の数字
function renCarryTake(){ const r=renRuns(); if(!r.order.length) return; const n=renLastNum(r.order[r.order.length-1]); renCarry=n!=null?{num:n,run:r.run}:null; }   // waveが変わる直前：最後に完成した旗の最後の数字を持ち越す
function renWanted(){
  const r=renRuns(), want=new Map();
  r.mul.forEach((m,f)=>{ if(!f.negated&&f.result.base>0) want.set(f,m); });   // 倍率がかかるのは、つながった側（後から完成した旗）
  return want;
}
function renTail(){ const o=renRuns().order; return o.length?o[o.length-1]:null; }   // いちばん最後に完成した旗＝次につなげる相手
function renPreSync(){   // つながるカードを置いた瞬間の予告（役が揃わなければ不発）
  const base=renBaseNum();
  flags.forEach((f,fi)=>{
    if(f.closed){ return; }
    let ok=false;
    if(base!=null&&f.cards.length>=1){ const b=renFirstNum(f); ok=b!=null&&Math.abs(base-b)<=1; }
    if(ok&&!f.renPre){ f.renPre=true; try{ renChanceFx(2,'連撃チャンス！！',`旗${fi+1}：この旗の役が揃うと攻撃力×${renMulAt(renChainLen())}`); }catch(e){} try{ dlog('ren_pre',{flag:fi+1}); }catch(e){} }
    else if(!ok&&f.renPre){ f.renPre=false; if(!f.closed&&f.cards.length){ try{ hint(`💨 旗${fi+1}の連撃チャンスが消えた`,true); }catch(e){} } }
  });
}
/* スーパーコンボが増えたとき：その旗がコンボの色に光り、光の球が旗からスーパーコンボの数字へ飛んで、着いたら数字が増える */
let carryPrev=null, carryHold={};
function carryBadgeHtml(cn){ const ks=Object.keys(cn); return ks.map(c=>`<span class="cb-i" data-sc="${c}">${miniIcon(EMBLEM[c],CFILL[c])}×${carryHold[c]!=null?carryHold[c]:cn[c]}</span>`).concat(hostCarry>0?[`🔗×${hostCarry}`]:[]).join(' '); }
function carryBadgeUpdate(){
  const cb=document.getElementById('carryBadge'); if(!cb) return;
  const cn=CHARACTER.combo?carryNext():carryMap, ks=Object.keys(cn);
  const prev=carryPrev; carryPrev=Object.assign({},cn);
  if(prev){ ks.forEach(c=>{ const was=prev[c]||0, now=cn[c]; if(now>was&&carryHold[c]==null){ carryHold[c]=was; setTimeout(()=>{ let ok=false; try{ ok=carryFly(c,was,now); }catch(e){} if(!ok){ delete carryHold[c]; try{ carryBadgeUpdate(); }catch(e){} } },40); } }); }   // 描画の途中は旗が作り直されているので、少し待ってから飛ばす
  Object.keys(carryHold).forEach(c=>{ if(!(c in cn)) delete carryHold[c]; });
  if(ks.length||hostCarry>0){ cb.style.display='flex'; cb.innerHTML=carryBadgeHtml(cn); } else cb.style.display='none';
}
function carryFly(c,was,now){
  const cands=flags.map((f,i)=>({f,i})).filter(o=>o.f.closed&&o.f.baseCombo&&o.f.symbolColor===c).sort((a,b)=>(b.f.closeSeq||0)-(a.f.closeSeq||0));
  const fl=cands.length?document.querySelector(`.flag[data-index="${cands[0].i}"]`):null, cb=document.getElementById('carryBadge');
  if(!fl||!cb) return false;
  const col=CFILL[c]||'#ffd45a'; carryHold[c]=was; { const cn0=CHARACTER.combo?carryNext():carryMap; cb.style.display='flex'; cb.innerHTML=carryBadgeHtml(cn0); }
  fl.style.setProperty('--scf',col); fl.classList.remove('sc-flash'); void fl.offsetWidth; fl.classList.add('sc-flash'); setTimeout(()=>fl.classList.remove('sc-flash'),1000);
  const r=fl.getBoundingClientRect(); let tx, ty; const chip=cb.querySelector(`.cb-i[data-sc="${c}"]`); const tr=(chip||cb).getBoundingClientRect(); tx=tr.left+tr.width/2; ty=tr.top+tr.height/2;
  const x1=r.left+r.width/2, y1=r.top+r.height/2, dx=tx-x1, dy=ty-y1, arc=Math.max(30,Math.min(90,Math.abs(dx)*.35));
  const done=()=>{ delete carryHold[c]; try{ const b=document.getElementById('carryBadge'); const cn=CHARACTER.combo?carryNext():carryMap; if(b&&Object.keys(cn).length){ b.style.display='flex'; b.innerHTML=carryBadgeHtml(cn); const el=b.querySelector(`.cb-i[data-sc="${c}"]`); if(el){ el.style.setProperty('--scf',col); el.classList.add('cb-pop'); setTimeout(()=>el.classList.remove('cb-pop'),700); } } playSfx('combo'); }catch(e){} };
  try{ playSfx('combo'); }catch(e){}
  setTimeout(()=>{ for(let k=0;k<4;k++){   // 先頭の大きい球と、あとを追う小さい光
    const o=document.createElement('div'); o.className='sc-orb'+(k?' tail':''); const sz=k?14-k*2:26; o.style.cssText=`left:${x1-sz/2}px;top:${y1-sz/2}px;width:${sz}px;height:${sz}px;--scf:${col}`; document.body.appendChild(o);
    const an=o.animate([{transform:'translate(0,0) scale(.4)',opacity:0},{transform:`translate(${dx*.3}px,${dy*.3-arc}px) scale(1.1)`,opacity:1,offset:.3},{transform:`translate(${dx}px,${dy}px) scale(.8)`,opacity:1}],{duration:720,delay:k*55,easing:'cubic-bezier(.5,0,.8,.6)',fill:'both'});
    an.onfinish=()=>{ o.remove(); if(k===0) done(); }; } },260);
  return true;
}
function renChainLen(){ return renRuns().run; }   // いまの連撃の長さ（最後に完成した旗まで）
function renStates(){ const r=renRuns(); return {order:r.order,st:r.st,alive:true}; }
function renChanceFx(level,title,sub){   // level 1：チャンス（最初の旗が完成）／2：激アツ（つながるカードを置いた）／3：連撃成功
  try{
    document.querySelectorAll('.ren-fx').forEach(e=>e.remove());
    const d=document.createElement('div'); d.className='ren-fx lv'+level;
    let ps=''; const em=level===3?['✨','⭐','💫']:['✨','🔥','⭐','💥'];
    for(let i=0;i<(level===1?10:18);i++){ const a=Math.random()*Math.PI*2, r=90+Math.random()*190; ps+=`<span class="rf-p" style="left:${30+Math.random()*40}%;top:${40+Math.random()*16}%;--dx:${Math.round(Math.cos(a)*r)}px;--dy:${Math.round(Math.sin(a)*r)}px;animation-delay:${(Math.random()*.4).toFixed(2)}s">${em[i%em.length]}</span>`; }
    d.innerHTML=`<div class="rf-rays"></div><div class="rf-flash"></div>${ps}<div class="rf-t">${title}</div>${sub?`<div class="rf-s">${sub}</div>`:''}`;
    document.body.appendChild(d); setTimeout(()=>d.remove(),2300);
    if(level>=2){ try{ screenShake(); }catch(e){} }
    playSfx('combo'); if(level>=2) setTimeout(()=>playSfx('combo'),180);
  }catch(e){}
}
function renChanceMark(){   // チャンス中の目印：画面の縁・つながる側の旗の虹色の枠
  try{
    const on=flags.some(g=>!g.closed&&g.renPre); document.body.classList.toggle('ren-chance-on',on);
    const tail=renTail(), hot=flags.map((f,i)=>({f,i})).filter(o=>!o.f.closed&&o.f.renPre).map(o=>o.i), ti=on&&tail?flags.indexOf(tail):-1;
    flags.forEach((f,i)=>{ const el=document.querySelector(`.flag[data-index="${i}"]`); if(!el) return; el.classList.toggle('ren-hot',hot.includes(i)); el.classList.remove('ren-tail'); });
  }catch(e){}
}
function renNextText(){   // 次の旗の最初が何ならつながるか（チャンスが続いているときだけ）
  const a=renBaseNum(); if(a==null||!flags.some(g=>!g.closed)) return '';
  return `${a-1}・${a}・${a+1}`;
}
function renSync(){
  const want=renWanted();
  try{ const L=renRuns().maxRun; if(L>=2&&L>(accStat.renChain||0)) accStat.renChain=L; }catch(e){}
  flags.forEach((f,fi)=>{
    if(!f.closed||!f.result){ f.ren=false; f.renMul=0; f.renSt=undefined; f.renCounted=false; return; }   // 全滅などで空になった旗
    const tm=want.get(f), w=tm!=null;
    if(w&&f.ren&&f.renMul&&f.renMul!==tm){ const nb=Math.round(f.result.base/f.renMul*tm); addScore(nb-f.result.base); f.result.base=nb; f.renMul=tm; try{ dlog('ren',{flag:fi+1,on:true,base:nb,mul:tm}); }catch(e){} }   // つながる順番が変わった：倍率を付け替える
    else if(w&&!f.ren){ f.renFailed=false; if(!f.renCounted){ f.renCounted=true; try{ accStat.ren=(accStat.ren||0)+1; }catch(e){} } const nb=Math.round(f.result.base*tm); addScore(nb-f.result.base); f.result.base=nb; f.ren=true; f.renMul=tm; setTimeout(()=>{ try{ const nx=renNextText(); renChanceFx(3,`連撃成功！ ×${tm}`,`旗${fi+1}の攻撃力が×${tm}（${nb}）`+(nx?`　次の旗は最初が ${nx} なら×${renMulAt(renChainLen())}`:'')); }catch(e){} },150); try{ dlog('ren',{flag:fi+1,on:true,base:nb,mul:tm}); }catch(e){} }
    else if(!w&&f.ren){ const nb=Math.round(f.result.base/(f.renMul||2)); addScore(nb-f.result.base); f.result.base=nb; f.ren=false; f.renMul=0; setTimeout(()=>{ try{ bigFx('💨','連撃失敗…',`旗${fi+1}：数字が変わって、つながらなくなった`); }catch(e){} },150); try{ dlog('ren',{flag:fi+1,on:false,base:nb}); }catch(e){} }
  });
  try{   // 連撃の状態が変わった旗に、チャンス・失敗を出す（成功は上で出す）
    const {order,st}=renStates();
    order.forEach(f=>{ const sv=st.get(f), prev=f.renSt, fi=flags.indexOf(f); if(prev===sv) return; f.renSt=sv;
      if(sv==='start'&&prev===undefined){ try{ dlog('ren_start',{flag:fi+1,next:renNextText()}); }catch(e){} }   // 1番目の旗が完成しただけでは、チャンスにしない（つながるカードを置いた時が連撃チャンス）
      else if(sv==='fail'){ const a=renLastNum(order[order.indexOf(f)-1]), b=renFirstNum(f); if(f.renPre) bigFx('💨','連撃失敗…',`旗${fi+1}：前の旗の最後（${a==null?'なし':a}）と最初（${b==null?'なし':b}）がつながらなかった`); try{ dlog('ren_fail',{flag:fi+1}); }catch(e){} }
    });
  }catch(e){}
}
function closeCheck(fi,trick){   // trick：手札から出す以外（誘導・敵が置いたカード）で旗が完成した
  const f=flags[fi];
  if(!f.closed&&f.cards.length===2&&!hasAcc('order_ring')&&f.cards.every(c=>c&&c.kind==='troop'&&!c.voided)&&Math.abs(val(f.cards[0])-val(f.cards[1]))>2&&!cardColors(f.cards[0]).some(x=>cardColors(f.cards[1]).includes(x))){   // 色が違って数字も離れている2枚：同じ色・連番・同じ数字のどれにもなれない
    const key=f.cards.map(c=>c.uid).join(','); if(f.hostWarn!==key){ f.hostWarn=key; setTimeout(()=>hint('⚠ 色が違って数字も離れているので、この旗は役がつきません（役なし）',true),120); }
  }
  if(!f.closed&&f.cards.length===2&&hasAcc('order_ring')&&f.cards.every(c=>c&&(c.kind==='troop'||isWildCard(c)))&&!orderedSeqs(f.cards).length&&!(f.cards.every(c=>!isWildCard(c))&&cardColors(f.cards[0]).some(x=>cardColors(f.cards[1]).includes(x)))){   // 順番のリング：2枚目の時点で順番どおりでなければ、連番はもう成立しない
    const key=f.cards.map(c=>c.uid).join(','); if(f.orderWarn!==key){ f.orderWarn=key; setTimeout(()=>hint('🔗 順番のリングを付けているので、数字が順番に並んでおらず連番はもう成立しません（同じ数字の役なら狙えます）',true),120); }
  }
  if(!f.closed&&f.cards.length>=3&&!flagMonster(f)){   // 装備(武器など)が乗っている間は、数字カード2枚+装備でも閉じない（装備を数字カードで換装して3枚そろった時に閉じる）
    f.closed=true; f.closeSeq=++closeSeqCounter; f.result=evaluate(f);
    try{ if(f.result&&f.result.name){ accStat.roles[f.result.name]=(accStat.roles[f.result.name]||0)+1; f.roleCounted=true; } }catch(e){}   // 旗が完成した瞬間に数える（一斉攻撃を待たずに、達成条件が埋まる）
    if(f.negated){ f.result.base=-Math.abs(f.result.base||f.result.sum||0); f.result.mult=1; }   // マイナスの武器：得点がマイナス・役なし
    f.symbolColor = flagSymbolColor(f);
    if(f.result.orderFail) setTimeout(()=>hint(`🔗 順番のリングを付けているので、数字が順番に並んでおらず連番が不成立（${f.result.name==='ホスト'?'役不成立':'役：'+f.result.name}）`,true),150);
    {
      f.baseCombo = f.result.mult>1;
      if(f.baseCombo && f.symbolColor && f.symbolColor!=='red' && hasAcc('blade_'+f.symbolColor) && CHARACTER.combo){ bladeFire(f.symbolColor,f); f.baseCombo=f.result.mult>1; f.symbolColor=flagSymbolColor(f); }   // 色の武器（雷鳴刀・氷結の槍・大樹の杖・冥府の鎌）
      f.rawBase=f.result.base; f.sig=flagSig(f);   // 役の計算し直し用：バッジ前の点と、いまの中身を覚えておく
      if(accEq.length&&f.result.base>0){   // 一番槍・しんがりのバッジ：そのwaveで最初／最後に閉じた旗の攻撃力が2倍
        const k=accX(), others=flags.filter(g=>g!==f), notes=[];
        if(hasAcc('first_badge') && !others.some(g=>g.closed)){ f.result.base=Math.round(f.result.base*(1+ACC_NEW.badgeInc*k)); notes.push('🥇一番槍のバッジ'); }
        if(hasAcc('last_badge') && others.every(g=>g.closed||isLocked(g))){ f.result.base=Math.round(f.result.base*(1+ACC_NEW.badgeInc*k)); notes.push('🏁しんがりのバッジ'); }
        (f.result.accNote||[]).forEach(n=>notes.push(n));
        if(notes.length) setTimeout(()=>hint(`✨ ${notes.join('・')}！ この旗の攻撃力が上がった（${f.result.base}）`,true),200);
      }
      f.trick=!!(trick&&f.baseCombo&&!f.negated&&f.result.base>0);
      if(f.trick){ f.result.base=Math.round(f.result.base*TRICK_MUL); trickFx(fi,f.result.name); }   // 妙手
      if(f.baseCombo){ f.comboMult=f.result.mult; }  // 役が付いた旗＝スーパーコンボの対象。得点は役の倍率のみ（追加の倍率なし）
      addScore(f.result.base);
      f.sheetSum = f.result.sum;
      { const yn=f.result.name, yg=yakuGold(yn); f.yakuPaid=yg; if(yg>0){ gold+=yg; setTimeout(()=>hint(`${yn}！ +${yg}G`), 250); } }
    }
    if(f.bomb){ const okB=f.baseCombo; if(okB){ f.bomb=0; hint('💣 ボム解除！ 役が揃って爆発を防いだ。',true); } else bombBoom(fi); }
    justClosed.push({fi, result:f.result, played:false});
    dlog('flag_closed',{flag:fi+1, cards:f.cards.map(dbgCardStr), 役名:f.result.name, 役倍率mult:f.result.mult, 合計sum:f.result.sum, 役前得点:f.result.preCombo!==undefined?f.result.preCombo:f.result.base, 得点base:f.result.base, 基本コンボ:!!f.baseCombo, 象徴色:f.symbolColor, scoreAfter:score});
    {
      const tierSfx={host:'host',skirmish:'skirmish',battalion:'battalion',phalanx:'phalanx',wedge:'wedge'}[tierClass(f.result.tier)];
      if(tierSfx) playSfx(tierSfx);
    }
    const purchasedUsed = f.cards.filter(c=>c.purchased);
    if(purchasedUsed.length>0){
      const names = purchasedUsed.map(c=>cardDisplayName(c)).join('・');
      setTimeout(()=>hint(`景品でもらった${names}が壊れた…`, true), 400);
    }
  }
  try{ renSync(); }catch(e){}
}
function computeMarkSynergyBonus(){
  if(!CHARACTER.combo) return {bonus:0, details:[], linked:0, hostBonus:0};
  const m=superMults(); let bonus=0; const byColor={}; let linked=0;
  Object.keys(m).forEach(k=>{
    const f=flags[k]; if(!f||!f.result) return;
    const base=f.result.base||0, mult=m[k], b=Math.round(base*(mult-1));
    bonus+=b; linked++;
    const d=byColor[f.symbolColor]=byColor[f.symbolColor]||{color:f.symbolColor,count:0,sum:0,bonus:0,mult:0,mults:[]};
    d.count++; d.sum+=base; d.bonus+=b; d.mult=Math.max(d.mult,mult); d.mults.push('F'+(+k+1)+'×'+mult);
  });
  const maxChain=Object.values(byColor).reduce((a,d)=>Math.max(a,d.count),0);
  let hostBonus=0, hostN=0, hostSum=0; const hm=hostMults();
  Object.keys(hm).forEach(k=>{ const f=flags[k]; if(!f||!f.result) return; const base=f.result.base||0; hostBonus+=Math.round(base*(hm[k]-1)); hostN++; hostSum+=base; });
  bonus+=hostBonus; linked+=hostN;
  return {bonus, details:Object.values(byColor), linked, maxChain, hostBonus, hostN, hostSum};
}
function animateBossHp(targetHp, duration){
  duration=duration||500;
  return new Promise(resolve=>{
    const startHp=displayedBossHp, t0=performance.now();
    function step(t){
      const p=Math.min(1,(t-t0)/duration);
      displayedBossHp = startHp + (targetHp-startHp)*p;
      const wave=WAVES[stageIndex];
      const bossPct=Math.max(0,(displayedBossHp/wave.threshold)*100);
      const fillEl=document.getElementById('bossHpFill');
      const numEl=document.getElementById('bossHpNum');
      if(fillEl) fillEl.style.width=bossPct+'%';
      if(numEl) numEl.textContent=Math.max(0,Math.round(displayedBossHp));
      if(p<1) requestAnimationFrame(step); else { displayedBossHp=targetHp; resolve(); }
    }
    requestAnimationFrame(step);
  });
}
function screenShake(){
  const app=document.getElementById('appRoot');
  if(!app) return;
  app.classList.add('shake');
  setTimeout(()=>app.classList.remove('shake'), 380);
}
function triggerDefeatFX(callback){
  screenShake();
  playSfx('defeat');
  const flash=document.createElement('div');
  flash.className='defeat-flash';
  flash.innerHTML='<div class="defeat-text">敗北…</div>';
  document.body.appendChild(flash);
  requestAnimationFrame(()=>flash.classList.add('show'));
  setTimeout(()=>{ screenShake(); }, 260);
  setTimeout(()=>{
    flash.classList.add('fade');
    setTimeout(()=>{ flash.remove(); if(callback) callback(); }, 450);
  }, 1000);
}
function triggerFinalBossDeathFX(callback){
  screenShake();
  playSfx('bossDefeat');
  const flash=document.createElement('div');
  flash.className='final-boss-flash';
  flash.innerHTML='<div class="final-boss-burst"></div><div class="final-boss-text">勝った！<br>村は護られた！</div>';
  document.body.appendChild(flash);
  requestAnimationFrame(()=>flash.classList.add('show'));
  setTimeout(()=>{ screenShake(); playSfx('bossHit'); }, 320);
  setTimeout(()=>{ screenShake(); }, 760);
  setTimeout(()=>{
    flash.classList.add('fade');
    setTimeout(()=>{ flash.remove(); if(callback) callback(); }, 500);
  }, 2000);
}
