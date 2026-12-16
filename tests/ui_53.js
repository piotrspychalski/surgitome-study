// SURGITOME — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// Herniologia — pachwina (TOOL_EXT.groin): karta „Przepuklina pachwinowa” z osiami Przepuklina (skośna/prosta) × Technika (Lichtenstein, Shouldice, TAPP, TEP) — 8 wariantów.
// Kadr 0 — anatomia przepukliny skośnej i prostej (model groinA: od przodu, potem od środka), okno „Typ przepukliny?” na końcu; kadr 1 — „Dostęp” (GAM),
// po wyborze dostępu okno „Technika?”; przebieg okien Typ → Dostęp → Technika kończy się w wybranym wariancie. Wszystkie kadry bez błędów i z etykietami;
// pierścień głęboki bocznie od naczyń nabrzusznych dolnych; widok przedni na tułowiu GAM (tułów podpięty do sceny, rozcięgno półprzezroczyste);
// Lichtenstein/Shouldice — rana otwarta w kadrach zabiegu; worek (skośny albo prosty) odprowadzony przed siatką; Shouldice bez siatki, powięź poprzeczna
// nacięta i zszyta czterema warstwami; TAPP/TEP — wrota widoczne na początku (prosta: dół przyśrodkowy), po odprowadzeniu worka znikają; EN — bez polskich znaków.
const {JSDOM}=require('jsdom'); const fs=require('fs'), path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../dist/surgitome.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const T=Object.assign({},require('three'));
T.WebGLRenderer=function(){return {clearDepth(){},setPixelRatio(){},setSize(){},capabilities:{getMaxAnisotropy:()=>8},setScissorTest(){},setViewport(){},setClearColor(){},clear(){},render(){},setScissor(){},getPixelRatio:()=>1}};
const orbit=fs.readFileSync(path.join(path.dirname(require.resolve('three')),'../examples/js/controls/OrbitControls.js'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]); const errs=[], fails=[], sleep=ms=>new Promise(r=>setTimeout(r,ms));
function ok(c,m){ if(!c) fails.push(m); }
function boot(lang){ const dom=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://x.test/'}); Object.defineProperty(dom.window.navigator,'languages',{value:['pl-PL']}); Object.defineProperty(dom.window.navigator,'language',{value:'pl-PL'}); const w=dom.window;
  w.localStorage.setItem('surgitome-intro','1'); w.localStorage.setItem('surgitome-tour','1'); if(lang) w.localStorage.setItem('surgitome-lang',lang);
  w.matchMedia=()=>({matches:false,addEventListener(){}});
  w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({},{get(_,k){ if(k==='createImageData') return (a,b)=>({data:new Uint8ClampedArray(a*b*4)}); if(k==='measureText') return ()=>({width:10}); return ()=>null; }, set(){return true}})};
  w.THREE=T; w.eval(orbit); w.addEventListener('error',e=>errs.push(e.message||String(e.error))); w.eval(sc[0]); w.eval(sc[1]); return w; }
