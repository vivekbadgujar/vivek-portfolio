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
  $('#scene').textContent=panel.hidden?'◇　3D view':'▧　Code view';
};

const observer=new IntersectionObserver(entries=>{
  for(const item of entries) if(item.isIntersecting){
    item.target.classList.add('arrived');
    observer.unobserve(item.target);
  }
},{rootMargin:'0px 0px -4% 0px'});
document.querySelectorAll('.block>h2,.row,.case>div,.skillset,.portrait,.summary,.education>div,.tools,.tile,.railhead,.cv-action,footer,.email').forEach(el=>observer.observe(el));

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
document.querySelectorAll('.demo').forEach(card=>{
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

const rail=$('#rail'), cards=Array.from(rail.children), info=$('#projectInfo');
function railMetrics(){
  const step=cards[1].offsetLeft-cards[0].offsetLeft;
  return {step,count:Math.round((rail.clientWidth+16)/step),index:Math.round(rail.scrollLeft/step)};
}
function updateRange(){
  const {index,count}=railMetrics();
  $('#range').textContent=(count>1?(index+1)+'–'+Math.min(cards.length,index+count):index+1)+' / '+cards.length;
}
function slideBy(delta){
  const {step,count,index}=railMetrics();
  const max=cards.length-count;
  const next=index+delta;
  rail.scrollTo({left:step*(next<0?max:next>max?0:next),behavior:motionOK.matches?'smooth':'instant'});
}
$('#backCard').onclick=()=>slideBy(-1);
$('#nextCard').onclick=()=>slideBy(1);
rail.addEventListener('scroll',updateRange,{passive:true});
new ResizeObserver(updateRange).observe(rail);
rail.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  const delta=e.key==='ArrowLeft'?-1:1;
  if(e.target===rail)slideBy(delta);
  else{
    const next=(cards.indexOf(e.target.closest('article'))+delta+cards.length)%cards.length;
    cards[next].querySelector('button').focus({preventScroll:true});
    cards[next].scrollIntoView({behavior:motionOK.matches?'smooth':'instant',block:'nearest',inline:'nearest'});
  }
});
cards.forEach((card,i)=>{
  const open=card.querySelector('.openCard');
  open.setAttribute('aria-label','Details for '+card.querySelector('h3').textContent);
  card.style.setProperty('--order',i%4);
  open.onclick=()=>{
    const body=card.querySelector('.tilebody').cloneNode(true);
    body.querySelector('h3').id='detailName';
    body.querySelector('button').remove();
    body.querySelector('.snippet').remove();
    $('#detailContent').replaceChildren(body);
    info.style.setProperty('--tone',card.style.getPropertyValue('--tone'));
    info.showModal();
  };
});
$('#dismiss').onclick=()=>info.close();
info.onclick=e=>{if(e.target===info)info.close()};
function progress(){
  const length=document.documentElement.scrollHeight-innerHeight;
  $('#readProgress').style.transform='scaleX('+(length?scrollY/length:0)+')';
}
window.addEventListener('scroll',progress,{passive:true});
window.addEventListener('resize',progress);
progress();
document.querySelectorAll('.row,.features li,#slots div,#bars div,.education li,.dock button,footer a').forEach(el=>el.style.setProperty('--order',Array.from(el.parentElement.children).indexOf(el)));

const roleLine = $('#roleLine');
const titles = ['Software Developer','Frontend Developer','Backend Developer','AI & ML Student','Data Analytics','GameOn Founder'];
let roleIndex=0, roleTimer;
function typeRole(erasing){
  const title=titles[roleIndex];
  const size=roleLine.textContent.length+(erasing?-1:1);
  roleLine.textContent=title.slice(0,size);
  if(!size) roleIndex=(roleIndex+1)%titles.length;
  const full=size===title.length;
  roleTimer=setTimeout(()=>typeRole(full || (erasing && size>0)),full?2350:!size?260:erasing?36:74);
}
function startRoles(){
  clearTimeout(roleTimer);
  roleIndex=0;
  roleLine.textContent=titles[0];
  if(motionOK.matches) roleTimer=setTimeout(()=>typeRole(true),2800);
}
motionOK.addEventListener('change',startRoles);
startRoles();
