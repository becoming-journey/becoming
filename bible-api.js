/* BECOMING: chapter text from API.Bible through the Supabase Edge Function "bible".
   The API key is never in the browser. If anything fails this returns null and the app uses its bundled text. */
(function(){
'use strict';
var URL_='https://phcppzknqeanbobztrcr.supabase.co/functions/v1/bible';
var KEY_='sb_publishable_WdAQKebufAf8Ftr6-GgFfg_pJKrgVmr';
var IDS={en:'63097d2a0a2f7db3-01'};
var NOTICE={en:'Scripture taken from the New King James Version®. Copyright © 1982 by Thomas Nelson. Used by permission. All rights reserved.'};
var BOOK={L:'LUK',R:'ROM',gen:'GEN',exo:'EXO',num:'NUM','1sa':'1SA','2sa':'2SA',psa:'PSA',isa:'ISA',mic:'MIC',zep:'ZEP',zec:'ZEC',mal:'MAL',mat:'MAT',jhn:'JHN',gal:'GAL',eph:'EPH',php:'PHP',col:'COL',tit:'TIT',heb:'HEB','1jn':'1JN'};
var mem={};
var ENABLED=false; /* staged: set true once FUMS and attribution are in place */
window.BIBLE_API=function(b,c){
  if(!ENABLED) return Promise.resolve(null);
  var lang=document.documentElement.lang, id=IDS[lang], bk=BOOK[b];
  if(!id||!bk) return Promise.resolve(null);
  var k=id+'|'+bk+'.'+c;
  if(mem[k]) return Promise.resolve(mem[k]);
  var ctl=('AbortController' in window)?new AbortController():null;
  var to=setTimeout(function(){ if(ctl) ctl.abort(); },6000);
  return fetch(URL_,{method:'POST',headers:{'Content-Type':'application/json','apikey':KEY_,'Authorization':'Bearer '+KEY_},body:JSON.stringify({bibleId:id,chapterId:bk+'.'+c}),signal:ctl?ctl.signal:undefined})
    .then(function(r){ clearTimeout(to); if(!r.ok) throw new Error('api'); return r.json(); })
    .then(function(d){ if(!d||!d.verses||!d.verses.length) throw new Error('empty'); var o={verses:d.verses,abbr:d.abbr||'',notice:NOTICE[lang]||d.copyright||''}; mem[k]=o; return o; })
    .catch(function(){ clearTimeout(to); return null; });
};
})();
