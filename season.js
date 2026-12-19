const VERSION='2.1.0', companions=['黒猫','白フクロウ','小竜','キツネ','星の精霊'];
let cinemaTime=0,book=0,cup=null,earned=[],podium=[],lastRank=0;
const prefs={music:60,sfx:80,film:true,regalia:true,trail:0,...read('preferences',{})};
const badges=[
 ['初めての空','どのレースでも完走','祝祭の装い'],
 ['空の挑戦者','対戦で初勝利','桜色の航跡'],
 ['時を越えて','時計の針を6回突破','琥珀の航跡'],
 ['流星のごとく','流星ダイブを6回成功','翡翠の航跡'],
 ['星を紡ぐ者','星の封印を12回突破','菫色の航跡'],
 ['魔力の支配者','共鳴を10回発動','氷晶の航跡'],
 ['三冠の魔女','大会で総合優勝','虹の航跡'],
 ['黄金の翼','全コースで金メダル','黄金の航跡'],
 ['王立大魔女','王立選抜の大会で総合優勝','王冠の航跡']
];
const unlocked=new Set(read('badges',[]));
function license(){return unlocked.size===badges.length?'伝説の魔女':unlocked.has(8)?'王立大魔女':unlocked.has(7)?'黄金の翼':unlocked.has(6)?'三冠の魔女':unlocked.has(1)?'空の挑戦者':unlocked.size?'空飛ぶ魔女':'見習い魔女'}
function dress(){
 player.regalia=unlocked.has(0)&&prefs.regalia;
 models.forEach((m,i)=>{
 const id=player.id===i&&unlocked.has(prefs.trail)?prefs.trail:0;
 const base=new THREE.Color(id?[0,0xff82b6,0xffae39,0x38ffc9,0xb478ff,0x85eaff,0,0xffde56,0xff8c24][id]:i?m.userData.color:0x59faff);
 const attr=trails[i].geometry.attributes.color;
 for(let j=0;j<attr.count;j+=2){
 if(id===6)base.setHSL(j/attr.count,.94,.59);
 attr.setXYZ(j,base.r,base.g,base.b);
 attr.setXYZ(j+1,1,id===8?.63:1,id===8?.11:1)
 }
 attr.needsUpdate=true
 })
}
function recordFinish(){
 const ranking=order();lastRank=ranking.indexOf(player)+1;
 let champion=false;
 if(cup){
 const points=[15,12,10,8,6,4,2,1];
 ranking.forEach((r,i)=>cup.points[r.id]+=points[i]);
 cup.table=ranking.map(r=>r.id).sort((a,b)=>cup.points[b]-cup.points[a]);
 champion=trackId===2&&cup.table[0]===player.id
 }
 podium=(cup?cup.table:ranking.map(r=>r.id)).slice(0,3);
 const allGold=tracks.every((t,i)=>Math.round(read(raceKey('besttrue',i),999)*100)<=t.goals[0]*100);
 const flags=[true,!solo&&lastRank===1,!trackId&&stats.hands===6,trackId===1&&stats.dives===6,trackId===2&&stats.high===12,stats.resCount>=10,champion,allGold,champion&&raceLevel===2];
 earned=[];
 flags.forEach((ok,i)=>{if(ok&&!unlocked.has(i)){unlocked.add(i);earned.push(badges[i][2])}});
 save('badges',[...unlocked]);
 player.festival=solo||lastRank<=3||champion;cinemaTime=0;
 page(prefs.film?'celebrate':'finish')
}
function filmEnd(){
 if(mode==='intro'){accum=0;page('count');notice('start')}
 else page('finish')
}
function filmUI(){
 const intro=mode==='intro';
 return '<div class="cinematic"><div class="eyebrow">'+(intro?(cup?'CHAMPIONSHIP　'+(trackId+1)+' / 3':solo?'TIME ATTACK':'GRAND PRIX'):newRecord?'NEW RECORD':'FINISH')+'</div><h2>'+(intro?track.name:solo?timeStr(player.time):lastRank+' 位　'+pilots[player.id])+'</h2><div>'+(intro?track.hint:earned.length?'解放　✦　'+earned.join('・'):license())+'</div></div><div class="skip">'+button('スキップ',padMode?'A':'Enter')+'</div>'
}
function standings(){
 if(solo)return '';
 const place=cup?cup.table.indexOf(player.id)+1:lastRank;
 return '<div class="rostrum">'+[1,0,2].map(i=>'<div><b>'+(i+1)+'</b> '+pilots[podium[i]]+(cup?'　'+cup.points[podium[i]]+' pt':'')+'</div>').join('')+'</div>'+(cup?'<center>第'+(trackId+1)+'戦　総合 '+place+' 位　'+cup.points[player.id]+' pt'+(trackId===2&&place===1?'　✦ 大会優勝':'')+(cup.points[podium[0]]===cup.points[podium[1]]?'　同点は今回の着順で決定':'')+'</center>':'')
}
function extraPanel(head,row){
 if(mode==='records')return head('LICENSE　'+unlocked.size+' / '+badges.length,license())+
 badges.map(([name,req,gift],i)=>row((unlocked.has(i)?'✦ ':'◇ ')+name+'　'+req,unlocked.has(i)?gift:'未解放')).join('')+
 '<p>回数は1レース内で達成。解放後は下のボタンで着替えられます。</p>'+
 button('祝祭の装い',!unlocked.has(0)?'完走で解放':prefs.regalia?'着用中':'通常')+
 button('航跡',prefs.trail?badges[prefs.trail][2]:'標準')+button('戻る');
 if(mode==='settings')return head('OPTIONS','サウンドと演出')+button('BGM','◀　'+prefs.music+'%　▶')+button('効果音','◀　'+prefs.sfx+'%　▶')+button('レース前後の演出',prefs.film?'ON':'OFF')+'<p>左右で調整。設定はこのブラウザに保存されます。</p>'+button('戻る');
 if(mode!=='help')return '';
 const k=(kb,pad)=>padMode?pad:kb;
 const chapters=[
 ['飛行の基本',row('左右旋回 ／ 上昇・降下',k('A D ／ W S','左スティック'))+row('ブースト ／ ドリフト',k('Space ／ Shift','RT ／ LT'))+row('ロール ／ 傾き調整',k('Q・E 短押し ／ 長押し','LB・RB 短押し ／ 長押し'))+row('復帰 ／ ポーズ',k('R ／ Esc','B ／ Menu'))+'<p>前進は自動。最初は結晶を追い、狭い門の手前で「今！」が見えたら回転キーを短く押して離しましょう。</p>'],
 ['魔法と共鳴',row(k('1','X')+'　ダウンウォッシュ','24 MP　後方に4秒の乱気流')+row(k('2','Y')+'　エアロベール','28 MP　3.5秒間、風や封印を防ぐ')+row(k('3','A')+'　フェザー','18 MP　5秒間、上昇を補助')+'<p>魔法の再使用は3秒後。降下や前走者の航跡で魔力を回復します。</p><p>結晶3個、曲技、深いドリフト解除などで右下の枠が点灯。次の技まで7秒以内で3枠そろえると6秒間加速し、ブーストとドリフトの消費が55%減ります。</p>'],
 ['旋回と飛行ライン','<p>カーブの内側を狙いながら '+k('Shift','LT')+' を約0.4秒以上押し、17°以上曲がって離すとミニターボ。約30°で共鳴の技になります。次のターボまで1.65秒。</p><p>直線では前走者の光を追って魔力を回収。1.5秒間続ければ技にもなります。乱気流が近づいたらロールで回避しましょう。</p>'],
 ['コース攻略','<p><strong>クロノス</strong>　分岐手前で高度を選択。上は回転針をロールで抜ける近道、中央は結晶、下は鐘を3個集めて魔力回復と加速。</p><p><strong>ゼファー</strong>　金の翼を抜けたら '+k('S','左スティック下')+' で急降下。次の水色の羽根を取ると流星ダイブ！</p><p><strong>アストラル</strong>　上層は中央を保ち、紫の星をロールかベールで突破。下層は左、右の三日月で魔力を補給。</p>'],
 ['競技とライセンス','<p>グランプリはCPU7人との単戦。タイムアタックは自己ベストのゴーストと走る単独戦です。</p><p>チャンピオンシップは3コースの合計点で競います。1位から順に15・12・10・8・6・4・2・1点。同点は直近のレースの着順で決まります。タイトルに戻ると大会は終了します。</p><p>飛行記録で実績と装飾を確認できます。使い魔は魔女ごとに固定で、装飾とともに性能差はありません。</p>'],
 ['クレジット',row('GRAND BLOOM','Ver. '+VERSION)+row('企画','c-168')+row('実装・3D造形・UI','OpenAI Codex')+row('3Dライブラリ','Three.js　MIT License')+'<p>© 2010–2023 three.js authors<br><a href="THREE-LICENSE.txt" target="_blank" rel="noopener">ライセンス全文を開く ↗</a></p><p>モデルと風景はゲーム内で生成しています。音楽の出典は次のページへ。</p>'],
 ['音楽と音響','<p>J. S. バッハ『ゴルトベルク変奏曲』BWV 988<br>ピアノ　キミコ・イシザカ<br>Open Goldberg Variations（2012）・CC0 1.0</p>'+row('タイトル ／ 結果','アリア ／ 第1変奏')+row('時計塔 ／ 峡谷 ／ 洞窟','第14 ／ 第5 ／ 第26変奏')+'<p>録音を再生できない場合は、モーツァルト K.265、ベートーヴェン 交響曲第9番、バッハ BWV 846 の主題・抜粋を合成音で演奏します。</p>']
 ];
 const [title,body]=chapters[book];
 return head('FLIGHT GUIDE　0'+(book+1)+' / 07',title)+'<div class="leaf">'+body+'</div><div class="pager">'+button('前へ','◀')+button('次へ','▶')+button(book>=5?'操作へ':'クレジット')+'</div>'+button('戻る',k('Esc','B'))
}
function optionMove(dir){
 if(mode==='help'){book=(book+dir+7)%7;renderMenu();return}
 if(mode==='settings'){
 if(selected<2){const key=selected?'sfx':'music';prefs[key]=(prefs[key]+110+10*dir)%110}
 else if(selected===2)prefs.film=!prefs.film
 }else if(mode==='records'){
 if(!selected&&unlocked.has(0))prefs.regalia=!prefs.regalia;
 if(selected===1){const list=[0,...unlocked].filter((v,i)=>v||!i);prefs.trail=list[(list.indexOf(prefs.trail)+dir+list.length)%list.length]}
 dress()
 }
 save('preferences',prefs);renderMenu()
}
let showLog=false;
function flightLog(head,row){
 const sum=k=>stats.laps.reduce((total,lap)=>total+lap[k],0);
 const pct=(val,sec)=>Math.round(val/sec*100)+'%';
 const number=k=>stats.routes.filter(r=>r===k).length;
 const route=trackId===0?'上 '+number('upper')+'　中央 '+number('main')+'　下 '+number('lower'):
 '上段 '+stats.high+'　下段 '+stats.low;
 return head('FLIGHT LOG　·　'+track.name,'飛行データ')+
 '<table class="log"><thead><tr><th>周回</th><th>タイム</th><th>共鳴率</th><th>ブースト率</th><th>魔力切れ</th></tr></thead><tbody>'+
 stats.laps.map((lap,i)=>'<tr><td>0'+(i+1)+'</td><td>'+timeStr((splits[i]-(splits[i-1]||0))/100)+'</td><td>'+pct(lap.res,lap.time)+'</td><td>'+pct(lap.boost,lap.time)+'</td><td>'+lap.low.toFixed(1)+' 秒</td></tr>').join('')+'</tbody></table>'+
 row('ブースト使用率',pct(sum('boost'),sum('time')))+row('魔力切れの合計',sum('low').toFixed(1)+' 秒')+
 row('ドリフト成功',sum('drifts')+' 回')+row(trackId?'ゲート成功':'分岐の通過',route)+
 row(['回転針突破 ／ 鐘','流星ダイブ','星の封印突破'][trackId],(trackId===0?stats.hands+' 回 ／ '+stats.bells:trackId===1?stats.dives:stats.high)+' 回')+
 row('魔法の使用',stats.casts.map((v,i)=>['乱気流','ベール','羽根'][i]+' '+v).join('　'))+
 '<p>ブースト率は各周でブーストを使用した時間の割合。魔力切れは残り魔力が3以下で、新たにブーストを始められない時間です。</p>'+button('結果に戻る',padMode?'B':'Esc')
}
