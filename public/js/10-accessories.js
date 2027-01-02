/* ================= アクセサリー ================= */
const SHORTC = c=>CNAME[c].replace('旗','');
const SP_NAME={shuffle:'シャッフル',beg:'命乞い',punch:'殴る',guard:'防御',cure:'薬'};
const SP_ACC={shuffle:'ブレスレット',beg:'首輪',punch:'指輪',guard:'バングル',cure:'鼻輪'};
const SP_ICON={shuffle:'🔄',beg:'🙏',punch:'👊',guard:'🛡',cure:'🧪'};
/* ★新しいアクセサリー（40個の追加分）の数字はここ。倍の腕輪（accX）は「増え分」にかかる */
const ACC_NEW={ parryGauntlet:3, almost:0.2, bigSum:24, bigInc:0.5, smallSum:9, smallInc:1, rainbow:2, tiaraKinds:3, tiaraInc:2, medalInc:1, sandalWave:5, sandalInc:3, badgeInc:1, abacusInc:1, haggle:0.2, piggyRate:0.1, piggyCap:200, fang:0.1, lastHp:0.3, lastInc:1, fullInc:0.3, glove:3, bond:1, ins:0.5, foresight:3, chain:0.2, bell:0.5, anklet:1, union:1, coinWin:1, coinLose:0.5, bladeHeal:0.2, bladeBack:1};
function accAtkParts(atkTurn){   // 総攻撃力にかかる、アクセサリーの倍率（発動している分だけ [名前, 倍率]）
  const P=[]; if(!accEq.length) return P; const k=accX();
  const cl=flags.filter(f=>f.closed&&f.result);
  if(hasAcc('tiara')){ const set=new Set(cl.map(f=>f.result.name).filter(n=>n&&n!=='ホスト')); if(set.size>=ACC_NEW.tiaraKinds) P.push(['👑役集めのティアラ',1+ACC_NEW.tiaraInc*k]); }
  if(hasAcc('medal') && flags.length>=2 && cl.length===flags.length && cl[0].result.name!=='ホスト' && cl.every(f=>f.result.name===cl[0].result.name)) P.push(['🎖おそろいの勲章',1+ACC_NEW.medalInc*k]);
  if(hasAcc('sandal') && waveAttempt>=ACC_NEW.sandalWave) P.push(['🩴じっくりのサンダル',1+ACC_NEW.sandalInc*k]);
  if(hasAcc('last_stand') && playerHpMax>0 && playerHp<=playerHpMax*ACC_NEW.lastHp) P.push(['🏰最後の砦',1+ACC_NEW.lastInc*k]);
  if(hasAcc('full_pride') && playerHpMax>0 && playerHp>=playerHpMax) P.push(['🦁満タンの誇り',1+ACC_NEW.fullInc*k]);
  if(hasAcc('time_scarf')&&scarfN>0){ const v=[1,5,3,2,0.75][scarfWorst]; P.push([scarfWorst===4?'🧣時のスカーフ（時間切れ）':`🧣時のスカーフ（全ターン${[0,3,5,10][scarfWorst]}秒以内）`,v]); }
  if(hasAcc('sp_crown')) P.push(['👑王者の冠',1+0.5*accCount('sp_crown')]);
  return P;
}
const accAtkMul=t=>accAtkParts(t).reduce((a,p)=>a*p[1],1);
const SHIELD_GOLD_RATE=50;   // 金の盾：1Gで防げるダメージ
function shieldAbsorb(d){   // 金の盾：受けるダメージを先にお金で払う（1Gで50ダメージ）
  if(d<=0||!hasAcc('shield_gold')||gold<=0) return d;
  const pay=Math.min(gold,Math.ceil(d/SHIELD_GOLD_RATE)), block=Math.min(d,pay*SHIELD_GOLD_RATE); gold-=pay;
  try{ stageDmgPop('player','🛡金の盾 −'+pay+'G','',true); hint(`🛡 金の盾！ ${block}ダメージを${pay}Gで払った。`,true); }catch(e){}
  return d-block;
}
function lanternRefill(){   // 墓守のランタン：山札が尽きた時、墓地を切り直して山札にする（1戦に1回）
  if(activeDeck.length>0||!hasAcc('lantern')||lanternUsed||!graveyard.length) return false;
  lanternUsed=true; const n=graveyard.length; activeDeck=shuffle(graveyard.splice(0)); hint(`🏮 墓守のランタン！ 墓地の${n}枚を切り直して山札にした。`,true); playSfx('combo'); return true;
}
const TREE_STAFF_BONUS=5;   // 大樹の杖：1回ごとにそのシートへ足す加点（武器カードと同じ扱い）
const BLADE_ATK_DOWN=0.1;   // 氷結の槍：1回ごとに敵の攻撃力を減らす割合
function bladeFire(col,f){   // 色の武器：その色のスーパーコンボが10以上（雷鳴刀は設定の数）の時、出すたびの効果
  const cr=carryMap[col], cnt=flags.filter(g=>g.closed&&g.baseCombo&&g.symbolColor===col).length;
  if(!(cr||cnt>=2)) return;
  let raw=(cr||1)+cnt; if(comboRestricted()) raw=Math.min(raw,COMBO_CAP);
  if(raw<bladeNeed(col)) return;
  const k=accX(); let msg='';
  if(col==='yellow'){ enemyFreeze+=1*k; msg=`⚡ 雷鳴刀！ 敵の動きが${k}ターン止まる。`; }
  else if(col==='blue'){ const b=currentEnemyAtk(); monAtkMult*=Math.max(0,1-BLADE_ATK_DOWN*k); msg=`🔱 氷結の槍！ 敵の攻撃力が${Math.round(BLADE_ATK_DOWN*k*100)}％下がった。（${fmtCompact(b)}→${fmtCompact(currentEnemyAtk())}）`; }
  else if(col==='green'){   // そのシートに「+5」の加点（武器カードと同じ：カードの数字は変えず、役の倍率も掛かる）
    const add=TREE_STAFF_BONUS*k;
    if(f&&f.cards.some(c=>c&&(c.kind==='troop'||c.kind==='wild'))){ f.eqBonus=(f.eqBonus||0)+add; const nr=evaluate(f); if(nr) f.result=nr; msg=`🌳 大樹の杖！ 旗に+${add}の加点（武器カードと同じ）。`; }
    else msg='🌳 大樹の杖！（加点できるカードがなかった）'; }
  else if(col==='purple'){ const jt=nextDisTurn(); if(jt!=null){ const jty=enemySched[jt]; delete enemySched[jt]; if(FLAG_EVS.includes(jty)) takeAutoPlan(jty); msg=`🌙 冥府の鎌！ 次の妨害（${(EVENT_INFO[jty]||{}).label||jty}）が消えた！`; } else msg='🌙 冥府の鎌！（消せる妨害はなかった）'; }
  if(msg) setTimeout(()=>{ hint(msg,true); try{ playSfx('combo'); }catch(e){} },300);
  dlog('action',{name:'blade_'+col,raw});
}
/* 色ごとの「剣」：その色のコンボ数が一定以上になると効果が出る（色は随時追加。goal＝取得条件のスーパーコンボ数、price＝基本の値段） */
const COMBO_BLADES={
  yellow:{name:'雷鳴刀',icon:'⚡',need:10,goal:8,price:350,desc:'黄のコンボが10以上のとき、黄のスーパーコンボを出すたびに敵の動きが1ターン止まる'},
  red:{name:'烈火の剣',icon:'🔥',need:30,goal:12,price:450,desc:'赤のコンボが30以上のとき、赤のスーパーコンボの攻撃力が3倍になる'},
  blue:{name:'氷結の槍',icon:'🔱',need:30,goal:8,price:350,desc:'青のコンボが30以上のとき、青のスーパーコンボを出すたびに、敵の攻撃力を10％減らす'},
  green:{name:'大樹の杖',icon:'🌳',need:30,goal:8,price:350,desc:'緑のコンボが30以上のとき、緑のスーパーコンボを出すたびに、そのシートに武器カードのように+5の加点がつく（カードの数字は変わらない）'},
  purple:{name:'冥府の鎌',icon:'🪦',need:30,goal:8,price:350,desc:'紫のコンボが30以上のとき、紫のスーパーコンボを出すたびに、次の敵の妨害を1つ消す'}
};
const bladeNeed=(c)=>{ const b=COMBO_BLADES[c]; return b?b.need:0; };
function buildAccDefs(){
  const L=[];
  Object.keys(COMBO_BLADES).forEach(c=>{ if(ALL_GAME_COLORS.includes(c)){ const b=COMBO_BLADES[c]; L.push({id:'blade_'+c,color:c,name:b.name,icon:b.icon,desc:b.desc}); } });
  ALL_GAME_COLORS.forEach(c=>L.push({id:'super15_'+c,color:c,name:`${SHORTC(c)}のリング`,icon:'💍',desc:`${SHORTC(c)}のスーパーコンボのとき、倍率が1.25倍（ネックレスと重ね掛け可）`}));
  ALL_GAME_COLORS.forEach(c=>L.push({id:'super2_'+c,color:c,name:`${SHORTC(c)}のネックレス`,icon:'📿',desc:`${SHORTC(c)}のスーパーコンボのとき、倍率が1.5倍（リングと重ね掛け可）`}));
  [['wedge','ウェッジ','同色連番のブレスレット','⌚'],['royal','ロイヤルファランクス','同色同数の首輪','👑'],['phalanx','ファランクス','同じ数字の指輪','💍'],['skirmish','スカーミッシュ','連番の鼻輪','🔘'],['battalion','バタリオン','同じ色のバングル','🪢']]
    .forEach(([k,jp,nm,ic])=>L.push({id:'role_'+k,roleName:jp,name:nm,icon:ic,desc:`${roleTx(jp)}の倍率がさらに${k==='wedge'?2:1.5}倍になる`}));
  L.push({id:'hp_x15',name:'体力のピアス',icon:'🧿',desc:'最大体力が1.5倍になる'});
  L.push({id:'hp_x2',name:'大体力のピアス',icon:'💎',desc:'最大体力が2倍になる'});
  L.push({id:'glass',name:'背水のピアス',icon:'⏳',desc:'体力が1になる代わりに、敵の動きが1ターンに1回から2ターンに1回になる'});
  L.push({id:'hp_scarf',name:'体力スカーフ',icon:'🧣',desc:'最大体力が100倍になる。代わりに、装備中は山札に「白紙」のカード10枚が紛れ込む（意味のないカード。捨てられる）'});
  L.push({id:'reflect_mirror',name:'反射の手鏡',icon:'🪞',desc:'敵の特殊攻撃（呪いのカード）を跳ね返す。封鎖のカード→敵は3ターン動けない／毒のカード→敵の体力が毎ターン減る／ボム→敵のHPが半分になる／暗闇→無効'});
  L.push({id:'heal_patch',name:'回復湿布',icon:'🩹',desc:'体力の回復量が2倍になる'});
  L.push({id:'endure',name:'ふんばるピアス',icon:'🔹',desc:'体力80%以上の状態から一気に0になるとき、1で踏みとどまる'});
  L.push({id:'combo_barrier',name:'コンボバリアの指輪',icon:'💠',desc:'役のある旗のスーパーコンボが続いている間、敵の攻撃で受けるダメージが半分になる（役のない旗の連続は含まない）'});
  L.push({id:'host_ring',name:'ホストの指輪',icon:'🔗',desc:'「役のない」旗が続くとコンボになる。続くたびに倍率が1.2倍ずつ増えていく（上限なし）。役のある旗が1つでもあると無効。代わりに、次に引くカード（Next）が見えなくなる'});
  L.push({id:'clairvoyant',name:'千里眼のメガネ',icon:'👓',desc:'20手先までの手札（引く順番どおり）が見える（ホストの指輪で消えたNextも見える）'});
  L.push({id:'double_x',name:'倍の腕輪',icon:'✖️',desc:'ほかのアクセサリーの効果が2倍になる（倍率の増え分・体力の増え分・手札の増える数・特殊技の回数など）。代わりに敵のターンも2倍の速さで進む'});
  L.push({id:'hand',name:'手札+1のチャーム',icon:'🃏',desc:'手札の枚数が1枚増える'});
  L.push({id:'quick_boots',name:'早撃ちのブーツ',icon:'👢',desc:`全部の旗を完成させて攻撃すると、${ACC_PARAM.quickTurns}ターン以内なら総攻撃力が${ACC_PARAM.quickMul}倍、${ACC_PARAM.quickTurns2}ターン以内なら${ACC_PARAM.quickMul2}倍になる（役のない旗があっても同じ。突撃で攻撃した時も有効）`});
  L.push({id:'yaku_only',name:'役のみの指輪',icon:'📜',desc:'装備中、役が成り立つカードしか旗に置けなくなる。代わりに、役のある旗の攻撃力が1.5倍になる。無理に役なしのカードを置くと、指輪が壊れて倍率も元に戻る'});
  L.push({id:'sp_back',sp:'back',name:'時戻しの砂時計',icon:'⏳',desc:'特殊技「時戻し」が使えるようになる（敵ごとに2回）。使うと直前の1ターンが取り消される（体力・お金は戻らない。そのwaveの中だけ）'});
  L.push({id:'sp_bullet',sp:'bullet',name:'素早さのバンダナ',icon:'⏱',desc:'特殊技「バレットタイム」が使えるようになる（敵ごとに2回）。使うと5ターンの間、時間が止まる（敵も、ターンも進まない。連続では使えない）'});
  Object.keys(SP_NAME).forEach(k=>L.push({id:'sp_'+k,sp:k,name:`${SP_NAME[k]}の${SP_ACC[k]}`,icon:SP_ICON[k],desc:`特殊技「${SP_NAME[k]}」が使えるようになる（敵ごとに2回）`}));
  [['sp_crown','王者の冠','👑','総攻撃力が1.5倍になる（重ねて持つと×2、×2.5…）'],['sp_phoenix','不死鳥の羽','🪶','体力が0になっても、1回の戦闘に1回、体力が半分で生き返る（重ねて持つと回数が増える）'],['sp_scale','黄金の天秤','⚖️','戦闘で手に入るお金が2倍になる（重ねて持つと3倍、4倍…）']].forEach(([id,name,icon,desc])=>L.push({id,name,icon,desc:desc+'【パネル全クリアの特別品】',special:true,repeat:true}));
  L.push({id:'sp_double',name:'倍化のアンクレット',icon:'🔁',desc:'特殊技を使える回数が2倍になる'});
  L.push({id:'del3',name:'断捨離のピアス',icon:'🗑',desc:'山札から好きな3枚を削除する（装備中のみ。外すと戻る）'});
  [['tac','軍師','軍師のイヤリング','📜'],['weapon','武器','武器のブローチ','⚔️'],['armor','防具','防具のカフス','🛡️'],['num','数字','数字のチョーカー','🔢']].forEach(([k,jp,nm,ic])=>L.push({id:'add3_'+k,addKind:k,name:nm,icon:ic,desc:`好きな${jp}カード${k==='tac'?1:k==='num'?2:3}枚を山札に加える（装備中のみ。外すと消える）`}));
  // 軍師のイヤリングは1枚しか加えられない代わりに、同じものが3つ出る（取得条件はそれぞれ別）
  ['2','3'].forEach(n=>{ const b=L.find(x=>x.id==='add3_tac'); L.push(Object.assign({},b,{id:'add3_tac'+n})); });
  L.push({id:'purple_out',sealColor:'purple',name:'紫封じのリング',icon:'🔮',desc:'装備中、紫のカードが全部、ほかの色（カードごとに決まった色）に変わる。外すと元の色に戻る（山札の交換などで変わったカードは戻らない）'});
  [['red','赤'],['yellow','黄'],['green','緑'],['blue','青']].forEach(([c,n])=>L.push({id:c+'_out',sealColor:c,name:`${n}封じのリング`,icon:'🔮',desc:`装備中、${n}のカードが全部、ほかの色（カードごとに決まった色）に変わる。外すと元の色に戻る（山札の交換などで変わったカードは戻らない）`}));
  [
   ['almost_ring','あと一歩の指輪','💍','役のない旗でも、2枚が同じ色か同じ数字なら、攻撃力が1.2倍になる'],
   ['order_ring','順番のリング','🔗','装備中、連番（スカーミッシュ・ウェッジ）は、数字を置いた順に 5→6→7 または 7→6→5 と並べないと成り立たない（順不同だと連番は不成立）。代わりに、順番どおりに並べて連番が成り立った旗の攻撃力が1.5倍になる'],
   ['big_bracelet','大きい数字の腕輪','💪','3枚の合計が24以上の旗は、攻撃力が1.5倍になる'],
   ['small_bracelet','小さい数字の腕輪','🐜','3枚の合計が9以下の旗は、攻撃力が2倍になる'],
   ['rainbow_brooch','虹のブローチ','🌈','3枚とも色が違う旗は、攻撃力が3倍になる'],
   ['tiara','役集めのティアラ','👑','1つのwaveで違う役を3種類以上作ると、総攻撃力が3倍になる（役なしは数えない）'],
   ['medal','おそろいの勲章','🎖','全部の旗が同じ役（役なし以外）なら、総攻撃力が2倍になる'],
   ['sandal','じっくりのサンダル','🩴','同じ敵との戦いが5wave目以降になってから攻撃すると、総攻撃力が4倍になる'],
   ['first_badge','一番槍のバッジ','🥇','そのwaveで最初に閉じた旗の攻撃力が2倍になる'],
   ['last_badge','しんがりのバッジ','🏁','そのwaveで最後に閉じた旗の攻撃力が2倍になる'],
   ['abacus','商人のそろばん','🧮','役でもらえるお金が2倍になる'],
   ['haggle','値切りの財布','👛','お店の値段が2割引になる'],
   ['piggy','利子の貯金箱','🐷','敵を倒した時、所持金の1割が増える（上限なし）'],
   ['shield_gold','金の盾','🛡','受けるダメージを、先にお金で払う（1Gで50ダメージ）。お金が尽きたら体力が減る'],
   ['fang','吸血の牙','🦷','攻撃で与えたダメージの1割だけ、体力が回復する'],
   ['thorns','とげの鎧','🌵','敵の攻撃でダメージを受けた時、同じ量のダメージを敵にも与える'],
   ['last_stand','最後の砦','🏰','体力が3割以下の時、攻撃力が2倍になる'],
   ['full_pride','満タンの誇り','🦁','体力が満タンの時、攻撃力が1.3倍になる'],
   ['discard_glove','捨て上手の手袋','🧤','手札を捨てて引く時、ターンを使わない（1つのwaveに3回まで）'],
   ['lantern','墓守のランタン','🏮','山札が尽きた時、墓地を切り直して山札にする（1戦に1回）'],
   ['charm_curse','呪い除けのお守り','🧿','呪いのカードを捨てる時の、スーパーコンボのペナルティがなくなる'],
   ['antidote','毒消しのスカーフ','🧣','毒・マイナスレインの「数字−1」を受けない'],
   ['combo_bank','コンボ貯金のブレスレット','🏦','次の戦いへ持ち越すスーパーコンボが、持っている色すべてで+1される'],
   ['color_bond','色違いの絆','🎀','スーパーコンボが同時に続いている色の数で、どの色も倍率が上がる（2色で3.5倍／3色で5倍／4色以上で6.5倍）'],
   ['combo_ins','コンボ保険','🛟','妨害やペナルティでスーパーコンボが減る時、減る量が半分になる'],
   ['first_ring','初撃の指輪','🥊','役のある旗が1つだけの色（×1）を、×2として数える'],
   ['time_scarf','時のスカーフ','🧣','1ターンを3秒以内にカードを置くと5倍、5秒以内で3倍、10秒以内で2倍、それより遅いと0.75倍。（wave中のすべてのターンで守らないと駄目。1回でも遅れたらその段階になる。waveが変わるとリセット）'],
   ['parry_gauntlet','パリィの籠手','🥋','パリイに成功すると、その旗の色のスーパーコンボが+3される（ふつうは+1）'],
   ['foresight','予知の水晶','🔮','妨害の警告が、1ターン前ではなく3ターン前に出る'],
   ['rod','避雷針','⚡','旗を狙う妨害は、必ずカードが一番少ない旗を狙う'],
   ['slow_chain','鈍足の鎖','⛓','敵の攻撃力の上昇が2割遅くなる'],
   ['rage_bell','怒り封じの鈴','🔔','敵の「攻撃力×2」が「×1.5」になる'],
   ['saving_anklet','節約のアンクレット','🦶','スーパーコンボを払う特殊技のコストが1減る（最低1）'],
   ['union_bond','合体の絆','🤝','合体している時、2体の特殊技の回数がそれぞれ+1される'],
   ['gambler','賭博師のコイン','🪙','一斉攻撃のたびにコインを投げる。表なら総攻撃力が2倍、裏なら半分']
  ].forEach(([id,name,icon,desc])=>L.push({id,name,icon,desc}));
  return L;
}
const ACC_DEFS_ALL=buildAccDefs();
const ACC_OFF=['pocket','reflect_mirror','sp_shuffle','sp_beg','sp_punch','sp_guard','sp_cure','sp_bullet'];   // 一旦取り下げ：特殊技が使えるようになるアクセサリー（持っている分の効果は残る。消したい時はここを空に戻すと復活）
const ACC_DEFS=ACC_DEFS_ALL.filter(d=>!ACC_OFF.includes(d.id)&&!d.special);   // 特別品（パネル全クリア）は、店・宝箱には出さない
/* ★お金の獲得条件（全試合・ゲーム共通）：ここを書き換える。cash＝もらえる金額(G)、final＝敵を倒した時に判定、avail＝出す条件。戦闘が終わった時の結果画面でだけ出す */
const TURN_BONUS={turns:12, cash:250};   // 速く倒したボーナス：ターン数がturns以内なら、cash分のお金（数字はここで調整）
const BONUS_GOALS=[
  {id:'bn_role1',tier:'easy',cash:15,text:'役のある旗（ホスト以外）を1回完成させる',def:S=>({done:()=>Object.keys(S.roles).some(k=>k!=='ホスト'&&S.roles[k]>0)})},
  {id:'bn_role3',tier:'easy',cash:20,text:'役のある旗（ホスト以外）を3回完成させる',def:S=>({done:()=>Object.keys(S.roles).filter(k=>k!=='ホスト').reduce((a,k)=>a+S.roles[k],0)>=3,prog:`${Math.min(3,Object.keys(S.roles).filter(k=>k!=='ホスト').reduce((a,k)=>a+S.roles[k],0))} / 3回`})},
  {id:'bn_tac2',tier:'easy',cash:15,text:'軍師カードを2枚使う',avail:()=>CHARACTER.tactics,def:S=>({done:()=>S.tac>=2,prog:`${Math.min(2,S.tac)} / 2枚`})},
  {id:'bn_tac5',tier:'mid',cash:30,text:'軍師カードを5枚使う',avail:()=>CHARACTER.tactics,def:S=>({done:()=>S.tac>=5,prog:`${Math.min(5,S.tac)} / 5枚`})},
  {id:'bn_super2',tier:'easy',cash:25,text:'どれかの色でスーパーコンボを×2まで決める',avail:()=>CHARACTER.combo,def:S=>({done:()=>Math.max(0,...Object.values(S.super))>=2})},
  {id:'bn_long1',tier:'easy',cash:20,text:'4回以上の攻撃をかけて倒す（長期戦）',def:S=>({final:true,done:()=>totalWaves-S.w0>=4,prog:`${totalWaves-S.w0} 回目`})},
  {id:'bn_long2',tier:'mid',cash:60,text:'8回以上の攻撃をかけて倒す（大長期戦）',def:S=>({final:true,done:()=>totalWaves-S.w0>=8,prog:`${totalWaves-S.w0} 回目`})},
  {id:'bn_fast2',tier:'mid',cash:50,text:'2回以内の攻撃で倒す',def:S=>({final:true,done:()=>totalWaves-S.w0<=2})},
  {id:'bn_fast1',tier:'hard',cash:100,text:'最初の攻撃で倒す（1撃で決める）',def:S=>({final:true,done:()=>totalWaves-S.w0<=1})},
  {id:'bn_turns',tier:'hard',cash:TURN_BONUS.cash,text:'短いターン数で倒す',txt:()=>`${TURN_BONUS.turns}ターン以内に倒す`,def:S=>({final:true,done:()=>turnCounter-S.turn0<=TURN_BONUS.turns,prog:`${turnCounter-S.turn0}ターン`})},
  {id:'bn_kinds3',tier:'mid',cash:60,text:'1回の攻撃で3種類以上の役をそろえる',def:S=>({done:()=>S.maxKinds>=3})},
  {id:'bn_kinds4',tier:'hard',cash:125,text:'1回の攻撃で4種類以上の役をそろえる',def:S=>({done:()=>S.maxKinds>=4})},
  {id:'bn_same3',tier:'mid',cash:50,text:'同じ役の旗を3つ以上そろえて攻撃する',def:S=>({done:()=>S.maxSame>=3})},
  {id:'bn_nohost',tier:'mid',cash:50,text:'役なし（ホスト）の旗を1つも出さずに倒す',def:S=>({final:true,done:()=>(S.roles['ホスト']||0)===0&&Object.keys(S.roles).length>0})},
  {id:'bn_notac',tier:'mid',cash:40,text:'軍師カードを1枚も使わずに倒す',avail:()=>CHARACTER.tactics,def:S=>({final:true,done:()=>S.tac===0})},
  {id:'bn_over3',tier:'hard',cash:125,text:'敵の残り体力の3倍以上のダメージでとどめを刺す',def:S=>({final:true,done:()=>(S.overMax||0)>=3})},
];
const accDef=id=>ACC_DEFS_ALL.find(d=>d.id===id);
let accOwned=[], accEq=[], accSeq=1, deletedUids=new Set(), sealedCards=[], accStat=blankBattleStat(), gold=0, soldIds=new Set(), shopStock=[], inPrep=false;
var sunUsed=false, _streakDone=false;
var accSlotBonus=0, shopOnce={};
var gameFuse=false;   // 火星人と戦ったことがあるゲームは、合体できる（アクセサリー枠は変わらない）
var ACC_SLOTS=3+accSlotBonus;   // ミジンコ・ミジンコリーダーの体はアクセサリーを付けられない（0枠）
function resetAccessories(){
  sunUsed=false; _streakDone=false; accSlotBonus=0; shopOnce={}; gameFuse=fuseOpen();
  ACC_SLOTS=baseAccSlots();   // 買った装備枠を持ち越さない
  accOwned=[]; accEq=[]; accSeq=1; deletedUids=new Set(); sealedCards=[]; sealMap={}; hpGlassSave=null; hpBonus=0; specBonusK={}; specProg={}; specPlusBought=0; accStat=blankBattleStat(); panel=null; panelNew=false; gold=0; soldIds=new Set(); shopStock=[]; inPrep=false;
  GAME_COLORS.length=0; ALL_GAME_COLORS.forEach(c=>GAME_COLORS.push(c));
}
function accEquippedDefs(){ return accEq.map(aid=>accOwned.find(o=>o.aid===aid)).filter(Boolean).map(o=>accDef(o.id)); }
function accCount(id){ return accEquippedDefs().filter(d=>d&&d.id===id).length; }
function hasAcc(id){ return accCount(id)>0; }
const accX=()=>hasAcc('double_x')?2:1;   // 倍の腕輪：効果の「増え分」を2倍にする
function accVal(c){
  let v=c.value;
  if(c.kind==='troop' && !c.enemyPlaced && accEq.length){
    const cols=c.mixed?[c.color,c.altColor]:[c.color];
    if(cols.some(col=>hasAcc('plus_'+col))) v=Math.min(10,v+1);
  }
  return v;
}
function superMultFor(sym,raw){
  if(disGuardOn()) raw=Math.max(1,raw-dis.guardN);   // 敵の防御：コンボ数が減る
  let m=comboRestricted()?Math.min(raw,COMBO_CAP):raw;   // 倍率の上限なし（月の民を倒すまでは×5まで）
  const mBase=m;
  if(sym && hasAcc('super15_'+sym)) m*=(1+0.25*accX()); if(sym && hasAcc('super2_'+sym)) m*=(1+0.5*accX());
  if(sym==='red' && hasAcc('blade_red') && mBase>=bladeNeed('red')) m*=(1+2*accX());   // 烈火の剣：赤30コンボ以上で攻撃力3倍
  if(disHalfOn(sym)) m=Math.max(1,m*(dis.halfMul==null?0.5:dis.halfMul));   // 敵に色を封じられた（0＝無効）
  return m;
}
function specEnabled(k){ return (CHARACTER&&CHARACTER.sp&&CHARACTER.sp.includes(k)) || (k==='shuffle'&&CHARACTER&&CHARACTER.startShuffles===Infinity) || hasAcc('sp_'+k); }
function spBonusFor(k){ let n=((k==='mon'||k==='mon2'||k==='mon3')&&CHARACTER&&CHARACTER.mon2&&hasAcc('union_bond'))?ACC_NEW.union*accX():0; n+=(CHARACTER&&CHARACTER.sp&&CHARACTER.sp.includes(k))?(specBonusK[k]||0):0; accOwned.forEach(o=>{ if(accEq.includes(o.aid)&&o.id==='sp_'+k) n+=o.spb||0; }); return n; }   // 持ち技の分＋装備中のアクセサリーに付いた分
const SPEC_CAP={all:5,   // 特殊技の回数の上限。技ごとに個別の値（書いてない技はallを使う）。後から技ごとに数字を変える
  beg:5, punch:5, guard:5, cure:5, bullet:5, back:5, shuffle:5,   // 基本の持ち技
  '時戻し':5, 'ブーン':5, '丸のみ':5, '一刺し':5, '細胞分裂':5, '溶かす':5, 'エサになる':5, '悪食':5, '捕食':5, 'コガネモチ':5, '首席アタック':5, 'トリックオアトリート':5,   // モンスター技（技の名前で指定）
  'ブラインド':5, '斧で攻撃':5, '行動封じ':5, 'パニックフィールド':5, '毒の牙':5,
  '意外ときれい好き':5, '月光':5, '大巨漢':5, '模造品':5, '完全武装':5, '憑依':5, '石化':5, '仲間の壁':5, '過去の財宝':5, 'ファイアブレス':5, '蘇り':5, 'ためる':5, '銭投げ':5, '収穫祭':5};
