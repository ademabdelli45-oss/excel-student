"""Build games/classroom/index.html from the Hub GamesPage.html (path in argv[1])."""
import sys,re
src=open(sys.argv[1]).read()
key=re.search(r"sb_publishable_[A-Za-z0-9_-]+",open('games/gz.js').read()).group(0)
h=src
h=h.replace('<base target="_top">','')
h=re.sub(r'<div class="top">.*?</div></div>',
 '<div class="top"><div class="brand">EXCEL <span>LANGUAGE CENTER</span></div><div><a class="back" href="../">← Game Zone</a> <span id="whoTop" class="back" style="display:none"></span></div></div>',h,count=1,flags=re.S)
h=re.sub(r'<div id="gate" class="card gate">.*?</div>\n',
 '<div id="gate" class="card gate"><div style="font-size:42px">🎮</div><h2>Teachers only</h2><p class="sub">Sign in with your Excel Student app teacher ID and PIN.</p>'
 '<input id="tidIn" placeholder="Teacher ID, e.g. T05" autocapitalize="characters" autocomplete="username"><input type="password" id="codeIn" placeholder="PIN" inputmode="numeric" autocomplete="current-password" onkeydown="if(event.key===\'Enter\')signIn()">'
 '<button class="btn dark" id="gateBtn" style="width:100%" onclick="signIn()">Sign in</button><p class="sub" id="gateMsg" style="margin-top:10px"></p></div>\n',h,count=1,flags=re.S)
assert 'tidIn' in h
shim=r'''
const GZ_URL='https://skmdfluinkkdgyzgvuph.supabase.co',GZ_KEY='%KEY%',QZ_FN=GZ_URL+'/functions/v1/qz';
const SBC=supabase.createClient(GZ_URL,GZ_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'gz-auth'}});
async function tok(){const {data}=await SBC.auth.getSession();return data.session?data.session.access_token:''}
async function rpc(fn,args){const {data,error}=await SBC.rpc(fn,args||{});if(error)throw new Error(error.message);return data}
async function callImpl(fn,a){
  if(fn==='gamesInit'){const d=await rpc('gz_init');const cl=d.classes||[];return {extra:window.LH_GAME_EXTRA||{},role:d.role,me:d.me,classes:cl,teachers:[...new Set(cl.map(c=>c.teacher).filter(Boolean).concat(d.me?[d.me]:[]))].sort(),sets:d.sets||[]}}
  if(fn==='saveGameSet')return rpc('gz_set_save',{o:a[0]});
  if(fn==='deleteGameSet')return rpc('gz_set_delete',{p_id:a[0]});
  if(fn==='givePoints')return rpc('gz_points_give',{o:a[0]});
  if(/^qz/.test(fn)){const r=await fetch(QZ_FN,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await tok(),apikey:GZ_KEY},body:JSON.stringify({fn,args:a})});const j=await r.json();if(j.error)throw new Error(j.error);return j.ok}
  throw new Error('Unknown action '+fn)}
function call(fn,...a){return callImpl(fn,a).catch(e=>{toast(e.message);throw e})}
async function signIn(){const id=$('tidIn').value.trim().toUpperCase(),pin=$('codeIn').value.trim(),b=$('gateBtn'),m=$('gateMsg');
  if(!/^T\d+$/.test(id)){m.textContent='Type your teacher ID, like T05.';return}if(!pin){m.textContent='Type your PIN.';return}
  if(b.disabled)return;b.disabled=true;m.textContent='Signing in…';
  const {error}=await SBC.auth.signInWithPassword({email:id.toLowerCase()+'@excel-student.app',password:pin});b.disabled=false;
  if(error){m.textContent='Wrong teacher ID or PIN. Try again, or ask Adam to reset it.';return}m.textContent='';enter()}
async function signOut(){await SBC.auth.signOut();location.reload()}
'''.replace('%KEY%',key)
old_call=re.search(r"function call\(fn,\.\.\.a\)\{return new Promise\(.*?\n",h).group(0)
h=h.replace(old_call,shim.lstrip('\n')+'\n',1)
# enter(): replace the staff-code flow
old_enter=re.search(r"async function enter\(\)\{CODE=CODE\|\|\$\('codeIn'\)\.value\.trim\(\);try\{D=await call\('gamesInit',LSget\('lhme'\)\)\}catch\(e\)\{.*?\n  try\{sessionStorage\.setItem\('lhstaff',CODE\)\}catch\(e\)\{\}\n",h,re.S).group(0)
h=h.replace(old_enter,"async function enter(){try{D=await call('gamesInit')}catch(e){$('gate').style.display='block';$('gateMsg').textContent=/sign in/i.test(e.message)?'':e.message;return}\n  $('whoTop').style.display='inline-block';$('whoTop').innerHTML='👤 '+esc(D.me||'')+' · <a href=\"#\" onclick=\"signOut();return false\" style=\"color:inherit\">Sign out</a>';\n",1)
h=h.replace("const saved=LSget('lhme');","const saved=LSget('lhme')||D.me;",1)
h=h.replace("SETS=D.sets||[];renderGames()}","SETS=D.sets||[];renderGames();const hg=(location.hash||'').slice(1);if(hg&&GAMES.some(g=>g[0]===hg))setTimeout(()=>setup(hg),200)}",1)
assert "setTimeout(()=>setup(hg)" in h
h=h.replace("if(CODE)enter();","$('gate').style.display='none';SBC.auth.getSession().then(r=>{if(r.data.session)enter();else $('gate').style.display='block'});",1)
h=h.replace('<script>\n/* =============== BUILT-IN CONTENT','<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js"></script>\n<script src="content.js?v=2"></script>\n<script src="content2.js?v=1"></script>\n<script>\n/* =============== BUILT-IN CONTENT',1)
assert 'content.js' in h and 'google.script' not in h, [m.start() for m in re.finditer('google.script',h)]
assert '<?' not in h, h[h.find('<?')-80:h.find('<?')+80]
h=h.replace('</head>','<link rel="stylesheet" href="fx.css?v=3">\n</head>',1)
h=h.replace('</body>','<script src="fx.js?v=4"></script>\n</body>',1)
h=h.replace('<h1>🎮 Excel Game Zone</h1>','<h1>🎮 Classroom Games</h1>',1)
h=h.replace('<head>','<head>\n<meta charset="utf-8"><title>Classroom Games · Excel Game Zone</title>',1)
h=h.replace('<title>','<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🎮</text></svg>"><title>',1)

