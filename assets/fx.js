/* fx.js v2 — moteurs visuels : champ de courant, voxels orbitaux, mini-instruments, carte des escales, fond topo, abysse */
(function(){
'use strict';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const C={abyss:'#04080e',deep:'#08111d',fosse:'#0d1a2b',line:'#1b3049',line2:'#2b4a6c',mist:'#8ea6bf',foam:'#e6eef3',acc:'#c8f25a',red:'#ff3d3d'};
const ACC='200,242,90';
const MONO='"IBM Plex Mono",monospace';

/* ---------- bruit ---------- */
const P=new Uint8Array(512);
(function(){const p=[...Array(256).keys()];let s=1337;for(let i=255;i>0;i--){s=(s*16807)%2147483647;const j=s%(i+1);[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)P[i]=p[i&255]})();
const fade=t=>t*t*t*(t*(t*6-15)+10),lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>v<a?a:v>b?b:v;
function grad(h,x,y,z){const u=h<8?x:y,v=h<4?y:(h===12||h===14?x:z);return((h&1)?-u:u)+((h&2)?-v:v)}
function noise(x,y,z){const X=Math.floor(x)&255,Y=Math.floor(y)&255,Z=Math.floor(z)&255;x-=Math.floor(x);y-=Math.floor(y);z-=Math.floor(z);const u=fade(x),v=fade(y),w=fade(z);const A=P[X]+Y,AA=P[A]+Z,AB=P[A+1]+Z,B=P[X+1]+Y,BA=P[B]+Z,BB=P[B+1]+Z;
  return lerp(lerp(lerp(grad(P[AA]&15,x,y,z),grad(P[BA]&15,x-1,y,z),u),lerp(grad(P[AB]&15,x,y-1,z),grad(P[BB]&15,x-1,y-1,z),u),v),lerp(lerp(grad(P[AA+1]&15,x,y,z-1),grad(P[BA+1]&15,x-1,y,z-1),u),lerp(grad(P[AB+1]&15,x,y-1,z-1),grad(P[BB+1]&15,x-1,y-1,z-1),u),v),w)}
const fbm=(x,y,z=0,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*noise(x*f,y*f,z*f);a*=.5;f*=2}return s};
let seed=7;const FX_ease=x=>x<0?0:x>1?1:1-Math.pow(1-x,3);const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---------- boucle partagée ---------- */
const jobs=new Set();let raf=0,last=0;
function loop(t){raf=0;const dt=Math.min(.05,(t-(last||t))/1000);last=t;for(const j of jobs)if(j.vis&&!document.hidden)j.step(t/1000,dt);if(!RM&&[...jobs].some(j=>j.vis))raf=requestAnimationFrame(loop)}
function register(el,step){const j={vis:false,step};jobs.add(j);new IntersectionObserver(e=>{j.vis=e[0].isIntersecting;if(j.vis&&!raf&&!RM)raf=requestAnimationFrame(loop)},{rootMargin:'80px'}).observe(el);if(RM)setTimeout(()=>step(4,0),80);return j}
function fit(cv){const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);return{x,w,h}}

/* ---------- sprites pixel ---------- */
const SPR={
  sail:{p:{w:'#e6eef3',h:'#8ea6bf'},m:['....w....','....ww...','....www..','....wwww.','....w....','hhhhhhhhh','.hhhhhhh.']},
  kayak:{p:{r:'#ff3d3d',h:'#e6eef3'},m:['....h....','rrrrrrrrr','.rrrrrrr.']},
  buoy:{p:{r:'#ff3d3d',w:'#e6eef3'},m:['.r.','rrr','www','.w.']},
  jelly:{p:{a:'#c8f25a',b:'rgba(200,242,90,.55)'},m:['.aaa.','aaaaa','a.a.a','b.b.b']},
  duck:{p:{y:'#ffd23f',e:'#04080e',b:'#ff8a1f',o:'#d9a72a'},m:['......yyy...','.....yyyyy..','.....yyeyybb','.....yyyyy..','yy...yyyy...','yyyyyyyyyy..','.yyyyyooyy..','..yyyyyyy...']}
};
function sprite(ctx,name,x,y,s,a=1){const S=SPR[name],m=S.m,h=m.length,w=m[0].length;ctx.globalAlpha=a;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=m[j][i];if(c!=='.'){ctx.fillStyle=S.p[c];ctx.fillRect(Math.round(x+(i-w/2)*s),Math.round(y+(j-h)*s),s,s)}}ctx.globalAlpha=1}

