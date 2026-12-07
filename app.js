(function(){
'use strict';
const M=window.Motor;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pdate=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const TODAY=dstr(new Date());
const dn=(s=TODAY)=>Math.round(pdate(s).getTime()/864e5);
const TRM=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
const fmt=s=>{const d=pdate(s);return d.getDate()+' '+TRM[d.getMonth()]+' '+d.getFullYear()};
const TORD=['kelime-dilbilgisi','cloze','cumle-tamamlama','ceviri-en-tr','ceviri-tr-en','paragraf-tamamlama','anlam-bozan','okuma'];
const TSHORT={'kelime-dilbilgisi':'Kelime ve dil bilgisi','cloze':'Cloze','cumle-tamamlama':'Cümle tamamlama','ceviri-en-tr':'Çeviri İng→Tr','ceviri-tr-en':'Çeviri Tr→İng','paragraf-tamamlama':'Paragraf tamamlama','anlam-bozan':'Anlam bozan','okuma':'Okuma'};
const NOKEY={e4:1,e5:1};

/* ================= ikonlar ================= */
const I={
 home:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
 book:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 8h6"/></svg>',
 cards:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="3" y="6" width="13" height="15" rx="2.5"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/></svg>',
 redo:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg>',
 exam:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/></svg>',
 user:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
 flag:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
 spk:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
 slow:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16h15a3 3 0 0 0 3-3v-1h-3"/><path d="M5 16a6 6 0 0 1 12 0"/><path d="M7 16v3M15 16v3"/></svg>',
 x:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>',
 check:'<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 star:'<svg width="34" height="34" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>',
 aa:'<svg width="38" height="30" viewBox="0 0 38 30"><text x="19" y="23" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="22" fill="currentColor">Aa</text></svg>',
 abc:'<svg width="40" height="30" viewBox="0 0 40 30"><text x="20" y="22" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="17" fill="currentColor">ABC</text></svg>',
 wcard:'<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><rect x="3.5" y="5" width="12" height="15" rx="2.5" fill="currentColor" fill-opacity=".25"/><path d="M8.5 2.5h10a2 2 0 0 1 2 2v12"/></svg>',
 trophy:'<svg width="38" height="38" viewBox="0 0 24 24"><path fill="currentColor" d="M7 3h10v3h3v2a5 5 0 0 1-4.3 5A5 5 0 0 1 13 15.9V18h3v3H8v-3h3v-2.1A5 5 0 0 1 8.3 13 5 5 0 0 1 4 8V6h3zm-1 5c0 1 .6 2 1.6 2.6L7 6H6zm11.4 2.6C18.4 10 19 9 19 8V6h-1z"/></svg>',
 down:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
 grid:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>'
};
I.examBig=I.exam.replace(/26/g,'34');

/* Kapsül: yarısı mor yarısı beyaz ilaç kapsülü. ruh hali: n, happy, sad, cheer, think */
function kapsul(mood='n',size=100){
  const happy=mood==='happy'||mood==='cheer';
  const eyes=happy?'<path d="M38 52q4-5 8 0M56 52q4-5 8 0" stroke="#1d2742" stroke-width="3.4" fill="none" stroke-linecap="round"/>':
    '<circle cx="42" cy="52" r="5" fill="#1d2742"/><circle cx="60" cy="52" r="5" fill="#1d2742"/><circle cx="43.6" cy="50.3" r="1.7" fill="#fff"/><circle cx="61.6" cy="50.3" r="1.7" fill="#fff"/>'+
    (mood==='sad'?'<path d="M35 44l11 3M67 44l-11 3" stroke="#1d2742" stroke-width="3" stroke-linecap="round"/>':mood==='think'?'<path d="M55 43l11-2" stroke="#1d2742" stroke-width="3" stroke-linecap="round"/>':'');
  const mouth=mood==='sad'?'<path d="M44 68q7-5 14 0" stroke="#1d2742" stroke-width="3" fill="none" stroke-linecap="round"/>':
    happy?'<path d="M42 62q9 9 18 0z" fill="#1d2742"/><path d="M46 66q5 3 10 0" fill="#ff8a8a"/>':'<path d="M45 63q6 4 12 0" stroke="#1d2742" stroke-width="3" fill="none" stroke-linecap="round"/>';
  const arms=mood==='cheer'?'<path d="M22 56C12 50 10 38 14 30M80 56c10-6 12-18 8-26" stroke="#1d2742" stroke-width="3.4" fill="none" stroke-linecap="round"/>':
    '<path d="M22 62c-6 4-8 10-6 14M80 62c6 4 8 10 6 14" stroke="#1d2742" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
  return `<svg width="${size}" height="${size}" viewBox="0 0 102 108" aria-hidden="true"><ellipse cx="51" cy="102" rx="24" ry="5" fill="#000" opacity=".08"/>${arms}
  <path d="M51 6c16 0 29 13 29 29v13H22V35C22 19 35 6 51 6z" fill="#6a4fe0" stroke="#1d2742" stroke-width="3.4"/>
  <path d="M22 48h58v25c0 16-13 25-29 25S22 89 22 73z" fill="#fff" stroke="#1d2742" stroke-width="3.4"/>
  <path d="M34 18c4-5 9-7 15-7" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55" fill="none"/>
  ${eyes}${mouth}<circle cx="33" cy="64" r="4" fill="#ffb3c0" opacity=".7"/><circle cx="69" cy="64" r="4" fill="#ffb3c0" opacity=".7"/>
  <path d="M40 98v5M62 98v5" stroke="#1d2742" stroke-width="3.4" stroke-linecap="round"/></svg>`;
}

/* ================= durum ================= */
const KEY='yokdil:v2';
const DEF={v:1,name:'',exam:'',sound:true,rate:.9,items:{},done:{},act:{},lessons:0,mocks:{},mk:null,cs:null,vf:null,mig:false};
let S;try{S=Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(_){S=Object.assign({},DEF)}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}};
const item=id=>S.items[id];
const mast=id=>{const it=S.items[id];if(!it)return 0;return id.startsWith('q:')?(it.b>=1?1:0):Math.min(it.b,3)/3};
function rec(id,ok){
  if(!id)return {};
  const it=S.items[id]||(S.items[id]={b:0,c:0,w:0});const was=Object.assign({},it);
  if(ok){it.c++;it.b=Math.min(5,it.b+1)}else{it.w++;it.b=0}
  it.d=dn()+[0,1,2,4,7,15][it.b];it.t=Date.now();S.act[TODAY]=(S.act[TODAY]||0)+1;
  return {fix:ok&&was.w>0&&was.b===0};
}
const focus=id=>{const it=S.items[id];if(!it)return 1.3;if(it.b===0&&it.w)return 3;if(it.d<=dn())return 2;return 1/(1+it.b)};
function wpickN(arr,n,kf){const a=arr.slice(),out=[];while(out.length<n&&a.length){let tot=0;const ws=a.map(x=>{const v=Math.max(.05,focus(kf(x)));tot+=v;return v});let r=Math.random()*tot,k=a.length-1;for(let i=0;i<a.length;i++){r-=ws[i];if(r<=0){k=i;break}}out.push(a.splice(k,1)[0])}return out}

/* eski sürümden (tek sayfalık YÖKDİL sitesi) ilerlemeyi bir kez taşı */
function migrate(){
  if(S.mig)return;S.mig=true;
  let o=null;try{o=JSON.parse(localStorage.getItem('yokdil-state')||'null')}catch(_){}
  if(o){
    if(o.exam&&!S.exam)S.exam=o.exam;
    for(const [w,s] of Object.entries(o.srs||{})){const x=D.WM[String(w).toLowerCase()];if(!x||S.items[x.key])continue;const b=Math.min(5,s[0]||0);S.items[x.key]={b,c:b,w:b?0:1,d:dn()+[0,1,2,4,7,15][b],t:Date.now()}}
    for(const [k,a] of Object.entries(o.ans||{})){const id='q:'+k;if(!D.QM[id]||S.items[id])continue;S.items[id]={b:a.ok?1:0,c:a.ok?1:0,w:a.ok?0:1,d:dn()+(a.ok?1:0),t:a.t||Date.now()}}
    for(const [k,m] of Object.entries(o.mocks||{}))if(!S.mocks[k])S.mocks[k]={score:m.score,ok:m.ok,at:m.at};
  }
  save();
}

/* ================= ses ================= */
const snd={ctx:null,
  t(f,at,d,type='sine',v=.12){if(!S.sound)return;try{this.ctx=this.ctx||new (window.AudioContext||window.webkitAudioContext)();const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;o.connect(g);g.connect(c.destination);const s=c.currentTime+at;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.015);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.start(s);o.stop(s+d+.05)}catch(_){}},
  ok(){this.t(784,0,.12,'triangle');this.t(1046,.09,.22,'triangle')},
  no(){this.t(220,0,.18,'square',.05);this.t(185,.12,.25,'square',.05)},
  tap(){this.t(520,0,.05,'triangle',.05)},
  win(){[523,659,784,1046,784,1046].forEach((f,i)=>this.t(f,i*.11,.22,'triangle',.1))}
};
let VOICES=[];const loadV=()=>{try{VOICES=speechSynthesis.getVoices()||[]}catch(_){}};
if('speechSynthesis' in window){loadV();speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',loadV)}
function enVoice(){const en=VOICES.filter(v=>/^en[-_]/i.test(v.lang));if(!en.length)return null;
  for(const r of [/Google UK English/i,/\b(Daniel|Kate|Serena|Arthur|Martha|Stephanie)\b/i,/Natural/i,/Google US English/i,/\b(Samantha|Alex|Karen|Moira)\b/i]){const v=en.find(v=>r.test(v.name));if(v)return v}
  return en.find(v=>/GB/i.test(v.lang)&&v.localService)||en.find(v=>/GB/i.test(v.lang))||en.find(v=>/US/i.test(v.lang))||en[0]}
const spoken=x=>String(x||'').replace(/\([^)]*\)/g,' ').replace(/\bsb\b/gi,'somebody').replace(/\bsth\b/gi,'something').replace(/\s*\/\s*/g,', ').replace(/\.{2,}|…/g,' ').replace(/\s+/g,' ').trim();
const AUD={};
function dictAudio(w){w=spoken(w).toLowerCase();if(!/^[a-z][a-z' -]*$/.test(w)||w.split(' ').length>3)return Promise.resolve(null);if(w in AUD)return Promise.resolve(AUD[w]);
  AUD[w]=fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(w)).then(r=>r.ok?r.json():[]).then(j=>{const ph=(Array.isArray(j)?j:[]).flatMap(e=>e.phonetics||[]).filter(p=>p.audio);const pk=ph.find(p=>/-uk\.mp3$/.test(p.audio))||ph.find(p=>/-(us|au)\.mp3$/.test(p.audio))||ph[0];return AUD[w]=pk?pk.audio.replace(/^\/\//,'https://'):null}).catch(()=>AUD[w]=null);
  return AUD[w]}
const prefetch=ws=>ws.slice(0,30).forEach(w=>w&&dictAudio(w));
let curAudio=null;
function say(text,slow){const s=spoken(text);if(!s)return;const key=s.toLowerCase();
  try{curAudio&&curAudio.pause()}catch(_){}
  if(typeof AUD[key]==='string'){const a=new Audio(AUD[key]);curAudio=a;a.playbackRate=slow?.7:1;a.play().catch(()=>tts(s,slow));return}
  if(!(key in AUD))dictAudio(s);tts(s,slow)}
function tts(s,slow){if(!('speechSynthesis' in window))return;
  const go=()=>{try{const u=new SpeechSynthesisUtterance(s);const v=enVoice();if(v){u.voice=v;u.lang=v.lang}else u.lang='en-GB';u.rate=slow?.6:S.rate;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(_){}};
  if(!VOICES.length)loadV();
  if(VOICES.length)return go();
  let done=false;const f=()=>{if(done)return;done=true;loadV();go()};speechSynthesis.addEventListener('voiceschanged',f,{once:true});setTimeout(f,600)}
const canSpeak='speechSynthesis' in window;
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),2200)}

/* ================= şifreli tam kelime paketi (GitHub sürümü) ================= */
let EK='none',EKJ=null;const EKK='yokdil:ek';
const ekFile=()=>EKJ||(EKJ=fetch('data/ek.json'+(window.Motor&&Motor.DV?'?v='+Motor.DV:'')).then(r=>r.ok?r.json():null).catch(()=>null));
async function ekOpen(pw){
  const j=await ekFile();if(!j)throw new Error('yok');
  const u=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:u(j.salt),iterations:j.it,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
  const ek=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u(j.iv)},key,u(j.ct))));
  for(const w of D.W){const x=ek[w.w];if(x)Object.assign(w,x)}
  EK='open';return Object.keys(ek).length;
}
async function ekBoot(){
  if(D.W.filter(w=>w.ex).length>1200)return;            // tam veri zaten yüklü (artifact)
  const pw=(()=>{try{return localStorage.getItem(EKK)}catch(_){return null}})();
  if(pw){try{await ekOpen(pw);return}catch(_){try{localStorage.removeItem(EKK)}catch(__){}}}
  EK=(await ekFile())?'locked':'none';
}
function ekCard(){
  if(EK==='open')return `<div class="card" style="display:grid;gap:6px"><b>Tam kelime paketi açık</b><p class="mute" style="font-size:14px">Kitabın örnek cümleleri, çevirileri ve eş anlamlılar bu cihazda açık.</p></div>`;
  if(EK!=='locked')return '';
  return `<div class="card" style="display:grid;gap:10px;border-color:var(--blue)"><b style="font-size:17px">Tam kelime paketini aç</b><p class="mute" style="font-size:14px">1.050 kelimenin kitap örnek cümleleri, Türkçe çevirileri ve eş anlamlıları şifreli duruyor. Şifreyi bir kez gir, bu cihazda hep açık kalır; boşluk doldurma, eş anlamlı ve cümle kurma soruları da onlarla çalışır.</p>
   <div class="row"><input class="datein" id="ekpw" type="password" placeholder="Şifre" autocomplete="current-password" style="flex:1;min-width:160px"><button class="b3 sm" id="ekgo">Aç</button></div></div>`;
}
function wireEk(root){const b=$('#ekgo',root),i=$('#ekpw',root);if(!b)return;
  const go=async()=>{const pw=i.value.trim();if(!pw)return;b.disabled=true;
    try{const n=await ekOpen(pw);try{localStorage.setItem(EKK,pw)}catch(_){}toast(n+' kelimenin örnekleri açıldı');render()}catch(_){b.disabled=false;toast('Şifre yanlış');i.select()}};
  b.onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()}}

