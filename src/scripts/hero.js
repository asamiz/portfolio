// The homepage poster: lays out the lettering and panels, and draws the character with WebGL 2.
import frag from './hero.frag?raw';
const MAPS=JSON.parse(document.getElementById('art').dataset.maps);
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* sky, sky dots, skin, skin shadow, hair, hair light, jacket, ink, highlight, aura + lettering: fill, drop */
const LOOKS=[
 {nat:1,c:['#ffd400','#ff7a00','#ffb7c9','#c4185c','#3b1c92','#9a5cff','#00aa9b','#140a1f','#fff04a','#ff2e93'],fill:'#ffffff',facet:'#a9b4e8',drop:'#e6007e'},
 {c:['#ff2e93','#7a00d6','#ffe45c','#ff6a00','#00a6bd','#7ff6ff','#2b1a86','#140a1f','#ffffff','#ffd400'],fill:'#ffe600',facet:'#f08c00','drop':'#00a6bd'},
 {c:['#00cdb8','#0067a8','#dba6ff','#7429d6','#ffc800','#fff39a','#ea003f','#140a1f','#ffffff','#ff5fb0'],fill:'#ffffff',facet:'#a9b4e8',drop:'#ea003f'},
 {c:['#5a16c9','#1a0745','#7ff5d2','#078d9d','#ff4f9e','#ffc1de','#ffcf00','#140a1f','#ffffff','#00e0ff'],fill:'#7ff5d2',facet:'#25a99a',drop:'#ff2e78'}];
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255),S=$$('section');
let cur=0,look=0,busy=false,enterAt=performance.now(),W=innerWidth,H=innerHeight,FX={};
const wide=()=>W/H>1;
// Every word is measured, then scaled so its slant runs across the screen. First letters are bigger, like a camera close to them.
function layout(){W=innerWidth;H=innerHeight;const w=wide();
  // x, width of the block, baseline of the last line, tallest the block may be (all as parts of the screen)
  const box=w?[[.04,.52,.655,.54]]:[[.06,.90,.655,.26]];
  const m=document.createElement('canvas').getContext('2d');m.font='100px Blade';const q0=m.measureText('U'),cap=q0.actualBoundingBoxAscent/100,off=(1-(q0.fontBoundingBoxAscent+q0.fontBoundingBoxDescent)/100)/2+q0.fontBoundingBoxAscent/100,GAP=.24;
  S.forEach((s,i)=>{const L=$$('.w',s),[x,span,bottom,most]=box[i];
    let f=L.map(l=>{l.style.transform='none';l.style.fontSize='100px';return 100*W*span/l.offsetWidth}); // each line filled to the same width
    const pitch=v=>v*(cap+GAP),tall=f.reduce((a,b)=>a+pitch(b),0);if(tall>H*most)f=f.map(v=>v*H*most/tall);
    let y=H*bottom;for(let k=L.length-1;k>=0;k--){const l=L[k],top=y-off*f[k];l.style.fontSize=f[k]+'px';l.style.left=W*x+'px';l.style.top=top+'px';l.style.transformOrigin=`0 ${H*bottom-top}px`;l.style.transform=`perspective(${W*(w?.62:1.5)}px) rotateY(${w?24:20}deg) rotate(${w?-7:-6}deg) skewX(-7deg)`;y-=k?f[k]*cap+f[k-1]*0+GAP*Math.min(f[k],f[k-1]):0} // the block leans as one piece
  });
  // four panels: a row on wide screens, two by two on phones
  const N=$('nav'),nw=N.offsetWidth,nh=N.offsetHeight,k=W*(w?.06:.09),gap=w?10:7,cols=w?4:2,rows=w?1:2,pw=(nw+k*(cols-1))/cols-gap*(cols-1)/cols,PH=w?[nh]:[(nh-gap)*.455,(nh-gap)*.545];
  $$('a',N).forEach((a,i)=>{const c=i%cols,q=Math.floor(i/cols),ph=PH[q];a.style.width=pw+'px';a.style.height=ph+'px';a.style.left=c*(pw-k+gap)+'px';a.style.top=q*(PH[0]+gap)+'px';const t=$('.t',a);t.style.fontSize=Math.min(w?ph*.22:PH[0]*.31,pw*(w?.118:.112))+'px';const sink=H*(w?.09:.03)+Math.tan(Math.PI/60)*(nw/2-(c*(pw-k+gap)+pw*.4)); // how much of the panel hangs below the screen here
    a.style.setProperty('--b',(q===rows-1?sink+H*(w?.02:.010):ph*.10)+'px');a.style.setProperty('--l',(c?k*.8:W*.135)+'px')});
  size()}
