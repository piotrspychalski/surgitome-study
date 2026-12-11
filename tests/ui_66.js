// SURGITOME — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// Wspólne elementy kart scalonych (docs/TECHNICAL.md „Osie wariantów”): p.vdef — wariant otwierany kliknięciem karty i wyszukaniem karty, „Dalej” z poprzedniej
// karty od pierwszego wariantu; v.base — piśmiennictwo dawnej karty (karta z refsByVariant, okienko wariantu i pełna lista); wariant przebudowany dla guza
// zachowuje base i ax; wyszukiwarka — słowa spoza nazwy karty muszą wszystkie trafić w nazwę wariantu, pełny tytuł wariantu przed trafieniem tylko w opisie.
// Żadna karta na main nie używa jeszcze vdef ani base — test dopisuje je między rdzeniem a aplikacją (Kolektomia: vdef = ipaa, stc.base = apr).
const {JSDOM}=require('jsdom'); const fs=require('fs'), path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../dist/surgitome.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const T=Object.assign({},require('three'));
T.WebGLRenderer=function(){return {clearDepth(){},setPixelRatio(){},setSize(){},capabilities:{getMaxAnisotropy:()=>8},setScissorTest(){},setViewport(){},setClearColor(){},clear(){},render(){},setScissor(){},getPixelRatio:()=>1}};
const orbit=fs.readFileSync(path.join(path.dirname(require.resolve('three')),'../examples/js/controls/OrbitControls.js'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]); const errs=[], fails=[], sleep=ms=>new Promise(r=>setTimeout(r,ms));
function ok(c,m){ if(!c) fails.push(m); }
function boot(pre){ const dom=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://x.test/'}); Object.defineProperty(dom.window.navigator,'languages',{value:['pl-PL']}); Object.defineProperty(dom.window.navigator,'language',{value:'pl-PL'}); const w=dom.window;
  w.localStorage.setItem('surgitome-intro','1'); w.localStorage.setItem('surgitome-tour','1'); w.localStorage.setItem('surgitome-dostep','lap');
  w.matchMedia=q=>({matches:false,addEventListener(){}});
  w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({},{get(_,k){ if(k==='createImageData') return (a,b)=>({data:new Uint8ClampedArray(a*b*4)}); if(k==='measureText') return ()=>({width:10}); return ()=>null; }, set(){return true}})};
  w.THREE=T; w.eval(orbit); w.addEventListener('error',e=>errs.push(e.message||String(e.error))); w.eval(sc[0]); if(pre) pre(w.ANAT); w.eval(sc[1]);
  { const ov=w.document.getElementById('stOv'); if (ov) ov.hidden=true; } // SURGITOME-STUDY: bez ekranu kodu ankiety (zasłania atlas i przejmuje klawisze)
  return w; }
async function search(w, txt){ const q=w.document.getElementById('q'); q.value=txt; q.dispatchEvent(new w.Event('input')); const first=w.document.querySelector('#qres .qitem b'); const lbl=first?first.textContent:''; q.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter'})); await sleep(450); return lbl; }
// wybór pozycji listy po nazwie (np. „Kolektomia” — „kolektomia” trafia też w „Hemikolektomia prawa”)
async function pickItem(w, txt, label){ const q=w.document.getElementById('q'); q.value=txt; q.dispatchEvent(new w.Event('input'));
  const it=[...w.document.querySelectorAll('#qres .qitem')].find(b=>b.querySelector('b').textContent===label); if(it) it.click(); await sleep(450); return !!it; }
const key=(w,k)=>w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:k,bubbles:true}));