/* ================= yol ================= */
let D=null,UNITS=[],NODE={};
const qids=f=>D.Q.filter(f).map(q=>q.id);
function chunk(arr,size){const k=Math.max(1,Math.round(arr.length/size));const n=Math.ceil(arr.length/k);const out=[];for(let i=0;i<arr.length;i+=n)out.push(arr.slice(i,i+n));return out}
function byPassage(ids,per){const groups=[];let last=null;ids.forEach(id=>{const q=D.QM[id];if(q.pk!==last){groups.push([]);last=q.pk}groups[groups.length-1].push(id)});const out=[];for(let i=0;i<groups.length;i+=per)out.push(groups.slice(i,i+per).flat());return out}
function buildPath(){
  UNITS=[];NODE={};let wi=0,vn=0;
  const V=()=>{const ws=D.W.slice(wi,wi+12);wi+=12;vn++;return {k:'v',words:ws,title:'Kelime '+vn,sub:ws.slice(0,3).map(w=>w.w).join(', ')+'…'}};
  const Dn=(ids,title)=>({k:'d',drills:ids,title,sub:ids.reduce((s,id)=>s+D.DR[id].items.length,0)+' kalıp'});
  const Qn=(ids,title,sub)=>({k:'q',qs:ids,title,sub:sub||ids.length+' çıkmış soru'});
  const kd=sub=>qids(q=>q.t==='kelime-dilbilgisi'&&(Array.isArray(sub)?sub.includes(q.sub):q.sub===sub));
  const parts=(ids,size,title)=>{const c=chunk(ids,size);return c.map((x,i)=>Qn(x,c.length>1?title+' '+(i+1):title))};
  const mix=(qs,vs)=>{const out=[];const step=Math.max(1,Math.floor(qs.length/(vs+1)));let v=0;qs.forEach((x,i)=>{out.push(x);if(v<vs&&(i+1)%step===0){out.push(V());v++}});while(v<vs){out.push(V());v++}return out};
  const B=parts(kd('Bağlaç (conjunction)'),12,'Çıkmış bağlaç soruları');
  const ed=parts(kd('Edat (preposition)'),10,'Çıkmış edat soruları'),eo=parts(kd('Edat öbeği (due to, despite…)'),9,'Çıkmış edat öbekleri');
  const zm=parts(kd('Zaman / Yapı (tense, passive, modal)'),12,'Çıkmış zaman ve yapı');
  const kel=parts(kd(['Kelime – fiil (verb)','Kelime – isim (noun)','Kelime – sıfat (adjective)','Kelime – zarf (adverb)','Phrasal verb','Diğer']),11,'Çıkmış kelime soruları');
  const cl=byPassage(qids(q=>q.t==='cloze'),2).map((x,i)=>Qn(x,'Cloze '+(i+1),D.QM[x[0]].et+' · '+x.length+' soru'));
  const ct=chunk(qids(q=>q.t==='cumle-tamamlama'),11).map((x,i)=>Qn(x,'Cümle tamamlama '+(i+1),D.QM[x[0]].et+' · '+x.length+' soru'));
  const ce=chunk(qids(q=>q.t==='ceviri-en-tr'),12).map((x,i)=>Qn(x,'İngilizce → Türkçe '+(i+1)));
  const cr=chunk(qids(q=>q.t==='ceviri-tr-en'),12).map((x,i)=>Qn(x,'Türkçe → İngilizce '+(i+1)));
  const pt=chunk(qids(q=>q.t==='paragraf-tamamlama'),12).map((x,i)=>Qn(x,'Paragraf tamamlama '+(i+1)));
  const ab=chunk(qids(q=>q.t==='anlam-bozan'),12).map((x,i)=>Qn(x,'Anlam bozan cümle '+(i+1)));
  const ok=byPassage(qids(q=>q.t==='okuma'),3).map((x,i)=>Qn(x,'Okuma '+(i+1),Math.round(x.length/3)+' parça · '+x.length+' soru'));
  const inter=(a,b)=>{const o=[];for(let i=0;i<Math.max(a.length,b.length);i++){if(a[i])o.push(a[i]);if(b[i])o.push(b[i])}return o};
  const DEFS=[
    {t:'Bağlaçlar',s:'Soru 1–20 ve cloze · en çok çıkan konu',l:'baglac',nodes:[Dn(['cj0'],'Zıtlık bağlaçları'),Dn(['cj1'],'Neden-sonuç bağlaçları'),V(),B[0],Dn(['cj2','cj3'],'Amaç ve koşul'),V(),B[1],Dn(['cj4'],'Ekleme ve örnekleme'),Dn(['cj5','cj6'],'Zaman ve benzetme'),B[2],V()].filter(Boolean)},
    {t:'Edatlar ve ikili bağlaçlar',s:'Soru 1–20 · rich in, due to, both … and',l:'edat',nodes:[Dn(['ed'],'Edat kalıpları'),...ed,V(),...eo,Dn(['ik'],'İkili bağlaçlar'),...parts(kd('Bağlaç (ikili/correlative)'),11,'Çıkmış ikili bağlaçlar'),V()]},
    {t:'Zaman, modal ve yapı',s:'Soru 1–20 · tense, passive, modal, relative',l:'modal-passive',nodes:[Dn(['md1'],'Modallar 1'),zm[0],V(),Dn(['md2'],'Modallar 2'),...zm.slice(1),...parts(kd('Relative clause'),8,'Çıkmış relative clause'),V()]},
    {t:'Kelime soruları',s:'Soru 1–20 · fiil, isim, sıfat, zarf, phrasal',l:null,nodes:mix(kel,4)},
    {t:'Cloze',s:'Soru 21–30 · paragrafta boşluk',l:'cloze',nodes:mix(cl,2)},
    {t:'Cümle tamamlama',s:'Soru 31–41',l:'tamamlama',nodes:mix(ct,2)},
    {t:'Çeviri',s:'Soru 42–53 · İngilizce ↔ Türkçe',l:'ceviri',nodes:mix(inter(ce,cr),2)},
    {t:'Paragraf tamamlama ve anlam bozan',s:'Soru 54–65',l:'paragraf',nodes:mix(inter(pt,ab),2)},
    {t:'Okuma',s:'Soru 66–80 · parça soruları',l:'okuma',nodes:mix(ok,2)},
    {t:'Deneme sınavları',s:'80 soru · 180 dakika',l:null,nodes:D.exams.map(e=>({k:'x',exam:e.id,title:M.SHORT[e.id]||e.title,sub:'Tam deneme · 80 soru'}))}
  ];
  DEFS.forEach((u,ui)=>{u.ui=ui;u.n=ui+1;u.phase=ui%3+1;if(ui<9)u.nodes.push({k:'t',title:'Ünite '+(ui+1)+' tekrarı',sub:'Karışık 15 soru'});
    u.nodes.forEach((x,i)=>{x.id='n'+ui+'-'+i;x.u=u;NODE[x.id]=x});UNITS.push(u)});
}
function nodeKeys(x){
  if(x.k==='d')return x.drills.flatMap(id=>D.DR[id].items.map(it=>it.key));
  if(x.k==='v')return x.words.map(w=>w.key);
  if(x.k==='q')return x.qs;
  if(x.k==='t')return x.u.nodes.filter(n=>n.k!=='t').flatMap(nodeKeys);
  return [];
}
function nodeM(x){
  if(x.k==='t')return Math.min(1,(S.done[x.id]||0)/2);
  if(x.k==='x'){const m=S.mocks[x.exam];return m?1:0}
  const ks=nodeKeys(x);return ks.reduce((s,k)=>s+mast(k),0)/ks.length;
}
function currentNode(){for(const u of UNITS)for(const x of u.nodes){if(x.k==='x')continue;if(nodeM(x)<.7)return x}return null}
function readiness(){
  const q=D.Q.reduce((s,x)=>s+mast(x.id),0)/D.Q.length;
  const top=D.W.slice(0,1500);const learned=top.filter(w=>mast(w.key)>=2/3).length;
  const solved=D.Q.filter(x=>item(x.id)).length;
  return {q,v:learned/top.length,learned,nTop:top.length,solved,all:q*.65+learned/top.length*.35};
}
const examLeft=()=>S.exam?dn(S.exam)-dn():null;

