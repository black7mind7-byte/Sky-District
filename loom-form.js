// Local metres, +X points at the viewer, +Z toward the suspension point.
// Mirrored articulated legs, machined bearings and separate vented armour skins.
const TAU=Math.PI*2;
const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t];
const sub=(a,b)=>add(a,b,-1),scale=(v,k)=>[v[0]*k,v[1]*k,v[2]*k];
const norm=v=>scale(v,1/(Math.hypot(...v)||1));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const mix=(a,b,t)=>add(a,sub(b,a),t);
const wheel=(x,y,a)=>add(scale(x,Math.cos(a)),y,Math.sin(a));
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const sin=Math.sin,cos=Math.cos;
export function colours(kind){
 const darker=['040710','0b1019','172339','26354b','596a7c','94b3cd','422733','934357'];
 const widow=['050209','0c0911','1c1723','332231','564856','9d8899','461020','92243a'];
 const corona=['02080d','081118','102330','183342','446378','9dafb5','4d2a11','b87a29'];
 const active=[['02cfff','ff0523','9912ff','b9ecff'],['ff021a','ff1423','ff174d','ffc4a5'],['ff9304','00e6ff','fa4803','fff8bb']][kind];
 return [...[darker,widow,corona][kind],...active,'f80420','000106','ff5200','ffedcc'].map((s,i)=>[0,2,4].map(n=>parseInt(s.slice(n,n+2),16)).concat(i===13?92:i>=8?255:0))
}
export function forge(kind=0){
 const tri=[],pivots=[[0,0,0]],joints=[];
 const red=kind===1,sun=kind===2,night=!kind;
 let part=0;
 const face=(k,a,b,c)=>tri.push([part,k,a,b,c]);
 const quad=(k,a,b,c,d)=>{face(k,a,b,c);face(k,a,c,d)};
 function rings(rows,paint,wrap=true){
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i],n=a.length;
   for(let j=0;j<(wrap?n:n-1);j++){
    const u=(j+1)%n,c=typeof paint==='function'?paint(i-1,j):Array.isArray(paint)?paint[i-1]:paint;
    if(a[j]!==a[u])face(c,a[j],a[u],b[j]);
    if(b[j]!==b[u])face(c,b[j],a[u],b[u])
   }
  }
 }
 function axis(v,reference=X){
  const d=norm(v),r=norm(cross(d,Math.abs(dot(d,reference))>.965?Y:reference));
  return [norm(cross(r,d)),r]
 }
 function tube(a,b,profile,ink,n=8,ratio=1){
  const [u,v]=axis(sub(b,a)),rows=[];
  for(const [t,r] of profile){
   const mid=mix(a,b,t);
   rows.push(Array.from({length:n},(_,i)=>r?add(mid,wheel(u,scale(v,ratio),TAU*(i+.25)/n),r):mid))
  }
  rings(rows,ink)
 }
 const wire=(a,b,r,k,n=4)=>tube(a,b,[[0,r],[1,r]],k,n);
 const line=(points,r,k,n=4)=>{for(let i=1;i<points.length;i++)wire(points[i-1],points[i],r,k,n)};
 const geom=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
 const sphere=(o,r,k,n=12,m=8)=>{
  const rows=geom(m+1,(v,j)=>{
   const a=v*Math.PI-Math.PI/2;
   if(!j||j===m)return Array(n).fill(add(o,Z,r[2]*sin(a)));
   return Array.from({length:n},(_,i)=>add(o,[r[0]*cos(a)*cos(i*TAU/n),r[1]*cos(a)*sin(i*TAU/n),r[2]*sin(a)]))
  });
  rings(rows,k)
 };
 // Plates have a recessed dark seam, a cut chamfer and a raised crown.
 function plate(points,k=2,bevel=.036,shine=4){
  let mid=points.reduce((a,b)=>add(a,b),[0,0,0]).map(x=>x/points.length);
  let n=norm(cross(sub(points[1],points[0]),sub(points.at(-1),points[0])));
  if(n[0]<0)n=scale(n,-1);
  const ring=(shrink,h)=>points.map(q=>add(mix(q,mid,shrink),n,h*bevel));
  const a=ring(0,-1.25),b=ring(.018,0),c=ring(.095,.59),d=ring(.22,.65);
  rings([a,b,c,d,Array(a.length).fill(add(mid,n,.94*bevel))],[0,shine,k,k]);
 }
 function pivot(p,r,side,detail=0){
  const d=norm([1,.29*side,.074]),a=add(p,d,-.99*r),b=add(p,d,.89*r);
  const R=profile=>profile.map(([t,x])=>[t,r*x]);
  tube(a,b,R([[0,0],[.10,.78],[.26,1.03],[.72,1.02],[.83,.94],[.88,.86],[.91,.63],[.90,.52],[.98,.47],[1,.31],[1,0]]),[0,2,1,3,4,2,0,3,2,0],detail?12:8);
  if(!detail)return;
  const [u,v]=axis(d);
  for(let i=0;i<4;i++){
   const o=add(add(b,d,-.157*r),wheel(u,v,i*TAU/4+.21),.734*r);
   tube(o,add(o,d,.037*r),[[0,.064*r],[1,0]],5,5)
  }
 }
 // A cubic segment carries several overlapping blades. The cross-section is asymmetric.
 function path(a,b,c,d){
  return (t,u=0,v=0)=>{
   const A=mix(a,b,t),B=mix(b,c,t),C=mix(c,d,t),i=mix(A,B,t),j=mix(B,C,t);
   const [f,r]=axis(sub(j,i));
   return add(add(mix(i,j,t),f,u),r,v)
  }
 }
 const bladeProfile=[[1,-.17],[.76,.65],[.39,.95],[.11,1],[-.67,.79],[-.94,.37],[-1,-.24],[-.59,-.81],[.11,-1],[.46,-.92],[.81,-.69]];
 function armour(at,profile,k,edge=4){
  const rows=profile.map(([t,r,w=1,offset=0,slant=0])=>{
   if(!r)return Array(11).fill(at(t,offset));
   return bladeProfile.map(([u,v])=>at(t+v*slant,u*r+offset,v*r*w));
  });
  rings(rows,(i,j)=>i===0||i===rows.length-2?1:j===1||j===8?edge:j===2||j===7?1:j===3||j===6?0:j===4||j===5?1:j===0?k:Math.max(1,k-1))
 }
 function bolt(p,r=.026){
  tube(p,add(p,X,.014),[[0,r],[.71,r],[1,.79*r],[1,.39*r],[.7,0]],[1,4,3,0],6)
 }
 function filament(at,rows,k,r=.017){
  const p=rows.map(a=>at(...a));
  line(p,r*1.85,0,4);
  line(p.map(v=>add(v,X,r*1.19)),r,k,4)
 }
 // An inset panel follows the curvature of the mantle. It is the canvas for
 // the pulsing hourglass or the eclipse corona in both shaders.
 const z0=red?1.51:sun?1.31:1.42,ry=red?1.256:sun?1.64:1.42,rz=red?1.79:sun?1.58:1.39;
 const high=z0+rz+(red?.46:sun?.28:.06),cx=-.57;
 const dome=(a,h,pad=0)=>{
  const v=sin(h),w=cos(h)*((red||sun)?1-.26*Math.max(v,0):1);
  return [cx+(1.19+pad)*cos(a)*w,(ry+pad)*sin(a)*w,z0+(rz+pad)*v+(red?.46:sun?.28:.06)*Math.max(0,v)**7]
 };
 const bodyRows=geom(16,v=>Array.from({length:26},(_,i)=>dome(i*TAU/26,(v-.5)*Math.PI)));
 rings(bodyRows,0);
 const pad=red?.82:sun?.872:0;
 if(!night){
  const xy=(y,z,h=0)=>[.75-.25*(y*y+z*z)+h,y,z0+z];
  const ys=red?.755:.88,zs=red?1.12:.88;
  const screen=(a,r,h=0)=>xy(ys*r*cos(a),zs*r*sin(a),h);
  let rows=geom(9,r=>Array.from({length:48},(_,j)=>screen(TAU*j/48,.001+r*.995)));
  rings(rows,13);
  const rim=[[.992,-.003],[1.014,.029],[1.024,.043],[1.061,.044],[1.085,.034],[1.126,-.055],[1.14,-.18]];
  rings(rim.map(([r,h])=>Array.from({length:48},(_,j)=>screen(TAU*j/48,r,h))),[0,7,2,6,1,0]);
 }
 // Independent contour panels leave the inset visible. Chamfer normals break up the sky reflections.
 function tile(a,b,h,g,s,i,j){
  const u=(v,w,extra=.078)=>{
   const lat=h+(g-h)*w;
   const seam=(.042*(2*w-1)+.06*sin(Math.PI*w))*s;
   return dome((a+(b-a)*v)*s+seam,lat,extra+.028*sin(v*Math.PI)*sin(w*Math.PI))
  };
  let A=[[.02,.10],[.2,.012],[.93,.017],[.984,.18],[.98,.78],[.8,.981],[.19,.994],[.036,.86]];
  const rr=(k,r)=>A.map(([x,y])=>u(.5+(x-.5)*k,.5+(y-.5)*k,r));
  const inner=rr(.88,.113),centre=u(.5,.5,.138);
  rings([rr(.992,.006),rr(.989,.074),rr(.947,.104),inner,Array(8).fill(centre)],
    (row,index)=>row===0?0:row===1?index<3?2:4:row===2?3:(i+j)%3===0?1:2);
  if(i<3&&j<4){
   let side=u(.18,.24,.153);bolt(side,.023);
   if(i===1||(j===2&&i===0)){
    const track=[u(.16,.779,.135),u(.51,.78,.177),u(.69,.69,.169),u(.842,.69,.144)];
    line(track,.022,0);line(track.map(q=>add(q,X,.017)),.012,night?(j%2?8:10):7)
   }
  }
 }
 const lat=[-1.5,-.85,-.42,.097,.61,1.06,1.55];
 for(const s of [-1,1]){
  for(let j=0;j<6;j++){
   const a=[.016,.51,1.04,1.61,2.27,Math.PI];
   for(let i=0;i<5;i++){
    if(!night&&!i&&j>=1&&j<=4)continue;
    tile(a[i],a[i+1]-.008,lat[j]+.006,lat[j+1]-.006,s,i,j)
   }
  }
  if(night){
   const pathA=geom(13,t=>dome(.029*s,-.75+1.92*t,.189));
   line(pathA,.034,0);line(pathA.map(x=>add(x,X,.026)),.016,9);
   const optic=geom(8,t=>dome((.76+t*.46)*s,-.31+.32*t,.16));
   line(optic,.074,0);line(optic.map(x=>add(x,X,.042)),.037,8);
   line(geom(7,t=>dome((.52+t*.41)*s,.46+.108*t,.177)),.022,10)
  }else{
   // Long interleaved, swept fins frame the small central light.
   for(let i=0;i<4;i++){
    const lo=-1.41+i*.59,arm=.17+.22*i;
    const p=path([.046,arm*s,z0+lo-.16],[.54,(arm+.53)*s,z0+lo+.19],
      [.64,(1.04+.14*sin(i))*s,z0+lo+.54],[.39,(1.43-.14*i)*s,z0+lo+1.29]);
    armour(p,[[0,0],[.19,.123,1.38],[.46,.194,1.24],[.68,.14,1.31],[.87,.064,1.41],[1,0]],2,red?6:7);
    filament(p,[[.32,.188,.04*s],[.53,.19,.06*s],[.64,.163,.04*s],[.83,.088,.02*s]],red?9:7,.012)
   }
   const front=(y,z)=>[.802-.25*(y*y+z*z),s*y,z0+z];
   const k=red?12:8;
   for(let n=0;n<3;n++){
    const h=-.61+n*.55;
    line([front(.75,h),front(.85,h+.06),front(.97,h-.02),front(1.05,h+.1)],.012,k)
   }
   const crest=path([-.051,s*1.23,z0+.28],[.016,s*1.09,z0+1.02],[-.38,s*.37,high-.51],[cx,0,high+.142]);
   armour(crest,[[0,0],[.22,.162,1.35],[.48,.13,1.72],[.79,.077,1.62],[1,0]],3,4)
  }
 }
 const core=[.744,0,z0];
 const top=[cx,0,high+.43];
 tube([cx,0,high-.44],top,[[0,.37],[.32,.25],[.46,.225],[.5,.235],[.526,.235],[.55,.19],[.64,.15],[.68,.164],[.71,.16],[.8,.083],[.95,.049],[1,.032]],[1,3,4,8,1,4,2,8,1,3,0],14);
 for(let j=0;j<12;j++){
  const r=wheel(X,Y,TAU*j/12);
  wire(add(add(top,Z,-.5),r,.217),add(add(top,Z,-.262),r,.126),.013,4)
 }
 // A narrower segmented thorax, recessed lenses and hooked, split mandibles.
 sphere([.25,0,-.165],[1.06,.81,.65],1,14,9);
 sphere([1.08,0,-.529],[.735,.765,.68],0,12,8);
 sphere([1.52,0,-.71],[.573,.645,.575],2,16,11);
 for(const s of [-1,1]){
  const m=(x,y,z)=>[x,s*y,z];
  const k=night?10:red?8:7;
  plate([m(1.02,.036,.417),m(1.53,.05,.159),m(1.956,.037,-.41),m(2.104,.035,-.688),m(2.074,.171,-.507),m(1.912,.408,-.374),m(1.78,.481,-.129),m(1.34,.477,.247)],2,.082);
  plate([m(1.83,.424,-.314),m(1.826,.623,-.5),m(1.407,.755,-.42),m(.92,.848,.016),m(.84,.618,.316),m(1.197,.462,.273),m(1.56,.515,.128)],3,.059);
  plate([m(.176,.048,.528),m(.77,.06,.531),m(1.29,.217,.297),m(1.308,.476,.248),m(.958,.61,.341),m(.644,.731,.26),m(.226,.558,.32)],2,.077);
  const channel=[m(1.834,.445,-.226),m(1.622,.521,.047),m(1.4,.648,.104),m(1.094,.779,.261)];
  line(channel,.051,0);line(channel.map(q=>add(q,X,.035)),.023,k);
  for(const [x,y,z,r] of [[2.057,.164,-.729,.126],[1.98,.369,-.628,.089],[1.888,.504,-.522,.062],[1.993,.316,-.853,.056]]){
   const p=m(x,y,z),n=norm(m(1,y*.84,.045));
   tube(add(p,n,-.14),add(p,n,.093),[[0,r*1.5],[.31,r*1.42],[.58,r*1.25],[.71,r*1.32],[.84,r*1.25],[.9,r*1.06],[.86,r*.89]],[0,1,4,3,1,0],11);
   sphere(add(p,n,.04),[.76*r,r,r],sun?14:12,10,6);
   sphere(add(add(p,n,.04+.72*r),Z,r*.27),[.13*r,r*.26,r*.28],sun?15:11,6,4)
  }
  const a=m(1.66,.439,-.929),b=m(2.07,.622,-1.297),c=m(2.298,.287,-1.727);
  pivot(a,.131,s);
  const claw=path(a,m(2.04,.849,-1.046),m(2.1,.581,-1.58),c);
  armour(claw,[[0,.096],[.22,.158],[.308,.146],[.46,.092],[.63,.067],[.822,.034],[1,0]],3,5);
  filament(claw,[[.19,.15,0],[.287,.148,.014],[.37,.12,.025]],k,.009);
  const fang=path(m(1.983,.136,-1.01),m(2.082,.162,-1.113),m(2.129,.196,-1.203),m(2.205,.096,-1.353));
  armour(fang,[[0,.111],[.36,.082],[.69,.056],[1,0]],1,3);
  for(let i=0;i<3;i++){
   const A=m(1.644-.185*i,.52+.084*i,-.96+.106*i),B=m(1.89-.158*i,.48+.085*i,-1.29+.088*i);
   tube(A,B,[[0,.097],[.46,.065],[1,0]],[1,3],6)
  }
 }
 // Eight different planforms, bilaterally mirrored. The distal plate and blade
 // continue around the knee on a sweeping curve instead of a straight rod.
 for(const s of [-1,1])for(let j=0;j<4;j++){
  const xy=([x,y,z])=>[x,s*y*(red?1.065:1),z];
  const root=xy([-.27+.403*j,.704,.21-.201*j]);
  const near=xy([[-.65,1.634,1.055],[-.02,1.75,.537],[.676,1.81,-.152],[1.45,1.479,-.635]][j]);
  const A=xy([[-1.067,2.276,2.381],[-.264,2.913,1.205],[.876,3.052,.139],[2.114,2.207,-.509]][j]);
  const B=xy([[-.939,3.619,1.55],[-.211,4.125,.332],[1.218,3.956,-1.02],[2.54,2.868,-1.98]][j]);
  const D=xy([[-.589,4.134,.042],[.296,4.91,-1.457],[1.83,4.169,-3.279],[3.1,2.277,-3.896]][j]);
  if(red){A[2]+=.69-.151*j;B[2]+=.22-.18*j;D[2]-=.282}
  if(sun){A[2]+=.31-.069*j;A[1]*=.929;D[1]*=.94;B[1]*=.977}
  if(night){A[2]-=.164;D[1]*=.959;D[2]+=.22}
  const k=red?8:sun?9:j<2?8:9;
  pivot(root,.207,s,1);
  const a=pivots.length;
  part=a;pivots.push(root);
  // Twin flex cables behind a ribbed cylindrical inner joint.
  const tend=path(root,add(mix(root,near,.37),Z,-.176),add(mix(root,near,.73),Z,-.09),near);
  armour(tend,[[0,.147],[.21,.232,.76],[.48,.149,.931],[.81,.11,.81],[1,.115]],2,3);
  for(let ii of [-1,1]){
   const cable=geom(6,t=>tend(.03+t*.94,.114+.049*sin(t*Math.PI),ii*(.108+sin(t*Math.PI)*.083)));
   line(cable,.027,ii===1?6:0,5);
   line(cable.map(p=>add(p,X,.018)),.009,ii===1?7:4)
  }
  for(let x of [.28,.375,.676]){
   const r=x>.5?.125:.181;
   tube(tend(x),tend(x+.064),[[0,.92*r],[.26,r],[.75,r],[1,.91*r]],[3,2,0],7,.76)
  }
  pivot(near,.151,s);
  const bridge=path(near,add(mix(near,A,.3),Z,.05),add(mix(near,A,.7),Z,.027),A);
  tube(near,A,[[0,.088],[.32,.118],[.57,.089],[1,.092]],[1,3,0],7);
  for(const z of [-1,1]){
   line(geom(4,t=>bridge(t,.054,z*(.113+.041*sin(t*Math.PI)))),.025,z===1?3:6,5)
  }
  armour(bridge,[[.1,.077,.75],[.27,.107,1.27,.025,-.056],[.62,.142,1.22,.032,.041],[.79,.172,1.22,.023,.025],[.885,.108,1.31,.016],[.99,.068]],2,4);
  filament(bridge,[[.303,.134,-.04],[.465,.162,-.041],[.539,.178,-.01],[.744,.189,0]],red?12:sun?7:10,.013);
  bolt(bridge(.726,.174,.076));
  const b=pivots.length;
  pivots.push(A);part=b;
  const knee=A,toe=D;
  const b1=add(mix(A,B,.275),[.018,s*.125,.212]);
  const b2=add(mix(A,B,.81),[.086,s*.076,.07]);
  const cap=path(A,b1,b2,B);
  // The overhanging spine is one continuous blade with a copper underside.
  armour(cap,[[-.079,.03],[.096,.164,1.08,0,.046],[.18,.218,1.25,.024,-.036],
    [.41,.234,1.42,.038,-.085],[.68,.191,1.23,.026,.053],[.896,.098,.978,.021],[1.02,.058]],2,4);
  const sign=j>0?s:-s;
  const capFace=(t,e)=>cap(t,.23+sin(t*Math.PI)*.052,e*sign);
  plate([capFace(.176,0),capFace(.297,-.165),capFace(.54,-.173),capFace(.713,-.044),capFace(.646,.065),capFace(.365,.132),capFace(.284,.095)],3,.033,4);
  filament(cap,[[.277,.288,.088*sign],[.444,.305,.102*sign],[.556,.307,.086*sign],[.65,.274,.033*sign],[.791,.18,.024*sign]],k,.018);
  bolt(capFace(.422,-.042));bolt(capFace(.536,-.02),.016);
  for(const t of [.319,.373,.427,.481]){
   const x=cap(t,.199,-.187*sign),y=cap(t+.092,.167,-.254*sign);
   wire(x,y,.017,0)
  }
  const thorn=path(cap(.13,.083,-.04*s),cap(.36,.093,.319*s),cap(.58,.041,.344*s),cap(.961,.023,.32*s));
  armour(thorn,[[0,0],[.27,.109,1.44],[.58,.072,1.67],[1,0]],1,sun?7:3);
  line(geom(4,t=>thorn(t*.71+.15,.075,.076*s)),.008,sun?7:4);
  if(red){
   const barb=path(cap(.311,.061,.13*s),cap(-.01,.067,.229*s),cap(-.143,.09,.199*s),cap(-.295,.04,.186*s));
   armour(barb,[[0,.081],[.38,.089,1.8],[1,0]],1,6)
  }
  pivot(A,.22,s,1);
  pivot(B,.139,s,0);
  const dir=j===3?.31:j===2?.259:.227;
  const cusp=path(B,add(mix(B,D,.314),[.039,s*dir,.221]),add(mix(B,D,.716),[.097,s*dir,-.053]),D);
  armour(cusp,[[0,.096],[.115,.128,1.19],[.276,.115,1.28],[.461,.087,1.19],
    [.648,.066,1.11],[.818,.038,1.04],[.932,.014],[1,0]],2,4);
  armour(cusp,[[.041,.07],[.142,.151,1.366,.026,-.045],[.254,.156,1.13,.024,.077],
    [.36,.13,1.04,.022,.021],[.57,0,1,.04]],2,3);
  filament(cusp,[[.164,.169,-.054*s],[.261,.177,-.051*s],[.339,.157,.008*s],[.49,.096,.016*s],[.663,.066,0]],k,.014);
  line(geom(5,t=>cusp(.56+.387*t,.025,-s*.065*(1-t))),.007,red?9:sun?8:4);
  joints.push({a,b,j,s,root,knee,toe});part=0;
 }
 return {tri,pivots,joints,thread:top,core,mask:[2.099,0,-.705]}
}
