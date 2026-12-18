// Grand Bloom: offline chamber arrangements of historical public-domain scores.
// All sounds are synthesized. Durations in eighth notes, pitches in MIDI units.
const scoreTick=(()=>{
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
 let ctx,bus,channel,part,cursor,when;
 function play(note,time,tick){
   const {n,len,gain,voice}=note,wood=voice==='reed',bell=voice==='bell';
   const duration=tick*len,peak=time+(wood?.026:.008);
   const end=time+duration+(bell?.51:wood?.1:.2);
   const amp=ctx.createGain(),v=amp.gain;
   v.setValueAtTime(0,time);
   v.linearRampToValueAtTime(gain,peak);
   v.exponentialRampToValueAtTime(gain*(wood?.67:.25),time+duration);
   v.exponentialRampToValueAtTime(.00005,end);
   amp.connect(channel);
   const osc=ctx.createOscillator();
   osc.type=wood||voice==='harp'?'triangle':'sine';
   osc.frequency.value=440*2**((n-69)/12);
   osc.connect(amp);osc.start(time);osc.stop(end);
   if(bell){
     const chime=ctx.createOscillator(),partial=ctx.createGain();
     chime.frequency.value=osc.frequency.value*3.005;
     partial.gain.value=.115;
     chime.connect(partial).connect(amp);
     chime.start(time);chime.stop(end)
   }
 }
 return (audioContext,section,volume=.6,finalLap=false)=>{
   if(!audioContext)return;
   if(ctx!==audioContext){
     ctx=audioContext;bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);
     part=undefined;channel=null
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
     part=section;cursor=0;when=now+.05;
     channel=ctx.createGain();channel.connect(bus)
   }
   const score=books[section==='menu'?0:section==='finish'?1:section];
   if(!score)return;
   const tick=30/(score.tempo*(section==='menu'?.59:section==='finish'?.85:finalLap?1.11:1));
   if(when<now)when=now+.012;
   while(when<now+.26){
     for(const note of score.notes[cursor])play(note,when,tick);
     cursor=(cursor+1)%score.notes.length;when+=tick
   }
 }
})();
