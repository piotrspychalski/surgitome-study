// SURGITOME — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// Napis końca drogi endoskopii (plakietka #hudEnd; decyzja autora 11.12.2026, ankieta w ANATOMIE): każda droga po operacji w jelicie grubym i w zabiegach
// z rozgałęzieniem z 04-jelito-grube.js (branchify: b2, b2br, oagb, dgry, tg, rygb) kończy się napisem — „<miejsce> — koniec modelu” albo, na drogach
// „dalej w dół” (pętla odprowadzająca, kanał wspólny), „<nazwa odcinka> — dalej poza zakresem modelu”; każdy napis ma wersję angielską w słowniku.
// W widoku: na końcu drogi plakietka widoczna z właściwym napisem (także druga droga po „Druga droga”), po przełączeniu na EN — tekst angielski.
const {JSDOM}=require('jsdom'); const fs=require('fs'), path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../dist/surgitome.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const T=Object.assign({},require('three'));
T.WebGLRenderer=function(){return {clearDepth(){},setPixelRatio(){},setSize(){},capabilities:{getMaxAnisotropy:()=>8},setScissorTest(){},setViewport(){},setClearColor(){},clear(){},render(){},setScissor(){},getPixelRatio:()=>1}};
const orbit=fs.readFileSync(path.join(path.dirname(require.resolve('three')),'../examples/js/controls/OrbitControls.js'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]); const errs=[], fails=[], sleep=ms=>new Promise(r=>setTimeout(r,ms));
function ok(c,m){ if(!c) fails.push(m); }
const dl=html.split('\n').find(l=>l.trim().startsWith('var DICT = ')), DICT=JSON.parse(dl.slice(dl.indexOf('{'), dl.lastIndexOf('}')+1));
const dom=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://x.test/'}); Object.defineProperty(dom.window.navigator,'languages',{value:['pl-PL']}); Object.defineProperty(dom.window.navigator,'language',{value:'pl-PL'}); const w=dom.window;
w.localStorage.setItem('surgitome-intro','1'); w.localStorage.setItem('surgitome-tour','1'); w.localStorage.setItem('surgitome-dostep','lap');
w.matchMedia=q=>({matches:false,addEventListener(){}});
w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({},{get(_,k){ if(k==='createImageData') return (a,b)=>({data:new Uint8ClampedArray(a*b*4)}); if(k==='measureText') return ()=>({width:10}); return ()=>null; }, set(){return true}})};
w.THREE=T; w.eval(orbit); w.addEventListener('error',e=>errs.push(e.message||String(e.error))); w.eval(sc[0]); w.eval(sc[1]);
const $=id=>w.document.getElementById(id);

(async()=>{
  await sleep(300); const A=w.ANAT, X=w.__sgTest;
  const KON=/^.+ — koniec modelu$/, DALEJ=/^(Pętla odprowadzająca|Kanał wspólny) — dalej poza zakresem modelu$/, BR=new Set(['b2','b2br','oagb','dgry','tg','rygb']);
  let nDrog=0;
  A.PROCS.forEach(P=>P.variants.forEach(V=>{
    if(P.cat!=='colon'&&!BR.has(V.id)) return; const r=V.routePost, id=P.id+'/'+V.id; if(!r) return;
    const txt=t=>{ ok(!!t,id+': droga bez napisu końcowego'); if(!t) return; ok(!!DICT[t],id+': brak EN dla „'+t+'”'); };
    if(Array.isArray(r)){ nDrog++; txt(V.endText&&V.endText.post); }
    else r.branches.forEach(b=>{ nDrog++; const t=b.endText; txt(t);
      if(t&&b.target!=='papilla'&&!/^(Szczyt kikuta|Ślepy szczyt J)/.test(t)) ok(KON.test(t)||DALEJ.test(t),id+' «'+b.label+'»: napis poza wzorem: '+t);
      if(BR.has(V.id)&&!b.target) ok(DALEJ.test(t||'')&&t.startsWith(b.label),id+' «'+b.label+'»: droga „dalej w dół” bez „'+b.label+' — dalej poza zakresem modelu”'); });
  }));
  ok(nDrog>=40,'za mało dróg do sprawdzenia: '+nDrog);
  // widok: koniec drogi (suwak przejazdu na końcu), opcjonalnie druga droga
  const find=vid=>{ const pi=A.PROCS.findIndex(P=>P.variants.some(v=>v.id===vid)); return [pi,A.PROCS[pi].variants.findIndex(v=>v.id===vid)]; };
  const scrub=async v=>{ const s=$('scrub'); s.dispatchEvent(new w.Event('pointerdown')); s.value=String(v); s.dispatchEvent(new w.Event('input')); s.dispatchEvent(new w.Event('change')); await sleep(150); };
  const CASES=[['rh-ext-anti',0,'Jelito kręte — koniec modelu'],['lh-anti',0,'Poprzecznica — koniec modelu'],['ipaa',0,'Pętla doprowadzająca — koniec modelu'],
    ['hartmann',0,'Okrężnica zstępująca — koniec modelu'],['ileo-loop-up',1,'Kątnica — koniec modelu'],['b2',1,'Pętla odprowadzająca — dalej poza zakresem modelu'],['rygb',1,'Kanał wspólny — dalej poza zakresem modelu']];
  for(const [vid,br,want] of CASES){
    const [pi,vi]=find(vid); X.open(pi,vi,0); const fi=X.frames().findIndex(f=>f.k==='endo'); X.open(pi,vi,fi);
    let t=0; while(!X.state && t<3000){ await sleep(100); t+=100; } await sleep(900);
    await scrub(300); await scrub(1000);
    if(br===1){ ok(!$('btnOther').hidden,vid+': brak przycisku „Druga droga”'); $('btnOther').click(); await sleep(150); await scrub(1000); }
    ok(!$('hudEnd').hidden,vid+': plakietka końca niewidoczna na końcu drogi');
    ok($('hudEnd').textContent===want,vid+': napis „'+$('hudEnd').textContent+'” zamiast „'+want+'”');
    if(vid==='rygb'||vid==='ipaa'){ $('btnLang').click(); await sleep(150); ok($('hudEnd').textContent===DICT[want],vid+' EN: „'+$('hudEnd').textContent+'”'); $('btnLang').click(); await sleep(150); }
  }
  console.log('dróg z napisem końcowym:',nDrog,'| widok:',CASES.length,'| błędy JS:',errs.length?errs:'brak');
  console.log('errors',JSON.stringify(fails.concat(errs)));
  process.exit(fails.length||errs.length?1:0);
})();
