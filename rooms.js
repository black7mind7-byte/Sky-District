import {Form,ink as m,color,ellipse,cs,sn,pi,runs,sum,dif} from './kiln.js?build=150';
export const H=4.4,back=-6.48,carY=-8.43,doorHeight=3.13;
export const rises=[3,2,2,2,2];
export const shades=[m.peach,m.vio,m.ice,m.red,m.coral];
export const ids=['Sky Residences','Nexus Shopping Center','Aether Skyport','Crimson Industrial Facility','Nova Entertainment Center'];
export const gel=color(0x81cde6,7),lilac=color(0xb577ef,7),pale=color(0xffd798,7),water=color(0x209fed,8);
export const glow=c=>[...c.slice(0,3),9],screen=c=>[...c.slice(0,3),10],holo=c=>[...c.slice(0,3),11];
export const lime=color(0x63feb6,3),vinyl=color(0x344571),plum=color(0x553255),orchid=color(0x996487),elm=color(0xbe795c),sand=color(0xf7ce94),teal=color(0x3e8190);
export const signs=[-1,1],width=10.72;
const granite=color(0x9895a9,6);
export function ledge(g,x1,y1,x2,y2,z,c=m.ice,h=.97){
 if(!g.mid)return;
 const a=[x1,y1,z],b=[x2,y2,z],up=[0,0,h],len=Math.hypot(x2-x1,y2-y1);
 g.bar(m.steel,sum(a,up),sum(b,up),.075,.086);
 if(g.physical)g.box(m.steel,(x1+x2)/2,(y1+y2)/2,z+h*.5,len,.079,h,true,0,Math.atan2(y2-y1,x2-x1));
 g.bar(c,sum(a,up,.82),sum(b,up,.82),.027,.039);
 const n=g.fine?Math.ceil(len/1.76):1;
 for(let i=0;i<=n;i++){
  const v=sum(a,dif(b,a),i/n);g.bar(m.steel,v,sum(v,up),.067)
 }
}
export function plant(g,x,y,z,r=1,seed=0,pink=false){
 if(!g.near)return;
 if(!g.mid){
  g.shell([ellipse(x,y,z,.21*r,.21*r,4),ellipse(x,y,z+.97*r,.17*r,.17*r,4)],m.bark,false,false);
  g.shell([ellipse(x,y,z+.75*r,.68*r,.49*r,5),ellipse(x,y,z+1.24*r,1.83*r,1.46*r,5),ellipse(x+.14*r,y,z+1.91*r,.58*r,.71*r,5)],pink?m.lilac:m.moss,false,true,false);return
 }
 g.drum(m.steel,x,y,z+.224,2*r,2*r,.44,true,10);
 if(g.physical)g.drum(m.bark,x,y,z+.43+.77*r,.148,.148,1.56*r,true,5);
 g.drum(m.moss,x,y,z+.467,1.89*r,1.89*r,.14,false,9);
 g.belt(m.peach,x,y,z+.32,r+.015,r+.015,.058,10);
 if(g.fine)for(let i=0;i<6;i++){
  const a=i*1.048;
  g.drum(i%2?m.moss:m.leaf,x+.72*r*cs(a),y+.69*r*sn(a),z+.61,.54*r,.57*r,.46,false,5)
 }
 g.tree(x,y,z+.48,r*1.24,seed,pink)
}
export function bed(g,x,y,z,w,d,shade=m.leaf){
 if(!g.near)return;
 g.box(m.steel,x,y,z+.185,w,d,.37,true,.14);
 g.box(shade,x,y,z+.47,w*.927,d*.83,.33,false,.13);
 if(g.mid)for(let i=0;i<6;i++)g.drum(i%3?m.moss:shade,x+w*(i/6-.428),y,z+.63+.08*sn(i*45),.61,.55,.48,false,6)
}
export const smooth=(p,n)=>runs(n,t=>{
 const k=Math.min(p.length-2,Math.floor(t*(p.length-1))),u=t*(p.length-1)-k;
 return p[k].map((x,i)=>{
  const b=p[k+1][i],c=p[Math.max(0,k-1)][i],d=p[Math.min(k+2,p.length-1)][i];
  return x+.5*u*((b-c)+u*((2*c-5*x+4*b-d)+u*(3*(x-b)+d-c)))
 })
});
export function spine(g,p,w,d,c=m.ice,front=[0,1,0],body=m.edge){
 const points=smooth(p,g.fine?24:g.mid?13:g.near?8:5);
 g.sweep(body,points,w,d,front);
 if(g.near)g.sweep(c,points.map(v=>sum(v,front,d*.53)),.108,.094,front)
}
export class Hall{
 constructor(k,lod,physical){
  this.index=k;this.levels=rises[k];this.z=H*this.levels;this.c=shades[k];
  this.physical=physical;
  this.outer=new Form(lod,physical);this.inner=new Form(lod,physical);this.glass=new Form(lod,physical);
  this.doors=[];this.panels=[];this.devices=[];this.tracks=[];this.bays=[];this.walk=[];
  this.front=[[8.18,4.35,3.34],[8.18,5.39],[7.55,4.5],[8.18,6.44],[8.18,5.8]][k]
 }
 // Independent sections leave real holes for the stairs, lift and atrium.
 floor(level,front=9.72,rear=-10.63){
  const g=this.outer,z=H*level,k=this.index,c=this.c,isMall=k===1&&level===1;
  const cut=level!==0,h=.247;
  const part=(a,b,l,r)=>{
   if(b-a<.004||r-l<.004)return;
   g.box(k===3?m.slate:granite,(a+b)/2,(l+r)/2,z-h/2,b-a,r-l,h,true)
  };
  const slab=(x,X,a,b)=>{
   if(k===4&&level===1&&a<7.03&&b>7.03&&x< -1.93&&X> -7.495){
    part(x,X,a,7.03);part(x,-7.495,7.03,b);part(-1.93,X,7.03,b)
   }else part(x,X,a,b)
  };
  if(!g.mid){
   g.box(k===3?m.iron:m.edge,0,(front+rear)*.5,z-.23,21.69,front-rear,.46,false,.92);
   if(g.near)g.box(c,0,(front+rear)*.5,z-.22,21.81,front-rear+.11,.097,false,.92);
   return
  }
  if(cut){
   slab(-width,-1.85,rear,back);slab(1.85,width,rear,back);
   slab(-1.85,1.85,rear,-10.34);
   if(isMall){
    slab(-width,5.57,back,-3.56);slab(-width,5.57,3.6,front);
    slab(-width,-8.54,-3.56,3.6);slab(-2.34,5.57,-3.56,3.6)
   }else slab(-width,5.57,back,front);
   slab(5.57,9.82,back,-4.2);slab(5.57,9.82,4.2,front);
   slab(9.82,width,back,front);
  }else{
   slab(-width,width,back,front);slab(-width,-1.85,rear,back);slab(1.85,width,rear,back);
   slab(-1.85,1.85,rear,-10.34)
  }
  const wrap=(y,sign)=>{
   if(k===4&&level===1&&sign>0)return;
   g.box(m.steel,0,y,z-.249,21.71,.28,.37,false,.056);
   g.box(c,0,y+sign*.15,z-.151,21.57,.054,.057);
  };
  wrap(rear,-1);wrap(front,1);
  for(const s of signs){
   g.box(k===3?m.iron:m.alloy,s*(width+.04),(rear+front)*.5,z-.21,.21,front-rear+.19,.39,false,.045);
   g.box(c,s*(width+.15),(rear+front)*.5,z-.176,.044,front-rear,.049)
  }
 }
 // Panes are separate translucent surfaces near the player. Each has a
 // matching thin collider. Distant shells use a single textured curtain wall.
 ribbon(x1,y1,x2,y2,z,h,c=gel,inRoom=false){
  const len=Math.hypot(x2-x1,y2-y1);if(len<.03)return;
  const k=this.index,g=inRoom?this.inner:this.outer,x=(x1+x2)/2,y=(y1+y2)/2,yaw=Math.atan2(y2-y1,x2-x1);
  if(!g.mid){
   if(!inRoom)g.box([m.shop,m.violet,m.cyan,m.coal,m.violet][k],x,y,z+h*.5,len,.17,h,false,0,yaw);
   return
  }
  this.glass.box(c,x,y,z+h*.5,len,.096,h,true,0,yaw);
  g.box(k===3?m.iron:m.steel,x,y,z+.151,len,.21,.30,false,0,yaw);
  g.box(m.steel,x,y,z+h-.14,len,.184,.28,false,0,yaw);
  const n=Math.max(1,Math.round(len/(g.fine?1.68:2.4)));
  for(let j=0;j<=n;j++)g.box(k===3?m.black:m.iron,x1+(x2-x1)*j/n,y1+(y2-y1)*j/n,z+h*.5,.086,.198,h,false,0,yaw);
  if(g.mid&&len>2.13){
   g.box(m.alloy,x,y,z+.337,len,.234,.049,false,0,yaw);
   g.box(k===3?m.copper:m.brass,x,y,z+h-.365,len,.217,.053,false,0,yaw)
  }
  if(g.fine){
   g.box(m.steel,x,y,z+h*.761,len,.14,.068,false,0,yaw);
   g.box(glow(this.c),x,y,z+h-.278,len,.17,.045,false,0,yaw)
  }
 }
 door(x,y,z,a=0,type='entry',span=3.16,clear=H){
  const g=type==='room'?this.inner:this.outer,c=type==='lift'?m.ice:this.c;
  this.doors.push({x,y,z,a,type,span,level:Math.round(z/H)});
  const add=(mat,t,e,height,w,d,h,hit=false)=>g.box(mat,x+cs(a)*t-sn(a)*e,y+sn(a)*t+cs(a)*e,z+height,w,d,h,hit,0,a);
  if(!g.mid){if(type==='entry')add(m.shop,0,0,1.52,span,.22,3.1);return}
  for(const s of signs){
   add(m.steel,s*(span*.5+.102),0,doorHeight*.5,.204,.48,doorHeight,true);
   add(c,s*(span*.5+.076),0,doorHeight*.5,.058,.5,doorHeight*.94);
  }
  add(m.iron,0,0,(clear+doorHeight)*.5,span+.58,.48,clear-doorHeight,true);
  add(c,0,0,doorHeight+.054,span+.62,.52,.102);
  add(m.steel,0,0,.019,span,.64,.038);
  for(let j=0;j<=(type==='lift'?Math.round(z/H):2);j++)add(m.milk,(j-(type==='lift'?Math.round(z/H):2)*.5)*.27,0,doorHeight+.34,.124,.51,.171);
  if(type==='entry'){
   for(const s of signs){
    g.bar(m.peach,[s*.61,y+.97,z+.025],[0,y+.54,z+.025],.079,.032);
    add(m.iron,s*(span*.5+.223),.203,1.56,.243,.43,3.12);
    add(m.brass,s*(span*.5+.131),.409,1.56,.053,.079,3.11);
    add(c,s*(span*.5+.241),.43,1.87,.065,.041,2.22);
    for(let i=0;i<3;i++)add(m.peach,s*(span*.5+.232),.435,.23+i*.112,.135,.046,.033);
    add(m.steel,s*1.29,.73,.017,.31,1.02,.033);
    for(let i=0;i<4;i++)add(c,s*1.29,.474+i*.18,.038,.21,.036,.024);
   }
   add(m.black,0,.48,3.255,span+.83,.47,.17);
   add(m.brass,0,.713,3.294,span+.859,.063,.056);
   add(m.peach,0,.54,3.161,span+.54,.165,.023);
   g.box(glow(c),x,y-.87,z+.015,span*.76,.057,.03)
  }
 }
 shaft(){
  const g=this.outer;if(!g.mid)return;
  const top=this.z+3.75;
  for(const s of signs)this.ribbon(s*1.89,-10.32,s*1.89,back,0,top,gel);
  this.ribbon(-1.89,-10.32,1.89,-10.32,0,top,gel);
  for(let l=0;l<=this.levels;l++){
   this.door(0,back,l*H,0,'lift',3.22,l===this.levels?3.75:H);
   for(const s of signs){
    g.box(m.iron,s*1.79,back,l*H+1.85,.19,.45,3.7,true);
    g.box(screen(m.ice),s*1.68,back+.261,l*H+1.27,.22,.1,.48)
   }
  }
  g.box(m.edge,0,carY,top+.14,4.16,4.34,.28,true,.27);
  g.box(m.ice,0,carY,top+.032,4.23,4.42,.09,false,.28);
  g.box(m.slate,0,carY,-.26,3.8,3.9,.24,true);
  for(const s of signs){
   g.box(m.iron,1.93*s,carY,top/2,.19,.16,top);
   g.box(m.ice,1.98*s,carY,top/2,.11,.08,top);
  }
 }
 console(x,y,z,a=0){
  const g=this.inner,c=this.c;
  this.panels.push([x,y,z,a]);if(!g.mid)return;
  const box=(mat,t,b,d,w,h,high,hit=false)=>g.box(mat,x+cs(a)*t-sn(a)*b,y+sn(a)*t+cs(a)*b,z+d,w,h,high,hit,0,a);
  box(m.iron,0,0,.59,.91,.57,1.18,true);
  box(m.steel,0,0,1.255,1.46,.68,.17,true);
  box(m.black,0,-.22,1.58,1.43,.19,.68,true);
  box(screen(c),0,-.107,1.58,1.26,.04,.54);
  box(m.milk,0,.29,.82,.68,.022,.057);
  for(let j=-1;j<=1;j++)box(j?c:m.milk,j*.32,.108,1.359,.21,.19,.034);
  for(const s of signs)box(c,.62*s,0,1.34,.055,.67,.043);
  g.arcLine(c,x,y,z+.023,1.14,1.14,.046,.029,.04,pi-.08,14);
  this.devices.push(['icon',x,y,z+2.44,.5]);
 }
}

