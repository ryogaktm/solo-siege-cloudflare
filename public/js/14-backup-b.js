/* ===== セーブデータのバックアップ（Claudeのアーティファクトで開いた時だけ有効。端末のデータが消えても復元できる） ===== */
(function(){
  if(window.__SSDEBUG||!(window.claude&&claude.use)) return;
  const FRESH_KEYS=['soloSiegeMons','soloSiegeHighScore2','soloSiegeSave1','soloSiegeSel','soloSiegeAlienSeen','soloSiegeWinStreak'];
  const keys=()=>{ try{ return Object.keys(localStorage).filter(k=>k.indexOf('soloSiege')===0&&k!=='soloSiegeDebugLog'); }catch(e){ return []; } };
  const snap=()=>{ const o={}; keys().forEach(k=>{ try{ o[k]=localStorage.getItem(k); }catch(e){} }); return o; };
  (async()=>{
    try{
      const db=await claude.use('db'), user=await claude.use('user'); if(!db||!user) return;
      const id=await user.id(); const doc=db.collection('data/users/'+id).doc('solosiege');
      const local=snap();
      const fresh=!keys().some(k=>FRESH_KEYS.some(f=>k.indexOf(f)===0));
      if(fresh){
        const s=await doc.get(); const raw=s.exists&&s.data()&&s.data().kv;
        if(raw){
          const rv=JSON.parse(raw); const n=Object.keys(rv).length;
          let done=false; try{ done=sessionStorage.getItem('soloSiegeRestored')==='1'; }catch(e){}
          if(n&&!done){ Object.keys(rv).forEach(k=>{ try{ localStorage.setItem(k,rv[k]); }catch(e){} }); try{ sessionStorage.setItem('soloSiegeRestored','1'); }catch(e){} location.reload(); return; }
        }
      }
      let last='';
      const tick=async()=>{ try{ const cur=JSON.stringify(snap()); if(cur!==last && Object.keys(JSON.parse(cur)).some(k=>FRESH_KEYS.some(f=>k.indexOf(f)===0))){ await doc.set({kv:cur,t:Date.now()}); last=cur; } }catch(e){} };
      setInterval(tick,5000); tick();
      let lastLog='';
      const logDoc=db.collection('logs').doc('latest');
      const logTick=async()=>{ try{ const raw=localStorage.getItem('soloSiegeDebugLog')||''; if(!raw||raw===lastLog) return; let arr=JSON.parse(raw); arr=arr.slice(-300); await logDoc.set({log:JSON.stringify(arr),n:arr.length,t:new Date().toISOString()}); lastLog=raw; }catch(e){} };
      setInterval(logTick,10000); logTick();
    }catch(e){}
  })();
})();
