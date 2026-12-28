const $ = selector => document.querySelector(selector);
const links = $('#links');
function toggleMenu(open) {
  links.classList.toggle('open', open);
  $('#menu').setAttribute('aria-expanded',open);
  $('#menu').textContent = open ? '×' : '☰';
}
$('#menu').onclick = () => toggleMenu(!links.classList.contains('open'));
document.addEventListener('click', e => { if(!e.target.closest('#menu')) toggleMenu(false) });
document.addEventListener('keydown', e => { if(e.key==='Escape') toggleMenu(false) });
function highlight(){
  let current = 'hero';
  document.querySelectorAll('section').forEach(section=>{
    if(section.getBoundingClientRect().top < innerHeight*.4) current=section.id;
  });
  links.querySelectorAll('a').forEach(a=>a.classList.toggle('current',a.hash==='#'+current));
}
highlight();
window.addEventListener('scroll',highlight,{passive:true});
$('#copy').onclick=async()=>{
  try {
    await navigator.clipboard.writeText($('.email').href.slice(7));
    $('#copy').textContent='Copied!';
  } catch {
    const range=document.createRange();
    range.selectNodeContents($('.email'));
    range.setEnd($('.email').firstChild,$('.email').href.slice(7).length);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $('#copy').textContent='Email selected';
  }
  setTimeout(()=>$('#copy').textContent='Copy email',2000);
};

$('#scene').onclick=()=>{
  const panel=$('#sculpture');
  panel.hidden=!panel.hidden;
  $('#hero').classList.toggle('interactive',!panel.hidden);
  $('#scene').setAttribute('aria-pressed',!panel.hidden);
  $('#scene').textContent=panel.hidden?'◇　3D view':'▧　Desk view';
};

const compact=matchMedia('(max-width:760px)');
function positionDesk(){
  $('.desk svg').setAttribute('preserveAspectRatio',compact.matches?'xMaxYMid slice':'xMidYMid slice');
}
compact.addEventListener('change',positionDesk);
positionDesk();
const observer=new IntersectionObserver(entries=>{
  for(const item of entries) if(item.isIntersecting){
    item.target.classList.add('arrived');
    observer.unobserve(item.target);
  }
},{rootMargin:'0px 0px -4% 0px'});
document.querySelectorAll('.block>h2,.row,.case>div,.skillset,.portrait,.summary,.education>div,.tools,.tile').forEach(el=>observer.observe(el));

let joined=false;
function lobby(){
  $('#spots').textContent=joined?'Your squad has slot 09 · 3 slots left':'8 of 12 squads registered';
  $('#slots').innerHTML=Array.from({length:12},(_,i)=>{
    const mine=i===8&&joined;
    return '<div class="'+(mine?'mine':i<8?'occupied':'')+'">'+(mine?'You':String(i+1).padStart(2,'0'))+'</div>';
  }).join('');
  $('#join').textContent=joined?'Leave demo lobby':'Join as a squad';
}
$('#join').onclick=()=>{joined=!joined;lobby()};
lobby();
const months=['Jan','Feb','Mar','Apr','May','Jun'];
const bars=months.map(month=>{
  const el=document.createElement('div');
  el.dataset.month=month;
  $('#bars').append(el);
  return el;
});
const metrics=document.querySelectorAll('.choices button');
function graph(index){
  const values=index?[84,123,62,112,86,149]:[24,18,32,26,39,46];
  metrics.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===index));
  const sum=values.reduce((a,b)=>a+b);
  $('#total').textContent=index?sum+' orders':'₹'+(sum*1000).toLocaleString('en-IN')+' in sales';
  bars.forEach((el,i)=>{
    el.style.height=values[i]*85/Math.max(...values)+'%';
    el.dataset.v=values[i]+(index?'':'k');
    el.setAttribute('aria-label',months[i]+' '+el.dataset.v);
  });
}
metrics.forEach((btn,i)=>btn.onclick=()=>graph(i));
graph(0);
const currency=n=>'₹'+Math.round(n).toLocaleString('en-IN');
function payment(){
  const principal=Number($('#loan').value),rate=.1/12;
  $('#amount').textContent=currency(principal);
  $('#emi').textContent=currency(principal*rate/(1-(1+rate)**-36))+' / month';
}
$('#loan').oninput=payment;
payment();


const dock=document.querySelector('.dock'),items=Array.from(dock.children);
function lift(x,y){
 const bounds=items.map(b=>b.getBoundingClientRect());
 bounds.forEach((r,i)=>{
 const b=items[i],dx=(x-r.left)/r.width-.5,dy=(y-r.top)/r.height-.5;
 const strength=Math.exp(-1.45*dx*dx)*Math.max(0,1-Math.max(0,Math.abs(dy)-.5)*3);
 b.style.setProperty('--s',1+.36*strength);
 b.style.setProperty('--y',-36*strength+'%');
 b.toggleAttribute('data-on',Math.abs(dx)<=.5&&Math.abs(dy)<=.55)
 })
}
function reset(){lift(-500,-500)}
function center(b){const r=b.getBoundingClientRect();lift(r.left+r.width/2,r.top+r.height/2)}
for(const ev of ['pointermove','pointerdown'])dock.addEventListener(ev,e=>lift(e.clientX,e.clientY))
dock.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')reset()})
dock.addEventListener('focusout',reset);
items.forEach(b=>{b.onfocus=b.onclick=()=>center(b)})
document.addEventListener('pointerdown',e=>{if(!dock.contains(e.target))reset()})
dock.addEventListener('keydown',e=>{
 const start=items.indexOf(e.target);
 if(start<0)return;
 const cols=getComputedStyle(dock).gridTemplateColumns.split(' ').length;
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key];
 if(!step)return;
 e.preventDefault();
 items[(start+step+items.length)%items.length].focus()
})

const motionOK=matchMedia('(prefers-reduced-motion:no-preference)');
const hoverOK=matchMedia('(hover:hover) and (pointer:fine)');
document.querySelectorAll('.tile,.demo').forEach(card=>{
  let frame=0;
  card.addEventListener('pointermove',e=>{
    if(!motionOK.matches||!hoverOK.matches)return;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      card.style.setProperty('--mx',x*100+'%');
      card.style.setProperty('--my',y*100+'%');
      card.style.setProperty('--rx',(0.5-y)*6+'deg');
      card.style.setProperty('--ry',(x-.5)*6+'deg');
    });
  });
  card.addEventListener('pointerleave',()=>{
    cancelAnimationFrame(frame);
    for(const key of ['--rx','--ry','--mx','--my'])card.style.removeProperty(key);
  });
});
