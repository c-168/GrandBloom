// Grand Bloom: offline chamber arrangements of historical public-domain scores.
// All sounds are synthesized. Durations in eighth notes, pitches in MIDI units.
const synthTick=(()=>{
 const books=[];
 function book(length,tempo){
   const notes=Array.from({length},()=>[]);
   books.push({notes,tempo});
   return (beat,n,len,gain,voice)=>notes[beat].push({n,len,gain,voice})
 }
 // W.A. Mozart, K.265 theme (Torricella, Vienna, 1785). Double-time dance.
 // L. van Beethoven, op.125 IV, Freude theme (Schott, Mainz, 1826).
 const star=['1155665-','4433221-','5544332-'];
 const joy=['33455432','112332-2','112321-1','223123431','23432125'];
 const chords={C:[48,55,64,67],F:[41,53,60,69],G:[43,50,59,65],A:[45,52,60,69],D:[50,57,62,65],E:[40,52,59,67]};
 function arrange(lines,harmony,tempo,transpose){
   const add=book(lines.length*16,tempo);
   const degree=[0,60,62,64,65,67,69];
   lines.forEach((line,k)=>{
     let t=k*16;
     for(let j=0;j<line.length;j++){
       if(line[j]==='-')continue;
       const dotted=line[6]==='-'&&j===5;
       const len=line===joy[3]?[2,2,2,2,2,1,1,2,2][j]:line===joy[4]?[2,1,1,2,1,1,4,4][j]:dotted?3:line[6]==='-'&&j===7?1:line[j+1]==='-'?4:2;
       const n=degree[+line[j]]+transpose-(line===joy[4]&&j===7?12:0);
       add(t,n+12,len,.088,'reed');
       add(t,n,len,.052,'bell');
       t+=len
     }
     for(let i=0;i<4;i++){
       const chord=chords[harmony[k][i]];
       const pos=k*16+i*4;
       add(pos,chord[0]+transpose,3.6,.079,'bass');
       for(let j=0;j<4;j++)add(pos+j,chord[[1,2,3,2][j]]+transpose,1.4,j===2?.052:.035,'harp');
     }
   })
 }
 arrange([star[0],star[1],star[2],star[2],star[0],star[1]],['CCFC','FCGC','CEFG','CEFG','CCFC','FCGC'],174,0);
 arrange([joy[0],joy[1],joy[0],joy[2],joy[3],joy[4],joy[0],joy[2]],['CFCG','CGCG','CFCG','CGGC','GCDG','CFCG','CFCG','CGGC'],164,2);
 // J.S. Bach BWV 846 Prelude, 1722 autograph, opening 11 measures.
 const prelude=[[60,64,67,72,76],[60,62,69,74,77],[59,62,67,74,77],[60,64,67,72,76],
   [60,64,69,76,81],[60,62,66,69,74],[59,62,67,74,79],[59,60,64,67,72],
   [57,60,64,67,72],[50,57,62,66,72],[55,59,62,67,71]];
 const add=book(prelude.length*16,206);
 prelude.forEach((chord,k)=>{
   for(const t of [k*16,k*16+8]){
     add(t,chord[0]-12,7,.08,'bass');
     [0,1,2,3,4,2,3,4].forEach((d,i)=>add(t+i,chord[d],d<2?6:2,.105,'bell'))
   }
 });
 let ctx,bus,channel,part,cursor,when,round,samples,stage;
 // Reference MIDI note, attack, release, stereo position, and damped partials
 // (frequency ratio, initial amplitude, decay time in seconds).
 const palette={
   flute:[76,.044,.16,-.18,[[1,.76,3],[1.002,.18,1.1],[2,.18,.45],[3,.09,.88],[4,.04,.17]]],
   strings:[74,.065,.24,.22,[[.997,.48,3],[1.003,.47,3],[2,.34,1.4],[3.004,.23,1],[4,.13,.68],[5,.09,.53],[6,.05,.24]]],
   horn:[72,.041,.19,-.16,[[1,.82,2],[2,.46,1.2],[3,.25,.73],[4,.12,.3],[5,.07,.21]]],
   piano:[67,.006,.39,.12,[[1,.77,.94],[1.0024,.24,1.1],[2.0007,.52,.55],[3.004,.23,.22],[4.01,.12,.18],[5.012,.13,.085],[7.03,.1,.035]]],
   harp:[60,.004,.41,-.43,[[1,.94,.64],[2,.37,.28],[3,.22,.17],[4,.09,.082],[6,.085,.04]]],
   celesta:[70,.008,.69,.39,[[1,.93,.96],[1.003,.13,.72],[2,.13,.26],[3.012,.15,.39],[5.41,.065,.09],[8.92,.034,.052]]],
   cello:[46,.023,.2,-.05,[[1,.78,1.6],[2,.55,.8],[3,.28,.48],[4,.13,.32],[5,.08,.14],[7,.08,.07]]]
 };
 function sampleTone(name){
   if(samples[name])return samples[name];
   const [pitch,,,,partials]=palette[name],rate=24000;
   const buf=ctx.createBuffer(1,rate*4,rate),out=buf.getChannelData(0);
   const omega=Math.PI*2*440*2**((pitch-69)/12)/rate;
   for(const [ratio,level,decay] of partials){
     const loss=Math.exp(-1/(rate*decay)),cs=2*Math.cos(omega*ratio)*loss,sq=loss*loss;
     let x=0,y=-level*Math.sin(omega*ratio);
     const limit=Math.min(out.length,Math.ceil(rate*decay*9));
     for(let j=0;j<limit;j++){
       const z=cs*x-sq*y;y=x;x=z;out[j]+=z
     }
   }
   return samples[name]=buf
 }
 function space(){
   samples={};stage=ctx.createGain();stage.connect(bus);
   // Short stereo room, with separate early reflections on the two sides.
   for(const [delay,pan,gain] of [[.037,-.86,.18],[.058,.9,.16],[.103,-.51,.11],[.149,.59,.09]]){
     const tap=ctx.createDelay(),position=ctx.createStereoPanner(),wet=ctx.createGain();
     tap.delayTime.value=delay;position.pan.value=pan;wet.gain.value=gain;
     stage.connect(tap).connect(position).connect(wet).connect(bus)
   }
 }
 function play(note,time,tick){
   const {n,len,gain,voice}=note;
   const variation=round%3,lead=voice==='reed';
   const name=lead?(part===1||part==='finish'?['horn','strings','flute']:['flute','strings','piano'])[variation]:
     voice==='bass'?'cello':voice==='harp'?['harp','piano','harp'][variation]:
     part===2?['celesta','piano','harp'][variation]:['piano','celesta','strings'][variation];
   const [pitch,attack,release,pan]=palette[name];
   const src=ctx.createBufferSource(),amp=ctx.createGain(),position=ctx.createStereoPanner();
   src.buffer=sampleTone(name);
   const rate=2**((n-pitch)/12);
   src.playbackRate.value=rate;
   position.pan.value=pan+(n-pitch)*.007;
   const phrase=.91+.09*Math.sin(cursor*Math.PI/16-.6);
   const volume=gain*phrase*(cursor%8===0?1.18:cursor%2?.89:1)*(lead?.95:voice==='bass'?1.08:1);
   const onset=time+(lead?.005:voice==='harp'?.009:0);
   const stop=onset+Math.min(3.95/rate,tick*len*.94+release);
   const v=amp.gain;
   v.setValueAtTime(0,onset);
   v.linearRampToValueAtTime(volume,onset+attack);
   v.linearRampToValueAtTime(volume*.85,Math.max(onset+attack,stop-release));
   v.exponentialRampToValueAtTime(.00002,stop);
   src.connect(amp).connect(position).connect(channel);
   src.start(onset);src.stop(stop)
 }
 return (audioContext,section,volume=.6,finalLap=false)=>{
   if(!audioContext)return;
   if(ctx!==audioContext){
     ctx=audioContext;bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);
     part=undefined;channel=null;space()
   }
   const now=ctx.currentTime;
   const level=section==='pause'?0:volume*(section==='menu'?.55:.82);
   if(bus.target!==level){bus.target=level;bus.gain.setTargetAtTime(level,now,.035)}
   if(section==='pause'||!level||ctx.state!=='running')return;
   if(part!==section){
     if(channel){
       const old=channel;
       old.gain.setTargetAtTime(0,now,.04);
       setTimeout(()=>old.disconnect(),450)
     }
     part=section;cursor=round=0;when=now+.05;
     channel=ctx.createGain();channel.connect(stage)
   }
   const score=books[section==='menu'?0:section==='finish'?1:section];
   if(!score)return;
   const tick=30/(score.tempo*(section==='menu'?.59:section==='finish'?.85:finalLap?1.11:1));
   if(when<now)when=now+.012;
   while(when<now+.26){
     for(const note of score.notes[cursor])play(note,when,tick);
     cursor=(cursor+1)%score.notes.length;when+=tick
     if(!cursor)round++
   }
 }
})();
// Kimiko Ishizaka, Open Goldberg Variations (2012), CC0 1.0.
// The same HTML media element works with local file URLs and HTTPS.
const recital=new Audio();
recital.loop=true;
let cue=-1,blocked=false,playing=false;
function scoreTick(ctx,section,volume,finalLap){
 const paused=section==='pause'||!volume||document.hidden;
 const id=section==='menu'?3:section==='finish'?4:section;
 if(paused){
 if(playing){recital.pause();playing=false}
 if(blocked)synthTick(ctx,'pause',0,false);
 return
 }
 if(cue!==id){
 if(blocked)synthTick(ctx,'pause',0,false);
 cue=id;blocked=playing=false;
 recital.src='bgm'+id+'.ogg'
 }
 const rate=finalLap?1.06:1;
 if(recital.playbackRate!==rate)recital.playbackRate=rate;
 const gain=volume*(id===3?.75:1);
 if(Math.abs(recital.volume-gain)>.001)recital.volume=gain;
 if(!playing&&!blocked){
 playing=true;
 recital.play().catch(err=>{if(id===cue&&err.name!=='AbortError'){blocked=true;playing=false}})
 }
 if(blocked)synthTick(ctx,section,volume,finalLap)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){recital.pause();playing=false}});
