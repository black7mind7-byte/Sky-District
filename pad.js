// Each touch keeps its own control. Follow native touch identifiers across
// multiple fingers, including iOS system gestures and lost releases.
export function bindPads(nodes,press,move,release,pointers){
 const pads=new Set(nodes),owned=new Set();
 const hasNative='ontouchstart' in window&&navigator.maxTouchPoints>0;
 const native=e=>hasNative&&e.pointerType==='touch';
 const id=t=>-2-Number(t.identifier);
 const wrap=(e,t,type,node)=>({pointerType:'touch',pointerId:id(t),nativeTouch:true,type,button:0,
  clientX:t.clientX,clientY:t.clientY,currentTarget:node,preventDefault(){if(e.cancelable)e.preventDefault()}});
 function cancel(k){
  if(pointers.has(k))release({pointerId:k,pointerType:'touch',type:'pointercancel'});
  owned.delete(k)
 }
 function contacts(e){
  const live=new Set(Array.from(e.touches,id));
  let game=false;
  for(const t of e.changedTouches){
   const k=id(t);
   if(e.type==='touchstart'){
    const node=t.target?.closest?.('button,#joystick,#surface');
    if(!pads.has(node))continue;
    // A new press immediately owns the stick, even if WebKit missed the last lift.
    if(owned.has(k))cancel(k);
    if(node.id==='joystick')for(const [old,a] of pointers)if(a.id==='joystick')cancel(old);
    press(wrap(e,t,'pointerdown',node));
    if(pointers.has(k))owned.add(k);
   }else if(owned.has(k)){
    const a=pointers.get(k);
    if(e.type==='touchmove'){
     if(a)move(wrap(e,t,'pointermove',a.node));
    }else{
     if(a)release(wrap(e,t,e.type==='touchend'?'pointerup':'pointercancel',a.node));
     owned.delete(k)
    }
   }else continue;
   game=true;
  }
  for(const k of owned)if(!live.has(k)||!pointers.has(k))cancel(k);
  if(game&&e.cancelable)e.preventDefault()
 }
 for(const type of ['touchstart','touchmove','touchend','touchcancel'])
  document.addEventListener(type,contacts,{capture:true,passive:false});
 for(const n of nodes){
  n.addEventListener('pointerdown',e=>{
   if(native(e))return;
   if(pointers.has(e.pointerId))cancel(e.pointerId);
   if(n.id==='joystick')for(const [k,s] of pointers)if(s.id==='joystick')cancel(k);
   press(e)
  });
  n.addEventListener('lostpointercapture',e=>{
   if(!native(e)&&pointers.get(e.pointerId)?.node===n)release(e)
  });
 }
 // Listening at the window also covers a drag outside the stick when pointer capture fails.
 window.addEventListener('pointermove',e=>{if(!native(e))move(e)},true);
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{if(!native(e))release(e)},true);
 return ()=>owned.clear()
}
