(function(){
  var d=document,root=d.documentElement;
  var tb=d.querySelector('[data-theme-toggle]');
  if(tb)tb.addEventListener('click',function(){var n=root.dataset.theme==='light'?'dark':'light';root.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}});
  var mb=d.querySelector('[data-menu-btn]'),nav=d.getElementById('nav');
  if(mb&&nav){
    mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o?'true':'false')});
    nav.addEventListener('click',function(e){if(e.target.closest('a')){nav.classList.remove('open');mb.setAttribute('aria-expanded','false')}});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.focus()}});
  }
  var h=d.querySelector('.hdr');
  if(h){var f=function(){h.classList.toggle('scrolled',scrollY>8)};f();addEventListener('scroll',f,{passive:true})}
  // First-party, cookie-less counter (same Worker as the store). Sends: page path, referrer domain, store/checkout clicks. See /privacy/.
  try{
    var n=navigator,ep=d.documentElement.getAttribute('data-beacon');
    if(!ep||n.webdriver||n.doNotTrack==='1'||window.doNotTrack==='1'||n.globalPrivacyControl)return;
    var p=function(){return '/inst'+location.pathname.replace(/^\/es\//,'/es/')};
    var send=function(o){try{fetch(ep,{method:'POST',body:JSON.stringify(o),mode:'no-cors',credentials:'omit',keepalive:true,referrerPolicy:'no-referrer'}).catch(function(){})}catch(e){}};
    var ref='direct';try{if(d.referrer){var hn=new URL(d.referrer).hostname;ref=hn===location.hostname?'internal':hn}}catch(e){}
    send({e:'pv',p:p(),r:ref});
    var clean=function(x){return String(x||'').toLowerCase().replace(/[^a-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40)};
    d.addEventListener('click',function(ev){try{
      var el=ev.target&&ev.target.closest&&ev.target.closest('a[href]');if(!el)return;
      var u=new URL(el.href,location.href);
      if(el.hasAttribute('data-checkout'))send({e:'checkout',p:p(),t:'inst-'+clean(el.getAttribute('data-checkout'))});
      else if(u.pathname.indexOf('/rodrix-agent-kits/')===0){send({e:'cta',p:p(),t:el.hasAttribute('data-free')?'inst-free-kits':'inst-store'})}
    }catch(x){}},true);
  }catch(e){}
})();
