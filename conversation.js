const voicesByPair=Object.create(null)
let sceneNo=0, sceneState='', speakerOnly=false
state.dialogues=state.dialogues||{}
const seen=j=>state.dialogues[j]||[]
const heading=j=>j===12?'내 소개':titles[j]
function sceneURL(q){
 history.replaceState(null,'',location.pathname+q)
 document.querySelectorAll('.langs a').forEach(a=>a.href=a.dataset.path+q)
}
function focusTab(n){
 document.querySelectorAll('nav button').forEach((el,j)=>el.classList.toggle('on',n===j+1))
}
function dialogueHome(filter=0){
 const orderList=[...new Set([...order(),...titles.map((_,j)=>j)])]
 const ids=orderList.filter(j=>!filter||life(j)===(filter===2))
 area.innerHTML='<div class=row><h1>실전 대화</h1><small>완료 '+titles.reduce((s,_,j)=>s+seen(j).length,0)+' / 120</small></div><article class=warm><div class=row><b>내 소개 · 조진욱</b>'+btn('자기소개 5개 테마 →','chooseTheme(12)','primary')+'</div>첫 만남부터 독서 모임까지 · 테마별 12개 대사</article><p>같은 주제도 상황에 따라 다르게 말해 보세요.</p><div class=filters>'+['전체','업무','일상'].map((t,j)=>btn(t,'dialogueHome('+j+')',j===filter?'on':'')).join('')+'</div><div class=units>'+ids.map(j=>btn('<span class=num>'+String(j+1).padStart(2,'0')+'</span><span class="tag '+(life(j)?'life':'')+'">'+(life(j)?'일상':'업무')+'</span><b>'+heading(j)+'</b><small>'+esc(themes[j][0]?.name||'수업 준비 중')+' 외 9개</small><em>'+(seen(j).length?seen(j).length+' / 10':'→')+'</em>','chooseTheme('+j+')','unit')).join('')+'</div>'
}
function openScreen(j,q){
 page(1,true);i=j;sceneURL(q);focusTab(1)
}
function chooseTheme(j){
 openScreen(j,j===12?'?intro=0':'?topic='+(j+1))
 area.innerHTML='<div class=row>'+btn('← 주제 목록','page(1)')+'<small>연습 완료 '+seen(j).length+' / '+themes[j].length+'</small></div><h1 class=sceneTitle>'+heading(j)+'</h1><div class=themeList>'+themes[j].map((t,k)=>btn('<span class=num>'+String(k+1).padStart(2,'0')+'</span><span><b>'+esc(t.name)+'</b><small>'+esc(t.role)+'</small></span><em>'+(seen(j).includes(k)?'✓':'→')+'</em>','scene('+j+','+k+')','themeItem')).join('')+'</div><div class=actions>'+(j===12?'':btn('이 주제의 OPIc 시험 대비 →','lesson(i)'))+'</div>'
}
function dialogReview(){
 const saved=[...titles.keys(),12].filter(j=>seen(j).length)
 area.innerHTML='<h1>실전 대화 복습</h1>'+(saved.length?saved.map(j=>'<article><b>'+heading(j)+'</b><div class=actions>'+seen(j).map(k=>btn(esc(themes[j][k].name),'scene('+j+','+k+')')).join('')+'</div></article>').join(''):'<p>대화 하단에서 연습 완료를 누르면 이곳에 저장됩니다.</p>')+'<div id=prior></div>'
 const old=area.innerHTML;review();area.innerHTML=old+'<h2>OPIc 시험 대비</h2>'+area.innerHTML.replace('<h1>복습</h1>','')
}
const currentTheme=()=>themes[i][sceneNo]
const pairKey=()=>[lng,i,i===12?sceneNo:Math.floor(sceneNo/2)].join('-')
async function prepPair(){
 const id=session,key=pairKey()
 try{
  if(!voicesByPair[key])await fetchSound('pair-'+key+'.js?v=4')
  if(id!==session)return false
  const pack=voicesByPair[key]
  if(!pack||pack.length!==12)throw Error()
  ready=true
  currentTheme().turns.forEach((r,j)=>clips[r[lng]]=pack[(i===12?0:sceneNo%2*6)+j])
  if($('#soundMsg'))$('#soundMsg').textContent=''
  return true
 }catch{
  if(id===session)$('#soundMsg').innerHTML='음원을 받지 못했습니다. '+btn('다시 시도','prepPair()')
  return false
 }
}
async function playScene(start=0,last=currentTheme().turns.length-1,speed=rate){
 if(rec?.state==='recording')return msg('먼저 녹음을 종료하세요.')
 stopSound();const token=queueToken
 if(!ready&&!await prepPair())return
 if(token!==queueToken)return
 let pack=voicesByPair[pairKey()]
 function advance(k){
  if(token!==queueToken||k>last)return
  const line=$('#turn'+k)
  if(speakerOnly&&k%2===0&&last!==start){
   line.classList.add('speaking');$('#roleTip').textContent='대표님 차례입니다. 직접 말한 뒤 상대 답변을 들으세요.'
   const slot=line.querySelector('.continuation')
   slot.innerHTML=btn('상대 답변 듣기 →','playScene('+(k+1)+')','primary')
   if(line.getBoundingClientRect().bottom>innerHeight)line.scrollIntoView({block:'center'})
   return
  }
  line.classList.add('speaking')
  if(last!==start&&(line.getBoundingClientRect().bottom>innerHeight||line.getBoundingClientRect().top<0))line.scrollIntoView({block:'center'})
  player.src=pack[(i===12?0:sceneNo%2*6)+k];player.preservesPitch=true;player.playbackRate=speed
  player.onended=()=>{
   line.classList.remove('speaking')
   if(k<last)setTimeout(()=>advance(k+1),360)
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
 $('#mask').textContent=speakerOnly?'대본 전체 보기':'내 대사 가리기'
 $('#playScene').textContent=speakerOnly?'역할극 시작':'▶ 전체 듣기'
 for(let j=0;j<currentTheme().turns.length;j+=2){
  $('#turn'+j+' .copy').hidden=speakerOnly
  $('#peek'+j).hidden=!speakerOnly;$('#peek'+j).textContent='내 대사 보기'
 }
 $('#explain').hidden=speakerOnly
 $('#roleTip').textContent=speakerOnly?'역할극 시작을 누르고 직접 말하세요. 대표님 차례마다 멈춥니다.':''
}
function turnBox(r,k){
 const who=k%2?currentTheme().role:'나 · 조 대표'
 return '<article class="bubble '+(k%2?'them':'mine')+'" id="turn'+k+'"><div class=row><b>'+String(k+1).padStart(2,'0')+'　'+esc(who)+'</b><button id="peek'+k+'" hidden onclick="reveal('+k+')">내 대사 보기</button></div><div class=copy><div lang="'+locale+'" class=native>'+esc(r[lng])+'</div>'+(!english&&state.pin?'<div class=py>'+esc(r[3])+'</div>':'')+'<p class=translation>'+esc(r[2])+'</p><div class=actions>'+btn('▶ 듣기','playScene('+k+','+k+')')+btn('천천히','playScene('+k+','+k+',.78)')+'</div></div><div class=continuation></div></article>'
}
function excerpt(term){
 const n=currentTheme().turns.findIndex(r=>r[lng].toLowerCase().includes(term.toLowerCase()))
 return n<0?'':btn('▶ '+(n+1)+'번 대사','playScene('+n+','+n+')','cite')
}
function notesFor(t){
 return '<div id=explain><article class=insight><h2>이렇게 말하는 이유</h2>'+esc(t.note)+'</article><article><h2>대화 속 단어와 표현</h2><div class=words>'+t.words.map(w=>'<div><b lang="'+locale+'">'+esc(w[lng])+'</b>'+(!english&&state.pin?'<small>'+esc(w[3])+'</small>':'')+'<span>'+esc(w[2])+'</span>'+excerpt(w[lng])+'</div>').join('')+'</div></article><article><h2>문법과 말투</h2>'+t.grammar.map(g=>'<div class=point><div class=row><b lang="'+locale+'">'+esc(g[lng][0])+'</b>'+excerpt(g[lng][0])+'</div><p>'+esc(g[lng][1])+'</p></div>').join('')+'</article></div>'
}
function scene(j,k,kind='read'){
 openScreen(j,(j===12?'?intro='+(k+1):'?topic='+(j+1)+'&theme='+(k+1))+(kind==='ai'?'&ai=1':''))
 sceneNo=k;sceneState=kind;speakerOnly=false;ready=false
 const t=currentTheme();activeRows=t.turns.map(r=>[r[0],r[1],r[3],r[2]])
 area.innerHTML='<div class=row>'+btn('← '+heading(j),'chooseTheme(i)')+'<select id=selector aria-label="테마 선택" onchange="scene(i,+this.value)">'+themes[j].map((v,a)=>'<option value="'+a+'" '+(k===a?'selected':'')+'>'+(a+1)+' · '+esc(v.name)+'</option>').join('')+'</select></div><h1 class=sceneTitle>'+esc(t.name)+'</h1><p>조진욱 대표　↔　'+esc(t.role)+'</p><div id=soundMsg role=status>음원 준비 중…</div>'
 if(kind==='ai'){sceneAI(t);prepPair();return}
 area.innerHTML+='<div class=consoleBar><button class=primary id=playScene onclick="playScene()">▶ 전체 듣기</button>'+btn('정지','sceneStop()')+'<button id=mask onclick="maskTurns()">내 대사 가리기</button><select aria-label="속도" onchange="rate=+this.value;player.playbackRate=rate">'+[.75,.9,1,1.1].map(v=>'<option '+(rate===v?'selected':'')+' value="'+v+'">'+v+'×</option>').join('')+'</select></div><small id=roleTip aria-live=polite></small><div class=dialogLines>'+t.turns.map(turnBox).join('')+'</div>'+notesFor(t)+'<article><b>내 말로 다시 대화하기</b><p>예문에서 시간이나 조건을 바꿔 말하고 녹음을 들어 보세요.</p>'+mic(-1)+'<div class=actions>'+btn('AI와 같은 상황 연습','scene(i,sceneNo,"ai")'.replaceAll('"',"'"))+btn(seen(i).includes(k)?'복습에 저장됨 ✓':'연습 완료 ✓','doneScene(this)','primary')+'</div></article><div class=row>'+(k?btn('← 이전 테마','scene(i,sceneNo-1)'):'<span></span>')+(k<themes[j].length-1?btn('다음 테마 →','scene(i,sceneNo+1)'):btn('주제 목록 →','page(1)'))+'</div>'
 prepPair()
}
function doneScene(b){state.dialogues[i]=[...new Set([...seen(i),sceneNo])];save();b.textContent='복습에 저장됨 ✓'}
function sceneAI(t){
 historyAI=[]
 area.innerHTML+='<article class=warm><b>직접 첫마디를 건네 보세요.</b><details><summary>첫마디 힌트</summary>'+esc(t.turns[0][lng])+' '+btn('▶ 듣기','say(textAt(0))')+'</details></article><div id=log aria-live=polite></div><article><label><input type=checkbox id=ai> 기기에서 AI 대화 사용</label><p>처음에 약 550MB를 내려받으며 다시 받을 수도 있습니다. PC와 Wi-Fi를 권장합니다. AI 답변은 틀릴 수 있습니다. 음성 출력에는 해당 언어의 기기 음성이 필요합니다.</p><small>음성 인식 시 브라우저가 외부 서비스로 음성을 전송할 수 있습니다. AI를 끄면 예시 상대방의 대사가 순서대로 재생됩니다.</small><form class=actions><input type=text maxlength=500 required placeholder="직접 입력"><button type=button id=speak onclick="listen()">마이크로 말하기</button><button class=primary>보내기</button></form><p id=notice role=status></p>'+btn('대화로 돌아가기','scene(i,sceneNo)')+'</article>'
 $('form').onsubmit=e=>{e.preventDefault();respond()}
 $('#ai').onchange=async e=>{historyAI=[];if(e.target.checked)await prepare();else note('예문 연습으로 돌아왔습니다.')}
}
function startConversation(){
 const q=new URLSearchParams(location.search),j=+q.get('topic')-1,k=+q.get('theme')-1
 if(q.has('intro')){
  const n=Number(q.get('intro'))-1
  return themes[12][n]?scene(12,n,q.get('ai')==='1'?'ai':'read'):chooseTheme(12)
 }
 if(Number.isInteger(j)&&j<12&&themes[j]){if(Number.isInteger(k)&&themes[j][k])scene(j,k,q.get('ai')==='1'?'ai':'read');else chooseTheme(j)}
 else if(q.has('lesson'))lesson(i,[1,2,3].includes(+q.get('step'))?+q.get('step'):0,mode,(+q.get('line')||1)-1)
 else page(q.has('talk')?2:[3,4,5].includes(+q.get('tab'))?+q.get('tab'):1)
}
