(()=>{
const canvas=$('canvas'),ctx=canvas.getContext('2d');
const {sin,cos,PI}=Math, tau=PI*2;
const shapes=['Torus knot','Orbital wave','Helix'];
let index=0, yaw=.32, pitch=-.38, drag, visible=true, playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let points=[],last=0;
function build(){
  points=[];
  for(let i=0;i<360;i++){
    const u=i*tau/360;
    for(let j=0;j<78;j++){
      const v=j*tau/78, a=u*2, b=u*3, r=1.52+.71*cos(b), z=.83*sin(b);
      let x,y,h;
      if(!index){
        const slope=2.49*cos(b)/(2*r), drift=-2.13*sin(b)/(2*r);
        const across=.52*cos(v),up=.52*sin(v),along=-slope*up-drift*across;
        const k=.52/Math.hypot(across,up,along);
        x=(r+k*across)*cos(a)-k*along*sin(a);
        y=(r+k*across)*sin(a)+k*along*cos(a);
        h=z+k*up;
      }else if(index===1){
        const t=v/2, size=2+.25*sin(6*t+4*u);
        x=size*sin(t)*cos(u);y=size*sin(t)*sin(u);h=size*cos(t);
      }else{
        const radius=1.62+.55*cos(v);
        x=radius*cos(u);y=radius*sin(u);h=sin(v)*.55+sin(4*u)*1.1;
      }
      points.push([x,y,h,.72+.28*cos(v*4+u*3)]);
    }
  }
  $('#shape').textContent='0'+(index+1)+' / '+shapes[index];
  draw();
}
function draw(){
  const w=canvas.width,h=canvas.height,s=Math.min(w,h)*.178;
  const A=cos(yaw),B=sin(yaw),C=cos(pitch),D=sin(pitch);
  ctx.clearRect(0,0,w,h);
  ctx.globalCompositeOperation='lighter';
  for(const [x,y,z,l] of points){
    const X=x*A-z*B,Z=x*B+z*A,Y=y*C-Z*D,depth=y*D+Z*C;
    const t=(depth+3)/6,k=s*(1+depth*.035),d=Math.max(1,s*(.009+t*.012));
    ctx.fillStyle=t>.69?'#58ddff':t>.5?'#6853e2':'#5426cf';
    ctx.globalAlpha=(.18+.81*t)*l;
    ctx.fillRect(w*.5+X*k,h*.49-Y*k,d,d);
  }
}
function tick(time){
  if(playing&&visible&&!drag&&time-last>40){
    yaw+=Math.min(time-last,70)*.00014;
    last=time;draw();
  }
  requestAnimationFrame(tick);
}
new ResizeObserver(()=>{
  const scale=Math.min(2,Math.max(1.4,devicePixelRatio));
  canvas.width=canvas.clientWidth*scale;canvas.height=canvas.clientHeight*scale;
  draw();
}).observe(canvas);
new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(canvas);
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{
  if(!drag)return;
  yaw+=(e.clientX-drag[0])*.009;pitch+=(e.clientY-drag[1])*.009;
  drag=[e.clientX,e.clientY];draw();
};
canvas.onlostpointercapture=()=>drag=null;
function updateButton(){
  $('#pause').textContent=playing?'Ⅱ':'▷';
  $('#pause').setAttribute('aria-label',playing?'Pause rotation':'Play rotation');
}
$('#pause').onclick=()=>{playing=!playing;updateButton()};
for(const [id,n] of [['#prev',-1],['#next',1]]){
  $(id).onclick=()=>{index=(index+n+3)%3;yaw=.32;pitch=index===2?-.98:-.38;build()};
}
updateButton();build();requestAnimationFrame(tick);
})();