/* ---------- champ de courant (couverture) ---------- */
function field(cv,o={}){
  const G=['→','↗','↑','↖','←','↙','↓','↘'];
  let ctx,W,H,cell,cols,rows,hgt,psi,bg,atl,aw,thr=.12;
  const m={x:-1e4,y:-1e4,tx:-1e4,ty:-1e4,on:false},parts=[],floats=[],ducks=[],rip=[];
  const area=o.area||{lat:[43.30,43.12],lon:[5.18,5.52]};
  function atlas(color){const c=document.createElement('canvas'),d=2;aw=cell;c.width=aw*9*d;c.height=aw*d;const x=c.getContext('2d');x.scale(d,d);x.fillStyle=color;x.font=`500 ${Math.round(cell*.86)}px ${MONO}`;x.textAlign='center';x.textBaseline='middle';[...G,'·'].forEach((g,i)=>x.fillText(g,i*aw+aw/2,aw/2+1));return c}
  const Hh=(i,j)=>hgt[j*(cols+1)+i];
  const sea=(x,y)=>{const i=Math.floor(x/cell),j=Math.floor(y/cell);if(i<0||j<0||i>cols||j>rows)return false;return hgt[j*(cols+1)+i]<thr-.03};
  const safe=(x,y)=>sea(x,y)&&sea(x-14,y)&&sea(x+14,y)&&sea(x,y-18)&&sea(x-10,y-14)&&sea(x+10,y-14)&&sea(x,y+6);
  function spot(){for(let k=0;k<80;k++){const x=W*(.05+rnd()*.9),y=H*(.12+rnd()*.8);if(safe(x,y))return[x,y]}return[W*.3,H*.4]}
  function build(){
    const f=fit(cv);ctx=f.x;W=f.w;H=f.h;cell=W<640?13:15;cols=Math.ceil(W/cell);rows=Math.ceil(H/cell);
    hgt=new Float32Array((cols+1)*(rows+1));psi=new Float32Array((cols+1)*(rows+1));
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const nx=i/cols,ny=j/rows;const b=o.coast==='none'?-.6:(nx-.64)*1.05-(ny-.40)*1.1;hgt[j*(cols+1)+i]=fbm(i*.045,j*.045,3.1,5)*.9+b}
    atl=[atlas(C.foam),atlas(C.acc)];
    bg=document.createElement('canvas');const d=Math.min(devicePixelRatio||1,2);bg.width=W*d;bg.height=H*d;const b=bg.getContext('2d');b.scale(d,d);
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const h=Hh(i,j);if(h<=thr)continue;const k=clamp((h-thr)/.35,0,1);b.fillStyle=['#12223a','#162a43','#1b324e','#21395a'][Math.floor(k*3.99)];b.fillRect(i*cell,j*cell,cell,cell);if((i*7+j*13)%6===0){b.fillStyle='rgba(142,166,191,.16)';b.fillRect(i*cell+cell/2-1,j*cell+cell/2-1,2,2)}}
    [thr,thr-.08,thr-.17,thr-.28,thr-.42].forEach((L,n)=>{b.strokeStyle=n===0?'rgba(142,166,191,.55)':`rgba(43,74,108,${.9-n*.12})`;b.lineWidth=n?1:1.2;b.setLineDash(n===3?[3,4]:[]);b.beginPath();
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=Hh(i,j),c1=Hh(i+1,j),c2=Hh(i+1,j+1),c3=Hh(i,j+1),pts=[];const e=(p,q,x1,y1,x2,y2)=>{if((p>L)!==(q>L)){const t=(L-p)/(q-p);pts.push([(x1+(x2-x1)*t)*cell,(y1+(y2-y1)*t)*cell])}};e(a,c1,i,j,i+1,j);e(c1,c2,i+1,j,i+1,j+1);e(c3,c2,i,j+1,i+1,j+1);e(a,c3,i,j,i,j+1);if(pts.length>=2){b.moveTo(...pts[0]);b.lineTo(...pts[1])}if(pts.length===4){b.moveTo(...pts[2]);b.lineTo(...pts[3])}}
      b.stroke()});
    b.setLineDash([]);b.font=`11px ${MONO}`;b.fillStyle='rgba(142,166,191,.42)';
    for(let j=3;j<rows-1;j+=7)for(let i=((j*5)%11)+2;i<cols-1;i+=13+((i*j)%5)){const h=Hh(i,j);if(h<thr-.05)b.fillText(depthAt(h),i*cell,j*cell)}
    
    floats.length=0;seed=11;[['sail',2],['sail',2],['kayak',2],['buoy',2],['buoy',2],['sail',2]].slice(0,W<640?3:6).forEach(([n,s])=>{const[x,y]=spot();floats.push({n,s,x,y,ph:rnd()*6})});
  }
  const depthAt=h=>Math.round(clamp((thr-h)*190,2,480));
  function spawn(){for(let k=0;k<40;k++){const x=Math.random()*W,y=Math.random()*H;if(sea(x,y))return{x,y,tr:[],age:0,life:260+Math.random()*300}}return{x:0,y:0,tr:[],age:999,life:0}}
  function vel(x,y){const i=clamp(Math.floor(x/cell),1,cols-1),j=clamp(Math.floor(y/cell),1,rows-1),n=cols+1;return[(psi[(j+1)*n+i]-psi[(j-1)*n+i])*.5,-(psi[j*n+i+1]-psi[j*n+i-1])*.5]}
  build();let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(build,150)});document.fonts&&document.fonts.ready.then(build);
  const tgt=o.target||cv;
  tgt.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();m.tx=e.clientX-r.left;m.ty=e.clientY-r.top;if(!m.on){m.x=m.tx;m.y=m.ty}m.on=e.pointerType==='mouse'});
  tgt.addEventListener('pointerleave',()=>{m.on=false;o.onProbe&&o.onProbe(null)});
  tgt.addEventListener('click',e=>{if(e.target.closest('a,button'))return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(!safe(x,y))return;ducks.push({x,y,b:performance.now()/1000});if(ducks.length>14)ducks.shift();rip.push({x,y,b:performance.now()/1000})});
  let max=1e-6;
  return register(cv,(t)=>{
    const n=cols+1;m.x+=(m.tx-m.x)*.15;m.y+=(m.ty-m.y)*.15;
    const R=4.5,A=m.on?.55:0,mx=m.x/cell,my=m.y/cell,z=t*.022;
    let mm=1e-6;
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const k=j*n+i,s=clamp((thr-hgt[k])/.09,0,1);let p=noise(i*.05,j*.05,z)+.4*noise(i*.12+40,j*.12,z*1.6);if(A){const dx=i-mx,dy=j-my;p+=A*Math.exp(-(dx*dx+dy*dy)/(R*R))}psi[k]=p*s}
    const sp=new Float32Array(cols*rows),an=new Float32Array(cols*rows);
    for(let j=1;j<rows;j++)for(let i=1;i<cols;i++){const u=psi[(j+1)*n+i]-psi[(j-1)*n+i],v=-(psi[j*n+i+1]-psi[j*n+i-1]),q=j*cols+i;sp[q]=Math.hypot(u,v);an[q]=Math.atan2(-v,u);if(sp[q]>mm)mm=sp[q]}
    max+= (mm-max)*.1;
    const d=Math.min(devicePixelRatio||1,2);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(bg,0,0);ctx.setTransform(d,0,0,d,0,0);
    const rr=(R*cell*2.4)**2;
    for(let j=1;j<rows;j++)for(let i=1;i<cols;i++){const q=j*cols+i;if(hgt[j*n+i]>thr)continue;const x=i*cell,y=j*cell,dx=x-m.x,dy=y-m.y,dd=dx*dx+dy*dy,near=m.on&&dd<rr;if(!near)continue;const v=Math.min(1,sp[q]/max);let g=8;if(v>.2)g=((Math.round(an[q]/(Math.PI/4))%8)+8)%8;
      ctx.globalAlpha=(.25+v*.75)*(1-dd/rr);ctx.drawImage(atl[1],g*aw*2,0,aw*2,aw*2,x-cell/2,y-cell/2,cell,cell)}
    ctx.globalAlpha=1;
    // petits éléments sur l'eau
    for(const f of floats){const[u,v]=vel(f.x,f.y);const nx=f.x+u/max*.12,ny=f.y+v/max*.12;if(safe(nx,ny)&&nx>10&&nx<W-10&&ny>90&&ny<H-10){f.x=nx;f.y=ny}const bob=Math.sin(t*1.6+f.ph)*1.2;
      ctx.fillStyle='rgba(230,238,243,.25)';ctx.fillRect(f.x-6,f.y+2,12,1);sprite(ctx,f.n,f.x,f.y+bob,f.s,.9)}
    // canards
    const now=performance.now()/1000;
    for(const dk of ducks){const[u,v]=vel(dk.x,dk.y);const nx=dk.x+u/max*.18,ny=dk.y+v/max*.18;if(safe(nx,ny)){dk.x=nx;dk.y=ny}const a=now-dk.b,sc=a<.18?a/.18*1.35:a<.32?1.35-(a-.18)/.14*.35:1;const s=Math.max(1,Math.round(2*sc));sprite(ctx,'duck',dk.x,dk.y+Math.sin(t*2+dk.b)*1.3,s)}
    for(let k=rip.length-1;k>=0;k--){const r=rip[k],a=now-r.b;if(a>1.2){rip.splice(k,1);continue}ctx.strokeStyle=`rgba(${ACC},${1-a/1.2})`;ctx.beginPath();ctx.ellipse(r.x,r.y,6+a*40,3+a*16,0,0,7);ctx.stroke()}
    // sonde
    if(m.on){ctx.strokeStyle=C.acc;ctx.lineWidth=1;ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(m.x,m.y,14,0,7);ctx.stroke();ctx.globalAlpha=.45;ctx.beginPath();ctx.moveTo(m.x-26,m.y);ctx.lineTo(m.x-18,m.y);ctx.moveTo(m.x+18,m.y);ctx.lineTo(m.x+26,m.y);ctx.moveTo(m.x,m.y-26);ctx.lineTo(m.x,m.y-18);ctx.moveTo(m.x,m.y+18);ctx.lineTo(m.x,m.y+26);ctx.stroke();ctx.globalAlpha=1;ctx.fillStyle=C.acc;ctx.fillRect(m.x-1.5,m.y-1.5,3,3);
      if(o.onProbe){const i=clamp(Math.floor(m.x/cell),1,cols-1),j=clamp(Math.floor(m.y/cell),1,rows-1),h=hgt[j*n+i];o.onProbe({x:m.x,y:m.y,lat:area.lat[0]+(area.lat[1]-area.lat[0])*m.y/H,lon:area.lon[0]+(area.lon[1]-area.lon[0])*m.x/W,land:h>thr,depth:depthAt(h),cur:h>thr?0:Math.min(1,sp[j*cols+i]/max)*.45})}}
  });
}