/* ================= iskelet ================= */
const NAV=[['yol','Öğren',I.home],['konular','Konular',I.book],['kelimeler','Kelimeler',I.cards],['tekrar','Tekrar',I.redo],['deneme','Deneme',I.exam],['profil','Profil',I.user]];
function chrome(view){
  $('#brand').innerHTML=`${kapsul('n',40)}<span>YÖKDİL Masa<small>Sağlık · Tıpdil</small></span>`;
  const cur=k=>view===k||(k==='konular'&&view.startsWith('konu-'));
  $('#nav').innerHTML=NAV.map(([k,t,ic])=>`<a href="#${k}" ${cur(k)?'aria-current="page"':''}><span class="ic">${ic}</span><span>${t}</span></a>`).join('');
  $('#tabbar').innerHTML=NAV.map(([k,t,ic])=>`<a href="#${k}" ${cur(k)?'aria-current="page"':''}>${ic}<span>${t}</span></a>`).join('');
  const left=examLeft();
  $('#top').innerHTML=`<a href="#yol" style="display:flex;align-items:center;gap:6px;text-decoration:none;font-weight:900;color:var(--blue)">${kapsul('n',34)}YÖKDİL Masa</a><div class="stats"><a class="stat fd" href="#profil" style="text-decoration:none">${I.flag}${left==null?'Sınav tarihi':left>0?left+' gün':left===0?'Sınav bugün':'Sınav geçti'}</a></div>`;
  $('#rail').innerHTML=railCards();
  wireRail($('#rail'));
}
function railCards(){
  const R=readiness(),left=examLeft();
  const mist=Object.entries(S.items).filter(([,it])=>it.w&&it.b===0).length;
  const lastMock=Object.entries(S.mocks).sort((a,b)=>b[1].at-a[1].at)[0];
  return `<div class="card fin-card"><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px"><div>${S.exam?`<small style="font-weight:900;opacity:.85">YÖKDİL · ${fmt(S.exam)}</small><div class="big">${Math.max(0,left)}<span style="font-size:18px"> gün</span></div>`:`<small style="font-weight:900;opacity:.85">Sınav ne zaman?</small><input type="date" class="datein" data-exam style="margin-top:6px" aria-label="Sınav tarihi">`}</div><div style="text-align:right"><b style="font-size:28px">%${Math.round(R.all*100)}</b><div style="font-size:13px;font-weight:800;opacity:.9">hazırlık</div></div></div>
   <div style="display:grid;gap:6px;margin-top:12px;font-size:14px;font-weight:800">Çıkmış sorular · ${D.Q.filter(q=>mast(q.id)).length}/${D.Q.length}<div class="bar sm"><i style="width:${R.q*100}%"></i></div>İlk 1500 kelime · ${R.learned}<div class="bar sm"><i style="width:${R.v*100}%"></i></div></div>
   <button class="b3 w full sm" data-act="mix" style="margin-top:14px;--t:var(--coral)">YÖKDİL karması · 20 soru</button></div>
  ${mist?`<div class="card game-card"><div><b style="font-size:17px">${mist} hatan bekliyor</b><p class="mute" style="font-size:14px">Yanlış yaptıklarını düzeltmek en hızlı kazanç.</p></div><button class="b3 r sm" data-act="mistakes">Düzelt</button></div>`:''}
  <a class="card game-card" href="#deneme" style="text-decoration:none;color:inherit"><div><b style="font-size:17px">Deneme sınavı</b><p class="mute" style="font-size:14px">${S.mk?'Yarım kalan denemen var.':lastMock?'Son deneme: '+esc(M.SHORT[lastMock[0]])+' · '+lastMock[1].score.toFixed(2)+' puan':'80 soru, 180 dakika, sonunda bölüm bölüm sonuç.'}</p></div><span class="b3 sm">${S.mk?'Sürdür':'Aç'}</span></a>`;
}
function wireRail(r){
  r.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
    if(a==='mix')startMix();
    if(a==='mistakes')startMistakes();
  });
  const di=$('[data-exam]',r);if(di)di.onchange=()=>{if(di.value){S.exam=di.value;save();render()}};
}

/* ================= görünümler ================= */
function render(){
  const h=(location.hash||'#yol').slice(1)||'yol';
  const v=h.startsWith('konu-')?h:(NAV.some(n=>n[0]===h)?h:'yol');
  chrome(v);
  const view=$('#view');
  if(v==='yol')vPath(view);else if(v==='konular')vTopics(view);else if(v.startsWith('konu-'))vNotes(view,v.slice(5));
  else if(v==='kelimeler')vWords(view);else if(v==='tekrar')vReview(view);else if(v==='deneme')vMocks(view);else if(v==='profil')vProfile(view);
}
addEventListener('hashchange',()=>{render();scrollTo(0,0)});

/* ---------- yol ---------- */
const OFF=[0,-1,-1.55,-1,0,1,1.55,1];
const ICON={d:I.abc,v:I.wcard,q:I.aa,t:I.trophy,x:I.examBig};
function vPath(view){
  const cur=currentNode();let html='';
  UNITS.forEach((u,ui)=>{
    html+=`<section class="unit p${u.phase}" id="u-${u.n}"><div class="uhead"><div><small>Ünite ${u.n} · ${esc(u.s)}</small><h2>${esc(u.t)}</h2></div>${u.l?`<button class="guide" data-guide="${ui}">${I.book.replace(/26/g,'20')}<span>REHBER</span></button>`:''}</div><div class="path">`;
    u.nodes.forEach((x,i)=>{
      const m=nodeM(x),off=OFF[i%8]*46,isCur=cur&&cur.id===x.id;
      const started=m>0||isCur;
      const cls=x.k==='t'?'trophy'+(m>=1?' gold':started?'':' new'):x.k==='x'?'trophy'+(m?' gold':''):(m>=.999?'gold':started?'':'new');
      const C=2*Math.PI*42;
      const ring=(x.k==='d'||x.k==='v'||x.k==='q')?`<svg class="ring" viewBox="0 0 100 100"><circle class="bgc" cx="50" cy="50" r="42"/><circle class="fg" cx="50" cy="50" r="42" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-m)}" transform="rotate(-90 50 50)"/></svg>`:'';
      const side=off<=0?'left:calc(50% + 60px)':'right:calc(50% + 60px);text-align:right';
      const xm=x.k==='x'&&S.mocks[x.exam]?' · '+S.mocks[x.exam].score.toFixed(1)+' puan':'';
      html+=`<div class="node-w" style="transform:translateX(${off}px)">${isCur?`<span class="bubble">${m>0?'DEVAM':'BAŞLA'}</span>`:''}${ring}<button class="node ${cls}" data-node="${x.id}" aria-label="${esc(x.title)}">${ICON[x.k]}</button>
        <span class="nlabel" style="${side}"><b>${esc(x.title)}</b>${esc(x.sub)}${(x.k==='d'||x.k==='v'||x.k==='q')&&m>0?` · %${Math.round(m*100)}`:''}${xm}</span></div>`;
      if(i===1&&u.nodes.length>4)html+=`<div class="mascot-float" style="${ui%2?'left:2%':'right:2%'};top:46%;opacity:.95">${kapsul(['n','happy','think','cheer'][ui%4],ui%2?92:104)}</div>`;
    });
    html+=`</div></section>`;
  });
  view.innerHTML=html+`<div class="mob-rail">${railCards()}</div><button class="jump" id="jump" aria-label="Sıradaki derse git">${I.down}</button>`;
  wireRail($('.mob-rail',view));
  view.onclick=e=>{
    const g=e.target.closest('[data-guide]');if(g){guideSheet(UNITS[+g.dataset.guide]);return}
    const b=e.target.closest('[data-node]');
    const old=$('.pop',view);
    if(b&&old&&old.dataset.for===b.dataset.node){old.remove();return}
    if(old&&!e.target.closest('.pop'))old.remove();
    if(b){snd.tap();nodePop(b,NODE[b.dataset.node])}
    const a=e.target.closest('[data-go]');if(a)goNode(NODE[a.dataset.go],a.dataset.mode);
  };
  {const jb=$('#jump'),c0=cur&&$(`[data-node="${cur.id}"]`);if(c0&&'IntersectionObserver' in window){new IntersectionObserver(([en])=>{jb.classList.toggle('show',!en.isIntersecting);jb.style.transform=en.boundingClientRect.top<0?'rotate(180deg)':''}).observe(c0)}else jb.classList.add('show')}
  $('#jump').onclick=()=>{const c=cur&&$(`[data-node="${cur.id}"]`);if(c)c.scrollIntoView({block:'center',behavior:'smooth'})};
  requestAnimationFrame(()=>{if(!sessionStorage.getItem('yokdil:scrolled')){sessionStorage.setItem('yokdil:scrolled',1);const c=cur&&$(`[data-node="${cur.id}"]`);if(c)c.scrollIntoView({block:'center'})}});
}
function nodePop(btn,x){
  const m=nodeM(x),w=btn.parentElement;let body='',acts='';
  const L=x.u.l&&D.lessons[x.u.l];
  if(x.k==='d'){const n=nodeKeys(x).length;body=`${n} kalıp · ustalık %${Math.round(m*100)}`;acts=`<button class="b3 full" data-go="${x.id}">${m>0?'Devam et':'Başla'}</button><button class="b3 ghost full" data-go="${x.id}" data-mode="table">Tabloyu gör</button>`}
  else if(x.k==='v'){const learned=x.words.filter(c=>mast(c.key)>=2/3).length;body=`${x.words.length} kelime · ${learned} tanesi oturdu`;acts=`<button class="b3 full" data-go="${x.id}">${m>0?'Devam et':'Başla'}</button><button class="b3 ghost full" data-go="${x.id}" data-mode="cards">Kartlarla çalış</button>`}
  else if(x.k==='q'){const done=x.qs.filter(id=>mast(id)).length;body=`${x.qs.length} çıkmış soru · ${done} tanesini doğru çözdün`;acts=`<button class="b3 full" data-go="${x.id}">${m>=.999?'Yeniden çöz':m>0?'Devam et':'Başla'}</button>${L?`<button class="b3 ghost full" data-go="${x.id}" data-mode="notes">Konu anlatımı</button>`:''}`}
  else if(x.k==='x'){const r=S.mocks[x.exam];body=r?`Son sonucun ${r.score.toFixed(2)} puan (${r.ok}/80).`:'Gerçek sınav gibi: 180 dakika, cevaplar sonda.';acts=`<button class="b3 full" data-go="${x.id}">${S.mk&&S.mk.id===x.exam?'Sürdür':r?'Yeniden çöz':'Başla'}</button>`}
  else {body='Ünitedeki kalıplar, kelimeler ve sorular karışık.';acts=`<button class="b3 full" data-go="${x.id}">Başla</button>`}
  w.insertAdjacentHTML('beforeend',`<div class="pop" data-for="${x.id}"><h4>${esc(x.title)}</h4><p>${esc(body)}</p>${acts}</div>`);
}
function goNode(x,mode){
  if(mode==='notes'){location.hash='konu-'+x.u.l;return}
  if(x.k==='d'){if(mode==='table'){drillSheet(x.drills);return}startDrill(x.drills,x.id,x.title)}
  else if(x.k==='v'){if(mode==='cards'){flashcards(x.words,x.title);return}startVocab(x.words,x.id,x.title)}
  else if(x.k==='q')startQs(x.qs,x.id,x.title);
  else if(x.k==='x')startMock(x.exam);
  else if(x.k==='t'){const ks=wpickN(nodeKeys(x),15,k=>k);lesson(ks.map(k=>M.qFor(k)),{title:x.title,node:x.id,kind:'t'})}
}
function guideSheet(u){
  const L=D.lessons[u.l];
  sheet(`<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><div><small class="mute" style="font-weight:900">Ünite ${u.n} · ${esc(u.s)}</small><h2 style="font-size:26px">${esc(L.title)}</h2></div><button class="x" data-close aria-label="Kapat">${I.x}</button></div>
   <p class="mute">${esc(L.short)}</p><div class="notes">${L.html}</div><a class="b3 full" href="#konu-${u.l}" data-close>Konu sayfasını aç</a>`);
}
function drillSheet(ids){
  sheet(`<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><h2 style="font-size:26px">${esc(ids.map(id=>D.DR[id].t).join(' · '))}</h2><button class="x" data-close aria-label="Kapat">${I.x}</button></div>
   ${ids.map(id=>`<div class="tbl"><table><tr><th>${esc(D.DR[id].t)}</th><th>Türkçesi</th><th></th></tr>${D.DR[id].items.map(it=>{const b=item(it.key)?Math.min(3,item(it.key).b):0;return `<tr><td><b>${esc(it.en)}</b></td><td>${esc(it.tr)}</td><td><span class="mdots">${[0,1,2].map(i=>`<i class="${i<b?'on':''}"></i>`).join('')}</span></td></tr>`}).join('')}</table></div>`).join('')}
   <button class="b3 full" data-close id="dsgo">Bununla ders</button>`);
  $('#dsgo').onclick=()=>startDrill(ids,null,ids.map(id=>D.DR[id].t).join(' · '));
}

