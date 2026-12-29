const voicesByPair=Object.create(null)
let sceneNo=0, sceneState='', speakerOnly=false
state.dialogues=state.dialogues||{}
const seen=j=>historySet()[j]||[]
const heading=j=>j===13?dealTitle:j===12?'내 소개':titles[j]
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
 area.innerHTML='<div class=row><h1>실전 대화</h1><small>IM'+band+' 완료 '+titles.reduce((s,_,j)=>s+seen(j).length,0)+' / 120</small></div>'+picker()+dealIntro()+'<article class=warm><div class=row><b>' + (employee?L('내 소개 · 린','Tự giới thiệu · Linh'):L('내 소개 · 조진욱','Tự giới thiệu · Jinuk Cho')) + '</b>'+btn('자기소개 5개 테마 →','chooseTheme(12)','primary')+'</div>첫 만남부터 독서 모임까지 · 테마별 12개 대사</article><p>원하는 주제와 상황을 골라 보세요.</p><div class=filters>'+(employee?[L('전체','Tất cả'),...jobs]:['전체','업무','일상']).map((t,j)=>btn(t,'dialogueHome('+j+')',j===filter?'on':'')).join('')+'</div><div class=units>'+ids.map(j=>btn('<span class=num>'+String(j+1).padStart(2,'0')+'</span><span class="tag '+(life(j)?'life':'')+'">'+(employee?jobs[sections.findIndex(a=>a.includes(j))]:(life(j)?L('일상','Đời sống'):L('업무','Công việc')))+'</span><b>'+heading(j)+'</b><small>'+esc(themes[j][0]?.name||'수업 준비 중')+' 외 9개</small><em>'+(seen(j).length?seen(j).length+' / 10':'→')+'</em>','chooseTheme('+j+')','unit')).join('')+'</div>'
}
function openScreen(j,q){
 page(1,true);i=j;sceneURL(q);focusTab(1)
}
function chooseTheme(j){
 if(j===13)return dealHub()
 openScreen(j,j===13?'?deal=0':j===12?'?intro=0':'?topic='+(j+1))
 area.innerHTML='<div class=row>'+btn('← 주제 목록','page(1)')+'<small>연습 완료 '+seen(j).length+' / '+themes[j].length+'</small></div><h1 class=sceneTitle>'+heading(j)+'</h1><div class=themeList>'+themes[j].map((t,k)=>btn('<span class=num>'+String(k+1).padStart(2,'0')+'</span><span><b>'+esc(t.name)+'</b><small>'+esc(t.role)+'</small></span><em>'+(seen(j).includes(k)?'✓':'→')+'</em>','scene('+j+','+k+')','themeItem')).join('')+'</div><div class=actions>'+(j>=12?'':btn('이 주제의 OPIc 시험 대비 →','lesson(i)'))+'</div>' 

}
function dialogReview(){
 const saved=[...titles.keys(),12,13].filter(j=>seen(j).length)
 area.innerHTML='<h1>IM'+band+' 실전 대화 복습</h1>'+picker()+''+(saved.length?saved.map(j=>'<article><b>'+heading(j)+'</b><div class=actions>'+seen(j).map(k=>btn(esc(themes[j][k].name),'scene('+j+','+k+')')).join('')+'</div></article>').join(''):'<p>대화 하단에서 연습 완료를 누르면 이곳에 저장됩니다.</p>')+'<div id=prior></div>'
 const old=area.innerHTML;review();area.innerHTML=old+'<h2>OPIc 시험 대비</h2>'+area.innerHTML.replace('<h1>복습</h1>','')
}
const bridges=Object.create(null)
let band=[1,2,3].includes(+new URLSearchParams(location.search).get('level'))?+new URLSearchParams(location.search).get('level'):[1,2,3].includes(state.band)?state.band:1
let fullView=false,sceneAudio=[],pace=1
const goals=['','먼저 두 번만 말해 보세요. 아래 핵심 표현을 소리 내어 따라 해 보세요.','한국어 힌트를 보고 내 말을 완성하세요. 상대의 질문에 이유나 세부 사항도 덧붙여 보세요.','대본을 가리고 여섯 번 답하세요. 마지막에는 조건 하나를 바꿔 내 말로 마무리하세요.']
const levels=['','따라 말하기','이어 말하기','실전 대화']
function picker(inScene=false){
 return '<div class="levelSteps"><div class=levelbar aria-label="학습 단계">'+[1,2,3].map(n=>'<button aria-pressed="'+(band===n)+'" onclick="setBand('+n+','+inScene+')"><b>IM'+n+'</b><span>'+levels[n]+'</span><small>'+n*4+'개 대사</small></button>').join('')+'</div><p>'+goals[band]+'</p>'+(inScene?'':'<small>같은 대화를 조금씩 늘려 연습합니다. 단계는 학습용이며 실제 OPIc 등급을 판정하지 않습니다.</small>')+'</div>'
}
function setBand(n,inside){
 band=state.band=n;save()
 if(inside)scene(i,sceneNo)
 else page($('nav .on')?.textContent==='복습'?3:1)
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
 if(fullView&&band<3)return btn('단계 연습으로 돌아가기','scene(i,sceneNo)')
 if(band<3)return btn('IM'+(band+1)+' · 다음 4개 대사 이어 보기','setBand('+(band+1)+',true)','primary')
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
  if(id===session&&$('#soundMsg'))$('#soundMsg').innerHTML='음원을 받지 못했습니다. '+btn('다시 시도','prepPair()')
  return false
 }
}
async function playScene(start=0,last=currentTheme().turns.length-1,speed=pace){
 if(rec?.state==='recording')return msg('먼저 녹음을 종료하세요.')
 stopSound();const token=queueToken
 if(!ready&&!await prepPair())return
 if(token!==queueToken)return
 const pack=sceneAudio
 function advance(k){
  if(token!==queueToken||k>last)return
  const line=$('#turn'+k)
  if(speakerOnly&&k%2===0&&last!==start){
   line.classList.add('speaking');$('#roleTip').textContent='내 차례입니다. 직접 말한 뒤 상대 답변을 들으세요.'
   const slot=line.querySelector('.continuation')
   slot.innerHTML=btn('상대 답변 듣기 →','playScene('+(k+1)+')','primary')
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
   else if(speakerOnly&&k===currentTheme().turns.length-1)$('#roleTip').textContent='대화를 마쳤습니다. 모범 대사와 비교해 보세요.'
  }
  player.play().catch(e=>{if(token===queueToken&&e.name!=='AbortError')msg('재생 버튼을 다시 눌러 주세요.')})
 }
 advance(start)
}
function sceneStop(){
 stopSound()
 if($('#roleTip'))$('#roleTip').textContent=''
}
function reveal(j){
 const box=$('#turn'+j+' .copy');box.hidden=!box.hidden
 $('#peek'+j).textContent=box.hidden?'내 대사 보기':'다시 가리기'
}
function maskTurns(){
 sceneStop();speakerOnly=!speakerOnly
 $('#mask').textContent=speakerOnly?'대본 전체 보기':band===1?'따라 말하기':band===2?'한국어 힌트':'내 대사 가리기'
 $('#playScene').textContent=speakerOnly?'역할극 시작':'▶ 전체 듣기'
 for(let j=0;j<currentTheme().turns.length;j+=2){
  $('#turn'+j+' .copy').hidden=speakerOnly;$('#turn'+j+' .cue').hidden=!speakerOnly||band===3
  $('#peek'+j).hidden=!speakerOnly;$('#peek'+j).textContent='내 대사 보기'
 }
 $('#explain').hidden=speakerOnly;if($('#negChallenge'))$('#negChallenge').hidden=speakerOnly
 $('#roleTip').textContent=speakerOnly?'역할극 시작을 누르고 직접 말하세요. 내 차례마다 멈춥니다.':''
}
function turnBox(r,k){
 const who=k%2?currentTheme().role:L('나 · ','Tôi · ')+roleName
 return '<article class="bubble '+(k%2?'them':'mine')+'" id="turn'+k+'"><div class=row><b>'+String(k+1).padStart(2,'0')+'　'+esc(who)+'</b><button id="peek'+k+'" hidden onclick="reveal('+k+')">내 대사 보기</button></div>'+(k%2===0?'<div hidden class=cue>'+esc(band===1?r[lng]:r[2])+'</div>':'')+'<div class=copy><div lang="'+locale+'" class=native>'+esc(r[lng])+'</div>'+(!english&&state.pin?'<div class=py>'+esc(r[3])+'</div>':'')+'<p class=translation>'+esc(r[2])+'</p><div class=actions>'+btn('▶ 듣기','playScene('+k+','+k+')')+btn('천천히','playScene('+k+','+k+',.78)')+'</div></div><div class=continuation></div></article>'
}
function excerpt(term){
 const n=currentTheme().turns.findIndex(r=>r[lng].toLowerCase().includes(term.toLowerCase()))
 return n<0?'':btn('▶ '+(n+1)+'번 대사','playScene('+n+','+n+')','cite')
}
function notesFor(t){
 const h=t.focus,short=!fullView&&band<3
 const focus='<article class=insight><h2>한 표현부터</h2><b lang="'+locale+'">'+esc(h[lng])+'</b> '+excerpt(h[lng])+(!english&&state.pin?'<div class=py>'+esc(h[5])+'</div>':'')+'<p>'+esc(h[2])+'</p><p>'+esc(h[3+lng])+'</p></article>'
 const words=t.words.filter(w=>excerpt(w[lng])).slice(0,short?band*2:8)
 const grammar=t.grammar.filter(g=>excerpt(g[lng][0])).slice(0,short?band-1:3)
 return '<div id=explain>'+focus+(!short&&!employee?'<article class=insight><h2>이렇게 말하는 이유</h2>'+esc(t.note)+'</article>':'')+(words.length?'<article><h2>대화 속 단어와 표현</h2><div class=words>'+words.map(w=>'<div><b lang="'+locale+'">'+esc(w[lng])+'</b>'+(!english&&state.pin?'<small>'+esc(w[3])+'</small>':'')+'<span>'+esc(w[2])+'</span>'+excerpt(w[lng])+'</div>').join('')+'</div></article>':'')+(grammar.length?'<article><h2>문법과 말투</h2>'+grammar.map(g=>'<div class=point><div class=row><b lang="'+locale+'">'+esc(g[lng][0])+'</b>'+excerpt(g[lng][0])+'</div><p>'+esc(g[lng][1])+'</p></div>').join('')+'</article>':'')+'</div>'
}
function scene(j,k,kind='read',all=false){
 fullView=all;pace=[1,.9,1,1][band]
 openScreen(j,(j===13?'?deal='+(k+1):j===12?'?intro='+(k+1):'?topic='+(j+1)+'&theme='+(k+1))+(kind==='ai'?'&ai=1':'')+(all?'&all=1':''))
 sceneNo=k;sceneState=kind;speakerOnly=false;ready=false
 const t=currentTheme();activeRows=t.turns.map(r=>[r[0],r[1],r[3],r[2]])
 area.innerHTML='<div class=row>'+btn('← '+(j===13?groupNames[dealGroup(k)]:heading(j)),j===13?'negList('+dealGroup(k)+')':'chooseTheme(i)')+'<select id=selector aria-label="테마 선택" onchange="scene(i,+this.value)">'+dealOptions(j,k)+'</select></div><h1 class=sceneTitle>'+esc(t.name)+'</h1><p>'+roleName+'　↔　'+esc(t.role)+'</p><div id=soundMsg role=status>음원 준비 중…</div>'
 if(j===13)area.innerHTML+='<small>'+dealNote+'</small>'
 area.innerHTML+=picker(true)+'<div class=levelSummary><b>'+t.turns.length+' / 12개 대사</b>'+(band===3?'':fullView?nextStep():btn('전체 12개 보기','scene(i,sceneNo,undefined,true)'))+'</div>'
 if(kind==='ai'){sceneAI(t);prepPair();return}
 area.innerHTML+=taskLine(t)+'<div class=consoleBar><button class=primary id=playScene onclick="playScene()">▶ 전체 듣기</button>'+btn('정지','sceneStop()')+'<button id=mask onclick="maskTurns()">'+['','따라 말하기','한국어 힌트','내 대사 가리기'][band]+'</button><select aria-label="속도" onchange="pace=+this.value;player.playbackRate=pace">'+[.75,.9,1,1.1].map(v=>'<option '+(pace===v?'selected':'')+' value="'+v+'">'+v+'×</option>').join('')+'</select></div><small id=roleTip aria-live=polite></small><div class=dialogLines>'+t.turns.map(turnBox).join('')+'</div><div class=actions>'+nextStep()+'</div>'+decisionBox()+notesFor(t)+'<article><b>내 말로 다시 대화하기</b><p>'+goals[band]+'</p>'+mic(-1)+'<div class=actions>'+btn('AI와 같은 상황 연습','scene(i,sceneNo,"ai",fullView)'.replaceAll('"',"'"))+btn(seen(i).includes(k)?'복습에 저장됨 ✓':'연습 완료 ✓','doneScene(this)','primary')+'</div></article><div class=row>'+(j===13?dealNext():(k?btn('← 이전 테마','scene(i,sceneNo-1)'):'<span></span>'))+(j===13?'':k<themes[j].length-1?btn('다음 테마 →','scene(i,sceneNo+1)'):btn('주제 목록 →','page(1)'))+'</div>'
 prepPair()
}
function doneScene(b){historySet()[i]=[...new Set([...seen(i),sceneNo])];save();b.textContent='복습에 저장됨 ✓'}
function sceneAI(t){
 historyAI=[]
 area.innerHTML+='<article class=warm><b>직접 첫마디를 건네 보세요.</b><details><summary>첫마디 힌트</summary>'+esc(t.turns[0][lng])+' '+btn('▶ 듣기','say(textAt(0))')+'</details></article><div id=log aria-live=polite></div><article><label><input type=checkbox id=ai> 기기에서 AI 대화 사용</label><p>처음에 약 550MB를 내려받으며 다시 받을 수도 있습니다. PC와 Wi-Fi를 권장합니다. AI 답변은 틀릴 수 있습니다. 음성 출력에는 해당 언어의 기기 음성이 필요합니다.</p><small>음성 인식 시 브라우저가 외부 서비스로 음성을 전송할 수 있습니다. AI를 끄면 예시 상대방의 대사가 순서대로 재생됩니다.</small><form class=actions><input type=text maxlength=500 required placeholder="직접 입력"><button type=button id=speak onclick="listen()">마이크로 말하기</button><button class=primary>보내기</button></form><p id=notice role=status></p>'+btn('대화로 돌아가기','scene(i,sceneNo,undefined,fullView)')+'</article>'
 $('form').onsubmit=e=>{e.preventDefault();respond()}
 $('#ai').onchange=async e=>{historyAI=[];if(e.target.checked)await prepare();else note('예문 연습으로 돌아왔습니다.')}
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
