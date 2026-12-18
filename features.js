// Track-specific geometry lives in the same moving frame as the collision model.
function buildNewFeatures(root){
 const cave=trackId===2,floats=[],jets=[];
 function anchor(d,x=0,h=0){
 const g=align(new T.Group(),d,x,h);g.userData.d=d;root.add(g);return g
 }
 function shard(parent,x,y,z,r,h,color,up=1){
 const mesh=obj(new T.CylinderGeometry(.74*r,r,h,6),color,parent,true);
 mesh.position.set(x,y,z);if(up<0)mesh.rotation.x=Math.PI;
 const tip=obj(new T.ConeGeometry(.74*r,r*1.86,6),color,mesh,true);tip.position.y=h/2+r*.93;
 const glint=obj(new T.BoxGeometry(.095,h*.84,.09),0x98ffff,mesh);
 glint.position.set(.4*r,0,.72*r);
 return mesh
 }
 for(const d of knives){
 const g=anchor(d);g.userData.solid=true;
 if(cave)g.rotateZ(-gapTilt(d));
 for(const sign of [-1,1]){
 if(cave){
 const col=sign===1?0xa557ed:0x329ceb;
 shard(g,sign*8,0,0,4.1,25,col,sign);
 shard(g,sign*10,-6,3,2.1,16,0x38c1c4,1).rotation.z=sign*.18;
 shard(g,sign*9,8,-4,2,13,0xc982ff,-1);
 const line=obj(new T.BoxGeometry(.16,19,.16),0xcfffff,g);
 line.position.set(sign*4.5,0,.7);
 }else{
 for(let j=-3;j<=3;j++){
 const radius=5.55+Math.cos(j*4)*.43;
 const rock=obj(new T.CylinderGeometry(radius*.94,radius,3.6,8),[0x893f36,0xc16039,0xf89952,0xcd643e,0x9c4737,0xed8a51,0xf9bb70][j+3],g,true);
 rock.position.set(sign*10.55,j*3.4,0);rock.rotation.y=.18*j
 }
 for(let j=0;j<3;j++){
 const mark=obj(new T.BoxGeometry(.27,1.25,.34),0xffe6a3,g);
 mark.position.set(sign*5.36,1.8*j-1.8,1.35)
 }
 const keel=obj(new T.ConeGeometry(5.2,9,8),0x913e35,g,true);
 keel.rotation.x=Math.PI;keel.position.set(sign*10.55,-16,0);
 for(let j=0;j<5;j++){
 const chip=obj(new T.DodecahedronGeometry(.47+j*.2),0xc45d38,g,true);
 chip.position.set(sign*(8+j),13+j%2*2,j-1);floats.push(chip)
 }
 }
 }
 }
 const seals=[];
 function rune(g,r,edge,light){
 obj(new T.TorusGeometry(r,.235,7,48),edge,g);
 obj(new T.TorusGeometry(r,.125,6,48),light,g).position.z=.19;
 obj(new T.TorusGeometry(r-.38,.045,5,48),light,g);
 g.userData.solid=true
 }
 function gem(g,x,y,w,h,color,rot=0){
 const m=obj(new T.OctahedronGeometry(1),color,g);
 m.position.set(x,y,.32);m.rotation.z=rot;m.scale.set(w,h,.24);return m
 }
 function pair(d,i){
 const high=anchor(d,0,6.6),low=anchor(d,cave?(i?2:-2):0,cave?-1:-2);
 rune(high,cave?3.7:4.3,cave?0x8c36ee:0x873717,cave?0xffc9ff:0xffe668);
 rune(low,cave?3.5:3.8,0x075870,0x79ffdf);
 const icon=new T.Group();low.add(icon);
 const wheel=new T.Group();high.add(wheel);
 seals.push({icon,wheel,d});
 if(cave){
 for(let j=0;j<3;j++){
 const ray=new T.Group();wheel.add(ray);ray.rotation.z=j*TAU/3;
 gem(ray,0,1.78,.39,1.9,0xc361ff);
 gem(ray,0,1.78,.105,1.78,0xffe4ff).position.z=.55;
 gem(ray,0,3.57,.38,.54,0xff94ec)
 }
 gem(wheel,0,0,.48,.77,0xffffff).position.z=.7;
 gem(wheel,0,0,.77,.48,0xffffff).position.z=.7;
 const moon=new T.Shape();
 moon.moveTo(.66,1.25);moon.bezierCurveTo(-2.22,1.82,-2.22,-1.82,.66,-1.25);
 moon.bezierCurveTo(-.85,-.84,-.85,.84,.66,1.25);
 const m=obj(new T.ExtrudeGeometry(moon,{depth:.16,bevelThickness:.06,bevelSize:.06,bevelSegments:1}),0x8cffe7,icon);
 m.rotation.z=.43;
 gem(icon,.86,.38,.22,.62,0xffffff);gem(icon,.86,.38,.51,.14,0xffffff)
 }else{
 for(const side of [-1,1])for(let j=0;j<3;j++){
 const x=side*(5.45-j*.27),y=1.45-j*.84;
 gem(high,x,y,.53,2.24-j*.36,0xa1481c,-side*1.14);
 gem(high,x,y,.38,2.08-j*.36,j===1?0xffce42:0xfffada,-side*1.14).position.z=.54
 }
 for(let j=0;j<12;j++){
 const a=TAU*j/12;
 gem(wheel,-4.3*Math.sin(a),4.3*Math.cos(a),.24,j%2?.38:.68,0xffea64,a)
 }
 icon.rotation.z=-.54;
 gem(icon,0,0,.12,1.95,0xfffbed);
 for(const s of [-1,1])for(let j=0;j<4;j++)
 gem(icon,s*.32,j*.49-.79,.24,.64,0x5affe9,-s*.59);
 gem(icon,0,1.28,.31,.56,0xbafff9)
 }
 }
 for(const [start,end] of track.lanes){
 const gates=[.3,.72].map(f=>start+f*(end-start));
 gates.forEach(pair);
 if(cave){
 for(let d=start;d<end;d+=11){
 const g=anchor(d);g.userData.solid=true;
 for(let s of [-1,1]){
 const sh=shard(g,s*6.35,11,0,2.4,11,s>0?0xa044cc:0x365bd6,-1);
 sh.rotation.z=s*.08;
 const beacon=obj(new T.OctahedronGeometry(.43),0x89feff,g);beacon.position.set(s*4.25,5,0)
 }
 if(gates.some(k=>Math.abs(k-d)<9))continue;
 for(let s of [-1,1]){
 const dot=obj(new T.OctahedronGeometry(.24),0x73ffbb,g);
 dot.position.set(s*3,-1.4,0)
 }
 }
 }else{
 for(let d=start;d<end;d+=25){
 if(gates.some(k=>Math.abs(k-d)<11))continue;
 const g=anchor(d);
 for(let j=0;j<3;j++){
 const swirl=obj(new T.TorusGeometry(5.6,.095,5,35,Math.PI*1.48),0x92ffff,g);
 swirl.material.transparent=true;swirl.material.opacity=.53;swirl.material.depthWrite=false;
 swirl.rotation.x=Math.PI/2;swirl.position.y=j*4-6;jets.push({swirl,j})
 }
 }
 }
 }
 if(!cave)for(let d=600;d<1330;d+=23){
 const wind=crosswind(d);if(!wind)continue;
 const g=anchor(d);
 for(let j=0;j<5;j++){
 const line=obj(new T.BoxGeometry(4,.07,.07),0xfff5e0,g);
 line.position.set(0,j*2-4,j*2);line.material.transparent=true;line.material.opacity=.5;
 jets.push({line,j,wind})
 }
 }
 root.userData.motion=t=>{
 for(const {wheel,icon,d} of seals){
 wheel.rotation.z=t*(cave?1.85:.36)+d;
 icon.position.y=.18*Math.sin(t*2.6+d);
 icon.scale.setScalar(1+.06*Math.cos(t*3+d))
 }
 floats.forEach((m,i)=>{m.rotation.y=t*.26+i;m.rotation.x=i+t*.4});
 for(const {swirl,line,j,wind} of jets){
 if(swirl){swirl.rotation.z=t*2.4+j*2;swirl.position.y=wrap(t*.59+j/3)*12-6}
 else line.position.x=Math.sign(wind)*(wrap(t*.75+j*.36)*23-11.5)
 }
 }
}
