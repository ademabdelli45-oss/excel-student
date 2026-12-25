/* Station Pass shared helpers */
const SB=supabase.createClient('https://skmdfluinkkdgyzgvuph.supabase.co','sb_publishable_v4wMwbVmjPfxnf8U6VyGgA_fnOs0WMG',{auth:{persistSession:false,autoRefreshToken:false}});
const $=s=>document.querySelector(s);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let netBad=0;function netState(ok){netBad=ok?0:netBad+1;const n=$('#net');if(n)n.classList.toggle('on',netBad>=2)}
async function rpc(fn,args){try{const r=await SB.rpc(fn,args||{});if(r.error)throw new Error(r.error.message);netState(true);return r.data}catch(e){netState(false);throw e}}
function toast(m,ms){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),ms||2400)}
const ST={sim:{name:'Simulation Street',starters:'Picture Talk',ic:'🎭',where:'Booth 1'},talk:{name:'Speaking Tables',ic:'🗣️',where:'Open space, middle'},cam:{name:'1-Minute Camera',ic:'🎬',where:'Back, by the gaming station'},vocab:{name:'Vocab Check',ic:'📚',where:'Booth 2 · always last'}};
const stName=(k,band)=>k==='sim'&&band==='Starters'?ST.sim.starters:ST[k].name;
function qrSvg(t){const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:8,margin:2,scalable:true})}
function buzz(ok){try{navigator.vibrate&&navigator.vibrate(ok?60:[80,60,80])}catch(e){}}
