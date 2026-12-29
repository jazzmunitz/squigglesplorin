{
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const keep={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const fmt=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>');
const links=l=>l.map(([n,u])=>`<a class="lk" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('');
const views=['home','books','read','book1','learn','about'];
let L,B,page=1;

all('.please').forEach(e=>e.append($('#please').content.cloneNode(true)));

const loadLinks=fetch('data/links.json').then(r=>r.json()).then(d=>{
  L=d;
  $('#shelf').innerHTML=d.houses.map(h=>h.n===1?
    `<div class="house one"><a href="#book-1-page-1"><img src="img/book-1-cover.jpg" alt="Book 1 cover"></a><div><h2>Book 1: Rio and the Strong House</h2><p>${esc(h.a)}</p><p class="go"><a class="btn" href="#book-1-page-1">Read it free</a><a class="btn line" href="#book1">Learn more</a></p></div></div>`:
    `<div class="house"><h2>${h.n}. ${esc(h.h)}</h2><p>${esc(h.a)}</p><p class="st">Story in the works</p></div>`).join('');
  $('#links1').innerHTML=d.book1.map(g=>`<div class="grp"><h2>${esc(g.g)}</h2><div class="items">${g.items.map(i=>
    `<div><h3>${esc(i.in)}</h3><p class="who">${esc(i.who)}</p><p>${esc(i.d)}</p>${links(i.l)}</div>`).join('')}</div></div>`).join('')+
    `<p class="note">Links last checked ${esc(d.checked)}. These groups didn’t make this book.</p>`;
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

const loadBook=()=>B?Promise.resolve():fetch('data/book-1.json').then(r=>r.json()).then(d=>{
  B=d.pages;
  $('#jump').innerHTML=B.map((p,i)=>p.c?`<option value="${i+1}">${esc(p.c)}</option>`:'').join('');
});
const show=n=>{
  page=Math.min(Math.max(1,n),B.length);
  const p=B[page-1], im=$('#pic');
  im.src=`img/${p.p}.jpg`; im.alt=p.a;
  $('#words').innerHTML=(p.c?`<h1>${esc(p.c)}</h1>`:'')+p.b.map(([k,t])=>k==='try'?`<p class="try"><b>Try it.</b> ${fmt(t)}</p>`:k==='nb'?`<p class="nb">${fmt(t)}</p>`:`<p${k==='end'?' class="end"':''}>${fmt(t)}</p>`).join('')+
    (page===B.length?'<p class="fin"><a class="btn" href="#book1">Learn more, for grown-ups</a><a class="btn" href="#book-1-page-1">Read it again</a></p>':'');
  $('#words').scrollTop=0; $('.spread').scrollTop=0;
  let c=page; while(!B[c-1].c)c--; $('#jump').value=c;
  $('#num').textContent=`${page} of ${B.length}`; $('.track i').style.width=page/B.length*100+'%';
  $('#prev').disabled=page===1; $('#next').disabled=page===B.length;
  keep.set('book-1-page',page);
  if(B[page])new Image().src=`img/${B[page].p}.jpg`;
};
const turn=d=>{const n=page+d; if(n>=1&&n<=B.length){page=n;location.hash=`book-1-page-${n}`}};
$('#next').addEventListener('click',()=>turn(1)); $('#prev').addEventListener('click',()=>turn(-1));
$('#jump').addEventListener('change',e=>location.hash=`book-1-page-${e.target.value}`);
addEventListener('keydown',e=>{if($('#read').hidden||e.target.matches('select,input')||!B)return; if(e.key==='ArrowRight')turn(1); if(e.key==='ArrowLeft')turn(-1)});
const sizes=[20,24,28,17]; let fs=+keep.get('fs')||20;
const size=()=>$('#words').style.setProperty('--fs',fs+'px'); size();
$('#aa').addEventListener('click',()=>{fs=sizes[(sizes.indexOf(fs)+1)%4];keep.set('fs',fs);size()});
const lamp=on=>{$('#read').classList.toggle('dim',on);$('#lamp').setAttribute('aria-pressed',on);$('#lamp').textContent=on?'Lights on':'Lights off';keep.set('dim',on?1:'')};
lamp(!!keep.get('dim')); $('#lamp').addEventListener('click',()=>lamp(!$('#read').classList.contains('dim')));

const route=()=>{
  const h=location.hash.slice(1), m=h.match(/^book-1-page-(\d+)$/), v=m?'read':views.includes(h)&&h!=='read'?h:'home';
  const was=views.find(x=>!document.getElementById(x).hidden);
  views.forEach(x=>document.getElementById(x).hidden=x!==v);
  document.documentElement.classList.toggle('reading',v==='read');
  all('header nav a').forEach(a=>a.hash.slice(1)===v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(m)loadBook().then(()=>show(+m[1])).catch(()=>{$('#words').textContent='The book didn’t load. Please try again.'});
  if(was!==v||v!=='read')scrollTo(0,0);
};
addEventListener('hashchange',route); route();
}