function specCapKey(k){ return (k==='mon'&&CHARACTER&&CHARACTER.monSkill&&CHARACTER.monSkill.name)||(k==='mon2'&&CHARACTER&&CHARACTER.monSkillB&&CHARACTER.monSkillB.name)||(k==='mon3'&&CHARACTER&&CHARACTER.monSkillC&&CHARACTER.monSkillC.name)||k; }
function specCapFor(k){ const v=SPEC_CAP[specCapKey(k)]; return v!=null?v:SPEC_CAP.all; }
const hasWormBody=()=>!!CHARACTER&&[CHARACTER.mon,CHARACTER.mon2,CHARACTER.mon3].some(id=>id&&dispName(id)==='ミミズ');
function applyWormBody(){ wormUp=0; if(hasWormBody()){ playerHp=Math.max(1,Math.ceil(playerHpMax/2)); wormUp=MONSK.wormSpec; } }   // ミミズの特異体質：戦いの最初から体力半分・特殊技の上限+3（合体の相手がミミズでも）
function specMaxBase(k){ return Math.min(specCapFor(k), specMaxRaw(k)); }
const specNoLimit=k=>{ const ms=k==='mon'?(CHARACTER&&CHARACTER.monSkill):k==='mon2'?(CHARACTER&&CHARACTER.monSkillB):k==='mon3'?(CHARACTER&&CHARACTER.monSkillC):null; return !!(ms&&ms.kind&&(MONSC[ms.kind]||(ms.cost&&!ms.cost.count))); };   // スーパーコンボを払う特殊技は、回数の上限なし（コンボの数が制限になる）
function specMax(k){ if(specNoLimit(k)) return 99; const fixed1=(k==='mon'&&CHARACTER&&CHARACTER.monSkill&&['trick','top'].includes(CHARACTER.monSkill.kind))||(k==='mon2'&&CHARACTER&&CHARACTER.monSkillB&&['trick','top'].includes(CHARACTER.monSkillB.kind))||(k==='mon3'&&CHARACTER&&CHARACTER.monSkillC&&['trick','top'].includes(CHARACTER.monSkillC.kind)); return specMaxBase(k)+(fixed1?0:wormUp); }   // エサになる：その戦いの間、特殊技の回数の上限が増える（1回きりの技は除く）
function specMaxRaw(k){ if(k==='mon'&&CHARACTER&&CHARACTER.monSkill&&(CHARACTER.monSkill.kind==='trick'||CHARACTER.monSkill.kind==='top')) return 1; if(k==='mon2'&&CHARACTER&&CHARACTER.monSkillB&&(CHARACTER.monSkillB.kind==='trick'||CHARACTER.monSkillB.kind==='top')) return 1; if(k==='mon3'&&CHARACTER&&CHARACTER.monSkillC&&(CHARACTER.monSkillC.kind==='trick'||CHARACTER.monSkillC.kind==='top')) return 1; { const ms=k==='mon'?(CHARACTER&&CHARACTER.monSkill):k==='mon2'?(CHARACTER&&CHARACTER.monSkillB):k==='mon3'?(CHARACTER&&CHARACTER.monSkillC):null; if(ms&&ms.cost&&ms.cost.count) return ms.cost.count*accX()+spBonusFor(k); } return (hasAcc('sp_double')?4:2)*accX()+spBonusFor(k); }
function spTargets(){   // 「特殊技+1」を付けられる先：最初から持っている技と、装備中のアクセサリーが与えている技
  const out=[]; (CHARACTER.sp||[]).forEach(k=>{ if(k==='shuffle') return; if(k==='mon'&&CHARACTER.monSkill&&(CHARACTER.monSkill.kind==='trick'||CHARACTER.monSkill.kind==='top')) return; const ms=k==='mon2'?CHARACTER.monSkillB:k==='mon3'?CHARACTER.monSkillC:CHARACTER.monSkill; out.push({k,acc:null,label:(k==='mon'||k==='mon2'||k==='mon3')?((ms&&ms.icon||'')+(ms&&ms.name||'')):((SPEC_INFO[k]||{title:k}).title)}); });
  accEq.forEach(aid=>{ const o=accOwned.find(x=>x.aid===aid); if(o&&o.id.startsWith('sp_')&&o.id!=='sp_double'&&o.id!=='sp_shuffle'){ const d=accDef(o.id); if(d) out.push({k:o.id.slice(3),acc:o,label:d.name}); } });
  return out;
}
function specRemain(k){ if(!specEnabled(k)) return 0; if(k==='mon'&&CHARACTER.monSkill&&CHARACTER.monSkill.kind==='top') return topUsed?0:1; if(k==='shuffle'&&CHARACTER.startShuffles===Infinity) return 99; return Math.max(0,specMax(k)-(spec[k]||0)); }
/* ----- 取得条件（戦闘ごとのチェックリスト） ----- */
function blankBattleStat(){ return {fastAtk:0,super:{},roles:{},tac:0,maxDealt:0,lowHpWin:0,overkill:0,minHp:1,turn0:0,w0:0,maxKinds:0,maxSame:0,overMax:0,tacBy:{},eq5:0,eq8:0,allSame:0,sameRun:0,maxSameRun:0,parry:0,evHit:{},minAtkTurn:99,ren:0,renChain:0}; }
function goalDef(d){
  const id=d.id, S=accStat, thr=WAVES[stageIndex].threshold, cn=d.color?SHORTC(d.color):'';
  const R=(role,n)=>({tier:'easy',text:`${roleTx(role)}を${n}回完成させる`,done:()=>roleN(S,role)>=n,prog:`${Math.min(n,roleN(S,role))} / ${n}回`});
  if(id.startsWith('super15_')) return {tier:'mid',text:`${cn}のスーパーコンボを×3以上まで決める`,done:()=>(S.super[d.color]||0)>=3,prog:`×${Math.min(3,S.super[d.color]||0)} / ×3`};
  if(id.startsWith('blade_')){ const b=COMBO_BLADES[d.color]; return {tier:'hard',text:`${cn}のスーパーコンボを×${b.goal}以上まで決める`,done:()=>(S.super[d.color]||0)>=b.goal,prog:`×${Math.min(b.goal,S.super[d.color]||0)} / ×${b.goal}`}; }
  if(id.startsWith('super2_')) return {tier:'hard',text:`${cn}のスーパーコンボを×5以上まで決める`,done:()=>(S.super[d.color]||0)>=5,prog:`×${Math.min(5,S.super[d.color]||0)} / ×5`};
  const hpTxt=()=>`最低体力 ${Math.round(S.minHp*100)}%`;
  switch(id){
    case 'quick_boots': return {tier:'hard',text:`${ACC_PARAM.quickTurns}ターン以内に旗を全部完成させて攻撃する`,done:()=>(S.fastAtk||0)>=1};
    case 'sp_shuffle': return {tier:'easy',text:'軍師カードを3枚使う',done:()=>S.tac>=3,prog:`${Math.min(3,S.tac)} / 3枚`};
    case 'order_ring': return Object.assign(R('スカーミッシュ',2),{tier:'easy'});
    case 'del3': return R('ホスト',3);
    case 'add3_tac': return R('スカーミッシュ',1);
    case 'add3_tac2': return Object.assign(R('ファランクス',1),{tier:'mid'});
    case 'add3_tac3': return Object.assign(R('ウェッジ',1),{tier:'hard'});
    case 'add3_num': return R('バタリオン',1);
    case 'yaku_only': return {tier:'mid',text:'役がついた旗を5回完成させる（役なしは数えない）',done:()=>Object.values(S.roles).reduce((a,b)=>a+(b||0),0)>=5,prog:`${Math.min(5,Object.values(S.roles).reduce((a,b)=>a+(b||0),0))} / 5回`};
    case 'role_wedge': return {tier:'hard',text:`${roleTx('ウェッジ')}を2回完成させる`,done:()=>roleN(S,'ウェッジ')>=2,prog:`${Math.min(2,roleN(S,'ウェッジ'))} / 2回`};
    case 'role_royal': return {tier:'hard',text:`${roleTx('ロイヤルファランクス')}を1回完成させる`,done:()=>roleN(S,'ロイヤルファランクス')>=1,prog:`${Math.min(1,roleN(S,'ロイヤルファランクス'))} / 1回`};
    case 'role_phalanx': return {tier:'mid',text:`${roleTx('ファランクス')}を2回完成させる`,done:()=>roleN(S,'ファランクス')>=2,prog:`${Math.min(2,roleN(S,'ファランクス'))} / 2回`};
    case 'role_skirmish': return {tier:'mid',text:`${roleTx('スカーミッシュ')}を2回完成させる`,done:()=>roleN(S,'スカーミッシュ')>=2,prog:`${Math.min(2,roleN(S,'スカーミッシュ'))} / 2回`};
    case 'role_battalion': return {tier:'mid',text:`${roleTx('バタリオン')}を2回完成させる`,done:()=>roleN(S,'バタリオン')>=2,prog:`${Math.min(2,roleN(S,'バタリオン'))} / 2回`};
    case 'sp_punch': return Object.assign(R('ウェッジ',1),{tier:'mid'});
    case 'hp_x15': return {tier:'mid',text:'体力が半分を切らずに敵を倒す',done:()=>S.minHp>=0.5,prog:hpTxt(),final:true};
    case 'hp_x2': return {tier:'hard',text:'体力が80%を切らずに敵を倒す',done:()=>S.minHp>=0.8,prog:hpTxt(),final:true};
    case 'glass': return {tier:'hard',text:'体力が半分以下の状態で敵を倒す',done:()=>S.minHp<=0.5,final:true};
    case 'heal_patch': return {tier:'easy',text:'体力が70%以下になった状態で敵を倒す',done:()=>S.minHp<=0.7,prog:hpTxt(),final:true};
    case 'endure': return {tier:'hard',text:'体力30%以下の状態で敵を倒す',done:()=>S.lowHpWin>0,final:true};
    case 'gold_s': { const n=Math.round(thr*0.5); return {tier:'mid',text:`1回の攻撃で敵に${n}以上のダメージを与える`,done:()=>S.maxDealt>=n,prog:`最高 ${Math.min(n,S.maxDealt)} / ${n}`}; }
    case 'gold_m': { const n=Math.round(thr*0.8); return {tier:'hard',text:`1回の攻撃で敵に${n}以上のダメージを与える`,done:()=>S.maxDealt>=n,prog:`最高 ${Math.min(n,S.maxDealt)} / ${n}`}; }
    case 'gold_l': return {tier:'hard',text:'攻撃前の敵の残り体力の2倍以上のダメージで倒す',done:()=>S.overkill>0,final:true};
  }
  return null;
}
/* ===== アクセサリーの獲得条件（戦闘中に1つずつ出る。最大COND_MAX個。クリアするたびに「3つの中から1つ選ぶ」権利が1回ふえる） ===== */
const ACC_PICK_N=3;     // 条件を1つクリアするごとに出る、選べるアクセサリーの数
let accCond={n:0,cur:null,picks:0,used:[],ok:[],special:0};   // picks＝戦闘後に選べる回数／ok＝この戦闘でクリアしたマスの文／special＝特別アクセサリーを選べる回数
/* ===== ビンゴパネル（ストラックアウト式）：9マスそれぞれに獲得条件。1マスクリアごとにアクセサリーを1つ選べる。9マス全部で特別アクセサリー → 次のパネルへ（だんだん厳しくなる）。1ゲームの間ずっと続く ===== */
const PANEL_N=9;
const PANEL_LV={lo:1, hi:3.2, step:0.7, max:6};   // パネルk枚目：一番やさしいマス lo+(k-1)*step 〜 一番むずかしいマス hi+(k-1)*step（難しさの上限 max）
const PANEL_MIX={final:2, cum:3, fam:2};   // …／似た条件（文の頭が同じもの。例：「軍師カード「○○」を使う」「1回の攻撃で…」）は1枚に2つまで
const famOf=k=>k.startsWith('c_')?k:(condDef(k)||{text:k}).text.replace(/「[^」]*」/g,'').replace(/[0-9０-９×.]+/g,'').slice(0,7);   // 1枚のパネルに入れる「倒した時に判定」のマスの上限／「累計」のマスの数
const PANEL_CUM_SCALE=0.4;   // 累計の条件の数は、基本の数の1/2.5（1ゲームは5〜6戦しかないため）
const PANEL_CUM_GROW=0.5;   // 累計の条件の数は、パネルが1枚進むごとに基本の数×0.5ずつ増える
/* ★累計の条件（戦闘をまたいで数える。パネルが出てからの合計）：[種類, 基本の数, 文（{n}が数）, 単位] */
const CUM_DEF=[['tac',6,'軍師カードを累計{n}枚使う','枚'],['role',6,'役がついた旗を累計{n}回完成させる（役なしは数えない）','回'],['win',2,'敵を累計{n}体倒す','体'],['atk',8,'一斉攻撃を累計{n}回する','回'],['eq',4,'数字5以上の装備カードを累計{n}枚使う','枚']];
const CUM_MULS=[1,1.5,2,3];   // 同じ種類でも、数を何倍にした条件を作るか（倍が大きいほどむずかしいマス）
let panelMakeNo=1;   // いま作っているパネルの番号
let panel=null;   // {no:何枚目, cells:[{key,lv,ok}], cum:{種類:前の戦闘までの合計}, clear:全部クリアしたか}
let goalToastQ=[], goalToastBusy=false;
/* ★条件をふやす・変える時はここ。キーの形：x_種類_数字…／lv＝難しさ（1やさしい〜6むずかしい）。戦闘の何個目か・ゲームの進み具合に合わせて、近い難しさの条件が出る */
const X_ROLE=[[2,1],[4,2.5],[6,4],[8,5.5]], X_SUPER=[[2,1],[3,2],[4,3],[5,4.5],[6,6]], X_TWO=[[2,3],[3,4.5],[4,6]];
const X_EQ=[[5,1,1],[5,2,2],[5,4,3.5],[8,1,2.5],[8,3,4.5]];   // [装備の数字がこれ以上, 回数, lv]
const X_TT=[[1,1.5],[2,3],[3,4.5]];   // 特定の軍師カードを n枚使う [n, lv]
const X_TAC=[[4,2.5],[6,4.5]], X_KINDS=[[2,1.5],[3,3.5],[4,5.5]], X_SAME=[[2,1.5],[3,3.5],[4,5.5]], X_DMG=[[30,1],[60,2.5],[120,5]];
function allPileCards(){ return [activeDeck,grandDeck,hand,graveyard,stomach,...flags.map(f=>f.cards)].filter(Boolean).flat().filter(Boolean); }
function extraKeys(){
  const k=[]; X_ROLE.forEach(([n])=>k.push('x_role_'+n)); X_SUPER.forEach(([n])=>k.push('x_super_'+n)); X_TWO.forEach(([n])=>k.push('x_two_'+n));
  X_EQ.forEach(([v,n])=>k.push(`x_eq_${v}_${n}`)); X_TAC.forEach(([n])=>k.push('x_tac_'+n)); X_KINDS.forEach(([n])=>k.push('x_kinds_'+n)); X_SAME.forEach(([n])=>k.push('x_same_'+n)); X_DMG.forEach(([n])=>k.push('x_dmg_'+n));
  k.push('x_allsame_1','x_allsame_3','x_hp_90','x_over_15','x_over_2','x_fast_3','x_fast_2','x_long_6');
  k.push('x_parry_1','x_parry_2','x_parry_3','x_ren_1','x_ren_3'); if(FLAG_COUNT>=3) k.push('x_renc_3'); if(FLAG_COUNT>=4) k.push('x_renc_4'); k.push('x_turn_2','x_turn_1','x_low_10','x_hit_2','x_hit_4','x_nohit_0','x_rage_1','x_notac_0');   // 戦い方・プレイスタイルの条件
  const all=allPileCards(); TACTICS_ON.filter(t=>t.type==='alexander'?CHARACTER.blueInf:t.type==='darius'?CHARACTER.redInf:true).forEach(t=>{ const have=all.filter(c=>c.kind==='tactics'&&c.type===t.type).length; if(have>=1) X_TT.forEach(([n])=>{ if(n===1||panelMakeNo>=n+1) k.push(`c_tt:${t.type}_${n}`); }); });   // 特定の軍師カードは「累計」で数える。最初は1枚でよく、パネルが進むと2枚・3枚になる
  return k;
}
function extraDef(key){
  const S=accStat, p=key.split('_'), n=+p[p.length-1], thr=WAVES[stageIndex].threshold, f=a=>a.find(x=>x[0]===n)||[0,3];
  const non=()=>Object.keys(S.roles).filter(k=>k!=='ホスト').reduce((a,k)=>a+S.roles[k],0), sup=()=>Math.max(0,...Object.values(S.super));
  const cnt=(text,get,x,u,lv,extra)=>Object.assign({text,lv,done:()=>get()>=x,prog:`${Math.min(x,get())} / ${x}${u}`},extra||{});
  switch(p[1]){
    case 'role': return cnt(`役がついた旗を${n}回完成させる（役なしは数えない）`,non,n,'回',f(X_ROLE)[1]);
    case 'super': return cnt(`どれかの色のスーパーコンボを×${n}以上まで決める`,sup,n,'',f(X_SUPER)[1],{prog:`×${Math.min(n,sup())} / ×${n}`});
    case 'two': { const g=()=>Object.values(S.super).filter(v=>v>=n).length; return {text:`2色以上で、スーパーコンボを×${n}以上まで決める`,lv:f(X_TWO)[1],done:()=>g()>=2,prog:`${Math.min(2,g())} / 2色`}; }
    case 'eq': { const v=+p[2], x=+p[3], e=X_EQ.find(a=>a[0]===v&&a[1]===x)||[0,0,3], g=()=>v>=8?(S.eq8||0):(S.eq5||0); return cnt(`数字${v}以上の装備カードを${x}枚使う`,g,x,'枚',e[2]); }
    case 'tac': return cnt(`軍師カードを${n}枚使う`,()=>S.tac||0,n,'枚',f(X_TAC)[1]);
    case 'tt': { const cd=cumDef(`c_tt:${p[2]}_1`); if(cd) return cd; const t=TACTICS.find(a=>a.type===p[2]); const g=()=>(S.tacBy&&S.tacBy[p[2]])||0; return cnt(`軍師カード「${t?t.name:p[2]}」を${n}枚使う`,g,n,'枚',f(X_TT)[1]); }
    case 'kinds': return {text:`1回の攻撃で、違う役の旗を${n}種類以上そろえる`,lv:f(X_KINDS)[1],done:()=>S.maxKinds>=n};
    case 'same': return {text:`同じ役の旗を${n}つ以上そろえた状態で攻撃する`,lv:f(X_SAME)[1],done:()=>S.maxSame>=n};
    case 'dmg': { const q=Math.round(thr*n/100); return {text:`1回の攻撃で敵に${q}以上のダメージを与える`,lv:f(X_DMG)[1],done:()=>S.maxDealt>=q,prog:`最高 ${Math.min(q,S.maxDealt)} / ${q}`}; }
    case 'allsame': return n===3?{text:'全部の旗の象徴色（旗の色）をそろえた攻撃を、3回連続でする',lv:6,done:()=>(S.maxSameRun||0)>=3,prog:`${Math.min(3,S.maxSameRun||0)} / 3回`}:{text:'全部の旗の象徴色（旗の色）をそろえて攻撃する',lv:4.5,done:()=>!!S.allSame};
    case 'parry': return cnt(`パリィを${n}回成功させる（役が揃うのと同じタイミングで来た敵の妨害をはじく）`,()=>S.parry||0,n,'回',f([[1,2],[2,3.5],[3,5]])[1]);
    case 'ren': return cnt(`連撃を${n}回成功させる（つながるたびに、攻撃力が×1.5・×2・×2.5…と増える）`,()=>S.ren||0,n,'回',n>=3?4:2.5);
    case 'renc': return cnt(`${n}つの旗を、連撃でつなげる（完成順に、最後の数字と次の最初の数字を、同数か連番にする）`,()=>S.renChain||0,n,'つ',n>=4?6:4.5);
    case 'turn': { const base=FLAG_COUNT*3, lim=base+n; return {text:`${lim}ターン以内に、旗を全部完成させて攻撃する`,lv:n===1?4.5:2.5,done:()=>(S.minAtkTurn==null?99:S.minAtkTurn)<=lim,prog:(S.minAtkTurn!=null&&S.minAtkTurn<99)?`最短 ${S.minAtkTurn}ターン`:''}; }
    case 'low': return {text:'体力が1割以下まで減っても、耐えて敵を倒す',lv:6,final:true,done:()=>S.minHp<=0.1,prog:`最低体力 ${Math.round(S.minHp*100)}%`};
    case 'hit': { const g=()=>Object.keys(S.evHit||{}).filter(k=>k!=='rage').reduce((a,k)=>a+S.evHit[k],0); return cnt(`敵の妨害わざ（封鎖・毒・ボムなど）を${n}回受ける`,g,n,'回',n>=4?3:1.5); }
    case 'nohit': return {text:'敵の妨害わざを1回も受けずに敵を倒す（パリィではじくのはOK）',lv:3.5,final:true,done:()=>Object.keys(S.evHit||{}).filter(k=>k!=='rage').every(k=>!S.evHit[k])};
    case 'rage': return {text:'敵が激怒（攻撃力×2）しても、耐えて敵を倒す',lv:2.5,final:true,done:()=>((S.evHit||{}).rage||0)>=1};
    case 'notac': return {text:'軍師カードを1枚も使わずに敵を倒す',lv:4,final:true,done:()=>(S.tac||0)===0};
    case 'hp': return {text:'体力が90%を切らずに敵を倒す',lv:3.5,final:true,done:()=>S.minHp>=0.9,prog:`最低体力 ${Math.round(S.minHp*100)}%`};
    case 'over': { const m=n===15?1.5:2; return {text:`攻撃前の敵の残り体力の${m}倍以上のダメージで倒す`,lv:m===1.5?3:4.5,final:true,done:()=>(S.overMax||0)>=m}; }
    case 'fast': return {text:`${n}回以内の攻撃で敵を倒す`,lv:n===3?3:4.5,final:true,done:()=>totalWaves-S.w0<=n};
    case 'long': return {text:`攻撃を${n}回以上かけてから敵を倒す`,lv:4,final:true,done:()=>totalWaves-S.w0>=n,prog:`${totalWaves-S.w0} 回目`};
  }
  return null;
}
function condDef(key){   // 条件のキー→内容。'a:○○'＝アクセサリー○○の元々の条件、'x_…'＝上の追加条件
  if(!key) return null;
  if(key.startsWith('c_')) return cumDef(key);
  let g;
  if(key.startsWith('a:')){ const id=key.slice(2); g=goalDef(ACC_DEFS_ALL.find(d=>d.id===id)||{id}); if(g&&g.lv==null) g.lv={easy:1.5,mid:3.5,hard:5.5}[g.tier]||3; return g; }
  return extraDef(key);
}
function condPool(){   // 出せる条件の全部（同じ文の条件は1つにまとめる）
  const out=[], seen=new Set();
  const add=key=>{ if(/^a:(blade|super15|super2)_/.test(key)) return; const g=condDef(key); if(!g||seen.has(g.text)) return;   // 色を指定するスーパーコンボの条件は出さない（「どれかの色で」の条件だけ出す）
   if(/軍師/.test(g.text)&&!CHARACTER.tactics) return; if(/スーパーコンボ/.test(g.text)&&(!CHARACTER.combo||(/2色/.test(g.text)&&GAME_COLORS.length<2))) return; if(/装備カード/.test(g.text)&&!CHARACTER.equipment) return; if(/象徴色/.test(g.text)&&!CHARACTER.combo) return; seen.add(g.text); out.push({key,g}); };
  ACC_DEFS.filter(d=>!d.color||GAME_COLORS.includes(d.color)).forEach(d=>add('a:'+d.id));
  ['gold_s','gold_m','gold_l'].forEach(id=>add('a:'+id));
  extraKeys().forEach(add);
  return out;
}
const condOff=()=>isWeakBody()||introOn;   // ミジンコの時は、アクセサリー獲得条件は出さない
const panelRange=no=>{ const lo=Math.min(PANEL_LV.max-1,PANEL_LV.lo+(no-1)*PANEL_LV.step), hi=Math.min(PANEL_LV.max,PANEL_LV.hi+(no-1)*PANEL_LV.step); return [lo,Math.max(lo+0.5,hi)]; };
function cumBattleVal(kind){ const S=accStat; if(S.folded) return 0;
  switch(kind){ case 'tac': return S.tac||0; case 'role': return Object.keys(S.roles||{}).filter(k=>k!=='ホスト').reduce((a,k)=>a+S.roles[k],0); case 'win': return S.won||0; case 'atk': return Math.max(0,totalWaves-(S.w0||0)); case 'eq': return S.eq5||0; }
  if(kind.startsWith('tt:')) return (S.tacBy&&S.tacBy[kind.slice(3)])||0;
  return 0; }
