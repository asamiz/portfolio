#version 300 es
precision highp float;
uniform sampler2D art,msk,mv1,mv2;uniform vec2 res;uniform float time,hit,wipe,kind;uniform vec2 heart,sty;uniform vec4 cam,camO;uniform vec3 glint;uniform float imp,surge,ghost;uniform vec3 cN[10],cO[10];uniform vec4 nats;out vec4 outC;
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
vec2 hash2(vec2 n){return fract(sin(vec2(dot(n,vec2(127.1,311.7)),dot(n,vec2(269.5,183.3))))*43758.5453);}
float noise(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash(i),hash(i+1.),f);}
float cutE(float v){float w=max(fwidth(v),.02);return smoothstep(.5-w,.5+w,v);}
float dots(vec2 p,float size,float amount){p=mat2(.8,.6,-.6,.8)*p/size;vec2 f=fract(p)-.5;float r=sqrt(clamp(amount,0.,1.))*.74,l=length(f),w=1.5*fwidth(p.x);return smoothstep(r+w,r-w,l);}
// Light streaks: each has its own lane and travels outward along it at a steady speed.
float rays(vec2 p,float inner,float many,float k){inner*=1.-.22*surge;float a=atan(p.y,p.x)/6.2832+.5,r=length(p);float x=a*many,i=floor(x),f=fract(x)-.5;float s=hash(i+k),head=fract(time*(.22+.26*hash(i*2.3+k))+hash(i*5.1+k))*2.1-.1,q=(r-inner-.12*hash(i*3.3+k))/1.05;
  float len=.35+.45*hash(i*7.7+k),t=(head-q)/len;float w=(.08+.34*s)*(1.+1.3*surge)*smoothstep(1.,0.,t)*smoothstep(0.,.10,q),e=many*.0012/max(r,.05);return smoothstep(w+e,w-e,abs(f))*step(0.,t)*step(t,1.)*step(0.,q)*step(.42,s);}
