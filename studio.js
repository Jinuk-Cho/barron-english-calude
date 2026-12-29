// IM3 practice: language-independent navigation and scaffolding.
const modes=['main','past','surprise','solve']
const modeNames=['장문 답변','과거 경험','돌발 질문','문제 해결']
const steps=['전체 듣기','따라 말하기','핵심어로 말하기','실전 녹음']
const patterns=[
 ['요점','이유와 구체적인 예','정리','무엇을 하는지 먼저 말하고, 왜 그렇게 하는지 구체적인 장면으로 설명하세요.'],
 ['당시 상황','전환점과 행동','결과와 배운 점','언제 무슨 일이 있었는지 말한 뒤, 내 행동이 결과에 어떤 영향을 줬는지 설명하세요.'],
 ['첫 판단','이유와 대응','마무리','잠시 생각한 뒤 입장을 먼저 정하세요. 실제로 어떤 행동을 할지 덧붙입니다.'],
 ['상황 설명','대안 제시','선택과 확인','상대에게 직접 말하세요. 불편을 인정하고 두 가지 대안을 제시한 다음 상대의 선택을 확인하세요.']
]
const checks=[
 ['질문에 바로 답했어요','이유와 구체적인 사례를 연결했어요','내 관점으로 마무리했어요'],
 ['시점과 배경이 분명했어요','무슨 일이 있었고 어떻게 행동했는지 순서대로 말했어요','결과나 배운 점을 덧붙였어요'],
 ['뜻밖의 상황에도 입장을 밝혔어요','판단의 근거를 구체적으로 설명했어요','다른 상황에도 적용할 행동을 말했어요'],
 ['상대방의 입장을 고려해 문제를 알렸어요','서로 다른 대안 두 가지를 제시했어요','상대가 원하는 방법과 다음 조치를 확인했어요']
]
const actions=['설명해','이야기해','대응해','제안해']
const titles=['첫 거래처 인사','명함과 후속 연락','회의 일정 조율','카페 미팅','견적 요청','샘플 검토','택시 이용','가격 협상','납기 조율','식당 예약과 좌석','호텔 체크인','길 묻기']
const styleTips=[
'첫 만남에서는 직함만 소개하기보다 상대가 편하게 이야기할 수 있도록 방문 목적이나 관심사를 물어보세요.',
'개인 연락처를 요청할 때는 상대가 선호하는 연락 수단과 시간대를 먼저 확인하세요.',
'일정 변경을 요청할 때는 이유를 짧게 밝히고, 상대가 고를 수 있는 시간을 구체적으로 제안하세요.',
'주문을 바로 결정하지 말고 상대의 취향과 가능한 시간을 먼저 확인하면 자연스러워요.',
'가격이 틀렸다고 단정하기 전에 배송비와 세금이 포함됐는지 같은 기준으로 확인하세요.',
'샘플에 대한 평가를 말할 때는 관찰한 사실과 개선 요청을 구별하세요.',
'급하더라도 운전자에게 속도를 요구하기보다 도착 예정 시간과 가능한 경로를 물어보세요.',
'할인을 요청할 때는 주문량이나 거래 조건처럼 상대도 얻을 수 있는 이점을 함께 설명하세요.',
'일정에 문제가 생기면 확정된 사실부터 전달하고 다음 연락 시점을 구체적으로 제시하세요.',
'좌석 변경은 일행에게 필요한 조건을 설명한 뒤 가능한 자리가 있는지 묻는 방식이 정중합니다.',
'예약 확인서를 근거로 차이점을 설명하고, 담당자가 확인할 시간을 주세요.',
'길을 묻기 전에 잠시 시간을 내 줄 수 있는지 묻고, 마지막에 방향을 한 번 더 확인하세요.'
]
let mode=0,stage=0,cursor=0,rate=1,ready=false,queueToken=0,activeRows=[],previewURL=''
const lng=english?0:1, locale=english?'en-US':'zh-CN'
state.practice=state.practice||{}
const marks=j=>state.practice[j]||[]
function switchTo(n,step=-1){
 let q=step>=0?'?exam=1&lesson='+(i+1)+'&type='+modes[mode]+'&step='+step+(step===1?'&line='+(cursor+1):''):n===2?'?talk='+(i+1)+'&type='+modes[mode]:n>2?'?tab='+n:''
 q+=(q?"&":"?")+"role="+learnerRole
 history.replaceState(null,'',location.pathname+q)
 document.querySelectorAll('.langs a').forEach(a=>a.href=a.dataset.path+q)
}
function card(j){
 const count=marks(j).length
 return btn('<span class=num>'+String(j+1).padStart(2,'0')+'</span><span class="tag '+(life(j)?'life':'')+'">'+(life(j)?'일상':'업무')+'</span><b>'+titles[j]+'</b><small>질문 4개　·　답변 26문장</small><em>'+(count===4?'완료 ✓':count?count+' / 4':state.done.includes(j)?'이전 수강':'→')+'</em>','lesson('+j+')','unit')
}
function home(filter=0){
 const list=[...new Set([...order(),...titles.map((_,j)=>j)])].filter(j=>!filter||life(j)===(filter===2))
 area.innerHTML='<div class=row><h1>OPIc 시험 대비</h1><small>완료 '+titles.filter((_,j)=>marks(j).length===4).length+' / 12</small></div><p>장문 답변부터 시작해 과거 경험, 돌발 질문, 문제 해결까지 연습합니다.</p><div class=filters>'+['전체','업무','일상'].map((t,j)=>btn(t,'home('+j+')',j===filter?'on':'')).join('')+'</div><div class=units>'+list.map(card).join('')+'</div>'
 area.insertAdjacentHTML('afterbegin',dealIntro()+'<p>'+L('아래는 1인 답변을 연습하는 OPIc 시험 자료입니다. 업무 역할극은 위 협상 메뉴에서 시작하세요.','Các bài bên dưới dành cho phần độc thoại OPIc. Để đóng vai, hãy mở mục đàm phán ở trên.')+'</p>')
}
function review(){
 const ids=titles.map((_,j)=>j).filter(j=>marks(j).length||state.done.includes(j))
 area.innerHTML='<h1>복습</h1><p>완료한 유형을 다시 고르거나 이어서 연습하세요.</p>'+ids.map(j=>'<article><b>'+titles[j]+'</b><div class=actions>'+modeNames.map((x,k)=>btn(x+(marks(j).includes(k)?' ✓':''),'lesson('+j+',0,'+k+')')).join('')+'</div></article>').join('')+(ids.length?'':'<article>실전 녹음 단계에서 연습을 마치면 이곳에 표시됩니다.</article>')
}
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const textAt=j=>activeRows[j][lng]
function audioUI(){
 const x=$('#soundMsg');if(x)x.textContent=ready?'':'음원 준비 중…'
}
const imports=new Map()
function fetchSound(src){
 if(!imports.has(src))imports.set(src,new Promise((ok,fail)=>{
  const s=document.createElement('script')
  s.src=src;s.onload=ok;s.onerror=()=>{imports.delete(src);fail()};document.head.append(s)
 }))
 return imports.get(src)
}
async function loadSound(){
 const id=session;ready=false;audioUI()
 try{
  await Promise.all(soundFiles[lng][i][mode].map(fetchSound))
  if(id!==session)return
  ready=activeRows.every(r=>clips[r[lng]])
  if(!ready)throw Error()
  audioUI()
 }catch{
  if(id===session&&$('#soundMsg'))$('#soundMsg').innerHTML='음원을 불러오지 못했습니다. '+btn('다시 받기','loadSound()')
 }
}
function stopSequence(){
 queueToken++;document.querySelectorAll(".continuation").forEach(el=>el.replaceChildren());document.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'))
}
async function runTrack(start,end=start,speed=rate,repeat=1){
 if(rec?.state==='recording')return msg('녹음을 먼저 종료해 주세요.')
 stopSound();const ticket=queueToken
 if(!ready)await loadSound()
 if(!ready||ticket!==queueToken)return
 function next(idx,left){
  if(ticket!==queueToken)return
  const el=$('[data-sentence="'+idx+'"]')
  if(el)el.classList.add('speaking')
  player.src=clips[textAt(idx)];player.preservesPitch=true;player.playbackRate=speed
  player.onended=()=>{
   if(el)el.classList.remove('speaking')
   if(left>1)setTimeout(()=>next(idx,left-1),650)
   else if(idx<end)setTimeout(()=>next(idx+1,repeat),250)
  }
  player.play().catch(e=>{if(ticket===queueToken&&e.name!=='AbortError')msg('재생 버튼을 다시 눌러 주세요.')})
 }
 next(start,repeat)
}
function py(r){return !english&&state.pin?'<div class=py>'+esc(r[2])+'</div>':''}
function promptHTML(){
 const r=activeRows[0]
 return '<article class="warm question"><div class=row><b>질문</b>'+btn('▶ 질문 듣기','runTrack(0)')+'</div><div class=zh lang="'+locale+'">'+esc(r[lng])+'</div>'+py(r)+'<p>'+esc(r[3])+'</p><details class=notes><summary>질문 표현 풀이</summary>'+esc(r[4])+'</details></article>'
}
function control(){
 return '<div class=actions>'+btn('▶ 전체 답변 듣기','runTrack(1,activeRows.length-1)','primary')+btn('정지','stopSound()')+'<select aria-label="재생 속도" onchange="rate=Number(this.value);player.playbackRate=rate">'+[.75,.9,1,1.1].map(v=>'<option '+(rate===v?'selected':'')+' value="'+v+'">'+v+'배속</option>').join('')+'</select></div>'
}
function flow(){
 const rows=activeRows.slice(1),ends=[[2,6,8],[2,5,7],[1,4,5],[2,5,6]][mode]
 return '<article><div class=row><b>모범 답변 · '+rows.length+'문장</b>'+btn(''+(!english&&!state.ko?'해석 보기':'해석 접기'),'toggleMeaning(this)')+'</div>'+control()+
 ends.map((end,k)=>{
  const start=ends[k-1]||0
  return '<div class=chunk><b>'+patterns[mode][k]+'</b><div lang="'+locale+'" class=passage>'+rows.slice(start,end).map((r,j)=>'<button class=phrase data-sentence="'+(start+j+1)+'" onclick="runTrack('+(start+j+1)+')">'+esc(r[lng])+'</button>').join(' ')+'</div>'+(!english&&state.pin?'<div class=py>'+rows.slice(start,end).map(r=>esc(r[2])).join(' ')+'</div>':'')+'<p class=meaning '+(!english&&!state.ko?'hidden':'')+'>'+rows.slice(start,end).map(r=>esc(r[3])).join(' ')+'</p></div>'
 }).join('')+'<small>문장을 누르면 해당 부분만 들을 수 있습니다.</small></article><article><b>비즈니스 말투</b><p>'+styleTips[i]+'</p><small>예시 상황은 실제 경험에 맞게 바꿔 말하세요. 답변 길이는 연습용이며 공식 채점 기준이 아닙니다.</small></article>'
}
function toggleMeaning(b){
 const off=b.textContent==='해석 접기';document.querySelectorAll('.meaning').forEach(x=>x.hidden=off);b.textContent=off?'해석 보기':'해석 접기'
}
function study(){
 const j=cursor+1,r=activeRows[j]
 return '<article><div class=row><b>문장 '+j+' / '+(activeRows.length-1)+'</b>'+btn('정지','stopSound()')+'</div><div class="actions nums">'+activeRows.slice(1).map((_,k)=>btn(k+1,'chooseLine('+k+')',k===cursor?'primary':'')).join('')+'</div><div class=zh lang="'+locale+'">'+esc(textAt(j))+'</div>'+py(r)+'<p>'+esc(r[3])+'</p><div class=actions>'+btn('▶ 듣기','runTrack('+j+')','primary')+btn('천천히','runTrack('+j+','+j+',.75)')+btn('3회 반복','runTrack('+j+','+j+',.9,3)')+'</div><details open class=notes><summary>표현과 문장 구조</summary>'+esc(r[4])+'</details>'+mic(cursor)+'<p class=tip>녹음한 문장과 예문의 높낮이를 비교합니다. 정밀 발음 점수는 제공하지 않습니다.</p><div class=row>'+(cursor?btn('← 이전 문장','chooseLine(cursor-1)'):'<span></span>')+(j<activeRows.length-1?btn('다음 문장 →','chooseLine(cursor+1)'):'')+'</div></article>'
}
function chooseLine(k){
 if(rec?.state==='recording')return msg('녹음을 먼저 종료해 주세요.')
 stopSound();cursor=k;switchTo(1,1);$('#task').innerHTML=study();$('#task').scrollIntoView({block:'start'})
}
function cues(){
 return '<article><b>핵심 표현만 보고 답변을 다시 만들어 보세요.</b><p>'+patterns[mode][3]+'</p>'+activeRows.slice(1).map((r,k)=>'<details class=notes><summary>'+(k+1)+'　'+esc(r[5+lng])+'</summary><div class=zh lang="'+locale+'">'+esc(r[lng])+'</div>'+py(r)+'<p>'+esc(r[3])+'</p>'+btn('▶ 듣기','runTrack('+(k+1)+')')+'</details>').join('')+mic(-1)+'</article>'
}
function exam(){
 return '<article class=warm><b>질문을 듣고 대본 없이 '+actions[mode]+' 보세요.</b><div class=actions>'+btn('▶ 질문 듣기','runTrack(0)','primary')+btn('다시 천천히','runTrack(0,0,.8)')+btn('정지','stopSound()')+'</div><details class=notes><summary>질문 보기</summary>'+esc(textAt(0))+py(activeRows[0])+'<p>'+esc(activeRows[0][3])+'</p></details></article><article><b>내 답변</b>'+mic(-1)+'<h2>녹음 후 점검</h2>'+checks[mode].map(x=>'<label><input type=checkbox> '+x+'</label>').join('')+'<details class=notes><summary>모범 답변과 비교</summary>'+control()+'<p lang="'+locale+'">'+activeRows.slice(1).map(r=>esc(r[lng])).join(' ')+'</p></details></article>'
}
function lesson(j,s=0,m=0,c=0){
 if(j===7&&m===1)return scene(13,44,'read',true)
 page(5,true);i=j;stage=s;mode=m;activeRows=course[i][modes[mode]]
 cursor=Math.min(activeRows.length-2,Math.max(0,c));switchTo(1,stage)
 area.innerHTML='<div class=row>'+btn('← 시험 대비','page(5)')+'<small>유형 완료 '+marks(j).length+' / 4</small></div><h1 style="margin:18px 0">'+titles[i]+'</h1><div class=types>'+modeNames.map((t,k)=>btn(t+(marks(i).includes(k)?' ✓':''),'lesson(i,0,'+k+')',k===mode?'primary':'')).join('')+'</div><div class=phases>'+steps.map((t,k)=>btn((k+1)+' '+t,'lesson(i,'+k+',mode)',stage===k?'current':'')).join('')+'</div><div id=soundMsg role=status></div>'+(stage===3?'':promptHTML())+'<div id=task>'+[flow,study,cues,exam][stage]()+'</div><div class="row actions">'+btn('대화 연습','page(2)')+(s===3?btn('이 유형 완료 ✓','markType()','primary'):btn(steps[s+1]+' →','lesson(i,stage+1,mode)','primary'))+'</div>'
 loadSound()
}
function markType(){
 state.practice[i]=[...new Set([...marks(i),mode])];save()
 if(marks(i).length===4){if(!state.done.includes(i))state.done.push(i);save();page(3)}
 else{const next=[1,2,3,4].map(n=>(mode+n)%4).find(n=>!marks(i).includes(n));lesson(i,0,next)}
}
function parts(){return activeRows.slice(1).map(r=>r[lng])}
function chat(){
 if(i===7&&mode===1)return scene(13,44,"ai",true)
 activeRows=course[i][modes[mode]];historyAI=[];cursor=0
 area.innerHTML='<div class=row><h1>'+titles[i]+'</h1>'+btn('수업으로 돌아가기','lesson(i,0,mode)')+'</div><div class=types>'+modeNames.map((t,k)=>btn(t,'mode='+k+';page(2)',k===mode?'primary':'')).join('')+'</div><div id=soundMsg></div>'+promptHTML()+'<div id=log aria-live=polite></div><article><label><input type=checkbox id=ai> AI 후속 질문 켜기</label><p>기본 연습에서는 답변을 기록하고 스스로 점검합니다. AI를 켜면 이 기기에 약 550MB를 내려받습니다. 다시 받을 수도 있습니다. PC와 Wi-Fi를 권장하며 답변은 부정확할 수 있습니다.</p><small>마이크는 브라우저의 외부 인식 서비스에 음성을 전송할 수 있습니다. 긴 답변 녹음은 실전 녹음 단계를 이용하세요.</small><form class=actions><input type=text required placeholder="직접 답변 입력" maxlength=1500><button type=button id=speak onclick="listen()">음성 입력</button><button class=primary>보내기</button></form><p id=notice role=status></p></article>'
 loadSound();$('form').onsubmit=e=>{e.preventDefault();respond()};$('#ai').onchange=async e=>{if(e.target.checked)await prepare();else note('기본 연습으로 돌아왔습니다.')}
}
