/* FindBack - "Ring my phone" card (standalone)
   Adds a card right after #fb-myphone in Profile.
   Does not touch any other code. FindBack does not ring the phone itself:
   it only opens Google Find My Device / Samsung SmartThings Find. */
(function () {
  var TEXT = {
    en: {
      title: "🔔 Phone lost nearby?",
      body: "On silent, under the bed or in a bag? Google can ring your phone at full volume for 5 minutes, even on silent. The phone must be switched on and connected to the internet.",
      google: "Ring with Google Find My Device",
      samsung: "Samsung phone? Use SmartThings Find",
      note: "Sign in with the same Google account that is on the lost phone. The ringing is done by Google or Samsung; FindBack only opens their page."
    },
    hi: {
      title: "🔔 फ़ोन आस-पास ही खो गया?",
      body: "साइलेंट पर है, बिस्तर के नीचे या बैग में? Google आपके फ़ोन को 5 मिनट तक पूरी आवाज़ में बजा सकता है, साइलेंट पर भी। फ़ोन चालू और इंटरनेट से जुड़ा होना चाहिए।",
      google: "Google Find My Device से फ़ोन बजाएँ",
      samsung: "Samsung फ़ोन है? SmartThings Find खोलें",
      note: "उसी Google अकाउंट से लॉगिन करें जो खोए हुए फ़ोन में है। फ़ोन Google या Samsung बजाता है; FindBack सिर्फ़ उनका पेज खोलता है।"
    }
  };

  function lang() {
    try { return localStorage.getItem("fb_lang") === "hi" ? "hi" : "en"; }
    catch (e) { return "en"; }
  }

  function link(href, label, primary) {
    var a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = label;
    a.style.cssText =
      "display:block;text-align:center;text-decoration:none;font-weight:600;" +
      "padding:12px 14px;border-radius:10px;margin-top:10px;font-size:15px;" +
      (primary
        ? "background:#1a73e8;color:#fff;"
        : "background:#fff;color:#1a73e8;border:1px solid #1a73e8;");
    return a;
  }

  function render(box) {
    var t = TEXT[lang()];
    box.textContent = "";
    var h = document.createElement("div");
    h.textContent = t.title;
    h.style.cssText = "font-weight:700;font-size:17px;margin-bottom:6px;";
    var p = document.createElement("div");
    p.textContent = t.body;
    p.style.cssText = "font-size:14px;line-height:1.5;color:#444;";
    var n = document.createElement("div");
    n.textContent = t.note;
    n.style.cssText = "font-size:12px;line-height:1.4;color:#777;margin-top:10px;";
    box.appendChild(h);
    box.appendChild(p);
    box.appendChild(link("https://www.google.com/android/find", t.google, true));
    box.appendChild(link("https://smartthingsfind.samsung.com/", t.samsung, false));
    box.appendChild(n);
    box.setAttribute("data-lang", lang());
  }

  function init() {
    var anchor = document.getElementById("fb-myphone");
    if (!anchor || document.getElementById("fb-ringphone")) return;
    var box = document.createElement("div");
    box.id = "fb-ringphone";
    box.style.cssText =
      "background:#f5f8ff;border:1px solid #d6e2fb;border-radius:14px;" +
      "padding:16px;margin:14px 0;";
    anchor.parentNode.insertBefore(box, anchor.nextSibling);
    render(box);
    // follow the site's EN/HI toggle
    setInterval(function () {
      if (box.getAttribute("data-lang") !== lang()) render(box);
    }, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
