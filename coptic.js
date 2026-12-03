/* BECOMING: Coptic date + Kiahk week card on the daily page. Self-contained, additive. */
(function(){
'use strict';
var L=document.documentElement.lang==='fr'?'fr':(document.documentElement.lang==='en'?'en':'ar');
var EPOCH=103605; /* fixed day of Coptic epoch (29 Aug 284 Julian) */
function fixed(y,m,d){return Math.floor(Date.UTC(y,m-1,d)/86400000)+719163}
function coptic(y,m,d){var f=fixed(y,m,d),n=f-EPOCH,cy=Math.floor((4*n+1463)/1461),st=EPOCH+365*(cy-1)+Math.floor(cy/4),doy=f-st;return {y:cy,m:Math.floor(doy/30)+1,d:doy%30+1}}
var MON={ar:['توت','بابة','هاتور','كيهك','طوبة','أمشير','برمهات','برمودة','بشنس','بؤونة','أبيب','مسرى','النسيء'],
 en:['Thout','Paopi','Hathor','Kiahk','Tobi','Meshir','Paremhat','Paremoude','Pashons','Paoni','Epip','Mesori','Nasie'],
 fr:['Thot','Paopi','Hathor','Kiahk','Toubah','Amshir','Baramhat','Baramouda','Bashans','Baouna','Abib','Mesra','Nasi']};
function num(n){if(L!=='ar')return String(n);return String(n).replace(/\d/g,function(c){return '٠١٢٣٤٥٦٧٨٩'[c]})}
function gdate(y,m,d,wd){var o=wd?{weekday:'long',day:'numeric',month:'long'}:{day:'numeric',month:'long'};return new Date(y,m-1,d).toLocaleDateString('ar-EG',o)}
var T={
ar:{cop:function(c){return num(c.d)+' '+MON.ar[c.m-1]+' '+num(c.y)+' للشهداء'},
 week:function(n){return 'الأسبوع '+num(n)+' من كيهك'},
 sun:'الأحد',
 pre:function(n){return 'فاضل '+(n===1?'يوم واحد':n===2?'يومين':num(n)+(n<=10?' أيام':' يوم'))+' على كيهك'},
 preT:'كيهك الشهر القبطي الرابع',
 preN:'بيبدأ يوم الخميس ١٠ ديسمبر. الكنيسة بتقرا فيه الإصحاح الأول من إنجيل لوقا على أربع آحاد، وبنستعد بيها للميلاد.',
 xmasT:'أسبوع الميلاد',
 xmasN:'آخر أيام الاستعداد. برمون الميلاد الأربعاء ٦ يناير (٢٨ كيهك)، وعيد ميلاد رب المجد يسوع الخميس ٧ يناير (٢٩ كيهك) في بيت لحم (لوقا 2).',
 xmasD:'ميلاد رب المجد يسوع',
 w:[['بشارة زكريا','الملاك جبرائيل بشّر زكريا الكاهن إن امرأته أليصابات هتلد ابنًا اسمه يوحنا، هيجهّز الناس لمجيء الرب. زكريا سأل عن علامة، فسكت لحد ما اتولد الولد (لوقا 1: 5-25).'],
 ['بشارة العذراء','الملاك جبرائيل بشّر العدراء مريم إنها هتلد ابن الله بالروح القدس، وهيتسمى يسوع. فقالت بتسليم: «هوذا أنا أمة الرب، ليكن لي كقولك» (لوقا 1: 26-38).'],
 ['زيارة العذراء لأليصابات','مريم راحت تزور أليصابات، فتحرك يوحنا في بطنها بفرح، وأليصابات سمّتها «أم ربي». ومريم رنّمت تسبحتها: «تعظّم نفسي الرب» (لوقا 1: 39-56).'],
 ['ميلاد يوحنا المعمدان','اتولد يوحنا، ورجع زكريا ينطق ويسبّح ربنا. وتنبأ إن يوحنا هيمهّد طريق الرب، وإن «شمس الشروق من العلاء» هتزورنا (لوقا 1: 57-80).']]},
en:{cop:function(c){return c.d+' '+MON.en[c.m-1]+' '+c.y+' A.M.'},
 week:function(n){return 'Week '+n+' of Kiahk'},
 sun:'Sunday',
 pre:function(n){return n+(n===1?' day':' days')+' until Kiahk'},
 preT:'Kiahk, the fourth Coptic month',
 preN:'It begins on Thursday, December 10. The Church reads Luke chapter 1 over four Sundays to prepare us for Christmas.',
 xmasT:'Christmas week',
 xmasN:'The last days of preparation. The Paramoun is Wednesday, January 6 (28 Kiahk), and the Nativity of our Lord Jesus is Thursday, January 7 (29 Kiahk), in Bethlehem (Luke 2).',
 xmasD:'The Nativity of our Lord Jesus',
 w:[['Annunciation to Zacharias','The angel Gabriel told the priest Zacharias that his wife Elizabeth would bear a son named John, who would prepare the people for the Lord. Zacharias asked for a sign, so he was silent until the child was born (Luke 1:5-25).'],
 ['Annunciation to the Virgin Mary','The angel Gabriel told the Virgin Mary she would bear the Son of God by the Holy Spirit, and he would be called Jesus. She answered in full trust: "Behold the maidservant of the Lord, let it be to me according to your word" (Luke 1:26-38).'],
 ['The Virgin\'s visit to Elizabeth','Mary went to visit Elizabeth. John leapt for joy in her womb, and Elizabeth called her "the mother of my Lord." Mary sang her song: "My soul magnifies the Lord" (Luke 1:39-56).'],
 ['Birth of John the Baptist','John was born, and Zacharias spoke again and praised God. He prophesied that John would prepare the way of the Lord, and that "the dawn from on high" would visit us (Luke 1:57-80).']]},
fr:{cop:function(c){return c.d+' '+MON.fr[c.m-1]+' '+c.y+' des Martyrs'},
 week:function(n){return 'Semaine '+n+' de Kiahk'},
 sun:'Dimanche',
 pre:function(n){return n+(n===1?' jour':' jours')+' avant Kiahk'},
 preT:'Kiahk, le quatrième mois copte',
 preN:'Il commence le jeudi 10 décembre. L\'Église lit le chapitre 1 de Luc sur quatre dimanches pour nous préparer à Noël.',
 xmasT:'Semaine de Noël',
 xmasN:'Les derniers jours de préparation. Le Paramoun est le mercredi 6 janvier (28 Kiahk), et la Nativité de notre Seigneur Jésus est le jeudi 7 janvier (29 Kiahk), à Bethléem (Luc 2).',
 xmasD:'La Nativité de notre Seigneur Jésus',
 w:[['Annonce à Zacharie','L\'ange Gabriel a annoncé au prêtre Zacharie que sa femme Élisabeth mettrait au monde un fils nommé Jean, qui préparerait le peuple au Seigneur. Zacharie a demandé un signe, et il est resté muet jusqu\'à la naissance de l\'enfant (Luc 1, 5-25).'],
 ['Annonciation à la Vierge Marie','L\'ange Gabriel a annoncé à la Vierge Marie qu\'elle mettrait au monde le Fils de Dieu par le Saint-Esprit, et qu\'il s\'appellerait Jésus. Elle a répondu avec confiance : « Voici la servante du Seigneur, qu\'il me soit fait selon ta parole » (Luc 1, 26-38).'],
 ['Visite de la Vierge à Élisabeth','Marie est allée voir Élisabeth. Jean a tressailli de joie en elle, et Élisabeth l\'a appelée « la mère de mon Seigneur ». Marie a chanté son cantique : « Mon âme exalte le Seigneur » (Luc 1, 39-56).'],
 ['Naissance de Jean-Baptiste','Jean est né, et Zacharie a retrouvé la parole et a loué Dieu. Il a annoncé que Jean préparerait la voie du Seigneur et que « le soleil levant » nous visiterait (Luc 1, 57-80).']]}
};
/* Kiahk 1 = Dec 10 2026. Weeks end on the Sundays: Dec 13, 20, 27, Jan 3 */
var SUN=[[2026,12,13],[2026,12,20],[2026,12,27],[2027,1,3]];
function info(y,m,d){var f=fixed(y,m,d),k1=fixed(2026,12,10);
 if(f<k1)return {t:'pre',n:k1-f};
 for(var i=0;i<4;i++){if(f<=fixed(SUN[i][0],SUN[i][1],SUN[i][2]))return {t:'w',i:i}}
 if(f===fixed(2027,1,7))return {t:'xmasDay'};
 return {t:'xmas'}}
var css='.cop-d{display:block;font-size:11px;letter-spacing:.3px;color:var(--sec,var(--gold));font-weight:600;margin-top:1px}'+
'#kiahkCard{margin:12px 0 4px;padding:12px 14px;border-radius:16px;background:var(--sec-soft,var(--tint));border-inline-start:3px solid var(--sec,var(--gold))}'+
'#kiahkCard .kc-h{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;letter-spacing:.6px;font-weight:700;color:var(--sec,var(--green2))}'+
'#kiahkCard .kc-dots{display:flex;gap:5px}#kiahkCard .kc-dots i{width:8px;height:8px;border-radius:50%;background:var(--line);display:block}#kiahkCard .kc-dots i.on{background:var(--sec,var(--gold))}'+
'#kiahkCard .kc-t{font-size:15px;font-weight:700;color:var(--ink);margin:6px 0 2px}'+
'#kiahkCard .kc-s{font-size:12px;color:var(--muted);margin-bottom:4px}'+
'#kiahkCard .kc-n{font-size:13px;line-height:1.9;color:var(--ink);margin:0}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function paint(day,start){
 var p=start.split('-').map(Number),dt=new Date(Date.UTC(p[0],p[1]-1,p[2]+day-1)),y=dt.getUTCFullYear(),m=dt.getUTCMonth()+1,d=dt.getUTCDate();
 var el=document.getElementById('dayDate'); if(!el)return;
 var t=T[L],c=coptic(y,m,d);
 var g=gdate(y,m,d,true);
 el.innerHTML='';var a=document.createElement('span');a.textContent=g;var b=document.createElement('span');b.className='cop-d';b.textContent=t.cop(c);el.append(a,b);
 var card=document.getElementById('kiahkCard');
 if(!card){card=document.createElement('div');card.id='kiahkCard';var dj=document.getElementById('dailyJourney');dj.parentNode.insertBefore(card,dj)}
 var i=info(y,m,d),h,title,sub='',note,dots=-1;
 if(i.t==='pre'){h=t.pre(i.n);title=t.preT;note=t.preN}
 else if(i.t==='w'){h=t.week(i.i+1);dots=i.i;title=t.w[i.i][0];sub=t.sun+' '+gdate(SUN[i.i][0],SUN[i.i][1],SUN[i.i][2],false);note=t.w[i.i][1]}
 else if(i.t==='xmasDay'){h=t.xmasT;title=t.xmasD;note=t.xmasN;dots=4}
 else{h=t.xmasT;title=t.xmasD;note=t.xmasN;dots=4}
 card.innerHTML='';
 var hd=document.createElement('div');hd.className='kc-h';var hs=document.createElement('span');hs.textContent=h;hd.appendChild(hs);
 if(dots>=0){var ds=document.createElement('span');ds.className='kc-dots';for(var k=0;k<4;k++){var q=document.createElement('i');if(k<=dots&&dots<4||dots===4)q.className='on';ds.appendChild(q)}hd.appendChild(ds)}
 card.appendChild(hd);
 var tt=document.createElement('div');tt.className='kc-t';tt.textContent=title;card.appendChild(tt);
 if(sub){var ss=document.createElement('div');ss.className='kc-s';ss.textContent=sub;card.appendChild(ss)}
 var nn=document.createElement('p');nn.className='kc-n';nn.textContent=L==='ar'?num(note):note;card.appendChild(nn);
}
window.BCOPTIC={paint:paint,coptic:coptic,info:info};
})();
