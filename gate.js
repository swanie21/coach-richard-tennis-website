// Simple password pop-up. This only deters casual visitors: the page content is
// still in the HTML, so do not rely on it to protect anything private.
// To change the password, replace HASH with the SHA-256 of the new password.
(function(){
  var HASH='1604a6fd028b55fa4833769d12fd9006ae026d62641c3790fdfd52bcfbbf109d',KEY='site-unlocked',root=document.documentElement;
  try{if(sessionStorage.getItem(KEY)===HASH)return;}catch(e){}

  var css=document.createElement('style');
  css.textContent=
    'html.locked{overflow:hidden;background:#10201a}html.locked body{visibility:hidden}'+
    '.gate{visibility:visible;box-sizing:border-box;width:min(400px,calc(100vw - 32px));margin:auto;padding:32px;border:0;border-radius:18px;background:#f1f4f2;color:#10201a;font:400 1rem/1.5 "Figtree",system-ui,sans-serif;text-align:center}'+
    '.gate::backdrop{background:#10201a}'+
    '.gate .logo{display:block;width:84px;height:auto;margin:0 auto 14px}'+
    '.gate h2{margin:0 0 6px;font:800 1.6rem/1.2 "Bricolage Grotesque",sans-serif;color:#10201a}'+
    '.gate p{display:block;margin:0 0 18px;font-size:1rem;color:#10201a}'+
    '.gate label{display:block;margin:0 0 6px;font-weight:600;text-align:left}'+
    '.gate input{box-sizing:border-box;width:100%;padding:12px 14px;border:1.5px solid #6a786f;border-radius:10px;background:#fff;color:#10201a;font:inherit}'+
    '.gate input:focus-visible,.gate button:focus-visible{outline:3px solid #4f8a2b;outline-offset:2px}'+
    '.gate .err{min-height:21px;line-height:21px;margin:4px 0 0;color:#a32018;font-weight:600;text-align:left}'+
    // Same look as .btn on the home page (but full width, squarer corners, no border), over that page's dark background.
    '.gate .err:not(:empty){margin:8px 0 12px}'+
    '.gate button{position:relative;isolation:isolate;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;padding:14px 29px;border-radius:10px;font:600 1rem/normal "Figtree",system-ui,sans-serif;color:#f1f4f2;cursor:pointer;background:linear-gradient(135deg,rgba(255,255,255,.22),rgba(255,255,255,.06)),#14222a;border:0;box-shadow:0 6px 20px rgba(0,0,0,.25)}'+
    '.gate button::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(135deg,rgba(172,223,119,.4),rgba(172,223,119,.12));opacity:0;transition:opacity .3s ease}'+
    '.gate button:hover::before,.gate button:focus-visible::before{opacity:1}'+
    '@media (prefers-reduced-motion:reduce){.gate button::before{transition:none}}';
  document.head.appendChild(css);
  root.classList.add('locked');

  function sha(text){
    return crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)).then(function(b){
      return Array.from(new Uint8Array(b),function(x){return x.toString(16).padStart(2,'0');}).join('');
    });
  }

  // Phone keyboards push the page up while typing. Go back to the top on entry and
  // stay there while the keyboard closes, unless the visitor starts scrolling.
  function startAtTop(){
    var until=Date.now()+1000,stop=false,opts={passive:true,once:true};
    function cancel(){stop=true;}
    ['touchstart','wheel','mousedown','keydown'].forEach(function(t){window.addEventListener(t,cancel,opts);});
    (function top(){
      if(stop)return;
      window.scrollTo(0,0);
      if(Date.now()<until)setTimeout(top,50);
    })();
  }

  document.addEventListener('DOMContentLoaded',function(){
    var d=document.createElement('dialog');
    d.className='gate';
    d.setAttribute('aria-labelledby','gate-title');
    d.innerHTML='<h2 id="gate-title">Athletic Tennis</h2><p>Enter the password to view this site.</p>'+
      '<form><label for="gate-pw">Password</label><input id="gate-pw" type="password" autocomplete="current-password" required autofocus aria-describedby="gate-err">'+
      '<p class="err" id="gate-err" role="alert"></p><button type="submit">Enter site</button></form>';
    var logo=document.querySelector('nav .logo');
    if(logo)d.insertBefore(logo.cloneNode(true),d.firstChild);
    document.body.appendChild(d);
    var input=d.querySelector('input'),err=d.querySelector('.err');
    // Escape must not dismiss the pop-up.
    d.addEventListener('cancel',function(e){e.preventDefault();});
    d.addEventListener('close',function(){if(root.classList.contains('locked'))d.showModal();});
    input.addEventListener('input',function(){err.textContent='';});
    d.querySelector('form').addEventListener('submit',function(e){
      e.preventDefault();
      sha(input.value).then(function(h){
        if(h!==HASH){err.textContent='That password isn’t right. Try again.';input.select();return;}
        try{sessionStorage.setItem(KEY,HASH);}catch(x){}
        input.blur();
        root.classList.remove('locked');
        d.close();d.remove();css.remove();
        startAtTop();
      }).catch(function(){err.textContent='Please open the site using https:// and try again.';});
    });
    d.showModal();
  });
})();