const cumVal=kind=>((panel&&panel.cum&&panel.cum[kind])||0)+cumBattleVal(kind);
function cumDef(key){ const p=key.split('_'), kind=p[1], n=+p[2];
  if(kind&&kind.startsWith('tt:')){ if(!n) return null; const ty=kind.slice(3), t=TACTICS.find(a=>a.type===ty); if(!t) return null; const lv=(X_TT.find(a=>a[0]===n)||[0,3])[1]; return {text:`軍師カード「${t.name}」を累計${n}枚使う`,cum:true,lv,done:()=>cumVal(kind)>=n,prog:`${Math.min(n,cumVal(kind))} / ${n}枚`}; }
  const d=CUM_DEF.find(x=>x[0]===kind); if(!d||!n) return null;
  return {text:d[2].replace('{n}',n),cum:true,done:()=>cumVal(kind)>=n,prog:`${Math.min(n,cumVal(kind))} / ${n}${d[3]}`}; }
function cumAllowed(kind){ return kind==='tac'?!!CHARACTER.tactics:kind==='eq'?!!CHARACTER.equipment:true; }
function makePanel(no){   // パネルを1枚作る：難しさを lo→hi に並べた9マスに、近い難しさの条件を1つずつ入れる
  panelMakeNo=no; const [lo,hi]=panelRange(no), used=new Set(), cells=[];
  const battle=condPool().filter(x=>!(x.g.done&&!x.g.final&&x.g.done()));
  const cum=[]; CUM_DEF.filter(d=>d[0]!=='win'&&d[0]!=='atk'&&cumAllowed(d[0]))   // 「敵を累計○体倒す」「一斉攻撃を累計○回」は無理があるので、新しく出さない（保存済みのパネルでは今までどおり数える）
    .forEach(d=>CUM_MULS.forEach((m,mi)=>{ const n=Math.max(1,Math.round(d[1]*PANEL_CUM_SCALE*m*(1+PANEL_CUM_GROW*(no-1)))); if(!cum.some(x=>x.key===`c_${d[0]}_${n}`)) cum.push({key:`c_${d[0]}_${n}`,kind:d[0],lv:lo+(hi-lo)*mi/(CUM_MULS.length-1)}); }));
  /* 最初のパネルには累計のマスを出さない（詰まるため） */ const cumSlots=new Set(no<=1?[]:shuffle([0,1,2,3,4,5,6,7,8]).slice(0,PANEL_MIX.cum)); let finals=0; const cumKinds=new Set(), fam={};
  for(let i=0;i<PANEL_N;i++){
    const t=lo+(hi-lo)*i/(PANEL_N-1);
    if(cumSlots.has(i)){ const c=cum.filter(x=>!cumKinds.has(x.kind)).sort((a,b)=>Math.abs(a.lv-t)-Math.abs(b.lv-t)).slice(0,3); if(c.length){ const x=c[Math.floor(Math.random()*c.length)]; cumKinds.add(x.kind); used.add(cumDef(x.key).text); cells.push({key:x.key,lv:+t.toFixed(2),ok:false}); continue; } }
    let near=[], w=0.6;
    for(let k=0;k<8&&!near.length;k++,w+=0.5) near=battle.filter(x=>!used.has(x.g.text)&&(fam[famOf(x.key)]||0)<PANEL_MIX.fam&&(!x.g.final||finals<PANEL_MIX.final)&&Math.abs((x.g.lv||3)-t)<=w);
    if(!near.length) near=battle.filter(x=>!used.has(x.g.text)&&(fam[famOf(x.key)]||0)<PANEL_MIX.fam);
    if(!near.length) near=battle.filter(x=>!used.has(x.g.text));
    if(!near.length) break;
    const x=near[Math.floor(Math.random()*near.length)]; used.add(x.g.text); if(x.g.final) finals++; fam[famOf(x.key)]=(fam[famOf(x.key)]||0)+1;
    cells.push({key:x.key,lv:+t.toFixed(2),ok:false});
  }
  return {no,cells:shuffle(cells),cum:{},clear:false};
}
function ensurePanel(){ if(condOff()||introNoAcc()) return false; if(!panel||!panel.cells||!panel.cells.length){ panel=makePanel(1); panelNew=true; } return true; }
let panelNew=false;   // 新しいパネルが出たところ（戦闘の最初にパネルを大きく見せる）
function foldPanelBattle(){   // 戦闘が終わった時：この戦闘の数を、パネルの累計に足す
  if(!panel||accStat.folded) return; panel.cum=panel.cum||{}; CUM_DEF.forEach(d=>{ panel.cum[d[0]]=(panel.cum[d[0]]||0)+cumBattleVal(d[0]); }); Object.keys(accStat.tacBy||{}).forEach(ty=>{ panel.cum['tt:'+ty]=(panel.cum['tt:'+ty]||0)+cumBattleVal('tt:'+ty); }); accStat.folded=true; }
