const DV=((document.currentScript&&document.currentScript.src||'').match(/[?&]v=(\d+)/)||[])[1]||'';
/* YÖKDİL soru motoru.
   Veri: data/veri.json (8 sınav · 639 soru, konu anlatımları, kalıp tabloları) + data/kelimeler.json (3.267 kelime, önem sırasıyla).
   Öğe anahtarları: q:<sınav>:<no> (çıkmış soru) · d:<tablo>:<satır> (kalıp tablosu) · w<i> (kelime).
   Soru tipleri: mc (seçmeli; exam:true ise A–E ve parça), tf, type, order, match, listen, intro. */
(function(root){
'use strict';
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const firstTr=t=>String(t||'').split(/[;,]/)[0].trim();
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const G='___';
const POS={n:'isim',v:'fiil',adj:'sıfat',adv:'zarf',phr:'phrasal verb','kalıp':'kalıp',prep:'edat'};
const CAT={ortak:'Ortak',saglik:'Sağlık',tipdil:'Tıpdil',kalip:'Kalıp',phrasal:'Phrasal verb'};
const SHORT={'2018-ilkbahar':'2018 İlkbahar','2018-yaz':'2018 Yaz','2019-ilkbahar':'2019 İlkbahar','2021-subat':'2021 Şubat','2021-sonbahar':'2021 Sonbahar',e4:'Deneme A',e5:'Deneme B',e6:'Deneme C'};

function norm(s){
  return String(s||'').toLowerCase().replace(/[’‘`´]/g,"'").replace(/[“”"]/g,'').replace(/…/g,' ')
    .replace(/\bwon't\b/g,'will not').replace(/\bcan't\b/g,'cannot').replace(/n't\b/g,' not')
    .replace(/[.!?,;:]+/g,' ').replace(/\s+/g,' ').trim();
}
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return m||n;let p=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function checkType(given,answers){
  const g=norm(given);if(!g)return 'no';
  for(const a of answers)if(norm(a)===g)return 'ok';
  for(const a of answers){const n=norm(a);if(n.length>=6&&lev(n,g)===1)return 'typo'}
  return 'no';
}

let D=null;
function prep(veri,words){
  const Q=[],QM={};
  veri.exams.forEach((e,ei)=>e.q.forEach(q=>{
    const x=Object.assign({},q,{id:'q:'+e.id+':'+q.n,e:e.id,ei,et:SHORT[e.id]||e.title,real:e.real,ai:'ABCDE'.indexOf(q.a)});
    Q.push(x);QM[x.id]=x;
  }));
  // aynı parçayı paylaşan sorular (cloze, okuma): parça numarası
  let pk=0,last=null;Q.forEach(q=>{if(q.p){if(q.p!==last){pk++;last=q.p}q.pk=pk}else last=null});
  const W=words.map((w,i)=>Object.assign({},w,{i,key:'w'+i}));
  const WM={};W.forEach(w=>{const k=w.w.toLowerCase();if(!WM[k])WM[k]=w});
  const DR={};veri.drills.forEach(d=>{d.items=d.rows.map((r,j)=>({en:r[0],tr:r[1],key:'d:'+d.id+':'+j,d:d.id}));DR[d.id]=d});
  D={exams:veri.exams,types:veri.types,lessons:veri.lessons,drills:veri.drills,DR,gram:veri.gram,conjTr:veri.conjTr,para:veri.para,Q,QM,W,WM};
  return D;
}
async function load(base){
  base=base||'';
  const get=u=>fetch(base+u+(DV?'?v='+DV:'')).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()});
  const [v,w]=await Promise.all([get('data/veri.json'),get('data/kelimeler.json')]);
  return prep(v,w);
}

/* kelime arama (çekimli halleriyle) */
function lookup(s){
  s=String(s||'').toLowerCase().replace(/[.,;:]+$/,'').trim();if(!s||!D)return null;
  if(D.WM[s])return D.WM[s];
  const tries=[s.replace(/ies$/,'y'),s.replace(/es$/,''),s.replace(/s$/,''),s.replace(/ed$/,''),s.replace(/ed$/,'e'),s.replace(/d$/,''),s.replace(/ing$/,''),s.replace(/ing$/,'e'),s.replace(/ly$/,'')];
  for(const t of tries)if(D.WM[t])return D.WM[t];
  const h=s.split(' ');if(h.length>1){for(const f of [h[0].replace(/s$/,''),h[0].replace(/ed$/,''),h[0].replace(/ing$/,''),h[0].replace(/ies$/,'y')]){const t=[f].concat(h.slice(1)).join(' ');if(D.WM[t])return D.WM[t]}}
  return null;
}
function glossFor(q){
  if(!(q.t==='kelime-dilbilgisi'||q.t==='cloze'))return null;
  if(!/Kelime|Phrasal|Edat öbeği|Bağlaç/.test(q.sub||''))return null;
  const g=q.o.map(o=>{const parts=String(o).split('/').map(s=>s.trim());const r=parts.map(p=>{const w=lookup(p);if(w)return firstTr(w.t);const c=D.conjTr[p.toLowerCase()];return c||null});return r.some(Boolean)?r.map(x=>x||'—').join(' / '):null});
  return g.some(Boolean)?g:null;
}
const LTIP={'Bağlaç (conjunction)':'baglac','Bağlaç (ikili/correlative)':'ikili','Edat (preposition)':'edat','Edat öbeği (due to, despite…)':'edat','Zaman / Yapı (tense, passive, modal)':'tense','Relative clause':'relative'};
function lessonOf(q){
  if(q.t==='kelime-dilbilgisi'||q.t==='cloze')return LTIP[q.sub]||(q.t==='cloze'?'cloze':null);
  return {'cumle-tamamlama':'tamamlama','ceviri-en-tr':'ceviri','ceviri-tr-en':'ceviri','paragraf-tamamlama':'paragraf','anlam-bozan':'paragraf','okuma':'okuma'}[q.t]||null;
}

/* ---------- çıkmış soru → ders sorusu ---------- */
function examQ(q){
  const T=D.types[q.t];
  return {t:'mc',exam:true,id:q.id,item:q.id,qref:q.id,tag:T.name+' · '+q.et+' '+q.n,p:T.instr,pass:q.p||'',blank:q.t==='cloze'?q.n:null,s:q.s||'',
    o:q.o.slice(),a:q.ai,gloss:glossFor(q),lesson:lessonOf(q),src:{kind:'q'}};
}

/* ---------- kalıp tablosu soruları ---------- */
const variants=en=>String(en).split(/\s*\/\s*/).map(x=>x.trim()).filter(Boolean);
function drillDistract(it,pool,n,fn){
  const ans=String(fn(it)).toLowerCase(),out=[],seen=new Set([ans]);
  const src=shuffle(pool.filter(x=>x!==it&&x.tr!==it.tr));
  for(const x of src){if(out.length>=n)break;const v=fn(x);const l=String(v).toLowerCase();if(seen.has(l))continue;seen.add(l);out.push(v)}
  return out;
}
const mcQ=(o,ans,extra)=>{if(o.length<2)return null;const opts=shuffle(o);return Object.assign({t:'mc',o:opts,a:opts.indexOf(ans)},extra)};
const DGEN={
  en:(it,P)=>mcQ([it.tr,...drillDistract(it,P,3,x=>x.tr)],it.tr,{p:'Türkçesi hangisi?',s:it.en}),
  tr:(it,P)=>mcQ([it.en,...drillDistract(it,P,3,x=>x.en)],it.en,{p:'Hangisi bu anlama gelir?',s:it.tr}),
  type:(it,P)=>{const v=variants(it.en);if(v[0].split(' ').length>4||P.some(x=>x!==it&&x.tr===it.tr))return null;
    return {t:'type',p:'İngilizcesini yaz',s:it.tr,ans:v.concat([it.en]),hint:v[0].charAt(0)+' '+v[0].slice(1).replace(/[a-z’']/gi,'_').split('').join(' ')}},
  tf:(it,P)=>{const real=Math.random()<.5;const tr=real?it.tr:drillDistract(it,P,1,x=>x.tr)[0];if(!tr)return null;return {t:'tf',p:'Bu eşleşme doğru mu?',s:it.en+' = '+tr,o:['Doğru','Yanlış'],a:real?0:1}}
};
function dq(it,type,P){const q=DGEN[type](it,P);if(!q)return null;q.id='dq:'+it.key+':'+type;q.item=it.key;q.src={kind:'d'};if(!q.w)q.w=it.en+': '+it.tr;q.tag=D.DR[it.d].t;return q}
function matchDrill(items){const ok=[],tr=new Set();for(const it of shuffle(items)){if(tr.has(it.tr))continue;tr.add(it.tr);ok.push(it);if(ok.length>=5)break}if(ok.length<4)return null;
  return {t:'match',p:'Eşleri bul',pairs:ok.map(it=>[variants(it.en)[0],it.tr,it.key]),id:'m:'+ok.map(x=>x.key).join(','),items:ok.map(x=>x.key)}}

/* ---------- kelime soruları ---------- */
const cleanW=w=>String(w).replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+/g,' ').trim();
function blankIn(w){
  const ex=w.ex;if(!ex)return null;
  const toks=cleanW(w.w).replace(/\b(sth|sb|one's|someone|something)\b/gi,'').trim().split(/\s+/);if(!toks[0]||toks.length>4)return null;
  const head=toks[0].replace(/(e|y)$/,'');
  const pat=new RegExp('\\b('+reEsc(toks[0])+'|'+reEsc(head)+'[a-z]{0,4})'+toks.slice(1).map(t=>'\\s+'+reEsc(t)).join('')+'\\b','i');
  const m=ex.match(pat);if(!m)return null;
  return {s:ex.replace(m[0],G),a:m[0]};
}
const posOf=w=>w.p||'';
function wDistract(w,P,n,fn){
  const ans=String(fn(w)).toLowerCase(),out=[],seen=new Set([ans]);
  let src=P.filter(x=>x!==w&&posOf(x)===posOf(w));
  if(src.length<n*3)src=src.concat(D.W.filter(x=>x!==w&&posOf(x)===posOf(w)).slice(0,500));
  if(src.length<n*3)src=src.concat(D.W.slice(0,600));
  for(const x of shuffle(src)){if(out.length>=n)break;const v=fn(x);if(!v)continue;const l=String(v).toLowerCase();if(seen.has(l))continue;seen.add(l);out.push(v)}
  return out;
}
const firstSyn=w=>w.syn?String(w.syn).split(/[,;]/)[0].trim():'';
const VGEN={
  intro:w=>({t:'intro',c:w}),
  en:(w,P)=>mcQ([firstTr(w.t),...wDistract(w,P,3,x=>firstTr(x.t))],firstTr(w.t),{p:'Anlamı ne?',s:w.w,say:w.w}),
  tr:(w,P)=>mcQ([w.w,...wDistract(w,P,3,x=>x.w)],w.w,{p:'İngilizcesi hangisi?',s:w.t}),
  gap:(w,P)=>{const b=blankIn(w);if(!b)return null;
    const cs=x=>{const bb=blankIn(x);return bb?bb.a:cleanW(x.w)};
    const q=mcQ([b.a,...wDistract(w,P,4,cs)],b.a,{p:'Boşluğa hangisi gelir?',s:b.s,exam:true});if(q&&w.extr)q.w=(w.w+': '+w.t)+' · '+w.extr;return q},
  syn:(w,P)=>{const s=firstSyn(w);if(!s||s.toLowerCase()===w.w.toLowerCase())return null;return mcQ([s,...wDistract(w,P,3,x=>firstSyn(x)).filter(x=>x)],s,{p:'Eş anlamlısı hangisi?',s:w.w,say:w.w})},
  spell:w=>{const x=cleanW(w.w);if(x.length>22||/[^a-z' -]/i.test(x))return null;return {t:'type',p:'İngilizcesini yaz',s:w.t,ans:[x,w.w],hint:x.charAt(0)+' '+x.slice(1).replace(/[a-z]/gi,'_').split('').join(' ')}},
  tf:(w,P)=>{const real=Math.random()<.5;const tr=real?firstTr(w.t):wDistract(w,P,1,x=>firstTr(x.t))[0];if(!tr)return null;return {t:'tf',p:'Bu eşleşme doğru mu?',s:w.w+' = '+tr,o:['Doğru','Yanlış'],a:real?0:1}},
  order:w=>{const e=w.ex||'';const toks=e.replace(/\s+/g,' ').trim().split(' ');if(toks.length<4||toks.length>11)return null;return {t:'order',p:'Cümleyi kur',s:w.extr||'',toks,hint:w.w}},
  listen:(w,P)=>mcQ([w.w,...wDistract(w,P,3,x=>x.w)],w.w,{t:'listen',p:'Duyduğuna dokun',s:'',say:w.w})
};
function vq(w,type,P){const q=VGEN[type](w,P||D.W);if(!q)return null;q.id=q.id||('v'+w.i+':'+type);q.item=w.key;q.src={kind:'v',i:w.i};if(q.t!=='intro'&&!q.w)q.w=w.w+(w.p?' ('+(POS[w.p]||w.p)+')':'')+': '+w.t;return q}
function matchWords(ws){const ok=[],tr=new Set();for(const w of ws){const t=firstTr(w.t);if(tr.has(t))continue;tr.add(t);ok.push(w);if(ok.length>=5)break}if(ok.length<4)return null;
  return {t:'match',p:'Eşleri bul',pairs:ok.map(w=>[cleanW(w.w),firstTr(w.t),w.key]),id:'m:'+ok.map(w=>w.key).join(','),items:ok.map(w=>w.key)}}

/* öğe anahtarından tek soru (tekrar ve hata düzeltme için) */
function qFor(key,types){
  if(key.startsWith('q:')){const q=D.QM[key];return q?examQ(q):null}
  if(key.startsWith('d:')){const [,did,j]=key.split(':');const d=D.DR[did];const it=d&&d.items[+j];if(!it)return null;return dq(it,pick(['en','tr','tr','type','tf']),d.items)||dq(it,'en',d.items)}
  if(key[0]==='w'){const w=D.W[+key.slice(1)];if(!w)return null;const t=pick(types||['en','tr','gap','syn','spell','tf']);return vq(w,t)||vq(w,'en')}
  return null;
}

root.Motor={DV,load,prep,examQ,dq,matchDrill,vq,matchWords,qFor,lookup,glossFor,lessonOf,checkType,norm,shuffle,pick,firstTr,cleanW,blankIn,POS,CAT,SHORT,G,get D(){return D}};
})(typeof window!=='undefined'?window:globalThis);