function dress(){const L=LOOKS[look];for(const s of [...S,document.body]){s.style.setProperty('--fill',L.fill);s.style.setProperty('--drop',L.drop);s.style.setProperty('--facet',L.facet)}}
/* The drawing */
const cv=$('#art'),g=cv.getContext('webgl2',{antialias:false});let scale=1;
function size(){if(!g)return;const k=Math.min(devicePixelRatio||1,innerWidth<700?2.5:2)*scale;cv.width=W*k;cv.height=H*k;g.viewport(0,0,cv.width,cv.height);
  if(wide())g.disable(g.SCISSOR_TEST);else{g.enable(g.SCISSOR_TEST);const b=Math.floor(cv.height*.29);g.scissor(0,b,cv.width,cv.height-b)}} // phones: skip what the panels cover
const load=n=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=n});
async function start(){
  const mk=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(o));return o},P=g.createProgram();
  g.attachShader(P,mk(g.VERTEX_SHADER,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));g.attachShader(P,mk(g.FRAGMENT_SHADER,frag.trim()));g.linkProgram(P);g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  for(const n of ['res','time','hit','cam','camO','glint','imp','surge','ghost','wipe','kind','heart','sty','nats','cN','cO'])FX[n]=g.getUniformLocation(P,n);
  const im=await Promise.all(Object.values(MAPS).map(load));Object.keys(MAPS).forEach((n,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());const al=n==='art',F=al?g.RGBA:g.RGB;g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,al);g.texImage2D(g.TEXTURE_2D,0,F,F,g.UNSIGNED_BYTE,im[i]);const an=g.getExtension('EXT_texture_filter_anisotropic');if(an&&al)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);for(const q of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,q,g.CLAMP_TO_EDGE);g.uniform1i(g.getUniformLocation(P,n),i)});
}
// Four shots, one per colour look: x, y, size, tilt. Every cut jumps to the next one, then the camera creeps in.
function shot(i){const w=wide(),A=W/H/2;
  return(w?[[A+.02-.53,.062,1.06,0],[Math.max(A-.69,.29-.25*A),-.18,1.75,.05],[A-.525,-.005,1.25,-.055],[A-.31,-.293,2.3,.045]]
          :[[.03,.146,.74,0],[.035,.073,1.15,.05],[.055,.13,.87,-.055],[.077,.006,1.6,.045]])[i]}
// Eight ways to change shot, played in this order. hold: impact frames first; ms: length; at: when the new shot appears; slam: a second hit then
const MOVES={
  blade:{id:0,hold:130,ms:430,at:0},glass:{id:1,hold:130,ms:1150,at:.2},spill:{id:2,hold:0,ms:950,at:0},strips:{id:3,hold:0,ms:1700,at:.5},
  clones:{id:4,hold:0,ms:1050,at:.74,slam:true},dots:{id:5,hold:0,ms:850,at:.1},eye:{id:6,hold:0,ms:1000,at:.5},moon:{id:7,hold:0,ms:1900,at:.72,slam:true}};
const ORDER=['glass','strips','spill','eye','clones','moon','dots','blade'];
const LAND=420,EYE=[-.0406,.1757];let turn=-1,move=MOVES.blade; // LAND: when he lands after rushing in
const onScreen=(k,[x,y]=EYE)=>{const c=Math.cos(k[3]),d=Math.sin(k[3]);return[k[0]+(x*c-y*d)*k[2],k[1]+(x*d+y*c)*k[2]]};
// push a camera into his eye: m 0 is the shot, 1 is all the way in
function dive(k,m){const e=onScreen(k),z=k[2]*Math.exp(m*m*3.1),f=Math.min(1,m*1.6),t=[e[0]*(1-f),e[1]*(1-f)+(wide()?.10:.2)*f],q=onScreen([0,0,z,k[3]]);return[t[0]-q[0],t[1]-q[1],z,k[3]]}
let shake=[0,0];
function camera(i,since,fresh){const [x,y,k,a]=shot(i),z=k*(1+.0075*Math.min(9,since)+(fresh?.16*Math.exp(-since*9)-.035*Math.exp(-since*5)*Math.sin(since*15):0)),w=wide();
  // grow around his face, not around the middle of the picture
  const f=[-.048,.171],g=1-z/k;return[x+f[0]*k*g-look2[0]*(w?.010:.016)+shake[0],y+f[1]*k*g+look2[1]*(w?.006:.008)+shake[1],z,a]}