function checkGoalAnnounce(final){   // 攻撃のたび・戦闘が終わった時に、パネルのマスを判定。クリアしたマス1つにつき、戦闘後にアクセサリーを1つ選べる
  if(condOff()||introNoAcc()||inPrep){ return; }
  if(!ensurePanel()) return;
  panel.cells.forEach(c=>{ if(c.ok) return; const g=condDef(c.key); if(!g) return; if(g.final&&!final) return; let d=false; try{ d=g.done(); }catch(e){} if(!d) return;
    c.ok=true; accCond.picks++; accCond.ok.push(g.text); goalToastQ.push(`🎯 マス「${g.text}」クリア！\n戦闘後にアクセサリーを1つ選べます`); });
  if(!panel.clear&&panel.cells.every(c=>c.ok)){ panel.clear=true; accCond.special=(accCond.special||0)+1; goalToastQ.push(`🏆 パネル${panel.no}枚目を全部クリア！\n戦闘後に特別なアクセサリーを選べます`); }
  runGoalToast(); try{ renderCondBar(); }catch(e){}
}
function runGoalToast(){
  if(goalToastBusy||!goalToastQ.length) return;
  goalToastBusy=true;
  let el=document.getElementById('goalToast');
  if(!el){ el=document.createElement('div'); el.id='goalToast'; el.style.cssText='position:fixed;left:50%;top:calc(var(--st) + 4px);transform:translateX(-50%);z-index:9999;width:max-content;max-width:92vw;box-sizing:border-box;background:rgba(20,16,8,.94);border:2px solid var(--gold,#e8c050);color:#fff;border-radius:10px;padding:6px 12px;font-size:12px;line-height:1.4;font-weight:700;text-align:center;white-space:pre-line;box-shadow:0 4px 18px rgba(0,0,0,.6);pointer-events:none;opacity:0;transition:opacity .25s'; document.body.appendChild(el); }
  el.textContent=goalToastQ.shift(); el.style.opacity='1';
  try{ playSfx('reward'); }catch(e){}
  setTimeout(()=>{ el.style.opacity='0'; setTimeout(()=>{ goalToastBusy=false; runGoalToast(); },300); },2600);
}
function startBattleGoals(){ lanternUsed=false; accStat=blankBattleStat(); accStat.minHp=playerHpMax?playerHp/playerHpMax:1; accStat.turn0=turnCounter; accStat.w0=totalWaves;
  accCond={n:0,cur:null,picks:0,used:[],ok:[],special:0}; goalToastQ=[]; lastSpecMax=null;
  if(introNoAcc()||condOff()){ try{ renderCondBar(); }catch(e){} return; }
  if(panel&&panel.clear){ panel=makePanel(panel.no+1); panelNew=true; }   // 前のパネルを全部クリアしていたら、次の（もっと厳しい）パネルへ
  ensurePanel();
  try{ renderCondBar(); }catch(e){}
  try{ let tries=0; const show=()=>{ const blocked=[...document.querySelectorAll('.modal-bg')].some(e=>getComputedStyle(e).display!=='none'); if(blocked&&++tries<200){ setTimeout(show,300); return; }
      if(panelNew){ panelNew=false; showPanel(); } else { const left=panel.cells.filter(c=>!c.ok).length; bigFx('🎯',`パネル${panel.no}枚目`,`残り${left}マス（タップで確認）`,false,2200); } };
    setTimeout(show,500); }catch(e){}   // 山札の選択・敵ランキング（戦闘開始）など、画面が開いている間は出さない。全部閉じてから出す
}
function panelCellHtml(c){ const g=condDef(c.key); if(!g) return ''; const tag=g.cum?'<span class="pn-tag cum">累計</span>':g.final?'<span class="pn-tag fin">倒した時</span>':'<span class="pn-tag">1戦で</span>';
  return `<div class="pn-cell${c.ok?' ok':''}">${tag}<div class="pn-t">${g.text}</div>${!c.ok&&g.prog?`<div class="pn-p">${(inPrep&&!g.cum)?'次の戦いで最初から':g.prog}</div>`:''}${c.ok?'<div class="pn-stamp">CLEAR</div>':''}</div>`; }
