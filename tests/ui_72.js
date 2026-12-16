// SURGITOME — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// Widok endoskopu (decyzje autora 11.12.2026, gałąź model-endoskopii):
// 1) kule na stykach odcinków (capJunctions) ukryte w świetle jelita, widoczne z zewnątrz i na mini-mapie;
// 2) przycisk „Druga droga” na trasie z rozwidleniem zajmuje miejsce od początku (klasa wait przed wyborem), po wyborze nazwa drugiej drogi,
//    także po zmianie języka; okno wyboru: 2. przycisk ciemny także pod kursorem/po dotknięciu; HUD telefonu nie pod okrągłymi przyciskami;
// 3) trasy kończące się bez wskazanego punktu na wolnym końcu pętli („dalej w dół”): kamera staje przed końcem, światło przedłużone i gaśnie do czerni;
//    kamera nie wjeżdża w stożkowe zwężenie ślepego kikuta; kopuły i stożki ślepych końców z atrybutem detail (gładki szczyt zamiast „gwiazdy”);
// 4) suma świateł (unionCut): trójkąt przecięty granicą przycinany dokładnie po niej — ściana nie wchodzi w światło drugiej rury („zęby”).
const {JSDOM}=require('jsdom'); const fs=require('fs'), path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../dist/surgitome.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const T=Object.assign({},require('three'));
T.WebGLRenderer=function(){return {clearDepth(){},setPixelRatio(){},setSize(){},capabilities:{getMaxAnisotropy:()=>8},setScissorTest(){},setViewport(){},setClearColor(){},clear(){},render(){},setScissor(){},getPixelRatio:()=>1}};
const orbit=fs.readFileSync(path.join(path.dirname(require.resolve('three')),'../examples/js/controls/OrbitControls.js'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]); const errs=[], fails=[], sleep=ms=>new Promise(r=>setTimeout(r,ms));
function ok(c,m){ if(!c) fails.push(m); }
function boot(){ const dom=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://x.test/'}); Object.defineProperty(dom.window.navigator,'languages',{value:['pl-PL']}); Object.defineProperty(dom.window.navigator,'language',{value:'pl-PL'});
  const w=dom.window; w.localStorage.setItem('surgitome-intro','1'); w.localStorage.setItem('surgitome-tour','1');
  w.matchMedia=q=>({matches:false,addEventListener(){}});
  w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({},{get(_,k){ if(k==='createImageData') return (a,b)=>({data:new Uint8ClampedArray(a*b*4)}); if(k==='getImageData') return (x,y,a,b)=>({data:new Uint8ClampedArray(a*b*4).fill(200)}); if(k==='measureText') return ()=>({width:10}); return ()=>null; }, set(){return true}})};
  w.THREE=T; w.eval(orbit); w.addEventListener('error',e=>errs.push(e.message||String(e.error))); w.eval(sc[0]); w.eval(sc[1]); return w; }
// reguła CSS (ostatnia pasująca w arkuszach strony)
function rule(w,sel){ let r=null; for(const sh of w.document.styleSheets) for(const x of sh.cssRules) if(x.selectorText===sel) r=x; return r; }

