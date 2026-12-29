// IM3 practice: language-independent navigation and scaffolding.
const modes=['main','past','surprise','solve']
const modeNames=['Trả lời dài','Trải nghiệm','Bất ngờ','Xử lý sự cố']
const steps=['Nghe tất cả','Nhắc lại','Nói theo từ khóa','Ghi âm thử']
const patterns=[
 ['Ý chính','Lý do và ví dụ','Kết luận','Đầu tiên hãy nói những gì bạn đang làm, sau đó giải thích chi tiết lý do tại sao bạn làm việc đó..'],
 ['tình hình lúc đó','Bước ngoặt và hành động','Kết quả và bài học kinh nghiệm','Hãy cho tôi biết điều gì đã xảy ra và khi nào, sau đó giải thích hành động của tôi ảnh hưởng đến kết quả như thế nào..'],
 ['phán quyết đầu tiên','Lý do và phản hồi','kết thúc','Hãy suy nghĩ một chút và quyết định lập trường của bạn trước. Thêm hành động bạn thực sự sẽ thực hiện.'],
 ['mô tả tình huống','đề xuất một giải pháp thay thế','Chọn và xác nhận','Nói chuyện trực tiếp với người khác. Thừa nhận sự bất tiện, đưa ra hai lựa chọn thay thế và sau đó xác nhận lựa chọn của người kia..']
]
const checks=[
 ['Đã trả lời câu hỏi ngay lập tức','Tôi đã liên kết các lý do với các ví dụ cụ thể.','Tôi đã kết thúc với quan điểm của tôi.'],
 ['Quan điểm và nền tảng đã rõ ràng.','Tôi đã nói với bạn theo thứ tự những gì đã xảy ra và tôi đã làm điều đó như thế nào.','Tôi đã thêm kết quả và những gì tôi đã học được.'],
 ['Tôi bày tỏ quan điểm của mình ngay cả trong những tình huống bất ngờ.','Cơ sở đưa ra phán quyết đã được giải thích chi tiết.','Tôi đã nói về những hành động có thể áp dụng cho các tình huống khác.'],
 ['Tôi đã báo cáo vấn đề khi xem xét vị trí của người khác.','Chúng tôi đã trình bày hai lựa chọn thay thế khác nhau.','Tôi xác nhận phương pháp mà người kia muốn và các bước tiếp theo.']
]
const actions=['giải thích','kể lại','phản hồi','đề xuất']
const titles=['Chào đối tác mới','Danh thiếp và liên hệ','Sắp xếp lịch họp','Gặp ở quán cà phê','Yêu cầu báo giá','Kiểm tra mẫu','Đi taxi','Đàm phán giá','Hẹn giao hàng','Đặt bàn nhà hàng','Nhận phòng khách sạn','Hỏi đường']
const styleTips=[
'Khi gặp nhau lần đầu, thay vì chỉ giới thiệu chức danh, hãy hỏi mục đích chuyến thăm hoặc sở thích của bạn để có thể nói chuyện thoải mái..',
'Khi yêu cầu thông tin liên hệ cá nhân, trước tiên hãy kiểm tra phương thức liên hệ và múi giờ ưa thích của người đó..',
'Khi yêu cầu thay đổi lịch trình, hãy đưa ra lý do ngắn gọn và đề xuất thời gian cụ thể mà người kia có thể lựa chọn..',
'Việc kiểm tra khẩu vị và thời gian có sẵn của người khác trước là điều đương nhiên thay vì quyết định gọi món ngay..',
'Trước khi cho rằng giá sai, hãy kiểm tra xem có bao gồm phí vận chuyển và thuế hay không..',
'Khi đánh giá một mẫu, hãy phân biệt giữa quan sát và yêu cầu cải tiến..',
'Ngay cả khi bạn đang vội, hãy hỏi tài xế về thời gian đến dự kiến ​​và các tuyến đường có thể thay vì hỏi tốc độ..',
'Khi yêu cầu giảm giá, hãy giải thích các lợi ích cho bên kia, chẳng hạn như số lượng đặt hàng hoặc điều khoản giao dịch..',
'Nếu có vấn đề với lịch trình, trước tiên hãy thông báo các sự kiện đã được xác nhận và chỉ định thời gian liên hệ tiếp theo..',
'Khi đổi chỗ ngồi, bạn nên lịch sự giải thích các điều kiện cần thiết cho nhóm của mình và sau đó hỏi xem còn chỗ trống không..',
'Vui lòng giải thích sự khác biệt dựa trên xác nhận đặt chỗ của bạn và cho nhà điều hành thời gian để kiểm tra..',
'Hỏi xem bạn có thể dành chút thời gian trước khi hỏi đường không và kiểm tra kỹ chỉ đường ở cuối.'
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
 return btn('<span class=num>'+String(j+1).padStart(2,'0')+'</span><span class="tag '+(life(j)?'life':'')+'">'+(life(j)?'Đời sống':'Công việc')+'</span><b>'+titles[j]+'</b><small>4 câu hỏi · 26 câu trả lời mẫu</small><em>'+(count===4?'Đã xong ✓':count?count+' / 4':state.done.includes(j)?'Đã học':'→')+'</em>','lesson('+j+')','unit')
}
function home(filter=0){
 const list=[...new Set([...order(),...titles.map((_,j)=>j)])].filter(j=>!filter||life(j)===(filter===2))
 area.innerHTML='<div class=row><h1>Luyện thi OPIc</h1><small>Đã xong '+titles.filter((_,j)=>marks(j).length===4).length+' / 12</small></div><p>Bắt đầu với những câu trả lời dài, chúng tôi thực hành những kinh nghiệm trong quá khứ, những câu hỏi bất ngờ và cách giải quyết vấn đề..</p><div class=filters>'+['Tất cả','Công việc','Đời sống'].map((t,j)=>btn(t,'home('+j+')',j===filter?'on':'')).join('')+'</div><div class=units>'+list.map(card).join('')+'</div>'
 area.insertAdjacentHTML('afterbegin',dealIntro()+'<p>'+L('아래는 1인 답변을 연습하는 OPIc 시험 자료입니다. 업무 역할극은 위 협상 메뉴에서 시작하세요.','Các bài bên dưới dành cho phần độc thoại OPIc. Để đóng vai, hãy mở mục đàm phán ở trên.')+'</p>')
}
function review(){
 const ids=titles.map((_,j)=>j).filter(j=>marks(j).length||state.done.includes(j))
 area.innerHTML='<h1>Ôn tập</h1><p>Chọn lại loại đã hoàn thành hoặc tiếp tục luyện tập.</p>'+ids.map(j=>'<article><b>'+titles[j]+'</b><div class=actions>'+modeNames.map((x,k)=>btn(x+(marks(j).includes(k)?' ✓':''),'lesson('+j+',0,'+k+')')).join('')+'</div></article>').join('')+(ids.length?'':'<article>Khi bạn luyện tập xong ở giai đoạn thu âm trực tiếp, nó sẽ xuất hiện ở đây..</article>')
}
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const textAt=j=>activeRows[j][lng]
function audioUI(){
 const x=$('#soundMsg');if(x)x.textContent=ready?'':'Đang tải âm thanh…'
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
  if(id===session&&$('#soundMsg'))$('#soundMsg').innerHTML='Không tải được âm thanh. '+btn('Tải lại','loadSound()')
 }
}
function stopSequence(){
 queueToken++;document.querySelectorAll(".continuation").forEach(el=>el.replaceChildren());document.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'))
}
async function runTrack(start,end=start,speed=rate,repeat=1){
 if(rec?.state==='recording')return msg('Hãy dừng ghi âm trước.')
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
  player.play().catch(e=>{if(ticket===queueToken&&e.name!=='AbortError')msg('Hãy nhấn phát lại.')})
 }
 next(start,repeat)
}
function py(r){return !english&&state.pin?'<div class=py>'+esc(r[2])+'</div>':''}
function promptHTML(){
 const r=activeRows[0]
 return '<article class="warm question"><div class=row><b>Câu hỏi</b>'+btn('▶ Nghe câu hỏi','runTrack(0)')+'</div><div class=zh lang="'+locale+'">'+esc(r[lng])+'</div>'+py(r)+'<p>'+esc(r[3])+'</p><details class=notes><summary>Giải thích câu hỏi</summary>'+esc(r[4])+'</details></article>'
}
function control(){
 return '<div class=actions>'+btn('▶ Nghe cả câu trả lời','runTrack(1,activeRows.length-1)','primary')+btn('Dừng','stopSound()')+'<select aria-label="Tốc độ phát" onchange="rate=Number(this.value);player.playbackRate=rate">'+[.75,.9,1,1.1].map(v=>'<option '+(rate===v?'selected':'')+' value="'+v+'">'+v+'tốc độ</option>').join('')+'</select></div>'
}
function flow(){
 const rows=activeRows.slice(1),ends=[[2,6,8],[2,5,7],[1,4,5],[2,5,6]][mode]
 return '<article><div class=row><b>Câu trả lời mẫu · '+rows.length+'câu</b>'+btn(''+(!english&&!state.ko?'Hiện bản dịch':'Ẩn bản dịch'),'toggleMeaning(this)')+'</div>'+control()+
 ends.map((end,k)=>{
  const start=ends[k-1]||0
  return '<div class=chunk><b>'+patterns[mode][k]+'</b><div lang="'+locale+'" class=passage>'+rows.slice(start,end).map((r,j)=>'<button class=phrase data-sentence="'+(start+j+1)+'" onclick="runTrack('+(start+j+1)+')">'+esc(r[lng])+'</button>').join(' ')+'</div>'+(!english&&state.pin?'<div class=py>'+rows.slice(start,end).map(r=>esc(r[2])).join(' ')+'</div>':'')+'<p class=meaning '+(!english&&!state.ko?'hidden':'')+'>'+rows.slice(start,end).map(r=>esc(r[3])).join(' ')+'</p></div>'
 }).join('')+'<small>Bấm vào một câu để chỉ nghe phần đó.</small></article><article><b>Văn phong công sở</b><p>'+styleTips[i]+'</p><small>Diễn đạt lại tình huống ví dụ để phù hợp với trải nghiệm thực tế của bạn. Độ dài câu trả lời chỉ nhằm mục đích thực hành và không phải là hướng dẫn chấm điểm chính thức..</small></article>'
}
function toggleMeaning(b){
 const off=b.textContent==='Ẩn bản dịch';document.querySelectorAll('.meaning').forEach(x=>x.hidden=off);b.textContent=off?'Hiện bản dịch':'Ẩn bản dịch'
}
function study(){
 const j=cursor+1,r=activeRows[j]
 return '<article><div class=row><b>câu '+j+' / '+(activeRows.length-1)+'</b>'+btn('Dừng','stopSound()')+'</div><div class="actions nums">'+activeRows.slice(1).map((_,k)=>btn(k+1,'chooseLine('+k+')',k===cursor?'primary':'')).join('')+'</div><div class=zh lang="'+locale+'">'+esc(textAt(j))+'</div>'+py(r)+'<p>'+esc(r[3])+'</p><div class=actions>'+btn('▶ Nghe','runTrack('+j+')','primary')+btn('Nghe chậm','runTrack('+j+','+j+',.75)')+btn('3lần','runTrack('+j+','+j+',.9,3)')+'</div><details open class=notes><summary>Cách diễn đạt và cấu trúc</summary>'+esc(r[4])+'</details>'+mic(cursor)+'<p class=tip>So sánh cao độ của câu ghi âm và câu ví dụ. Điểm phát âm chính xác không được cung cấp..</p><div class=row>'+(cursor?btn('← Câu trước','chooseLine(cursor-1)'):'<span></span>')+(j<activeRows.length-1?btn('Câu sau →','chooseLine(cursor+1)'):'')+'</div></article>'
}
function chooseLine(k){
 if(rec?.state==='recording')return msg('Hãy dừng ghi âm trước.')
 stopSound();cursor=k;switchTo(1,1);$('#task').innerHTML=study();$('#task').scrollIntoView({block:'start'})
}
function cues(){
 return '<article><b>Tạo lại câu trả lời của bạn bằng cách chỉ nhìn vào các biểu thức chính.</b><p>'+patterns[mode][3]+'</p>'+activeRows.slice(1).map((r,k)=>'<details class=notes><summary>'+(k+1)+'　'+esc(r[5+lng])+'</summary><div class=zh lang="'+locale+'">'+esc(r[lng])+'</div>'+py(r)+'<p>'+esc(r[3])+'</p>'+btn('▶ Nghe','runTrack('+(k+1)+')')+'</details>').join('')+mic(-1)+'</article>'
}
function exam(){
 return '<article class=warm><b>Sau khi nghe câu hỏi, không có kịch bản '+actions[mode]+' Nhìn kìa.</b><div class=actions>'+btn('▶ Nghe câu hỏi','runTrack(0)','primary')+btn('Nghe chậm','runTrack(0,0,.8)')+btn('Dừng','stopSound()')+'</div><details class=notes><summary>Xem câu hỏi</summary>'+esc(textAt(0))+py(activeRows[0])+'<p>'+esc(activeRows[0][3])+'</p></details></article><article><b>Câu trả lời của tôi</b>'+mic(-1)+'<h2>Tự đánh giá</h2>'+checks[mode].map(x=>'<label><input type=checkbox> '+x+'</label>').join('')+'<details class=notes><summary>So với bài mẫu</summary>'+control()+'<p lang="'+locale+'">'+activeRows.slice(1).map(r=>esc(r[lng])).join(' ')+'</p></details></article>'
}
function lesson(j,s=0,m=0,c=0){
 if(j===7&&m===1)return scene(13,44,'read',true)
 page(5,true);i=j;stage=s;mode=m;activeRows=course[i][modes[mode]]
 cursor=Math.min(activeRows.length-2,Math.max(0,c));switchTo(1,stage)
 area.innerHTML='<div class=row>'+btn('← Luyện thi','page(5)')+'<small>Đã hoàn thành '+marks(j).length+' / 4</small></div><h1 style="margin:18px 0">'+titles[i]+'</h1><div class=types>'+modeNames.map((t,k)=>btn(t+(marks(i).includes(k)?' ✓':''),'lesson(i,0,'+k+')',k===mode?'primary':'')).join('')+'</div><div class=phases>'+steps.map((t,k)=>btn((k+1)+' '+t,'lesson(i,'+k+',mode)',stage===k?'current':'')).join('')+'</div><div id=soundMsg role=status></div>'+(stage===3?'':promptHTML())+'<div id=task>'+[flow,study,cues,exam][stage]()+'</div><div class="row actions">'+btn('Luyện hội thoại','page(2)')+(s===3?btn('Hoàn thành phần này ✓','markType()','primary'):btn(steps[s+1]+' →','lesson(i,stage+1,mode)','primary'))+'</div>'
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
 area.innerHTML='<div class=row><h1>'+titles[i]+'</h1>'+btn('Về bài học','lesson(i,0,mode)')+'</div><div class=types>'+modeNames.map((t,k)=>btn(t,'mode='+k+';page(2)',k===mode?'primary':'')).join('')+'</div><div id=soundMsg></div>'+promptHTML()+'<div id=log aria-live=polite></div><article><label><input type=checkbox id=ai> Bật câu hỏi tiếp theo bằng AI</label><p>Ở chế độ cơ bản, bạn ghi âm và tự đánh giá. AI cần tải về khoảng 550 MB và có thể phải tải lại. Nên dùng máy tính và Wi-Fi. Phản hồi có thể sai.</p><small>Trình duyệt có thể gửi âm thanh đến dịch vụ nhận dạng bên ngoài. Dùng mục Ghi âm thử cho câu trả lời dài.</small><form class=actions><input type=text required placeholder="Nhập câu trả lời" maxlength=1500><button type=button id=speak onclick="listen()">Nói</button><button class=primary>Gửi</button></form><p id=notice role=status></p></article>'
 loadSound();$('form').onsubmit=e=>{e.preventDefault();respond()};$('#ai').onchange=async e=>{if(e.target.checked)await prepare();else note('Đã về chế độ cơ bản.')}
}
