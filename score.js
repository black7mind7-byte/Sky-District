// Original pentatonic motif, breathing pads and conversational calls.
// Advance by game beats so resuming or unmuting never queues missed notes.
const score=[
 [45,52,59,64,68],[41,48,57,60,67],[36,43,55,64,69],[43,50,57,62,67],
 [38,45,53,60,64],[41,48,55,64,69],[40,47,55,62,69],[43,50,60,62,71]
];
const notes=[0,4,3,2,4,3,2,1,0,3,2,4,3,2,1,4];
const hz=m=>440*2**((m-69)/12);
function tone(sound,m,n,gain,d,delay=.0,kind='sine',attack=.045,pan=0){
 const {ctx:c,out}=sound,start=c.currentTime+delay;
 const o=c.createOscillator(),g=c.createGain();
 o.type=kind;o.frequency.setValueAtTime(hz(m),start);
 o.frequency.exponentialRampToValueAtTime(hz(n),start+d*.77);
 g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(gain,start+attack);
 g.gain.exponentialRampToValueAtTime(.00006,start+d);
 o.connect(g);
 if(c.createStereoPanner&&pan){const lr=c.createStereoPanner();lr.pan.value=pan;g.connect(lr);lr.connect(out)}
 else g.connect(out);
 o.start(start);o.stop(start+d+.02)
}
export function underscore(sound,film){
 const t=film.transport,beat=Math.floor(t/.39),card=film.card;
 if(card&&sound.speaker!==card){
  const high=card.who==='koi',v=high?73:55,s=high?-.32:.26;
  const jump=(card.index%3)*2;
  for(const [i,a] of (high?[2,9,6,13]:[0,-4,2]).entries()){
   const m=v+a+jump;
   tone(sound,m-(high?2:1),m+(i>1?-2:1),high?.077:.06,.42+.057*i,i*.124,high?'sine':'triangle',.037,s);
   tone(sound,m+12,m+12,.021,.56,i*.13,'sine',.022,s)
  }
 }
 sound.speaker=card;
 if(sound.beat===beat)return;sound.beat=beat;
 const f=beat%8,chord=score[(beat>>3)%score.length],chime=chord[notes[beat%16]]+12;
 if(!f){
  for(const [i,m] of chord.entries()){
   tone(sound,m,m+.07,i<2?.066:.034,5.28,i*.062,'sine',.62,i%2?-.48:.46);
   tone(sound,m+.088,m-.065,.013,4.71,i*.08,'triangle',.75,i%2?.37:-.4)
  }
 }
 if(!card||f%2===1)tone(sound,chime,chime-.04,card?.018:.047,1.71,.022,'sine',.018,f%2?-.42:.42);
 if(f===3||f===7)tone(sound,chime+12,chime+12,.017,2.31,.077,'sine',.049,f===3?-.71:.71);
 if(film.fish?.jet>.81&&f%2===0&&film.j.p.z<2050)tone(sound,chord[0]+5,chord[0]-12,.113,.67,0,'triangle',.029)
}
