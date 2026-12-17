function buildCanyon(scene, sample) {
  const T=THREE, V=T.Vector3, tau=Math.PI*2, {sin,cos}=Math;
  let seed=911, rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const route=Array.from({length:600},(_,i)=>sample(i/600));
  const anim=[], material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true});
  let verts=[], colors=[], frame=new T.Matrix4();
  function local(x,y,z,a,fn){
    const prev=frame;frame=prev.clone().multiply(new T.Matrix4().makeRotationY(a).setPosition(x,y,z));fn();frame=prev;
  }
  function flush(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();const m=new T.Mesh(g,material);scene.add(m);verts=[];colors=[];return m;
  }
  const cache={},v=new V();
  function poly(c,...pts){
    const rgb=cache[c]||(cache[c]=new T.Color(c));
    for(let i=2;i<pts.length;i++)for(const p of [pts[0],pts[i-1],pts[i]]){
      v.fromArray(p).applyMatrix4(frame); verts.push(v.x,v.y,v.z);colors.push(rgb.r,rgb.g,rgb.b);
    }
  }
  const cube=new T.BoxGeometry().toNonIndexed(), rock=new T.DodecahedronGeometry(), rough=new T.IcosahedronGeometry();
  function shape(g,c,x,y,z,w,h,d,a=0){
    const p=g.attributes.position.array,cs=cos(a),sn=sin(a),rgb=cache[c]||(cache[c]=new T.Color(c));
    for(let i=0;i<p.length;i+=3){
      v.set(x+cs*p[i]*w-sn*p[i+1]*h,y+sn*p[i]*w+cs*p[i+1]*h,z+d*p[i+2]).applyMatrix4(frame);
      verts.push(v.x,v.y,v.z);colors.push(rgb.r,rgb.g,rgb.b);
    }
  }
  const box=(...args)=>shape(cube,...args), blob=(...args)=>shape(rock,...args);
  function ring(x,y,z,r,n,s=1){return Array.from({length:n},(_,i)=>[x+sin(tau*i/n)*r,y,z+cos(tau*i/n)*r*s])}
  function join(c,b,t){
    for(let i=0;i<b.length;i++){let j=(i+1)%b.length;
      const col=Array.isArray(c)?c[Math.floor(rnd()*c.length)]:c;
      poly(col,b[i],b[j],t[j]);poly(col,t[j],t[i],b[i]);
    }
  }
  function cone(c,x,y,z,r,R,h,n=8,s=1){
    const b=ring(x,y,z,r,n,s),t=ring(x,y+h,z,R,n,s);
    join(c,b,t);if(R)poly(c,...t);if(r)poly(c,...b.reverse());
  }
  const wood=0x6a4133,plaster=0xffedc7,stone=0xd4c2aa,ivory=0xffebb9,slate=0x37456a,glass=0x344660,gold=0xe8a342;

  const deep=0x873e40,red=0xbc5540,orange=0xd77743,sand=0xffb865,cream=0xffd089,blue=0x218994,coral=0xd8422b;
  const nearest=(x,z)=>Math.sqrt(route.reduce((l,p)=>Math.min(l,(x-p.x)**2+(z-p.z)**2),Infinity));
  function side(d,x){
    const p=at(d),dir=at(d+2).sub(at(d-2)).normalize();
    return [p.x-dir.z*x,p.y,p.z+dir.x*x,Math.atan2(-dir.x,-dir.z)];
  }
  // Alternating resistant capstone and weathered red beds.
  function mesa(x,z,h,r,base=-72){
    let phase=rnd(),radii=Array.from({length:10},()=>.86+.14*rnd());
    let last;
    for(const [y,w,col] of [[base,1.18,red],[h-26,1.09,deep],[h-17,1,red],[h-15.8,1.01,orange],[h-13,.92,deep],[h-7,.9,red],[h-6.1,.93,sand],[h-3.3,.88,orange],[h-2,.98,deep],[h-.5,1,orange],[h,.92,sand]]){
      const level=radii.map((q,i)=>[x+q*w*r*sin(phase+i*tau/10),y+(h-y>.1?rnd()*.55:0),z+q*w*r*cos(phase+i*tau/10)]);
      if(last)join(col,last,level);last=level
    }
    poly(cream,...last)
  }
  function cactus(x,y,z,h){
    const c=0x448360;
    cone(c,x,y,z,h*.11,h*.08,h,6);
    for(let k of [-1,1]){
      let m=y+h*(.48+.11*k);
      box(c,x+k*.13*h,m,z,.27*h,.13*h,.12*h);
      cone(c,x+k*.23*h,m,z,.08*h,.06*h,.25*h,6)
    }
    blob(coral,x,y+h,z,h*.1,h*.08,h*.1)
  }
  function palm(x,y,z,h){
    cone(wood,x,y,z,.31,.16,h,6);
    for(let i=0;i<8;i++)local(x,y+h,z,i*tau/8,()=>{
      const q=h*(.41+.24*rnd()),c=i%2?0x4f9954:0x86ae45;
      poly(c,[0,0,0],[-.63,.38,q*.55],[0,-.16,q],[.63,.38,q*.55])
    })
  }
  // A winding turquoise river, shore foam and ochre gravel.
  box(orange,0,-39,60,1300,1,1400);
  let prev;
  for(let i=0;i<=360;i++){
    const d=i*lengthM/360,w=9+2*sin(.032*d)+sin(.057*d);
    const level=[[-25,-12],[-20,-5],[-w-3,-6],[-w,-8],[-w+.52,-8],[w-.52,-8],[w,-8],[w+3,-6],[20,-5],[25,-12]].map(([k,h])=>{
      const [x,y,z]=side(d,k);return [x,h,z]
    });
    const palette=[red,sand,cream,0xadfbf8,0x1eb7be,0xadfbf8,cream,sand,red];
    if(prev)palette.forEach((c,j)=>poly(c,prev[j],prev[j+1],level[j+1],level[j]));
    if(i%2===0){const [x,y,z,a]=side(d,rnd()*13-6.5);local(x,-7.9,z,a,()=>box(0x81e2d5,0,0,0,.14,.015,rnd()*4+1))}
    if(i%4===0){const [x,y,z]=side(d,(i%8?1:-1)*15);palm(x,-6.4,z,5+rnd()*5)}
    prev=level
  }
  flush();
  // Cliff crests follow each bank, with lower gaps giving long horizon views.
  for(let s of [-1,1]){
    for(let i=0;i<86;i++){
      const d=i*lengthM/86,r=10+rnd()*9;
      let [x,y,z]=side(d,(16+r*1.18+rnd()*6)*s);
      if(nearest(x,z)<14+r*1.18)continue;
      const h=Math.max(-4,y-11+sin(d*.025+s)*17+sin(d*.008-s)*17+rnd()*13);
      mesa(x,z,h,r);
      if(i%6===2){
        const b=2+rnd()*3;
        cone(red,x,h,z,b,b*.56,6,7);
        blob(orange,x,h+6+b,z,b*1.4,b*1.22,b*1.3)
      }else{
        for(let k=0;k<3;k++){
          let xx=x+(rnd()-.5)*r,zz=z+(rnd()-.5)*r;
          if(k===1)cactus(xx,h,zz,2+4*rnd());
          else blob(orange,xx,h,zz,2.4,1.5,1.6)
        }
      }
      if(i%10===9)flush()
    }
    if(verts.length)flush()
  }
  for(let i=0;i<140;i++){
    let x=850*rnd()-420,z=960*rnd()-400,h=24+90*rnd(),r=14+48*rnd();
    if(nearest(x,z)>42+r*1.18)mesa(x,z,h,r);
    if(i%20===19&&verts.length)flush()
  }
  // Adobe trading posts. Sun shades, rooftop chimneys and turquoise domes.
  function town(d,s,mill){
    const [x,y,z,a]=side(d,s*43);
    if(nearest(x,z)<39)return;
    mesa(x,z,y-6,21);
    local(x,y-6,z,a-s*Math.PI/2,()=>{
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        if(i===0&&j===0)continue;
        const xx=i*7,zz=j*7,h=4+rnd()*5;
        box(j===1?ivory:plaster,xx,h/2,zz,6,h,5);
        box(orange,xx,h,zz,6.5,.55,5.5);
        for(let k of [-1,1]){
          box(glass,xx+k*1.65,h-1.65,zz+2.54,1.18,1.35,.13);
          box(wood,xx+k*1.65,h-.9,zz+2.71,1.6,.18,.51);
          box(wood,xx+2*k,h+.63,zz,.54,1.5,.6)
        }
        box(wood,xx,1.5,zz+2.55,1.7,3,.2);
        if(j===1)for(let n=-3;n<=3;n++)box(n%2?(i===0?blue:coral):ivory,xx+n*.77,3.2,zz+3.32,.77,.27,2.25);
        if(i===j){
          blob(blue,xx,h+.4,zz,2.5,2.7,2.5);cone(gold,xx,h+2.6,zz,.34,0,1.8)
        }
      }
      for(let k of [-1,1])palm(k*10,0,9,8);
      cone(plaster,0,0,0,4.5,2.8,18,10);
      cone(blue,0,18,0,3.7,0,6,10);
      cone(wood,0,12,0,3.94,3.94,.7,10);
      for(let k=0;k<9;k++)box(glass,3*sin(k*tau/9),15,3*cos(k*tau/9),.8,2,.8);
    });
    flush();
    if(!mill)return;
    const rot=a-s*Math.PI/2;
    for(let i=0;i<6;i++){
      const ang=i*tau/6;
      box(wood,-sin(ang)*5,cos(ang)*5,0,.31,10,.37,ang);
      box(i%2?cream:ivory,-sin(ang)*6.4,cos(ang)*6.4,0,1.94,6,.2,ang);
      box(coral,-sin(ang)*8.56,cos(ang)*8.56,0,2,.61,.26,ang)
    }
    blob(gold,0,0,0,1.45,1.45,1.45);
    let rotor=flush();rotor.position.set(x+4*sin(rot),y+11,z+4*cos(rot));rotor.rotation.y=rot;
    anim.push(t=>rotor.rotation.z=t*.78)
  }
  for(let [d,s] of [[48,-1],[94,1],[242,-1],[365,1],[650,1],[776,-1],[966,1],[1175,-1],[1286,1],[1450,-1],[1550,1]])town(d,s,true);
  // Natural rock windows high over the river.
  function windowRock(d){
    const [x,y,z,a]=side(d,0);
    local(x,y,z,a,()=>{
      for(let i=0;i<17;i++){
        const ang=(i+.5)*Math.PI/17;
        const xx=24*cos(ang),yy=24*sin(ang);
        box(i%4===0?orange:red,xx,yy,0,10+rnd()*2,5.6,11+rnd(),ang);
        box(sand,xx,yy+.76,0,10+rnd(),.63,12.1,ang)
      }
      for(let s of [-1,1]) {
        cone(red,s*24,-68,0,9,6,72,9);
        cone(orange,s*24,2,0,6.8,7.3,3,9)
      }
    });
    flush()
  }
  windowRock(125);windowRock(728);windowRock(1205);
  // Suspended rope bridges and brilliant signal pennants.
  for(let d of [77,390,622,1020,1421]){
    const [x,y,z,a]=side(d,0);
    local(x,y-22,z,a,()=>{
      for(let i=-31;i<=31;i++){
        let h=i*i*.006;
        box(i%3?wood:0xa3673f,i,h,0,.96,.27,3.8);
        for(let k of [-1,1]){
          box(wood,i,h+2,k*1.7,1.12,.13,.13,i*.012);
          if(i%3===0){
            box(wood,i,h+1,k*1.7,.16,2.7,.16);
            poly(i%2?coral:blue,[i,h-.18,k*1.72],[i+2.45,h,k*1.72],[i+1.15,h-2,k*1.72])
          }
        }
      }
    });flush()
  }
  for(let i=0;i<32;i++){
    let [x,y,z]=side(rnd()*lengthM,(i%2?1:-1)*(29+rnd()*31));
    if(nearest(x,z)<25)continue;
    y+=24+rnd()*22;
    let r=3+rnd()*5;
    cone(red,x,y-r*2,z,.2,r,r*1.6,7);cone(orange,x,y-r*.4,z,r,.86*r,.4*r,7);
    blob(sand,x,y,z,r*.86,1.4,r*.86);
    let m=flush();anim.push(t=>m.position.y=2*sin(t*.47+i))
  }
  for(let [d,s] of [[684,-1],[1300,1]]){
    let [x,y,z]=side(d,s*48);
    if(nearest(x,z)<34)[x,y,z]=side(d,-s*48);
    for(let i=0;i<4;i++){
      for(let j=0;j<96;j++){
        function p(k,delta){
          const f=k/96,r=1.6+15*f*f,b=k*.167+i*Math.PI*.5;
          return [r*cos(b)+9*sin(f*6),f*104+delta,r*sin(b)]
        }
        poly(i%2?0xf2ad67:0xffdaa3,p(j,0),p(j+1,0),p(j+1,1.8+j*.04),p(j,1.8+j*.04))
      }
    }
    for(let i=0;i<50;i++){
      const h=rnd(),r=4+15*h*h,a=rnd()*tau;
      shape(rough,red,9*sin(h*6)+r*cos(a),h*104,r*sin(a),.6,.95,1.1)
    }
    const dust=flush();dust.position.set(x,y-43,z);
    dust.material=material.clone();dust.material.transparent=true;dust.material.opacity=.61;dust.material.depthWrite=false;
    anim.push(t=>dust.rotation.y=-t*1.52)
  }
  for(let i=0;i<48;i++){
    const x=720*rnd()-360,y=111+44*rnd(),z=rnd()*820-350;
    for(let j=-2;j<=2;j++)blob(0xffe8ce,x+j*12,y,z,16,10-3*Math.abs(j),10)
  }
  flush();
  return t=>anim.forEach(fn=>fn(t))
}