function showPanel(){   // パネル（3×3）を大きく見せる
  if(!panel) return; document.getElementById('panelModal')?.remove();
  const k=panel.cells.filter(c=>c.ok).length, bg=document.createElement('div'); bg.className='modal-bg'; bg.id='panelModal'; bg.style.cssText='display:flex;z-index:10000';
  bg.innerHTML=`<div class="reward-box pn-box"><div class="reward-title">🎯 アクセサリー獲得パネル ${panel.no}枚目</div><div class="reward-sub">クリア ${k} / ${panel.cells.length}　／　1マスごとにアクセサリーを1つ選べる<br>🏆 全部クリアで特別なアクセサリー → 次のパネルへ</div><div class="pn-grid">${panel.cells.map(panelCellHtml).join('')}</div><button class="btn" id="pnClose" style="margin-top:10px;width:100%">閉じる</button>${panel.clear?'':'<button class="btn" id="pnSkip" style="margin-top:8px;width:100%;background:linear-gradient(180deg,#5a5a66,#34343c);color:#fff;font-size:13px">⏭ このパネルをスキップする</button>'}</div>`;
  document.body.appendChild(bg); bg.querySelector('#pnClose').onclick=()=>bg.remove(); bg.addEventListener('click',e=>{ if(e.target===bg) bg.remove(); });
  { const sk=bg.querySelector('#pnSkip'); if(sk) sk.onclick=()=>{ document.getElementById('confirmModal').style.zIndex=10050; showConfirm(`次のシート（パネル${panel.no+1}枚目）に移行しますか？\n\n・条件は、今よりもっと難しくなります\n・このパネルを全部クリアした時の賞品（特別なアクセサリー）は、手に入りません\n・クリア済みのマスで選べるアクセサリーは、そのままもらえます`,()=>{
      const from=panel.no; panel=makePanel(from+1); panel.skipped=(panel.skipped||0)+1; panelNew=false; try{ dlog('panel_skip',{from,to:panel.no}); }catch(e){}
      hint(`⏭ パネル${from}枚目をスキップして、${panel.no}枚目に進んだ。`,true); try{ renderCondBar(); }catch(e){} try{ if(inPrep) refreshPrep(); }catch(e){} showPanel(); }); }; }
}
let condBarSig='', cbKeys='', cbAnim=null;
const CB_SPEED=55;   // 獲得条件の文字が流れる速さ（px/秒）
function renderCondBar(){   // 戦闘中は、パネルの未達成の条件を1行で流す（流れ終わると次の条件。タップでも次へ）
  const el=document.getElementById('condBar'); if(!el) return;
  if(condOff()||introNoAcc()||inPrep||gameEnded||!panel){ el.style.display='none'; condBarSig=''; cbKeys=''; if(cbAnim){ cbAnim.cancel(); cbAnim=null; } return; }
  const left=panel.cells.filter(c=>!c.ok).map(c=>({c,g:condDef(c.key)})).filter(x=>x.g), k=panel.cells.length-left.length;
  const tagOf=g=>g.cum?'<span class="pn-tag cum">累計</span>':g.final?'<span class="pn-tag fin">倒した時</span>':'<span class="pn-tag">1戦で</span>';
  const items=left.length?left.map(x=>`${tagOf(x.g)} <span class="cb-t">${x.g.text}</span>${x.g.prog?`　<span class="cb-p">${x.g.prog}</span>`:''}`):['<span class="cb-t">🏆 パネル全部クリア！ 戦闘後に特別なアクセサリーを選べます</span>'];
  const keys=left.map(x=>x.c.key).join('|');
  el.style.display='';
  if(!el.querySelector('.cb-view')){ el.innerHTML='<span class="cb-head"></span><div class="cb-view"><span class="cb-run"></span></div><span class="cb-idx"></span>'; cbKeys=''; el.onclick=()=>cbNext(); }
  el.querySelector('.cb-head').textContent=`🎯${k}/${panel.cells.length}${accCond.picks>0?` 🎁${accCond.picks}`:''}${accCond.special>0?' 🏆':''}`;
  el._items=items;
  const sig=items.join('');
  if(keys!==cbKeys||!cbAnim||sig!==el._sig){ cbKeys=keys; el._sig=sig; cbPlay(); }   // 条件や進み具合が変わったら、流れの位置はそのまま文字だけ差し替える
}
function cbPlay(jump){   // 未達成の条件を、間をあけずに右→左へ流し続ける（最後まで行ったら最初に戻る）
  const el=document.getElementById('condBar'); if(!el||!el._items) return;
  const items=el._items, run=el.querySelector('.cb-run'), view=el.querySelector('.cb-view'), idx=el.querySelector('.cb-idx');
  if(!view.clientWidth){ clearTimeout(el._rt); el._rt=setTimeout(()=>cbPlay(jump),300); return; }   // まだ画面に出ていない（幅が測れない）時は、出てから流し始める
  let keep=0; if(cbAnim){ try{ keep=cbAnim.currentTime||0; }catch(e){} cbAnim.cancel(); cbAnim=null; }
  idx.textContent=items.length>1?`残${items.length}`:'';
  const W=view.clientWidth||200, one=items.map(h=>`<span class="cb-it">${h}</span>`).join('');
  run.innerHTML=one; const T1=run.scrollWidth||200;   // 1周ぶんの幅（条件のあいだの余白つき）
  run.innerHTML=one.repeat(Math.max(2,Math.ceil((W+T1)/T1)+1));
  const offs=[...run.children].slice(0,items.length).map(n=>n.offsetLeft), dur=Math.max(2500,T1/CB_SPEED*1000);
  el._offs=offs; el._T1=T1; el._dur=dur;
  try{ cbAnim=run.animate([{transform:'translateX(0)'},{transform:`translateX(${-T1}px)`}],{duration:dur,iterations:Infinity,easing:'linear'}); cbAnim.currentTime=(jump!=null?jump:keep)%dur; }catch(e){ cbAnim=null; }
}
function cbNext(){   // タップ：いま左端にある条件の、次の条件の頭まで送る
  const el=document.getElementById('condBar'); if(!el||!el._items||!cbAnim) return;
  const offs=el._offs||[], T1=el._T1||1, dur=el._dur||1, pos=(((cbAnim.currentTime||0)%dur)/dur)*T1;
  let n=offs.find(o=>o>pos+4); if(n==null) n=T1;
  cbAnim.currentTime=(n/T1)*dur%dur;
}
/* ===== プレイ記録の送信（公開版のみ。個人情報は送らない。受け取り側は server/collect.php） ===== */
const LOG_URL='/api/collect';   // ★受け取りサーバーのURL。空文字にすると送信しない
const LOG_ON=()=>{ try{ return !!LOG_URL && /^https?:$/.test(location.protocol) && !window.claude && localStorage.getItem('soloSiegeNoLog')!=='1'; }catch(e){ return false; } };
function logPid(){ try{ let p=localStorage.getItem('soloSiegePid'); if(!p){ p=Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,10); localStorage.setItem('soloSiegePid',p); } return p; }catch(e){ return 'x'; } }
let _logLeaveAt=0;
function sendRunLog(reason){
  try{
    if(!LOG_ON()||!dbgLog.length) return;
    let gi=-1; for(let i=dbgLog.length-1;i>=0;i--){ if(dbgLog[i].type==='game_start'){ gi=i; break; } }
    if(gi<0) return;
    const leave=(reason==='leave');
    if(leave){ const now=Date.now(); if(now-_logLeaveAt<30000) return; _logLeaveAt=now; }
    let ents=dbgLog.slice(gi).map(e=>{ const c=Object.assign({},e); if(c.type==='place_try') delete c.state; if(c.type==='game_start') delete c.balance; return c; });
    ents=ents.slice(leave?-120:-900);
    const body=JSON.stringify({v:1,pid:logPid(),run:dbgLog[gi].time||'',reason:reason,character:(CHARACTER&&CHARACTER.id)||'',stage:stageIndex+1,ua:navigator.userAgent,entries:ents});
    fetch(LOG_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body:body,keepalive:leave&&body.length<60000}).catch(()=>{});
  }catch(e){}
}
document.addEventListener('visibilitychange',()=>{ try{ if(document.visibilityState==='hidden'&&!gameEnded) sendRunLog('leave'); }catch(e){} });
(function(){ try{ const n=document.getElementById('titleLogNote'); if(!n) return; if(LOG_ON()) n.style.display='';
  const o=document.getElementById('logOptOut'); if(o) o.onclick=ev=>{ ev.preventDefault(); try{ localStorage.setItem('soloSiegeNoLog','1'); }catch(e){} n.textContent='送信を止めました'; }; }catch(e){} })();
