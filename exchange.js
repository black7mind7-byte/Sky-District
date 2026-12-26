// Built onto specific roof footprints in the authored district, in metres.
// The same batches feed the renderer, radar, sunlight and player collision.
export function exchange(){
 const forms={},ads={};
 function add(kind,mat,x,y,z,w,d,h,solid=false,pitch=0,yaw=0,roll=0,limit=280){
  const k=kind+'|'+mat+'|'+Number(solid)+'|'+limit;
  (forms[k]??=[]).push([x,y,z,w,d,h,pitch,yaw,roll])
 }
 function box(...a){add('Block',...a)}
 const covers=['GlowRed','GlowPink','GlowBlue','GlowTeal','GlowSun','GlowLilac','LitLav','GlowIce'];
 function screen(x,y,z,w,h,id,axis=0){
  const m=covers[id],X=axis?0:1,Y=axis?1:0;
  const slab=(m,u,v,d,w,h,solid=false)=>box(m,x+d*X+u*Y,y+d*Y+u*X,z+v,X*.17+Y*w,Y*.17+X*w,h,solid);
  slab('Ink',0,0,.125,w+.62,h+.72,true);
  for(const k of [-1,1]){
   slab(m,k*(w/2+.16),0,-.021,.088,h+.6);
   slab('Gunmetal',0,k*(h/2+.29),0,w+.47,.13);
   slab(m,k*w*.32,k*(h/2+.31),-.064,w*.28,.095);
  }
  const key='Block|'+m+'|0|336';
  (ads[key]??=[]).push([x,y,z,X*.056+Y*w,Y*.056+X*w,h,0,0,0]);
 }
 // Distinct, recessed framed screens for the station, power exchange and skyward route.
 for(const v of [
  [57.33,29.6,14.3,10.8,17.2,0],[56.1,59.8,10.8,7.7,12.4,5],
  [25.2,64.1,12,6.8,11.85,4],[-15.4,52.15,20,8.5,12.8,3,1],
  [-51,51.1,14.6,8.4,10.9,0,1],[78.72,-64,14.3,9.75,15.6,4]
 ])screen(...v);
 return [[78,0,forms],[79,0,ads]]
}
export const panels=['GlowRed','GlowPink','GlowBlue','GlowTeal','GlowSun','GlowLilac','LitLav','GlowIce'];
