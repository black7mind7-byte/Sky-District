// The renderer evaluates the same rolling section as tide.js. The near
// vertices follow fixed world increments. Only the lateral profile and its
// tangent are stored. No height grids are streamed across the bus per frame.
import {profile,smooth} from './tide.js?build=150';
import {norm,add,dot,sat} from './numbers.js?build=150';
import {swim,track,board,waterLights} from './shoal.js?build=150';
const waterVS=`#version 300 es
precision highp float;
layout(location=0) in vec2 sampleAt;
layout(location=1) in vec4 section;
layout(location=2) in vec4 over;
layout(location=3) in vec4 lift;
uniform float start,clock;
uniform mat4 vp;
out vec3 P,N,T;
out vec2 flow;
out float curled;
vec3 weather(float x){
 float a=mod(x,1100.);
 float curl=.63+.37*smoothstep(66.,268.,a)-smoothstep(492.,628.,a)+.63*smoothstep(963.,1094.,a);
 float h=.96+.108*sin(x*.026-clock*.47)+.044*cos(x*.059+clock*.82);
 float tide=1.88*sin(x*.036-clock*.52)+1.07*sin(x*.015+clock*.85);
 return vec3(curl,h,tide);
}
vec3 pos(float x,float u,vec4 sect,vec2 l,vec3 env){
 float y=mix(sect.x,sect.z,env.x)+env.z;
 float f=env.x*env.x;
 float h=mix(sect.y,sect.w,f*f)+22.*env.x*(1.-env.x)*l.x;
 float shallowWater=1.-smoothstep(1.,9.,h);
 float g=.15*sin(.37*x+.226*u-1.57*clock)+.059*cos(.56*u-.39*x+1.88*clock)+.043*sin(.86*x+.79*u-2.03*clock);
 float m=max(0.,x);
 float advance=.58*(1.-exp(-m/593.))+.97*(1.-exp(-m/2550.));
 float gain=1.+advance*((u< -72.||u>168.)?.624:1.);
 float edge=smoothstep(29.,43.,u)*(1.-smoothstep(49.,73.,u));
 float push=.89*sin(.209*x-.84*clock)+.46*sin(.471*x+.73*clock)+.19*sin(.834*x+.53*clock);
 float surge=edge*push*(.51+.58*env.x);
 float z=surge+h*env.y*gain+l.y*(g*(.5+.5*shallowWater)+.25*sin(.086*x-.19*u-1.03*clock)+.17*cos(.119*x+.098*u+.64*clock)+smoothstep(12.,20.,h)*.27*sin(.28*x+.21*u-1.43*clock));
 return vec3(x,y,z);
}
void main(){
 float x=start+sampleAt.x,u=sampleAt.y;
 vec3 env=weather(x);
 P=pos(x,u,section,lift.xy,env);
 vec3 a=pos(x+.142,u,section,lift.xy,weather(x+.142))-P;
 vec3 b=pos(x,u+.142,over,lift.zw,env)-P;
 N=normalize(cross(a,b));
 T=normalize(a);
 flow=vec2(x,u);
 curled=env.x;
 gl_Position=vp*vec4(P,1.);
 gl_Position.z=min(gl_Position.z,.999997*gl_Position.w);
}`;
const waterFS=`#version 300 es
precision highp float;
precision highp sampler3D;
uniform sampler3D storm;
uniform sampler2D field;
uniform vec3 camera,sun,planet;
uniform vec4 ride;
uniform vec3 deckAxis;
uniform vec2 path[16];
uniform float radius;
uniform sampler2D rider,underColor;
uniform highp sampler2D underDepth;
uniform vec2 pixel;
uniform float optical,mirrorView;
uniform mat4 vp;
uniform vec4 meteorLight,haloLight;
uniform vec3 meteorTint;
float edgeFade(vec2 p){
 vec2 coast=min(p,1.-p);
 return smoothstep(.003,.054,min(coast.x,coast.y));
}
float metres(vec2 at){
 float z=textureLod(underDepth,at,0.).r;
 return (.047*690.)/max(.047,690.-z*(690.-.047));
}
uniform float clock;
in vec3 P,N,T;
in vec2 flow;
in float curled;
out vec4 frag;
const float tau=6.283185307;
float sat(float x){return clamp(x,0.,1.);}
float sq(float a){return a*a;}
float band(float q,float w){return w/(w+q*q);}
vec3 soft(vec3 c){return c/(1.+.84*max(0.,max(c.r,max(c.g,c.b))-.978));}
vec3 sampleSky(vec3 d,float lod){
 vec2 uv=vec2(.5+atan(d.y,d.x)/tau,.5-asin(clamp(d.z,-1.,1.))*(2./tau));
 return textureLod(field,uv,lod).rgb;
}
void main(){
 vec3 toEye=camera-P;
 float r=max(.01,length(toEye)),u=flow.y;
 vec3 V=toEye/r;
 float farWater=smoothstep(43.,237.,r);
 vec3 n=normalize(N),t=normalize(T);
 if(dot(n,V)<0.)n=-n;
 vec3 b=normalize(cross(n,t));
 // Wind shear pulls the capillary ripples across the face. The large
 // mass flows up the inside, then shears forward and falls back as foam.
 float barrel=smoothstep(.31,.95,curled);
 float shore=smoothstep(-22.,3.,u)*(1.-smoothstep(68.,111.,u));
 float surf=shore*smoothstep(.6,10.,P.z);
 float wall=sat(1.-n.z*.93);
 float face=surf;
 float t0=clock;
 vec2 uv=flow+vec2(.69*sin(.155*u+t0*.61),.45*sin(flow.x*.27-.74*t0));
 float lod=max(0.,log2(max(.92,r*.045)));
 float aa=1.-farWater*.57;
 vec2 drift=vec2(uv.x*.0246-t0*.0087,uv.y*.0152-t0*.039);
 vec4 lead=textureLod(storm,vec3(drift,1.44+t0*.011),min(lod,3.));
 vec2 eddy=vec2(lead.r-lead.b,lead.g-lead.a);
 vec2 flowUV=uv+vec2(1.34,.96)*eddy;
 vec4 cut=textureLod(storm,vec3(flowUV*vec2(.085,.047)+vec2(.018*t0,-.118*t0),t0*.042+.7),lod);
 vec2 micro=uv*vec2(.32,.201)+.071*cut.gb;
 vec4 fine=textureLod(storm,vec3(micro+vec2(-.049,.257)*t0,1.78-t0*.051),lod+.16);
 vec2 perturb=(lead.rg-.5)*.61+(.39*lead.ba-.195)+.64*(cut.rg-.5)+.34*(fine.rb-.5);
 float granule=.51*fine.a+.49*fine.b;
#ifndef LIGHT
 vec4 cap=textureLod(storm,vec3(uv*vec2(.711,.539)+.065*fine.ra+vec2(.083,.413)*t0,.62-t0*.098),lod+.38);
 perturb+=.21*(cap.gb-.5);
 granule=mix(granule,cap.a,.38);
#endif
 // Opposing families of short gravity and capillary waves. Filter
 // once their wavelength drops below two screen pixels.
 vec2 shear=vec2(.74*flow.x+.672*flow.y,-.61*flow.x+.793*flow.y)+.19*eddy;
 vec2 wavelets=shear*vec2(11.62,23.1)+vec2(-10.68,15.05)*clock+.78*cut.ar;
 vec2 passBand=vec2(1.)-smoothstep(vec2(1.12),vec2(3.32),fwidth(wavelets));
 vec2 ripple=cos(wavelets)*passBand;
 perturb+=vec2(.074*ripple.x-.041*ripple.y,.052*ripple.x+.078*ripple.y);
#ifndef LIGHT
 vec2 frosted=vec2(.941*flow.x-.338*flow.y,.503*flow.x+.864*flow.y)*vec2(42.11,67.93)+vec2(20.42,-25.9)*clock+1.72*fine.rg;
 vec2 grain=cos(frosted)*(1.-smoothstep(vec2(.83),vec2(3.1),fwidth(frosted)));
 perturb+=vec2(.048*grain.x+.036*grain.y,.051*grain.y-.027*grain.x);
#endif
 float dust=lead.r*.49+lead.g*.26+cut.r*.17+cut.g*.08;
 float m=1.76*(dust-.5);
 float veins=2.*(fine.r-.5);
 float lip=mix(47.,44.83,barrel);
 float localEdge=u-lip+5.76*m+2.46*(cut.b-.5)+.78*veins;
 float crown=exp(-abs(localEdge)*.27);
 float outer=smoothstep(33.,79.,abs(u-43.));
 float outsidePeak=min(abs(u+129.),abs(u-225.));
 float windFoam=exp(-outsidePeak*.146)*outer;
 vec3 wave=normalize(n+t*perturb.x*(.17+.37*surf+.073*windFoam)*aa+b*perturb.y*(.172+.265*surf+.082*windFoam)*aa);
 vec3 R=reflect(-V,wave);
 float nv=sat(abs(dot(wave,V)));
 // Schlick reflectance for the air-water interface. Rough patches get
 // broader, dimmer reflections, with a narrow core along the sunset.
 float fres=.021+.979*pow(1.-nv,5.);
 vec3 white=vec3(.976,.966,.951),gold=vec3(1.,.526,.209),rose=vec3(.943,.251,.515);
 vec3 aqua=vec3(.136,.912,.953),iris=vec3(.438,.269,.935);
 float align=sat(dot(R,sun));
 float sunset=sat(dot(-V,sun));
 float stretch=exp(-abs(R.y-sun.y)*8.34-abs(R.z-sun.z)*2.16);
 float horizon=exp(-abs(R.z)*4.1);
 vec3 ember=mix(rose,gold,sat(.71+.22*dust-.4*R.y));
 vec3 aura=sampleSky(R,.78+lod*.61+surf*.86);
 float h=dot(R,planet);
 float arc=length(R*h-planet)/radius;
 float saturn=smoothstep(.05,.27,h)*(1.-smoothstep(.928,1.089,arc));
 vec3 sky=aura*(.89+.12*face)+vec3(.036,.042,.104);
 vec3 axis=vec3(.357,.188,.928);
 float plane=dot(planet,axis)/max(.01,dot(R,axis));
 float radial=length(R*plane-planet)/radius;
 float belt=smoothstep(1.18,1.43,radial)*(1.-smoothstep(1.75,2.3,radial));
 float litEdge=exp(-abs(1.-arc)*15.)*sat(h);
 sky=mix(sky,vec3(.141,.094,.158)*(.73+lead.g),.84*saturn);
 sky+=vec3(.924,.724,.514)*(.55*belt+.72*litEdge);
 sky+=ember*(horizon*.27+.245*pow(align,4.)+.51*pow(align,19.));
 sky+=gold*(.48*stretch+.77*pow(align,166.));
 sky+=white*pow(align,741.)*.77;
 // Fetch the real sky, planets and moving nebula through the reflected
 // ray when on screen. Fade continuously to the stellar atlas at the edge.
 vec4 reflected=vp*vec4(R,0.);
 vec2 rayUV=.5+.5*reflected.xy/max(.001,reflected.w);
 float validRay=smoothstep(.06,.27,reflected.w)*optical*edgeFade(rayUV);
 if(validRay>.001){
  float backdrop=step(.999993,textureLod(underDepth,rayUV,0.).r);
  vec3 reflectedSky=textureLod(underColor,rayUV,0.).rgb;
  float daylight=dot(reflectedSky,vec3(.229,.663,.108));
  sky=mix(sky,reflectedSky,validRay*backdrop*(.687-.194*crown));
  sky+=white*pow(sat(daylight),8.)*backdrop*.13*validRay;
 }
 // A ray leaving the flat sea can see the approaching curl. Intersect
 // its front and upper veil, allowing the local ripple normal to break
 // the reflected silhouette without a second scene pass.
 float raySide=max(.058,R.y);
 float hitDist=(9.1-2.42*barrel-u)/raySide;
 float runR=flow.x+hitDist*R.x;
 float gainR=1.+.58*(1.-exp(-max(runR,0.)/593.))+.97*(1.-exp(-max(runR,0.)/2550.));
 float capH=gainR*(21.9+2.31*sin(runR*.026-.47*t0)+.96*cos(runR*.059+.82*t0));
 float impactH=(P.z+hitDist*R.z)/max(2.,capH)+.071*veins+.114*m;
 float nearLip=smoothstep(.01,.39,R.y)*(1.-smoothstep(-4.,7.,u))*(1.-smoothstep(66.,176.,abs(u)));
 float echoed=nearLip*smoothstep(-.12,.03,impactH)*(1.-smoothstep(.934,1.11,impactH));
 vec3 reflection=mix(vec3(.024,.057,.166),vec3(.059,.39,.527),smoothstep(.023,.76,impactH));
 reflection+=vec3(.354,.153,.551)*(.44+.22*m+.27*veins);
 reflection+=vec3(.766,.66,.53)*pow(sat(impactH),7.)*(.56+.41*fine.b);
 sky=mix(sky,reflection,echoed*.845);
 float occlusion=1.-.68*echoed;
 // Slightly rougher sun-side facets glint in a broken path of light.
 float wind=pow(sat(.73*cut.r+.47*fine.g-.08),3.8);
 float sunPath=pow(sat(dot(normalize(vec3(R.xy,.0)),normalize(vec3(sun.xy,.0)))),71.);
 float highlights=pow(align,374.)*(.276+.48*wind)+.42*sunPath*wind*exp(-4.*abs(R.z-.074));
 // The lip is backlit through a thin layer. The deep base attenuates red
 // first. Compressed blue shadows keep the moving crest legible.
 float thin=smoothstep(4.,27.,u+8.*m)*(1.-smoothstep(54.,87.,u-7.*m));
 float hollow=barrel*shore*smoothstep(5.,17.,u)*(1.-smoothstep(17.,38.,u));
 float transmission=sat(.12+thin*.63+.13*m+.155*windFoam+.08*wall);
 float depth=(1.-transmission)*(.83+.243*nv);
 vec3 attenuation=exp(-vec3(4.6,1.72,.96)*depth);
 float corrugation=.5+.5*sin(.952*uv.x+4.7*lead.g+2.4*cut.r+.119*u-.74*t0);
 vec3 cistern=mix(vec3(.009,.038,.093),vec3(.043,.036,.173),.38+.5*lead.r);
 vec3 shallow=vec3(.031,.278,.357)*(.41+.52*lead.r);
 vec3 roseLight=mix(iris,rose,sat(.27+.28*wall+.44*lead.b+.13*m));
 vec3 lagoon=mix(cistern,shallow,sat(.12+.36*lead.g-.22*wall+.44*thin+.19*m));
 vec3 body=lagoon+attenuation*mix(vec3(.06,.25,.41),vec3(.12,.82,.81),transmission)*(.56+.48*dust+.26*corrugation);
 body+=roseLight*(.094+.23*face+.14*wall+.099*windFoam)*(.56+.56*lead.g+.24*veins);
 body*=1.-.36*hollow-.106*shore*(1.-face);
 float glint=pow(align,1113.)*(1.06+.85*granule);
 vec3 c=mix(body,sky,.147+.73*fres)+aura*(.178+.115*thin+.08*m);
 c+=ember*stretch*(.112+.31*fres)*(.68+lead.g)*occlusion;
 c+=gold*pow(align,147.)*.166*occlusion;
 c+=vec3(.145,.062,.196)*(.24+.27*cut.b+.48*pow(sunset,3.))*(1.-hollow);
 // Striations swept around the barrel and short-lived aerated cells.
 float stria=abs((cut.b-.48)*.75+(lead.a-.52)*.39+.14*veins);
 float lace=exp(-stria*35.);
 float hair=exp(-abs(fine.r*.74+cut.g*.26-.522)*26.);
 float wisps=exp(-abs(.487-.43*cut.r-.32*fine.b-.25*lead.b)*41.);
 float boil=sat(.19+.52*lead.r+.39*cut.g+.19*granule);
 float cell=smoothstep(.39,.89,.42*cut.r+.32*lead.a+.16*fine.b+.25*granule);
 float froth=.114+.366*cell+.21*hair+.272*wisps+.223*lace;
 float ribbons=pow(sat(.31+.43*lead.r+.52*cut.r+.12*veins),5.);
 float streak=sat(.18*lace+.14*wisps+.79*ribbons+.21*cell)*surf;
 float foot=exp(-abs(u-1.7+7.6*m+1.34*veins)*.34)*barrel;
 float lipFoam=sat(crown*(.9+1.42*froth)+.92*exp(-abs(u-mix(48.,63.,barrel)+4.68*m)*.28)*froth);
 float suds=sat(lipFoam+.93*streak*smoothstep(4.,26.,u)*(.41+.59*thin)+windFoam*froth*.94+foot*cell*.59);
 vec3 frothLight=mix(vec3(.416,.548,.719),vec3(.946,.975,1.),sat(.17+.49*cell+.26*hair+.27*wisps+.32*crown));
 frothLight+=mix(vec3(.036,.149,.152),vec3(.311,.133,.046),sunset)*(.53+.38*nv);
 // Diffuse scatter predominates on the plunging water, interrupted by
 // narrow specular streaks and dangling lines of foam. Thick water
 // underneath the breaking lip receives less sky light than the crest.
 float core=barrel*shore*smoothstep(1.,11.,u)*(1.-smoothstep(25.,40.,u));
 float sunlit=sat(.5+.5*dot(wave,normalize(vec3(.8,-.31,.52))));
 float ridgeNoise=.43*cut.g+.26*lead.r+.18*fine.g+.13*granule;
 float rollLight=pow(sat(ridgeNoise+.08*veins),4.2);
 float breaking=smoothstep(28.,46.,u-4.2*m)*(1.-smoothstep(51.,66.,u+3.6*m));
 float crestSlab=breaking*(.48+.52*barrel);
 float penetrance=sat(.22+.61*smoothstep(9.,43.,u+12.*m)+.17*sunlit+.12*veins);
 vec3 aquatic=mix(vec3(.008,.074,.189),vec3(.043,.587,.664),penetrance*.86+.126*lead.g);
 aquatic+=vec3(.06,.204,.263)*rollLight+.14*aura;
 aquatic+=mix(vec3(.092,.031,.213),vec3(.247,.109,.336),sunset)*(.67+.32*veins);
 c=mix(c,aquatic,.46*surf*(1.-.52*fres));
 c*=1.-.24*core-.083*wall-.119*windFoam;
 c+=white*glint*(.36+.49*fres)*occlusion+mix(rose,gold,.64)*highlights*(.32+.48*fres)*occlusion;
 c+=roseLight*(.062+.112*corrugation)*face*pow(sunset,2.);
 c+=aqua*(.062*lace+.11*ribbons+.066*hair)*(.172+surf+.43*windFoam);
 // Spindrift is brightest on its rim and blue-grey in the lee.
 float film=smoothstep(.27,.727,ridgeNoise+.14*veins+.13*hair);
 float bubble=pow(sat(.88*wisps+.22*hair+.45*cell+.2*granule),1.43);
 float spume=sat(suds*(.26+.44*film+.36*bubble)+.152*crestSlab*film);
 vec3 crestColor=frothLight*(.67+.185*sunlit+.15*wind+.09*bubble);
 c=mix(c,crestColor,spume);
 c+=mix(vec3(.451,.322,.36),vec3(.986,.689,.37),sunset)*lipFoam*(.086+.194*sunset+.087*bubble);
 float flakes=pow(sat((.81*fine.r+.19*fine.b-.58)*3.28),6.);
 c+=white*flakes*aa*(.055+.37*align+.147*surf)*(.51+.64*pow(hair,2.));
 // Forward scattering in the backlit crest and a microfacet sun lobe.
 // The same sun and sky colour the water and the falling spindrift.
 vec3 halfSun=normalize(sun+V+vec3(.00001));
 float hDot=sat(dot(wave,halfSun)),nLight=sat(dot(wave,sun));
 float roughness=.105+.087*spume+.066*abs(veins)+.056*farWater;
 float gg=roughness*roughness;
 float specPart=gg/max(.000039,sq(1.+hDot*hDot*(gg-1.)));
 float selfShadow=(nLight/(nLight*(1.-roughness)+roughness))*(nv/(nv*(1.-roughness)+roughness));
 float spotF=.021+.979*pow(1.-sat(dot(V,halfSun)),5.);
 float sheen=min(1.45,specPart*spotF*selfShadow/max(1.03,12.56*nv));
 float forwardPhase=.51/pow(max(.088,1.49-1.4*sunset),1.5);
 float penetration=exp(-1.67*(1.-thin)-.92*core);
 vec3 scatter=mix(vec3(.054,.386,.461),vec3(1.,.442,.276),pow(sunset,4.1));
 c+=mix(vec3(1.,.64,.302),white,glint*.49)*sheen*.47*occlusion;
 c+=scatter*min(.32,forwardPhase*.062)*penetration*(.59+.53*rollLight)*(1.-.69*spume);
 c*=1.-.094*core-.043*spume;
 // Local emitters illuminate the capillary facets rather than the
 // entire surface. The normal determines the broken specular path.
 vec3 flareVector=meteorLight.xyz-P;
 float flareRadius=dot(flareVector,flareVector)+.15;
 vec3 incident=flareVector*inversesqrt(flareRadius);
 float glimmer=pow(sat(dot(R,incident)),26.)+.42*pow(sat(dot(R,incident)),6.);
 vec3 illumination=meteorTint*meteorLight.w*(.36*sat(dot(wave,incident))+.84*glimmer+.09*spume)/(1.+flareRadius*.00253);
 vec3 dRing=haloLight.xyz-P;
 float localRadius=length(dRing.yz);
 float ringPath=abs(localRadius-haloLight.w);
 vec3 nearest=dRing-vec3(0.,dRing.yz*(haloLight.w/max(.001,localRadius)));
 float glaze=pow(sat(dot(R,normalize(nearest+vec3(0.,0.,.001)))),12.);
 float haloFall=1./(1.+dRing.x*dRing.x*1.41+ringPath*ringPath*1.31);
 illumination+=gold*step(.1,haloLight.w)*(.28+.67*glaze+.028*veins)*haloFall;
 c+=illumination*(.64+.31*wind);
 // Broken reflection underneath the board, and two converging foam rails.
 vec2 point=flow-ride.xy;
 float aft=-dot(point,deckAxis.xy),side=dot(point,vec2(-deckAxis.y,deckAxis.x));
 float shadow=exp(-sq(aft*.71)-sq(side*2.38));
 shadow+=.53*exp(-sq((aft-1.26)*.64)-sq((side+.2*m)*3.2));
 c*=1.-.61*sat(shadow);
 if(mirrorView>.001&&dot(point,point)<121.){
  vec2 ripples=perturb*.026+vec2(.007*m,.005*veins);
  vec4 suit=texture(rider,gl_FragCoord.xy*pixel+ripples);
  float fall=1.-smoothstep(1.,7.,length(point));
  float weight=mirrorView*suit.a*fall*(.187+.29*aa+.235*fres)*(1.-.71*spume);
  c=mix(c,suit.rgb*vec3(.559,.553,.762)+.073*aura,weight);
 }
 // Two feathered foam rails turn with the history of the board. The
 // little tear drops that leave the surface are drawn separately in 3D.
 if(point.x<=0.&&point.x>-11.85&&abs(point.y)<19.){
  float d=min(14.999,-point.x/.79);
  int idx=int(d);
  vec2 hist=mix(path[idx],path[idx+1],fract(d));
  float lengthAft=-point.x;
  float jet=smoothstep(.0,1.,ride.w);
  float separation=flow.y-hist.x;
  float spread=.327+(.161+.081*jet)*lengthAft;
  float diffuse=.054+(.052+.044*granule)*lengthAft+.036*jet;
  float wake=abs(separation+(.121+.146*lengthAft)*m+.117*veins+.174*(cut.g-.49))-spread;
  float weight=smoothstep(.029,.94,lengthAft)*(1.-smoothstep(3.1,11.8,lengthAft));
  weight*=1.-smoothstep(.14,1.14,hist.y);
  float air=sat(.145+.23*lead.a+.43*cut.r+.41*fine.g+.27*hair+.18*wisps);
  float rails=exp(-sq(wake/(diffuse+.07+.16*air)));
  float keel=exp(-abs(separation-.14*m)*1.8-lengthAft*.158);
  float wash=rails*(.72+.36*air)+keel*.59;
  wash+=.37*(1.-smoothstep(.0,.81,max(0.,wake)))*cell*(.34+.67*jet);
  vec3 spray=mix(vec3(.327,.653,.76),white,sat(.11+.47*air+.29*granule+.11*wisps));
  float frothy=sat(wash*weight*(.33+.34*air+.29*wisps+.23*hair+.37*veins+.18*film));
  c=mix(c,spray,frothy*.76);
  c+=mix(vec3(.168,.256,.373),vec3(.355,.264,.169),jet)*weight*rails*(.065+wisps*hair+.24*cell);
 }
 float fade=smoothstep(139.,525.,r);
 vec3 haze=mix(vec3(.374,.142,.419),vec3(.97,.592,.278),pow(sat(dot(-V,sun)),6.));
 c=mix(c,haze,fade*.87);
 float waterline=1.-smoothstep(473.,640.,r);
 // Snell refraction. Recover metric distances using the camera's
 // near/far planes. Probe twice along the ray, rejecting a foreground
 // silhouette and never transmitting empty space through a deep wall.
 float fallback=(1.-optical)*.23*(1.-fres)*(1.-wall)*(1.-suds);
 if(optical>.5&&r<72.&&waterline>.004){
  vec2 at=gl_FragCoord.xy*pixel;
  float distZ=1./gl_FragCoord.w;
  float opaque=metres(at);
  vec3 bent=refract(-V,wave,.750188);
  vec4 projected=vp*vec4(bent,0.);
  // Use a continuous initial plane at silhouettes. A read from the
  // sky beyond the fin must not send the next tap to infinity.
  float depthStart=(opaque-distZ)/max(.22,projected.w);
  float travel=.267+.067*smoothstep(.0,.89,depthStart);
  vec2 delta=.5*(projected.xy-(at*2.-1.)*projected.w);
  vec2 trial=at+delta*travel/max(.1,distZ+travel*projected.w);
  float zTrial=metres(trial);
  float pathA=(zTrial-distZ)/max(.22,projected.w);
  float actual=travel+.083*clamp((pathA-travel)*1.91,-1.,1.)*(1.-smoothstep(.66,1.94,abs(pathA)));
  float grazing=1.-smoothstep(.44,.87,nv);
  actual*=1.-.393*grazing;
  vec2 sampleUV=at+delta*actual/max(.1,distZ+actual*projected.w);
  float hitZ=metres(sampleUV);
  float column=(hitZ-distZ)/max(.22,projected.w);
  float visible=edgeFade(sampleUV)*(1.-smoothstep(2.17,6.15,column))*smoothstep(-.016,.034,column);
  visible*=(1.-smoothstep(43.,72.,r))*(1.-spume)*(1.-fres)*(1.-sat(shadow));
  if(visible>.001){
   vec3 below=textureLod(underColor,sampleUV,0.).rgb;
   float lineOfSight=clamp(column,.0,7.);
   vec3 transmittance=exp(-vec3(.913,.472,.254)*lineOfSight);
   vec3 diffuse=vec3(.047,.225,.312)*(.31+.56*sunlit);
   // Concentrated shafts converge on the moving school. Only real
   // underwater samples see this light. The base colours stay intact.
   float focus=exp(-abs(.492-.483*lead.g-.371*cut.b-.146*fine.r)*61.);
   float shaft=(.43*hair+.57*focus)*(.28+.72*sunlit)*exp(-.47*lineOfSight);
   vec3 inWater=below*below*transmittance*(.84+.53*shaft)+diffuse*diffuse*(1.-transmittance);
   float factor=visible*exp(-lineOfSight*.456)*(.722-.205*wall);
   c=sqrt(max(vec3(0.),mix(c*c,inWater,factor)));
  }
 }
 frag=vec4(soft(c)*waterline*(1.-fallback),(1.-fallback)*waterline);
}`;
function grid(gl,small){
 const axis=(base,rows)=>{
  const v=[base];
  for(const [end,d] of rows){
   const n=Math.ceil((end-base)/d);
   for(let i=1;i<=n;i++)v.push(i===n?end:base+i*d);
   base=end
  }
  return v
 };
 const dx=small?.875:.4;
 // Side-on inspection and the rotating jump camera can see well
 // behind the rider. Reserve the close spacing for the play corridor.
 const rear=small?axis(-705,[[-174,29],[-57,9],[-13,3]]):axis(-705,[[-174,21],[-57,5.3],[-16,1.83]]);
 rear.pop();
 const xs=rear.concat(small?axis(-13,[[16,dx],[42,1.75],[99,3.25],[211,5.5],[389,12],[706,26]]):axis(-16,[[24,dx],[64,2*dx],[96,2],[180,3],[300,6],[452,9],[706,15]]));
 const us=small?axis(-740,[[-332,46],[-232,10],[-196,3.4],[-78,2.05],[-72,2.5],[-23,2.5],[17,.89],[67,.952],[124,1.46],[170,2.5],[292,2.05],[330,3.4],[418,13],[730,36]]):axis(-740,[[-332,28],[-232,9],[-196,1.95],[-76,1.21],[-62,1.71],[-26,small?1:.67],[27,small?.695:.396],[72,small?.69:.56],[142,small?1.2:.775],[170,1.68],[292,1.21],[330,1.95],[424,10],[730,29]]);
 const count=xs.length*us.length;
 const v=new Float32Array(count*14);
 const ids=count>65534?new Uint32Array(6*(xs.length-1)*(us.length-1)):new Uint16Array(6*(xs.length-1)*(us.length-1));
 const extra=u=>[Math.tanh((u-43)/10)*smooth(5,22,u)*(1-smooth(53,90,u)),1-.7*smooth(21,33,u)*(1-smooth(54,66,u))];
 const rows=us.map(u=>[u,...profile(u),...profile(u+.142),...extra(u),...extra(u+.142)]);
 let vi=0,ii=0,offset=us.length;
 for(let i=0;i<xs.length;i++){
  for(let j=0;j<us.length;j++){
   let k=vi/14;
   v[vi++]=xs[i];v.set(rows[j],vi);vi+=13;
   if(i*j){
    ids[ii++]=k-offset-1;ids[ii++]=k;ids[ii++]=k-offset;
    ids[ii++]=k-offset-1;ids[ii++]=k-1;ids[ii++]=k
   }
  }
 }
 const vao=gl.createVertexArray(),vertex=gl.createBuffer(),index=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vertex);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ids,gl.STATIC_DRAW);
 for(let i=0;i<4;i++){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i?4:2,gl.FLOAT,false,56,i?16*i-8:0)
 }
 gl.bindVertexArray(null);
 return {vao,count,n:ids.length,kind:count>65534?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,dx,bytes:v.byteLength+ids.byteLength}
}
// An independent colour/depth pair keeps the read side separate from
// the active draw buffer. Mobile samples a bounded surface, never a
// second full-size frame. Reuse the renderer's resolve target under MSAA.
class WaterScene{
 constructor(gl,small){
  this.w=small?448:1440;this.h=small?496:900;
  this.fbo=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);
  const attach=(channel,fmt,index,filter)=>{
   const out=gl.createTexture();gl.activeTexture(gl.TEXTURE0+channel);
   gl.bindTexture(gl.TEXTURE_2D,out);
   gl.texStorage2D(gl.TEXTURE_2D,1,fmt,this.w,this.h);
   for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,filter);
   for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,index,gl.TEXTURE_2D,out,0);
   return out
  };
  this.color=attach(13,gl.RGBA8,gl.COLOR_ATTACHMENT0,gl.LINEAR);
  this.depth=attach(14,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT,gl.NEAREST);
  this.ready=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.activeTexture(gl.TEXTURE0)
 }
 capture(e,a,g,v,vp,t){
  const {gl}=e,w=e.c.width,h=e.c.height;
  if(e.multisample){
   swim(a,g,v);g.draw(v,vp,t,.77);
   gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,e.target);
   gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
   gl.bindFramebuffer(gl.FRAMEBUFFER,e.multisample);
   return
  }
  swim(a,g,v);
  if(this.ready){
   // Downsample the real sky. Rasterize the swimming school again at
   // capture resolution so that the depth values are never filtered.
   gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.fbo);
   gl.blitFramebuffer(0,0,w,h,0,0,this.w,this.h,gl.COLOR_BUFFER_BIT,gl.LINEAR);
   gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);
   gl.viewport(0,0,this.w,this.h);gl.clear(gl.DEPTH_BUFFER_BIT);
   g.draw(v,vp,t,.77,0,true);
   gl.bindFramebuffer(gl.FRAMEBUFFER,e.target);
   gl.viewport(0,0,w,h)
  }
  g.draw(v,vp,t,.77)
 }
 bind(e,u){
  const {gl}=e;
  gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,e.multisample?e.tex:this.color);
  gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D,e.multisample?e.z:this.depth);
  gl.uniform1i(u.underColor,13);gl.uniform1i(u.underDepth,14);
  gl.uniform1f(u.optical,+(!!e.multisample||this.ready));
  gl.uniform2f(u.pixel,1/e.c.width,1/e.c.height)
 }
}
// Planar reflection for the active character and the board only.
class Reflection{
 constructor(gl,small){
  this.w=small?256:1024;this.h=small?192:576;
  this.matrix=new Float32Array(16);
  this.color=gl.createTexture();gl.activeTexture(gl.TEXTURE12);
  gl.bindTexture(gl.TEXTURE_2D,this.color);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,this.w,this.h);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  this.z=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,this.z);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,this.w,this.h);
  this.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.color,0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.z);
  this.valid=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindRenderbuffer(gl.RENDERBUFFER,null)
 }
 pick(a,e,p,v,vp,t){
  this.strength=0;
  if(!this.valid)return;
  const {gl}=e,n=a.basis.up,d=dot(a.basis.center,n),M=this.matrix;
  this.strength=smooth(.052,.43,dot(v.eye,n)-d)*(1-smooth(1.42,6.59,a.air));
  if(this.strength<.001)return;
  for(let r=0;r<4;r++){
   const k=2*(n[0]*vp[r]+n[1]*vp[4+r]+n[2]*vp[8+r]);
   M[r]=vp[r]-n[0]*k; M[4+r]=vp[4+r]-n[1]*k;
   M[8+r]=vp[8+r]-n[2]*k;M[12+r]=vp[12+r]+d*k
  }
  const eye=add(v.eye,n,2*(d-dot(v.eye,n)));
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.viewport(0,0,this.w,this.h);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  if(e.lyra){
   const next={...v,eye};
   e.lyra.draw(e,p,next,M,t);e.lyra.gear.draw(gl,next,M,p.nova)
  }else{
   const {u}=e.char;
   gl.useProgram(e.char.p);gl.uniformMatrix4fv(u.vp,false,M);
   gl.uniform3fv(u.camera,eye);e.iris.lighting(gl,u,p);
   if(u.clock)gl.uniform1f(u.clock,t);
   if(u.pilot)gl.uniform3fv(u.pilot,p.position);
   if(u.ground)gl.uniform2f(u.ground,p.z,0);
   gl.uniform3fv(u.coreLight,p.coat);gl.uniformMatrix4fv(u.joints,false,e.player.uniform);
   gl.uniform4fv(u.suit,e.suit);gl.bindVertexArray(e.suitMesh.vao);
   gl.drawElements(gl.TRIANGLES,e.suitMesh.indexCount,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(null)
  }
  const {g}=a.s.vault;
  board(a,g);g.draw({...v,eye},M,t,.75);
  gl.bindFramebuffer(gl.FRAMEBUFFER,e.multisample||e.target);
  gl.viewport(0,0,e.c.width,e.c.height);gl.clearColor(.05,.08,.15,1)
 }
}
export class TidalRenderer{
 constructor(engine,small){
  this.small=small;
  const {gl}=engine;
  this.mat=engine.program(gl,waterVS,small?waterFS.replace('#version 300 es','#version 300 es\n#define LIGHT'):waterFS,false,true);
  this.grid=grid(gl,small);
  this.reflection=new Reflection(gl,small);
  this.scene=new WaterScene(gl,small)
 }
 draw(a,e,p,v,vp,lens,t){
  const {gl}=e,{g,dome}=a.s.vault;
  this.reflection?.pick(a,e,p,v,vp,t);
  const portrait=1-smooth(.58,1.57,lens.tanX/lens.tanY);
  const planet=norm([1,-.55+.371*portrait,.176+.023*portrait]);
  const objects=[
   {kind:4,at:add(v.eye,planet,3440),r:377-152*portrait,tone:[.972,.585,.351],seed:.721},
   {kind:5,at:add(v.eye,norm([.85,.46,.336]),3706),r:194,tone:[.125,.661,.936]},
   {kind:6,at:add(v.eye,norm([-.48,.823,.14]),3365),r:422,tone:[.17,.69,.95]}
  ];
  dome.draw(v,lens,t,{estuary:1,sun:a.sun,space:1,storm:0,shadow:0,lightning:0},objects);
  const l=waterLights(a);
  this.scene.capture(e,a,g,v,vp,t);
  gl.useProgram(this.mat.p);
  const u=this.mat.u,m=this.grid;
  this.scene.bind(e,u);
  gl.uniform4f(u.meteorLight,l[0],l[1],l[2],l[3]);
  gl.uniform3f(u.meteorTint,l[4],l[5],l[6]);
  gl.uniform4f(u.haloLight,l[8],l[9],l[10],l[11]);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,dome.field);gl.uniform1i(u.field,1);
  gl.uniform1i(u.storm,4);
  gl.uniform1f(u.radius,objects[0].r/3440);
  gl.uniform2fv(u.path,track(a));
  if(this.reflection){
   gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,this.reflection.color);
   gl.uniform1i(u.rider,12);gl.uniform1f(u.mirrorView,this.reflection.strength)
  }
  gl.uniform3fv(u.sun,a.sun);gl.uniform3fv(u.camera,v.eye);gl.uniform3fv(u.planet,planet);
  gl.uniform1f(u.clock,t);gl.uniform1f(u.start,m.dx*Math.floor(a.x/m.dx));
  gl.uniform4f(u.ride,a.x,a.u,a.air?0:sat(a.speed*.073),a.boost);
  const d=norm([1,a.cross/Math.max(a.speed,5),0]);gl.uniform3f(u.deckAxis,d[0],d[1],+!!p.isLyra);
  gl.uniformMatrix4fv(u.vp,false,vp);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,m.kind,0);gl.bindVertexArray(null);
  gl.disable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
 }
}