/* ---------- konular ---------- */
const LMAP={baglac:{subs:['Bağlaç (conjunction)'],drills:['cj0','cj1','cj2','cj3','cj4','cj5','cj6']},edat:{subs:['Edat (preposition)','Edat öbeği (due to, despite…)'],drills:['ed']},
  tense:{subs:['Zaman / Yapı (tense, passive, modal)']},'modal-passive':{subs:['Zaman / Yapı (tense, passive, modal)'],drills:['md1','md2']},relative:{subs:['Relative clause']},
  fiilimsi:{subs:['Zaman / Yapı (tense, passive, modal)','Relative clause']},ikili:{subs:['Bağlaç (ikili/correlative)'],drills:['ik']},cloze:{types:['cloze']},tamamlama:{types:['cumle-tamamlama']},
  ceviri:{types:['ceviri-en-tr','ceviri-tr-en']},paragraf:{types:['paragraf-tamamlama','anlam-bozan']},okuma:{types:['okuma']}};
const lessonQs=id=>{const m=LMAP[id]||{};return D.Q.filter(q=>(m.subs&&m.subs.includes(q.sub))||(m.types&&m.types.includes(q.t))).map(q=>q.id)};
const accOf=ids=>{const t=ids.filter(id=>item(id));if(!t.length)return null;return t.reduce((s,id)=>s+item(id).c/(item(id).c+item(id).w),0)/t.length};
function cs(){if(!S.cs)S.cs={types:[],exams:[],only:'all',n:15};return S.cs}
function csPool(C){
  const T=new Set(C.types),E=new Set(C.exams);
  return D.Q.filter(q=>(!T.size||T.has(q.t))&&(!E.size||E.has(q.e))&&(C.only==='all'||(C.only==='new'&&!item(q.id))||(C.only==='wrong'&&item(q.id)&&item(q.id).b===0)));
}
function vTopics(view){
  const C=cs();const T=new Set(C.types),E=new Set(C.exams);const pool=csPool(C);
  const dot=ids=>{const a=accOf(ids);return a==null?'var(--line2)':a>=.75?'var(--green)':a>=.5?'var(--gold)':'var(--red)'};
  view.innerHTML=`<div class="vh"><h1>Konular</h1><p>Sorunun hangi bölümden, hangi sınavdan geleceğini sen seç. Aşağıda kalıp tabloları ve on iki konu anlatımı var.</p></div>
  <div class="row" style="margin-bottom:6px"><button class="chip" data-pre="gram">Dil bilgisi (1–30)</button><button class="chip" data-pre="read">Okuma bölümleri (54–80)</button><button class="chip" data-pre="weak">Zayıf bölümlerim</button><button class="chip" data-pre="clear">Temizle</button></div>
  <h2 class="sec">Bölümler <small class="mute" style="font-size:14px">(boşsa hepsi)</small></h2><div class="tchips">${TORD.map(t=>`<button class="chip" data-ty="${t}" aria-pressed="${T.has(t)}"><i class="dot" style="background:${dot(qids(q=>q.t===t))}"></i>${esc(TSHORT[t])} <small class="mute">${D.types[t].range}</small></button>`).join('')}</div>
  <h2 class="sec">Sınavlar <small class="mute" style="font-size:14px">(boşsa hepsi)</small></h2><div class="tchips">${D.exams.map(e=>`<button class="chip" data-ex="${e.id}" aria-pressed="${E.has(e.id)}">${esc(M.SHORT[e.id])}</button>`).join('')}</div>
  <h2 class="sec">Hangi sorular, kaç tane?</h2><div class="row"><div class="seg" role="group" aria-label="Hangi sorular">${[['all','Hepsi'],['new','Çözmediklerim'],['wrong','Yanlışlarım']].map(([k,t])=>`<button data-only="${k}" aria-pressed="${C.only===k}">${t}</button>`).join('')}</div><div class="seg" role="group" aria-label="Soru sayısı">${[10,15,20,30].map(n=>`<button data-n="${n}" aria-pressed="${C.n===n}">${n}</button>`).join('')}</div></div>
  <div class="dock"><div><b>${pool.length} soru uygun</b><p class="mute" style="font-size:14px">${pool.length?'Dersin '+Math.min(C.n,pool.length)+' sorudan oluşacak':'Bu seçimle soru yok'}</p></div><button class="b3 g" id="csgo" ${pool.length?'':'disabled'}>Başla</button></div>
  <h2 class="sec" style="margin-top:40px">Kalıp tabloları</h2><div class="grid2">${D.drills.map(d=>{const m=d.items.reduce((s,it)=>s+mast(it.key),0)/d.items.length;return `<button class="tcard" data-drill="${d.id}"><small>${d.items.length} kalıp</small><b>${esc(d.t)}</b><div class="bar sm"><i style="width:${m*100}%;--c:var(--green)"></i></div></button>`}).join('')}</div>
  <h2 class="sec" style="margin-top:32px">Konu anlatımları</h2><div class="grid2">${Object.entries(D.lessons).map(([id,L])=>{const ids=lessonQs(id);const m=ids.length?ids.reduce((s,x)=>s+mast(x),0)/ids.length:0;return `<a class="tcard" href="#konu-${id}"><small>${ids.length} çıkmış soru</small><b>${esc(L.title)}</b><span class="mute" style="font-size:14px">${esc(L.short)}</span><div class="bar sm"><i style="width:${m*100}%;--c:var(--green)"></i></div></a>`}).join('')}</div>`;
  view.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    const tog=(arr,v)=>{const i=arr.indexOf(v);i<0?arr.push(v):arr.splice(i,1)};
    if(d.drill){drillSheet([d.drill]);return}
    if(d.ty)tog(C.types,d.ty);else if(d.ex)tog(C.exams,d.ex);else if(d.only)C.only=d.only;else if(d.n)C.n=+d.n;
    else if(d.pre){if(d.pre==='gram'){C.types=['kelime-dilbilgisi','cloze']}if(d.pre==='read'){C.types=['paragraf-tamamlama','anlam-bozan','okuma']}
      if(d.pre==='weak'){C.types=TORD.map(t=>[t,accOf(qids(q=>q.t===t))]).filter(x=>x[1]!=null).sort((a,b)=>a[1]-b[1]).slice(0,3).map(x=>x[0]);if(!C.types.length)toast('Önce birkaç soru çöz, zayıf bölümlerin burada çıkacak')}
      if(d.pre==='clear'){C.types=[];C.exams=[];C.only='all'}}
    else if(b.id==='csgo'){save();const pick=wpickN(csPool(C),C.n,q=>q.id).sort((a,b)=>TORD.indexOf(a.t)-TORD.indexOf(b.t)||a.ei-b.ei||a.n-b.n);lesson(pick.map(q=>M.examQ(q)),{title:'Kendi dersin',kind:'c'});return}
    else return;
    snd.tap();save();const y=scrollY;vTopics(view);scrollTo(0,y);
  };
}
function vNotes(view,id){
  const L=D.lessons[id];if(!L){view.innerHTML='<p>Konu bulunamadı. <a href="#konular">Konulara dön</a></p>';return}
  const ids=Object.keys(D.lessons),i=ids.indexOf(id),pv=ids[i-1],nx=ids[i+1];
  const qs=lessonQs(id),dr=(LMAP[id]||{}).drills||[];
  const m=qs.length?qs.reduce((s,x)=>s+mast(x),0)/qs.length:0;
  view.innerHTML=`<a href="#konular" class="b3 ghost sm" style="padding-left:0">‹ Konular</a>
  <div class="vh"><small class="mute" style="font-weight:900">${qs.length} çıkmış soru${dr.length?' · '+dr.length+' kalıp tablosu':''}</small><h1>${esc(L.title)}</h1><p>${esc(L.short)}</p></div>
  ${qs.length?`<div class="card" style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:center;margin-bottom:22px"><div><b>Doğru çözdüğün: ${qs.filter(x=>mast(x)).length}/${qs.length}</b><div class="bar sm" style="margin-top:6px"><i style="width:${m*100}%;--c:var(--green)"></i></div></div><button class="b3 g" id="tgo">Bu konudan ders</button></div>`:''}
  ${dr.length?`<div class="row" style="margin-bottom:22px">${dr.map(d=>`<button class="chip" data-dr="${d}">${esc(D.DR[d].t)} tablosu</button>`).join('')}</div>`:''}
  <div class="notes">${L.html}</div>
  <div class="row" style="justify-content:space-between;margin-top:28px">${pv?`<a class="b3 w sm" href="#konu-${pv}">‹ ${esc(D.lessons[pv].title)}</a>`:'<span></span>'}${nx?`<a class="b3 w sm" href="#konu-${nx}">${esc(D.lessons[nx].title)} ›</a>`:''}</div>`;
  const tg=$('#tgo');if(tg)tg.onclick=()=>{const pick=wpickN(qs,12,k=>k).map(k=>D.QM[k]).sort((a,b)=>a.ei-b.ei||a.n-b.n);lesson(pick.map(q=>M.examQ(q)),{title:L.title,kind:'c'})};
  view.onclick=e=>{const b=e.target.closest('[data-dr]');if(b)drillSheet([b.dataset.dr])};
}

/* ---------- kelimeler ---------- */
let wShown=60;
function vWords(view){
  const F=S.vf||(S.vf={q:'',cat:'',pos:'',st:''});
  const q=F.q.trim().toLowerCase();
  let list=D.W;
  if(F.cat)list=list.filter(w=>w.c.includes(F.cat));
  if(F.pos)list=list.filter(w=>w.p===F.pos);
  if(F.st==='new')list=list.filter(w=>!item(w.key));else if(F.st==='weak')list=list.filter(w=>item(w.key)&&mast(w.key)<2/3);else if(F.st==='ok')list=list.filter(w=>mast(w.key)>=2/3);else if(F.st==='cikmis')list=list.filter(w=>w.occ.some(o=>o[2]));
  if(q)list=list.filter(w=>(w.w+' '+w.t+' '+(w.syn||'')).toLowerCase().includes(q));
  const learned=list.filter(w=>mast(w.key)>=2/3).length;
  const nextNew=D.W.filter(w=>!item(w.key)).slice(0,12);
  view.innerHTML=`<div class="vh"><h1>Kelimeler</h1><p>${D.W.length} kelime ve kalıp, sınavda çıkma önemine göre sıralı: önce çıkmış sorularda doğru cevap olanlar, sonra metinlerde en sık geçenler.</p></div>
  ${EK==='locked'?`<div style="margin-bottom:16px">${ekCard()}</div>`:''}
  ${nextNew.length?`<div class="card game-card" style="margin-bottom:16px"><div><b style="font-size:17px">Sıradaki 12 yeni kelime</b><p class="mute" style="font-size:14px">${esc(nextNew.slice(0,4).map(w=>w.w).join(', '))}…</p></div><button class="b3 sm" id="wnext">Öğren</button></div>`:''}
  <div class="filters"><label class="field q">Ara<input type="search" id="fq" value="${esc(F.q)}" placeholder="ör. exposure, maruz" autocomplete="off"></label>
   <label class="field">Grup<select id="fc"><option value="">Hepsi</option>${Object.entries(M.CAT).map(([k,t])=>`<option value="${k}" ${F.cat===k?'selected':''}>${t}</option>`).join('')}</select></label>
   <label class="field">Tür<select id="fp"><option value="">Hepsi</option>${Object.entries(M.POS).map(([k,t])=>`<option value="${k}" ${F.pos===k?'selected':''}>${t}</option>`).join('')}</select></label>
   <label class="field">Durum<select id="fs"><option value="">Hepsi</option><option value="cikmis" ${F.st==='cikmis'?'selected':''}>Çıkmış soruda cevap</option><option value="new" ${F.st==='new'?'selected':''}>Hiç çalışmadığım</option><option value="weak" ${F.st==='weak'?'selected':''}>Oturmayanlar</option><option value="ok" ${F.st==='ok'?'selected':''}>Öğrendiklerim</option></select></label></div>
  <div class="row" style="justify-content:space-between;margin-top:14px"><span class="mute"><b style="color:var(--ink)">${list.length}</b> kelime · ${learned} öğrenildi</span><div class="row"><button class="b3 w sm" id="wfc" ${list.length?'':'disabled'}>Kartlar</button><button class="b3 sm" id="wls" ${list.length>=4?'':'disabled'}>Bu listeden ders</button></div></div>
  <div class="wlist" id="wl">${list.length?'':'<p class="mute" style="padding:20px;text-align:center">Bu filtreyle kelime yok.</p>'}</div>
  ${list.length>wShown?`<button class="b3 w full" id="wmore" style="margin-top:12px">${Math.min(60,list.length-wShown)} kelime daha</button>`:''}`;
  $('#wl').innerHTML+=list.slice(0,wShown).map(w=>{const b=item(w.key)?Math.min(3,item(w.key).b):0;const hot=w.occ.filter(o=>o[2]).length;return `<button class="wrow" data-c="${w.i}"><span><span class="w">${esc(w.w)}</span><span class="p">${esc(M.POS[w.p]||'')}</span>${hot?` <span class="tg hot">çıkmış ×${hot}</span>`:''}<br><span class="t">${esc(String(w.t).split(',').slice(0,3).join(','))}</span>${w.ex?`<span class="wex">${esc(w.ex)}</span>`:''}</span><span class="mdots" aria-label="ustalık ${b}/3">${[0,1,2].map(i=>`<i class="${i<b?'on':''}"></i>`).join('')}</span></button>`}).join('');
  wireEk(view);
  const upd=()=>{wShown=60;save();const p=$('#fq').selectionStart;vWords(view);const f=$('#fq');if(document.activeElement!==f&&F.q){f.focus();try{f.setSelectionRange(p,p)}catch(_){}}};
  let tm;$('#fq').oninput=e=>{F.q=e.target.value;clearTimeout(tm);tm=setTimeout(upd,250)};
  $('#fc').onchange=e=>{F.cat=e.target.value;upd()};$('#fp').onchange=e=>{F.pos=e.target.value;upd()};$('#fs').onchange=e=>{F.st=e.target.value;upd()};
  $('#wfc').onclick=()=>flashcards(list.slice(0,200),'Kelime kartları');
  $('#wls').onclick=()=>startVocab(list,null,'Seçili kelimeler');
  const wn=$('#wnext');if(wn)wn.onclick=()=>startVocab(nextNew,null,'Yeni kelimeler');
  const more=$('#wmore');if(more)more.onclick=()=>{wShown+=60;const y=scrollY;vWords(view);scrollTo(0,y)};
  $('#wl').onclick=e=>{const r=e.target.closest('.wrow');if(r){const nx=r.nextElementSibling;if(nx&&nx.classList.contains('wdet')){nx.remove();r.classList.remove('open');return}$$('.wdet',$('#wl')).forEach(x=>{x.previousElementSibling?.classList.remove('open');x.remove()});r.classList.add('open');const w=D.W[+r.dataset.c];dictAudio(w.w);
      const occ=w.occ.map(o=>(M.SHORT[o[0]]||o[0])+' '+o[1]+(o[2]?' (doğru cevap)':'')).join(' · ');
      r.insertAdjacentHTML('afterend',`<div class="wdet">${canSpeak?`<button class="spk" data-say="${esc(w.w)}" aria-label="Dinle">${I.spk}</button>`:''}<b>${esc(w.t)}</b>${w.syn?`<span><b class="mute">Eş anlamlı:</b> ${esc(w.syn)}</span>`:''}${w.ex?`<span class="ex">${esc(w.ex)}</span>`:''}${w.extr?`<span class="mute">${esc(w.extr)}</span>`:''}<div class="tagrow">${w.c.map(c=>`<span class="tg">${esc(M.CAT[c]||c)}</span>`).join('')}</div>${occ?`<small class="mute">Sınavlarda: ${esc(occ)}</small>`:''}</div>`);return}
    const s=e.target.closest('[data-say]');if(s)say(s.dataset.say)};
}

/* ---------- tekrar ---------- */
function label(id){
  if(id.startsWith('q:')){const q=D.QM[id];return q?`${q.et} ${q.n} · ${TSHORT[q.t]}`+(q.s?' · '+q.s.slice(0,90)+(q.s.length>90?'…':''):''):id}
  if(id.startsWith('d:')){const [,d,j]=id.split(':');const it=D.DR[d]&&D.DR[d].items[+j];return it?`${it.en} = ${it.tr}`:id}
  const w=D.W[+id.slice(1)];return w?`${w.w} · ${M.firstTr(w.t)}`:id;
}
function vReview(view){
  const its=Object.entries(S.items);const mist=its.filter(([,it])=>it.w&&it.b===0);const due=its.filter(([,it])=>it.d<=dn()&&it.b>0);
  const secs=TORD.map(t=>[t,accOf(qids(q=>q.t===t)),qids(q=>q.t===t&&item(q.id)).length]).filter(x=>x[1]!=null).sort((a,b)=>a[1]-b[1]);
  view.innerHTML=`<div class="vh"><h1>Tekrar</h1><p>Yanlış yaptığın her soru, kalıp ve kelime burada birikir. Doğru bildikçe aralıklı tekrarla geri gelir: 1, 2, 4, 7 ve 15 gün sonra.</p></div>
  <div class="grid2"><div class="card" style="display:grid;gap:12px"><div class="row">${kapsul(mist.length?'think':'happy',64)}<div><b style="font-size:26px">${mist.length}</b><p class="mute">düzeltilecek hata</p></div></div><button class="b3 r full" id="rm" ${mist.length?'':'disabled'}>Hatalarımı düzelt</button></div>
  <div class="card" style="display:grid;gap:12px"><div class="row"><span style="color:var(--blue)">${I.redo}</span><div><b style="font-size:26px">${due.length}</b><p class="mute">tekrar zamanı gelen</p></div></div><button class="b3 full" id="rd" ${due.length?'':'disabled'}>Akıllı tekrar</button></div></div>
  <h2 class="sec">Zayıftan güçlüye bölümler</h2>${secs.length?`<div class="days">${secs.map(([t,acc,n])=>`<button class="tcard" data-sec="${t}" style="grid-template-columns:minmax(0,1fr) 60px;align-items:center"><span><b>${esc(TSHORT[t])}</b> <small>${n} soru çözdün</small><div class="bar sm" style="margin-top:6px"><i style="width:${acc*100}%;--c:${acc<.5?'var(--red)':acc<.75?'var(--gold)':'var(--green)'}"></i></div></span><b style="text-align:right">%${Math.round(acc*100)}</b></button>`).join('')}</div>`:'<p class="mute">Birkaç ders bitirince burada bölümlerin doğruluk oranı görünecek.</p>'}
  ${mist.length?`<h2 class="sec">Son hataların</h2><div class="wlist">${mist.sort((a,b)=>b[1].t-a[1].t).slice(0,25).map(([id])=>`<div class="wrow" style="grid-template-columns:1fr"><span class="t" style="color:var(--ink)">${esc(label(id))}</span></div>`).join('')}</div>`:''}`;
  $('#rm').onclick=startMistakes;$('#rd').onclick=()=>startItems(due.map(x=>x[0]),'Akıllı tekrar');
  view.onclick=e=>{const b=e.target.closest('[data-sec]');if(!b)return;const C=cs();C.types=[b.dataset.sec];C.exams=[];save();location.hash='konular'};
}

/* ---------- deneme ---------- */
function vMocks(view){
  const secs=TORD.map(t=>[t,accOf(qids(q=>q.t===t))]);
  view.innerHTML=`<div class="vh"><h1>Deneme</h1><p>Gerçek sınav gibi: 80 soru, 180 dakika, her soru 1,25 puan. Cevaplar sonda açılır, yanlış doğruyu götürmez. Çıkarsan kaldığın yerden ve kalan sürenle devam edersin.</p></div>
  ${S.mk?`<div class="card game-card" style="margin-bottom:16px;border-color:var(--blue)"><div><b style="font-size:17px">${esc(M.SHORT[S.mk.id])} yarım kaldı</b><p class="mute" style="font-size:14px">${Object.keys(S.mk.ans).length}/80 işaretli · ${Math.round(S.mk.left/60000)} dakika kaldı</p></div><button class="b3 sm" data-m="${S.mk.id}">Sürdür</button></div>`:''}
  <div>${D.exams.map(e=>{const r=S.mocks[e.id];return `<div class="exrow"><div><b>${esc(e.title)}</b><br><small>${e.real?'Gerçek sınav':'Deneme'}${NOKEY[e.id]?' · cevap anahtarı Claude’un çözümü':''}${r?' · son sonuç '+r.score.toFixed(2)+' puan':''}</small></div><button class="b3 sm ${r?'w':''}" data-m="${e.id}">${S.mk&&S.mk.id===e.id?'Sürdür':r?'Tekrar':'Başla'}</button></div>`}).join('')}</div>
  <h2 class="sec">Sınavın iskeleti ve senin durumun</h2><div class="card" style="display:grid;gap:14px">${secs.map(([t,a])=>`<div class="hb"><span>${esc(TSHORT[t])} <small class="mute">${D.types[t].range} · ${D.types[t].n} soru</small></span><b>${a==null?'–':'%'+Math.round(a*100)}</b><div class="bar sm"><i style="width:${a==null?0:a*100}%;--c:${a==null?'var(--line)':a<.5?'var(--red)':a<.75?'var(--gold)':'var(--green)'}"></i></div></div>`).join('')}<p class="mute" style="font-size:14px">Yüzdeler, o bölümde çözdüğün çıkmış soruların doğruluk oranı.</p></div>`;
  view.onclick=e=>{const b=e.target.closest('[data-m]');if(b)startMock(b.dataset.m)};
}

/* ---------- profil ---------- */
function vProfile(view){
  const its=Object.values(S.items);const c=its.reduce((s,i)=>s+i.c,0),w=its.reduce((s,i)=>s+i.w,0);
  const R=readiness();const words=D.W.filter(x=>mast(x.key)>=2/3).length;
  const start=new Date();start.setDate(start.getDate()-34-((start.getDay()+6)%7)+6);
  const cells=[];for(let i=0;i<35;i++){const d=new Date(start);d.setDate(start.getDate()+i);const x=S.act[dstr(d)]||0;cells.push(`<i class="${x>=60?'l3':x>=25?'l2':x?'l1':''}" title="${dstr(d)}${x?' · '+x+' cevap':''}"></i>`)}
  view.innerHTML=`<div class="vh"><div class="row">${kapsul('happy',72)}<div><h1>${esc(S.name||'Profil')}</h1><p>${S.lessons} ders bitirdin</p></div></div></div>
  <div class="kpis"><div class="kpi"><span style="color:var(--blue)">${I.exam.replace(/26/g,'24')}</span><div><b>${R.solved}/${D.Q.length}</b><small>çözülen soru</small></div></div>
   <div class="kpi"><span style="color:var(--green)">${I.check.replace(/34/g,'24')}</span><div><b>%${c+w?Math.round(c/(c+w)*100):0}</b><small>doğruluk</small></div></div><div class="kpi"><span style="color:var(--blue)">${I.cards.replace(/26/g,'24')}</span><div><b>${words}</b><small>oturan kelime</small></div></div></div>
  ${EK!=='none'?`<h2 class="sec">Kelime paketi</h2>${ekCard()}`:''}
  <h2 class="sec">Sınav tarihi</h2><div class="card" style="display:grid;gap:10px"><label class="field">YÖKDİL sınavın hangi gün?<input type="date" id="pex" value="${esc(S.exam)}"></label><p class="mute" style="font-size:14px">Sağdaki geri sayım ve hazırlık kartı buna göre çalışır.</p></div>
  <h2 class="sec">Çalıştığın günler</h2><div class="card"><div class="heat">${['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map(d=>`<small class="mute" style="text-align:center;font-weight:900">${d}</small>`).join('')}${cells.join('')}</div></div>
  <h2 class="sec">Ayarlar</h2><div class="card" style="display:grid;gap:16px">
   <label class="field">Adın<input id="pn" value="${esc(S.name)}" maxlength="18" autocomplete="off"></label>
   <div class="row"><button class="chip" id="psnd" aria-pressed="${S.sound}">Ses efektleri</button>${canSpeak?`<button class="chip" id="prate" aria-pressed="${S.rate<.9}">Yavaş telaffuz</button>`:''}</div></div>
  <h2 class="sec">İlerlemeni taşı</h2><div class="card" style="display:grid;gap:12px"><p class="mute">İlerlemen bu tarayıcıda duruyor. Başka cihaza geçmek için kodu kopyala, orada yapıştır.</p>
   <div class="row"><button class="b3 w sm" id="pexp">Kodu kopyala</button><button class="b3 w sm" id="pimp">Kod yapıştır</button><button class="b3 ghost sm" id="preset" style="--t:var(--red)">Sıfırla</button></div><textarea id="pcode" rows="3" hidden placeholder="Kodu buraya yapıştır"></textarea><button class="b3 sm" id="pload" hidden>Yükle</button></div>`;
  wireEk(view);
  $('#pn').onchange=e=>{S.name=e.target.value.trim().slice(0,18);save()};
  $('#pex').onchange=e=>{S.exam=e.target.value;save();render()};
  view.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='psnd'){S.sound=!S.sound;save();render()}
    if(b.id==='prate'){S.rate=S.rate<.9?.9:.7;save();render()}
    if(b.id==='pexp'){const code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));(navigator.clipboard?navigator.clipboard.writeText(code):Promise.reject()).then(()=>toast('Kod kopyalandı')).catch(()=>{const t=$('#pcode');t.hidden=false;t.value=code;t.select()})}
    if(b.id==='pimp'){$('#pcode').hidden=false;$('#pload').hidden=false;$('#pcode').value='';$('#pcode').focus()}
    if(b.id==='pload'){try{const o=JSON.parse(decodeURIComponent(escape(atob($('#pcode').value.trim()))));if(!o.items)throw 0;S=Object.assign({},DEF,o);save();toast('İlerleme yüklendi');render()}catch(_){toast('Kod okunamadı')}}
    if(b.id==='preset')confirmBox('Tüm ilerleme silinsin mi?','Soru, kalıp ve kelime ustalığın, hataların ve deneme sonuçların sıfırlanır. Geri alınamaz.','Sil',()=>{S=Object.assign({},DEF,{mig:true,name:S.name,exam:S.exam});save();render()});
  };
}

/* ================= katmanlar ================= */
function sheet(html){const l=$('#layer');l.innerHTML=`<div class="sheet"><div class="in">${html}</div></div>`;const sh=$('.sheet',l);sh.onclick=e=>{if(e.target===sh||e.target.closest('[data-close]'))l.innerHTML=''}}
function confirmBox(t,p,ok,fn,host){const l=host||$('#layer');const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="card"><h3>${esc(t)}</h3><p class="mute">${esc(p)}</p><div class="row" style="justify-content:flex-end"><button class="b3 w sm" data-n>Vazgeç</button><button class="b3 r sm" data-y>${esc(ok)}</button></div></div>`;
  if(!host)l.innerHTML='';l.append(m);$('[data-n]',m).onclick=()=>m.remove();$('[data-y]',m).onclick=()=>{m.remove();fn()}}

/* ---------- kartlar ---------- */
function flashcards(words,title){
  let list=M.shuffle(words).slice(0,60),i=0,ok=0,drawn=false;const l=$('#layer');prefetch(list.map(c=>c.w));
  const draw=()=>{if(i>=list.length){l.innerHTML=`<div class="lesson still"><div></div><div class="lbody"><div class="fin">${kapsul('cheer',140)}<h1>Kartlar bitti</h1><p class="mute">${ok} kartı ilk seferde bildin. Bilmediklerin tekrar listene eklendi.</p><button class="b3 full" data-x>Tamam</button></div></div><div></div></div>`;$('[data-x]',l).onclick=()=>{l.innerHTML='';render()};return}
    const c=list[i];
    l.innerHTML=`<div class="lesson${drawn?' still':''}"><div class="lhead"><button class="x" data-x aria-label="Kapat">${I.x}</button><div class="bar lprog"><i style="width:${i/list.length*100}%"></i></div><span class="combo" style="color:var(--mute)">${i+1}/${list.length}</span></div>
    <div class="lbody"><div class="lin"><span class="qtag">${esc(title)}</span><div class="flash${drawn?' nextc':''}"><div class="fc" id="fc"><div><span class="w">${esc(c.w)}</span><span class="mute">${esc(M.POS[c.p]||'')}</span>${canSpeak?`<button class="spk" data-say aria-label="Dinle">${I.spk}</button>`:''}<small class="mute">Çevirmek için dokun</small></div>
      <div class="back"><b style="font-size:22px">${esc(c.t)}</b>${c.syn?`<span class="mute">≈ ${esc(c.syn)}</span>`:''}${c.ex?`<span class="ex" style="font-size:15px">${esc(c.ex)}</span>`:''}</div></div></div></div></div>
    <div class="lfoot"><div class="in"><button class="b3 r" data-k="0" style="flex:1">Tekrar</button><button class="b3 g" data-k="1" style="flex:1">Biliyorum</button></div></div></div>`;
    drawn=true;
    $('#fc').onclick=e=>{if(e.target.closest('[data-say]')){say(c.w);return}$('#fc').classList.toggle('flip')};
    $('[data-x]',l).onclick=()=>{save();l.innerHTML='';render()};
    $$('[data-k]',l).forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(!c._seen){rec(c.key,!!k);if(k)ok++}c._seen=1;if(k)snd.ok();else{snd.no();list.push(c)}i++;save();draw()});
  };list=list.map(c=>Object.assign({},c));draw();
}

