const T=THREE, scene=new T.Scene(),camera=new T.PerspectiveCamera(61,1,.09,780);
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#view'),antialias:true,alpha:false});
scene.fog=new T.Fog(0xc5e6fb,65,385);
const ambient=new T.HemisphereLight(0xfffaff,0xffe2ce,1.83);scene.add(ambient);
const lantern=new T.PointLight(0xffdfef,0,9,2);scene.add(lantern);
const sun=new T.DirectionalLight(0xffefda,2.12);sun.position.set(80,130,70);scene.add(sun);
const sky=new T.Mesh(new T.SphereGeometry(620,32,18),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{zenith:{value:new T.Color()},horizon:{value:new T.Color()}},
 vertexShader:'varying float h; void main(){h=position.y/620.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 zenith,horizon; varying float h; void main(){gl_FragColor=vec4(mix(horizon,zenith,smoothstep(-.27,.72,h)),1.);
 #include <colorspace_fragment>
 }`}));
scene.add(sky);
let animateWorld,course,gems,gears,swirls,spiralStones;
const scenery=[];
function activateTrack(id){
 setCourse(id);prepareRaceCourse();
 const palettes=[
 [0xfffaff,0xffe2ce,1.83,0xffefda,2.12,0xc5e6fb,65,385,0xd8f1ff,0x368be0],
 [0xffebec,0xffc198,1.75,0xffdfa9,2.15,0xffd7bd,65,340,0xffd59b,0x746bb7],
 [0xe0d2ff,0x9076e0,1.45,0x9bedff,1.45,0x211947,25,160,0x281854,0x090e2e]
 ];
 const [top,bottom,ai,light,si,fog,near,far,h,z]=palettes[id];
 ambient.color.set(top);ambient.groundColor.set(bottom);ambient.intensity=ai;
 sun.color.set(light);sun.intensity=si;scene.fog=new T.Fog(fog,near,far);
 sky.material.uniforms.horizon.value.set(h);sky.material.uniforms.zenith.value.set(z);
 if(!scenery[id]){
 const root=new T.Group();scene.add(root);
 const update=[buildWorld,buildCanyon,buildCave][id](root,sample);
 scenery[id]={root,...createRaceGeometry(root),animateWorld:update}
 }
 scenery.forEach((v,i)=>v.root.visible=i===id);
 ({course,gems,gears,swirls,spiralStones,animateWorld}=scenery[id]);
}
const ghost=makeWitch(0);
ghost.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.31;o.material.depthWrite=false;o.material.color.set(0x96fcff)}});
scene.add(ghost);
const models=pilots.map((_,i)=>{const o=makeWitch(i);scene.add(o);return o});

function obj(geo,color,parent=course,lit=false){
 const m=new T.Mesh(geo,lit?new T.MeshLambertMaterial({color}):new T.MeshBasicMaterial({color}));parent.add(m);return m
}
function align(o,d,x=0,h=0,route){
 const {f}=frame(d,route);o.position.copy(point(d,x,h,route));o.lookAt(o.position.clone().sub(f));return o
}
function createRaceGeometry(root){
 course=new T.Group();root.add(course);
 function arch(d){
 const group=new T.Group();course.add(group);align(group,d);group.userData.d=d;
 const start=d===0;
 for(const s of [-1,1]){
 for(const [w,c,z] of [[.29,0xb77330,0],[.12,0xffef93,.23]]){
 const ring=obj(new T.TorusGeometry(10,w,6,26,1.15),c,group,w>.2);
 ring.position.z=z;ring.rotation.z=(s===1?0:Math.PI)-.575
 }
 for(const sign of [-1,1]){
 const fin=obj(new T.OctahedronGeometry(.74),0xffd26b,group,true);fin.position.set(8.38*s,5.42*sign,0);fin.scale.y=1.9
 }
 }
 if(start){
 const tex=document.createElement('canvas');tex.width=1024;tex.height=128;
 const ctx=tex.getContext('2d');ctx.fillStyle='#282248';ctx.fillRect(0,0,1024,128);
 ctx.fillStyle='#ffe6a0';ctx.font='bold 76px Georgia';ctx.textAlign='center';ctx.fillText('GRAND BLOOM',512,90);
 for(let x=0;x<5;x++)for(let y=0;y<4;y++)if((x+y)%2)for(let i of [0,864])ctx.fillRect(i+x*32,y*32,32,32);
 let banner=obj(new T.PlaneGeometry(18,2.25),0xffffff,group);
 banner.material.map=new T.CanvasTexture(tex);banner.material.map.colorSpace=T.SRGBColorSpace;banner.position.y=6.5;
 }
}
arch(0);
for(let i=1;i<24;i++)if(!laneAt(i*lengthM/24,30)&&knives.every(k=>Math.abs(k-i*lengthM/24)>30))arch(i*lengthM/24);
// The aqueducts have a vaulted central passage and two unobstructed outside lines.
function aqueduct(d){
 const g=new T.Group();course.add(g);align(g,d);g.userData.d=d;g.userData.solid=true;
 function block(x,y,z,w,h,depth,col,angle=0){
 const m=obj(new T.BoxGeometry(w,h,depth),col,g,true);m.position.set(x,y,z);m.rotation.z=angle;return m
 }
 const cream=0xffe5b6,stone=0xceb8a0,gold=0xffbf4b,teal=0x267688;
 for(const side of [-1,1]){
 block(6.25*side,-12,0,2.5,30,3.3,stone);
 block(6.25*side,-.35,0,2.9,.65,3.65,cream);
 block(6.25*side,3.55,0,2.48,4,3.26,cream);
 const end=side*22;
 block(end,-16,0,4,51,5,stone);
 block(end,8.6,0,4.7,.85,5.7,cream);
 block(end,4.3,2.52,1.5,4,.18,teal);
 const roof=obj(new T.ConeGeometry(4.55,7,4),0x3c577b,g,true);
 roof.position.set(end,12.45,0);roof.rotation.y=Math.PI/4;
 obj(new T.OctahedronGeometry(.75),gold,g,true).position.set(end,16,0);
 for(let j=0;j<3;j++)block(end+side*(.7+j*.65),-21,2.63,.65,52,.22,[0x4fc9ea,0x6fe6f2,0x97ecff][j]);
 block(6.25*side,-3,1.72,1.55,4.2,.12,teal);
 block(6.25*side,-3,1.87,.78,.78,.12,gold,.785);
 for(const x of [5,7.5])block(x*side,-6,1.7,.21,11,.28,cream);
 for(let j=0;j<6;j++)block(side*(8+j*3),5.42,0,2.99,1.1,3.38,stone);
 }
 for(let j=0;j<21;j++){
 const a=(j+.5)*Math.PI/21;
 block(5.63*Math.cos(a),5.63*Math.sin(a),0,.86,j===10?1.87:1.3,3.78,j===10?gold:j%2?cream:stone,a-Math.PI/2)
 }
 block(0,6.18,0,46,1.52,3.65,cream);block(0,6.98,0,46,.28,3.9,stone);
 block(0,7.14,0,46,.14,3,0x54cfee);
 for(let j=-11;j<=11;j++)block(j*2,7.58,1.72,.29,1.15,.35,cream);
 block(0,8.2,1.72,46,.3,.48,cream);
}
if(!trackId){aqueduct(166);aqueduct(822);buildChronosForks(course)}else buildNewFeatures(course);
const gems=jewels.map(j=>{
 let gem=align(obj(new T.OctahedronGeometry(.84),0xffb524,course,true),j.d,j.x,j.h);
 gem.scale.y=1.45;
 gem.userData.halo=align(obj(new T.TorusGeometry(1.44,.067,6,28),0xfffa95),j.d,j.x,j.h);
 return gem
});
const markers=new T.InstancedMesh(new T.OctahedronGeometry(.31),new T.MeshBasicMaterial({color:0xfffaad}),360);
for(let i=0;i<180;i++)for(let s=0;s<2;s++){
 let m=align(new T.Object3D(),i*lengthM/180,s?9.9:-9.9,-1.4);m.scale.z=2.5;m.updateMatrix();markers.setMatrixAt(2*i+s,m.matrix)
}
course.add(markers);
// Gold boundary lights and elevated cyan shortcut
const guides=[];
for(let d=10;d<lengthM;d+=14){
 const turn=frame(d).turn;
 const high=trackId&&laneAt(d,25);
 if(!trackId&&laneAt(d,35))continue;
 if(high&&d>high[0]+10)continue;
 if(!high&&(Math.abs(turn)<.011||knives.some(k=>Math.abs(d-k)<18)))continue;
 const g=new T.Group();course.add(g);guides.push(g);g.userData.d=d;
 align(g,d,high?0:-Math.sign(turn)*9.1,high?Math.min(6,(d-high[0]+25)*.23):0);
 for(const side of [-1,1]){
 const wing=obj(new T.BoxGeometry(1.42,.36,.17),high?0x68ffff:0xfff8a1,g);
 wing.position.y=side*.48;wing.rotation.z=-side*.84;
 const border=obj(new T.BoxGeometry(1.59,.51,.12),high?0x13819c:0xb77721,g);border.position.copy(wing.position);border.position.z=-.11;border.rotation.z=wing.rotation.z;
 }
 if(high)g.rotateZ(Math.PI/2);else if(turn<0)g.rotateZ(Math.PI)
}
// Rotating brass escapements surround the narrow gates.
const gears=[];
function cogwheel(d,x,y,radius,rate){
 const shape=new T.Shape(),polar=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r];
 for(let j=0;j<64;j++){
 const p=polar(j%4<2?1:.84,j*TAU/64);
 if(!j)shape.moveTo(...p);else shape.lineTo(...p)
 }
 shape.closePath();
 for(let i=0;i<8;i++){
 const hole=new T.Path(),a=i*TAU/8+.075,b=(i+1)*TAU/8-.075;
 hole.moveTo(...polar(.28,a));hole.lineTo(...polar(.28,b));hole.absarc(0,0,.70,b,a,true);hole.closePath();shape.holes.push(hole)
 }
 const group=new T.Group();align(group,d,x,y);course.add(group);group.userData.d=d;
 group.userData.solid=true;
 const gear=obj(new T.ExtrudeGeometry(shape,{depth:.095,bevelSize:.012,bevelThickness:.012,bevelSegments:1,curveSegments:4}),0xe7ab54,group,true);
 gear.scale.setScalar(radius);
 obj(new T.CylinderGeometry(.185,.185,.21,12),0x745434,gear,true).rotateX(Math.PI/2);
 obj(new T.OctahedronGeometry(.105),0x9dfcfe,gear).position.z=.15;
 gears.push({gear,rate})
}
for(const d of (trackId?[]:[455,1110]))for(const s of [-1,1]){
 cogwheel(d,s*10,0,5.8,.55*s);cogwheel(d,s*13,8,3.35,-.95*s)
}
for(const d of (trackId?[]:[455,1110]))for(const side of [-1,1]){
 const g=new T.Group();course.add(g);align(g,d);g.userData.d=d;g.userData.solid=true;
 function beam(x,y,z,w,h,depth,col){
 const m=obj(new T.BoxGeometry(w,h,depth),col,g,true);
 m.position.set(x*side,y,z)
 }
 beam(12,-13,-1.6,3.25,46,2.15,0x655468);
 beam(11.5,0,-1.38,5,1.5,2.1,0xb28249);
 beam(12,10,-1.6,3.88,.72,2.75,0xf3cc79);
 for(const y of [0,8]){
 const x=y?13:10;
 const axle=obj(new T.CylinderGeometry(.63,.63,4.2,12),0xd7b280,g,true);
 axle.rotation.x=Math.PI/2;axle.position.set(x*side,y,-.95);
 const ring=obj(new T.TorusGeometry(y?2.61:4.5,.098,6,48),0xffdd90,g);
 ring.position.set(x*side,y,.65)
 }
}
const swirls=Array.from({length:12},()=>{
 const o=obj(new T.TorusKnotGeometry(1.55,.18,64,5),0xaf56ed);return o
});
const spiralStones=[];
for(const d of knives){
 const cloud=new T.Group();course.add(cloud);cloud.userData.d=d;
 for(let i=0;i<10;i++){
 const a=i*TAU/10;
 const fragment=obj(new T.OctahedronGeometry(.18),i%2?0xffec89:0x9fffff,cloud);
 const offset=i*2.6-13;
 fragment.position.copy(point(d+offset,1.75*Math.sin(a),1.1*(1-Math.cos(a))));
 fragment.scale.y=1.58;
 spiralStones.push({fragment,d:d+offset})
 }
}
return {course,gems,gears,swirls,spiralStones}
}
const trails=models.map((m,i)=>{
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(56*6),3),idx=[],colors=[];
 const col=new T.Color(i?m.userData.color:0x59faff);
 for(let j=0;j<56;j++){
 let b=j*2;if(j)idx.push(b-2,b-1,b,b,b-1,b+1);
 colors.push(col.r,col.g,col.b,1,1,1)
 }
 geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);
 const o=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.69,depthWrite:false,vertexColors:true}));
 o.frustumCulled=false;scene.add(o);return o
});
function ribbon(a,m,t,preview){
 const o=trails[a.id],attr=o.geometry.attributes.position;
 o.material.opacity=a.regalia?.97:.69;
 const tail=m.localToWorld(new V(0,-.17,1.85));
 let n=0;
 function pair(p){
 const w=(a.resonance?1.9:1)*(1-n/56)*(a.i?.115:.18)*(a.boost?1.4:1);
 attr.setXYZ(n*2,p.x,p.y-w,p.z);attr.setXYZ(n*2+1,p.x,p.y+w,p.z);n++
 }
 pair(tail);
 for(let j=0;j<54;j++){
 let q=preview?{d:a.d-3-j*.78,x:a.x,h:a.h}:a.path[a.path.length-j-1];
 if(!q)break;if(q.d>a.d-2)continue;
 if(!q.pos)q.pos=point(q.d,q.x,q.h-.17,q.route);
 const p=q.pos.clone();p.y+=.22*Math.sin(t*6+j*.45);pair(p)
 }
 attr.needsUpdate=true;o.geometry.setDrawRange(0,(n-1)*6);o.visible=true
}
// Translucent magical effects are generated locally, including the star sprite.
const starMap=document.createElement('canvas');starMap.width=starMap.height=64;
{
 const g=starMap.getContext('2d'),rad=g.createRadialGradient(32,32,0,32,32,32);
 rad.addColorStop(0,'#ffffff');rad.addColorStop(.28,'#ffffff90');rad.addColorStop(1,'#ffffff00');
 g.fillStyle=rad;g.fillRect(0,0,64,64);g.fillStyle='white';g.beginPath();
 for(let i=0;i<8;i++){const a=TAU*i/8,r=i%2?6:31;g.lineTo(32+r*Math.sin(a),32+r*Math.cos(a))}g.fill()
}
const starTex=new T.CanvasTexture(starMap);
const dustGeo=new T.BufferGeometry(),dustPos=new T.BufferAttribute(new Float32Array(8*32*3),3),dustColor=new T.BufferAttribute(new Float32Array(8*32*3),3);
dustGeo.setAttribute('position',dustPos);dustGeo.setAttribute('color',dustColor);
const dust=new T.Points(dustGeo,new T.PointsMaterial({map:starTex,size:.39,transparent:true,depthWrite:false,vertexColors:true}));
scene.add(dust);dust.frustumCulled=false;
const aura=new T.Mesh(new T.SphereGeometry(1.85,24,14),new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:'varying float a;void main(){vec4 p=modelViewMatrix*vec4(position,1.);a=pow(1.-abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz))),2.5);gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.33,1.,1.,a*.82);}'
}));
scene.add(aura);
function sparkle(t,preview){
 let n=0;
 for(const a of racers){
 const trail=trails[a.id];if(!trail.visible)continue;
 const pos=trail.geometry.attributes.position;
 const count=trail.geometry.drawRange.count/6;
 for(let j=0;j<(a.i?14:a.regalia?74:32);j++){
 const v=wrap(j*.317+t*(a.boost?1.9:.85)),k=Math.floor(v*Math.min(22,count))*2;
 if(count<2)break;
 const spread=(.12+v*.65)*(a.flash||a.turbo?1.7:1);
 dustPos.setXYZ(n,pos.getX(k)+Math.sin(j*15+t)*spread,pos.getY(k)+Math.cos(j*42+t)*spread+.15,pos.getZ(k)+Math.sin(j*6)*spread);
 if(a.regalia)dustColor.setXYZ(n++,j%4?1:.42,j%4?.88:1,j%4?.26:1);
 else dustColor.setXYZ(n++,j%3?1:.5,j%3?.85:1,j%3?.44:1)
 }
 }
 dustGeo.setDrawRange(0,n);dustPos.needsUpdate=dustColor.needsUpdate=true;
 aura.position.copy(models[player.id].position);aura.visible=!!player.veil&&!preview
}
// Seven timed bouquets share one geometry and the existing four-point star sprite.
const jubilee=(()=>{
 const g=new T.BufferGeometry(),n=7*72;
 for(const key of ['position','color'])g.setAttribute(key,new T.BufferAttribute(new Float32Array(n*3),3));
 const stars=new T.Points(g,new T.PointsMaterial({size:.52,map:starTex,transparent:true,depthWrite:false,vertexColors:true,fog:false}));
 stars.frustumCulled=false;stars.visible=false;scene.add(stars);return stars
})();
function victoryStars(seconds){
 const {position,color}=jubilee.geometry.attributes;
 const radius=12*Math.tan(camera.fov*Math.PI/360);
 jubilee.position.copy(camera.position);jubilee.quaternion.copy(camera.quaternion);
 let n=0;
 for(let i=0;i<7;i++){
 const age=seconds-i*.395-.06;
 if(age<0||age>1.42)continue;
 const side=i%2?-1:1;
 const cx=side*radius*camera.aspect*(.48+.23*Math.sin(i*3.7));
 const cy=radius*(.19+.34*Math.sin(i*1.8));
 const fade=Math.max(0,1-age/1.42);
 for(let j=0;j<72;j++){
 const angle=TAU*j/24+.37*i;
 const r=radius*(1-Math.exp(-age*3.3))*(.46-.12*Math.floor(j/24)+.03*Math.sin(j*4));
 position.setXYZ(n,cx+r*Math.cos(angle),cy+r*Math.sin(angle)-1.28*age*age,-12+.55*Math.sin(j*8));
 const k=fade*(j%2?.9:1.4);
 if(i%3===1)color.setXYZ(n,k*.29,k,k);
 else if(i%3===2)color.setXYZ(n,k,k*.32,k*.74);
 else color.setXYZ(n,k,k*.82,k*.18);
 n++
 }
 }
 jubilee.geometry.setDrawRange(0,n);
 position.needsUpdate=color.needsUpdate=true
}
function heroCamera(t,p,dir,r,target){
 const shop=mode==='shop',intro=mode==='intro',win=mode==='celebrate'||mode==='finish';
 const seconds=mode==='finish'?3.5:intro||win?cinemaTime:0;
 if(camera.view?.enabled)camera.clearViewOffset();
 jubilee.visible=win;
 if(!(shop||intro||win))return;
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 if(intro&&seconds<2.5){
 // Track-specific aerial establishing shot, then cut to the starting grid.
 const d=[52,677,21][trackId]+(seconds-1.25)*15;
 camera.position.copy(point(d,6-3*seconds,[17,6,5][trackId]));
 target.copy(point(d+37,0,[11,3,3][trackId]));
 camera.fov=64-4*seconds;course.visible=false;
 for(const m of models)m.visible=false;
 for(const trail of trails)trail.visible=false;
 return
 }
 const progress=ease((seconds-2.5)/2.5);
 const az=shop?.61+.12*Math.sin(t*.53):win?.74-.37*ease(seconds/3.5):.72*(1-progress);
 const distance=shop?5.65:win?6.4:5.1;
 const into=camera.position.clone(),focus=target.clone();
 const rear=new V(-r.z,0,r.x);
 camera.position.copy(p).addScaledVector(rear,distance*Math.cos(az)).addScaledVector(r,distance*Math.sin(az));
 camera.position.y=p.y+(shop?1.88:win?1.62:1.79);
 target.copy(p).addScaledVector(rear,.42);target.y+=.58;
 camera.fov=shop?44:win?49:48;
 if(shop){
 // Move the optical centre, preserving the pilot's proportions on wide displays.
 camera.setViewOffset(W,H,-W*.235,0,W,H)
 }else if(intro){
 camera.position.lerp(into,progress);target.lerp(focus,progress);
 camera.fov=mix(camera.fov,55,progress)
 }else{
 course.visible=false;ghost.visible=false;
 for(let i=0;i<models.length;i++){
 if(i!==player.id)models[i].visible=false;
 trails[i].visible=false
 }
 victoryStars(seconds)
 }
 const light=shop?1:win?1-progress*.22:1-progress;
 lantern.intensity+=(trackId===2?9:13)*light;
 lantern.position.lerp(camera.position.clone().lerp(p,.46).add(new V(0,1.1,0)),light)
}
function drawScene(t,dt,preview){
 animateWorld(t);for(const {gear,rate} of gears)gear.rotation.z=t*rate;course.visible=!preview;
 course.children.forEach(o=>{if(o.userData.d!=null)o.visible=wrap((o.userData.d-player.d+8)/lengthM)*lengthM<161});
 for(const o of course.children)if(o.userData.solid&&o.visible&&wrap((o.userData.d-player.d+8)/lengthM)*lengthM<6)o.visible=false;
 gems.forEach((o,i)=>{
 const gap=wrap((jewels[i].d-player.d)/lengthM)*lengthM;
 o.visible=o.userData.halo.visible=gap<144&&(trackId||!laneAt(jewels[i].d)||!player.route||player.route==='main');
 o.rotation.y=t*2.6;
 const k=clamp(gap/2,0,1);
 o.scale.set(k,1.45*k,k);o.userData.halo.scale.setScalar(k)
 });
 swirls.forEach((o,i)=>{let z=vortex[i];o.visible=!!z;if(z){o.visible=z.d>=player.d-1;align(o,z.d,z.x,z.h,z.route);o.rotateZ(t*4)}});
 models.forEach((m,i)=>m.visible=trails[i].visible=false);
 for(const a of racers){
 if(a.time&&a!==player)continue;
 const m=models[a.id];m.visible=!a.i||a.d>=player.d-.5||Math.abs(a.x-player.x)>2.8;
 if(a.i&&Math.abs(a.d-player.d)<1.6&&Math.hypot(a.x-player.x,a.h-player.h)<1.1)m.visible=false;
 const {f,r}=frame(a.d,a.route);
 m.position.copy(point(a.d,a.x,a.h+.065*Math.sin(t*3+a.id),a.route));
 if(mode==='celebrate'||mode==='finish')m.lookAt(m.position.clone().sub(f));
 else{
 f.addScaledVector(r,a.vx*.021);f.y+=a.vy*.023;
 m.lookAt(m.position.clone().sub(f));m.rotateZ(-a.bank-a.roll);if(a.drift)m.rotateY(-a.bank*.56)
 }
 m.userData.animate(t,a.v/40,a);if(m.visible)ribbon(a,m,t,preview)
 }
 const a=player,{f,r}=frame(a.d,a.route),p=models[a.id].position;
 const eye=p.clone();if(!preview){eye.addScaledVector(r,-a.ox*.87);eye.y-=a.oy*.85}
 const dir=at(a.d+(preview?10:23),a.route).sub(at(a.d-3,a.route)).normalize();
 if(a.route&&a.route!=='main'){
 const lane=laneAt(wrap(a.d/lengthM)*lengthM);
 if(lane)dir.lerp(at(a.d+23).sub(at(a.d-3)).normalize(),clamp(1-(wrap(a.d/lengthM)*lengthM-lane[0])/16,0,1)).normalize()
 }
 ghost.visible=false;
 if(!preview&&solo&&ghostData?.length){
 const i=Math.floor(elapsed*10),q=ghostData[i],b=ghostData[i+1];
 if(q&&b){
 const data=q.map((v,j)=>mix(v,b[j],elapsed*10-i));
 const [d,x,h,bank]=data;
 align(ghost,d,x,h,data[4]>.5?'upper':data[4]<-.5?'lower':null);ghost.rotateZ(-bank);
 ghost.userData.animate(t,.8);ghost.visible=d>a.d-2&&Math.abs(d-a.d)<125&&Math.hypot(d-a.d,x-a.x,h-a.h)>1.35
 }
 }
 camera.fov=preview?Math.max(43,61-12*camera.aspect):mix(camera.fov,55+a.v*.23+(a.boost||a.turbo?6:0),Math.min(1,dt*4));
 const scenic=trackId!==0&&preview;
 camera.position.copy(eye).addScaledVector(dir,preview?-5.6:-8.65).addScaledVector(r,preview?(scenic?-2.5:3.2):.45-a.vx*.018);
 camera.position.y+=preview?1.22:2.55;
 const target=eye.clone().addScaledVector(dir,preview?3:9).addScaledVector(r,scenic?(-2.5+8.6*Math.tan(.42-Math.min(.41,camera.aspect*.229))):preview?-Math.min(7.6,4.1*camera.aspect):clamp(-a.x*.32,-2.7,2.7));
 target.y+=preview?.87:1.86-a.h*.22;
 lantern.intensity=trackId===2?23:0;lantern.position.copy(p).addScaledVector(dir,-3.25);lantern.position.y+=2.15;
 heroCamera(t,p,dir,r,target);
 camera.lookAt(target);if(!preview&&mode!=='celebrate'&&mode!=='finish')camera.rotateZ(-.065*a.bank-.095*Math.sin(a.roll));camera.updateProjectionMatrix();sky.position.copy(camera.position);
 enchant(t,preview);sparkle(t,preview);
 if(mode==='celebrate'||mode==='finish'){casting.visible=aura.visible=false;for(const trail of cometTrails)trail.visible=false}
 renderer.render(scene,camera)
}
// A hand-drawn celestial dial. The same motif appears at casting scale and above the clock tower.
function astrolabe(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const b=canvas.getContext('2d');b.translate(512,512);
 b.strokeStyle='#fff5b4';b.lineWidth=5;b.shadowColor='#ffa526';b.shadowBlur=9;
 for(let r of [253,260,404,462,481]){
 b.beginPath();b.arc(0,0,r,0,TAU);b.stroke()
 }
 for(let i=0;i<48;i++){
 b.rotate(TAU/48);b.beginPath();b.moveTo(0,462);b.lineTo(0,i%4?439:406);b.stroke();
 if(i%4===0){
 b.beginPath();b.moveTo(-22,359);b.lineTo(0,391);b.lineTo(22,359);b.lineTo(0,326);b.closePath();b.stroke()
 }
 }
 b.beginPath();for(let i=0;i<9;i++)b.lineTo(399*Math.sin(i*TAU*3/8),399*Math.cos(i*TAU*3/8));b.stroke();
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 return tex
}
const sealMap=astrolabe();
function seal(size){
 const m=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:sealMap,transparent:true,side:T.DoubleSide,depthWrite:false,fog:false}));
 scene.add(m);return m
}
const heavens=seal(112),casting=seal(5),vortexSeals=Array.from({length:12},()=>seal(6.3));
// Follow the roll path with small fragments, leaving the central line unobstructed.
const cometTrails=[-1,1].map(side=>{
 const trail=trails[0].clone();trail.geometry=trail.geometry.clone();trail.material=trail.material.clone();
 trail.material.vertexColors=false;trail.material.opacity=.88;trail.material.color.set(side<0?0xffbc67:0xffedaa);scene.add(trail);return trail
});
function enchant(t,preview){
 const a=player,m=models[a.id];
 heavens.visible=!trackId&&!preview&&a.lap>=2;
 heavens.position.set(0,78,-37);heavens.rotation.set(-.58,0,t*.095);
 casting.visible=!preview&&(a.castTime>0||a.spin>0||a.resonance>0);
 if(casting.visible){
 casting.position.copy(m.position);casting.quaternion.copy(m.quaternion);
 casting.translateZ(a.castTime?-.65:1.46);casting.rotateZ(t*2);
 casting.material.color.set(a.castTime&&a.spell===0?0xe070ff:a.spin?0xa9ffff:0xffe59e);
 casting.material.opacity=a.castTime?.9:a.spin?.61:.44;
 casting.scale.setScalar(a.castTime?1.7-a.castTime:a.spin?.95:.68)
 }
 vortexSeals.forEach((o,i)=>{
 const v=swirls[i];o.visible=v.visible&&course.visible;
 if(o.visible){o.position.copy(v.position);o.quaternion.copy(v.quaternion);o.rotateZ(-t*5);o.material.color.set(0xe991ff)}
 });
 cometTrails.forEach((o,i)=>{
 o.visible=!!a.resonance&&!preview;
 if(!o.visible)return;
 const g=trails[a.id].geometry,src=g.attributes.position,dst=o.geometry.attributes.position;
 for(let j=0;j<=g.drawRange.count/6;j++){
 const u=i*Math.PI+j*.24-t*4,r=.37+.25*Math.sin(j*.4);
 for(let k=0;k<2;k++){
 const v=j*2+k;
 dst.setXYZ(v,src.getX(v)+r*Math.cos(u),mix(src.getY(j*2),src.getY(j*2+1),.38+k*.24)+r*Math.sin(u),src.getZ(v)+r*Math.cos(u))
 }
 }
 dst.needsUpdate=true;o.geometry.setDrawRange(0,g.drawRange.count)
 });
 for(const {fragment,d} of spiralStones){fragment.rotation.y=t*3;fragment.visible=wrap((d-a.d)/lengthM)*lengthM<65}
 whale.visible=!trackId;for(const m of airMail)m.visible=!trackId;
 if(!trackId){flightLife(t);course.userData.forks(t)}
 else course.userData.motion(t)
}
// Sky fauna, mail couriers and enchanted library books.
const whale=new T.Group(),flukes=new T.Group();scene.add(whale);whale.add(flukes);
function soft(parent,c,x,y,z,w,h,b,tilt=0){
 const m=obj(new T.IcosahedronGeometry(1,1),c,parent,true);m.position.set(x,y,z);m.scale.set(w,h,b);m.rotation.z=tilt;return m
}
soft(whale,0x7ba9d9,0,0,0,15,6,6);
soft(whale,0xfff6e1,1,-1.7,0,13.8,4.8,5.92);
soft(whale,0x719ad0,-13,1,0,9,3.1,3.7,-.26);
flukes.position.set(-20,3,0);
for(const side of [-1,1]){
 const fin=soft(whale,0x6693c9,-2,-3,side*7,3,.95,5,.25);fin.rotation.x=side*.48;
 soft(whale,0x272c56,8,-.26,side*5.05,.67,.72,.67);
 soft(whale,0xfffcda,8.26,.04,side*5.58,.17,.17,.17);
 const fluke=soft(flukes,0x6693c9,-1,.3,side*4,2.7,1,5);fluke.rotation.y=side*-.52;
 for(let i=0;i<4;i++)soft(whale,0xffde8b,1-i*2,1.1,side*(5.87-i*.12),.32,.33,.28)
}
const halo=obj(new T.TorusGeometry(4,.18,6,40),0xffe892,whale);halo.position.set(5,7,0);halo.rotation.x=1.42;
const airMail=Array.from({length:8},(_,i)=>{
 const g=new T.Group();scene.add(g);
 if(i<4){
 const stick=obj(new T.CylinderGeometry(.095,.095,3.9,6),0x67352e,g,true);
 stick.rotation.z=Math.PI/2;soft(g,0xe6aa52,-1.8,0,0,1.3,.46,.46);
 obj(new T.BoxGeometry(1.2,.87,.76),0xffedbf,g,true).position.y=.54;
 obj(new T.BoxGeometry(.2,.93,.82),0xc74854,g,true).position.y=.54
 }else{
 for(let side of [-1,1]){
 const cover=obj(new T.BoxGeometry(1.28,.13,1.66),0x8a4164,g,true);
 cover.position.x=.64*side;
 const paper=obj(new T.BoxGeometry(1.19,.22,1.56),0xffe8b8,cover,true);paper.position.y=.16
 }
 }
 return g
});
function flightLife(t){
 whale.position.set(109+Math.sin(t*.095)*36,73+Math.sin(.52*t)*3,8+Math.cos(t*.095)*17);
 whale.rotation.y=t*.095;whale.rotation.z=.065*Math.cos(.52*t);flukes.rotation.z=.27*Math.sin(t*1.3);
 airMail.forEach((g,i)=>{
 const a=t*.29+i*1.82;
 if(i<4){g.position.set(31*Math.sin(a),28+i*7+2*Math.sin(a*3),31*Math.cos(a));g.rotation.y=a}
 else{g.position.set(-50+7*Math.cos(a),22+(i-4)*2+Math.sin(a*4),283+14*Math.sin(a));g.rotation.y=-a;
 g.children.forEach((page,j)=>page.rotation.z=(j?1:-1)*(.35+.28*Math.cos(7*t+i)))}
 })
}
function buildChronosForks(root){
 const motions=[],sunlight=0xffca4a,jade=0x59ffe2;
 function fixture(d,route,x=0,h=0){
 const g=align(new T.Group(),d,x,h,route);
 g.userData.d=d;root.add(g);return g
 }
 function ring(g,r,w,col,z=0){
 const o=obj(new T.TorusGeometry(r,w,6,48),col,g);o.position.z=z;return o
 }
 for(const k of chronoForks){
 // The threshold is crossed at the plane of the three colored symbols.
 const sign=fixture(k.start,null);
 for(const [height,color,dir] of [[5.6,sunlight,1],[0,0xfff8d8,0],[-5.6,jade,-1]]){
 for(const side of [-1,1]){
 const post=obj(new T.BoxGeometry(.19,4.65,.18),color,sign);
 post.position.set(side*7.25,height,0);
 const arrow=obj(new T.OctahedronGeometry(.64),color,sign);arrow.position.set(side*4.6,height,0);
 if(dir){arrow.scale.set(.8,1.4,.65);for(const j of [-1,1]){
 const bar=obj(new T.BoxGeometry(1.65,.54,.35),color,sign);
 bar.position.set(side*4.6+j*.42,height+dir*.93,.01);bar.rotation.z=-dir*j*.72;
 const outline=obj(new T.BoxGeometry(1.87,.78,.12),dir>0?0x854020:0x064c59,sign);outline.position.copy(bar.position);outline.position.z=-.24;outline.rotation.z=bar.rotation.z
 }}
 }
 }
 for(const route of ['upper','lower']){
 const col=route==='upper'?sunlight:jade;
 for(const side of [-1,1]){
 const pts=[];
 for(let i=0;i<=46;i++){
 const t=i/46,d=mix(k.start,k.end,t);
 const p=point(d,side*6.5,-1.45,route);
 p.y+=(route==='upper'?4.8:-4.8)*Math.pow(1-t,6);pts.push(p)
 }
 const path=new T.CatmullRomCurve3(pts);
 const pipe=obj(new T.TubeGeometry(path,64,.135,4,false),col,root);
 pipe.material.transparent=true;pipe.material.depthWrite=false;
 motions.push((_,d)=>{pipe.visible=d>k.start-110&&d<k.end+5;
 pipe.material.opacity=player.route&&player.route!==route?0:player.route?.52:.86})
 }
 }
 const dial=fixture(k.hazard,'upper');
 ring(dial,6.7,.28,0x8c5927);ring(dial,6.72,.144,sunlight,.23);ring(dial,6.32,.055,0xfff4ae);
 const ticks=new T.InstancedMesh(new T.BoxGeometry(.2,.66,.26),new T.MeshBasicMaterial({color:0xffe09a}),24);
 const dummy=new T.Object3D();
 for(let j=0;j<24;j++){
 const a=TAU*j/24;dummy.position.set(6.04*Math.sin(a),6.04*Math.cos(a),0);dummy.rotation.z=-a;dummy.scale.y=j%2?.47:1;dummy.updateMatrix();ticks.setMatrixAt(j,dummy.matrix)
 }
 dial.add(ticks);
 const arm=new T.Group();dial.add(arm);
 obj(new T.BoxGeometry(12.35,.53,.3),0x812d49,arm);
 obj(new T.BoxGeometry(12.32,.2,.1),0xff9272,arm).position.z=.22;
 for(const j of [-1,1])obj(new T.OctahedronGeometry(.68),sunlight,arm).position.x=j*5.5;
 const pivot=obj(new T.IcosahedronGeometry(.86,1),sunlight,arm,true);
 pivot.position.z=.15;
 motions.push((_,d)=>{arm.rotation.z=handAngle(elapsed,k.id);
 if(d>k.hazard+1||player.route&&player.route!=='upper')dial.visible=false});
 for(const bell of k.bells){
 const g=fixture(bell.d,'lower',bell.x);
 const body=obj(new T.LatheGeometry([[.04,.89],[.46,.77],[.62,.48],[.72,-.32],[.99,-.65],[.99,-.76],[.08,-.68]].map(p=>new T.Vector2(...p)),12),0xffb639,g,true);
 body.material.side=T.DoubleSide;
 obj(new T.IcosahedronGeometry(.32,1),0xa74216,g).position.y=-.92;
 ring(g,.28,.105,0x713a1c).position.y=1;
 const rim=ring(g,.98,.09,0x9c4615);rim.rotation.x=Math.PI/2;rim.position.y=-.71;
 ring(g,1.62,.072,jade);
 motions.push((t,d)=>{g.rotation.z=.18*Math.sin(t*4+bell.d);if(d>bell.d||player.route&&player.route!=='lower')g.visible=false})
 }
 }
 root.userData.forks=t=>{const d=player.d<0?player.d:wrap(player.d/lengthM)*lengthM;for(const fn of motions)fn(t,d)}
}
