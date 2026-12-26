// 16 x 8 shared office bays. R is light, G is tungsten fraction, B is reveal
// shading, A is the pane mask. Seed offset and tint come from the building.
export function atlas(){
 const width=768,height=512,data=new Uint8Array(width*height*4);
 let a=329747;
 const roll=()=>((a=Math.imul(1664525,a)+1013904223|0)>>>0)/4294967296;
 for(let row=0;row<8;row++)for(let col=0;col<16;col++){
  const tungsten=roll()>.39,lit=roll()>.48,level=(lit?.52+.6*roll():.009+.052*roll());
  const blind=roll()>.54?Math.floor(roll()*43):0,bar=roll()<.22;
  const fixture=roll()>.35,table=roll()>.26,screen=10+Math.floor(roll()*27);
  const legs=roll()>.65,curtain=roll()>.68?Math.floor(roll()*19):0;
  const temp=tungsten?.76+roll()*.24:roll()*.28;
  for(let y=0;y<64;y++)for(let x=0;x<48;x++){
   const j=((row*64+y)*width+col*48+x)*4;
   const frame=x<1||x>=47||y<6||y>=60||(bar&&x===24);
   const height=y/64;
   let v=(.43+.47*height)*(.81+.19*Math.sin(x*.091));
   const lip=y===9||y===54;
   if(y<10||y>56||lip||x<4)v*=.36;
   if(fixture&&y>=49&&y<=51&&x>5&&x<40)v+=1.29;
   if(table&&y>=18&&y<21&&x<42)v*=.22;
   if(table&&y>20&&y<=27&&x>=screen-5&&x<screen+5)v*=y===27||x===screen-5?.72:.15;
   if(table&&y>27&&y<36&&x>=screen-2&&x<=screen+3)v*=.71;
   if((x===42||x===41||x===6)&&y>=10&&y<55)v*=.78;
   if(y>=11&&y<=13&&x>5&&x<42&&fixture)v+=.16;
   if(bar&&y>29&&y<44&&x>=4&&x<12)v*=y===40||y===34?.78:.45;
   if(table&&legs&&y<21&&(x===13||x===34))v*=.21;
   if(y>62-blind)v*=y%3===0?.43:.68;
   if(x<curtain)v*=.63+.13*Math.sin(x*1.68);
   const glint=x===2||y===8||y===59;
   data[j]=Math.min(255,Math.round(level*v*255));
   data[j+1]=Math.round(255*temp);
   data[j+2]=glint?247:frame?(y===6?130:29):Math.min(242,Math.round(78+117*v));
   data[j+3]=frame?0:255;
  }
 }
 return {width,height,data}
}
