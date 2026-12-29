/* Excel Student – teacher & principal mode (same app, different screens). Loaded before app.js. */
const SLINK='https://ademabdelli45-oss.github.io/excel-student/';
const T={
  tab:'home',timers:[],
  stop(){T.timers.forEach(clearInterval);T.timers=[];if(T.kidStop){try{T.kidStop()}catch(e){}T.kidStop=null}if(S.stop===T.stop)S.stop=null},
  link(id,pin){return SLINK+'?c='+encodeURIComponent(id)+'.'+pin},
  msg(name,id,pin,realId){return `Hi ${String(name||'').split(' ')[0]}! Your Excel account is ready.\nID: ${id}\nPIN: ${pin}\nOpen: ${T.link(realId||id,pin)}`},
  wa(text){window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank')},
  copy(text,ok){try{navigator.clipboard.writeText(text).then(()=>toast(ok||'Copied'),()=>toast('Copy not allowed here'))}catch(e){toast('Copy not allowed here')}},
  needQR(){return new Promise(res=>{if(window.qrcode)return res();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';s.onload=res;s.onerror=res;document.head.appendChild(s)})},
  jlink(c){return SLINK+'?j='+encodeURIComponent(c.id)+'.'+(c.key||'')},
  jmsg(c){return `Hi class! Join ${c.name} in the Excel Student app:\n${T.jlink(c)}\nTap the link, find your name, create a PIN, and get 300 free coins 🎁`},
  async jshow(c){await T.needQR();let q='';try{const z=qrcode(0,'M');z.addData(T.jlink(c));z.make();q=z.createSvgTag({cellSize:6,margin:2,scalable:true})}catch(e){}
    const sh=sheet(`<div class="c"><h3 style="margin:0">${E(c.name)}</h3><p class="mut sm" style="margin:4px 0 8px">Students scan this or open your link, find their name and join</p><div style="width:min(70vw,260px);margin:0 auto;background:#fff;border-radius:16px;padding:8px">${q}</div><div class="mut sm" style="word-break:break-all;margin:10px 0">${E(T.jlink(c))}</div><div class="row"><button class="btn grow" id="jl_c">Copy link</button><button class="btn ghost grow" id="jl_w">WhatsApp</button></div></div>`);
    sh.querySelector('#jl_c').onclick=()=>T.copy(T.jmsg(c),'Class message copied');sh.querySelector('#jl_w').onclick=()=>T.wa(T.jmsg(c))},
  land(){render();const cs=(S.t&&S.t.classes)||[];if(cs.length===1)T.classPage(cs[0].id,'reg')},
  async refresh(){try{const w=await rpc('t_whoami');if(w)S.t=w}catch(e){}},

  render(){
    T.stop();const _th=Object.assign({bg:'aurora'},LS.get('tth',{}));if(window.Theme)Theme.apply(_th);document.documentElement.dataset.bg=_th.bg||'aurora';document.documentElement.style.setProperty('--acc','#8b5cf6');$('.bgfx .fx').innerHTML='';
    const tabs=[['home','Home',ICON.home],['classes','Classes',ICON.class],['tools','Tools',ICON.chat],['me','Me',ICON.me]];
    const tb=t=>`<button data-t="${t[0]}" class="${T.tab===t[0]?'on':''}">${t[2]}<span>${t[1]}</span></button>`;
    $('#chrome').innerHTML=`<div class="nav">${tb(tabs[0])}${tb(tabs[1])}<button class="sc" id="fab" aria-label="Class QR"><i>${ICON.scan}</i><span>QR</span></button>${tb(tabs[2])}${tb(tabs[3])}</div>`;
    $$('.nav button[data-t]').forEach(b=>b.onclick=()=>{buzz(8);T.tab=b.dataset.t;T.render()});
    $('#fab').onclick=()=>{buzz(12);T.qr()};
    ({home:T.home,classes:T.classes,tools:T.tools,me:T.me})[T.tab]();
    T.badge();
  },
  async badge(n){try{if(n==null){if(T.nb!=null&&Date.now()-(T._bt||0)<30000)n=T.nb;else{T.bp=T.bp||rpc('staff_inbox',{p_pin:''}).finally(()=>{T.bp=null});const r=await T.bp;n=(r||[]).filter(x=>x.status==='new').length}}T.nb=n;T._bt=Date.now()}catch(e){n=T.nb||0}const b=document.querySelector('.nav button[data-t="tools"]');if(!b)return;let d=b.querySelector('.bdg');if(!n){if(d)d.remove();const o=document.querySelector('#tt [data-s="ib"] .bdg2');if(o)o.remove();return}if(!d){d=document.createElement('i');d.className='bdg';b.appendChild(d)}d.textContent=n>9?'9+':n;const ib=document.querySelector('#tt [data-s="ib"]');if(ib){let e=ib.querySelector('.bdg2');if(!e){e=document.createElement('i');e.className='bdg2';ib.appendChild(e)}e.textContent=n>9?'9+':n}},

  /* ---------- home ---------- */
  home(){
    const t=S.t,cs=t.classes||[],dow=new Date().getDay();
    const today=cs.filter(c=>c.days&&c.days.length&&c.days.map(x=>x%7).includes(dow));
    const list=(today.length?today:cs.slice(0,6));
    const stu=cs.reduce((a,c)=>a+(c.n||0),0);
    wrap(`<div class="card glow" style="background:linear-gradient(135deg,rgba(76,183,165,.25),rgba(139,92,246,.25));margin-bottom:12px"><div class="mut sm">${greet()}</div><h1 style="font-size:26px;margin:2px 0">${E(t.name)}</h1><div class="row wrap" style="margin-top:6px"><span class="chip ${t.role==='admin'?'v':'g'}">${t.role==='admin'?'Principal':'Teacher'}</span><span class="chip">ID ${E(t.id)}</span></div></div>
    <div class="stats" style="margin-bottom:14px"><div class="stat"><b>${cs.length}</b><span>Classes</span></div><div class="stat"><b>${stu}</b><span>Students</span></div><div class="stat"><b>${DN[dow]}</b><span>Today</span></div></div>
    <div class="row" style="margin-bottom:14px"><button class="btn grow" id="h_att">Take attendance</button><button class="btn ghost grow" id="h_qr">Open class QR</button></div>
    <div class="row" style="margin-bottom:14px"><button class="btn grow" id="h_sk" style="background:linear-gradient(135deg,#ffb300,#fb8c00);color:#222">🎒 Scan camp kids</button></div>
    ${cs.length?`<div class="card row" id="h_jl" style="margin-bottom:14px;cursor:pointer;background:linear-gradient(135deg,rgba(251,191,36,.22),rgba(76,183,165,.22))"><div style="font-size:30px">📲</div><div class="grow"><b>Give your students their link</b><div class="mut sm">${cs.reduce((a,c)=>a+(c.joined||0),0)} of ${stu} have joined the app</div></div><span class="chip a">Share</span></div>`:''}
    <h3 style="margin:6px 2px 8px">${today.length?'Today’s classes':'Your classes'}</h3>`+
    (list.map(c=>`<div class="card row" data-c="${E(c.id)}" style="margin:8px 0;cursor:pointer"><div class="grow"><b>${E(c.name)}</b><div class="mut sm">${c.n||0} students${c.start?' · '+E(String(c.start).slice(0,5)):''}${t.role==='admin'&&c.teacher?' · '+E(c.teacher):''}</div></div><span class="chip">Open</span></div>`).join('')||'<div class="card c">No classes assigned to you yet.</div>'));
    $$('[data-c]').forEach(b=>b.onclick=()=>T.classPage(b.dataset.c,'reg'));
    const jb=$('#h_jl');if(jb)jb.onclick=()=>{if(cs.length===1)T.jshow(cs[0]);else{T.tab='classes';T.render()}};$('#h_att').onclick=()=>{T.tab='classes';T.render()};$('#h_qr').onclick=T.qr;$('#h_sk').onclick=T.scanKid;
  },

  /* ---------- classes ---------- */
  classes(){
    const cs=S.t.classes||[];
    wrap(`<h2 style="margin:6px 2px 10px">${S.t.role==='admin'?'All classes':'My classes'}</h2><input id="cq" class="inp" placeholder="Search class" style="margin-bottom:10px"><div id="cl"></div>`);
    const draw=()=>{const q=$('#cq').value.toLowerCase();$('#cl').innerHTML=cs.filter(c=>!q||(c.name+' '+(c.teacher||'')).toLowerCase().includes(q)).map(c=>`<div class="card row" data-c="${E(c.id)}" style="margin:8px 0;cursor:pointer"><div class="grow"><b>${E(c.name)}</b><div class="mut sm">${c.n||0} students${S.t.role==='admin'&&c.teacher?' · Teacher '+E(c.teacher):''}</div></div><span class="chip">${c.joined||0}/${c.n||0}</span><button class="btn sm ghost" data-l="${E(c.id)}" aria-label="Share link">📲</button></div>`).join('')||'<div class="card c">No classes found.</div>';$$('[data-c]').forEach(b=>b.onclick=ev=>{const l=ev.target.closest('[data-l]');if(l){ev.stopPropagation();T.jshow(cs.find(x=>x.id===l.dataset.l));return}T.classPage(b.dataset.c,'reg')})};
    $('#cq').oninput=draw;draw();
  },

  async classPage(id,sub){
    T.stop();const c=(S.t.classes||[]).find(x=>x.id===id)||{id,name:'Class'};T.cur=id;T.sub=sub||'reg';
    wrap(`<div class="row" style="margin:6px 0 10px"><button class="btn sm ghost" id="bk" aria-label="Back">${ICON.back}</button><div class="grow"><h2 style="font-size:20px">${E(c.name)}</h2><div class="mut sm">${S.t.role==='admin'&&c.teacher?'Teacher '+E(c.teacher)+' · ':''}${c.n||0} students</div></div></div>
    <div class="row" style="background:var(--card);border:1px solid var(--line);border-radius:18px;padding:5px;margin-bottom:12px"><button class="btn sm grow ${T.sub==='reg'?'':'ghost'}" id="s_reg" style="${T.sub==='reg'?'':'background:none;border:0'}">Register</button><button class="btn sm grow ${T.sub==='stu'?'':'ghost'}" id="s_stu" style="${T.sub==='stu'?'':'background:none;border:0'}">Students & PINs</button></div><div id="cb">${skel(4)}</div>`);
    if(c.key){const jc=document.createElement('div');jc.className='card row';jc.style.cssText='margin-bottom:12px';jc.innerHTML=`<div style="font-size:28px">📲</div><div class="grow"><b>Student sign-in link</b><div class="mut sm">${c.joined||0} of ${c.n||0} students joined</div></div><button class="btn sm" id="jl_s">Share</button>`;const cb=$('#cb');cb.parentNode.insertBefore(jc,cb.previousElementSibling);jc.querySelector('#jl_s').onclick=()=>T.jshow(c)}
    {const vc=document.createElement('div');vc.className='card row';vc.style.cssText='margin-bottom:12px';vc.innerHTML=`<div style="font-size:28px">📚</div><div class="grow"><b>Activity Time words</b><div class="mut sm" id="vw_s">Today's 8–10 words for Vocab Check</div></div><button class="btn sm" id="vw_b">Add</button>`;const cb=$('#cb');cb.parentNode.insertBefore(vc,cb.previousElementSibling);
     SB.rpc('sp_t_vocab_get',{p_class:id}).then(r=>{const d=r.data||{};if(d.today){$('#vw_s').textContent=d.today.length+' words saved for today ✓';$('#vw_b').textContent='Edit'}});
     vc.querySelector('#vw_b').onclick=async()=>{const r=await SB.rpc('sp_t_vocab_get',{p_class:id});const d=r.data||{};const cur=(d.today||[]).join('\n');
      const sh=sheet(`<div class="c"><h3 style="margin:0">Today's Activity Time words</h3><p class="mut sm" style="margin:4px 0 8px">One word per line, 8–10 words from today's lesson. Vocab Check asks each student 5 of them.</p><textarea id="vw_t" rows="10" style="width:100%;border-radius:14px;padding:12px;background:rgba(0,0,0,.25);color:inherit;border:1px solid var(--line);font:inherit;font-size:16px">${E(cur)}</textarea>${d.last&&!d.today?`<p class="mut sm">Last list (${E(d.last.day)}): ${E(d.last.words.join(', '))}</p>`:''}<button class="btn full" id="vw_save" style="margin-top:10px">Save words</button></div>`);
      sh.querySelector('#vw_save').onclick=async()=>{const words=sh.querySelector('#vw_t').value.split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);const q=await SB.rpc('sp_t_vocab_set',{p_class:id,p_words:words});const o=q.data||{};
       if(o.ok){toast('Saved '+o.n+' words ✓');$('#vw_s').textContent=o.n+' words saved for today ✓';$('#vw_b').textContent='Edit';const bg=document.querySelector('.sheetbg');if(bg)bg.click()}else toast(o.error==='need_5'?'Add at least 5 words':'Could not save: '+(o.error||(q.error&&q.error.message)||'try again'))}}}
    $('#bk').onclick=()=>{T.tab='classes';T.render()};$('#s_reg').onclick=()=>T.classPage(id,'reg');$('#s_stu').onclick=()=>T.classPage(id,'stu');
    if(T.sub==='reg')T.register(id);else T.students(id,c);
  },

  async register(id){
    const el=$('#cb');let date=localDay(),rows=[],dirty=false;
    const load=async()=>{el.innerHTML=skel(4);try{rows=await rpc('t_att_get',{p_class:id,p_date:date})}catch(e){el.innerHTML='<div class="card">'+E(e.message)+'</div>';return}dirty=false;draw()};
    const cnt=()=>{const c={P:0,L:0,A:0,E:0,x:0};rows.forEach(r=>{if(r.s)c[r.s]++;else c.x++});return c};
    const draw=()=>{const c=cnt();
      el.innerHTML=`<div class="card"><div class="row"><input id="rd" type="date" class="inp" value="${date}" style="max-width:190px"><div class="grow"></div><button class="btn sm ghost" id="rp">All present</button><button class="btn sm ghost" id="rc">Clear</button></div><div class="row wrap" style="margin-top:10px"><span class="chip g">${c.P} on time</span><span class="chip a">${c.L} late</span><span class="chip r">${c.A} absent</span><span class="chip v">${c.E} excused</span>${c.x?`<span class="chip">${c.x} not marked</span>`:''}</div></div>
      <div id="rl">${rows.map((r,i)=>`<div class="card" style="margin:8px 0;padding:12px"><div class="row"><div class="grow"><b>${E(r.name)}</b><div class="mut sm">${E(r.id)}${r.n?' · '+E(r.n):''}</div></div></div><div class="seg" data-i="${i}">${[['P','On time','g'],['L','Late','a'],['A','Absent','r'],['E','Excused','v']].map(x=>`<button data-s="${x[0]}" class="${r.s===x[0]?'on '+x[2]:''}">${x[1]}</button>`).join('')}</div></div>`).join('')||'<div class="card c">No students in this class.</div>'}</div>
      <button class="btn full" id="rs" style="margin:10px 0 4px;position:sticky;bottom:92px">${dirty?'Save attendance':'Saved ✓'}</button>`;
      $('#rd').onchange=()=>{if(dirty&&!confirm_('Discard unsaved changes?'))return;date=$('#rd').value||localDay();load()};
      $$('.seg button').forEach(b=>b.onclick=()=>{const r=rows[+b.parentNode.dataset.i];r.s=r.s===b.dataset.s?null:b.dataset.s;dirty=true;buzz(8);draw()});
      $('#rp').onclick=()=>{rows.forEach(r=>r.s='P');dirty=true;draw()};$('#rc').onclick=()=>{rows.forEach(r=>r.s=null);dirty=true;draw()};
      $('#rs').onclick=async()=>{if(!dirty)return;const b=$('#rs');b.disabled=true;b.textContent='Saving…';try{await rpc('t_att_set',{p_class:id,p_date:date,p_rows:rows.map(r=>({id:r.id,s:r.s||'',n:r.n||''}))});dirty=false;toast('Attendance saved ✅');confetti(25);draw()}catch(e){b.disabled=false;b.textContent='Save attendance';toast(e.message)}};
    };
    const confirm_=m=>window.confirm(m);
    load();
  },

  async students(id,c){
    const el=$('#cb');let L=[];
    try{L=await rpc('t_class',{p_class:id})}catch(e){el.innerHTML='<div class="card">'+E(e.message)+'</div>';return}
    try{const lm=await rpc('t_login_ids',{p_ids:L.map(s=>s.id)});const mp={};(lm||[]).forEach(x=>{mp[x.id]=x.login_id});L.forEach(s=>{s.lid=mp[s.id]||s.id})}catch(e){L.forEach(s=>{s.lid=s.id})}
    const draw=()=>{const q=($('#sq')||{}).value||'';const F=L.filter(s=>!q||(s.name+' '+s.id+' '+(s.lid||'')).toLowerCase().includes(q.toLowerCase()));
      $('#sl').innerHTML=F.map(s=>`<div class="card row" data-s="${E(s.id)}" style="margin:8px 0;padding:12px;cursor:pointer"><div class="grow"><b>${E(s.name)}</b><div class="mut sm">ID ${E(s.lid||s.id)} · PIN ${s.changed?'changed by student':E(s.pin)}</div></div>${s.pct!=null?`<span class="chip ${s.pct>=85?'g':s.pct>=70?'a':'r'}">${s.pct}%</span>`:''}<span class="chip ${s.claimed?'g':'a'}">${s.claimed?'active':'not yet'}</span></div>`).join('')||'<div class="card c">No students.</div>';
      $$('#sl [data-s]').forEach(b=>b.onclick=()=>T.student(b.dataset.s))};
    if(!document.body.contains(el)||T.cur!==id)return;el.innerHTML=`<div class="card"><input id="sq" class="inp" placeholder="Search name or ID"><div class="row wrap" style="margin-top:10px"><span class="chip">${L.length} students · ${L.filter(s=>s.claimed).length} signed in</span></div><div class="row wrap" style="margin-top:10px"><button class="btn sm" id="pc">Print login cards</button><button class="btn sm ghost" id="cp">Copy ID & PIN list</button></div><div class="mut sm" style="margin-top:8px">Tap a student for their full profile, WhatsApp login message and PIN reset.</div></div><div id="sl" style="margin-top:8px"></div>`;
    $('#sq').oninput=draw;draw();
    $('#cp').onclick=()=>T.copy(L.map(s=>[s.name,s.lid||s.id,s.changed?'(changed)':s.pin].join('\t')).join('\n'),'List copied — paste into Sheets');
    $('#pc').onclick=async()=>{await T.needQR();T.cards(L,c.name)};
  },

  cards(L,title){
    wrap(`<div class="row noprint" style="margin:6px 0 10px"><button class="btn sm ghost" id="bk">${ICON.back}</button><h2 class="grow">Login cards · ${E(title||'')}</h2><button class="btn sm" id="pr">Print</button></div><div class="mut sm noprint" style="margin-bottom:10px">Students who changed their password are skipped — reset their PIN first if they need a new card.</div><div class="pcards">${L.filter(s=>!s.changed).map(s=>{let q='';try{const z=qrcode(0,'M');z.addData(T.link(s.id,s.pin));z.make();q=z.createSvgTag({cellSize:4,margin:0,scalable:true})}catch(e){}return `<div class="card pcard" style="padding:14px;text-align:center;margin-bottom:10px"><img src="logo_navy.png" style="width:150px;display:block;margin:0 auto 8px"><b style="font-size:16px">${E(s.name)}</b><div class="mut sm">${E(title||'')}</div><div style="width:130px;margin:8px auto">${q}</div><div class="sm">Scan to sign in to Excel Student</div><div class="sm"><b>ID ${E(s.lid||s.id)}</b> · PIN <b>${E(s.pin)}</b></div></div>`}).join('')}</div>`);
    $('#bk').onclick=()=>T.classPage(T.cur,'stu');$('#pr').onclick=()=>window.print();
  },

  async student(id){
    T.stop();wrap(`<div class="row" style="margin:6px 0 10px"><button class="btn sm ghost" id="bk">${ICON.back}</button><h2 class="grow">Student</h2></div>${skel(3)}`);$('#bk').onclick=()=>T.classPage(T.cur,'stu');
    let d;try{d=await rpc('t_student',{p_id:id});try{const lm=await rpc('t_login_ids',{p_ids:[id]});d.lid=(lm&&lm[0]&&lm[0].login_id)||d.id}catch(e){d.lid=d.id}}catch(e){wrap(`<div class="card">${E(e.message)}</div><button class="btn full" id="bk2" style="margin-top:12px">Back</button>`);$('#bk2').onclick=()=>T.classPage(T.cur,'stu');return}
    const priv=!!d.private;const tabs=[['at','Attendance'],['tr','Trackers'],['rp','Exams'],['hi','History'],['bh','Behaviour']].filter(x=>!(priv&&x[0]==='tr'));const sub=(priv&&T.ssub==='tr')?'at':(T.ssub||'at');
    const pinH=d.changed?`<span class="chip a">Student changed the password</span>`:`<span class="chip">PIN <b style="font-family:var(--disp);letter-spacing:2px">${E(d.pin)}</b></span>`;
    const att=d.att||{};
    wrap(`<div class="row" style="margin:6px 0 10px"><button class="btn sm ghost" id="bk">${ICON.back}</button><h2 class="grow" style="font-size:20px">${E(d.name)}</h2></div>
    <div class="card glow" style="margin-bottom:12px;background:linear-gradient(135deg,rgba(76,183,165,.22),rgba(139,92,246,.22))"><div class="mut sm">${E(d.class||'')}${d.teacher?' · Teacher '+E(d.teacher):''}</div><div class="row wrap" style="margin:8px 0"><span class="chip">ID <b>${E(d.lid||d.id)}</b></span>${pinH}<span class="chip ${d.claimed?'g':'a'}">${d.claimed?'signed in before':'not signed in yet'}</span>${priv?'<span class="chip v">Private · attendance only</span>':''}</div>${(d.linked||[]).length?`<div class="row wrap" style="margin:0 0 8px"><span class="mut sm">Same student:</span>${d.linked.map(x=>`<button class="chip g" data-lk="${E(x.id)}" style="border:0;cursor:pointer">${E(x.name)} · ${E(x.class||'')} ✕</button>`).join('')}</div>`:''}
    <div class="row wrap"><button class="btn sm" id="wa">WhatsApp login</button><button class="btn sm ghost" id="cl">Copy login</button><button class="btn sm ghost red" id="rs">Reset PIN</button></div><div class="row wrap" style="margin-top:8px"><button class="btn sm ghost" id="ed">✏️ Edit name</button><button class="btn sm ghost" id="lk">🔗 Link account</button></div></div>
    <div class="stats ${priv?'s3':'s4'}" style="margin-bottom:12px"><div class="stat"><b style="color:${Prog.pctc(att.pct)}">${att.pct==null?'—':att.pct+'%'}</b><span>Attendance</span></div><div class="stat"><b>${Prog.examAvg(d)==null?'—':Prog.examAvg(d)+'%'}</b><span>Exam avg</span></div>${priv?'':`<div class="stat"><b>${Prog.trkPct(d)==null?'—':Prog.trkPct(d)+'%'}</b><span>Trackers</span></div>`}<div class="stat"><b>${(d.strikes||[]).length}</b><span>Strikes</span></div></div>
    <div class="row" id="ct" style="overflow:auto;padding-bottom:6px">${tabs.map(t=>`<button class="btn sm ${t[0]===sub?'':'ghost'}" data-s="${t[0]}" style="white-space:nowrap">${t[1]}</button>`).join('')}</div><div id="sb" style="margin-top:10px"></div>`);
    $('#bk').onclick=()=>T.classPage(T.cur,'stu');
    $$('#ct button').forEach(b=>b.onclick=()=>{T.ssub=b.dataset.s;T.student(id)});
    const body={at:()=>Prog.attH(d),tr:()=>Prog.trkH(d),rp:()=>Prog.rpH(d),hi:()=>Prog.hiH(d),bh:()=>T.behH(d)}[sub]();$('#sb').innerHTML=body;animate();
    $('#ed').onclick=()=>{const sh=sheet(`<div class="c"><h3 style="margin:0 0 8px">Edit student</h3><span class="lbl" style="margin-top:0">Name</span><input id="en" class="inp" maxlength="80" value="${E(d.name)}"><div class="row" style="margin-top:12px"><button class="btn grow" id="es">Save</button><button class="btn ghost grow" id="ec">Cancel</button></div></div>`);sh.querySelector('#ec').onclick=()=>sh.close();sh.querySelector('#es').onclick=async()=>{const n=sh.querySelector('#en').value.trim();if(!n){toast('Type a name');return}try{await rpc('t_student_edit',{p_id:id,p_name:n});sh.close();toast('Saved ✅');T.student(id)}catch(e){toast(e.message)}}};
    $('#lk').onclick=()=>{const sh=sheet(`<div class="c"><h3 style="margin:0 0 4px">Link account</h3><p class="mut sm" style="margin:0 0 8px">Same student with another name or class (for example a private class). Search the other name.</p><input id="lq" class="inp" placeholder="Search name or ID"><div id="lr" style="margin-top:8px"></div></div>`);let tm;sh.querySelector('#lq').oninput=e=>{clearTimeout(tm);const q=e.target.value.trim();tm=setTimeout(async()=>{if(q.length<2){sh.querySelector('#lr').innerHTML='';return}try{const r=(await rpc('t_find_student',{p_q:q})).filter(x=>x.id!==id);sh.querySelector('#lr').innerHTML=r.map(x=>`<div class="card row" data-o="${E(x.id)}" style="margin:6px 0;padding:10px;cursor:pointer"><b class="grow">${E(x.name)}</b><span class="mut sm">${E(x.class||'')}</span></div>`).join('')||'<div class="mut sm">No one found</div>';sh.querySelectorAll('[data-o]').forEach(b=>b.onclick=async()=>{try{await rpc('t_link_students',{p_a:id,p_b:b.dataset.o});sh.close();toast('Linked ✅');T.student(id)}catch(x){toast(x.message)}})}catch(x){toast(x.message)}},300)}};
    $$('[data-lk]').forEach(b=>b.onclick=async()=>{if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='Tap to unlink '+b.textContent.replace(' ✕','');setTimeout(()=>T.student(id),3500);return}try{await rpc('t_unlink_student',{p_id:id});toast('Unlinked');T.student(id)}catch(e){toast(e.message)}});
    $('#wa').onclick=()=>T.wa(T.msg(d.name,d.lid||d.id,d.pin,d.id));$('#cl').onclick=()=>T.copy(T.msg(d.name,d.lid||d.id,d.pin,d.id),'Login message copied');
    $('#rs').onclick=async()=>{const b=$('#rs');if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='Tap again to confirm';setTimeout(()=>{b.dataset.arm='';b.textContent='Reset PIN'},4000);return}
      try{const pw=await rpc('t_reset_pin',{p_id:id});toast('New PIN '+pw);T.student(id)}catch(e){toast(e.message)}};
  },
  behH(d){
    const s=d.strikes||[],w=d.warns||[];const K={late:'Late',absent:'Absent',behaviour:'Behaviour',homework:'Homework'};
    return (w.length?`<h3 style="margin:2px 2px 6px">Warnings</h3>`+w.map(x=>`<div class="card row" style="margin:6px 0;padding:12px"><div class="grow"><b>${E(K[x.r]||x.r||'Warning')}</b><div class="mut sm">${E(x.d?Prog.fd(x.d):'')}${x.c?' · '+x.c+' strikes':''}</div></div><span class="chip r">Warning</span></div>`).join(''):'')+
    `<h3 style="margin:14px 2px 6px">Strikes · ${s.length}</h3>`+(s.map(x=>`<div class="card row" style="margin:6px 0;padding:12px"><div class="grow"><b>${E(K[x.k]||x.k||'Strike')}</b><div class="mut sm">${E(x.d?Prog.fd(x.d):'')}${x.n?' · '+E(x.n):''}</div></div></div>`).join('')||'<div class="card c">No strikes. 🎉</div>');
  },

  /* ---------- class QR (live attendance) ---------- */

  /* ---------- Winter Camp: teacher scans a kid's QR, attendance goes into the Teacher Hub ---------- */
  async scanKid(){
    loadQR();T.stop();let mode='P',busy=false,live=true,stream;const HUB='https://script.google.com/macros/s/AKfycbxlgwpxxBPhaGgZV3VqCb1tvREzp3LhQFg1IfJs9VO3vAgoekH_ew-vgdfKsqkvyashcw/exec',KEY='cscf72239ccaa086439a05bb02',log=[];
    wrap(`<div class="row" style="margin:6px 0 10px"><button class="btn sm ghost" id="bk" aria-label="Back">${ICON.back}</button><h2 class="grow">Scan camp kids</h2></div>
    <div class="row" style="margin-bottom:10px"><button class="btn grow" id="m_p">Present</button><button class="btn ghost grow" id="m_l">Late</button></div>
    <div class="scanbox"><video id="cam" playsinline muted></video><i class="cn a"></i><i class="cn b"></i><i class="cn c"></i><i class="cn d"></i></div>
    <div id="sr" class="card" style="margin-top:12px;text-align:center;min-height:64px"><span class="mut">Point the camera at a kid's QR card</span></div>
    <div id="sl" style="margin-top:8px"></div>`);
    S.stop=T.kidStop=()=>{live=false;try{stream&&stream.getTracks().forEach(x=>x.stop())}catch(e){}};
    const setMode=m=>{mode=m;$('#m_p').className='btn grow'+(m==='P'?'':' ghost');$('#m_l').className='btn grow'+(m==='L'?'':' ghost')};setMode('P');
    $('#m_p').onclick=()=>setMode('P');$('#m_l').onclick=()=>setMode('L');$('#bk').onclick=()=>{S.stop();T.render()};
    const show=r=>{if(!live||!$('#sr'))return;if(!r.ok&&/not found/i.test(r.error||''))r.error='Not an Excel camp card';$('#sr').innerHTML=r.ok?`<div style="font-size:44px">${r.again?'👍':r.status==='L'?'🕘':'✅'}</div><b style="font-size:20px">${E(r.name)}</b><div class="mut sm">${E(r.cls)} · ${r.again?'already marked '+(r.status==='L'?'late':'present'):(r.status==='L'?'Late':'Present')} · ${E(r.at||'')}</div>`:`<div style="font-size:36px">⚠️</div><b>${E(r.error||'Not found')}</b>${r.name?'<div class="mut sm">'+E(r.name)+'</div>':''}`;
      if(r.ok&&!r.again){log.unshift(r);$('#sl').innerHTML=log.slice(0,8).map(x=>`<div class="card row" style="margin:6px 0;padding:10px"><b class="grow">${E(x.name)}</b><span class="chip ${x.status==='L'?'a':'g'}">${x.status==='L'?'Late':'Present'}</span></div>`).join('')}};
    async function done(raw){if(busy||!raw)return;let tok='';try{const u=new URL(raw);tok=u.searchParams.get('t')||''}catch(e){tok=/^[0-9a-f]{20,40}$/i.test(String(raw).trim())?String(raw).trim():''}if(!tok){if(done.b!==raw||Date.now()-(done.bt||0)>4000){done.b=raw;done.bt=Date.now();show({ok:false,error:'This is not a camp badge'});snd(200,.25)}return}if(tok===done.l&&Date.now()-done.t<6000)return;done.l=tok;done.t=Date.now();busy=true;if($('#sr'))$('#sr').innerHTML='<span class="mut">Checking…</span>';
      try{buzz(20);const u=HUB+'?api=campscan&key='+KEY+'&t='+encodeURIComponent(tok)+'&st='+mode+'&by='+encodeURIComponent((S.t&&S.t.name)||'Teacher');const r=await (await fetch(u)).json();if(!live)return;show(r);snd(r.ok?(mode==='L'?330:660):200,.25);buzz(r.ok?[30,60,30]:[80])}catch(e){show({ok:false,error:'No connection to the Hub, try again'})}
      setTimeout(()=>busy=false,1800)}
    try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});if(!live){stream.getTracks().forEach(x=>x.stop());return}const vid=$('#cam');vid.srcObject=stream;await vid.play();const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
      (function tick(){if(!live)return;if(vid.readyState>=2&&vid.videoWidth){const w=480,h=Math.round(480*vid.videoHeight/vid.videoWidth);cv.width=w;cv.height=h;cx.drawImage(vid,0,0,w,h);const q=typeof jsQR==='function'?jsQR(cx.getImageData(0,0,w,h).data,w,h):null;if(q&&q.data&&!busy)done(q.data)}setTimeout(tick,160)})();
    }catch(e){toast('Camera blocked. Allow the camera and try again.')}
  },
  async qr(){
    T.stop();T.tab='qr';const cs=S.t.classes||[];$('#chrome').querySelectorAll('.nav button[data-t]').forEach(b=>b.classList.remove('on'));
    wrap(`<h2 style="margin:6px 2px 10px">Class QR attendance</h2><div class="card"><span class="lbl" style="margin-top:0">Class</span><select id="cl" class="inp">${cs.map(c=>`<option value="${E(c.id)}">${E(c.name)}</option>`).join('')}</select><span class="lbl">Late after (minutes)</span><input id="lt" type="number" class="inp" value="10" min="1" max="60"><button id="op" class="btn full" style="margin-top:14px">Open class & show QR</button><div class="mut sm" style="margin-top:10px">Students scan this code inside their Excel app. It changes every 30 seconds so it can’t be shared. Scans are saved straight into the register.</div></div>`);
    $('#op').onclick=async()=>{const ob=$('#op');if(ob.disabled)return;ob.disabled=true;try{const sid=await rpc('staff_open',{p_pin:'',p_class:$('#cl').value,p_late:Math.min(60,Math.max(1,parseInt($('#lt').value)||10))});await T.needQR();T.live(sid,$('#cl').selectedOptions[0].textContent)}catch(e){ob.disabled=false;toast(e.message)}};
  },
  live(sid,name){
    T.stop();wrap(`<div class="row" style="margin:6px 0 10px"><div class="grow"><h2 style="font-size:20px">${E(name)}</h2><div class="mut sm">Live attendance</div></div><button class="btn sm red" id="cx">Close class</button></div>
    <div class="card c"><div class="qrw" id="qr" style="margin:0 auto"></div><div class="mut sm" style="margin-top:10px">Refreshes every 30s · scan inside the Excel app</div><div class="big" id="cd" style="font-family:var(--disp);font-size:30px">30</div><button class="btn sm ghost" id="fs">Fullscreen</button></div>
    <div class="row" style="margin:14px 0 6px"><h3 class="grow">Students</h3><span class="chip" id="cnt"></span></div><div id="lv"></div>`);
    let lastTok='',left=0;
    $('#cx').onclick=async()=>{try{await rpc('staff_close',{p_pin:'',p_sid:sid});toast('Class closed');T.stop();T.qr()}catch(e){toast(e.message)}};
    $('#fs').onclick=()=>{const e=$('#qr');(e.requestFullscreen||function(){}).call(e)};
    let qb=0,lb=0,qs=0,lastH='';const q=async()=>{if(qb||document.hidden)return;qb=1;try{const r=await rpc('staff_qr',{p_pin:'',p_sid:sid});left=r.left;if(r.token!==lastTok){lastTok=r.token;const z=qrcode(0,'M');z.addData(r.token);z.make();$('#qr').innerHTML=z.createSvgTag({cellSize:7,margin:0,scalable:true});const sv=$('#qr svg');if(sv){sv.style.width='min(72vw,320px)';sv.style.height='auto'}}}catch(e){}finally{qb=0}};
    const lv=async()=>{if(lb||document.hidden)return;lb=1;try{const r=await rpc('staff_live',{p_pin:'',p_sid:sid});const p=r.filter(x=>x.status==='present').length,l=r.filter(x=>x.status==='late').length;$('#cnt').textContent=p+' on time · '+l+' late · '+(r.length-p-l)+' waiting';
      const hh=JSON.stringify(r);if(hh===lastH)return;if(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#lv'))return;lastH=hh;$('#lv').innerHTML=r.map(s=>{const c=s.status==='present'?'g':s.status==='late'?'a':s.status==='absent'?'r':'';return `<div class="card row" style="margin:6px 0;padding:10px"><div class="grow"><b>${E(s.name)}</b><div class="mut sm">${E(s.id)}${s.absent_ok?' · excused':''}${s.joined?'':' · not signed in yet'}</div></div><span class="chip ${c}">${E(s.status)}</span><select data-m="${E(s.id)}" class="inp" style="width:auto;padding:6px"><option value="">mark…</option><option>present</option><option>late</option><option>absent</option><option value="waiting">clear</option></select></div>`}).join('');
      $$('#lv [data-m]').forEach(s=>s.onchange=async()=>{if(!s.value)return;try{await rpc('staff_mark',{p_pin:'',p_sid:sid,p_student:s.dataset.m,p_status:s.value});lastH='';lv()}catch(e){toast(e.message)}})}catch(e){}finally{lb=0}};
    q();lv();T.timers.push(setInterval(()=>{left=Math.max(0,left-1);const c=$('#cd');if(c)c.textContent=left;if(left<=1&&!qs){qs=1;setTimeout(()=>{qs=0;q()},1100)}},1000),setInterval(q,8000),setInterval(lv,4000));S.stop=T.stop;
  },

  /* ---------- tools ---------- */
  tools(){
    const tabs=[['ab','Absences'],['hw','Homework'],['ib','Inbox'],['ev','Events'],['fd','Find student']];const sub=T.tsub||'ab';
    wrap(`<h2 style="margin:6px 2px 10px">Tools</h2><div class="row" id="tt" style="overflow:auto;padding-bottom:6px">${tabs.map(t=>`<button class="btn sm ${t[0]===sub?'':'ghost'}" data-s="${t[0]}" style="white-space:nowrap">${t[1]}</button>`).join('')}</div><div id="bd" style="margin-top:10px">${skel(3)}</div>`);
    $$('#tt button').forEach(b=>b.onclick=()=>{T.tsub=b.dataset.s;T.tools()});
    T.badge(T.nb);
    T.tk=(T.tk||0)+1;$('#bd').dataset.k=T.tk;
    ({ab:T.absTab,hw:T.hwTab,ib:T.inboxTab,ev:T.evTab,fd:T.findTab})[sub]();
  },
  async absTab(){const k=T.tk;const r=await rpc('staff_absences',{p_pin:''}).catch(e=>{if($('#bd')&&$('#bd').dataset.k==String(k))$('#bd').innerHTML='<div class="card c">'+E(e.message)+'<br><button class="btn sm" style="margin-top:8px" onclick="T.absTab()">Retry</button></div>';return null});if(!r||!$('#bd')||$('#bd').dataset.k!=String(k))return;
    $('#bd').innerHTML=(r||[]).map(a=>`<div class="card" style="margin:8px 0"><div class="row"><div class="grow"><b>${E(a.student||a.sid)}</b> · ${E(a.date||a.on_date)}<div class="mut sm">${E(a.reason)}</div></div><span class="chip ${a.status==='approved'?'g':a.status==='declined'?'r':'a'}">${E(a.status)}</span></div>${a.status==='pending'?`<div class="row" style="margin-top:8px"><button class="btn sm" data-y="${a.id}">Approve</button><button class="btn sm red" data-n="${a.id}">Decline</button></div>`:''}</div>`).join('')||'<div class="card c">No absence requests.</div>';
    $$('[data-y],[data-n]').forEach(b=>b.onclick=async()=>{if(b.disabled)return;$$('[data-y],[data-n]').forEach(x=>x.disabled=true);try{await rpc('staff_decide',{p_pin:'',p_id:+(b.dataset.y||b.dataset.n),p_status:b.dataset.y?'approved':'declined'});T.absTab()}catch(e){$$('[data-y],[data-n]').forEach(x=>x.disabled=false);toast(e.message)}})},
  async hwTab(){const cs=S.t.classes||[];
    $('#bd').innerHTML=`<div class="card"><select id="hc" class="inp">${cs.map(c=>`<option value="${E(c.id)}">${E(c.name)}</option>`).join('')}</select><input id="ht" class="inp" placeholder="Title" style="margin-top:8px"><textarea id="hb" class="inp" rows="3" placeholder="Instructions" style="margin-top:8px"></textarea><input id="hd" type="date" class="inp" style="margin-top:8px"><button id="ha" class="btn full" style="margin-top:10px">Post homework</button></div><div id="hl" style="margin-top:10px"></div>`;
    const ls=async()=>{let r=await rpc('staff_hw_list',{p_pin:''}).catch(e=>{toast(e.message);return[]});if(S.t.role!=='admin'){const ids=(S.t.classes||[]).map(c=>c.id);r=(r||[]).filter(h=>ids.includes(h.class||h.class_id))}$('#hl').innerHTML=(r||[]).map(h=>`<div class="card row" style="margin:6px 0"><div class="grow"><b>${E(h.title)}</b><div class="mut sm">${E(h.class||h.class_id)} · due ${E(h.due||'-')}${h.done!=null?' · '+h.done+' done':''}</div></div><button class="btn sm red" data-d="${h.id}">Delete</button></div>`).join('');$$('[data-d]').forEach(b=>b.onclick=async()=>{if(b.disabled)return;if(!confirm('Delete this homework for the whole class?'))return;b.disabled=true;try{await rpc('staff_hw_del',{p_pin:'',p_id:+b.dataset.d});ls()}catch(e){b.disabled=false;toast(e.message)}})};
    $('#ha').onclick=async()=>{const hb=$('#ha');if(hb.disabled)return;const t=$('#ht').value.trim().slice(0,120);if(!t){toast('Add a title');return}if(!$('#hc').value){toast('Pick a class');return}const dd=$('#hd').value;if(dd&&dd<localDay()){toast('Due date is in the past');return}hb.disabled=true;try{await rpc('staff_hw_add',{p_pin:'',p_class:$('#hc').value,p_title:t,p_body:$('#hb').value.slice(0,2000),p_due:dd||null,p_file:null});toast('Posted ✅');$('#ht').value='';$('#hb').value='';$('#hd').value='';ls()}catch(e){toast(e.message)}finally{hb.disabled=false}};ls()},
  async inboxTab(){const k=T.tk;const r=await rpc('staff_inbox',{p_pin:''}).catch(e=>{if($('#bd')&&$('#bd').dataset.k==String(k))$('#bd').innerHTML='<div class="card c">'+E(e.message)+'<br><button class="btn sm" style="margin-top:8px" onclick="T.inboxTab()">Retry</button></div>';return null});if(!r||!$('#bd')||$('#bd').dataset.k!=String(k))return;T._bt=0;
    T.badge((r||[]).filter(x=>x.status==='new').length);$('#bd').innerHTML=(r||[]).map(x=>`<div class="card" style="margin:8px 0"><div class="row"><b class="grow">${E(x.student)} · ${E(x.kind)}</b><span class="chip ${x.status==='new'?'a':'g'}">${E(x.status)}</span></div><p style="margin:6px 0">${E(x.body)}</p>${x.status==='new'?`<button class="btn sm" data-hs="${E(x.src)}" data-i="${x.id}">Mark handled</button>`:''}</div>`).join('')||'<div class="card c">Inbox empty. 🎉</div>';
    $$('[data-hs]').forEach(b=>b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await rpc('staff_inbox_set',{p_pin:'',p_src:b.dataset.hs,p_id:+b.dataset.i,p_status:'done'});const c=b.closest('.card'),ch=c&&c.querySelector('.chip');if(ch){ch.className='chip g';ch.textContent='done'}b.remove();T.badge(Math.max(0,(T.nb||1)-1))}catch(e){b.disabled=false;toast(e.message)}})},
  evTab(){const cs=S.t.classes||[];
    $('#bd').innerHTML=`<div class="card"><select id="ec" class="inp"><option value="all">All classes</option>${cs.map(c=>`<option value="${E(c.id)}">${E(c.name)}</option>`).join('')}</select><input id="et" class="inp" placeholder="Event title" style="margin-top:8px"><input id="ed" type="date" class="inp" style="margin-top:8px"><select id="ek" class="inp" style="margin-top:8px"><option>event</option><option>exam</option><option>holiday</option></select><button id="ea" class="btn full" style="margin-top:10px">Add to calendar</button></div>`;
    $('#ea').onclick=async()=>{if(!$('#et').value.trim()||!$('#ed').value){toast('Add a title and date');return}try{await rpc('staff_event_add',{p_pin:'',p_class:$('#ec').value,p_title:$('#et').value,p_date:$('#ed').value,p_kind:$('#ek').value});toast('Added 🗓️');$('#et').value=''}catch(e){toast(e.message)}}},
  findTab(){
    $('#bd').innerHTML=`<input id="fq" class="inp" placeholder="Type a name or ID (e.g. EX017)"><div id="fl" style="margin-top:10px"></div>`;let tm;
    $('#fq').oninput=()=>{clearTimeout(tm);tm=setTimeout(async()=>{const q=$('#fq').value.trim();if(q.length<2){$('#fl').innerHTML='';return}
      try{const r=await rpc('t_find',{p_q:q});$('#fl').innerHTML=r.map(s=>`<div class="card row" data-s="${E(s.id)}" data-c="${E(s.class_id||'')}" style="margin:6px 0;padding:12px;cursor:pointer"><div class="grow"><b>${E(s.name)}</b><div class="mut sm">${E(s.id)} · ${E(s.class||'')}</div></div><span class="chip">Open</span></div>`).join('')||'<div class="card c">Nobody found.</div>';
        $$('#fl [data-s]').forEach(b=>b.onclick=()=>{T.cur=null;T.cur=(S.t.classes.find(c=>c.name===(r.find(x=>x.id===b.dataset.s)||{}).class)||{}).id||(S.t.classes[0]||{}).id;T.ssub='at';T.student(b.dataset.s)})}catch(e){$('#fl').innerHTML='<div class="card">'+E(e.message)+'</div>'}},300)};
  },

  /* ---------- me ---------- */
  me(){
    const t=S.t;
    wrap(`<div class="card c" style="margin-bottom:12px"><div style="width:84px;height:84px;margin:0 auto 10px;border-radius:50%;background:var(--grad);display:grid;place-items:center;font-family:var(--disp);font-size:34px;color:#fff">${E(t.name.slice(0,1))}</div><h2>${E(t.name)}</h2><div class="mut">${t.role==='admin'?'Principal':'Teacher'} · ID ${E(t.id)}</div></div>
    <button class="btn full" id="tth" style="margin-bottom:10px">🎨 Themes & design</button><p class="mut sm c" style="margin:-4px 0 12px">Teachers can switch to any theme, scene, font or effect, free.</p>${t.role==='admin'?`<button class="btn full" id="tp" style="margin-bottom:10px">Teachers & PINs</button>`:''}<button class="btn ghost full" id="pw">Change password</button><button class="btn ghost full" id="so" style="margin-top:10px">Sign out</button><p class="mut sm c" style="margin-top:16px">Excel Language Center · teacher mode. The Hub stays available for manual attendance.</p>`);
    if($('#tp'))$('#tp').onclick=T.teachers;
    $('#tth').onclick=()=>{if(window.Theme)Theme.worlds();const cur=Object.assign({bg:'aurora',font:'outfit',fx:'none',tx:'plain'},LS.get('tth',{})),nm=s=>s.charAt(0).toUpperCase()+s.slice(1),F=(window.Theme&&Theme.FONTS)||{},X=(window.Theme&&Theme.FXI)||{};
      const grp=(key,title,list)=>`<h4 style="margin:10px 0 2px">${title}</h4><div class="tchips" data-g="${key}">${list.map(([v,l])=>`<button data-v="${E(v)}" class="${cur[key]===v?'on':''}">${E(l)}</button>`).join('')}</div>`;
      const bgs=Object.keys(BGC).filter(x=>!SCN.includes(x)).map(x=>[x,nm(x)]),scn=SCN.map(x=>['',x]).map(([_,x])=>[x,'🌍 '+nm(x)]),fonts=Object.keys(F).map(x=>[x,F[x].n||nm(x)]),fx=Object.keys(X).map(x=>[x,(X[x]||'')+' '+(x==='none'?'None':nm(x))]),tx=['plain','gold','neon','rainbow','fire','ice','gradient','outline','shadow','glitch'].map(x=>[x,nm(x)]);
      const sh=sheet(`<h3 style="margin:0 0 4px">Themes & design</h3><p class="mut sm" style="margin:0 0 6px">Tap anything to try it. It's saved on this device.</p>${grp('bg','Backgrounds',bgs)}${grp('bg','World scenes',scn)}${grp('fx','Effects',fx)}${grp('font','Fonts',fonts)}${grp('tx','Text styles',tx)}<button class="btn ghost full" id="tthr">Reset to default</button>`);sh.style.maxHeight='52dvh';if(sh.previousElementSibling)sh.previousElementSibling.classList.add('lite');
      sh.style.maxHeight='82vh';sh.style.overflowY='auto';
      const paint=()=>{sh.querySelectorAll('.tchips').forEach(g=>g.querySelectorAll('button').forEach(b=>b.classList.toggle('on',cur[g.dataset.g]===b.dataset.v)))};
      sh.querySelectorAll('.tchips').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{cur[g.dataset.g]=b.dataset.v;LS.set('tth',cur);if(window.Theme)Theme.apply(cur);document.documentElement.dataset.bg=cur.bg;paint()}));
      sh.querySelector('#tthr').onclick=()=>{LS.set('tth',{});Object.assign(cur,{bg:'aurora',font:'outfit',fx:'none',tx:'plain'});if(window.Theme)Theme.apply(cur);document.documentElement.dataset.bg='aurora';paint()}};
    $('#pw').onclick=()=>{const sh=sheet(`<h3 style="margin:0 0 10px">Change password</h3><input id="np" type="password" class="inp" placeholder="New password (6+ characters)" autocomplete="new-password"><button class="btn full" id="npg" style="margin-top:12px">Save password</button>`);sh.querySelector('#npg').onclick=async()=>{const v=sh.querySelector('#np').value;if(v.length<6){toast('At least 6 characters');return}const r=await SB.auth.updateUser({password:v});if(r.error){toast(r.error.message);return}try{await SB.rpc('i_changed_pw')}catch(e){}toast('Password changed');sh.close()}};
    $('#so').onclick=async()=>{T.stop();await SB.auth.signOut();S.t=null;S.me=null;$('#chrome').innerHTML='';render()};
  },
  async teachers(){
    wrap(`<div class="row" style="margin:6px 0 10px"><button class="btn sm ghost" id="bk">${ICON.back}</button><h2 class="grow">Teachers & PINs</h2></div><div class="mut sm" style="margin-bottom:10px">Give each teacher their ID and PIN. They sign in to the same app and see their own classes.</div><div id="tl">${skel(4)}</div>`);
    $('#bk').onclick=()=>{T.tab='me';T.render()};
    let L;try{L=await rpc('t_teachers')}catch(e){$('#tl').innerHTML='<div class="card">'+E(e.message)+'</div>';return}
    $('#tl').innerHTML=L.map(t=>`<div class="card" style="margin:8px 0"><div class="row"><div class="grow"><b>${E(t.name)}</b><div class="mut sm">${t.role==='admin'?'Principal':'Teacher'} · ${t.classes} classes</div></div><span class="chip ${t.claimed?'g':'a'}">${t.claimed?'signed in':'not yet'}</span></div><div class="row wrap" style="margin-top:8px"><span class="chip">ID <b>${E(t.id)}</b></span><span class="chip ${t.changed?'a':''}">${t.changed?'password changed':'PIN <b>'+E(t.pin)+'</b>'}</span></div><div class="row wrap" style="margin-top:8px"><button class="btn sm" data-wa="${E(t.id)}">WhatsApp login</button><button class="btn sm ghost" data-cp="${E(t.id)}">Copy login</button><button class="btn sm ghost red" data-rs="${E(t.id)}">Reset PIN</button></div></div>`).join('');
    const msg=t=>`Hi ${t.name.split(' ')[0]}! Your Excel teacher account is ready.\nID: ${t.id}\nPIN: ${t.pin}\nOpen the Excel Student app and sign in: ${SLINK}`;
    $$('[data-wa]').forEach(b=>b.onclick=()=>T.wa(msg(L.find(x=>x.id===b.dataset.wa))));$$('[data-cp]').forEach(b=>b.onclick=()=>T.copy(msg(L.find(x=>x.id===b.dataset.cp)),'Login message copied'));
    $$('[data-rs]').forEach(b=>b.onclick=async()=>{if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='Tap again to confirm';setTimeout(()=>{b.dataset.arm='';b.textContent='Reset PIN'},4000);return}try{const pw=await rpc('t_reset_teacher_pin',{p_id:b.dataset.rs});toast('New PIN '+pw);T.teachers()}catch(e){toast(e.message)}});
  }
};
