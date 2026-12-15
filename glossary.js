// Fret & Key glossary: plain-word meanings of guitar and theory terms, each linked to the tool or chapter that shows it.
(function(){
'use strict';
const T=window.FK_GLOSS||[];

const list=$('glList'),q=$('glQ'),jump=$('glJump'),none=$('glNone'),count=$('glCount');
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slug=window.FK_SLUG;
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
function render(){const w=fold(q.value.trim());let n=0,last='',html='';const letters=new Set();
 T.forEach(([t,d,ls])=>{if(w&&!fold(t+' '+d).includes(w))return;n++;const L=t[0].toUpperCase();letters.add(L);
  if(L!==last){html+=`<h2 class="glL" id="gl-${L}">${L}</h2>`;last=L}
  html+=`<div class="glItem" id="${slug(t)}"><dt>${esc(t)}</dt><dd><p>${esc(d)}</p>${ls.length?'<p class="glSee">'+ls.map(([a,h])=>`<a href="${h}">${esc(a)}</a>`).join('')+'</p>':''}</dd></div>`});
 list.innerHTML=html;none.hidden=n>0;count.textContent=w?(n===1?'1 term matches.':n+' terms match.'):T.length+' terms.';
 jump.innerHTML=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(L=>letters.has(L)?`<a href="#gl-${L}">${L}</a>`:`<span aria-hidden="true">${L}</span>`).join('');
}
q.addEventListener('input',render);
const init=new URLSearchParams(location.search).get('q');if(init)q.value=init.slice(0,40);
render();
if(location.hash){const el=document.getElementById(location.hash.slice(1));if(el){el.classList.add('glHit');el.scrollIntoView({block:'center'})}}
})();
