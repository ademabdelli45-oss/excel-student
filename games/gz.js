/* Excel Game Zone – shared data + helpers */
const GZ_URL='https://skmdfluinkkdgyzgvuph.supabase.co';
const GZ_KEY='sb_publishable_v4wMwbVmjPfxnf8U6VyGgA_fnOs0WMG';
const SB=supabase.createClient(GZ_URL,GZ_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'gz-auth'}});
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function rpc(fn,args){const r=await SB.rpc(fn,args||{});if(r.error)throw new Error(r.error.message||'Network problem');return r.data}
function toast(m,ms){$$('.toast').forEach(t=>t.remove());const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),400)},ms||2800)}

/* Built-in games: files that live on this site. Add new ones here. */
const BUILTIN=[
 {id:'b:pair-up',title:'Pair Up',href:'../live/host.html',ext:true,emoji:'🧩',color:'#4cb7a5',category:'Speaking',levels:'All levels',players:'Pairs & teams · phones',author:'Excel',cover:'covers/pair-up.jpg',featured:true,
  descr:'The live Activity Hour game. Students scan, get paired by level and finish speaking missions together, with points and a live leaderboard.'},
 {id:'b:match-mania',title:'Match Mania',file:'play/match-mania.html',emoji:'🃏',color:'#a78bfa',category:'Vocabulary',levels:'All levels',players:'2 teams',author:'Ali',cover:'covers/match-mania.jpg',featured:true,
  descr:'A memory spell of words and meanings. Flip the cards, find the matching pairs and remember where the magic hides.'},
 {id:'b:lips-sealed',title:'Lips Sealed',file:'play/lips-sealed.html',emoji:'🤐',color:'#f472b6',category:'Speaking',levels:'Elementary +',players:'Teams · phones',author:'Ali',cover:'covers/lips-sealed.jpg',featured:true,
  descr:'Get your team to say the word, but never say the three banned ones. Fast, loud and very competitive.'},
 {id:'b:starts-with',title:'Starts With',file:'play/starts-with.html',emoji:'🔤',color:'#fbbf24',category:'Vocabulary',levels:'All levels',players:'Up to 10 teams',author:'Ali',cover:'covers/starts-with.jpg',featured:true,
  descr:'A letter lands. Find something that starts with it before the clock runs out: animals, food, jobs, countries and more.'}
];
const CATS=['Speaking','Vocabulary','Grammar','Team game','Warm-up','Reading','Listening','Other'];
const LEVELS=['All levels','Starters','Beginner','Elementary','Pre-Intermediate','Intermediate','Upper-Intermediate +','Elementary +','Kids'];
const EMOJIS=['🎮','🧩','🃏','🤐','🔤','🎯','🏆','⚡','🎤','🕵️','🧠','🎲','🚀','🌍','🍕','🐾','🎨','🎵','⭐','🔥','💬','📚','✏️','🦁','🐙','🦄','🎈','🧪','🗺️','⏱️'];
const COLORS=['#4cb7a5','#8b5cf6','#f472b6','#fbbf24','#38bdf8','#34d399','#fb7185','#f97316','#a78bfa','#60a5fa'];

/* Teacher-uploaded games run in a locked sandbox (they cannot read this site's data).
   This shim gives them a working localStorage that is saved per game by the parent page. */
const SANDBOX='allow-scripts allow-popups allow-forms allow-modals allow-pointer-lock allow-downloads allow-popups-to-escape-sandbox';
function withShim(html,gid,saved){
 const init=JSON.stringify(saved||{}).replace(/</g,'\\u003c');
 const shim=`<script>(function(){var G=${JSON.stringify(String(gid))};function S(init,persist){var d=Object.assign({},init||{});return{get length(){return Object.keys(d).length},key:function(i){return Object.keys(d)[i]||null},getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[String(k)]=String(v);persist&&parent.postMessage({gz:'ls',g:G,d:d},'*')},removeItem:function(k){delete d[String(k)];persist&&parent.postMessage({gz:'ls',g:G,d:d},'*')},clear:function(){d={};persist&&parent.postMessage({gz:'ls',g:G,d:d},'*')}}}
var L=S(${init},true),SS=S({},false);try{Object.defineProperty(window,'localStorage',{configurable:true,get:function(){return L}})}catch(e){}try{Object.defineProperty(window,'sessionStorage',{configurable:true,get:function(){return SS}})}catch(e){}
try{Object.defineProperty(document,'cookie',{configurable:true,get:function(){return ''},set:function(){}})}catch(e){}})();<\/script>`;
 if(/<head[^>]*>/i.test(html))return html.replace(/<head[^>]*>/i,m=>m+shim);
 if(/<html[^>]*>/i.test(html))return html.replace(/<html[^>]*>/i,m=>m+'<head>'+shim+'</head>');
 return shim+html}