// depth: he and the lettering answer the pointer by different amounts
const aim=[0,0],look2=[0,0];addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){aim[0]=e.clientX/W*2-1;aim[1]=e.clientY/H*2-1}});
// phones have no pointer: a slow drift gives the depth, and a finger takes over while it touches
let finger=false;const touch=e=>{const p=e.touches[0];finger=!!p;if(p){aim[0]=p.clientX/W*2-1;aim[1]=p.clientY/H*2-1}};
for(const n of['touchstart','touchmove','touchend','touchcancel'])addEventListener(n,touch,{passive:true});
let clock=0,fadeAt=-1e9,shotAt=0,shotWas=0;
const flat=i=>LOOKS[i].c.flatMap(rgb),PAL=LOOKS.map((_,i)=>new Float32Array(flat(i))),nat=i=>LOOKS[i].nat||0,ease=x=>x*x*(3-2*x),cutEase=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;let was=0;
const uncut=w=>w<.5?Math.cbrt(w/4):1-Math.cbrt(2*(1-w))/2; // when the blade reaches a given place
// Each letter changes at the moment the move reaches it: part of the move's length, for a place on the screen.
function reach(x,y,A,h){const far=Math.hypot(x-h[0],y-h[1]);switch(move.id){case 0:return uncut(Math.min(1,Math.max(0,(x+y*.42+.5*A+.32)/(A+.64))));case 1:return.22+far*.3;
  case 2:{const m=A<1?1.5:2.3;return Math.min(1,(-.12+Math.sqrt(.0144+4*m*far))/(2*m))}case 5:return Math.min(1,((x/A+.5+y+.3)*.62+.4)/2.1);default:return move.at}}
function timeLetters(){const A=W/H,h=onScreen(shot(look));for(const i of $$('.w i,.t i')){const r=i.getBoundingClientRect(),x=(r.x+r.width/2-W/2)/H,y=(H/2-r.y-r.height/2)/H;i.parentNode.style.setProperty('--d',Math.round(move.hold+move.ms*reach(x,y,A,h))+'ms')}}
function swapLook(now){turn=(turn+1)%ORDER.length;S[0].classList.remove('m'+move.id);move=MOVES[ORDER[turn]];S[0].offsetWidth;timeLetters();S[0].classList.add('m'+move.id);
  shotWas=shotAt;shotAt=now+move.hold+move.ms*move.at;was=look;look=(look+1)%4;fadeAt=now;dress()}
