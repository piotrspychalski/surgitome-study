// SURGITOME — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// Pierś (2026-11-25): leczenie oszczędzające (WLE, round block, Wise), mastektomia (prosta, SSM, NSM, zmodyfikowana radykalna), natychmiastowa
// rekonstrukcja (implant przed- i podmięśniowy, ekspander, płat LD, DIEP), E-NSM, biopsja węzła wartowniczego, TAD, limfadenektomia pachowa.
// Układ autora 7.12.2026: 4 karty — leczenie oszczędzające, mastektomia z osią „Rodzaj” (z E-NSM), rekonstrukcja, operacje w pasze z osią „Zakres”
// (id wariantów bez zmian, piśmiennictwo wariantu). Kategoria „Pierś” po „Endokrynologii”, podgrupy Pierś / Rekonstrukcja / Pacha; każdy wariant: pierwszy kadr „Dostęp”, ostatni „Po operacji”,
// wszystkie kadry bez błędów i z etykietami; anatomia (żyła pachowa nad węzłami I, nerw piersiowy długi na ścianie, pęczek piersiowo-grzbietowy
// bocznie od niego, poziomy węzłów względem mięśnia piersiowego mniejszego, naczynia piersiowe wewnętrzne przymostkowo w III przestrzeni);
// okno „Operacja węzłowa?” na kadrze „Po operacji” resekcji (bez MRM) i przejście na kartę „Operacje w pasze”;
// kluczowe etapy (klipsy w lożu, margines zabrodawkowy, reguła 10%, klips w RTG preparatu, ≥ 10 węzłów w bloku, zespolenia DIEP); EN bez polskich znaków.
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
  w.THREE=T; w.eval(orbit); w.addEventListener('error',e=>errs.push(e.message||String(e.error))); w.eval(sc[0]); w.eval(sc[1]);
  { const ov=w.document.getElementById('stOv'); if (ov) ov.hidden=true; } // SURGITOME-STUDY: bez ekranu kodu ankiety (zasłania atlas i przejmuje klawisze)
  return w; }
