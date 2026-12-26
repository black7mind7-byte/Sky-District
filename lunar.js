import {gridMesh} from './sculpt.js?build=150';
import {Surface,hull,preview} from './surface.js?build=150';
import {scatter,rand} from './lithic.js?build=150';
import {basis,add,TAU,norm} from './numbers.js?build=150';
import {sub,up,azure} from './fins.js?build=150';
import {ramp} from './cinema.js?build=150';
const {sin,cos,sqrt,PI,hypot,max,abs,exp}=Math;
const bowls=[[-1,-24,14],[17,19,8],[39,-33,19],[89,37,15],[132,-21,31],[125,63,18],[-39,2,17],[85,-64,24]];
const modules=[[82,-14,8],[92,9,6.1],[79,18,4.31],[114,-21,7.4]];
const power=[[53,17,-.53],[61,23,-.53],[69,29,-.53],[50,-21,.26],[60,-26,.68]];
const shade='19213c',shadow='090d1a',metal='778598',ivory='e4dfd8',brass='c5803a',blue='7beffe',glass='19335d';
const sun=norm([-.17,-1,.44]);
function floor(x,y){
 const radius=hypot(x-64,y);
 const hills=2.52*sin(x*.067)+1.94*cos(y*.074)+2.01*scatter(x*.41,y*.38);
 const e=.54*scatter(x*.316+8,y*.214-7)+.45*scatter(y*.51,x*.39-18);
 const ridge=.414*sin(.041*x+.027*y+e)+.38*cos(.031*y-.029*x+e)+.27*e;
 const range=(6.+21.*abs(ridge)+3.8*scatter(x*.776,y*.716))*ramp(74,185,radius);

 let h=hills*ramp(25,93,radius)+range+(.373+1.91*ramp(42,171,radius))*scatter(x,y);
 for(const [u,v,r] of bowls){
  const d=hypot(x-u,y-v)/r;
  if(d<1.56)h+=r*(.112*exp(-((d-.99)**2)*69)-.248*ramp(1.,.21,d))
 }
 return h*ramp(11,15,radius)
}
function habitat(g,x,y,z,r,w){
 const o=[x,y,z],pt=(a,rho,h)=>[x+r*rho*cos(a),y+r*rho*sin(a),z+r*h];
 g.put('drum',o,[r*1.14,r*1.14,1.24],shade);
 for(const [h,k,d,c,m] of [[.17,1.04,.094,ivory,2],[.33,1.01,.14,metal,2],[.49,.977,.075,glass,2],[.56,1.036,.036,ivory,2],[.6,1,.018,brass,2]]){
  g.put('drum',add(o,up,h*r),[r*k,r*k,d*r],c,m)
 }
 g.put('oval',add(o,up,.54*r),[.978*r,.978*r,.58*r],w===1?glass:ivory,2);
 g.put('drum',add(o,up,1.105*r),[r*.25,r*.25,.183],shade,2);
 for(let m=0;m<16;m++){
  const a=m*TAU/16;
  const f=basis(a,0,0);
  g.put('box',pt(a,.99,.371),[.046*r,.031*r,.235*r],m%2?metal:shade,2,f);
  if(m%3!==1)g.put('box',pt(a+.181,.98,.487),[.013*r,.142*r,.019*r],m===5&&w===0?'f99d4f':shadow,m===5&&w===0?1:0,basis(a+.181,0,0));
  if(m%4===1){
   const door=pt(a,1.08,.128);
   g.put('box',door,[r*.079,r*.204,1.74],metal,2,f);
   g.put('box',pt(a,1.16,.128),[r*.021,r*.18,1.34],shadow,2,f);
   g.put('box',pt(a,1.19,.128),[r*.018,r*.131,1.17],w%2?shade:'4d5968',2,f);
   g.put('box',pt(a,1.21,.128),[r*.02,.04,1.17],shadow,0,f);
   g.put('box',add(door,up,1.75),[r*.117,r*.25,.092],brass,2,f);
  }
  if(m%2===0){
   g.rod(pt(a,1.21,-.29),pt(a,1.026,.29),r*.063,shade);
   let b=pt(a,.977,.55);
   for(let j=1;j<=5;j++){
    const n=j*.295,d=pt(a,.98*cos(n),.55+.58*sin(n));
    g.rod(b,d,.071,metal);b=d
   }
  }
 }
 const ht=z+r*1.11;
 g.rod([x,y,ht],[x,y,ht+2.4],.069,shade);
 g.put('oval',[x,y,ht+2.41],.129,w%2?'ff7451':'404464',w%2?1:0)
}
function dish(g,x,y,z,r,angle){
 const pivot=[x,y,z],frame=basis(.12,-angle,.047);
 const pt=(a,v,h)=>add(add(add(pivot,frame.slice(0,3),cos(a)*v*r),frame.slice(3,6),sin(a)*v*r),frame.slice(6),h*r);
 g.put('drum',pt(0,0,-.11),[.32*r,.32*r,.25*r],shade,2,frame);
 for(let j=0;j<23;j++){
  if([5,6,9].includes(j))continue;
  let a=j*TAU/23;
  let last=pt(a,.08,-.007);
  for(let k=1;k<5;k++){
   const f=k/4,m=(k-.5)/4,tip=pt(a,f,f*f*.29);
   g.rod(last,tip,.044,shade);
   const b=pt(a+.136,m,m*m*.29);
   const n=norm(sub(tip,last)),tangent=norm(sub(pt(a+.271,m,m*m*.29),pt(a,m,m*m*.29)));
   const rgt=[n[1]*tangent[2]-n[2]*tangent[1],n[2]*tangent[0]-n[0]*tangent[2],n[0]*tangent[1]-n[1]*tangent[0]];
   g.put('box',b,[.13*r,.134*m*r,.028],(j+k)%7===0?metal:ivory,2,[...n,...tangent,...rgt]);
   last=tip
  }
 }
 for(let j=0;j<4;j++)g.rod(pt(j*1.57,.92,.24),pt(0,0,.83),.053,shade);
 g.put('drum',pt(0,0,.853),[.093*r,.093*r,.17*r],brass,2,frame)
}
function deck(g){
 for(const [r,z,h,c,m] of [[9.6,.24,.42,shade,2],[9.3,.69,.17,metal,2],[8.79,.88,.075,shadow,0],[8.46,.98,.065,'535b70',2],[6.78,1.055,.025,'31384e',2]]){
  g.put('drum',[64,0,z],[r,r,h],c,m)
 }
 for(const [r,z,lit] of [[8.97,.889,true],[8.26,1.052,false],[7.87,1.052,false],[5.71,1.08,true],[3.61,1.08,false]]){
  g.put('halo',[64,0,z],[r,r,2.3],lit?'ffc265':metal,lit?1:2)
 }
 for(let j=0;j<32;j++){
  const a=j*TAU/32;
  g.put('box',[64+7.38*cos(a),7.38*sin(a),1.06],[j%4?.19:.38,.067,.021],j%4?ivory:brass,2,basis(a,0,0));
  if(j%4===0){
   const lamp=[64+9.23*cos(a),9.23*sin(a),.76];
   g.put('drum',lamp,[.18,.18,.49],shade,2);
   g.put('oval',add(lamp,up,.451),[.143,.143,.102],blue,1)
  }
 }
 g.put('box',[64,0,1.088],[1.887,.32,.017],ivory,0);
 for(const k of [-1,1])g.put('box',[64+k*1.89,0,1.088],[.31,2.071,.017],ivory,0)
}
// Apollo-style EVA display. These are render-only forms, with no actors, pickups
// or saved state. Geometry lives in the existing per-renderer instance gallery.
const evaWhite=[1.33,1.32,1.28],evaFolds=[1.12,1.14,1.17],evaShadow='101023';
const flagAt=[81.12,1.54],poleHeight=2.47,clothW=1.524,clothH=.9144;
const suitGold=[1.38,.68,.117],suitRed=[1.22,.063,.049];
const smoothEVA=x=>x*x*(3-2*x);
function lunarForms(g){
 if(g.forms.has('evaFold'))return;
 const fine=!g.low;
 // One fixed drape. The upper edge is held by a crossbar in the vacuum.
 const sheet=(u,v,d=0)=>[
  d+sin(PI*u*.5)*(.042*sin(5.7*PI*u+.83*v)+.025*sin(11.2*u-5*v)+.013*sin(21.7*u+9.2*v))*(.16+.84*v)+.013*v*sin(u*29),
  .024+clothW*u-.019*v*sin(u*3.2),poleHeight-.034-clothH*v-.026*u-.011*v*sin(17*u+2.2*v)];
 const ruby=gridMesh(),white=gridMesh(),union=gridMesh(),count=fine?52:26;
 for(let k=0;k<13;k++){
  const part=k%2?white:ruby;
  if(k>6)part.grid(count,2,(u,v)=>sheet(.4*u,(k+v)/13));
  part.grid(count,2,(u,v)=>sheet(.4+.6*u,(k+v)/13))
 }
 union.grid(count,14,(u,v)=>sheet(.4*u,7*v/13));
 // Nine offset rows of 6/5 stars. Follow the cloth and show its reverse too.
 for(let j=0;j<9;j++)for(let k=0;k<6-(j%2);k++)for(const side of [-1,1]){
  const u=.4*(2*k+1+(j%2))/12,v=7*(j+1)/130,base=white.v.length/9;
  for(let i=-1;i<10;i++){
   const a=PI*i/5,r=i<0?0:i%2?.011:.0282;
   white.v.push(...sheet(u+r*sin(a)/clothW,v-r*cos(a)/clothH,.0052*side),side,0,0,0,0,0)
  }
  for(let i=0;i<10;i++)white.i.push(base,base+1+(side<0?i:(i+1)%10),base+1+(side<0?(i+1)%10:i))
 }
 g.prime('evaCrimson',ruby);g.prime('evaWhite',white);g.prime('evaUnion',union);
 // Shaped pressurised garments, pre-tessellated once on first lunar visit.
 const shell=gridMesh(),fabric=gridMesh(),tubes=gridMesh();
 const corner=x=>Math.sign(x)*abs(x)**.425;
 shell.grid(fine?14:8,fine?24:12,(u,v)=>{
  const a=(u-.5)*PI,b=TAU*v;
  return [corner(cos(a)*cos(b)),corner(cos(a)*sin(b)),corner(sin(a))]
 });
 g.prime('evaCase',shell);
 for(const side of [-1,1]){
  tubes.path(fine?22:12,fine?7:5,u=>[
   .181+.117*sin(PI*u)-.293*u**3,
   side*(.094+.166*u+.104*sin(PI*u*.79)),
   .321-.213*u-.14*sin(PI*u)
  ],.018,0);
  tubes.path(fine?16:10,5,u=>[.126-.275*u,side*(.161+.04*sin(PI*u)),.42+.241*sin(PI*u)],.017,0)
 }
 g.prime('evaLines',tubes);
 fabric.grid(fine?32:20,fine?16:10,(u,v)=>{
  const a=TAU*v,q=.55*cos(a*2)+.37*sin(3*a+u*5);
  const r=(.79+.19*sin(u*PI)**.48+.042*cos(u*TAU*6+.77*q)+.026*sin(u*TAU*3+q))*(1-.072*u);
  return [r*cos(a),r*sin(a),2*u-1]
 });
 // Paired lens patches share the same horizon vertices and rim.
 for(const lower of [false,true]){
  const lens=gridMesh();
  lens.grid(fine?40:22,fine?14:8,(u,v)=>{
   const b=(u-.5)*PI*.955;
   const skyline=-.12+.071*cos(2.46*b)+.022*sin(10*b)+.017*sin(18*b)-.011*sin(27*b);
   const a=skyline+(lower?-1.53-skyline:1.53-skyline)*v;
   return [.123+.176*cos(b)*cos(a),.2175*sin(b)*cos(a),.183*sin(a)]
  });
  g.prime(lower?'evaGlassBase':'evaGlassSky',lens)
 }
 g.prime('evaFold',fabric)
}
function lunarStandard(a,g){
 const [x,y]=flagAt,z=a.floor(x,y),o=[x,y,z],pole=[x,y,z+poleHeight];
 g.rod([x,y,z-.07],pole,.021,'c4c8ce');
 g.rod(pole,[x,y+1.565,z+poleHeight-.027],.012,'eceae3');
 for(const h of [.08,.13,1.17,1.486,2.42]){
  g.put('drum',[x,y,z+h],[.027,.027,.024],h===1.17?brass:metal,2)
 }
 for(const f of [.024,.47,1.02,1.528]){
  const tie=[x,y+f,z+poleHeight-.017*f];
  g.rod(tie,add(tie,up,-.049),.009,'d3ccbd')
 }
 g.rod([x+.002,y+.015,z+poleHeight-.029],[x+.002,y+1.553,z+poleHeight-.056],.009,'ede6da');
 g.put('oval',pole,.034,'d1c7a8',2);
 g.put('evaCrimson',o,1,[1.86,.093,.205]);
 g.put('evaWhite',o,1,[2.36,2.34,2.23]);
 g.put('evaUnion',o,1,[.143,.277,.88])
}