# ---- QA bug fixes (Dec 2026) ----
def P(old,new,cnt=1):
    global h
    assert old in h, old[:80]
    h=h.replace(old,new,cnt)
P("$('bank').textContent=TEAMS[i].name+' +'+G.bank+' points';setTimeout(fortReveal,1200)}",
  "$('bank').textContent=TEAMS[i].name+' +'+G.bank+' points';{const r0=G.r;setTimeout(()=>{if(G.r===r0&&G.game==='fort')fortReveal()},1200)}}")
P("tiles.push(sp?{sp:SPECIALS[Math.random()*SPECIALS.length|0]}:{q:qs[qi%qs.length],p:10})","tiles.push(sp?{sp:SPECIALS[Math.random()*SPECIALS.length|0]}:{q:qs[(qi++)%qs.length],p:10})")
P("function dGot(i){if(G.w<0)return;","function dGot(i){if(G.w<0||G.gotW===G.w)return;G.gotW=G.w;")
P("function hangSolve(i){if(G.solved)return;","function hangSolve(i){if(G.solved||G.wrong>=G.lives)return;")
P("function unjShow(){clearInterval(G.timer);","function unjShow(){clearInterval(G.timer);G.done=true;")
P("<h1>'+esc(r[0].name)+' wins!</h1>","<h1>'+(r.length>1&&r[0].score===r[1].score?\"It's a tie! 🤝\":esc(r[0].name)+' wins!')+'</h1>")
P("SPEAK=X.speak||[];","SPEAK=X.speak||[];gzDedupe();")
P("function closeStage(){","function gzDedupe(){const k=x=>JSON.stringify(Array.isArray(x)?x[0]:x).toLowerCase().replace(/\\s+/g,' ');const dd=a=>{if(!Array.isArray(a))return a;const s=new Set();return a.filter(x=>{const q=k(x);if(s.has(q))return false;s.add(q);return true})};const walk=o=>{if(!o||typeof o!=='object'||Array.isArray(o))return;Object.keys(o).forEach(l=>{if(Array.isArray(o[l])){const n=dd(o[l]);o[l].length=0;o[l].push(...n)}})};try{[BOOM,MIL,WORDS,VOCAB,UNJ,RW].forEach(walk);const f=dd(FORT);FORT.length=0;FORT.push(...f);SPEAK=dd(SPEAK)}catch(e){}}\nfunction closeStage(){")
P("const keep=G.timer;timerStart(30,'ptim')}","G.milT=G.t;timerStart(30,'ptim')}\nfunction milResume(){closeModal();if(G.game==='mil'&&!G.lock&&$('mtim')&&G.milT>0)timerStart(G.milT,'mtim',()=>{if(G.sel==null){G.sel=-1}milLock(true)})}")
P("You have 30 seconds!</p><div class=\"timer\" id=\"ptim\">30</div><button class=\"btn dark\" onclick=\"closeModal()\">Done</button>","You have 30 seconds!</p><div class=\"timer\" id=\"ptim\">30</div><button class=\"btn dark\" onclick=\"milResume()\">Done</button>")
P("function wsTap(r,c){const e=$('wc'+r+'_'+c);if(!G.a){","function wsTap(r,c){const e=$('wc'+r+'_'+c);if(G.a&&G.a[0]===r&&G.a[1]===c){e.classList.remove('sel');G.a=null;return}if(!G.a){")
P("G.grid=grid;G.N=N;G.words=placed;G.found={};G.a=null;","G.grid=grid;G.N=N;G.words=placed;G.found={};G.a=null;if(placed.length<words.length||!placed.length)setTimeout(()=>toast(placed.length?placed.length+' words fit this grid. Choose a bigger grid for more.':'No words fit this grid. Choose a bigger grid size.'),300);")
P("function edParse(){const ct=$('eg').value;return $('ex').value.split('\\n').map(l=>fromLine(ct,l)).filter(Boolean)}",
  "function edParse(){const ct=$('eg').value;return $('ex').value.split('\\n').filter(l=>l.trim()).map(l=>fromLine(ct,l)).filter(Boolean)}\nfunction edBad(){const ct=$('eg').value;return $('ex').value.split('\\n').filter(l=>l.trim()&&!fromLine(ct,l)).length}")
