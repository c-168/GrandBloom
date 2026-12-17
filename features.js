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
 for(const [start,end] of track.lanes){
 if(cave){
 for(let d=start;d<end;d+=11){
 const g=anchor(d);g.userData.solid=true;
 for(let s of [-1,1]){
 const sh=shard(g,s*6.35,11,0,2.4,11,s>0?0xa044cc:0x365bd6,-1);
 sh.rotation.z=s*.08;
 const beacon=obj(new T.OctahedronGeometry(.43),0x89feff,g);beacon.position.set(s*4.25,5,0)
 }
 for(let s of [-1,1]){
 const dot=obj(new T.OctahedronGeometry(.24),0x73ffbb,g);
 dot.position.set(s*3,-1.4,0)
 }
 }
 }else{
 for(let d=start;d<end;d+=25){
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
 floats.forEach((m,i)=>{m.rotation.y=t*.26+i;m.rotation.x=i+t*.4});
 for(const {swirl,line,j,wind} of jets){
 if(swirl){swirl.rotation.z=t*2.4+j*2;swirl.position.y=wrap(t*.59+j/3)*12-6}
 else line.position.x=Math.sign(wind)*(wrap(t*.75+j*.36)*23-11.5)
 }
 }
}
