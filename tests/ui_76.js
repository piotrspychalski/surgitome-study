// SURGITOME — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// Wspólny mechanizm zespolenia koniec-do-boku staplerem okrężnym (an.e2sEea, 08-narzedzia-os-czasu-lista.js; uwaga z formularza 15.12.2026,
// decyzja autora 16.12.2026: zakres „Przełyk”, stapler okrężny we wszystkich zespoleniach koniec-do-boku, otwór po staplerze zamknięty staplerem liniowym).
// 1) Ivor Lewis, McKeown, przezrozworowa, Akiyama: stapler okrężny, potem liniowy na otworze; odsłaniają zespolenie i linię zamknięcia otworu; m kończy się na 5.
// 2) Głowica (zmniejszona do średnicy przełyku i rury) przy zespoleniu, trzon w świetle rury żołądkowej i wychodzi przez jej ścianę w stronę dostępu (Ivor Lewis — prawa strona chorego).
// 3) Rura i kikut półprzezroczyste w czasie zespolenia, kadr zbliżony (focusVar), opis zespolenia z wersją EN, znacznik zamknięcia otworu tylko raz.
// 4) Bez zmian: warianty bok-do-boku (-ss: stapler liniowy + szew), interpozycja okrężnicy bez staplera okrężnego.
const {JSDOM}=require('jsdom'); const fs=require('fs'), path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../dist/surgitome.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const T=Object.assign({},require('three'));
T.WebGLRenderer=function(){return {clearDepth(){},setPixelRatio(){},setSize(){},capabilities:{getMaxAnisotropy:()=>8},setScissorTest(){},setViewport(){},setClearColor(){},clear(){},render(){},setScissor(){},getPixelRatio:()=>1}};
const orbit=fs.readFileSync(path.join(path.dirname(require.resolve('three')),'../examples/js/controls/OrbitControls.js'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]); const errs=[], fails=[], sleep=ms=>new Promise(r=>setTimeout(r,ms));
function ok(c,m){ if(!c) fails.push(m); }
const dl=html.split('\n').find(l=>l.trim().startsWith('var DICT = ')), DICT=JSON.parse(dl.slice(dl.indexOf('{'), dl.lastIndexOf('}')+1));
const dom=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://x.test/'}); Object.defineProperty(dom.window.navigator,'languages',{value:['pl-PL']}); Object.defineProperty(dom.window.navigator,'language',{value:'pl-PL'}); const w=dom.window;
w.localStorage.setItem('surgitome-intro','1'); w.localStorage.setItem('surgitome-tour','1');
w.matchMedia=q=>({matches:false,addEventListener(){}});
w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({},{get(_,k){ if(k==='createImageData') return (a,b)=>({data:new Uint8ClampedArray(a*b*4)}); if(k==='measureText') return ()=>({width:10}); return ()=>null; }, set(){return true}})};
w.THREE=T; w.eval(orbit); w.addEventListener('error',e=>errs.push(e.message||String(e.error))); w.eval(sc[0]); w.eval(sc[1]);

const V=a=>new T.Vector3(a[0],a[1],a[2]);
function distTo(pts,p){ const c=new T.CatmullRomCurve3(pts.map(V)); let m=1e9; for(let i=0;i<=400;i++) m=Math.min(m,c.getPointAt(i/400).distanceTo(p)); return m; }
function opAt(op,m){ if(!op||!op.length) return 1; let v=op[0][1]; for(const k of op){ if(k[0]<=m) v=k[1]; } return v; }