async function search(w, txt){ const q=w.document.getElementById('q'); q.value=txt; q.dispatchEvent(new w.Event('input')); const first=w.document.querySelector('#qres .qitem b'); const lbl=first?first.textContent:''; q.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter'})); await sleep(450); return lbl; }
const lblOn=w=>[...w.document.querySelectorAll('#labels .lbl')].filter(e=>e.style.display!=='none'&&e.style.opacity!=='0');
const NEW={ bcs:3, mast:5, ibr:5, axilla:3 };
async function at(w,an,vi,fi,m){ const S=w.__sgTest.state(); w.__sgTest.open(an,vi,fi); S.playing=false; w.__sgTest.at(m); await sleep(20); }
(async()=>{
  let w=boot(); await sleep(300); const A=w.ANAT, D=w.document;
  // kategoria i podgrupy
  const ci=A.CATS.findIndex(c=>c.id==='breast'), ei=A.CATS.findIndex(c=>c.id==='endo'), ti=A.CATS.findIndex(c=>c.id==='tx');
  ok(ci>=0 && A.CATS[ci].name==='Pierś','brak kategorii Pierś'); ok(ci===ei+1,'Pierś nie bezpośrednio po Endokrynologii'); ok(ti<0||ci<ti,'Pierś po Transplantologii');
  ok(A.SUBS.breast && A.SUBS.breast.map(g=>g.name+':'+g.ids.join()).join('|')==='Pierś:bcs,mast|Rekonstrukcja:ibr|Pacha:axilla','podgrupy piersi: '+JSON.stringify(A.SUBS.breast));
  [...D.querySelectorAll('#cats .cat')].find(b=>/Pierś/.test(b.textContent)).click(); await sleep(400);
  const subs=[...D.querySelectorAll('#subs .sub')].map(b=>b.textContent).join(','); ok(subs==='Pierś,Rekonstrukcja,Pacha','pasek podgrup: '+subs);
  for(const id in NEW){ const an=A.PROCS.findIndex(p=>p.id===id); ok(an>=0,'brak zabiegu: '+id); if(an<0) continue;
    const P=A.PROCS[an]; ok(P.cat==='breast',id+': kategoria '+P.cat); ok(P.variants.length===NEW[id],id+': liczba wariantów '+P.variants.length);
    for(let vi=0;vi<P.variants.length;vi++){ const v=P.variants[vi]; w.__sgTest.open(an,vi,0); const F=w.__sgTest.frames();
      ok(F[0].k==='acc' && F[0].short==='Dostęp',v.id+': pierwszy kadr to nie „Dostęp”'); ok(F[F.length-1].k==='post',v.id+': ostatni kadr to nie stan po operacji');
      for(let fi=0;fi<F.length;fi++){ const m=F[fi].m1==null?F[fi].m0:F[fi].m1; await at(w,an,vi,fi,(F[fi].m0+m)/2); await at(w,an,vi,fi,m);
        const n=lblOn(w).length; ok(n>0,v.id+' kadr '+fi+' ('+F[fi].k+'): brak etykiet'); if(process.env.V) console.log(v.id,fi,F[fi].k,lblOn(w).map(e=>e.querySelector('b').textContent).join(' | ')); }
    }
  }
  // anatomia
  const B=A.BREAST, N=B.NODES;
  const axvY=s=>{ const P=B.PATH.axv; let best=1e9,y=0; P.forEach(p=>{ const q=B.toSYH(p); if(Math.abs(q[0]-s)<best){best=Math.abs(q[0]-s); y=q[1];} }); return y; };
  N.forEach((n,i)=>{ if(n[4]==='I') ok(n[1]<axvY(n[0]),'węzeł '+i+' (poziom I) powyżej żyły pachowej'); });
  const ltnS=B.toSYH(B.PATH.ltn[2]), tdS=B.toSYH(B.PATH.tdN[2]); ok(ltnS[2]<0.9,'nerw piersiowy długi nie leży na ścianie klatki'); ok(tdS[0]<ltnS[0] && tdS[2]>ltnS[2],'pęczek piersiowo-grzbietowy nie leży bocznie od nerwu piersiowego długiego');
  // poziomy węzłów: I bocznie od brzegu bocznego mięśnia piersiowego mniejszego, III przyśrodkowo od brzegu przyśrodkowego
  const pc=B.toSYH(B.PATH.coracoid), o3=B.PMIN.o[0], o5=B.PMIN.o[2];
  const sideOf=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
  N.forEach((n,i)=>{ if(n[4]==='I') ok(sideOf(o5,pc,n)*sideOf(o5,pc,[-25,5])>0,'węzeł '+i+' poziomu I nie bocznie od mięśnia piersiowego mniejszego'); if(n[4]==='III') ok(sideOf(o3,pc,n)*sideOf(o3,pc,[-2,12])>0,'węzeł '+i+' poziomu III nie przyśrodkowo'); });
  const imaS=B.toSYH(B.PATH.ima[2]); ok(imaS[0]<-2.5 && imaS[0]>-4.5 && imaS[2]<-0.8,'naczynia piersiowe wewnętrzne nie przymostkowo pod żebrami');
  ok(B.ribY(3,-3.4)>imaS[1] && B.ribY(4,-3.4)<imaS[1],'III przestrzeń międzyżebrowa: tętnica piersiowa wewnętrzna nie między żebrami III i IV');
  ok(B.glandH(B.BR.c[0],B.BR.c[1])>B.glandH(-14,4) && B.ribY(4,B.BR.c[0])>B.BR.c[1] && B.ribY(5,B.BR.c[0])<B.BR.c[1],'brodawka nie w IV przestrzeni międzyżebrowej');
  // etykiety kluczowe
  async function frameBy(id,vi,k,q){ const an=A.PROCS.findIndex(p=>p.id===id); if(typeof vi==='string') vi=A.PROCS[an].variants.findIndex(v=>v.id===vi); w.__sgTest.open(an,vi,0); const F=w.__sgTest.frames(), fi=F.findIndex(f=>f.k===k); const m=F[fi].m0+((F[fi].m1==null?F[fi].m0:F[fi].m1)-F[fi].m0)*(q==null?1:q); await at(w,an,vi,fi,m); return lblOn(w).map(e=>{ const b=e.querySelector('b'), sm=e.querySelector('small'); return (b?b.textContent:'')+(sm?' / '+sm.textContent:''); }).join(' | '); }
  let t=await frameBy('bcs',0,'clip',0.8); ok(/Klipsy tytanowe/.test(t),'WLE: brak klipsów w lożu');
  t=await frameBy('bcs',0,'clip',0.5); ok(/1 nić/.test(t)&&/2 nici/.test(t)&&/3 nici/.test(t),'WLE: brak nici 1 / 2 / 3');
  // mammografia preparatu (uwaga autora 2026-12-11): osobny kadr po „Orientacji i klipsach” w każdym wariancie leczenia oszczędzającego
  for(let vi=0;vi<3;vi++){ const an=A.PROCS.findIndex(p=>p.id==='bcs'); w.__sgTest.open(an,vi,0); const ks=w.__sgTest.frames().map(f=>f.k).join(); ok(ks==='acc,loc,exc,clip,mmg,close,post','BCS '+vi+': kadry '+ks);
    t=await frameBy('bcs',vi,'mmg',0.3); ok(/Mammograf śródoperacyjny/.test(t)&&/Preparat/.test(t),'BCS '+vi+': brak mammografu / preparatu: '+t);
    t=await frameBy('bcs',vi,'mmg',1); ok(/Znacznik w guzie/.test(t)&&/Guz/.test(t)&&(vi>0||/Drut z haczykiem/.test(t)),'BCS '+vi+': brak obrazu RTG preparatu: '+t); }
  // węzeł wartowniczy i TAD: znaczniki podane w skórę nad guzem, nie wokół otoczki
  t=await frameBy('axilla','slnb','acc',0.15); ok(/Wstrzyknięcie nad guzem/.test(t),'SLNB: brak podania nad guzem');
  { const an=A.PROCS.findIndex(p=>p.id==='axilla'); w.__sgTest.open(an,0,0); const c=JSON.stringify(w.__sgTest.frames()[0]); ok(/nad guzem/.test(c)&&!/podotoczkowo/.test(c),'SLNB: opis podania nie nad guzem'); }
  t=await frameBy('bcs',1,'close',0.8); ok(/Szew okrężny/.test(t),'round block: brak szwu okrężnego');
  t=await frameBy('bcs',2,'acc',0.7); ok(/Szypuła górno-przyśrodkowa/.test(t),'Wise: brak szypuły');
  t=await frameBy('mast',2,'nac',0.8); ok(/Margines zabrodawkowy/.test(t),'NSM: brak marginesu zabrodawkowego');
  t=await frameBy('mast','mast-mrm','alnd',0.3); ok(/Żyła pachowa/.test(t),'MRM: brak żyły pachowej w kadrze pachy');
  t=await frameBy('ibr',1,'adm',1); ok(/temblak/.test(t),'dual-plane: brak macierzy');
  t=await frameBy('ibr',2,'fill',0.6); ok(/Wypełnianie/.test(t),'ekspander: brak wypełniania');
  t=await frameBy('ibr',3,'tun',0.5); ok(/Szypuła piersiowo-grzbietowa/.test(t),'LD: brak szypuły');
  t=await frameBy('ibr',4,'anast',0.9); ok(/Zespolenie tętnicze/.test(t)&&/Zespolenie żylne/.test(t),'DIEP: brak zespoleń');
  t=await frameBy('ibr',4,'rec',0.8); ok(/piersiowa wewnętrzna/.test(t),'DIEP: brak naczyń piersiowych wewnętrznych');
  t=await frameBy('mast','ensm','sc',0.5); ok(/Port jednodostępowy/.test(t),'E-NSM: brak portu');
  t=await frameBy('axilla','slnb','count',0.5); ok(/Drugi węzeł/.test(t)&&/Najgorętszy węzeł/.test(t),'SLNB: brak reguły 10%');
  t=await frameBy('axilla','tad','xray',1); ok(/RTG preparatu/.test(t),'TAD: brak RTG preparatu');
  t=await frameBy('axilla','tad','exc',1); ok(/3 węzły/.test(t),'TAD: brak ≥ 3 węzłów');
  t=await frameBy('axilla','alnd','anat'); ok(/Węzły poziomu I\b/.test(t)&&/Węzły poziomu II\b/.test(t)&&/Węzły poziomu III/.test(t)&&/Nerw piersiowy długi/.test(t),'ALND: granice / poziomy');
  t=await frameBy('axilla','alnd','post'); ok(/Nerw piersiowy długi/.test(t)&&/Pęczek piersiowo-grzbietowy/.test(t),'ALND: po operacji brak nerwów');
  ok(N.filter(n=>n[4]!=='III').length>=10,'blok I–II: mniej niż 10 węzłów');
  // karty z osiami: mastektomia — oś „Rodzaj” (z E-NSM), operacje w pasze — oś „Zakres”; id wariantów bez zmian; piśmiennictwo bieżącego wariantu
  const PM=A.PROCS.find(p=>p.id==='mast'), PX=A.PROCS.find(p=>p.id==='axilla'), S=w.__sgTest.state();
  ok(PM.axes&&PM.axes.length===1&&PM.axes[0].name==='Rodzaj'&&PM.axes[0].vals.map(v=>v.name).join()==='Prosta,SSM,NSM,E-NSM,Zmodyfikowana radykalna','mastektomia: oś „Rodzaj” '+JSON.stringify(PM.axes));
  ok(PM.variants.map(v=>v.id).join()==='mast-simple,mast-ssm,mast-nsm,ensm,mast-mrm','mastektomia: id wariantów '+PM.variants.map(v=>v.id));
  ok(PX.axes&&PX.axes.length===1&&PX.axes[0].name==='Zakres'&&PX.axes[0].vals.map(v=>v.name).join()==='Węzeł wartowniczy,TAD,Limfadenektomia','pacha: oś „Zakres” '+JSON.stringify(PX.axes));
  ok(PX.variants.map(v=>v.id).join()==='slnb,tad,alnd','pacha: id wariantów '+PX.variants.map(v=>v.id));
  ok(!A.PROCS.some(p=>/^(ensm|slnb|tad|alnd)$/.test(p.id)),'dawne osobne karty E-NSM / SLNB / TAD / ALND nadal na liście');
  const vb=(ax,val)=>D.querySelector('#variants .vbtn[data-ax="'+ax+'"][data-val="'+val+'"]'), vid=()=>A.PROCS[S.an].variants[S.vi||0].id, refs=()=>D.getElementById('pRefsList').textContent;
  await search(w,'Mastektomia'); ok(A.PROCS[S.an]===PM,'wyszukanie mastektomii: '+A.PROCS[S.an].id);
  ok(D.querySelectorAll('#variants .vaxis').length===1&&D.querySelectorAll('#variants .vbtn').length===5,'mastektomia: wiersz osi z 5 przyciskami');
  ok(!!vb('rodzaj','ensm'),'brak przycisku E-NSM'); if(vb('rodzaj','ensm')){ vb('rodzaj','ensm').click(); await sleep(450); ok(vid()==='ensm'&&/Sakamoto/.test(refs())&&!/Halsted/.test(refs()),'E-NSM: wariant '+vid()+' / piśmiennictwo E-NSM');
    vb('rodzaj','ssm').click(); await sleep(450); ok(vid()==='mast-ssm'&&/Toth/.test(refs())&&/Halsted/.test(refs()),'SSM: piśmiennictwo mastektomii i SSM'); }
  await search(w,'Operacje w pasze'); ok(A.PROCS[S.an]===PX,'wyszukanie operacji w pasze: '+A.PROCS[S.an].id);
  ok(D.querySelectorAll('#variants .vbtn').length===3,'pacha: 3 przyciski osi');
  ok(!!vb('zakres','tad'),'brak przycisku TAD'); if(vb('zakres','tad')){ vb('zakres','tad').click(); await sleep(450); ok(vid()==='tad'&&/Caudle/.test(refs())&&!/Krag/.test(refs()),'TAD: wariant / piśmiennictwo TAD'); }
  // okno „Operacja węzłowa?” na kadrze „Po operacji” resekcji (bez MRM): 3 operacje + „Bez”; wybór → karta „Operacje w pasze”, wariant, kadr „Dostęp”
  { const ix=id=>A.PROCS.findIndex(p=>p.id===id), nxt=()=>D.getElementById('nxt'), last=(an,vi)=>{ w.__sgTest.open(an,vi,0); return w.__sgTest.frames().length-1; };
    for(const [id,vi,want] of [['bcs',0,true],['bcs',2,true],['mast',0,true],['mast',3,true],['mast',4,false]]){ const an=ix(id), L=last(an,vi); w.__sgTest.open(an,vi,L); await sleep(30);
      ok(nxt().hidden===!want, A.PROCS[an].variants[vi].id+': okno „Operacja węzłowa?” '+(want?'nie pokazane':'pokazane w MRM'));
      if(want) ok(w.__sgTest.open(an,vi,L-1)&&nxt().hidden, A.PROCS[an].variants[vi].id+': okno także poza kadrem „Po operacji”'); }
    let an=ix('bcs'), L=last(an,0); w.__sgTest.open(an,0,L); await sleep(30);
    const bs=[...D.querySelectorAll('#nxtOpts .accopt')]; ok(D.getElementById('nxtTitle').textContent==='Operacja węzłowa?','tytuł okna: '+D.getElementById('nxtTitle').textContent);
    ok(bs.map(b=>b.querySelector('b').textContent).join('|')==='Węzeł wartowniczy|TAD|Limfadenektomia|Bez operacji węzłowej','przyciski okna: '+bs.map(b=>b.querySelector('b').textContent).join('|'));
    bs[3].click(); await sleep(30); ok(nxt().hidden&&S.an===an&&S.frame===L,'„Bez”: okno zamknięte, ten sam kadr'); ok(!D.getElementById('ctxNxt').hidden,'brak przycisku „Operacja węzłowa” w pasku');
    D.getElementById('nxtOpen').click(); await sleep(30); ok(!nxt().hidden,'przycisk „Operacja węzłowa” nie otwiera okna');
    D.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true})); await sleep(30); ok(nxt().hidden&&S.frame===L,'Esc: okno zamknięte, ten sam kadr');
    D.getElementById('nxtOpen').click(); await sleep(30); [...D.querySelectorAll('#nxtOpts .accopt')][1].click(); await sleep(450);
    ok(A.PROCS[S.an].id==='axilla'&&A.PROCS[S.an].variants[S.vi].id==='tad'&&S.frame===0&&w.__sgTest.frames()[0].k==='acc','TAD: nie przeniesiono na kartę „Operacje w pasze”, wariant TAD, kadr „Dostęp”: '+A.PROCS[S.an].id+'/'+S.vi+'/'+S.frame);
    ok(nxt().hidden,'okno zostało otwarte na karcie pachy');
    an=ix('mast'); L=last(an,1); w.__sgTest.open(an,1,L); await sleep(30); D.dispatchEvent(new w.KeyboardEvent('keydown',{key:'3',bubbles:true})); await sleep(450);
    ok(A.PROCS[S.an].id==='axilla'&&A.PROCS[S.an].variants[S.vi].id==='alnd'&&S.frame===0,'klawisz 3 w SSM: nie limfadenektomia, kadr „Dostęp”'); }
  // EN
  w=boot('en'); await sleep(300); const A2=w.ANAT, PL=/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/, bad=[];
  { const an=A2.PROCS.findIndex(p=>p.id==='bcs'); w.__sgTest.open(an,0,0); const L=w.__sgTest.frames().length-1; w.__sgTest.open(an,0,L); await sleep(30);
    const D2=w.document, tx=D2.getElementById('nxtTitle').textContent+' '+[...D2.querySelectorAll('#nxtOpts .accopt')].map(b=>b.textContent).join(' ')+' '+D2.getElementById('nxtOpen').textContent;
    ok(/Nodal surgery\?/.test(tx)&&!PL.test(tx),'EN: okno „Operacja węzłowa?”: '+tx); }
  for(const id in NEW){ const an=A2.PROCS.findIndex(p=>p.id===id);
    for(let vi=0;vi<A2.PROCS[an].variants.length;vi++){ w.__sgTest.open(an,vi,0); const F=w.__sgTest.frames();
      for(let fi=0;fi<F.length;fi++){ for(const q of [0.5,1]){ const m1=F[fi].m1==null?F[fi].m0:F[fi].m1; await at(w,an,vi,fi,F[fi].m0+(m1-F[fi].m0)*q);
        ['capTitle','capText'].forEach(k=>{ const t=w.document.getElementById(k).textContent; if(PL.test(t)) bad.push(id+' '+vi+'/'+fi+':'+t.slice(0,50)); });
        [...w.document.querySelectorAll('#labels .lbl b, #labels .lbl small')].forEach(e=>{ if(PL.test(e.textContent)) bad.push(id+' '+vi+'/'+fi+':'+e.textContent); }); } } } }
  ok(!bad.length,'EN: polskie teksty ('+bad.length+'): '+[...new Set(bad.map(x=>x.replace(/^[^:]*:/,'')))].slice(0,12).join(' | '));
  console.log('pierś:',Object.keys(NEW).join(','));
  console.log('errors',JSON.stringify(errs.concat(fails))); process.exit(0);
})();
