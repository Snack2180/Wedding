(()=>{
 const get=id=>document.getElementById(id);
 const api='https://cprdbroyurniwyuudqbo.supabase.co/rest/v1/';
 const headers={apikey:'sb_publishable_gr5GA6XUtCxp1Qqa1f-vvw_mg9MrhHw'};
 const form=get('write'),posts=get('posts'),result=get('result'),older=get('older');
 const limit=form?10:3;
 let mode='add',entry=null,cursor='',busy=false;
 async function request(path,data){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{
   const r=await fetch(api+path,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:controller.signal,
    headers:data?{...headers,'Content-Type':'application/json'}:headers,method:data?'POST':'GET',body:JSON.stringify(data)});
   if(!r.ok)throw Error();
   return await r.json();
  }finally{clearTimeout(timer)}
 }
 function edit(action,row){
  mode=action;entry=row?.id||null;
  form.reset();get('feedback').textContent='';
  const remove=action==='remove';
  for(const name of ['who','note']){
   get(name).disabled=remove;get(name+'Label').hidden=remove;
  }
  get('who').value=row?.author||'';get('note').value=row?.message||'';
  get('guide').textContent=remove?row.author+' 님의 글을 삭제합니다. 삭제하면 복구할 수 없습니다. “'+row.message.slice(0,32)+'”':action==='edit'?'작성할 때 정한 비밀번호를 입력해 주세요.':'수정·삭제에만 쓸 비밀번호를 정해 주세요. 다른 곳에서 쓰는 비밀번호는 피해주세요. 비밀번호는 찾을 수 없습니다.';
  get('save').textContent={add:'축하 글 남기기',edit:'수정 저장',remove:'비밀번호 확인 후 삭제'}[mode];
  get('cancel').hidden=mode==='add';
  if(row){form.scrollIntoView();get(remove?'pin':'note').focus({preventScroll:true})}
 }
 function render(row){
  const a=document.createElement('article'),time=document.createElement('time'),name=document.createElement('strong'),text=document.createElement('div');
  name.textContent=row.author;time.textContent=new Date(row.created_at).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'});
  text.textContent=row.message;a.append(time,name,text);
  if(form)for(const action of ['edit','remove']){
   const button=document.createElement('button');button.textContent=action==='edit'?'수정':'삭제';
   button.onclick=()=>{if(!get('save').disabled)edit(action,row)};a.append(button);
  }
  posts.append(a);
 }
 async function load(more=false){
  if(busy)return;
  busy=true;result.textContent='불러오는 중…';
  try{
   const rows=await request('wedding_messages?select=id,author,message,created_at&order=created_at.desc,id.desc&limit='+(limit+1)+(more?cursor:''));
   if(!more)posts.replaceChildren();
   const page=rows.slice(0,limit);page.forEach(render);
   const last=page[page.length-1];
   if(last){const t=encodeURIComponent(last.created_at);cursor='&or=(created_at.lt.'+t+',and(created_at.eq.'+t+',id.lt.'+last.id+'))'}
   if(older)older.hidden=rows.length<=limit;
   result.textContent=posts.children.length?'':'첫 번째 축하 인사를 남겨주세요.';
  }catch{result.textContent='방명록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'}
  finally{busy=false}
 }
 if(form){
  older.onclick=()=>load(true);get('reload').onclick=()=>load();get('cancel').onclick=()=>edit('add');
  form.onsubmit=async e=>{
   e.preventDefault();
   if(get('save').disabled)return;
   get('save').disabled=get('cancel').disabled=true;
   const status=get('feedback');status.textContent='확인 중…';
   try{
    const response=await request('rpc/wedding_write',{action:mode,entry,who:get('who').value.trim(),note:get('note').value.trim(),passcode:get('pin').value});
    if(response!=='ok'){
     status.textContent=({wrong:'비밀번호가 다릅니다.',slow:'중복 등록 또는 요청이 많습니다. 1분 후 다시 시도해 주세요.',missing:'이미 삭제된 글입니다.',invalid:'이름과 내용을 확인하고 링크를 빼주세요.',password:'비밀번호를 공백 제외 6자 이상 입력해 주세요.'})[response]||'저장하지 못했습니다.';return;
    }
    const msg={add:'축하 글을 남겼습니다.',edit:'글을 수정했습니다.',remove:'글을 삭제했습니다.'}[mode];
    edit('add');status.textContent=msg;await load();status.scrollIntoView({block:'center'});
   }catch{status.textContent='처리 결과를 확인할 수 없습니다. 목록을 새로고침해 주세요.'}
   finally{get('save').disabled=get('cancel').disabled=false}
  };
 }else{
  get('refresh').onclick=()=>load();
  window.addEventListener('pageshow',e=>{if(e.persisted)load()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
 }
 load();
})();

