{
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const keep={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const fmt=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(\([^*]+\))\*/g,'<em class="ask">$1</em>').replace(/\*(.+?)\*/g,'<i>$1</i>');
const links=l=>l.map(([n,u])=>`<a class="lk" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('');
const views=['home','books','read','book1','learn','about'];
let L,B,page=0;

// counts visits with GoatCounter: which page, which site sent them, screen width. No cookies. Never send what somebody types.
const COUNT='squigglesplorin'; // the account name in https://NAME.goatcounter.com; empty means nothing is counted
const counted=new Set(); let later, came=document.referrer.startsWith(location.origin)?'':document.referrer;
const send=(p,t,e)=>{
  if(!COUNT||!/^(www\.)?squigglesplorin\.com$/.test(location.hostname)||navigator.webdriver||keep.get('dont-count')||counted.has(p))return;
  counted.add(p);
  const q=new URLSearchParams({p,t,s:screen.width,rnd:Math.random().toString(36).slice(2,7)}); if(e)q.set('e','true'); if(came&&!e){q.set('r',came);came=''}
  try{navigator.sendBeacon(`https://${COUNT}.goatcounter.com/count?${q}`)}catch{}
};
// the first page counts right away; after that, a page counts once somebody stays on it, so flipping through doesn't
const count=(p,t)=>{clearTimeout(later); if(counted.size)later=setTimeout(send,1200,p,t); else send(p,t)};
const NAMES={home:['/','Front page'],books:['/books','All the books'],book1:['/hay-book-1','Hay for Book 1'],learn:['/learn','Find a condition'],about:['/about','About']};
{
  const h=location.hash; if(h==='#dont-count-me')keep.set('dont-count',1); if(h==='#count-me')keep.set('dont-count','');
  if(keep.get('dont-count'))all('.counts').forEach(e=>e.textContent='Visits from this device aren’t counted.');
}

all('.please').forEach(e=>e.append($('#please').content.cloneNode(true)));

const loadLinks=fetch('data/links.json').then(r=>r.json()).then(d=>{
  L=d;
  $('#shelf').innerHTML=d.houses.map(h=>h.n===1?
    `<div class="house one"><a href="#book-1"><img src="img/book-1-cover.webp?v=51333e7d" alt="Book 1 cover"></a><div><h2>Book 1: Rio and the Strong House</h2><p>${esc(h.a)}</p><p class="go"><a class="btn" href="#book-1">Read it free</a><a class="btn line" href="#book1">Hay: learn more</a></p></div></div>`:
    `<div class="house"><h2>${h.n}. ${esc(h.h)}</h2><p>${esc(h.a)}</p><p class="st">Story in the works</p></div>`).join('');
  $('#links1').innerHTML=d.book1.map(g=>`<div class="grp"><h2>${esc(g.g)}</h2><div class="items">${g.items.map(i=>
    `<div><h3>${esc(i.in)}</h3><p class="who">${esc(i.who)}</p><p>${esc(i.d)}</p>${links(i.l)}</div>`).join('')}</div></div>`).join('')+
    `<p class="note">Links last checked ${esc(d.checked)}. These groups and authors didn’t make this book.</p>`;
  $('#trials').innerHTML=d.trials.map(([n,q,c])=>
    `<a class="tr" target="_blank" rel="noopener" href="https://clinicaltrials.gov/search?cond=${encodeURIComponent(q)}&locn=United%20States&aggFilters=status:rec,ages:child"><b>${esc(n)}</b><span>See open studies</span></a>`).join('');
  $('#tnote').textContent=`On ${d.checked}, the list showed these many studies looking for people of any age in the United States: `+d.trials.map(([n,,c])=>`${n}, ${c}`).join('; ')+'. Some only watch and measure, and don’t test a treatment.';
  find('');
});

const find=q=>{
  if(!L)return;
  const w=q.toLowerCase().trim().split(/\s+/).filter(Boolean), out=[];
  for(const g of L.book1)for(const i of g.items)out.push({t:i.in,s:'Book 1, The Strong House',d:i.d,l:i.l,k:i.who});
  for(const h of L.houses)if(h.n>1)out.push({t:h.a,s:`Book ${h.n}, ${h.h}`,d:'',l:h.l,k:''});
  const hit=out.filter(o=>{const t=[o.t,o.s,o.d,o.k,...o.l.map(x=>x[0])].join(' ').toLowerCase();return w.every(x=>t.includes(x))});
  $('#found').innerHTML=hit.map(o=>`<div class="res"><div><h2>${esc(o.t)}</h2><p>${esc(o.s)}</p>${o.d?`<p>${esc(o.d)}</p>`:''}</div><div>${links(o.l)}</div></div>`).join('')||
    `<div class="res"><div><h2>Nothing here yet</h2><p>Try a shorter word. For almost any condition, the Child Neurology Foundation has a directory.</p></div><div>${links([["Child Neurology Foundation","https://www.childneurologyfoundation.org/disorder-directory/"]])}</div></div>`;
  $('#count').textContent=w.length?`${hit.length} found`:'';
};
$('#q').addEventListener('input',e=>find(e.target.value));
$('[data-live]').addEventListener('submit',e=>e.preventDefault());
$('[data-find]').addEventListener('submit',e=>{e.preventDefault();$('#q').value=$('#q-home').value;find($('#q').value);location.hash='learn'});

const COVER={p:'book-1-cover',a:'Cover of Rio and the Strong House: Rio and Vagus swing on a rope past a house rigged like a ship'};
const src=p=>`img/${p.p}.webp`, at=n=>n?B[n-1]:COVER, ready=new Map();
// paintings are fetched and decoded ahead of time, so a page turn has nothing to wait for
const fetchPic=n=>{
  if(n<0||n>B.length||!at(n).p)return;
  const u=src(at(n)); if(ready.has(u))return ready.get(u);
  const im=new Image(); im.src=u; const d=im.decode().catch(()=>{ready.delete(u)}); d.im=im; ready.set(u,d);
  if(ready.size>14)ready.delete(ready.keys().next().value);
  return d;
};
let asked;
const loadBook=()=>asked||(asked=fetch('data/book-1.json').then(r=>r.json()).then(d=>{
  B=d.pages;
  $('#jump').innerHTML='<option value="0">Cover</option>'+B.map((p,i)=>p.c?`<option value="${i+1}">${esc(p.c)}</option>`:'').join('');
}).catch(e=>{asked=null;throw e}));
const titlePage=()=>{
  const k=+keep.get('book-1-page');
  return `<p class="series">The Island in the Sea, Book 1</p><h1>Rio and the Strong House</h1><p class="by">by <span class="stu">(student)</span> dr. jazz</p><p class="fin"><a class="btn" href="#book-1-page-1">Start reading</a>${k>1&&k<=B.length?`<a class="btn" href="#book-1-page-${k}">Keep going from page ${k}</a>`:''}</p>`;
};
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const show=async(n,way)=>{
  page=Math.min(Math.max(0,n),B.length);
  const here=page, p=at(page), im=$('#pic'), w=$('#words');
  $('#read').classList.toggle('solo',!p.p); // a page with no painting
  if(p.p&&im.getAttribute('src')!==src(p)){
    const d=fetchPic(page); let slow=setTimeout(()=>im.classList.add('wait'),60);
    d.then(()=>{clearTimeout(slow); if(page!==here)return;
      all('.ghost').forEach(g=>g.remove());
      if(way&&!calm.matches&&im.getAttribute('src')&&!im.classList.contains('wait')){
        const g=im.cloneNode(); g.removeAttribute('id'); g.alt=''; g.className='ghost';
        const s=getComputedStyle(im); Object.assign(g.style,{left:im.offsetLeft+'px',top:im.offsetTop+'px',width:im.offsetWidth+'px',height:im.offsetHeight+'px',objectFit:s.objectFit,objectPosition:s.objectPosition});
        g.addEventListener('animationend',()=>g.remove()); im.after(g);
      }
      im.src=src(p); im.alt=p.a; im.classList.remove('wait')});
  }
  $('#read').classList.toggle('at0',!page); w.classList.toggle('title',!page); w.classList.toggle('t',!page);
  w.classList.remove('go-next','go-back');
  w.innerHTML=!page?titlePage():(p.c?`<h1>${esc(p.c)}</h1>`:'')+p.b.map(([k,t])=>k==='try'?`<p class="try"><b>You try:</b> ${fmt(t)}</p>`:k==='qr'?'<p class="fin"><a class="btn" href="#book1">Get some hay</a></p>':k==='nb'?`<p class="nb">${fmt(t)}</p>`:`<p${k==='end'?' class="end"':''}>${fmt(t)}</p>`).join('')+
    (page===B.length?`<p class="fin">${p.b.some(b=>b[0]==='qr')?'':'<a class="btn" href="#book1">Get some hay</a>'}<a class="btn" href="#book-1">Read it again</a></p>`:'');
  if(way)w.classList.add(way>0?'go-next':'go-back');
  w.scrollTop=0; $('.spread').scrollTop=0;
  let c=page; while(c&&!B[c-1].c)c--; $('#jump').value=c;
  $('#num').textContent=page?`${page} of ${B.length}`:'Cover'; $('.track i').style.transform=`scaleX(${page/B.length})`;
  $('#prev').disabled=!page; $('#next').disabled=page===B.length;
  if(page)keep.set('book-1-page',page);
  count(page?`/book-1/page-${page}`:'/book-1',page?`Book 1, page ${page} of ${B.length}`:'Book 1, cover');
  await fetchPic(page); for(const k of[1,2,-1,3])if(page===here)await fetchPic(here+k);
};
const turn=d=>{const n=page+d; if(B&&n>=0&&n<=B.length){history.replaceState(null,'',n?`#book-1-page-${n}`:'#book-1');show(n,d)}};
$('#next').addEventListener('click',()=>turn(1)); $('#prev').addEventListener('click',()=>turn(-1));
$('#jump').addEventListener('change',e=>location.hash=+e.target.value?`book-1-page-${e.target.value}`:'book-1');
addEventListener('keydown',e=>{if($('#read').hidden||e.target.matches('select,input')||!B)return; if(e.key==='ArrowRight')turn(1); if(e.key==='ArrowLeft')turn(-1)});
// on a phone, swipe sideways to turn the page
let tx=0,ty=0,one=false;
$('.spread').addEventListener('touchstart',e=>{one=e.touches.length===1;tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
$('.spread').addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(one&&Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy)&&!String(getSelection()))turn(dx<0?1:-1)},{passive:true});
const sizes=[20,24,28,17]; let fs=+keep.get('fs')||20;
const size=()=>$('#words').style.setProperty('--fs',fs+'px'); size();
$('#aa').addEventListener('click',()=>{fs=sizes[(sizes.indexOf(fs)+1)%4];keep.set('fs',fs);size()});
const lamp=on=>{$('#read').classList.toggle('dim',on);$('#lamp').setAttribute('aria-pressed',on);$('#lamp').textContent=on?'Lights on':'Lights off';keep.set('dim',on?1:'')};
lamp(!!keep.get('dim')); $('#lamp').addEventListener('click',()=>lamp(!$('#read').classList.contains('dim')));

