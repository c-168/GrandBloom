function buildWorld(scene, sample) {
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
  function shade(x,y,z,w,d){
    for(let i=0;i<2;i++)poly(i?0x668c39:0x85ae46,...ring(x,y+.03+i*.022,z,w*(1-i*.32),11,d/w));
  }
  function pine(x,y,z,h){
    shade(x,y,z,h*.24,h*.22);
    cone(wood,x,y,z,h*.07,h*.05,h*.45,5);
    for(let k=0;k<3;k++)cone([0x256557,0x418755,0x76a949][k],x,y+h*(.2+k*.22),z,h*(.27-.05*k),0,h*.46,7);
  }
  function tree(x,y,z,h){
    h=Math.min(h,9.2);
    if(rnd()<.52)return pine(x,y,z,h);
    shade(x,y,z,h*.26,h*.23);
    for(let i of [-1,1])box(wood,x+i*h*.1,y+h*.43,z,h*.06,h*.38,h*.06,-i*.6);
    cone(wood,x,y,z,h*.07,h*.03,h*.77,5);
    for(let i=-1;i<=1;i++)shape(rough,[0x679b38,0xa5c64b,0x528c37][i+1],x+i*h*.19,y+h*(.85-.21*Math.abs(i)+i*.053),z+i*h*.09,h*.27,h*.28,h*.26,i);
  }
  function windowPane(x,y,z,w,h){
    function pane(c,x,y,z,w,h){poly(c,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z])}
    pane(wood,x,y,z+.04,w+.26,h+.26,.14);
    pane(glass,x,y,z+.09,w,h,.08);
    pane(0xb28c65,x,y,z+.16,.09,h,.08);pane(0xb28c65,x,y+.13*h,z+.16,w,.1,.08);
    box(stone,x,y-h*.5,z+.18,w+.46,.22,.5);
  }
  function house(x,y,z,a){
    local(x,y,z,a,()=>{
      const h=rnd()<.35?5:8,w=6+rnd()*3,d=6+rnd()*3,r=[0xb85034,0xce6945,0x435980,0x448579][Math.floor(rnd()*4)];
      shade(0,0,0,w*.74,d*.74);
      box(stone,0,1.5,0,w,3,d);box(plaster,0,(h+3)/2,0,w,h-3,d);
      for(const k of [3,h])box(wood,0,k,0,w+.35,.34,d+.35);
      box(0xb7533e,w*.26,h+1.95,-2,.94,4,.94);box(stone,w*.26,h+4,-2,1.24,.32,1.24);
      for(let j=0;j<4;j++)local(0,0,0,j*tau/4,()=>{
        const W=j%2?d:w,Z=(j%2?w:d)/2;
        for(const i of [-1,1]){
          box(wood,i*(W/2-.12),(h+3)/2,Z,.35,h-3,.38);
          windowPane(i*W*.29,1.72,Z,.9,1.3);
          if(h>5)windowPane(i*W*.25,5.5,Z,1.36,2);
        }
        box(wood,0,(h+3)/2,Z,.3,h-3,.26);
        if(j%2)return;
        box(wood,0,1.35,Z,1.6,2.7,.26);
        poly(plaster,[-w/2,h,Z],[w/2,h,Z],[0,h+w*.39,Z]);
        box(wood,0,h+w*.18,Z,.32,w*.36,.28);
        for(const i of [-1,1]){
          box(wood,i*w*.125,h+.8,Z,.21,w*.3,.25,-i*.85);
          if(j===0)box(r,i*w*.27,h+w*.18,0,w*.72,.44,d+1.5,-i*.66);
          box(wood,i*w*.27,h+w*.18,Z+.75,w*.72,.46,.16,-i*.66);
        }
      });
    })
  }
  function island(x,y,z,r,water=false){
    local(x,y,z,0,()=>{
      const n=13,top=ring(0,0,0,r,n),lip=ring(0,-1,0,r,n),mid=ring(0,-r*.44,0,r*.8,n),bottom=ring(0,-r*1.22,0,r*.19,n);
      for(let i=0;i<n;i++){
        mid[i][1]+=rnd()*r*.29;bottom[i][1]+=rnd()*r*.35;bottom[i][0]+=r*.11;
        poly(i%3?0x9cc957:0xa9d061,[0,0,0],top[i],top[(i+1)%n]);
      }
      join([0x80ac43,0x92bb47],lip,top);join([0x896252,0xa57a5e,0x976953],mid,lip);
      join([0x795955,0x78615e,0x625662,0x65545a],bottom,mid);poly(0x645456,...bottom.reverse());
      if(water){
        cone(0x55d5e8,0,.04,r*.48,r*.24,r*.24,.04,9,2.25);
        for(let i=-3;i<=3;i++){
          let X=i*r*.052,Z=r*(.98-.012*Math.abs(i));
          const col=[0x45badb,0x88ecfc,0x6cdeed][Math.floor(rnd()*3)];
          poly(col,[X-r*.028,.2,Z-2],[X+r*.028,.2,Z-2],[X+r*.028,0,Z+1],[X-r*.028,0,Z+1]);
          poly(col,[X-r*.028,0,Z+1],[X+r*.028,0,Z+1],[X+r*.032,-85,Z+3],[X-r*.032,-85,Z+3]);
          blob(0xd9ffff,X,0,Z+.7,.95,.42,.78);
        }
      }
    })
  }
  function turret(x,y,z,s){
    if(y<20)shade(x,y,z,s*1.5,s*1.5);
    for(const k of [0,.3,2.5,2.82])cone(k===2.82?wood:ivory,x,y+s*k,z,1.1*s,s*1.08,.14*s);
    for(let i=0;i<8;i++)local(x,y,z,(i+.5)*tau/8,()=>{
      const face=s*.928;
      for(let k of [0,1]){
        let w=s*(k?.175:.24),b=s*(k?1.13:1.06),h=s*(k?1.98:2),f=face+k*.03;
        poly(k?glass:ivory,[-w,b,f],[w,b,f],[w,h,f],[0,h+w,f],[-w,h,f]);
      }
      box(wood,0,s*1.55,face+.06,.035*s,.97*s,.06);
      box(ivory,0,s,face,.59*s,.1*s,s*.22);
      box(stone,0,s*2.71,face,.2*s,.21*s,s*.21);
    });
    cone(stone,x,y,z,s,s,s*3,8);cone(slate,x,y+s*3,z,s*1.28,s*.75,s*.8);
    cone(slate,x,y+s*3.8,z,s*.75,0,s*3.4);blob(gold,x,y+s*7.2,z,.23,.23,.23);
  }
  island(0,5,0,32,true);
  box(stone,0,34,0,18,58,18);
  for(const y of [7,19,37,51,53,67,68])box(y===51?wood:ivory,0,y,0,21,1,21);
  box(plaster,0,60,0,19,13,19);
  cone(slate,0,68,0,15,8,5,4);cone(slate,0,73,0,8,0,14,4);
  blob(gold,0,87,0,.67,.67,.67);
  for(let i=0;i<4;i++)local(0,0,0,i*tau/4,()=>{
    turret(8.6,65,8.6,1.68);turret(11,9,11,2.7);
    box(ivory,8.7,28,8.7,1.9,46,1.9);
    for(let j=-1;j<=1;j++)for(let y of [14,23,44])windowPane(j*5,y,9,2.1,4.2);
    for(let j=-4;j<=4;j++)box(stone,j*2,50,9.3,.94,1.9,1.5);
    for(let j of [-1,1])box(wood,j*8,60,9.5,.56,13,.42);
    function disk(c,r,z){
      poly(c,...Array.from({length:48},(_,k)=>[sin(k*tau/48)*r,60+cos(k*tau/48)*r,z]))
    }
    disk(wood,6.6,9.56);disk(gold,6.22,9.63);disk(ivory,5.8,9.7);
    disk(0xac6c37,4.34,9.72);disk(ivory,4.2,9.74);
    for(let k=0;k<60;k++){
      const a=tau*k/60;box(wood,5.05*sin(a),60+5.05*cos(a),9.79,k%5?.08:.33,k%5?.32:1.14,.13,-a);
    }
    for(let a of [1.1,-.56])box(slate,1.97*sin(a),60+1.97*cos(a),9.95,.52,4.9,.2,-a);
    blob(gold,0,60,10,.66,.66,.28);
    house(18,5,7,1.3);tree(24,5,-6,9);pine(17,5,-9,12);
  });
  flush();
  function gear(x,y,z,r,dir){
    const n=16;
    for(let i=0;i<n;i++){
      const a=i*tau/n;
      box(gold,r*sin(a),r*cos(a),0,r*.2,r*.35,1,-a);
      box(0xd18b35,r*.84*sin(a),r*.84*cos(a),0,r*.38,r*.19,1.2,-a);
      if(i%2===0)box(gold,r*.47*sin(a),r*.47*cos(a),0,r*.12,r*.8,.7,-a);
    }
    blob(gold,0,0,0,r*.32,r*.32,1.1);blob(wood,0,0,0,r*.15,r*.15,1.23);
    const m=flush();m.position.set(x,y,z);anim.push(t=>m.rotation.z=t*dir*.13);
  }
  gear(-3,31,11,6,1);gear(4,38.3,11,3.6,-1);gear(4,23.5,11,3.8,-1);
  function bridge(x,y,z,n,a=0){
    local(x,y,z,a,()=>{
      const tile=22;
      box(stone,0,-1,0,n*tile,2,6);
      for(let side of [-1,1]){
        box(ivory,0,-.18,side*2.8,n*tile,.42,.7);
        box(ivory,0,1.45,side*2.8,n*tile,.32,.5);
        for(let j=-n*5;j<=n*5;j++)box(stone,j*2.2,.68,side*2.8,.42,1.4,.44);
      }
      for(let i=0;i<=n;i++){
        let X=(i-n/2)*tile;
        box(stone,X,-24,0,4.5,48,6.2);box(ivory,X,-9,0,5.35,1.1,6.7);
        for(let s of [-1,1]){
          for(let k=0;k<9;k++){
            const xx=X+(k%2?1:-1)*1.1;
            box(k%3?0xbba38d:0xe3cfb7,xx,-11.5-k*2,s*3.12,1.65,.72,.06);
          }
          box(ivory,X,-10.4,s*3.12,3.45,1.2,.35);
          box(0xaf937c,X,-11.4,s*3.12,2.36,.8,.29);
          box(0xac3641,X,-4,s*3.22,2.5,8,.12);
          box(gold,X,-6,s*3.34,1,1,.08,.785);
        }
        if(i===n)break;
        for(let k=0;k<12;k++){
          let a=k*Math.PI/12,b=a+Math.PI/12;
          let xa=X+11-8.8*cos(a),xb=X+11-8.8*cos(b),ya=-10.8+8.85*sin(a),yb=-10.8+8.85*sin(b);
          for(let s of [-3,3])poly(stone,[xa,ya,s],[xb,yb,s],[xb,-1,s],[xa,-1,s]);
          poly(stone,[xa,ya,-3],[xb,yb,-3],[xb,yb,3],[xa,ya,3]);
        }
      }
    })
  }
  bridge(63,2,158,4);
  bridge(-80,-5,10,6);
  bridge(-58,1,216,5);
  bridge(-20,3,313,4,Math.PI/2);
  bridge(0,13,-80,6,Math.PI/2);
  flush(); const sites=[];
  function village(x,y,z,r,water=false){
    const dist=Math.min(...route.map(p=>Math.hypot(p.x-x,p.z-z)));
    r=Math.min(r,dist-14);
    if(r<5||sites.some(([u,v,w])=>Math.hypot(x-u,z-v)<r+w+4))return;
    sites.push([x,z,r]);island(x,y,z,r,water);
    for(let i=0;i<26;i++){
      const a=i*2.4,rad=r*(.78+.12*cos(i*5.9)),u=x+rad*sin(a),v=z+rad*cos(a);
      if(water&&cos(a)>.83)continue;
      if(i%6===0)shape(rough,0x789b31,u,y+.32,v,1.23,.85,1.06,i);
      else for(let k=-1;k<=1;k++){
        const p=u+k*.28;
        poly(k?0x74a431:0xc9de53,[p-.16,y,v],[p+.16,y,v],[p+k*.32,y+.75-.22*Math.abs(k),v+.19]);
      }
    }
    const count=r>=20?5:r>=14?3:r>=9?1:0;
    for(let i=0;i<count;i++){
      let a=i*tau/count+Math.PI;
      house(x+sin(a)*r*.58,y,z+cos(a)*r*.58,a+rnd()*.6);
    }
    for(let i=0;i<Math.ceil(r*.36);i++){
      let a=(i+.5)*tau/Math.ceil(r*.36);
      if(water&&cos(a)>.85)continue;
      tree(x+sin(a)*r*.82,y,z+cos(a)*r*.82,4+rnd()*r*.44);
    }
    if(r>11){
      local(x,y,z,0,()=>{
        for(let k=-4;k<=4;k++)box(wood,k*r*.15,.8,r*.68,.27,1.6,.28);
        for(let h of [.5,1.18])box(wood,0,h,r*.68,r*1.23,.19,.2);
      })
    }
    if(r>23)turret(x,y,z,3.75);
    for(let i=0;i<4;i++){
      let s=1+rnd()*3;
      shape(rough,0x8e7872,x+(rnd()-.5)*r*2,y-r*(.84+rnd()*.86),z+(rnd()-.5)*r*2,s,s*1.45,s);
    }
  }
  for(const args of [
    [39,11,184,21,true],[109,11,191,20],[16,6,133,32,true],[97,16,91,25],
    [35,8,247,19],[98,9,245,19],[104,25,-9,31,true],[82,29,-94,27],
    [-69,1,-4,20],[-163,4,-21,32],[-144,4,67,26,true],[-56,13,67,23],
    [-25,5,219,39,true],[-128,15,149,27],[-160,6,259,25],[-78,4,239,18],
    [-52,10,349,26],[6,19,-147,37,true],[-111,17,-125,30],
    [-15,3,271,17],[-26,15,96,15],[136,32,301,41],[-178,20,333,33],
    [-212,31,127,40],[170,21,134,27],[-188,20,-93,26]
  ]){village(...args);if(verts.length)flush();}
  // The cathedral faces the exit of the final turn.
  local(39,12,355,-2.24,()=>{
    island(0,0,0,37);
    box(stone,0,.45,0,44,1,49);
    box(plaster,0,14,0,23,27,40);
    for(const z of [-20,20])poly(plaster,[-11.5,27,z],[11.5,27,z],[0,39,z]);
    for(const s of [-1,1]){
      box(slate,6*s,33,0,18,1,43,-s*.795);
      for(let j=-2;j<=1;j++){
        let z=j*8+1;
        box(stone,14*s,9,z,1.5,18,1.8);
        box(ivory,14*s,16,z,2,1,2.4);
        cone(slate,14*s,18,z,1.6,0,5,4);
        box(stone,13*s,20,z,1.3,7,1.6,s*.54);
        local(s*11.6,15,z+3,s*Math.PI/2,()=>windowPane(0,0,0,3.3,13));
      }
      local(15*s,0,17,0,()=>{
        box(stone,0,17,0,9,34,9);
        for(const y of [2,14,25,33])box(ivory,0,y,0,10,1,10);
        for(let k=0;k<4;k++)local(0,0,0,k*tau/4,()=>{
          box(ivory,4.3,17,4.3,1,34,1);
          windowPane(0,29,4.5,3.1,5.4);
          windowPane(0,20,4.5,2.5,7);
          box(0xaf344f,0,9,4.67,3,9,.26);
          box(gold,0,8,4.85,1.5,1.5,.22,.785);
          cone(slate,4.3,34,4.3,1.24,0,6);
        });
        cone(slate,0,34,0,6.6,3.9,4);cone(slate,0,38,0,4,0,18);
        blob(gold,0,56,0,.7,.7,.7);
      });
    }
    for(let k=0;k<3;k++){
      let r=6-k*.83,z=20.1+k*.1;
      poly([stone,ivory,wood][k],[-r,1,z],[r,1,z],[r,9,z],[0,14-k,z],[-r,9,z]);
    }
    for(let k=0;k<5;k++)box(ivory,0,.87-.17*k,23+k,15,.45,2);
    for(let k=0;k<3;k++)poly([stone,gold,glass][k],...Array.from({length:36},(_,j)=>[(8-k*.68)*sin(tau*j/36),23+(8-k*.68)*cos(tau*j/36),20.12+k*.1]));
    for(let i=0;i<12;i++){
      let a=tau*i/12;
      box(ivory,3.4*sin(a),23+3.4*cos(a),20.46,.26,6.7,.21,-a);
      a+=tau/24;
      box(i%2?0x55cee7:0xb795de,4.2*sin(a),23+4.2*cos(a),20.44,1.41,3.48,.08,-a);
    }
    blob(gold,0,23,20.63,1.78,1.78,.5);
    for(let i=-2;i<=2;i++)pine(28*Math.sign(i||1),0,7*i,10);
  });
  flush();
  const pennants=[0xe04a59,0xffc34f,0x30bcce,0x8851af];
  function stand(x,y,z,a){
    local(x,y,z,a,()=>{
      box(wood,0,-2,0,26,4,7);
      for(let j=0;j<3;j++){
        box(stone,0,j*.85,-j*2,25.9-j*.08,1.7,2.6);
        for(let i=-8;i<=8;i++){
          let u=i*1.42+.18*sin(j*i),h=1.4+j*.85+.2*cos(i*3+j);
          cone(pennants[(i+j+8)%4],u,h-.57,-2*j,.5,.35,1.1,5);
          shape(rough,ivory,u,h+.8,-2*j,.43,.46,.43);
        }
      }
      for(let i=-1;i<=1;i++){
        box(wood,i*12,3,2, .27,9,.27);
        blob(gold,i*12,7.5,2,.32,.32,.32);
      }
      for(let i=-12;i<12;i++){
        let h=7-1.65*Math.abs(sin(i*Math.PI/12)),H=7-1.65*Math.abs(sin((i+1)*Math.PI/12));
        poly(pennants[(i+12)%4],[i,h,2],[i+1,H,2],[i+.5,h-1.56,2]);
      }
      for(let k=-2;k<=2;k++)box(stone,k*6,-11,0,1.25,16,3);
    });
  }
  stand(-16,13,291,0);stand(-16,13,331,Math.PI);
  stand(87,16,260,-Math.PI/2);stand(47,16,253,Math.PI/2);flush();
  // Two aqueducts flank the rain corridor. Spillways face the flight line.
  for(const [x,y,z,a,n] of [[-142,33,-5,Math.PI/2,4],[-91,24,23,-Math.PI/2,3]]){
    bridge(x,y,z,n,a);
    local(x,y,z,a,()=>{
      box(0x50d3ec,0,.38,0,n*22,.22,5.6);
      for(let j=0;j<n;j++){
        const u=(j-(n-1)/2)*22;
        for(let k=-3;k<=3;k++){
          const p=u+k*1.05,c=[0x53ceec,0x9ae9fa,0x56c3df,0x79d6f3][(k+j+4)%4];
          poly(c,[p-.54,.5,1],[p+.54,.5,1],[p+.54,.25,4],[p-.54,.25,4]);
          poly(c,[p-.54,.25,4],[p+.54,.25,4],[p+.68,-78,6],[p-.68,-78,6]);
          shape(rough,0xebffff,p,.46,3.8,.88,.65,.88);
        }
      }
      for(const s of [-1,1])turret(s*n*11,0,0,2.44);
    });
    flush();
  }
  function rainbow(x,y,z,a){
    local(x,y,z,a,()=>{
      for(let i=0;i<7;i++)for(let j=0;j<40;j++){
        const p=(k,l)=>[(68+2.35*k)*cos(l*Math.PI/40),(68+2.35*k)*sin(l*Math.PI/40),0];
        poly([0x9062ce,0x658cee,0x5fe9ed,0x75dd80,0xffeb68,0xffa351,0xf45e62][i],p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1));
      }
    });
  }
  rainbow(150,0,-47,.42);
  rainbow(-102,-6,369,2.96);
  for(let i=0;i<85;i++){
    let x=rnd()*660-330,z=rnd()*790-290,y=i%2?86+rnd()*65:-56-rnd()*30,s=5+rnd()*14;
    for(let j=-2;j<=2;j++)blob(0xfffaff,x+s*j*.76,y+s*(2-Math.abs(j))*.17,z+rnd()*s*.6,s,s*(.61-.18*Math.abs(j)),s*.87);
  }
  flush();
  for(const [x,y,z,c] of [[32,51,123,0xe2674b],[119,58,45,0x499acd],[-96,68,66,0xffb745],[-35,45,162,0x58b795],[-170,49,203,0xff7354],[23,51,244,0x498ec6],[-63,73,-123,0xffbe51]]){
    const rings=[[-6,1.4],[-1,5],[2,5.6],[5,4.6],[7,2]];
    for(let k=0;k<4;k++){
      let [h,r]=rings[k],[H,R]=rings[k+1],b=ring(0,h,0,r,12),t=ring(0,H,0,R,12);
      for(let i=0;i<12;i++){let j=(i+1)%12;poly(i%2?c:ivory,b[i],b[j],t[j],t[i])}
    }
    cone(c,0,7,0,2,0,.2);
    box(wood,0,-9,0,2.55,1.88,2.55);
    for(let i of [-1,1])for(let j of [-1,1])box(wood,i,-7,j,.11,3,.11);
    let m=flush();m.position.set(x,y,z);anim.push(t=>{m.position.y=y+sin(.55*t+x)*1.25;m.rotation.y=.09*t});
  }
  for(const [x,y,z] of [[70,59,77],[-174,58,3],[-34,58,330]]){
    blob(ivory,0,0,0,15,5.8,5.8);box(wood,0,-8,0,10,2.6,3.5);
    for(let i of [-1,1]){
      box(0xad6237,-10,3*i,0,5,5,1.2,.45*i);
      for(let j of [-1,1])box(wood,i*4,-6,j,.2,5,.16,-.36*i);
      for(let k=-2;k<=2;k++)box(gold,k*1.75,-7.8,i*1.8,.9,.8,.18);
    }
    let m=flush();m.position.set(x,y,z);m.rotation.y=.33;anim.push(t=>{m.position.x=x+15*sin(.13*t+z);m.position.y=y+sin(.45*t)*1.35});
  }
  return time=>{for(const f of anim)f(time)};
}



