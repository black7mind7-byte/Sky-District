// WebGL 2, forward rendering. Static light volumes come from the authored Larkspur practicals.
export const skyVS=`#version 300 es
out vec2 uv;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(2.*p-1.,.999999,1.);}`;
const skyColor=`
const vec3 moon=vec3(-.413,.841,.349);
const vec3 night=vec3(.011,.028,.092);
const vec3 horizon=vec3(.066,.094,.235);
vec3 sky(vec3 d){
 float a=clamp(d.z,0.,1.);
 float q=max(dot(d,moon),.0);
 vec3 c=mix(horizon,night,pow(smoothstep(-.04,.74,a),.38));
 c+=vec3(.36,.105,.12)*pow(max(dot(d,normalize(vec3(.6,-.74,.05))),0.),5.)*exp(-a*6.);
 c+=vec3(.18,.22,.3)*pow(q,18.)+vec3(.34,.38,.4)*pow(q,140.);
 c+=vec3(.72,.8,.93)*smoothstep(.99928,.9995,q);
 return c;
}
`;
export const skyFS=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
precision highp sampler3D;
uniform sampler3D storm;
uniform vec3 fwd,rt,up;
uniform float clock,ionSky,altitude;
`+skyColor+`
void main(){
 vec2 q=2.*uv-1.;vec3 d=normalize(fwd+rt*q.x+up*q.y);
 vec3 rgb=sky(d);
 vec3 band=normalize(vec3(-.26,.1,.92));
 float height=dot(d,band)-.122;
 vec3 pos=d*1.45+vec3(.13,.16,.51);
 vec4 n=texture(storm,pos);
 vec4 n2=texture(storm,pos*2.15+n.zyx*.076);
 float dist=abs(height+(n.r-.5)*.215+(n2.g-.5)*.05);
 float gas=dot(n,vec4(.43,.34,.15,.08))*.67+dot(n2,vec4(.52,.29,.15,.04))*.33;
 float ridge=pow(max(0.,gas*1.6-.23),1.45);
 float wisp=exp(-dist*5.11)*smoothstep(-.081,.12,d.z);
 vec4 crystal=texture(storm,pos*5.2+vec3(n.g*.36,n2.yz*.25));
 ridge*=.63+.61*crystal.r+.18*crystal.b;
 vec3 tint=mix(vec3(.20,.06,.48),vec3(.04,.58,.87),smoothstep(.38,.76,n.r*.64+n2.g*.36));
 tint=mix(tint,vec3(.85,.15,.57),smoothstep(.39,.75,n2.r)*.82);
 rgb=rgb*(1.-.36*wisp)+wisp*ridge*tint*(.58+.53*smoothstep(.08,.44,d.z));
 rgb+=vec3(.052,.081,.136)*exp(-pow(abs(d.z)*12.,2.));
 // Three layers of backlit, tapered towers. All are beyond the last
 // playable block; their bases track altitude so the pilot stays in the city.
 if(d.z<.228){
  float bearing=atan(d.y,d.x);
  float halo=exp(-abs(d.z+.016)*19.);
  rgb+=(vec3(.157,.14,.176)*halo+vec3(.034,.091,.212)*exp(-abs(d.z-.017)*8.)*(.45+.55*n2.b))*(1.-smoothstep(.041,.21,d.z));
  float slope=d.z/max(.01,length(d.xy));
  vec3 groundGlow=mix(vec3(.082,.127,.232),vec3(.205,.118,.213),.37+.33*n2.b);
  rgb=mix(rgb,groundGlow,.96*(1.-smoothstep(-.088,.049,slope)));
  for(int ring=0;ring<3;ring++){
   float layer=float(ring);
   float rad=1980./(1.+layer*1.41);
   float back=altitude+slope*rad;
   float x=bearing*rad/26.1+layer*23.6;
   float lot=floor(x),cell=fract(x)-.5;
   float family=fract(sin(lot*17.12+layer*33.)*1971.69);
   float scale=fract(sin(lot*48.387+3.9)*212.354);
   float h=11.+(86.-7.*layer)*scale*scale;
   float y=clamp(back/h,0.,1.);
   float feet=smoothstep(-36.,5.,back+11.*family);
   float twist=sin(y*6.31+family*6.28);
   float width=mix(.41-.34*y*y,.405-.135*y+.041*twist,step(.52,family));
   float edge=abs(cell-.079*twist*y);
   float mask=(1.-smoothstep(h-1.,h+.42,back))*(1.-smoothstep(width-.017,width+.024,edge));
   float lit=fract(sin(floor(x*13.)*43.2+floor(back*.43)*4.4)*832.6);
   float occupied=smoothstep(.59,.96,lit)*smoothstep(.0,.34,fract(back*.43));
   float contour=(1.-smoothstep(.0,.062,abs(width-.046-edge)))*(.26+.65*y);
   float candle=(1.-smoothstep(.02,.045,abs(cell)))*step(.86,y)*step(back,h+8.)*step(.57,family);
   vec3 neon=mix(vec3(.006,.51,.92),vec3(.78,.067,.48),step(.55,family));
   neon=mix(neon,vec3(1.,.54,.18),step(.767,family));
   vec3 body=mix(vec3(.107,.168,.322),vec3(.036,.052,.156),.425*layer);
   body+=mix(vec3(.2,.52,.93),vec3(1.,.67,.32),scale)*occupied*(.208+.325*family);
   body+=neon*(.39*contour+.31*smoothstep(.97,1.,y))*smoothstep(.34,.63,scale);
   rgb=mix(rgb,body,mask*(.49+.206*layer)*feet);
   rgb+=candle*neon*.45;
   rgb+=mix(vec3(.62,.34,.11),neon,.19)*occupied*(.079+.024*layer)*(1.-feet);
  }
  rgb=mix(rgb,vec3(.081,.112,.221),smoothstep(.028,.13,max(.0,-slope-altitude/770.))*.58);
 }
 float glint=fract(sin(dot(floor(d*355.),vec3(7.712,4.612,52.36)))*4357.);
 rgb+=vec3(.91,.80,1.)*smoothstep(.995,1.,glint)*wisp*(.63+.3*sin(clock*.91+glint*1921.));
 vec3 seed=floor(d*680.);
 float star=fract(sin(dot(seed,vec3(41.462,3.279,72.986)))*2168.921);
 rgb+=vec3(.27,.28,.38)*smoothstep(.997,1.,star)*smoothstep(.08,.6,d.z);
 if(ionSky>.001){
  float veil=smoothstep(.08,.64,gas*.62+ridge*.19);
  vec3 charged=mix(vec3(.028,.061,.144),vec3(.112,.315,.458),veil);
  charged+=tint*ridge*.55+vec3(.03,.20,.25)*wisp*ridge;
  rgb=mix(rgb,charged,.86*ionSky);
 }
 color=vec4(rgb,1.);
}`;
const project=`
uniform mat4 vp;
uniform vec3 sunX,sunY,sunD;
vec3 lightSpace(vec3 v){
 vec3 p=v-vec3(0.,0.,25.);
 return vec3(dot(p,sunX)/152.,dot(p,sunY)/152.,-dot(p,sunD)/260.);
}
`;
export const depthVS=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=3) in vec4 col0;
layout(location=4) in vec4 col1;
layout(location=5) in vec4 col2;
`+project+`
void main(){
 vec3 p=mat3(col0.xyz,col1.xyz,col2.xyz)*(pos*.0001)+vec3(col0.w,col1.w,col2.w);
 gl_Position=vec4(lightSpace(p),1.);
}`;
export const depthFS=`#version 300 es
precision highp float;
void main(){}`;
export const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 nor;
layout(location=2) in vec4 parts;
layout(location=3) in vec4 col0;
layout(location=4) in vec4 col1;
layout(location=5) in vec4 col2;
layout(location=6) in vec4 baseMetal;
layout(location=7) in vec4 glowRough;
layout(location=8) in vec4 settings;
uniform float scroll;
#ifdef SERA
uniform mat4 joints[20];
uniform vec4 suit[18];
#endif
out vec3 P;
out vec3 N;
out vec3 shadowUv;
out vec3 local;
flat out vec4 albedo;
flat out vec4 glow;
flat out vec4 detail;
`+project+`
void main(){
 local=pos*.0001;
 #ifdef SERA
 mat4 a=joints[int(parts.x)]*(parts.z/255.)+joints[int(parts.y)]*(1.-parts.z/255.);
 P=(a*vec4(pos*.0001,1.)).xyz;
 N=normalize(mat3(a)*nor);
 vec4 m=suit[int(parts.w)];
 albedo=vec4(m.rgb,.25);
 glow=vec4(m.rgb*m.w,.48);
 detail=vec4(8.,.22,0.,parts.w);
 #else
 mat3 mat=mat3(col0.xyz,col1.xyz,col2.xyz);
 P=mat*(pos*.0001)+vec3(col0.w,col1.w+scroll,col2.w);
 vec3 invLen=1./max(vec3(.0000001),vec3(dot(col0.xyz,col0.xyz),dot(col1.xyz,col1.xyz),dot(col2.xyz,col2.xyz)));
 N=normalize(mat*(nor*invLen));
 albedo=baseMetal;
 glow=glowRough;
 detail=settings;
 if(settings.w< -40.5&&settings.w> -41.5){
  // Break the lower lobes into billows without changing the flat landing disc.
  float ripple=sin(P.x*1.91+P.z)*cos(P.y*1.19-P.x)*sin(.82*P.z-P.y);
  P+=N*(.63*ripple+.29*sin(P.y*1.813-P.z))*(1.-max(.0,N.z));
 }
 #endif
 shadowUv=lightSpace(P+N*.045)*.5+.5;
 gl_Position=vp*vec4(P,1.);
}`;
export const fragment=`#version 300 es
precision highp float;
precision highp sampler3D;
precision highp sampler2DArray;
precision highp sampler2DShadow;
uniform vec3 camera, sunD, pilot;
#ifdef SERA
uniform vec3 coreLight;
#endif
uniform vec4 iris,echo;
uniform float petalFlash;
uniform vec2 ground;
uniform float clock;
uniform sampler2DArray layers,posters;
uniform highp sampler2D puddles;
uniform mat4 reflectedVp;
uniform float mirror;
uniform sampler3D lighting, storm;
uniform sampler2DShadow shade;
in vec3 P;
in vec3 N;
in vec3 shadowUv;
in vec3 local;
flat in vec4 albedo;
flat in vec4 glow;
flat in vec4 detail;
out vec4 color;
`+skyColor+`
void main(){
 #ifndef SERA
 if(mirror>.5&&P.z<.41)discard;
 #endif
 vec3 sight=camera-P;
 float d=max(length(sight),.001);
 vec3 view=sight/d;
 vec3 n=normalize(N);
 if(dot(n,view)<0.)n=-n;
 vec3 a=abs(n);
 vec2 uv=a.z>max(a.x,a.y)?P.xy:(a.x>a.y?vec2(P.y,-P.z):vec2(P.x,-P.z));
 vec4 tex=texture(layers,vec3(uv/detail.y,detail.x));
 #ifndef SERA
 vec2 b=(tex.zw-.5)*.47;
 n=normalize(n+(a.z>.76?vec3(b,0.):vec3(b.x*.6,b.x*.6,b.y)));
 #endif
 float smoothness=1.-clamp(tex.g*glow.w,.045,.99);
 vec3 lightingUV=(P+vec3(108.,108.,3.)+n*.21)/vec3(216.,216.,90.);
 vec3 inc=texture(lighting,clamp(lightingUV,.001,.999)).rgb*3.;
 vec3 lamps=inc*inc;
 vec3 col=albedo.rgb*albedo.rgb*mix(.36,1.12,tex.r);
 float faceLight=clamp(n.z*.48+.52,.06,1.);
 float shadow=1.;
 if(all(greaterThan(shadowUv,vec3(.001)))&&all(lessThan(shadowUv,vec3(.999))))
  shadow=texture(shade,shadowUv-vec3(0.,0.,.00035));
 float diffuse=max(dot(n,sunD),0.)*(.15+.85*shadow);
 vec3 reflected=reflect(-view,n);
 float fres=pow(1.-clamp(dot(n,view),0.,1.),4.);
 float wet=albedo.w*(.12+.88*smoothness)+smoothness*smoothness*.15;
 vec3 skyLight=vec3(.066,.131,.265)*(.34+.66*faceLight);
 vec3 light=skyLight+vec3(.31,.47,.98)*diffuse+lamps*.84;
 vec3 spec=sky(reflected)*(.08+.84*fres)*wet;
 spec+=vec3(.46,.72,1.35)*smoothness*shadow*pow(max(dot(reflected,sunD),.0),mix(12.,130.,smoothness));
 #ifdef SERA
 light+=vec3(.23,.194,.24)+.185*max(.0,dot(n,view));
 float edge=pow(max(0.,1.-abs(dot(n,view))),2.3);
 light+=mix(vec3(1.36,.084,.54),vec3(.032,1.04,1.5),n.y*.5+.5)*edge*1.61;
 float lampLine=smoothstep(.87,.98,cos(reflected.x*9.82+reflected.z*4.));
 float plates=step(2.65,detail.w);
 spec+=vec3(.116,.36,.58)*fres+.097*pow(max(dot(n,view),0.),18.);
 spec+=plates*(vec3(.062,.084,.136)*lampLine+.19*pow(max(.0,dot(reflected,normalize(vec3(-.4,.35,.9)))),36.));
 // The flight suit uses local weave coordinates, the visor and hard shell use reflected sky bands.
 float weave=sin(local.z*413.)*cos((local.x+local.y)*486.)*(1.-smoothstep(1.9,6.,d));
 col*=.951+.049*weave;
 if(detail.w==9.)spec+=vec3(.077,.29,.39)*(.34+.56*lampLine)+.17*sky(reflected);
 if(detail.w==5.)col*=vec3(1.17,.91,.86);
 #else
 if(detail.z>.5){
   float band=.5+.5*sin(P.z*1.25+P.x*.16+P.y*.13);
   spec+=vec3(.046,.117,.204)*(.45+band*.6)*smoothness+.23*sky(reflected)*wet;
 }
 if(n.z>.78 && P.z<1.&& smoothness>.38 && d<58.){
    vec3 t=texture(lighting,clamp(lightingUV+reflected*vec3(.017,.017,.039),.001,.999)).rgb;
    spec+=t*t*(1.+4.*fres)*smoothness*smoothness;
 }
 #endif
 vec3 lit=col*light+spec+glow.rgb;
 #ifdef SERA
 lit+=mix(vec3(.73,.023,.21),vec3(.014,.59,.87),n.y*.5+.5)*edge*.49;
 float ripple=exp(-pow(abs(length(local-vec3(-.24,0.,1.27))-coreLight.z*1.65)*6.,2.));
 lit+=vec3(1.,.58,.082)*coreLight.x*(.17+edge*1.04+ripple*1.43);
 if(coreLight.y>.0){
  float powered=clamp(glow.r+glow.g+glow.b,0.,1.);
  lit=mix(lit,vec3(1.,.758,.256)*1.53,powered*coreLight.y);
  lit+=vec3(.74,.431,.059)*edge*coreLight.y*.85;
 }
 #endif
 #ifndef SERA
 // Profiles shared by the streamed lots. Build lit panes in facade coordinates.
 if(detail.w<-.5&&detail.w>-12.&&abs(n.z)<.55){
  float style=-detail.w;
  bool shop=style>5.5;
  vec2 f=vec2(a.x>a.y?P.y:P.x,P.z);
  float pitch=shop?1.77:1.24+mod(style,3.)*.43;
  vec2 base=vec2(pitch,shop?3.8:3.14);
  vec2 cell=f/base;
  vec2 w=fract(cell);
  vec2 aa=min(vec2(.29),fwidth(cell)*.67+.012);
  vec2 thin=shop?vec2(.045,.14):vec2(.097,.168);
  vec2 mask=smoothstep(thin-aa,thin+aa,min(w,1.-w));
  float pane=mask.x*mask.y;
  vec2 id=floor(cell);
  float seed=fract(sin(dot(id+floor((a.x>a.y?P.x:P.y)*.49),vec2(12.621,81.325)))*1665.79);
  float building=fract(sin(dot(floor(P.xy/36.),vec2(44.174,13.786)))*1221.315);
  float warm=smoothstep(.44,.7,seed+.25*sin(id.y*.94+building*21.));
  vec3 litPane=mix(vec3(.036,.38,1.1),vec3(1.32,.46,.069),warm);
  if(style>3.6)litPane=mix(litPane,vec3(.78,.36,.89),.43);
  float openWindow=smoothstep(.66,.755,fract(seed*17.26));
  vec3 reflection=mix(vec3(.001,.008,.031),vec3(.004,.036,.105),building);
  float shade=mix(.36,1.,smoothstep(.095,.31,w.y))*mix(.54,1.,w.x);
  float br=shop?.43+.4*seed:openWindow*(.23+.82*seed)+.012;
  vec3 face=mix(lit*.62,reflection+spec*.74+litPane*shade*br,pane);
  float trim=1.-smoothstep(.006,max(.03,aa.y),min(w.y,1.-w.y));
  lit=face+vec3(.013,.041,.086)*trim;
  float row=mod(id.y+floor(building*17.),9.);
  vec3 stripe=mix(vec3(.0,.49,1.32),vec3(1.6,.015,.25),smoothstep(.4,.54,building));
  if(row<.65&&!shop&&style<4.5)lit+=stripe*trim*(.41+.32*building);
  if(style<2.5&&!shop){
   float mullion=1.-smoothstep(.03,max(.055,aa.x*.38),abs(fract(cell.x*.25)-.5));
   lit=mix(lit,vec3(.014,.023,.046)+stripe*.05,mullion*.72);
  }
  float rail=1.-smoothstep(.011,.024+aa.y,abs(w.y-.169));
   float edgeV=1.-smoothstep(.028,.087+aa.x,abs(fract(cell.x*.125)-.5));
   lit+=litPane*(.15+.81*openWindow)*(.115+.44*rail)*pane;
   lit+=mix(stripe,vec3(.011,1.04,.82),step(style,1.5))*(.51*edgeV*step(.32,building)+.27*trim);
   if(shop)lit+=stripe*.24*trim;
  vec2 recess=fract(cell)-.5-vec2(dot(view.xy,vec2(-n.y,n.x)),view.z)*.104;
  float ceiling=(1.-smoothstep(.013,.044+aa.y,abs(recess.y-.218)))*(1.-smoothstep(.21,.38,abs(recess.x)));
  float sill=1.-smoothstep(.02,.047+aa.y,abs(recess.y+.15));
  lit+=pane*br*litPane*(.54*ceiling-.18*sill);
  lit+=pane*vec3(.045,.066,.168)*pow(.5+.5*sin(reflected.x*8.+reflected.z*4.),4.)*(.32+fres);
 
 }
 if(detail.w< -20.5 && detail.w> -21.5 && n.z>.6){
  // Deep asphalt with inset copper medians, illuminated curbs, broken
  // guidance lines and a zebra crossing on each side of a junction.
  vec2 road=abs(mod(P.xy+18.,36.)-18.);
  float lane=min(road.x,road.y),axis=road.x<road.y?P.y:P.x;
  float crossing=max(road.x,road.y);
  float spread=clamp(fwidth(lane)*.59,.009,.24);
  float side=1.-smoothstep(.038,.09+spread,abs(lane-3.74));
  float side2=1.-smoothstep(.017,.04+spread,abs(lane-3.46));
  float mid=1.-smoothstep(.024,.045+spread,abs(lane-.098));
  float open=smoothstep(4.,4.28,crossing);
  float clearWay=smoothstep(5.83,6.,crossing);
  float dash=(1.-smoothstep(.032,.071+spread,abs(lane-1.84)))*step(.54,fract(axis/4.5))*clearWay;
  float zebra=step(.42,fract(lane/.63))*smoothstep(4.13,4.27,crossing)*(1.-smoothstep(5.32,5.43,crossing))*step(lane,3.37);
  float stop=(1.-smoothstep(.071,.106+spread,abs(crossing-5.82)))*step(lane,3.42);
  vec3 laneC=road.x<road.y?vec3(.01,.87,1.72):vec3(1.46,.28,.076);
  float pattern=fract(axis/3.0);
  float cat=(1.-smoothstep(.024,.044+spread*.14,abs(pattern-.5)))*(1.-smoothstep(.028,.081+spread,abs(lane-3.24)));
  float border=exp(-abs(lane-3.75)*2.18)*(.4+.37*cos(axis*.698));
  float far=1.-smoothstep(37.,134.,d);
  lit*=.46+.22*tex.r;
  lit+=vec3(.52,.69,.83)*(dash*.71+.63*zebra+.82*stop)*far;
  lit+=vec3(.94,.49,.114)*mid*clearWay*(.51+.42*far);
  lit+=laneC*(.11+.76*open)*(side*1.09+side2*.58+.75*cat+border*.17);
  lit+=vec3(.028,.109,.279)*exp(-lane*1.31)*(.12+.19*cos(axis*1.23))*clearWay;
  float halo=length(road);
  lit+=vec3(.037,.12,.17)*(1.-smoothstep(.027,.084+spread,abs(halo-2.17)));
  lit+=vec3(.72,.35,.13)*step(.14,lane)*step(lane,.75)*(1.-smoothstep(.054,.108+spread,abs(halo-2.18)));
 }
 if(detail.w< -40.&&detail.w> -43.){
  vec4 weather=texture(storm,P*.052+vec3(clock*.004,.2,.1));
  vec4 v=texture(storm,P*.139+weather.yzw*.07);
  float billow=dot(weather,vec4(.42,.33,.16,.09))*.71+dot(v,vec4(.55,.28,.14,.03))*.29;
  float sun=clamp(dot(n,sunD)*.55+.53,0.,1.);
  float softness=clamp((billow-.21)*1.28+sun*.31,0.,1.);
  vec4 fluff=texture(storm,P*.34+v.rgg*.17);
  vec3 violet=mix(vec3(.047,.038,.19),vec3(.41,.29,.73),sun);
  softness=smoothstep(.073,.81,softness+.27*(fluff.r-.5)+.13*(fluff.g-.5));
  vec3 cloud=mix(violet,vec3(.79,.69,1.),softness);
  cloud+=vec3(.043,.26,.31)*(1.-v.r)*pow(1.-abs(dot(n,view)),2.);
  if(detail.w< -41.5)cloud=mix(cloud,vec3(.59,.70,.96),.35);
  lit=cloud*cloud*.54+pow(max(.0,1.-abs(dot(n,view))),2.)*vec3(.09,.14,.26);
  lit+=vec3(.16,.04,.18)*smoothstep(.42,.87,v.r)*(.48+sun);
  lit+=vec3(.026,.11,.137)*max(0.,n.z)*softness;
  lit*=.62+.38*softness;
  lit+=vec3(.27,.11,.14)*pow(1.-clamp(abs(dot(n,view)),0.,1.),3.)*sun;
 }
 // The back and sides of each framed sign stay dark. The face is a moving LED surface.
 if(detail.w< -60.5){
  vec2 uvw=vec2((a.x>a.y?-sign(N.x)*local.y:sign(N.y)*local.x)+.5,.5-local.z);
  float poster=-detail.w-61.;
  vec3 ink=texture(posters,vec3(uvw,poster)).rgb;
  float raster=1.-.23*smoothstep(.35,.88,sin(uvw.y*1240.))*(1.-smoothstep(16.,104.,d));
  float sweep=smoothstep(.965,.999,fract(uvw.y-.19*clock+.21*poster));
  float power=1.54+.08*sin(clock*2.5+poster*2.4);
  lit=ink*ink*power*raster+ink*.061+vec3(.11,.38,.5)*sweep*.43;
  if(a.z>.66)lit*=.1;
 }else if(detail.w>1.6){
  // Preserve hue in the bright cores of signs, bands and cabin lights.
  vec3 emission=glow.rgb/max(.01,detail.w);
  lit=pow(emission,vec3(1.42))*min(2.8,detail.w)+col*light*.19+spec*.18;
 }else if(detail.w>0.08&&detail.z>.5){
  lit=lit*lit/(lit+.18)*1.16;
 }
 if(n.z>.86&&P.z<.28&&mirror<.5&&mirror>-.5){
  vec4 r=reflectedVp*vec4(P.xy,.018,1.);
  vec2 st=r.xy/max(.01,r.w)*.5+.5;
  float inside=smoothstep(.0,.06,min(min(st.x,st.y),min(1.-st.x,1.-st.y)));
  vec4 rain=texture(storm,vec3(P.xy*.064,.72));
  vec4 bands=texture(storm,vec3(P.xy*vec2(.162,.58),.35));
  float wetPatch=smoothstep(.24,.68,rain.r*.45+bands.r*.22+rain.g*.25+tex.r*.14);
  vec2 ripple=(vec2(rain.b+tex.b,bands.b+tex.a)-1.)*vec2(.008,.022)*(.46+wetPatch*.72);
  vec3 reflectColor=texture(puddles,st+ripple).rgb;
  reflectColor+=texture(puddles,st+ripple*.51-vec2(.0013,.007)).rgb*.43;
  reflectColor+=texture(puddles,st+ripple*.78+vec2(.001,.009)).rgb*.43;
  reflectColor/=1.86;
  float gloss=(.5+.5*wetPatch)*inside*(.24+1.07*pow(1.-clamp(view.z,0.,1.),1.42));
  lit=lit*(.82-.38*wetPatch)+reflectColor*reflectColor*gloss*.78;
  if(P.z>.06&&d<133.){
   vec2 borders=abs(mod(P.xy+18.,36.)-18.);
   float edge=min(borders.x,borders.y),along=borders.x<borders.y?P.y:P.x;
   float fall=exp(-abs(edge-4.53)*1.11);
   float emit=1.-smoothstep(.03,.118,abs(edge-4.53));
   float rib=step(.055,fract(along*.39));
   lit+=mix(vec3(.19,.71,1.4),vec3(1.,.153,.45),step(borders.y,borders.x))*rib*(.077*fall+.69*emit);
   vec2 split=abs(fract(P.xy*.67)-.5);
   lit*=.72+.28*smoothstep(.0,.015+min(d*.0013,.125),min(split.x,split.y));
  }
 }
 if(detail.w< -28.9&&detail.w> -29.7&&abs(n.z)<.45){
  // Recessed bays for the original market and station blocks. Derive
  // a stable room seed and false interior parallax from the original panel.
  vec2 cell=vec2(a.x>a.y?local.y:local.x,local.z)+.5;
  vec2 m=cell-vec2(dot(view.xy,vec2(-n.y,n.x)),view.z)*.148;
  float x=a.x>a.y?P.y:P.x;
  float roll=fract(sin(dot(floor(vec2((x-(cell.x-.5)*2.19)*1.12,(P.z-local.z*2.33)*.41)+.37),vec2(17.6,13.81)))*819.3);
  float aa=clamp(fwidth(cell.y)*.65,.004,.165);
  vec2 cut=smoothstep(vec2(.005),vec2(.029+aa),min(cell,1.-cell));
  float fl=1.-smoothstep(.016,.033+aa,abs(m.y-.768));
  fl*=smoothstep(.01,.17,min(m.x,1.-m.x));
  float cap=smoothstep(.31,.38,m.y)*smoothstep(.19,.24,m.x)*(1.-smoothstep(.63,.72,m.x))*(1.-smoothstep(.52,.58,m.y));
  float slat=step(.123,roll)*step(roll,.45)*(1.-smoothstep(0.,.12,aa));
  float blind=slat*step(.24,abs(fract(m.y*14.)-.5))*smoothstep(.47,.53,m.y);
  vec3 wash=mix(vec3(.004,.032,.08),vec3(.075,.024,.114),fract(-detail.w*3.27));
  float strip=1.-smoothstep(.011,.03+aa,abs(cell.y-.048));
  float slit=1.-smoothstep(.009,.018+aa,abs(cell.x-.917));
  vec3 beam=mix(vec3(.033,.611,1.24),vec3(1.,.162,.423),step(-29.32,detail.w));
  float arc=pow(.5+.5*cos(dot(reflected,vec3(8.,4.,3.))),11.);
  lit=lit*(.19+.93*cut.x*cut.y)*(.61+.31*roll-.24*cap-.27*blind)+wash*.32;
  lit+=glow.rgb*(1.15*fl+.165*strip)+(.026+.19*arc)*beam*(.17+.71*fres);
  lit+=beam*(.14*slit+.31*strip)*(.5+.5*roll);
 }
 if(detail.w< -30.7&&detail.w> -31.3&&n.z>.78){
  vec2 d0=abs(local.xy);
  float edge=max(d0.x,d0.y);
  float edgeWidth=clamp(fwidth(edge)*.68,.0007,.013);
  float line=1.-smoothstep(.0011,.0036+edgeWidth,abs(edge-.459));
  float trim=1.-smoothstep(.0006,.0018+edgeWidth,abs(edge-.443));
  vec2 gaps=abs(fract(P.xy*.556)-.5);
  float seam=min(gaps.x,gaps.y);
  lit*=.54+.32*smoothstep(.007,.028+edgeWidth,seam);
  vec3 lamp=mix(vec3(.013,.8,1.19),vec3(.996,.193,.059),step(.44,fract(P.z*.113)));
  lit+=lamp*(line*(.43+.63*step(.22,seam))+trim*.24+.076*exp(-abs(edge-.46)*54.));
  lit+=vec3(.037,.074,.109)*pow(1.-max(0.,n.z*view.z),3.);
 }
 if(P.z>5.&&n.z>.85&&detail.w>=0.&&detail.w<.23&&d<165.){
  vec2 f=fract(P.xy/vec2(2.7,4.1));
  vec2 sp=min(f,1.-f);
  float joint=1.-smoothstep(.002,.012+min(d,.55)*.01,min(sp.x,sp.y));
  vec4 stain=texture(storm,vec3(P.xy*.068,.41));
  float strip=smoothstep(.64,.82,stain.g*.42+stain.r*.63);
  lit*=.67+.29*stain.g-.27*joint;
  lit+=mix(vec3(.009,.12,.26),vec3(.31,.023,.17),stain.r)*strip*.39;
 }
 // Recessed glass, brushed radial spokes and twin illuminated rails on Aether's original deck.
 vec2 deck=P.xy+vec2(19.,17.);
 if(P.z>75.32&&P.z<76.28&&dot(deck,deck)<30.52){
  float r=length(deck);
  float u=atan(deck.y,deck.x)-.418879;
  float spoke=abs(fract(u*(24./3.14159265)+.5)-.5);
  float bevel=1.-smoothstep(.015,.034,abs(r-4.42));
  float contact=1.-smoothstep(.022,.074,abs(r-4.02));
  if(detail.w>1.){
   float track=.13+.87*smoothstep(.032,.105,spoke);
   lit*=.06+.38*track;
   lit+=vec3(.08,.12,.16)*pow(abs(n.z),5.);
  }else{
   lit*=.28+.13*spoke+.042*sin(139.*r);
   lit+=vec3(.026,.094,.148)*exp(-8.*abs(r-4.85))+.12*sky(reflected)*wet;
   lit+=vec3(.074,.42,.63)*bevel+vec3(.31,.118,.021)*contact*step(.1,spoke);
  }
 }
 vec2 diff=P.xy-pilot.xy;
 float penumbra=.18+min(ground.y,3.)*.14;
 float contact=exp(-dot(diff,diff)/penumbra)*max(0.,1.-ground.y*.33)*step(abs(P.z-ground.x),.19);
 lit*=1.-.59*contact;
 #endif
 vec3 lamp=iris.xyz-P;
 float lg=iris.w/(.12+dot(lamp,lamp)*2.7);
 lit+=mix(vec3(.025,.41,.71),vec3(.71,.042,.475),petalFlash)*lg*(.26+.74*max(0.,dot(n,normalize(lamp))));
 if(echo.w>.002){
  vec3 q=echo.xyz-P;
  float range=dot(q,q);
  float wave=1.-smoothstep(.1,.38,abs(fract(sqrt(range)*.39+echo.w*1.5)-.5));
  lit+=mix(mix(vec3(.019,.84,1.91),vec3(1.78,.385,.029),wave),mix(vec3(1.9,.027,.49),vec3(.47,.032,1.89),wave),petalFlash)*echo.w*2.25/(1.+range*.15);
 }
 lit=max(lit,vec3(0.));
 vec3 rgb=pow(lit/(1.+lit*.54),vec3(.495));
 float fogRange=mix(d,length(sight.xy)+abs(sight.z)*.38,smoothstep(68.,170.,camera.z));
 float fog=smoothstep(13.,383.,fogRange)*.66+smoothstep(163.,435.,fogRange)*.34;
 float basin=clamp(1.-.011*P.z,.0,1.);
 vec3 haze=mix(vec3(.045,.142,.311),vec3(.253,.088,.331),.54+.36*sin(P.y*.012+P.x*.017));
 haze=mix(haze,vec3(.051,.197,.363),clamp(.69*basin*basin,0.,1.));
 fog=clamp(fog+.108*smoothstep(40.,146.,fogRange)*basin,0.,.99);
 rgb=mix(rgb,haze,fog);
 float farBlend=smoothstep(317.,442.,length(sight.xy));
 float m=fract(sin(dot(floor(P*vec3(.74,.74,.53)),vec3(26.7,12.9,7.3)))*329.799);
 vec3 distanceFog=vec3(.089,.122,.222)+vec3(.076,.026,.054)*smoothstep(.2,.95,sin(.022*P.x-.033*P.y));
 rgb=mix(rgb,distanceFog,farBlend*.85);
 rgb+=farBlend*vec3(.64,.39,.18)*smoothstep(.74,.99,m)*.32;
 rgb+=vec3(.63,.355,.153)*smoothstep(.78,.995,m)*smoothstep(192.,330.,d)*.33*(1.-abs(n.z));
 if(P.z>84.)rgb=mix(rgb,vec3(.27,.17,.43),.16*fog);
 color=vec4(rgb,1.);
}`;
// The streaks, shock ring and heel sparks are short-lived world-space geometry.
export const fxVS=`#version 300 es
layout(location=0) in vec3 p;
layout(location=1) in vec4 col;
uniform mat4 vp;
out vec4 tint;
void main(){gl_Position=vp*vec4(p,1.);tint=col;}`;
export const fxFS=`#version 300 es
precision mediump float;
in vec4 tint;
out vec4 color;
void main(){color=tint;}`;
export const sharpen=`#version 300 es
precision highp float;
in vec2 uv;out vec4 color;
precision highp sampler3D;
precision highp sampler2D;
uniform sampler3D storm;
uniform sampler2D scene,depthField;
uniform vec3 fwd,rt,up,cam;
uniform float clock,grade;
uniform vec2 pixel;
uniform float strength,shower,fogEdge;
uniform vec4 skyway;
// Reconstruct the scene ray up to the first opaque surface. Two banks of soft
// three-dimensional vapour can be crossed in any direction, including from below.
float vapour(vec3 p){
 vec3 q=vec3((p.xy+vec2(-.95,.34)*clock)*.00286,p.z*.0062);
 vec4 a=textureLod(storm,q,0.);
 float base=dot(a,vec4(.49,.30,.16,.05));
 vec4 b=textureLod(storm,q*1.83+.12*a.gbr+vec3(.02,.44,.17),.05);
 float detail=dot(b,vec4(.49,.26,.17,.08));
 float cloud=base*.68+detail*.32;
 float low=abs((p.z-114.)/22.-(a.g-.5)*.65);
 float high=abs((p.z-171.)/24.+(b.r-.5)*.64);
 float mask=1.-smoothstep(.24,1.,min(low,high));
 return smoothstep(.526,.712,cloud)*mask;
}
vec3 weather(vec3 rgb,float grain){
 vec2 q=2.*uv-1.;
 vec3 ray=fwd+rt*q.x+up*q.y;
 float depth=texture(depthField,uv).r;
 float farD=.047*690./max(.047,690.-depth*(690.-.047));
 float end=min(389.,farD*length(ray));
 vec3 dir=normalize(ray);
 float iz=abs(dir.z)<.0001?.0001:dir.z;
 float a=(84.-cam.z)/iz,b=(202.-cam.z)/iz;
 float start=max(.0,min(a,b));end=min(end,max(a,b));
 if(end<=start+.075)return rgb;
 float visible=1.;
 vec3 fog=vec3(0.);
 float samples=grade>.89?15.:grade>.71?11.:8.;
 float span=end-start,delta=span/samples;
 // Noise jitter keeps the two layers continuous at grazing angles.
 float seed=.5+(grain-.5)*.15;
 for(int i=0;i<15;i++){
  if(float(i)>=samples||visible<.064)break;
  float t=start+(float(i)+seed)*delta;
  vec3 p=cam+dir*t;
  float mist=vapour(p);
  if(mist<.001)continue;
  float scatter=1.;
  if(grade>.89){
   float small=textureLod(storm,p*.018+vec3(-clock*.009,.13,.29),0.).r;
   mist*=.56+.71*small;
   scatter+=.38*(mist-vapour(p+vec3(9.,-7.,16.)));
  }
  float tint=clamp(.55+.40*sin(.016*p.x+.006*p.y+.014*p.z)+.17*dir.x,0.,1.);
  float light=.38+.47*smoothstep(93.,132.,p.z)-.5*smoothstep(142.,152.,p.z)+.53*smoothstep(156.,201.,p.z);
  vec3 cold=mix(vec3(.25,.25,.57),vec3(.55,.79,.97),light);
  vec3 warm=mix(vec3(.44,.23,.51),vec3(.94,.57,.8),light);
  vec3 f=mix(cold,warm,tint);
  f*=scatter*(.99-.25*mist);
  float absorb=1.-exp(-mist*delta*.039*(1.-.53*smoothstep(180.,389.,t)));
  fog+=visible*f*absorb;
  visible*=1.-absorb;
 }
 return fog+rgb*visible;
}
vec3 glare(vec3 col){
 float m=max(col.r,max(col.g,col.b));
 vec3 neon=max(vec3(0.),col-.069);
 return neon*neon*smoothstep(.32,.94,m)*.58;
}
void main(){
 vec2 r=vec2(pixel.x,0.),s=vec2(0.,pixel.y);
 vec4 sample0=texture(scene,uv);
 vec3 centre=sample0.rgb;
 vec3 a=texture(scene,uv+r).rgb,b=texture(scene,uv-r).rgb,c=texture(scene,uv+s).rgb,d=texture(scene,uv-s).rgb;
 vec3 around=(a+b+c+d)*.25;
 vec3 width=abs(a-b)+abs(c-d);
 float edge=smoothstep(.22,.96,max(max(width.r,width.g),width.b));
 vec3 lit=mix(centre,around,edge*.29);
 if(grade>.88&&edge>.12){
  // Sample along an edge, not across a whole high-contrast window.
  vec3 l=vec3(.214,.715,.071);
  vec2 along=vec2(dot(d-c,l),dot(a-b,l));
  along/=max(.058,length(along));
  vec2 off=along*pixel*.74;
  vec3 blend=.5*(texture(scene,uv+off).rgb+texture(scene,uv-off).rgb);
  lit=mix(lit,blend,.38*edge);
 }
 lit+=clamp((centre-around)*.19,-.028,.028)*(1.-edge);
 vec3 hi=glare(textureLod(scene,uv,2.5).rgb)*.56+glare(textureLod(scene,uv,4.).rgb)*.7+glare(textureLod(scene,uv,5.5).rgb)*.83;
 hi+=glare(textureLod(scene,uv,1.5).rgb)*.18;
 float vignette=dot(uv-.5,uv-.5);
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.545);
 vec3 outp=(lit+hi*(.66-.23*lit))*(1.-vignette*.31);
 outp=max(vec3(0.),outp*1.055-.023);
 outp=max(outp,vec3(.0));
 float peak=max(outp.r,max(outp.g,outp.b));
 outp/=1.+.81*max(.0,peak-.96);
 float grey=dot(outp,vec3(.26,.63,.11));
 outp=mix(vec3(grey),outp,1.058);
 outp=clamp(outp*(1.02-.069*grey)+vec3(.004,.008,.02),0.,1.);
 if(skyway.x<.5){
  // Thin luminous layers do not write depth. Avoid treating them as
  // objects at infinity when integrating the clouds behind them.
  float coverage=(1.-sample0.a)*.916;
  outp=mix(weather(outp,grain),outp,coverage);
 }
 if(skyway.y>.0){
  float dust=textureLod(storm,vec3(uv*.67,clock*.22),0.).r;
  outp=mix(outp,vec3(.767,.817,.997)+(.25*dust-.13),smoothstep(.0,.976,skyway.y));
 }
 if(skyway.z>.0){
  float shade=skyway.z*(1.-smoothstep(.046,.43,vignette));
  outp*=mix(vec3(1.),vec3(.543,.635,.771),shade*(1.-smoothstep(.991,.9996,texture(depthField,uv).r)));
 }
 outp+=skyway.w*vec3(.14,.167,.225);
 if(shower>.01){
  float depth=texture(depthField,uv).r;
  float distant=smoothstep(.9977,.99986,depth);
  outp*=mix(vec3(1.),vec3(.69,.795,.935),shower*distant);
  for(int layer=0;layer<2;layer++){
   float j=float(layer);
   vec2 uvRain=vec2(uv.x-uv.y*.041+clock*.004*(j-.21),uv.y)*(vec2(195.,5.5)+j*vec2(126.,4.3));
   float k=fract(sin(floor(uvRain.x)*78.131+j)*28142.11);
   float y=fract(uvRain.y+clock*(1.85+3.1*k)+39.*k);
   float beam=1.-smoothstep(.0,.041+.061*j,abs(fract(uvRain.x)-.5));
   float drop=beam*smoothstep(.22,.91,k)*smoothstep(.71,1.,y)*.155;
   outp+=vec3(.51,.84,1.)*drop*shower;
  }
 }
 outp+=vec3(.11,.64,.77)*strength*pow(vignette*1.71,3.);
 if(fogEdge>.002)outp=mix(outp,vec3(.612,.627,.939),fogEdge*(.065+.64*vignette));
 color=vec4(outp+(grain-.5)*.009,1.);
}`;