// Angles are in continuous strides. Each planted foot keeps its world position,
// then swings between two support points. The pressure suit has limited flexion.
const strideTime=1.17,contact=.297,moonG=1.62;
const evaAngle=q=>TAU*q/14-.72;
function lunarStride(a,t){
 const q=t/strideTime,phase=q-Math.floor(q),angle=evaAngle(q),yaw=angle+PI/2;
 const air=(phase-contact)*strideTime,duration=(1-contact)*strideTime;
 const sink=moonG*duration*strideTime*contact/(2*PI);
 const hop=phase<contact?-sink*sin(PI*phase/contact):moonG*.5*air*(duration-air);
 function track(b,side=0){
  const r=2.52-side*.139;
  const x=81.38+r*cos(b),y=2.53+r*sin(b);
  return [x,y,a.floor(x,y)]
 }
 const ground=track(angle);
 const pelvis=add(ground,up,.896+hop);
 const forward=[cos(yaw),sin(yaw),0],right=[-sin(yaw),cos(yaw),0];
 const legs=[];
 for(let i=0;i<2;i++){
  const side=i?1:-1,k=(q+2-i)%2,n=q-k;
  const u=Math.max(0,(k-contact)/(2-contact)),roll=sin(PI*u);
  const b=evaAngle(n+.5*contact+2*smoothEVA(u)),foot=track(b,side);
  const height=roll*(.096+.114*roll)+Math.max(hop,0);
  const ankle=add(foot,up,.137+height);
  const toe=b+PI/2+side*.08,dx=.105*cos(toe),dy=.105*sin(toe);
  const slope=(x,y)=>Math.atan2(a.floor(foot[0]+x,foot[1]+y)-a.floor(foot[0]-x,foot[1]-y),.21);
  const pitch=-.29*sin(TAU*u)*roll+(1-roll)*slope(dx,dy);
  const tilt=-(1-roll)*slope(-dy,dx);
  // Keep the heel and toe above the actual terrain triangles, including
  // when a boot straddles two different slopes in the coarse mobile field.
  if(height<.04){
   const sole=basis(toe,pitch,tilt);
   for(const x of [-.101,.05,.209])for(const y of [-.073,.073]){
    const dx=x*sole[0]+y*sole[3]-.137*sole[6],dy=x*sole[1]+y*sole[4]-.137*sole[7];
    const dz=x*sole[2]+y*sole[5]-.137*sole[8];
    ankle[2]=max(ankle[2],a.floor(foot[0]+dx,foot[1]+dy)-dz)
   }
  }
  const hip=add(pelvis,right,side*.133);
  const diff=sub(ankle,hip),length=hypot(...diff),axis=norm(diff);
  const d=axis[0]*forward[0]+axis[1]*forward[1],bend=norm(add(forward,axis,-d));
  const knee=add(add(hip,diff,.5),bend,sqrt(max(.001,.436*.436-length*length*.25)));
  legs.push({side,hip,knee,ankle,foot,pitch,angle:toe,tilt,stance:k<=contact})
 }
 return {pelvis,angle,yaw,legs,arms:[],phase,hop,wave:cos(PI*q),ground}
}
function moonShadows(a,g,pose){
 const ink='17162a';
 const floorPoint=(p)=>{
  let [x,y,z]=p;
  for(let i=0;i<2;i++){
   const h=(z-a.floor(x,y))/.44;x=p[0]+.17*h;y=p[1]+h
  }
  return [x,y,a.floor(x,y)+.011]
 };
 const segment=(p,q,r,cap=true)=>{
  const dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy);
  const count=Math.max(1,Math.ceil(d/.62)),yaw=Math.atan2(dy,dx);
  for(let i=0;i<count;i++){
   const u=(i+.5)/count,x=p[0]+dx*u,y=p[1]+dy*u;
   const step=.09,xc=cos(yaw)*step,ys=sin(yaw)*step,h=a.floor(x,y);
   const slope=Math.atan2(a.floor(x+xc,y+ys)-a.floor(x-xc,y-ys),2*step);
   const roll=-Math.atan2(a.floor(x-ys,y+xc)-a.floor(x+ys,y-xc),2*step);
   g.put('evaShade',[x,y,h+.013],[d*.5/count+(cap?r*.64:.008),r,.005],ink,0,basis(yaw,slope,roll))
  }
 };
 if(!g.forms.has('evaShade')){
  const shape=gridMesh();
  shape.grid(1,16,(u,v)=>[cos(TAU*v)*(u||.001),sin(TAU*v)*(u||.001),0]);
  g.prime('evaShade',shape)
 }
 const base=floorPoint(pose.pelvis),collar=floorPoint(add(pose.pelvis,up,.62));
 segment(base,collar,.352);
 segment(collar,floorPoint(add(pose.pelvis,up,.93)),.223);
 for(const {hip,knee,ankle,foot,stance,angle} of pose.legs){
  const mid=floorPoint(knee),boot=floorPoint(ankle);
  segment(floorPoint(hip),mid,.145);segment(mid,boot,.123);
  segment(boot,floorPoint([foot[0]+.19*cos(angle),foot[1]+.19*sin(angle),ankle[2]-.13]),.115);
  if(stance)g.put('evaShade',add(foot,up,.018),[.188,.127,.006],ink,0,basis(angle,0,0))
 }
 for(const [shoulder,elbow,palm] of pose.arms){
  const mid=floorPoint(elbow);
  segment(floorPoint(shoulder),mid,.121);segment(mid,floorPoint(palm),.1)
 }
 // The pole and flag cast a single fixed oblique silhouette on the regolith.
 const [x,y]=flagAt,z=a.floor(x,y);
 if(!g.forms.has('evaStandardShade')){
  const shape=gridMesh(),project=(dx,dy,h)=>{
   const p=floorPoint([x+dx,y+dy,z+h]);
   return [p[0]-x,p[1]-y,p[2]-z+.006]
  };
  shape.grid(2,29,(u,v)=>project((u-.5)*.047,0,v*poleHeight));
  shape.grid(10,15,(u,v)=>project(.042*sin(u*17.9)*v,u*clothW,poleHeight-v*clothH-.026*u));
  g.prime('evaStandardShade',shape)
 }
 g.put('evaStandardShade',[x,y,z],1,ink)
}

