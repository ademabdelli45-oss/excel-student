/* Class-link join (students), teacher PIN gate, classmates, Google-review reward. Loaded before app.js. */
const REVIEW_URL='https://search.google.com/local/writereview?placeid=ChIJTbtWrmk3zDERcBWIINo0lSA';
const sidEmail=id=>String(id).toLowerCase().replace(/[^a-z0-9]/g,'')+'@excel-student.app';

function parseJoin(){
  const m=(location.search.match(/[?&]j=([^&]+)/)||[])[1];if(!m)return null;
  const v=decodeURIComponent(m),i=v.lastIndexOf('.');try{history.replaceState(null,'',location.pathname)}catch(e){}
  return i>0?{cls:v.slice(0,i),key:v.slice(i+1)}:null;
}

/* ---------- student opens the class link ---------- */
function joinView(){
  const J=S.join,info=J.info;$('#chrome').innerHTML='';
  if(!info||info.error){
    $('#app').innerHTML=`<div class="view stag" style="padding-top:8vh;text-align:center"><img class="logoimg" src="logo_white.png" alt="Excel" style="width:min(230px,60vw);margin:0 auto 14px"><div class="card pop" style="text-align:left"><h2 style="margin:0 0 6px">This link is not valid</h2><p class="mut sm" style="margin:0 0 12px">Ask your teacher for the class link again. Already have an account? Sign in with your ID and PIN.</p><button class="btn full" id="j_si">Sign in</button></div></div>`;
    $('#j_si').onclick=()=>{S.join=null;authView()};return;
  }
  const st=info.students||[];
  $('#app').innerHTML=`<div class="view stag" style="padding-top:5vh"><div style="text-align:center"><img class="logoimg" src="logo_white.png" alt="Excel Language Center" style="width:min(230px,60vw);margin:0 auto 10px"></div>
  <div class="card pop glow" style="background:linear-gradient(135deg,rgba(76,183,165,.25),rgba(139,92,246,.25));text-align:left"><div class="mut sm">Welcome to your class</div><h2 style="font-size:24px;margin:2px 0">${E(info.name)}</h2><div class="row wrap" style="margin-top:6px">${info.teacher?`<span class="chip v">Teacher ${E(info.teacher)}</span>`:''}<span class="chip g">${st.length} students</span></div></div>
  <div class="card" style="margin-top:12px"><b>Find your name</b><p class="mut sm" style="margin:4px 0 8px">Tap your name to join. You get <b>300 coins</b> as a welcome gift 🎁</p><input id="j_q" class="inp" placeholder="Type to search your name"><div id="j_l" style="margin-top:8px"></div></div>
  <p class="mut sm c" style="margin-top:14px"><a href="#" id="j_si">I already have an account</a></p></div>`;
  const draw=()=>{const q=($('#j_q').value||'').toLowerCase();$('#j_l').innerHTML=st.filter(s=>!q||s.name.toLowerCase().includes(q)).map(s=>`<div class="card row" data-i="${E(s.id)}" style="margin:6px 0;padding:12px;cursor:${s.claimed?'default':'pointer'};${s.claimed?'opacity:.5':''}"><b class="grow">${E(s.name)}</b>${s.claimed?'<span class="chip">already joined</span>':'<span class="chip g">That is me</span>'}</div>`).join('')||'<div class="mut sm">No name found. Ask your teacher.</div>';
    $$('#j_l [data-i]').forEach(b=>{const s=st.find(x=>x.id===b.dataset.i);b.onclick=()=>{if(s.claimed){toast('This name already joined, maybe on another browser. Sign in with your short ID (like EX1049) and PIN. Your teacher can tell you both.');return}joinPin(s)}})};
  $('#j_q').oninput=draw;draw();$('#j_si').onclick=e=>{e.preventDefault();S.join=null;authView()};
}
function joinPin(s){
  const first=s.name.split(' ')[0];
  const sh=sheet(`<h3 style="margin:0 0 4px">Hi ${E(first)} 👋</h3><p class="mut sm" style="margin:0 0 10px">Create a PIN you will remember (6 digits or more). You will use it every time you sign in.</p><input id="jp1" type="password" inputmode="numeric" class="inp" autocomplete="new-password" placeholder="New PIN"><input id="jp2" type="password" inputmode="numeric" class="inp" autocomplete="new-password" placeholder="Type it again" style="margin-top:8px"><button class="btn full" id="jpo" style="margin-top:14px">Join Excel</button><p class="mut sm" id="jpe" style="color:#fca5a5;margin:8px 0 0"></p>`);
  $('#jpo',sh).onclick=async()=>{const a=$('#jp1',sh).value,b=$('#jp2',sh).value,er=$('#jpe',sh),btn=$('#jpo',sh);
    if(a.length<6){er.textContent='Use at least 6 characters.';return}if(a!==b){er.textContent='The two PINs do not match.';return}if(/^(.)\1+$/.test(a)||a==='123456'){er.textContent='That one is too easy to guess. Pick another.';return}
    btn.disabled=true;btn.textContent='One moment…';er.textContent='';const J=S.join,email=sidEmail(s.id);
    try{
      const ok=await rpc('class_can_claim',{p_id:s.id,p_class:J.cls,p_key:J.key});if(ok!==true)throw new Error('We could not confirm this name. Ask your teacher.');
      let su=await SB.auth.signUp({email,password:a});
      if(su.error&&!/registered|exists/i.test(su.error.message))throw su.error;
      if(su.error||!su.data.session){const si=await SB.auth.signInWithPassword({email,password:a});if(si.error)throw new Error('This name already has an account. Sign in with your ID and PIN.')}
      const cl=await SB.rpc('class_claim',{p_id:s.id,p_class:J.cls,p_key:J.key});if(cl.error)throw cl.error;if(cl.data&&cl.data.error)throw new Error(cl.data.error);
      await loadWho();if(!S.me)throw new Error('Something went wrong. Try again.');
      sh.close();S.join=null;S.link=null;S.tab='home';confetti(90);snd(780,.3);buzz([20,40,20]);joinWelcome(s,a);
    }catch(e){btn.disabled=false;btn.textContent='Join Excel';er.textContent=e.message||'Something went wrong'}};
}
function joinWelcome(s,pin){
  $('#chrome').innerHTML='';
  wrap(`<div class="stag c" style="padding-top:6vh"><div class="pop" style="font-size:64px">🎉</div><h1 style="font-size:28px">Welcome, ${E(s.name.split(' ')[0])}!</h1><div class="card pop glow" style="display:inline-block;margin:10px 0"><div class="row" style="justify-content:center">${ICON.coin}<b style="font-size:34px;font-family:var(--disp)">+300</b></div><div class="mut sm">welcome coins in your wallet</div></div>
  <div class="card" style="text-align:left;margin-top:8px"><b>Save your login</b><p class="mut sm" style="margin:4px 0 8px">Next time sign in with your ID and PIN.</p><div class="row wrap"><span class="chip">ID <b id="jw_id">${E(s.id)}</b></span><span class="chip">PIN <b>${E(pin)}</b></span></div></div>
  <button class="btn full" id="jw_go" style="margin-top:16px">Make my profile ✨</button></div>`);
  (async()=>{try{await loadWho();const l=S.roster&&S.roster.login_id;const e=document.getElementById('jw_id');if(l&&e)e.textContent=l}catch(x){}})();
  $('#jw_go').onclick=()=>onboard();
}

