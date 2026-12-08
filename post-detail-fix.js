/* FindBack — post-detail-fix.js (v1, 8 Dec 2026)
   Standalone: index.html ke kisi code ko nahi chhoota. Post Details screen ko
   uske English labels se pehchaan kar theek karta hai.
   1. "Send Reward" UPI box sirf post owner ko dikhe; baaki sabko info line.
   2. Duplicate "No contact info" line hatao.
   3. Anonymous message box tabhi khule jab "Anonymous Contact" dabaya jaaye.
   4. "Chat Now" upar aaye aur main (orange) button bane.
   5. "1 months ago" -> "1 month ago" (day/week/year/hour/minute bhi).
   Agar page ke labels badlein, to neeche LBL mein strings update karein.
*/
(function () {
  'use strict';

  var ORANGE = '#E8732C';
  var LBL = {
    reward: 'Send Reward',
    noInfo: 'No contact info',
    anon: 'Anonymous Contact',
    anonSend: 'Send Anonymous',
    anonPh: 'Anonymous message',
    chat: 'Chat Now',
    postedBy: 'Posted by'
  };

  function lang() {
    try { return localStorage.getItem('fb_lang') === 'hi' ? 'hi' : 'en'; } catch (e) { return 'en'; }
  }
  var TXT = {
    en: {
      reward: function (a) { return 'Return this item and the owner will give you a ' + a + ' reward.'; },
      note: 'The reward is paid only after the item is returned. FindBack never asks anyone to pay first.'
    },
    hi: {
      reward: function (a) { return 'यह सामान लौटाने पर मालिक आपको ' + a + ' इनाम देंगे।'; },
      note: 'इनाम सामान लौटाने के बाद ही मिलता है। FindBack कभी किसी से पहले पैसे नहीं माँगता।'
    }
  };

  /* ---------- helpers ---------- */
  function xall(xp) {
    var out = [];
    try {
      var s = document.evaluate(xp, document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
      for (var i = 0; i < s.snapshotLength; i++) out.push(s.snapshotItem(i));
    } catch (e) {}
    return out;
  }
  function byText(t) { return xall("//*[not(self::script)][text()[normalize-space(.)='" + t + "']]"); }
  function byStart(t) { return xall("//*[not(self::script)][text()[starts-with(normalize-space(.),'" + t + "')]]"); }
  function clickable(el) {
    return (el.closest && el.closest('button,a,[onclick],[role=button]')) || el;
  }
  function up(el, test, max) {
    var n = el;
    for (var i = 0; n && i <= (max || 6); i++) {
      if (test(n)) return n;
      n = n.parentElement;
    }
    return null;
  }
  function anonTextarea(root) {
    if (!root || !root.querySelectorAll) return null;
    var tas = root.querySelectorAll('textarea');
    for (var i = 0; i < tas.length; i++) {
      if ((tas[i].getAttribute('placeholder') || '').indexOf(LBL.anonPh) === 0) return tas[i];
    }
    return null;
  }

  /* ---------- 1. Reward box: owner only ---------- */
  // v1 owner check: logged-in user's displayName appears in the "Posted by" card.
  function isOwner(box) {
    var a = window._auth, u = a && a.currentUser;
    if (!u) return false;
    var name = (u.displayName || '').trim().toLowerCase();
    if (!name) return false;
    var root = up(box, function (n) { return (n.textContent || '').indexOf(LBL.postedBy) !== -1; }, 10);
    if (!root) return false;
    var pb = null, c = byText(LBL.postedBy);
    for (var i = 0; i < c.length; i++) { if (root.contains(c[i])) { pb = c[i]; break; } }
    if (!pb) return false;
    var card = up(pb, function (n) {
      return (n.textContent || '').trim().length > LBL.postedBy.length + 2;
    }, 4);
    return !!card && (card.textContent || '').toLowerCase().indexOf(name) !== -1;
  }

  function fixReward() {
    if (typeof window._auth === 'undefined') return; // auth abhi load nahi hua, baad mein
    byStart(LBL.reward).forEach(function (h) {
      if (h.getAttribute('data-fbfix')) return;
      var box = up(h, function (n) { return !!(n.querySelector && n.querySelector('input')); }, 4);
      if (!box) return;
      h.setAttribute('data-fbfix', '1');
      if (isOwner(box)) return;

      var m = (h.textContent || '').match(/₹\s?[\d,]+/);
      var amt = m ? m[0].replace(/\s/g, '') : '';
      var t = TXT[lang()];

      var info = document.createElement('div');
      info.className = 'fb-reward-info';
      info.style.cssText = 'background:#FFF8E1;color:#7A4A00;border-radius:16px;' +
        'padding:14px 18px;margin:12px 0;font-size:15px;line-height:1.45';
      if (amt) {
        var p1 = document.createElement('div');
        p1.style.fontWeight = '700';
        p1.textContent = t.reward(amt);
        info.appendChild(p1);
      }
      var p2 = document.createElement('div');
      p2.style.cssText = 'font-size:13px;margin-top:4px;opacity:.85';
      p2.textContent = t.note;
      info.appendChild(p2);

      box.style.display = 'none';
      box.parentNode.insertBefore(info, box.nextSibling);
    });
  }

  /* ---------- 2. Duplicate "No contact info" ---------- */
  function fixNoInfo() {
    byText(LBL.noInfo).forEach(function (el) { el.style.display = 'none'; });
  }

  /* ---------- 3. Anonymous box opens on tap ---------- */
  function fixAnon() {
    byText(LBL.anon).forEach(function (lab) {
      var btn = clickable(lab);
      if (btn.getAttribute('data-fbfix')) return;
      var wrap = up(btn, function (n) { return !!anonTextarea(n); }, 5);
      if (!wrap) return;
      var ta = anonTextarea(wrap);
      var sends = byText(LBL.anonSend).filter(function (s) { return wrap.contains(s); });
      var send = sends.length ? clickable(sends[0]) : null;

      btn.setAttribute('data-fbfix', '1');
      ta.style.display = 'none';
      if (send) send.style.display = 'none';
      btn.addEventListener('click', function () {
        ta.style.display = '';
        if (send) send.style.display = '';
        try { ta.focus(); } catch (e) {}
      });
    });
  }

  /* ---------- 4. Chat Now: upar + main button ---------- */
  function fixChat() {
    var anons = byText(LBL.anon).map(clickable);
    byText(LBL.chat).forEach(function (lab) {
      var c = clickable(lab);
      if (c.getAttribute('data-fbfix')) return;
      var target = null;
      for (var i = 0; i < anons.length; i++) {
        if (up(c, function (n) { return n.contains(anons[i]); }, 6)) { target = anons[i]; break; }
      }
      c.setAttribute('data-fbfix', '1');
      c.style.background = ORANGE;
      c.style.color = '#fff';
      c.style.fontWeight = '700';
      lab.style.color = '#fff';
      if (target && target.parentNode) target.parentNode.insertBefore(c, target);
    });
  }

  /* ---------- 5. "1 months ago" -> "1 month ago" ---------- */
  var RE = /(^|[^\d])1 (minute|hour|day|week|month|year)s ago/g;
  function fixTimes() {
    xall("//text()[contains(., 's ago')][not(ancestor::script)][not(ancestor::style)]").forEach(function (n) {
      var v = n.nodeValue;
      var nv = v.replace(RE, function (_, pre, unit) { return pre + '1 ' + unit + ' ago'; });
      if (nv !== v) n.nodeValue = nv;
    });
  }

  /* ---------- runner ---------- */
  var timer = null;
  function run() {
    timer = null;
    try { fixReward(); fixNoInfo(); fixAnon(); fixChat(); fixTimes(); }
    catch (e) { console.log('[post-detail-fix]', e); }
  }
  function schedule() { if (!timer) timer = setTimeout(run, 250); }
  function start() {
    run();
    setTimeout(run, 2000);
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
