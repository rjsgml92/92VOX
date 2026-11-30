
const T={
 fun:{n:"즐거움",e:"🎉",c:"#ffb84a",d:"기본 공격력 10, 받는 피해 -1",cd:0},
 joy:{n:"기쁨",e:"🌟",c:"#ffe14a",d:"5초마다 8방향으로 빛을 쏨 (적중 10)",cd:5},
 anger:{n:"분노",e:"😡",c:"#ff4a3d",d:"6초마다 3초간 공격력·속도 폭증",cd:6,dur:3},
 sad:{n:"슬픔",e:"😢",c:"#4aa3ff",d:"지나간 길에 눈물 선이 3초간 남고, 상대가 닿으면 2 피해",cd:0},
 hate:{n:"증오",e:"👿",c:"#8a2be2",d:"7초마다 충전. 충돌 시 상대에 3초 지속 피해",cd:7},
 calm:{n:"침착",e:"😌",c:"#5fd3b0",d:"속도 -30%. 7초마다 3초간 멈추고 커지며 공격력 증가",cd:7,dur:3},
 hunger:{n:"배고픔",e:"🍖",c:"#e08a3c",d:"6초마다 랜덤 위치에 먹이 투척. 내가 먹으면 체력 +10, 상대가 먹으면 -10",cd:6},
 surprise:{n:"놀라움",e:"😲",c:"#ff7ad9",d:"5초마다 위치 랜덤 이동. 공격력 3~17 랜덤",cd:5},
 fear:{n:"겁",e:"😨",c:"#9aa0ad",d:"벽에 튕길 때마다 가시 생성. 상대가 닿으면 피해",cd:0},
 envy:{n:"질투심",e:"🤢",c:"#7bd34a",d:"뱀파이어 이빨로 충돌한 상대를 잡고 2초간 피를 빨아먹음 (0.4초마다 1 피해, 내 체력 +1). 흡혈 후 2.4초간 재흡혈 불가",cd:0},
 revenge:{n:"복수심",e:"🔫",c:"#d83a3a",d:"0.5초마다 상대를 향해 총알 발사 (2 피해)",cd:0},
 bored:{n:"심심함",e:"😐",c:"#a8b0c0",d:"7초마다 도형을 3바퀴 돌며 돌진. 도는 동안 공격력 10, 내 피해 없음",cd:7},
 tired:{n:"힘듬",e:"😩",c:"#78a0ff",d:"6초마다 있던 자리에 3초간 영역 (0.1초마다 1 피해)",cd:6},
 mad:{n:"미침",e:"🤪",c:"#ff9d2e",d:"시작부터 분신 2개가 계속 돌아다님 (상대에게 3 피해), 본체·분신 속도 1.3배, 8초마다 3초간 1.7배로 가속. 분신에 부딪혀도 본체는 무피해",cd:8,dur:3},
 sleepy:{n:"졸림",e:"😴",c:"#9ec7ff",d:"6초마다 하품으로 공기 3발 발사 (6 피해)",cd:6},
 hurry:{n:"급함",e:"🏃",c:"#ffd24a",d:"공격력 20·속도 2.5배로 시작해 15초에 걸쳐 원래대로. 15초 후 공격력 5, 받는 피해 +2",cd:0},
 shy:{n:"부끄러움",e:"😳",c:"#ff8fa6",d:"공 주위 영역. 상대가 닿을 때마다 3 피해 + 영역 확대",cd:0},
 anguish:{n:"고뇌",e:"😖",c:"#c07aff",d:"텔레포트 입구·출구 2개를 만들고 6초마다 입구→출구 차례로 하나씩 위치 변경. 들어가면 반대편으로 이동(상대는 8 피해, 나는 무피해)",cd:6},
 lazy:{n:"귀찮음",e:"😑",c:"#ff9d4a",d:"7초마다 3초간 멈춰서 8방향으로 0.8초마다 가시 발사 (2 피해)",cd:7,dur:3},
 v:{n:"윙크",e:"😉",c:"#cfd3dc",d:"10초마다 다른 공으로 랜덤 변신",cd:0}};
const KEYS=Object.keys(T).filter(k=>k!=="v");
const R=95,S=9.5,W=1000,M=240;
let sel="anger",sel2="sad",st=null,raf,last=0,spd=1,dirv=45,dirv2=225,who=1;
const $=id=>document.getElementById(id),cv=$("c"),g=cv.getContext("2d"),msg=t=>$("msg").textContent=t;
const rk=()=>KEYS[Math.random()*KEYS.length|0];
let pk1=false,pk2=false,rd1=false,rd2=false;
function build(){for(const[id,me]of[["mine",1],["opp",0]]){const k=me?sel:sel2,ok=me?pk1:pk2,t=T[k];
 $(id).innerHTML=ok?`<div class="t sel"><b><span class="dot" style="background:${t.c}"></span>${t.e} ${t.n}</b><small>${t.d}</small>${(me?rd1:rd2)?"<small>🎲 인식이 불확실해서 랜덤으로 정해졌어요</small>":""}</div>`:`<div class="t"><small>📷 버튼을 눌러 표정으로 공을 선택하세요</small></div>`}
 const off=!(pk1&&(mode===1||pk2));$("start").disabled=off;$("start").textContent=off?"공을 먼저 골라주세요":"③ 대결 시작!"}
