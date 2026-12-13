/* Excel Game Zone – main page */
(function(){
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches,RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let ALL=[],ME=null,CAT='All',SORT='new',Q='';
const isNew=g=>g.created_at&&(Date.now()-new Date(g.created_at))<14*864e5;
const hrefOf=g=>g.ext?g.href:(g.file?'play.html?b='+encodeURIComponent(g.id.slice(2)):'play.html?g='+encodeURIComponent(g.id));

/* ---------- ambience ---------- */
$$('.title .ln').forEach((l,i)=>{l.innerHTML=`<span style="animation-delay:${.1+i*.14}s${l.classList.contains('grad')?`,${.1+i*.14}s`:''}">${l.textContent}</span>`});
const top=$('#top');addEventListener('scroll',()=>top.classList.toggle('sc',scrollY>10),{passive:true});
if(FINE&&!RM){const sp=$('#spot');addEventListener('pointermove',e=>{sp.style.left=e.clientX+'px';sp.style.top=e.clientY+'px'},{passive:true})}else $('#spot').remove();
(function stars(){const c=$('#stars'),x=c.getContext('2d');let W,H,P=[],mx=0,my=0;const fit=()=>{W=c.width=innerWidth*devicePixelRatio;H=c.height=innerHeight*devicePixelRatio;c.style.width=innerWidth+'px';c.style.height=innerHeight+'px';P=[...Array(Math.round(innerWidth/14))].map(()=>({x:Math.random()*W,y:Math.random()*H,z:Math.random()*.9+.1,r:Math.random()*1.4+.3,t:Math.random()*6}))};fit();addEventListener('resize',fit);
 addEventListener('pointermove',e=>{mx=(e.clientX/innerWidth-.5);my=(e.clientY/innerHeight-.5)},{passive:true});
 const step=()=>{x.clearRect(0,0,W,H);for(const p of P){p.t+=.02;p.y-=p.z*.25*devicePixelRatio;if(p.y<0){p.y=H;p.x=Math.random()*W}const a=.35+.35*Math.sin(p.t);x.globalAlpha=a*p.z;x.fillStyle=p.z>.7?'#c4b5fd':'#8fe3d3';x.beginPath();x.arc(p.x-mx*40*p.z*devicePixelRatio,p.y-my*30*p.z*devicePixelRatio-scrollY*.15*p.z,p.r*devicePixelRatio,0,7);x.fill()}if(!RM)requestAnimationFrame(step)};step()})();

/* ---------- data ---------- */
async function load(){
 $('#grid').innerHTML=[...Array(6)].map(()=>'<div class="skel"></div>').join('');
 let up=[];try{up=await rpc('gz_list')||[]}catch(e){toast('Could not load teacher games. Check the internet.')}
 ALL=BUILTIN.map(g=>({...g,plays:+(localStorage.getItem('gz_p_'+g.id)||0),created_at:g.created_at||'2026-12-13'})).concat(up.map(g=>({...g,author:g.author||'Teacher'})));
 stats();chips();deck();render()}
function countUp(el,n){if(RM){el.textContent=n;return}const t0=performance.now(),d=1400;const f=t=>{const k=Math.min(1,(t-t0)/d);el.textContent=Math.round(n*(1-Math.pow(1-k,4)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function stats(){countUp($('#st-g'),ALL.length);countUp($('#st-t'),new Set(ALL.map(g=>g.author).filter(a=>a&&a!=='Excel')).size);const pl=ALL.reduce((s,g)=>s+(+g.plays||0),0);if(pl<10){$('#st-p').nextElementSibling.textContent='categories';countUp($('#st-p'),new Set(ALL.map(g=>g.category)).size)}else countUp($('#st-p'),pl)}

/* ---------- hero deck ---------- */
let DK=0,dkT=0;
function deck(){const F=ALL.filter(g=>g.featured).concat(ALL.filter(g=>!g.featured&&g.cover).slice(0,2)).slice(0,6),d=$('#deck');if(!F.length){d.innerHTML='';return}
 d.innerHTML=F.map((g,i)=>`<a class="dc" href="${hrefOf(g)}" data-i="${i}" style="--c:${E(g.color)}">${g.cover?`<img src="${E(g.cover)}" alt="" loading="${i?'lazy':'eager'}">`:`<div class="gen" style="position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(circle,${E(g.color)},#06101a)"><b style="font-size:120px">${E(g.emoji)}</b></div>`}<div class="lab"><div><b>${E(g.title)}</b><br><span>${E(g.category)} · by ${E(g.author)}</span></div><i>Play ▶</i></div></a>`).join('')+`<div class="dots">${F.map((_,i)=>`<button data-k="${i}" aria-label="Show game ${i+1}"></button>`).join('')}</div>`;
 const lay=()=>{const n=F.length;$$('.dc').forEach((c,i)=>{const k=(i-DK+n)%n;c.style.zIndex=n-k;c.style.opacity=k>3?0:1;c.style.pointerEvents=k?'none':'auto';
   c.style.transform=k===0?'translate3d(0,0,0) rotateY(-8deg) rotateX(4deg)':`translate3d(${k*34}px,${-k*26}px,${-k*120}px) rotateY(-16deg) rotateX(6deg) rotateZ(${k*2.5}deg)`;c.style.filter=k?`brightness(${1-k*.22}) saturate(${1-k*.15})`:'none'});
  $$('.dots button').forEach((b,i)=>b.classList.toggle('on',i===DK))};
 lay();$$('.dots button').forEach(b=>b.onclick=()=>{DK=+b.dataset.k;lay();restart()});
 const restart=()=>{clearInterval(dkT);if(!RM)dkT=setInterval(()=>{DK=(DK+1)%F.length;lay()},4200)};restart();
 if(FINE){const hr=$('.hr');hr.onpointermove=e=>{const r=hr.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;d.style.transform=`rotateY(${x*14}deg) rotateX(${-y*12}deg)`};hr.onpointerleave=()=>d.style.transform=''}}

/* ---------- filters ---------- */
function chips(){const cats=['All',...CATS.filter(c=>ALL.some(g=>g.category===c))];
 $('#chips').innerHTML='<span class="pill" id="pill"></span>'+cats.map(c=>`<button data-c="${E(c)}" aria-pressed="${c===CAT}">${c==='All'?'✨ All games':E(c)}</button>`).join('');
 $$('#chips button').forEach(b=>b.onclick=()=>{CAT=b.dataset.c;$$('#chips button').forEach(x=>x.setAttribute('aria-pressed',x===b));movePill();render()});requestAnimationFrame(movePill)}
function movePill(){const b=$('#chips button[aria-pressed=true]'),p=$('#pill');if(!b||!p)return;p.style.left=b.offsetLeft+'px';p.style.top=b.offsetTop+'px';p.style.width=b.offsetWidth+'px'}
addEventListener('resize',movePill);
$('#q').oninput=e=>{Q=e.target.value.trim().toLowerCase();render()};
$$('.sort button').forEach(b=>b.onclick=()=>{SORT=b.dataset.s;$$('.sort button').forEach(x=>x.setAttribute('aria-pressed',x===b));render()});

/* ---------- grid ---------- */
const PLAY='<svg viewBox="0 0 10 12"><path d="M0 0l10 6-10 6z"/></svg>';
function card(g,i){return `<article class="card" style="--c:${E(g.color||'#8b5cf6')};--d:${Math.min(i,8)*.07}s" data-id="${E(g.id)}">
 <a class="cv" href="${hrefOf(g)}" tabindex="-1" aria-hidden="true">${g.cover?`<img src="${E(g.cover)}" alt="" loading="lazy">`:`<div class="gen"><i></i><i></i><b>${E(g.emoji||'🎮')}</b></div>`}
  <span class="badge">${E(g.emoji||'🎮')} ${E(g.players||'Whole class')}</span>${isNew(g)?'<span class="badge new">NEW</span>':''}</a>
 <div class="glare"></div>
 <div class="bd"><h3><span>${E(g.title)}</span></h3><p>${E(g.descr||'A classroom game made by an Excel teacher.')}</p>
  <div class="tags"><span>${E(g.category||'Other')}</span><span>${E(g.levels||'All levels')}</span>${g.plays?`<span>▶ ${g.plays} play${g.plays>1?'s':''}</span>`:''}</div>
  <div class="ft"><div class="by"><span class="av">${E((g.author||'?')[0])}</span><span>by ${E(g.author||'Teacher')}</span></div><a class="play pl" href="${hrefOf(g)}">${PLAY} Play</a></div>
  ${g.can_edit?`<div class="mine"><button data-ed="${E(g.id)}">✏️ Edit</button><button class="del" data-dl="${E(g.id)}">🗑 Delete</button></div>`:''}</div></article>`}
let io;
function render(){let L=ALL.filter(g=>(CAT==='All'||g.category===CAT)&&(!Q||[g.title,g.descr,g.author,g.category,g.levels].join(' ').toLowerCase().includes(Q)));
 L=L.slice().sort(SORT==='pop'?(a,b)=>(b.plays||0)-(a.plays||0):(a,b)=>(b.featured?1:0)-(a.featured?1:0)||new Date(b.created_at)-new Date(a.created_at));
 $('#grid').innerHTML=L.map(card).join('');$('#empty').hidden=!!L.length;
 io&&io.disconnect();io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -40px 0px'});
 $$('.card').forEach(c=>{io.observe(c);if(FINE&&!RM)tilt(c)});
 $$('[data-ed]').forEach(b=>b.onclick=()=>editor(ALL.find(g=>g.id===b.dataset.ed)));
 $$('[data-dl]').forEach(b=>b.onclick=async()=>{if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='Tap again to delete';setTimeout(()=>{b.dataset.arm='';b.textContent='🗑 Delete'},3500);return}
  b.disabled=true;try{await rpc('gz_delete',{p_id:b.dataset.dl});toast('Game deleted');load()}catch(e){toast(e.message);b.disabled=false}});
 $$('.card a').forEach(a=>a.addEventListener('click',()=>{const id=a.closest('.card').dataset.id;if(id.startsWith('b:'))localStorage.setItem('gz_p_'+id,(+(localStorage.getItem('gz_p_'+id)||0))+1)}))}
function tilt(c){let raf=0;c.onpointermove=e=>{if(!c.classList.contains('in'))return;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  c.style.transition='transform .12s ease-out,box-shadow .5s,border-color .4s';c.style.transform=`rotateX(${(.5-y)*10}deg) rotateY(${(x-.5)*12}deg) translateZ(10px) scale(1.02)`;c.style.setProperty('--gx',x*100+'%');c.style.setProperty('--gy',y*100+'%')})};
 c.onpointerleave=()=>{cancelAnimationFrame(raf);c.style.transition='transform .7s var(--spring),box-shadow .5s,border-color .4s';c.style.transform=''}}

/* ---------- auth ---------- */
async function who(){try{const s=(await SB.auth.getSession()).data.session;ME=s?await rpc('gz_me'):null}catch(e){ME=null}
 const b=$('#who');if(ME){b.hidden=false;b.innerHTML=`<span class="av">${E(ME.name[0])}</span>${E(ME.name.split(' ')[0])}`;b.title='Signed in as '+ME.id+'. Click to sign out.'}else b.hidden=true}
$('#who').onclick=()=>{modal(`<h2>Signed in</h2><p class="mut">You are signed in as <b>${E(ME.name)}</b> (${E(ME.id)}).</p><div class="acts"><button class="btn ghost" data-close>Stay</button><button class="btn" id="so">Sign out</button></div>`,'sm');
 $('#so').onclick=async()=>{await SB.auth.signOut();ME=null;close_();await who();load();toast('Signed out')}};
function signin(next){modal(`<h2>Teacher sign in</h2><p class="mut">Use your teacher ID and PIN, the same as the Excel Student app.</p>
 <label class="lbl">Teacher ID</label><input class="inp" id="tid" placeholder="T05" autocapitalize="characters" autocomplete="username">
 <label class="lbl">PIN</label><input class="inp" id="tpw" type="password" inputmode="numeric" autocomplete="current-password" placeholder="Your PIN">
 <div class="err" id="ser"></div><div class="acts"><button class="btn ghost" data-close>Cancel</button><button class="btn" id="sgo">Sign in</button></div>`,'sm');
 setTimeout(()=>$('#tid').focus(),200);let busy=false;
 const go=async()=>{if(busy)return;const id=$('#tid').value.trim().toUpperCase(),pw=$('#tpw').value;if(!/^T\d+$/.test(id)){$('#ser').textContent='Type your teacher ID, like T05';return}if(!pw){$('#ser').textContent='Type your PIN';return}
  busy=true;const b=$('#sgo');b.disabled=true;b.innerHTML='<span class="spin"></span>';
  try{const r=await SB.auth.signInWithPassword({email:id.toLowerCase()+'@excel-student.app',password:pw});if(r.error)throw new Error('Wrong ID or PIN. Ask Adam to reset your PIN if you forgot it.');
   const me=await rpc('gz_me');if(!me){await SB.auth.signOut();throw new Error('This is not a teacher account.')}
   await who();close_();toast('Welcome, '+ME.name.split(' ')[0]+'! 🎉');load();next&&next()}
  catch(e){$('#ser').textContent=e.message;b.disabled=false;b.textContent='Sign in';busy=false}};
 $('#sgo').onclick=go;$('#tpw').onkeydown=$('#tid').onkeydown=e=>{if(e.key==='Enter')go()}}
const add=()=>ME?editor():signin(()=>editor());
['#add','#add2','#add3'].forEach(s=>$(s).onclick=e=>{e.preventDefault();add()});

/* ---------- editor ---------- */
function shot(file){return new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const W=960,H=600,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),s=Math.max(W/im.width,H/im.height);x.drawImage(im,(W-im.width*s)/2,(H-im.height*s)/2,im.width*s,im.height*s);res(c.toDataURL('image/jpeg',.74))};im.onerror=()=>rej(new Error('That picture could not be opened'));im.src=fr.result};fr.readAsDataURL(file)})}
function editor(g){const ed=!!g;g=g||{emoji:'🎮',color:COLORS[Math.floor(Math.random()*COLORS.length)],category:'Speaking',levels:'All levels',players:'Whole class'};
 const st={html:null,cover:ed?undefined:null,emoji:g.emoji,color:g.color};
 modal(`<h2>${ed?'Edit game':'Add your game'}</h2><p class="mut">${ed?'Change the details, or upload a new version of the file.':'Upload a game you made as one .html file. It appears for every teacher straight away.'}</p>
 <label class="lbl">Game file (.html)</label><label class="drop" id="drop"><input type="file" id="fl" accept=".html,.htm,text/html"><b>📦</b><strong id="dt">${ed?'Drop a new version here (optional)':'Drop your .html file here'}</strong><span class="mut" id="ds">or click to choose · max 3 MB</span></label>
 <div class="prev" id="pv" hidden><span>Live preview</span></div>
 <div class="row2"><div><label class="lbl">Game name</label><input class="inp" id="ti" maxlength="60" value="${E(g.title||'')}" placeholder="e.g. Word Rocket"></div>
 <div><label class="lbl">Category</label><select class="inp" id="ca">${CATS.map(c=>`<option ${c===g.category?'selected':''}>${c}</option>`).join('')}</select></div></div>
 <label class="lbl">Short description</label><textarea class="inp" id="de" maxlength="240" placeholder="What do students do? One or two sentences.">${E(g.descr||'')}</textarea>
 <div class="row2"><div><label class="lbl">Level</label><select class="inp" id="lv">${LEVELS.map(c=>`<option ${c===g.levels?'selected':''}>${c}</option>`).join('')}</select></div>
 <div><label class="lbl">Players</label><input class="inp" id="pl" maxlength="40" value="${E(g.players||'')}" placeholder="Whole class / 2 teams / pairs"></div></div>
 <label class="lbl">Icon</label><div class="emo" id="em">${EMOJIS.map(x=>`<button type="button" aria-pressed="${x===g.emoji}">${x}</button>`).join('')}</div>
 <label class="lbl">Colour</label><div class="sw" id="sw">${COLORS.map(c=>`<button type="button" style="--c:${c}" data-v="${c}" aria-pressed="${c===g.color}" aria-label="colour ${c}"></button>`).join('')}</div>
 <label class="lbl">Cover picture (optional)</label><div class="cvp"><div class="th" id="th">${g.cover?`<img src="${E(g.cover)}" alt="">`:E(g.emoji)}</div><div><label class="btn sm ghost" style="cursor:pointer">🖼 Choose a screenshot<input type="file" id="cf" accept="image/*" hidden></label>${g.cover?' <button class="btn sm ghost" id="cr" type="button">Remove</button>':''}<div class="mut" style="font-size:13px;margin-top:6px">Tip: take a screenshot of your game's start screen.</div></div></div>
 <div class="err" id="er"></div><div class="acts"><button class="btn ghost" data-close>Cancel</button><button class="btn" id="sv">${ed?'Save changes':'🚀 Publish game'}</button></div>`);
 const fl=$('#fl'),drop=$('#drop');
 ['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('ov')}));['dragleave','drop'].forEach(t=>drop.addEventListener(t,()=>drop.classList.remove('ov')));
 drop.addEventListener('drop',e=>{e.preventDefault();if(e.dataTransfer.files[0])pick(e.dataTransfer.files[0])});fl.onchange=()=>fl.files[0]&&pick(fl.files[0]);
 async function pick(f){$('#er').textContent='';if(!/\.html?$/i.test(f.name)){$('#er').textContent='Please choose an .html file';return}if(f.size>3e6){$('#er').textContent='That file is bigger than 3 MB';return}
  const t=await f.text();if(!/<(html|body|script|div|canvas)/i.test(t)){$('#er').textContent='That file does not look like a game page';return}
  st.html=t;drop.classList.add('ok');$('#dt').textContent='✅ '+f.name;$('#ds').textContent=(f.size/1024).toFixed(0)+' KB · ready';
  if(!$('#ti').value){const m=t.match(/<title>([^<]{2,60})<\/title>/i);$('#ti').value=(m?m[1]:f.name.replace(/\.html?$/i,'').replace(/[_-]+/g,' ')).trim()}
  const pv=$('#pv');pv.hidden=false;pv.querySelectorAll('iframe').forEach(x=>x.remove());const fr=document.createElement('iframe');fr.setAttribute('sandbox',SANDBOX);fr.setAttribute('allow','autoplay; fullscreen');fr.srcdoc=withShim(t,'preview');pv.appendChild(fr)}
 $$('#em button').forEach(b=>b.onclick=()=>{st.emoji=b.textContent;$$('#em button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(!st.cover&&!(g.cover&&st.cover===undefined))$('#th').textContent=st.emoji});
 $$('#sw button').forEach(b=>b.onclick=()=>{st.color=b.dataset.v;$$('#sw button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 $('#cf').onchange=async e=>{try{st.cover=await shot(e.target.files[0]);$('#th').innerHTML=`<img src="${st.cover}" alt="">`}catch(x){toast(x.message)}};
 if($('#cr'))$('#cr').onclick=()=>{st.cover='';$('#th').textContent=st.emoji;$('#cr').remove()};
 let busy=false;$('#sv').onclick=async()=>{if(busy)return;const b=$('#sv');$('#er').textContent='';
  if(!ed&&!st.html){$('#er').textContent='Choose your game file first';drop.classList.add('ov');setTimeout(()=>drop.classList.remove('ov'),600);return}
  if($('#ti').value.trim().length<2){$('#er').textContent='Give your game a name';return}
  busy=true;b.disabled=true;b.innerHTML='<span class="spin"></span> Saving…';
  try{await rpc('gz_save',{p_id:ed?g.id:null,p_title:$('#ti').value.trim(),p_descr:$('#de').value.trim(),p_emoji:st.emoji,p_color:st.color,p_category:$('#ca').value,p_levels:$('#lv').value,p_players:$('#pl').value.trim()||'Whole class',p_cover:st.cover===undefined?null:st.cover,p_html:st.html});
   close_();toast(ed?'Saved ✓':'🎉 Your game is live in the Game Zone!');burst();await load()}
  catch(e){$('#er').textContent=/JWT|auth/i.test(e.message)?'Please sign in again.':e.message;b.disabled=false;b.textContent=ed?'Save changes':'🚀 Publish game';busy=false}}}

/* ---------- modal ---------- */
function modal(html,cls){const m=$('#modal'),b=$('#mbox');b.className='mbox'+(cls?' '+cls:'');b.innerHTML='<button class="mx" data-close aria-label="Close">✕</button>'+html;m.hidden=false;document.body.style.overflow='hidden';
 $$('#modal [data-close]').forEach(x=>x.onclick=close_)}
function close_(){$('#modal').hidden=true;$('#mbox').innerHTML='';document.body.style.overflow=''}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden)close_()});
function burst(){if(RM)return;const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;z-index:300;pointer-events:none';document.body.appendChild(c);const x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
 const P=[...Array(160)].map(()=>({x:innerWidth/2,y:innerHeight*.4,vx:(Math.random()-.5)*18,vy:Math.random()*-16-4,r:Math.random()*6+3,c:COLORS[Math.floor(Math.random()*COLORS.length)],a:Math.random()*6}));let n=0;
 const f=()=>{x.clearRect(0,0,c.width,c.height);for(const p of P){p.vy+=.45;p.x+=p.vx;p.y+=p.vy;p.a+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/2,p.r,p.r*1.6);x.restore()}if(++n<140)requestAnimationFrame(f);else c.remove()};f()}

SB.auth.onAuthStateChange((ev)=>{if(ev==='SIGNED_OUT'){ME=null;$('#who').hidden=true}});
who().then(load);
})();
