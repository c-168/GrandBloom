const pilots=['リリア','セレス','ノア','ヴェルナ','イリス','ミナ','ルカ','アデル'];
const spells=['ダウンウォッシュ','エアロベール','フェザー'], costs=[24,28,18];
let knives,jewels,lapEnd;
function prepareRaceCourse(){
knives=track.gaps;jewels=[];
for(let d=42;d<lengthM-15;d+=53){
 if(knives.some(k=>Math.abs(k-d)<24))continue;
 const {turn,f}=frame(d);
 jewels.push({d,x:clamp(turn*230,-5,5),h:trackId&&laneAt(d)?7:clamp(f.y*9,-2,2)})
}
if(!trackId){
 for(const d of [220,493,545,598]){
 const {turn,f}=frame(d);
 jewels.push({d,x:clamp(turn*210,-4,4),h:clamp(f.y*7,-1,1.5)})
 }
 jewels.sort((a,b)=>a.d-b.d)
}
lapEnd=3*lengthM;
}
prepareRaceCourse();
let stats,level=1;
let racers=[], vortex=[], elapsed=0, message='',msgTime=0, player, splits=[], notice=()=>{};
function say(s,sound='pickup'){message=s; msgTime=1.15; notice(sound)}
function setupRace(build,solo,difficulty=1){
 level=difficulty;
 stats={laps:Array.from({length:3},()=>({time:0,boost:0,low:0,res:0,drifts:0})),casts:[0,0,0],resCount:0,resTime:0,high:0,low:0,dives:0,routes:[],bells:0,hands:0,gems:0,knife:0,wake:0,speed:0};elapsed=msgTime=0; vortex=[];splits=[];
 racers=Array.from({length:solo?1:8},(_,i)=>{
 const id=i===0?build[0]:i<=build[0]?i-1:i;
 return {id,i,sun:false,tricks:[],route:null,bells:0,turnArc:0,ox:0,oy:0,combo:0,chain:0,resonance:0,castTime:0,spell:-1,rollStart:-100,slipLock:0,driftLock:0,streak:0,d:i?-3-Math.floor((i-1)/2)*5:-21,x:i?(i%2?1:-1)*(2+i*.45):0,h:0,vx:0,vy:0,v:0,m:100,bank:0,roll:0,spin:0,parry:0,dir:1,drift:0,turbo:0,boost:false,wake:0,glide:0,stun:0,immune:0,delay:0,veil:0,feather:0,cd:0,flash:0,time:0,lap:0,path:[],shaft:i?0:build[1],tail:i?0:build[2],charm:i?0:build[3]}
 });player=racers[0]
}
function order(){return racers.slice().sort((a,b)=>a.time&&b.time?a.time-b.time:(b.time?1:a.time?-1:b.d-a.d))}
function action(n){
 const a=player;
 if(n<0){barrel(a,n===-1?-1:1);return}
 if(n===3){a.spin=a.ox=a.oy=0;a.x=a.h=a.vx=a.vy=0;a.v*=.65;say('コース復帰','roll');return}
 cast(a,n)
}
function cast(a,n){
 if(a.cd>0||a.m<costs[n]){if(!a.i)say(a.cd?'再詠唱まで '+a.cd.toFixed(1)+' 秒':'魔力不足','fail');return}
 if(!a.i)stats.casts[n]++;
 a.spell=n;a.castTime=.75;a.m-=costs[n];a.cd=3;a.delay=a.id===4?.3:1.8;
 if(n===0)vortex.push({route:a.route,d:a.d-4,x:a.x,h:a.h,t:4,owner:a});
 if(n===1)a.veil=3.5;
 if(n===2)a.feather=5;
 if(!a.i)say(spells[n],'magic')
}
// Roll distance is measured along the spline so even a boosted roll can thread an arch.
function barrel(a,dir){
 if(a.spin||a.stun)return;
 if(a.m<6){if(!a.i)say('魔力不足','fail');return}
 a.rollStart=a.d;a.spin=1;a.dir=dir;a.m-=6;
 a.rollLength=clamp(a.v*.88,26,36)*(a.charm===3?.92:1);
 a.parry=a.charm===3?1.22:.82;
 if(!a.i)notice('roll')
}
function trick(a,label){
 if(a.resonance){if(!a.i)say(label,'magic');return}
 if(!a.combo)a.tricks=[];a.tricks.push(label);a.chain=7;a.combo++;
 if(a.combo>=3){
 if(!a.i)stats.resCount++;
 a.resonance=6;a.combo=0;a.m=Math.min(100,a.m+18);
 if(!a.i)say('魔力共鳴！','magic')
 }else if(!a.i)say(label+'  ×'+a.combo,'boost')
}
// Fixed class pacing, independent of player position or time.
const caution=[[.65,0,.5],[2.2,0,2.6],[1.5,0,.7]];
function cpuCaution(a){return caution[level][trackId]+(a.i-1)*[.17,.14,trackId===0?.33:.65][level]}
function rival(a,d,turn,wake){
 const top=[[.19,.23,.21],[.45,.49,.46],[.635,1,.78]][level][trackId];
 const skill=clamp(top-(a.i-1)*[.018,.025,.055][level],.075,1);
 const patient=a.id===7&&a.lap<2, daring=a.id===6, stable=a.id===5;
 const reserve=patient?58:a.id===0&&wake?22:daring?24:34;
 const next=knives.find(k=>k>d&&k-d<54);
 const gem=jewels.find(j=>j.d>d&&j.d-d<40);
 const lane=laneAt(d,49),shortcut=lane&&skill>.4;
 const danger=vortex.find(z=>z.owner!==a&&z.d>a.d&&z.d<a.d+22&&Math.abs(z.x-a.x)<5);
 let prey=null;
 for(const b of racers)if(b!==a&&!b.time&&b.d>a.d&&b.d-a.d<36&&(!prey||b.d<prey.d))prey=b;
 const follower=racers.find(b=>b!==a&&b.d<a.d-8&&b.d>a.d-33&&Math.abs(b.x-a.x)<3.4);
 const bend=frame(a.d+10,a.route).turn;
 const outside=(a.i%2?1:-1);
 let x=clamp(bend*(140+skill*170),-6,6), h=0;
 if(gem&&a.m<50+skill*35){x=mix(x,gem.x,.8);h=gem.h}
 if(prey&&!wake&&a.m<(a.id===0?75:39)){x=prey.x;h=prey.h}
 if(a.id===1&&d>580&&d<670)h=5.8;
 if(trackId&&lane){
 const gate=nextSigil(d,lane),cave=trackId===2;
 const recover=cave?(a.m<(daring?7:16)||stable||(!shortcut&&!daring)):gate?.index===1&&a.sun&&(a.m<68||a.i%2);
 x=gate&&recover&&cave?(gate.index?2:-2):x*.24;
 h=!gate?0:recover?(cave?-1:-4):cave?6.45:3.5;
 if(cave&&!recover&&gate&&gate.d-d<18&&skill>.47&&!a.veil&&a.d-a.rollStart>38)barrel(a,outside)
 }
 if(trackId===1&&!lane&&a.h>3)h=-2;
 if(!trackId&&lane){
 const fork=chronoForks.find(k=>k.start===lane[0]);
 if(d<fork.start)h=a.m<(daring?12:33)||a.combo===2||a.id===4?-7:stable?0:skill>.38||daring?7:0;
 else if(a.route==='upper'){
 x*=.25;
 if(skill>.33&&fork.hazard>d&&fork.hazard-d<18&&a.d-a.rollStart>35)barrel(a,outside)
 }else if(a.route==='lower')x=fork.bells.find(b=>b.d>d)?.x||0
 }
 if(next){
 x=!trackId&&skill<.2&&[166,822].includes(next)?outside*8.8:0;h=0;
 if(skill>.36&&((knives.indexOf(next)+a.lap*4+a.i*3)%10<skill*9+(a.id===2?2:0))&&next-d<16+a.i%4&&a.d-a.rollStart>40)barrel(a,outside)
 }else if(prey&&prey.d-a.d<6&&Math.abs(prey.x-a.x)<2.5)x+=outside*3.4;
 if(!next&&a.id===3)x+=Math.sign(turn)*1.5;
 x-=crosswind(d)*skill*.72;
 x+=Math.sin(a.d*.043+a.i*2.7)*(1-skill)*(stable?2.4:daring?4.8:4);
 const effort=clamp(turn*a.v*a.v*.40,-11,11);
 const steer=clamp(((x-a.x+a.ox)*2.7-a.vx*.43+a.x*.58+effort*(.25+.75*skill))/13,-1,1);
 const pitch=clamp(((h-a.h+a.oy)*2.1+h*1.08-a.vy*.2-(trackId===1&&laneAt(d)?5:0))/11,-1,1);
 const drift=skill>(a.id===3?.39:.44)&&!a.driftLock&&a.m>8&&Math.abs(turn)>.009&&Math.abs(steer)>.24&&a.drift<(a.id===3?1.2:1.05)&&a.turnArc<.76;

 if(!a.cd&&skill>.4){
 if((danger||Math.abs(crosswind(d))>3)&&a.m>=28)cast(a,1);
 else if(shortcut&&h>0&&d<lane[0]+5&&a.m>=18)cast(a,2);
 else if(follower&&a.m>48&&(a.id===2||a.i===1+Math.floor(elapsed/2)%7))cast(a,0);
 else if(a.m>(a.id===4?49:73)&&(!next||level===2))cast(a,1)
 }
 if(danger&&!a.veil&&skill>.55&&a.d-a.rollStart>40)barrel(a,outside);
 const boost=(!drift||level===2)&&a.m>(a.boost?(patient?33:9):level===2&&!patient?24:reserve)&&(!next||next-d>26)&&
 (Math.sin(elapsed*1.6+a.i)>1-skill*skill*(level===2?(trackId===1?1.85:1.63):1)-(a.id===7&&a.lap===2?.32:0)||d>lengthM-102);
 return {steer,pitch,drift,boost,edge:0}
}
function step(dt,input){
 if(player.resonance&&!player.time)stats.resTime+=dt;
 elapsed+=dt;msgTime-=dt;
 vortex=vortex.filter(z=>(z.t-=dt)>0);
 for(const a of racers){
 if(a.time)continue;
 for(const k of ['chain','castTime','resonance','driftLock','slipLock','parry','flash','immune','veil','feather','cd','delay','turbo','stun','glide'])a[k]=Math.max(0,a[k]-dt);
 const old=a.d,d=wrap(old/lengthM)*lengthM,{turn,f}=frame(old,a.route),ai=a.i;
 const willow=a.shaft===1,oak=a.shaft===2,elder=a.shaft===3;
 let wake=false;
 for(const b of racers){
 if(a===b||b.time)continue;
 let gap=b.d-old;if(gap<1||gap>(trackId===1?65:47))continue;
 const line=b.path.find(p=>p.d>=old);
 if(line&&line.route===a.route&&Math.hypot(line.x-a.x,line.h-a.h)<(a.charm===2?3.5:2.55)){wake=true;break}
 }
 if(!ai&&wake)stats.wake+=dt;
 if(wake&&!a.wake&&!ai)notice('wake');
 if(!wake&&a.wake>=1.5&&a.id===0)a.glide=2;
 a.wake=wake?a.wake+dt:0;
 if(!a.chain){a.combo=0;if(!a.resonance)a.tricks=[]}
 if(a.wake>1.5&&!a.slipLock){a.slipLock=12;trick(a,'航跡ライド')}
 if(a.spin)a.spin=Math.max(0,Math.min(a.spin-dt*.78,1-(old-a.rollStart)/a.rollLength));
 
 for(const z of vortex){
 if(z.owner===a||z.route!==a.route||a.immune||Math.abs(z.d-old)>2.3||Math.hypot(z.x-a.x,z.h-a.h)>4)continue;
 a.immune=1.3;
 if(a.veil||a.spin||a.parry>0){
 a.m+=a.id===2?20:10;trick(a,'乱気流回避')
 }else{
 a.stun=(oak||a.tail===2?.42:.85)*(willow?1.3:1);a.v*=.8;if(!ai)say('乱気流！','fail')
 }
 }
 const rain=!trackId&&d>760&&d<920;
 const lane=laneAt(d),wind=crosswind(d),lift=trackId===1&&lane&&Math.abs(a.x)<6;
 let steer=input.x,pitch=input.y,drift=input.drift,boost=input.boost,edge=input.edge;
 if(ai)({steer,pitch,drift,boost,edge}=rival(a,d,turn,wake));
 const handling=(willow?1.2:oak?.83:1)*(a.tail===1?1.16:1);
 const canDrift=drift&&Math.abs(steer)>.18&&a.m>(a.drift?0:4)&&!a.stun;
 if(canDrift){a.drift+=dt;a.turnArc+=Math.max(0,Math.sign(steer)*turn)*dt*a.v;a.m-=dt*(a.id===3?7:10)*(a.resonance?.45:1)}
 else if(a.drift){
 const power=clamp((a.turnArc-.20)/.55,0,1);
 if(a.drift>.38&&power>.18&&!a.driftLock){a.turbo=Math.max(a.turbo,.28+1.36*power);a.v+=power*(a.id===3?6:3);a.driftLock=1.65;if(!ai)stats.laps[a.lap].drifts++;if(power>.58)trick(a,'ドリフト');else if(!ai)say('ミニターボ','boost')}
 a.turnArc=0

 a.drift=0
 }
 a.x-=a.ox;a.h-=a.oy;
 const turnLoad=clamp(turn*a.v*a.v*.40,-11,11);
 const side=(a.veil||a.spin?0:wind*(oak||a.tail===2||a.charm===1?.43:willow?1.25:1))+steer*13*handling*(canDrift?1.22:1)*(1+Math.abs(edge)*.23)-turnLoad-a.x*.58;
 const climb=(lift?7.8:0)+pitch*(lift&&pitch>0?2:11)-a.h*1.08-Math.abs(steer)*.88-a.stun*13;
 a.vx=mix(a.vx,side,dt*(canDrift?4:5)*handling);
 a.vy=mix(a.vy,climb,dt*4.5*handling);
 a.x+=dt*a.vx;a.h+=dt*a.vy;
 if(a.route && a.route!=='main')a.h*=1-2*dt;
 // A short tap aims into the visible opening, leaving manual steering active.
 const aperture=knives.find(k=>k>=d&&k-d<34);
 if(aperture&&a.spin){
 const pull=dt*clamp(80/(aperture-d+2),3,9);
 a.x*=1-pull;a.h*=1-pull
 }
 a.roll=a.spin?a.dir*TAU*(1-a.spin):0;
 a.ox=1.65*Math.sin(a.roll);a.oy=1.08*(1-Math.cos(a.roll));
 a.x+=a.ox;a.h+=a.oy;
 if(Math.abs(a.x)>10.3||Math.abs(a.h-a.oy)>9.8){
 if(!a.immune){a.v*=.66;a.immune=.9;if(!ai)say('コース境界','fail')}
 a.x=clamp(a.x,-10.3,10.3);a.h=clamp(a.h-a.oy,-9.8,9.8)+a.oy;
 if(Math.abs(a.x)>10)a.vx=-Math.sign(a.x)*3;if(Math.abs(a.h-a.oy)>9.7)a.vy=-Math.sign(a.h)*3
 }
 a.bank=mix(a.bank,edge?edge*1.57:clamp(.64*steer+turn*10,-.92,.92),Math.min(1,dt*(edge?15:a.tail===0?8:6)));
 
 const vertical=a.vy+f.y*a.v,down=Math.max(0,-vertical),up=Math.max(0,vertical);
 a.boost=boost&&a.m>(a.boost?0:3)&&!a.stun;
 a.m=clamp(a.m+dt*((lift?8:trackId===2&&lane&&a.h<2?9:0)+(a.delay||a.boost||canDrift?0:willow?4:2.6)+down*.88+(wake?(a.tail===3?23:16):0)-up*(a.feather?.08:.57)-(a.boost?(elder?30:21)*(a.resonance?.45:1):0)),0,100);
 const short=!!trackId&&!!lane&&a.h>4.5&&(trackId!==2||Math.abs(a.x)<4.1); 

 a.short=short;
 const loss=(rain&&!a.veil&&a.tail!==2&&a.charm!==1?2:0)+Math.abs(steer)*(canDrift?.4:2.2)+up*(a.feather?.06:.48);
 const target=track.pace-(ai?cpuCaution(a):0)+(a.resonance?6.5:0)+(oak?1.4:0)+(a.tail===2?.5:0)+down*(a.id===1?.89:.7)-loss+(a.boost?(elder?16:12):0)+(a.turbo?(elder?14:10):0)+(wake||a.glide?3:0)+(a.veil?5:0)-a.stun*12;
 a.v=mix(a.v,clamp(target,11,trackId===1?59:53),dt*(elder?2.1:1.6));
 const fork=!trackId&&chronoForks.find(k=>d>=k.start&&d<k.end);
 const scale=fork&&a.route?fork.ratio[a.route]:1;
 a.d+=dt*a.v/scale*(short?[1.24,1.13,1.29][trackId]:1)/clamp(1-turn*a.x,.78,1.28);
 if(!trackId)clockworkStep(a,d,d+a.d-old);
 else if(lane){
 const gate=nextSigil(d,lane);
 if(gate&&gate.d<=d+a.d-old)passSigil(a,gate)
 }else a.sun=false;
 if(!a.route||a.route==='main')for(const j of jewels)if(d<j.d&&d+a.d-old>=j.d&&Math.hypot(a.x-j.x,a.h-j.h)<2.65){
 a.m=Math.min(100,a.m+9);a.v+=2.8;a.flash=.32;
 if(!ai){stats.gems++;if(!a.resonance&&msgTime<.4)say('✦  魔力 +9')}
 if(++a.streak===3){a.streak=0;trick(a,'結晶リンク')}
 }
 if(a.spin&&knives.some(k=>Math.abs(k-d)<13)&&Math.abs(a.x)<3.8&&Math.abs(a.h)<4)a.m=Math.min(100,a.m+dt*11);
 if(trackId===2&&lane&&a.h-a.oy>4.5&&Math.abs(a.x-a.ox)>4.1&&!a.immune){
 a.immune=.95;a.v*=.74;a.vx=-Math.sign(a.x)*6;a.h=3.7;if(!ai)say('結晶に接触','fail')
 }
 for(const k of knives)if(d<k&&d+a.d-old>=k){
 const x=Math.abs(a.x),h=a.h,gear=k===455||k===1110;
 const offset=Math.abs(a.x-a.h*Math.tan(gapTilt(k))),width=trackId===1?4.85:4.25;
 const clear=trackId?offset<width:gear?Math.hypot(10-x,h)>6.2:x<4.9&&h<Math.sqrt(25-x*x)-.65;
 const near=trackId?offset>width-1.42:gear?Math.hypot(10-x,h)<7.6:x>3.3||h>2.7;
 const acro=a.spin||Math.abs(a.bank)>1.22;
 if(clear&&x<6&&Math.abs(h)<5&&(acro||near)){
 const gain=20+(a.charm===0?12:0)+(a.id===2?10:0);
 a.m=Math.min(100,a.m+gain);a.turbo=1.7;a.flash=.68;
 if(!ai)stats.knife++;
 trick(a,a.spin?'スパイラル！':near?'すれすれ！':'ナイフエッジ')
 }else if(!clear&&(trackId||gear||(x<7.6&&h<8.5)||(h>5&&h<8.5))){
 a.v*=.58;a.stun=.26;a.combo=0;if(!ai)say('接触！','fail')
 }
 }
 if(!a.path.length||elapsed-a.path.at(-1).t>.042)a.path.push({d:a.d,route:a.route,x:a.x,h:a.h,t:elapsed});
 if(a.path.length>55)a.path.shift();
 if(!ai){
 const log=stats.laps[a.lap];
 log.time+=dt;if(a.boost)log.boost+=dt;if(a.m<=3)log.low+=dt;if(a.resonance)log.res+=dt;
 stats.speed=Math.max(stats.speed,a.v*3.6)
 }
 if(a.d>=(a.lap+1)*lengthM){
 a.lap++;
 const crossed=elapsed-dt*(a.d-lengthM*a.lap)/(a.d-old);
 if(!ai){splits.push(Math.round(crossed*100));if(a.lap<3)say('LAP '+(a.lap+1),'magic')}
 if(a.lap===3){a.time=crossed;a.rank=order().indexOf(a)+1}
 }
 }
}
function clockworkStep(a,d,to){
 for(const k of chronoForks){
 if(d<k.start&&to>=k.start){
 const h=a.h-a.oy;
 a.route=h>3.15?'upper':h< -3.15?'lower':'main';
 a.bells=0;
 if(!a.i)stats.routes.push(a.route)
 }
 if(a.route==='upper'&&d<k.hazard&&to>=k.hazard){
 const angle=handAngle(elapsed,k.id);
 const hit=Math.abs(a.x*Math.sin(angle)-a.h*Math.cos(angle))<1.24&&Math.hypot(a.x,a.h)<6.4;
 if(!hit||a.spin||a.veil){
 if(!a.i)stats.hands++;
 a.v=Math.max(58,a.v);a.turbo=Math.max(a.turbo,2.15);a.m=Math.min(100,a.m+22);a.flash=.55;trick(a,'時計抜け')
 }else{
 a.v*=.58;a.stun=.38;a.combo=a.chain=0;a.tricks=[];if(!a.i)say('時計の針に接触','fail')
 }
 }
 if(a.route==='lower')for(const bell of k.bells){
 if(d<bell.d&&to>=bell.d&&Math.hypot(a.x-bell.x,a.h)<3.75){
 a.bells++;a.m=Math.min(100,a.m+20);a.flash=.32;
 if(!a.i)stats.bells++;
 if(a.bells===2)trick(a,'鐘の共鳴');
 else if(!a.i)say('翡翠の鐘　+20','pickup');
 if(a.bells===3){a.turbo=Math.max(.85,a.turbo);trick(a,'三連の鐘')}
 }
 }
 if(d<k.end&&to>=k.end)a.route=null
 }
}
function passSigil(a,gate){
 const cave=trackId===2,x=a.x-a.ox,h=a.h-a.oy;
 const upper=h>4.5&&Math.hypot(x,h-6.6)<(cave?3.8:4.4);
 const lower=h<1.8&&Math.hypot(x-(cave?(gate.index?2:-2):0),h+(cave?1:2))<(cave?3.6:3.9);
 if(upper){
 if(cave&&!a.spin&&!a.veil){
 a.v*=.69;a.stun=.22;a.combo=a.chain=0;
 if(!a.i)say('星封印　ロールで突破！','fail');return
 }
 if(!a.i)stats.high++;
 if(!cave&&!gate.index)a.sun=true;
 a.v+=5;a.turbo=Math.max(a.turbo,1.35);a.flash=.42;
 trick(a,cave?'星封印突破':'太陽の翼')
 }else if(lower){
 if(!a.i)stats.low++;
 a.m=Math.min(100,a.m+(cave?26:22));a.flash=.45;
 if(!cave&&a.sun&&gate.index){
 a.turbo=Math.max(a.turbo,2.85);a.v+=14;
 if(!a.i)stats.dives++;
 trick(a,'流星ダイブ')
 }else trick(a,cave?'月の雫　+26':'風の羽　+22')
 }
}
