/* Pilots for Grand Bloom. Coordinates are in saddle space, nose towards -Z. */
function makeWitch(index=0) {
  const T=THREE, V=T.Vector3, group=new T.Group(), id=index%8;
  const color=[0x9f55e8,0xef557a,0x2fc68a,0xffa533,0x46bcff,0xef4953,0x45d6cd,0x555dd7][id];
  group.userData.color=color;
  const shade=(c,f)=>new T.Color(c).multiplyScalar(f);
  const dark=id?shade(color,.38):0x282647, hat=id?shade(color,.69):0x393459;
  const hair=[0x482339,0xffc76a,0xd35324,0x623442,0xe8dfdb,0x322441,0x673452,0xb07444][id];
  const gold=0xffb64a, light=0xffec9c, leather=0x743a28, boot=0x362238, ivory=0xffdfb0, skin=0xf7ad79;
  const cat=0x201c2e, red=0xf03145;
  const point=p=>new V(...p);
  let vertices=[],colors=[];
  function tri(a,b,c,paint,f=1) {
    const rgb=shade(paint,f);
    vertices.push(...a,...b,...c);
    for(let i=0;i<3;i++) colors.push(rgb.r,rgb.g,rgb.b);
  }
  function quad(a,b,c,d,paint,f) {
    tri(a,b,c,paint,f);tri(c,d,a,paint,f);
  }
  function flush() {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.84}));
    group.add(mesh);
    vertices=[];colors=[];
    return mesh;
  }
  // Faceted tapered elliptical sections, with optional curved brim.
  function lathe(paint,rings,n=12,wave=0) {
    const rows=rings.map(([x,y,z,r,d=r])=>Array.from({length:n},(_,i)=>{
      const a=i*Math.PI*2/n;
      return [x+r*Math.cos(a),y+wave*r*(Math.sin(3*a)+.45*Math.cos(2*a)),z+d*Math.sin(a)];
    }));
    for(let k=1;k<rows.length;k++) for(let i=0;i<n;i++) {
      const j=(i+1)%n,a=rows[k-1],b=rows[k];
      quad(a[i],b[i],b[j],a[j],paint,1+.045*Math.cos(i*11));
    }
    for(const row of [rows[0],rows[rows.length-1]]) for(let i=2;i<n;i++) tri(row[0],row[i-1],row[i],paint);
  }
  function ball(paint,x,y,z,w,h=w,d=w,n=9) {
    lathe(paint,[-1,-.72,-.24,.32,.78,1].map(t=>{
      const r=Math.sqrt(1-t*t);
      return [x,y+t*h,z,w*r,d*r];
    }),n);
  }
  function rod(paint,a,b,r,s=r,n=8) {
    const v=point(b).sub(point(a)).normalize(),u=v.clone().cross(Math.abs(v.y)>.96?new V(1,0,0):new V(0,1,0)).normalize(),w=v.clone().cross(u);
    function ring(p,r) {
      return Array.from({length:n},(_,i)=>{
        const t=i*2*Math.PI/n;
        return point(p).addScaledVector(u,r*Math.cos(t)).addScaledVector(w,r*Math.sin(t)).toArray();
      });
    }
    const A=ring(a,r),B=ring(b,s);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      quad(A[i],A[j],B[j],B[i],paint);
      tri(a,A[j],A[i],paint);tri(b,B[i],B[j],paint);
    }
  }
  function stroke(paint,pts,r) {
    for(let i=1;i<pts.length;i++) rod(paint,pts[i-1],pts[i],r);
  }
  // Ash shaft, gilt ferrules and bundled straw.
  const shaft=z=>[0,-.077*z,z];
  rod(0x97502c,shaft(-1.54),shaft(1.27),.048,.064,10);
  rod(leather,shaft(-1.34),shaft(-.8),.058);
  for (const z of [-1.53,-1.34,-.8,.47,.86]) rod(gold,shaft(z),shaft(z+.045),.069);
  ball(color,0,.126,-1.56,.048,.05,.056);
  rod(0xb76a26,shaft(.83),shaft(1.78),.083,.208,10);
  for(let i=0;i<21;i++){
    const a=i*2.4,c=Math.cos(a),s=Math.sin(a),r=.17+.054*Math.sin(i*7.4);
    const z=1.8+.088*Math.sin(i*2.2);
    rod([0xfeb94d,0xfbd578,0xe58a2a,0xffc568][i%4],[.075*c,-.07+.075*s,.83],[c*r*1.23,-.16+r*s,z],.027,.062,5);
  }
  for(const z of [.86,.915,1.06]) rod(z===.915?leather:gold,shaft(z),shaft(z+.055),.14+(z-.86)*.2);
  stroke(gold,[[.12,-.06,.91],[.21,-.2,.97],[.23,-.35,1.06]],.012);
  ball(light,.23,-.38,1.06,.06,.078,.059,5);
  rod(color,[.23,-.43,1.06],[.25,-.58,1.13],.019,.058);
  flush();
  function pivot(x,y,z,parent=group) {
    const m=flush();
    m.geometry.translate(-x,-y,-z);
    m.position.set(x,y,z).sub(parent.position);
    parent.add(m);
    return m;
  }
  // Rider in a cropped jacket, belted saddle and laced boots.
  ball(boot,0,.125,.015,.247,.18,.218);
  lathe(leather,[[0,.16,0,.21,.18],[0,.34,-.065,.166,.132],[0,.58,-.14,.266,.183],[0,.67,-.19,.203,.15]]);
  lathe(boot,[[0,.2,.004,.224,.19],[0,.29,-.027,.202,.171]]);
  ball(0xa45230,.216,.176,.106,.103,.108,.106);
  ball(gold,.25,.197,.197,.022);
  const torso=pivot(0,.14,0),legs=[],arms=[];
  for(const s of [-1,1]){
    const hip=[s*.142,.135,.045],knee=[s*.271,-.074,-.208],ankle=[s*.285,-.465,.153];
    rod(boot,hip,knee,.134,.099);
    ball(boot,...knee,.099);
    rod(0x51384a,knee,ankle,.088,.061);
    rod(ivory,[s*.277,-.206,-.092],[s*.282,-.28,-.024],.092,.087);
    rod(leather,[s*.28,-.274,-.034],ankle,.092,.077);
    rod(0xb06036,[s*.28,-.273,-.034],[s*.281,-.323,.01],.107,.099);
    rod(gold,[s*.282,-.33,.015],[s*.282,-.351,.038],.093);
    ball(boot,s*.286,-.48,.11,.088,.104,.135);
    ball(0x1b172b,s*.286,-.551,.115,.091,.056,.14);
    legs.push(pivot(...hip));
    const shoulder=[s*.21,.582,-.163],elbow=[s*.321,.307,-.309],hand=[s*.052,.073,-.79+s*.085];
    ball(0xa3522b,...shoulder,.104);
    rod(0xa3522b,shoulder,elbow,.106,.082);
    ball(leather,...elbow,.085);
    rod(leather,elbow,hand,.082,.057);
    const cuff=point(hand).lerp(point(elbow),.29).toArray();
    rod(boot,cuff,hand,.083,.067);
    rod(gold,cuff,point(cuff).lerp(point(hand),.17).toArray(),.086);
    ball(boot,...hand,.079,.083,.093);
    arms.push(pivot(...shoulder,torso));
  }
  // Bob, side locks and embroidered collar.
  ball(skin,0,.934,-.254,.276,.297,.257,12);
  ball(hair,0,.977,-.175,.31,.311,.298,12);
  for(let i=0;i<11;i++){
    const a=(i-5)*.36,x=.26*Math.sin(a),z=-.205+.245*Math.cos(a);
    lathe(shade(hair,.6+.44*(i%3)),[[x*1.13+.063,.635+.067*Math.cos(i*2.5),z+.143,.006],[x*1.04,.822,z+.073,.092,.084],[x,.977,z,.099]],6);
  }
  for(const s of [-1,1]){
    ball(boot,s*.108,.94,-.493,.028,.052,.015);
    ball(0xffffff,s*.11,.966,-.506,.009);
    ball(0xe68c78,s*.164,.874,-.448,.043,.017,.018);
  }
  ball(dark,0,.675,-.165,.286,.091,.214);
  ball(gold,0,.652,-.373,.055);
  lathe(hat,[[0,1.073,-.218,.37],[0,1.055,-.218,.655,.59],[0,1.096,-.218,.663,.6],[0,1.173,-.218,.318]],20,.055);
  lathe(shade(color,1.15),[[0,1.07,-.218,.664,.601],[0,1.087,-.218,.665,.602]],20,.055);
  lathe(hat,[[0,1.15,-.218,.353],[0,1.324,-.218,.267],[.042,1.508,-.203,.203],[.027,1.657,-.19,.148],[-.094,1.756,-.185,.114],[-.195,1.734,-.179,.077],[-.346,1.613,-.162,.004]],12);
  lathe(leather,[[0,1.178,-.218,.352],[0,1.286,-.217,.301]]);
  lathe(gold,[[0,1.18,-.218,.353],[0,1.196,-.218,.346]]);
  for(const s of [-1,1]) {
    const x=s*.198,z=.049;
    rod(gold,[x,1.195,z],[x*.9,1.287,z-.03],.023);
  }
  ball(gold,0,1.23,.103,.104,.092,.043,5);
  ball(color,0,1.23,.14,.059,.062,.024,5);
  ball(light,-.339,1.592,-.162,.035);
  const head=pivot(0,.66,-.17,torso);
  // Familiar looking over its shoulder.
  ball(cat,0,.071,1.398,.151,.127,.246);
  ball(cat,-.051,.235,1.259,.16,.143,.147);
  rod(red,[-.035,.133,1.235],[-.035,.18,1.237],.166);
  for(const s of [-1,1]){
    lathe(cat,[[s*.093-.051,.31,1.252,.087,.079],[s*.145-.051,.477,1.26,.003]],5);
    tri([s*.074-.051,.337,1.313],[s*.158-.051,.336,1.303],[s*.139-.051,.443,1.281],0xcc788a);
    rod(cat,[s*.094,.077,1.52],[s*.205,-.068,1.585],.054,.037);
    ball(cat,s*.206,-.066,1.584,.044);
    ball(cat,s*.143,.031,1.224,.052,.041,.093);
  }
  const familiar=pivot(0,.03,1.398);
  stroke(cat,[[0,.092,1.555],[-.212,.146,1.692],[-.393,.24,1.716],[-.484,.394,1.71],[-.474,.511,1.692],[-.381,.549,1.679],[-.319,.497,1.665]],.04);
  stroke(red,[[-.105,.165,1.21],[-.262,.215,1.35],[-.395,.169,1.39],[-.516,.18,1.462],[-.592,.235,1.5]],.037);
  const tail=pivot(0,.1,1.555,familiar);
  // Streaming cape. The hem flexes independently of the shoulders.
  function cape(u,v) {
    const width=.259+.198*v;
    return [width*u+.185*v*v,.638-.271*v+.071*u*v+.049*Math.cos(u*7.1)*v-.09*u*u,-.098+.989*v-.081*u*u*v];
  }
  const levels=[0,.2,.51,.78,.892,.915,.98,1];
  for(let i=0;i<16;i++) for(let k=1;k<levels.length;k++){
    const u=i/8-1,w=u+.125,v=levels[k-1],q=levels[k];
    quad(cape(u,v),cape(w,v),cape(w,q),cape(u,q),k===5?gold:k===7||i===0||i===15?dark:color,.96+.126*Math.sin(i*1.51));
  }
  const fabric=pivot(0,.64,-.13,torso),attr=fabric.geometry.attributes.position,original=attr.array.slice();
  // A swept fan of paired, faceted flight feathers grows out of each ferrule.
  const wings=[];
  for (const s of [-1,1]) {
    for(let k=0;k<9;k++){
      const u=k/8,base=[s*(.085+.29*u),.015,1.08+.28*u];
      const tip=[s*(2.08-1.35*u*u),.76-1.05*u,1.17+1.17*u];
      const p=point(base).lerp(point(tip),.60);
      const a=[p.x,p.y+.094,p.z-.125],b=[p.x,p.y-.097,p.z+.133];
      const ridge=[p.x,p.y+.068,p.z+.034];
      const begin=colors.length;
      quad(base,a,tip,ridge,0xfff8d6);
      quad(base,ridge,tip,b,k%2?0x87eafa:0xb8eeff);
      for(let i=begin;i<colors.length;i+=3)if(vertices[i]===tip[0]){
        colors[i]=1.85;colors[i+1]=1.7;colors[i+2]=3.2;
      }
      rod(0xffefa5,base,ridge,.017,.009,4);
      if(k%2===0)ball(0xffffce,tip[0],tip[1]+.048,tip[2]+.045,.032,.072,.032,4);
    }
    const wing=pivot(0,0,1.09);
    wing.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false});
    wings.push(wing);
  }
  let crouch=0,reach=0,finish=0,dive=0;
  group.userData.animate=(time,speed=0,a={})=>{
    const t=time*(5.4)+id;
    const bank=a.bank||0,win=a.time&&a.rank===1;
    const casting=a.castTime?Math.sin(Math.PI*Math.min(1,a.castTime/.75)):0;
    const approach=(value,target)=>value+(target-value)*.19;
    const slope=a.d!==undefined&&typeof frame==='function'?frame(a.d).f.y:0;
    dive=approach(dive,Math.min(1,Math.max(0,(-slope-.12)*6,-(a.vy||0)*.11)));
    crouch=approach(crouch,a.boost||a.turbo?1:a.drift?.64:0);
    reach=approach(reach,casting);
    finish=approach(finish,a.time?1:0);
    torso.rotation.x=-.36*crouch-.10*dive+.021*Math.sin(t)+(win?.24:-.26)*finish;
    torso.rotation.z=-.18*bank+(a.stun?.17*Math.sin(5*t):0);
    torso.rotation.y=-.21*bank-.37*reach;
    head.rotation.x=.26*crouch+.14*dive-.022*Math.sin(t)-(!win?.19:0)*finish;
    head.rotation.y=-.23*bank+.057*Math.sin(t*.39);
    head.rotation.z=.11*bank+.045*Math.cos(t*.77);
    familiar.rotation.z=.62*bank+.055*Math.sin(t);
    familiar.rotation.y=.14*Math.cos(.7*t);
    tail.rotation.y=.24*Math.cos(t);
    tail.rotation.z=.24*Math.sin(t*.8)-bank*.3;
    for(let j=0;j<2;j++){
      const s=j?1:-1;
      const out=Math.max(0,-s*bank);
      legs[j].rotation.z=s*(.085+.47*out);
      legs[j].rotation.x=-.32*crouch-.15*out+.06*Math.sin(t*.74+s);
      // Throw spells with the right hand, steady the hat with the left.
      const lift=j?Math.max(reach,win?finish:0):dive;
      arms[j].rotation.order='YXZ';
      arms[j].rotation.x=.26*crouch+(j?1.57:1.25)*lift;
      arms[j].rotation.y=-s*(j?1.38:1.07)*lift;
      arms[j].rotation.z=s*.29*lift;
      const wing=wings[j],res=a.resonance||0,life=Math.max(res,a.feather||0);
      wing.visible=life>0;
      if(wing.visible){
        wing.scale.setScalar(Math.min(1,life*3)*(res?1.1:.86));
        wing.rotation.z=s*(.17+.21*Math.sin(t*1.34));
        wing.material.color.set(res?0xffd897:0xbbfaff);
        wing.material.opacity=.82+.12*Math.sin(t*2);
      }
    }
    fabric.material.emissive.set(a.resonance?color:0);
    fabric.material.emissiveIntensity=.6+.31*Math.sin(t);
    for(let i=0;i<original.length;i+=3) {
      const x=original[i],v=Math.max(0,original[i+2]);
      attr.array[i]=x+v*(.066*Math.sin(t-v*3)-.24*bank);
      attr.array[i+1]=original[i+1]+v*(.128*speed-.18*crouch+.061*Math.sin(t*1.7+x*6-v*8));
    }
    attr.needsUpdate=true;
  };
  return group;
}

