'use strict';
const data=window.portfolio, main=document.querySelector('main'),nav=document.querySelector('#nav'),footer=document.querySelector('#footer');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const image=(i,loading='lazy')=>'<img src="media/'+encodeURIComponent(i.file)+'" alt="'+esc(i.alt)+'" width="'+i.w+'" height="'+i.h+'" loading="'+loading+'" decoding="async" draggable="false">';
const link=(hash,label,current)=>'<a href="#'+hash+'"'+(current?' aria-current="page"':'')+'>'+label+'</a>';
const details=p=>[...(p.technique||[]),p.credit,p.dimensions,p.description].filter(Boolean);
const availableProjects=()=>data.projects.filter(p=>p.title&&p.images?.length);
function gallery(){
 const cards=availableProjects().map((p,i)=>'<article class="card" data-id="'+esc(p.id)+'"><a class="project-link" href="#project/'+esc(p.id)+'"><div class="photo">'+image(p.images[0],i<2?'eager':'lazy')+(details(p).length?'<div class="reveal">'+details(p).map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>':'')+'</div><div class="card-info"><span class="card-title">'+esc(p.title)+'</span>'+(p.year?'<span class="year">'+esc(p.year)+'</span>':'')+'</div></a><button class="drag-handle" type="button" aria-label="Move '+esc(p.title)+' — drag or use the arrow keys; Home resets position" title="Drag to move. Use arrow keys to move with the keyboard."><span aria-hidden="true">✥</span></button></article>').join('');
 const feature=availableProjects().find(p=>p.id==='bw-forms')||availableProjects()[0];
 const hero=feature?'<section class="intro" aria-label="Portfolio introduction"><div class="hero-type"><h1><span>Arting</span><em>Liron</em></h1><a class="jump" href="#gallery-start">Explore the works <span aria-hidden="true">↘</span></a></div><a class="hero-visual" href="#project/'+esc(feature.id)+'">'+image(feature.images[0],'eager')+'<span class="hero-caption">'+esc(feature.title)+' <span aria-hidden="true">↗</span></span></a></section>':'';
 return hero+'<div class="gallery-head" id="gallery-start"><h2>Works</h2><div class="gallery-tools"><span>Drag to arrange</span><button type="button" class="reset">Reset layout</button></div></div><section class="gallery" aria-label="Project gallery">'+cards+'</section>';
}
function project(p){
 const info=(p.year?'<p class="year">'+esc(p.year)+'</p>':'')+details(p).map(x=>'<p>'+esc(x)+'</p>').join('');
 const projects=availableProjects(), i=projects.indexOf(p), prev=projects[i-1],next=projects[i+1];
 return '<a class="back" href="#works">All works</a><div class="project-head"><h1>'+esc(p.title)+'</h1>'+(info?'<div class="project-meta">'+info+'</div>':'')+'</div><section class="project-images" aria-label="Project images">'+p.images.map((im,j)=>'<figure>'+image(im,j===0?'eager':'lazy')+(im.caption?'<figcaption>'+esc(im.caption)+'</figcaption>':'')+'</figure>').join('')+'</section>'+(p.youtube?'<section class="video"><iframe title="'+esc(p.title)+' video" src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(p.youtube)+'" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><a href="https://www.youtube.com/watch?v='+encodeURIComponent(p.youtube)+'" target="_blank" rel="noopener">Watch on YouTube</a></section>':'')+(prev||next?'<nav class="project-nav" aria-label="Other projects">'+(prev?'<a href="#project/'+esc(prev.id)+'">Previous: '+esc(prev.title)+'</a>':'')+(next?'<a href="#project/'+esc(next.id)+'">Next: '+esc(next.title)+'</a>':'')+'</nav>':'');
}
// Free movement within the gallery. Offsets are browser-session state and never alter project or image order.
const positions=new Map();
let topLayer=5,activeDrag=null,suppressClickUntil=0;
const clamp=(n,min,max)=>Math.min(Math.max(n,Math.min(min,max)),Math.max(min,max));
function applyPosition(card,board,x,y,raise=false){
 const bx=card.offsetLeft,by=card.offsetTop;
 // Allow cards to move anywhere within the gallery, but not over navigation or offscreen.
 const maxX=Math.max(0,board.clientWidth-card.offsetWidth-bx),minX=-bx;
 const maxY=Math.max(0,board.clientHeight-card.offsetHeight-by),minY=-by;
 x=clamp(x,minX,maxX);y=clamp(y,minY,maxY);
 const old=positions.get(card.dataset.id)||{z:0};
 const pos={x,y,z:raise?++topLayer:old.z};
 positions.set(card.dataset.id,pos);
 card.style.setProperty('--x',x+'px');card.style.setProperty('--y',y+'px');card.style.zIndex=pos.z?String(pos.z):'';
}
function resetLayout(board){
 positions.clear();topLayer=5;
 board.querySelectorAll('.card').forEach(c=>{c.style.removeProperty('--x');c.style.removeProperty('--y');c.style.zIndex='';});
}
function setupGallery(){
 const board=document.querySelector('.gallery');if(!board)return;
 for(const c of board.querySelectorAll('.card')){const p=positions.get(c.dataset.id);if(p)applyPosition(c,board,p.x,p.y);}
 document.querySelector('.reset').addEventListener('click',()=>resetLayout(board));
 board.addEventListener('pointerdown',e=>{
  const card=e.target.closest('.card'),handle=e.target.closest('.drag-handle');
  if(!card||e.button!==0||(!handle&&e.pointerType!=='mouse')||activeDrag)return;
  const p=positions.get(card.dataset.id)||{x:0,y:0};
  activeDrag={board,card,pointerId:e.pointerId,source:handle||card,startX:e.clientX,startY:e.clientY,x:p.x,y:p.y,moved:false};
  if(handle){e.preventDefault();handle.focus({preventScroll:true});handle.setPointerCapture?.(e.pointerId);}
 });
 board.addEventListener('click',e=>{if(performance.now()<suppressClickUntil&&e.target.closest('.project-link')){e.preventDefault();e.stopPropagation();}},true);
 board.addEventListener('keydown',e=>{
  const handle=e.target.closest('.drag-handle');if(!handle)return;
  const card=handle.closest('.card'),p=positions.get(card.dataset.id)||{x:0,y:0},step=e.shiftKey?60:24;
  const actions={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};
  if(actions[e.key]){e.preventDefault();const [x,y]=actions[e.key];applyPosition(card,board,p.x+x,p.y+y,true);}
  else if(e.key==='Home'){e.preventDefault();applyPosition(card,board,0,0,true);}
 });
}
window.addEventListener('pointermove',e=>{
 const d=activeDrag;if(!d||e.pointerId!==d.pointerId)return;
 const dx=e.clientX-d.startX,dy=e.clientY-d.startY;
 if(!d.moved&&Math.hypot(dx,dy)<6)return;
 if(!d.moved){d.moved=true;d.card.classList.add('is-dragging');d.source.setPointerCapture?.(e.pointerId);}
 e.preventDefault();applyPosition(d.card,d.board,d.x+dx,d.y+dy,true);
},{passive:false});
function endDrag(e){
 const d=activeDrag;if(!d||e.pointerId!==d.pointerId)return;
 activeDrag=null;d.card.classList.remove('is-dragging');
 if(d.moved)suppressClickUntil=performance.now()+220;
 if(d.source.hasPointerCapture?.(d.pointerId))d.source.releasePointerCapture(d.pointerId);
}
window.addEventListener('pointerup',endDrag);window.addEventListener('pointercancel',endDrag);
window.addEventListener('resize',()=>{const board=document.querySelector('.gallery');if(!board)return;for(const card of board.querySelectorAll('.card')){const p=positions.get(card.dataset.id);if(p)applyPosition(card,board,p.x,p.y);}});
function render(focus=false){
 const route=location.hash.slice(1)||'works',p=route.startsWith('project/')?availableProjects().find(x=>x.id===route.slice(8)):null;
 const mode=p?'works':route==='about'&&data.about?.length?'about':route==='contact'&&data.email?'contact':'works';
 nav.innerHTML=link('works','Works',mode==='works')+(data.about?.length?link('about','About',mode==='about'):'')+(data.email?link('contact','Contact',mode==='contact'):'');
 main.innerHTML=p?project(p):mode==='about'?'<article class="textpage"><h1>About</h1><div class="about-panel">'+data.about.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div></article>':mode==='contact'?'<section class="textpage"><h1>Contact</h1><p><a class="email" href="mailto:'+esc(data.email)+'">'+esc(data.email)+'</a></p></section>':gallery();
 footer.innerHTML='<a href="#works">'+esc(data.name)+'</a>'+(data.email?'<a href="mailto:'+esc(data.email)+'">'+esc(data.email)+'</a>':'');
 document.title=(p?p.title+' | ':mode==='about'?'About | ':mode==='contact'?'Contact | ':'')+data.name;
 if(!p&&mode==='works')setupGallery();
 if(focus){window.scrollTo(0,0);main.focus({preventScroll:true});}
}
window.addEventListener('hashchange',()=>{if(!['#main','#gallery-start'].includes(location.hash))render(true)});
render();
