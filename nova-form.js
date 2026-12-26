// Project original. Local +X is the axis of the floating glass iris. Dimensions in metres.
// Also baked to the native procedural mesh by Tools/forge_nova.mjs.
export const palette=[
 [0.039,.057,.118,0],[.105,.142,.235,0],[.266,.35,.45,0],[.67,.83,.92,0],
 [.91,.48,.16,0],[.085,.90,1,1],[1,.105,.49,1],[.529,.29,1,1],[1,.87,.52,1],[.92,1,1,1]
];
export function sculpt(){
 const pieces=Array.from({length:4},()=>[]);
 let part=0;
 const polar=(x,r,a)=>[x,r*Math.cos(a),r*Math.sin(a)];
 const face=(ink,...corners)=>{
  for(let i=2;i<corners.length;i++)pieces[part].push([ink,corners[0],corners[i-1],corners[i]])
 };
 const band=(x0,x1,r0,r1,from,to,n,ink)=>{
  for(let i=0;i<n;i++){
   const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n;
   face(ink,polar(x0,r0,a),polar(x0,r0,b),polar(x1,r1,b),polar(x1,r1,a))
  }
 };
 const tau=Math.PI*2;
 const shell=(from,to,n,profile)=>{
  for(let i=1;i<profile.length;i++){
   const [x,r]=profile[i-1],[y,s,col]=profile[i];band(x,y,r,s,from,to,n,col);
  }
  for(const a of [from,to])face(2,...profile.map(pt=>polar(pt[0],pt[1],a)))
 };
 // Cuff, illuminated bevels and overlapping tessellated scales.
 for(let i=0;i<8;i++){
  const a=(i+.5)*tau/8;
  shell(a-.374,a+.374,2,[[-.238,.08],[-.225,.104,2],[-.205,.103,0],[-.2,.108,5],[-.185,.106,1],[-.095,.113,1],[-.072,.11,3],[-.06,.095,4],[-.05,.085,6],[-.04,.073,1],[-.036,.055,0]]);
  face(2,polar(-.17,.104,a-.34),polar(-.193,.117,a+.07),polar(-.095,.118,a+.34),polar(-.08,.136,a));
  band(-.154,-.086,.12,.133,a-.052,a+.043,1,i%4?5:6);
 }
 // Four asymmetric articulated petals surrounding the orb.
 part=1;
 for(let i=0;i<4;i++){
  const a=i*tau/4+.08;
  const p=(x,r,b)=>polar(x,r,b+a);
  const heel=p(-.285,.144,.04),back=p(-.13,.198,.18),spine=p(.012,.23,.23);
  const claw=p(.242,.121,.42),edge=p(.12,.192,.34);
  const left=[p(-.215,.156,-.18),p(-.1,.172,-.19),p(.04,.185,-.12),p(.181,.144,.15)];
  const right=[p(-.21,.162,.35),p(-.106,.169,.585),p(.039,.168,.59),p(.148,.16,.526)];
  const mid=[heel,back,spine,edge,claw];
  for(let j=0;j<4;j++){
   const m=mid[j],l=left[j],r=right[j],k=mid[j+1];
   face(j===0?4:j===2?3:2,m,l,k);face(j===3?4:1,m,k,r);
   face(0,l,r,k);
   if(j<3){face(1,l,left[j+1],k);face(0,r,k,right[j+1]);face(1,l,r,right[j+1],left[j+1])}
  }
  face(i%2?5:6,p(-.198,.173,.05),p(-.14,.206,.29),p(.05,.246,.21),p(.132,.195,.29));
  face(8,p(.05,.246,.21),p(.093,.215,.42),p(.214,.142,.39));
  for(let j=0;j<3;j++)band(-.136+j*.032,-.126+j*.032,.21+j*.008,.213+j*.008,a-.17,a+.03,2,5);
  // Edge-on propulsion vanes behind the iris.
  face(1,p(-.317,.164,-.48),p(-.126,.176,.11),p(-.09,.216,-.28),p(-.235,.243,-.52));
  face(6,p(-.314,.17,-.48),p(-.226,.25,-.52),p(-.107,.215,-.29));
 }
 part=2;
 for(let i=0;i<6;i++){
  const a=i*tau/6;
  shell(a+.09,a+.91,4,[[-.052,.256],[-.043,.275,3],[-.006,.275,0],[.002,.274,5],[.01,.267,2],[.012,.244,1],[.008,.237,6],[-.04,.237,0],[-.052,.256,4]]);
  band(-.056,-.054,.255,.267,a+.20,a+.87,5,i%2?5:8);
  for(let j=0;j<3;j++)band(-.019,.007,.28,.28,a+.17+j*.091,a+.204+j*.091,1,8);
  shell(a+.3,a+.96,4,[[.107,.187],[.11,.208,7],[.128,.212,0],[.137,.205,3],[.13,.185,5],[.107,.187,4]]);
 }
 // Double pyramid with two refracting bands and a pearl core.
 part=3;
 for(let i=0;i<8;i++){
  const a=i*tau/8,b=a+tau/8,c=(a+b)*.5;
  const P=polar(-.05,.126,a),Q=polar(-.05,.126,b),Z=polar(.05,.108,c);
  face([6,5,9,7][i%4],[-.165,0,0],Q,P);
  face(i%2?9:5,P,Q,Z);
  face(i%2?5:7,Q,Z,polar(.05,.108,c+tau/8));
  face(i%3?9:8,Z,polar(.05,.108,c+tau/8),[.183,0,0])
 }
 return pieces
}
