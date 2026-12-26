// Shared cutting profiles for the two strips, the reveal under each rail
// and the load-bearing piers. One static mesh, one material, one submission.
import {Form,ink,color,sum} from './kiln.js?build=150';
import {roads,piers,foundation} from './avenues.js?build=150';
export function viaduct(compact=false){
 const g=new Form(1),m=ink;
 for(const [k,{frames,length,colour}] of roads.entries()){
  const lane=color(colour,12),side=color(colour,13);
  const edge=color(k===0?0xffbe73:0xff638e,13),steel=color(0x63718c),pale=color(0xc1d6e2);
  const section=compact?[
   [0,0,lane],[2.335,0,pale],[2.41,.316,side],[2.597,.316,side],[2.606,-.228,steel],
   [1.82,-.95,edge],[1.51,-.975,m.iron],[0,-1.093]
  ]:[
   [0,0,lane],[2.335,0,m.iron],[2.41,.221,pale],[2.415,.316,side],[2.597,.316,side],
   [2.606,.18,steel],[2.606,-.054,side],[2.609,-.228,m.iron],[2.59,-.357,pale],
   [2.39,-.461,steel],[1.86,-.87,edge],[1.82,-.95,m.iron],[1.28,-1.08,pale],
   [.864,-1.172,side],[.767,-1.176,m.iron],[0,-1.093]
  ];
  const step=compact?2:1;
  for(let i=0;i<frames.length;i+=step){
   const a=frames[i],b=frames[i+step]||frames[0],s0=a.s,s1=b.s||length;
   for(const dir of [-1,1]){
    for(let j=0;j<section.length-1;j++){
     const [x,z,ink]=section[j],[x1,z1]=section[j+1];
     const u=x*dir,v=x1*dir;
     g.face(a.make(u,z),a.make(v,z1),b.make(v,z1),b.make(u,z),ink,u,s0,v,s1);
    }
   }
  }
  for(const i of piers[k]){
   const f=frames[i],rows=foundation(f);
   g.shell(rows.slice(0,3),m.iron,false,true,false);
   g.shell(rows.slice(2),steel,false,true,false);
   for(const sign of [-1,1]){
    const [a,b]=sign>0?[3,2]:[0,1];
    const line=rows.slice(2).map(row=>sum(row[a],row[b].map((v,i)=>v-row[a][i]),.5));
    const bar=(x)=>[x[0]-f.t[1]*sign*.076,x[1]+f.t[0]*sign*.076,x[2]];
    if(compact){
     g.inlay(side,line.map(bar),.18,[-f.t[1],f.t[0],0]);continue
    }
    g.sweep(side,line.map(bar),.137,.126,f.t);
    for(const back of [0,1]){
     const rib=rows.slice(2).map(row=>row[back?a:b]);
     g.sweep(pale,rib,.147,.21,f.t);
     g.sweep(edge,rib.slice(-3).map(bar),.071,.086,f.t)
    }
   }
   g.shell([rows[1],rows[1].map(p=>[p[0],p[1],p[2]+.111])],side,false,false,false);
  }
 }
 return g
}