/* ---------- teacher: create own PIN after the sign-in link ---------- */
function tPinGate(cb){
  $('#chrome').innerHTML='';const t=S.t,first=String(t.name||'').split(' ')[0];
  $('#app').innerHTML=`<div class="view stag" style="padding-top:8vh;text-align:center"><img class="logoimg" src="logo_white.png" alt="Excel" style="width:min(220px,58vw);margin:0 auto 14px"><div class="card pop glow" style="text-align:left"><div class="mut sm">Teacher sign-in</div><h2 style="margin:2px 0 6px;font-size:24px">Hi ${E(first)} 👋 Create your own PIN</h2><p class="mut sm" style="margin:0 0 12px">You will use your ID <b>${E(t.id)}</b> and this PIN every time. Your classes and students are already waiting for you.</p><span class="lbl">New PIN (6 digits or more)</span><input id="tg1" type="password" inputmode="numeric" class="inp" autocomplete="new-password" placeholder="••••••"><span class="lbl">Type it again</span><input id="tg2" type="password" inputmode="numeric" class="inp" autocomplete="new-password" placeholder="••••••"><button class="btn full" id="tgo" style="margin-top:16px">Save my PIN</button><p class="mut sm" id="tge" style="color:#fca5a5;margin:10px 0 0"></p></div></div>`;
  $('#tgo').onclick=async()=>{const a=$('#tg1').value,b=$('#tg2').value,e=$('#tge');if(a.length<6){e.textContent='Use at least 6 characters.';return}if(a!==b){e.textContent='The two PINs do not match.';return}if(/^(.)\1+$/.test(a)||a==='123456'){e.textContent='That one is too easy to guess. Pick another.';return}
    $('#tgo').disabled=true;const r=await SB.auth.updateUser({password:a});if(r.error){e.textContent=r.error.message;$('#tgo').disabled=false;return}try{await rpc('t_pin_done')}catch(x){}S.t.pin_changed=true;LS.set('lastid2',S.t.id);buzz(20);toast('PIN saved. Use ID '+S.t.id+' + this PIN on any phone');cb()};
}