(async()=>{
  const w=boot(); await sleep(300); const A=w.ANAT, $=id=>w.document.getElementById(id), frame=()=>sleep(60);
  const find=vid=>{ let r=null; A.PROCS.forEach((p,i)=>p.variants.forEach((v,j)=>{ if(v.id===vid) r=[i,j]; })); return r; };
  const openEndo=vid=>{ const [i,j]=find(vid); w.__sgTest.open(i,j,0); const fe=w.__sgTest.frames().findIndex(f=>f.kind==='endo'); w.__sgTest.open(i,j,fe); return {i,j,fe,M:w.__sgTest.model()}; };

  // --- 1) kule na stykach: ukryte w widoku endoskopu, widoczne w widoku z zewnątrz
  { const {i,j,M}=openEndo('b2'); await frame(); await frame();
    const caps=[].concat(...M.objs.map(o=>o.caps||[])); ok(caps.length>=2,'b2: brak kul na stykach (capJunctions) — test nic nie sprawdza');
    ok(caps.every(c=>!c.m.visible),'b2: kule na stykach widoczne w świetle jelita ('+caps.filter(c=>c.m.visible).length+' z '+caps.length+')');
    w.__sgTest.open(i,j,0); await frame(); await frame();
    ok(caps.every(c=>c.m.visible),'b2: kule na stykach znikły też w widoku z zewnątrz'); }

  // --- 2) „Druga droga”: miejsce od początku, nazwa drugiej drogi po wyborze, przełączenie, język
  { openEndo('rygb'); await frame(); const ob=$('btnOther'), RS=w.__sgTest.model().routes.post;
    ok(RS.branched&&!ob.hidden&&ob.classList.contains('wait')&&ob.disabled,'rygb: przed wyborem przycisk „Druga droga” nie rezerwuje miejsca (hidden/wait/disabled)');
    // dojazd do rozwidlenia i wybór 1. drogi przyciskiem w oknie wyboru
    const sc=$('scrub'); sc.dispatchEvent(new w.Event('pointerdown')); sc.value=String(Math.round(RS.list[0].prefixS/RS.list[0].total*1000)-20); sc.dispatchEvent(new w.Event('input')); sc.dispatchEvent(new w.Event('change'));
    $('btnPlay').click(); for(let k=0;k<80&&$('choice').hidden;k++) await frame();
    ok(!$('choice').hidden,'rygb: okno wyboru drogi nie pojawiło się na rozwidleniu');
    const b=[...$('choiceBtns').querySelectorAll('.choicebtn')]; ok(b.length===2,'rygb: przyciski wyboru '+b.length);
    if(b[0]) b[0].click(); await frame();
    ok(!ob.hidden&&!ob.classList.contains('wait')&&!ob.disabled&&ob.textContent==='Druga droga: '+RS.meta[1].label,'rygb: po wyborze 1. drogi przycisk „'+ob.textContent+'”');
    ob.click(); await frame(); ok(ob.textContent==='Druga droga: '+RS.meta[0].label,'rygb: po przełączeniu przycisk „'+ob.textContent+'”');
    const en=[...w.document.querySelectorAll('[data-lang="en"], #langBtn, .lang button')].find(x=>/EN/.test(x.textContent));
    if(en){ en.click(); await frame(); ok(!/Druga droga/.test(ob.textContent)&&ob.textContent.length>5,'rygb: po zmianie języka przycisk nadal po polsku „'+ob.textContent+'”');
      const pl=[...w.document.querySelectorAll('[data-lang="pl"], #langBtn, .lang button')].find(x=>/PL/.test(x.textContent)); if(pl){ pl.click(); await frame(); } }
    openEndo('b1'); await frame(); ok($('btnOther').hidden,'b1: trasa bez rozwidlenia, a przycisk „Druga droga” widoczny'); }
  { const r1=rule(w,'.choicebtn:hover'), r2=rule(w,'.choicebtn.primary:hover');
    const bg=r1&&r1.style.background; ok(!!bg&&!/var\(--surface/.test(bg)&&/#[0-4]/.test(bg),'okno wyboru: 2. przycisk pod kursorem bez ciemnego tła ('+bg+')');
    ok(!!r2&&/--accent/.test(r2.style.background),'okno wyboru: 1. przycisk pod kursorem traci kolor');
    const h=rule(w,'.mobile #hud'); ok(!!h&&parseFloat(h.style.right)>=60,'telefon: HUD wchodzi pod okrągłe przyciski (right '+(h&&h.style.right)+')');
    const ce=rule(w,'#ctxEndo'); ok(!!ce&&/auto/.test(ce.style.flex),'pasek: #ctxEndo z podstawą 0 nachodzi na osie wariantów ('+(ce&&ce.style.flex)+')');
    const bo=rule(w,'#btnOther'); ok(!!bo&&/white-space: ?nowrap/.test(bo.cssText),'pasek: „Druga droga” łamie się na kilka wierszy');
    const ms=rule(w,'.mobile #ctxEndo'); ok(!!ms&&/flex-wrap: ?wrap/.test(ms.cssText),'telefon: pasek endoskopu bez zawijania (prędkość poza ekranem)'); }

  // --- 3) końce tras „dalej w dół”: dokładnie te drogi, kamera przed końcem, światło gaśnie do czerni; kikuty bez zmian
  const CONT={b2:'eff',b2br:'eff',gebp:'eff',oagb:'eff',sadis:'eff',dgry:'cc',tg:'cc',rygb:'cc',bpd:'cc',bpdds:'cc',hj:'cc',puestow:'cc',frey:'cc'};
  const got={};
  A.PROCS.forEach((p,i)=>p.variants.forEach((v,j)=>{ if(v.single||!v.routePost) return;
    w.__sgTest.open(i,j,0); const fe=w.__sgTest.frames().findIndex(f=>f.kind==='endo'); if(fe<0) return; w.__sgTest.open(i,j,fe);
    const M=w.__sgTest.model(); M.routes.post.list.forEach(R=>{ if(R.cont) got[v.id]=R.cont; });
    if(!CONT[v.id]) return;
    const R=M.routes.post.list.find(R=>R.cont), o=R&&M.byId[R.cont]; if(!o) return;
    const end=o.st?o.st.curve.getPointAt(1):null, rEnd=R.curve.getPointAt(1);
    ok(end&&rEnd.distanceTo(end)>1.2,v.id+': kamera dojeżdża do samego końca pętli ('+(end&&rEnd.distanceTo(end).toFixed(2))+')');
    const g=M.endoG.post, k=g?g.children.findIndex((mesh,ix)=>mesh.geometry.attributes.color):-1;
    ok(k>=0,v.id+': brak przedłużenia światła z gasnącym kolorem');
    if(k>=0){ const c=g.children[k].geometry.attributes.color.array; let mn=1; for(let q=0;q<c.length;q+=3) mn=Math.min(mn,c[q]); ok(mn<0.05&&g.children[k].material.vertexColors,v.id+': przedłużenie nie gaśnie do czerni (min '+mn.toFixed(2)+')'); }
  }));
  ok(JSON.stringify(Object.keys(got).sort())===JSON.stringify(Object.keys(CONT).sort()),'trasy „dalej w dół”: '+Object.keys(got).sort().join(' ')+' (oczekiwane '+Object.keys(CONT).sort().join(' ')+')');
  for(const id in CONT) ok(got[id]===CONT[id],id+': koniec trasy w '+got[id]+' zamiast '+CONT[id]);

  // ślepy kikut przełyku (stożek): kamera nie wjeżdża w zwężenie; inne końce tras bez zmian (np. lh: prox do t = 0,9)
  { const {M}=openEndo('eso-il-ss'), RS=M.routes.post, k=RS.meta.findIndex(b=>/Kikut/.test(b.label)), R=RS.list[k], s=M.byId.esoStump&&M.byId.esoStump.st;
    if(!R||!s) fails.push('eso-il-ss: brak drogi do kikuta'); else {
      const rs=[]; for(let q=0;q<=40;q++) rs.push(s.r(q/40)); rs.sort((a,b)=>a-b); const t=A.nearestT(s.curve,R.curve.getPointAt(1),800);
      ok(s.r(t)/rs[20]>=0.69,'eso-il-ss: kamera kończy w zwężeniu kikuta (szerokość '+(s.r(t)/rs[20]).toFixed(2)+' zwykłej)'); }
    const L=openEndo('lh').M, RL=L.routes.post.list[0], pl=L.byId.prox.st.curve.getPointAt(0.9);
    ok(RL.curve.getPointAt(1).distanceTo(pl)<0.05,'lh: koniec trasy przesunięty, choć to nie stożek ('+RL.curve.getPointAt(1).distanceTo(pl).toFixed(2)+')'); }

  // kopuły: atrybut detail (1 na rurze, ~0 przy biegunie), materiał z gładkim szczytem
  { const {M}=openEndo('eso-il-ss'); await frame(); const g=M.endoG.post;
    ok(g&&g.children.length&&g.children.every(m=>m.geometry.attributes.detail&&typeof m.material.onBeforeCompile==='function'),'eso-il-ss: geometrie endoskopu bez atrybutu detail / materiału gładkiej kopuły');
    let mn=1, mx=0; if(g) g.children.forEach(m=>{ const d=m.geometry.attributes.detail; if(!d) return; for(let q=0;q<d.count;q++){ mn=Math.min(mn,d.getX(q)); mx=Math.max(mx,d.getX(q)); } });
    ok(mn<0.05&&mx>0.99,'eso-il-ss: kopuła kikuta bez wygaszenia wzoru przy biegunie (detail '+mn.toFixed(2)+'–'+mx.toFixed(2)+')');
    const sh={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment>\n#include <normal_fragment_maps>'};
    if(g&&g.children[0]) g.children[0].material.onBeforeCompile.call(g.children[0].material,sh);
    ok(/vDetail = detail/.test(sh.vertexShader)&&/mix\(diffuse \* uMean/.test(sh.fragmentShader)&&/dHdxy_fwd\(\) \* vDetail/.test(sh.fragmentShader)&&sh.uniforms.uMean,'materiał gładkiej kopuły: podmiana fragmentów cieniowania nie zadziałała'); }

  // --- 4) unionCut: rura B wchodzi bokiem w rurę A (jak zespolenie koniec-do-boku); żadna ściana nie wchodzi w światło drugiej rury
  { const V=T.Vector3, mk=(a,b,r)=>{ const c=new T.LineCurve3(new V(...a),new V(...b)); return {curve:c,r:()=>r,len:c.getLength(),caps:[true,true]}; };
    const tA=mk([-5,0,0],[5,0,0],1.0), tB=mk([0.3,-0.2,0],[0.3,5,0],0.7), G=A.endoGeometries([tA,tB]);
    const pen=(geo,axisA,axisB,r)=>{ const P=geo.attributes.position, I=geo.index.array, used=new Set(I); let mx=-1, onEdge=0, n=0; const p=new V(), q=new V(), ln=new T.Line3(new V(...axisA),new V(...axisB));
      for(const k of used){ p.fromBufferAttribute(P,k); ln.closestPointToPoint(p,true,q); const d=r-p.distanceTo(q); if(d>mx) mx=d; } return mx; };
    const pA=pen(G[0],[0.3,-0.2,0],[0.3,5,0],0.7), pB=pen(G[1],[-5,0,0],[5,0,0],1.0);
    ok(pA<0.05,'unionCut: ściana rury A wchodzi w światło rury B na '+pA.toFixed(3)+' (zęby)');
    ok(pB<0.05,'unionCut: ściana rury B wchodzi w światło rury A na '+pB.toFixed(3)+' (zęby)');
    // otwór w A jest: brak trójkątów A w środku B blisko styku
    const P=G[0].attributes.position, I=G[0].index.array; let inHole=0; const p=new V();
    for(const k of new Set(I)){ p.fromBufferAttribute(P,k); if(Math.hypot(p.x-0.3,p.z)<0.5&&p.y>0) inHole++; } ok(inHole===0,'unionCut: ściana rury A zamyka wlot rury B ('+inHole+' wierzchołków)'); }

  console.log('trasy „dalej w dół”:',Object.keys(got).length,'błędy JS:',errs.length?errs.slice(0,3):'brak');
  console.log('errors',JSON.stringify(fails.concat(errs))); process.exit(0);
})().catch(e=>{ console.log('errors',JSON.stringify(fails.concat(errs,[String(e&&e.stack||e)]))); process.exit(1); });