const IDS=['lich','shou','tapp','tep','lich-pr','shou-pr','tapp-pr','tep-pr'];   // warianty karty „Przepuklina pachwinowa” (id karty lich)
const eoAlpha=o=>{ const C=o.g.attributes.color; if(!C||C.itemSize!==4) return 1; let x=0; for(let i=3;i<C.array.length;i+=4) x=Math.max(x,C.array[i]); return x; };   // rozcięgno: przezroczystość w wierzchołkach
const loc=(A,id)=>{ const an=A.PROCS.findIndex(p=>p.variants.some(v=>v.id===id)); return [an, an<0?0:A.PROCS[an].variants.findIndex(v=>v.id===id)]; };   // karta i wariant (karty z osiami: lich — typ × technika, tar — Ramirez/TAR × siatka)
(async()=>{
  let w=boot(); await sleep(300); const A=w.ANAT, S=w.__sgTest.state(), G=A.GROIN;
  // pierścień głęboki bocznie od naczyń nabrzusznych dolnych (na wysokości pierścienia s naczyń mniejsze); wrota przepukliny prostej przyśrodkowo od nich
  const iev=G.IEV.find(p=>p[1]>=G.RING[1]-0.1); ok(iev && iev[0]<G.RING[0],'pierścień głęboki nie leży bocznie od naczyń nabrzusznych dolnych');
  const iev2=G.IEV.find(p=>p[1]>=G.DIR[1]-0.1); ok(iev2 && iev2[0]>G.DIR[0],'wrota przepukliny prostej nie leżą przyśrodkowo od naczyń nabrzusznych dolnych');
  const P0=A.PROCS.find(p=>p.id==='lich'); ok(P0&&P0.axes&&P0.axes.map(a=>a.id).join()==='typ,tech'&&P0.variants.length===8,'karta pachwiny: osie typ × tech, 8 wariantów');
  for(const id of IDS){ const [an,vi]=loc(A,id); ok(an>=0&&vi>=0,'brak zabiegu '+id); if(an<0) continue; ok(A.PROCS[an].cat==='hernia'&&A.PROCS[an].id==='lich',id+': kategoria / karta');
    const v=A.PROCS[an].variants[vi], PR=/-pr$/.test(id), tech=id.replace('-pr',''), OPEN=tech==='lich'||tech==='shou';
    ok(v.ax&&v.ax.typ===(PR?'pros':'skos')&&v.ax.tech===tech,id+': osie wariantu'); ok(v.next&&v.next.at==='anat'&&v.next.end&&v.techQ,id+': brak okien „Typ przepukliny?” / „Technika?”');
    w.__sgTest.open(an,vi,0); const F=w.__sgTest.frames(), M=w.__sgTest.model(); ok(M.groin&&M.groinA,'brak modelu pachwiny lub anatomii: '+id);
    ok(F[0].k==='anat'&&F[1].k==='access','kadry 0–1 to nie anatomia i dostęp: '+id);
    // kadr 0 — anatomia: od przodu (warstwy przednie, kopuła przepukliny prostej) i od środka (doły pachwinowe), scena zabiegu ukryta
    S.playing=false; w.__sgTest.at(-1.9); { const T=M.groinA.test; ok(M.groinA.grp.visible&&!M.groin.grp.visible,id+': anatomia — złe sceny'); ok(T.state(-1.9).front===1&&T.state(-1.2).front===0,id+': anatomia — brak obrotu do widoku od środka');
      ok(T.ant.dsacM&&T.ant.dsacM.mesh.visible,id+': anatomia — brak przepukliny prostej'); ok(M.groinA.labels.some(L=>L.alpha>0&&L.anchor),id+': anatomia — brak etykiet od przodu');
      w.__sgTest.at(-1.2); ok(M.groinA.labels.some(L=>L.alpha>0&&L.anchor),id+': anatomia — brak etykiet od środka'); }
    // ten sam model w zabiegu: widok przedni — tułów GAM podpięty do sceny, rozcięgno półprzezroczyste; TAPP/TEP — tułów od środka (uniesiony odmą) poza polem pachwiny
    { const TT=M.groin.test; if(OPEN) ok(TT.ant.torso&&TT.ant.torso.grp.children.length>8&&TT.ant.torso.grp.parent&&TT.ant.eoU.mesh.material.transparent&&eoAlpha(TT.ant.eoU)<1,id+': tułów (GAM) niepodpięty lub rozcięgno nieprzezroczyste');
      else ok(TT.lap.torso&&TT.lap.torso.grp.children.length>8&&TT.lap.torso.grp.parent===M.groin.grp,id+': brak tułowia od środka w widoku laparoskopowym'); }
    ok(!!w.__sgTest.model().access,id+': brak slajdu „Dostęp”'); w.__sgTest.open(an,vi,1); S.playing=false; w.__sgTest.at(-0.5); ok(!M.groin.grp.visible&&!M.groinA.grp.visible&&!w.__sgTest.model().light,id+': Dostęp — scena pachwiny lub światło laparoskopowe');
    for(let fi=0;fi<F.length;fi++){ if(F[fi].k==='access'||F[fi].k==='anat') continue; w.__sgTest.open(an,vi,fi); S.playing=false; w.__sgTest.at(F[fi].m1); await sleep(4);
      ok(M.groin.labels.some(L=>L.alpha>0&&L.anchor),id+' kadr '+fi+': brak etykiet'); }
    const st=M.groin.test.state, iM=F.findIndex(f=>f.k==='mesh'), sacOf=x=>PR?x.dsac:x.sac, mE=F[F.length-1].m1;
    ok(sacOf(st(0))===1 && sacOf(st(PR&&tech==='shou'?3.95:F[iM<0?5:iM].m0))<0.01,id+': worek nie odprowadzony przed naprawą');
    if(tech==='shou'){ ok(iM<0&&[0,2,4,6,mE].every(m=>st(m).meshIn===0&&st(m).mesh===0),'Shouldice: siatka w naprawie tkankowej');
      const iT=F.findIndex(f=>f.k==='tf'); ok(iT>0&&st(F[iT].m1-0.3).tfOpen>0.5&&st(F[iT].m0).tfInc===0,'Shouldice: powięź poprzeczna nie nacięta w kadrze „Powięź”');
      ok(['r1','r2','r3','r4'].every(r=>st(6)[r]>0.99)&&st(4).r1===0,'Shouldice: cztery warstwy szwu nie w kadrach szycia');
      ok(st(2).open>0.99&&st(6).open>0.99&&st(mE).open<0.01,'Shouldice: rana nie otwarta w kadrach zabiegu lub nie zamknięta'); }
    else { ok(st(F[iM].m0-0.01).meshIn===0 && st(F[iM].m0-0.01).mesh===0,id+': siatka przed kadrem „Siatka”'); ok(Math.max(st(F[iM].m1).meshIn,st(F[iM].m1).mesh)>0.99,id+': brak siatki po kadrze „Siatka”'); }
    if(tech==='lich'){ ok(st(2).open>0.99 && st(4).open>0.99 && st(5).open<0.01,id+': rana nie otwarta w kadrach 3–5 lub nie zamknięta'); if(PR) ok(st(3).dSut>0.99,id+': powięź nad przepukliną prostą niezebrana'); }
    if(OPEN) ok(M.groin.grp.rotation.x===0,id+': model obrócony');
    else { ok(Math.abs(M.groin.grp.rotation.x+Math.PI/2)<1e-6,id+': widok od tyłu bez obrotu modelu'); const L=M.groin.test.lap, H=()=>PR?L.dhole:L.hole;
      w.__sgTest.open(an,vi,2); S.playing=false; w.__sgTest.at(0); ok(H().visible&&!(PR?L.hole:L.dhole).visible,id+': wrota przepukliny niewidoczne na początku albo widoczne niewłaściwe');
      w.__sgTest.open(an,vi,iM); S.playing=false; w.__sgTest.at(F[iM].m1); ok(!H().visible,id+': wrota widoczne po odprowadzeniu worka');
      const iS=F.findIndex(f=>f.k==='flap'||f.k==='lat'); w.__sgTest.open(an,vi,iS); S.playing=false; w.__sgTest.at(F[iS].m1); ok(L.doom.mesh.visible,id+': brak trójkątów zagłady i bólu w kadrze przestrzeni');
      if(tech==='tapp'){ ok(st(F[iM].m0).tacks===0 && st(F[iM].m1).tacks>0.99,id+': pinezki poza mocowaniem'); ok(st(5).pSut>0.99 && st(4).pSut===0,id+': szew otrzewnej nie na końcu'); }
      else { ok(st(5).des>0.99,id+': brak desuflacji'); ok(PR?st(F[iM].m1).tacks>0.99:st(F[iM].m1).tacks===0,id+': mocowanie siatki w TEP (tylko M3 przy prostej)'); } }
  }
  // przebieg okien: koniec anatomii → „Typ przepukliny?” (prosta) → „Dostęp?” (laparoskopowy) → „Technika?” (TEP) → wariant tep-pr, kadr dostępu
  { const [an]=loc(A,'lich'), d=w.document; w.__sgTest.open(an,0,0); S.playing=false; w.__sgTest.at(-1.1); await sleep(5);
    d.getElementById('nxtOpen').click(); ok(!d.getElementById('nxt').hidden&&d.getElementById('nxtOpts').children.length===2,'brak okna „Typ przepukliny?”');
    d.getElementById('nxtOpts').children[1].click(); await sleep(900); const V=()=>A.PROCS[an].variants[S.vi||0].id, Fk=()=>w.__sgTest.frames()[S.frame].k;
    ok(V()==='lich-pr'&&Fk()==='access','po wyborze typu: '+V()+' / '+Fk()); const lapB=d.querySelector('#acc .accopt[data-acc="lap"]'); ok(lapB&&!d.getElementById('acc').hidden,'brak okna „Dostęp?” po wyborze typu');
    if(lapB){ lapB.click(); await sleep(50); ok(!d.getElementById('nxt').hidden&&d.getElementById('nxtTitle').textContent==='Technika?'&&d.getElementById('nxtOpts').children.length===2,'brak okna „Technika?” po wyborze dostępu');
      d.getElementById('nxtOpts').children[1].click(); await sleep(900); ok(V()==='tep-pr'&&Fk()==='access','po wyborze techniki: '+V()+' / '+Fk()); } }
  // EN
  w=boot('en'); await sleep(300); const A2=w.ANAT, S2=w.__sgTest.state(), PL=/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/, bad=[];
  for(const id of IDS){ const [an,vi]=loc(A2,id); w.__sgTest.open(an,vi,0); const F=w.__sgTest.frames();
    for(let fi=0;fi<F.length;fi++){ w.__sgTest.open(an,vi,fi); S2.playing=false; w.__sgTest.at(F[fi].m1); await sleep(3);   // także slajd „Dostęp”
      ['capTitle','capText'].forEach(k=>{ const t=w.document.getElementById(k).textContent; if(PL.test(t)) bad.push(id+' '+fi+':'+t.slice(0,50)); });
      [...w.document.querySelectorAll('#labels .lbl b, #labels .lbl small')].forEach(e=>{ if(PL.test(e.textContent)) bad.push(id+' '+fi+':'+e.textContent); }); } }
  { const [an]=loc(A2,'lich'), d=w.document; w.__sgTest.open(an,0,0); S2.playing=false; w.__sgTest.at(-1.1); d.getElementById('nxtOpen').click();   // okno „Typ przepukliny?” i przyciski osi
    [d.getElementById('nxtTitle'), d.getElementById('nxtText'), d.getElementById('nxtOpts'), d.getElementById('nxtOpen'), d.getElementById('variants')].forEach(e=>{ if(e&&PL.test(e.textContent)) bad.push('okno/osie: '+e.textContent.slice(0,60)); }); }
  ok(!bad.length,'EN: polskie teksty: '+bad.slice(0,4).join(' | '));
  console.log('pachwina:',IDS.join(','));
  console.log('errors',JSON.stringify(errs.concat(fails))); process.exit(0);
})();
