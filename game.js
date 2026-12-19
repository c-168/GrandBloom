const ui=document.getElementById('ui'),hud=document.getElementById('hud'),c=hud.getContext('2d');
let W,H,S,mode='title',selected=0,build=[0,0,0,0],solo=false,count=0,clock=0,previous=performance.now(),padMode=false,buttons=[],lastButtons=[],muted=false;
const keys={},lastTap={},input={x:0,y:0,edge:0,boost:false,drift:false};
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('grandbloom.sky2.'+key))??fallback}catch{return fallback}};
function save(key,value){try{localStorage.setItem('grandbloom.sky2.'+key,JSON.stringify(value))}catch{}}
let raceLevel=read('level',1);
const divisions=['見習い魔女','正規選手','王立選抜'];
function raceKey(key,id=trackId){return id?'sigil'+id+'.'+key:'clockwork.'+key}
function bestKey(id=trackId){return raceKey(solo?'besttrue':'cup'+raceLevel,id)}
build=read('build',build);
function resize(){
 W=innerWidth;H=innerHeight;camera.aspect=W/H;camera.updateProjectionMatrix();S=Math.min(W/1280,H/720);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.max(1,1600/W)));
 renderer.setSize(W,H,false);hud.width=W;hud.height=H
}
onresize=resize;resize();
function previewRace(){
 setupRace(build,false);racers=[player];
 player.d=[52,677,21][trackId];player.h=[15,2,3][trackId];player.v=24;player.bank=-.14;dress()
}
function timeStr(t){
 if(!t)return '—';
 const cs=Math.round(t*100);
 return Math.floor(cs/6000)+':'+String(Math.floor(cs/100)%60).padStart(2,'0')+'.'+String(cs%100).padStart(2,'0')
}
function medal(t){t=Math.round(t*100)/100;return ['金','銀','銅'][track.goals.findIndex(g=>t<=g)]||'完走'}
function challenge(t){t=Math.round(t*100)/100;const i=track.goals.filter(g=>g<t).length-1;return i<0?'金メダル獲得！':['金','銀','銅'][i]+'まで '+(t-track.goals[i]).toFixed(2)+' 秒'}
function crest(label){
 const paths={
 'チャンピオンシップ':'M4 22V3m0 1q4-3 8 0t9 0v11q-4 3-9 0t-8 0M9 3v11m7-9v11M4 9q4-3 8 0t9 0',
 '飛行記録':'M12 2a7 7 0 1 0 .01 0M7 14l-2 8 7-4 7 4-2-8M9 9l2 2 4-4',
 '設定':'M3 6h6m4 0h8M3 12h12m4 0h2M3 18h2m4 0h12M9 4h4v4H9zM15 10h4v4h-4zM5 16h4v4H5z',
 'グランプリ':'M6 3h12v4q0 7-6 8Q6 14 6 7zM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v5m-5 1h10',
 'タイムアタック':'M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 1h6m-3 0v4m0 3v6l4 2M18 7l3-3',
 '魔女とほうき':'M2 21l8-10 4 4zM12 13L22 2M5 3v6m-3-3h6m10 10v6m-3-3h6',
 '操作ガイド':'M12 7Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 3v14',
 };
 return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[label]||'M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z')+'"/></svg>'
}
function button(label,hint=''){return '<button>'+crest(label)+label+'<small>'+hint+'</small></button>'}
function renderMenu(){
 let html='';
 if(mode==='title'){
 html=`<div class="shade"></div><div class="menu"><div class="brand"><div class="orn eyebrow">✦　魔導航空競技　✦</div><h1><span>GRAND</span><br>BLOOM</h1><p>グラン・ブルーム</p></div>
 <nav>${button('グランプリ','8人 / 3周')}${button('タイムアタック',read(raceKey('besttrue'),0)?medal(read(raceKey('besttrue'),0))+'　'+timeStr(read(raceKey('besttrue'),0)):'単独 / 3周')}${button('チャンピオンシップ','全3戦')}${button('魔女とほうき','工房')}${button('飛行記録','実績・装飾')}${button('操作ガイド','攻略・クレジット')}${button('設定','音量・演出')}</nav></div>
 <div class="ver">Ver. ${VERSION}　✦　${license()}</div><div class="stage"><div class="eyebrow">${track.en.toUpperCase()}</div><h3>${track.name}</h3>${Math.round(lengthM).toLocaleString('en-US')} m　✦　${pilots[build[0]]}</div>
 <footer>${padMode?'↑ ↓ 選択　 A 決定　 B 戻る':'↑ ↓ 選択　 Enter 決定　 Esc 戻る'}</footer>`
 }
 if(['intro','celebrate'].includes(mode))html=filmUI();else if(mode!=='title'&&mode!=='race'&&mode!=='count')html='<div class="overlay"><section class="panel">'+panel()+'</section></div>';
 ui.innerHTML=html;ui.className=mode;
 buttons=[...ui.querySelectorAll('button')];buttons.forEach((b,i)=>{b.onpointerenter=()=>select(i);b.onclick=()=>{select(i);choose()}});select(selected)
}
function select(i){
 if(!buttons.length)return;
 selected=(i+buttons.length)%buttons.length;
 buttons.forEach((b,j)=>b.classList.toggle('sel',j===selected));
 if(mode==='courses')ui.querySelector('.info').textContent=selected===3?'タイトルに戻ります。':tracks[selected].hint+(solo?'　金 '+timeStr(tracks[selected].goals[0])+'　銀 '+timeStr(tracks[selected].goals[1])+'　銅 '+timeStr(tracks[selected].goals[2]):'');
 if(mode==='division')ui.querySelector('.info').textContent=['まずは景色を楽しみながら、空を飛ぶ練習を。','旋回と魔力の使いどころが勝敗を分けます。','最速のラインと飛行技術で頂点を目指そう。','タイトルに戻ります。'][selected];
 if(mode==='shop')ui.querySelector('.info').textContent=selected===4?'選択した装備で出場します。':desc[selected][build[selected]]
}