function mk(type,x,y,deg,pre){const a=deg*Math.PI/180,f=type==="v"&&!pre?rk():type;
 return{type,f,x,y,ux:Math.cos(a),uy:-Math.sin(a),hp:100,fl:0,cd:T[f].cd,on:false,du:0,vt:10,dot:0,age:0,path:null,sr:130}}
const rad=b=>b.on&&b.f==="calm"?R*1.6:R;
const sp=b=>b.f==="anger"&&b.on?2.2:b.f==="calm"?(b.on?0:.7):b.f==="lazy"&&b.on?0:b.f==="hurry"?1+1.5*hk(b):b.f==="mad"?(b.on?1.7:1.3):1;
const hk=b=>Math.max(0,1-b.age/15);
function arrow(b,d){const a=d*Math.PI/180,cx=Math.cos(a),cy=-Math.sin(a),c=T[b.f].c,L=R+130;
 const x0=b.x+cx*(R+10),y0=b.y+cy*(R+10),x1=b.x+cx*L,y1=b.y+cy*L,px=-cy,py=cx;
 g.save();g.strokeStyle=c;g.fillStyle=c;g.lineWidth=7;g.lineCap="round";g.shadowColor=c;g.shadowBlur=12;
 g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
 g.beginPath();g.moveTo(x1+cx*20,y1+cy*20);g.lineTo(x1+px*15,y1+py*15);g.lineTo(x1-px*15,y1-py*15);g.closePath();g.fill();g.restore();
 g.fillStyle="rgba(255,255,255,.7)";g.font="20px 'Booth Korean','Booth Emoji',sans-serif";g.textAlign="center";g.fillText("각 공 근처를 클릭·드래그해 방향 정하기",W/2,30)}
function draw0(){if(st&&st.run)return;$("deg").textContent=dirv;$("deg2").textContent=dirv2;
 const b=mk(sel,M,W-M,dirv,1),o=mk(sel2,W-M,M,dirv2,1);g.clearRect(0,0,W,W);drawBall(b,"1P");drawBall(o,mode===1?"랜덤 상대":"2P");if(pk1)arrow(b,dirv);if(mode===2&&pk2)arrow(o,dirv2)}
function drawBall(b,l){const c=T[b.f],r=rad(b);
 if(c.cd){const p=b.on?(c.dur?b.du/c.dur:1):1-b.cd/c.cd;g.save();g.lineWidth=5;g.strokeStyle=c.c;g.globalAlpha=b.on?1:.5;
  if(b.on){g.shadowColor=c.c;g.shadowBlur=16}
  g.beginPath();g.arc(b.x,b.y,r+8,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,p));g.stroke();g.restore()}
 g.beginPath();g.arc(b.x,b.y,r,0,7);g.fillStyle=c.c;g.fill();
 if(b.dot>0){g.lineWidth=6;g.strokeStyle="#8a2be2";g.stroke()}
 if(b.fl>0){g.lineWidth=5;g.strokeStyle="#fff";g.stroke();b.fl--}
 g.font=(r*1.1)+"px 'Booth Korean','Booth Emoji',sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#fff";g.fillText(c.e,b.x,b.y+r*.05);g.textBaseline="alphabetic";
 if(b.f==="envy"){const ot=st&&st.a&&(b===st.a||b===st.b)?(b===st.a?st.b:st.a):null,an=ot?Math.atan2(ot.y-b.y,ot.x-b.x):Math.PI/2;g.save();g.translate(b.x,b.y);g.rotate(an-Math.PI/2);g.fillStyle="#fff";for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*r*.3-r*.12,r*.45);g.lineTo(sx*r*.3+r*.12,r*.45);g.lineTo(sx*r*.3,r*.82);g.fill()}g.restore()}
 g.font="22px 'Booth Korean','Booth Emoji',sans-serif";g.fillText(l+(b.type==="v"?" ["+c.n+"]":"")+(b.on?" ⚡":""),b.x,b.y-r-36);const w=150,h=12,x=b.x-w/2,y=b.y-r-26;g.fillStyle="rgba(255,255,255,.25)";g.fillRect(x,y,w,h);g.fillStyle=b.hp>50?"#3ccf6e":b.hp>25?"#ffb84a":"#ff4a3d";g.fillRect(x,y,w*Math.max(0,b.hp)/100,h)}