/* ================= DERS MOTORU ================= */
let L=null;
const PRAISE=['Harika!','Süper!','Aynen öyle!','Çok iyi!','Mükemmel!','Doğru!'];
function startQs(ids,nodeId,title){
  const pend=ids.filter(id=>!mast(id));const use=(pend.length?pend:ids).slice(0,12);
  lesson(use.map(id=>M.examQ(D.QM[id])),{title,node:nodeId,kind:'q'});
}
function startDrill(dids,nodeId,title){
  const P=dids.flatMap(id=>D.DR[id].items);
  const sorted=M.shuffle(P).sort((a,b)=>focus(b.key)-focus(a.key));
  const pick=sorted.slice(0,8);const fresh=pick.filter(it=>!item(it.key)).slice(0,3);
  const qs=[];fresh.forEach(it=>{qs.push({t:'intro',d:it,id:'i:'+it.key,item:null,tag:D.DR[it.d].t});const q=M.dq(it,'en',P);if(q)qs.push(q)});
  const mq=M.matchDrill(pick.length>=5?pick:P);if(mq)qs.push(mq);
  const types=['en','tr','tr','type','tf'];let g=0;
  while(qs.length<13&&g++<60){const it=M.pick(pick);const q=M.dq(it,M.pick(types),P);if(q&&!qs.some(x=>x.id===q.id))qs.push(q)}
  lesson(qs,{title,node:nodeId,kind:'d'});
}
function startVocab(words,nodeId,title){
  const sorted=M.shuffle(words).sort((a,b)=>(item(a.key)?item(a.key).b+1:0)-(item(b.key)?item(b.key).b+1:0)+(focus(b.key)-focus(a.key))*.5);
  const pick=sorted.slice(0,8);const fresh=pick.filter(w=>!item(w.key)).slice(0,3);
  const P=words.length>=12?words:D.W.slice(0,800);
  const qs=[];fresh.forEach(w=>{qs.push(M.vq(w,'intro'));const q=M.vq(w,'en',P);if(q)qs.push(q)});
  if(pick.length>=4){const mq=M.matchWords(M.shuffle(pick));if(mq)qs.push(mq)}
  const types=['en','tr','gap','gap','syn','spell','tf','order'];if(canSpeak)types.push('listen');
  let g=0;while(qs.length<13&&g++<80){const w=M.pick(pick);const q=M.vq(w,M.pick(types),P);if(q&&!qs.some(x=>x.id===q.id))qs.push(q)}
  lesson(qs,{title,node:nodeId,kind:'v'});
}
function startMix(){
  const plan={'kelime-dilbilgisi':5,'cloze':3,'cumle-tamamlama':3,'ceviri-en-tr':2,'ceviri-tr-en':2,'paragraf-tamamlama':2,'anlam-bozan':1,'okuma':2};
  const qs=[];TORD.forEach(t=>qs.push(...wpickN(D.Q.filter(q=>q.t===t),plan[t],q=>q.id).sort((a,b)=>a.ei-b.ei||a.n-b.n)));
  lesson(qs.map(q=>M.examQ(q)),{title:'YÖKDİL karması',kind:'c'});
}
function startItems(ids,title){const qs=M.shuffle(ids).slice(0,15).map(k=>M.qFor(k)).filter(Boolean);if(!qs.length){toast('Tekrar edilecek bir şey yok');return}lesson(qs,{title,kind:'r'})}
function startMistakes(){startItems(Object.entries(S.items).filter(([,it])=>it.w&&it.b===0).sort((a,b)=>b[1].t-a[1].t).map(x=>x[0]),'Hatalarını düzelt')}