function draw(now){const T=clock,since=now-fadeAt,played=fadeAt>0,raw=calm||!played?1:Math.min(1,Math.max(0,(since-move.hold)/move.ms)),t=move.id===0?cutEase(raw):raw,enter=now-enterAt,busyCut=played&&since<move.hold+move.ms;
  // time since the last hit: he lands, a move starts with one, or it slams shut
  const slam=move.hold+move.ms*move.at,hit=calm?1e9:!played?enter-LAND:move.slam?(since>=slam?since-slam:1e9):move.hold?since:1e9,imp=hit>=0&&hit<130?hit<72?1:2:0,frame=Math.floor(now/42),jolt=hit>=0&&hit<520?.013*Math.exp(-hit/150):0;
  shake=[jolt*(frame%2?1:-1),jolt*.8*(frame%3-1)]; // shaken on twos, like drawn frames
  const rush=calm||played?0:.95*Math.pow(Math.max(0,1-enter/LAND),2.2);let k=camera(look,calm?9:Math.max(0,(now-shotAt)/1000),played&&move.id!==6),kO=camera(was,Math.max(0,(now-shotWas)/1000),false);k[0]+=rush;
  const heart=onScreen(kO);if(move.id===6&&t<1){if(t<.5)kO=dive(kO,t*2);else k=dive(k,(1-t)*2)}
  // the glint: after close-ups, and out of the dark in the moon scene
  let gl=[0,0,0];const moon=move.id===7&&t<.72,u=moon?(t-.30)/.24:(since-move.hold-move.ms-60)/420;if(!calm&&played&&u>0&&u<1&&(moon||look===1||look===3))gl=[...onScreen(moon?kO:k),(wide()?.10:.065)*(moon?1.25:1)*Math.sin(Math.PI*Math.sqrt(u))];
  g.uniform2f(FX.res,cv.width,cv.height);g.uniform1f(FX.time,T%600);g.uniform1f(FX.hit,calm?9:Math.max(0,enter-LAND*.6)/1000);g.uniform4f(FX.cam,...k);g.uniform4f(FX.camO,...kO);g.uniform1f(FX.wipe,played?t:1);g.uniform1f(FX.kind,move.id);g.uniform2f(FX.heart,...heart);g.uniform2f(FX.sty,look,was);
  g.uniform3f(FX.glint,...gl);g.uniform1f(FX.imp,imp);g.uniform1f(FX.surge,hit>=0&&hit<1500?Math.exp(-Math.max(0,hit-130)/330):0);g.uniform1f(FX.ghost,rush>0?.15*Math.pow(1-enter/LAND,.7):0);
  g.uniform4f(FX.nats,nat(look),nat(was),0,0);g.uniform3fv(FX.cN,PAL[look]);g.uniform3fv(FX.cO,PAL[was]);g.drawArrays(g.TRIANGLES,0,3);
  S[0].classList.toggle('imp',imp>0);
  // the blade itself runs above everything, on the same line as the colour change
  const on=busyCut&&move.id===0&&t>0&&t<1&&!calm;blade.style.visibility=on?'visible':'hidden';if(on)blade.style.transform=`translate(${W/2+(-.5*W/H-.32+t*(W/H+.64))*H}px,${H/2}px) rotate(-22.8deg) scaleX(${Math.sin(t*Math.PI)})`;
  if(!calm)S[cur].style.transform=`translate3d(${look2[0]*7+shake[0]*H*1.3}px,${look2[1]*4-shake[1]*H*1.3}px,0)`}
// one panel at a time comes to colour, until the mouse picks one
const blade=$('#blade'),links=$$('nav a');let lit=-1;
function wake(now){const t=(now-enterAt-1500)/1500,i=t<0||t%1>.86||$('nav a:hover')&&matchMedia('(hover:hover)').matches?-1:Math.floor(t)%4;if(i!==lit){lit=i;links.forEach((a,k)=>a.classList.toggle('lit',k===i))}}
let last=0,sum=0,cnt=0,swap=0,step=1/60;
function loop(now){const dt=last?now-last:16.7;last=now;
  step+=(Math.min(dt,50)/1000-step)*.25;if(!move.hold||now-fadeAt>move.hold)clock+=step;for(const i of[0,1])look2[i]+=(aim[i]-look2[i])*(1-Math.exp(-step*5)); // evens out small timing hiccups
  if(dt<250&&!busy){sum+=dt;if(++cnt===45){if(sum/45>(wide()?24:19)&&scale>(wide()?.8:.7)){scale*=.9;size()}sum=cnt=0}}
  if(!wide()&&!finger){aim[0]=Math.sin(clock*.55);aim[1]=Math.cos(clock*.41)*.7}
  wake(now);
  if(!busy&&now-swap>(fadeAt>0?move.hold+move.ms:0)+3700){swap=now;swapLook(now)}
  draw(now);requestAnimationFrame(loop)}
dress();S[0].classList.remove('on');
const showStill=()=>document.body.classList.add('flat');
Promise.all([document.fonts.load('100px Blade','AHMED'),document.fonts.load('100px BladeInk','AHMED'),document.fonts.load('100px BladeFacet','AHMED')]).catch(()=>{}).then(async()=>{layout();let ok=!!g;if(g)try{await start()}catch(e){console.error(e);ok=false}if(!ok)showStill();enterAt=swap=performance.now();S[0].classList.add('on');if(ok)calm?draw(enterAt):requestAnimationFrame(loop)});
// touch anywhere outside the links to cut to the next colours
addEventListener('click',e=>{const n=performance.now();if(calm||e.target.closest('a')||fadeAt>0&&n-fadeAt<move.hold+move.ms)return;swap=n;swapLook(n)});
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{layout();if(g)draw(performance.now())},90)});