/* ---------- bloc voxel orbital (rotation libre 360°) ---------- */
function voxel(cv,o={}){
  const NX=28,NZ=16,c=(NZ-1)/2,L=7;const T=[];
  for(let x=0;x<NX;x++)for(let z=0;z<NZ;z++){const dz=Math.abs(z-c)/c,w=.18+.62*Math.pow(x/(NX-1),1.4);const floor=Math.max(1,7.6-x*.26+noise(x*.3,z*.3,1)*.8);let h=floor;
    if(dz>w){const k=clamp((dz-w)/.16,0,1);const cliff=10.5+noise(x*.11,z*.14,7)*3+noise(x*.3,z*.3,2)*.7-Math.max(0,x-NX*.62)*.5;h=lerp(floor,Math.max(floor,cliff),k)}T.push(Math.max(1,Math.round(h)))}
  const sx=NX-9,sz=Math.round(c);
  const H=(x,z)=>x<0||z<0||x>=NX||z>=NZ?0:T[x*NZ+z];
  const N=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  const faces=[];
  const col=(x,y,z)=>{const ht=H(x,z);if(x===sx&&z===sz&&y===ht-1)return C.red;if(ht<=L)return y<ht-1?'#33495f':'#4f6a86';if(x<5&&ht<=L+2)return'#d8c79a';if(y>=ht-1)return ht>11?'#6f8a52':'#c8a979';return y>ht-3?'#b8935f':'#9b7a4e'};
  for(let x=0;x<NX;x++)for(let z=0;z<NZ;z++){const ht=H(x,z);for(let y=0;y<ht;y++){
    for(let f=0;f<6;f++){const[nx,ny,nz]=N[f];const X=x+nx,Y=y+ny,Z=z+nz;let solid;if(Y<0)solid=false;else if(X<0||Z<0||X>=NX||Z>=NZ)solid=false;else solid=Y<H(X,Z);if(!solid)faces.push({x,y,z,f,c:col(x,y,z),w:0})}}
    if(ht<L){faces.push({x,y:0,z,f:2,c:'',w:1,ht});for(let f of[0,1,4,5]){const[nx,,nz]=N[f];const X=x+nx,Z=z+nz;if(X<0||Z<0||X>=NX||Z>=NZ)for(let y=ht;y<L;y++)faces.push({x,y,z,f,c:'',w:2})}}}
  // coins de chaque face (cube unitaire)
  const Q=[[[1,0,0],[1,1,0],[1,1,1],[1,0,1]],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],[[0,1,0],[0,1,1],[1,1,1],[1,1,0]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]];
  let yaw=1.18,pitch=.4,ty=yaw,tp=pitch,hov=false;
  const host=o.target||cv;
  host.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect(),mx=clamp((e.clientX-r.left)/r.width,0,1),my=clamp((e.clientY-r.top)/r.height,0,1);ty=1.18+(mx-.5)*1.9;tp=.4+(my-.5)*.6;hov=true});
  host.addEventListener('pointerleave',()=>hov=false);
  const L3=[.35,.85,.4],ln=Math.hypot(...L3);
  function shade(hex,k){const n=parseInt(hex.slice(1),16);return`rgb(${Math.min(255,(n>>16&255)*k)|0},${Math.min(255,(n>>8&255)*k)|0},${Math.min(255,(n&255)*k)|0})`}
  return register(cv,(t,dt)=>{
    const {x:ctx,w,h}=fit(cv);ctx.clearRect(0,0,w,h);
    if(!hov){ty=1.18+Math.sin(t*.22)*.35;tp=.4+Math.sin(t*.17)*.06}yaw+=(ty-yaw)*.06;pitch+=(tp-pitch)*.06;
    const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch);
    const s=Math.min(w,h*1.1)/(Math.hypot(NX,NZ)*1.02),cx=w/2,cy=h/2;
    const rot=(X,Y,Z)=>{X-=NX/2;Y-=L*.6;Z-=NZ/2;const x1=X*ca-Z*sa,z1=X*sa+Z*ca;const y2=Y*cb-z1*sb,z2=Y*sb+z1*cb;return[cx+x1*s,cy-y2*s,z2]};
    const list=[];
    for(const F of faces){
      const[nx,ny,nz]=N[F.f];const nz2=ny*sb+(nx*sa+nz*ca)*cb;if(nz2<=0)continue;
      let y0=F.y;let surf=0;
      if(F.w===1){surf=L-1+.35*Math.pow(F.x/(NX-1),1.6)*Math.sin(F.x*.75-t*2+F.z*.12)+.0;y0=surf}
      const pts=Q[F.f].map(([a,b,cc])=>rot(F.x+a,y0+b,F.z+cc));
      const dep=(pts[0][2]+pts[1][2]+pts[2][2]+pts[3][2])/4+(F.w?.01:0);
      const lam=Math.max(0,(nx*L3[0]+ny*L3[1]+nz*L3[2])/ln);
      list.push({pts,dep,F,lam});
    }
    const bxp=NX-2.5,bzp=c,bsf=L+.35*Math.sin((NX-2)*.75-t*2+bzp*.12);
    const cube=(x0,y0,z0,dx,dy,dz,col)=>{for(let f=0;f<6;f++){const[nx,ny,nz]=N[f];const nz2=ny*sb+(nx*sa+nz*ca)*cb;if(nz2<=0)continue;const pts=Q[f].map(([a,b,cc])=>rot(x0+a*dx,y0+b*dy,z0+cc*dz));const dep=(pts[0][2]+pts[1][2]+pts[2][2]+pts[3][2])/4+.02;const lam=Math.max(0,(nx*L3[0]+ny*L3[1]+nz*L3[2])/ln);list.push({pts,dep,lam,F:{c:col,w:0}})}};
    cube(bxp-.45,bsf-.3,bzp-.45,.9,.8,.9,C.acc);cube(sx+.2,H(sx,sz),sz+.2,.6,.7,.6,C.red);cube(bxp-.1,bsf+.4,bzp-.1,.2,1.3,.2,'#e6eef3');
    list.sort((a,b)=>a.dep-b.dep);
    ctx.lineWidth=.6;
    for(const{pts,F,lam}of list){
      ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<4;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath();
      if(F.w===1){ctx.fillStyle='rgba(110,170,200,.24)';ctx.fill();ctx.strokeStyle='rgba(180,215,235,.3)';ctx.stroke()}
      else if(F.w===2){ctx.fillStyle='rgba(120,170,200,.07)';ctx.fill();ctx.strokeStyle='rgba(180,215,235,.12)';ctx.stroke()}
      else{ctx.fillStyle=shade(F.c,.5+.62*lam);ctx.fill();ctx.strokeStyle='rgba(4,8,14,.32)';ctx.stroke()}
    }
    const sp=rot(sx+.5,H(sx,sz)+.35,sz+.5);ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(sp[0],sp[1],0,sp[0],sp[1],s*2.4);g.addColorStop(0,`rgba(255,61,61,${.38+.22*Math.sin(t*3)})`);g.addColorStop(1,'rgba(255,61,61,0)');ctx.fillStyle=g;ctx.fillRect(sp[0]-s*3,sp[1]-s*3,s*6,s*6);ctx.restore();
    ctx.font=`12px ${MONO}`;ctx.lineWidth=1;
    const lab=(p,dx,dy,txt,c)=>{ctx.strokeStyle='rgba(230,238,243,.45)';ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[0]+dx,p[1]+dy);ctx.stroke();ctx.fillStyle=c;ctx.textAlign=dx>0?'left':'right';ctx.fillText(txt,p[0]+dx+(dx>0?6:-6),p[1]+dy+4)};
    lab(sp,-s*3,s*2.6,'capteur de fond',C.red);
    lab(rot(bxp,bsf+1.7,bzp),-s*1.4,-s*3,'bouée du Planier',C.acc);
  });
}