function lesson(qs,meta){
  qs=qs.filter(Boolean);if(!qs.length){toast('Soru üretilemedi');return}
  prefetch(qs.map(q=>q.say||(q.c&&q.c.w)).filter(Boolean));
  L={qs,meta,i:0,total:qs.length,okN:0,wrongN:0,t0:Date.now(),state:'ask',ans:null,noListen:false};
  $('#layer').innerHTML=`<div class="lesson" id="les" role="dialog" aria-label="Ders"><div class="lhead"><button class="x" id="lx" aria-label="Dersi kapat">${I.x}</button><div class="bar lprog"><i id="lp" style="width:0"></i></div><span class="combo" id="lc"></span></div><div class="lbody" id="lb"><div class="lin" id="lq"></div></div><div class="lfoot" id="lf"></div></div>`;
  $('#lx').onclick=()=>{if(L.okN+L.wrongN===0){closeLesson();return}confirmLeave()};
  document.addEventListener('keydown',keys);
  showQ();
}
function confirmLeave(){const les=$('#les');les.insertAdjacentHTML('beforeend',`<div class="modal" id="leave"><div class="card" style="text-align:center;justify-items:center">${kapsul('sad',110)}<h3>Çıkıyor musun?</h3><p class="mute">Cevapladığın sorular kaydedildi; dersin kalanını sonra yaparsın.</p><button class="b3 full" id="stay">Devam et</button><button class="b3 ghost full" id="go" style="--t:var(--red)">Dersten çık</button></div></div>`);
  $('#stay').onclick=()=>$('#leave').remove();$('#go').onclick=()=>{save();closeLesson()}}
function closeLesson(){document.removeEventListener('keydown',keys);$('#layer').innerHTML='';L=null;render()}
function keys(e){if(!L||$('#leave'))return;const tag=(e.target.tagName||'').toLowerCase();
  if(e.key==='Enter'){const b=$('#lmain');if(b&&!b.disabled){e.preventDefault();b.click()}return}
  if(tag==='input'||tag==='textarea')return;
  let n=parseInt(e.key);const li='abcde'.indexOf(String(e.key).toLowerCase());if(L.q&&L.q.exam&&li>=0)n=li+1;
  if(n>=1&&n<=9){const o=$$('#lq .opt,#lq .tok:not(.ghost)')[n-1];if(o&&L.state==='ask')o.click()}}
function prog(){$('#lp').style.width=(Math.min(L.okN,L.total)/L.total*100)+'%';$('#lc').innerHTML=`${Math.min(L.okN,L.total)}/${L.total}`}

