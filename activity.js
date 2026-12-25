/* Activity Time: the Station Pass inside the student app (Mon–Thu, 1:00–1:45) */
window.Activity=(function(){
const ST={sim:{n:'Simulation Street',s:'Picture Talk',ic:'🎭',w:'Booth 1',c:'#EE9321',d:'Act a real-life scene with the teacher.',ds:'Look at a picture, say the word and one sentence.'},
 talk:{n:'Speaking Tables',ic:'🗣️',w:'Open space, middle',c:'#8B5CF6',d:'Sit at your level\'s table. Talk with the person opposite. Use 4 cards.'},
 cam:{n:'1-Minute Camera',ic:'🎬',w:'Back, by the gaming station',c:'#EC4899',d:'Do today\'s short video challenge. One take.'},
 vocab:{n:'Vocab Check',ic:'📚',w:'Booth 2 · always last',c:'#22C55E',d:'Answer 5 words from today\'s class. 4 correct to pass.'}};
const nm=(k,b)=>k==='sim'&&b==='Starters'?ST.sim.s:ST[k].n;
let P=null,timer=null,last=-1;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function klNow(){return new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kuala_Lumpur'}))}
function state(){const n=klNow(),d=n.getDay(),m=n.getHours()*60+n.getMinutes();if(d<1||d>4)return'closed';if(m<12*60+30)return'soon';if(m<=14*60)return'now';return'over'}
function card(){const s=state();const t={closed:['Activity Time','Monday to Thursday · 1:00 pm','Next: Monday 1:00'],soon:['Activity Time today','Starts at 1:00 pm · 4 stations','Get ready'],now:['Activity Time is ON','Earn your pass now · 1:00–1:45','Open my pass'],over:['Activity Time','Done for today','See my pass']}[s];
 return `<div class="card pop glow" id="h_act" style="margin-top:12px;border-radius:24px;cursor:pointer;background:linear-gradient(135deg,rgba(238,147,33,.28),rgba(34,197,94,.22))"><div class="row"><span class="floaty" style="font-size:38px">🎟️</span><div class="grow"><b style="font-family:var(--disp);font-size:17px">${t[0]}</b><div class="mut sm">${t[1]}</div></div><button class="btn sm ${s==='now'?'gold':'ghost'}">${t[2]}</button></div></div>`}
function bindCard(){const c=document.getElementById('h_act');if(c)c.onclick=()=>{S.tab='activity';render()}}
function ring(d){const r=34,c=2*Math.PI*r;return `<svg viewBox="0 0 80 80" width="80" height="80"><circle cx="40" cy="40" r="${r}" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="8"/><circle cx="40" cy="40" r="${r}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c*d/4} ${c}" transform="rotate(-90 40 40)" style="transition:stroke-dasharray .6s"/><text x="40" y="47" text-anchor="middle" fill="#fff" font-size="20" font-weight="800">${d}/4</text></svg>`}
function qr(t){try{const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:8,margin:2,scalable:true})}catch(e){return ''}}
function guide(){const steps=[['📱','Open this page at 1:00','Your group and route appear here.'],['🚶','Go to each station','Follow your route. Show your QR code to the staff.'],['✅','Get 4 stamps','Your pass fills up by itself. Vocab Check is always last.'],['🎟️','Show your pass',P&&P.shift==='pm'?'Show it to your teacher at 2:00.':'Show it at the door when you leave.']];
 sheet(`<h2 style="margin:0 0 4px">How Activity Time works</h2><div class="mut sm" style="margin-bottom:12px">Monday to Thursday · 1:00–1:45 · then lunch</div>${steps.map((s,i)=>`<div class="card row" style="margin-top:8px"><span style="font-size:30px">${s[0]}</span><div class="grow"><b>${i+1}. ${s[1]}</b><div class="mut sm">${s[2]}</div></div></div>`).join('')}
 <div class="sec"><h3>The 4 stations</h3></div>${Object.keys(ST).map(k=>`<div class="card row" style="margin-top:8px;border-left:4px solid ${ST[k].c}"><span style="font-size:26px">${ST[k].ic}</span><div class="grow"><b>${nm(k,P&&P.band)}</b><div class="mut sm">${P&&P.band==='Starters'&&k==='sim'?ST.sim.ds:ST[k].d}</div><div class="mut sm" style="opacity:.8">📍 ${ST[k].w}</div></div></div>`).join('')}
 <div class="card" style="margin-top:12px;background:rgba(239,68,68,.12)"><b>No pass = late mark.</b><div class="mut sm">Again and again = a strike. No Activity Time on Fridays.</div></div>`)}
function view(){const s=state();
 wrap(`<div class="stag"><div class="row" style="margin:8px 0 12px"><button class="btn sm ghost" id="a_back">← Home</button><div class="grow"></div><button class="btn sm ghost" id="a_help">❓ How it works</button></div><div id="a_body">${'<div class="card">Loading your pass…</div>'}</div></div>`);
 document.getElementById('a_back').onclick=()=>{S.tab='home';render()};document.getElementById('a_help').onclick=guide;
 load(true);clearInterval(timer);timer=setInterval(()=>load(false),4000);S.stop=()=>clearInterval(timer);
 if(!localStorage.getItem('act_guide_seen')){localStorage.setItem('act_guide_seen','1');setTimeout(guide,400)}}
async function load(first){try{const r=await SB.rpc('sp_my_pass');if(r.error)throw r.error;P=r.data;draw()}catch(e){if(first)document.getElementById('a_body').innerHTML='<div class="card">No connection. Your pass will appear when you are back online.</div>'}}
function draw(){const b=document.getElementById('a_body');if(!b||!P)return;
 if(P.error){b.innerHTML='<div class="card">Your account is not linked to a class yet. Ask the front desk.</div>';return}
 const exit=P.shift==='am',done=P.done,next=P.route.find(k=>!P.stamps[k]);
 if(!P.open){b.innerHTML=`<div class="card pop" style="text-align:center;padding:26px"><div style="font-size:54px">🗓️</div><h2>No Activity Time today</h2><div class="mut">It runs Monday to Thursday, 1:00–1:45.${P.friday?' Friday is presentation day.':''}</div></div><button class="btn ghost full" style="margin-top:12px" onclick="Activity.guide()">How it works</button>`;return}
 let h=`<div class="card pop" style="border-radius:26px;color:#fff;background:linear-gradient(135deg,${exit?'#065F46,#16A34A':'#1E3A8A,#2563EB'})"><div class="row"><div class="grow"><div style="font-size:11px;font-weight:800;letter-spacing:.2em">${exit?'EXIT PASS':'ENTRY PASS'}</div><b style="font-family:var(--disp);font-size:24px">${esc(P.name)}</b><div style="opacity:.9;font-size:13px">${esc(P.cls||'')}<br>Group <b>${esc(P.group)}</b></div></div>${ring(done)}</div></div>`;
 if(done>=4)h+=`<div class="card pop" style="text-align:center;padding:22px"><div style="font-size:54px">✅</div><h2 style="margin:6px 0">Pass complete!</h2><div class="mut">${exit?'Show this at the door. Enjoy your lunch.':'Show this to your teacher at 2:00.'}</div></div>`;
 h+=`<div class="sec"><h3>Your route</h3></div>`+P.route.map((k,i)=>{const d=P.stamps[k],isNext=k===next&&!(k==='vocab'&&done<3);const tag=d?`<span class="chip g">✓ ${d}</span>`:isNext?`<span class="chip a">GO NOW</span>`:`<span class="chip">${k==='vocab'?'LAST':'NEXT'}</span>`;
  return `<div class="card row" style="margin-top:8px;${isNext?'box-shadow:0 0 0 2px #EE9321':''};${d?'opacity:.75':''}"><span style="font-size:26px">${ST[k].ic}</span><div class="grow"><b>${i+1}. ${nm(k,P.band)}</b><div class="mut sm">📍 ${ST[k].w}</div></div>${tag}</div>`}).join('');
 if(done<4)h+=`<div class="card" style="margin-top:12px;text-align:center"><div class="mut sm">Show this to the staff at each station</div><div style="background:#fff;border-radius:16px;padding:10px;width:200px;margin:8px auto">${qr('SP:'+P.code)}</div><b style="letter-spacing:.2em">${esc(P.code)}</b></div>`;
 b.innerHTML=h;if(last>=0&&done>last){try{confetti&&confetti()}catch(e){}try{toast(done>=4?'Pass complete! 🎉':'Stamped! '+done+'/4')}catch(e){}}last=done}
return {card,bindCard,view,guide};
})();
