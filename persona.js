const leadAudio=Object.create(null)
const teamAudio=Object.create(null)
const L=(ko,vi)=>viet?vi:ko
const roleName=employee?L('린 · VST 담당자','Linh · Nhân viên VST'):L('조진욱 대표','Giám đốc Cho')
const jobs=[L('영업','Kinh doanh'),L('구매·물류','Thu mua và kho vận'),L('관리·사무','Hành chính')]
const sections=[[0,1,3,7],[4,5,6,8],[2,9,10,11]]
function changePrefs(which,val){
 const u=new URL(location.href)
 if(which==='role'){u.searchParams.set('role',val);u.searchParams.delete('level')}
 else u.pathname=u.pathname.replace(/(-vi)?\.html$/,val==='vi'?'-vi.html':'.html')
 location.assign(u)
}
const prefBox=document.createElement('div')
prefBox.className='preferences'
prefBox.innerHTML='<div class=langField><div id=ul>설명 언어 · Ngôn ngữ</div><div class=switchLang role=group aria-labelledby=ul><button type=button lang=ko value=ko>한국어</button><button type=button lang=vi value=vi>Tiếng Việt</button></div></div><label>'+L('학습 시점','Vai trò')+'<select id="learner"><option value="owner">'+L('한국인 대표','Giám đốc người Hàn')+'</option><option value="staff">'+L('베트남 직원','Nhân viên Việt Nam')+'</option></select></label>'
document.querySelector('.identity').after(prefBox)
document.querySelector('.identity span').textContent=roleName+' · '+L('하노이','Hà Nội')
prefBox.querySelectorAll('.switchLang button').forEach(b=>{
 const active=b.value===(viet?'vi':'ko')
 b.setAttribute('aria-pressed',active)
 b.onclick=()=>{if(!active)changePrefs('ui',b.value)}
})
$('#learner').value=employee?'staff':'owner'
$('#learner').onchange=e=>changePrefs('role',e.target.value)

const taskLine=(t)=>employee?'<article class="mission"><b>'+L('린의 업무 연습','Nhiệm vụ của Linh')+'</b><p>'+esc(t.task)+'</p><button id=workturn onclick="goWork()">'+L('업무 대사 연습','Luyện câu công việc')+' →</button></article>':''
function goWork(){
 const k=wholeScene().target
 if(k>=currentTheme().turns.length)scene(i,sceneNo,'read',true)
 const el=$('#turn'+k)
 if(speakerOnly)maskTurns()
 el.scrollIntoView({block:'center'})
 playScene(k,k+1)
}
function applyProfile(){
 themes.forEach((g,n)=>g.forEach((t,k)=>{
  if(viet){
   const [name,role,note,lines,words,gloss,tips]=viLessons[n][k]
   Object.assign(t,{name,role,note})
   t.turns.forEach((r,j)=>r[2]=lines[j])
   t.words.forEach((w,j)=>w[2]=words[j])
   t.focus.splice(2,3,gloss,...tips.slice(0,2))
   t.grammar.forEach((r,j)=>r.forEach((w,a)=>w[1]=tips[2+j*2+a]))
  }
  if(!employee)return
  if(viet)t.turns.forEach((r,z)=>{
   if(z%2)r[2]=r[2].replace(/\bAnh\b(?! ấy)/gu,'Chị').replace(/\banh\b(?! ấy)/gu,'chị').replace(/ông Cho|anh Cho|chị Cho|Jinuk Cho/g,'chị Linh')
  })
  if(!viet&&n===0&&k===7)t.turns[8][2]=t.turns[8][2].replace('대표님 팀도','그쪽 팀도')
  const data=teamData[n][k]
  t.target=data.target
  t.task=data.task[+viet]
  t.note=t.task
  for(const [j,r] of Object.entries(data.changes))t.turns[j]=[r[0],r[1],viet?r[4]:r[2],r[3]]
  if(viet&&n===12&&k===0)t.turns[1][2]='Tôi cũng vậy. Tôi là Lâm Kiệt đến từ Ninh Ba. Chị làm ở VST phải không?'
  if(viet&&n===12&&k===1)t.turns[3][2]='Chỉ kịp tắm thôi. May mà khách sạn ở gần văn phòng bên em.'
  if(viet&&n===12&&k===1)t.turns[4][2]='Lần này chị ở Hà Nội bao lâu ạ?'
  if(n===1&&k===5)t.focus=["I'm Linh from VST","我是VST的小林",L('VST의 린입니다','Tôi là Linh bên VST'),L('from 뒤에 회사를 붙여 소속을 말해요.','Đặt tên công ty sau from.'),L('회사와 이름을 的로 연결합니다.','Dùng 的 nối tên công ty với tên người.'),'wǒ shì VST de xiǎo lín']
  if(n===2&&k===1){t.focus[1]='我还在隔壁的仓库';t.focus[2]=L('아직 옆 창고에 있어요.','Tôi vẫn ở kho bên cạnh.');t.focus[5]='wǒ hái zài gé bì de cāng kù'}
  if(n===12&&k===0)t.words[0]=['sales team','销售部',L('영업팀','Phòng kinh doanh'),'xiāo shòu bù']
  if(n===10&&k===0)t.words.find(w=>w[0]==='reservation')[0]='booking'
  for(const row of t.grammar)for(const w of row){
   const patch={
    'under Cho':['under Linh',L('under 다음에 예약자 이름을 말합니다.','Sau under là tên người đặt bàn.')],
    '我姓赵':['我是VST的小林',L('소속과 이름으로 예약자를 밝혀요.','Xưng tên và công ty để đối chiếu đặt bàn.')],
    'under Jinuk Cho':['under Nguyen',L('예약에 쓴 성을 under 뒤에 넣어요.','Nêu họ đã dùng để đặt phòng sau under.')],
    '我叫赵陈旭':['我是VST的小林',L('我是 뒤에 회사와 이름을 붙여요.','Nêu tên và công ty sau 我是.')],
    '用陈旭这两个字':['用我的名字',L('用 뒤에 조회에 쓸 이름을 알려 줍니다.','Sau 用, nói rõ tên cần dùng để tra cứu.')]
   }[w[0]]
   if(patch)w.splice(0,2,...patch)
  }
 }))
}
applyProfile()
function staffPractice(){
 const n=Number.isInteger(i)&&i>=0&&i<themes.length?i:0
 area.innerHTML='<h1>'+L('직원 업무 연습','Luyện giao tiếp công việc')+'</h1><p>'+L('할 일을 읽고 영어 또는 중국어로 직접 말한 다음 예시와 비교하세요.','Đọc nhiệm vụ, tự nói bằng ngôn ngữ đang học rồi so sánh với câu mẫu.')+'</p><select aria-label="'+L('업무 선택','Chọn chủ đề')+'" id=practiceTopic>'+themes.map((g,v)=>'<option value="'+v+'" '+(n===v?'selected':'')+'>'+heading(v)+'</option>').join('')+'</select><div id=practiceList></div>'
 function display(v){
  $('#practiceList').innerHTML=themes[v].map((t,k)=>'<article><b>'+esc(t.name)+'</b><p>'+esc(t.task)+'</p><div class=actions>'+btn(L('예시 대화 듣기','Nghe mẫu'),'openWork('+v+','+k+')')+btn(L('직접 대화하기','Thực hành'),'scene('+v+','+k+',&quot;ai&quot;,true)','primary')+'</div></article>').join('')
 }
 $('#practiceTopic').onchange=e=>display(+e.target.value)
 display(n)
}
function openWork(j,k){scene(j,k,'read',true);goWork()}
