/* Chapter pages: fold the optional "Go deeper" lessons so a first read stays short.
   Runs after the page's own widgets have drawn, so nothing is measured while hidden. */
(function(){
 function fold(){
  var secs=[].slice.call(document.querySelectorAll('section'));
  secs.forEach(function(sec){
   if(!sec.id||!sec.querySelector('.lhd .badge.deep')||sec.querySelector('.deepbody'))return;
   var h=sec.querySelector('h2');if(!h)return;
   var body=document.createElement('div');body.className='deepbody';body.id=sec.id+'-body';
   while(h.nextSibling)body.appendChild(h.nextSibling);
   var row=document.createElement('p');row.className='deeprow';
   var b=document.createElement('button');b.type='button';b.className='deeptog';
   b.setAttribute('aria-controls',body.id);
   var note=document.createElement('span');note.className='deepnote';note.textContent='Optional. Skip it on a first read and come back when the core lessons feel easy.';
   row.appendChild(b);row.appendChild(note);
   function set(open){body.hidden=!open;b.setAttribute('aria-expanded',open?'true':'false');b.textContent=open?'Fold this lesson':'Open this lesson';note.hidden=open}
   b.addEventListener('click',function(){set(body.hidden)});
   h.after(row,body);
   var want=location.hash&&(location.hash==='#'+sec.id||sec.querySelector(location.hash.replace(/[^#\w-]/g,'')));
   set(!!want);
   sec.classList.add('deep');
  });
  var toc=document.querySelector('ol.toc');
  if(toc&&!document.querySelector('.tocnote')){
   var all=0,opt=0;toc.querySelectorAll('a[href^="#"]').forEach(function(a){var s=document.getElementById(a.getAttribute('href').slice(1));if(!s||s.querySelector('.badge.check'))return;all++;if(s.classList.contains('deep'))opt++});
   var core=all-opt,n=document.createElement('p');n.className='tocnote';
   n.textContent=core+' core lesson'+(core===1?'':'s')+(opt?'. The '+opt+' optional one'+(opt===1?' is':'s are')+' folded, so skip '+(opt===1?'it':'them')+' on a first read.':'.')+' Finish with the checkpoint.';
   toc.after(n)}
  document.querySelectorAll('.toc a[href^="#"]').forEach(function(a){
   var s=document.getElementById(a.getAttribute('href').slice(1));
   if(s&&s.classList.contains('deep')&&!a.querySelector('.opt')){var o=document.createElement('span');o.className='opt';o.textContent='optional';a.appendChild(document.createTextNode(' '));a.appendChild(o);
    a.addEventListener('click',function(){var t=s.querySelector('.deeptog');if(t&&t.getAttribute('aria-expanded')==='false')t.click()})}
  });
 }
 if(document.readyState==='complete')fold();else window.addEventListener('load',fold);
 window.addEventListener('hashchange',function(){var s=location.hash&&document.querySelector(location.hash.replace(/[^#\w-]/g,''));var sec=s&&s.closest&&s.closest('section.deep');var t=sec&&sec.querySelector('.deeptog');if(t&&t.getAttribute('aria-expanded')==='false'){t.click();s.scrollIntoView()}});
})();
/* Lesson words: the first time a lesson uses a term from Words to know, it gets a dotted underline.
   Tapping it shows the plain meaning in a small card, with a link to the full entry. */
(function(){
 var MAXLINKS=30,pop=null,cur=null;
 function load(cb){if(window.FK_GLOSS)return cb();var s=document.createElement('script');s.src='glossary-data.js?v=1';s.onload=cb;document.head.appendChild(s)}
 function esc(t){return t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
 function close(){if(pop){pop.remove();pop=null}if(cur){cur.setAttribute('aria-expanded','false');cur=null}}
 function open(a,term){close();cur=a;a.setAttribute('aria-expanded','true');
  pop=document.createElement('div');pop.className='gpop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label',term[0]);pop.id='gpop';
  var b=document.createElement('b');b.textContent=term[0];var p=document.createElement('p');p.textContent=term[1];
  var row=document.createElement('p');row.className='gpopmore';var more=document.createElement('a');more.href=a.href;more.textContent='More in Words to know';row.appendChild(more);
  var x=document.createElement('button');x.type='button';x.className='gpopx';x.setAttribute('aria-label','Close');x.textContent='×';x.onclick=function(){var c=cur;close();c&&c.focus()};
  pop.appendChild(x);pop.appendChild(b);pop.appendChild(p);pop.appendChild(row);document.body.appendChild(pop);
  var r=a.getBoundingClientRect(),w=Math.min(320,window.innerWidth-24),left=Math.max(12,Math.min(r.left+window.scrollX,window.scrollX+window.innerWidth-w-12));
  pop.style.width=w+'px';pop.style.left=left+'px';pop.style.top=(r.bottom+window.scrollY+8)+'px';
  var pr=pop.getBoundingClientRect();if(pr.bottom>window.innerHeight&&r.top>pr.height+16)pop.style.top=(r.top+window.scrollY-pr.height-8)+'px';
  a.setAttribute('aria-controls','gpop')}
 function run(){var T=window.FK_GLOSS,M=window.FK_GLOSS_MATCH,slug=window.FK_SLUG;if(!T||!M)return;
  var byName={},pats=[];T.forEach(function(t){byName[t[0]]=t;(M[t[0]]||[]).forEach(function(w){pats.push({w:w,t:t})})});
  pats.sort(function(a,b){return b.w.length-a.w.length});
  var re=new RegExp('(^|[^\\w-])('+pats.map(function(p){return esc(p.w)+'(?:es|s)?'}).join('|')+')(?![\\w-])','gi');
  var find=function(m){var l=m.toLowerCase();for(var i=0;i<pats.length;i++){var w=pats[i].w.toLowerCase();if(l===w||l===w+'s'||l===w+'es')return pats[i].t}return null};
  var used={},n=0,main=document.querySelector('main')||document.body;
  var blocks=main.querySelectorAll('section p, section li, section dd, section td');
  for(var bi=0;bi<blocks.length&&n<MAXLINKS;bi++){var blk=blocks[bi];
   if(blk.closest('.quiz,.trytool,.toc,.needs,.deeprow,nav,button,a,label,figure,.ctl,.gpop'))continue;
   var walker=document.createTreeWalker(blk,NodeFilter.SHOW_TEXT,null),nodes=[],nd;
   while(nd=walker.nextNode()){if(nd.parentNode.closest('a,button,code,svg,label,b.no-gl,h1,h2,h3,h4,.quiz'))continue;nodes.push(nd)}
   nodes.forEach(function(tn){if(n>=MAXLINKS)return;var txt=tn.nodeValue,m,last=0,frag=null;re.lastIndex=0;
    while((m=re.exec(txt))&&n<MAXLINKS){var t=find(m[2]);if(!t||used[t[0]])continue;used[t[0]]=1;n++;
     frag=frag||document.createDocumentFragment();var st=m.index+m[1].length;
     frag.appendChild(document.createTextNode(txt.slice(last,st)));
     var a=document.createElement('a');a.className='gterm';a.href='glossary.html#'+slug(t[0]);a.textContent=m[2];a.setAttribute('aria-expanded','false');
     a.setAttribute('aria-haspopup','dialog');a.title=t[1];
     (function(term){a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();if(cur===this)close();else open(this,term)})})(t);
     frag.appendChild(a);last=st+m[2].length}
    if(frag){frag.appendChild(document.createTextNode(txt.slice(last)));tn.parentNode.replaceChild(frag,tn)}})}
 }
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&pop){var c=cur;close();c&&c.focus()}});
 document.addEventListener('click',function(e){if(pop&&!pop.contains(e.target)&&!(e.target.closest&&e.target.closest('.gterm')))close()});
 window.addEventListener('resize',close);
 function css(){if(document.getElementById('gstyle'))return;var st=document.createElement('style');st.id='gstyle';st.textContent=
  '.gterm{color:inherit;text-decoration:underline dotted;text-decoration-color:var(--acc);text-decoration-thickness:1.5px;text-underline-offset:3px;cursor:help}'+
  '.gterm:hover,.gterm[aria-expanded="true"]{background:var(--t-lilac);border-radius:4px}'+
  '.gpop{position:absolute;z-index:60;background:var(--paper,#fff);color:var(--ink);border:1px solid var(--line,#d7ddd4);border-radius:14px;padding:12px 38px 10px 14px;box-shadow:0 8px 24px rgba(30,40,30,.14);font-size:.95rem;line-height:1.45}'+
  '.gpop b{display:block;margin-bottom:2px}.gpop p{margin:0}.gpop .gpopmore{margin-top:6px;font-size:.85rem}.gpop .gpopmore a{color:var(--acc)}'+
  '.gpopx{position:absolute;top:6px;right:6px;width:28px;height:28px;border-radius:999px;border:0;background:transparent;font-size:1.2rem;line-height:1;color:var(--muted);cursor:pointer}.gpopx:hover{background:var(--t-lilac)}';
  document.head.appendChild(st)}
 function go(){css();load(run)}
 if(document.readyState==='complete')setTimeout(go,50);else window.addEventListener('load',function(){setTimeout(go,50)});
})();
