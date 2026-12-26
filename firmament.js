// The orbital dome evaluates distant nebulae, weather banks and travelling
// curtains from world rays. The Moon and Earth are intersected separately.
import {sat,dot,add,cross,norm,mix} from './numbers.js?build=150';
import {sub,spot} from './fins.js?build=150';
import {anchor,earth,earthRadius} from './course.js?build=150';
import {ramp} from './cinema.js?build=150';
import {atlas} from './relief.js?build=150';
import {skyVS} from './sky.js?build=150';
const {sqrt,hypot,min,max}=Math;
const common=`precision highp float;
precision highp sampler3D;
uniform sampler3D storm;
uniform vec3 origin,fwd,rt,up;
uniform float low,clock;
const float tau=6.2831853;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec3 p){
 p=fract(p*vec3(.1031,.1030,.0973));
 p+=dot(p,p.yxz+33.33);
 return fract((p.x+p.y)*p.z);
}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float noise4(vec3 p){return dot(textureLod(storm,p,0.),vec4(.52,.268,.139,.073));}
vec3 soft(vec3 c){return c/(1.+max(0.,max(c.r,max(c.g,c.b))-.98)*.84);}
out vec4 color;
`;
const dome=`#version 300 es
`+common+`
in vec2 uv;
uniform vec4 front;
uniform vec4 ocean;
uniform vec3 starLight;
uniform float habitat;
uniform float aperture,estuary;
uniform sampler2D starMap;
vec2 polar(vec3 d){return vec2(.5+atan(d.y,d.x)/tau,.5-asin(clamp(d.z,-1.,1.))*(2./tau));}
float star(vec3 d,float f,float rarity,float size){
 vec3 v=d*f,key=floor(v);
 float j=hash(key);
 if(j<rarity)return 0.;
 vec3 e=fract(v)-.5;
 float x=length(e);
 return (1.-smoothstep(.006,size*1.25,x))*pow((j-rarity)/(1.-rarity),2.)*1.27;
}
vec3 night(vec3 d){
 // Two interleaved dust lanes around a rotating galactic plane.
 vec3 axis=normalize(vec3(.46,.156,.818));
 float latitude=dot(d,axis)+.014;
 vec4 n=textureLod(storm,d*.65+.38,0.);
 vec4 w=textureLod(storm,d*.96+n.rga*.081,0.);
 vec4 wisps=textureLod(storm,d*3.2+w.grb*.052,0.);
 float filament=dot(wisps,vec4(.46,.31,.16,.07));
 float lane=latitude+.22*(n.r-.5)+.12*(w.g-.5)+.024*(filament-.5);
 float zone=exp(-abs(lane)*6.73);
 float light=sat((dot(n,vec4(.61,.25,.12,.04))*.53+dot(w,vec4(.54,.22,.16,.08))*.47-.27)*2.);
 float dim=pow(.3+filament,2.12);
 vec3 c=mix(vec3(.003,.011,.048),vec3(.046,.017,.11),.34+n.r*.38);
 vec3 ink=mix(vec3(.15,.17,.76),vec3(.045,.64,.96),smoothstep(.32,.66,w.r));
 ink=mix(ink,vec3(.88,.16,.54),smoothstep(.46,.89,n.g*.77+.23*w.g));
 float knots=pow(sat(light*dim),2.1);
 c+=ink*(.114+.9*zone)*knots;
 float strand=exp(-abs(lane+.04-.09*w.r)*22.)*pow(light,1.8)*dim;
 c+=strand*vec3(.84,.611,.414)*(.56+.44*wisps.a);
 c*=1.-.59*exp(-abs(lane-.033*w.g)*61.)*smoothstep(.25,.72,filament);
 float dust=pow(max(.0,wisps.g),13.);
 c+=zone*light*(.046+1.3*dust)*vec3(.33,.46,.73);
 float points=star(d,172.,.71,.269)*.85+star(d,95.,.832,.162)+star(d,55.,.961,.129);
 vec3 field=textureLod(starMap,polar(d),.0).rgb;
 float glimmer=.91+.09*cos(clock*2.3+63.*n.b+14.*w.r);
 float gems=smoothstep(.39,.913,max(field.r,max(field.g,field.b)));
 c*=.66;
 c+=field*(.847+.24*gems*glimmer);
 c+=points*.57*mix(vec3(.53,.76,1.),vec3(1.,.824,.65),n.r);
 float s=max(dot(d,normalize(starLight)),0.);
 if(estuary>.5){
  float mist=exp(-abs(d.z+.014)*11.);
  float veil=exp(-abs(d.z-.023+.015*wisps.b)*22.)*(.41+.95*w.g);
  vec3 rose=vec3(.733,.178,.312),peach=vec3(1.,.492,.127);
  c=mix(c,c*vec3(1.24,.924,.884),smoothstep(-.41,.232,d.y));
  c+=rose*(.28*mist+.16*veil)+peach*(.28*mist+.3*veil)*pow(s,3.);
  c+=mix(rose,peach,.72+wisps.b*.25)*(.254*pow(s,7.)+.57*pow(s,118.));
  c+=vec3(.75,.578,.147)*pow(s,56.)*.38;
  float candle=pow(s,255.)*(.63+.26*veil);
  c+=vec3(.979,.807,.532)*candle;
  float column=exp(-abs(d.y+.0976)*76.)*pow(s,65.);
  c+=vec3(1.,.674,.414)*column*.241;
  float disc=smoothstep(.999675,.999727,s);
  c+=vec3(1.,.839,.515)*(.95*pow(s,644.)+3.7*disc);
  c+=vec3(1.,.75,.47)*(.157+.55*pow(s,228.))*exp(-158.*abs(d.z-.076))*pow(s,9.);
  c=mix(c,vec3(1.16,1.128,.987),disc*.986);
  // Translucent dust lanes cross the upper sky. The inner gaps, sun
  // and the brightest stars remain visible through the whole drift.
  if(d.z>.109){
   vec2 adv=(d.xy/(d.z+.12))*.118+origin.xy*.000183+vec2(clock*.0093,-clock*.0144);
   vec4 plume=textureLod(storm,vec3(adv*1.094,clock*.0064+.63),1.21);
   vec2 sway=adv*2.47+.213*(plume.gb-.5);
   vec4 ribbon=textureLod(storm,vec3(sway,1.42+.011*clock),.51);
   vec4 thread=textureLod(storm,vec3(sway*3.62+.29*ribbon.ag,.174-.019*clock),.43);
   float rib=.54*plume.r+.31*ribbon.g+.15*thread.b;
   float holes=smoothstep(.455,.684,rib)*smoothstep(.122,.296,d.z);
   float folds=exp(-abs(ribbon.r*.64+.24*plume.a+.12*thread.g-.507)*32.);
   float filaments=exp(-abs(thread.b*.64+.36*ribbon.b-.47)*49.);
   vec3 cloudHue=mix(vec3(.112,.946,1.),vec3(.61,.204,.948),smoothstep(.27,.71,plume.g));
   cloudHue=mix(cloudHue,vec3(.984,.249,.571),.78*smoothstep(.424,.79,ribbon.a));
   cloudHue=mix(cloudHue,vec3(1.,.721,.324),.84*folds*smoothstep(.56,.75,plume.r));
   float density=holes*(.19+.25*ribbon.r+.31*folds+.17*filaments);
   c=c*(1.-.148*density*(1.-gems))+cloudHue*density*(.49+.63*thread.r);
  }

  return c;
 }
 c+=vec3(1.,.76,.41)*(.079*pow(s,14.)+.32*pow(s,174.)+.79*pow(s,1808.)+1.8*smoothstep(.99981,.99991,s));
 return c;
}
float layer(vec3 p){
 vec3 q=p*.0063;
 vec4 n=textureLod(storm,q+vec3(.0029*clock,.04,0.),0.);
 vec4 detail=textureLod(storm,q*2.74+n.grb*.062,0.);
 return dot(n,vec4(.48,.27,.117,.045))+.088*detail.g;
}
vec3 billows(vec3 c,vec3 d){
 float z=ocean.x,shadow=ocean.y,flash=ocean.z;
 float stormy=front.y;
 float vz=abs(d.z)<.001?.001:d.z;
 float a=(z-59.-origin.z)/vz,b=(z+59.-origin.z)/vz;
 float t1=max(.1,min(a,b)),t2=min(665.,max(a,b));
 if(t1>=t2)return c;
 float steps=mix(19.,10.,low);
 float stride=(t2-t1)/steps,trans=1.;
 float offset=.46+.25*hash(vec3(gl_FragCoord.xy,7.));
 vec3 glow=vec3(0.);
 for(int i=0;i<19;i++){
  if(float(i)>=steps||trans<.04)break;
  float t=t1+stride*(offset+float(i));
  vec3 pt=origin+t*d;
  float h=(pt.z-z)/59.,x=layer(pt);
  float boundary=smoothstep(-.92,-.52,h)*(1.-smoothstep(.57,.977,h));
  float alpha=smoothstep(.42,.66,x-.25*h)*boundary;
  if(alpha<.012)continue;
  float exposure=.24*h+.48+(.55-x)*1.32;
  if(low<.5)exposure+=.92*(x-layer(pt+vec3(7.,-13.,15.)));
  exposure=sat(exposure);
  vec3 midnight=mix(vec3(.117,.09,.276),vec3(.42,.407,.62),exposure);
  vec3 fluff=mix(vec3(.38,.36,.725),vec3(.983,.791,.741),exposure);
  vec3 ice=mix(vec3(.25,.34,.617),vec3(.756,.892,.998),exposure);
  vec3 shade=mix(mix(ice,fluff,.5+.43*sin(pt.x*.011+pt.y*.004)),midnight,stormy);
  shade+=flash*vec3(.64,.71,1.)*pow(sat(x+.36),2.);
  vec2 shadowCoord=(pt.xy-vec2(-53.,381.))/vec2(91.,30.);
  shade*=1.-.54*shadow*exp(-dot(shadowCoord,shadowCoord));
  float am=1.-exp(-alpha*min(24.,stride)*.081*(1.-smoothstep(385.,690.,t)));
  glow+=shade*trans*am;trans*=1.-am;
 }
 return glow+c*trans;
}
vec3 aurora(vec3 d,float strength){
 if(strength<.002)return vec3(0.);
 vec3 glow=vec3(0.);
 for(int k=0;k<3;k++){
  float r=float(k),s=(r-1.)*70.-68.,w=clock*.71+r*.29;
  float t=85.+r*68.;
  vec3 p=origin+d*t;
  float x=p.x*.049+p.y*.009+r*2.+.26*w;
  float height=sin(x*1.84+w*.34)*.133+sin(x*.76)*.19+.14*sin(1.2*x+w);
  float dist=(p.z-origin.z)/t-height-.21;
  float band=smoothstep(-.025,.018,dist)*exp(-max(0.,dist)*3.51);
  vec3 shade=mix(vec3(.07,1.,.718),vec3(.512,.25,1.),smoothstep(.0,.57,dist));
  shade=mix(shade,vec3(.66,.146,.671),r*.15);
  float filament=textureLod(storm,vec3(x*.41+.26*height,r*.67,w*.028),0.).g;
  glow+=shade*band*(.21+filament*.46+.49*pow(filament,3.))*.93;
 }
 return glow*strength;
}
void main(){
 vec2 q=uv*2.-1.;
 vec3 d=normalize(fwd+rt*q.x+up*q.y);
 float sky=front.x,stormy=front.y,first=front.z,mystic=front.w;
 vec3 blue=mix(vec3(.57,.687,.846),vec3(.093,.187,.456),smoothstep(-.16,.71,d.z));
 float glint=pow(sat(dot(d,normalize(vec3(.376,.836,.27)))),12.);
 blue+=vec3(1.,.539,.204)*(.233*glint+.13*exp(-abs(d.z)*7.));
 blue=mix(blue,mix(vec3(.27,.113,.421),vec3(.049,.022,.186),smoothstep(.0,.72,d.z)),mystic*.83);
 blue=mix(blue,vec3(.09,.063,.216)+ocean.z*vec3(.46,.56,.83),stormy);
 vec3 c=blue;
 if(sky>.001||mystic>.01)c=mix(c,night(d),max(sky,mystic*.36));
 if(first>.001)c=mix(c,billows(c,d),first);
 c+=aurora(d,ocean.w);
 // Local atmospheres use the same direction and sun vector as the ground.
 if(habitat>1.5){
  float h=smoothstep(-.14,.58,d.z);
  float beam=max(.0,dot(d,normalize(starLight)));
  vec3 pt=vec3(d.xy*(1.33/(.26+abs(d.z)))+vec2(.007*clock,.0),d.z*.82);
  vec3 flow=textureLod(storm,pt*.38,0.).rgb;
  float veil=noise4(pt+flow*.29);
  if(habitat==2.){
   vec3 warm=mix(vec3(1.,.552,.342),vec3(.423,.099,.16),h);
   warm+=vec3(.972,.764,.343)*(.81*pow(beam,32.)+.38*pow(beam,165.)+.683*smoothstep(.995,.997,beam));
   warm=mix(warm,vec3(.993,.636,.395),.42*smoothstep(.39,.76,veil)*h);
   c=mix(warm,c,.082*h);
  }
  if(habitat==3.){
   c=mix(vec3(.976,.54,.329),vec3(.132,.044,.178),h);
   c+=vec3(1.,.777,.357)*(.63*pow(beam,31.)+.8*smoothstep(.992,.997,beam));
   c+=vec3(.614,.441,.642)*(.096+.47*veil)*h;
  }
  if(habitat==5.){
   c=mix(vec3(.196,.392,.768),c,smoothstep(-.183,.462,d.z)*.96);
   c+=aurora(d,.49)+vec3(.217,.636,.871)*pow(beam,48.);
   c+=vec3(.54,.793,.99)*pow(beam,162.);
   c+=vec3(.084,.19,.438)*flow.g*(1.-h);
  }
  if(habitat==6.){
   c=c*vec3(1.12,.67,1.63)+vec3(.201,.082,.359)*exp(-abs(d.z)*5.);
   c+=.73*aurora(d,.63);
  }
  if(habitat==7.){
   float smoke=smoothstep(.36,.722,veil)*exp(-1.9*abs(d.z+.14));
   c=c*vec3(1.19,.236,.185)+vec3(.371,.008,.027)*smoke;
   c+=vec3(.221,.03,.025)*pow(beam,33.1);
  }
  if(habitat==8.){
   c=c*vec3(.943,.86,1.26)+vec3(.14,.031,.189)*smoothstep(.379,.74,veil);
   c+=.71*aurora(d,.66);
  }
  // Upper-air campaign palettes share the seeded storm field with the cloud sea.
  if(habitat==10.){
   float shelf=smoothstep(.27,.84,veil+.16*flow.r)*smoothstep(.03,.34,d.z);
   vec3 dawn=mix(vec3(.94,.34,.56),vec3(.13,.57,1.),.34+flow.g*.52);
   c=mix(c,dawn,shelf*.62);
   c+=vec3(.654,.361,.102)*pow(beam,34.)+.63*vec3(1.,.856,.56)*smoothstep(.995,.998,beam);
   c+=vec3(.26,.12,.08)*pow(beam,6.)*veil;
  }
  if(habitat==11.){
   vec3 layer=textureLod(storm,pt*.92+flow*.7+vec3(.009*clock,0.,0.),0.).rgb;
   float density=smoothstep(.281,.78,.45*flow.g+.42*veil+.35*layer.r);
   float filament=abs(veil-.39-.28*layer.b);
   vec3 rain=mix(vec3(.024,.045,.14),vec3(.27,.147,.43),density);
   rain+=vec3(.142,.447,.882)*pow(density,3.61)*(.55+.47*layer.g);
   rain+=vec3(1.,.36,.72)*pow(beam,6.)*layer.r*.26;
   rain+=vec3(.328,.612,1.)*exp(-118.*filament)*(.21+ocean.z);
   c=mix(c,rain,.89*smoothstep(-.34,.17,d.z));
   c+=ocean.z*vec3(.562,.64,.873)*(.15+density*.42);
  }
  if(habitat==12.){
   c+=vec3(.147,.176,.58)*veil*pow(beam,3.);
   c+=vec3(1.,.52,.18)*pow(beam,79.)*.51;
  }
  if(habitat==13.){
   c+=vec3(.03,.191,.318)*flow.r*smoothstep(.14,.39,d.z);
   c+=vec3(.591,.07,.293)*exp(-13.*abs(veil-.362))*smoothstep(-.08,.46,d.z);
  }
  if(habitat==9.)c=c*vec3(1.41,1.08,.69)+vec3(.368,.127,.028)*smoothstep(.43,.769,veil);
 }
 float cover=1.;
 if(aperture>0.){
  // Open a ragged corridor in the moving cloud bank. The same dome
  // overlays the real viewport for the few seconds when both are visible.
  vec3 fog=textureLod(storm,vec3(d.xy*1.54+vec2(.31,clock*.012),d.z*.72),0.).rgb;
  float gap=length(q*vec2(1.,.93))+dot(fog-.5,vec3(.29,.155,.076));
  float edge=aperture*2.19-.34;
  cover=smoothstep(edge-.11,edge+.227,gap);
  c+=vec3(1.,.836,.716)*.31*exp(-5.8*abs(gap-edge));
 }
 color=vec4(soft(c),cover);
}`;
const quad=`#version 300 es
uniform vec4 bounds;
out vec2 uv;
void main(){
 vec2 origin=vec2(gl_VertexID&1,gl_VertexID>>1);
 uv=mix(bounds.xy,bounds.zw,origin);
 gl_Position=vec4(uv,0.,1.);
}`;
const body=`#version 300 es
`+common+`
in vec2 uv;
uniform sampler2D map;
uniform vec4 globe;
uniform vec4 info;
uniform vec3 light,tone;
const vec3 teal=vec3(.067,.519,1.);
vec3 sphereEarth(vec3 n,vec3 v,vec3 sun,float day,float face){
 vec3 k=n;
 k.xy=rot(-clock*.012-.072)*n.xy;
 vec4 a=textureLod(storm,k*1.92,0.);
 vec4 b=textureLod(storm,k*8.19+a.gbr*.119,0.);
 vec4 h=textureLod(storm,k*20.+a.rgb*.067,0.);
 float grain=dot(h,vec4(.43,.34,.15,.08)),hill=(a.g-.45)*.6+(b.r-.58)*.7+(grain-.4)*.49;
 vec2 ll=vec2(atan(k.x,k.y)/tau+.5,.5-asin(clamp(k.z,-1.,1.))/3.14159265);
 vec2 erode=(b.gr-.5)*.008+(h.rb-.5)*.0041+(a.bg-.5)*.005;
 vec2 shore=textureLod(map,ll+erode,info.w).rg;
 float sand=smoothstep(.224,.51,abs(k.z))*(1.-smoothstep(.51,.65,abs(k.z)))*smoothstep(.24,.56,a.r+.33*hill);
 float africa=smoothstep(.476,.55,ll.x)*(1.-smoothstep(.68,.767,ll.x))*smoothstep(.176,.38,k.z)*(1.-smoothstep(.5,.67,k.z));
 sand=max(sand*.81,africa*.97);
 float land=smoothstep(.18,.82,shore.x);
 float polar=smoothstep(.902,.991,abs(k.z)+.054*hill);
 float coast=smoothstep(.015,.69,shore.x);
 float depth=textureLod(map,ll+erode,3.2+info.w*.63).r;
 vec3 water=mix(vec3(.009,.062,.197),vec3(.036,.269,.559),sat(.17+.53*a.r+.7*depth));
 water+=vec3(.009,.371,.302)*sat(depth*2.7+.26*hill)*a.g;
 vec3 forest=mix(vec3(.043,.156,.135),vec3(.241,.425,.272),sat(a.g*.79+hill*.37));
 vec3 ground=mix(forest,vec3(.727,.54,.319)*(.67+.57*a.b),sand);
 ground*=.68+.42*grain+.38*b.g;
 float mountain=sat(hill*.87+.34*b.b+.19*grain-.21);
 ground=mix(ground,vec3(.78,.798,.84),smoothstep(.675,.96,mountain));
 vec3 base=mix(water,ground,land);
 float frost=sat(polar+smoothstep(.782,.983,abs(k.z)+.068*hill)*land*.68);
 base=mix(base,vec3(.91,.964,.973),frost);
 float key=smoothstep(-.087,.391,day);
 float dayl=.094+.29*key+.73*pow(max(0.,day),.53);
 vec3 c=base*dayl*vec3(.98,1.02,1.08);
 float sunspot=pow(max(0.,dot(reflect(v,n),sun)),72.);
 c+=vec3(.75,.87,1.)*sunspot*(1.-land)*(.46+.27*a.r);
 float lights=pow(shore.y,.83)*.94+pow(h.a,8.)*.316+pow(b.a,11.)*.31;
 float city=sat(lights)*land*(1.-frost)*(1.-smoothstep(-.14,.19,day));
 float roads=textureLod(map,ll+erode*.68,info.w+2.).g;
 c+=vec3(1.,.552,.17)*(city*(1.24+.6*grain)+.32*roads*(1.-key));
 vec3 loc=k;
 loc.xy=rot(.0019*clock)*k.xy;
 vec4 upper=textureLod(storm,loc*1.31+vec3(.0,0.,clock*.00063),0.);
 vec3 adv=loc*2.26+upper.rgb*.155;
 adv.xy=rot(sin(loc.z*14.+upper.g*.5)*.14)*adv.xy;
 vec4 wisps=textureLod(storm,adv,0.);
 float cover=dot(wisps,vec4(.47,.31,.14,.08))+.17*(upper.b-.5)+.16*(grain-.45);
 float clouds=smoothstep(.483,.735,cover)*.922;
 float terminator=exp(-abs(day+.025)*9.);
 vec3 ice=vec3(.064,.091,.177)+vec3(.916,.946,1.)*pow(sat(day+.134),.53);
 ice+=vec3(.399,.147,.046)*terminator;
 c*=1.-.156*smoothstep(.43,.64,cover)*(1.-clouds);
 c=mix(c,ice,clouds);
 c+=vec3(.45,.156,.039)*terminator*.31;
 float rim=pow(1.-face,2.92);
 c+=teal*(.36+.87*key)*rim+vec3(.12,.34,.619)*key*pow(1.-face,1.81);
 return c;
}
vec3 moon(vec3 n,float day,float face){
 vec3 p=n;p.xy=rot(clock*.004)*p.xy;
 float a=noise4(p*.91),dust=noise4(p*5.02),fine=noise4(p*18.8);
 float crater=0.;
 for(int j=0;j<3;j++){
  vec3 scale=p*(4.47+float(j*j)*6.03);
  vec3 id=floor(scale);
  float r=.19+.241*hash(id);
  vec3 local=(fract(scale)-.5)/r;
  float d=length(local);
  vec3 dir=normalize(local+.0001);
  float flank=dot(dir,normalize(light));
  float wall=exp(-abs(d-.762)*12.);
  float lip=exp(-abs(d-.91)*25.);
  float pocket=max(0.,1.-d*d);
  crater+=.27*lip-.27*pocket-(.46*wall-.26*lip)*flank;
 }
 float light=.157+.843*pow(max(0.,day),.65);
 float floorValue=sat(a*1.48+dust*.69+.53*fine-.596);
 vec3 maria=mix(vec3(.257,.285,.416),vec3(.871,.857,.783),floorValue);
 return max(vec3(.0),maria+.604*crater)*light+.073*(1.-face);
}
// Analytic globe + inclined annulus. The two intersections are ordered for
// both faces of the rings so a low approach also reveals the far horizon.
vec3 worldSkin(vec3 n,float k,float day,float face){
 vec3 q=n;
 q.xy=rot(clock*(k==2.?.004:k==6.?.0027:.014)+info.z)*n.xy;
 vec4 a=textureLod(storm,q*1.09,0.);
 vec4 b=textureLod(storm,q*3.17+a.grr*.35,0.);
 vec4 h=textureLod(storm,q*12.9+a.gbr*.386,0.);
 float grain=dot(h,vec4(.54,.23,.16,.07));
 float rim=pow(1.-face,2.);
 float relief=a.r*.53+b.g*.31+grain*.16;
 float shade=(k==5.?.353:k==3.?.219:.122)+.972*pow(max(.001,day),.57)+.073*(1.-face);
 if(k==2.){
  float basin=smoothstep(.37,.64,relief+.15*b.b);
  float chasm=abs(q.z+.19*sin(q.x*5.)+.1*a.g+.058*b.b);
  float line=exp(-chasm*65.)*smoothstep(.1,.45,q.y)*smoothstep(.13,.6,grain);
  vec3 red=mix(vec3(.363,.114,.073),vec3(.973,.424,.207),basin);
  float dust=smoothstep(.58,.84,relief+.17*h.b);
  red=mix(red,vec3(.989,.694,.397),dust*.81);
  red*=.58+.68*grain+.1*b.b-line*.59;
  red=mix(red,vec3(1.,.829,.66),smoothstep(.912,.968,abs(q.z)+.052*b.g));
  return red*shade+rim*vec3(.53,.199,.067);
 }
 if(k>=3.&&k<=5.){
  vec3 normal=k==4.?normalize(vec3(.357,.188,.928)):normalize(vec3(-.081,.04,1.));
  vec3 x=normalize(cross(vec3(0.,1.,0.),normal)),y=cross(normal,x);
  vec3 p=vec3(dot(n,x),dot(n,y),dot(n,normal));
  float spin=clock*(k==3.?.033:.015)+info.z-.24;
  p.xy=rot(spin)*p.xy;
  vec2 xy=vec2(p.x*.52,p.z+.278);
  float d=length(xy)*5.37;
  vec2 curl=rot(-1.81*exp(-d*d*1.09))*xy;
  float visible=smoothstep(.24,.61,p.y);
  float latitude=mix(p.z,curl.y-.278,visible*(k==3.?1.:.0));
  float split=sin(26.7*latitude+.27*a.r);
  vec3 z=p;
  z.xy=rot(.57*split+.055*b.b+.093*clock)*z.xy;
  z.z=latitude*3.7;
  float streak=noise4(z*1.74+.24*b.rgb);
  float detail=noise4(z*6.46+vec3(streak*.2));
  float l=latitude+.091*(a.g-.5)+.047*(streak-.5)+.03*(detail-.51);
  float band=.45*sin(l*39.2)+.41*cos(7.14*l)+.19*sin(77.8*l+2.*streak)+.16*cos(159.*l);
  float value=sat(.39+band*.42+.23*streak+.49*(detail-.47));
  vec3 cloud;
  if(k==3.){
   float surf=smoothstep(.04,.44,value);
   cloud=mix(vec3(.263,.121,.146),vec3(.862,.477,.226),surf);
   cloud=mix(cloud,vec3(1.,.911,.744),smoothstep(.35,.766,value));
   cloud=mix(cloud,vec3(.49,.568,.63),.45*smoothstep(.63,.84,abs(l))+.28*smoothstep(.7,.88,streak));
   float r=d+.123*(detail-.52)+.047*sin(12.*atan(curl.y,curl.x));
   float whorl=.6+.4*cos(26.*r+streak*4.+atan(curl.y,curl.x)*2.);
   vec3 spot=mix(vec3(.715,.129,.039),vec3(.994,.693,.422),whorl*.46+.21*r);
   cloud=mix(cloud,spot,visible*(1.-smoothstep(.81,1.04,r)));
   cloud+=vec3(.44,.38,.28)*visible*exp(-abs(r-1.16)*11.);
  }else if(k==4.){
   cloud=mix(vec3(.571,.378,.246),vec3(1.,.906,.718),.25+.74*value);
   cloud=mix(cloud,vec3(.463,.617,.67),smoothstep(.56,.985,abs(l)));
   float gap=1.-smoothstep(.067,.271,abs(l-.14));
   cloud*=1.-.22*gap;
  }else{
   cloud=mix(vec3(.023,.086,.514),vec3(.131,.664,1.08),.149+.79*value);
   float vapor=pow(sat(.5+.5*band+.26*detail),6.)*smoothstep(.53,.81,streak);
   float strands=smoothstep(.72,.931,detail*.56+.44*streak+.112*sin(63.*l));
   vec3 sheen=mix(vec3(.167,.757,1.),vec3(.622,.358,.938),.5+.45*sin(9.4*l+1.31));
   cloud=mix(cloud,sheen,.19*value+.331*strands);
   cloud+=vec3(.54,.873,.986)*vapor+rim*vec3(.021,.419,.802);
   cloud+=vec3(.536,.837,1.)*strands*.477;
   cloud*=1.-visible*(1.-smoothstep(.53,.91,d))*.54;
  }
  return cloud*shade+rim*mix(tone,vec3(1.),.39)*.48;
 }
 if(k==6.){
  float ravine=abs(relief+.06*h.b-.543);
  float light=exp(-ravine*83.);
  vec3 basalt=mix(vec3(.072,.035,.21),vec3(.25,.703,.734),smoothstep(.37,.746,relief));
  basalt*=.46+.71*grain;
  vec3 frost=mix(vec3(.109,1.,.982),vec3(1.,.238,.778),.54+.45*cos(8.*q.z+2.*a.r));
  return shade*basalt+light*frost*(1.04-.53*day)+tone*rim*.91;
 }
 if(k>=7.){
  float fault=abs(.5-relief+.27*(b.a-.5)+.061*sin(q.z*18.+a.r*2.));
  float drift=noise4(q*4.2+a.rgb*.34);
  float scales=smoothstep(.33,.716,relief+.27*(drift-.5));
  vec3 deep=k==8.?vec3(.103,.057,.18):vec3(.014,.023,.084);
  vec3 veins=mix(vec3(.22,.83,1.),vec3(1.,.337,.081),step(7.5,k));
  vec3 rock=mix(deep,tone*.81,scales)*(.47+.95*grain);
  rock+=veins*exp(-fault*183.)*smoothstep(.42,.63,drift);
  rock+=.57*vec3(.953,.843,.711)*smoothstep(.553,.818,drift+.4*(h.r-.56));
  return rock*shade+rim*mix(vec3(.69,.72,.91),tone,.47)*.764;
 }
 return tone*(.77+.61*relief)*shade+rim*.5*tone;
}
vec4 saturn(vec3 o,vec3 ray,vec3 sun,float front){
 vec3 tilt=normalize(vec3(.357,.188,.928));
 float slope=dot(ray,tilt);
 if(abs(slope)<.0001)return vec4(0.);
 float t=dot(o,tilt)/slope;
 vec3 p=ray*t-o;float r=length(p);
 if(t<=.0||t>front||r<1.163||r>2.29)return vec4(0.);
 float w=max(fwidth(r),.00012);
 float braid=.55+.31*sin(r*382.)/(1.+w*69.)+.124*sin(r*1060.)/(1.+w*192.);
 float gap=smoothstep(.021,.036,abs(r-1.86))*smoothstep(.007,.012,abs(r-2.134));
 float d=smoothstep(1.16,1.38,r)*(1.-smoothstep(2.12,2.29,r))*gap;
 float b=dot(p,sun);
 float eclipse=smoothstep(.91,1.089,length(p-min(0.,b)*sun));
 float mainRing=smoothstep(1.371,1.46,r)*(1.-smoothstep(1.782,1.87,r));
 vec3 light=mix(vec3(.587,.469,.403),vec3(1.,.953,.817),sat(.29+.42*mainRing+.31*braid+.073*cos(96.*r)));
 light*=.24+.74*eclipse;
 return vec4(light,d*(.32+.344*braid+.29*mainRing));
}
void main(){
 vec3 ray=normalize(fwd+rt*uv.x+up*uv.y);
 float r=globe.w;
 vec3 o=(globe.xyz-origin)/r;
 float center=dot(o,ray),d=length(o-ray*center),b2=1.-d*d;
 float kind=info.x;
 vec3 sun=normalize(light);
 vec4 ice=kind==4.?saturn(o,ray,sun,b2>0.&&center>0.?center-sqrt(b2):1.e5):vec4(0.);
 if(center<0.||d>1.18){
  if(ice.a<.001)discard;
  color=vec4(ice.rgb,ice.a*info.y);return;
 }
 float halo=exp(-max(0.,d-1.)*39.);
 float inside=sqrt(max(.0,b2)),face=inside;
 vec3 n=normalize(ray*(center-inside)-o);
 float day=dot(n,sun);
 float opacity=1.;
 vec3 c;
 if(d>1.){
  if(kind==1.&&d>1.038)discard;
  float limb=(.39+.61*smoothstep(-.47,.28,day));
  c=mix(tone,vec3(.78,.942,1.),pow(halo,1.98)*limb);
  opacity=halo*limb*smoothstep(.0,.246,center)*(kind==1.?.22:1.);
  c+=vec3(.164,.374,.592)*halo*limb;
 }else if(kind==0.)c=sphereEarth(n,ray,sun,day,face);
 else if(kind==1.)c=moon(n,day,face);
 else c=worldSkin(n,kind,day,face);
 if(d<=1.){
  // Polished ice and cloud banks carry a broader highlight than bare
  // regolith. The unlit limb picks up light from the neighbouring nebulae.
  float rock=kind==1.||kind==2.?1.:0.;
  float oceanic=kind==0.||kind==5.||kind==6.?1.:0.;
  float spec=max(.0,dot(reflect(ray,n),sun));
  float key=smoothstep(-.06,.24,day);
  float glint=.37*pow(spec,9.)+.75*pow(spec,mix(51.,21.,rock));
  vec3 warm=vec3(1.,.756,.431),cold=vec3(.137,.768,1.);
  vec3 gloss=mix(warm,vec3(.688,.952,1.),oceanic);
  float sheen=kind==4.?.23:kind==3.?.218:.164;
  c+=gloss*glint*key*(sheen+.246*oceanic-.091*rock);
  c+=mix(gloss,vec3(.848,.878,1.),.452)*pow(spec,124.)*key*(.114+.186*oceanic-.085*rock);
  vec3 twilight=mix(vec3(.36,.238,.72),cold,.32+.28*n.z+.21*n.y);
  vec3 corona=mix(twilight,mix(warm,vec3(.701,.941,1.),oceanic),smoothstep(-.51,.21,day));
  c+=corona*(.43-.24*rock)*pow(1.-face,3.2)*(.43+1.13*key);
  c+=twilight*(1.-key)*pow(1.-face,1.17)*(.146-.052*rock);
  if(kind==5.||kind==6.){
   float polar=abs(n.z)+.036*sin(11.*n.x+clock*.21)+.054*noise4(n*2.15);
   float aurora=exp(-abs(polar-.856)*86.)+.29*exp(-abs(polar-.795)*143.);
   c+=mix(vec3(.099,1.,.736),vec3(.755,.329,.989),.5+.5*n.y)*aurora*(.35+.28*key)*noise4(n*5.16);
  }
 }
 float alpha=mix(opacity,1.,ice.a);
 c=(c*opacity*(1.-ice.a)+ice.rgb*ice.a)/max(.0001,alpha);
 color=vec4(soft(c),alpha*info.y);
}`;
const star=[-.93,.326,.49];
export const solarBodies=[
 {id:'earth',kind:0,at:earth,r:earthRadius,tone:[.019,.352,.971]},
 {id:'moon',kind:1,at:[-108,-347,-56],r:22,tone:[.77,.775,.81]},
 {id:'mars',kind:2,at:[462,-623,75],r:39,tone:[.941,.314,.132]},
 {id:'jupiter',kind:3,seed:2.175,at:[-475,-696,152],r:86,tone:[.744,.573,.357]},
 {id:'saturn',kind:4,at:[621,112,85],r:67,tone:[.882,.746,.419]},
 {id:'neptune',kind:5,at:[-635,133,-174],r:56,tone:[.079,.426,.991]},
 {id:'ancient',kind:6,at:[-176,702,181],r:42,tone:[.317,.762,.921]}
];
const globalSolar=solarBodies.map(o=>({...o,at:add(o.at,anchor)}));
export const spaceSky={space:1,altitude:6000,storm:0,shadow:0,lightning:0};
export class Firmament{
 constructor(gl,program,low){
  this.gl=gl;this.relief=atlas(gl,low);this.low=+low;
  // Link during the rescue. Only query uniform locations when the sky is first needed.
  this.night=program(gl,skyVS,dome,false,true);
  this.field=gl.createTexture();
  const bind=()=>{
   gl.activeTexture(gl.TEXTURE1);
   gl.bindTexture(gl.TEXTURE_2D,this.field)
  };
  bind();
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const image=new Image();
  image.onload=()=>{
   if(gl.isContextLost())return;
   const active=gl.getParameter(gl.ACTIVE_TEXTURE);
   bind();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
   gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(active);
   this.fieldSize=image.width
  };
  image.src=(low?'./corona-lite.jpg':'./corona.jpg')+'?build=150';
  this.body=program(gl,quad,body,false,true);
 }
 start(s,v,lens,t){
  const {gl}=this;
  gl.useProgram(s.p);const u=s.u;
  if(!s.bound){
   gl.uniform1i(u.storm,4);gl.uniform1f(u.low,this.low);
   if(u.map)gl.uniform1i(u.map,10);
   s.bound=true
  }
  gl.uniform3fv(u.origin,v.eye);gl.uniform3fv(u.fwd,v.dir);gl.uniform3fv(u.rt,lens.rt);gl.uniform3fv(u.up,lens.up);
  gl.uniform1f(u.clock,t);return u
 }
 draw(v,lens,t,state=spaceSky,objects=solarBodies){
  const {gl}=this,q=state.now??60;
  gl.disable(gl.DEPTH_TEST);
  gl.depthMask(false);gl.bindVertexArray(null);
  let u=this.start(this.night,v,lens,t);
  const under=1-ramp(40.5,44,q),alt=state.fish?.at?.[2]??0;
  const mystery=ramp(25.8,29.9,q)*(1-ramp(35,38,q));
  const cloudTop=mix(334,alt-67+31*state.storm,ramp(25.4,30.2,q));
  gl.uniform1f(u.aperture,state.aperture??0);
  if(state.aperture>0.){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.field);
  gl.uniform1i(u.starMap,1);gl.uniform1f(u.estuary,+(state.estuary||0));
  gl.uniform3fv(u.starLight,state.sun||star);
  gl.uniform1f(u.habitat,state.habitat||0);
  gl.uniform4f(u.front,state.space,state.storm,under,mystery);
  gl.uniform4f(u.ocean,cloudTop,state.shadow,state.lightning,state.ribbons??ramp(35.76,38,q)*(1-ramp(41.36,44.72,q)));
  gl.drawArrays(gl.TRIANGLES,0,3);
  if(state.aperture>0.)gl.disable(gl.BLEND);
  if(state.space>.0){
   if(state.fish){
    // Compress the orbital distance as landmarks shrink behind the atmosphere.
    const m=ramp(43.14,52.1,q),d=globalSolar[0];
    const r=mix(1805,d.r,m**.73);
    const m2=ramp(46.65,52.72,q);
    const offset=norm([.051+.12*m2,-.062-.85*m2,-.99+.596*m2]);
    const at=spot(add(state.fish.at,offset,r+mix(52,327,m)),d.at,ramp(55.15,62.6,q));
    objects=[{...d,at,r,alpha:ramp(41.1,44.75,q)},...globalSolar.slice(1).map(a=>({...a,alpha:ramp(48.2,52.88,q)}))];
   }
   this.planets(v,lens,state.skyTime??(state.fish?q:t),objects,state)
  }
  gl.depthMask(true);gl.enable(gl.DEPTH_TEST)
 }
 planets(v,lens,t,objects,state){
  const {gl}=this;
  const u=this.start(this.body,v,lens,t);
  gl.uniform3fv(u.light,state.sun||star);
  gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,this.relief.tex);
  const ordered=objects.map(o=>({o,d:sub(o.at,v.eye)})).sort((a,b)=>dot(b.d,b.d)-dot(a.d,a.d));
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  for(const {o,d} of ordered){
   if(o.alpha===0)continue;
   const len=hypot(...d),z=dot(d,v.dir),extent=o.r*(o.kind===4?2.31:1.19);
   if(z< -extent)continue;
   const x=dot(d,v.right),y=dot(d,cross(v.dir,v.right));
   const hw=lens.tanX,hh=lens.tanY;
   if(Math.abs(x)>z*hw+extent*(1+hw)||Math.abs(y)>z*hh+extent*(1+hh))continue;
   let rect=[-1,-1,1,1];
   if(z>extent+.1){
    const cx=x/z,cy=y/z,rx=extent/(z-extent)*(1+Math.abs(cx)),ry=extent/(z-extent)*(1+Math.abs(cy));
    rect=[max(-1,(cx-rx)/hw),max(-1,(cy-ry)/hh),min(1,(cx+rx)/hw),min(1,(cy+ry)/hh)];
    if(rect[0]>=rect[2]||rect[1]>=rect[3])continue
   }
   gl.uniform4fv(u.bounds,rect);gl.uniform4f(u.globe,...o.at,o.r);gl.uniform3fv(u.tone,o.tone);
   const lod=sat(Math.log2((this.low?1024:2048)*hh*len/(o.r*gl.drawingBufferHeight*4.61)),0,4.2);
   gl.uniform4f(u.info,o.kind,o.alpha??1,o.seed||0,lod);
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  }
  gl.disable(gl.BLEND)
 }
}
