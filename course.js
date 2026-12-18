const V=THREE.Vector3, TAU=2*Math.PI, wrap=x=>x-Math.floor(x), clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
const tracks=[
 {name:'クロノス・スパイア',en:'Chronos Spire',points:[[70,22,230],[75,23,155],[45,17,94],[55,20,0],[39,26,-39],[0,32,-55],[-39,38,-39],[-55,44,0],[-39,48,39],[0,50,55],[43,51,35],[55,54,0],[25,55,-65],[-65,38,-92],[-116,13,-20],[-109,10,64],[-68,18,117],[-94,26,185],[-118,21,243],[-69,16,300],[15,20,308],[60,22,277]]},
 {name:'ゼファー・キャニオン',en:'Zephyr Canyon',points:[[90,31,246],[94,24,145],[59,17,63],[88,11,-18],[161,23,-78],[155,52,-161],[63,71,-212],[-42,62,-168],[-94,31,-68],[-165,18,-12],[-197,26,90],[-146,57,160],[-55,68,137],[-13,51,203],[-46,32,281],[-9,25,342],[72,30,323]]},
 {name:'アストラル・ケイブ',en:'Astral Cave',points:[[60,32,238],[69,37,161],[131,44,98],[108,36,42],[30,25,5],[58,19,-68],[18,35,-134],[-64,48,-138],[-138,39,-66],[-91,27,6],[-137,22,72],[-103,29,129],[-41,49,142],[-57,56,217],[-126,38,257],[-91,20,333],[11,25,327]]}
];
let trackId,track,points,curve,lengthM;
const sample=u=>curve.getPointAt(wrap(u)),at=(d,route)=>{
 if(!trackId&&(route==='upper'||route==='lower')){
 const local=wrap(d/lengthM)*lengthM, fork=chronoForks.find(f=>local>=f.start&&local<=f.end);
 if(fork)return fork[route].getPointAt((local-fork.start)/(fork.end-fork.start))
 }
 return sample(d/lengthM)
};
const courseRules=[
 {gaps:[166,455,822,1110],lanes:[[250,408],[918,1050]],pace:27,goals:[96,111,140],tag:'時計塔と水路の三段分岐',hint:'↑ 金の近道　→ 中央は結晶　↓ 翡翠の鐘で魔力回復。'},
 {gaps:[183,565,879,1340],lanes:[[310,500],[975,1150]],pace:31,goals:[94,110,137],tag:'赤い峡谷を駆ける高速滑空戦',hint:'金の翼から水色の羽へ急降下で流星ダイブ。'},
 {gaps:[145,345,786,1245],lanes:[[450,670],[930,1090]],pace:27,goals:[89,106,140],tag:'星明かりの結晶スラローム',hint:'上の星はロールかベールで突破。下の月で魔力回復。'}
];
function setCourse(id){
 trackId=id;track=tracks[id];points=track.points;
 curve=track.curve;lengthM=track.length;
}
for(const [id,t] of tracks.entries()){
 Object.assign(t,courseRules[id]);
 t.curve=new THREE.CatmullRomCurve3(t.points.map(p=>new V(...p)),true);
 t.curve.arcLengthDivisions=5000;t.length=t.curve.getLength();
 const p=Array.from({length:240},(_,i)=>t.curve.getPointAt(i/240));
 const bounds=new THREE.Box3().setFromPoints(p),size=bounds.getSize(new V());
 t.route=p;t.center=bounds.getCenter(new V());t.scale=Math.min(117/size.x,146/size.z)
}
setCourse(0);
function laneAt(d,lead=0){return track.lanes.find(([a,b])=>d>a-lead&&d<b)}
function crosswind(d){
 if(trackId!==1)return 0;
 if(d>610&&d<775)return 7*Math.sin((d-610)*Math.PI/165);
 if(d>1190&&d<1320)return -8*Math.sin((d-1190)*Math.PI/130);
 return 0
}
function gapTilt(k){return trackId===2?[.42,-.54,.56,-.45][track.gaps.indexOf(k)]:0}
// Common progress coordinate, independent arc lengths. Branch splines share both end tangents.
const chronoForks=tracks[0].lanes.map(([start,end],id)=>{
 const span=end-start,p=at(start),q=at(end);
 const u=at(start+1).sub(at(start-1)).normalize(),v=at(end+1).sub(at(end-1)).normalize();
 const upper=new THREE.CubicBezierCurve3(p,p.clone().addScaledVector(u,span*(id?.21:.25)),q.clone().addScaledVector(v,-span*(id?.21:.25)),q);
 const base=upper.getPoint.bind(upper);
 upper.getPoint=(t,dest)=>{const pos=base(t,dest);pos.y+=Math.sin(Math.PI*t)**2*(id?12:9);return pos};
 const lower=new THREE.Curve();
 lower.getPoint=t=>{
 const d=start+t*span,b=sample(d/lengthM),f=sample((d+1)/lengthM).sub(sample((d-1)/lengthM));
 const k=Math.sin(Math.PI*t)**2;b.y-=k*(id?6:10);return b.addScaledVector(new V(-f.z,0,f.x).normalize(),k*(id?-3:3))
 };
 for(const path of [upper,lower]){path.arcLengthDivisions=600;path.updateArcLengths()}
 return {id,start,end,span,upper,lower,ratio:{main:1,upper:upper.getLength()/span,lower:lower.getLength()/span},
 hazard:start+span*.53,bells:[.27,.5,.73].map((t,j)=>({d:start+span*t,x:[1.7,-1.7,1.7][j]}))}
});
function forkHint(a,d){
 if(trackId)return null;
 const fork=chronoForks.find(f=>d>=f.start-69&&d<f.end);if(!fork)return null;
 if(d<fork.start)return '↑ 近道　中央 結晶　↓ 回復　'+Math.ceil(fork.start-d)+'m';
 if(a.route==='upper')return d<fork.hazard?(fork.hazard-d<26?'今！ ':'回転針 '+Math.ceil(fork.hazard-d)+'m　')+(typeof padMode!=='undefined'&&padMode?'LB / RB':'Q / E')+' 短押し':'金の近道　合流まで '+Math.ceil(fork.end-d)+'m';
 if(a.route==='lower')return '翡翠の水路　鐘 '+a.bells+' / 3';
 return '中央航路　✦　結晶ライン'
}
function handAngle(t,id){return t*(id?-2.35:1.95)+id}
function frame(d,route){
 if(!trackId&&(route==='upper'||route==='lower')){
 const p=at(d,route),f=at(d+1,route).sub(at(d-1,route)).normalize(),r=new V(-f.z,0,f.x).normalize();
 const ratio=chronoForks.find(k=>wrap(d/lengthM)*lengthM>=k.start&&wrap(d/lengthM)*lengthM<k.end)?.ratio[route]||1;
 return {p,f,r,turn:at(d+6,route).add(at(d-6,route)).addScaledVector(p,-2).dot(r)/(36*ratio*ratio)}
 }
 const p=at(d), f=at(d+1).sub(at(d-1)).normalize(), r=new V(-f.z,0,f.x).normalize();
 return {p,f,r,turn:at(d+6).add(at(d-6)).addScaledVector(p,-2).dot(r)/36}
}
function point(d,x=0,h=0,route){
 const {p,r}=frame(d,route);p.y+=h;return p.addScaledVector(r,x)
}
function nextSigil(d,lane){
 if(!lane||!trackId)return null;
 const span=lane[1]-lane[0];
 for(const index of [0,1]){
 const pos=lane[0]+span*(index?.72:.30);
 if(pos>d)return {d:pos,index}
 }
 return null
}
