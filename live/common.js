/* Pair Up shared helpers */
const SB=supabase.createClient('https://skmdfluinkkdgyzgvuph.supabase.co','sb_publishable_v4wMwbVmjPfxnf8U6VyGgA_fnOs0WMG',{auth:{persistSession:false,autoRefreshToken:false},realtime:{params:{eventsPerSecond:20}}});
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function rpc(fn,args){const r=await SB.rpc(fn,args);if(r.error)throw new Error(r.error.message||'Network problem');return r.data}
function toast(m,ms){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),ms||2600)}
const LV_COLOR={st:'#34d399',be:'#4cb7a5',el:'#38bdf8',pi:'#fbbf24',in:'#a78bfa',up:'#f472b6'};
const LV_IDX=Object.fromEntries(LEVELS.map((l,i)=>[l[0],i]));
const lvName=k=>(LEVELS.find(l=>l[0]===k)||['','?'])[1];
const lvEmoji=k=>(LEVELS.find(l=>l[0]===k)||['','','•'])[2];
/* each group gets a colour + animal so partners can find each other across the room */
const TEAMS=[['🦊','#fb923c'],['🐼','#e5e7eb'],['🐸','#4ade80'],['🦁','#fbbf24'],['🐬','#38bdf8'],['🦄','#f0abfc'],['🐙','#fb7185'],['🐝','#facc15'],['🦉','#a78bfa'],['🐢','#2dd4bf'],['🦋','#60a5fa'],['🐯','#f97316'],['🐨','#cbd5e1'],['🦜','#22c55e'],['🐳','#3b82f6'],['🦩','#f472b6'],['🐲','#10b981'],['🐧','#94a3b8'],['🦓','#f5f5f4'],['🐞','#ef4444'],['🦔','#d6a676'],['🐿️','#c2814d'],['🦚','#14b8a6'],['🐠','#f59e0b'],['🦒','#eab308'],['🐘','#9ca3af'],['🦘','#d97706'],['🐺','#64748b'],['🦀','#dc2626'],['🐌','#a3e635']];
const team=g=>TEAMS[((g||1)-1)%TEAMS.length];
function rnd(seed){let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* connection banner: shows only when we really can't reach the server */
let netBad=0;function netState(ok){netBad=ok?0:netBad+1;const n=$('#net');if(n)n.classList.toggle('on',netBad>=2)}
const fmtT=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
