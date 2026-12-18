let audio,wind,filter,master;
function audioStart(){
 if(audio){if(audio.state==='suspended')audio.resume();return}
 if(!window.AudioContext)return;
 audio=new AudioContext();master=audio.createGain();master.connect(audio.destination);
 const noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 const source=audio.createBufferSource();source.buffer=noise;source.loop=true;
 wind=audio.createGain();wind.gain.value=0;filter=audio.createBiquadFilter();filter.type='lowpass';
 source.connect(filter).connect(wind).connect(master);source.start();
 notice=type=>{
 const tone={start:[420,220,.14],pickup:[1480,2340,.24],magic:[430,1650,.45],fail:[180,48,.45],boost:[160,600,.52],wake:[680,1260,.3],roll:[260,80,.32],go:[880,900,.35],finish:[420,1550,.72]}[type];
 if(!tone)return;
 let [p,q,d]=tone,osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 osc.type=type==='fail'?'triangle':'sine';osc.frequency.setValueAtTime(p,t);osc.frequency.exponentialRampToValueAtTime(q,t+d);
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.085,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 osc.connect(g).connect(master);osc.start();osc.stop(t+d)
 }
}
function sound(){
 if(!audio)return;
 let t=audio.currentTime;
 const stopped=mode==='pause'||(mode==='help'||mode==='settings')&&returnMode==='pause';
 scoreTick(audio,stopped?'pause':['count','race','intro'].includes(mode)?trackId:['celebrate','finish'].includes(mode)?'finish':'menu',prefs.music/100,mode==='race'&&player.lap>=2);
 master.gain.setTargetAtTime(prefs.sfx/100,t,.04);
 wind.gain.setTargetAtTime(mode==='race'?player.v*(player.wake?.001:trackId===1?.0054:trackId===2?.0034:.0045):0,t,.1);
 filter.frequency.setTargetAtTime(200+player.v*player.v*(trackId===2?1.04:1.65),t,.075)
}
const ink='#372952',gold='#ffe293',ice='#8effff';
function label(str,x,y,size=20,color='#fff',align='center',stroke=4){
 c.font='900 '+size+'px "Segoe UI", "Yu Gothic UI", sans-serif';c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
 if(stroke){c.strokeStyle=ink;c.lineWidth=stroke;c.strokeText(str,x,y)}
 c.fillStyle=color;c.fillText(str,x,y)
}
function box(x,y,w,h,r=14,color='#102340b5'){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function mapPoint(p){return [98+(p.x-track.center.x)*track.scale,113+(p.z-track.center.z)*track.scale]}
function map(){
 box(22,22,151,182,35,'#51457699');c.strokeStyle=gold;c.lineWidth=3;c.stroke();
 box(27,27,141,172,30,'#ffffff08');c.lineWidth=1;c.stroke();
 c.lineCap='round';c.lineJoin='round';
 c.beginPath();track.route.forEach(p=>c.lineTo(...mapPoint(p)));c.closePath();c.strokeStyle='#d9f6ffb8';c.lineWidth=7;c.stroke();
 if(!trackId&&typeof chronoForks!=='undefined')for(const {start,end} of chronoForks){
 for(const route of ['upper','lower']){
 pen(()=>{
 for(let i=0;i<=32;i++)c.lineTo(...mapPoint(at(mix(start,end,i/32),route)))
 },route==='upper'?gold:'#74ffcb',3)
 }
 }
 for(const a of [...racers.slice(1),player]){
 const [x,y]=mapPoint(point(a.d,a.x,0,a.route)),mine=a===player;
 c.save();c.translate(x+(mine?0:(a.i%2?1:-1)*(3+a.i)),y+(mine?0:a.i-4));c.scale(mine?1.24:.9,mine?1.24:.9);
 c.beginPath();c.moveTo(-10,4);c.lineTo(-5,0);c.lineTo(-2,-8);c.lineTo(7,-12);c.lineTo(4,-6);c.lineTo(6,0);c.quadraticCurveTo(16,4,7,6);c.quadraticCurveTo(0,8,-10,4);c.closePath();
 c.strokeStyle=mine?'white':ink;c.lineWidth=4;c.stroke();c.fillStyle='#'+models[a.id].userData.color.toString(16).padStart(6,'0');c.fill();c.fillStyle=gold;c.fillRect(-5,-1,10,2);c.restore()
 }
}
function effects(a,d){
 if(a.boost||a.turbo||a.v>36){
 for(let j=0;j<64;j++){
 const ang=j*2.4,r=wrap(j*.73+clock*1.7),x=Math.cos(ang)*W*.75,y=Math.sin(ang)*H*.76;
 c.beginPath();c.moveTo(W/2+x*(.52+r),H/2+y*(.52+r));c.lineTo(W/2+x*(.68+r),H/2+y*(.68+r));c.strokeStyle='rgba(255,255,255,'+(1-r)*.56+')';c.lineWidth=1.55;c.stroke()
 }
 }
 if(!trackId&&d>760&&d<920&&!a.veil&&a.charm!==1){
 c.strokeStyle='#eaffff88';c.lineWidth=1.4;c.beginPath();
 for(let j=0;j<115;j++){let x=W*wrap(j*.763-clock*.22),y=H*wrap(j*.345678+j*j*.321+clock*1.3);c.moveTo(x,y);c.lineTo(x-8,y+21)}c.stroke()
 }
 if(a.flash||a.wake||a.turbo||a.boost){
 for(let j=0;j<34;j++){
 let v=wrap(j*.432+clock*1.7),x=W*(.46+v*.27*Math.sin(j*13)),y=H*(.71+v*.35);
 c.fillStyle=j%2?gold:'#fff';c.fillRect(x,y,S*(6-v*4),S*(6-v*4))
 }
 }
}
function pen(path,color,width=2){
 c.beginPath();path();c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function glyph(i,x,y,active){
 c.save();c.translate(x,y);
 c.beginPath();c.arc(0,0,21,0,TAU);c.fillStyle=active?['#7141ad','#177a9c','#b34d81'][i]:'#695d77';c.fill();
 c.strokeStyle=active?gold:'#bbb4cb';c.lineWidth=2.5;c.stroke();
 const p=new Path2D([
 'M-14 -6h17c12 0 10-11 4-8M-12 0h21q10 0 3 8M-6 6H2c9 0 7 11 0 7',
 'M0 -14L12 -9Q12 7 0 14Q-12 7 -12 -9ZM0 -7L3 0 0 6 -3 0Z',
 'M-12 13L5 -5M-7 7Q-9 -9 12 -13L10 -2L5 0L8 1Q4 9 -7 7'
 ][i]);c.strokeStyle='#fff9e6';c.lineWidth=2.25;c.stroke(p);c.restore()
}
function gauge(a,mid,h){
 c.save();c.translate(mid,h-28);c.lineCap='round';
 const arc=(r,f,color,width)=>pen(()=>c.arc(0,-618,r,Math.PI/2-.32,Math.PI/2-.32+f*.64),color,width);
 arc(618,1,ink,23);arc(618,1,gold,19);arc(618,1,'#4f476c',15);
 c.save();c.scale(-1,1);
 if(a.m>0){arc(618,a.m/100,a.resonance?'#ffcd60':a.m<20?'#ff786c':a.wake?gold:'#51dfef',13);arc(615,a.m/100,'#ffffff98',4)}
 c.restore();
 for(let j=-9;j<=9;j++){const ang=j*.032;c.save();c.translate(0,-618);c.rotate(ang);c.fillStyle=ink;c.fillRect(-.85,611,1.7,14);c.restore()}
 for(let sign of [-1,1])label('✦',sign*197,-32,31,gold);
 label('MANA',-231,-34,16);label(Math.floor(a.m)+'%',232,-34,20,ice);
 for(let i=0;i<3;i++){
 const x=(i-1)*118,y=i===1?-45:-56;
 glyph(i,x-23,y,!a.cd&&a.m>=costs[i]);
 label((padMode?['X','Y','A'][i]:i+1),x+11,y-8,18,gold);
 label(costs[i],x+11,y+10,14);
 }
 if(a.cd)label(a.cd.toFixed(1)+' s',0,-83,15,gold);
 if(a.m<20&&Math.sin(clock*8)>0)label('魔力低下',0,-106,16,'#ffab87');
 c.restore()
}
function tape(side,x,y,value,unit,accent){
 c.save();c.translate(x,y);c.lineCap='round';
 pen(()=>{c.moveTo(0,-75);c.lineTo(0,75)},ink,4);
 pen(()=>{c.moveTo(0,-75);c.lineTo(0,75)},gold,2);
 for(let i=-7;i<=7;i++){
 const val=Math.floor(value/5)+i,dy=(value/5-val)*10;
 if(Math.abs(dy)>72||val<0)continue;
 const major=val%5===0;
 pen(()=>{c.moveTo(0,dy);c.lineTo(side*(major?17:9),dy)},ink,4);
 pen(()=>{c.moveTo(0,dy);c.lineTo(side*(major?17:9),dy)},'#fffae6',2);
 if(major&&Math.abs(dy)>24)label(val*5,side*34,dy,13)
 }
 c.save();c.scale(side,1);c.beginPath();c.moveTo(-11,0);c.lineTo(6,-22);c.lineTo(87,-22);c.lineTo(97,0);c.lineTo(87,22);c.lineTo(6,22);c.closePath();c.fillStyle='#3b2b59ec';c.fill();c.strokeStyle=gold;c.lineWidth=2;c.stroke();c.restore();
 label(Math.round(value),side*47,-6,24,accent,'center',0);label(unit,side*47,13,12,'white','center',0);
 label('✦',0,-79,16,gold);label('✦',0,79,16,gold);c.restore()
}
// A different seal is engraved for each trick, in the order it was earned.
const sigils=[
 ['ドリフト','#9249c4','M-10 6C-6-5 2 9 9-5M-9 0C-4-10 1 3 6-9M3-5H9V1'],
 ['結晶','#1279ad','M0-11L8-2 0 11-8-2ZM-8-2H8M0-11L-3-2 0 11 3-2Z'],
 ['航跡','#137b72','M-9-7L-2 0-9 7M0-9L9 0 0 9'],
 ['回避','#3260b6','M0-10L9-6Q9 6 0 11Q-9 6-9-6ZM-4 0L-1 3 5-3'],
 ['ナイフ','#bc5259','M-8 9L-4 0 9-9 5 2ZM-8 9L9-9'],
 ['すれすれ','#9c5725','M-9 9L4-10M-3 10L9-8M-9-3H-3M-6-6V0'],
 ['スパイラル','#ac3977','M9 3C6 14-10 11-10-1C-10-12 7-13 7-2C7 6-4 7-4 0Q-4-5 1-3'],
 ['','#6550a2','M0-10L3-3 10 0 3 3 0 10-3 3-10 0-3-3Z']
].map(([key,color,path])=>({key,color,path:new Path2D(path)}));
function resonanceHud(a,mid,h){
 const active=a.resonance>0,n=active?3:a.combo;
 const remaining=active?a.resonance:n?a.chain:0;
 const tint=active?gold:remaining<1.5&&n?'#ffad87':ice;
 const marks=(a.tricks||[]).slice(-n);
 c.save();c.translate(mid+229,h-135);
 c.lineCap='round';c.lineJoin='round';
 box(-24,-30,256,70,21,active?'#5f3567f5':'#35224aeb');
 c.strokeStyle=active?'#fff1ac':'#dcb76e';c.lineWidth=2;c.stroke();
 pen(()=>{c.moveTo(0,-2);c.lineTo(96,-2)},gold,3);
 for(let j=0;j<3;j++){
 const filled=j<n,mark=sigils.find(s=>String(marks[j]).includes(s.key));
 c.save();c.translate(3+j*46,-2);
 if(filled){
 c.shadowBlur=active?10:5;c.shadowColor=active?gold:ice;
 }
 c.beginPath();c.arc(0,0,18,0,TAU);
 c.fillStyle=filled?mark.color:'#251c42';c.fill();
 c.strokeStyle=filled?active?gold:ice:'#aa97c8';c.lineWidth=2;c.stroke();
 c.shadowBlur=0;
 if(filled){c.strokeStyle='#fffcea';c.lineWidth=2.2;c.stroke(mark.path)}
 else label('✧',0,-1,18,'#b5a4ce','center',0);
 c.restore()
 }
 label(active?'魔力共鳴':'連続技 '+n+'/3',171,-12,16,active?gold:'#fff','center',0);
 label(n?remaining.toFixed(1)+' s':'技をつなぐ',171,10,n?18:14,n?tint:'#e4d9fa','center',0);
 box(-7,25,222,6,3,'#211636');
 if(n)box(-7,25,222*clamp(remaining/(active?6:7),0,1),6,3,tint);
 c.restore()
}
function display(){
 c.clearRect(0,0,W,H);if(!['race','count'].includes(mode))return;
 const a=player,d=wrap(a.d/lengthM)*lengthM;
 effects(a,d);c.save();c.scale(S,S);
 const w=W/S,h=H/S,mid=w/2;
 map();
 if(!solo){
 const list=order(),rank=list.indexOf(a);
 label('♛',210,30,29,gold);label(rank+1,215,68,49,gold);label('/ 8',247,69,31,'white','left',6);
 const other=rank?list[rank-1]:list[1];
 if(elapsed>1.8&&other&&!other.time)label((rank?'前方 ':'後方 ')+pilots[other.id]+'　'+Math.round(Math.abs(a.d-other.d))+' m',196,148,16,rank?'#fff':gold,'left',4)
 }
 label('LAP '+Math.min(3,a.lap+1)+' / 3',196,solo?52:108,27,'white','left',6);
 label(timeStr(elapsed).replace('—','0:00.00'),w-31,48,35,'white','right',6);
 label('BEST　'+timeStr(best),w-32,88,18,gold,'right');
 let zone=a.d<0?'スタート広場':d<190?'天空の旧市街':d<625?'時計塔の螺旋':d<750?'天空回廊':d<920?'霧雨のダイブ':d<1050?'風の分岐':d<1190?'歯車の峡路':'大聖堂前';
 if(trackId===1)zone=d<260?'風車の河谷':d<510?'赤壁の上昇気流':d<780?'竜巻の峠':d<975?'風鳴りの裂け目':d<1160?'空の井戸':d<1400?'横風の尾根':'夕映えの大滑空';
 if(trackId===2)zone=d<210?'星見の洞門':d<440?'紫晶の回廊':d<675?'天の川の分岐':d<915?'鏡水の迷宮':d<1100?'月光の分岐':'星屑の聖堂';
 if(a.d<0)zone=track.name;
 label(zone,w-31,121,17,'white','right');
 if(solo){
 const ref=ghostData?.[Math.floor(elapsed*10)];
 const gap=ref?a.d-ref[0]:0;
 const delta=ref?'GHOST　'+(gap>=0?'+':'')+Math.round(gap)+' m':track.goals.map((g,i)=>'金銀銅'[i]+' '+timeStr(g).slice(0,-3)).join('　');
 label(delta,w-31,150,16,gap<0?'#ffb89d':ice,'right')
 }
 let next=knives.find(k=>k>d&&k-d<65);
 let alert=vortex.some(z=>z.owner!==a&&z.d>d&&z.d-d<31&&Math.abs(z.x-a.x)<4);
 const ready=next&&next-d<=26&&next-d>=8;
 const rollKey=padMode?'LB / RB':'Q / E';
 const fork=!trackId&&typeof forkHint==='function'?forkHint(a,d):null;
 let hint=alert?'乱気流！　'+rollKey+' 短押しで回避':ready&&!a.spin?'今！　'+rollKey+' 短押し':fork||(
 next&&!a.spin&&next-d>=8?'回転の準備　'+Math.ceil(next-d)+' m':a.short?'高空ルート　✦　加速':a.wake?'»　航跡チャージ　«':a.drift?(a.turnArc>.30&&a.drift>.38&&!a.driftLock?'ドリフト　◆　離して加速':'ドリフト　◆　旋回中'):a.veil?'エアロベール':a.feather?'フェザー':'');
 if(!alert&&!next&&trackId){
 const lane=laneAt(d,42),gust=crosswind(d);
 if(lane){
 const gate=nextSigil(d,lane),down=padMode?'左スティック↓':'S';
 if(!gate)hint='出口へ　✦　中央に戻ろう';
 else if(trackId===1){
 if(gate.index===1&&a.sun)hint=down+' で急降下　羽根で特別ターボ！';
 else if(d<lane[0]||a.h>=1.8&&a.h<=4.5)hint='↑ 金の翼で加速　↓ 羽根で魔力回復';
 else hint=a.h>4.5?'上層　金の翼で加速！':'下層　羽根で魔力回復';
 }else if(trackId===2){
 const side=gate.index===0?'左':'右';
 if(a.h>4.5){
 hint=a.spin||a.veil?'星の封印　中央を突破！':gate.d-d<=23?'今！　'+rollKey+' 短押しで封印を突破':'星の封印　回転かベールで突破';
 }else hint=d<lane[0]||a.h>=1.8?'↑ 星の封印　↓ '+side+'の三日月で回復':'下層　'+side+'の三日月で魔力回復';
 }
 }
 if(Math.abs(gust)>1)hint=a.veil?'横風を防御':(gust>0?'横風 →':'← 横風')+'　'+(padMode?'Y':'2')+' でベール'
 }
 resonanceHud(a,mid,h);
 if(hint){
 const width=clamp(hint.length*18+44,340,550);
 box(mid-width/2,29,width,40,20,ready?'#713ba6':'#3f315aeb');c.strokeStyle=gold;c.lineWidth=2;c.stroke();
 label(hint,mid,49,Math.min(18,(width-32)/hint.length),alert?'#ff998d':fork===hint?gold:ice)
 }
 if(msgTime>0&&message!==hint)label(message,mid,105,26,gold,'center',5);
 tape(-1,mid-221,h*.637,a.v*3.6,'km/h',a.v>31?ice:'white');
 tape(1,mid+221,h*.637,at(a.d,a.route).y+a.h,'ALT  m',gold);
 const bank=Math.round(Math.abs(a.bank+a.roll)*180/Math.PI);
 if(bank>35)label(bank+'°',mid+134,h*.62,19,bank>=75?ice:'white');
 gauge(a,mid,h);
 if(mode==='count'||elapsed<.8){
 label(mode==='count'?Math.min(3,Math.ceil(count)):'GO!',mid,h*.205,84,gold,'center',9);
 if(mode==='count')label(padMode?'左スティックで飛行　 RT 加速　 LT ドリフト':'WASD で飛行　 Space 加速　 Shift ドリフト',mid,h*.47,21)
 }
 c.restore()
}
let best=0,accum=0,ghostData=null,trace=[];
function loop(now){
 const dt=clamp((now-previous)/1000,0,.15);previous=now;controls();
 const preview=mode==='title'||mode==='courses'||mode==='division'||mode==='shop'||mode==='records'||(['help','settings'].includes(mode)&&returnMode==='title');
 const cinema=mode==='intro'||mode==='celebrate';
 if(preview||cinema||mode==='race'||mode==='count')clock+=dt;
 if(cinema){cinemaTime+=dt;if(cinemaTime>=(mode==='intro'?5:3.5))filmEnd()}
 else if(mode==='count'){
 
 let prev=Math.ceil(count);count-=dt;
 if(count<=0){page('race');notice('go');accum=0}
 else if(Math.ceil(count)<prev&&prev<=3)notice('start')
 }else if(mode==='race'){
 accum+=dt;
 while(accum>=1/90&&!player.time){step(1/90,input);accum-=1/90;if(solo&&trace.length<=elapsed*10)trace.push([player.d,player.x,player.h,player.bank+player.roll,player.route==='upper'?1:player.route==='lower'?-1:0].map(n=>Math.round(n*100)/100))}
 if(player.time){
 newRecord=!best||player.time<best;
 if(newRecord){save(bestKey(),player.time);if(solo)save(raceKey('ghost'),trace)}
 notice('finish');recordFinish()
 }
 }
 sound();drawScene(clock,dt,preview);display();requestAnimationFrame(loop)
}
activateTrack(clamp(read('track',0),0,2));previewRace();renderMenu();requestAnimationFrame(loop)
