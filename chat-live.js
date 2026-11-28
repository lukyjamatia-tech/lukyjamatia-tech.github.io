import { collection, query, where, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
(function(){
  var unsub=null, curUid=null, first=true, t=null;
  function start(uid){
    if(unsub){unsub();unsub=null;}
    curUid=uid; first=true;
    if(!uid||!window._db) return;
    var q=query(collection(window._db,'chats'),where('participants','array-contains',uid));
    unsub=onSnapshot(q,function(){
      if(first){first=false;return;}
      clearTimeout(t);
      t=setTimeout(function(){ if(window.loadMyChats) window.loadMyChats(curUid); },300);
    },function(e){console.warn('chat-live err',e);});
  }
  setInterval(function(){
    var u=window._auth&&window._auth.currentUser;
    var uid=u?u.uid:null;
    if(uid!==curUid) start(uid);
  },1500);
})();
