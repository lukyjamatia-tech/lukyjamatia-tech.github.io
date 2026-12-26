/* FindBack: "Phone Safety" card in Profile, below My Phone. Opens /help/phone-safety */
(function(){
  var T={
    hi:{h:'🛡️ फ़ोन सुरक्षा जाँच',p:'4 सवालों में देखें कि फ़ोन में कोई खतरे वाला app या अनजान device तो नहीं।',b:'फ़ोन जाँचें',s:'पिछली जाँच: '},
    en:{h:'🛡️ Phone Safety Check',p:'4 questions to check your phone for risky apps and unknown devices.',b:'Check my phone',s:'Last check: '}
  };
  function lang(){try{return /^"?hi/i.test(localStorage.getItem('fb_lang')||'')?'hi':'en'}catch(e){return 'en'}}
  function last(){
    try{
      var s=JSON.parse(localStorage.getItem('fb_phone_safety'));
      if(!s||!s.d||!Array.isArray(s.a))return '';
      var safe=['no','no','no','yes'],n=s.a.filter(function(v,i){return v===safe[i]}).length;
      return n+'/4 · '+new Date(s.d).toLocaleDateString('en-IN');
    }catch(e){return ''}
  }
  var card,shown='';
  function draw(){
    var l=lang(),d=last(),k=l+d;
    if(k===shown)return; shown=k;
    var t=T[l]; card.textContent='';
    function add(tag,css,txt){var e=document.createElement(tag);e.style.cssText=css;e.textContent=txt;card.appendChild(e);return e}
    add('div','font-weight:700;font-size:16px;margin-bottom:6px',t.h);
    add('div','font-size:14px;line-height:1.6;color:#555;margin-bottom:12px',t.p);
    if(d)add('div','font-size:13px;color:#555;margin-bottom:12px',t.s+d);
    var a=add('a','display:block;text-align:center;padding:12px;border-radius:10px;background:#b04a0c;color:#fff;font-weight:700;font-size:15px;text-decoration:none',t.b);
    a.href='/help/phone-safety';
  }
  function start(){
    var box=document.getElementById('fb-myphone');
    if(!box||document.getElementById('fb-phone-safety'))return;
    card=document.createElement('div');card.id='fb-phone-safety';
    card.style.cssText='background:#fff;color:#1a1a1a;border:1px solid #e0e0e0;border-radius:14px;padding:16px;margin:14px 0;text-align:left';
    box.insertAdjacentElement('afterend',card);draw();
    document.addEventListener('click',function(){setTimeout(draw,200)});
    window.addEventListener('pageshow',draw);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
