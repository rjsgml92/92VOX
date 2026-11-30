
const $=id=>document.getElementById(id),W=480,H=360;let vid,g;
function seg(lm,list,col,w){g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(const c of list){const a=lm[c.start],b=lm[c.end];g.moveTo(a.x*W,a.y*H);g.lineTo(b.x*W,b.y*H)}g.stroke()}
let meshStream=null,meshRaf=0,meshPrevious=-1,meshEpoch=0;async function boot(){const current=++meshEpoch;try{const st=await navigator.mediaDevices.getUserMedia({video:{width:480,height:360}});if(current!==meshEpoch){st.getTracks().forEach(t=>t.stop());return}meshStream=st;vid=document.createElement("video");vid.srcObject=st;vid.muted=true;vid.playsInline=true;$("wrap").appendChild(vid);await vid.play();
 const cv=document.createElement("canvas");cv.width=W;cv.height=H;$("wrap").appendChild(cv);g=cv.getContext("2d");$("st").textContent="표정 모델 불러오는 중…";await faceInit();if(current!==meshEpoch)return;loop()}
 catch(e){meshStream?.getTracks().forEach(t=>t.stop());$("startmesh").disabled=false;$("st").textContent="카메라나 모델을 쓸 수 없어요: "+e.message}}
function loop(){try{if(vid.readyState>=2&&meshPrevious!==vid.currentTime){meshPrevious=vid.currentTime;const r=faceRaw(vid),lm=r.faceLandmarks&&r.faceLandmarks[0];g.clearRect(0,0,W,H);
 if(lm){const F=FM.FaceLandmarker;if($("om").checked)seg(lm,F.FACE_LANDMARKS_TESSELATION,"rgba(255,255,255,.3)",1);if($("oc").checked)seg(lm,F.FACE_LANDMARKS_CONTOURS,"#4af",2);
  if($("od").checked){g.fillStyle="#ff4";for(const p of lm)g.fillRect(p.x*W-1,p.y*H-1,2,2)}
  $("st").textContent="얼굴 감지됨 · 랜드마크 "+lm.length+"개";
  const c=(r.faceBlendshapes?.[0]?.categories||[]).slice().sort((a,b)=>b.score-a.score).slice(0,12);
  $("bl").innerHTML=c.map(x=>`<div class="br"><span>${x.categoryName}</span><div style="flex:1"><i style="width:${x.score*100}%"></i></div>${x.score.toFixed(2)}</div>`).join("")}
 else{$("st").textContent="얼굴이 안 보여요";$("bl").innerHTML=""}}meshRaf=requestAnimationFrame(loop)}catch(e){meshStream?.getTracks().forEach(t=>t.stop());$("startmesh").disabled=false;$("st").textContent="인식 중 오류: "+e.message}}
$("startmesh").onclick=()=>{$("startmesh").disabled=true;$("wrap").replaceChildren();boot()};window.addEventListener("pagehide",()=>{meshEpoch++;cancelAnimationFrame(meshRaf);meshStream?.getTracks().forEach(t=>t.stop())});