// Reversible circulation from every floor. All staircase risers fit the
// existing step threshold and the headroom accommodates a full jump.
export function steps(h,l){
 const g=h.outer,z=l*H,x=7.695,k=h.index,c=h.c;
 if(!g.mid){
  if(g.near)g.bar(m.steel,[x,4.2,z],[x,-4.2,z+H],4,.32);
  return
 }
 if(k===1){
  for(const s of signs){
   const u=x+s*.994;
   h.tracks.push({x:u,y:0,z,s});
   // Physical running surface under the moving comb plates.
   const bottom=[u,4.2,z-.163],top=[u,-4.2,z+H-.163];
   g.bar(m.slate,bottom,top,1.907,.309);
  }
  g.bar(m.steel,[x,4.2,z+.418],[x,-4.2,z+H+.418],.136,.93);
  g.bar(m.peach,[x,4.2,z+.941],[x,-4.2,z+H+.941],.146,.108);
 }else{
  for(let i=0;i<20;i++){
   const y=4.2-(i+.5)*.42,height=z+(i+1)*H/20;
   g.box(k===3?m.steel:m.deck,x,y,height-.156,3.83,.42,.312,true);
   g.box(i%4===3?c:m.edge,x,y+.19,height-.023,3.8,.055,.049);
  }
 }
 for(const s of signs){
  const u=x+s*1.977;
  g.bar(k===3?m.brass:m.edge,[u,4.2,z-.136],[u,-4.2,z+H-.136],.151,.41);
  g.bar(c,[u,4.2,z+.98],[u,-4.2,z+H+.98],.115,.106);
  g.bar(m.steel,[u,4.2,z+.894],[u,-4.2,z+H+.894],.145,.141);
  if(g.physical){
   const row=a=>[[u-.068,4.175,z+a],[u+.068,4.175,z+a],[u+.068,-4.175,z+H+a],[u-.068,-4.175,z+H+a]];
   g.hulls.push([row(.02),row(.976),true])
  }
  for(let i=0;i<=8;i++)g.box(m.steel,u,4.2-1.05*i,z+H*i/8+.406,.08,.08,.88)
 }
}
export function balcony(h,l){
 const g=h.outer,z=l*H,front=h.front[l],c=h.c,k=h.index;
 const pane=[pale,lilac,gel,color(0xd4a690,7),lilac][k];
 if(!g.mid&&k===3){
  g.box(m.iron,-1.2,.28,z+H*.5,18.7,13.91,H,false,.54)
 }else{
  const left=k===0?-10.19+l*.87:-10.21;
  const y=front;
  const jamb=1.76;
  const ly=k===4&&l===0?5.66:y;
  h.ribbon(left+.72,ly,-jamb,ly,z,H,pane);
  if(ly!==y)h.ribbon(-jamb,ly,-jamb,y,z,H,pane);
  h.ribbon(jamb,y,5.52,y,z,H,pane);
  h.ribbon(left,back,left,ly-.72,z,H,pane);
  h.ribbon(left,ly-.72,left+.72,ly,z,H,pane);
  h.ribbon(left,back,-1.92,back,z,H,pane);
  h.ribbon(1.92,back,10.22,back,z,H,pane);
  h.ribbon(10.22,back,10.22,Math.max(4.42,y),z,H,pane);
  if(y>6.8)h.ribbon(5.52,y,10.22,y,z,H,pane);
  h.door(0,y,z,0,l?'terrace':'entry',3.36);
  if(g.mid){
   for(const u of [left+.2,5.45,10.04]){
    for(const f of [back+.22,y-.18]){
     if(u>9&&y<4.8&&f>0)continue;
     g.box(k===3?m.iron:m.steel,u,f,z+H*.5,.418,.42,H,true,.081);
     g.box(glow(c),u,f+.221,z+H*.48,.064,.051,H*.896)
    }
   }
  }
 }
 if(!g.near)return;
 g.box(k===3?m.iron:m.edge,0,front+.066,z+H-.24,20.84,.58,.36,false,.132);
 g.box(glow(c),0,front+.376,z+H-.262,20.57,.058,.077);
 if(g.mid){
  if(l>0&&k!==2&&k!==4){
   ledge(g,-10.4,9.44,-1.98,9.44,z,c);
   ledge(g,1.98,9.44,10.39,9.44,z,c)
  }
  if(k!==3)for(const s of signs)ledge(g,s*10.43,-10.37,s*2.19,-10.37,z,c);
 }
}
export function light(h,x,y,z,w,d,k=0){
 const g=h.inner;if(!g.mid)return;
 g.box(m.iron,x,y,z-.095,w,d,.16,false,.08);
 g.box(glow(k?m.peach:h.c),x,y,z-.189,w*.953,d*.77,.031,false,.049)
}
export function couch(g,x,y,z,w,a=0,c=vinyl){
 if(!g.mid)return;
 const seat=(ink,u,v,t,length,depth,height,r=0,solid=false)=>g.box(ink,x+cs(a)*u-sn(a)*v,y+sn(a)*u+cs(a)*v,z+t,length,depth,height,solid,r,a);
 seat(m.iron,0,0,.246,w,.893,.43,.124,true);
 seat(c,0,.051,.53,w,.895,.204,.095,true);
 seat(c,0,-.374,.789,w,.228,.71,.083,true);
 if(g.fine){
  seat(m.peach,0,.463,.175,w*.91,.04,.034);
  for(const s of signs)seat(c,s*(w/2-.093),0,.62,.186,.86,.38,.062)
 }
}
export function table(g,x,y,z,w=1.62,d=.77){
 if(!g.mid)return;
 g.box(m.steel,x,y,z+.366,w*.56,d*.69,.678,true,.11);
 g.box(elm,x,y,z+.725,w,d,.12,true,.11);
 g.box(m.peach,x,y,z+.647,w*.94,d*.88,.035);
 if(g.fine){
  g.drum(m.edge,x+.27,y,z+.882,.18,.18,.22,false,9);
  g.box(teal,x-.35,y,z+.824,.45,.35,.083)
 }
}
export function gardens(h){
 const g=h.outer,z=h.z,c=h.c;
 if(!g.near)return;
 for(const s of signs){
  ledge(g,10.51*s,8.56,10.51*s,-7.61,z,c);
  ledge(g,10.44*s,-10.33,s*2.26,-10.33,z,c)
 }
 for(const x of [5.59,9.81]){
  ledge(g,x,-4.16,x,4.16,z,c);
  if(g.mid)g.box(m.steel,x,0,z+.37,.126,8.38,.74,true)
 }
 ledge(g,5.6,4.22,9.85,4.22,z,c);
 if(g.mid)g.box(m.steel,7.72,4.24,z+.37,4.23,.128,.74,true);
 if(h.index===3)return;
 for(const s of signs){
  plant(g,9.28*s,7.86,z,.96,s+42,s===1);
  bed(g,s*6.65,9.04,z,4.88,1.08);
  if(g.mid)plant(g,s<0&&h.index===1?-9.57:6.05*s,-9.22,z,.94,13+s,s<0);
 }
}

