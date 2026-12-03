/* BECOMING: verse of the day card on the Journey page + iPhone-safe image saving. Additive. */
(function(){
'use strict';
var L=document.documentElement.lang==='fr'?'fr':(document.documentElement.lang==='en'?'en':'ar');
var T={
 ar:{h:'آية اليوم',img:'⬇ حمّل كصورة',cp:'نسخ',cpd:'تم النسخ ✓',ttl:'احفظ الصورة',hint:'اضغط باستمرار على الصورة ثم اختر «حفظ في الصور»',share:'مشاركة / حفظ',dl:'تحميل الملف',close:'إغلاق',jn:'صوم الميلاد ٢٠٢٦',busy:'جاري تجهيز الصورة...'},
 en:{h:'Verse of the day',img:'⬇ Save as image',cp:'Copy',cpd:'Copied ✓',ttl:'Save the image',hint:'Press and hold the image, then choose "Add to Photos"',share:'Share / Save',dl:'Download file',close:'Close',jn:'Nativity Fast 2026',busy:'Preparing the image...'},
 fr:{h:'Verset du jour',img:'⬇ Enregistrer en image',cp:'Copier',cpd:'Copié ✓',ttl:"Enregistrer l'image",hint:"Appuyez longuement sur l'image, puis choisissez « Ajouter aux photos »",share:'Partager / Enregistrer',dl:'Télécharger le fichier',close:'Fermer',jn:'Jeûne de la Nativité 2026',busy:"Préparation de l'image..."}
}[L];
var css='#votd{margin:12px 0 14px;padding:16px 18px;border-radius:20px;background:#1F4A3A;color:#FFF8E6;border:0}'+
'#votd .vh{font-size:11px;letter-spacing:.8px;font-weight:700;color:#E6C979;display:flex;align-items:center;gap:6px}'+
'#votd .vt{font-size:16px;line-height:2;margin:8px 0 4px;color:#FFF8E6;font-weight:500}'+
'#votd .vr{font-size:12px;color:#E6C979;font-weight:600}'+
'#votd .va{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}'+
'#votd .va button{background:#ffffff1c;color:#FFF8E6;border:1px solid #ffffff33;border-radius:12px;padding:8px 14px;font-size:12px}'+
'#imgModal .modal{text-align:center}#imgModal img{width:100%;max-width:300px;border-radius:16px;border:1px solid var(--line);-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto}'+
'#imgModal .ih{font-size:13px;color:var(--ink);margin:12px 0;line-height:1.8}#imgModal .ib{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}#imgModal .ib button,#imgModal .ib a{border-radius:12px;padding:10px 16px;font-size:13px;background:var(--green);color:var(--bg);text-decoration:none}#imgModal .ib .g{background:var(--soft);color:var(--ink)}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function $(id){return document.getElementById(id)}
function curDay(){try{return J.days[selectedDay-1]}catch(e){return null}}
function verseNow(){var t=$('votd')&&$('votd').querySelector('.vt'),r=$('votd')&&$('votd').querySelector('.vr');return{t:t?t.textContent.replace(/^[«»\s]+|[«»\s]+$/g,''):'',r:r?r.textContent:''}}

function paintVotd(){
 var d=curDay(),dj=$('dailyJourney');if(!d||!dj)return;
 var c=$('votd');
 if(!c){c=document.createElement('div');c.id='votd'}
 c.innerHTML='';
 var h=document.createElement('div');h.className='vh';h.textContent='✦ '+T.h;
 var p=document.createElement('p');p.className='vt';p.textContent='«'+d.verseText+'»';
 var r=document.createElement('div');r.className='vr';r.textContent=d.verseRef;
 var a=document.createElement('div');a.className='va';
 var b1=document.createElement('button');b1.type='button';b1.id='votdImg';b1.textContent=T.img;
 var b2=document.createElement('button');b2.type='button';b2.id='votdCopy';b2.textContent=T.cp;
 a.append(b1,b2);c.append(h,p,r,a);
 var k=$('kiahkCard');
 var anchor=k||dj;
 if(c.nextSibling!==anchor||c.parentNode!==anchor.parentNode)anchor.parentNode.insertBefore(c,anchor);
 b1.onclick=function(){makeVerseImage(d)};
 b2.onclick=function(){var v=verseNow(),s='«'+v.t+'» '+v.r;
  var done=function(){b2.textContent=T.cpd;setTimeout(function(){b2.textContent=T.cp},1600)};
  try{navigator.clipboard.writeText(s).then(done,function(){fb(s,done)})}catch(e){fb(s,done)}};
}
function fb(s,done){var ta=document.createElement('textarea');ta.value=s;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove();done()}

function wrap(ctx,text,maxW){var words=text.split(' '),line='',lines=[];words.forEach(function(w){var t=line?line+' '+w:w;if(ctx.measureText(t).width>maxW&&line){lines.push(line);line=w}else line=t});if(line)lines.push(line);return lines}

function makeVerseImage(d){
 var v=verseNow();var txt='«'+v.t+'»';
 var cv=document.createElement('canvas');cv.width=1080;cv.height=1080;var ctx=cv.getContext('2d');
 var rtl=L==='ar';ctx.direction=rtl?'rtl':'ltr';ctx.textAlign='center';
 ctx.fillStyle='#343A35';ctx.fillRect(0,0,1080,1080);
 ctx.strokeStyle='#9A8973';ctx.lineWidth=3;ctx.strokeRect(48,48,984,984);
 ctx.strokeStyle='#ffffff22';ctx.lineWidth=1;ctx.strokeRect(64,64,952,952);
 ctx.fillStyle='#D7CCBA';ctx.font='500 34px Alexandria, sans-serif';
 ctx.fillText(T.h+' · '+T.jn,540,170);
 var size=52,lh,lines;
 for(;size>=28;size-=2){ctx.font='400 '+size+'px Alexandria, sans-serif';lh=Math.round(size*1.65);lines=wrap(ctx,txt,860);if(lines.length*lh<=560)break}
 ctx.fillStyle='#E4DDCD';
 var y0=Math.max(300,540-(lines.length*lh)/2+lh*0.4);
 lines.forEach(function(l,i){ctx.fillText(l,540,y0+i*lh)});
 ctx.fillStyle='#D7CCBA';ctx.font='600 44px Alexandria, sans-serif';ctx.fillText(v.r,540,880);
 ctx.direction='ltr';ctx.fillStyle='#9A8973';ctx.font='300 30px Alexandria, sans-serif';
 ctx.fillText('BECOMING · A journey, not a season.',540,990);
 showImage(cv,'becoming-verse-day-'+(d&&d.day||'')+'.png');
}

var modal;
function ensureModal(){
 if(modal)return modal;
 modal=document.createElement('div');modal.id='imgModal';modal.className='modal-wrap hidden';
 modal.innerHTML='<div class="modal"><h2 id="imT"></h2><img id="imI" alt=""><p class="ih" id="imH"></p><div class="ib"><button type="button" id="imS"></button><a id="imD" class="g"></a><button type="button" id="imC" class="g"></button></div></div>';
 document.body.appendChild(modal);
 modal.addEventListener('click',function(e){if(e.target===modal)close()});
 $('imC').onclick=close;
 return modal;
}
function close(){if(modal){modal.classList.add('hidden');var i=$('imI');if(i&&i.dataset.u){try{URL.revokeObjectURL(i.dataset.u)}catch(e){}i.dataset.u=''}}}
function showImage(cv,name){
 ensureModal();
 $('imT').textContent=T.ttl;$('imH').textContent=T.hint;$('imS').textContent=T.share;$('imC').textContent=T.close;
 var im=$('imI'),dl=$('imD'),sb=$('imS');dl.textContent=T.dl;sb.style.display='none';
 modal.classList.remove('hidden');
 var finish=function(blob){
  var u=blob?URL.createObjectURL(blob):cv.toDataURL('image/png');
  im.dataset.u=blob?u:'';im.src=u;dl.href=u;dl.setAttribute('download',name);
  if(blob){
   var f=null;try{f=new File([blob],name,{type:'image/png'})}catch(e){}
   if(f&&navigator.canShare&&navigator.canShare({files:[f]})){
    sb.style.display='';
    sb.onclick=function(){navigator.share({files:[f]}).catch(function(){})};
   }
  }
 };
 if(cv.toBlob)cv.toBlob(function(b){finish(b)},'image/png');else finish(null);
}
window.BSHOWIMAGE=showImage;

/* iPhone-safe replacements: show the image (long-press to save / share sheet) instead of a blocked auto-download */
window.downloadVerseImage=function(d){makeVerseImage(d)};
window.saveCanvas=function(cv,name){showImage(cv,name)};

var orig=window.renderDay;
window.renderDay=function(){var r=orig.apply(this,arguments);try{paintVotd()}catch(e){}return r};
try{if(typeof J!=='undefined'&&J.days&&$('dailyJourney')&&$('dailyJourney').innerHTML)window.renderDay()}catch(e){}
})();