function render(){g.clearRect(0,0,W,W);
 for(const f of st.foods){g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fillStyle="rgba(224,138,60,.3)";g.fill();g.strokeStyle="#e08a3c";g.lineWidth=3;g.stroke();g.font="44px 'Booth Korean','Booth Emoji',sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#fff";g.fillText("🍖",f.x,f.y+2);g.textBaseline="alphabetic"}
 for(const s of st.trails){g.save();g.strokeStyle="#4aa3ff";g.lineWidth=4;g.lineCap="round";g.globalAlpha=Math.min(1,s.t/2)*.8;g.beginPath();g.moveTo(s.x1,s.y1);g.lineTo(s.x2,s.y2);g.stroke();g.restore()}
 for(const o of st.obs){g.beginPath();g.arc(o.x,o.y,o.r,0,7);g.fillStyle="#d6dae3";g.fill();g.strokeStyle="#9aa0ad";g.lineWidth=4;g.stroke()}
 for(const a of st.areas){g.beginPath();g.arc(a.x,a.y,a.r,0,7);g.fillStyle="rgba(120,160,255,.2)";g.fill();g.strokeStyle="#78a0ff";g.lineWidth=3;g.stroke()}
 for(const b of[st.a,st.b])if(b.f==="anguish"&&b.pa)for(const[q,col,tx]of[[b.pa,"#4aa3ff","입구"],[b.pb,"#ff9d2e","출구"]]){g.beginPath();g.arc(q.x,q.y,60,0,7);g.fillStyle=col+"55";g.fill();g.strokeStyle=col;g.lineWidth=5;g.stroke();g.font="50px 'Booth Korean','Booth Emoji',sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#fff";g.fillText("🌀",q.x,q.y);g.textBaseline="alphabetic"}
 for(const b of[st.a,st.b]){if(b.f==="shy"){g.beginPath();g.arc(b.x,b.y,b.sr||130,0,7);g.fillStyle="rgba(255,150,170,.15)";g.fill();g.strokeStyle="#ff8fa6";g.lineWidth=3;g.stroke()}
  if(b.path){g.save();g.strokeStyle=T.bored.c;g.globalAlpha=.4;g.lineWidth=4;g.beginPath();b.path.pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();g.stroke();g.restore()}}
 for(const s of st.subs){g.save();g.globalAlpha=.6;g.beginPath();g.arc(s.x,s.y,R*.8,0,7);g.fillStyle=T.mad.c;g.fill();g.font=(R*.9)+"px 'Booth Korean','Booth Emoji',sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#fff";g.fillText("🤪",s.x,s.y);g.restore()}
 drawBall(st.a,"1P");drawBall(st.b,mode===1?"상대":"2P");
 for(const p of st.proj){g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fillStyle=p.col;g.fill()}
 for(const f of st.fx){g.save();g.strokeStyle=f.c;g.lineWidth=8;g.globalAlpha=f.t/.5;g.shadowColor=f.c;g.shadowBlur=14;
  for(let i=0;i<8;i++){const a=f.a+i*Math.PI/4;g.beginPath();g.moveTo(f.x,f.y);g.lineTo(f.x+Math.cos(a)*1500,f.y+Math.sin(a)*1500);g.stroke()}g.restore()}}
function start(){$("msg").classList.remove("result");$("label1").textContent="1P · "+T[sel].n;$("label2").textContent=(mode===1?"상대":"2P")+" · "+T[sel2].n;document.body.classList.add("battle-running");$("aimkeys").style.display="none";st={run:true,elapsed:0,cd:0,obs:[],zones:[],foods:[],trails:[],fx:[],proj:[],areas:[],ports:[],subs:[],a:mk(sel,M,W-M,dirv),b:mk(sel2,W-M,M,dirv2)};
 $("setup").style.display="none";$("ttl").style.display="none";$("play").style.display="block";spd=1;$("ff").textContent="⏩ 배속 1x";$("ctl").style.display="flex";$("again").style.display="none";msg("");last=0;accumulator=0;raf=requestAnimationFrame(loop)}
const damage=(b,n)=>b.path?0:Math.max(0,n-(b.f==="fun"?1:0)+(b.f==="hurry"&&b.age>=15?2:0));
const hurt=(b,n)=>{b.hp-=damage(b,n);b.fl=8};
const shot=(b,a,v,r,dmg,col)=>st.proj.push({x:b.x,y:b.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r,o:b,dmg,col,t:6});
function newPorts(b){const rp=()=>({x:R+40+Math.random()*(W-2*R-80),y:R+40+Math.random()*(W-2*R-80)});let p=rp(),q=rp();for(let i=0;i<20&&Math.hypot(p.x-q.x,p.y-q.y)<350;i++)q=rp();b.pa=p;b.pb=q}
function movePort(b){if(!b.pa)return newPorts(b);const rp=()=>({x:R+40+Math.random()*(W-2*R-80),y:R+40+Math.random()*(W-2*R-80)}),ot=b.pt?b.pa:b.pb;let n=rp();for(let i=0;i<20&&Math.hypot(n.x-ot.x,n.y-ot.y)<350;i++)n=rp();
 if(b.pt)b.pb=n;else b.pa=n;msg("고뇌: "+(b.pt?"출구":"입구")+" 이동");b.pt=!b.pt}