const root=document.documentElement;
const parse=()=>{const h=location.hash.slice(1), m=h.match(/^book-1(?:-page-(\d+))?$/); return{m,v:m?'read':views.includes(h)&&h!=='read'?h:'home'}};
const route=()=>{
  const {m,v}=parse();
  const was=views.find(x=>!document.getElementById(x).hidden);
  views.forEach(x=>document.getElementById(x).hidden=x!==v);
  root.classList.toggle('reading',v==='read'); root.classList.toggle('front',v==='home');
  all('header nav a').forEach(a=>a.hash.slice(1)===v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  let done;
  if(m){const n=+(m[1]||0); done=loadBook().then(()=>{show(n,was==='read'&&n!==page?n-page:0);return fetchPic(n)}).catch(()=>{$('#words').textContent='The book didn’t load. Please try again.'})}
  if(NAMES[v])count(...NAMES[v]);
  if(was!==v||v!=='read')scrollTo(0,0);
  return done;
};
// moving between parts of the site fades, and a book's cover grows from the shelf into the reader
const coverIn=v=>v==='read'?(page?null:$('#pic')):[...document.querySelectorAll(`#${v} img[src*="book-1-cover"]`)][0];
const onScreen=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.width>0};
const go=()=>{
  const was=views.find(x=>!document.getElementById(x).hidden), {m,v}=parse();
  root.classList.remove('fresh');
  if(!document.startViewTransition||calm.matches||document.hidden||was===v)return route();
  const from=coverIn(was), pair=onScreen(from)&&(v==='read'&&!m[1]||was==='read'); let to;
  if(pair)from.style.viewTransitionName='cover';
  const t=document.startViewTransition(async()=>{
    if(from)from.style.viewTransitionName='';
    await Promise.race([route(),new Promise(r=>setTimeout(r,700))]);
    if(pair){to=coverIn(v); if(onScreen(to))to.style.viewTransitionName='cover'}
  });
  t.finished.catch(()=>{}).then(()=>{if(to)to.style.viewTransitionName=''}); t.ready.catch(()=>{});
};
root.classList.add('fresh');
addEventListener('hashchange',go); route();
if(location.search==='?qr'){send('qr-book-1','Scanned the code in Book 1',1);history.replaceState(null,'','/'+location.hash)}
addEventListener('load',()=>setTimeout(()=>loadBook().then(()=>fetchPic(0)).catch(()=>{}),800));
}