function surveyor(g,pose,t,detail){
 const {pelvis,yaw,angle,wave,phase,hop}=pose;
 const body=basis(yaw+.064*sin(PI*t/strideTime),-.079+.035*wave,.041*wave);
 function point(o,f,x,y,z){
  return [o[0]+f[0]*x+f[3]*y+f[6]*z,o[1]+f[1]*x+f[4]*y+f[7]*z,o[2]+f[2]*x+f[5]*y+f[8]*z]
 }
 const at=(x,y,z)=>point(pelvis,body,x,y,z);
 const caseAt=(x,y,z,size,c=evaWhite,m=0)=>g.put('evaCase',at(x,y,z),size,c,m,body);
 const oval=(o,size,color=evaWhite,mat=0,f=body)=>g.put('oval',o,size,color,mat,f);
 const band=(a,b,r,x,y,c,m=0)=>{
  const d=sub(b,a);g.rod(add(a,d,x),add(a,d,y),r,c,m)
 };
 const folded=(a,b,r)=>g.rod(a,b,r,evaFolds,0,'evaFold');
 // Pressurised tunic, waist restraint, PLSS and top oxygen package.
 caseAt(0,0,.037,[.17,.239,.129],evaFolds);
 caseAt(0,0,.345,[.187,.248,.26]);
 caseAt(.003,0,.118,[.187,.246,.034],'737884');
 caseAt(-.254,0,.354,[.115,.248,.326],evaFolds);
 caseAt(-.266,0,.723,[.097,.245,.061],evaWhite);
 caseAt(-.365,0,.371,[.015,.215,.211],evaWhite);
 caseAt(-.381,0,.521,[.006,.22,.017],'8b9399');
 caseAt(-.381,0,.195,[.006,.22,.016],'979ba3');
 if(detail){
  g.rod(at(-.239,.166,.755),at(-.263,.166,1.17),.0047,'525465');
  for(const side of [-1,1]){
   caseAt(-.26,side*.248,.36,[.104,.015,.294],'aab3ba',2);
   caseAt(-.38,side*.139,.336,[.008,.019,.263],'d1d1ca');
   caseAt(.062,side*.21,.425,[.063,.035,.193],'c7caca');
   caseAt(-.026,side*.235,.042,[.086,.037,.094],evaWhite);
   for(const z of [.299,.383]){
    g.rod(at(.157,.099*side,z),at(.216,.099*side,z),.034,'323847');
    g.rod(at(.211,.099*side,z),at(.225,.099*side,z),.024,side===1?'436b9a':'b44239')
   }
  }
  g.put('evaLines',pelvis,1,[1.37,1.25,.98],0,body)
 }
 // Instrument unit and the ribbed pressure collar.
 caseAt(.185,0,.469,[.071,.155,.086],'949fa9',2);
 caseAt(.254,0,.474,[.016,.148,.071],evaWhite);
 caseAt(.271,0,.488,[.008,.124,.037],'263548');
 if(detail)for(let i=-2;i<=2;i++)caseAt(.283,i*.044,.488,[.004,.012,.013],i===-2?suitRed:i===0?'93ebee':'c6beb2',i===0?1:0);
 g.rod(at(0,0,.537),at(0,0,.673),.195,'333846');
 g.rod(at(0,0,.585),at(0,0,.618),.214,'9cabb6');
 g.rod(at(0,0,.62),at(0,0,.646),.209,suitRed,0);
 // Reflective gold sun shield, dark gasket and white outer helmet shell.
 const head=at(.034,0,.812),mask=basis(yaw+.203*sin(angle*2+.27)+.091*wave,-.056+.091*sin(t*.96),-.046*wave);
 const h=(x,y,z)=>point(head,mask,x,y,z);
 oval(head,[.23,.241,.245],evaWhite,0,mask);
 oval(h(.097,0,-.008),[.17,.231,.201],'202334',0,mask);
 oval(h(.096,0,-.003),[.168,.223,.192],[.81,.44,.093],2,mask);
 g.put('evaGlassSky',head,1,suitGold,2,mask);
 g.put('evaGlassBase',head,1,[1.04,.37,.042],2,mask);
 if(detail){
  for(const side of [-1,1]){
   oval(h(.004,side*.23,-.007),[.07,.028,.073],'9ca5af',2,mask);
   oval(h(.002,side*.25,-.006),[.048,.018,.048],evaWhite,0,mask)
  }
  oval(h(.248,-.11,.088),[.013,.031,.014],'fff4bf',1,mask);
  oval(h(.253,-.08,.101),[.007,.015,.008],'f9d787',1,mask)
 }
 for(const {side,hip,knee,ankle,angle:toe,pitch,tilt} of pose.legs){
  folded(hip,knee,.146);folded(knee,ankle,.132);
  oval(knee,[.136,.132,.132],evaFolds);
  band(hip,knee,.155,.599,.718,suitRed);
  band(knee,ankle,.124,.72,.86,'b8bfc0',2);
  const boot=basis(toe,pitch,tilt);
  const sole=(x,z,size,c)=>g.put('evaCase',point(ankle,boot,x,0,z),size,c,0,boot);
  sole(.053,-.106,[.187,.116,.031],'303647');
  sole(.051,-.052,[.18,.113,.052],'aeb8b9');
  sole(.011,.021,[.126,.109,.083],evaFolds);
  if(detail){
   sole(.195,-.062,[.044,.112,.048],'7a8185');
   for(let i=-1;i<=2;i++)sole(i*.072,-.119,[.014,.117,.014],'555e68')
  }
  // A bent elbow swings opposite the leading leg. The arms stay clear of the pack.
  const swing=side*.51*wave+.12,fore=swing+.92+.113*sin(TAU*phase);
  const shoulder=at(.003,side*.302,.502);
  const elbow=point(shoulder,body,.304*sin(swing),side*(.086+.136*hop),-.304*cos(swing));
  const wrist=point(elbow,body,.266*sin(fore),side*.024,-.266*cos(fore));
  oval(shoulder,[.124,.126,.133]);
  folded(shoulder,elbow,.113);folded(elbow,wrist,.106);
  oval(elbow,[.104,.102,.105],evaFolds);
  band(shoulder,elbow,.122,.42,.56,suitRed);
  band(elbow,wrist,.104,.78,.89,'414956',2);
  band(elbow,wrist,.101,.89,.97,side===1?'4f6684':suitRed);
  const glove=basis(yaw+side*.12,fore-PI*.5-.12,side*.07);
  const palm=point(wrist,glove,.068,0,0);
  pose.arms.push([shoulder,elbow,palm]);
  oval(palm,[.097,.067,.073],evaWhite,0,glove);
  if(detail){
   for(let j=-1.5;j<=1.5;j++){
    oval(point(palm,glove,.076-.008*abs(j),j*.026,-.018),[.05,.016,.027],'acb4ba',0,glove)
   }
   oval(point(palm,glove,.043,-side*.056,.024),[.054,.024,.031],evaFolds,0,glove);
   const patch=point(shoulder,body,.021,side*.12,-.029);
   g.put('box',patch,[.053,.006,.036],'deddda',0,body);
   for(let n=-2;n<=2;n++)g.put('box',point(patch,body,0,side*.007,n*.014),[.052,.003,.0036],suitRed,0,body);
   g.put('box',point(patch,body,.027,side*.011,.017),[.025,.004,.019],'203581',0,body)
  }
 }
}
function moonVisit(a,g,v,t){
 const dist=hypot(v.eye[0]-81.38,v.eye[1]-2.53,v.eye[2]);
 if(dist>156)return;
 lunarForms(g);
 const pose=lunarStride(a,t);
 lunarStandard(a,g);
 surveyor(g,pose,t,dist<(g.low?14:31));
 if(dist<(g.low?38:63))moonShadows(a,g,pose)
}

