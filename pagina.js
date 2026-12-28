// Checkout da Hotmart. O checkoutMode=10 é o que mostra os dois order bumps.
const checkoutHotmart = "https://pay.hotmart.com/F109189767H?checkoutMode=10";
// Leva para o checkout e repassa as UTMs do anúncio.
// A página não tem pixel: a Hotmart envia ao Meta o início de checkout e a compra.
function irAlCheckout() {
  const url = new URL(checkoutHotmart);
  new URLSearchParams(location.search).forEach((valor, nome) => url.searchParams.set(nome, valor));
  location.assign(url);
}
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const nav = $('#nav'), hamb = $('#hamb');
function menu(open) {
  nav.classList.toggle('show',open);
  hamb.setAttribute('aria-expanded',String(open));
}
hamb.onclick = () => menu(!nav.classList.contains('show'));
document.addEventListener('click',e => {if(!hamb.contains(e.target)) menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const viewer=$('#viewer'), pedido=$('#pedido');
const thumbs=$$('.photofoot button');
thumbs.forEach(b=>$('#viewer .thumbs').append(b.cloneNode(true)));
let current=0;
const mainPhoto=$('#mainpic'), zoomPhoto=$('#zoompic');
function swapPhoto(img,pic,animate){
  if(img.src===pic.src)return;
  const host=img.parentElement;
  host.querySelector('.photo-out')?.remove();
  let previous;
  if(animate && !reduced.matches && img.complete && img.naturalWidth && img.animate){
    previous=img.cloneNode(false);
    previous.removeAttribute('id');
    previous.className='photo-out';
    previous.alt='';
    previous.setAttribute('aria-hidden','true');
    previous.style.objectPosition=getComputedStyle(img).objectPosition;
    img.after(previous);
  }
  img.src=pic.src;
  img.alt=pic.alt;
  if(!previous)return;
  const timing={duration:360,easing:'cubic-bezier(.35,0,.15,1)'};
  img.animate([{scale:'1.035'},{scale:'1'}],timing);
  const fade=previous.animate([{opacity:1},{opacity:0}],timing);
  fade.onfinish=fade.oncancel=()=>previous.remove();
}
function select(i){
  current=(i+thumbs.length)%thumbs.length;
  const pic=thumbs[current].querySelector('img');
  swapPhoto(mainPhoto,pic,!viewer.open);
  swapPhoto(zoomPhoto,pic,viewer.open);
  $$('.thumbs button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j%thumbs.length===current)));
}
$$('.thumbs button').forEach((b,i)=>b.onclick=()=>select(i));
$('#enlarge').onclick=()=>{select(current);viewer.showModal()};
$$('dialog').forEach(d=>d.onclick=e=>{
  const r=d.getBoundingClientRect();
  if(e.target===d && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom))d.close();
});
viewer.onkeydown=e=>{
 if(e.key==='ArrowRight')select(current+1);
 if(e.key==='ArrowLeft')select(current-1);
};
for(const element of [$('#mainpic'),$('#zoompic')]){
  let x=0,y=0;
  element.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
  element.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-x;
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y)){
      if(e.cancelable)e.preventDefault();
      select(current-Math.sign(dx));
    }
  },{passive:false});
}
$$('.order').forEach(b=>b.onclick=irAlCheckout);
if(checkoutHotmart.startsWith('https://')){
  const pay=$('#pay');
  pay.disabled=false;pay.textContent="Continuar al pago";$('#preview').hidden=true;
  pay.onclick=()=>location.assign(checkoutHotmart);
}
const sticky=$('.sticky'), hero=$('.hero'), offer=$('#oferta'), last=$('#cierre');
function dock(){
  let r=offer.getBoundingClientRect();
  sticky.hidden=hero.getBoundingClientRect().bottom>0 || (r.top<innerHeight && r.bottom>0) || last.getBoundingClientRect().top<innerHeight;
}
addEventListener('scroll',dock,{passive:true});addEventListener('resize',dock);dock();

const reduced=matchMedia('(prefers-reduced-motion: reduce)');

