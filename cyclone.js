import {Surface} from './surface.js?build=150';
import {Tempest} from './tempest.js?build=150';
import {add,norm,sat} from './numbers.js?build=150';
import {hot,snow} from './fins.js?build=150';
import {rand} from './lithic.js?build=150';
const {sin,cos,abs,hypot,floor}=Math;
const centers=[[57,-8,19],[109,12,10]];
const cfg={
 id:'jupiter',kind:3,sun:norm([1,.72,.21]),name:['Jupiter','المشتري'],start:[0,6,12],minZ:1.67,color:'94ffff',
 marks:[[...centers[0],9.2,'Eye','العين'],[...centers[1],8.94,'Opening','الفتحة'],[161,7,29,9.37,'Clear air','هواء صافٍ']],
 hints:[['Steer through the still eye of the storm','اعبر العين الهادئة للعاصفة'],['Bank right through the next storm band','انحرف يمينًا بين سحب العاصفة'],['Rise above the clouds','اصعد فوق السحب']],
 reward:['Beyond the storm bands · Free flight','عبرت أحزمة العواصف · طيران حر'],
 sky:[],bounds:[-49,199,-76,76,62],
 build(a){a.clouds=new Tempest(a.s)},
 dispose(a){a.clouds.dispose()},
 draw(a,g,v,t,vp,lens){a.clouds.draw(v,lens,t)},
 push(a,at,v){
  for(const [x,y,z] of centers){
   const d=at[0]-x,r=hypot(at[1]-y,at[2]-z);
   if(abs(d)>13.9||r<11.81)continue;
   const n=d<0?-1:1;
   const k=sat((r-11.81)/9.)*sat((13.9-abs(d))/6.);
   v[1]+=(y-at[1])*.0074*k;v[2]+=(z-at[2])*.0074*k;
   if(abs(d)<6){
    at[0]=x+n*6;v[0]=n*2.7;
    if(a.t-(a.warned||-1)>3.1){
     a.warned=a.t;
     a.s.warn(['Crosswind · Aim through the blue opening','رياح جانبية · توجّه للفتحة الزرقاء'],2.19)
    }
   }
  }
 },
 fx(a,f,v,t){
  for(const [j,base] of centers.entries()){
   const sign=j?1:-1;
   for(let i=0;i<(a.low?80:171);i++){
    let r=11.64+rand(i,j)*6.7,spin=sign*t*(.34+.49*rand(i,2))+i*.1722;
    const p=theta=>add(base,[8.1*cos(i*4.32+t),r*sin(theta),r*cos(theta)]);
    f.line(p(spin),p(spin+.08),.09,i%4?[1,.465,.196]:hot,.6*rand(i,4),.005)
   }
   for(let b=0;b<4;b++){
    let n=t*.613+b*1.729+1.11*j;
    if(sin(n*3.3)<.95)continue;
    const seed=floor(t*1.7)+j+b*4,side=(b%2===0?-1:1);
    let last=add(base,[-17,side*16,14]);
    for(let i=0;i<34;i++){
     const r=i/34;
     let pt=add(last,[1.45*(rand(i,seed+2)-.5),1.57*(rand(i,seed)-.5)+.078*side,-.68-.35*rand(i,seed+1)]);
     f.line(last,pt,.38,[.41,.491,1.],.247*(1.-r));
     f.line(last,pt,.127,[.62,.763,1.],.93*(1.-r));
     f.line(last,pt,.068,snow,1.2*(1.-r));
     if(i%6===0){
      let fork=pt;
      for(let h=0;h<8;h++){
       const tip=add(fork,[.11,-side*.68*rand(i+seed,h),-.42+rand(h,i)*.49]);
       f.line(fork,tip,.088,[.74,.81,1.],.78*(1.-r),.027);fork=tip
      }
     }
     last=pt
    }
   }
  }
 }
};
export const create=s=>new Surface(s,cfg);

export function prepare(s){s.vault.vapor??=Tempest.warm(s.engine)}
