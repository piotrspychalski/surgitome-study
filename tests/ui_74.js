// SURGITOME — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// GAM (general augment model) — wspólny model powłok we wszystkich anatomiach (decyzja autora 12.12.2026, gałąź gam):
// ANAT.GAM = ANAT.BODY (jeden model danych), rysowanie tylko w 12-powloki.js (gamWall); każdy zabieg ze slajdem „Dostęp” pokazuje GAM (skóra, mięśnie
// proste, naczynia, punkty orientacyjne — siatki ze znacznikiem userData.gam); żaden zabieg nie rysuje własnych powłok (siatka w barwie skóry bez
// znacznika GAM) — poza listą przejściową (zabiegi jeszcze nieprzeniesione, z numerem etapu; lista ma się skracać: wpis bez własnych powłok = błąd).
// Herniologia i przeszczepienie nerki rozbudowują GAM (warstwy z ANAT.GAM.layer, okno w tułowiu): dodatkowe siatki skóry dozwolone, ale GAM musi być widoczny do końca zabiegu.
const {JSDOM}=require('jsdom'); const fs=require('fs'), path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../dist/surgitome.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const T=Object.assign({},require('three'));
T.WebGLRenderer=function(){return {clearDepth(){},setPixelRatio(){},setSize(){},capabilities:{getMaxAnisotropy:()=>8},setScissorTest(){},setViewport(){},setClearColor(){},clear(){},render(){},setScissor(){},getPixelRatio:()=>1}};
const orbit=fs.readFileSync(path.join(path.dirname(require.resolve('three')),'../examples/js/controls/OrbitControls.js'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]); const errs=[], fails=[], sleep=ms=>new Promise(r=>setTimeout(r,ms));
function ok(c,m){ if(!c) fails.push(m); }
const drawn=[];
function boot(lang){ const dom=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://x.test/'}); Object.defineProperty(dom.window.navigator,'languages',{value:['pl-PL']}); Object.defineProperty(dom.window.navigator,'language',{value:'pl-PL'}); const w=dom.window;
  w.localStorage.setItem('surgitome-intro','1'); w.localStorage.setItem('surgitome-tour','1'); w.localStorage.setItem('surgitome-dostep','lap'); if(lang) w.localStorage.setItem('surgitome-lang',lang);
  w.matchMedia=()=>({matches:false,addEventListener(){}});
  w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({},{get(_,k){ if(k==='createImageData') return (a,b)=>({data:new Uint8ClampedArray(a*b*4)}); if(k==='measureText') return ()=>({width:10}); return ()=>null; }, set(){return true;}});};
  w.THREE=T; w.eval(orbit); w.addEventListener('error',e=>errs.push(e.message||String(e.error))); w.eval(sc[0]); w.eval(sc[1]); return w; }
// lista przejściowa: zabieg → etap przeniesienia na GAM (kolejność autora 12.12.2026)
const PRZEJSCIOWE={ thyr:'etap 4 — szyja', ptx:'etap 4 — szyja',
  bcs:'etap 5 — pierś', mast:'etap 5 — pierś', ibr:'etap 5 — pierś', axilla:'etap 5 — pierś', apr:'etap 6 — ułożenie (krocze)', ira:'etap 6 — ułożenie (krocze)' };
