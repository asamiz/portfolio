#version 300 es
precision highp float;
uniform sampler2D art,msk,mv1,mv2;uniform vec2 res;uniform float time,hit,wipe;uniform vec4 cam;uniform vec3 cN[10],cO[10],dN[10],dO[10];uniform vec4 nats;out vec4 outC;
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
float noise(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash(i),hash(i+1.),f);}
float cutE(float v){float w=max(fwidth(v),.02);return smoothstep(.5-w,.5+w,v);}
float dots(vec2 p,float size,float amount){p=mat2(.8,.6,-.6,.8)*p/size;vec2 f=fract(p)-.5;float r=sqrt(clamp(amount,0.,1.))*.74,l=length(f),w=1.5*fwidth(p.x);return smoothstep(r+w,r-w,l);}
// Light streaks: each has its own lane and travels outward along it at a steady speed.
float rays(vec2 p,float inner,float many,float k){float a=atan(p.y,p.x)/6.2832+.5,r=length(p);float x=a*many,i=floor(x),f=fract(x)-.5;float s=hash(i+k),head=fract(time*(.22+.26*hash(i*2.3+k))+hash(i*5.1+k))*2.1-.1,q=(r-inner-.12*hash(i*3.3+k))/1.05;
  float len=.35+.45*hash(i*7.7+k),t=(head-q)/len;float w=(.08+.34*s)*smoothstep(1.,0.,t)*smoothstep(0.,.10,q),e=many*.0012/max(r,.05);return smoothstep(w+e,w-e,abs(f))*step(0.,t)*step(t,1.)*step(0.,q)*step(.42,s);}
vec2 toPic(vec2 uv){return uv*1184.-160.;}
vec3 paint(vec2 uv,vec3 q[10],float nat,vec3 base,float tone,vec2 px){ // uv covers his picture plus free room on the left and top
  if(uv.x<.002||uv.y<.002||uv.x>1.25)return base;
  float below=uv.y;uv=min(uv,vec2(.997));
  vec3 a=texture(mv1,uv).bgr,b=texture(mv2,uv).bgr;vec2 m=toPic(uv);float T=time;
  // The drawing itself stays solid. The head never moves; one long wave runs through the back of the coat.
  float gust=.45+.34*sin(T*.9)+.21*sin(T*.53+2.);

  float cl=clamp((a.g-.56)/.44,0.,1.);m.y+=cl*(.55+.45*gust)*17.*sin(m.x*.0125-T*2.4);
  vec2 v=min((m+160.)/1184.,vec2(.997));
  float grow=1.-exp(-hit*6.),fl=texture(mv2,v).g;vec3 o=base;float fw=max(fwidth(fl),.002); // clean cut-out edge
  o=mix(o,q[9],smoothstep(-fw,fw,fl-(1.-.165*grow))*grow);o=mix(o,q[8],smoothstep(-fw,fw,fl-(1.-.115*grow)));
  vec4 t=texture(art,v);
  float A=t.a;vec3 p=t.rgb/max(A,.004);
  vec3 k=texture(msk,v).rgb;float L=dot(p,vec3(.299,.587,.114));vec3 ink=q[7]*.8; // recolour by area for the wild looks
  vec3 sk=mix(mix(ink,q[3],smoothstep(.06,.30,L)),q[2],smoothstep(.36,.47,L));sk=mix(sk,q[8],smoothstep(.62,.76,L));
  vec3 jk=mix(mix(ink,q[6],smoothstep(.035,.125,L)),mix(q[6],vec3(1.),.5),smoothstep(.22,.42,L));
  vec3 hr=mix(mix(ink,q[4],smoothstep(.02,.10,L)),q[5],smoothstep(.12,.30,L));
  float sT=max(0.,1.-k.r-k.g-k.b);vec3 st=mix(ink,mix(q[3],vec3(1.),.62),smoothstep(.05,.62,L));st=mix(st,vec3(1.),smoothstep(.70,.82,L));
  vec3 wild=(sk*k.r+jk*k.g+hr*k.b+st*sT)/max(k.r+k.g+k.b+sT,.001);
  p=mix(wild,pow(max(p,0.),vec3(.88))*1.05,nat);
  p=mix(p,q[7],step(.935,below)*dots(px,tone*1.4,smoothstep(.93,1.13,below)*1.25)); // legs of the drawing fall into ink dots
  return mix(o,p,A);
}
void main(){
  vec2 px=gl_FragCoord.xy,p=(px-.5*res)/res.y;float W=res.x/res.y,un=max(res.y,res.x*.8)/900.;
  // A colour change is a blade cut that crosses the whole picture.
  float cutAt=mix(-.5*W-.32,.5*W+.32,wipe),sd=p.x+p.y*.42-cutAt,nw=step(sd,0.);if(wipe>=1.)nw=1.;
  vec3 c[10],d[10];for(int i=0;i<10;i++){c[i]=mix(cO[i],cN[i],nw);d[i]=mix(dO[i],dN[i],nw);}float natC=mix(nats.y,nats.x,nw),natD=mix(nats.w,nats.z,nw);
  vec2 uv=(p-cam.xy)/cam.z;uv=vec2(uv.x+.5,.5-uv.y);
  vec3 o;
  {
    bool phone=W<1.;vec2 slide=phone?vec2(-.012,.02)*time*res.y:vec2(0.); // phones: the dots drift, the lines start near the head
    float g=dots(px-slide,17.*un,clamp(.95-(p.y+.55)*.95,0.,1.));o=mix(c[0],c[1],g);
    vec2 s=p-cam.xy-vec2(-.02,.18)*cam.z;if(phone){s*=1.75;o=mix(o,vec3(1.),rays(s,.36,84.,1.));o=mix(o,c[7],rays(s,.40,64.,9.));}else{o=mix(o,vec3(1.),rays(s,.42,170.,1.));o=mix(o,c[7],rays(s,.62,120.,9.));}
    o=paint(uv,c,natC,o,9.*un,px);
  }
  outC=vec4(o,1.);
}
