import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
(function(){
  var cache = {};
  function hi(){ try{ return localStorage.getItem('fb_lang')==='hi'; }catch(e){ return false; } }
  window.fbGetContact = async function(postId){
    if(!postId || !window._db || !window._auth || !window._auth.currentUser) return null;
    if(cache[postId] !== undefined) return cache[postId];
    try{
      var s = await getDoc(doc(window._db,"posts",postId,"private","info"));
      cache[postId] = s.exists() ? (s.data().contact || null) : null;
    }catch(e){ console.warn("contact load failed", e); cache[postId] = null; }
    return cache[postId];
  };
  window.fbFillContact = async function(p){
    if(!p || p.contact) return;
    var el = document.getElementById('fb-detail-contact');
    var btn = document.getElementById('fb-dact-call');
    if(!(window._auth && window._auth.currentUser)){
      if(el) el.textContent = hi() ? 'नंबर देखने के लिए लॉगिन करें' : 'Log in to see the number';
      if(btn){ btn.style.display=''; btn.onclick=function(){ if(window.toast) window.toast(hi()?'पहले लॉगिन करें':'Please log in first'); }; }
      return;
    }
    if(el) el.textContent = hi() ? 'लोड हो रहा है…' : 'Loading…';
    var c = await window.fbGetContact(p.id);
    if(c){
      if(el) el.textContent = c;
      if(btn){ btn.style.display=''; btn.onclick=function(){ window.location.href='tel:'+c; }; }
    } else {
      if(el) el.textContent = '—';
      if(btn) btn.style.display='none';
    }
  };
})();