(async()=>{
  // dane testowe: Kolektomia otwiera się na IPAA, wariant „Subtotalna, ileostomia końcowa” ma dawną kartę apr (piśmiennictwo APR — Miles 1971);
  // tytuł wariantu rh-ext i opis jejunostomii z tymi samymi słowami; słowo z opisu rh-iso, którego nie ma w nazwie wariantu
  const w=boot(A=>{ const P=id=>A.PROCS.find(p=>p.id===id), V=(p,id)=>P(p).variants.find(v=>v.id===id);
    P('ira').vdef='ipaa'; V('ira','stc').base='apr';
    V('rh','rh-ext').title='Kikutowa próbna nazwa'; P('witzel').variants[0].sub+=' kikutowa próbna nazwa';
    V('rh','rh-iso').sub+=' testowyzwrot'; P('witzel').variants[0].sub+=' typowa testowyzwrot'; });
  await sleep(300); const $=id=>w.document.getElementById(id), A=w.ANAT, S=w.__sgTest.state();
  const card=()=>A.PROCS[S.an].id, vid=()=>A.PROCS[S.an].variants[S.vi||0].id, P=id=>A.PROCS.find(p=>p.id===id), FRn=()=>w.__sgTest.frames().length;
  async function tab(name){ [...$('cats').children].find(b=>b.textContent==='Jelito grube').click(); await sleep(300);
    const f=()=>[...$('tabs').children].find(b=>b.textContent.startsWith(name)); let b=f(); if(!b) for(const s of [...$('subs').children]){ s.click(); await sleep(200); if((b=f())) break; }
    ok(!!b,'brak karty „'+name+'”'); if(b) b.click(); await sleep(450); }

  // --- wariant przebudowany dla położenia guza zachowuje dawną kartę (base) i położenie w osiach (ax)
  { const v=P('rh').variants.find(v=>v.id==='rh-ext'); v.base='rh'; const a=v.adapt(0.36); delete v.base;
    ok(!!a&&a.base==='rh'&&JSON.stringify(a.ax)===JSON.stringify(v.ax),'adapt: base/ax '+(a&&a.base)+' '+JSON.stringify(a&&a.ax)); }
  // karty z base, sprawdzane w testach kategorii: dg „Gastrektomia” (ui_47 — dawne karty dg / tg, ui_59 — dostęp), mast (pierś, base = mast) — ui_58,
  // whip „Pankreatoduodenektomia” i hj „Zespolenie żółciowo-jelitowe” (dawne karty whip / pppd, hj / cdd) — ui_62
  const BASE_KAT=['dg','mast','whip','hj'];
  const VDEF_KAT=['lv-rh'];   // karty z vdef sprawdzane w teście kategorii: wątroba — „Resekcja wątroby” otwiera prawą hemihepatektomię (ui_38)
  ok(!A.PROCS.some(p=>p.vdef&&p.id!=='ira'&&!VDEF_KAT.includes(p.id))&&!A.PROCS.some(p=>!BASE_KAT.includes(p.id)&&p.variants.some(v=>v.base&&v.id!=='stc')),'karta z vdef albo wariant z base poza danymi testu — dopisz do tego testu albo do testu kategorii');

  // --- p.vdef: kliknięcie karty i wyszukanie karty otwierają wariant domyślny; karta bez vdef — pierwszy wariant
  await tab('Kolektomia'); ok(card()==='ira'&&vid()==='ipaa','karta Kolektomia otwiera '+card()+'/'+vid()+' zamiast vdef (ipaa)');
  await tab('Hemikolektomia prawa'); ok(card()==='rh'&&vid()==='rh-iso','karta bez vdef: '+vid());
  ok(await pickItem(w,'kolektomia','Kolektomia')&&card()==='ira'&&vid()==='ipaa','wyszukanie karty „Kolektomia”: '+card()+'/'+vid());
  let lbl;
  lbl=await search(w,'kolektomia ileostomia subtotalna'); ok(vid()==='stc','wyszukanie wariantu po nazwie: '+vid()+' ('+lbl+')');
  // „Dalej” z poprzedniej karty (amputacja brzuszno-kroczowa) — od pierwszego wariantu, nie od vdef
  { const si=A.PROCS.indexOf(P('ira'))-1; w.__sgTest.open(si,0,0); await sleep(200); w.__sgTest.open(si,0,FRn()-1); w.__sgTest.at(99);
    for (let k=0;k<4&&A.PROCS[S.an].id!=='ira';k++){ key(w,'ArrowRight'); await sleep(500); }
    ok(card()==='ira'&&vid()==='ira','„Dalej” z karty przed Kolektomią: '+card()+'/'+vid()+' (oczekiwane ira/ira)'); }

  // --- v.base: piśmiennictwo dawnej karty w okienku wariantu (karta z refsByVariant) i na pełnej liście
  const refs=()=>$('pRefsList').textContent;
  const vb=(ax,val)=>$('variants').querySelector('.vbtn[data-ax="'+ax+'"][data-val="'+val+'"]');
  await tab('Kolektomia'); { const z=vb('zakres','sub'); if(z) z.click(); await sleep(300); const b=vb('zesp','endi'); if(b) b.click(); await sleep(450); }
  ok(vid()==='stc','wybór wariantu stc przyciskami osi: '+vid());
  ok(/Miles/.test(refs()),'piśmiennictwo wariantu z base = apr bez pozycji APR: '+refs().slice(0,200));
  { const b=vb('zakres','prokto'); if(b) b.click(); await sleep(450); }
  ok(vid()==='pce'&&!/Miles/.test(refs()),'wariant bez base z pozycjami APR: '+vid());
  $('btnSources').click(); await sleep(100);
  { const h=$('bib-ira'), ol=h&&h.nextElementSibling; ok(!!ol&&/Miles/.test(ol.textContent),'pełna lista: Kolektomia bez pozycji dawnej karty wariantu (base)'); }
  $('bibClose').click(); await sleep(100);

  // --- wyszukiwarka: pełny tytuł wariantu przed trafieniem tylko w opisie; słowa spoza nazwy karty — wszystkie w nazwie wariantu
  lbl=await search(w,'kikutowa próbna nazwa'); ok(card()==='rh'&&vid()==='rh-ext','tytuł wariantu przed opisem innej karty: '+card()+'/'+vid()+' ('+lbl+')');
  lbl=await search(w,'typowa testowyzwrot'); ok(card()==='witzel','„typowa testowyzwrot”: tylko „typowa” w nazwie wariantu rh-iso, a wynik '+card()+'/'+vid()+' ('+lbl+')');

  console.log('błędy JS:',errs.length?errs.slice(0,3):'brak');
  console.log('errors',JSON.stringify(fails.concat(errs))); process.exit(0);
})().catch(e=>{ console.log('errors',JSON.stringify(fails.concat(errs,[String(e&&e.stack||e)]))); process.exit(1); });