function startPath(b){const cx=Math.max(320,Math.min(W-320,b.x)),cy=Math.max(320,Math.min(W-320,b.y)),ix=Math.random()*4|0,n=[3,4,5,24][ix];let pts=[];
 for(let i=0;i<n;i++){const a=-Math.PI/2+i*2*Math.PI/n;pts.push({x:cx+Math.cos(a)*220,y:cy+Math.sin(a)*220})}
 if(n===5)pts=[0,2,4,1,3].map(i=>pts[i]);b.path={pts,i:0};b.on=true;msg("심심함: "+["삼각형","사각형","별","원"][ix]+" 돌기!")}
function movePath(b,k){const p=b.path,t=p.pts[p.i%p.pts.length],dx=t.x-b.x,dy=t.y-b.y,d=Math.hypot(dx,dy),v=S*2.4*k;
 if(d<=v){b.x=t.x;b.y=t.y;p.i++;if(p.i>=p.pts.length*3){b.path=null;b.on=false;b.cd=T.bored.cd}}else{b.x+=dx/d*v;b.y+=dy/d*v}}
const dseg=(px,py,s)=>{const dx=s.x2-s.x1,dy=s.y2-s.y1,l=dx*dx+dy*dy||1;let t=((px-s.x1)*dx+(py-s.y1)*dy)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(px-s.x1-t*dx,py-s.y1-t*dy)};
function wall(b){const r=rad(b);let h=0;
 if(b.x<r){b.x=r;b.ux=Math.abs(b.ux);h=1}if(b.x>W-r){b.x=W-r;b.ux=-Math.abs(b.ux);h=1}
 if(b.y<r){b.y=r;b.uy=Math.abs(b.uy);h=1}if(b.y>W-r){b.y=W-r;b.uy=-Math.abs(b.uy);h=1}
 if(h&&b.f==="fear"){let px=b.x,py=b.y;if(b.x<=r+.01)px=16;if(b.x>=W-r-.01)px=W-16;if(b.y<=r+.01)py=16;if(b.y>=W-r-.01)py=W-16;
  st.obs.push({x:px,y:py,r:24,o:b,t:15});if(st.obs.length>10)st.obs.shift()}}
function tick(b,dt){const c=T[b.f],o=b===st.a?st.b:st.a;
 if(b.type==="v"){b.vt-=dt;if(b.vt<=0){b.f=rk();b.vt=10;b.on=false;b.du=0;b.cd=T[b.f].cd;b.age=0;b.path=null;b.sr=130;b.pa=null;b.lt=0;b.lcd=0;b.si=false;b.sc=0;b.lp=null;msg("윙크 변신 → "+T[b.f].n);return}}
 if(b.f==="lazy"&&b.on){b.sc-=dt;if(b.sc<=0){b.sc=.8;b.ro=(b.ro||0)+.3;for(let i=0;i<8;i++)shot(b,b.ro+i*Math.PI/4,7,12,2,"#ff9d4a")}}
 if(!c.cd)return;
 if(b.on){if(c.dur){b.du-=dt;if(b.du<=0){b.on=false;b.cd=c.cd}}return}
 b.cd-=dt;if(b.cd>0)return;
 if(b.f==="joy"){const s=Math.random()*6.28;st.fx.push({x:b.x,y:b.y,a:s,t:.5,c:c.c});let hit=0;
  for(let i=0;i<8;i++){const a=s+i*Math.PI/4,rx=Math.cos(a),ry=Math.sin(a),dx=o.x-b.x,dy=o.y-b.y;if(dx*rx+dy*ry>0&&Math.abs(dx*ry-dy*rx)<rad(o))hit=1}
  if(hit){hurt(o,10);msg("빛 적중!")}b.cd=c.cd}
 else if(b.f==="hunger"){st.foods.push({x:R+30+Math.random()*(W-2*R-60),y:R+30+Math.random()*(W-2*R-60),r:34,o:b,t:10});b.cd=c.cd;msg("먹이 투척!")}
 else if(b.f==="surprise"){for(let i=0;i<30;i++){const x=R+30+Math.random()*(W-2*R-60),y=R+30+Math.random()*(W-2*R-60);if(Math.hypot(x-o.x,y-o.y)>3*R||i===29){b.x=x;b.y=y;break}}b.cd=c.cd;msg("놀라움 순간이동!")}
 else if(b.f==="sleepy"){const a=Math.atan2(o.y-b.y,o.x-b.x);for(const d of[-.3,0,.3])shot(b,a+d,8,55,6,"rgba(200,230,255,.8)");b.cd=c.cd;msg("하품 💨")}
 else if(b.f==="tired"){st.areas.push({x:b.x,y:b.y,r:230,t:3,o:b,tk:0});b.cd=c.cd}
 else if(b.f==="anguish"){movePort(b);b.cd=c.cd}
 
 else if(b.f==="bored")startPath(b);
 else{b.on=true;b.du=c.dur||0;b.sc=0}}
