import {ink as m,rect,cs,sn,pi,tau,runs,sum} from './kiln.js?build=150';
import {signboard,Hall,H,ids,back,gel,lilac,water,glow,screen,vinyl,plum,orchid,elm,sand,teal,signs,ledge,plant,bed,spine,steps,balcony,light,couch,table,gardens} from './rooms.js?build=150';
export {ids};
function homes(h){
 const g=h.outer,q=h.inner,c=h.c,z=h.z;
 const curve=[[-10.76,9.51,.08],[-8.74,9.47,3.89],[-8.44,9.78,5.47],[-6.84,9.92,8.09],[-3.51,10.18,8.57],[3.23,10.18,8.93],[6.42,9.88,12.81],[9.95,9.36,13.4]];
 spine(g,curve,.86,.61,m.peach);
 spine(g,[[9.41,9.27,.09],[7.25,9.27,3.37],[4.71,9.1,4.51],[2.29,6.92,6.06],[2.84,4.47,8.41]],.83,.59,m.ice);
 for(const s of signs){
  spine(g,[[s*10.76,9.06,.13],[s*10.95,6.2,4.32],[s*10.81,1.8,7.95],[s*10.75,-3.25,12.88]],.85,.42,c,[s,0,0]);
  g.box(m.edge,0,s*9.88,4.24,21.72,.77,.57,false,.22);
 }
 // Broad planters follow the stepped upper residences.
 if(g.near){
  for(let j=0;j<3;j++){
   const y=8.65-1.15*j;
   g.box(m.edge,-9.83-j*.17,0,4.28+j*H,2.73,14.15,.38,false,.62);
   plant(g,-9.98+j*.29,y,j*H,.83,j,j===0);
   bed(g,-10.98,.18,4.4+j*H,1.25,10.69);
  }
  g.box(m.iron,-4.21,7.02,H+.046,7.76,3.55,.104,true,.51);
  g.box(water,-4.21,7.02,H+.115,7.36,3.18,.047,true,.48);
  for(const i of signs){
   g.box(m.ice,-4.21,7.02+i*1.666,H+.146,7.14,.109,.086);
   g.box(m.edge,-4.21+i*3.789,7.02,H+.139,.17,3.15,.105)
  }
  if(g.mid){
   for(const i of signs)g.bar(m.brass,[-1.14,6.95+i*.36,H+.09],[-1.14,6.95+i*.36,H+.74],.073);
   for(const j of [1,2])for(const x of [-8.87,3.9])plant(g,x,x<0?4.98:6.48,j*H,.614,x+j,j===2);
   for(const s of signs)bed(g,s*5.54,8.81,0,4.9,.91);
   plant(g,8.95,8.82,0,.796,5,true);
   g.box(m.edge,0,9.84,-.104,5.42,1.55,.208,true,.28);
   g.box(m.peach,0,10.62,-.076,5.12,.051,.088);
  }
 }
 // Floor lobby, living rooms, sleeping suites, kitchens, private balconies.
 for(let l=0;l<3;l++){
  const e=l*H,front=h.front[l],y=(front-4.19)*.5;
  h.door(-3.43,y,e,pi/2,'room',2.11);
  if(!q.mid)continue;
  for(const [a,b] of [[-4.28,y-1.18],[y+1.18,front]]){
   q.box(elm,-3.43,(a+b)/2,e+2.076,.18,b-a,4.151,true);
   q.box(m.peach,-3.325,(a+b)/2,e+3.57,.049,b-a,.078)
  }
  const rear=-4.28;
  q.box(vinyl,-6.18+l*.21,rear,e+2.075,5.48-l*.42,.18,4.15,true);
  q.box(m.iron,-7.01+l*.34,y-.19,e+.226,2.67,3.06,.448,true,.146);
  q.box(m.white,-7.01+l*.34,y-.19,e+.594,2.63,2.98,.32,true,.17);
  q.box(l?teal:orchid,-7.01+l*.34,y+.305,e+.813,2.71,1.98,.13,false,.09);
  for(const s of signs)q.box(sand,-7.01+l*.34+s*.62,y-1.03,e+.881,1.13,.61,.247,false,.154);
  q.box(elm,4.674,-2.16,e+.519,1.192,3.26,1.04,true,.132);
  q.box(m.edge,4.674,-2.16,e+1.066,1.29,3.34,.071);
  q.box(m.slate,4.67,-2.85,e+1.118,.89,1.42,.044);
  couch(q,4.61,1.157,e,2.76,pi*.5,l===2?plum:vinyl);
  table(q,2.89,1.33,e,.86,1.87);
  light(h,-6.21,y,e+4.14,3.15,.52,1);light(h,0,0,e+4.14,1.21,4.2,1);
  light(h,3.86,-2.46,e+4.14,1.21,.55);
  q.box(glow(m.peach),.81,0,e+.017,.052,7.67,.019);
  if(l===2){couch(q,-5.84,4.82,e,3.83,0,teal);table(q,-5.84,6.45,e,2.61,.82)}
 }
 h.console(2.7,4.67,0);
 h.console(2.21,6.68,H*2,pi/2);
 g.drum(m.deck,-3.56,.57,z+.125,9.95,9.95,.251,true);
 g.pad(-3.56,.57,z+.251,4.92,m.ice);
 if(g.near){
  plant(g,2.91,-3.1,z,1.1,4,false);plant(g,-9.26,-2.42,z,.79,5,true);
  bed(g,3.79,1.16,z,1.61,5.38);
  for(const u of [1.94,4.63])g.box(m.edge,u,5.4,z+1.59,.19,.21,3.18,true);
  g.drum(m.deck,3.31,5.4,z+3.31,5.54,3.84,.255,true);
  g.belt(m.peach,3.31,5.4,z+3.25,2.78,1.941,.077);
  couch(g,3.35,5.37,z,2.46,pi)
 }
}
function retail(h){
 const g=h.outer,q=h.inner,z=h.z,c=h.c;
 // Elliptic overhang with a vaulted glass lattice, open at the front.
 const curve=t=>[-10.4+21.3*t,1.08+3*t,z+.3+5.95*Math.sin(t*2.538)+1.1*t];
 for(const j of [-1,1]){
  const p=runs(g.fine?24:g.mid?13:8,t=>{
   const [x,y,u]=curve(t);
   return [x,y+j*(2.76+2.93*sn(pi*t)),u+(j<0?.58:0)]
  });
  g.sweep(m.edge,p,1.27,.71,[0,j,0]);
  if(g.near)g.sweep(c,p.map(v=>sum(v,[0,j*.43,-.165])),.128,.116,[0,j,0]);
 }
 const pnt=(u,v)=>{
  const [x,y,a]=curve(u);
  return [x,y+(2*v-1)*(2.76+2.93*sn(pi*u)),a+.58*(1-v)+.94*sn(pi*v)]
 };
 if(g.near){
  const N=g.fine?15:g.mid?9:5,M=g.fine?7:g.mid?4:3;
  for(let i=0;i<N;i++){
   for(let j=0;j<M;j++){
    const a=pnt(i/N,j/M),b=pnt((i+1)/N,j/M),d=pnt(i/N,(j+1)/M),f=pnt((i+1)/N,(j+1)/M);
    const s=i<3||j===0||j===M-1?g:h.glass;
    if(!g.physical&&(g.mid||s===g))s.face(a,b,f,d,s===g?m.edge:lilac);
    if(g.physical){const top=[a,b,f,d];g.hulls.push([top,top.map(v=>sum(v,[0,0,-.174])),true])}
    if(g.fine){
     g.bar(glow(c),a,f,.046);
     if(j%2===0)g.bar(m.iron,a,b,.069);
     g.bar(c,b,d,.031)
    }
   }
  }
  for(const k of signs)spine(g,[[10.29,3+k*3,.27],[10.3,3+k*3.21,8.52],[10.85,4+k*3,11.76],[10.9,4.13+k*2.76,13.56]],.796,.46,m.vio);
  spine(g,[[-10.51,8.86,.28],[-9.73,8.33,5.67],[-8.19,8.07,10.47],[-2.78,8.03,14.81],[6.5,8.72,14.89],[10.68,7.19,13.58]],.65,.58,m.vio);
  for(const s of signs){
   plant(g,8.74*s,8.71,0,.82,s,true);bed(g,s*5.82,9.32,0,4.57,.83);
   plant(g,4.3*s,8.33,H,.79,s+5,s>0)
  }
  for(let j=0;j<3;j++)g.box(m.edge,0,9.81+.46*j,-.054-.04*j,6.7+.53*j,.458,.093,true);
 }
 // The mezzanine crosses a double-height void, with an open circular lookout.
 if(g.mid){
  g.box(m.steel,-5.4,0,H-.118,6.2,1.89,.236,true);
  g.drum(m.deck,-5.47,0,H-.088,4.04,4.04,.21,true);
  g.belt(m.vio,-5.47,0,H-.098,2.027,2.027,.099);
  for(const s of signs){
   ledge(g,-8.56,3.58*s,-2.31,3.58*s,H,c);
   ledge(g,-2.31,3.56*s,-2.31,1.01*s,H,c);
   ledge(g,-8.53,3.56*s,-8.53,1.01*s,H,c);
   for(const v of [-7.96,-2.89]){
    g.bar(m.brass,[v,.856*s,H-.08],[v,1.63*s,z-.135],.083)
   }
  }
  q.drum(m.steel,-5.47,0,.111,3.4,3.4,.22,true);
  q.arcLine(c,-5.47,0,.247,1.46,1.46,.126);
  h.devices.push(['globe',-5.47,0,1.89,1.18]);
  for(let l=0;l<2;l++){
   const e=l*H;
   for(let i=0;i<3;i++){
    const y=-2.71+2.62*i,cc=[m.coral,m.ice,m.peach][(l+i)%3];
    q.box(orchid,4.89,y,e+1.66,.75,2.42,3.32,true,.12);
    q.box(screen(cc),4.48,y,e+2.95,.092,2.39,.39);
    for(let k=0;k<3;k++){
     q.box(m.edge,4.28,y,e+.52+.71*k,.63,2.29,.091);
     for(const s of signs)q.box(k===1?cc:vinyl,4.25,y+s*.47,e+.77+.71*k,.41,.48,.43,false,.065)
    }
    q.box(m.steel,3.1,y,e+.41,.88,1.71,.82,true,.082);
    q.box(cc,3.1,y,e+.861,.91,1.77,.07)
   }
   h.ribbon(1.86,-1.54,5.15,-1.54,e,3.63,lilac,true);
   h.ribbon(1.86,1.27,5.15,1.27,e,3.63,lilac,true);
   for(const j of [-1,1])light(h,2.55,j*3,e+4.15,3.82,.478,j===1);
   if(!l)light(h,-5.41,-.11,z-.27,4.87,.41);
   q.box(glow(c),.83,-.25,e+.009,.059,9.18,.018);
  }
  for(let i=0;i<3;i++){
   q.box(m.steel,-9.01,-2.8+2.7*i,.64,1.19,2.09,1.28,true,.137);
   q.box(glow(i===1?m.ice:c),-9.01,-2.8+2.7*i,1.34,1.24,2.16,.093)
  }
  couch(q,-5.47,5.04,0,4.2,pi,orchid);couch(q,-4.47,7.16,H,3.36,pi,teal);
 }
 h.console(2.77,5.98,0);h.console(-5.45,0,H);
 g.drum(m.deck,-5.72,-6.57,z+.114,6.49,6.49,.24,true);
 g.pad(-5.72,-6.57,z+.234,3.23,m.vio);
}
function port(h){
 const g=h.outer,q=h.inner,c=h.c,z=h.z;
 // Swept wing deck, projecting arrival and departure piers, raised tail.
 const wing=[[-12.36,1.01,z-.41],[-10.09,1.04,z-.27],[-4.03,.76,z-.48],[2.57,.62,z-.67],[9.51,.46,z-.26],[12.45,.19,z+.49]];
 for(const k of signs){
  const path=wing.map(p=>sum(p,[0,7.41*k,0]));
  if(k>0)spine(g,path,1.11,1.94,c,[0,k,0],m.edge);
  else {
   // Terminate both spars at the roof jambs. Leave the entire lift travel and sill clear.
   spine(g,[...path.slice(0,3),[-2.34,-6.75,z-.53]],1.11,1.94,c,[0,k,0],m.edge);
   spine(g,[[2.34,-6.79,z-.67],...path.slice(3)],1.11,1.94,c,[0,k,0],m.edge);
  }
  const column=[[k*8.1,8.93,0],[k*7.43,8.68,3.11],[k*7.55,8.65,5.49],[k*9.05,8.24,7.73],[k*12.42,7.75,9.31]];
  spine(g,column,1.1,.92,m.ice);
 }
 g.shell([rect(6.97,-8.41,z,6.13,3.84,.49,2),rect(8.07,-8.37,z+2.69,3.62,3.42,.422,2),rect(9.07,-8.91,z+5.714,1.44,2.35,.17,2)],m.cyan,true,m.edge);
 for(const s of signs){
  g.bar(m.edge,[4.01,-7.83+1.88*s,z+.19],[8.36,-8.91+s*1.1,z+5.61],.51,.44);
  g.bar(c,[4.01,-7.83+2.1*s,z+.27],[8.36,-8.91+s*1.326,z+5.72],.121);
 }
 g.drum(m.steel,-1.65,1.73,z+.099,11.98,11.98,.201,true);
 g.drum(m.deck,-1.65,1.73,z+.274,11.58,11.58,.198,true);
 g.pad(-1.65,1.73,z+.373,5.81,c);
 if(g.near){
  for(const s of signs)g.bar(m.red,[9.05+s*.44,-8.81,z+5.41],[9.05+s*.44,-8.81,z+6.43],.098);
  for(const s of signs){
   const x=4.19*s,col=s<0?c:m.peach;
   g.box(m.steel,x,8.97,H-.169,3.62,8.81,.365,true,.21);
   g.box(m.deck,x,10.42,H+.033,3.51,5.72,.074,true,.18);
   g.box(col,x,13.39,H-.056,3.46,.113,.184);
   for(const t of signs){
    g.box(col,x+t*1.58,9.18,H+.066,.126,8.29,.039);
    ledge(g,x+t*1.704,5.37,x+t*1.704,13.03,H,col)
   }
   for(let n=0;n<4;n++){
    const y=7.14+n*1.47;
    for(const k of signs)g.bar(col,[x+.56*k,y,H+.094],[x,y+s*.446,H+.094],.107,.035)
   }
   g.box(m.edge,x,11.58,H*.5,1.19,1.61,H,true,.26);
   g.box(m.iron,x,11.58,1.14,1.41,1.88,.36,true,.18);
   g.box(col,x,11.58,1.11,1.46,1.92,.15);
   if(g.mid){
    g.box(m.iron,x,5.16,H+2.94,3.46,.28,.61,true,.09);
    g.box(screen(col),x,5.162,H+2.94,3.29,.33,.457);
    for(const t of signs)g.box(m.steel,x+1.57*t,5.16,H+1.48,.16,.17,2.96,true);
   }
  }
 }
 for(const l of [0,1]){
  const e=l*H;
  for(const y of [-3.23,-.58,2.04]){
   couch(q,-6.17,y,e,4.27,0,l?teal:vinyl);
   light(h,-6.17,y,e+4.139,4.13,.45)
  }
  light(h,0,0,e+4.134,.64,7.81,1);
  if(q.mid){
   q.box(m.iron,3.56,-2.41,e+1.18,3.45,.41,2.36,true,.15);
   q.box(screen(m.ice),3.56,-2.192,e+1.4,3.19,.038,1.47);
   q.box(m.steel,3.61,-.99,e+.454,3.48,.96,.91,true,.163);
   q.box(m.ice,3.61,-.99,e+.952,3.41,.93,.086)
  }
 }
 h.console(2.68,4.43,0);
 h.console(2.68,2.1,H);
 h.devices.push(['route',-5.13,5,1.86,1.61]);
}
function foundry(h){
 const g=h.outer,q=h.inner,c=h.c,z=h.z;
 // Offset heat exchangers, the cut-back steel roof and glowing risers.
 for(const s of signs){
  const y=s>0?8.92:-10.99;
  const path=[[-10.24,y,.24],[-10.22,y,3.79],[-7.48,y,4.42],[-5.38,y,7.98],[-1.31,y,11.22],[4.3,y,11.61]];
  g.sweep(m.iron,path,1.2,.77,[0,1,0]);
  if(g.near){
   g.sweep(m.steel,path.map(v=>sum(v,[0,s*.396,.15])),.34,.24,[0,1,0]);
   g.sweep(glow(c),path.map(v=>sum(v,[0,s*.41,-.29])),.147,.21,[0,1,0])
  }
 }
 for(let j=0;j<3;j++){
  const x=4.52+j*2.39,top=z+[4.25,7.53,5.53][j];
  g.drum(m.iron,x,-8.56,(z+top)*.5,1.91,1.91,top-z,true,g.mid?16:7);
  if(g.near)for(let n=0;n<4;n++){
   const y=top-.249-.66*n;g.drum(n===1?c:m.steel,x,-8.56,y,2.05,2.05,.227,false,9);
  }
  if(g.mid)g.drum(c,x,-8.56,top+.52,.149,.15,1.14,false,6)
 }
 for(const x of [-8.18,-4.55]){
  g.drum(m.steel,x,-7.99,z+1.78,3.19,3.19,3.56,true,g.mid?16:7);
  for(const e of [.53,2.72,3.53])g.belt(e===.53?c:m.iron,x,-7.99,z+e,1.64,1.64,.164,12);
  if(g.mid)h.devices.push(['fan',x,-7.99,z+3.66,1.36])
 }
 for(const s of signs){
  const x=s*10.81;
  g.box(m.black,x,.31,z*.5,1.02,10.57,z,true);
  for(const y of [-4.78,4.89])g.box(m.steel,x,y,z*.5,1.3,1.51,z+.19,true);
  if(g.near)for(let j=-3;j<=3;j++)g.box(m.steel,x+s*.56,.03,4.2+j*1.03,.19,7.79,.326)
 }
 for(let i=0;i<2;i++){
  const path=[[-7+i*.54,9.81,.19],[-7+i*.54,9.81,3.36-i*.36],[-5.86+i*.54,9.81,4.38-i*.36],[-3.57+i*.54,9.81,4.38-i*.36],[-2.57+i*.54,9.81,5.39-i*.36],[-2.57+i*.54,9.23,7.41],[3.51+i*.54,8.61,7.41],[4.28+i*.54,8.51,7.71],[4.28+i*.54,8.39,10.7],[4.28+i*.54,-8.29,10.7]];
  if(g.near){
   g.sweep(m.black,path,.518,.48,[0,1,0]);
   g.sweep(glow(i?c:m.peach),path.map(v=>sum(v,[0,.22,.18])),.189,.21,[0,1,0]);
  }
 }
 // Catwalk and service deck. Ceiling trusses stay above walking headroom.
 if(g.near){
  g.box(m.iron,-9.4,1.1,H-.21,5.96,16.7,.384,true,.21);
  ledge(g,-12.19,-7.14,-12.19,9.19,H,m.peach);
  for(const x of [-8.88,4.32])g.box(m.steel,x,8.63,H/2,.65,.88,H,true);
  for(let j=0;j<4;j++){
   g.box(m.iron,-9.41,7.63-j*3.05,z+.524,1.83,.63,1.04,true);
   g.box(m.peach,-9.41,7.63-j*3.05,z+1.094,1.75,.42,.1)
  }
 }
 // Machine room to port and a separately accessible panel room above.
 for(let l=0;l<2;l++){
  const e=l*H;
  h.door(-2.57,1.39,e,pi*.5,'room',2.29);
  h.ribbon(-2.57,-4.35,-2.57,.077,e,H,gel,true);
  h.ribbon(-2.57,2.69,-2.57,h.front[l],e,H,gel,true);
  if(!q.mid)continue;
  for(const y of [-2.54,4.64]){
   q.drum(m.iron,-6.88,y,e+.572,3.8,3.8,1.145,true,16);
   q.drum(m.steel,-6.88,y,e+1.24,3.59,3.59,.29,true,16);
   q.belt(glow(c),-6.88,y,e+1,1.96,1.96,.16,16);
   h.devices.push(['fan',-6.88,y,e+1.485,1.61]);
   q.drum(m.steel,-6.88,y,e+3.32,2.1,2.1,1.69,true,15);
   q.belt(glow(c),-6.88,y,e+2.54,1.13,1.13,.174,15)
  }
  for(const sign of signs){
   q.box(m.iron,4.814,sign*2,e+1.4,.9,3.05,2.8,true);
   q.box(screen(c),4.352,sign*2,e+1.75,.078,2.73,1.66);
   for(const j of [-1,0,1])q.box(j?c:m.peach,4.311,sign*2+j*.599,e+.413,.08,.18,.54)
  }
  light(h,0,-.47,e+4.14,2.12,.384,1);
  for(const x of [-8.74,-1.52,1.66])q.box(glow(c),x,.31,e+3.79,.134,10.48,.133);
  q.box(m.brass,1.34,0,e+.019,.12,10.8,.038)
 }
 h.console(2.94,4.77,0);h.console(2.98,0,H,pi/2);h.console(-4.85,.09,H);
 g.drum(m.deck,-3.89,.93,z+.114,8,8,.233,true);
 g.pad(-3.89,.93,z+.231,3.92,c);
}
function lounge(h){
 const g=h.outer,q=h.inner,z=h.z,c=h.c;
 // A continuously tilted oval lantern with a clear garden at its centre.
 const ring=(s,u=0,v=0)=>{
  const a=tau*s;
  return [(11.53+v)*cs(a),-.17+(10.53+v)*sn(a),z+4.28+2.63*cs(a)-1.58*sn(a)+u]
 };
 const n=[56,32,22,13][g.lod];
 const loop=(mat,u,v,w,d)=>g.sweep(mat,runs(n,t=>ring(t,u,v)),w,d,[0,0,1],true);
 loop(m.edge,0,0,1.34,.75);
 loop(m.coral,-.51,0,1.03,.21);
 if(g.near){
  loop(m.ice,.233,.667,.075,.097);
  loop(glow(c),-.21,-.676,.1,.17);
  loop(m.steel,-.86,-.09,.79,.31)
 }
 for(let j=0;j<n;j++){
  const a=ring(j/n,-.87,-.23),b=ring((j+1)/n,-.87,-.23),d=[a[0]*.86,a[1]*.86,z],e=[b[0]*.86,b[1]*.86,z];
  // Broad garden exits at the north and south arcs.
  if(Math.abs(a[0])<3.34||a[0]>5.2&&a[1]<-1.73||a[1]<-6.5)continue;
  if(g.mid){
   const w=h.glass;
   w.face(d,e,b,a,lilac);
   g.bar(m.iron,d,a,.092);
   if(g.physical){
    const horizontal=Math.hypot(d[0]-e[0],d[1]-e[1]);
    const ar=Math.atan2(e[1]-d[1],e[0]-d[0]);
    g.hull(rect((e[0]+d[0])/2,(e[1]+d[1])/2,z,horizontal,.12,0,1,ar),rect((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,horizontal*1.17,.12,0,1,ar))
   }
  }else g.face(d,e,b,a,m.violet)
 }
 for(const s of signs){
  spine(g,[[s*8.81,8.82,.05],[s*6.71,7.84,3.31],[s*7.41,7.82,5.31],[s*9.12,6.11,7.3],[s*10.83,3.71,10.88+2.46*s]],.81,.72,c);
  spine(g,[[s*9.79,-8.93,.01],[s*10.55,-5.11,3.78],[s*9.22,-5.86,6.97],[s*9.25,-5.9,12.9+2*s]],.9,.84,m.ice,[s,0,0]);
 }
 // Broad illuminated entrance staircase and curved overlook.
 if(g.near){
  for(const [x,w] of [[-9.162,3.34],[3.94,11.71]]){
   g.drum(m.deck,x,8.74,H-.117,w,4.88,.25,true);
   g.belt(m.coral,x,8.74,H-.12,w/2+.02,2.47,.166)
  }
  for(let i=0;i<20;i++){
   const y=13.39-(i+.5)*.318,top=(i+1)*.22;
   g.box(m.deck,-4.71,y,top-.144,5.06,.318,.288,true);
   if(g.mid)g.box(i%4===3?c:m.white,-4.71,y+.142,top-.027,4.99,.054,.058)
  }
  for(const s of signs){
   g.bar(m.edge,[-4.71+2.58*s,13.44,.17],[-4.71+2.58*s,7.03,H+.17],.34,.6);
   g.bar(c,[-4.71+2.58*s,13.44,.51],[-4.71+2.58*s,7.03,H+.51],.153,.136);
   plant(g,8.71*s,8.84,0,1.15,s,true);
   plant(g,s*8.47,8.24,H,.749,s+1,s===1)
  }
 }
 // Round stage and overlooking box seats. The columns leave the centre aisle open.
 for(let l=0;l<2;l++){
  const e=l*H;
  if(!q.mid)continue;
  const shade=l?m.ice:m.coral;
  q.drum(m.steel,-5.41,.61,e+.166,5.68,5.68,.33,true,26);
  q.belt(shade,-5.41,.61,e+.23,2.857,2.857,.137,28);
  q.arcLine(glow(c),-5.41,.61,e+.355,2.33,2.33,.064,.038);
  h.devices.push(['globe',-5.41,.61,e+2.04,1.34]);
  couch(q,-5.48,-3.29,e,4.9,0,l?teal:plum);
  couch(q,4.08,.69,e,4.69,pi*.5,orchid);
  for(const x of [-8.68,3.91])light(h,x,-3.23,e+4.14,2.41,.447);
  for(const r of [1.95,2.77]){
   q.arcLine(glow(shade),-5.41,.61,e+3.849,r,r,.093,.127,0,tau,24);
  }
  q.box(screen(c),-9.97,.61,e+2.02,.143,5.86,2.62)
 }
 h.console(2.63,4.73,0);h.console(2.65,3.92,H);
 g.drum(m.deck,-2.81,-.87,z+.14,8.37,8.37,.28,true);
 g.pad(-2.81,-.87,z+.28,4.165,c);
 if(g.near){
  couch(g,-4.67,5.46,z,2.89,0,plum);table(g,-4.676,6.8,z,1.66,.78);
  plant(g,2.95,3.82,z,1.1,19,true);
 }
}
// Template coordinates are metres, centred on the sidewalk. The same
// generator yields outside, nearby interiors, glass and their solid sections.
const designs=[homes,retail,port,foundry,lounge];
export function venue(k,lod=0,physics=false){
 const h=new Hall(k,lod,physics),g=h.outer,q=h.inner;
 for(let l=0;l<=h.levels;l++){
  h.floor(l,l===h.levels?9.55:9.72);
  if(l!==h.levels){steps(h,l);balcony(h,l)}
 }
 h.shaft();gardens(h);
 if(g.mid){
  for(let j=0;j<h.levels;j++){
   const e=j*H;
   // A luminous centre line leads from the street to the lift and the two stair landings.
   for(const s of signs){
    q.box(m.iron,s*1.13,.54,e+.009,.113,11.89,.02);
    q.box(j?m.peach:h.c,s*1.13,.54,e+.024,.045,11.93,.023);
    q.box(h.c,s*.64,-5.79,e+.027,.47,.061,.04,false,0,s*.48);
   }
   for(const y of [-5.26,5.19]){
    q.box(m.steel,3.69,y,e+.019,4.98,.104,.038);
    q.box(h.c,3.69,y,e+.038,4.87,.043,.034);
   }
   q.box(m.peach,0,back+.51,e+3.31,3.1,.42,.061)
  }
 }
 designs[k](h);
 signboard(h);
 return h
}