function foot(mode,data){
  const f=$('#lf');f.className='lfoot'+(mode==='ok'?' ok':mode==='no'?' no':'');
  if(mode==='ask'){f.innerHTML=`<div class="in"><button class="b3 w skip" id="lskip">Atla</button><button class="b3 g" id="lmain" disabled>Kontrol et</button></div>`;$('#lskip').onclick=()=>check(true);$('#lmain').onclick=()=>check(false)}
  else if(mode==='cont'){f.innerHTML=`<div class="in"><span></span><button class="b3 g" id="lmain">Devam et</button></div>`;$('#lmain').onclick=next}
  else{const ok=mode==='ok';f.innerHTML=`<div class="in"><div class="verdict"><span class="vi">${ok?I.check:I.x.replace(/22/g,'30')}</span><div><h3>${ok?esc(data.title||M.pick(PRAISE)):'Doğru cevap:'}</h3>${data.body?`<p>${data.body}</p>`:''}</div></div><button class="b3 ${ok?'g':'r'}" id="lmain">Devam et</button></div>`;$('#lmain').onclick=next;setTimeout(()=>$('#lmain')&&$('#lmain').focus(),50)}
}
const ready=v=>{const b=$('#lmain');if(b)b.disabled=!v};
const fmtS=s=>esc(s).replace(/_{3,}|-{4}/g,'<span class="gap">&nbsp;</span>');
const fmtPass=(p,cur)=>esc(p).replace(/\((\d{1,2})\)\s*-{4}/g,(m,n)=>`<b class="bl${+n===cur?' cur':''}"${+n===cur?' id="curbl"':''}>(${n}) ----</b>`).replace(/(?<!\) )-{4}/g,'<span class="gap">&nbsp;</span>');
const AB='ABCDE';

function showQ(){
  if(L.i>=L.qs.length)return finish();
  let q=L.qs[L.i];
  if(q.t==='listen'&&(L.noListen||!canSpeak)){q=L.qs[L.i]=Object.assign({},q,{t:'mc',p:'İngilizcesi hangisi?',s:D.W[q.src.i].t})}
  L.q=q;L.state='ask';L.ans=null;prog();
  const box=$('#lq');box.classList.toggle('wide',!!q.pass);box.style.animation='none';box.offsetWidth;box.style.animation='up .25s ease-out';$('#lb').scrollTop=0;
  const tag=q.t==='intro'?(q.d?'Yeni kalıp':'Yeni kelime'):q.retry?'Önceki hata':(q.tag||'');
  const tagH=tag?`<span class="qtag" style="${q.retry?'color:var(--red-t)':''}">${q.t==='intro'?I.star.replace(/34/g,'20'):''}${esc(tag)}</span>`:'';
  if(q.t==='intro'){
    if(q.d){const it=q.d;box.innerHTML=`${tagH}<div class="intro"><span class="mute" style="font-weight:800">${esc(q.tag)}</span><span class="w" style="font-size:clamp(26px,5vw,36px)">${esc(it.en)}</span><b style="font-size:22px">${esc(it.tr)}</b></div>`}
    else{const c=q.c;
      box.innerHTML=`${tagH}<div class="intro"><div class="row" style="justify-content:space-between"><span class="w">${esc(c.w)}</span>${canSpeak?`<button class="spk" data-say aria-label="Dinle">${I.spk}</button>`:''}</div><span class="mute" style="font-weight:800">${esc(M.POS[c.p]||'')}</span><b style="font-size:21px">${esc(c.t)}</b>${c.syn?`<span class="mute">≈ ${esc(c.syn)}</span>`:''}${c.ex?`<span class="ex" style="font-size:17px">${esc(c.ex)}</span>`:''}${c.extr?`<span class="mute" style="font-size:15px">${esc(c.extr)}</span>`:''}</div>`;
      const sb=$('[data-say]',box);if(sb){sb.onclick=()=>say(c.w);say(c.w)}}
    foot('cont');return}
  foot('ask');
  if(q.exam){
    const pass=q.pass?`<div class="passage" id="pass">${fmtPass(q.pass,q.blank)}</div>`:'';
    const stem=q.s?`<div class="stem">${fmtS(q.s)}</div>`:'';
    box.innerHTML=`${tagH}${q.p?`<p class="instr">${esc(q.p)}</p>`:''}${pass}${stem}<div class="opts exam">${q.o.map((o,k)=>`<button class="opt" data-k="${k}" aria-pressed="false"><span class="k">${AB[k]}</span><span>${esc(o)}<span class="gl" hidden></span></span></button>`).join('')}</div>`;
    const cb=$('#curbl');if(cb){const ps=$('#pass');ps.scrollTop=Math.max(0,cb.offsetTop-ps.offsetTop-60)}
    $$('.opt',box).forEach(b=>b.onclick=()=>{if(L.state!=='ask')return;snd.tap();$$('.opt',box).forEach(x=>x.setAttribute('aria-pressed',x===b));L.ans=+b.dataset.k;ready(true)});
    return;
  }
  const qp=`<h2 class="qp">${esc(q.p)}</h2>`;
  const speech=q.s?`<div class="qs">${kapsul(q.t==='tf'?'think':'n',80)}<div class="speech">${fmtS(q.s)}${q.say&&canSpeak&&q.t==='mc'?` <button class="spk" data-say style="vertical-align:middle;margin-left:6px" aria-label="Dinle">${I.spk}</button>`:''}</div></div>`:'';
  if(q.t==='mc'||q.t==='listen'){
    const lis=q.t==='listen'?`<div class="row" style="justify-content:center;gap:16px"><button class="bigspk" data-say aria-label="Dinle">${I.spk.replace(/24/g,'44')}</button><button class="spk" data-slow aria-label="Yavaş dinle" style="width:56px;height:56px">${I.slow}</button></div>`:'';
    box.innerHTML=`${tagH}${qp}${speech}${lis}<div class="opts">${q.o.map((o,k)=>`<button class="opt" data-k="${k}" aria-pressed="false"><span class="k">${k+1}</span><span>${esc(o)}</span></button>`).join('')}</div>${q.t==='listen'?'<button class="b3 ghost sm" id="nolis" style="justify-self:center">Şimdi dinleyemem</button>':''}`;
    $$('.opt',box).forEach(b=>b.onclick=()=>{if(L.state!=='ask')return;snd.tap();$$('.opt',box).forEach(x=>x.setAttribute('aria-pressed',x===b));L.ans=+b.dataset.k;ready(true)});
    if(q.t==='listen'){say(q.say);$('[data-say]',box).onclick=()=>say(q.say);$('[data-slow]',box).onclick=()=>say(q.say,true);$('#nolis').onclick=()=>{L.noListen=true;showQ()}}
    else{const sb=$('[data-say]',box);if(sb)sb.onclick=()=>say(q.say)}
  }else if(q.t==='tf'){
    box.innerHTML=`${tagH}${qp}${speech}<div class="opts two">${q.o.map((o,k)=>`<button class="opt tfbtn" data-k="${k}" aria-pressed="false"><span style="font-size:22px">${k?'✕':'✓'} ${esc(o)}</span></button>`).join('')}</div>`;
    $$('.opt',box).forEach(b=>b.onclick=()=>{if(L.state!=='ask')return;snd.tap();$$('.opt',box).forEach(x=>x.setAttribute('aria-pressed',x===b));L.ans=+b.dataset.k;ready(true)});
  }else if(q.t==='type'){
    box.innerHTML=`${tagH}${qp}${speech}<input class="typebox" id="ti" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Cevabını yaz" enterkeyhint="done">${q.hint?`<p class="hint">${esc(q.hint)}</p>`:''}`;
    const ti=$('#ti');ti.oninput=()=>{L.ans=ti.value;ready(ti.value.trim().length>0)};setTimeout(()=>ti.focus(),60);
  }else if(q.t==='order'){
    const toks=M.shuffle(q.toks.map((t,i)=>({t,i})));L.ans=[];
    box.innerHTML=`${tagH}${qp}${q.s?`<p class="hint" style="font-weight:700">${esc(q.s)}</p>`:''}<div class="answer-line" id="al"></div><div class="bank" id="bk">${toks.map((x,k)=>`<button class="tok" data-k="${k}">${esc(x.t)}</button>`).join('')}</div>`;
    const al=$('#al'),bk=$('#bk');
    bk.onclick=e=>{const b=e.target.closest('.tok');if(!b||L.state!=='ask'||b.classList.contains('ghost'))return;snd.tap();const k=+b.dataset.k;b.classList.add('ghost');L.ans.push(k);
      const nb=document.createElement('button');nb.className='tok';nb.textContent=toks[k].t;nb.dataset.k=k;al.append(nb);ready(L.ans.length===toks.length)};
    al.onclick=e=>{const b=e.target.closest('.tok');if(!b||L.state!=='ask')return;snd.tap();const k=+b.dataset.k;L.ans.splice(L.ans.indexOf(k),1);b.remove();$(`.tok[data-k="${k}"]`,bk).classList.remove('ghost');ready(L.ans.length===toks.length)};
    L.toks=toks;
  }else if(q.t==='match'){
    const left=M.shuffle(q.pairs.map((p,i)=>[p[0],i])),right=M.shuffle(q.pairs.map((p,i)=>[p[1],i]));let selL=null,selR=null,done=0;const bad=new Set();
    box.innerHTML=`${tagH}${qp}<div class="mgrid"><div class="col">${left.map(([t,i])=>`<button class="mt" data-s="l" data-i="${i}">${esc(t)}</button>`).join('')}</div><div class="col">${right.map(([t,i])=>`<button class="mt" data-s="r" data-i="${i}">${esc(t)}</button>`).join('')}</div></div>`;
    $('#lskip').style.visibility='hidden';
    box.onclick=e=>{const b=e.target.closest('.mt');if(!b||b.classList.contains('done')||L.state!=='ask')return;snd.tap();
      if(b.dataset.s==='l'){selL=b;$$('[data-s=l]',box).forEach(x=>x.setAttribute('aria-pressed',x===b))}else{selR=b;$$('[data-s=r]',box).forEach(x=>x.setAttribute('aria-pressed',x===b))}
      if(selL&&selR){const a=selL,c=selR;selL=selR=null;
        if(a.dataset.i===c.dataset.i){[a,c].forEach(x=>{x.classList.add('good');x.setAttribute('aria-pressed','false')});snd.ok();setTimeout(()=>[a,c].forEach(x=>{x.classList.remove('good');x.classList.add('done')}),350);done++;
          if(done===q.pairs.length){q.pairs.forEach((p,i)=>rec(p[2],!bad.has(i)));const okAll=!bad.size;L.okN++;if(!okAll)L.wrongN++;L.state='done';save();prog();setTimeout(()=>foot('ok',{title:okAll?'Hepsi eşleşti!':'Tamamlandı',body:okAll?'':'Karıştırdıkların tekrar listene eklendi.'}),380)}}
        else{bad.add(+a.dataset.i);bad.add(+c.dataset.i);[a,c].forEach(x=>{x.classList.add('bad');x.setAttribute('aria-pressed','false')});snd.no();setTimeout(()=>[a,c].forEach(x=>x.classList.remove('bad')),400)}}};
  }
}
function check(skip){
  if(L.state!=='ask')return;const q=L.q;let ok=false,body='',title='';
  if(q.t==='mc'||q.t==='listen'||q.t==='tf'){ok=!skip&&L.ans===q.a;$$('#lq .opt').forEach((b,k)=>{b.disabled=true;if(k===q.a)b.classList.add('ok');else if(k===L.ans)b.classList.add('no')});
    if(q.gloss)$$('#lq .opt .gl').forEach((g,k)=>{if(q.gloss[k]){g.textContent=q.gloss[k];g.hidden=false}});
    if(q.exam&&q.src&&q.src.kind==='q'){const lt=q.lesson&&D.lessons[q.lesson];const ans=q.o[q.a];
      body=(ok?'':`<b>${AB[q.a]}) ${esc(ans.length>140?ans.slice(0,140)+'…':ans)}</b>`)+(lt?`${ok?'':'<br>'}<span style="opacity:.8">Konu: ${esc(lt.title)}</span>`:'');}
    else body=ok?(q.t==='tf'&&q.w?esc(q.w):(q.w&&q.exam?esc(q.w):'')):`<b>${esc(q.o[q.a])}</b>${q.w?' · '+esc(q.w):''}`}
  else if(q.t==='type'){const r=skip?'no':M.checkType(L.ans,q.ans);ok=r!=='no';$('#ti').disabled=true;
    if(r==='typo'){title='Neredeyse!';body=`Küçük bir yazım hatası var: <b>${esc(q.ans[0])}</b>`}else if(!ok)body=`<b>${esc(q.ans[0])}</b>${q.w?' · '+esc(q.w):''}`}
  else if(q.t==='order'){const got=(L.ans||[]).map(k=>L.toks[k].t).join(' ');ok=!skip&&M.norm(got)===M.norm(q.toks.join(' '));if(!ok)body=`<b>${esc(q.toks.join(' '))}</b>`}
  L.state='done';
  rec(q.item,ok);save();
  if(ok){L.okN++;snd.ok()}
  else{L.wrongN++;snd.no();if(!q.retry){L.qs.push(Object.assign({},q,{retry:true}))}}
  prog();foot(ok?'ok':'no',{title,body});
}
function next(){if(L.q&&L.q.t==='intro')L.okN++;L.i++;showQ()}

