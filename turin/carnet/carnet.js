(()=>{
// anciens liens vers l'exposition, qui a maintenant sa page
if(/^#(trex|sauriens|muet|monstres|million|jurassic|sauri)$/.test(location.hash))return location.replace('../trex/'+location.hash);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const E=JSON.parse($('#etapes').textContent),lb=$('#lb'),ct=$('#ct'),st=$('#st'),pi=$('#pi');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// pile de vues ouvertes, pour que le bouton retour du téléphone les ferme
const pile=[];
const ouvre=d=>{d.showModal();pile.push(d);history.pushState({v:pile.length},'')};
const ferme=()=>{if(!pile.length)return;if(history.state&&history.state.v)history.back();else finit()};
const finit=()=>{const d=pile.pop();if(d)d.close();if(d===lb&&ct.open){const n=S.findIndex(x=>x.ph===L[cur]);if(n>=0)va2(n,true)}if(!pile.length&&location.hash==='#carte')history.replaceState(null,'',location.pathname)};
addEventListener('popstate',()=>{const n=(history.state&&history.state.v)||0;while(pile.length>n)finit()});
[lb,ct].forEach(d=>d.addEventListener('cancel',e=>{e.preventDefault();ferme()}));
$$('[data-ferme]').forEach(b=>b.onclick=ferme);

// ne garde en mémoire que les photos proches de celle affichée
const charge=(l,n,av,ap)=>l.forEach((d,j)=>{const i=d&&$('img',d);if(!i)return;const pres=j>=n-av&&j<=n+ap,la=i.getAttribute('src');if(pres&&!la)i.src=i.dataset.src;else if(la&&(j<n-av-2||j>n+ap+2))i.removeAttribute('src')});

// ---- vidéos : le lecteur YouTube ne se charge qu'au clic
$$('[data-yt]').forEach(a=>a.onclick=e=>{e.preventDefault();const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+a.dataset.yt+'?autoplay=1&rel=0&playsinline=1';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.title=a.getAttribute('aria-label').replace('Lire la vidéo : ','');a.replaceWith(f);f.focus()});

// ---- photos en grand
const P=$$('.ph figure').map(f=>{const i=$('img',f);return{k:f.dataset.k,src:i.getAttribute('src'),alt:i.alt,leg:$('figcaption',f).textContent,w:+i.getAttribute('width'),h:+i.getAttribute('height')}});
let L=[],cur=0;
const sl=()=>$$('.sl',st);
function maj(){const n=Math.round(st.scrollLeft/st.clientWidth);if(!L[n])return;if(n!==cur)sl().forEach(s=>dez(s));cur=n;
 $('#lg').textContent=L[n].leg;$('#nb').textContent=(n+1)+' / '+L.length;$('#av').disabled=!n;$('#ap').disabled=n===L.length-1;
 charge(sl(),n,1,1)}
const va=(n,vite)=>st.scrollTo({left:n*st.clientWidth,behavior:vite||calm?'instant':'smooth'});
const dez=s=>{s.classList.remove('zo');$('img',s).style.width='';st.style.overflowX=''};
function zoom(s,e){const i=$('img',s);if(s.classList.contains('zo'))return dez(s);
 const r=i.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height,W=Math.max(r.width*2.4,s.clientHeight*r.width/r.height);
 s.classList.add('zo');i.style.width=W+'px';st.style.overflowX='hidden';
 s.scrollLeft=fx*W-s.clientWidth/2;s.scrollTop=fy*W*r.height/r.width-s.clientHeight/2}
function photos(l,n){L=l;cur=-1;st.innerHTML='';l.forEach(p=>{const s=document.createElement('div');s.className='sl';const i=new Image();i.dataset.src=p.src;i.alt=p.alt;i.width=p.w;i.height=p.h;s.append(i);i.onclick=e=>zoom(s,e);s.onclick=e=>{if(e.target===s)ferme()};st.append(s)});
 ouvre(lb);va(n,true);maj();st.focus()}
let t;st.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(maj,60)});
$('#av').onclick=()=>va(cur-1);$('#ap').onclick=()=>va(cur+1);
lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();va(Math.max(0,cur-1))}if(e.key==='ArrowRight'){e.preventDefault();va(Math.min(L.length-1,cur+1))}});
addEventListener('resize',()=>{if(lb.open){sl().forEach(dez);va(cur,true)}});
$$('.ph figure').forEach((f,n)=>$('button',f).onclick=()=>photos(P,n));