// Rolagem até o resumo, interrompível por toque, roda ou teclado.
function mostrarResumo(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const start = window.scrollY;
  const distance = offer.getBoundingClientRect().top - 12;
  const duration = reduced.matches ? 0 : Math.min(1450, 320 + 12 * Math.sqrt(Math.abs(distance)));
  const controller = new AbortController();
  const cancel = () => controller.abort();
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'popstate']) {
    window.addEventListener(type, cancel, {passive:true, signal:controller.signal});
  }
  const begin = performance.now();
  function frame(now) {
    if (controller.signal.aborted) return;
    const t = duration ? Math.min(1, Math.max(0, (now - begin) / duration)) : 1;
    const progress = t * t * (3 - 2 * t);
    const target = window.scrollY + offer.getBoundingClientRect().top - 12;
    window.scrollTo({top:start + (target - start) * progress, behavior:'instant'});
    if (t < 1) return requestAnimationFrame(frame);
    cancel();
    offer.focus({preventScroll:true});
  }
  if (location.hash !== '#oferta') history.pushState(null, '', '#oferta');
  requestAnimationFrame(frame);
}
$$('a.action[href="#oferta"]').forEach(link => link.addEventListener('click', mostrarResumo));
const belt=$('.belt');
const promo=belt.firstElementChild;
for(let i=0;i<11;i++){
  const copy=promo.cloneNode(true);
  copy.setAttribute('aria-hidden','true');
  belt.append(copy);
}
belt.classList.add('loop');
function pauseRibbon(value){
 belt.setAttribute('aria-pressed',String(value));
}
pauseRibbon(reduced.matches);
belt.onclick=()=>pauseRibbon(belt.getAttribute('aria-pressed')!=='true');
reduced.addEventListener('change',()=>pauseRibbon(reduced.matches));
const light=$('#lightbox');
$$('.sample').forEach(b=>b.onclick=()=>{
  const img=b.querySelector('img');
  light.querySelector('img').src=img.src;
  light.querySelector('img').alt=img.alt;
  light.showModal();
});
function carousel(box){
 const track=box.querySelector('.track');
 const slides=Array.from(track.children), n=slides.length;
 const dots=box.querySelector('.dots'), delay=Number(box.dataset.time);
 let active=0, step=0, frame=0, ticker, settle, visible=false, touching=false, hovering=false;
 // Margens de rolagem invisíveis para os leitores de tela.
 function edge(slide){
   const copy=slide.cloneNode(true);
   copy.setAttribute('aria-hidden','true');
   const a=slide.matches('button')?[slide]:[...slide.querySelectorAll('button')];
   const b=copy.matches('button')?[copy]:[...copy.querySelectorAll('button')];
   b.forEach((button,i)=>{
     button.tabIndex=-1;
     button.onmousedown=e=>e.preventDefault();
     button.onclick=()=>a[i].click();
   });
   return copy;
 }
 track.prepend(edge(slides[n-1]));
 slides.slice(0,4).forEach(s=>track.append(edge(s)));
 const normalize=i=>((i%n)+n)%n;
 const update=i=>{
   active=normalize(i);
   Array.from(dots.children).forEach((d,j)=>{
    d.classList.toggle('active',j===active);
    d.setAttribute('aria-pressed',String(j===active));
   });
 };
 function schedule(){
   clearTimeout(ticker);
   if(!visible||touching||hovering||frame||reduced.matches||document.hidden||track.matches(':focus-within'))return;
   ticker=setTimeout(()=>{
     if(document.querySelector('dialog[open]'))schedule();
     else go(active+1);
   },delay);
 }
 function stop(){
   cancelAnimationFrame(frame);frame=0;
   clearTimeout(ticker);clearTimeout(settle);
 }
 function place(){
   track.scrollLeft=(active+1)*step;
   track.classList.remove('moving');schedule();
 }
 function go(i){
   if(!step)return;
   stop();
   const start=track.scrollLeft, end=(i+1)*step;
   update(i);
   if(reduced.matches){place();return}
   track.classList.add('moving');
   const t0=performance.now(), ms=640;
   function move(now){
     const t=Math.min(1,Math.max(0,(now-t0)/ms));
     track.scrollLeft=start+(end-start)*(.5-.5*Math.cos(Math.PI*t));
     if(t<1)frame=requestAnimationFrame(move);
     else{frame=0;place()}
   }
   frame=requestAnimationFrame(move);
 }
 function measure(){
   stop();
   step=slides[1].getBoundingClientRect().left-slides[0].getBoundingClientRect().left;
   place();
 }
 slides.forEach((_,i)=>{
   const d=document.createElement('button');
   d.className='dot';d.setAttribute('aria-label','Ver grupo '+(i+1));
   d.onclick=()=>go(i);dots.append(d);
 });
 update(0);
 box.querySelector('.prev').onclick=()=>go(active-1);
 box.querySelector('.next').onclick=()=>go(active+1);
 function finishSwipe(){
   if(frame||touching||!step)return;
   update(Math.round(track.scrollLeft/step)-1);place();
 }
 track.addEventListener('scroll',()=>{
   if(frame||!step)return;
   clearTimeout(settle);clearTimeout(ticker);
   update(Math.round(track.scrollLeft/step)-1);
   settle=setTimeout(finishSwipe,160);
 },{passive:true});
 function interrupt(){
   stop();track.classList.remove('moving');
   settle=setTimeout(finishSwipe,200);
 }
 track.addEventListener('touchstart',()=>{touching=true;interrupt()},{passive:true});
 for(const name of ['touchend','touchcancel'])track.addEventListener(name,()=>{
   touching=false;clearTimeout(settle);settle=setTimeout(finishSwipe,180);
 },{passive:true});
 track.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>0)interrupt()},{passive:true});
 track.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(active+(e.key==='ArrowRight'?1:-1))}
 });
 track.onpointerenter=e=>{if(e.pointerType==='mouse'){hovering=true;schedule()}};
 track.onpointerleave=()=>{hovering=false;schedule()};
 track.onfocusin=schedule;
 track.onfocusout=()=>requestAnimationFrame(schedule);
 reduced.addEventListener('change',schedule);
 document.addEventListener('visibilitychange',schedule);
 new ResizeObserver(measure).observe(track);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()},{threshold:.22}).observe(track);
 measure();
}
$$('.carousel:not(.examples)').forEach(carousel);
// Galería continua de ejemplos. La distancia de un ciclo se mide de nuevo al cambiar de pantalla.
function inspirationGallery(box){
 const rail=box.querySelector('.film'), group=rail.firstElementChild;
 let cycle=0, offset=0, raf=0, prev=0, onScreen=false;
 let pointer=null, lastX=0, hover=false, paused=false;
 function draw(){
   offset=((offset%cycle)+cycle)%cycle;
   rail.style.transform='translate3d('+(-offset)+'px,0,0)';
 }
 function measure(){
   const width=group.offsetWidth;
   if(!width)return;
   if(cycle)offset*=width/cycle;
   cycle=width;
   const count=Math.ceil(box.clientWidth/cycle)+1;
   while(rail.childElementCount<count){
     const clone=group.cloneNode(true);
     clone.setAttribute('aria-hidden','true');
     rail.append(clone);
   }
   while(rail.childElementCount>count)rail.lastElementChild.remove();
   draw();
 }
 function animate(now){
   if(prev)offset+=Math.min(now-prev,70)*.036;
   prev=now;
   draw();
   raf=requestAnimationFrame(animate);
 }
 function sync(){
   cancelAnimationFrame(raf);
   prev=0;
   if(cycle&&onScreen&&!hover&&!paused&&!document.hidden&&!reduced.matches&&pointer===null)
     raf=requestAnimationFrame(animate);
 }
 box.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;sync()}});
 box.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;sync()}});
 box.addEventListener('pointerdown',e=>{
   if(pointer!==null||!e.isPrimary||e.button!==0)return;
   pointer=e.pointerId;
   lastX=e.clientX;
   box.setPointerCapture(pointer);
   box.classList.add('dragging');
   sync();
 });
 box.addEventListener('pointermove',e=>{
   if(pointer!==e.pointerId)return;
   offset+=lastX-e.clientX;
   lastX=e.clientX;
   draw();
 });
 box.addEventListener('lostpointercapture',e=>{
   if(e.pointerId!==pointer)return;
   pointer=null;
   box.classList.remove('dragging');
   sync();
 });
 box.addEventListener('keydown',e=>{
   if(e.key===' '){e.preventDefault();paused=!paused;sync();return}
   if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
   e.preventDefault();
   const step=cycle/group.childElementCount;
   offset=(Math.round(offset/step)+(e.key==='ArrowRight'?1:-1))*step;
   draw();
 });
 reduced.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;sync()}).observe(box);
 const observer=new ResizeObserver(measure);
 observer.observe(box);observer.observe(group);
 measure();
}
inspirationGallery($('.examples'));

if('IntersectionObserver' in window && !reduced.matches){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.add('shown');io.unobserve(e.target)}
 }),{rootMargin:'0px 0px -3% 0px',threshold:.035});
 $$('.benefits .wrap>div,.identify li,.identify img,.identify h2,.answer,.guarantee,#dudas details,.checkout,.carousel').forEach(n=>n.classList.add('reveal'));
 $$('.reveal').forEach(n=>{
  n.style.setProperty('--delay',(Math.min([...n.parentElement.children].indexOf(n),3)*.065)+'s');
  io.observe(n);
 });
 document.body.classList.add('animate');
}

