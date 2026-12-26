export const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 tex;
layout(location=3) in vec4 color;
layout(location=4) in vec4 base;
layout(location=5) in vec4 size;
layout(location=6) in vec4 variation;
uniform mat4 vp;
out highp vec3 P,N;
out highp vec2 uv;
flat out vec4 dye;
flat out vec4 seed;
void main(){
 mat2 yaw=mat2(base.w,size.w,-size.w,base.w);
 vec3 p=point*size.xyz;
 P=vec3(yaw*p.xy,p.z)+base.xyz;
 vec3 n=normal/size.xyz;N=normalize(vec3(yaw*n.xy,n.z));
 uv=tex;
 dye=vec4(color.rgb/255.,color.a);seed=variation;
 gl_Position=vp*vec4(P,1.);
}`;
export const fragment=`#version 300 es
precision highp float;
uniform sampler2D panes;
uniform highp samplerCube district;
uniform highp sampler2DShadow shade;
uniform vec3 sunD,sunX,sunY;
uniform float capture,grade;
uniform vec3 camera,pilot;
uniform vec4 iris,echo;
uniform float petalFlash;
uniform float mirror,clock;
in highp vec3 P,N;
in highp vec2 uv;
flat in vec4 dye;
flat in vec4 seed;
out vec4 color;
// Low-frequency skyline in the polished glass survives outside the local reflection probe.
vec3 horizonLight(vec3 R,vec3 p,float shift){
 float bearing=R.x*5.47+R.y*4.8+p.x*.006+p.y*.003+shift;
 float column=fract(bearing)-.5;
 float crown=.147+.19*sin(floor(bearing)*61.37+2.);
 float height=R.z+p.z*.0028;
 float town=(1.-smoothstep(crown-.019,crown+.019,height))*smoothstep(-.7,-.18,height);
 vec3 air=mix(vec3(.016,.056,.163),vec3(.172,.064,.226),.5+.5*R.x);
 vec3 street=mix(vec3(.021,.17,.33),vec3(.42,.117,.20),.5+.5*sin(17.2*floor(bearing)));
 return air*(.49+.51*R.z)+street*town*(.17+.64*exp(-34.*abs(abs(column)-.34))+.28*pow(.5+.5*cos(138.*height),6.));
}
void main(){
 if(mirror>.5&&P.z<.36)discard;
 vec3 sight=camera-P;
 float d=max(length(sight),.001);
 vec3 V=sight/d,n=normalize(N);
 if(dot(n,V)<0.)n=-n;
 vec3 R=reflect(-V,n);
 float rim=pow(max(0.,1.-dot(V,n)),3.);
 vec3 tint=dye.rgb*dye.rgb;
 int mode=int(dye.w+.2);
 float random=seed.x;
 // Glass ribbons match each family of fins. Seeded district colours vary by
 // tower, never by viewing angle or distance, including the reflection pass.
 vec3 seal=seed.z<.5?vec3(.008,.71,1.):seed.z<1.5?vec3(.59,.095,1.):
           seed.z<2.5?vec3(1.,.06,.49):seed.z<3.5?vec3(1.,.029,.009):
           seed.z<4.5?vec3(.01,.93,.8):max(tint,vec3(.034,.036,.041));
 if(seed.z<4.5&&abs(seed.z-3.)>.25){
  vec3 adjacent=seed.z<.5?vec3(.22,.26,1.):seed.z<2.5?vec3(.33,.067,1.):vec3(.055,.43,1.);
  seal=mix(seal,adjacent,smoothstep(.28,.93,seed.x)*.84);
  seal=mix(seal,vec3(1.,.504,.108),.89*smoothstep(.86,.968,seed.x));
 }
 float sheen=pow(max(0.,dot(R,normalize(vec3(-.37,.55,.85)))),24.);
 float key=max(0.,dot(n,normalize(vec3(-.45,.68,.84))));
 float height=smoothstep(.3,39.,P.z);
 vec3 rel=P+n*.074-vec3(0.,0.,25.);
 vec3 suv=vec3(dot(rel,sunX)/152.,dot(rel,sunY)/152.,-dot(rel,sunD)/260.)*.5+.5;
 float exposed=1.;
 if(mirror<.5&&all(greaterThan(suv,vec3(.005)))&&all(lessThan(suv,vec3(.995))))
 {
  vec3 st=suv-vec3(0.,0.,.00049);
  exposed=texture(shade,st);
  if(grade>.89&&d<74.){
   vec2 pc=vec2(.00043,.00019);
   exposed=.2*(exposed+texture(shade,st+vec3(pc,0.))+texture(shade,st-vec3(pc,0.))+texture(shade,st+vec3(-pc.y,pc.x,0.))+texture(shade,st+vec3(pc.y,-pc.x,0.)));
  }
 }
 float light=.094+.13*height+.364*key*(.32+.68*exposed);
 float highlight=pow(max(0.,sin(9.4*R.x+3.4*R.y+.056*P.z)),9.);
 vec3 ambient=mix(vec3(.032,.068,.19),vec3(.53,.26,.56),clamp(.5+.5*R.y,0.,1.));
 vec3 lit=tint*light*vec3(.85,.94,1.21);
 vec3 env=vec3(0.);
 if((mode<3||mode==7)&&d<132.&&mirror<.5)env=horizonLight(R,P,seed.x)*.76;
 if(capture>.5&&(mode<3||mode==7||mode==8)){
  vec3 probe=textureLod(district,vec3(R.x,-R.y,R.z),mode==0?2.32:.72).rgb;
  env=env*.26+probe*probe*vec3(.956,1.08,1.3);
 }
 float alpha=1.;
 if(mode==7){
  float grain=.5+.5*sin(R.x*14.+R.z*8.+P.z*.106);
  lit=tint*(.074+.071*grain)+env*1.24+.18*rim+sheen*.23;
  lit+=.19*vec3(.4,.64,.86)*pow(grain,12.);
  alpha=.177+.56*rim+.073*grain+.12*smoothstep(5.,26.,d);
 }else if(mode==8){
  vec2 p=vec2(P.x*.77+P.y*.34,P.y*.89-P.x*.44);
  float a=sin(p.x*7.+clock*1.7+sin(p.y*6.3-clock*1.33))*.55+sin(3.87*p.y+clock*.83+sin(p.x*4.1))*.45;
  lit=mix(vec3(.009,.28,.48),vec3(.04,1.03,1.09),.46+.43*a)+env*.48+smoothstep(.63,.92,a)*.76;
 }else if(mode==12){
  // Longitudinal coordinates carry the reflections continuously around bends.
  float x=abs(uv.x),s=uv.y,pitch=sign(uv.x);
  float aa=clamp(fwidth(x)*.5,.007,.177);
  float dash=step(.42,fract((s+.16*pitch)/4.2));
  float lane=1.-smoothstep(.013,.046+aa,abs(x-1.92));
  float centre=1.-smoothstep(.012,.024+aa,abs(x-.115));
  float marker=1.-smoothstep(.014,.042+aa,abs(x-.36));
  float bank=pow(max(0.,x*.425),4.);
  float resin=pow(.5+.5*sin(dot(R,vec3(7.,.92,4.8))+.21*s),5.);
  float speed=fract((s+pitch*clock*18.4)/37.3);
  float pulse=smoothstep(.48,.98,speed)*(1.-smoothstep(.986,1.,speed));
  vec3 panel=mix(vec3(.001,.009,.031),tint,.057+.041*resin+.09*bank);
  vec3 warm=vec3(1.,.218,.079);
  vec3 line=pitch>0.?tint:mix(tint,vec3(.95,.83,1.),.38);
  float joint=1.-smoothstep(.0,.009+fwidth(s)*.029,abs(fract(s/3.2)-.5));
  lit=(panel+(.07+.25*rim)*resin*vec3(.18,.48,.74))*(1.-.64*joint);
  if(capture>.5){vec3 reflected=textureLod(district,vec3(R.x,-R.y,R.z),2.2).rgb;lit+=reflected*reflected*(.114+.43*rim);}
  lit+=line*(lane*1.38+centre*.98+marker*dash*.34+bank*(.38+.45*resin));
  float striation=1.-smoothstep(.012,.036+aa,abs(x-1.13));
  float wash=1.-smoothstep(.024,.27+aa,abs(x-1.13));
  lit+=(pitch>0.?warm:vec3(.027,.77,1.))*(striation*2.2+wash*.41)*pulse;
  lit+=tint*(.38*exp(-abs(x-1.92)*5.)+.058);
 }else if(mode==13){
  float trail=.5+.5*cos(uv.y*.28-clock*2.1+P.z*.51);
  float filigree=step(.078,fract(uv.y/2.4));
  lit=(tint*(1.1+1.7*trail)+vec3(.078,.102,.127))*(.39+filigree*.686)+tint*.12;
 }else if(mode==9||mode==10||mode==11){
  vec3 hue=mix(tint,vec3(.108,1.,.69),seed.w);
  if(seed.z>7.5&&seed.z<8.5)hue=mix(tint,vec3(1.32,.18,.01),seed.w);
  float power=.75+.25*sin(clock*(seed.w*2.+1.6)+P.z*.48+P.x+P.y);
  lit=hue*(.94+1.64*power)*seed.y;
  if(mode==10){
   float stripe=step(.48,fract(uv.y*13.));
   float grid=step(.11,fract(uv.x*8.21))*(1.-step(.93,fract(uv.x*8.21)));
   float bar=.5+.3*sin(floor(uv.x*8.21)*7.9+clock*2.21);
   lit*=.084+grid*stripe*step(fract(uv.y*1.97),bar)*1.79;
   lit+=hue*.638*smoothstep(.936,.988,fract(uv.y*2.51-clock*.18));
  }
  if(mode==11)lit*=.65+1.24*pow(.5+.5*cos(P.z*54.-clock*6.21),3.);
 }else if((mode==1||mode==2)&&(d>(grade>.89?158.:89.)||mirror>.5)){
  // Resolve a single filtered window bay for a small projected area or a reflection capture.
  vec2 tile=uv/vec2(.907,2.21);
  vec4 block=texture(panes,(tile+floor(seed.x*vec2(18.,23.)))/vec2(16.,8.));
  vec3 office=mix(.36*tint+vec3(.021,.091,.22),vec3(.82,.35,.09),smoothstep(.29,.79,block.g));
  lit=vec3(.002,.009,.026)+.052*tint+block.a*block.r*office*seed.y*1.86;
  lit+=.036*rim*tint;
 }else if(mode==1||mode==2){
  bool lobby=mode==2;
  vec2 tx=uv/vec2(lobby?1.39:.907,lobby?3.62:2.21);
  // Two panes of glass in front of each lit room, with a shallow parallax offset.
  vec2 cell=fract(tx);
  float px=min(.29,fwidth(tx.x)*.55+.004);
  float py=min(.29,fwidth(tx.y)*.55+.005);
  float glazing=smoothstep(.027-px,.028+px,min(cell.x,1.-cell.x))*smoothstep(.063-py,.064+py,min(cell.y,1.-cell.y));
  vec2 depth=vec2(.152,.086)*vec2(dot(V,vec3(-n.y,n.x,0.)),V.z);
  float floorId=floor(tx.y);
  float occupied=fract(sin(dot(vec2(floor(tx.x*.5),floorId),vec2(13.75,46.43))+seed.x*77.)*271.19);
  float occupancy=mix(.24,1.26,smoothstep(.23,.72,occupied));
  float bandLight=.38+.62*smoothstep(-.91,.32,sin(2.412*floorId+seed.x*485.));
  vec2 bu=tx/vec2(16.,8.),dx=dFdx(bu),dy=dFdy(bu);
  tx+=depth*(.42+.58*glazing);
  vec2 delta=floor(vec2(16.,8.)*fract(random*vec2(3.23,19.95)));
  // Explicit gradients stop the interior from blurring where two neighbours have different depths.
  vec2 address=(floor(tx-depth*(.42+.58*glazing))+delta+vec2(floor(16.*fract(3.78*random+.357*floorId)),0.));
  vec2 room=clamp(cell-depth,vec2(.028,.105),vec2(.972,.914));
  vec4 sample0=textureGrad(panes,(address+room)/vec2(16.,8.),dx*.88,dy*.88);
  float indent=smoothstep(.023,.16+px,min(cell.x,1.-cell.x))*smoothstep(.061,.245+py,min(cell.y,1.-cell.y));
  vec3 reflected=ambient*(.085+.137*rim)+mix(vec3(.011,.021,.047),tint,.37)*(.097+.084*sin(4.3*R.x+2.5*R.z));
  reflected+=vec3(.051,.093,.143)*highlight+.24*sheen;
  vec3 warm=mix(vec3(.17,.33,.53)+tint*.79,mix(vec3(1.,.38,.075),vec3(1.,.68,.32),occupied),smoothstep(.23,.8,sample0.g));
  vec3 glass=reflected*(.34+sample0.b*.53)+tint*(.011+.094*sample0.b);
  float level=sample0.r*(.57+.63*random)*seed.y;
  if(!lobby){
   float clerestory=1.-smoothstep(.002,.029+py*.75,abs(cell.y-.763));
   float cove=1.-smoothstep(.002,.012+py,abs(cell.y-.22));
   float glow=.38+.62*sin((floor(tx.x)*.45+floor(tx.y)*12.)*3.18+random*74.);
   level*=(.82+.16*glow)*occupancy*bandLight;
   level+=.09*occupied*smoothstep(.46,.7,occupied);
   level+=(.94*clerestory+.46*cove)*(.059+sample0.r)*(.79+.52*glow);
  }
  if(lobby){warm=vec3(1.,.51,.16);level=sample0.r+.117*sample0.b;}
  glass*=.54;
  glass+=warm*level*(.72+1.18*indent);
  glass+=vec3(.33,.23,.127)*(.23+level)*(1.-smoothstep(.012,.034+px*.7,abs(cell.x-.08)))*indent;
  glass*=mix(.72,1.,exposed);
  glass+=env*(.54+.86*rim+.14*sample0.b)*(.89-.42*level);
  float lintel=(1.-smoothstep(.005,.027+py*.76,abs(cell.y-.858)));
  glass+=warm*lintel*.37*level;
  vec3 mullion=vec3(.004,.008,.021)+sample0.b*vec3(.018,.037,.053)+.24*env*rim;
  float stripe=abs(fract((tx.y-depth.y)*.25+floor(random*4.)*.25)-.5);
  float edgeLine=1.-smoothstep(.009,max(.017,py*.5),stripe);
  glass+=tint*(.21+.38*random)*edgeLine;
  if(!lobby){
   vec3 tracer=mix(tint,vec3(.9,.48,.18),.21*step(.67,random));
   float spandrel=1.-smoothstep(.006,max(.014,py*.77),abs(cell.y-.109));
   glass+=tracer*(.11+.47*random)*spandrel;
   glass+=vec3(.021,.037,.082)*rim;
  }
  float edge=1.-smoothstep(.0,.018+px,abs(cell.x-.973));
  float frame=1.-smoothstep(.0,.024+py,abs(cell.y-.057));
  lit=mix(mullion,glass,(.27+.73*sample0.a)*glazing)+.081*tint*edgeLine;
  lit+=vec3(.25,.32,.43)*(.19+.38*rim)*max(edge,frame)*(1.-smoothstep(32.,130.,d));
 }else if(mode==3||mode==4){
  float energy=mode==4?2.48:1.73;
  lit=(tint+.021)*energy*seed.y+vec3(.094,.104,.131)*rim;
 }else if(mode==5){
  float fleck=fract(sin(dot(floor(P*21.),vec3(14.2,31.9,5.4)))*87.415);
  float crown=.5+.5*sin(P.x*6.3+P.z*7.2)*sin(P.y*5.8);
  float leaves=mix(.55,1.08,crown)+(.53*fleck-.23)*(1.-smoothstep(9.,47.,d));
  lit=tint*(.31+.71*key+.67*rim+.45*max(0.,n.z))*(.82+.41*exposed)*leaves+vec3(.007,.009,.021);
  lit+=tint*max(0.,-n.z)*.39+vec3(.032,.015,.019)*rim;
  lit+=vec3(.51,.19,.023)*pow(max(0.,dot(V,sunD)),8.)*.63*leaves;
 }else{
  float edge=mix(.13,.35,step(.28,tint.r))*(.38+height*.65);
  vec3 response=vec3(.16,.39,.63)*(highlight+.55*rim)+ambient*rim+.45*sheen;
  lit+=response*(mode==6?.1:edge+.21)*(.25+.89*dye.r);
  if(mode==0){
   // Anisotropic grain on pale metal, darker satin sheen on enamel.
   float brush=sin(uv.y*208.+1.82*sin(uv.x*6.))*max(0.,1.-fwidth(uv.y)*38.);
   float polish=.39+.61*smoothstep(.21,.85,dye.r);
   float band=pow(.5+.5*sin(dot(R,vec3(12.,7.3,4.88))+P.z*.018),12.);
   lit+=env*(.37+.64*rim)*polish;
   lit+=polish*(.154+.062*brush)*band*vec3(.68,.89,1.18);
   lit+=vec3(.12,.064,.011)*polish*pow(.5+.5*R.x,8.);
   lit*=.95+.039*brush;
   vec2 panel=abs(fract(uv*vec2(.67,.304))-.5);
   vec2 grid=smoothstep(vec2(.003),max(vec2(.011),fwidth(uv)*.71),panel);
   lit*=.76+.24*grid.x*grid.y;
   lit+=tint*vec3(.09,.083,.14)*smoothstep(.75,1.,abs(n.z))*rim;
  }
  if(mode==6){
   vec2 line=abs(fract(uv*.63)-.5);
   vec2 g=smoothstep(vec2(0.),max(fwidth(uv)*.67,vec2(.014)),line);
   float speck=.5+.5*sin(45.7*P.x+11.*sin(17.4*P.y))*cos(38.45*P.y+2.*sin(12.6*P.x));
   lit*=(.61+.39*g.x*g.y)*(.91+.14*speck*(1.-smoothstep(4.,22.,d)));
   lit+=rim*vec3(.011,.036,.086);
  }
 }
 if((mode==1||mode==2)&&seed.z<5.&&d<(grade>.88?173.:88.)&&mirror<.5){
  // Different heights of recessed office bays, the glass returns light from
  // roof gardens and a line of lamps where facade and canopy join.
  float tx=uv.x*(mode==1?1.1025:.71942);
  float floorUV=uv.y*(mode==1?.45249:.27624);
  vec2 aa=clamp(fwidth(vec2(tx,floorUV)),vec2(.007),vec2(.69));
  float story=floor(floorUV);
  float level=fract(floorUV);
  float occ=fract(sin(floor(tx*.34)*45.3+story*3.7+random*18.452)*463.13);
  float blinds=1.-smoothstep(.013,.044+.48*aa.y,abs(level-.817));
  float pattern=step(.49,occ)*(1.-.76*smoothstep(.16,.75,aa.y));
  float bracket=abs(fract(floorUV*.2+floor(4.*random)*.2)-.5);
  float rimLight=1.-smoothstep(.002,.009+aa.y*.073,bracket);
  float rafters=1.-smoothstep(.014,.038+.17*aa.x,abs(fract(tx*.211)-.5));
  vec3 lamp=mix(seal,vec3(1.,.59,.215),smoothstep(.52,.67,occ));
  lit=lit*vec3(.814,.838,.917)+seal*(.012+.045*rim+.014*key);
  lit+=lamp*pattern*(.062+.13*max(0.,V.z)+blinds*.79)*(1.-.72*rafters);
  lit+=mix(seal,vec3(.85,.65,.47),.19)*rimLight*(.34+.47*occ);
  lit+=vec3(.031,.052,.082)*rafters*(.28+key);
  if(d<129.&&mirror<.5){
   // Sheared bands of reflected sky and the adjacent sweeps of neon.
   float arc=abs(fract(dot(R,vec3(1.92,-.76,.54))+.006*P.z+.125*seed.x)-.5);
   float ice=1.-smoothstep(.0,.065,arc);
   float gloss=pow(.5+.5*R.z,4.)*.17+rim*.77;
   lit+=ice*(vec3(.085,.176,.27)+seal*.13)*(.34+.66*gloss);
   lit+=env*(.15+.48*gloss);
  }
 }
 if(mode==0&&seed.z<5.&&d<96.&&mirror<.5){
  float glass=pow(.5+.5*sin(dot(R,vec3(6.,-2.18,7.01))+.08*P.z),17.);
  float seam=abs(fract(uv.y*.248+seed.x)-.5);
  float stepGlow=smoothstep(.93,1.,dye.r)+.42*smoothstep(.39,.92,dye.r);
  vec3 joint=mix(seal,vec3(.78,.94,1.),.52);
  lit+=stepGlow*(joint*(.078*rim+.2*glass+.044)+.046*rim);
  lit*=.62+.38*smoothstep(.001,.006+.65*fwidth(uv.y)*.23,seam);
 }
 if((mode==3||mode==4)&&seed.z>=0.&&seed.z<5.){
  // Cool, gold, crimson and violet luminous trims, with a porcelain core.
  float whiteOrGold=smoothstep(.57,.82,tint.g)*smoothstep(.61,.91,tint.r);
  vec3 band=mix(mix(tint,seal,.66),tint,whiteOrGold);
  float chase=pow(.5+.5*cos(P.z*.61+P.x*.23-P.y*.11-clock*1.71+random*45.),12.);
  lit=band*(2.68+chase*1.61)*seed.y+vec3(.065,.081,.103)*(.8+rim+chase*1.63);
 }
 if(seed.z>=5.&&mode!=7&&mode<9){
  float line=abs(fract((P.z-.209)*.2272727)-.5);
  vec3 fixture=seed.z<5.5?vec3(.93,.57,.34):seed.z<6.5?vec3(.71,.18,1.1):seed.z<7.5?vec3(.19,.84,1.):seed.z<8.5?vec3(1.,.19,.048):vec3(1.,.21,.69);
  fixture=mix(fixture,vec3(.13,.85,.7),seed.w*.73);
  float pool=.02+.18*pow(.5+.5*cos(P.x*1.43+P.y*.13),2.)*pow(.5+.5*sin(P.y*1.47),2.);
  lit+=fixture*(.022+pool)*(.36+.92*line+tint.r)*seed.y;
  lit+=tint*.075*(.62+.38*n.z);
  if(mode==6){
   float contact=.5+.5*smoothstep(.0,.46,abs(fract(P.x*.33)-.5));
   lit*=vec3(.64,.65,.731)*contact;
   lit+=fixture*pow(.5+.5*sin(P.y*.79+P.x*.491),6.)*.045;
   if(capture>.5)lit+=pow(textureLod(district,vec3(R.x,-R.y,R.z),3.91).rgb,vec3(2.))*.092*(.3+.7*rim);
  }
  if(mode==0&&dye.r<.576)lit*=.863;
  if(mode==0&&dye.r>.694)lit+=vec3(.094,.079,.071)*rim;
  if(mode==0||mode==6)lit*=.79+.21*smoothstep(0.,.39,min(fract((P.z-.21)/4.4),1.-fract((P.z-.21)/4.4))*5.17);
 }
 vec3 lamp=iris.xyz-P;
 lit+=mix(vec3(.025,.41,.71),vec3(.71,.042,.475),petalFlash)*iris.w/(.14+dot(lamp,lamp)*2.5);
 if(echo.w>.002){
  vec3 q=echo.xyz-P;float r2=dot(q,q);
  float k=1.-smoothstep(.08,.39,abs(fract(sqrt(r2)*.39+echo.w*1.5)-.5));
  lit+=mix(mix(vec3(.019,.84,1.91),vec3(1.78,.385,.029),k),mix(vec3(1.9,.027,.49),vec3(.47,.032,1.89),k),petalFlash)*echo.w*2.25/(1.+r2*.15);
 }
 vec3 shade=P-pilot;
 if(n.z>.72&&abs(shade.z)<.55)lit*=1.-.65*exp(-dot(shade.xy,shade.xy)*3.62);
 vec3 rgb=pow(max(lit,vec3(0.))/(1.+max(lit,vec3(0.))*.54),vec3(.495));
 float f=mix(d,length(sight.xy)+abs(sight.z)*.38,smoothstep(68.,170.,camera.z));
 float fog=smoothstep(13.,383.,f)*.66+smoothstep(163.,435.,f)*.34;
 float basin=clamp(1.-.011*P.z,0.,1.);
 vec3 haze=mix(vec3(.045,.142,.311),vec3(.253,.088,.331),.54+.36*sin(P.y*.012+P.x*.017));
 haze=mix(haze,vec3(.051,.197,.363),.69*basin*basin);
 rgb=mix(rgb,haze,clamp(fog+.108*smoothstep(40.,146.,f)*basin,0.,.99));
 if(mode==3||mode==4||mode==13)rgb+=.36*tint*smoothstep(39.,128.,f)*(1.-smoothstep(264.,417.,f));
 float farFade=smoothstep(317.,451.,length(sight.xy));
 rgb=mix(rgb,vec3(.094,.101,.209),farFade*.7);
 if(mode==1||mode==2){
  float skyWindow=fract(sin(dot(floor(uv*vec2(.77,.56)),vec2(27.64,12.16))+seed.x*43.26)*653.83);
  rgb+=smoothstep(154.,302.,f)*mix(seal,vec3(.91,.59,.28),.55)*smoothstep(.71,1.,skyWindow)*.45;
 }
 color=vec4(rgb,alpha);
}`;

export const cast=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=4) in vec4 base;
layout(location=5) in vec4 size;
uniform vec3 sunD,sunX,sunY;
void main(){
 vec3 v=point*size.xyz;
 v.xy=mat2(base.w,size.w,-size.w,base.w)*v.xy;
 vec3 p=base.xyz+v-vec3(0.,0.,25.);
 gl_Position=vec4(dot(p,sunX)/152.,dot(p,sunY)/152.,-dot(p,sunD)/260.,1.);
}`;
