'use strict';
const MPV=new URL('vendor/',location.href).href,MPM=new URL('vendor/face_landmarker.task',location.href).href;
const FACE_KEYS=['fun','joy','anger','sad','hate','calm','hunger','surprise','fear','v','envy','revenge','bored','tired','mad','sleepy','hurry','shy','anguish','lazy'];
let FL=null,FM=null,facePromise=null;
async function faceInit(){if(FL)return;if(facePromise)return facePromise;facePromise=(async()=>{FM=await import(MPV+'vision_bundle.mjs');const fs=await FM.FilesetResolver.forVisionTasks(MPV+'wasm');for(const delegate of ['GPU','CPU']){try{FL=await FM.FaceLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:MPM,delegate},outputFaceBlendshapes:true,runningMode:'VIDEO',numFaces:1});return delegate}catch(e){}}throw Error('얼굴 모델을 불러오지 못했어요. 압축을 전부 풀었는지, vendor 폴더가 있는지 확인해주세요.')})();try{return await facePromise}catch(e){facePromise=null;throw e}}
function faceRaw(v){return FL.detectForVideo(v,performance.now())}
function faceVec(v){const r=faceRaw(v),b=r.faceBlendshapes?.[0];return b?b.categories.map(c=>c.score):null}
function validateSamples(s){if(!s||typeof s!=='object'||Array.isArray(s))throw Error('표정 데이터 형식이 올바르지 않아요.');const out={};for(const [k,rows]of Object.entries(s)){if(!FACE_KEYS.includes(k)||!Array.isArray(rows))throw Error('알 수 없는 공 또는 잘못된 데이터예요.');if(rows.length>5000)throw Error('한 공의 샘플이 너무 많아요.');for(const a of rows)if(!Array.isArray(a)||a.length!==52||a.some(x=>typeof x!=='number'||!Number.isFinite(x)||x<0||x>1))throw Error('샘플은 0~1 사이 숫자 52개여야 해요.');if(rows.length)out[k]=rows.slice(-150)}return out}
function loadSamples(){try{const raw=localStorage.getItem('ballFaces');return raw===null?null:validateSamples(JSON.parse(raw))}catch(e){return null}}
function saveSamples(s){localStorage.setItem('ballFaces',JSON.stringify(validateSamples(s)))}
async function fetchSamples(){try{const r=await fetch('samples.json',{cache:'no-store',signal:AbortSignal.timeout(8000)});if(r.ok)return validateSamples(await r.json())}catch(e){}return null}
async function getSamples(){return loadSamples()??await fetchSamples()??{}}
// Distance quality, not a probability or measured recognition accuracy.
function knn(S,vec){if(!Array.isArray(vec)||vec.length!==52||vec.some(x=>!Number.isFinite(x)))return null;const c=[];for(const[k,rows]of Object.entries(S)){if(!FACE_KEYS.includes(k)||!rows.length)continue;const ds=rows.map(a=>a.reduce((sum,x,i)=>sum+(x-vec[i])**2,0)).sort((a,b)=>a-b);const n=Math.min(3,ds.length),d=Math.sqrt(ds.slice(0,n).reduce((a,b)=>a+b,0)/n);c.push({k,d,nearest:Math.sqrt(ds[0])})}c.sort((a,b)=>a.d-b.d);if(!c.length)return null;const a=c[0],margin=c.length>1?(c[1].d-a.d)/Math.max(c[1].d,1e-9):0;const conf=Math.max(0,Math.min(1,margin));return{k:a.k,conf,distance:a.d,uncertain:c.length<2||margin<.12||a.d>.9}}