const ROZBUDOWA={ hernia:1, ktx:1 };   // kategorie (herniologia) i zabiegi (przeszczepienie nerki: okno Gibsona w tułowiu GAM) rozbudowujące GAM
const SKINS=['e2b59c','dc9f80'];
(async()=>{
  const w=boot(); await sleep(300); const A=w.ANAT, G=A.GAM, S=w.__sgTest.state(), M=()=>w.__sgTest.model();
  // jeden model danych i jego interfejs
  ok(G && G===A.BODY && G.id==='GAM','ANAT.GAM nie jest wspólnym modelem ANAT.BODY');
  ok(typeof G.xfOf==='function' && G.xfOf({}).s===1 && G.xfOf(A.ACCESS.sb).s===A.ACCESS.sb.xf.s,'GAM.xfOf: położenie w układzie modelu');
  ['W','D','z','at','nrm','lift','LM','layer','depth','LAYERS','COL','VESSELS','rectLat','TEND'].forEach(k=>ok(G[k]!=null,'GAM: brak '+k));
  // tułów GAM (etap 2): szyja, klatka piersiowa, brzuch — slajd „Dostęp” esofagektomii i obrys w TK (GCM) z jednego modelu
  const TR=G.trunk; ok(TR&&TR.id==='GAM.trunk','GAM: brak tułowia (ANAT.GAM.trunk)');
  if(TR){ ['at','nrm','c','b','fx','F','ribPath','cartPath','ribY','ribHeadY','ics','icsLine','sternW','STERN','LM','mirror'].forEach(k=>ok(TR[k]!=null,'GAM.trunk: brak '+k));
    ['scmAnt','scmPost','clavR','clavL','notch','xiph','umb'].forEach(k=>ok(TR.LM[k]!=null,'GAM.trunk.LM: brak '+k));
    ok(TR.Y0===G.Y0,'GAM.trunk: dół tułowia inny niż dół skóry GAM');
    [-12,-5.5,0,4,7].forEach(y=>{ const p=TR.at(0,y), q=G.at(0,y); ok(Math.abs(p.z-q.z)<0.02,'GAM.trunk: przód brzucha (y '+y+') inny niż skóra GAM ('+p.z.toFixed(3)+' / '+q.z.toFixed(3)+')'); });
    Object.keys(A.ACCESS).forEach(k=>{ if(A.ACCESS[k].torso) ok(A.ACCESS[k].torso===TR,'ACCESS['+k+'].torso: własny tułów zamiast GAM.trunk'); }); }
  // rysowanie tylko w 12-powloki.js: siatka skóry GAM (Y0 → Y1, szerokość W(y)) i funkcje rysujące nie mają kopii w innych plikach
  const src=path.join(__dirname,'../src'); fs.readdirSync(path.join(src,'app')).forEach(f=>{ if(f==='12-powloki.js') return; const t=fs.readFileSync(path.join(src,'app',f),'utf8');
    ok(!/function\s+(gamWall|gamSurf|gamTrunk|wallTorso|bodySkinGeo|bodyRectusGeo)\b/.test(t),f+': własna funkcja rysująca powłoki (dozwolona tylko w 12-powloki.js)');
    ok(!/\(\s*[BT][a-z]?\.Y1\s*-\s*[BT][a-z]?\.Y0\s*\)/.test(t),f+': własna siatka skóry GAM lub tułowia (dozwolona tylko w 12-powloki.js)'); });
  // dane tułowia tylko w 03zt-tulow.js (dawny TORSO z 06b)
  fs.readdirSync(path.join(src,'core')).forEach(f=>{ if(f==='03zt-tulow.js') return; const t=fs.readFileSync(path.join(src,'core',f),'utf8');
    ok(!/function\s+ribPath\b|var\s+TORSO\s*=\s*\(function/.test(t),f+': własny model tułowia (dozwolony tylko w 03zt-tulow.js)'); });
  const vis=o=>{ for(let q=o;q;q=q.parent) if(!q.visible) return false; return true; };
  const skinLike=o=>{ const m=o.material; if(!m||Array.isArray(m)) return false; if(m.color&&SKINS.includes(m.color.getHexString())) return true;
    const c=m.vertexColors&&o.geometry&&o.geometry.attributes.color; if(!c) return false; const h=new w.THREE.Color(c.getX(0),c.getY(0),c.getZ(0)).getHexString(); return SKINS.includes(h); };
  const scan=()=>{ let gam=0, own=0; const parts={}; M().group.traverse(o=>{ if(!o.isMesh||!vis(o)) return; const tag=(o.geometry&&o.geometry.userData.gam)||o.userData.gam;
    if(tag){ gam++; parts[tag]=1; return; } if(skinLike(o)&&o.material.opacity>0.02) own++; }); return { gam, own, parts }; };
  const res={}, accSeen={}; let nAcc=0, nFr=0;
  for(let an=0;an<A.PROCS.length;an++){ const P=A.PROCS[an], R=res[P.id]=res[P.id]||{ gam:0, own:0, late:0, cat:P.cat };
    for(let vi=0;vi<P.variants.length;vi++){ const v=P.variants[vi]; w.__sgTest.open(an,vi,0); const F=w.__sgTest.frames(), lastFr=F.map(f=>f.k).lastIndexOf(F.filter(f=>f.k!=='ct').map(f=>f.k).pop());   // ostatni kadr 3D (bez TK)
      for(let fi=0;fi<F.length;fi++){ const f=F[fi];
        // slajd „Dostęp”: raz na klucz ACCESS (powłoki nie zależą od rodzaju dostępu — pierwszy oferowany)
        if(f.k==='access'){ const X=A.ACCESS[v.access]; ok(!!X,P.id+'/'+v.id+': slajd „Dostęp” bez ACCESS['+v.access+']'); if(!X||accSeen[v.access]) continue; accSeen[v.access]=1;
          for(const k of ['open','open2','hyb','lap','rob'].filter(k=>X[k]).slice(0,1)){ w.localStorage.setItem('surgitome-dostep',k); w.__sgTest.open(an,vi,fi);
            const b=w.document.querySelector('#acc .accopt[data-acc='+k+']'); if(b&&!b.hidden&&!w.document.getElementById('acc').hidden) b.click(); S.playing=false; nAcc++;
            // tułów (esofagektomia): etapy brzuszny, piersiowy, szyjny po kolei — części GAM zebrane ze wszystkich etapów
            const q={ gam:0, own:0, parts:{} }; for(const m of X.torso?[-0.9,-0.5,-0.02]:[-0.02]){ w.__sgTest.at(m); const r=scan(); q.gam+=r.gam; q.own+=r.own; Object.assign(q.parts,r.parts); }
            R.own+=q.own; R.gam+=q.gam;
            ok(q.parts.skin&&q.parts.rect&&q.parts.ves&&q.parts.lm,P.id+'/'+v.id+' ('+k+'): slajd „Dostęp” bez pełnego GAM ('+Object.keys(q.parts).join(',')+')'); } }
        // pozostałe kadry: wszystkie, na końcu kadru (czas testu to głównie budowa modeli wariantów, nie liczba kadrów)
        else { w.__sgTest.open(an,vi,fi); S.playing=false; w.__sgTest.at(f.m1==null?0:f.m1); nFr++; const q=scan(); R.own+=q.own; R.gam+=q.gam; if(fi===lastFr) R.late+=q.gam; }
      } } }
  // werdykt dla zabiegów: własne powłoki tylko na liście przejściowej; lista bez nieaktualnych wpisów; rozbudowa GAM — GAM widoczny do końca
  Object.keys(res).forEach(id=>{ const R=res[id];
    if(PRZEJSCIOWE[id]) ok(R.own>0,id+': na liście przejściowej, a nie rysuje już własnych powłok — usuń wpis ('+PRZEJSCIOWE[id]+')');
    else if(ROZBUDOWA[R.cat]||ROZBUDOWA[id]) ok(R.late>0,id+': rozbudowa GAM, ale powłok GAM brak w ostatnim kadrze 3D');
    else ok(R.own===0,id+': własne powłoki zamiast GAM (siatki w barwie skóry bez znacznika GAM: '+R.own+')'); });
  ok(Object.keys(PRZEJSCIOWE).every(id=>res[id]),'lista przejściowa: nieznany zabieg');
  const naGAM=Object.keys(res).filter(id=>res[id].gam>0&&!PRZEJSCIOWE[id]).length;
  console.log('GAM: zabiegi na GAM',naGAM,'| lista przejściowa',Object.keys(PRZEJSCIOWE).length,'| bez powłok',Object.keys(res).filter(id=>!res[id].gam&&!res[id].own).join(','),'| kadry „Dostęp”',nAcc,'| pozostałe',nFr);
  console.log('errors',JSON.stringify(fails.concat(errs))); process.exit(0);
})().catch(e=>{ console.log('errors',JSON.stringify(fails.concat(errs,[String(e&&e.stack||e)]))); process.exit(1); });
