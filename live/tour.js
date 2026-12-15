/* Pair Up guided tours: teacher guide + students guide (with EN / AR / ZH subtitles).
   Open with any element carrying data-tour="teacher" or data-tour="students", or PU_TOUR.open('teacher'). */
(function(){
const css=`
.tour{position:fixed;inset:0;z-index:200;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 50% -10%,#0b3a4a 0,#071a27 45%,#040d14 100%);color:#f4fbfa;animation:tIn .45s cubic-bezier(.22,1,.36,1) both;font-size:clamp(13px,1.05vw,18px)}
@keyframes tIn{from{opacity:0;transform:scale(1.02)}}
.tour *{box-sizing:border-box}
.t-top{display:flex;align-items:center;gap:14px;padding:18px 26px 0}
.t-top img{height:34px}
.t-kind{font-family:var(--disp);font-weight:900;font-size:1.35em;background:linear-gradient(90deg,#8fe3d3,#c4b5fd);-webkit-background-clip:text;background-clip:text;color:transparent}
.t-sp{flex:1}
.t-skip{padding:.6em 1.2em;border-radius:14px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);font-weight:800;color:#f4fbfa;cursor:pointer;font:inherit;font-weight:800}
.t-skip:hover{background:rgba(255,255,255,.16)}
.t-bar{display:flex;gap:6px;padding:14px 26px 0}
.t-bar i{flex:1;height:6px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;cursor:pointer;position:relative}
.t-bar i.on::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#4cb7a5,#8b5cf6)}
.t-bar i.cur::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#4cb7a5,#8b5cf6);transform-origin:left;transform:scaleX(var(--p,1))}
.t-main{flex:1;min-height:0;display:grid;grid-template-columns:1.05fr 1fr;gap:3vw;align-items:center;padding:2vh 4vw}
.t-stage{height:100%;max-height:66vh;min-height:280px;display:grid;place-items:center;position:relative;overflow:visible;font-size:clamp(13px,1.15vw,22px)}
.t-stage .m-scr{width:min(46vw,100%)}.t-stage .m-ph{width:min(15vw,62%,300px)}.t-stage .m-ph.sm{width:min(11vw,80%,220px)}
.t-txt .t-n{display:inline-flex;align-items:center;gap:8px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:.8em;color:#8fe3d3;margin-bottom:12px}
.t-txt .t-n b{display:grid;place-items:center;width:2.2em;height:2.2em;border-radius:50%;background:linear-gradient(135deg,#4cb7a5,#8b5cf6);color:#fff;font-family:var(--disp);letter-spacing:0;font-size:1.1em}
.t-txt h2{font-family:var(--disp);font-size:clamp(28px,3.1vw,54px);line-height:1.05;font-weight:900;margin:0 0 14px;letter-spacing:-.02em}
.t-txt p{font-size:1.22em;line-height:1.55;color:#cfe3e1;margin:0 0 16px}
.t-txt ul{list-style:none;padding:0;margin:0;display:grid;gap:10px}
.t-txt li{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);font-weight:600;line-height:1.4}
.t-txt li span{font-size:1.35em;line-height:1}
.t-anim{animation:tUp .55s cubic-bezier(.22,1,.36,1) both}
.t-anim>*{animation:tUp .55s cubic-bezier(.22,1,.36,1) both}
.t-anim>*:nth-child(2){animation-delay:.07s}.t-anim>*:nth-child(3){animation-delay:.14s}.t-anim>*:nth-child(4){animation-delay:.21s}
.t-txt li:nth-child(1){animation:tUp .5s .2s both}.t-txt li:nth-child(2){animation:tUp .5s .3s both}.t-txt li:nth-child(3){animation:tUp .5s .4s both}.t-txt li:nth-child(4){animation:tUp .5s .5s both}
@keyframes tUp{from{opacity:0;transform:translateY(16px)}}
.t-sub{margin:0 4vw;padding:14px 22px;border-radius:20px;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.12);text-align:center;display:grid;gap:6px}
.t-sub .en{font-family:var(--disp);font-weight:800;font-size:clamp(18px,1.9vw,32px);line-height:1.25}
.t-sub .ar{direction:rtl;font-family:'Noto Sans Arabic','Segoe UI',Tahoma,sans-serif;font-size:clamp(16px,1.55vw,26px);color:#fde68a;font-weight:700;line-height:1.5}
.t-sub .zh{font-family:'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif;font-size:clamp(16px,1.5vw,25px);color:#a5f3fc;font-weight:700}
.t-sub .en,.t-sub .ar,.t-sub .zh{animation:tUp .5s both}.t-sub .ar{animation-delay:.12s}.t-sub .zh{animation-delay:.24s}
.t-nav{display:flex;align-items:center;gap:12px;padding:16px 26px 22px}
.t-btn{min-height:52px;padding:0 1.6em;border-radius:16px;border:0;font:inherit;font-family:var(--disp);font-weight:800;font-size:1.15em;cursor:pointer;color:#fff;background:linear-gradient(135deg,#4cb7a5,#8b5cf6);box-shadow:0 10px 30px rgba(76,183,165,.25);display:inline-flex;align-items:center;gap:8px}
.t-btn.g{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);box-shadow:none}
.t-btn[disabled]{opacity:.35;pointer-events:none}
.t-cnt{font-weight:800;color:#8fb3b3}
.t-ic{width:52px;height:52px;border-radius:16px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);color:#fff;font-size:1.3em;cursor:pointer;display:grid;place-items:center}
/* mock devices */
.m-ph{width:min(270px,62%);aspect-ratio:9/18.5;border-radius:38px;background:#0b1620;border:3px solid #2a3b47;box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 0 0 6px #050b10;position:relative;overflow:hidden;padding:30px 14px 14px;display:flex;flex-direction:column;gap:9px}
.m-ph::before{content:'';position:absolute;top:10px;left:50%;transform:translateX(-50%);width:34%;height:14px;border-radius:99px;background:#050b10}
.m-ph.sm{width:min(190px,40%)}
.m-scr{position:relative;width:min(560px,96%);aspect-ratio:16/10;border-radius:20px;background:linear-gradient(180deg,#0f2a38,#08202c);border:3px solid #2a3b47;box-shadow:0 30px 80px rgba(0,0,0,.55);padding:14px;display:flex;flex-direction:column;gap:10px;overflow:hidden}
.m-scr::after{content:'';position:absolute;left:44%;right:44%;bottom:-20px;height:20px;background:#2a3b47}
.m-h{display:flex;align-items:center;gap:8px;font-family:var(--disp);font-weight:900;font-size:.95em}
.m-h i{font-style:normal;padding:2px 8px;border-radius:99px;background:rgba(255,255,255,.1);font-size:.75em;font-weight:800}
.m-card{border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);padding:9px 10px;font-size:.78em;font-weight:700}
.m-inp{height:34px;border-radius:10px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.14);display:flex;align-items:center;padding:0 10px;font-weight:800;font-size:.82em}
.m-inp.f{border-color:#8fe3d3;box-shadow:0 0 0 3px rgba(143,227,211,.18)}
.m-b{height:36px;border-radius:11px;background:linear-gradient(135deg,#4cb7a5,#8b5cf6);display:grid;place-items:center;font-family:var(--disp);font-weight:800;font-size:.85em}
.m-lbl{font-size:.62em;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#6f9296}
.m-lv{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.m-lv span{padding:7px 6px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);font-size:.7em;font-weight:800;text-align:center}
.m-lv span.on{border-color:#8fe3d3;background:rgba(143,227,211,.18)}
.m-qr{width:44%;aspect-ratio:1;background:#fff;border-radius:12px;padding:8px;display:grid;grid-template-columns:repeat(7,1fr);gap:2px;position:relative;overflow:hidden}
.m-qr b{background:#04121a;border-radius:2px}.m-qr b.o{background:transparent}
.m-scan{position:absolute;left:0;right:0;height:3px;background:#34d399;box-shadow:0 0 14px #34d399;animation:scan 1.8s ease-in-out infinite}
@keyframes scan{0%,100%{top:6%}50%{top:92%}}
.m-code{font-family:var(--disp);font-weight:900;font-size:2.3em;letter-spacing:.12em;background:linear-gradient(90deg,#8fe3d3,#c4b5fd);-webkit-background-clip:text;background-clip:text;color:transparent;line-height:1}
.m-pl{display:flex;flex-wrap:wrap;gap:6px}
.m-pl span{display:inline-flex;align-items:center;gap:5px;padding:3px 9px 3px 3px;border-radius:99px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);font-weight:800;font-size:.72em;animation:tPop .5s cubic-bezier(.34,1.56,.64,1) both}
.m-pl span i{font-style:normal;display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--c,#8fe3d3);color:#04121a;font-weight:900;font-size:.9em}
@keyframes tPop{from{opacity:0;transform:scale(.4)}}
.m-big{font-family:var(--disp);font-weight:900;font-size:6.5em;line-height:1;text-align:center;background:linear-gradient(180deg,#fff,#8fe3d3);-webkit-background-clip:text;background-clip:text;color:transparent}
.m-cd{flex:1;display:grid;place-items:center;position:relative}
.m-cd span{position:absolute;opacity:0;animation:cd 5s infinite}
.m-cd span:nth-child(2){animation-delay:1s}.m-cd span:nth-child(3){animation-delay:2s}.m-cd span:nth-child(4){animation-delay:3s}.m-cd span:nth-child(5){animation-delay:4s}
@keyframes cd{0%{opacity:0;transform:scale(1.6)}4%{opacity:1;transform:scale(1)}18%{opacity:1}20%,100%{opacity:0;transform:scale(.7)}}
.m-rv{flex:1;display:grid;place-items:center;text-align:center;border-radius:18px;background:radial-gradient(circle at 50% 35%,color-mix(in srgb,var(--c) 45%,transparent),transparent 70%)}
.m-emo{font-size:4.6em;line-height:1;animation:bob 1.6s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(-8px) rotate(-4deg)}}
.m-task{border-radius:13px;padding:9px 10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);font-size:.72em;font-weight:700;line-height:1.35}
.m-task.cur{border-color:#8fe3d3;background:rgba(143,227,211,.1)}
.m-task.dn{opacity:.55}
.m-task .ar{direction:rtl;color:#fde68a;font-size:.95em;margin-top:3px}.m-task .zh{color:#a5f3fc;font-size:.95em;margin-top:2px}
.m-acts{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.m-act{height:34px;border-radius:10px;display:grid;place-items:center;font-weight:800;font-size:.72em;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14)}
.m-act.y{background:rgba(52,211,153,.2);border-color:rgba(52,211,153,.6);animation:tap 2.4s infinite}
@keyframes tap{0%,60%,100%{transform:scale(1)}70%{transform:scale(.92)}80%{transform:scale(1.04);box-shadow:0 0 0 8px rgba(52,211,153,.2)}}
.m-gc{border-radius:13px;padding:8px;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 20%,#0b2230),#0a1c28);border:1.5px solid color-mix(in srgb,var(--c) 50%,transparent);font-size:.68em;font-weight:800}
.m-gc.fin{box-shadow:0 0 0 2px #fbbf24}
.m-gc .b3{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;margin-top:6px}
.m-gc .b3 i{height:6px;border-radius:99px;background:rgba(255,255,255,.12)}
.m-gc .b3 i.on{background:linear-gradient(90deg,#34d399,#8fe3d3);animation:fillx 1s both}
@keyframes fillx{from{transform:scaleX(0);transform-origin:left}}
.m-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
.m-dock{display:flex;flex-wrap:wrap;gap:5px;align-items:center;padding:7px;border-radius:12px;background:rgba(0,0,0,.3);font-size:.66em;font-weight:800}
.m-dock span{padding:4px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.14)}
.m-dock span.on{border-color:#8fe3d3;background:rgba(143,227,211,.2)}
.m-dock .go{margin-left:auto;background:linear-gradient(135deg,#4cb7a5,#8b5cf6);border:0;padding:6px 12px;animation:tap 2.4s infinite}
.m-pod{display:flex;align-items:flex-end;justify-content:center;gap:10px;flex:1}
.m-pod div{width:26%;text-align:center;font-weight:900;font-size:.8em}
.m-pod i{display:block;border-radius:10px 10px 0 0;background:linear-gradient(135deg,#4cb7a5,#8b5cf6);margin-top:6px;animation:growy 1s cubic-bezier(.34,1.56,.64,1) both}
@keyframes growy{from{transform:scaleY(0);transform-origin:bottom}}
.m-pair{display:flex;align-items:center;justify-content:center;gap:4%;width:100%;height:100%}
.m-pair .m-ph{animation:near 3s ease-in-out infinite alternate}
.m-pair .m-ph:last-child{animation-name:near2}
@keyframes near{from{transform:translateX(-40px) rotate(-6deg)}to{transform:translateX(4px) rotate(-2deg)}}
@keyframes near2{from{transform:translateX(40px) rotate(6deg)}to{transform:translateX(-4px) rotate(2deg)}}
.m-rules{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(560px,100%)}
.m-rules div{border-radius:20px;padding:18px 14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);text-align:center;font-weight:800;font-size:1.05em;animation:tPop .5s both}
.m-rules div b{display:block;font-size:2.4em;margin-bottom:6px}
.m-rules div:nth-child(2){animation-delay:.1s}.m-rules div:nth-child(3){animation-delay:.2s}.m-rules div:nth-child(4){animation-delay:.3s}
.m-hand{position:absolute;font-size:2.6em;animation:hand 2.4s ease-in-out infinite;filter:drop-shadow(0 6px 10px rgba(0,0,0,.5))}
@keyframes hand{0%,100%{transform:translate(0,0)}50%{transform:translate(-10px,-12px)}}
@media (max-width:820px){
 .tour{font-size:14px}
 .t-main{grid-template-columns:1fr;grid-template-rows:auto auto;align-content:start;overflow:auto;gap:14px;padding:12px 16px}
 .t-stage{height:auto;min-height:0;max-height:none;padding:6px 0}
 .m-ph{width:min(200px,56vw)}.m-ph.sm{width:min(140px,38vw)}.m-scr{width:100%}
 .t-txt h2{font-size:26px}.t-txt p{font-size:1.05em}
 .t-top{padding:12px 14px 0}.t-bar{padding:10px 14px 0}.t-nav{padding:10px 14px max(14px,env(safe-area-inset-bottom))}
 .t-sub{margin:0 12px;padding:10px 12px}
 .t-btn{min-height:48px;padding:0 1.1em}.t-ic{width:48px;height:48px}
 .t-cnt{display:none}
 .m-big{font-size:4.6em}
}
@media (max-width:820px){
 .tour{overflow-x:hidden}
 .t-top img{display:none}.t-kind{font-size:1.15em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.t-skip{padding:.5em .8em;white-space:nowrap}
 .t-stage{font-size:11px;height:38vh;min-height:220px;max-height:none;overflow:hidden;padding:0}
 .t-stage .m-scr{width:100%}.t-stage .m-ph{width:min(150px,42vw);border-radius:28px;padding:24px 10px 10px}.t-stage .m-ph.sm{width:min(112px,29vw)}
 .t-stage .m-pair{gap:2%}.t-stage .m-rules{gap:8px}.t-stage .m-rules div{padding:10px 8px;font-size:1.1em}
 .t-txt h2{font-size:24px;margin-bottom:10px}.t-txt li{padding:9px 11px}
 .t-nav{flex-wrap:wrap;gap:8px}.t-nav .t-btn{flex:1 1 auto;justify-content:center;font-size:1em}.t-nav .t-sp{display:none}
 .tour.stu .t-txt ul{display:none}
 .t-sub .en{font-size:17px}.t-sub .ar,.t-sub .zh{font-size:15px}
}
@media (prefers-reduced-motion:reduce){.tour *{animation:none!important}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

const QR='1110111101010111100110011010111011010100111110101'.split('').map(c=>`<b class="${c==='1'?'':'o'}"></b>`).join('');
const PL=(list)=>`<div class="m-pl">${list.map((x,i)=>`<span style="animation-delay:${.15+i*.22}s;--c:${x[2]}"><i>${x[0]}</i>${x[1]}</span>`).join('')}</div>`;
const NAMES=[[1,'Omar','#4ade80'],[2,'Mei','#4ade80'],[3,'Sara','#fbbf24'],[4,'Ali','#38bdf8'],[5,'Lina','#fbbf24'],[6,'Chen','#38bdf8'],[7,'Yusuf','#a78bfa'],[8,'Aisha','#a78bfa']];
const phone=(inner,cls='')=>`<div class="m-ph ${cls}">${inner}</div>`;
const screen=inner=>`<div class="m-scr">${inner}</div>`;
const scrHead=(pill)=>`<div class="m-h">🧩 Pair Up <i>${pill}</i><span style="flex:1"></span><i>⛶</i></div>`;

/* ---------- stages ---------- */
const S={
 welcome:()=>`<div class="m-pair">${phone(`<div class="m-rv" style="--c:#fb923c"><div><div class="m-emo">🦊</div><div style="font-family:var(--disp);font-weight:900;margin-top:8px">#3 Sara</div></div></div>`,'sm')}${screen(scrHead('Round 2 · 💬 Talk Time')+`<div class="m-grid">${[['🦊','#fb923c',3,1],['🐼','#e5e7eb',2,0],['🐸','#4ade80',3,1],['🦁','#fbbf24',1,0],['🐬','#38bdf8',2,0],['🦄','#f0abfc',0,0]].map(([e,c,n,f])=>`<div class="m-gc ${f?'fin':''}" style="--c:${c}">${e} ${f?'🥇':''}<div class="b3">${[1,2,3].map(t=>`<i class="${t<=n?'on':''}"></i>`).join('')}</div></div>`).join('')}</div>`)}${phone(`<div class="m-rv" style="--c:#fb923c"><div><div class="m-emo">🦊</div><div style="font-family:var(--disp);font-weight:900;margin-top:8px">#5 Lina</div></div></div>`,'sm')}</div>`,
 start:()=>screen(`<div style="flex:1;display:grid;place-items:center;text-align:center"><div><div class="m-code" style="font-size:2.6em;letter-spacing:0">Pair Up</div><div style="color:#a9c8c8;font-size:.8em;margin:6px 0 14px">The Activity Hour game</div><div class="m-inp f" style="width:280px;margin:0 auto 10px;justify-content:center">Activity Hour · One South</div><div class="m-b" style="width:280px;margin:0 auto;animation:tap 2.4s infinite">Start a new game</div></div></div>`)+`<span class="m-hand" style="right:22%;bottom:16%">👆</span>`,
 join:()=>screen(scrHead('Lobby')+`<div style="flex:1;display:grid;grid-template-columns:38% 1fr;gap:12px;min-height:0"><div class="m-card" style="display:grid;place-items:center;text-align:center;gap:6px"><div class="m-lbl">Scan to join</div><div class="m-qr" style="width:70%">${QR}<div class="m-scan"></div></div><div class="m-code">4821</div></div><div class="m-card"><div class="m-h" style="margin-bottom:8px">Players <span style="color:#8fe3d3">8</span></div>${PL(NAMES)}</div></div>`),
 settings:()=>screen(scrHead('Lobby · 8 players')+`<div class="m-card" style="flex:1">${PL(NAMES)}</div><div class="m-dock"><b style="color:#6f9296">GAME</b><span class="on">💬 Talk</span><span>🤝 Team</span><span>🕵️ Guess</span><span>⚡ Speed</span><span>🎤 Debate</span><span>🤐 Taboo</span><span>🎲</span></div><div class="m-dock"><b style="color:#6f9296">GROUPS</b><span class="on">Pairs</span><span>Threes</span><span>Fours</span><b style="color:#6f9296;margin-left:8px">TIMER</b><span>5</span><span class="on">8 min</span><span>10</span><span class="go">🎲 Pair up</span></div>`),
 count:()=>`<div class="m-pair">${phone(`<div class="m-lbl" style="text-align:center">Get ready to find your partner</div><div class="m-cd"><span class="m-big">5</span><span class="m-big">4</span><span class="m-big">3</span><span class="m-big">2</span><span class="m-big">1</span></div>`)}</div>`,
 reveal:()=>`<div class="m-pair">${phone(`<div class="m-rv" style="--c:#4ade80"><div><div class="m-emo">🐸</div><div style="font-family:var(--disp);font-weight:900;font-size:1.25em;margin:10px 0 4px">Find your partner!</div><div style="color:#a9c8c8;font-size:.75em">Hold your phone up high</div><div class="m-card" style="margin-top:12px">#2 <b>Mei</b></div></div></div>`,'sm')}${phone(`<div class="m-rv" style="--c:#4ade80"><div><div class="m-emo">🐸</div><div style="font-family:var(--disp);font-weight:900;font-size:1.25em;margin:10px 0 4px">Find your partner!</div><div style="color:#a9c8c8;font-size:.75em">Hold your phone up high</div><div class="m-card" style="margin-top:12px">#1 <b>Omar</b></div></div></div>`,'sm')}</div>`,
 missions:()=>phone(`<div class="m-h">💬 Talk Time <i>Round 1</i></div><div class="m-card" style="display:flex;align-items:center;gap:8px">🐸 <span>With <b>#2 Mei</b></span><span style="flex:1"></span><i style="font-style:normal;font-size:.85em;padding:2px 6px;border-radius:8px;background:rgba(143,227,211,.2)">عربي/中文 ✓</i></div><div class="m-task dn">✓ Ask about your partner’s family.</div><div class="m-task cur"><b>2 · Now</b><br>Ask: “What do you do at the weekend?”<div class="ar">اسأل: ماذا تفعل في عطلة نهاية الأسبوع؟</div><div class="zh">问：你周末做什么？</div><div style="color:#8fe3d3;margin-top:4px">💡 At the weekend, I usually…</div></div><div class="m-task">3 · Next</div>`),
 tap:()=>`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;width:100%;align-items:center;justify-items:center">${phone(`<div class="m-lbl">💬 Talk Time</div><div class="m-task cur">Rate the answer</div><div class="m-acts"><div class="m-act y">👍 Great</div><div class="m-act">🤏 Almost</div></div>`,'sm')}${phone(`<div class="m-lbl">⚡ Speed Five</div><div class="m-task cur">Who won?</div><div class="m-acts"><div class="m-act y">🏆 Me</div><div class="m-act">🏆 Mei</div></div>`,'sm')}${phone(`<div class="m-lbl">🤝 Team Mission</div><div class="m-task cur">Finished together?</div><div class="m-act y" style="margin-top:4px">✅ We did it!</div>`,'sm')}</div>`,
 live:()=>screen(scrHead('Round 1 · 💬 Talk Time')+`<div style="flex:1;display:grid;grid-template-columns:1fr 34%;gap:10px;min-height:0"><div class="m-grid" style="align-content:start">${[['🐸','#4ade80',3,'🥇'],['🦁','#fbbf24',3,'🥈'],['🐬','#38bdf8',2,''],['🦉','#a78bfa',1,'']].map(([e,c,n,m])=>`<div class="m-gc ${m?'fin':''}" style="--c:${c}">${e} ${m}<div class="b3">${[1,2,3].map(t=>`<i class="${t<=n?'on':''}"></i>`).join('')}</div></div>`).join('')}</div><div class="m-card" style="display:grid;gap:6px;align-content:start"><div class="m-lbl">Live</div><div style="animation:tUp .5s .2s both">🐸 finished first! 🥇</div><div style="animation:tUp .5s .6s both">🦁 finished! 🥈</div><div style="animation:tUp .5s 1s both">🐬 mission 2 ✓</div></div></div>`),
 next:()=>screen(scrHead('Round 1 complete')+`<div class="m-pod"><div>🦁<br>Sara & Lina<i style="height:70px"></i></div><div>🐸<br>Omar & Mei<i style="height:110px"></i></div><div>🐬<br>Ali & Chen<i style="height:48px"></i></div></div><div class="m-dock"><span>End round</span><span class="go">🎲 New partners · Round 2</span></div>`),
 points:()=>screen(scrHead('🏆 Leaderboard')+`<div style="display:grid;gap:6px">${[['🥇','Mei',48],['🥈','Omar',45],['🥉','Sara',40],['4','Chen',36],['5','Lina',31]].map(([r,n,p],i)=>`<div class="m-card" style="display:flex;gap:10px;animation:tUp .5s ${.1+i*.12}s both"><b style="width:26px">${r}</b><span style="flex:1">${n}</span><b style="color:#fde68a">${p}</b></div>`).join('')}</div>`),
 rules:()=>`<div class="m-rules"><div><b>🇬🇧</b>English only</div><div><b>🗣️</b>Everyone speaks</div><div><b>🤝</b>Be honest when you vote</div><div><b>⏰</b>Stay until the end</div></div>`,
 studentsBtn:()=>screen(`<div style="flex:1;display:grid;place-items:center;text-align:center"><div><div style="font-size:3.4em">🎓</div><div class="m-code" style="font-size:1.6em;letter-spacing:0;margin:6px 0">Show students how to play</div><div style="color:#a9c8c8;font-size:.8em">A step-by-step guide with English, Arabic and Chinese subtitles</div></div></div>`)
};

/* ---------- content ---------- */
const TEACHER=[
 {s:'welcome',t:'Welcome to Pair Up',p:'Pair Up turns the Activity Hour into a live speaking game. Every student speaks with a partner at their own level, and the big screen shows the whole room playing.',l:[['📱','Students play on their own phones. No app to install.'],['🧠','Partners are matched by level, so the missions are never too hard or too easy.'],['🏆','Points, medals and a live leaderboard keep everyone moving.']]},
 {s:'start',t:'1. Start a new game',p:'Open Pair Up on the projector and press <b>Start a new game</b>. You can give the session a name, like “Activity Hour · One South”.',l:[['⛶','Press the full-screen button so the whole room can see.'],['🔊','Turn the sound on: it plays when students join and when teams finish.'],['🔁','Closed the page by mistake? Press “Continue game” to go back.']]},
 {s:'join',t:'2. Students join',p:'Students scan the QR code, or open the link and type the 4-digit code. They type their first name and choose their level. Each student gets a number.',l:[['👀','Names appear live, coloured by level.'],['❌','Click a name to remove a wrong or duplicate player.'],['⏳','Wait until everyone is in before pairing.']]},
 {s:'settings',t:'3. Choose the game',p:'At the bottom, choose a game, the group size and a timer.',l:[['🏅','Best choice: 🏅 5-Round Match. Each pair plays 5 different rounds: Interaction, Teamwork, Speed Quiz, Spelling Race and Sentence Race.'],['🎮','Or a single game: 💬 Talk Time, 🤝 Team Mission, 🕵️ Describe & Guess, ⚡ Speed Five, 🎤 Mini Debate, 🤐 Don’t Say It, 🎲 Surprise.'],['👥','Pairs, threes or fours. Use threes or fours for big groups.'],['⏱️','A timer of 5 to 15 minutes, or Off.']]},
 {s:'count',t:'4. Press “Pair up”',p:'Every phone counts down 5, 4, 3, 2, 1 at the same time. It builds excitement, so let the room count out loud with you!',l:[['🎯','Students are paired with their own level first.'],['➕','An odd student joins a nearby level, so nobody is left alone.']]},
 {s:'reveal',t:'5. Students find their partner',p:'Each phone shows a team animal and colour, plus the partner’s number and name. Students hold their phones up high and find the same animal.',l:[['🐸','Same animal = same team.'],['🪑','Ask them to sit together before starting.']]},
 {s:'missions',t:'6. Five rounds per match',p:'In the 5-Round Match, partners play: 💬 Interaction (ask and rate), 🤝 Teamwork (each phone shows different clues, they solve it together), ⚡ Speed Quiz, 🔤 Spelling Race and 🗣️ Sentence Race. The races are first-correct-wins.',l:[['🎚️','The pair always plays the lower level of the two, so nobody is lost. Starters is very easy; Intermediate is much harder.'],['🌐','Arabic and Chinese help is one tap away on every round.'],['🔁','A student who leaves by mistake comes back to the same question with all their points.']]},
 {s:'tap',t:'7. How points work',p:'Points are given automatically on the phones.',l:[['⚡','Races: first correct answer +10, correct but second +5.'],['🤝','Teamwork: +12 each when both choose the right answer.'],['👍','Interaction: your partner rates your answer (+10 or +4).'],['🥇','First 3 pairs to finish all 5 rounds get +20, +15, +10.']]},
 {s:'live',t:'8. Watch the room live',p:'The big screen shows every team’s progress bars, a live feed and medals for the first teams to finish.',l:[['🥇','The first 3 teams to finish get gold, silver and bronze.'],['🚶','Walk around: help slow teams and check they speak English.'],['⏰','When the timer ends, the screen warns you.']]},
 {s:'next',t:'9. Next round or end',p:'Press <b>End round</b> to show the podium with confetti. Then press <b>Pair up</b> again for new partners and a new game.',l:[['🔀','New rounds avoid repeating the same partners.'],['🕐','In one hour, 3–4 rounds work best.'],['🏁','Press “End game” for the final results on every phone.']]},
 {s:'studentsBtn',t:'Tip: show the students guide first',p:'Before the first round, open the <b>🎓 Students guide</b> on the projector. It shows students how to play, step by step, with English, Arabic and Chinese subtitles.',l:[['▶️','It plays by itself. You can pause or go back at any time.'],['📌','The guide buttons are always at the top of the screen.']]}
];
const STUDENTS=[
 {s:'join',t:'Scan the QR code',en:'Scan the QR code on the big screen with your phone camera.',ar:'امسح رمز QR الموجود على الشاشة الكبيرة بكاميرا هاتفك.',zh:'用手机相机扫描大屏幕上的二维码。',l:[['📷','No QR scanner? Open the link and type the 4-digit code.']]},
 {s:null,t:'Type your name and level',en:'Type your first name and choose your level. You get a number.',ar:'اكتب اسمك الأول واختر مستواك. ستحصل على رقم.',zh:'输入你的名字，选择你的级别。你会得到一个号码。',l:[['🎚️','Not sure of your level? Choose the one on your class name.']]},
 {s:'count',t:'Get ready!',en:'Wait for your teacher. When the teacher presses Pair up, count down together: 5, 4, 3, 2, 1!',ar:'انتظر معلمك. عندما يضغط المعلم على الزر، عُدّوا معًا: ٥، ٤، ٣، ٢، ١!',zh:'等老师开始。老师按下按钮后，一起倒数：5、4、3、2、1！',l:[['📵','Keep the page open. Do not close it.']]},
 {s:'reveal',t:'Find your partner',en:'You see an animal and your partner’s number. Hold your phone up high and find the same animal!',ar:'سترى حيوانًا ورقم زميلك. ارفع هاتفك عاليًا وابحث عن نفس الحيوان!',zh:'你会看到一个动物和同伴的号码。把手机举高，找到相同的动物！',l:[['🪑','Sit together with your team.']]},
 {s:'missions',t:'Play 5 rounds together',en:'You play 5 rounds with your partner: talk, team up, then race! Spell words and build sentences fast.',ar:'تلعب ٥ جولات مع زميلك: تحدّث، تعاون، ثم تسابق! تهجَّ الكلمات وكوّن الجمل بسرعة.',zh:'你和同伴玩5轮：聊天、合作，然后比赛！快速拼单词、组句子。',l:[['🌐','Don’t understand? Tap عربي/中文 for help.'],['💡','Use the sentence starter to begin.']]},
 {s:'tap',t:'Teamwork and races',en:'In Teamwork, your phone shows different clues. Read them to your partner and choose together. In races, the first correct answer wins!',ar:'في العمل الجماعي، يعرض هاتفك أدلة مختلفة. اقرأها لزميلك واختارا معًا. في السباقات، أول إجابة صحيحة تفوز!',zh:'在团队合作中，你的手机显示不同的线索。读给同伴听，一起选择。在比赛中，第一个答对的人赢！',l:[['🤝','Vote honestly. If you don’t agree, everyone gets 5 points.']]},
 {s:'points',t:'Win points!',en:'Win points for every mission. The fastest teams get gold, silver and bronze medals. Look at the big screen!',ar:'اربح نقاطًا في كل مهمة. أسرع الفرق تحصل على ميداليات ذهبية وفضية وبرونزية. انظر إلى الشاشة الكبيرة!',zh:'每完成一个任务都能得分。最快的队伍获得金、银、铜牌。看大屏幕！',l:[['🔀','Every round you get a new partner.']]},
 {s:'rules',t:'The rules',en:'Speak English only. Everyone speaks. Be honest. Stay until the end. Have fun!',ar:'تحدّث بالإنجليزية فقط. الجميع يتحدث. كن صادقًا. ابقَ حتى النهاية. استمتع!',zh:'只说英语。每个人都要说。诚实投票。待到最后。玩得开心！',l:[]}
];
S.name=()=>phone(`<div class="m-h" style="justify-content:center">🧩 Pair Up</div><div class="m-lbl">Your name</div><div class="m-inp f">Sara<span style="animation:blink 1s infinite">|</span></div><div class="m-lbl">Your level</div><div class="m-lv"><span>🌱 Starters</span><span>🌿 Beginner</span><span class="on">🌳 Elementary</span><span>⭐ Pre-Int</span><span>🚀 Intermediate</span><span>👑 Upper +</span></div><div class="m-b" style="margin-top:auto;animation:tap 2.4s infinite">Join the game</div>`);
STUDENTS[1].s='name';

/* ---------- player ---------- */
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let el=null,kind='',i=0,timer=null,paused=false,t0=0,raf=0,subs=true;
const DUR=11000;
function steps(){return kind==='students'?STUDENTS:TEACHER}
function close(){if(!el)return;clearTimeout(timer);cancelAnimationFrame(raf);el.remove();el=null;document.removeEventListener('keydown',key);try{localStorage.setItem('pu_tour_'+kind,'1')}catch(e){}}
function key(e){if(e.key==='Escape')close();else if(e.key==='ArrowRight')go(i+1);else if(e.key==='ArrowLeft')go(i-1);else if(e.key===' '&&kind==='students'){e.preventDefault();toggle()}}
function tick(){if(!el)return;const b=el.querySelector('.t-bar i.cur');const p=paused?(b&&+b.dataset.p||0):Math.min(1,(Date.now()-t0)/DUR);if(b){b.style.setProperty('--p',p);if(!paused)b.dataset.p=p}if(!paused&&p>=1){if(i<steps().length-1)go(i+1);else{paused=true;draw()}return}raf=requestAnimationFrame(tick)}
function toggle(){paused=!paused;if(!paused){const b=el.querySelector('.t-bar i.cur');t0=Date.now()-(+(b&&b.dataset.p)||0)*DUR;tick()}el.querySelector('#t-pp').textContent=paused?'▶':'❚❚'}
function go(n){const L=steps();if(n<0||n>=L.length)return;i=n;t0=Date.now();draw()}
function draw(){const L=steps(),x=L[i],stu=kind==='students',last=i===L.length-1;cancelAnimationFrame(raf);
 const txt=stu?`<div class="t-n"><b>${i+1}</b>Step ${i+1} of ${L.length}</div><h2>${E(x.t)}</h2>${x.l.length?`<ul>${x.l.map(([a,b])=>`<li><span>${a}</span><div>${E(b)}</div></li>`).join('')}</ul>`:''}`
  :`<div class="t-n"><b>${i===0?'★':i}</b>${i===0?'Teacher guide':'Step '+i+' of '+(L.length-2)}</div><h2>${x.t}</h2><p>${x.p}</p><ul>${x.l.map(([a,b])=>`<li><span>${a}</span><div>${b}</div></li>`).join('')}</ul>`;
 el.innerHTML=`<div class="t-top"><img src="../logo_white.png" alt="Excel"><span class="t-kind">${stu?'🎓 How to play Pair Up':'📖 Pair Up · Teacher guide'}</span><span class="t-sp"></span>${stu?`<button class="t-skip" id="t-sb">${subs?'Subtitles ✓':'Subtitles'}</button>`:''}<button class="t-skip" id="t-x">${last?'Close ✕':'Skip ✕'}</button></div>
 <div class="t-bar">${L.map((_,k)=>`<i data-k="${k}" class="${k<i?'on':k===i?'cur':''}" style="--p:${stu?0:1}"></i>`).join('')}</div>
 <div class="t-main"><div class="t-stage t-anim">${S[x.s]()}</div><div class="t-txt t-anim">${txt}</div></div>
 ${stu&&subs?`<div class="t-sub" aria-live="polite"><div class="en">${E(x.en)}</div><div class="ar">${E(x.ar)}</div><div class="zh">${E(x.zh)}</div></div>`:''}
 <div class="t-nav"><button class="t-btn g" id="t-pv" ${i===0?'disabled':''}>← Back</button>${stu?`<button class="t-ic" id="t-pp" title="Pause / play">${paused?'▶':'❚❚'}</button>`:''}<span class="t-sp"></span><span class="t-cnt">${i+1} / ${L.length}</span>
 ${last?(stu?`<button class="t-btn g" id="t-rp">↺ Watch again</button><button class="t-btn" id="t-x2">Let’s play! 🎉</button>`:`<button class="t-btn g" id="t-st">🎓 Open students guide</button><button class="t-btn" id="t-x2">Got it ✓</button>`):`<button class="t-btn" id="t-nx">Next →</button>`}</div>`;
 const on=(id,f)=>{const b=el.querySelector(id);if(b)b.onclick=f};
 on('#t-x',close);on('#t-x2',close);on('#t-nx',()=>go(i+1));on('#t-pv',()=>go(i-1));on('#t-pp',toggle);
 on('#t-sb',()=>{subs=!subs;draw()});on('#t-rp',()=>{paused=false;go(0)});on('#t-st',()=>{close();open('students')});
 el.querySelectorAll('.t-bar i').forEach(b=>b.onclick=()=>go(+b.dataset.k));
 if(stu){if(paused){const b=el.querySelector('.t-bar i.cur');if(b){b.dataset.p=0}}else tick()}}
function open(k){if(el)close();kind=k==='students'?'students':'teacher';i=0;paused=false;subs=true;el=document.createElement('div');el.className='tour'+(kind==='students'?' stu':'');el.setAttribute('role','dialog');el.setAttribute('aria-label',kind==='students'?'How to play':'Teacher guide');document.body.appendChild(el);document.addEventListener('keydown',key);t0=Date.now();draw()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tour]');if(b){e.preventDefault();open(b.dataset.tour)}});
window.PU_TOUR={open,close,seen:k=>{try{return !!localStorage.getItem('pu_tour_'+k)}catch(e){return true}}};
})();