function finish(){
  document.removeEventListener('keydown',keys);
  const secs=Math.round((Date.now()-L.t0)/1000);const intro=L.qs.filter(q=>q.t==='intro').length;
  const ans=L.okN-intro+L.wrongN;const acc=ans?Math.round((L.okN-intro)/ans*100):100;
  const perfect=L.wrongN===0;
  S.lessons++;if(L.meta.node&&NODE[L.meta.node]&&NODE[L.meta.node].k==='t')S.done[L.meta.node]=(S.done[L.meta.node]||0)+1;save();
  const tile=(c,t,v)=>`<div class="tile" style="--c:${c}"><small>${t}</small><b>${v}</b></div>`;
  const lq=$('#lq');lq.classList.remove('wide');
  lq.innerHTML=`<div class="fin">${kapsul(perfect?'cheer':'happy',150)}<h1>${perfect?'Hatasız bitirdin!':'Ders bitti'}</h1><p class="mute">${esc(L.meta.title||'')}</p>
   <div class="tiles">${tile('var(--gold)','Doğru',L.okN-intro)}${tile('var(--green)','Doğruluk','%'+acc)}${tile('var(--blue)','Süre',Math.floor(secs/60)+':'+pad(secs%60))}</div>
   ${L.wrongN?'<p class="mute">Yanlış yaptıkların Tekrar sekmesine eklendi.</p>':''}</div>`;
  lq.style.animation='none';lq.offsetWidth;lq.style.animation='up .3s ease-out';
  const f=$('#lf');f.className='lfoot';f.innerHTML=`<div class="in"><span></span><button class="b3 g" id="lmain">Devam et</button></div>`;$('#lmain').onclick=closeLesson;$('#lmain').focus();
  $('#lp').style.width='100%';$('#lc').innerHTML='';snd.win();
  document.addEventListener('keydown',function k(e){if(!$('#lmain')){document.removeEventListener('keydown',k);return}if(e.key==='Enter'){e.preventDefault();$('#lmain').click()}});
}

/* ================= DENEME MODU ================= */
let MK=null,mkT=null;
function startMock(id){
  if(S.mk&&S.mk.id!==id){confirmBox('Yarım kalan deneme silinsin mi?',`${M.SHORT[S.mk.id]} denemen yarım kaldı. Yeni deneme başlarsa o silinir.`,'Yeni başlat',()=>{S.mk=null;startMock(id)});return}
  if(!S.mk)S.mk={id,ans:{},i:0,left:180*60000};
  const e=D.exams.find(x=>x.id===id);MK={e,end:Date.now()+S.mk.left};save();
  $('#layer').innerHTML=`<div class="lesson" id="mk" role="dialog" aria-label="Deneme sınavı"><div class="lhead"><button class="x" id="mx" aria-label="Denemeden çık">${I.x}</button><div class="bar lprog"><i id="mp" style="width:0;background:var(--blue)"></i></div><span class="timer" id="mt"></span></div><div class="lbody" id="mb"><div class="lin wide" id="mq"></div></div><div class="lfoot mfoot"><div class="in"><button class="b3 w" id="mpv">‹ Önceki</button><button class="b3 w" id="mopt">${I.grid}<span>Optik</span></button><button class="b3" id="mnx">Sonraki ›</button></div></div></div>`;
  $('#mx').onclick=()=>{pauseMock();$('#layer').innerHTML='';render();toast('Deneme duraklatıldı, Deneme sekmesinden sürdür')};
  $('#mpv').onclick=()=>{if(S.mk.i>0){S.mk.i--;drawMock()}};
  $('#mnx').onclick=()=>{if(S.mk.i<e.q.length-1){S.mk.i++;drawMock()}else askFinish()};
  $('#mopt').onclick=optikSheet;
  document.addEventListener('keydown',mkeys);
  drawMock();tickMock();
}
function pauseMock(){if(!S.mk)return;S.mk.left=Math.max(0,MK.end-Date.now());clearTimeout(mkT);document.removeEventListener('keydown',mkeys);save();MK=null}
function mkeys(e){if(!MK||$('#mk .modal')||$('.sheet'))return;const k=String(e.key).toLowerCase();const li='abcde'.indexOf(k);
  if(li>=0){const o=$$('#mq .opt')[li];if(o)o.click()}else if(e.key==='ArrowRight')$('#mnx').click();else if(e.key==='ArrowLeft')$('#mpv').click()}
function drawMock(){
  const e=MK.e,q=e.q[S.mk.i],T=D.types[q.t],sel=S.mk.ans[q.n];
  const n=Object.keys(S.mk.ans).length;$('#mp').style.width=(n/e.q.length*100)+'%';
  const box=$('#mq');
  box.innerHTML=`<span class="qtag">${esc(M.SHORT[e.id])} · Soru ${q.n}/${e.q.length} · ${esc(T.name)}</span><p class="instr">${esc(T.instr)}</p>${q.p?`<div class="passage" id="pass">${fmtPass(q.p,q.t==='cloze'?q.n:null)}</div>`:''}${q.s?`<div class="stem">${fmtS(q.s)}</div>`:''}
   <div class="opts exam">${q.o.map((o,k)=>o?`<button class="opt" data-L="${AB[k]}" aria-pressed="${sel===AB[k]}"><span class="k">${AB[k]}</span><span>${esc(o)}</span></button>`:'').join('')}</div>`;
  $('#mb').scrollTop=0;const cb=$('#curbl');if(cb){const ps=$('#pass');ps.scrollTop=Math.max(0,cb.offsetTop-ps.offsetTop-60)}
  $$('.opt',box).forEach(b=>b.onclick=()=>{snd.tap();const Lr=b.dataset.l||b.dataset.L;if(S.mk.ans[q.n]===Lr)delete S.mk.ans[q.n];else S.mk.ans[q.n]=Lr;save();drawMock()});
  $('#mpv').disabled=S.mk.i===0;
  const last=S.mk.i===e.q.length-1;$('#mnx').textContent=last?'Bitir':'Sonraki ›';$('#mnx').className='b3 '+(last?'g':'');
}
function tickMock(){const el=$('#mt');if(!el||!MK)return;const ms=MK.end-Date.now();if(ms<=0){finishMock();return}
  S.mk.left=ms;const m=Math.floor(ms/60000),s=Math.floor(ms%60000/1000);el.textContent=`${Math.floor(m/60)}:${pad(m%60)}:${pad(s)}`;el.classList.toggle('low',ms<10*60000);
  if(s%15===0)save();clearTimeout(mkT);mkT=setTimeout(tickMock,1000)}
function optikSheet(){
  const e=MK.e;
  sheet(`<div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><h2 style="font-size:24px">Optik form</h2><button class="x" data-close aria-label="Kapat">${I.x}</button></div>
   <p class="mute">${Object.keys(S.mk.ans).length}/${e.q.length} soru işaretli. Bir soruya gitmek için dokun.</p>
   <div class="optik">${e.q.map((q,j)=>`<button class="${S.mk.ans[q.n]?'f':''} ${j===S.mk.i?'cur':''}" data-j="${j}" data-close>${q.n}<small>${S.mk.ans[q.n]||'·'}</small></button>`).join('')}</div>
   <button class="b3 g full" id="ofin">Sınavı bitir</button>`);
  $$('[data-j]').forEach(b=>b.addEventListener('click',()=>{S.mk.i=+b.dataset.j;drawMock()}));
  $('#ofin').onclick=()=>{$('#layer .sheet').remove();askFinish()};
}
function askFinish(){const e=MK.e;const empty=e.q.length-Object.keys(S.mk.ans).length;
  confirmBox('Sınavı bitiriyor musun?',empty?`${empty} soru boş. Boşlar yanlış sayılmaz ama puan da getirmez.`:'Tüm soruları işaretledin.','Bitir',finishMock,$('#mk'))}
function finishMock(){
  clearTimeout(mkT);document.removeEventListener('keydown',mkeys);
  const e=MK.e,A=S.mk.ans;let ok=0;const by={};const wrong=[];
  e.q.forEach(q=>{const a=A[q.n];const good=a===q.a;if(good)ok++;by[q.t]=by[q.t]||[0,0];by[q.t][1]++;if(good)by[q.t][0]++;else wrong.push('q:'+e.id+':'+q.n);if(a)rec('q:'+e.id+':'+q.n,good)});
  const score=ok*100/e.q.length;S.mocks[e.id]={score,ok,at:Date.now()};S.mk=null;S.lessons++;save();snd.win();
  const mk=$('#mk');$('#mt').textContent='';$('#mp').style.width='100%';
  $('#mq').innerHTML=`<div class="fin" style="max-width:640px">${kapsul(score>=70?'cheer':score>=50?'happy':'think',130)}<h1 style="color:var(--blue)">${score.toFixed(2)} puan</h1><p class="mute">${esc(e.title)} · ${ok} doğru, ${e.q.length-ok} yanlış ya da boş</p>
   <div class="card" style="width:100%;display:grid;gap:12px;text-align:left">${TORD.filter(t=>by[t]).map(t=>{const [g,n]=by[t];return `<div class="hb"><span>${esc(TSHORT[t])}</span><b>${g}/${n}</b><div class="bar sm"><i style="width:${g/n*100}%;--c:${g/n<.5?'var(--red)':g/n<.75?'var(--gold)':'var(--green)'}"></i></div></div>`}).join('')}</div>
   <div class="card" style="width:100%;text-align:left;display:grid;gap:10px"><b>Optik form</b><span class="mute" style="font-size:14px">Yeşil doğru, kırmızı yanlış, soluk boş. Altında doğru şık.</span><div class="optik">${e.q.map(q=>`<button class="${A[q.n]===q.a?'r':A[q.n]?'x':'e'}" tabindex="-1">${q.n}<small>${q.a}</small></button>`).join('')}</div></div></div>`;
  $('#mb').scrollTop=0;
  mk.querySelector('.lfoot').className='lfoot';
  mk.querySelector('.lfoot .in').innerHTML=`<button class="b3 w" id="mclose">Kapat</button>${wrong.length?`<button class="b3 r" id="mwr">Yanlışları çöz${wrong.length>20?' (ilk 20)':''}</button>`:''}`;
  $('#mx').onclick=()=>{$('#layer').innerHTML='';render()};
  $('#mclose').onclick=()=>{$('#layer').innerHTML='';render()};
  const w=$('#mwr');if(w)w.onclick=()=>lesson(wrong.slice(0,20).map(id=>M.examQ(D.QM[id])),{title:e.title+' yanlışları',kind:'c'});
  MK=null;
}

/* ================= başlat ================= */
M.load('').then(async d=>{D=d;migrate();await ekBoot();buildPath();render()}).catch(err=>{$('#view').innerHTML=`<div class="card" style="margin-top:40px;text-align:center;display:grid;gap:12px;justify-items:center">${kapsul('sad',100)}<h2>Veriler yüklenemedi</h2><p class="mute">${esc(err.message)} · Sayfayı yenilemeyi dene.</p></div>`;console.error(err)});
})();
