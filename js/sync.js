/* Keeps two devices in step through worker.js. Needs no account, only a code from each device. */
(function(){
  var API   = '/api/sync/';
  var KEYS  = ["mathmap_progress","mathmap_activity","mathmap_prac",
               "mathmap_notes_order","mathmap_global_scroll","mathmap_gami",
               "gami_read_pos","mwg_work","mwg_route","mwg_seen","mwg_library"];
  var LS_ME='mathmap_sync_me', LS_GROUP='mathmap_sync_group',
      LS_BASE='mathmap_sync_base', LS_REV='mathmap_sync_rev', LS_WHEN='mathmap_sync_when',
      LS_TOUCH='mathmap_sync_touched';   
  var ALPHA='ABCDEFGHJKMNPQRSTUVWXYZ23456789';   
  function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  function del(k){ try{ localStorage.removeItem(k); }catch(e){} }
  function myCode(){
    var c=get(LS_ME);
    if(!c){
      var b=new Uint8Array(10); (crypto||window.crypto).getRandomValues(b);
      c=''; for(var i=0;i<10;i++) c+=ALPHA[b[i]%ALPHA.length];
      set(LS_ME,c);
    }
    return c;
  }
  function groupId(){ return get(LS_GROUP); }
  function paired(){ return !!groupId(); }
  function snapshot(){
    var o={}; KEYS.forEach(function(k){ var v=get(k); if(v!==null) o[k]=v; });
    return o;
  }
  function applySnapshot(o){
    KEYS.forEach(function(k){
      if(Object.prototype.hasOwnProperty.call(o,k)) set(k,o[k]); else del(k);
    });
  }
  function baseSnap(){ try{ return JSON.parse(get(LS_BASE)||'{}'); }catch(e){ return {}; } }
  var GROW = {mathmap_activity:1, mathmap_gami:1, gami_read_pos:1, mwg_seen:1};
  /* For each problem, and each rift in the library, whichever device touched it last is right. */
  function latest(a,b){
    var o={}, k;
    for(k in a) o[k]=a[k];
    for(k in b) if(!o[k] || (b[k].t||0) > (o[k].t||0)) o[k]=b[k];
    return o;
  }
  function parse(v){ if(v===undefined||v===null) return undefined;
    try{ return JSON.parse(v); }catch(e){ return v; } }
  function isObj(x){ return x && typeof x==='object' && !Array.isArray(x); }
  function grow(a,b){
    if(a===undefined) return b; if(b===undefined) return a;
    if(Array.isArray(a)&&Array.isArray(b)){
      var seen={}, out=[];
      a.concat(b).forEach(function(v){ var k=JSON.stringify(v);
        if(!seen[k]){ seen[k]=1; out.push(v); } });
      return out;
    }
    if(isObj(a)&&isObj(b)){
      var o={}, k;
      for(k in a) o[k]=a[k];
      for(k in b) o[k]= (k in o) ? grow(o[k], b[k]) : b[k];
      return o;
    }
    if(typeof a==='number'&&typeof b==='number') return Math.max(a,b);
    return b;
  }
  function merge3(l,c,b,path,conflicts){
    if(JSON.stringify(l)===JSON.stringify(c)) return l;
    if(JSON.stringify(l)===JSON.stringify(b)) return c;   
    if(JSON.stringify(c)===JSON.stringify(b)) return l;   
    if(isObj(l)&&isObj(c)){
      var bb = isObj(b)?b:{}, out={}, keys={}, k;
      for(k in l) keys[k]=1;
      for(k in c) keys[k]=1;
      for(k in keys){
        var lv=l[k], cv=c[k], bv=bb[k];
        if(lv===undefined){ out[k]=cv; continue; }        
        if(cv===undefined){ out[k]=lv; continue; }        
        out[k]=merge3(lv,cv,bv,path+'/'+k,conflicts);
      }
      return out;
    }
    conflicts.push(path);                                  
    return l;
  }
  function merge(local, cloud, base){
    var out={}, conflicts=[];
    KEYS.forEach(function(k){
      var l=local[k], c=cloud[k], b=base[k];
      if(l===c){ if(l!==undefined) out[k]=l; return; }
      if(l===undefined){ out[k]=c; return; }
      if(c===undefined){ out[k]=l; return; }
      var lp=parse(l), cp=parse(c), bp=parse(b);
      if(k==='mwg_work'||k==='mwg_library'){ out[k]=JSON.stringify(latest(lp||{},cp||{})); return; }
      if(GROW[k]){                       
        out[k]=JSON.stringify(grow(lp,cp)); return;
      }
      if(isObj(lp)&&isObj(cp)){
        var merged=merge3(lp,cp,bp,k,conflicts);
        out[k]=JSON.stringify(merged); return;
      }
      if(l===b){ out[k]=c; return; }
      if(c===b){ out[k]=l; return; }
      conflicts.push(k); out[k]=l;
    });
    return {data:out, conflicts:conflicts};
  }
  function stamp(t){
    if(!t) return 'never synced';
    var d=new Date(t), n=Date.now()-t;
    if(n<60000) return 'just now';
    if(n<3600000) return Math.round(n/60000)+' min ago';
    return d.toLocaleString();
  }
  function say(id,txt,cls){
    var el=document.getElementById(id); if(!el) return;
    el.textContent=txt||''; el.className='sync-msg'+(cls?' '+cls:'');
  }
  function refreshUI(){
    var idle=document.getElementById('sync-idle'), live=document.getElementById('sync-live');
    if(!idle||!live) return;
    var mc=document.getElementById('sync-mycode'); if(mc) mc.textContent=myCode();
    var wait=document.getElementById('sync-wait');
    var pending=get('mathmap_sync_pending');
    if(paired()){
      idle.style.display='none'; if(wait) wait.style.display='none'; live.style.display='';
      var w=document.getElementById('sync-when');
      if(w) w.textContent=stamp(+get(LS_WHEN)||0);
    } else if(pending){
      idle.style.display='none'; if(wait) wait.style.display=''; live.style.display='none';
      var me=document.getElementById('sync-wait-me'); if(me) me.textContent=myCode();
    } else {
      idle.style.display=''; if(wait) wait.style.display='none'; live.style.display='none';
    }
  }
  function pull(){
    return fetch(API+groupId(), {cache:'no-store'}).then(function(r){
      if(r.status===404) return {gone:true};
      if(!r.ok) throw new Error('read failed');
      return r.json();
    });
  }
  function push(data, rev){
    return fetch(API+groupId(), {
      method:'PUT',
      headers: rev==null ? {'Content-Type':'application/json'}
                         : {'Content-Type':'application/json','If-Match':String(rev)},
      body: JSON.stringify({data:data})
    }).then(function(r){
      if(r.status===409) return r.json().then(function(j){ return {conflict:true, current:j.current}; });
      if(!r.ok) throw new Error('write failed');
      return r.json();
    });
  }
  function endPairing(reason){
    var last = +get(LS_WHEN) || 0;
    var idleDays = last ? (Date.now() - last) / 86400000 : -1;
    del(LS_GROUP); del(LS_BASE); del(LS_REV); del(LS_WHEN); del(LS_TOUCH); del(LS_PEND);
    refreshUI();
    var msg;
    if(reason === 'unpaired'){
      msg = 'The other device unsynced. Your progress is safe on this device.';
    } else if(idleDays >= 25){
      msg = 'This pair expired after 30 days without a sync. Your progress is safe on this device.';
    } else {
      msg = 'The other device unsynced. Your progress is safe on this device.';
    }
    say('sync-msg', msg, '');
  }
  function commit(data, rev){
    applySnapshot(data);
    set(LS_BASE, JSON.stringify(data));
    if(rev!=null) set(LS_REV, String(rev));
    set(LS_WHEN, String(Date.now()));
    del(LS_TOUCH);            
    if(window.applyProgressVisuals){ try{ window.applyProgressVisuals(); }catch(e){} }
  }
  function askChoice(cloudData, cloudWhen, localWhen){
    return new Promise(function(resolve){
      var box=document.getElementById('sync-choice');
      document.getElementById('sync-cloud-when').textContent='last changed '+stamp(cloudWhen);
      document.getElementById('sync-local-when').textContent='last changed '+stamp(localWhen);
      box.classList.add('open');
      document.getElementById('sync-take-cloud').onclick=function(){ box.classList.remove('open'); resolve('cloud'); };
      document.getElementById('sync-take-local').onclick=function(){ box.classList.remove('open'); resolve('local'); };
    });
  }
  var running=false;
  function sync(msgId){
    if(!paired()||running) return Promise.resolve();
    running=true;
    say(msgId,'Syncing…','');
    return pull().then(function(rec){
      if(rec.gone){ endPairing('gone'); return; }
      if(rec.unpaired){
        fetch(API+groupId(),{method:'DELETE'}).catch(function(){});
        endPairing('unpaired'); return;
      }
      var local=snapshot(), base=baseSnap(), cloud=rec.data||{};
      var m=merge(local, cloud, base);
      if(!m.conflicts.length){
        return push(m.data, rec.rev).then(function(res){
          if(res.conflict){ running=false; return sync(msgId); }
          commit(m.data, res.rev);
          say(msgId,'Synced.','good'); refreshUI();
        });
      }
      var mine = +get(LS_TOUCH) || 0;
      var theirs = +rec.lastModified || 0;
      var decide = mine ? Promise.resolve(theirs > mine ? 'cloud' : 'local')
                        : askChoice(cloud, rec.lastModified, +get(LS_WHEN)||Date.now());
      return decide.then(function(pick){
        var chosen = pick==='cloud' ? cloud : local;
        return push(chosen, rec.rev).then(function(res){
          if(res.conflict){ running=false; return sync(msgId); }
          commit(chosen, res.rev);
          say(msgId, pick==='cloud'?'Synced. The other device had the newer change.'
                                   :'Synced. This device had the newer change.','good');
          refreshUI();
          if(typeof applyProgressVisuals==='function') applyProgressVisuals();
        });
      });
    }).catch(function(e){
      say(msgId,'Could not reach sync. Your data is safe locally.','bad');
    }).then(function(){ running=false; });
  }
  var LS_PEND='mathmap_sync_pending';
  function gidFor(mine, theirs){
    var seed=[mine,theirs].sort().join('');
    var h=2166136261;
    for(var i=0;i<seed.length;i++){ h^=seed.charCodeAt(i); h=Math.imul(h,16777619); }
    return 'g_'+seed.slice(0,18)+(h>>>0).toString(36);
  }
  function showWait(theirs){
    set(LS_PEND, theirs);
    var me=document.getElementById('sync-wait-me'); if(me) me.textContent=myCode();
    refreshUI();
  }
  function finish(gid, rec){
    var go = function(chosen, rev){
      return push2(gid, {paired:true, data:chosen}, rev).then(function(res){
        set(LS_GROUP,gid); del(LS_PEND);
        commit(chosen,res.rev);
        say('sync-msg2','Paired.','good'); refreshUI();
        if(typeof applyProgressVisuals==='function') applyProgressVisuals();
      });
    };
    if(!rec || !rec.data || !Object.keys(rec.data).length) return go(snapshot(), rec?rec.rev:null);
    return askChoice(rec.data, rec.lastModified, Date.now()).then(function(pick){
      return go(pick==='cloud' ? rec.data : snapshot(), rec.rev);
    });
  }
  function push2(gid, body, rev){
    return fetch(API+gid, {
      method:'PUT',
      headers: rev==null ? {'Content-Type':'application/json'}
                         : {'Content-Type':'application/json','If-Match':String(rev)},
      body: JSON.stringify(body)
    }).then(function(r){
      if(!r.ok && r.status!==409) throw new Error('write failed');
      return r.json();
    });
  }
  function attempt(theirs, msgId){
    var gid=gidFor(myCode(), theirs);
    return fetch(API+gid,{cache:'no-store'}).then(function(r){
      if(r.status===404){
        return push2(gid,{claim:myCode()},null).then(function(){
          showWait(theirs);
          say('sync-msg3','Waiting. Press Pair on the other device, then press Check.','');
        });
      }
      return r.json().then(function(rec){
        if(rec.unpaired){                                     
          return push2(gid,{claim:myCode()},rec.rev).then(function(){
            showWait(theirs);
            say('sync-msg3','Waiting. Press Pair on the other device, then press Check.','');
          });
        }
        if(rec.paired) return finish(gid, rec);              
        if(rec.claim && rec.claim!==myCode()) return finish(gid, rec);  
        showWait(theirs);                                     
        say('sync-msg3','The other device has not entered your code yet.','bad');
      });
    }).catch(function(){
      say(msgId,'Could not reach sync. Nothing was changed.','bad');
    });
  }
  function pair(theirCode){
    theirCode=(theirCode||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(theirCode.length<8){ say('sync-msg','That code looks too short.','bad'); return; }
    if(theirCode===myCode()){ say('sync-msg','That is this device’s own code.','bad'); return; }
    say('sync-msg','Checking…','');
    attempt(theirCode,'sync-msg');
  }
  function cancelPending(){
    var theirs=get(LS_PEND);
    if(theirs){ fetch(API+gidFor(myCode(),theirs),{method:'DELETE'}).catch(function(){}); }
    del(LS_PEND); refreshUI();
  }
  function unpair(){
    var gid=groupId(); if(!gid) return;
    fetch(API+gid,{
      method:'PUT',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({unpaired:true, by:myCode(), at:Date.now()})
    }).then(function(r){
      if(!r || !r.ok) return fetch(API+gid,{method:'DELETE'});
    }).catch(function(){
      fetch(API+gid,{method:'DELETE'}).catch(function(){});
    });
    del(LS_GROUP); del(LS_BASE); del(LS_REV); del(LS_WHEN); del(LS_TOUCH); del(LS_PEND);
    refreshUI();
    say('sync-msg','Unsynced. This device kept its data.','');
  }
  var timer=null;
  window.syncTouch=function(){
    if(!paired()) return;
    set(LS_TOUCH, String(Date.now()));
    clearTimeout(timer);
    timer=setTimeout(function(){ sync('sync-msg2'); }, 20000);
  };
  document.addEventListener('DOMContentLoaded', function(){
    refreshUI();
    var p=document.getElementById('sync-pair');
    if(p) p.onclick=function(){ pair(document.getElementById('sync-input').value); };
    var n=document.getElementById('sync-now');
    if(n) n.onclick=function(){ sync('sync-msg2'); };
    var ck=document.getElementById('sync-check');
    if(ck) ck.onclick=function(){
      var t=get('mathmap_sync_pending');
      if(t){ say('sync-msg3','Checking…',''); attempt(t,'sync-msg3'); }
    };
    var cx=document.getElementById('sync-cancel');
    if(cx) cx.onclick=function(){ cancelPending(); };
    var o=document.getElementById('sync-off');
    if(o) o.onclick=function(){ if(confirm('Unsync this device? Both devices keep their own copy.')) unpair(); };
    if(paired()) sync('sync-msg2');
  });
  window.__sync={pair:pair, unpair:unpair, sync:sync, myCode:myCode, merge:merge};
})();
