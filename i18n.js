/* BECOMING language layer. Arabic is the default and the source of truth.
   English and French are additive: they translate what the app renders, and swap in
   translated content and Bible text. Nothing here touches Supabase or push logic. */
(function(){
  var LS='becoming-lang', OK={ar:1,en:1,fr:1};
  var lang='ar';
  try{var s=localStorage.getItem(LS);if(s&&OK[s])lang=s}catch(e){}
  window.BLANG=lang;
  var de=document.documentElement;
  if(lang!=='ar'){de.lang=lang;de.dir='ltr';de.classList.add('lang-'+lang)}

  /* ---------- switcher (always available) ---------- */
  function buildSwitch(){
    if(document.getElementById('langSwitch'))return;
    var shell=document.querySelector('.shell');if(!shell)return;
    var w=document.createElement('div');w.className='lang-bar';
    var sw=document.createElement('div');sw.id='langSwitch';sw.className='lang-switch';sw.setAttribute('role','group');sw.setAttribute('aria-label','Language / اللغة / Langue');
    var g=document.createElement('span');g.className='lang-globe';g.setAttribute('aria-hidden','true');
    g.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3z"/></svg>';
    sw.appendChild(g);
    [['ar','عربي','العربية'],['en','EN','English'],['fr','FR','Français']].forEach(function(l){
      var b=document.createElement('button');b.type='button';b.dataset.lang=l[0];b.textContent=l[1];b.title=l[2];b.setAttribute('aria-label',l[2]);
      b.setAttribute('aria-pressed',l[0]===lang?'true':'false');if(l[0]===lang)b.className='on';
      b.onclick=function(){if(l[0]===lang)return;try{localStorage.setItem(LS,l[0])}catch(e){}location.reload()};
      sw.appendChild(b)});
    w.appendChild(sw);var host=document.querySelector('.top')||shell;host.appendChild(w);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',buildSwitch);else buildSwitch();

  if(lang==='ar')return;   /* Arabic: nothing else runs, behaviour is exactly as before */

  /* ---------- load the language pack (blocks parsing so data is swapped before the app runs) ---------- */
  var V=(window.BLANG_V||'1');
  document.write('<script src="lang-'+lang+'.js?v='+V+'"><\/script>');
   if(lang==='en')document.write('<script src="lang-en-extra.js?v='+V+'"><\/script>');
   if(lang==='fr')document.write('<script src="lang-fr-extra.js?v='+V+'"><\/script>');

  var AR=/[\u0600-\u06FF]/, DIG=/[\u0660-\u0669]/g;
  var exact={}, pats=[], frags=[], books=[];
  function norm(s){return s.replace(/\s+/g,' ').trim()}
  function d2l(s){return s.replace(DIG,function(c){return String(c.charCodeAt(0)-1632)})}
  function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}

  function tr(text,depth){
    depth=depth||0;
    if(!text)return text;
    if(!AR.test(text))return d2l(text);
    var lead=(text.match(/^\s*/)||[''])[0], trail=(text.match(/\s*$/)||[''])[0];
    var n=norm(text);
    var out=lookup(n,depth);
    if(out===null)out=n;
    return lead+d2l(out)+trail;
  }
  function lookup(n,depth){
    if(Object.prototype.hasOwnProperty.call(exact,n))return exact[n];
    for(var i=0;i<pats.length;i++){
      var m=pats[i].re.exec(n);
      if(m){return pats[i].t.replace(/\{(\d+)\}/g,function(_,k){var g=m[+k+1];return g==null?'':(depth<3?tr(g,depth+1):g)})}
    }
    /* fragment fallback: replace known phrases inside a longer string */
    var r=n,ch=false;
    for(var j=0;j<frags.length;j++){var f=frags[j];if(r.indexOf(f[0])>-1){r=r.split(f[0]).join(f[1]);ch=true}}
    for(var k=0;k<books.length;k++){r=r.replace(books[k][0],function(_,a,b){ch=true;return books[k][1]+b})}
    return ch?r:null;
  }

  function load(pack){
    var ui=pack.ui||{};
    Object.keys(ui).forEach(function(k){
      var v=ui[k];
      if(/\{\d+\}/.test(k)){
        var re='^'+esc(k).replace(/\\\{(\d+)\\\}/g,'(.*?)')+'$';
        try{pats.push({re:new RegExp(re),t:v,len:k.length})}catch(e){}
      }else{exact[k]=v;if(k.length>=6)frags.push([k,v])}
    });
    pats.sort(function(a,b){return b.len-a.len});
    frags.sort(function(a,b){return b[0].length-a[0].length});
    (pack.books||[]).forEach(function(b){books.push([new RegExp('('+esc(b[0])+')(\\s+[\\d\u0660-\u0669])','g'),b[1]])});
    /* swap in translated content, same shape as the Arabic objects */
    var dt=pack.data||{};
    ['BDATA','NDATA'].forEach(function(k){if(dt[k]&&window[k]){merge(window[k],dt[k])}});
  }
  function merge(dst,src){
    if(Array.isArray(dst)&&Array.isArray(src)){for(var i=0;i<src.length;i++){if(dst[i]!==undefined&&typeof dst[i]==='object'&&dst[i]!==null&&typeof src[i]==='object'&&src[i]!==null)merge(dst[i],src[i]);else if(src[i]!==null&&src[i]!==undefined)dst[i]=src[i]}return}
    for(var k in src){
      if(!Object.prototype.hasOwnProperty.call(src,k))continue;
      var sv=src[k],dv=dst[k];
      if(sv&&typeof sv==='object'&&dv&&typeof dv==='object')merge(dv,sv);
      else if(sv!==null&&sv!==undefined)dst[k]=sv;
    }
  }
  window.__i18nLoad=function(pack){load(pack);start()};

  /* ---------- DOM translation ---------- */
  var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1,CODE:0};
  var ATTRS=['placeholder','title','aria-label','alt'];
  function textNode(n){
    var v=n.nodeValue;if(!v||!/\S/.test(v))return;
    var p=n.parentNode;if(p&&SKIP[p.nodeName])return;
    if(p&&p.closest&&p.closest('[data-nolang],#langSwitch'))return;
    var t=tr(v);if(t!==v)n.nodeValue=t;
  }
  function elAttrs(el){
    for(var i=0;i<ATTRS.length;i++){var a=ATTRS[i];if(el.hasAttribute&&el.hasAttribute(a)){var v=el.getAttribute(a);if(v){var t=tr(v);if(t!==v)el.setAttribute(a,t)}}}
  }
  function walk(root){
    if(!root)return;
    if(root.nodeType===3){textNode(root);return}
    if(root.nodeType!==1)return;
    if(SKIP[root.nodeName]&&root.nodeName!=='TEXTAREA')return;
    if(root.closest&&root.closest('#langSwitch'))return;
    elAttrs(root);
    var w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,null);
    var n=w.nextNode();
    while(n){
      if(n.nodeType===3)textNode(n);
      else if(!SKIP[n.nodeName]||n.nodeName==='TEXTAREA')elAttrs(n);
      n=w.nextNode();
    }
  }
  var busy=false,started=false;
  function start(){
    if(started)return;started=true;
    var go=function(){
      walk(document.body);
      try{document.title=document.title}catch(e){}
      new MutationObserver(function(ms){
        if(busy)return;busy=true;
        try{ms.forEach(function(m){
          if(m.type==='childList')m.addedNodes.forEach(function(n){walk(n)});
          else if(m.type==='characterData')textNode(m.target);
          else if(m.type==='attributes')elAttrs(m.target);
        })}finally{busy=false}
      }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
    };
    if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
  }

  /* ---------- text that bypasses the DOM ---------- */
  ['alert','confirm','prompt'].forEach(function(f){var o=window[f];if(!o)return;window[f]=function(m){var a=[].slice.call(arguments);if(typeof a[0]==='string')a[0]=tr(a[0]);return o.apply(window,a)}});
  try{var ft=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t){var a=[].slice.call(arguments);if(typeof a[0]==='string')a[0]=tr(a[0]);return ft.apply(this,a)}}catch(e){}
  /* dates: the app asks for ar-EG */
  var loc=lang==='fr'?'fr-FR':'en-GB';
  ['toLocaleDateString','toLocaleString','toLocaleTimeString'].forEach(function(m){var o=Date.prototype[m];Date.prototype[m]=function(l){var a=[].slice.call(arguments);if(a[0]==='ar-EG'||a[0]==='ar')a[0]=loc;return o.apply(this,a)}});
  /* Bible chapters: the app asks for bible-X.json; serve the same chapters from one translated bundle */
  try{var of=window.fetch,bun=null;
  function loadBun(n){return of.call(window,'bibles-'+lang+'.json?v='+V).then(function(r){if(!r.ok)throw new Error('bible');return r.json()}).catch(function(e){if(n>0)return new Promise(function(ok){setTimeout(ok,700)}).then(function(){return loadBun(n-1)});throw e})}
  window.fetch=function(u,o){
    if(typeof u==='string'){var m=u.match(/^(?:\.\/)?bible-([a-z0-9]+)\.json/);
      if(m){var code=m[1];
        if(!bun){bun=loadBun(3);bun.catch(function(){bun=null})}
        return bun.then(function(b){if(!b[code])throw new Error('bible');return new Response(JSON.stringify(b[code]),{status:200,headers:{'Content-Type':'application/json'}})})}}
    return of.call(this,u,o)}}catch(e){}

  /* chapter lookups: the app maps Arabic book names to files; add the EN/FR names so translated day data still opens its chapter */
  (function(){var map={'Luke':'L','Luc':'L','Romans':'R','Romains':'R','Genesis':'gen','Genèse':'gen','Exodus':'exo','Exode':'exo','Numbers':'num','Nombres':'num','1 Samuel':'1sa','2 Samuel':'2sa','Psalm':'psa','Psalms':'psa','Psaume':'psa','Psaumes':'psa','Isaiah':'isa','Ésaïe':'isa','Esaïe':'isa','Isaïe':'isa','Micah':'mic','Michée':'mic','Zephaniah':'zep','Sophonie':'zep','Zechariah':'zec','Zacharie':'zec','Malachi':'mal','Malachie':'mal','Matthew':'mat','Matthieu':'mat','John':'jhn','Jean':'jhn','Galatians':'gal','Galates':'gal','Ephesians':'eph','Éphésiens':'eph','Philippians':'php','Philippiens':'php','Colossians':'col','Colossiens':'col','Titus':'tit','Tite':'tit','Hebrews':'heb','Hébreux':'heb','1 John':'1jn','1 Jean':'1jn'};
    function add(){try{if(typeof BOOKMAP!=='undefined'){for(var k in map)if(!(k in BOOKMAP))BOOKMAP[k]=map[k]}}catch(e){}}
    add();document.addEventListener('DOMContentLoaded',add);window.addEventListener('load',add);
  })();
  window.BLANG_TR=tr;
})();
