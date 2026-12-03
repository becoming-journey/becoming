/* BECOMING simplification layer: additive. Moves existing nodes, keeps ids and handlers. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const Q=(s,r)=>(r||document).querySelector(s), QA=(s,r)=>Array.from((r||document).querySelectorAll(s));
const css=`
#mainNav,#moreSheet{display:none!important}
#tabBar{display:grid!important;grid-template-columns:repeat(4,1fr)}
#tabBar button{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:12px}
#tabBar button .ic{width:22px;height:22px}
#tabBar button.active{background:var(--soft);color:var(--green)}
#dashboard>.section-head,#dashboard:not(.on-journey)>.card{display:none}
#dashboard>.card .section-head .sub:not(#progressLabel){display:none}
#dashboard>.card{padding:16px 18px}
#journeyChip{display:none}
#subNav{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 16px}
#subNav.hidden{display:none}
#subNav .chip{padding:9px 16px;font-size:13px}
.sx-gear{position:relative;width:38px;height:38px;border-radius:50%;background:var(--paper);border:1px solid var(--line);display:grid;place-items:center;color:var(--ink);padding:0}
.sx-gear svg{width:19px;height:19px}
.sx-gear i{position:absolute;top:5px;inset-inline-end:5px;width:9px;height:9px;border-radius:50%;background:var(--red,#A3262F);display:none}
.sx-gear.dot i{display:block}
.top-actions{position:relative}
.sx-pop{position:absolute;top:46px;inset-inline-end:0;z-index:30;background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:10px;box-shadow:0 18px 50px #0003;display:none;flex-direction:column;gap:8px;min-width:190px}
.sx-pop.open{display:flex}
.sx-row{display:flex;align-items:center;gap:10px;font-size:13px;cursor:pointer}.sx-row:has(.hidden){display:none}.sx-pop .pill{flex:0 0 42px!important}
.sx-today{background:var(--green);color:#fff;border-radius:18px;padding:14px 18px;margin:0 0 14px;display:flex;flex-direction:column;gap:2px}
.sx-today b{font-size:17px;font-weight:600}.sx-today span{font-size:12px;color:#E4DDCD}
.sx-today.hidden{display:none}
.sx-det{margin-top:10px;background:var(--tint);border:1px solid var(--line);border-radius:14px;padding:4px 12px}
.sx-det>summary{cursor:pointer;font-size:12px;color:var(--green2);padding:10px 2px;list-style:none}
.sx-det>summary::-webkit-details-marker{display:none}
.sx-det>summary:after{content:" ›";}
.sx-det[open]>summary:after{content:" ⌄"}
.sx-det .stats{margin-bottom:10px}
.sx-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 12px;grid-column:1/-1}
.sx-steps button{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:9px 4px;font-size:12px;color:var(--muted);display:flex;flex-direction:column;align-items:center;gap:4px}
.sx-steps button b{width:24px;height:24px;border-radius:50%;background:var(--soft);display:grid;place-items:center;font-size:12px;color:var(--ink)}
.sx-steps button.cur{border-color:var(--green);color:var(--ink);box-shadow:0 0 0 2px #1F4A3A22}
.sx-steps button.cur b{background:var(--green);color:#fff}
.sx-steps button.done b{background:var(--gold);color:#fff}
.sx-steps button.done b:after{content:"✓"}.sx-steps button.done b span{display:none}
.daily-wrap.stepped{grid-template-columns:1fr}
.daily-wrap.stepped .axis:not(.cur){display:none}
.sx-nav{grid-column:1/-1;display:flex;gap:10px;justify-content:space-between;margin-top:4px}
.sx-nav .btn{flex:1;padding:14px}
.sx-nav .btn.hidden{display:none}
.sx-nav .btn.ghost{flex:0 0 38%}
.vis-tag{grid-column:1/-1;font-size:11px;color:var(--muted);margin:6px 0 10px;display:flex;align-items:center;gap:6px}
.vis-tag:before{content:"🔒";font-size:12px}
.vis-tag.pub:before{content:"👥"}.vis-tag.anon:before{content:"🕊️"}
.sx-more{margin:10px 0;background:none;border:1px dashed var(--line);color:var(--green2);border-radius:99px;padding:8px 16px;font-size:12px}
.chip.sx-hide,.heart-grid.sx-hide{display:none}
.sx-seg{display:flex;gap:6px;margin:0 0 14px;flex-wrap:wrap}
.sx-seg .chip{font-size:13px;padding:9px 14px}
#community[data-seg="enc"] .seg-q,#community[data-seg="enc"] .seg-share,
#community[data-seg="q"] .seg-enc,#community[data-seg="q"] .seg-share,
#community[data-seg="share"] .seg-enc,#community[data-seg="share"] .seg-q{display:none!important}

/* section colour coding */
#dashboard,#tabBar{--sec:#1F4A3A;--sec-soft:#E3ECE6;--sec-ink:#fff}
#dashboard[data-sec=explore],#tabBar [data-tab=explore]{--sec:#35607A;--sec-soft:#DCE8EF}
#dashboard[data-sec=together],#tabBar [data-tab=together]{--sec:#8E3B46;--sec-soft:#F1DFE1}
#dashboard[data-sec=me],#tabBar [data-tab=me]{--sec:#8A6420;--sec-soft:#F1E6CC}
#tabBar [data-tab=journey]{--sec:#1F4A3A;--sec-soft:#E3ECE6}
#tabBar button{position:relative}
#tabBar button.active{background:var(--sec-soft);color:var(--sec);font-weight:600}
#tabBar button.active:before{content:"";position:absolute;top:0;left:30%;right:30%;height:3px;border-radius:0 0 4px 4px;background:var(--sec)}
#tabBar button:not(.active) .ic{color:var(--sec);opacity:.75}
#subNav .chip{border-color:var(--sec-soft)}
#subNav .chip.on{background:var(--sec);color:var(--sec-ink);border-color:var(--sec)}
#dashboard .view.active>.section-head{border-inline-start:4px solid var(--sec);padding-inline-start:12px}
#dashboard .view.active>.section-head h2{color:var(--sec)}
#dashboard .view.active .sx-more{color:var(--sec);border-color:var(--sec)}
#dashboard .view.active .chip.on{background:var(--sec);color:var(--sec-ink);border-color:var(--sec)}
#dashboard .view.active .vis-tag{color:var(--sec)}
#dashboard .view.active .btn:not(.ghost):not(.gold){background:var(--sec);color:var(--sec-ink)}
#dashboard .view.active .sx-det>summary{color:var(--sec)}
.daily-card.verse .sx-det .q-line{color:var(--ink)!important}
.daily-card.verse .sx-det small,.daily-card.verse .sx-det .refline{color:var(--muted)!important}
.daily-card.verse .sx-det .q-block{border-top-color:var(--line)}
.ot-kid{margin:12px 0 4px;padding:11px 13px;border-radius:14px;background:var(--sec-soft,var(--tint));border-inline-start:3px solid var(--sec,var(--gold))}
.ot-kid b{display:block;font-size:11px;letter-spacing:.6px;font-weight:700;color:var(--sec,var(--green2));margin-bottom:3px}
.ot-kid span{display:block;font-size:13px;line-height:1.9;color:var(--ink)}
#missions .sx-today{background:var(--sec)}
#dashboard.on-journey>.card{border-top:4px solid var(--sec)}
.sx-steps button.cur{border-color:var(--sec);box-shadow:0 0 0 2px var(--sec-soft)}
.sx-steps button.cur b{background:var(--sec)}
[data-theme="dark"] #dashboard,[data-theme="dark"] #tabBar{--sec:#8FC3A8;--sec-soft:#26382F;--sec-ink:#171918}
[data-theme="dark"] #dashboard[data-sec=explore],[data-theme="dark"] #tabBar [data-tab=explore]{--sec:#8DB8D1;--sec-soft:#243540}
[data-theme="dark"] #dashboard[data-sec=together],[data-theme="dark"] #tabBar [data-tab=together]{--sec:#DB9AA3;--sec-soft:#3C2A2D}
[data-theme="dark"] #dashboard[data-sec=me],[data-theme="dark"] #tabBar [data-tab=me]{--sec:#D9B46B;--sec-soft:#3A3322}
[data-theme="dark"] #tabBar [data-tab=journey]{--sec:#8FC3A8;--sec-soft:#26382F}
@media(min-width:900px){#tabBar{max-width:560px}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

function init(){
  const dash=$('dashboard'); if(!dash||dash.dataset.sx)return; dash.dataset.sx='1';
  const clickView=v=>{const b=Q('#mainNav [data-view="'+v+'"],#moreSheet [data-view="'+v+'"]');if(b)b.click()};
  const icon=v=>{const s=Q('#mainNav [data-view="'+v+'"] svg,#moreSheet [data-view="'+v+'"] svg');return s?s.outerHTML:''};

  /* ---- 4 tabs + sub pills ---- */
  const TABS=[
    {k:'journey',l:'الرحلة',ic:'missions',v:[['missions','']],d:'missions'},
    {k:'explore',l:'استكشف',ic:'topics',v:[['stories','قصة الميلاد'],['topics','إيه شاغلني'],['companion','رفيق التأمل']],d:'stories'},
    {k:'together',l:'معًا',ic:'community',v:[['community','المجتمع'],['wall','حائط التغييرات']],d:'community'},
    {k:'me',l:'أنا',ic:'journal',v:[['journal','يومياتي'],['growth','تقدّمي'],['book','كتاب رحلتي'],['admin','المراجعة']],d:'journal'}
  ];
  const bar=document.createElement('nav');bar.className='nav';bar.id='tabBar';bar.setAttribute('aria-label','التنقل');
  TABS.forEach(t=>{const b=document.createElement('button');b.type='button';b.dataset.tab=t.k;b.innerHTML=icon(t.ic)+'<span>'+t.l+'</span>';b.onclick=()=>clickView(t.d);bar.appendChild(b)});
  $('mainNav').before(bar);
  const sub=document.createElement('div');sub.id='subNav';sub.className='hidden';$('moreSheet').after(sub);
  function curView(){const a=Q('#dashboard .view.active');return a?a.id:'missions'}
  function sync(){
    const v=curView(), t=TABS.find(x=>x.v.some(p=>p[0]===v))||TABS[0];
    QA('#tabBar button').forEach(b=>b.classList.toggle('active',b.dataset.tab===t.k));
    dash.classList.toggle('on-journey',v==='missions');dash.dataset.sec=t.k;
    const isAdm=!$('adminNav').classList.contains('hidden');
    const pills=t.v.filter(p=>p[1]&&(p[0]!=='admin'||isAdm));
    sub.classList.toggle('hidden',pills.length<2);
    const key=pills.map(p=>p[0]).join(',');
    if(sub.dataset.k!==key){sub.dataset.k=key;sub.innerHTML='';pills.forEach(p=>{const c=document.createElement('button');c.type='button';c.className='chip';c.dataset.go=p[0];c.textContent=p[1];c.onclick=()=>clickView(p[0]);sub.appendChild(c)})}
    QA('#subNav .chip').forEach(c=>c.classList.toggle('on',c.dataset.go===v));
  }
  const mo=new MutationObserver(sync);
  QA('#dashboard .view').forEach(v=>mo.observe(v,{attributes:true,attributeFilter:['class']}));
  mo.observe($('adminNav'),{attributes:true,attributeFilter:['class']});
  sync();

  /* ---- settings gear ---- */
  const ta=Q('.top-actions');
  if(ta){
    const g=document.createElement('button');g.type='button';g.className='sx-gear';g.setAttribute('aria-label','الإعدادات');
    g.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg><i></i>';
    const pop=document.createElement('div');pop.className='sx-pop';
    [['installBtn','نزّل التطبيق'],['remindBtn','تذكير يومي'],['themeBtn','الوضع الليلي']].forEach(p=>{const b=$(p[0]);if(!b)return;const r=document.createElement('div');r.className='sx-row';const l=document.createElement('span');l.textContent=p[1];l.onclick=()=>b.click();r.append(b,l);pop.appendChild(r)});
    ta.appendChild(g);ta.appendChild(pop);
    g.onclick=e=>{e.stopPropagation();pop.classList.toggle('open')};
    document.addEventListener('click',e=>{if(!pop.contains(e.target)&&e.target!==g)pop.classList.remove('open')});
    const ib=$('installBtn');
    const dot=()=>g.classList.toggle('dot',!!ib&&!ib.hidden&&!ib.classList.contains('hidden'));
    if(ib){new MutationObserver(dot).observe(ib,{attributes:true});dot()}
  }

  /* ---- journey header: compact ---- */
  const jc=Q('#dashboard > .card');
  if(jc){
    const det=document.createElement('details');det.className='sx-det';
    det.innerHTML='<summary>تفاصيل تقدمك</summary>';
    ['.stats','#badgesRow','.notice','#countdownBox'].forEach(s=>{const e=Q(s,jc);if(e)det.appendChild(e)});
    jc.appendChild(det);
  }
  const ms=$('missions');
  const today=document.createElement('div');today.className='sx-today';
  today.innerHTML='<b>مهمتك النهارده</b><span>٤ خطوات صغيرة، حوالي ١٠ دقايق</span>';
  ms.prepend(today);

  /* ---- visibility tags ---- */
  const tag=(txt,cls)=>{const d=document.createElement('div');d.className='vis-tag '+(cls||'');const s=document.createElement('span');s.textContent=txt;d.appendChild(s);return d};
  const PRIV='خاص: ده ليك لوحدك ومش بيظهر لحد', PRIV2='خاص: بيتحفظ في يومياتك بس لو ضغطت حفظ', PUB='عام: بيظهر للمجتمع من غير اسمك', ANON='مجهول: بيوصل لعضو عشوائي من غير اسمك', WALL='عام ومجهول: بيظهر على الحائط من غير اسمك';
  const afterHead=(id,t)=>{const h=Q('#'+id+' .section-head');if(h)h.after(t)};
  afterHead('journal',tag(PRIV));afterHead('companion',tag(PRIV2));afterHead('topics',tag(PRIV2));afterHead('book',tag(PRIV));
  const wf=$('wallForm');if(wf&&wf.parentElement)wf.parentElement.before(tag(WALL,'anon pub'));
  const gl=$('goalSummary');if(gl){const c=gl.closest('.card');if(c)c.prepend(tag(PRIV))}

  /* ---- community: one box at a time ---- */
  const com=$('community');
  const encC=$('encText')&&$('encText').closest('.card'), qBox=$('weekQuestionBox'), shC=$('communityText')&&$('communityText').closest('.card');
  if(com&&encC&&qBox&&shC){
    const tE=tag(ANON,'anon'),tQ=tag(PUB,'pub'),tS=tag(PUB,'pub');
    encC.classList.add('seg-enc');qBox.classList.add('seg-q');shC.classList.add('seg-share');
    tE.classList.add('seg-enc');tQ.classList.add('seg-q');tS.classList.add('seg-share');
    encC.before(tE);qBox.before(tQ);shC.before(tS);
    const seg=document.createElement('div');seg.className='sx-seg';
    [['q','سؤال الأسبوع'],['enc','كلمة تشجيع'],['share','شارك خطوة']].forEach(p=>{const b=document.createElement('button');b.type='button';b.className='chip';b.dataset.s=p[0];b.textContent=p[1];b.onclick=()=>setSeg(p[0]);seg.appendChild(b)});
    function setSeg(s){com.dataset.seg=s;QA('.chip',seg).forEach(c=>c.classList.toggle('on',c.dataset.s===s))}
    ($('featuredBox')||encC).after(seg);setSeg('q');
    /* tags sit before the cards; reorder so tag is above its card */
  }

  /* ---- collapse long lists ---- */
  const ST={};
  function collapse(box,key,keep,chipSel){
    if(!box)return;
    const items=QA(chipSel,box); if(items.length<=keep+1)return;
    const all=!!ST[key];
    items.forEach((c,i)=>c.classList.toggle('sx-hide',!all&&i>=keep&&!c.classList.contains('on')));
    let t=box.nextElementSibling;
    if(!(t&&t.dataset&&t.dataset.k===key)){t=document.createElement('button');t.type='button';t.className='sx-more';t.dataset.k=key;box.after(t);t.onclick=()=>{ST[key]=!ST[key];collapse(box,key,keep,chipSel)}}
    t.textContent=all?'شوف أقل':(key==='th'?'شوف كل الموضوعات':'شوف الكل');
  }
  const tc=$('topicChips');
  if(tc){const f=()=>collapse(tc,'tp',4,'.chip');new MutationObserver(f).observe(tc,{childList:true});f()}
  const cb=$('companionBody');
  if(cb){let busy=0;const f=()=>{if(busy)return;busy=1;try{const first=Q('[data-th]',cb);if(first)collapse(first.parentElement,'th',3,'[data-th]')}finally{setTimeout(()=>busy=0,0)}};new MutationObserver(f).observe(cb,{childList:true});f()}
  const sl=$('storyList');
  if(sl){
    const det=document.createElement('details');det.className='sx-det';det.innerHTML='<summary>قصص تانية</summary>';
    const h4=sl.previousElementSibling;sl.parentElement.insertBefore(det,sl);
    if(h4&&h4.tagName==='H4')det.appendChild(h4);det.appendChild(sl);const sb=$('storyBody');if(sb)det.appendChild(sb);
  }
  const lb=$('loveBox');
  if(lb){
    const f=()=>{const g=Q('.heart-grid',lb);if(!g)return;g.classList.toggle('sx-hide',!ST.love);let t=g.previousElementSibling;
      if(!(t&&t.dataset&&t.dataset.k==='love')){t=document.createElement('button');t.type='button';t.className='sx-more';t.dataset.k='love';g.before(t);t.onclick=()=>{ST.love=!ST.love;f()}}
      t.textContent=ST.love?'شوف أقل':'شوف كل الأيام'};
    new MutationObserver(f).observe(lb,{childList:true});f();
  }

  /* ---- daily page: guided 4 steps ---- */
  const dj=$('dailyJourney');
  const CK=['chapterDone','verseDone','taskDone','prepDone'], NM=['اعرف','تأمّل','عيش','جهّز'];
  function stepify(){
    const wrap=Q('.daily-wrap',dj); if(!wrap||wrap.dataset.sx)return; wrap.dataset.sx='1';
    const cards=QA('article.axis',wrap); if(cards.length!==4)return;
    wrap.classList.add('stepped');
    const checked=i=>{const e=$(CK[i]);return !!(e&&e.checked)};
    let cur=[0,1,2,3].find(i=>!checked(i)); if(cur===undefined)cur=3;
    const steps=document.createElement('div');steps.className='sx-steps';
    NM.forEach((n,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<b><span>'+(i+1)+'</span></b><em style="font-style:normal">'+n+'</em>';b.onclick=()=>go(i);steps.appendChild(b)});
    const nav=document.createElement('div');nav.className='sx-nav';
    const back=document.createElement('button');back.type='button';back.className='btn ghost';back.textContent='السابق';
    const next=document.createElement('button');next.type='button';next.className='btn';next.textContent='التالي';
    back.onclick=()=>go(cur-1);next.onclick=()=>go(cur+1);nav.append(next,back);
    const head=Q('.day-head',wrap);(head||wrap.firstChild).after(steps);
    steps.after(tag(PRIV));
    cards[3].after(nav);
    /* notes collapsed, optional */
    const qb=Q('.q-block',cards[1]);
    const mk=(el,label)=>{if(!el)return;const d=document.createElement('details');d.className='sx-det';d.innerHTML='<summary></summary>';d.firstChild.textContent=label;el.before(d);d.appendChild(el);
      if(QA('input,textarea',d).some(x=>x.value))d.open=true};
    mk(qb,'الأسئلة وإجاباتك (اختياري)');
    mk($('lifeAns')&&$('lifeAns').closest('label'),'أضف ملاحظة (اختياري)');
    mk($('dayNote')&&$('dayNote').closest('label'),'أضف ملاحظة (اختياري)');
    function paint(){
      cards.forEach((c,i)=>c.classList.toggle('cur',i===cur));
      QA('button',steps).forEach((b,i)=>{b.classList.toggle('cur',i===cur);b.classList.toggle('done',checked(i))});
      back.classList.toggle('hidden',cur===0);next.classList.toggle('hidden',cur===3);
    }
    function go(i){cur=Math.max(0,Math.min(3,i));paint();steps.scrollIntoView({block:'nearest'})}
    CK.forEach(id=>{const e=$(id);if(e)e.addEventListener('change',paint)});
    paint();
  }
  function dayBanner(){const nd=$('nextDay');today.classList.toggle('hidden',!(nd&&nd.disabled))}
  new MutationObserver(()=>{stepify();dayBanner()}).observe(dj,{childList:true});
  stepify();dayBanner();
}
/* run once the dashboard exists in the DOM (after inline script) */
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