const parts=[['リリア','セレス','ノア','ヴェルナ','イリス'],['トネリコ','ヤナギ','オーク','ニワトコ'],['シラカバ','エニシダ','ヒイラギ','ラベンダー'],['風見の羽根','撥水の鈴','銀の羅針盤','黒曜石の重り']];
const desc=[['航跡に1.5秒入ると、離脱後も2秒間加速。','急降下でさらに加速。','曲技と乱気流回避で魔力回収量アップ。','ドリフトの燃費とミニターボの初速アップ。','魔法を使った後の魔力回復が早い。'],['バランスの良い標準モデル。','反応と魔力回復が速い。乱気流に弱い。','高速で安定するが、切り返しは遅い。','高出力で加速に優れるが、魔力消費も大きい。'],['傾きから素早く水平に戻る。','深い旋回とドリフトに向く。','雨と乱気流に強く、最高速も高い。','航跡から多くの魔力を回収。'],['曲技通過で追加の魔力を回収。','雨の減速と視界悪化を防ぐ。','広い範囲で航跡を使える。','バレルロールが高速化。回避判定を延長。']];
let newRecord=false,returnMode='title';
function panel(){
 const head=(a,b)=>'<div class="eyebrow">✦　'+a+'</div><h2>'+b+'</h2>';
 const row=(a,b)=>'<div class="row"><span>'+a+'</span><strong>'+b+'</strong></div>';
 if(mode==='courses')return head(solo?'TIME ATTACK':'GRAND PRIX','コースを選択')+'<div class="cards">'+tracks.map((v,i)=>`<button><img alt="" src="track${i}.svg"><span class="roman">0${i+1}　✦　${v.en.toUpperCase()}</span><b>${v.name}</b><span>${v.tag}</span><em>${Math.round(v.length).toLocaleString('en-US')} m　/　3周</em></button>`).join('')+'</div><p class="info"></p>'+button('戻る',padMode?'B':'Esc');
 if(mode==='division')return head(cup?'CHAMPIONSHIP　全3戦':track.en.toUpperCase(),'競技クラスを選択')+divisions.map((v,i)=>button(v,['初級','中級','上級'][i])).join('')+'<p class="info"></p>'+button('戻る',padMode?'B':'Esc');
 if(mode==='shop')return head('WORKSHOP',pilots[build[0]]+'　×　'+companions[build[0]])+parts.map((p,i)=>button(['魔女','柄','穂先','チャーム'][i],'◀　'+p[build[i]]+'　▶')).join('')+'<p class="info"></p>'+button('保存して戻る',padMode?'B':'Esc');
 if(['help','records','settings'].includes(mode))return extraPanel(head,row);
 if(mode==='pause')return head('PAUSE','一時停止')+button('レースに戻る')+button('操作ガイド')+button('やり直す')+button('設定','音量・演出')+button('タイトルに戻る',cup?'大会を終了':'');
 if(mode==='finish'&&showLog)return flightLog(head,row);
 if(mode==='finish')return head((newRecord?'NEW RECORD':'FINISH')+'　·　'+track.name,solo?'タイムアタック　'+medal(player.time):order().indexOf(player)+1+' 位　/　8 人')+
 standings()+'<div class="big">'+timeStr(player.time)+'</div>'+splits.map((t,i)=>row('LAP 0'+(i+1),timeStr((t-(splits[i-1]||0))/100))).join('')+row('自己ベスト',timeStr(read(bestKey(),player.time)))+
 row('曲技 '+stats.knife+' / 12　✦ 結晶 '+stats.gems+' 個','最高速 '+Math.round(stats.speed)+' km/h')+
 row('魔力共鳴 '+stats.resCount+' 回','共鳴維持率 '+Math.round(stats.resTime/player.time*100)+' %')+
 (earned.length?'<div class="prize">✦ 解放　'+earned.join('・')+'</div>':'')+
 '<p>'+(solo?challenge(player.time):'航跡チャージ '+stats.wake.toFixed(1)+' 秒　・　'+pilots[player.id])+'</p>'+button(cup?(trackId===2?'大会に再挑戦':'次のレースへ'):'もう一度飛ぶ')+'<div class="pager">'+button('飛行データ')+button('タイトルに戻る')+'</div>';
}
function page(name,i=0){
 mode=name;selected=i;lastTap.KeyQ=lastTap.KeyE=null;
 if(mode==='title'){cup=null;previewRace()}
 renderMenu()
}
function change(dir){
 if(['settings','help','records'].includes(mode)){optionMove(dir);return}
 if(mode==='courses'){select(selected+dir);return}
 if(mode!=='shop'||selected>=4)return;
 let n=parts[selected].length;build[selected]=(build[selected]+dir+n)%n;
 save('build',build);previewRace();renderMenu()
}
function start(retry=false){
 showLog=false;
 best=read(bestKey(),0);
 setupRace(build,solo,raceLevel);trace=[];ghostData=solo?read(raceKey('ghost'),null):null;count=3.15;accum=cinemaTime=0;dress();if(!retry&&prefs.film)page('intro');else{page('count');notice('start')}
}
function choose(){
 audioStart();
 if(mode==='title'){
 if(selected<2){solo=selected===1;page('courses',trackId)}
 else if(selected===2){solo=false;cup={points:Array(8).fill(0)};activateTrack(0);previewRace();page('division',raceLevel)}
 else if(selected===3)page('shop');
 else if(selected===4)page('records');
 else{ returnMode='title';book=0;page(selected===5?'help':'settings',selected===5?1:0) }
 }else if(mode==='courses'){
 if(selected===3){back();return}
 activateTrack(selected);save('track',trackId);previewRace();if(solo)start();else page('division',raceLevel)
 }else if(mode==='division'){if(selected===3)back();else{raceLevel=selected;save('level',selected);start()}}
 else if(mode==='shop'){if(selected===4)back();else change(1)}
 else if(mode==='help'){if(selected===3)back();else if(selected===2){book=book>=5?0:5;selected=1;renderMenu()}else optionMove(selected?1:-1)}
 else if(mode==='records'||mode==='settings'){if(selected===buttons.length-1)back();else optionMove(1)}
 else if(mode==='intro'||mode==='celebrate')filmEnd();
 else if(mode==='pause'){
 if(!selected)back();
 else if(selected===1){returnMode=mode;book=0;page('help',1)}
 else if(selected===2)start(true);
 else if(selected===3){returnMode='pause';page('settings')}
 else page('title')
 }else if(mode==='finish'){if(showLog||selected===1){showLog=!showLog;page('finish',showLog?0:1)}else if(selected)page('title');else if(cup){if(trackId===2)cup={points:Array(8).fill(0)};activateTrack((trackId+1)%3);start()}else start(true)}
}
function back(){
 if(mode==='race'||mode==='count'){paused=mode;page('pause')}
 else if(mode==='pause'){previous=performance.now();page(paused)}
 else if(mode==='intro'||mode==='celebrate')filmEnd();
 else if(mode==='help')page(returnMode,returnMode==='pause'?1:5);
 else if(mode==='records')page('title',4);
 else if(mode==='settings')page(returnMode,returnMode==='pause'?3:6);
 else if(mode==='division'&&cup)page('title',2);
 else if(mode==='division')page('courses',trackId);
 else if(mode==='courses')page('title',solo?1:0);
 else if(mode==='shop')page('title',3);
 else if(mode==='finish'&&showLog){showLog=false;page('finish',1)}
 else if(mode==='finish')page('title')
}
let paused='race';
function press(k){
 audioStart();
 if(k==='Escape'){back();return}
 if(mode==='race'){
 if(['KeyQ','KeyE'].includes(k)){
 lastTap[k]=performance.now();
 }
 const idx=['Digit1','Digit2','Digit3','KeyR'].indexOf(k);if(idx>=0)action(idx);
 return
 }
 if(k==='ArrowUp'||k==='KeyW')select(selected-1);
 if(k==='ArrowDown'||k==='KeyS')select(selected+1);
 if(k==='ArrowLeft'||k==='KeyA')change(-1);
 if(k==='ArrowRight'||k==='KeyD')change(1);
 if(k==='Enter'||k==='Space')choose()
}
function device(isPad){if(padMode!==isPad){padMode=isPad;renderMenu()}}
onkeydown=e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Space','Enter'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 device(false);keys[e.code]=true;press(e.code)
};
function releaseRoll(k){
 if(mode==='race'&&lastTap[k]!=null&&performance.now()-lastTap[k]<220)action(k==='KeyQ'?-1:-2);
 lastTap[k]=null
}
onkeyup=e=>{keys[e.code]=false;if(e.code==='KeyQ'||e.code==='KeyE')releaseRoll(e.code)};
onblur=()=>{lastTap.KeyQ=lastTap.KeyE=null;for(let k in keys)keys[k]=false;if(mode==='race'||mode==='count')back()};
function controls(){
 let pad;try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected&&p.axes.length>=2&&p.buttons.length>=10)}catch{}
 const axis=v=>Math.sign(v)*Math.max(0,(Math.abs(v)-.16)/.84);
 const x=pad?axis(pad.axes[0]||0):0,y=pad?axis(pad.axes[1]||0):0;
 const b=pad?pad.buttons.map(q=>q.pressed||q.value>.28):[];
 if(pad){
 b[12]||=y<-.6;b[13]||=y>.6;b[14]||=x<-.6;b[15]||=x>.6;
 if(b.some(Boolean)||Math.abs(x)+Math.abs(y)>.2)device(true);
 const map=[mode==='race'?'Digit3':'Enter',mode==='race'?'KeyR':'Escape','Digit1','Digit2','KeyQ','KeyE',null,null,null,'Escape',null,null,'ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
 map.forEach((k,i)=>{if(k&&b[i]&&!lastButtons[i])press(k);if((i===4||i===5)&&lastButtons[i]&&!b[i])releaseRoll(k)})
 }else if(padMode){device(false);if(mode==='race'||mode==='count')back()}
 lastButtons=b;
 const held=(a,k)=>Number(!!(keys[a]||keys[k]));
 input.x=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')||x;
 input.y=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')||-y;
 const hold=k=>lastTap[k]==null?0:clamp((performance.now()-lastTap[k]-110)/450,0,1);
 input.edge=hold('KeyE')-hold('KeyQ');
 input.boost=keys.Space||b[7];input.drift=keys.ShiftLeft||keys.ShiftRight||b[6]
}