const atk=b=>b.f==="anger"&&b.on?20:b.f==="calm"&&b.on?20:b.f==="fun"?10:b.f==="surprise"?3+(Math.random()*15|0):b.f==="hurry"?(b.age>=15?5:7+Math.round(13*hk(b))):b.path?10:7;
function resolve(){const A=st.a,B=st.b,ev=[];let dA=atk(B),dB=atk(A);
 dA=damage(A,dA);dB=damage(B,dB);
 for(const[b,o,n]of[[A,B,"나"],[B,A,"상대"]]){
  
  if(b.f==="envy"&&!(b.lt>0)&&!(b.lcd>0)){const d=Math.hypot(o.x-b.x,o.y-b.y)||1;b.lt=2;b.lo=o;b.ldx=(o.x-b.x)/d;b.ldy=(o.y-b.y)/d;b.dr=0;ev.push(n+" 흡혈!")}
  if(b.on&&b.f==="hate"){o.dot=3;o.dotTick=0;ev.push(n+" 저주");b.on=false;b.cd=T.hate.cd;b.fl=12}}
 if(A.path)dA=0;if(B.path)dB=0;A.hp-=dA;B.hp-=dB;A.fl=B.fl=6;msg(`나 -${dA} / 상대 -${dB}`+(ev.length?"  ("+ev.join(", ")+")":""))}
function collide(){const A=st.a,B=st.b,ra=rad(A),rb=rad(B),dx0=B.x-A.x,dy0=B.y-A.y,dx=dx0===0&&dy0===0?1e-6:dx0,dy=dy0,d=Math.hypot(dx,dy);
 if(d>=ra+rb)return;if(A.lt>0&&A.lo===B||B.lt>0&&B.lo===A)return;const nx=dx/d,ny=dy/d,ov=ra+rb-d;A.x-=nx*ov/2;A.y-=ny*ov/2;B.x+=nx*ov/2;B.y+=ny*ov/2;
 const sa=sp(A)===0,sb=sp(B)===0;let hit=0;if(sa&&sb)return;
 if(sa){const p=B.ux*nx+B.uy*ny;if(p<0){B.ux-=2*p*nx;B.uy-=2*p*ny;hit=1}}
 else if(sb){const p=A.ux*nx+A.uy*ny;if(p>0){A.ux-=2*p*nx;A.uy-=2*p*ny;hit=1}}
 else{const df=(A.ux*nx+A.uy*ny)-(B.ux*nx+B.uy*ny);if(df>0){A.ux-=df*nx;A.uy-=df*ny;B.ux+=df*nx;B.uy+=df*ny;hit=1;for(const b of[A,B]){const m=Math.hypot(b.ux,b.uy)||1;b.ux/=m;b.uy/=m}}}
 if(hit&&st.cd<=0){st.cd=.4;resolve()}}
function step(dt,k){st.elapsed+=dt;const A=st.a,B=st.b;
 for(const b of[A,B]){b.age+=dt;if(b.path)movePath(b,k);else{const v=S*sp(b)*k;b.x+=b.ux*v;b.y+=b.uy*v;wall(b)}tick(b,dt);if(b.dot>0){b.dot-=dt;b.dotTick=(b.dotTick||0)+dt;while(b.dotTick>=.2){b.dotTick-=.2;hurt(b,1)}}else b.dotTick=0}
 collide();
 for(const o of st.obs){o.t-=dt;for(const b of[A,B]){const d=Math.hypot(b.x-o.x,b.y-o.y);if(b!==o.o&&d<rad(b)+o.r){hurt(b,5);const nx=(b.x-o.x)/(d||1),ny=(b.y-o.y)/(d||1),p=b.ux*nx+b.uy*ny;if(p<0){b.ux-=2*p*nx;b.uy-=2*p*ny}o.t=0;msg("가시 적중!")}}}
 st.obs=st.obs.filter(o=>o.t>0);
 for(const b of[A,B]){if(b.f==="sad"){if(!b.lp)b.lp={x:b.x,y:b.y};if(Math.hypot(b.x-b.lp.x,b.y-b.lp.y)>=15){st.trails.push({x1:b.lp.x,y1:b.lp.y,x2:b.x,y2:b.y,o:b,t:3});b.lp={x:b.x,y:b.y}}}else b.lp=null;
  b.tc=Math.max(0,(b.tc||0)-dt);for(const s of st.trails)if(s.o!==b&&b.tc<=0&&dseg(b.x,b.y,s)<rad(b)){hurt(b,2);b.tc=.5;msg("눈물 선 적중!")}}
 for(const s of st.trails)s.t-=dt;st.trails=st.trails.filter(s=>s.t>0);
 for(const f of st.foods){f.t-=dt;for(const b of[A,B])if(f.t>0&&Math.hypot(b.x-f.x,b.y-f.y)<rad(b)+f.r){if(b===f.o){b.hp=Math.min(100,b.hp+10);msg("먹이 회복 +10")}else{hurt(b,10);msg("독 먹이 적중!")}f.t=0}}
 extra(dt,k);st.foods=st.foods.filter(f=>f.t>0);for(const f of st.fx)f.t-=dt;st.fx=st.fx.filter(f=>f.t>0);if(st.cd>0)st.cd-=dt}