vec2 toPic(vec2 uv){return uv*1184.-160.;}
// where a screen point falls on the picture, for a camera at x, y, size, tilt
vec2 look(vec2 p,vec4 k){p-=k.xy;float a=k.w,ca=cos(a),sa=sin(a);p=mat2(ca,-sa,sa,ca)*p/k.z;return vec2(p.x+.5,.5-p.y);}
float shape(vec2 uv){return uv.x<.002||uv.y<.002||uv.x>.997?0.:texture(art,min(uv,vec2(.997))).a;}
// Impact frame: two drawings in pure ink and paper, held for a few frames on every hit.
vec3 impact(vec2 uv,vec2 p,vec2 centre,vec3 ink,float k){
  vec2 s=p-centre;float a=(atan(s.y,s.x)/6.2832+.5)*110.,i=floor(a),r=length(s),h=hash(i+k*17.);float line=smoothstep(.02,-.02,abs(fract(a)-.5)-(.10+.38*h)*clamp((r-(res.x<res.y?.15:.24)-.2*hash(i*3.1+k))*(res.x<res.y?6.:3.2),0.,1.));
  vec4 t=uv.x<.002||uv.y<.002?vec4(0.):texture(art,min(uv,vec2(.997)));float L=dot(t.rgb/max(t.a,.004),vec3(.299,.587,.114)),lit=smoothstep(.27,.31,L),edge=uv.x<.002||uv.y<.002?0.:smoothstep(.90,.91,texture(mv2,min(uv,vec2(.997))).g);
  bool night=k<1.5;float v=mix(mix(night?line:1.-line,night?1.:0.,edge),lit,t.a);return mix(ink,vec3(1.),v);
}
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

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
// Tapered dashes racing along x: used sideways for speed, upright for rising energy.
float dash(vec2 p,float rows,float speed,float k){float y=p.y*rows,i=floor(y),h=hash(i+k),q=fract(p.x*(.5+.4*hash(i*2.1+k))+time*speed*(.5+hash(i*3.7+k))+h*7.),t=q/(.18+.3*h);return t<1.&&h>.45?smoothstep(.02,-.02,abs(fract(y)-.5)-(.08+.34*hash(i*5.3+k))*(1.-t)):0.;}
// One whole picture: background, afterimages or clones, him, glint.
vec3 scene(vec2 p,vec4 K,vec3 c[10],float nat,float world,float sil,float spread,vec2 px,float W,float un){
  bool phone=W<1.;vec2 uv=look(p,K),slide=phone?vec2(-.012,.02)*time*res.y:vec2(0.);
  vec3 ink=c[7]*.7,o=mix(c[0],c[1],dots(px-slide,17.*un,clamp(.95-(p.y+.55)*.95,0.,1.)));
  vec2 mid=K.xy+vec2(-.02,.18)*K.z;if(K.z>1.3)mid=vec2(phone?.0:.5*W-.42,.14);vec2 s=p-mid;float a=atan(s.y,s.x)/6.2832;
  if(world>.5&&world<1.5){float f=abs(fract(a*13.+time*.10)-.5),e=13.*.0014/max(length(s),.05);o=mix(o,mix(c[0],c[1],.62),smoothstep(.25+e,.25-e,f)*.8);} // turning sunburst
  else if(world>1.5&&world<2.5){vec2 q=vec2(-p.x,p.y-p.x*.10);o=mix(o,vec3(1.),dash(q,26.,1.5,1.));o=mix(o,c[7],dash(q,17.,2.2,5.));} // racing sideways
  else if(world>2.5){vec2 q=vec2(-p.y,p.x);o=mix(o,c[9],dash(q,24.,.9,2.));o=mix(o,vec3(1.),dash(q,34.,1.3,8.));} // energy rising
  if(world<.5||surge>.03){float k=phone?1.75:1.;vec2 z=s*k;o=mix(o,vec3(1.),rays(z,phone?.36:.42,phone?84.:170.,1.));o=mix(o,c[7],rays(z,phone?.40:.62,phone?64.:120.,9.));}
  if(sil>.001){ // in the shadows: a huge moon, and only his outline
    vec2 m=p-vec2(heart.x-(phone?0.:.10),phone?.24:.13);float l=length(m),R=(phone?.25:.40)*(.80+.25*sil),e=1.5/res.y;vec3 n=mix(ink,c[1]*.45,dots(px,13.*un,clamp(.75-l*.9,0.,.6)));
    n=mix(n,c[8],smoothstep(R+.012+e,R+.012-e,l));n=mix(n,mix(c[0],vec3(1.),.25),smoothstep(R+e,R-e,l));n=mix(n,c[0]*.72,smoothstep(R+e,R-e,l)*dots(px,11.*un,clamp((-m.y+m.x*.5)/R*.8-.05,0.,1.)));o=n;
    vec4 t=uv.x<.002||uv.y<.002?vec4(0.):texture(art,min(uv,vec2(.997)));float L=dot(t.rgb/max(t.a,.004),vec3(.299,.587,.114));vec3 f=mix(ink,c[0],smoothstep(.60,.70,L)*.9);return mix(o,f,t.a);
  }
  if(ghost>.004)for(int i=3;i>0;i--)o=mix(o,i==3?c[9]:i==2?c[1]:c[7],shape(look(p-vec2(ghost*float(i),0.),K)));
  if(spread>.002)for(int i=4;i>0;i--){float j=i==4?-2.:i==3?2.:i==2?-1.:1.;vec2 v=look(p-vec2(j*spread*(phone?.13:.24),-abs(j)*spread*.02),K);if(v.x<.002||v.y<.002||v.x>1.2)continue;vec4 t=texture(art,min(v,vec2(.997)));float L=dot(t.rgb/max(t.a,.004),vec3(.299,.587,.114));o=mix(o,mix(ink,i==4?c[9]:i==3?c[5]:i==2?c[8]:c[6],smoothstep(.17,.27,L)),t.a);}
  o=paint(uv,c,nat,o,9.*un,px);
  if(imp>.5)o=impact(uv,p,mid,ink,imp);
  return o;
}
vec2 cell(vec2 g,out vec2 near){vec2 id=floor(g);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=id+vec2(x,y),q=n+.12+.76*hash2(n);float d=distance(g,q);if(d<a){b=a;a=d;near=q;}else if(d<b)b=d;}return vec2(a,b);}
void main(){
  vec2 px=gl_FragCoord.xy,p=(px-.5*res)/res.y,P=p;float W=res.x/res.y,un=max(res.y,res.x*.8)/900.,E=1.5/res.y,w=wipe,sil=0.,spread=0.;
  bool N=w>=1.;vec4 K=N?cam:camO,ov=vec4(0.);vec3 white=vec3(1.),black=vec3(.08,.04,.12);
  // Eight ways to get from one shot to the next. Each picks the old or the new picture for this point, and may draw over it.
  if(w>0.&&w<1.){
    if(kind<.5)N=p.x+p.y*.42<mix(-.5*W-.32,.5*W+.32,w); // blade
    else if(kind<1.5){ // glass
      float z=W<1.?7.:4.6;vec2 c,c2;vec2 d=cell(p*z,c);vec2 q0=c/z;float far=length(q0-heart),t=clamp((w-.16-far*.30)/.42,0.,1.);t*=t;vec2 h=hash2(c);vec2 q=q0+rot((h.x-.5)*5.*t)*(p-q0)/max(1.-t,.001)+(h-.5)*.02*step(.02,w);
      vec2 dq=cell(q*z-(h-.5)*.02*z,c2);bool same=distance(c,c2)<.01&&t<.98;N=!same;if(same){P=q;float g=dq.y-dq.x,on=step(length(p-heart),w*9.);if(on>.5){ov=vec4(white,smoothstep(.055,.035,g));if(h.y>.72)ov=vec4(white,max(ov.a,.30));}}
    }else if(kind<2.5){ // ink spill
      vec2 v=p-heart;float a=atan(v.y,v.x),l=length(v),R=w*w*(W<1.?1.5:2.3)+w*.12,m=1.+.17*sin(a*5.+1.)+.11*sin(a*8.-w*3.)+.07*sin(a*13.+2.);float f=l-R*m,drop=9.;
      for(int i=0;i<9;i++){float h=hash(float(i)+3.),b=float(i)*.698+h*.5,far=R*(1.32+.35*h)+.03;drop=min(drop,length(v-vec2(cos(b),sin(b))*far)-(.012+.04*h)*smoothstep(.05,.3,w)*(1.2-w*.6));}
      N=f<-.035;ov=vec4(black,max(smoothstep(E,-E,f),smoothstep(E,-E,drop))*smoothstep(-.035-E,-.035+E,f));
    }else if(kind<3.5){ // three strips
      float v=p.y-p.x*(W<1.?.20:.13),i=v>.27?0.:v>.06?1.:2.,sgn=i==1.?-1.:1.,a=clamp((w-.05-i*.09)/.16,0.,1.),b=clamp((w-.70-i*.05)/.18,0.,1.);a=1.-pow(1.-a,4.);b=b*b*b;float off=sgn*(W+.4)*((1.-a)-b*1.0);
      N=w>.5;bool strip=abs(p.x-off)<.5*W+.2&&a>.0&&b<1.;if(strip){N=true;P=p-vec2(off,0.);float drift=(w-.4)*.10*sgn;
        K=i<.5?vec4((W<1.?.03:.10)+drift,.385-.1757*(W<1.?2.:2.7),W<1.?2.:2.7,0.):i<1.5?vec4((W<1.?.13:.27)+drift,.165-.052*(W<1.?2.:2.7),W<1.?2.:2.7,0.):vec4((W<1.?.36:.62)+drift,(W<1.?-.05:-.08)+.13*2.1,W<1.?1.5:2.1,0.);
        float g=min(i<.5?9.:abs(v-.27)+(i>1.5?9.:0.),i<.5?abs(v-.27):i>1.5?abs(v-.06):abs(v-.06));ov=vec4(g<.007?white:black,smoothstep(.013+E,.013-E,g));}
      else K=N?cam:camO;
    }else if(kind<4.5){N=w>.74;float a=w<.5?1.-pow(1.-w/.5,3.):w<.62?1.:1.-pow((w-.62)/.12,2.);spread=N?0.:max(a,0.);} // clones
    else if(kind<5.5){ // giant dots
      vec2 g=rot(.6)*p*(W<1.?13.:9.),i=floor(g),c=(rot(-.6)*(i+.5))/(W<1.?13.:9.);float t=clamp(w*2.1-(c.x/W+.5+c.y+.3)*.62,0.,1.)*.80,l=length(g-i-.5);N=l<t;ov=vec4(black,step(.01,t)*smoothstep(t+.10,t+.07,l)*step(t,l)*step(t,.72));
    }else if(kind<6.5){N=w>.5;float R=(abs(w-.5)-.05)*4.2,l=length(p-vec2(0.,W<1.?.2:.10));ov=vec4(l>R+.03?black:white,smoothstep(R-E,R+E,l));} // through the eye
    else{N=w>.72;sil=N?0.:clamp(w/.72,.01,1.);} // moon
    if(!(kind>2.5&&kind<3.5))K=N?cam:camO;
  }
  vec3 c[10];for(int i=0;i<10;i++)c[i]=N?cN[i]:cO[i];
  vec3 o=scene(P,K,c,N?nats.x:nats.y,N?sty.x:sty.y,sil,spread,px,W,un);
  if(glint.z>.001){vec2 q=abs(p-glint.xy)/glint.z;float st=pow(q.x,.38)+pow(q.y,.38),e=2./(res.y*glint.z);o=mix(o,c[7],smoothstep(1.09+e,1.09-e,st));o=mix(o,white,smoothstep(1.+e,1.-e,st));}
  if(imp<.5)o=mix(o,ov.rgb,ov.a);
  outC=vec4(o,1.);
}