(async()=>{
  await sleep(300); const A=w.ANAT, P=A.PROCS.find(p=>p.id==='esoph'); ok(!!P,'brak karty esofagektomii');
  const vari=id=>P.variants.find(v=>v.id===id);
  // 1–3) zespolenia koniec-do-boku
  for(const id of ['eso-il','eso-mck','eso-the','eso-aki']){
    const v=vari(id); if(!v){ fails.push(id+': brak wariantu'); continue; }
    const t=v.anastTools||[], E=t[0], G=t[1];
    ok(t.map(x=>x.type).join(',')==='eea,gia',id+': narzędzia zespolenia '+t.map(x=>x.type).join(',')+' (oczekiwane eea,gia)');
    if(!E||!G||E.type!=='eea'||G.type!=='gia') continue;
    ok(v.mEnd===5,id+': oś czasu kończy się na '+v.mEnd+' (oczekiwane 5)');
    ok(E.w[0]>=4&&E.w[1]<=G.w[0]+1e-9&&G.w[1]<=4.8+1e-9,id+': okna narzędzi poza 4–4,8: '+E.w+' / '+G.w);
    const mE=v.marks[E.reveal[0]], mG=v.marks[G.reveal[0]];
    ok(mE&&mE.kind==='ring'&&mE.name==='Zespolenie przełykowo-żołądkowe',id+': stapler okrężny nie odsłania zespolenia');
    ok(mG&&mG.kind==='line'&&mG.name==='Zamknięcie otworu po staplerze',id+': stapler liniowy nie odsłania zamknięcia otworu');
    if(mE) ok(opAt(mE.opacity,E.fireT-0.01)===0&&opAt(mE.opacity,E.fireT+0.01)===1,id+': zespolenie nie pojawia się przy odpaleniu staplera okrężnego');
    if(mG) ok(opAt(mG.opacity,G.fireT-0.01)===0&&opAt(mG.opacity,G.fireT+0.01)===1,id+': zamknięcie otworu nie pojawia się przy odpaleniu staplera liniowego');
    ok(v.marks.filter(m=>m.name==='Zamknięcie otworu po staplerze').length===1,id+': znacznik zamknięcia otworu nie jest pojedynczy');
    // 2) geometria: czoło głowicy przy zespoleniu, oś w głąb kikuta; trzon w świetle rury żołądkowej, wyjście przez ścianę
    const stom=v.objects.find(o=>o.id==='stom'), eso=v.objects.find(o=>o.id==='esoStump'), sp=stom.post.path, r=0.65;
    ok(V(E.face).distanceTo(V(mE.pos))<0.8,id+': czoło głowicy daleko od zespolenia ('+V(E.face).distanceTo(V(mE.pos)).toFixed(2)+')');
    ok(E.sc>0&&0.9*E.sc<eso.pre.r(1)&&0.9*E.sc<stom.post.r(0.3),id+': głowica staplera szersza niż przełyk lub rura żołądkowa (skala '+E.sc+')');
    const ep=(eso.post&&eso.post.path)||eso.pre.path, eEnd=V(ep[ep.length-1]), eIn=V(ep[ep.length-2]);
    ok(V(E.dir).dot(eIn.clone().sub(eEnd).normalize())>0.95,id+': oś staplera nie biegnie w głąb kikuta przełyku');
    E.path.slice(0,3).forEach((p,i)=>ok(distTo(sp,V(p))<r,id+': trzon poza światłem rury żołądkowej (punkt '+i+', '+distTo(sp,V(p)).toFixed(2)+')'));
    const out=V(E.path[E.path.length-1]); ok(distTo(sp,out)>3,id+': trzon nie wychodzi z rury żołądkowej');
    ok(distTo(sp,V(G.at))<1.4&&distTo(sp,V(G.at))>0.5,id+': stapler liniowy nie leży na ścianie rury ('+distTo(sp,V(G.at)).toFixed(2)+')');
    if(id==='eso-il') ok(out.x<E.path[2][0]-2,'eso-il: stapler nie wychodzi w stronę prawej torakoskopii');
    else ok(out.x>E.path[2][0]+0.5,id+': stapler nie wychodzi w stronę lewego cięcia na szyi');
    // 3) przezierność, kadr, opis
    const mid=(E.w[0]+E.w[1])/2; ok(opAt(stom.opacity,mid)<0.5&&opAt(eso.opacity,mid)<0.5,id+': rura lub kikut nieprzezierne w czasie zespolenia');
    ok(opAt(stom.opacity,E.w[1]+0.01)===1&&opAt(stom.opacity,3.5)===1,id+': rura nie wraca do pełnej widoczności');
    ok(v.focusVar&&v.focusVar.t&&V(v.focusVar.t).distanceTo(V(mE.pos))<3,id+': brak kadru zbliżonego na zespolenie');
    ok(!!v.anastText&&!!DICT[v.anastText],id+': brak opisu zespolenia lub jego wersji EN');
  }
  // 4) bez zmian
  for(const id of ['eso-il-ss','eso-mck-ss']){ const v=vari(id); ok(v&&(v.anastTools||[]).map(x=>x.type).join(',')==='gia,vloc',id+': bok-do-boku zmienione: '+(v&&(v.anastTools||[]).map(x=>x.type))); }
  { const v=vari('eso-col'); ok(v&&!(v.anastTools||[]).some(x=>x.type==='eea'),'eso-col: stapler okrężny w interpozycji okrężnicy'); }
  // ogólnie: każdy wariant z e2sEea dostaje parę narzędzi
  A.PROCS.forEach(p=>p.variants.forEach(v=>{ if(v.e2sEea) ok((v.anastTools||[]).some(x=>x.type==='eea'&&x.see),p.id+'/'+v.id+': e2sEea bez staplera okrężnego'); }));
  console.log('fails',JSON.stringify(fails,null,1)); console.log('errors',JSON.stringify(errs));
  process.exit(0);
})();
