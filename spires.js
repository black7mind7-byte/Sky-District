import {Form,ellipse,rect,ink as m,cs,sn,tau,pi,runs,rnd,sum,lerp} from './kiln.js?build=150';
export const names=['Aether Blade','Twin Nexus','Spiral Ascendant','Crimson Citadel','Crescent Horizon'];
// Crown height is 56 m in the master assets. A site transform sets the
// final height, width, direction and lighting seed for each address.
const pair=[-1,1],mix3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
function at(a,t){
 const k=Math.min(a.length-2,Math.floor(t*(a.length-1))),u=t*(a.length-1)-k;
 return a[k].map((x,i)=>{
  const b=a[k+1][i],c=a[Math.max(0,k-1)][i],d=a[Math.min(k+2,a.length-1)][i];
  return x+.5*u*((b-c)+u*((2*c-5*x+4*b-d)+u*(3*(x-b)+d-c)))
 })
}
function path(g,points,n=28){
 return runs(g.fine?(g.physical?n:Math.ceil(n*1.5)):g.mid?Math.ceil(n*.76):g.near?Math.ceil(n*.35):Math.ceil(n*.19),s=>at(points,s))
}
function sail(g,points,width,shade,light,side=1,guide=[0,1,0]){
 const track=path(g,points),w=s=>width*(.24+.76*Math.pow(sn(pi*(.055+s*.91)),.88))*(1-.73*s**7);
 g.sweep(g.near?shade:light,track,w,s=>w(s)*.37+.057,guide);
 if(g.near){
  const t=track.map((p,i)=>{const s=i/(track.length-1);return sum(p,guide,(w(s)*.23+.085)*side)});
  g.inlay(light,t,s=>.21+.09*(1-s),guide)
  if(g.mid&&!g.physical){
   // Split rolled returns also light the back of a fin from the next street.
   const back=track.map((p,i)=>sum(p,guide,-(w(i/(track.length-1))*.214+.054)*side));
   g.inlay(light,back,s=>.154+.057*(1-s),guide);
   if(g.fine){
    const lip=track.map((p,i)=>{
     const q=track[Math.min(i+1,track.length-1)],a=track[Math.max(i-1,0)];
     const u=q[0]-a[0],v=q[2]-a[2],k=w(i/(track.length-1))*.464/Math.max(.001,Math.hypot(u,v));
     return [p[0]+k*v,p[1],p[2]-k*u]
    });
    g.inlay(m.brass,lip.map((p,i)=>sum(p,guide,side*(w(i/(lip.length-1))*.19+.052))),.076,guide)
   }
  }
 }
}
function aerial(g,x,y,z,tip,c){
 if(!g.near)return;
 g.bar(m.steel,[x,y,z],[x,y,tip],g.fine?.094:.155);
 if(!g.mid)return;
 g.drum(m.iron,x,y,z+.17*(tip-z),.34,.34,.37*(tip-z),false,6);
 g.bar(c,[x,y,z+.66*(tip-z)],[x,y,tip],.069);
 g.drum(c,x,y,tip,.21,.21,.15,false,6);
 if(g.fine){
  for(let j=0;j<4;j++)g.belt(m.brass,x,y,z+.3*j,.205,.205,.052,9);
  for(const s of pair)g.bar(m.alloy,[x+s*.35,y,z],[x,y,z+.32*(tip-z)],.048);
  g.drum(m.milk,x,y,tip+.085,.092,.092,.094,false,8);
 }
}
function planter(g,x,y,z,r,k,pink){
 if(!g.mid)return;
 if(!g.fine){g.tree(x,y,z,r,k,pink);return}
 const top=ellipse(x,y,z+.38,2*r,2*r,10);
 g.shell([ellipse(x,y,z,2*r,2*r,10),top],m.edge,true,false);
 if(!g.physical)g.cap(top,m.moss,true);
 g.tree(x,y,z+.42,r*1.03,k,pink);
 if(g.fine&&!g.physical)g.belt(m.peach,x,y,z+.214,r+.02,r+.02,.061,10);
}
function terrace(g,x,y,z,r,c,pad=false,angle=0,orchard=true){
 const n=g.physical?32:g.fine?36:g.mid?20:g.near?11:6;
 g.shell([ellipse(x,y,z-.92,1.32*r,1.32*r,n),ellipse(x,y,z-.32,r*2,r*2,n),ellipse(x,y,z,2*r,r*2,n)],m.edge,true,m.deck);
 if(pad)g.pad(x,y,z,r,c);
 if(!g.near)return;
 g.belt(c,x,y,z-.22,r+.02,r+.02,.143,n);
 if(!g.physical&&g.mid){
  g.belt(m.brass,x,y,z-.043,r+.009,r+.009,.064,n);
  g.belt(c,x,y,z-.818,.73*r,.73*r,.079,n);
 }
 if(!g.mid)return;
 g.belt(m.iron,x,y,z-.396,r-.045,r-.045,.11,g.fine?28:n);
 g.drum(m.iron,x,y,z-.86,1.56*r,1.56*r,.18,false,n);
 g.belt(m.peach,x,y,z-.957,.73*r,.73*r,.097,n);
 if(!orchard)return;
 const a=angle+pi*.16,span=pi*1.21;
 if(!pad){
  if(!g.fine){for(let j=1;j<3;j++)g.tree(x+.61*r*cs(angle+1.2*j),y+.61*r*sn(angle+1.2*j),z,.85,x+j,j===2);return}
  g.arcLine(m.brass,x,y,z+.72,r-.16,r-.16,.064,.067,a,span,28);
  g.arcLine(c,x,y,z+.18,r-.16,r-.16,.044,.052,a,span,16);
  
  g.belt(m.brass,x,y,z-.078,r+.02,r+.02,.047,n);
  for(let i=0;i<=10;i++){
   const t=a+span*i/10;
   g.bar(m.steel,[x+(r-.16)*cs(t),y+(r-.16)*sn(t),z],[x+(r-.16)*cs(t),y+(r-.16)*sn(t),z+.72],.05);
  }
  for(let i=0;i<3;i++){
   const t=angle+.94+i*1.1;
   planter(g,x+r*.68*cs(t),y+r*.68*sn(t),z,Math.min(.81,r*.21),i+x,i===1);
  }
 }
}
function base(g,x,y,w,d,c,mat=m.shop){
 const n=g.detail,corner=Math.min(w,d)*.25;
 g.box(m.iron,x,y,.22,w+.83,d+.81,.44,true,corner);
 g.box(mat,x,y,2.05,w,d,3.64,true,corner);
 if(!g.near)return;
 g.box(m.edge,x,y,3.79,w+.65,d+.64,.32,true,corner);
 if(!g.mid)return;
 g.box(c,x,y,3.56,w+.54,d+.45,.106,false,corner);
 for(const side of pair){
  const py=y+side*(.5*d+.08);
  for(let i=-2;i<=2;i++){
   const X=x+w*.147*i;
   g.bar(m.iron,[X,py,.34],[X,py,3.68],.087,.115)
  }
  g.box(m.steel,x,py+.37*side,3.1,Math.min(6.6,w*.65),1.8,.22,true,.29);
  g.box(m.peach,x,py+1.28*side,3.065,Math.min(5.9,w*.57),.055,.108);
  if(g.fine)for(const k of pair)g.box(m.brass,x+k*1.32,py+.09*side,1.58,.1,.17,2.6)
 }
}
function body(g,sections,mat,n,c,flutes=0,hit=true){
 const ring=([x,y,z,w,d,a=0])=>ellipse(x,y,z,w,d,n,a);
 g.shell(sections.map(ring),mat,hit,m.iron);
 if(g.near&&!g.physical&&flutes){
  // A vertical pair of return lights set into the extruded mullions.
  const steps=g.fine?6:g.mid?4:2;
  for(let i=0;i<steps;i++){
   const theta=tau*(i+.5)/steps;
   const rail=sections.map(([x,y,z,w,d,a=0])=>{
    const X=(w*.5+.104)*cs(theta),Y=(d*.5+.104)*sn(theta);
    return [x+cs(a)*X-sn(a)*Y,y+sn(a)*X+cs(a)*Y,z]
   });
   if(g.mid)g.sweep(m.steel,rail,.154,.18,[1,0,0]);
   g.sweep(c,rail.map((p,i)=>[p[0]+.11*cs(theta+(sections[i][5]||0)),p[1]+.11*sn(theta+(sections[i][5]||0)),p[2]]),.086,.079,[1,0,0])
  }
 }
 if(!g.mid)return;
 for(let j=0;j<sections.length-1;j++){
  const start=sections[j],end=sections[j+1];
  for(let z=Math.ceil((start[2]+.07)/2.94)*2.94;z<end[2];z+=2.94){
   const tag=Math.round(z/2.94),line=tag%4===1;
   if(!line&&!g.fine)continue;
   const f=mix3(start,end,(z-start[2])/(end[2]-start[2]));f[3]+=.22;f[4]+=.22;
   const a=ring(f);f[2]+=line?.193:.114;
   g.shell([a,ring(f)],line?m.alloy:m.iron,false,false);
   if(line&&g.fine){
    f[2]+=.034;g.shell([ring(f),ring(f).map(p=>sum(p,[0,0,.056]))],c,false,false)
   }
  }
 }
 if(g.fine&&flutes){
  const b=sections.map(ring);
  for(let i=0;i<n;i+=Math.ceil(n/flutes)){
   const rail=b.map((r,j)=>{
    const p=r[i],x=p[0]-sections[j][0],y=p[1]-sections[j][1],s=.047/Math.hypot(x,y);
    return [p[0]+x*s,p[1]+y*s,p[2]]
   });
   g.inlay(i%4===0?m.brass:m.steel,rail,.146,t=>{
    const a=tau*i/n+(sections[Math.round(t*(b.length-1))][5]||0);
    return [cs(a),sn(a),0]
   })
  }
 }
}
function blade(g){
 const c=m.ice;
 base(g,0,0,16.3,13.5,c);
 body(g,[[0,0,3.84,15.3,12.8],[0,0,13,13.9,11.9],[0,-.4,25,11.2,10.5],[.4,-.86,38,8.9,8.6],[.86,-.98,44.5,7.44,7.26]],m.cyan,g.arc,c,13);
 // The cutting edge curls up around a recessed flat landing shelf.
 g.drum(m.deck,.86,-.98,44.63,7.7,7.69,.26,true);
 g.pad(.86,-.98,44.76,3.87,c);
 const fin=[[-3.95,-1.2,39,1.98,6.56],[-3.82,-1.72,44.28,2.17,5.81],[-2.6,-2.67,47.5,2.28,4.42],[-.68,-3.43,50.2,2.12,3.44],[2.41,-3.31,52.9,1.13,1.91],[4.76,-2.96,54.44,.16,.24]];
 const wall=g.near?fin:fin.filter((_,i)=>i===0||i===2||i===4||i===5);
 body(g,wall,m.cyan,g.fine&&!g.physical?24:g.mid?12:6,c);
 sail(g,[[-5.18,1.2,34],[-4.66,1.5,42],[-4.07,.62,46],[-1.92,-.35,50],[4.89,-2.81,54.66]],1.08,m.edge,c);
 if(g.near)sail(g,[[-2.93,1.1,41.2],[-2.4,.82,45],[-.53,-.83,49.1],[4.8,-2.65,54.52]],.45,c,m.milk);
 aerial(g,2.62,-3.27,52.41,56,c);
 for(const s of pair){
  const z=s<0?33.5:35.8;
  const ribs=[[s*6,0,1,5.91,9.52],[s*6.69,.51,10.9,4.94,7.38],[s*7.05,.27,z*.64,3.38,5.32],[s*7.59,-.3,z*.88,2.02,3.38],[s*8.98,-.7,z,.18,.26]];
  body(g,g.near?ribs:[ribs[0],ribs[2],ribs[4]],m.cyan,g.fine&&!g.physical?22:g.fine?14:g.mid?10:6,c,5);
  sail(g,[[s*10.12,3.4,.4],[s*8.79,3.69,9],[s*8.39,3,19],[s*8.18,1.13,z-4],[s*9.17,-.61,z+.44]],1.12,m.edge,c);
  if(g.near){
   sail(g,[[s*8.4,-4.01,.42],[s*6.61,-4.61,7],[s*5.34,-4.95,16],[s*4.37,-4.87,31],[s*3.14,-4.41,43]],1.28,m.edge,c,-1,[0,-1,0]);
   sail(g,[[s*6.5,6.1,.2],[s*5.23,5.4,9],[s*4.89,3.74,16],[s*5.46,3.63,25],[s*8.95,-.43,z]],.91,m.white,c);
  }
 }
 sail(g,[[-9.01,4.52,.08],[-6.2,5.8,9.7],[-1.52,5.59,16],[2.24,4.71,21.1],[3.8,3.38,28],[3.58,2.32,39.7],[3.31,1.68,44.1]],1.67,m.edge,c);
 if(g.near)sail(g,[[6.96,5.5,.12],[5.14,6.03,5.61],[2.21,5.93,10.38],[1.86,5.23,15.87],[3.35,3.87,24.19]],1.35,m.white,m.peach);
 for(const [x,y,z,r] of [[-6.76,2.18,22.91,3.79],[7.1,1.85,25.9,3.32],[-3.76,2.08,38.8,2.21],[6.91,3.59,11.21,2.4]]){
  terrace(g,x,y,z,r,c);
  if(g.mid)g.bar(m.brass,[x*.49,y-.72,z-4.88],[x*1.17,y+.19,z-.45],.31,.47)
 }
 if(g.mid){
  g.arcLine(m.edge,0,0,7.7,8.81,6.7,.46,.29,.02,pi-.04);
  for(let k=-2;k<3;k++)planter(g,k*3.1,-6.25,.17,.7,k,k%2!==0);
 }
}
function twins(g){
 for(const s of pair){
  base(g,s*7.85,0,5.8,12.98,m.vio,m.violet);
  const a=[[7.85,0,3.84,5.88,12.44],[7.57,0,12.68,5.46,11.77],[7.01,-.29,28.84,4.36,10.02],[6.29,-.81,39.77,4.03,8.05],[4.51,-1.23,47.25,2.86,5.06],[2.61,-1.47,51.76,.49,1.15]];
  const section=g.near?a:[a[0],a[2],a[4],a[5]];
  g.shell(section.map(([x,y,z,w,d])=>rect(s*x,y,z,w,d,g.mid?.86:0,g.detail)),m.violet,true,m.iron,g.mid);
  for(const f of pair){
   const line=(sign,off=.08)=>a.map(([x,y,z,w,d])=>[s*(x+sign*w*.414),y+f*(d*.49+off),z]);
   for(const u of pair){
    const pts=line(u);
    pts[0][0]+=s*.8;pts[0][2]=.29;
    g.sweep(g.near?(u>0?m.edge:m.steel):(u>0?m.vio:m.peach),pts,t=>.98-.74*t,t=>.94-.7*t,[0,f,0]);
    if(g.near)g.sweep(u>0?m.vio:m.peach,line(u,.45),t=>.207-.09*t,.141,[0,f,0])
   }
   if(g.mid){
    const ribs=[[s*10.71,f*6,3.51],[s*7.44,f*6.1,13.3],[s*6.86,f*5.66,20.48],[s*8.96,f*4.8,27.21],[s*6.66,f*3.93,34.6],[s*4.24,f*3.14,41.57],[s*2.54,f*2.14,48.66]];
    g.sweep(m.alloy,ribs,.64,.77,[0,f,0]);
    g.sweep(m.vio,ribs.map(p=>sum(p,[0,f*.41,0])),.094,.077,[0,f,0]);
    for(let j=1;j<6;j++)g.bar(m.brass,ribs[j-1],[line(j%2?1:-1)[Math.min(5,j)][0],ribs[j][1],ribs[j][2]],.184);
   }
  }
  const u=path(g,[[s*10.81,3,.2],[s*10.52,3,9],[s*9.32,2,19],[s*8.91,1.89,30],[s*7.9,1.01,39.7],[s*4.29,-.13,49.55]],17);
  g.sweep(m.edge,u,.77,.67,[0,1,0]);
  aerial(g,s*2.61,-1.46,49.1,s>0?54.53:56,m.peach);
  if(g.mid){
   g.bar(m.brass,[s*2.75,-1.21,38],[s*4.63,-1.21,36.29],.43);
   g.bar(m.brass,[s*2.75,-1.21,38],[s*4.52,-1.21,41.52],.27);
   g.bar(m.brass,[s*2.75,-1.21,38],[s*2.75,-1.21,52],.32);
   g.bar(m.peach,[s*2.75,-.99,38],[s*2.75,-.99,51],.068);
   for(let j=0;j<4;j++)g.drum(m.steel,s*2.75,-1.24,39+j*3.43,.62,.62,.24,false,6)
  }
 }
 for(const z of [18.3,31.92]){
  const y=z>24?-.44:.29;
  g.box(m.iron,0,y,z-.51,13.42,6.82,.88,true,1.32);
  g.box(m.violet,0,y,z+.54,13.36,6.51,1.69,true,1.61);
  g.box(m.deck,0,y,z+1.58,13.52,6.93,.42,true,1.67);
  if(g.near){
   for(const f of pair){
    for(const s of pair){
     const r=[[s*2.21,y+f*2.88,z-.77],[s*3.84,y+f*2.99,z-1.36],[s*5.49,y+f*3.47,z-3.57],[s*6.32,y+f*3.94,z-6.28]];
     g.sweep(m.brass,r,.57,.56,[0,1,0]);g.bar(m.brass,[s*3.25,y+f*2.51,z+1.44],[s*5.96,y+f*3.01,z+5.02],.35);
     if(g.mid)g.sweep(m.peach,r.map(p=>sum(p,[0,f*.31,0])),.105,.12,[0,1,0])
    }
    g.box(m.vio,0,y+f*3.299,z+.46,11.72,.16,.23);
    g.box(m.peach,0,y+f*3.414,z-.3,12.24,.1,.102);
    if(g.mid){
     for(let i=-8;i<=8;i+=g.fine?1:2)g.box(i%4?m.iron:m.brass,i*.63,y+f*3.34,z+.62,.06,.092,1.52);
     g.box(m.brass,0,y+f*3.43,z+1.3,10.96,.08,.084);
     g.box(m.vio,0,y+f*3.46,z+1.44,10.98,.071,.061);
     // Recessed ribs and guidance lights on the underside. Keep the centre passage open.
     g.box(m.steel,0,y+f*2.67,z-.985,9.8,.33,.088);
     g.box(m.peach,0,y+f*2.68,z-1.035,7.3,.12,.046);
     if(g.fine)for(let i=-4;i<=4;i++){
      g.box(m.alloy,i*.94,y+f*1.33,z-.984,.072,2.62,.074);
      if(i%2===0)g.box(m.vio,i*.94,y+f*1.92,z-1.03,.092,.41,.04);
     }
    }
   }
   if(z>24)g.pad(0,y,z+1.79,3.07,m.vio);
  }
 }
 if(g.near)for(const s of pair)planter(g,5.58*s,5.1,.15,1.06,s,false);
}
function ascendant(g){
 const c=m.vio,sections=runs(g.near?10:5,t=>[.6*sn(6.3*t),.48*cs(6.3*t),3.78+46*t,14.51-5.19*t+1.21*cs(13*t)+1.75*(1-t)**2,12.2-3.42*t+1.2*sn(12*t)+1.98*(1-t)**2,1.5*t]);
 base(g,0,0,18.61,15.09,c);
 body(g,sections,m.violet,g.arc,c,10);
 const curve=(turn,offset,scale=1)=>{
  return runs((g.physical?[61,38,24,13]:[82,48,26,13])[g.lod],s=>{
   const a=turn*s+offset,z=.15+s*50.83,q=Math.max(0,Math.min(1,(z-3.78)/46));
   const [x,y,,w,d,spin]=at(sections,q);
   const radius=1/Math.hypot(2*cs(a-spin)/w,2*sn(a-spin)/d);
   const u=(radius+1.03+.24*cs(10*s))*scale;
   return [x+u*cs(a),y+u*sn(a),z]
  })
 };
 const out=(t,p)=>{const r=Math.hypot(p[0],p[1]);return [p[0]/r,p[1]/r,0]};
 for(const k of pair){
  const edge=curve(10.55,k*pi*.5);
  
  g.sweep(g.near?m.edge:m.vio,edge,t=>1.52-.52*t,.83,out);
  if(g.near){
   const strip=(p,t)=>{const f=1+t/Math.hypot(p[0],p[1]);return [p[0]*f,p[1]*f,p[2]]};
   g.inlay(c,edge.map(p=>strip(p,.491)),.305,out);
   if(g.mid&&!g.physical){
    const inner=edge.map(p=>strip(p,-.426));
    g.inlay(m.peach,inner,.136,out);
    const inset=edge.map((p,i)=>sum(strip(p,.446),[0,0,1],-.32+.133*i/(edge.length-1)));
    g.inlay(m.milk,inset,.073,out)
   }
  }
  if(g.mid){
   g.inlay(m.brass,curve(10.55,k*pi*.5+.06,1.084),.105,out);
   if(g.fine&&!g.physical){
    g.inlay(m.peach,curve(10.55,k*pi*.5-.042,1.086),.061,out);
   }
   const one=curve(-11.45,k*pi*.5+.56,.94);
   g.sweep(m.steel,one,.48,.39,out);g.sweep(c,one.map(p=>[p[0]*1.032,p[1]*1.032,p[2]+.13]),.085,.11,out)
  }
 }
 for(const [x,y,z,r] of [[6.33,3.98,14.9,4.17],[-6.89,2.15,25.82,3.68],[6.32,.82,36.01,3.58],[-4.69,-.45,45.62,3.61]]){
  terrace(g,x,y,z,r,m.peach);
  if(g.mid)for(const side of pair)g.bar(m.brass,[x*.44,y*.53+.64*side,z-5.1],[x*1.13,y+side*.94,z-.54],.21,.25)
 }
 g.drum(m.deck,-.04,.41,49.92,10.03,9.66,.45,true);
 g.pad(-.04,.41,50.145,4.88,c);
 if(g.near){
  const a=runs(g.fine?32:14,s=>[4.79*cs(s*pi),-4.88*sn(s*pi),50.49+1.19*sn(pi*s)]);
  g.sweep(m.edge,a,.58,.6);
  g.sweep(m.vio,a.map(p=>sum(p,[0,0,-.35])),.1,.09)
 }
 for(const s of [-1,0,1])aerial(g,s*1.32,-3.76,50,56-Math.abs(s)*1.49,m.vio);
}
function citadel(g){
 const c=m.red;
 const tier=(x,y,z,w,d,h,glass=m.coal)=>{
  const trans=Math.min(1.27,h*.23),u=g.mid?.69:0,b=g.physical?1:g.detail;
  g.shell([rect(x,y,z,w*.81,d*.8,u,b),rect(x,y,z+trans,w,d,u,b),rect(x,y,z+h,w,d,u,b)],m.iron,true,m.steel,false);
  if(!g.near)return;
  const low=z+h*.47;
  g.box(glass,x,y,low+.15,w+.18,d+.19,h*.52,false,u);
  g.box(m.black,x,y,z+h-.31,w+.48,d+.48,.65,false,u);
  g.box(m.steel,x,y,z+h-.03,w+.44,d+.54,.127,false,u);
  g.box(c,x,y,z+trans*.86,w-.31,d-.25,.157,false,u);
  if(!g.mid)return;
  for(const f of pair){
   for(let j=0;j<4;j++)g.box(m.iron,x+(j-1.5)*w*.275,y+f*d*.509,z+h*.6,.24,.39,h*.66);
   g.box(m.steel,x+w*.47*f,y,z+h*.54,.46,d+.6,h*.83);
   if(g.fine){
    g.box(m.brass,x,y+f*(d*.5+.08),z+h+.34,w-.48,.055,.073);
    for(let l=-3;l<=3;l++)g.box(m.steel,x+w*l/7.1,y+f*d*.5,z+h+.13,.07,.08,.49)
   }
  }
 };
 base(g,-.81,0,16,14,c,m.ember);
 g.box(m.iron,-1.33,0,24.79,11.3,12.08,42.72,true,g.near?1.19:0);
 g.box(m.coal,-1.31,0,26.23,10.78,12.25,41.9,false);
 if(g.near)for(const side of pair){
  g.box(m.black,-1.33+side*5.66,-.53,25.46,.18,7.2,39.22);
  g.box(m.coal,-1.33+side*5.76,-.53,25.46,.12,5.51,38.2);
  g.box(m.red,-1.33+side*5.79,2.76,25.46,.087,.119,38.2);
 }
 g.box(m.steel,-2.12,-.7,47.09,10.91,11.07,3.14,true,.67);
 tier(-.5,.44,3.83,16.5,14.26,5.47);
 tier(5.69,1.4,15.13,8.58,10.68,6,m.shop);
 tier(-6.62,.81,18.49,6.79,11.3,8.42);
 tier(-6.46,0,31.11,5.8,8.15,8.56);
 tier(5.46,.06,35.96,11.21,11.75,7.86,m.shop);
 g.drum(m.iron,7.11,.08,44.19,7.73,7.73,.76,true,g.mid?24:10);
 g.pad(7.11,.08,44.57,3.91,c);
 g.box(m.black,-3.22,1.99,46,5.19,9.97,6.5,true,.44);
 for(const f of pair){
  const track=[[-4.18,7.58*f,.21],[-4.06,7.58*f,7.24],[-2.54,6.51*f,10.87],[-2.54,6.55*f,25.17],[-1.43,6.67*f,28.56],[-1.43,6.78*f,47.78],[-3.77,6.78*f,49.19]];
  g.sweep(g.near?m.ruby:m.red,track,1.47,1.22,[0,1,0]);
  g.sweep(m.laser,track.map(p=>sum(p,[0,f*.68,0])),.46,.18,[0,1,0]);
  if(!g.near)continue;
  for(const s of pair){
   g.sweep(m.steel,track.map(p=>sum(p,[s*.83,f*.36,0])),.22,.56,[0,1,0]);
   g.sweep(c,track.map(p=>sum(p,[s*.59,f*.63,0])),.053,.059,[0,1,0]);
   const x=-1.28+s*5.02;
   g.box(m.iron,x,5.67*f,25.14,1.13,1.69,43.14,true);
   g.bar(m.steel,[x,5.61*f,15.33],[x+s*3.44,6.51*f,.36],1.51,1.49);
   g.box(m.steel,x,6.44*f,31.4,.79,.28,31.13);
   if(g.mid){
    g.box(m.black,x,6.61*f,31.4,.24,.07,30.19);
    g.box(c,x,6.69*f,42.4,.083,.09,7.34);
    for(let j=0;j<11;j++)g.box(m.iron,x,6.75*f,16.65+j*2.8,.94,.116,.122)
   }
  }
  g.bar(m.steel,[2.97,3.81*f,28.64],[8.61,4.11*f,37.5],1.18,.83);
  g.bar(m.red,[3.48,4.26*f,29.67],[8.61,4.48*f,37.66],.116);
  if(g.mid)for(let j=0;j<4;j++){
   const X=-5.01+j*.51;
   g.box(m.steel,X,6.24*f,17.23,.35,.48,17.52);
   g.box(j===0?c:m.brass,X,6.26*f,25.97,.3,.55,.37);
   g.box(m.steel,9.75-j*.54,.8+f*2.71,21.45,.44,1.17,.57)
  }
 }
 if(g.mid){
  for(let k=-2;k<=2;k++){
   g.drum(m.iron,-2+k*1.46,1.02,49.47,.92,.92,1.93,true,8);
   g.drum(c,-2+k*1.46,1.02,50.36,.97,.97,.12,false,8);
   aerial(g,-2+k*1.46,1.02,50.1,k===-1?56:51.14+rnd(k)*2.3,c)
  }
  for(const f of pair){
   g.box(m.iron,-1.24,f*7.72,3.6,7.32,1.4,.74,true);
   g.box(c,-1.24,f*8.44,3.36,7.23,.1,.086);
   for(let j=0;j<5;j++)g.box(m.red,1.91+j*.34,f*6.24,10.2,.15,.128,1.25)
  }
 }else aerial(g,-3.4,0,48,56,c)
}
function crescent(g){
 base(g,0,0,18.25,14.77,m.ice);
 const a=[[0,0,3.71,17.22,13.46],[.66,0,11.55,16.88,13.91],[-.37,0,18.57,15.53,12.4],[.21,0,25.98,14.41,11.68],[0,-.4,29.2,15.66,12.36]];
 body(g,g.near?a:[a[0],a[2],a[4]],m.cyan,g.arc,m.peach,14);
 const coils=g.near?[.28,2.05,3.66,5.54]:[.28,3.66];
 for(const [j,q] of coils.entries()){
  const path=runs((g.physical?[40,24,16,9]:[66,34,17,9])[g.lod],s=>{
   const a=q+6.7*s,b=9.4-.87*s;
   return [b*cs(a),b*.81*sn(a),3.61+24.81*s]
  });
  g.sweep(g.near?(j%2?m.edge:m.steel):m.ice,path,1.11,.35);
  if(g.near)g.sweep(j%2?m.peach:m.ice,path.map(p=>[p[0]*1.06,p[1]*1.073,p[2]+.097]),.148,.123)
 }
 for(const side of pair){
  const h=side<0?53.61:55;
  const limb=[[6.06,-.41,23.55,3.71,6.6],[7.26,-.28,28.22,3.69,6.38],[8.41,-.48,34.36,3.02,5.69],[8.94,-.86,41.51,2.12,4.84],[8.26,-.86,47.47,1.55,3.26],[6.43,-.55,51.51,.86,1.78],[4.01,-.04,h,.11,.27]].map(([x,...args])=>[x*side,...args]);
  const rows=g.near?limb:limb.filter((_,i)=>i%2===0||i===3);
  g.shell(rows.map(([x,y,z,w,d])=>ellipse(x,y,z,w,d,g.fine&&!g.physical?22:g.fine?14:g.mid?10:6)),m.cyan,true,m.steel);
  for(const k of pair){
   const edge=rows.map(([x,y,z,w,d])=>[x+side*w*.404,y+d*.269*k,z]);
   const inside=rows.map(([x,y,z,w,d])=>[x-side*w*.429,y+d*.205*k,z]);
   g.sweep(g.near?m.edge:m.ice,g.fine?path(g,edge,20):edge,t=>1.06-.91*t**3,t=>1.09-.83*t**3,[0,k,0]);
   if(g.near){
    g.sweep(m.ice,g.fine?path(g,inside,20):inside,.17,.16,[0,k,0]);g.sweep(m.brass,inside.map(p=>sum(p,[side*.2,0,0])),.157,.182,[0,k,0]);
    const bracket=[[-.87*side,3.34*k,.31],[side*6.87,4.13*k,2.69],[side*8.03,3.72*k,12.36],[side*7.95,2.76*k,22.7],[side*9.41,1.32*k,35.41]];
    if(g.mid)g.sweep(m.edge,bracket.slice(1),.88,1.13,[0,k,0])
   }
  }
  if(g.mid){
   for(const k of pair){
    g.bar(m.brass,[side*7.16,-.57,48.74],[side*4,2.1*k,41.44],.067);
    g.bar(m.steel,[0,-.06,45.53],[side*3.51,2.51*k,41.94],.062);
    g.bar(m.steel,[side*7.36,.04,38.3],[side*3.91,k*1.5,39.84],.125)
   }
  }
  g.bar(m.edge,[side*8.49,-.17,40.3],[side*4.85,-.17,40.3],1.46,.65);
  g.box(m.ice,side*6.41,.61,40.3,3.7,.106,.081);
 }
 g.drum(m.deck,0,-.21,29.29,16.22,13.47,.49,true);
 if(g.near)g.belt(m.ice,0,-.21,29.33,8.2,6.83,.156);
 for(let j=0;j<6;j++){
  const a=j*1.047;planter(g,6.36*cs(a),5.21*sn(a),29.54,.94,j,j%3===1);
 }
 terrace(g,0,-.19,39.82,5.55,m.peach,false,0,false);
 g.drum(m.cyan,0,-.19,40.87,10.61,10.64,2.12,true);
 g.drum(m.deck,0,-.19,42.1,11.11,11.11,.36,true);
 g.pad(0,-.19,42.28,5.57,m.ice);
 if(g.near){
  g.arcLine(m.peach,0,-.19,38.7,4.8,4.8,.14,.168);
  g.arcLine(m.ice,0,-.19,41.82,5.39,5.39,.1,.14);
  g.shell([ellipse(0,0,35.52,.17,.17,7),ellipse(0,0,39.17,1.22,1.22,7)],m.brass,true);
  aerial(g,4.39,-.06,54.14,56,m.ice);
  terrace(g,-6.62,3.61,11.91,3.51,m.ice,false,-.82);
  terrace(g,5.94,3.61,17.46,3.06,m.peach,false,.72)
 }
}
const designs=[blade,twins,ascendant,citadel,crescent];
export function spire(kind,lod=0,collision=false){
 const form=new Form(lod,collision);
 designs[kind](form);return form
}
