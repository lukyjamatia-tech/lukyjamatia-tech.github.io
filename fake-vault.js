/* FindBack "Fake Vault": a decoy link. If anyone opens it, the owner sees an alert.
   Data: fake_vaults/{id} {ownerUid, createdAt} and fake_vaults/{id}/opens/{id} {device, openedAt} */
(function(){
  var SDK='https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
  var T={
    hi:{h:'🪤 नकली तिजोरी',p:'एक नकली link बनाकर फ़ोन के Notes या अपने email में रखें। कोई झाँकने वाला उसे खोलेगा, तो आपको यहाँ alert दिखेगा।',
      login:'इसे बनाने के लिए पहले login करें।',load:'खुल रहा है…',make:'नकली तिजोरी बनाएँ',note1:'Note copy करें',copy:'सिर्फ़ link copy करें',copied:'Copy हो गया ✓',
      how:'"Note copy करें" दबाएँ और Notes में नया note बनाकर paste कर दें। Link में कुछ न बदलें, वरना alert नहीं आएगा। खुद मत खोलिए, सिर्फ़ जाँच के लिए एक बार।',none:'अब तक किसी ने नहीं खोला।',
      opened:'किसी ने आपकी नकली तिजोरी खोली!',list:'कब-कब खुली:',del:'मिटाएँ',sure:'नकली तिजोरी और उसकी सूची मिटा दें?',
      act:'आपने खुद नहीं खोली, तो अपने email और बैंक के password बदलें और फ़ोन की जाँच करें।',seen:'देख लिया',check:'फ़ोन जाँचें',
      note:'Alert तभी आता है जब कोई link खोले। यह फ़ोन में घुसने को नहीं रोकता।',err:'काम नहीं हुआ। Internet देखकर दोबारा कोशिश करें।'},
    en:{h:'🪤 Fake Vault',p:'Create a decoy link and keep it in your Notes or email. If a snooper opens it, you see an alert here.',
      login:'Log in first to create one.',load:'Loading…',make:'Create fake vault',note1:'Copy note',copy:'Copy link only',copied:'Copied ✓',
      how:'Tap "Copy note" and paste it into a new note. Do not change anything in the link, or the alert will not work. Do not open it yourself, except once to test.',none:'Nobody has opened it so far.',
      opened:'Someone opened your fake vault!',list:'Opened at:',del:'Delete',sure:'Delete the fake vault and its history?',
      act:'If it was not you, change your email and bank passwords and check your phone.',seen:'Got it',check:'Check my phone',
      note:'You are alerted only when the link is opened. This does not stop someone getting into your phone.',err:'That did not work. Check your internet and try again.'}
  };
  function L(){try{return /^"?hi/i.test(localStorage.getItem('fb_lang')||'')?'hi':'en'}catch(e){return 'en'}}
  var card,bar,F,uid=null,vault,opens=[],stop=null,busy=false,err=false,run=0,shownLang;
  function seen(){try{return Number(localStorage.getItem('fb_vault_seen_'+vault))||0}catch(e){return 0}}
  function ms(o){return o.openedAt&&o.openedAt.seconds?o.openedAt.seconds*1000:0}
  function when(o){return ms(o)?new Date(ms(o)).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):''}
  function add(p,tag,css,txt){var e=document.createElement(tag);e.style.cssText=css;if(txt)e.textContent=txt;p.appendChild(e);return e}
  function btn(p,txt,main,fn){
    var b=add(p,'button','display:block;width:100%;min-height:46px;padding:10px;margin-top:8px;border-radius:10px;font:inherit;font-size:15px;font-weight:700;cursor:pointer;'+(main?'background:#b04a0c;color:#fff;border:0':'background:#fff;color:#1a1a1a;border:1px solid #ccc'),txt);
    b.type='button';b.disabled=busy;b.onclick=fn;return b;
  }
  var P='font-size:14px;line-height:1.6;color:#555;margin-bottom:8px';
  function draw(){
    if(!card)return;
    shownLang=L();var t=T[shownLang];card.textContent='';
    add(card,'div','font-weight:700;font-size:16px;margin-bottom:6px',t.h);
    add(card,'div',P,t.p);
    if(!uid)add(card,'div',P+';font-weight:600',t.login);
    else if(vault===undefined)add(card,'div',P,err?t.err:t.load);
    else if(!vault)btn(card,t.make,true,make);
    else{
      var url=location.origin+'/shared-file?id='+vault;
      add(card,'div','font-size:13px;background:#f5f5f5;border-radius:8px;padding:10px;overflow-wrap:anywhere;margin-bottom:8px',url);
      add(card,'div',P,t.how);
      function copier(label,main,text){
        btn(card,label,main,function(){
          var b=this;function ok(){b.textContent=t.copied;setTimeout(function(){b.textContent=label},2500)}
          if(navigator.clipboard)navigator.clipboard.writeText(text).then(ok,function(){prompt(label,text)});else prompt(label,text);
        });
      }
      copier(t.note1,true,'Bank password\n\n'+url);
      copier(t.copy,false,url);
      if(opens.length){
        add(card,'div','font-weight:700;font-size:14px;margin:14px 0 4px;color:#b3261e',t.list);
        opens.slice(0,5).forEach(function(o){add(card,'div','font-size:14px;line-height:1.7',when(o)+' · '+String(o.device||''))});
      }else add(card,'div',P+';margin-top:12px',t.none);
      btn(card,t.del,false,remove);
    }
    if(err&&vault!==undefined)add(card,'div','font-size:14px;color:#b3261e;margin-top:8px',t.err);
    add(card,'div','font-size:12px;line-height:1.6;color:#666;margin-top:12px',t.note);
    banner(t);
  }
  function banner(t){
    var last=opens.length?ms(opens[0]):0;
    if(bar){bar.remove();bar=null}
    if(!vault||!last||last<=seen())return;
    bar=add(document.body,'div','position:fixed;left:12px;right:12px;top:12px;z-index:2147483000;max-width:520px;margin:0 auto;background:#fff;color:#1a1a1a;border:2px solid #b3261e;border-radius:14px;padding:16px;box-shadow:0 8px 30px rgba(0,0,0,.35);text-align:left');
    bar.id='fb-vault-alert';bar.setAttribute('role','alert');
    add(bar,'div','font-weight:700;font-size:17px;color:#b3261e;margin-bottom:4px','⚠ '+t.opened);
    add(bar,'div','font-size:15px;margin-bottom:6px',when(opens[0])+' · '+String(opens[0].device||''));
    add(bar,'div','font-size:14px;line-height:1.6',t.act);
    function mark(){try{localStorage.setItem('fb_vault_seen_'+vault,last)}catch(e){}if(bar){bar.remove();bar=null}}
    btn(bar,t.check,true,function(){mark();location.href='/help/phone-safety'});
    btn(bar,t.seen,false,mark);
  }
  function sdk(){return F?Promise.resolve(F):import(SDK).then(function(m){return F=m})}
  function col(){return F.collection(window._db,'fake_vaults',vault,'opens')}
  function fail(e){console.error('fake-vault:',e);err=true;busy=false;draw()}
  function watch(){
    if(stop){stop();stop=null}
    stop=F.onSnapshot(F.query(col(),F.orderBy('openedAt','desc'),F.limit(20)),function(s){
      opens=[];s.forEach(function(d){opens.push(d.data())});draw();
    },function(e){console.error('fake-vault:',e)});
  }
  function user(u){
    var me=++run;if(stop){stop();stop=null}
    uid=u?u.uid:null;vault=undefined;opens=[];err=false;draw();
    if(!uid)return;
    sdk().then(function(){return F.getDocs(F.query(F.collection(window._db,'fake_vaults'),F.where('ownerUid','==',uid),F.limit(1)))})
      .then(function(s){if(me!==run)return;vault=null;s.forEach(function(d){vault=d.id});draw();if(vault)watch()})
      .catch(function(e){if(me===run)fail(e)});
  }
  function make(){
    if(busy)return;busy=true;err=false;draw();
    var c='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',a=new Uint32Array(24),id='';
    crypto.getRandomValues(a);a.forEach(function(n){id+=c[n%c.length]});
    F.setDoc(F.doc(window._db,'fake_vaults',id),{ownerUid:uid,createdAt:F.serverTimestamp()})
      .then(function(){busy=false;vault=id;opens=[];draw();watch()}).catch(fail);
  }
  function remove(){
    if(busy||!confirm(T[L()].sure))return;
    busy=true;err=false;draw();
    F.getDocs(col()).then(function(s){var a=[];s.forEach(function(d){a.push(F.deleteDoc(d.ref))});return Promise.all(a)})
      .then(function(){if(stop){stop();stop=null}return F.deleteDoc(F.doc(window._db,'fake_vaults',vault))})
      .then(function(){busy=false;vault=null;opens=[];draw()}).catch(fail);
  }
  function start(){
    var box=document.getElementById('fb-phone-safety')||document.getElementById('fb-myphone');
    if(!box||document.getElementById('fb-fake-vault'))return;
    card=document.createElement('div');card.id='fb-fake-vault';
    card.style.cssText='background:#fff;color:#1a1a1a;border:1px solid #e0e0e0;border-radius:14px;padding:16px;margin:14px 0;text-align:left';
    box.insertAdjacentElement('afterend',card);draw();
    document.addEventListener('click',function(){setTimeout(function(){if(L()!==shownLang)draw()},200)});
    var n=0,t=setInterval(function(){
      if(window._auth&&window._db){clearInterval(t);window._auth.onAuthStateChanged(user)}
      else if(++n>100)clearInterval(t);
    },300);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
