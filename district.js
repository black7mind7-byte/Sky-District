import {exchange} from './exchange.js?build=150';
// Deterministic 36 m city lots surrounding the original central neighbourhood.
// Only renderable lots near the camera and a short collision margin are retained.
const S=36,identity=[1,0,0,0,1,0,0,0,1];
const key=(i,j)=>i+','+j;
import {hash,editedCore,heart,plot,contour,envelope} from './parcels.js?build=150';
import {address,structures} from './access.js?build=150';
export {hash,info};
export function joinCore(groups){
 // Discard the old non-colliding horizon. Make four walking passages in the rim.
 return groups.filter(g=>g[0]<90).map(([id,svc,old])=>{
  if(id!==1&&id!==2)return [id,svc,editedCore(id,old)];
  const parts={};
  for(const [name,instances] of Object.entries(old))for(const arr of instances){
   const [x,y,z,w,d]=arr;
   const outerTrack=id===2&&Math.abs(y)>102&&z<10;
   const bucket=outerTrack?name.replace('|0|','|1|'):name;
   const list=parts[bucket]??=[];
   if(id===1&&(Math.abs(x)===101||Math.abs(y)===101)&&Math.max(w,d)>192){
    const k=w>d?0:1;
    for(const sign of [-1,1]){
     const v=arr.slice(),len=v[k+3];v[k]=sign*(len/4+2.8);v[k+3]=len/2-5.6;list.push(v);
    }
   }else list.push(arr);
  }
  return [id,svc,parts]
 }).concat(exchange())
}
const palettes=[
 ['Marine','Silver','Glass','GlowTeal','BAYLIGHT'],
 ['Ink','Oxide','Smoke','GlowSun','COPPER QUAY'],
 ['Purple','Steel','Night','GlowLilac','IRIS PARK'],
 ['Jade','Pearl','Glass','GlowIce','TIDELINE'],
 ['Vermilion','Basalt','Smoke','GlowPink','ROSE EAST'],
 ['Steel','WarmCast','Glass','GlowBlue','HALO HEIGHTS']
];
function palette(i,j){return palettes[Math.floor(hash(Math.floor(i/5),Math.floor(j/5),22)*palettes.length)]}
export const wardName=(x,y)=>palette(Math.floor(x/S),Math.floor(y/S))[4];
const towerWall=(x,y,z,w,d,h,round=false,cloud=false)=>({
 x,y,z,rot:identity,half:[w/2,d/2,h/2],dx:w/2,dy:d/2,dz:h/2,lo:z-h/2,hi:z+h/2,
 shape:round?1:0,cloud,pitched:false,service:0
});
function info(i,j){
 const a=hash(i,j,5),b=hash(i,j,6),c=hash(i,j,7),r=hash(i,j,9);
 const rail=i===1&&j>=-7&&j<=6;
 const open=a<.085;
 let size=17+b*8.2,depth=16+c*9.4;
 const round=a>.83&&!rail;if(round)depth=size;
 if(rail)size=17;
 const x=i*S+(rail?23:16+hash(i,j,2)*4),y=j*S+16+hash(i,j,3)*4;
 const h=open?5.4:12+Math.floor(17*Math.pow(r,1.35))*3.14;
 return {x,y,size,depth,h,round,open,rail,style:Math.floor(hash(i,j,15)*5)}
}
export function highIsland(i,j){
 // A low cloud in the line of sight from the summit makes the first landing approachable.
 if(i===0&&j===0)return {x:43,y:11,z:103,r:11.5};
 const x=i*184+38+(hash(i,j,38)-.5)*65,y=j*184+20+(hash(i,j,39)-.5)*91;
 return {x,y,z:94+Math.floor(hash(i,j,37)*5)*18,r:8+hash(i,j,40)*6}
}
function lot(i,j){
 const core=i>=-3&&i<3&&j>=-3&&j<3;
 const parts=[],bounds=[];
 const l={i,j,core,parts,bounds,cx:i*S+18,cy:j*S+18};
 if(core)return l;
 const {x,y,size:w,depth:d,h,round,open,rail,style}=info(i,j);
 const [metal,trim,glass,glow]=palette(i,j);
 function add(kind,mat,x,y,z,w,d,h,solid=false,facade=0,limit=420){
  parts.push({kind,mat,x,y,z,w,d,h,facade,range:limit*limit});
  if(solid)bounds.push(towerWall(x,y,z,w,d,h,kind==='Column'||kind==='Drum'))
 }
 const slab=(...args)=>add('Block',...args);
 const ring=(mat,cx,cy,z,size,dist=175)=>add('LightBand',mat,cx,cy,z,size,size,.075,false,0,dist);
 const shape=round?'Column':'Block';
 Object.assign(l,{x,y,w,d,h,round,open});
 // Lantern courts, through streets, or articulated high rises with setbacks.
 const padX=rail?x:i*S+18,padW=rail?21:27.6;
 slab(open?'Court':'Pavers',padX,j*S+18,-.002,padW,27.6,.24,true,0,199);
 if(open){
  add('Column','Steel',x,y,.49,9,9,.75,true,0,230);
  ring(glow,x,y,.91,8,180);
  for(let k=0;k<6;k++){
   const a=k*Math.PI/3,bx=x+8*Math.cos(a),by=y+8*Math.sin(a);
   add('Column','Basalt',bx,by,.43,2.1,2.1,.64,true,0,144);
   slab(metal,bx,by,2.14,.25,.25,3.35,true,0,113);
   add('Column',glow,bx,by,3.93,1.05,1.05,.6,false,0,162);
   add('Sedge','Leaf',bx,by,1.33,1.52,1.52,1.74,false,0,68);
  }
  return l
 }
 function skywalk(tw){
 if(!rail&&!round&&i!==0&&hash(i,j,28)>.69){
  const next=info(i+1,j);
  if(!next.open&&!next.rail&&!(i+1>=-3&&i+1<3&&j>=-3&&j<3)){
   const a=x+(l.site?3.36:tw*.5-.75),b=next.x-(next.h>=22?3.42:next.size*.31),z=Math.min(9.6+hash(i,j,53)*15,h*.69,next.h*.73);
   slab('Gunmetal',(a+b)/2,y,z,b-a,4.55,.74,true,0,236);
   // Two narrow piers hold up each free bridge end at a recessed facade.
   for(const [X,dir,on] of [[a,1,l.site],[b,-1,next.h>=22]]){
    if(!on)continue;
    for(const k of [-1,1]){
     slab('Steel',X+dir*.92,y+k*1.77,z*.5,1.03,.61,z,true,0,218);
     slab('GlowIce',X+dir*1.45,y+k*1.77,z*.5,.048,.077,z*.91,false,0,149)
    }
    slab(trim,X+dir*1.1,y,z-.72,2.26,4.64,.83,true,0,209)
   }
   for(const s of [-1,1]){
    slab(trim,(a+b)/2,y+s*2.15,z+.89,b-a,.19,1.1,true,0,145);
    slab('GlowIce',(a+b)/2,y+s*2.15,z+1.49,b-a,.21,.12,false,0,197);
    slab('GlowSun',(a+b)/2,y+s*2.22,z-.27,b-a,.22,.23,false,0,257);
   }
  }
 }
 }
 if(h>=22){
  const site=l.site=plot(contour(i,j),.118);
  l.h=site.h;l.w=site.w;l.d=site.d;l.round=site.id===0||site.id===2||site.id===4;
  skywalk(w);
  return l
 }
 const facility=address(i,j,info);
 if(facility){
  l.site=facility;Object.assign(l,{x:facility.x,y:facility.y,h:facility.h,w:facility.w,d:facility.d,round:facility.k===4});return l
 }
 const tower=(m,X,Y,start,W,D,H,fac=0,lim=482)=>add(shape,m,X,Y,start+H*.5,W,D,H,true,fac,lim);
 const tw=style===0?w*.79:w,td=style===0?d*.79:d;
 const ledge=style===1&&h>26?Math.round(h*.6):h;
 const type=-(1+style);
 tower(metal,x,y,.04,w+.35,d+.35,4,-6);
 tower(glass,x,y,4,tw,td,ledge-4,type);
 let rw=tw,rd=td,rx=x,ry=y;
 if(ledge<h){
  rw*=.65;rd*=.73;
  if(!round){rx+=tw*.11;ry-=td*.12}else rd=rw;
  tower(trim,x,y,ledge-.26,tw+.5,td+.5,.52);
  tower(glass,rx,ry,ledge,rw,rd,h-ledge,type);
 }
 tower(trim,rx,ry,h-.16,rw+.26,rd+.26,.36);
 if(round){
  ring(glow,rx,ry,h+.24,rw*.9);
  if(h>28)ring('LitCloud',x,y,h*.62,tw+.6,163);
 }else{
  for(const s of [-1,1]){
   const dx=rx+s*(rw*.5-.3);
   slab(metal,dx,ry,h+.27,.36,rd-.28,.19,false,0,210);
   slab(glow,dx,ry,h+.4,.12,rd*.72,.085,false,0,252);
   if(ledge>12){
    for(const side of [-1,1]){
     const sx=x+s*(tw/2-.46),sy=y+side*(td*.5-.38);
     slab(trim,sx,sy,ledge*.5,1.08,.96,ledge-.16,false,0,231);
     if(s===side||style%2===0)slab(glow,sx+s*.57,sy,ledge*.62,.09,.21,ledge*.73,false,0,258);
    }
   }
  }
  if(style===3){
   for(let a=0;a<3;a++)slab(metal,x,y-d/2-.23+a*.17,h*(.31+a*.22),w+.75,.66,.46,false,0,141);
  }
  // The ground-level portals and projecting sun shades sit outside the solid podium.
  slab('Ink',x,y+d*.5+.22,1.66,4.75,.12,3.13,false,0,101);
  slab('LitShop',x,y+d*.5+.29,1.49,2.87,.055,2.72,false,0,142);
  slab('Ink',x,y+d*.5+.34,1.51,.1,.06,2.8,false,0,77);
  slab(metal,x,y+d*.5+.8,3.6,6.7,1.56,.24,true,0,109);
  slab(glow,x,y+d*.5+1.61,3.57,6.6,.1,.12,false,0,157);
 }
 if(!round&&ledge>15&&hash(i,j,63)<.54){
  const h0=Math.min(ledge-5,21),w0=Math.min(h0*.61,td*.65);
  const side=hash(i,j,48)>.55?1:-1;
  const place=x+side*(tw/2+.14);
  const index=(i*3+j*2+Math.floor(i/5))&7;
  const mid=ledge-h0/2-2;
  slab('Ink',place,y,mid,.21,w0+.44,h0+.44,true,0,258);
  slab('Midnight',place+side*.26,y,mid,.022,w0,h0,false,-61-index,262);
  for(const e of [-1,1])slab(glow,place+side*.28,y+e*(w0/2+.189),mid,.03,.1,h0,false,0,251)
 }
 if(!round&&h>=20){
  const h0=ledge<25?ledge*.56:ledge*.76;
  slab('Ink',x,y,h0,tw+.41,td+.41,1.1,false,0,221);
  slab(glow,x,y,h0-.08,tw+.48,td+.48,.185,false,0,331);
  if(style===3)slab('LitLav',x,y,h0+.29,tw+.47,td+.47,.092,false,0,255);
 }
 const beacon=style===4&&hash(i,j,13)<.64||hash(i,j,13)<.12;
 if(beacon){
  ring('GlowSun',rx,ry,h+.265,Math.min(rw,rd)*.62,223);
  for(const t of [-1,1])slab('Ivory',rx+t*1.14,ry,h+.24,.48,3.8,.05,false,0,105);
  slab('Ivory',rx,ry,h+.24,2.34,.47,.05,false,0,105);
 }else{
  const mx=round?rx:rx-rw*.21,my=ry-rd*.19;
  const cap=style===2?5.4:style===1?4:2.2;
  slab(metal,mx,my,h+.2+cap*.5,5.2,4.6,cap,true,0,262);
  slab(trim,mx,my,h+.27+cap,5.36,4.76,.22,true,0,221);
  for(const sx of [-1,1]){
   add('Column','Ink',mx+sx*1.12,my,h+cap+.51,1.72,1.72,.38,true,0,93);
   ring('Steel',mx+sx*1.12,my,h+cap+.71,1.66,64);
  }
  if(style===2){
   add('Column','Steel',mx,my,h+cap+2.3,.36,.36,4.1,true,0,206);
   add('Column','GlowRed',mx,my,h+cap+4.45,.42,.42,.36,false,0,244);
  }
 }
 if(!beacon&&style===1&&h<56){
  const H=Math.min(13.2,71-h);
  for(let n=0;n<3;n++){
   const s=1.15-n*.21,size=Math.min(rw,rd)*s;
   add('Column',glass,rx,ry,h+.21+H*(n+.5)/3,size,size,H/3,true,-3,366);
   ring(glow,rx,ry,h+H*(n+1)/3,size+.32,330)
  }
 }else if(!beacon&&style===3&&h<54){
  for(let k=0;k<3;k++){
   const height=8+k*3.83;
   const bx=rx+rw*.23,by=ry+(k-1)*rd*.24;
   slab(k===1?trim:metal,bx,by,h+.2+height*.5,2.89,rd*.215,height,true,0,325);
   slab(glow,bx+.04,by,h+.18+height,2.96,rd*.22,.16,false,0,306);
   slab(glow,bx-1.46,by,h+height*.67,.09,.28,height*.57,false,0,229);
  }
 }
  skywalk(tw);
 return l
}
function perch(i,j){
 const {x,y,r,z}=highIsland(i,j);
 const parts=[];
 const pad={i,j,x,y,r,z,parts,wall:towerWall(x,y,z-.11,2*r,2*r,.22,true,true)};
 const puff=(px,py,pz,w,d,h)=>parts.push({kind:'Cloud',mat:'Pearl',x:px,y:py,z:pz,w,d,h,facade:-41,range:158000});
 // Rounded cumulus shelf and an almost planar crown that matches its one-way landing surface.
 puff(x,y,z-4.03,r*2.29,r*2.17,7.75);
 for(let n=0;n<14;n++){
  const a=n*6.2831853/14,R=r*(.78+hash(i,j,n+71)*.22),k=4+hash(i,j,n+55)*6;
  puff(x+Math.cos(a)*R,y+Math.sin(a)*R,z-.61-k*.52,k*1.39,k*1.28,k);
 }
 parts.push({kind:'Disc',mat:'Pearl',x,y,z:z-.19,w:r*2,d:r*2,h:.38,facade:-42,range:158000});
 for(const size of [1.93,1.58]){
  parts.push({kind:'LightBand',mat:size>1.7?'GlowSun':'LitHoney',x,y,z:z+.06,w:r*size,d:r*size,h:.082,facade:0,range:158000});
 }
 return pad;
}
export class Wards{
 constructor(){
  this.inside=null;this.closing=new Set();
  this.tiles=new Map();this.clouds=new Map();
  this.floor=towerWall(0,0,-1.25,1e8,1e8,2.2);
  this.road={kind:'Block',mat:'Asphalt',x:0,y:0,z:-.75,w:1460,d:1460,h:1.2,facade:-21,range:Infinity};
  this.cx=this.cy=NaN;
 }
 tile(i,j){
  const k=key(i,j);
  let o=this.tiles.get(k);
  if(!o){o=lot(i,j);this.tiles.set(k,o)}
  return o;
 }
 cloud(i,j){
  const k=key(i,j);
  let pad=this.clouds.get(k);
  if(!pad){pad=perch(i,j);this.clouds.set(k,pad)}
  return pad;
 }
 trim(x,y){
  const i=Math.floor(x/S),j=Math.floor(y/S);
  if(i===this.cx&&j===this.cy)return;
  this.cx=i;this.cy=j;
  for(const [id,o] of this.tiles)if(Math.abs(o.i-i)>16||Math.abs(o.j-j)>16)this.tiles.delete(id);
  for(const [id,o] of this.clouds)if(Math.abs(o.x-x)>612||Math.abs(o.y-y)>612)this.clouds.delete(id);
 }
 append(out,x,y,dx,dy){
  this.trim(x,y);
  out.push(this.floor);
  const gather=site=>{
   if(Math.abs(x-site.x)>dx+16||Math.abs(y-site.y)>dy+16)return;
   const add=b=>{if(Math.abs(x-b.x)<dx+b.dx&&Math.abs(y-b.y)<dy+b.dy)out.push(b)};
   if(site.civic)structures(site,add);else for(const b of envelope(site))add(b)
  };
  if(Math.abs(x)<dx+111&&Math.abs(y)<dy+111)for(const site of heart)gather(site);
  if(Math.max(Math.abs(x)+dx,Math.abs(y)+dy)>103){
   // The margin also catches the overhanging half of a skybridge.
   for(let i=Math.floor((x-dx-18)/S);i<=Math.floor((x+dx+1)/S);i++)
    for(let j=Math.floor((y-dy-1)/S);j<=Math.floor((y+dy+1)/S);j++){
     const lot=this.tile(i,j);if(lot.site)gather(lot.site);
     for(const o of lot.bounds)if(Math.abs(x-o.x)<o.dx+dx&&Math.abs(y-o.y)<o.dy+dy)out.push(o)
    }
  }
  const a=Math.round((x-38)/184),b=Math.round((y-20)/184);
  const pad=this.cloud(a,b);
  if(Math.abs(pad.x-x)<pad.r+dx&&Math.abs(pad.y-y)<pad.r+dy)out.push(pad.wall)
 }
 eachCloud(x,y,r,draw){
  for(let i=Math.floor((x-r-76)/184);i<=Math.ceil((x+r)/184);i++)for(let j=Math.floor((y-r-77)/184);j<=Math.ceil((y+r+30)/184);j++){
   let p=this.cloud(i,j);
   if((x-p.x)**2+(y-p.y)**2<r*r)draw(p);
  }
 }
 visible(view,lens,quality,emit,building,mirror=false){
  const [ex,ey,ez]=view.eye;
  const visible=(x,y,z,r)=>{
   const u=x-ex,v=y-ey,w=z-ez;
   const along=u*view.dir[0]+v*view.dir[1]+w*view.dir[2];
   if(along < -r)return false;
   if(Math.abs(u*view.right[0]+v*view.right[1]+w*view.right[2])>along*lens.tanX+r*(1+lens.tanX))return false;
   const up=lens.up;
   return Math.abs(u*up[0]+v*up[1]+w*up[2])<=along*lens.tanY*lens.tanY+r*(1+lens.tanY)*lens.tanY;
  };
  const i=Math.floor(ex/S),j=Math.floor(ey/S);
  this.road.x=i*S;this.road.y=j*S;
  emit(this.road);
  if(building)for(const site of heart){
   const dd=(site.x-ex)**2+(site.y-ey)**2;
   if(dd<(mirror?171:463)**2&&visible(site.x,site.y,site.h*.5,site.h*.53+9))building(site,dd);
  }
  const lim=mirror?157:400+62*quality,N=Math.ceil(lim/S);
  const detail=.45+.55*quality;
  for(let a=i-N;a<=i+N;a++)for(let b=j-N;b<=j+N;b++){
   const x=(a+.5)*S,y=(b+.5)*S,dd=(ex-x)**2+(ey-y)**2;
   if(dd>lim*lim||!visible(x,y,34,46))continue;
   const o=this.tile(a,b);
   if(building&&o.site)building(o.site,dd);
   for(const v of o.parts){
    if(v.range<140000&&dd>v.range*detail*detail)continue;
    emit(v);
   }
  }
  this.eachCloud(ex,ey,378,c=>{
   if(!visible(c.x,c.y,c.z-3,26))return;
   // The shelf is one-way. While crossing it, remove only the cloud between
   // the eye and the chase subject. Landing and the other clouds stay active.
   if(!mirror&&view.subject){
    const [sx,sy,sz]=view.subject;
    const closest=Math.max(0,Math.min(1,(c.z-.22-ez)/(sz-ez||.0001)));
    const x=ex+(sx-ex)*closest,y=ey+(sy-ey)*closest;
    const inside=Math.min(ez,sz)<c.z+.08&&Math.max(ez,sz)>c.z-11.3;
    if(inside&&(x-c.x)**2+(y-c.y)**2<(c.r+6.4)**2){
     view.vapour=1;
     for(let i=15;i<c.parts.length;i++)if(c.parts[i].kind==='LightBand'&&Math.abs(ez-c.z)>.74)emit(c.parts[i]);
     return
    }
   }
   const away=(ex-c.x)**2+(ey-c.y)**2+(ez-c.z)**2>220**2;
   for(let i=0;i<c.parts.length;i++){
    if(away&&i>0&&i<15)continue;
    emit(c.parts[i])
   }
  })
 }
}