// Strip lettering cut into the illuminated fascia and lift lintels.
const types={
 A:'0f11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',
 G:'0f10101711110f',H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',
 N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'111111110a0a04',W:'11111115151b11',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
 0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e'
};
export function letters(g,label,x,y,z,h,c,sign=1){
 if(g.physical||!g.mid)return;
 const px=h/7;
 for(let k=0;k<label.length;k++){
  let v=types[label[k]];if(!v)continue;
  for(let r=0;r<7;r++){
   const line=parseInt(v.slice(r*2,r*2+2),16);
   for(let i=0;i<5;i++)if(line&(16>>i)){
    const b=i;
    while(i<4&&line&(8>>i))i++;
    const x1=x+sign*(k*6-label.length*3+.47+b)*px,x2=x1+sign*(i-b+1.03)*px;
    const t=z+h/2-r*px;
    g.face([x1,y,t-px*1.004],[x2,y,t-px*1.004],[x2,y,t],[x1,y,t],c)
   }
  }
 }
}
export function signboard(h){
 const g=h.outer,c=h.c,f=h.front[0];
 if(!g.mid)return;
 const title=['SKY','NEXUS','AETHER','CRIMSON','NOVA'][h.index],w=1.23+title.length*.55;
 g.box(m.iron,0,f+.37,3.708,w,.24,.864,false,.102);
 g.box(m.black,0,f+.505,3.708,w-.18,.05,.713);
 letters(g,title,0,f+.541,3.704,.537,c);
 for(const s of signs)g.box(c,s*(w/2-.154),f+.542,3.707,.06,.053,.631);
 for(let i=0;i<=h.levels;i++){
  const z=i*H+3.46;
  for(const s of signs){
   g.box(m.black,0,back+s*.285,z,2.09,.094,.483);
   letters(g,'LIFT '+i,0,back+s*.344,z,.325,m.ice,s);
  }
 }
 if(h.index===2){
  for(const s of signs){
   g.box(m.black,s*4.19,5.361,H+2.97,3.22,.085,.49);
   letters(g,s<0?'ARRIVAL':'DEPART',s*4.19,5.419,H+2.97,.37,s<0?m.ice:m.peach);
  }
 }
}
