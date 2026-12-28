(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const E=JSON.parse($('#etapes').textContent),lb=$('#lb'),ct=$('#ct'),st=$('#st'),cs=$('#cs');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// pile de vues ouvertes, pour que le bouton retour du téléphone les ferme
const pile=[];
const ouvre=d=>{d.showModal();pile.push(d);history.pushState({v:pile.length},'')};
const ferme=()=>{if(!pile.length)return;if(history.state&&history.state.v)history.back();else finit()};
const finit=()=>{const d=pile.pop();if(d)d.close();if(!pile.length&&location.hash==='#carte')history.replaceState(null,'',location.pathname)};
addEventListener('popstate',()=>{const n=(history.state&&history.state.v)||0;while(pile.length>n)finit()});
[lb,ct].forEach(d=>d.addEventListener('cancel',e=>{e.preventDefault();ferme()}));
$$('[data-ferme]').forEach(b=>b.onclick=ferme);

// ---- photos en grand
const P=$$('.ph figure').map(f=>{const i=$('img',f);return{k:f.dataset.k,src:i.getAttribute('src'),alt:i.alt,leg:$('figcaption',f).textContent,w:+i.getAttribute('width'),h:+i.getAttribute('height')}});
let L=[],cur=0;
const sl=()=>$$('.sl',st);
function maj(){const n=Math.round(st.scrollLeft/st.clientWidth);if(!L[n])return;if(n!==cur)sl().forEach(s=>dez(s));cur=n;
 $('#lg').textContent=L[n].leg;$('#nb').textContent=(n+1)+' / '+L.length;$('#av').disabled=!n;$('#ap').disabled=n===L.length-1;
 [n-1,n,n+1].forEach(j=>{const i=sl()[j]&&$('img',sl()[j]);if(i&&!i.getAttribute('src'))i.src=i.dataset.src})}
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

// ---- la carte
let M,K=[],at=-1,pret;
const lib=()=>pret||(pret=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='lib/leaflet.js';s.onload=ok;s.onerror=ko;document.head.append(s)}));
const bas=()=>innerWidth<800?cs.offsetHeight+10:30;
function vue(n,sec){const e=E[n],o={animate:!sec&&!calm,duration:1.1,paddingTopLeft:[innerWidth<800?40:460,80],paddingBottomRight:[40,bas()+20]};
 if(n===0)M.flyToBounds([E[0].p,E[1].p],o);else M.flyToBounds(L_(e.p,e.z),o)}
const L_=(p,z)=>{const d=z===13?.02:.0035;return[[p[0]-d,p[1]-d],[p[0]+d,p[1]+d]]};
function choix(n,sec){if(n===at||!E[n])return;at=n;K.forEach((m,i)=>{m.setZIndexOffset(i===n?1000:0);const x=m.getElement();x&&x.classList.toggle('on',i===n)});
 $$('.ce',cs).forEach((c,i)=>c.classList.toggle('on',i===n));vue(n,sec)}
function carte(n=0,direct){
 if(direct){ct.showModal();pile.push(ct)}else{ouvre(ct);history.replaceState(history.state,'','#carte')}
 lib().then(()=>{if(!M){
  M=L$.map('mp',{zoomControl:false,attributionControl:true,zoomSnap:.25});M.attributionControl.setPrefix(false);
  L$.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(M);
  M.fitBounds([E[0].p,E[1].p]);
  L$.polyline(E.map(e=>e.p),{color:'#5c0f2b',weight:3,dashArray:'2 8',lineCap:'round'}).addTo(M);
  K=E.map((e,i)=>L$.marker(e.p,{title:e.t,icon:L$.divIcon({className:'mk',iconSize:[52,52],html:e.ph.length?`<img src="img/v/${e.ph[0]}.jpg" alt="">`:`<b>${i||'P'}</b>`})}).addTo(M).on('click',()=>glisse(i)))}
  M.invalidateSize();at=-1;glisse(n,true);choix(n,true)}).catch(()=>{$('#mp').textContent='La carte ne se charge pas. Les étapes restent lisibles ci-dessous.'})}
const L$=new Proxy({},{get:(_,k)=>window.L[k]});
const vert=()=>innerWidth>=800;
function glisse(n,sec){const c=$$('.ce',cs)[n];cs.scrollTo(vert()?{top:c.offsetTop-cs.clientHeight/2+c.offsetHeight/2,behavior:sec||calm?'instant':'smooth'}:{left:c.offsetLeft-(cs.clientWidth-c.offsetWidth)/2,behavior:sec||calm?'instant':'smooth'});if(vert())choix(n,sec)}
let u;cs.addEventListener('scroll',()=>{if(vert())return;clearTimeout(u);u=setTimeout(()=>{const m=cs.scrollLeft+cs.clientWidth/2;let b=0,d=1e9;$$('.ce',cs).forEach((c,i)=>{const x=Math.abs(c.offsetLeft+c.offsetWidth/2-m);if(x<d){d=x;b=i}});if(M)choix(b)},90)});
$$('.ce',cs).forEach((c,i)=>{c.onclick=e=>{if(!e.target.closest('button,a'))glisse(i)};
 const b=$('.vu',c);if(b)b.onclick=()=>photos(E[i].ph.map(k=>P.find(p=>p.k===k)),0);
 const g=$('.ti',c);g.onclick=()=>glisse(i)});
$$('[data-carte]').forEach(b=>b.onclick=e=>{e.preventDefault();carte(+b.dataset.carte)});
if(location.hash==='#carte')carte(0,true);
})();
