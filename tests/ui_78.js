// SURGITOME — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// Wyszukiwarka: wpisana dokładna nazwa karty (PL lub EN, bez względu na wielkość liter i polskie znaki, z dopiskiem w nawiasie lub bez)
// stawia tę kartę na pierwszym miejscu, a Enter ją otwiera. Uwaga z formularza 16.12.2026: „bypass” otwierało „Gastroenterostomię omijającą”
// (EN „Bypass gastroenterostomy”) zamiast karty „Bypass”. Sprawdzane dla wszystkich kart, także ukrytych badań.
const {JSDOM}=require('jsdom'); const fs=require('fs'), path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../dist/surgitome.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const T=Object.assign({},require('three'));
T.WebGLRenderer=function(){return {clearDepth(){},setPixelRatio(){},setSize(){},capabilities:{getMaxAnisotropy:()=>8},setScissorTest(){},setViewport(){},setClearColor(){},clear(){},render(){},setScissor(){},getPixelRatio:()=>1}};
const orbit=fs.readFileSync(path.join(path.dirname(require.resolve('three')),'../examples/js/controls/OrbitControls.js'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]); const errs=[], fails=[], sleep=ms=>new Promise(r=>setTimeout(r,ms));
function ok(c,m){ if(!c) fails.push(m); }
function boot(o){ o=o||{}; const dom=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://x.test/'}); Object.defineProperty(dom.window.navigator,'languages',{value:['pl-PL']}); Object.defineProperty(dom.window.navigator,'language',{value:'pl-PL'}); const w=dom.window;
  w.localStorage.setItem('surgitome-intro','1'); w.localStorage.setItem('surgitome-tour','1'); w.localStorage.setItem('surgitome-dostep','lap'); if(o.lang) w.localStorage.setItem('surgitome-lang',o.lang);
  if(o.fav) w.localStorage.setItem('surgitome-fav',JSON.stringify(o.fav));
  w.matchMedia=q=>({matches:!!o.mobile&&/max-width: 760px/.test(q),addEventListener(){}});
  w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({},{get(_,k){ if(k==='createImageData') return (a,b)=>({data:new Uint8ClampedArray(a*b*4)}); if(k==='measureText') return ()=>({width:10}); return ()=>null; }, set(){return true}})};
  w.THREE=T; w.eval(orbit); w.addEventListener('error',e=>errs.push(e.message||String(e.error))); w.eval(sc[0]); w.eval(sc[1]); return w; }
const dl=html.split('\n').find(l=>l.trim().startsWith('var DICT = ')), DICT=JSON.parse(dl.slice(dl.indexOf('{'), dl.lastIndexOf('}')+1));
const fold=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ł/g,'l').replace(/\s+/g,' ').trim();
async function first(w, txt){ const q=w.document.getElementById('q'); q.value=txt; q.dispatchEvent(new w.Event('input')); const b=w.document.querySelector('#qres .qitem b'); return b?b.textContent:''; }
async function run(lang){
  const w=boot({lang}); await sleep(300); const A=w.ANAT, S=w.__sgTest.state(), D=DICT;
  const nm=p=>lang==='en'?(D[p.short]||p.short):p.short;
  // karty o tej samej nazwie (po złożeniu) — wtedy wystarczy, że pierwsza jest którakolwiek z nich
  const same={}; A.PROCS.forEach(p=>{ const k=fold(nm(p)); (same[k]=same[k]||[]).push(nm(p)); });
  let n=0;
  for(const p of A.PROCS){ const name=nm(p), ok1=same[fold(name)];
    for(const q of [name, fold(name).toUpperCase(), name.replace(/\s*\([^)]*\)/g,'')]){ const got=await first(w,q); n++;
      ok(ok1.includes(got), lang+': „'+q+'” → pierwsza „'+got+'”, oczekiwano „'+name+'”'); } }
  // „bypass” i „Bypass” → karta Bypass, a Enter ją otwiera
  if(lang==='pl'){ const i=A.PROCS.findIndex(p=>p.short==='Bypass'); ok(i>=0,'brak karty „Bypass”');
    for(const q of ['bypass','Bypass','BYPASS']){ ok(await first(w,q)==='Bypass','„'+q+'” → '+await first(w,q));
      const inp=w.document.getElementById('q'); inp.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter'})); await sleep(450);
      ok(S.an===i,'„'+q+'” + Enter otwiera '+(A.PROCS[S.an]||{}).short); }
    // zwykłe wyszukiwania bez zmian
    ok(await first(w,'sleeve')==='Rękawowa resekcja (sleeve)','sleeve → '+await first(w,'sleeve'));
    ok(await first(w,'gastroenterostomia')==='Gastroenterostomia omijająca','gastroenterostomia → '+await first(w,'gastroenterostomia')); }
  return n;
}
(async()=>{
  const n=await run('pl')+await run('en');
  if(errs.length) fails.push('błędy strony: '+errs.join(' | '));
  console.log(fails.length?'BŁĘDY:\n  '+fails.slice(0,30).join('\n  '):'', '\nui_78 — wyszukiwarka, dokładna nazwa karty na pierwszym miejscu ('+n+' zapytań):', fails.length?'FAIL '+fails.length:'OK');
  console.log('errors', JSON.stringify(fails.slice(0,30)));   // ostatnia linia: format sprawdzany w pages.yml (tail -1 | grep 'errors []')
  process.exit(fails.length?1:0);
})();
