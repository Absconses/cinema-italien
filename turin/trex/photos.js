(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const lb=$('#lb'),st=$('#st');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// pile de vues ouvertes, pour que le bouton retour du téléphone les ferme
const pile=[];
const ouvre=d=>{d.showModal();pile.push(d);history.pushState({v:pile.length},'')};
const ferme=()=>{if(!pile.length)return;if(history.state&&history.state.v)history.back();else finit()};
const finit=()=>{const d=pile.pop();if(d)d.close();};
addEventListener('popstate',()=>{const n=(history.state&&history.state.v)||0;while(pile.length>n)finit()});
[lb].forEach(d=>d.addEventListener('cancel',e=>{e.preventDefault();ferme()}));
$$('[data-ferme]').forEach(b=>b.onclick=ferme);

// ne garde en mémoire que les photos proches de celle affichée
const charge=(l,n,av,ap)=>l.forEach((d,j)=>{const i=d&&$('img',d);if(!i)return;const pres=j>=n-av&&j<=n+ap,la=i.getAttribute('src');if(pres&&!la)i.src=i.dataset.src;else if(la&&(j<n-av-2||j>n+ap+2))i.removeAttribute('src')});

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

})();
