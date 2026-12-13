/* Excel Game Zone – classroom games FX layer (Dec 2026 revamp). Loaded after the game script. */
(function(){
  const DEC={boom:['💥','💣','🔥','⭐','🎁'],mil:['💰','💎','🏆','💵','👑'],fort:['👪','❓','🎯','📊','✨'],draw:['🎨','✏️','🖌️','🖍️','🌈'],hang:['🔤','🅰️','🅱️','❓','✏️'],scram:['🔀','🔠','💡','⏱️','🧠'],unj:['🧩','📝','💬','✨','🔗'],rw:['✅','❌','🤔','📝','💡'],ws:['🔎','🔤','👀','✨','🧭'],wheel:['🎡','🎤','🗣️','⭐','🎉'],flag:['🏳️','🌍','🗺️','✈️','🧭'],bb:['🐝','🍯','🔤','⭐','🏆'],live:['⚡','🎮','⭐','🏆']};
  const PAL={boom:['#ff6a3d','#c2185b','#7c3aed'],mil:['#2b3fb8','#0ea5e9','#6d28d9'],fort:['#f2a33a','#d1495b','#7c3aed'],draw:['#2fae7a','#16697a','#0ea5e9'],hang:['#5b5bd6','#2b2b7a','#14b8a6'],scram:['#e8505b','#8a4fd1','#0ea5e9'],unj:['#16a3b8','#0b5e6b','#7c3aed'],rw:['#2fae7a','#3d7bd6','#a855f7'],ws:['#f2a33a','#2fae7a','#0ea5e9'],wheel:['#c2185b','#f2a33a','#7c3aed'],flag:['#3d7bd6','#2fae7a','#f2a33a'],bb:['#f2c14e','#e07a2e','#7c3aed']};
  const stage=document.getElementById('stage');if(!stage)return;
  const gameId=()=>{try{return (G&&G.game)||''}catch(e){return ''}};
  function decals(id){let d=stage.querySelector('.gz-decals');if(!d){d=document.createElement('div');d.className='gz-decals';stage.prepend(d)}
    const set=DEC[id]||['⭐','✨'];d.innerHTML=Array.from({length:16},(_,i)=>'<span style="left:'+(Math.random()*100)+'%;font-size:'+(26+Math.random()*44|0)+'px;animation-duration:'+(14+Math.random()*16).toFixed(1)+'s;animation-delay:-'+(Math.random()*20).toFixed(1)+'s;--r:'+((Math.random()*120-60)|0)+'deg">'+set[i%set.length]+'</span>').join('');
    const p=PAL[id]||PAL.boom;stage.style.setProperty('--gz-a',p[0]);stage.style.setProperty('--gz-b',p[1]);stage.style.setProperty('--gz-c',p[2])}
  function intro(id){let L=[];try{L=GAMES}catch(e){}const g=L.find(x=>x[0]===id);if(!g)return;const el=document.createElement('div');el.className='gz-intro';
    el.innerHTML='<div class="ring"></div><div class="in"><span class="ic">'+g[1]+'</span><h1>'+g[2]+'</h1><p>Get ready!</p></div>';document.body.appendChild(el);setTimeout(()=>el.remove(),1300)}
  /* track game timers so closing the game stops late pop-ups */
  const T=new Set(),st0=window.setTimeout.bind(window),ct0=window.clearTimeout.bind(window);
  window.setTimeout=function(f,ms){let id;id=st0(function(){T.delete(id);if(typeof f==='function')return f.apply(this,arguments)},ms);if(stage.style.display!=='none')T.add(id);return id};
  window.clearTimeout=function(id){T.delete(id);return ct0(id)};
  function killTimers(){T.forEach(id=>ct0(id));T.clear();document.querySelectorAll('.gz-intro,.gz-flash,.gz-boom,.gz-pop').forEach(e=>e.remove());const m=document.getElementById('modal');if(m)m.style.display='none';const t=document.getElementById('toast');if(t)t.classList.remove('on')}
  let wasOpen=false,lastGame='';
  new MutationObserver(()=>st0(()=>{const open=getComputedStyle(stage).display!=='none';if(!open&&wasOpen)killTimers();if(open&&(!wasOpen||gameId()!==lastGame)){lastGame=gameId();decals(lastGame);intro(lastGame)}wasOpen=open},40)).observe(stage,{attributes:true,attributeFilter:['style']});
  /* keep the drawing when the screen size changes */
  let rz;window.addEventListener('resize',()=>{ct0(rz);rz=st0(()=>{try{if(gameId()!=='draw'||!G.ctx)return;const c=document.getElementById('dcv');if(!c)return;const snap=document.createElement('canvas');snap.width=c.width;snap.height=c.height;snap.getContext('2d').drawImage(c,0,0);dInit();const r=c.getBoundingClientRect();G.ctx.drawImage(snap,0,0,r.width,r.height)}catch(e){}},200)});
  document.addEventListener('fullscreenchange',()=>window.dispatchEvent(new Event('resize')));
  /* feedback on the existing sound hooks */
  function flash(c){const f=document.createElement('div');f.className='gz-flash';f.style.background='radial-gradient(circle at 50% 50%,transparent 30%,'+c+' 100%)';document.body.appendChild(f);setTimeout(()=>f.remove(),750)}
  function shake(){const t=document.getElementById('stBody')||stage;t.classList.remove('gz-shake');void t.offsetWidth;t.classList.add('gz-shake');setTimeout(()=>t.classList.remove('gz-shake'),550)}
  function burst(emoji){const b=document.createElement('div');b.className='gz-boom';b.textContent=emoji;document.body.appendChild(b);setTimeout(()=>b.remove(),950)}
  if(typeof window.snd==='function'){const s0=window.snd;window.snd=function(t){try{if(getComputedStyle(stage).display!=='none'){if(t==='ok'){flash('rgba(47,174,122,.75)');if(window.confetti)confetti(60)}else if(t==='bad'){flash('rgba(232,80,91,.7)');shake()}else if(t==='boom'){flash('rgba(255,90,30,.85)');shake();burst('💥')}}}catch(e){}return s0.apply(this,arguments)}}
  /* score pops + leader crown */
  if(typeof window.renderTeams==='function'){const r0=window.renderTeams;window.renderTeams=function(){const out=r0.apply(this,arguments);try{if(TEAMS.length>1){const max=Math.max(...TEAMS.map(t=>t.score));if(max>0)TEAMS.forEach((t,i)=>{if(t.score===max){const el=document.querySelector('#stTeams .team:nth-child('+(i+1)+')');if(el&&!el.querySelector('.gz-crown'))el.insertAdjacentHTML('afterbegin','<i class="gz-crown">👑</i>')}})}}catch(e){}return out}}
  if(typeof window.addScore==='function'){const a0=window.addScore;window.addScore=function(i,p){const out=a0.apply(this,arguments);try{if(p){const el=document.querySelector('#stTeams .team:nth-child('+(i+1)+')');if(el){const r=el.getBoundingClientRect();const pop=document.createElement('div');pop.className='gz-pop';pop.style.left=(r.left+r.width/2)+'px';pop.style.top=(r.top+r.height)+'px';pop.style.color=p>0?'#a7f3d0':'#fecaca';pop.textContent=(p>0?'+':'')+p;document.body.appendChild(pop);setTimeout(()=>pop.remove(),1350)}}}catch(e){}return out}}
  /* home cards: tilt + glare */
  const grid=document.getElementById('games');
  if(grid){grid.addEventListener('pointermove',e=>{const c=e.target.closest('.gcard');if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.transform='translateY(-6px) rotateX('+((.5-y)*12).toFixed(1)+'deg) rotateY('+((x-.5)*14).toFixed(1)+'deg)';c.style.setProperty('--mx',(x*100)+'%');c.style.setProperty('--my',(y*100)+'%')});
    grid.addEventListener('pointerleave',()=>grid.querySelectorAll('.gcard').forEach(c=>c.style.transform=''),true);
    grid.addEventListener('pointerout',e=>{const c=e.target.closest&&e.target.closest('.gcard');if(c&&!c.contains(e.relatedTarget))c.style.transform=''})}
})();