/* ---------- student: classmates tab ---------- */
async function classmatesTab(el){
  let d,fr=[];
  try{d=await rpc('class_mates');fr=(await rpc('my_friends'))||[]}catch(e){el.innerHTML='<div class="card">'+E(e.message)+'</div>';return}
  const fm={};fr.forEach(f=>fm[f.student_id]=f);const ms=d.mates||[],joined=ms.filter(m=>m.joined).length+1;
  const btn=m=>{if(!m.joined)return'';const f=fm[m.student_id];if(f&&f.accepted)return`<button class="btn sm" data-m="${E(m.student_id)}">💬</button>`;if(f&&f.incoming)return`<button class="btn sm gold" data-ok="${E(m.student_id)}">Accept</button>`;if(f)return'<span class="chip">sent</span>';return`<button class="btn sm" data-a="${E(m.student_id)}">Add</button>`};
  el.innerHTML=`<div class="card row"><div style="font-size:34px">👩‍🏫</div><div class="grow"><b>${E(d.teacher||'Your teacher')}</b><div class="mut sm">Your teacher</div></div></div><div class="sec"><h3>Classmates</h3><span class="mut sm">${joined} of ${ms.length+1} in the app</span></div>`+
   (ms.map(m=>`<div class="card row stag" style="margin:8px 0;padding:12px;${m.joined?'':'opacity:.55'}"><span data-p="${E(m.student_id)}" style="cursor:${m.joined?'pointer':'default'}">${ava(m,46)}</span><div class="grow"><b>${E(m.name)}</b><div class="mut sm">${m.joined?'In the app':'Has not joined yet'}</div></div>${btn(m)}</div>`).join('')||'<div class="card c mut">No classmates yet.</div>');
  $$('[data-p]',el).forEach(x=>x.onclick=()=>{const m=ms.find(y=>y.student_id===x.dataset.p);if(m&&m.joined)Social.profile(x.dataset.p)});
  $$('[data-a]',el).forEach(b=>b.onclick=async()=>{b.disabled=true;const x=await SB.from('friends').insert({a:S.me.student_id,b:b.dataset.a});if(x.error&&!/duplicate/i.test(x.error.message)){b.disabled=false;return toast(x.error.message)}toast('Friend request sent 🤝');b.outerHTML='<span class="chip">sent</span>'});
  $$('[data-ok]',el).forEach(b=>b.onclick=async()=>{b.disabled=true;const x=await SB.from('friends').update({status:'accepted'}).eq('a',b.dataset.ok).eq('b',S.me.student_id);if(x.error){b.disabled=false;return toast(x.error.message)}confetti(30);toast('You are friends now 🤝');b.outerHTML='<button class="btn sm" data-m="'+E(b.dataset.ok)+'">💬</button>';$$('[data-m]',el).forEach(c=>c.onclick=()=>{const m=ms.find(y=>y.student_id===c.dataset.m);convo(c.dataset.m,m?m.name:'')})});
  $$('[data-m]',el).forEach(b=>b.onclick=()=>{const m=ms.find(y=>y.student_id===b.dataset.m);convo(b.dataset.m,m?m.name:'')});
}