/* ---------- mini-instruments ---------- */
const AUS={l0:112,b1:-9,st:0.6,w:74,rows:'00c000000000783c000|000c0c000000001e000|0002080000000007800|0000000000000000000|0000000030001000000|000000001cc03000000|00000001ffc03800000|00000001ff803800000|00000003ff803800000|000001e3ff003e00000|000003ffff003f00000|000007ffff803f00000|000007ffffe07f00000|00002ffffff07f80000|00003ffffffc7f80000|00003fffffffff80000|00007fffffffffc0000|0000ffffffffffe0000|0001fffffffffff0000|001ffffffffffffc000|01fffffffffffffc000|03fffffffffffffe000|07fffffffffffffe000|1fffffffffffffff800|1fffffffffffffff800|1fffffffffffffffc00|1ffffffffffffffff00|0ffffffffffffffff00|0ffffffffffffffff80|1ffffffffffffffff80|0ffffffffffffffff80|0ffffffffffffffff80|0ffffffffffffffffc0|07fffffffffffffffc0|03fffffffffffffff80|07fffffffffffffff80|03fffffffffffffff80|03fffffffffffffff80|01fffff03ffffffff80|01fffe0007fffffff00|01fff80003efffffe00|03fff00001cfffffc00|03f80000019fffffc00|00e00000009fffff800|00000000000fffff800|000000000003ffff000|000000000001ffff000|000000000001ffff000|000000000000fff8000|0000000000001de0000|0000000000000000000|0000000000000000000|0000000000000000000|0000000000000100000|00000000000001f8000|00000000000000f8000|00000000000000f0000|0000000000000060000|0000000000000000000|0000000000000000000'.split('|')};
const AUSB=AUS.rows.map(r=>[...r].map(c=>parseInt(c,16).toString(2).padStart(4,'0')).join('').slice(0,AUS.w));
const LIZ=['.............######...........','...........##########.........','.........##############.......','........#################.....','.......###################....','......####################....','.....#####################....','....######################....','...#######################....','...######################.....','....####################......','.....##################~~.....','......###############~~~~~....','.......############~~~~~~~~...','........#########~~~~~~~~~~##.','.........######~~~~~~~~~~~####','..........###~~~~~~~~~~~~~~##.','...........rrrrrrr~~~~~~~rrr..','............##rrrrrrrrrrrr....','...........####...............','............##................'];
const minis={
  drift(ctx,w,h,t,on,st){
    const cell=Math.max(6,Math.round(w/42)),land=(x,y)=>{const i=Math.floor(x/cell),j=Math.floor(y/cell);return fbm(i*.08*42/(w/cell),j*.08*42/(w/cell),9)+(j/(h/cell))*-.95+.42>.1};
    if(!st.tr||st.w!==w){st.w=w;st.bg=document.createElement('canvas');const d=2;st.bg.width=w*d;st.bg.height=h*d;const b=st.bg.getContext('2d');b.scale(d,d);
      for(let j=0;j<h/cell;j++)for(let i=0;i<w/cell;i++){const x=i*cell+cell/2,y=j*cell+cell/2;if(land(x,y)){b.fillStyle=land(x,y-cell*2)?'#1c3450':'#16304b';b.fillRect(i*cell,j*cell,cell-1,cell-1)}else if((i+j)%3===0){b.fillStyle='rgba(142,166,191,.16)';b.fillRect(x-1,y-1,2,2)}}
      st.tr=[];seed=5;const bx=w*.82,by=h*.78;
      for(let k=0;k<7;k++){let x=bx+(rnd()-.5)*w*.08,y=by+(rnd()-.5)*h*.08;const pts=[[x,y]];
        for(let s2=0;s2<220;s2++){let vx=-1+noise(x*.01,y*.01,k*.3)*.35,vy=-.32+noise(x*.01+9,y*.01,k*.3)*.3;
          if(land(x,y-cell*2.2))vy=Math.max(vy,.35);if(land(x-cell*1.5,y-cell))vy=Math.max(vy,.5);
          const nx=x+vx*w/420*1.2,ny=y+vy*w/420*1.2;if(nx<cell||ny>h-cell||land(nx,ny))break;x=nx;y=ny;pts.push([x,y])}
        st.tr.push(pts)}
      b.lineWidth=1;for(const p of st.tr){b.strokeStyle='rgba(230,238,243,.25)';b.beginPath();p.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y));b.stroke()}
      b.setLineDash([3,4]);b.strokeStyle='rgba(255,61,61,.85)';b.beginPath();b.arc(bx,by,Math.max(10,w*.05),0,7);b.stroke();b.setLineDash([])}
    ctx.drawImage(st.bg,0,0,w,h);
    const ps=Math.max(1,Math.round(w/200));
    for(let k=0;k<st.tr.length;k++){const p=st.tr[k],n=p.length;if(n<2)continue;const i=Math.floor((t*(on?30:12)+k*17)%n),[x,y]=p[i];sprite(ctx,'jelly',x,y+ps*2,ps,.95)}
  },
  ctd(ctx,w,h,t,on){
    const k=w/400,sl=h*.34;ctx.fillStyle='#0b1828';ctx.fillRect(0,sl,w,h-sl);
    ctx.fillStyle='rgba(142,166,191,.22)';for(let x=0;x<w;x+=8*k){ctx.fillRect(x,sl+Math.sin(x*.05/k+t*1.4)*1.2*k,5*k,1)}
    const px=Math.max(4,8*k);for(let i=0;i<w/px;i++){const y=h-6*k-Math.abs(fbm(i*.09,2,0,3))*28*k;for(let yy=Math.floor(y/px)*px;yy<h;yy+=px){ctx.fillStyle=yy<y+px?'#2b4a6c':'#16283f';ctx.fillRect(i*px,yy,px-1,px-1)}}
    const u=Math.max(2,Math.round(w/120)),bx=w*.58,by=sl+Math.sin(t*1.3)*u*.6;
    const hull=['..............wwwwww..','.............wwddwdw..','............wwwwwwww..','wwwwwwwwwwwwwwwwwwwwwwww','.hhhhhhhhhhhhhhhhhhhhhh.','..hhhhhhhhhhhhhhhhhhhh..'];
    const col={w:C.foam,d:C.deep,h:'#9fb2c4'};const hw=hull[0].length*u;
    hull.forEach((row,j)=>[...row].forEach((c,i)=>{if(c!=='.'){ctx.fillStyle=col[c];ctx.fillRect(bx-hw/2+i*u,by-(hull.length-3)*u+j*u-u*3,u,u)}}));
    const ax=bx-hw/2+u,ay=by-u*10;ctx.strokeStyle=C.foam;ctx.lineWidth=Math.max(1.5,2*k);ctx.beginPath();ctx.moveTo(bx-hw/2+u*4,by-u*3);ctx.lineTo(ax-u*3,ay);ctx.lineTo(ax+u*2,ay);ctx.stroke();
    const cyc=(t*(on?.2:.09))%1,q=cyc<.5?cyc*2:2-cyc*2,e=q*q*(3-2*q),cy=sl+u*6+e*(h-sl-u*22);
    ctx.strokeStyle='rgba(230,238,243,.65)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(ax-u*3,ay);ctx.lineTo(ax-u*3,cy-u*3);ctx.stroke();
    ctx.fillStyle=C.acc;ctx.fillRect(ax-u*6,cy-u*3,u*6,u*7);ctx.fillStyle=C.deep;for(let i=0;i<2;i++)ctx.fillRect(ax-u*5+i*u*2.5,cy-u*2,u,u*5);
    if(on){ctx.fillStyle=`rgba(${ACC},.12)`;ctx.fillRect(ax-u*8,cy-u*5,u*10,u*11)}
    ctx.font=`${Math.max(10,12*k)}px ${MONO}`;ctx.fillStyle=C.acc;ctx.fillText(`${Math.round(e*60)} m`,ax+u*2,cy+u*2);
  },
  island(ctx,w,h,t,on,st){
    const INK='#c9d7e2',PAPER='#0c1828';
    if(!st.bg||st.w!==w){st.w=w;const d=2,c=document.createElement('canvas');c.width=w*d;c.height=h*d;const b=c.getContext('2d');b.scale(d,d);st.bg=c;
      b.fillStyle=PAPER;b.fillRect(0,0,w,h);
      const R=LIZ.length,Cc=LIZ[0].length;let F=LIZ.map(r=>[...r].map(ch=>ch==='#'?1:0)),Rf=LIZ.map(r=>[...r].map(ch=>ch==='r'?1:0));
      const blur=A=>A.map((row,j)=>row.map((_,i)=>{let s=0,n=0;for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){const v=A[j+y]&&A[j+y][i+x];if(v!==undefined){s+=v;n++}}return s/n}));
      F=blur(blur(F));Rf=blur(Rf);
      const sc=Math.min(w/(Cc+4),h/(R+2))*.58,ox=(w-Cc*sc)/2,oy=(h-R*sc)/2;st.sc=sc;st.ox=ox;st.oy=oy;
      const g=Math.max(2,sc/3),gw=Math.ceil(Cc*sc/g),gh=Math.ceil(R*sc/g),val=(A,x,y)=>{const fx=x/sc-.5,fy=y/sc-.5,i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,G=(a,b)=>A[b]&&A[b][a]!==undefined?A[b][a]:0;return G(i,j)*(1-u)*(1-v)+G(i+1,j)*u*(1-v)+G(i,j+1)*(1-u)*v+G(i+1,j+1)*u*v};
      const V=[];for(let j=0;j<=gh;j++){V.push([]);for(let i=0;i<=gw;i++)V[j].push(val(F,i*g,j*g))}
      // graticule
      b.strokeStyle='rgba(142,166,191,.14)';b.lineWidth=.8;for(let x=w*.2;x<w;x+=w*.3){b.beginPath();b.moveTo(x,0);b.lineTo(x,h);b.stroke()}for(let y=h*.25;y<h;y+=h*.5){b.beginPath();b.moveTo(0,y);b.lineTo(w,y);b.stroke()}
      // hachures de terre
      b.strokeStyle='rgba(142,166,191,.45)';b.lineWidth=.7;
      for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){if(V[j][i]>.5&&(i+j)%2===0){const x=ox+i*g,y=oy+j*g;b.beginPath();b.moveTo(x,y+g);b.lineTo(x+g,y);b.stroke()}}
      // trait de côte + lignes d'eau
      [[.5,1.3,[]],[.36,.8,[]],[.24,.7,[]],[.13,.6,[2,3]]].forEach(([L,lw,da])=>{b.strokeStyle=INK;b.lineWidth=lw;b.setLineDash(da);b.beginPath();
        for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const a=V[j][i],c1=V[j][i+1],c2=V[j+1][i+1],c3=V[j+1][i],p=[];const e=(p1,p2,x1,y1,x2,y2)=>{if((p1>L)!==(p2>L)){const u=(L-p1)/(p2-p1);p.push([ox+(x1+(x2-x1)*u)*g,oy+(y1+(y2-y1)*u)*g])}};e(a,c1,i,j,i+1,j);e(c1,c2,i+1,j,i+1,j+1);e(c3,c2,i,j+1,i+1,j+1);e(a,c3,i,j,i,j+1);if(p.length>=2){b.moveTo(...p[0]);b.lineTo(...p[1])}if(p.length===4){b.moveTo(...p[2]);b.lineTo(...p[3])}}
        b.stroke()});b.setLineDash([]);
      // récif : petites croix
      b.strokeStyle='rgba(200,242,90,.55)';b.lineWidth=.8;for(let j=0;j<gh;j+=2)for(let i=0;i<gw;i+=2)if(val(Rf,i*g,j*g)>.3&&V[j][i]<.4){const x=ox+i*g,y=oy+j*g;b.beginPath();b.moveTo(x-1.5,y);b.lineTo(x+1.5,y);b.moveTo(x,y-1.5);b.lineTo(x,y+1.5);b.stroke()}
      // sondes
      const fs=Math.max(9,Math.round(w/34));b.font=`italic ${fs}px "IBM Plex Serif",serif`;b.fillStyle='rgba(142,166,191,.7)';
      [[.06,.2,'18'],[.12,.75,'14'],[.86,.18,'22'],[.9,.55,'16'],[.55,.94,'9'],[.3,.9,'12'],[.75,.85,'7']].forEach(([x,y,n])=>b.fillText(n,x*w,y*h));
      // nom
      b.font=`italic ${Math.max(11,Math.round(w/20))}px "IBM Plex Serif",serif`;b.fillStyle=INK;b.fillText('Lizard I.',ox+sc*6,oy+sc*7.3);
      // rose des vents
      const rx=w-fs*2.6,ry=fs*2.6,rr=fs*1.7;b.strokeStyle=INK;b.lineWidth=.8;b.beginPath();b.arc(rx,ry,rr*.7,0,7);b.stroke();
      for(let k=0;k<8;k++){const a=k*Math.PI/4,L2=k%2?rr*.55:rr;b.beginPath();b.moveTo(rx,ry);b.lineTo(rx+Math.sin(a)*L2,ry-Math.cos(a)*L2);b.stroke()}
      b.fillStyle=INK;b.font=`${fs}px "IBM Plex Serif",serif`;b.fillText('N',rx-fs*.3,ry-rr-2);
      // cadre
      b.strokeStyle=INK;b.lineWidth=1;b.strokeRect(3,3,w-6,h-6);
    }
    ctx.drawImage(st.bg,0,0,w,h);
    const sc=st.sc,ox=st.ox,oy=st.oy,P=(i,j)=>[ox+i*sc,oy+j*sc],stn=P(15,17.2),sites=[P(22.5,13),P(28,18.2),P(20,19.8),P(2.5,13)];
    ctx.strokeStyle=INK;sites.forEach(([x,y])=>{ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.stroke()});
    const per=6,seg=Math.floor(t/per)%sites.length,f2=(t%per)/per,a=f2<.5?f2*2:2-f2*2,e=a*a*(3-2*a),tg=sites[seg],bx=stn[0]+(tg[0]-stn[0])*e,by=stn[1]+(tg[1]-stn[1])*e;
    ctx.setLineDash([2,3]);ctx.strokeStyle='rgba(200,242,90,.6)';ctx.beginPath();ctx.moveTo(...stn);ctx.lineTo(...tg);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle=C.red;ctx.fillRect(stn[0]-3.5,stn[1]-3.5,7,7);
    ctx.fillStyle=C.acc;ctx.beginPath();ctx.moveTo(bx-5,by-2);ctx.lineTo(bx+5,by-2);ctx.lineTo(bx+3,by+2);ctx.lineTo(bx-3,by+2);ctx.closePath();ctx.fill();
  },
  heat(ctx,w,h,t,on,st){
    const rows=AUSB.length,cols=AUS.w,cs=Math.min((w*.58)/cols,(h*.84)/rows),ox=w*.03,oy=(h-rows*cs)/2,fs=Math.max(10,Math.round(w/30));
    const P=(lat,lon)=>[ox+(lon-AUS.l0)/AUS.st*cs,oy+(AUS.b1-lat)/AUS.st*cs];
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(AUSB[j][i]==='1'){ctx.fillStyle='rgba(142,166,191,.42)';const r=Math.max(1,cs*.62);ctx.fillRect(ox+i*cs,oy+j*cs,r,r)}
    if(!st.reef){st.reef=[];seed=21;for(let lat=-10.6;lat>=-24.2;lat-=.32){const j=Math.round((AUS.b1-lat)/AUS.st);let e=0;for(let i=0;i<cols;i++)if(AUSB[j]&&AUSB[j][i]==='1'&&AUS.l0+i*AUS.st>140)e=i;const lon=AUS.l0+e*AUS.st+.9+(lat<-19?(-19-lat)*.32:0)+rnd()*.5;const m=lat>-15?.41:lat>-20?.11:.02;st.reef.push({lat,lon,d:rnd()<m*1.6&&rnd()<.75,k:rnd()})}}
    const cyc=(t*(on?.28:.13))%1,p=Math.min(1,cyc/.7);
    for(const c of st.reef){const[x,y]=P(c.lat,c.lon);let col='#ff7a59';if(c.d){const q=clamp((p-c.k*.5)/.35,0,1);col=q<.5?`rgb(255,${Math.round(122+q*2*133)},${Math.round(89+q*2*166)})`:`rgb(${Math.round(255-(q-.5)*2*150)},${Math.round(255-(q-.5)*2*150)},${Math.round(255-(q-.5)*2*140)})`}
      const r=Math.max(2,cs*.9);ctx.fillStyle=col;ctx.fillRect(x-r/2,y-r/2,r,r)}
    ctx.font=`${fs}px ${MONO}`;ctx.textBaseline='middle';const lx=w*.58;
    [[-12.5,'Nord','41 %',.24],[-17.5,'Centre','11 %',.47],[-22.5,'Sud','2 %',.7]].forEach(([lat,n,v,k])=>{const[px,py]=P(lat,151.5),y=h*k;ctx.strokeStyle='rgba(230,238,243,.3)';ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(lx-6,y);ctx.stroke();ctx.fillStyle=C.mist;ctx.fillText(n,lx,y);ctx.fillStyle='#ff7a59';ctx.fillText(v,lx+ctx.measureText(n+' ').width,y)});
    ctx.fillStyle=C.mist;ctx.fillText('mortalité estimée · 2016',w*.04,h-fs*.9);ctx.textBaseline='alphabetic';
  },
  signal(ctx,w,h,t,on){
    const sp=20;ctx.strokeStyle='#1b3049';ctx.lineWidth=1;for(let x=0;x<w;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
    const row=(y0,a,col,lw)=>{ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();for(let x=0;x<=w;x+=2){const u=(x+t*sp)*.045,v=Math.sin(u)*.7+Math.sin(u*1.13+1)*.5+Math.sin(u*.31)*.3;x?ctx.lineTo(x,y0+v*a):ctx.moveTo(x,y0+v*a)}ctx.stroke()};
    row(h*.32,h*.13,'rgba(230,238,243,.6)',1.2);row(h*.72,h*.055,C.acc,1.8);
    ctx.font=`12px ${MONO}`;ctx.fillStyle=C.mist;ctx.fillText('large · Planier',10,18);ctx.fillStyle=C.acc;ctx.fillText('fond · calanque',10,h*.72-h*.12);
  }
};
function mini(cv,kind,host){let on=false;const st={};(host||cv).addEventListener('pointerenter',()=>on=true);(host||cv).addEventListener('pointerleave',()=>on=false);return register(cv,t=>{const{x,w,h}=fit(cv);x.clearRect(0,0,w,h);minis[kind](x,w,h,t,on,st)})}

