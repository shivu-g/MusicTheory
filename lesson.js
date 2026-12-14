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
