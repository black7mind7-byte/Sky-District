// The same metre-scale lofts drive WebGL, the editor bake and collision.
// Local +Y faces the street. Z is the elevation, from the finished pavement.
export const pi=Math.PI,tau=pi*2,cs=Math.cos,sn=Math.sin;
export const sum=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f];
export const dif=(a,b)=>sum(a,b,-1);
export const unit=a=>{let k=1/(Math.hypot(...a)||1);return a.map(x=>x*k)};
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const lerp=(a,b,t)=>a+(b-a)*t;
export const runs=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
export const rnd=i=>{let n=Math.sin(i*88.791+21.34)*3679.856;return n-Math.floor(n)};
export const color=(rgb,k=0)=>[rgb>>16&255,rgb>>8&255,rgb&255,k];
export const ink={
 steel:color(0x59637d),edge:color(0xc7cedc),white:color(0xf7f0ef),black:color(0x1c2233),iron:color(0x333b4c),
 alloy:color(0x868398),copper:color(0xbf6846),brass:color(0xdeb373),bark:color(0x644144),
 cyan:color(0x1ba9d2,1),violet:color(0x9655ca,1),coal:color(0x394868,1),silk:color(0x465888,1),
 shop:color(0xffcb81,2),ember:color(0xcf3b38,1),ruby:color(0x510f21),jade:color(0x234b55),
 ice:color(0x32ebff,3),vio:color(0xd17dff,3),peach:color(0xffcf86,3),red:color(0xff192c,3),milk:color(0xf7fbff,3),
 blue:color(0x2786ff,3),coral:color(0xff4e92,3),laser:color(0xff0920,4),
 moss:color(0x417c57,5),leaf:color(0x97d468,5),lilac:color(0xf77bdc,5),berry:color(0xb83f91,5),
 deck:color(0x777d96,6),slate:color(0x343945,6)
};
export function ellipse(x,y,z,w,d,n,a=0){
 const row=[];for(let i=0;i<n;i++){const u=i*tau/n;row.push([x+cs(a)*w*.5*cs(u)-sn(a)*d*.5*sn(u),y+sn(a)*w*.5*cs(u)+cs(a)*d*.5*sn(u),z])}return row
}
export function rect(x,y,z,w,d,r=0,n=1,a=0){
 const row=[],c=cs(a),s=sn(a);
 r=Math.min(w*.495,d*.495,r);
 for(let i=0;i<4;i++)for(let j=0;j<=(r?n:0);j++){
  const ang=(i+j/n)*pi*.5;
  const u=(i===0||i===3?1:-1)*(w*.5-r)+cs(ang)*r,v=(i<2?1:-1)*(d*.5-r)+sn(ang)*r;
  row.push([x+c*u-s*v,y+s*u+c*v,z]);
 }
 return row
}
export class Form{
 constructor(lod=0,solid=false){
  this.lod=lod;this.fine=lod===0;this.mid=lod<=1;this.near=lod<3;this.physical=solid;
  // The collision bake remains identical. Only visible curved skins use the finer tessellation.
  this.arc=(solid?[36,16,10,6]:[48,22,12,6])[lod];this.detail=(solid?[4,2,1,1]:[6,3,1,1])[lod];
  this.V=[];this.I=[];this.hulls=[];this.pads=[];
 }
 vertex(p,n,s,t,m){
  const v=this.V;v.push(p[0],p[1],p[2],n[0],n[1],n[2],s,t,m[0],m[1],m[2],m[3]);return v.length/12-1
 }
 tri(a,b,c,m){
  const n=unit(cross(dif(b,a),dif(c,a)));
  if(!dot(n,n))return;
  this.I.push(this.vertex(a,n,0,0,m),this.vertex(b,n,1,0,m),this.vertex(c,n,1,1,m))
 }
 face(a,b,c,d,m,u=0,t=0,U=Math.hypot(...dif(b,a)),T=Math.hypot(...dif(d,a))){
  const n=unit(cross(dif(b,a),dif(d,a)));
  if(!dot(n,n))return;
  const k=this.vertex(a,n,u,t,m);this.vertex(b,n,U,t,m);this.vertex(c,n,U,T,m);this.vertex(d,n,u,T,m);
  this.I.push(k,k+1,k+2,k,k+2,k+3)
 }
 cap(row,m,up=true){
  const q=this.V.length/12;
  const normal=unit(cross(dif(row[1],row[0]),dif(row.at(-1),row[0]))).map(x=>up?x:-x);
  for(const v of row)this.vertex(v,normal,v[0],v[1],m);
  for(let j=1;j<row.length-1;j++)this.I.push(q,q+j+Number(!up),q+j+Number(up));
 }
 // Each pair of sections is convex. Keep the walkable cap separate from
 // ornamental skins, so an open arch is never spanned by the collision.
 hull(bottom,top){
  if(this.physical)this.hulls.push([bottom,top]);
 }
 shell(rows,m,solid=false,caps=true,smooth=true){
  if(solid&&this.physical)for(let j=1;j<rows.length;j++)this.hull(rows[j-1],rows[j]);
  if(this.physical)return;
  const N=rows[0].length,alt=m[3]===1||m[3]===2,up=rows.at(-1)[0][2]>=rows[0][0][2];
  if(caps){this.cap(rows[0],caps===true?m:caps,!up);this.cap(rows.at(-1),caps===true?m:caps,up)}
  const lengths=[0];for(let i=0;i<N;i++)lengths.push(lengths[i]+Math.hypot(...dif(rows[0][(i+1)%N],rows[0][i])));
  // A single continuous texture coordinate wraps the entire curtain wall.
  let perimeter=0;for(const l of rows)perimeter=Math.max(perimeter,l.reduce((s,a,k)=>s+Math.hypot(...dif(a,l[(k+1)%N])),0));
  const bay=m[3]===2?1.39:.907;
  const scale=alt?Math.max(1,Math.round(perimeter/bay))*bay/lengths[N]:1;
  let prior=0;
  for(let j=1;j<rows.length;j++){
   const a=rows[j-1],b=rows[j],normals=[];
   for(let i=0;i<N;i++)normals.push(unit(cross(dif(a[(i+1)%N],a[i]),dif(b[i],a[i]))));
   const blend=(p,q)=>smooth&&dot(p,q)>.71?unit(sum(p,q)):p;
   for(let i=0;i<N;i++){
    const r=(i+1)%N,n=normals[i],na=blend(n,normals[(i+N-1)%N]),nb=blend(n,normals[r]);
    const u=lengths[i]*scale,v=lengths[i+1]*scale;
    const k=this.vertex(a[i],na,u,a[i][2],m);
    this.vertex(a[r],nb,v,a[r][2],m);this.vertex(b[r],nb,v,b[r][2],m);this.vertex(b[i],na,u,b[i][2],m);
    // Only join the light normals along tangent sections of a curved shell.
    if(smooth&&this.mid&&j>1){
     let low=prior+i*48,here=k*12;
     for(const side of [0,1]){
      const prev=low+39-side*12,cur=here+side*12+3,A=this.V;
      let dp=0;for(let t=0;t<3;t++)dp+=A[prev+t]*A[cur+t];
      if(dp>.91){let f=1/Math.sqrt(2+2*dp);for(let t=0;t<3;t++)A[prev+t]=A[cur+t]=(A[prev+t]+A[cur+t])*f}
     }
    }
    this.I.push(k,k+1,k+2,k,k+2,k+3)
   }
   prior=this.V.length-N*48;
  }
 }
 box(m,x,y,z,w,d,h,hit=false,r=0,a=0){
  if(this.physical&&!hit)return;
  const shape=e=>rect(x,y,z+e*h/2,w,d,r,this.detail,a);
  this.shell([shape(-1),shape(1)],m,hit,m[3]===1||m[3]===2?ink.iron:true,!!r)
 }
 drum(m,x,y,z,w,d,h,hit=false,n=this.arc){
  if(this.physical&&!hit)return;
  const shape=e=>ellipse(x,y,z+e*h/2,w,d,n);
  this.shell([shape(-1),shape(1)],m,hit,m[3]===1||m[3]===2?ink.iron:true)
 }
 // Flush strips bonded to a solid backing. The guide is the normal of
 // that surface. A continuous two-sided ribbon needs no hidden backs,
 // internal end caps or overlapping edge walls.
 inlay(m,path,w,guide=[0,0,1]){
  if(this.physical||path.length<2)return;
  const n=path.length-1;
  let left,right,travel=0;
  for(let i=0;i<=n;i++){
   const u=i/n,p=path[i],T=unit(dif(path[Math.min(n,i+1)],path[Math.max(0,i-1)]));
   let ref=typeof guide==='function'?guide(u,p):guide;
   if(Math.abs(dot(T,ref))>.989)ref=Math.abs(T[1])<.86?[0,1,0]:[1,0,0];
   const U=unit(cross(ref,T)),N=cross(T,U);
   const width=typeof w==='function'?w(u):w;
   if(i)travel+=Math.hypot(...dif(p,path[i-1]));
   const a=this.vertex(sum(p,U,-width*.5),N,0,travel,m);
   const b=this.vertex(sum(p,U,width*.5),N,width,travel,m);
   if(i)this.I.push(left,right,b,left,b,a);
   left=a;right=b
  }
 }
 // Rectangular swept profile following a curve, optionally tapered in both axes.
 sweep(m,path,w,h,guide=[0,0,1],closed=false){
  if(path.length<2)return;
  const width=t=>typeof w==='function'?w(t):w;
  const depth=t=>typeof h==='function'?h(t):h;
  if(this.physical&&(Math.max(width(0),width(.5))<.345||Math.max(depth(0),depth(.5))<.25))return;
  if(this.lod===3){
   let last;
   for(let j=0;j<path.length;j++){
    const p=path[j],i=j/(path.length-1),t=unit(dif(path[Math.min(path.length-1,j+1)],path[Math.max(0,j-1)]));
    const f=typeof guide==='function'?guide(i,p):guide;
    let u=unit(cross(f,t));if(dot(u,u)<.01)u=unit(cross([1,0,0],t));
    const v=unit(cross(t,u)),dx=(typeof w==='function'?w(i):w)*.61,dy=(typeof h==='function'?h(i):h)*.61;
    const row=[sum(p,u,-dx),sum(p,u,dx),sum(p,v,-dy),sum(p,v,dy)];
    if(last){this.face(last[0],last[1],row[1],row[0],m);this.face(last[2],last[3],row[3],row[2],m)}
    last=row
   }
   return
  }
  let first,last,prior,travel=0;
  for(let i=0;i<path.length;i++){
   const p=path[i],k=path.length-1,s=i/k;
   const T=unit(dif(path[i===k?(closed?1:k):i+1],path[i===0?(closed?k-1:0):i-1]));
   let ref=typeof guide==='function'?guide(s,p):guide;
   if(Math.abs(dot(T,ref))>.985)ref=Math.abs(T[1])<.9?[0,1,0]:[1,0,0];
   const U=unit(cross(ref,T)),V=cross(T,U);
   const dx=(typeof w==='function'?w(s):w)*.5,dy=(typeof h==='function'?h(s):h)*.5;
   const section=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>sum(sum(p,U,a*dx),V,b*dy));
   const sides=[V,sum([0,0,0],U,-1),sum([0,0,0],V,-1),U];
   if(!last)first=section;
   else if(this.physical){
    if(Math.max(dx,dy)>.13)this.hulls.push([last,section,true]);
   }else{
    const run=Math.hypot(...dif(p,path[i-1]));
    for(let q=0;q<4;q++){
     const r=(q+1)%4,span=q%2?2*dy:2*dx;
     const a=this.vertex(last[q],prior[q],0,travel,m);
     this.vertex(last[r],prior[q],span,travel,m);
     this.vertex(section[r],sides[q],span,travel+run,m);
     this.vertex(section[q],sides[q],0,travel+run,m);
     if(this.mid&&m[3]===0&&span>.26){
      // A rolled edge along the two sides picks up a narrow grazing highlight.
      for(let j=0;j<4;j++){
       const b=(a+j)*12+3,edge=(j<2?prior:sides)[(q+(j===0||j===3?3:1))%4];
       for(let l=0;l<3;l++)this.V[b+l]=this.V[b+l]*.992+edge[l]*.126
      }
     }
     this.I.push(a,a+1,a+2,a,a+2,a+3);
    }
    travel+=run
   }
   last=section;prior=sides;
  }
  if(!closed&&!this.physical){this.cap(first,m,false);this.cap(last,m,true)}
 }
 bar(m,a,b,w,h=w){this.sweep(m,[a,b],w,h)}
 arcLine(m,x,y,z,rx,ry,w,h=w,start=0,span=tau,n=this.arc){
  if(this.physical)return;
  const points=runs(n,s=>[x+rx*cs(start+span*s),y+ry*sn(start+span*s),z]);
  if(this.fine&&h<.038){this.inlay(m,points.map(p=>[p[0],p[1],p[2]+h*.5]),w);return}
  this.sweep(m,points,w,h,[0,0,1],span===tau)
 }
 // A narrow extruded fascia. No unseen end faces on distant rings.
 belt(m,x,y,z,rx,ry,h=.09,n=this.arc){
  if(this.physical)return;
  this.shell([ellipse(x,y,z-h*.5,2*rx,2*ry,n),ellipse(x,y,z+h*.5,2*rx,2*ry,n)],m,false,false)
 }
 tree(x,y,z,k,seed=1,pink=true){
  if(!this.mid||this.physical)return;
  if(!this.fine){
   this.bar(ink.bark,[x,y,z],[x,y,z+1.35*k],.11*k);
   for(let a=0;a<3;a++){
    const t=a*2.4+seed,r=k*(a?.48:.04),h=z+(a?1.19:1.49)*k,A=x+r*cs(t),B=y+r*sn(t);
    const dye=pink?(a===0?ink.lilac:ink.berry):(a===0?ink.leaf:ink.moss);
    this.shell([ellipse(A,B,h-.41*k,.84*k,.59*k,5),ellipse(A,B,h,1.39*k,1.11*k,5),ellipse(A,B,h+.43*k,.41*k,.56*k,5)],dye,false,true,true)
   }return
  }
  const n=6;
  this.bar(ink.bark,[x,y,z],[x+.11*k,y,z+k*1.45],.12*k);
  for(let a=0;a<(this.fine?4:3);a++){
   const theta=a*2.4+seed,h=z+k*(1.08+.24*rnd(seed+a)+.17*(a%3)+(a?.0:.48)),r=k*(a?.47:.07),cx=x+r*cs(theta),cy=y+r*sn(theta);
   const wide=k*(1.13+.67*rnd(seed+47*a));
   const c=pink?(a%3?color(a===2?0xffc5fa:0xee78cf,5):ink.berry):(a%3?ink.leaf:ink.moss);
   if(this.fine&&a)this.bar(ink.bark,[x,y,z+.68*k],[cx,cy,h],.058*k);
   for(let j=0;j<11;j++){
    const alpha=j*2.39996+a*1.743+seed;
    const r=wide*(.34+.13*rnd(seed+j));
    const point=[cx+r*cs(alpha),cy+.81*r*sn(alpha),h+k*(.58*rnd(12*j+a)-.13)];
    const tip=sum(point,[cs(alpha),sn(alpha),.78],k*(.13+.19*rnd(j+51)));
    const on=[sn(alpha),-cs(alpha),.33*cs(j)];
    const leaf=pink?(j%2?color(0xff99d6,5):color(0xd341a2,5)):(j%2?color(0x5f9d61,5):color(0xb0cf67,5));
    this.tri(sum(point,on,.19*k),sum(point,on,-.19*k),tip,leaf);
    this.tri(sum(point,on,-.17*k),sum(point,on,.17*k),sum(point,[0,0,-1],k*.18),c)
   }
   this.shell([ellipse(cx,cy,h-k*.25,wide*.54,wide*.46,n),ellipse(cx,cy,h,wide,wide*.77,n),ellipse(cx+.05*k,cy,h+(.22+.33*rnd(a+33))*k,wide*.4,wide*.35,n)],c,false,false,true);
   for(let j=0;j<4;j++){
    const q=seed+j*2.4+a,hue=pink?ink.lilac:ink.leaf;
    const p=[cx+.31*wide*cs(q),cy+.245*wide*sn(q),h+k*(.2+.123*rnd(a+7*j))];
    const t=sum(p,[cs(q),sn(q),.76],.24*k);
    this.tri(sum(p,[sn(q),-cs(q),0],.153*k),sum(p,[sn(q),-cs(q),0],-.153*k),t,hue);
    if(pink)this.tri(p,t,sum(p,[.05,.01,.14],k),ink.peach)
   }
   // Only the crown needs a top cap. The leaf skirt hides the base.
   this.cap(ellipse(cx+.05*k,cy,h+(.22+.33*rnd(a+33))*k,wide*.4,wide*.35,n),c,true)
  }
 }
 pad(x,y,z,r,c=ink.ice){
  this.pads.push([x,y,z,r]);
  if(this.physical)return;
  this.belt(c,x,y,z-.145,r,r,.12);
  if(this.near)this.arcLine(c,x,y,z+.026,r*.85,r*.85,.115,.027,0,tau,Math.max(12,this.arc));
  if(!this.mid)return;
  this.arcLine(ink.edge,x,y,z+.028,r*.75,r*.75,.038,.024);
  for(let i=0;i<12;i++){
   const u=tau*i/12;
   this.box(i%3?ink.edge:ink.peach,x+r*.913*cs(u),y+r*.913*sn(u),z+.022,r*.077,i%3?.045:.18,.024,false,0,u)
  }
  for(const sign of [-1,1])this.box(ink.white,x+sign*r*.204,y,z+.024,.115,r*.63,.028);
  this.box(ink.white,x,y,z+.024,r*.41,.115,.029);
 }
}