/* ---------- carte des escales (points) ---------- */
function atlas(cv,stops,o={}){
  const Wd=window.WORLD,bits=Wd.rows.map(r=>[...r].map(c=>parseInt(c,16).toString(2).padStart(4,'0')).join('').slice(0,Wd.w));
  let act=-1,shown=0;
  const api={pts:[],set(i){act=i},show(){shown=performance.now()/1000},hit(x,y){let b=-1,d=28*28;api.pts.forEach(([px,py],i)=>{const q=(px-x)**2+(py-y)**2;if(q<d){d=q;b=i}});return b}};
  register(cv,t=>{
    const{x:ctx,w,h}=fit(cv);ctx.clearRect(0,0,w,h);
    const cols=Wd.w,rows=bits.length,cs=Math.min(w/cols,h/rows),ox=(w-cols*cs)/2,oy=(h-rows*cs)/2;
    const proj=(lat,lon)=>[ox+(lon-Wd.l0)/Wd.st*cs+cs/2,oy+(Wd.b1-lat)/Wd.st*cs+cs/2];
    const pts=stops.map(s=>proj(s.lat,s.lon));api.pts=pts;
    const a=act>=0?pts[act]:null;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){if(bits[j][i]!=='1')continue;const x=ox+i*cs+cs/2,y=oy+j*cs+cs/2;let al=.32;if(a){const d=Math.hypot(x-a[0],y-a[1]);al+=Math.max(0,.5-d/(cs*14))}ctx.fillStyle=al>.4?`rgba(${ACC},${al-.2})`:`rgba(142,166,191,${al})`;const r=Math.max(1.2,cs*.36);ctx.fillRect(x-r/2,y-r/2,r,r)}
    // graticule
    ctx.strokeStyle='rgba(43,74,108,.35)';ctx.lineWidth=1;for(let lon=0;lon<=160;lon+=30){const[x]=proj(0,lon);ctx.beginPath();ctx.moveTo(x,oy);ctx.lineTo(x,oy+rows*cs);ctx.stroke()}for(let lat=-30;lat<=60;lat+=30){const[,y]=proj(lat,0);ctx.beginPath();ctx.moveTo(ox,y);ctx.lineTo(ox+cols*cs,y);ctx.stroke()}
    const el=shown?Math.min(1,(performance.now()/1000-shown)/3):RM?1:0;
    for(let k=1;k<pts.length;k++){const[x0,y0]=pts[k-1],[x1,y1]=pts[k],dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),cxp=(x0+x1)/2-dy*.18,cyp=(y0+y1)/2+dx*.18-L*.08;
      const segP=clamp(el*(pts.length-1)-(k-1),0,1);if(segP<=0)continue;
      ctx.setLineDash([4,5]);ctx.lineDashOffset=-t*14;const hi=act===k||act===k-1;ctx.strokeStyle=hi?C.acc:'rgba(230,238,243,.55)';ctx.lineWidth=hi?1.8:1.2;ctx.beginPath();ctx.moveTo(x0,y0);
      const N=40;for(let s=1;s<=N*segP;s++){const u=s/N,x=(1-u)*(1-u)*x0+2*(1-u)*u*cxp+u*u*x1,y=(1-u)*(1-u)*y0+2*(1-u)*u*cyp+u*u*y1;ctx.lineTo(x,y)}ctx.stroke();ctx.setLineDash([])}
    pts.forEach(([x,y],k)=>{const on=k===act;ctx.fillStyle=on?C.acc:C.foam;ctx.fillRect(x-4,y-4,8,8);if(on){const r=8+((t*14)%18);ctx.strokeStyle=`rgba(${ACC},${1-(r-8)/18})`;ctx.strokeRect(x-r,y-r,r*2,r*2)}
      if(!on)return;ctx.font=`italic ${w<600?14:17}px "IBM Plex Serif",serif`;ctx.fillStyle=C.acc;const lx=stops[k].lx||1;ctx.textAlign=lx>0?'left':'right';ctx.fillText(stops[k].name,x+lx*10,y+(stops[k].ly||-8))});
    ctx.textAlign='left';
  });
  return api;
}