// ---- le parcours : une photo après l'autre, la carte suit le tracé
let M,moi,fait,at=-1,pret;
const lg=()=>innerWidth>=800,L$=new Proxy({},{get:(_,k)=>window.L[k]});
const lib=()=>pret||(pret=new Promise((ok,ko)=>{const x=document.createElement('script');x.src='lib/leaflet.js';x.onload=ok;x.onerror=ko;document.head.append(x)}));
const S=[{jour:'Samedi 26',lieu:'Départ de Paris',txt:'Trajet de nuit.',k:'paris'}];
$$('.j').forEach(j=>{const jour=$('.dt span',j).textContent+' '+$('.dt b',j).textContent;$$('.l',j).forEach(l=>{const lieu=$('h3',l).textContent.replace(/\u00a0/g,' ');
 $$('figure',l).forEach(f=>{const p=P.find(x=>x.k===f.dataset.k);S.push({jour:jour[0].toUpperCase()+jour.slice(1),id:j.id,lieu,ph:p,k:E.l[lieu]||(/Superga|Savoie|couvent|Torino/.test(lieu)?'superga':'venaria')})})});if(j.id==='j28')S.push({jour:'Lundi 28',lieu:'Atelier dei Moderni',txt:'L\u2019exposition de la Reggia di Venaria.',k:'venaria',img:'../img/atelier.jpg',href:'../atelier/'});if(j.id==='j29')S.push({jour:'Mardi 29',lieu:'T. rex vs. T. rex',k:'mole',img:'img/c/duel.jpg',href:'../trex/'})});
S.forEach((x,n)=>{const d=document.createElement('article');d.className='pd';const src=x.ph?(x.ph.src[0]==='h'?x.ph.src:'img/c/'+x.ph.src.split('/').pop().replace('.webp','.jpg')):x.img;
 if(src){const b=document.createElement('button');b.setAttribute('aria-label',x.ph?'Agrandir la photo':'Voir l\u2019exposition');const i=new Image();i.decoding='async';i.dataset.src=src;i.alt=x.ph?x.ph.alt:'';b.append(i);b.onclick=()=>{if(n!==at)return va2(n);x.ph?photos(P,P.indexOf(x.ph)):location.href=x.href};d.append(b)}
 const t=document.createElement('div');t.innerHTML='<b></b><h3></h3><p></p>';$('b',t).textContent=x.jour;$('h3',t).textContent=x.lieu;if(x.href)$('p',t).innerHTML='<a href="'+x.href+'">Voir l\u2019exposition</a>';else {const g=x.ph?x.ph.leg:x.txt;$('p',t).textContent=g.replace(/\.$/,'')===x.lieu?'':g}d.append(t);pi.append(d)});
const D=$$('.pd',pi);
// tracé : un tronçon entre deux lieux successifs
const T=[];for(let n=1;n<S.length;n++){const a=S[n-1].k,b=S[n].k;T.push(a===b?null:E.o[a+'-'+b]||[E.a[a],E.a[b]])}
const long=T.map(t=>{if(!t)return null;let s=0;return t.map((p,i)=>i?s+=Math.hypot(p[0]-t[i-1][0],(p[1]-t[i-1][1])*.7):0)});
const cum=[[E.a.paris]];T.forEach((t,i)=>cum.push(t?cum[i].concat(t.slice(1)):cum[i]));
function point(x){const n=Math.min(S.length-1,Math.floor(x)),f=x-n,t=T[n];if(!t||f<=0)return{p:E.a[S[n].k],fait:cum[n]};
 const l=long[n],c=f*l[l.length-1];let i=1;while(i<l.length-1&&l[i]<c)i++;const g=(c-l[i-1])/((l[i]-l[i-1])||1),p=[t[i-1][0]+(t[i][0]-t[i-1][0])*g,t[i-1][1]+(t[i][1]-t[i-1][1])*g];return{p,fait:cum[n].concat(t.slice(1,i),[p])}}
