// Keep the city entry graph small. Compile only the chapter immediately ahead.
const load={
 campaign:async()=>import('./campaign.js?build=150'),
 ascent:async()=>import('./ascent.js?build=150'),
 ocean:async()=>import('./ocean.js?build=150'),
 homeward:async()=>import('./homeward.js?build=150'),
 challenge:async()=>import('./challenge.js?build=150'),
 reentry:async()=>import('./reentry.js?build=150'),
 outbound:async()=>import('./tunnel.js?build=150'),
 giants:async()=>import('./giants.js?build=150'),
 dark:async()=>import('./dark.js?build=150'),
 prism:async()=>import('./prism.js?build=150'),
 rewind:async()=>import('./rewind.js?build=150'),
 echo:async()=>import('./echo.js?build=150'),
 moon:async()=>import('./lunar.js?build=150'),
 mars:async()=>import('./canyon.js?build=150'),
 jupiter:async()=>import('./cyclone.js?build=150'),
 saturn:async()=>import('./rings.js?build=150'),
 neptune:async()=>import('./glacier.js?build=150'),
 ancient:async()=>import('./relic.js?build=150'),
 space:async e=>{const {Station}=await import('./orbit.js?build=150');return new Station(e)},
 voyage:async e=>{const {Tour}=await import('./voyage.js?build=150');return new Tour(e)}
};
export class Passage{
 constructor(engine){this.engine=engine;this.cache=new Map();this.busy=null}
 prefetch(id){
  if(this.cache.has(id))return this.cache.get(id);
  const request={};
  this.cache.set(id,request);
  request.promise=load[id](this.engine).then(pack=>{request.pack=pack;return pack},err=>{
   request.error=err;return null
  });
  return request
 }
 retry(id){
  if(this.cache.get(id)?.error)this.cache.delete(id);
  return this.prefetch(id)
 }
 need(id){
  const req=this.prefetch(id);
  if(req.pack){this.busy=null;return req.pack}
  this.busy=id;
  if(req.error){
   console.warn('Region unavailable',id,req.error);
   throw new DOMException('Unable to load '+id,'NetworkError')
  }
  return null
 }
}