P("'✅ '+d.length+' item'+(d.length>1?'s':'')+' recognised.'","'✅ '+d.length+' item'+(d.length>1?'s':'')+' recognised.'+(edBad()?' ⚠️ '+edBad()+' line(s) not recognised – check them.':'')")
P("';animation-delay:'+i*25+'ms\" onclick=\"bbClick(","(G.bbAnim?';animation:none':';animation-delay:'+i*25+'ms')+'\" onclick=\"bbClick(")
P("function bbPanel(h){","function bbPanel(h){G.bbAnim=1;")
P("if(G.ct==='flags'){const c=opt('cont');if(c&&c!=='All continents')all=all.filter(x=>x[2]===c)}return all}",
  "if(G.ct==='flags'){const c=opt('cont');if(c&&c!=='All continents')all=all.filter(x=>x[2]===c)}{const seen=new Set();all=all.filter(x=>{const q=JSON.stringify(Array.isArray(x)?x[0]:x).toLowerCase().replace(/\\s+/g,' ');if(seen.has(q))return false;seen.add(q);return true})}return all}")
P("const want=G.game==='boom'?Math.ceil(n*.8):n;","const want=G.game==='boom'&&opt('sp')!=='Off'?Math.ceil(n*.8):n;")
P("$('op_cont')&&($('op_cont').onchange=pickQ);","$('op_cont')&&($('op_cont').onchange=pickQ);$('op_sp')&&($('op_sp').onchange=pickQ);")
P(".filter(x=>x.w.length>=3&&x.w.length<=N).slice(0,+G.o.n||8);",".filter(x=>x.w.length>=3).slice(0,+G.o.n||8);const tooLong=words.filter(x=>x.w.length>N).length;words.splice(0,words.length,...words.filter(x=>x.w.length<=N));")
P("if(placed.length<words.length||!placed.length)","if(placed.length<words.length+tooLong||!placed.length)")

open('games/classroom/index.html','w').write(h)
print('ok',len(h))