function recordRunResult(reason){ try{ sendRunLog(reason); }catch(e){} }
function renderAccStrip(){
  const el=document.getElementById('accStrip'); if(!el) return;
  let h='';
  for(let i=0;i<Math.max(3,ACC_SLOTS);i++){   // 枠が0の体でも、点線の空き枠を3つ出す（ここに何か入ると分かるように）
    const aid=accEq[i], o=aid&&accOwned.find(x=>x.aid===aid), d=o&&accDef(o.id);
    h+=d?`<div class="as on" data-id="${d.id}"><span class="ai">${accIconHtml(d).replace(/font-size:24px/,'font-size:22px')}</span><span class="an">${d.name}</span></div>`:'<div class="as"></div>';
  }
  if(el.__h===h&&el.childElementCount) return;   // 中身が前と同じなら、作り直しも盤面の合わせ直しもしない（描画のたびに重かった）
  el.__h=h;
  el.innerHTML=h; try{ fitBoardSize(); }catch(e){}   // 右のアクセサリー欄の幅が変わったら盤面も合わせ直す
  el.querySelectorAll('.as').forEach(x=>{ const d=x.dataset.id&&accDef(x.dataset.id); x.onclick=e=>{ e.stopPropagation(); if(d) showAccInfo(d); else openAccModal(); }; });   // 付けている物はタップで説明、空きは装備画面
}
function showAccInfo(d){
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.zIndex=300;
  bg.innerHTML=`<div class="modal" style="text-align:center"><div class="acc-ico" style="font-size:34px">${accIconHtml(d)}</div><h2 style="margin:6px 0 4px">${d.name}</h2><div style="font-size:13px;line-height:1.7;margin-bottom:14px">${d.desc}</div><button class="btn primary">とじる</button></div>`;
  bg.querySelector('button').onclick=()=>bg.remove(); bg.onclick=e=>{ if(e.target===bg) bg.remove(); };
  document.body.appendChild(bg);
}
function accIconHtml(d){ return d.icon.startsWith('<')?d.icon:`<span style="font-size:24px;line-height:1">${d.icon}</span>`; }
function accEquip(aid,cont){
  if(accEq.includes(aid)) return true;
  if(accEq.length>=ACC_SLOTS) return false;
  const o=accOwned.find(x=>x.aid===aid);
  if(o && o.id==='del3' && !o.del){ startDeleteCards(o,cont); return true; }
  if(o && o.id.startsWith('add3_') && !o.defs){ startAddCards(o,cont); return true; }
  accEq.push(aid); applyAcc(o); syncSeal(); return true;
}
function accUnequip(aid){ const o=accOwned.find(x=>x.aid===aid); accEq=accEq.filter(a=>a!==aid); unapplyAcc(o); syncSeal(); }
let hpGlassSave=null;
function recalcHpMax(){
  const base=CHARACTER.hp||100;
  let mu=1; if(hasAcc('hp_x2')) mu=1+accX(); else if(hasAcc('hp_x15')) mu=1+0.5*accX();
  if(hasAcc('hp_scarf')) mu*=1+99*accX();
  const m=Math.round(base*mu)+hpBonus;
  const old=playerHpMax;
  if(hasAcc('glass')){ if(!hpGlassSave) hpGlassSave={max:old,hp:playerHp}; playerHpMax=1; playerHp=1; return; }
  if(hpGlassSave){ const d=Math.max(0,m-hpGlassSave.max); playerHpMax=m; playerHp=Math.max(1,Math.min(m,hpGlassSave.hp+d)); hpGlassSave=null; return; }
  playerHpMax=m; playerHp=m>old?playerHp+(m-old):Math.min(playerHp,m);
}
function activeColorList(){ return ALL_GAME_COLORS.filter(c=>!hasAcc(c+'_out')); }   // 色封じのリング：付けている色は使えない
// 着脱で山札に増減したカードを、見た目で知らせる
function showAccDelta(title, cards, accName){
  if(!cards||!cards.length) return;
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10001';
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">${title}</div><div class="reward-sub">${accName}</div><div class="cardgrid" id="adCards" style="margin-top:8px;max-height:46vh"></div><button class="btn" id="adOk" style="margin-top:12px;width:100%">OK</button></div>`;
  document.body.appendChild(bg);
  const g=bg.querySelector('#adCards'); cards.forEach(c=>{ try{ const e=cardEl(c,true); e.classList.add('db-card'); g.appendChild(e); }catch(_){} });
  bg.querySelector('#adOk').onclick=()=>bg.remove();
}
function applyAcc(o){
  if(!o) return;
  const dAdd=[]; const nm=(accDef(o.id)||{}).name||'';
  if(o.id==='hp_scarf' && !o.addUids){ o.addUids=[]; for(let i=0;i<10;i++){ const c={kind:'tactics',type:'blank',name:'白紙',short:'白紙',uid:uid(),inDeck:true}; deckUids.add(c.uid); o.addUids.push(c.uid); activeDeck.push(c); dAdd.push(c); } shuffle(activeDeck); }
  if(o.id==='hp_x15'||o.id==='hp_x2'||o.id==='hp_scarf'||o.id==='glass'||o.id==='double_x') recalcHpMax();
  if(o.id==='del3' && o.del){
    o.held=[];
    [activeDeck,grandDeck,hand,graveyard,pendingRewardCards].forEach(arr=>{ for(let i=arr.length-1;i>=0;i--) if(o.del.includes(arr[i].uid)) o.held.push(arr.splice(i,1)[0]); });
    showAccDelta('山札から外れたカード', o.held.slice(), nm);
  }
  if(o.id.startsWith('add3_') && o.defs){
    o.addUids=[];
    o.defs.forEach(d=>{ const c=Object.assign({},d,{uid:uid(),inDeck:true}); deckUids.add(c.uid); o.addUids.push(c.uid); activeDeck.push(c); dAdd.push(c); });
    shuffle(activeDeck);
  }
  if(dAdd.length) showAccDelta('山札に加わったカード', dAdd, nm);
}
function unapplyAcc(o){
  if(!o) return;
  const dRem=[]; const nm=(accDef(o.id)||{}).name||'';
  if(o.id==='hp_scarf' && o.addUids){
    const U=new Set(o.addUids);
    [activeDeck,grandDeck,hand,graveyard,pendingRewardCards].forEach(arr=>{ for(let i=arr.length-1;i>=0;i--) if(U.has(arr[i].uid)) arr.splice(i,1); });
    U.forEach(u=>deckUids.delete(u)); o.addUids=null;
  }
  if(o.id==='hp_x15'||o.id==='hp_x2'||o.id==='hp_scarf'||o.id==='glass'||o.id==='double_x') recalcHpMax();
  if(o.id==='pocket' && pocket && !accOwned.some(x=>x!==o&&x.id==='pocket'&&accEq.includes(x.aid))){ activeDeck.push(pocket); pocket=null; shuffle(activeDeck); hint('👝 ポケットのカードが山札に戻った。'); }
  if(o.id==='del3' && o.held){ const back=o.held.slice(); o.held.forEach(c=>activeDeck.push(c)); o.held=null; shuffle(activeDeck); showAccDelta('山札に戻ったカード', back, nm); }
  if(o.id.startsWith('add3_') && o.addUids){
    const U=new Set(o.addUids);
    [activeDeck,grandDeck,hand,graveyard,pendingRewardCards].forEach(arr=>{ for(let i=arr.length-1;i>=0;i--) if(U.has(arr[i].uid)) dRem.push(arr.splice(i,1)[0]); });
    U.forEach(u=>deckUids.delete(u)); o.addUids=null;
  }
  if(dRem.length) showAccDelta('山札から外れたカード', dRem, nm);
}
function sealPick(uid,want){ let h=0; for(const ch of String(uid)) h=(h*31+ch.charCodeAt(0))>>>0; return want[h%want.length]; }   // 封じられた色のカードが変わる先は、カードごとに固定（付け直しても同じ色になる）
let sealMap={};   // 封じの指輪で色が変わったカード：uid → {from:元の色, to:変わった先の色}
function syncSeal(){
  const want=activeColorList(), arrs=()=>[activeDeck,grandDeck,hand,graveyard,pendingRewardCards];
  const same=want.length===GAME_COLORS.length && want.every((c,i)=>GAME_COLORS[i]===c);
  if(!same){ GAME_COLORS.length=0; want.forEach(c=>GAME_COLORS.push(c)); }
  if(sealedCards.length){ sealedCards.forEach(c=>grandDeck.push(c)); sealedCards=[]; }   // 以前の仕組み（カードを取り除く）で保管されていたカードは、山札に戻す
  const cand=c=>c && (c.kind==='troop'||c.kind==='monster') && !c.mixed && c.color && ALL_GAME_COLORS.includes(c.color);
  const live=new Set();
  arrs().forEach(arr=>{ arr.forEach(c=>{ if(!cand(c)) return; live.add(c.uid);
    const e=sealMap[c.uid];
    if(e){
      if(c.color!==e.to){ delete sealMap[c.uid]; }   // 途中で別の効果で色が変わったカードは、そこで指輪の効果は終わり（外しても元の色には戻らない）
      else if(want.includes(e.from)){ c.color=e.from; delete sealMap[c.uid]; return; }   // 指輪を外した：元の色に戻る
      else if(want.includes(e.to)) return;   // まだ封じられたまま、変わった先の色のまま
    }
    if(!want.includes(c.color) && want.length){ const from=(sealMap[c.uid]&&sealMap[c.uid].from)||c.color, to=sealPick(c.uid,want); c.color=to; sealMap[c.uid]={from,to}; }   // 封じられた色のカードは、ほかの色に変わる（カードごとに決まった色）
  }); });
  [typeof stomach!=='undefined'?stomach:[],pocket?[pocket]:[]].forEach(arr=>(arr||[]).forEach(c=>{ if(c) live.add(c.uid); }));
  Object.keys(sealMap).forEach(u=>{ if(!live.has(+u) && !live.has(u) && !flags.some(f=>f.cards.some(c=>c&&String(c.uid)===String(u)))) delete sealMap[u]; });   // 山札交換などでなくなったカードは、もう対象ではない
}
function purgeDeleted(){
  try{ syncSeal(); }catch(e){}   // 封じの指輪をつけたまま新しく増えたカードも、ここで色を変える
  const bad=c=>!c || deletedUids.has(c.uid) || (c.color && (c.kind==='troop'||c.kind==='monster') && !c.mixed && !GAME_COLORS.includes(c.color));
  activeDeck=activeDeck.filter(c=>!bad(c)); grandDeck=grandDeck.filter(c=>!bad(c));
  hand=hand.filter(c=>!bad(c)); graveyard=graveyard.filter(c=>!bad(c)); pendingRewardCards=pendingRewardCards.filter(c=>!bad(c));
  [...deckUids].forEach(u=>{ if(deletedUids.has(u)) deckUids.delete(u); });
  const all=[...activeDeck,...grandDeck,...hand,...graveyard,...pendingRewardCards,...sealedCards,...(pocket?[pocket]:[]),...accOwned.flatMap(o=>o.held||[])]; const live=new Set(all.map(c=>c.uid));
  [...deckUids].forEach(u=>{ if(!live.has(u) && !flags.some(f=>f.cards.some(c=>c&&c.uid===u))) deckUids.delete(u); });
}
