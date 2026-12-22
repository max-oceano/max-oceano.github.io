/* Rendu d'une page projet à partir de PROJETS (projets-data.js) */
{
const FX=window.FX,$=id=>document.getElementById(id),R='../';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rich=s=>esc(s).replace(/&lt;b&gt;/g,'<b>').replace(/&lt;\/b&gt;/g,'</b>');
const all=window.PROJETS,i=Math.max(0,all.findIndex(p=>p.slug===document.body.dataset.p)),P=all[i],N=all[(i+1)%all.length];
document.title=`${P.titre} - Maxence Lefour`;

FX.glow($('glow'));FX.topo($('topo'));FX.cube($('cube'),R+'index.html');

/* couverture */
$('cover').innerHTML=P.cover.img?`<img src="${R+P.cover.img}" alt="">`:'<canvas id="cvox" aria-hidden="true"></canvas>';
if(P.cover.voxel){$('cover').classList.add('vx');$('hero').classList.add('vxh');FX.voxel($('cvox'),{target:$('hero')})}
$('crumb').innerHTML=`<a href="${R}index.html#projets">Projets</a><span>/</span><span>${esc(P.titre)}</span>`;
$('title').textContent=P.titre;
$('ctx').innerHTML=`<span>${esc(P.ctx)}</span><span class="num">${esc(P.annee)}</span>`;
$('lead').textContent=P.lead;
$('cats').innerHTML=P.cats.map(c=>`<span>${esc(c)}</span>`).join('');

/* contenu */
$('main').innerHTML=P.sections.map(s=>{
  let h=`<section class="p-sec rv"><h2>${esc(s.t)}</h2>`;
  (s.p||[]).forEach(t=>h+=`<p>${rich(t)}</p>`);
  if(s.li)h+=`<ul class="p-list"${s.p?' style="margin-top:18px"':''}>${s.li.map(t=>`<li>${rich(t)}</li>`).join('')}</ul>`;
  if(s.steps)h+=`<ol class="steps">${s.steps.map(([b,d,st])=>`<li class="${st||''}"><i></i><b>${esc(b)}</b><span>${esc(d)}</span></li>`).join('')}</ol>`;
  if(s.media)h+=`<div class="media${s.media.length>1?' two':''}">${s.media.map(m=>`<figure><button type="button" class="zoom" aria-label="Agrandir">${m.v?`<video src="${R+m.v}" poster="${R+m.src}" autoplay muted loop playsinline></video>`:`<img src="${R+m.src}" alt="${esc(m.cap)}" loading="lazy">`}</button><figcaption>${esc(m.cap)}</figcaption></figure>`).join('')}</div>`;
  if(s.figs)h+=`<div class="figs">${s.figs.map(([b,d])=>`<div><b>${esc(b)}</b><span>${esc(d)}</span></div>`).join('')}</div>`;
  return h+'</section>'}).join('');

/* colonne latérale */
$('side').innerHTML=`<div class="mini"><canvas id="mini" aria-hidden="true"></canvas></div>
<div class="sheet"><dl>${P.fiche.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div>
<div class="sheet"><p class="stack">${P.stack.map(esc).join(' · ')}</p></div>
${P.liens.length?`<div class="links">${P.liens.map(([t,u])=>`<a class="btn" href="${esc(u)}" rel="noopener">${esc(t)} <i>→</i></a>`).join('')}</div>`:''}`;
FX.mini($('mini'),P.mini,$('side'));

/* agrandissement des figures */
const lb=document.createElement('div');lb.className='lb';lb.innerHTML='<div class="lbin"></div><p></p>';document.body.appendChild(lb);
document.querySelectorAll('.media .zoom').forEach(b=>b.addEventListener('click',()=>{const m=b.firstElementChild.cloneNode();if(m.tagName==='VIDEO'){m.autoplay=m.muted=m.loop=true;m.playsInline=true}lb.firstChild.replaceChildren(m);lb.lastChild.textContent=b.nextElementSibling.textContent;lb.classList.add('on')}));
lb.addEventListener('click',()=>lb.classList.remove('on'));addEventListener('keydown',e=>{if(e.key==='Escape')lb.classList.remove('on')});

/* lecteur de rapport */
const rv=$('rv');
if(P.rapport){const Rp=P.rapport;let k=0;
  $('rvt').textContent=Rp.titre;$('rvdl').href=R+Rp.pdf;
  const src=n=>`${R+Rp.dir}${String(n+1).padStart(2,'0')}.jpg`;
  const show=n=>{k=Math.max(0,Math.min(Rp.pages-1,n));const w=innerWidth>900;
    $('rvl').src=src(w&&k>0?(k%2?k:k-1):k);$('rvr').style.display=w&&k>0&&((k%2?k:k-1)+1)<Rp.pages?'':'none';if(w&&k>0)$('rvr').src=src((k%2?k:k-1)+1);
    $('rvn').textContent=w&&k>0?`${(k%2?k:k-1)+1}-${Math.min(Rp.pages,(k%2?k:k-1)+2)} / ${Rp.pages}`:`${k+1} / ${Rp.pages}`;
    $('rvp').disabled=k===0;$('rvx').disabled=w?(k%2?k:k-1)+2>=Rp.pages:k>=Rp.pages-1;
    const nx=w?(k%2?k:k-1)+2:k+1;if(nx<Rp.pages){const im=new Image();im.src=src(nx)}};
  const step=d=>{const w=innerWidth>900;if(w){const b=k===0?0:(k%2?k:k-1);show(d>0?(k===0?1:b+2):(b<=1?0:b-2))}else show(k+d)};
  $('rvp').onclick=()=>step(-1);$('rvx').onclick=()=>step(1);
  $('rvbook').addEventListener('click',e=>{const b=$('rvbook').getBoundingClientRect();step(e.clientX-b.left>b.width/2?1:-1)});
  addEventListener('keydown',e=>{const b=rv.getBoundingClientRect();if(b.top>innerHeight||b.bottom<0)return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
  addEventListener('resize',()=>show(k));show(0);
}else rv.remove();

/* galerie */
const gal=$('gal');
if(P.photos.length){
  $('strip').innerHTML=P.photos.map(u=>`<figure><img src="${R+u}" alt="" loading="lazy"></figure>`).join('');
  const st=$('strip'),figs=[...st.children],pad=()=>parseFloat(getComputedStyle(st).paddingLeft)||0;
  const idx=()=>{let b=0,d=1e9;figs.forEach((f,k)=>{const x=Math.abs(f.offsetLeft-pad()-st.scrollLeft);if(x<d){d=x;b=k}});return b};
  const go=k=>{k=Math.max(0,Math.min(figs.length-1,k));st.scrollTo({left:figs[k].offsetLeft-pad(),behavior:FX.RM?'auto':'smooth'})};
  const upd=()=>{const m=st.scrollWidth-st.clientWidth;$('gp').disabled=st.scrollLeft<4;$('gn').disabled=st.scrollLeft>m-4};
  $('gp').onclick=()=>go(idx()-1);$('gn').onclick=()=>go(idx()+1);st.addEventListener('scroll',upd,{passive:true});
  st.querySelectorAll('img').forEach(im=>im.addEventListener('load',upd));upd();
}else gal.remove();

/* projet suivant */
$('next').href=`${N.slug}.html`;$('nextt').textContent=N.titre;

/* apparitions, en-tête */
document.querySelectorAll('.rv').forEach(el=>new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){el.classList.add('in');o.disconnect()}},{threshold:.12}).observe(el));
const top=$('top');addEventListener('scroll',()=>top.classList.toggle('solid',scrollY>60),{passive:true});
}