function extra(dt,k){const A=st.a,B=st.b;
 for(const b of[A,B]){const o=b===A?B:A;
  b.pc=Math.max(0,(b.pc||0)-dt);b.lcd=Math.max(0,(b.lcd||0)-dt);
  if(b.f==="anguish"){if(!b.pa)newPorts(b);for(const t of[o,b]){if(t.pc>0)continue;for(const[p,q]of[[b.pa,b.pb],[b.pb,b.pa]])if(Math.hypot(t.x-p.x,t.y-p.y)<70){t.x=q.x;t.y=q.y;t.pc=1;if(t!==b){hurt(t,8);msg("상대 포털 통과!")}break}}}
  if(b.f==="envy"&&b.lt>0){b.lt-=dt;b.dr-=dt;const v=b.lo;v.x=Math.max(rad(v),Math.min(W-rad(v),b.x+b.ldx*(rad(b)+rad(v)-12)));v.y=Math.max(rad(v),Math.min(W-rad(v),b.y+b.ldy*(rad(b)+rad(v)-12)));
   if(b.dr<=0){b.dr=.4;hurt(v,1);b.hp=Math.min(100,b.hp+1);msg("흡혈 · 체력 회복!")}if(b.lt<=0){b.lt=0;b.lcd=2.4}}
  if(b.f==="mad"){let n=st.subs.filter(s=>s.o===b).length;while(n++<2){const a=Math.random()*6.28;st.subs.push({o:b,x:b.x,y:b.y,ux:Math.cos(a),uy:Math.sin(a),t:1e9,cd:0})}}
  if(b.f==="revenge"){b.sc=(b.sc||0)-dt;if(b.sc<=0){b.sc=.5;shot(b,Math.atan2(o.y-b.y,o.x-b.x),14,14,2,"#ff4a4a")}}
  if(b.f==="shy"){const sr=b.sr=b.sr||130,inn=Math.hypot(o.x-b.x,o.y-b.y)<sr+rad(o);if(inn&&!b.si){hurt(o,3);b.sr=Math.min(380,sr+20);msg("부끄러움 영역 확장!")}b.si=inn}}
 for(const p of st.proj){p.x+=p.vx*k;p.y+=p.vy*k;p.t-=dt;for(const b of[A,B])if(b!==p.o&&p.t>0&&Math.hypot(b.x-p.x,b.y-p.y)<rad(b)+p.r){hurt(b,p.dmg);p.t=0;msg("투사체 적중!")}if(p.x<-80||p.x>W+80||p.y<-80||p.y>W+80)p.t=0}
 st.proj=st.proj.filter(p=>p.t>0);
 for(const a of st.areas){a.t-=dt;a.tk-=dt;if(a.tk<=0){a.tk=.1;for(const b of[A,B])if(b!==a.o&&Math.hypot(b.x-a.x,b.y-a.y)<a.r)hurt(b,1)}}
 st.areas=st.areas.filter(a=>a.t>0);

 for(const s of st.subs){s.t-=dt;s.cd-=dt;const v=S*(s.o.on?1.7:1.3)*k,r=R*.8;s.x+=s.ux*v;s.y+=s.uy*v;
  if(s.x<r){s.x=r;s.ux=Math.abs(s.ux)}if(s.x>W-r){s.x=W-r;s.ux=-Math.abs(s.ux)}if(s.y<r){s.y=r;s.uy=Math.abs(s.uy)}if(s.y>W-r){s.y=W-r;s.uy=-Math.abs(s.uy)}
  const b=s.o===A?B:A,dx=b.x-s.x,dy=b.y-s.y,d=Math.hypot(dx,dy)||1;
  if(d<rad(b)+r){const nx=dx/d,ny=dy/d,q=s.ux*nx+s.uy*ny;if(q>0){s.ux-=2*q*nx;s.uy-=2*q*ny}const p=b.ux*nx+b.uy*ny;if(p<0&&sp(b)){b.ux-=2*p*nx;b.uy-=2*p*ny}if(s.cd<=0){s.cd=.4;hurt(b,3);msg("분신 적중!")}}}
 st.subs=st.subs.filter(s=>s.t>0&&s.o.f==="mad")}
