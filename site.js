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