/* ---------- student: Google review for 500 coins ---------- */
async function reviewClaimed(){try{return (await rpc('review_claimed'))===true}catch(e){return false}}
async function reviewSheet(){
  await T.needQR();let qr='';try{const z=qrcode(0,'M');z.addData(REVIEW_URL);z.make();qr=z.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){}
  const sh=sheet(`<div class="c"><div class="pop" style="font-size:44px">⭐</div><h3 style="margin:2px 0">Earn 500 coins</h3><p class="mut sm" style="margin:4px 0 10px">One time only. Leave a Google review with a photo for Excel Language Center (KL), then upload a screenshot of it here.</p>
  <div style="width:150px;margin:6px auto;background:#fff;border-radius:14px;padding:6px">${qr}</div><div class="mut sm" style="margin-bottom:10px">Scan with another phone, or tap the button</div>
  <a class="btn full" href="${REVIEW_URL}" target="_blank" rel="noopener" style="display:block;text-align:center">1 · Write the review</a>
  <button class="btn gold full" id="rv_up" style="margin-top:8px">2 · Upload my screenshot</button><input id="rv_f" type="file" accept="image/*" hidden>
  <button class="btn ghost full" id="rv_no" style="margin-top:8px">Maybe later</button><p class="mut sm" id="rv_e" style="color:#fca5a5;margin:8px 0 0"></p></div>`);
  $('#rv_no',sh).onclick=()=>sh.close();$('#rv_up',sh).onclick=()=>$('#rv_f',sh).click();
  $('#rv_f',sh).onchange=async function(){const f=this.files[0];if(!f)return;const b=$('#rv_up',sh);b.disabled=true;b.textContent='Uploading…';
    try{const url=await upImg(f,'review',1400);if(!url)throw new Error('Upload failed. Try again.');const r=await rpc('claim_review',{p_proof:url});if(r&&r.error)throw new Error(r.error);await refreshMe();sh.close();confetti(100);snd(780,.35);buzz([20,40,20]);toast('🎉 +500 coins! Thank you');if(S.tab==='home')homeView()}
    catch(e){b.disabled=false;b.textContent='2 · Upload my screenshot';$('#rv_e',sh).textContent=e.message}};
}
function reviewTimer(){
  if(S._rvset)return;S._rvset=1;
  setTimeout(async()=>{try{if(!S.me||S.t||document.hidden)return;if(LS.get('rv_seen','')===today())return;if(await reviewClaimed())return;if(document.querySelector('.sheet'))return;LS.set('rv_seen',today());reviewSheet()}catch(e){}},60000);
}
async function homeExtras(){
  try{const el=$('#h_ex');if(!el)return;let h='';
    const [cm,rc]=await Promise.all([rpc('class_mates').catch(()=>null),reviewClaimed()]);
    if(cm&&cm.mates&&cm.mates.length)h+=`<div class="card row" id="h_cm" style="margin-top:12px;cursor:pointer"><div style="font-size:30px">👥</div><div class="grow"><b>Your classmates</b><div class="mut sm">${cm.mates.filter(m=>m.joined).length+1} of ${cm.mates.length+1} are in the app · add them as friends</div></div><span class="chip g">Open</span></div>`;
    if(!rc)h+=`<div class="card row pop" id="h_rv" style="margin-top:12px;cursor:pointer;background:linear-gradient(135deg,rgba(251,191,36,.25),rgba(244,114,182,.2))"><div style="font-size:30px">⭐</div><div class="grow"><b>Get 500 coins</b><div class="mut sm">Leave a Google review with a photo. One time.</div></div><span class="chip a">Earn</span></div>`;
    el.innerHTML=h;const a=$('#h_cm');if(a)a.onclick=()=>{S.tab='class';S.sub='cm';render()};const b=$('#h_rv');if(b)b.onclick=reviewSheet}catch(e){}
}