/* ---------- fond topographique (évolue avec le défilement) ---------- */
function topo(cv){
  let pend=false;
  function draw(){pend=false;const{x:ctx,w,h}=fit(cv);ctx.clearRect(0,0,w,h);const sy=scrollY,doc=Math.max(1,document.body.scrollHeight-innerHeight),k=sy/doc;
    const cell=w<700?20:18,cols=Math.ceil(w/cell)+1,rows=Math.ceil(h/cell)+1,v=new Float32Array(cols*rows);
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)v[j*cols+i]=fbm(i*cell*.0028,(j*cell+sy*.35)*.0028,k*1.6,3);
    for(let L=-.45;L<=.45;L+=.075){const major=Math.abs(Math.round(L/.075))%4===0;
      ctx.strokeStyle=major?`rgba(${Math.round(70+k*60)},${Math.round(110+k*40)},${Math.round(150-k*40)},.16)`:'rgba(60,95,130,.08)';ctx.lineWidth=major?1:.8;ctx.beginPath();
      for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){const a=v[j*cols+i],b=v[j*cols+i+1],c2=v[(j+1)*cols+i+1],d=v[(j+1)*cols+i],p=[];const e=(p1,p2,x1,y1,x2,y2)=>{if((p1>L)!==(p2>L)){const u=(L-p1)/(p2-p1);p.push([(x1+(x2-x1)*u)*cell,(y1+(y2-y1)*u)*cell])}};e(a,b,i,j,i+1,j);e(b,c2,i+1,j,i+1,j+1);e(d,c2,i,j+1,i+1,j+1);e(a,d,i,j,i,j+1);if(p.length>=2){ctx.moveTo(...p[0]);ctx.lineTo(...p[1])}if(p.length===4){ctx.moveTo(...p[2]);ctx.lineTo(...p[3])}}
      ctx.stroke()}}
  const req=()=>{if(!pend){pend=true;requestAnimationFrame(draw)}};addEventListener('scroll',req,{passive:true});addEventListener('resize',req);draw();
}