const cfg={
 id:'moon',kind:1,name:['Moon','القمر'],color:'ffc152',start:[0,0,13.64],padZ:1.106,
 marks:[[64,0,1.11,6.36,'Base','القاعدة','pad']],
 hints:[['Land on the gold pad by the abandoned base','اهبط على المنصة الذهبية قرب القاعدة المهجورة']],
 reward:['Lunar jump complete · Fly freely','اكتملت قفزة القمر · يمكنك الاستكشاف بحرية'],
 sky:[{kind:0,at:[825,-127,132],r:125,tone:[.019,.352,.971]}],sun,floor,
 deck(x,y){return hypot(x-64,y)<9.63?1.106:null},
 shadows:[...modules.map(([x,y,r])=>[x,y+r*.61,r*.94,1.64*r,.89]),...power.map(([x,y])=>[x,y+3.42,4.11,4.21,.93]),[73,-28,6,11,.78],[65,1,11,12,.67]],
 build(a){
  for(let [x,y,r] of modules)a.hulls.push(hull(x,y,a.floor(x,y)+r*.37,r*1.14,r*1.14,r*.824));
  for(let [x,y] of power)a.hulls.push(hull(x,y,a.floor(x,y)+2.24,4.88,3.4,3.1));
  a.hulls.push(hull(74,-32,7.64,6.97,6.97,12.1),hull(88,-3,1.68,5,12.4,2.53),hull(103,-17,1.88,14,4.08,2.6));
  for(let i=0;i<(a.low?192:365);i++){
   const k=i*2.39996,d=16.+137.*rand(i,3),x=63+d*cos(k),y=d*sin(k),r=(.263+.9*rand(i,7))*(.31+.032*d);
   if(abs(y)<9||modules.some(([u,v,b])=>hypot(u-x,v-y)<b+3))continue;
   const z=a.floor(x,y)-.24*r;
   a.details.push({x,y,z,r,i});
   if(r>1.04)a.hulls.push(hull(x,y,z,r,r*.81,r*.79))
  }
 },
 draw(a,g,v,t){
  deck(g);
  moonVisit(a,g,v,t);
  modules.forEach(([x,y,r],i)=>habitat(g,x,y,a.floor(x,y),r,i));
  for(let k of [[82,-14,92,9],[82,-14,114,-21],[92,9,79,18]]){
   const [x,y,u,b]=k;
   g.rod([x,y,1.86],[u,b,1.86],1.951,metal);
   for(let i=0;i<9;i++){
    const m=i/9,n=m+.016;
    g.rod([x+(u-x)*m,y+(b-y)*m,1.86],[x+(u-x)*n,y+(b-y)*n,1.86],2.067,i%3?shade:brass)
   }
  }
  const z=a.floor(74,-32);
  g.put('drum',[74,-32,z+4.5],[2.01,2.01,5.02],metal,2);
  for(let i=0;i<6;i++){
   const rad=i*1.047;
   g.rod([74+5*cos(rad),-32+5*sin(rad),z-1.41],[74,-32,z+9.77],.26,shade)
  }
  dish(g,74,-32,z+10.11,6.53,.812);
  for(let [x,y,angle] of power){
   const z=a.floor(x,y);
   const f=basis(.42,0,angle);
   g.rod([x,y,z-1.31],[x,y,z+2.39],.19,brass);
   g.rod([x-1.8,y,z-.71],[x,y,z+1.77],.137,shade);
   g.rod([x+1.8,y,z-.71],[x,y,z+1.77],.137,shade);
   g.put('box',[x,y,z+2.4],[4.72,2.14,.13],shade,2,f);
   for(let k=-4;k<5;k++)for(let l=-2;l<=2;l++){
    if(rand(k+7*x,31*l)<.112&&x!==61)continue;
    const pt=add(add(add([x,y,z+2.4],f.slice(0,3),k*1.031),f.slice(3,6),.846*l),f.slice(6),.144);
    g.put('box',pt,[.483,.397,.039],(l+k)%3?'29478a':'1e2c55',2,f)
   }
  }
  for(let {x,y,z,r,i} of a.details){
   if(hypot(x-v.eye[0],y-v.eye[1])>61+r*31)continue;
   g.put('rock',[x,y,z],[r,r*.81,r*(.57+.42*rand(i,65))],i%2?'74768a':'99979d',0,basis(3*i,2.74*i,.67*i))
  }
 },
 fx(a,f,v,t){
  const z=a.floor(74,-32);
  const flicker=sin(t*4.7)>.75?.76:.164;
  f.spot([74,-32,z+11.5],.71,[1,.29,.078],flicker);
  for(let k=0;k<8;k++){
   let p=k*TAU/8;
   f.spot([64+9.23*cos(p),9.23*sin(p),1.26],.48,azure,.67)
  }
 }
};
export const create=s=>new Surface(s,cfg);

export const prepare=s=>preview(s,cfg);
