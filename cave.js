// Astral Cave: a flooded observatory carved into an immense crystal geode.
function buildCave(scene,sample){
 const T=THREE,TAU=2*Math.PI,{sin,cos}=Math,route=Array.from({length:900},(_,i)=>sample(i/900));
 let seed=573,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function distance(x,z){
  let best=Infinity;
  for(const p of route){const d=(p.x-x)**2+(p.z-z)**2;if(d<best)best=d}
  return Math.sqrt(best)
 }
 const anim=[],lights=[],positions=[],colors=[],palette={};
 const surface=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 function flush(){
  if(!positions.length)return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const mesh=new T.Mesh(geo,surface);scene.add(mesh);
  positions.length=colors.length=0;
 }
 function poly(c,pts,f=1,top=1){
  let rgb=palette[c]||(palette[c]=new T.Color(c));
  for(let i=2;i<pts.length;i++)for(let j of [0,i-1,i]){
   positions.push(...pts[j]);let k=f*(j<2?1:top);
   colors.push(rgb.r*k,rgb.g*k,rgb.b*k)
  }
 }
 function rim(x,y,z,r,n=7,a=0){return Array.from({length:n},(_,i)=>[x+r*cos(a+TAU*i/n),y,z+r*sin(a+TAU*i/n)])}
 function wall(b,t,c,f=1,top=1){
  for(let i=0;i<b.length;i++){
   let j=(i+1)%b.length;
   poly(Array.isArray(c)?c[i%c.length]:c,[b[i],b[j],t[j],t[i]],f*(.75+.25*cos(i*1.37)),top)
  }
 }
 function pillar(x,y,z,r,h,c,n=8,r2=r){
  let b=rim(x,y,z,r,n),t=rim(x,y+h,z,r2,n);wall(b,t,c);poly(c,t)
 }
 const quartz=[
  [0x3588ff,0x52ffff,0xa1fcff,0x1ba1fe,0x3174e7,0x53e8fe],
  [0x9f60ff,0xd0a6ff,0xfbddff,0xb54aff,0x7d52f4,0xa88cff],
  [0xff62c6,0xff9edc,0xffe8f8,0xe846ad,0x9d43da,0xf570dc],
  [0x17a7cc,0x46f9dd,0xd4fff0,0x38cdb4,0x32addd,0x68ffed]
 ];
 function prism(x,y,z,r,h,dx,dz,index){
  const col=quartz[index],a=rand()*TAU;
  const b=rim(x,y,z,r,6,a),t=rim(x+dx*.74,y+h*.74,z+dz*.74,r*.81,6,a);
  wall(b,t,col,.1,8);
  for(let i=0;i<6;i++)poly(col[(i+1)%6],[t[i],t[(i+1)%6],[x+dx,y+h,z+dz]],.92,1.6);
  if(r>1.65)lights.push([x+dx*.81,y+h*.81,z+dz*.81,col[1]])
 }
 function cluster(x,y,z,r,h,index){
  prism(x,y,z,r,h,r*.31,r*.4,index);
  for(let i=0;i<4;i++){
   const a=i*1.57+.5,dx=cos(a)*r,dz=sin(a)*r;
   prism(x+dx,y,z+dz,r*(.29+.33*rand()),h*(.26+.4*rand()),dx*1.44,dz*1.44,i===1?(index+1)%4:index)
  }
 }
 function mushroom(x,y,z,r){
  const h=r*1.72;
  pillar(x,y,z,.23*r,h,0x83b5dd,6,.14*r);
  pillar(x,y+h,z,.92*r,.15*r,0xffe8c2,9,r);
  pillar(x,y+h+.15*r,z,r,.49*r,0xff6cb0,9,.48*r);
  pillar(x,y+h+.64*r,z,.48*r,.1*r,0xffb5da,9,.25*r);
  lights.push([x,y+h,z,0xff84c9])
 }
 const dark=[0x3d3968,0x25254c,0x1c2350,0x282552,0x374068,0x293061];
 const towers=[[49,131,33,9],[-8,-180,34,9],[-156,120,27,8],[-126,345,26,9]];
 // Each irregular column has its own bounding radius. Reserve room for the pilot and camera.
 for(let ox=-260;ox<220;ox+=100)for(let oz=-250;oz<465;oz+=100){
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   let x=ox+i*20+rand()*9,z=oz+j*20+rand()*9,d=distance(x,z);
   if(d>114||d<20||towers.some(([a,b])=>Math.hypot(x-a,z-b)<26))continue;
   const r=Math.min(d-15,11+rand()*9),y=d>59?73+rand()*37:d>40?20+rand()*45:5+rand()*26;
   const color=z>180?0:z>65?1:z>-50?3:2;
   const k=rand()<.76?color:(color+1)%4;
   let b=rim(x,-5,z,.99*r),m=rim(x,y*.58,z,r,7,.16),t=rim(x,y,z,r*.82);
   wall(b,m,dark,.52,1.5);wall(m,t,dark,.96,1.57);poly(0x494579,t);
   if(d<52){
    wall(rim(x,y-.55,z,r*.835),t,0x7374a3);
    if(rand()<.72)cluster(x,y-.8,z,.27*r,6+r*rand()*2.7,k);
    else for(let l=0;l<4;l++)mushroom(x+r*.39*cos(l*2),y,z+r*.39*sin(l*2),.7+rand()*2.2)
   }
   // Suspended inverted geodes.
   if(d<57&&rand()<.62){
    const cy=65+rand()*19;
    wall(rim(x,cy,z,r*.74),rim(x,104,z,r,7,.25),dark,1,.5);
    poly(0x2f2c62,rim(x,cy,z,r*.74));
    cluster(x,cy+.25,z,r*.28,-13-rand()*27,k)
   }
  }
  flush()
 }
 for(let i=0;i<route.length;i+=3){
  const p=route[i],q=route[(i+1)%900],a=Math.atan2(q.z-p.z,q.x-p.x)+Math.PI/2*(i%2?1:-1);
  const x=p.x+19*cos(a),z=p.z+19*sin(a);
  if(distance(x,z)<18.7)continue;
  const y=p.y-12-rand()*11;
  pillar(x,-5,z,4,y+5,0x393863,6,3.6);
  if(i%4)cluster(x,y,z,1.12,7+rand()*14,i%3?0:1);
  else mushroom(x,y,z,2.5);
  if(i%90===0)flush()
 }
 flush();
 // Brass orreries on the old astronomers' observation decks.
 function observatory(x,z,y,r){
  if(distance(x,z)<15+r*1.4)return;
  pillar(x,-6,z,r*.85,y+6,0x635482,12,r);
  for(let j=0;j<3;j++)pillar(x,y+j*.75,z,r*(1.24-.07*j),.72,j===1?0xfaba71:0x9a8fce,12);
  for(let i=0;i<10;i++){
   const u=x+cos(i*TAU/10)*r,v=z+sin(i*TAU/10)*r;
   pillar(u,y+2,v,.82,r*.72,0xaba6e3);
   pillar(u,y+2+r*.72,v,1.1,.61,0xffd069);
   prism(u,y+2.6+r*.72,v,.7,r*.3,0,0,1)
  }
  const globe=new T.Group();scene.add(globe);globe.position.set(x,y+r*2.3,z);
  for(let i=0;i<3;i++){
   const o=new T.Mesh(new T.TorusGeometry(r*(.78+i*.19),.24,6,56),new T.MeshBasicMaterial({color:i===1?0xffecad:0xe8a65e}));
   globe.add(o);o.rotation.x=i*1.01;o.rotation.y=i*.85
  }
  const moon=new T.Mesh(new T.IcosahedronGeometry(r*.45,1),new T.MeshLambertMaterial({color:0xffefb3,emissive:0xffa142,emissiveIntensity:.54,flatShading:true}));
  globe.add(moon);lights.push([x,y+r*2.3,z,0xffb054]);
  anim.push(t=>{globe.rotation.y=t*.42;globe.rotation.z=t*.16;moon.position.y=sin(t)*.8})
 }
 for(const p of towers)observatory(...p);
 flush();
 // Still lake with broken shafts of reflected crystal light.
 poly(0x105481,[[-290,0,-280],[290,0,-280],[290,0,480],[-290,0,480]]);
 for(const [x,y,z,c] of lights)if(y<38){
  for(let j=0;j<22;j++){
   let a=rand()*TAU,d=3+rand()*15,u=x+d*cos(a),v=z+d*sin(a);
   poly(c,[[u-1,.12,v],[u,.12,v+.27],[u+rand()*4,.12,v],[u,.12,v-.24]],.72-d*.034)
  }
 }
 flush();
 const halo=document.createElement('canvas');halo.width=halo.height=64;
 const ctx=halo.getContext('2d'),fade=ctx.createRadialGradient(32,32,0,32,32,32);
 fade.addColorStop(0,'#fff');fade.addColorStop(.25,'#ffffff80');fade.addColorStop(1,'#ffffff00');
 ctx.fillStyle=fade;ctx.fillRect(0,0,64,64);
 const tex=new T.CanvasTexture(halo);
 function dots(data,size,opacity){
  const g=new T.BufferGeometry(),xyz=[],rgb=[];
  for(let [x,y,z,c] of data){xyz.push(x,y,z);rgb.push(...new T.Color(c).toArray())}
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  const points=new T.Points(g,new T.PointsMaterial({size,map:tex,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true}));
  scene.add(points);return points
 }
 const glow=dots(lights,18,.55),stars=[];
 for(let i=0;i<9000;i++){
  const p=route[i%900];stars.push([p.x+rand()*70-35,rand()*96,p.z+rand()*70-35,i%3?0xaceaff:0xffd18a])
 }
 const dust=dots(stars,.52,.98);
 return t=>{dust.position.y=sin(t*.48)*3;dust.position.x=cos(t*.3)*2;glow.material.opacity=.48+.1*sin(t*1.7);for(const f of anim)f(t)}
}