let pw=0;const pas=()=>pw||(pw=D[1].offsetLeft-D[0].offsetLeft);
addEventListener('resize',()=>{pw=0});
const va2=(n,vite)=>pi.scrollTo({left:n*pas(),behavior:vite||calm?'instant':'smooth'});
function cadre(){return lg()?{paddingTopLeft:[$('#pp').offsetWidth+30,50],paddingBottomRight:[40,50]}:{paddingTopLeft:[40,70],paddingBottomRight:[40,$('#pp').offsetHeight+10]}}
function vue(n,sec){const k=S[n].k,p=E.a[k],d=k==='superga'||k==='venaria'||k==='sacra'?.012:.0028,o={...cadre(),animate:!sec&&!calm,duration:at>=0&&S[Math.max(0,n-1)].k!==k?1.8:1};
 M.flyToBounds(k==='paris'?[E.a.paris,E.a.marmora]:[[p[0]-d,p[1]-d],[p[0]+d,p[1]+d]],o)}
let ou='';
function trace(){if(!M)return;const x=Math.max(0,pi.scrollLeft/pas()),q=point(x),c=T[Math.min(T.length-1,Math.floor(x))]?x:S[Math.min(S.length-1,Math.floor(x))].k+Math.floor(x);if(c===ou)return;ou=c;moi.setLatLng(q.p);fait.setLatLngs(q.fait)}
function pose(sec){const n=Math.max(0,Math.min(S.length-1,Math.round(pi.scrollLeft/pas())));
 charge(D,n,1,2);
 $('#pn').textContent=(n+1)+' / '+S.length;$('#pv').disabled=!n;$('#ps').disabled=n===S.length-1;
 if(n===at)return;const av=at;at=n;if(M&&(av<0||S[av].k!==S[n].k))vue(n,sec)}
let u,fr;pi.addEventListener('scroll',()=>{if(!fr)fr=requestAnimationFrame(()=>{fr=0;trace()});clearTimeout(u);u=setTimeout(()=>pose(),110)});
$('#pv').onclick=()=>va2(Math.max(0,at-1));$('#ps').onclick=()=>va2(Math.min(S.length-1,at+1));
ct.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();va2(Math.max(0,at-1))}if(e.key==='ArrowRight'){e.preventDefault();va2(Math.min(S.length-1,at+1))}});
addEventListener('resize',()=>{if(ct.open&&M){M.invalidateSize();const n=at;va2(n,true);vue(n,true)}});
function carte(n=0,direct){
 if(direct){ct.showModal();pile.push(ct)}else{ouvre(ct);history.replaceState(history.state,'','#carte')}
 at=-1;va2(n,true);pose(true);pi.focus();
 lib().then(()=>{if(!M){
  M=L$.map('mp',{zoomControl:false,zoomSnap:.25});M.attributionControl.setPrefix(false);
  L$.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>, itinéraires OSRM'}).addTo(M);
  M.fitBounds([E.a.paris,E.a.marmora]);
  L$.polyline(cum[cum.length-1],{color:'#5c0f2b',weight:3,opacity:.55,dashArray:'1 7',lineCap:'round'}).addTo(M);
  fait=L$.polyline([],{color:'#1c4fc4',weight:5,opacity:.9}).addTo(M);
  const vu={};S.forEach((x,i)=>{if(!x.ph||vu[x.k])return;vu[x.k]=1;const v=x.k==='superga'?'portrait':x.k==='venaria'?'galerie':x.ph.k;
   L$.marker(E.a[x.k],{title:x.lieu,icon:L$.divIcon({className:'mk',iconSize:[42,42],iconAnchor:[21,50],html:'<img src="img/v/'+v+'.jpg" alt="">'})}).addTo(M).on('click',()=>va2(i,Math.abs(i-at)>3))});
  moi=L$.marker(E.a.paris,{interactive:false,keyboard:false,zIndexOffset:2000,icon:L$.divIcon({className:'pt',iconSize:[22,22]})}).addTo(M)}
  M.invalidateSize();trace();vue(at,true)}).catch(()=>{$('#mp').textContent='La carte ne se charge pas. Les photos restent visibles.'})}
$$('[data-carte]').forEach(b=>b.onclick=e=>{e.preventDefault();const v=b.dataset.carte;carte(Math.max(0,S.findIndex(x=>x.id===v)))});
if(location.hash==='#carte')carte(0,true);
})();