/* ---------- bandeau topo (pied de page) ---------- */
function abyss(cv,o={}){
  const m={x:-1e4,y:-1e4,tx:-1e4,ty:-1e4,a:0,ta:0};const host=o.target||cv;
  host.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();m.tx=e.clientX-r.left;m.ty=e.clientY-r.top;if(m.x<-1e3){m.x=m.tx;m.y=m.ty}m.ta=1});
  host.addEventListener('pointerleave',()=>m.ta=0);
  return register(cv,(t)=>{
    const{x:ctx,w,h}=fit(cv);ctx.clearRect(0,0,w,h);m.x+=(m.tx-m.x)*.08;m.y+=(m.ty-m.y)*.08;m.a+=(m.ta-m.a)*.05;
    const cell=w<700?16:14,cols=Math.ceil(w/cell)+1,rows=Math.ceil(h/cell)+1,v=new Float32Array(cols*rows),R=150;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=i*cell,y=j*cell,dx=x-m.x,dy=y-m.y;v[j*cols+i]=fbm(x*.0032,y*.0032+t*.012,t*.01,3)+(y/h)*.55+m.a*.22*Math.exp(-(dx*dx+dy*dy)/(R*R))}
    const lv=[];for(let L=-.2;L<=1.1;L+=.045)lv.push(L);
    lv.forEach((L,n)=>{const major=n%5===0;
      for(let band=0;band<4;band++){const y0=band*h/4,y1=(band+1)*h/4,k=(band+.5)/4,al=(major?.1:.05)+Math.pow(Math.min(k,.45),2)*(major?.3:.16);
        ctx.strokeStyle=major&&k>.6?`rgba(${ACC},${al*.85})`:`rgba(120,160,195,${al})`;ctx.lineWidth=major?1.2:.9;ctx.beginPath();
        const j0=Math.floor(y0/cell),j1=Math.min(rows-1,Math.ceil(y1/cell));
        for(let j=j0;j<j1;j++)for(let i=0;i<cols-1;i++){const a=v[j*cols+i],b=v[j*cols+i+1],c2=v[(j+1)*cols+i+1],d=v[(j+1)*cols+i],p=[];const e=(p1,p2,x1,y1,x2,y2)=>{if((p1>L)!==(p2>L)){const u=(L-p1)/(p2-p1);p.push([(x1+(x2-x1)*u)*cell,(y1+(y2-y1)*u)*cell])}};e(a,b,i,j,i+1,j);e(b,c2,i+1,j,i+1,j+1);e(d,c2,i,j+1,i+1,j+1);e(a,d,i,j,i,j+1);if(p.length>=2){ctx.moveTo(...p[0]);ctx.lineTo(...p[1])}if(p.length===4){ctx.moveTo(...p[2]);ctx.lineTo(...p[3])}}
        ctx.stroke()}});
  });
}

/* ---------- icônes pixel ---------- */
const ICONS={
  auv:['............','............','....##......','....##......','.#########..','#.........##','#..#.#.#...#','#.........##','.#########..','............','............','............'],
  boat:['....#.......','...###......','..#####.....','..#.#.#..##.','..#####...#.','############','.##########.','..########..','..........#.','..........#.','.........###','.........###'],
  chart:['#...........','#.........#.','#....#...#..','#...#.#.#...','#..#...#....','#.#.........','##..........','#...........','#..#..#..#..','#..#..#..#..','#..#..#..#..','############'],
  code:['############','#..........#','############','#..........#','#.#........#','#..#.......#','#...#......#','#..#.......#','#.#...####.#','#..........#','#..........#','############'],
  ctd:['....####....','..##....##..','.#..#..#..#.','.#........#.','#..#....#..#','#....##....#','#....##....#','#..#....#..#','.#........#.','.#..#..#..#.','..##....##..','....####....'],
  map:['############','#....##....#','#...#..#...#','#..#....#..#','#.#..##..#.#','#.#.#..#.#.#','#.#.#..#.#.#','#.#..##..#.#','#..#....#..#','#...#..#...#','#....##....#','############'],
  drone:['##........##','##........##','..#......#..','...#....#...','....####....','....#..#....','....#..#....','....####....','...#....#...','..#......#..','##........##','##........##'],
  mask:['............','............','.##########.','#..........#','#.###..###.#','#.#.#..#.#.#','#.###..###.#','#....##....#','.####..####.','............','............','............'],
  sail:['.....#......','.....##.....','.....###....','.....####...','.....#####..','.....######.','.....#......','############','.##########.','..########..','............','............'],
  fish:['............','............','............','...####.....','.##....##..#','#..#.....###','#.........##','.##....##..#','...####.....','............','............','............'],
  probe:['.....##.....','.....##.....','...######...','...#....#...','...#.##.#...','...#.##.#...','...#.##.#...','...#.##.#...','...#....#...','...######...','....#..#....','...#....#...'],
  ball:['............','............','....####....','..##....##..','.#..#..#..#.','#....##....#','#...#..#...#','#....##....#','.#..#..#..#.','..##....##..','....####....','............'],
  wave:['............','.....#......','.....#...#..','..#..#...#..','..#..##..#..','#.#.###.##.#','#.#.###.##.#','..#..##..#..','..#..#...#..','.....#...#..','.....#......','............']
};
function icon(cv,name,color=C.acc){
  const g=ICONS[name],n=g.length,on=[];g.forEach((r,j)=>[...r].forEach((ch,i)=>ch==='#'&&on.push([i,j])));
  cv.width=n;cv.height=n;const x=cv.getContext('2d');const draw=k=>{x.clearRect(0,0,n,n);x.fillStyle=color;for(let i=0;i<k;i++)x.fillRect(on[i][0],on[i][1],1,1)};draw(on.length);
  const host=cv.closest('[data-hover]')||cv;
  host.addEventListener('pointerenter',()=>{if(RM)return;for(let i=on.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[on[i],on[j]]=[on[j],on[i]]}let k=0;const st=()=>{k+=3;draw(Math.min(k,on.length));if(k<on.length)requestAnimationFrame(st)};st()});
}

