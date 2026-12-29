const voicesByPair=Object.create(null)
let sceneNo=0, sceneState='', speakerOnly=false
state.dialogues=state.dialogues||{}
const seen=j=>historySet()[j]||[]
const heading=j=>j===13?dealTitle:j===12?'Tự giới thiệu':titles[j]
function sceneURL(q){
 q+="&level="+band+"&role="+learnerRole
 history.replaceState(null,'',location.pathname+q)
 document.querySelectorAll('.langs a').forEach(a=>a.href=a.dataset.path+q)
}
function focusTab(n){
 document.querySelectorAll('nav button').forEach((el,j)=>el.classList.toggle('on',n===j+1))
}
function dialogueHome(filter=0){
 const orderList=[...new Set([...order(),...titles.map((_,j)=>j)])]
 const ids=employee?(filter?sections[filter-1]:orderList):orderList.filter(j=>!filter||life(j)===(filter===2))
 area.innerHTML='<div class=row><h1>Hội thoại</h1><small>IM'+band+' · Đã xong '+titles.reduce((s,_,j)=>s+seen(j).length,0)+' / 120</small></div>'+picker()+dealIntro()+'<article class=warm><div class=row><b>' + (employee?L('내 소개 · 린','Tự giới thiệu · Linh'):L('내 소개 · 조진욱','Tự giới thiệu · Jinuk Cho')) + '</b>'+btn('5 tình huống →','chooseTheme(12)','primary')+'</div>Từ lần đầu gặp mặt đến câu lạc bộ sách · 12 lượt mỗi bài</article><p>Chọn chủ đề và tình huống muốn luyện.</p><div class=filters>'+(employee?[L('전체','Tất cả'),...jobs]:['Tất cả','Công việc','Đời sống']).map((t,j)=>btn(t,'dialogueHome('+j+')',j===filter?'on':'')).join('')+'</div><div class=units>'+ids.map(j=>btn('<span class=num>'+String(j+1).padStart(2,'0')+'</span><span class="tag '+(life(j)?'life':'')+'">'+(employee?jobs[sections.findIndex(a=>a.includes(j))]:(life(j)?L('일상','Đời sống'):L('업무','Công việc')))+'</span><b>'+heading(j)+'</b><small>'+esc(themes[j][0]?.name||'Đang chuẩn bị')+' và 9 tình huống khác</small><em>'+(seen(j).length?seen(j).length+' / 10':'→')+'</em>','chooseTheme('+j+')','unit')).join('')+'</div>'
}
function openScreen(j,q){
 page(1,true);i=j;sceneURL(q);focusTab(1)
}
function chooseTheme(j){
 if(j===13)return dealHub()
 openScreen(j,j===13?'?deal=0':j===12?'?intro=0':'?topic='+(j+1))
 area.innerHTML='<div class=row>'+btn('← Chủ đề','page(1)')+'<small>Hoàn thành '+seen(j).length+' / '+themes[j].length+'</small></div><h1 class=sceneTitle>'+heading(j)+'</h1><div class=themeList>'+themes[j].map((t,k)=>btn('<span class=num>'+String(k+1).padStart(2,'0')+'</span><span><b>'+esc(t.name)+'</b><small>'+esc(t.role)+'</small></span><em>'+(seen(j).includes(k)?'✓':'→')+'</em>','scene('+j+','+k+')','themeItem')).join('')+'</div><div class=actions>'+(j>=12?'':btn('Luyện thi theo chủ đề Luyện thi OPIc →','lesson(i)'))+'</div>' 

}
function dialogReview(){
 const saved=[...titles.keys(),12,13].filter(j=>seen(j).length)
 area.innerHTML='<h1>IM'+band+' Ôn hội thoại</h1>'+picker()+''+(saved.length?saved.map(j=>'<article><b>'+heading(j)+'</b><div class=actions>'+seen(j).map(k=>btn(esc(themes[j][k].name),'scene('+j+','+k+')')).join('')+'</div></article>').join(''):'<p>Nhấn Hoàn thành ở cuối bài để lưu vào đây.</p>')+'<div id=prior></div>'
 const old=area.innerHTML;review();area.innerHTML=old+'<h2>Luyện thi OPIc</h2>'+area.innerHTML.replace('<h1>Ôn tập</h1>','')
}
const bridges=Object.create(null)
let band=[1,2,3].includes(+new URLSearchParams(location.search).get('level'))?+new URLSearchParams(location.search).get('level'):[1,2,3].includes(state.band)?state.band:1
let fullView=false,sceneAudio=[],pace=1
const goals=['','Nghe và nhắc lại hai lượt của bạn. Chú ý cụm từ được giải thích bên dưới.','Dựa vào gợi ý tiếng Việt để trả lời. Thử thêm một lý do hoặc chi tiết.','Ẩn lời thoại và trả lời sáu lượt. Cuối cùng, thay một điều kiện để tự kết thúc cuộc trò chuyện.']
const levels=['','Nhắc lại','Nói tiếp','Hội thoại']
function picker(inScene=false){
 return '<div class="levelSteps"><div class=levelbar aria-label="Chọn mức">'+[1,2,3].map(n=>'<button aria-pressed="'+(band===n)+'" onclick="setBand('+n+','+inScene+')"><b>IM'+n+'</b><span>'+levels[n]+'</span><small>'+n*4+' lượt</small></button>').join('')+'</div><p>'+goals[band]+'</p>'+(inScene?'':'<small>Tăng dần độ dài hội thoại. Đây là các mức luyện tập, không dùng để xác định kết quả OPIc chính thức.</small>')+'</div>'
}
function setBand(n,inside){
 band=state.band=n;save()
 if(inside)scene(i,sceneNo)
 else page($('nav .on')?.textContent==='Ôn tập'?3:1)
}
const wholeScene=()=>themes[i][sceneNo]
const currentTheme=()=>{
 const t=wholeScene()
 return fullView||band===3?t:{...t,turns:t.turns.slice(0,band*4)}
}
state.dialogueLevels??={}
for(const lev of [1,2]){
 const prior=state.practice?.[lev]
 if(prior&&!Array.isArray(prior)){state.dialogueLevels[lev]??=prior;delete state.practice[lev]}
}
const historySet=()=>band===3?state.dialogues:state.dialogueLevels[band]??(state.dialogueLevels[band]={})
function nextStep(){
 if(fullView&&band<3)return btn('Quay lại mức đang học','scene(i,sceneNo)')
 if(band<3)return btn('IM'+(band+1)+' · Thêm 4 lượt','setBand('+(band+1)+',true)','primary')
 return ''
}
const pairKey=()=>[lng,i,i===12?sceneNo:Math.floor(sceneNo/2)].join('-')
async function prepPair(){
 if(i===13)return prepDeal()
 const id=session,key=pairKey(),extra=[lng,i,Math.floor(sceneNo/5)].join('-')
 try{
  const jobs=[]
  if(!voicesByPair[key])jobs.push(fetchSound('pair-'+key+'.js?v=4'))
  if(i!==12&&!bridges[extra])jobs.push(fetchSound('extra-'+extra+'.js?v=5'))
  if(employee&&!teamAudio[lng+'-'+i])jobs.push(fetchSound('team-'+lng+'-'+i+'.js?v=6'))
  if(employee&&teamData[i][sceneNo].early!=null&&!leadAudio[lng+'-'+i])jobs.push(fetchSound('lead-'+lng+'-'+i+'.js?v=6'))
  await Promise.all(jobs)
  if(id!==session)return false
  const pack=voicesByPair[key]
  if(!pack||pack.length!==12)throw Error()
  if(i===12)sceneAudio=pack.slice()
  else{
   const off=sceneNo%2*6, x=sceneNo%5*6, insert=wholeScene().insert
   const core=pack.slice(off,off+6), add=bridges[extra].slice(x,x+6)
   sceneAudio=[...core.slice(0,insert),...add.slice(0,4),...core.slice(insert),...add.slice(4)]
  }
  if(employee)for(const idx of Object.keys(wholeScene().changes||teamData[i][sceneNo].changes))sceneAudio[idx]=teamAudio[lng+'-'+i][sceneNo+'-'+idx]||leadAudio[lng+'-'+i]?.[sceneNo+'-'+idx]
  if(sceneAudio.length!==12||!sceneAudio.every(Boolean))throw Error()
  currentTheme().turns.forEach((r,j)=>clips[r[lng]]=sceneAudio[j])
  ready=true
  if($('#soundMsg'))$('#soundMsg').textContent=''
  return true
 }catch{
  if(id===session&&$('#soundMsg'))$('#soundMsg').innerHTML='Không tải được âm thanh. '+btn('Thử lại','prepPair()')
  return false
 }
}
async function playScene(start=0,last=currentTheme().turns.length-1,speed=pace){
 if(rec?.state==='recording')return msg('Dừng ghi âm trước.')
 stopSound();const token=queueToken
 if(!ready&&!await prepPair())return
 if(token!==queueToken)return
 const pack=sceneAudio
 function advance(k){
  if(token!==queueToken||k>last)return
  const line=$('#turn'+k)
  if(speakerOnly&&k%2===0&&last!==start){
   line.classList.add('speaking');$('#roleTip').textContent='Đến lượt bạn. Hãy nói rồi nghe phản hồi.'
   const slot=line.querySelector('.continuation')
   slot.innerHTML=btn('Nghe phản hồi →','playScene('+(k+1)+')','primary')
   if(band===1){player.src=pack[k];player.playbackRate=speed;player.play().catch(()=>{})}
   if(line.getBoundingClientRect().bottom>innerHeight)line.scrollIntoView({block:'center'})
   return
  }
  line.classList.add('speaking')
  if(last!==start&&(line.getBoundingClientRect().bottom>innerHeight||line.getBoundingClientRect().top<0))line.scrollIntoView({block:'center'})
  player.src=pack[k];player.preservesPitch=true;player.playbackRate=speed
  player.onended=()=>{
   line.classList.remove('speaking')
   if(k<last)setTimeout(()=>advance(k+1),[0,950,600,360][band])
   else if(speakerOnly&&k===currentTheme().turns.length-1)$('#roleTip').textContent='Đã xong. Hãy so sánh với lời thoại mẫu.'
  }
  player.play().catch(e=>{if(token===queueToken&&e.name!=='AbortError')msg('Hãy nhấn phát lại.')})
 }
 advance(start)
}
function sceneStop(){
 stopSound()
 if($('#roleTip'))$('#roleTip').textContent=''
}
function reveal(j){
 const box=$('#turn'+j+' .copy');box.hidden=!box.hidden
 $('#peek'+j).textContent=box.hidden?'Xem lời của tôi':'Ẩn lại'
}
function maskTurns(){
 sceneStop();speakerOnly=!speakerOnly
 $('#mask').textContent=speakerOnly?'Hiện kịch bản':band===1?'Nhắc lại':band===2?'Gợi ý tiếng Việt':'Ẩn lời của tôi'
 $('#playScene').textContent=speakerOnly?'Bắt đầu đóng vai':'▶ Nghe tất cả'
 for(let j=0;j<currentTheme().turns.length;j+=2){
  $('#turn'+j+' .copy').hidden=speakerOnly;$('#turn'+j+' .cue').hidden=!speakerOnly||band===3
  $('#peek'+j).hidden=!speakerOnly;$('#peek'+j).textContent='Xem lời của tôi'
 }
 $('#explain').hidden=speakerOnly;if($('#negChallenge'))$('#negChallenge').hidden=speakerOnly
 $('#roleTip').textContent=speakerOnly?'Nhấn Bắt đầu đóng vai. Bài sẽ dừng ở mỗi lượt của bạn.':''
}
function turnBox(r,k){
 const who=k%2?currentTheme().role:L('나 · ','Tôi · ')+roleName
 return '<article class="bubble '+(k%2?'them':'mine')+'" id="turn'+k+'"><div class=row><b>'+String(k+1).padStart(2,'0')+'　'+esc(who)+'</b><button id="peek'+k+'" hidden onclick="reveal('+k+')">Xem lời của tôi</button></div>'+(k%2===0?'<div hidden class=cue>'+esc(band===1?r[lng]:r[2])+'</div>':'')+'<div class=copy><div lang="'+locale+'" class=native>'+esc(r[lng])+'</div>'+(!english&&state.pin?'<div class=py>'+esc(r[3])+'</div>':'')+'<p class=translation>'+esc(r[2])+'</p><div class=actions>'+btn('▶ Nghe','playScene('+k+','+k+')')+btn('Nghe chậm','playScene('+k+','+k+',.78)')+'</div></div><div class=continuation></div></article>'
}
function excerpt(term){
 const n=currentTheme().turns.findIndex(r=>r[lng].toLowerCase().includes(term.toLowerCase()))
 return n<0?'':btn('▶ '+(n+1)+' · nghe câu','playScene('+n+','+n+')','cite')
}
function notesFor(t){
 const h=t.focus,short=!fullView&&band<3
 const focus='<article class=insight><h2>Cụm từ chính</h2><b lang="'+locale+'">'+esc(h[lng])+'</b> '+excerpt(h[lng])+(!english&&state.pin?'<div class=py>'+esc(h[5])+'</div>':'')+'<p>'+esc(h[2])+'</p><p>'+esc(h[3+lng])+'</p></article>'
 const words=t.words.filter(w=>excerpt(w[lng])).slice(0,short?band*2:8)
 const grammar=t.grammar.filter(g=>excerpt(g[lng][0])).slice(0,short?band-1:3)
 return '<div id=explain>'+focus+(!short&&!employee?'<article class=insight><h2>Cách dùng</h2>'+esc(t.note)+'</article>':'')+(words.length?'<article><h2>Từ và cụm từ</h2><div class=words>'+words.map(w=>'<div><b lang="'+locale+'">'+esc(w[lng])+'</b>'+(!english&&state.pin?'<small>'+esc(w[3])+'</small>':'')+'<span>'+esc(w[2])+'</span>'+excerpt(w[lng])+'</div>').join('')+'</div></article>':'')+(grammar.length?'<article><h2>Ngữ pháp và sắc thái</h2>'+grammar.map(g=>'<div class=point><div class=row><b lang="'+locale+'">'+esc(g[lng][0])+'</b>'+excerpt(g[lng][0])+'</div><p>'+esc(g[lng][1])+'</p></div>').join('')+'</article>':'')+'</div>'
}
function scene(j,k,kind='read',all=false){
 fullView=all;pace=[1,.9,1,1][band]
 openScreen(j,(j===13?'?deal='+(k+1):j===12?'?intro='+(k+1):'?topic='+(j+1)+'&theme='+(k+1))+(kind==='ai'?'&ai=1':'')+(all?'&all=1':''))
 sceneNo=k;sceneState=kind;speakerOnly=false;ready=false
 const t=currentTheme();activeRows=t.turns.map(r=>[r[0],r[1],r[3],r[2]])
 area.innerHTML='<div class=row>'+btn('← '+(j===13?groupNames[dealGroup(k)]:heading(j)),j===13?'negList('+dealGroup(k)+')':'chooseTheme(i)')+'<select id=selector aria-label="Chọn tình huống" onchange="scene(i,+this.value)">'+dealOptions(j,k)+'</select></div><h1 class=sceneTitle>'+esc(t.name)+'</h1><p>'+roleName+'　↔　'+esc(t.role)+'</p><div id=soundMsg role=status>Đang tải âm thanh…</div>'
 if(j===13)area.innerHTML+='<small>'+dealNote+'</small>'
 area.innerHTML+=picker(true)+'<div class=levelSummary><b>'+t.turns.length+' / 12 lượt</b>'+(band===3?'':fullView?nextStep():btn('Xem đủ 12 lượt','scene(i,sceneNo,undefined,true)'))+'</div>'
 if(kind==='ai'){sceneAI(t);prepPair();return}
 area.innerHTML+=taskLine(t)+'<div class=consoleBar><button class=primary id=playScene onclick="playScene()">▶ Nghe tất cả</button>'+btn('Dừng','sceneStop()')+'<button id=mask onclick="maskTurns()">'+['','Nhắc lại','Gợi ý tiếng Việt','Ẩn lời của tôi'][band]+'</button><select aria-label="Tốc độ" onchange="pace=+this.value;player.playbackRate=pace">'+[.75,.9,1,1.1].map(v=>'<option '+(pace===v?'selected':'')+' value="'+v+'">'+v+'×</option>').join('')+'</select></div><small id=roleTip aria-live=polite></small><div class=dialogLines>'+t.turns.map(turnBox).join('')+'</div><div class=actions>'+nextStep()+'</div>'+decisionBox()+notesFor(t)+'<article><b>Thử nói theo cách của bạn</b><p>'+goals[band]+'</p>'+mic(-1)+'<div class=actions>'+btn('Luyện với AI','scene(i,sceneNo,"ai",fullView)'.replaceAll('"',"'"))+btn(seen(i).includes(k)?'Đã lưu để ôn ✓':'Hoàn thành ✓','doneScene(this)','primary')+'</div></article><div class=row>'+(j===13?dealNext():(k?btn('← Bài trước','scene(i,sceneNo-1)'):'<span></span>'))+(j===13?'':k<themes[j].length-1?btn('Bài sau →','scene(i,sceneNo+1)'):btn('Chủ đề →','page(1)'))+'</div>'
 prepPair()
}
function doneScene(b){historySet()[i]=[...new Set([...seen(i),sceneNo])];save();b.textContent='Đã lưu để ôn ✓'}
function sceneAI(t){
 historyAI=[]
 area.innerHTML+='<article class=warm><b>Hãy mở lời trước.</b><details><summary>Gợi ý mở đầu</summary>'+esc(t.turns[0][lng])+' '+btn('▶ Nghe','say(textAt(0))')+'</details></article><div id=log aria-live=polite></div><article><label><input type=checkbox id=ai> Dùng AI trên thiết bị</label><p>Lần đầu tải khoảng 550 MB và có thể cần tải lại. Nên dùng máy tính và Wi-Fi. Câu trả lời của AI có thể sai. Thiết bị cần có giọng đọc cho ngôn ngữ đang học.</p><small>Trình duyệt có thể gửi âm thanh đến dịch vụ nhận dạng bên ngoài. Khi tắt AI, bạn sẽ nghe lần lượt các câu trả lời mẫu.</small><form class=actions><input type=text maxlength=500 required placeholder="Nhập câu trả lời"><button type=button id=speak onclick="listen()">Nói qua mic</button><button class=primary>Gửi</button></form><p id=notice role=status></p>'+btn('Về hội thoại','scene(i,sceneNo,undefined,fullView)')+'</article>'
 $('form').onsubmit=e=>{e.preventDefault();respond()}
 $('#ai').onchange=async e=>{historyAI=[];if(e.target.checked)await prepare();else note('Đã về chế độ mẫu.')}
}
function startConversation(){
 const q=new URLSearchParams(location.search),j=+q.get('topic')-1,k=+q.get('theme')-1
 if(q.has('group')&&groupNames[Number(q.get('group'))-1])return negList(Number(q.get('group'))-1)
 if(q.has('lesson')&&i===7&&q.get('type')==='past'&&!q.has('exam'))return scene(13,44,'read',true)
 if(q.has('deal')){
  const n=Number(q.get('deal'))-1
  return themes[13][n]?scene(13,n,q.get('ai')==='1'?'ai':'read',q.get('all')==='1'):chooseTheme(13)
 }
 if(q.has('intro')){
  const n=Number(q.get('intro'))-1
  return themes[12][n]?scene(12,n,q.get('ai')==='1'?'ai':'read',q.get('all')==='1'):chooseTheme(12)
 }
 if(Number.isInteger(j)&&j<12&&themes[j]){if(Number.isInteger(k)&&themes[j][k])scene(j,k,q.get('ai')==='1'?'ai':'read',q.get('all')==='1');else chooseTheme(j)}
 else if(q.has('lesson'))lesson(i,[1,2,3].includes(+q.get('step'))?+q.get('step'):0,mode,(+q.get('line')||1)-1)
 else page(q.has('talk')?2:[3,4,5].includes(+q.get('tab'))?+q.get('tab'):1)
}