let accumulator=0;
function finish(){$("msg").classList.add("result");const A=st.a,B=st.b;st.run=false;$("ctl").style.display="none";const tie=Math.abs(Math.max(0,A.hp)-Math.max(0,B.hp))<.001;msg(tie?"무승부! 다시 도전해보세요.":(A.hp>B.hp?"1P":"2P")+(mode===1?(A.hp>B.hp?" 승리! 🎉":" · 랜덤 상대 승리!"):" 승리! 🎉"));$("again").style.display="block"}
function loop(ts){if(!st?.run)return;const dt=last?Math.min(.1,Math.max(0,(ts-last)/1000)):1/60;last=ts;accumulator+=dt*spd;
 let budget=st.skip?600:Math.floor(accumulator*120);if(!st.skip)accumulator-=budget/120;
 while(budget-->0&&st.a.hp>0&&st.b.hp>0&&st.elapsed<90)step(1/120,.5);
 render();for(const [b,id,n]of[[st.a,"h1","n1"],[st.b,"h2","n2"]]){$(id).style.width=Math.min(100,Math.max(0,b.hp))+"%";$(n).textContent=Math.max(0,Math.ceil(b.hp))}$("clock").textContent=Math.max(0,Math.ceil(90-st.elapsed));
 if(st.a.hp<=0||st.b.hp<=0||st.elapsed>=90){finish();return}raf=requestAnimationFrame(loop)}
$("start").onclick=start;
let drag=false;
function aim(e,first){if($("setup").style.display==="none")return;const r=cv.getBoundingClientRect(),k=W/r.width,x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k;
 if(first)who=mode===1||Math.hypot(x-M,y-(W-M))<=Math.hypot(x-(W-M),y-M)?1:2;const cx=who===1?M:W-M,cy=who===1?W-M:M;let d=Math.atan2(-(y-cy),x-cx)*180/Math.PI;d=Math.round((d+360)%360)%360;if(who===1)dirv=d;else dirv2=d;draw0()}