/* ---------- lueur de souris ---------- */
function glow(el){let x=0,y=0,tx=0,ty=0,run=false;addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;tx=e.clientX;ty=e.clientY;el.style.opacity=1;if(!run){run=true;requestAnimationFrame(st)}});document.addEventListener('pointerleave',()=>el.style.opacity=0);
  function st(){x+=(tx-x)*.18;y+=(ty-y)*.18;el.style.transform=`translate(${x}px,${y}px)`;if(Math.abs(tx-x)+Math.abs(ty-y)>.5&&!RM)requestAnimationFrame(st);else{el.style.transform=`translate(${tx}px,${ty}px)`;run=false}}}

/* ---------- titres décodés ---------- */
function scramble(el){if(RM)return;const fin=el.textContent,ch='<>/\\·→↘01#=+';let f=0;const n=fin.length;const run=()=>{f++;el.textContent=[...fin].map((c,i)=>c===' '||i<f*1.8-8?c:ch[(Math.random()*ch.length)|0]).join('');if(f*1.8-8<n)requestAnimationFrame(run);else el.textContent=fin};run()}

/* ---------- tramage photo ---------- */
function dither(img,cv,o={}){const px=o.px||3,pal=o.pal;const W=Math.floor((o.w||img.width)/px),H=Math.floor(W*img.height/img.width);const t=document.createElement('canvas');t.width=W;t.height=H;const tx=t.getContext('2d');tx.drawImage(img,0,0,W,H);const d=tx.getImageData(0,0,W,H),a=d.data,B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;let l=(a[i]*.3+a[i+1]*.59+a[i+2]*.11)/255;l=clamp((l-.5)*(o.contrast||1.25)+.5,0,1);const v=l*(pal.length-1)+(B[(y%4)*4+x%4]/16-.5);const c=pal[clamp(Math.round(v),0,pal.length-1)];a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2];a[i+3]=255}
  tx.putImageData(d,0,0);cv.width=W*px;cv.height=H*px;const x=cv.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(t,0,0,W*px,H*px)}

/* ---------- cube voxel du logo ---------- */
/* Logo : canard-dériveur en filaire (plan technique) */
function duckGeo(){const add=(p,q)=>p.map((v,i)=>v+q[i]),mul=(p,k)=>p.map(v=>v*k);const AX=[[1,0,0],[0,1,0],[0,0,1]];
  const box=(c,hw,k)=>{const F=[];const [X,Y,Z]=AX,[hx,hy,hz]=hw;[[X,hx,Y,hy,Z,hz],[Y,hy,X,hx,Z,hz],[Z,hz,X,hx,Y,hy]].forEach(([n,hn,u,hu,v,hv])=>[1,-1].forEach(sg=>{const ctr=add(c,mul(n,hn*sg));F.push({k,n:mul(n,sg),p:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>add(ctr,add(mul(u,hu*i),mul(v,hv*j))))})}));return F};
  return [].concat(box([0,.9,0],[1.6,.8,1],'y'),box([-1.55,1.55,0],[.42,.42,.55],'y'),box([1,2.35,0],[.72,.68,.68],'y'),box([1.95,2.15,0],[.36,.16,.42],'a'),
    box([1.32,2.58,.7],[.11,.13,.03],'e'),box([1.32,2.58,-.7],[.11,.13,.03],'e'),box([-.5,2.35,0],[.06,.75,.06],'y'),box([-.5,3.2,0],[.15,.15,.15],'a'))}
function duckDraw(x,W,H,yaw,o){o=o||{};const G=duckGeo(),s=W*(o.S||.085),cx=W/2,cy=H*(o.cy||.6),bob=o.bob||0,roll=o.roll||0,tilt=-.3;
  const rz=p=>[p[0]*Math.cos(roll)-p[1]*Math.sin(roll),p[0]*Math.sin(roll)+p[1]*Math.cos(roll),p[2]],ry=p=>[p[0]*Math.cos(yaw)+p[2]*Math.sin(yaw),p[1],-p[0]*Math.sin(yaw)+p[2]*Math.cos(yaw)],rx=p=>[p[0],p[1]*Math.cos(tilt)-p[2]*Math.sin(tilt),p[1]*Math.sin(tilt)+p[2]*Math.cos(tilt)];
  const view=p=>rx(ry(rz([p[0],p[1]-1.6+bob,p[2]])));const L=[];
  for(const f of G){const n=view(f.n);if(n[2]<=0)continue;const P=f.p.map(view);L.push({d:P.reduce((a,p)=>a+p[2],0)/4,P,k:f.k})}
  L.sort((a,b)=>a.d-b.d);const lw=o.lw||Math.max(.8,s*.045);
  x.lineJoin='round';for(const it of L){x.beginPath();it.P.forEach((p,i)=>{const X=cx+p[0]*s,Y=cy-p[1]*s;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath();x.fillStyle='#04080e';x.fill();x.strokeStyle=it.k==='a'?'#c8f25a':it.k==='e'?'#8ea6bf':'#e6eef3';x.lineWidth=lw;x.stroke()}}
function cube(cv,href){const x=cv.getContext('2d');let yaw=-.75,boost=0,last=0,T=0;
  function draw(){x.clearRect(0,0,cv.width,cv.height);duckDraw(x,cv.width,cv.height,yaw,{S:.175,cy:.64,bob:.1*Math.sin(T*1.6),roll:.06*Math.sin(T*1.3),lw:cv.width/46})}
  function loop(t){const dt=Math.min(.05,(t-(last||t))/1000);last=t;T+=dt;boost*=.94;yaw+=dt*(.45+boost);draw();if(!RM)requestAnimationFrame(loop)}
  draw();if(!RM)requestAnimationFrame(loop);
  cv.parentElement.addEventListener('click',e=>{e.preventDefault();boost=22;if(href)setTimeout(()=>location.href=href,RM?0:420);else scrollTo({top:0,behavior:RM?'auto':'smooth'})});
}

window.FX={cube,duckDraw,noise,fbm,field,voxel,mini,atlas,topo,abyss,icon,glow,scramble,dither,register,fit,C,RM};
})();