cv.addEventListener("pointerdown",e=>{drag=true;cv.setPointerCapture(e.pointerId);aim(e,1)});
cv.addEventListener("pointermove",e=>{if(drag)aim(e)});
cv.addEventListener("pointerup",()=>drag=false);cv.addEventListener("pointercancel",()=>drag=false);
cv.style.cursor="crosshair";
$("again").onclick=()=>{cancelAnimationFrame(raf);st=null;pk1=pk2=rd1=rd2=false;$("msg").classList.remove("result");document.body.classList.remove("battle-running");$("aimkeys").style.display="flex";$("clock").textContent="90";$("ttl").style.display="";$("ctl").style.display="none";$("setup").style.display="block";$("play").style.display="none";$("again").style.display="none";msg("");if(mode===1)rand2();build();draw0()};
$("ff").onclick=()=>{spd=spd===1?2:spd===2?4:1;$("ff").textContent="⏩ 배속 "+spd+"x"};
$("sk").onclick=()=>{if(st)st.skip=true};
let mode=1,vid=null,stream=null,camP=1,tp=null,SM=null,run=false;
const AK=Object.keys(T);
const rand2=()=>{sel2=AK[Math.random()*AK.length|0];dirv2=Math.random()*360|0};
function enter(m){mode=m;$("oppbox").style.display=m===1?"none":"block";$("o1").style.display=m===1?"block":"none";if(m===1)rand2();else{sel2="sad";dirv2=225}build();draw0()}
function goHome(){location.href="index.html"}
let camEpoch=0,camRaf=0,stableKey=null,stableSince=0,previousFrame=-1,returnFocus=null;
function selectBall(p,k){if(!T[k])return;if(p===1){sel=k;pk1=true;rd1=false}else{sel2=k;pk2=true;rd2=false}build();draw0()}
function rotateAim(delta){if(who===1)dirv=(dirv+delta+360)%360;else dirv2=(dirv2+delta+360)%360;draw0()}
function toggleAim(){who=mode===1?1:who===1?2:1;$("aimplayer").textContent=who+"P 방향"}
function closeManual(){$("manual").style.display="none";returnFocus?.focus()}
function openManual(p){camP=p;returnFocus=document.activeElement;$("manualtitle").textContent=p+"P · 공 직접 고르기";$("manualgrid").replaceChildren();for(const[k,t]of Object.entries(T)){const b=document.createElement("button");b.innerHTML=`<span>${t.e}</span>${t.n}`;b.title=t.d;b.onclick=()=>{selectBall(p,k);closeManual()};$("manualgrid").append(b)}$("manual").style.display="flex";$("manualgrid").querySelector("button").focus()}
async function openCam(p){closeStream();returnFocus=document.activeElement;camP=p;tp=null;stableKey=null;stableSince=0;previousFrame=-1;$("camt").textContent=p+"P · 표정으로 공 고르기";$("cam").style.display="flex";$("camok").disabled=true;$("camok").textContent="표정을 인식하는 중…";$("map").textContent="인식이 애매하면 표정을 조금 더 크게 지어주세요. 공 직접 선택도 가능해요.";$("wc").textContent="카메라 준비 중…";$("camok").focus();await startCam(camEpoch)}
function closeStream(){camEpoch++;run=false;cancelAnimationFrame(camRaf);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;if(vid)vid.srcObject=null;vid=null;tp=null}
function closeCam(){$("cam").style.display="none";closeStream();returnFocus?.focus()}
async function startCam(epoch){let localStream;try{if(!navigator.mediaDevices?.getUserMedia)throw Error("카메라는 localhost 또는 HTTPS 주소에서 사용할 수 있어요. 공 직접 선택을 이용해주세요.");$("pred").textContent="카메라 접근을 허용해주세요.";localStream=await navigator.mediaDevices.getUserMedia({video:{width:320,height:240,facingMode:"user"},audio:false});if(epoch!==camEpoch){localStream.getTracks().forEach(t=>t.stop());return}stream=localStream;vid=document.createElement("video");vid.srcObject=stream;vid.muted=true;vid.playsInline=true;$("wc").replaceChildren(vid);await vid.play();if(epoch!==camEpoch)return;$("pred").textContent="얼굴 모델 준비 중…";await faceInit();if(epoch!==camEpoch)return;SM=await getSamples();if(epoch!==camEpoch)return;if(!Object.keys(SM).length)throw Error("등록된 표정이 없어요. 진행자에게 문의하거나 공을 직접 골라주세요.");if(Object.keys(SM).length<2)throw Error("서로 다른 공의 표정이 2종 이상 필요해요. 진행자에게 문의하거나 직접 골라주세요.");run=true;camLoop(epoch)}catch(err){if(epoch!==camEpoch)return;closeStream();$("pred").textContent=err.name==="NotAllowedError"?"카메라가 허용되지 않았어요. 직접 선택으로 참여할 수 있어요.":err.message;$("camok").disabled=true;$("camok").textContent="아래에서 공 직접 선택"}}
function camLoop(epoch){if(!run||!vid||epoch!==camEpoch)return;try{if(vid.readyState>=2&&vid.currentTime!==previousFrame){previousFrame=vid.currentTime;const v=faceVec(vid),r=v?knn(SM,v):null;tp=null;$("camok").disabled=true;
 if(!r){stableKey=null;$("pred").textContent="얼굴을 화면 가운데 보여주세요."}else if(r.uncertain){stableKey=null;$("pred").textContent="표정이 비슷해요. 조금 더 크게 지어볼까요?"}else{const t=T[r.k];if(stableKey!==r.k){stableKey=r.k;stableSince=performance.now()}const ready=performance.now()-stableSince>=600;$("pred").textContent=`${t.e} ${t.n} · ${ready?"선택 준비 완료!":"잠깐 유지하세요…"}`;if(ready){tp=r;$("camok").disabled=false}}$("camok").textContent=tp?"이 공으로 선택!":"같은 표정을 잠깐 유지하세요"}}catch(e){tp=null;$("camok").disabled=true;$("pred").textContent="얼굴 인식이 중단됐어요. 창을 닫고 다시 시도해주세요.";return}camRaf=requestAnimationFrame(()=>camLoop(epoch))}
$("camok").onclick=()=>{if(!tp||tp.uncertain)return;selectBall(camP,tp.k);closeCam()};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if($("cam").style.display!=="none")closeCam();if($("manual").style.display!=="none")closeManual()}if(e.key==="Tab"){const modal=[$("cam"),$("manual")].find(x=>x.style.display!=="none");if(modal){const focus=[...modal.querySelectorAll("button:not(:disabled),a[href]")];const first=focus[0],last=focus.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}}});
window.addEventListener("pagehide",closeStream);
enter(window.MODE||1);$("angle2").style.display=mode===1?"none":"inline";$("aimplayer").style.display=mode===1?"none":"inline";$("label1").textContent="1P";$("label2").textContent=mode===1?"랜덤 상대":"2P";

document.fonts?.ready.then(()=>{if(!st?.run)draw0()});
