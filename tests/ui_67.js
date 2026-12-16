// SURGITOME — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// Zespolenie EEA z wydobyciem (decyzja autora 8.12.2026; docs/TECHNICAL.md „Wydobycie przed zespoleniem EEA”): koniec okrężnicy wychodzi przez cięcie
// Pfannenstiela z osłoną rany, jest przecinany koagulacją poza brzuchem (bez staplera liniowego), obszywany szwem kapciuchowym, dostaje kowadełko
// i wraca do jamy brzusznej; stapler okrężny wchodzi przez odbyt i łączy się z kowadełkiem. Karty: sig, ar (4 warianty), lh (EEA) — także po
// dopasowaniu linii cięcia do guza (v.adapt). Od 9.12.2026 też IRA (jelito kręte przez Pfannenstiela), IPAA (zbiornik J budowany poza brzuchem: otwór
// w szczycie koagulacją, trzy odpalenia staplera liniowego, kowadełko w szczycie) i hrev (koniec zstępnicy przez otwór po kolostomii, bez Pfannenstiela).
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
  w.THREE=T; w.eval(orbit); w.addEventListener('error',e=>errs.push(e.message||String(e.error))); w.eval(sc[0]); if(pre) pre(w.ANAT); w.eval(sc[1]); return w; }

(async()=>{
  // dopasowanie do guza: warianty przebudowane przez v.adapt dopisane jako osobne karty (jak tests/core_guz.js)
  const GUZ={sig:0.69,'ar-ular':0.974};   // położenia, przy których linie cięcia się przesuwają (przy domyślnych adapt zwraca null)
  const w=boot(A=>{ for(const p of A.PROCS.slice()) for(const v of p.variants) if(v.adapt&&GUZ[v.id]!=null){ const a=v.adapt(GUZ[v.id]); if(a){ a.id=v.id+'@guz'; A.PROCS.push({cat:p.cat,id:a.id,short:a.id,variants:[a]}); } } });
  await sleep(300); const A=w.ANAT, S=w.__sgTest.state();

  // --- dokładnie te warianty mają wydobycie (zmiana listy — popraw test i opis w docs/TECHNICAL.md)
  const ex=[]; A.PROCS.forEach((p,i)=>p.variants.forEach((v,j)=>{ if(v.extract) ex.push({p,v,i,j,id:p.id+'/'+v.id}); }));
  const want=['lh/lh','sig/sig','ar/ar-center','ar/ar-racket','ar/ar-side','ar/ar-ular','sig@guz/sig@guz','ar-ular@guz/ar-ular@guz','ira/ira','ira/ipaa','hrev/hrev'];
  ok(JSON.stringify(ex.map(e=>e.id).sort())===JSON.stringify(want.slice().sort()),'warianty z wydobyciem: '+ex.map(e=>e.id).join(' '));

  for(const e of ex){
    let FR=null; try{ w.__sgTest.open(e.i,e.j,0); FR=w.__sgTest.frames(); }catch(err){ fails.push(e.id+': otwarcie '+err.message); continue; }
    const fi=FR.findIndex(f=>f.k==='remove'); ok(fi>=0,e.id+': brak kadru usunięcia');
    w.__sgTest.open(e.i,e.j,fi); const M=w.__sgTest.model(), an=M.an, fr=FR[fi];
    // kadr: osobne ujęcie z boku, napisy kolejnych etapów (przecięcie, szew kapciuchowy, kowadełko, odłożenie)
    ok(fr.cam==='custom'&&fr.camP&&fr.dur>=10,e.id+': kadr usunięcia bez własnego ujęcia '+fr.cam);
    ok(Array.isArray(fr.caps)&&fr.caps.length>=3&&fr.caps.some(c=>/kapciuch/i.test(JSON.stringify(c)))&&fr.caps.some(c=>/[Kk]owadełk/.test(JSON.stringify(c))),e.id+': napisy etapów '+JSON.stringify(fr.caps));
    const fv=FR.find(f=>f.k==='var'); ok(fv&&/odbyt/i.test(JSON.stringify(fv.caps||fv.cap)),e.id+': kadr zespolenia bez napisu o staplerze przez odbyt');
    // przecięcie (otwarcie) koagulacją poza brzuchem — bez staplera liniowego; cięcie Pfannenstiela z osłoną rany (hrev: otwór po kolostomii, bez osłony)
    const stoma=e.v.id==='hrev', pouch=e.v.id==='ipaa';
    const ring=an.marks.find(m=>m.exRing); ok(!!ring&&ring.noStapler&&/koagulacj/.test(ring.name),e.id+': brak pierścienia przecięcia koagulacją (albo ze staplerem)');
    const hole=an.marks.find(m=>m.name==='Cięcie Pfannenstiela (wydobycie)'); ok(stoma?!hole:!!hole&&hole.holes&&hole.holes.length===1,e.id+': cięcie Pfannenstiela z otworem '+!!hole);
    // dwa przejścia kształtu wydobytego końca: w brzuchu → wydobyty → zespolenie (IPAA: pętla doprowadzająca i ramię zbiornika)
    const eea=M.tools.find(t=>t.d.type==='eea'), oid=eea&&eea.d.extract?eea.d.extract.obj:'prox';
    ok(!!eea&&!!eea.d.extract&&oid===(pouch?'aff':'prox'),e.id+': stapler okrężny bez fazy wydobycia');
    const prox=M.byId[oid]; ok(!!prox&&!!prox.def.mid&&!!prox.def.morph2&&prox.def.morph[1]<=prox.def.morph2[0],e.id+': koniec '+oid+' bez stanu pośredniego (def.mid/morph2)');
    if(pouch){ const jl=M.byId.jl; ok(!!jl&&!!jl.def.mid&&!!jl.def.morph2,e.id+': ramię zbiornika bez stanu pośredniego'); }
    const types=M.tools.map(t=>t.d.type); ok(types.includes('koag')&&(stoma||types.includes('oslona')),e.id+': narzędzia '+types.join(','));
    if(stoma){ // brzeg kolostomii wychodzi razem z końcem zstępnicy, wycinany i usuwany; rana po kolostomii zamknięta po odłożeniu
      const rim=M.byId.rim; ok(!!rim&&!!rim.def.post&&!!rim.def.morph,e.id+': brzeg kolostomii nie wychodzi z końcem');
      const cam=fr.camP; ok(cam&&cam.az>=60,e.id+': ujęcie z boku przy kolostomii (az '+(cam&&cam.az)+')'); }
    if(pouch){ // zbiornik J poza brzuchem: trzy odpalenia staplera liniowego przed szwem kapciuchowym, linie zszywek widoczne do odłożenia
      const G=M.tools.filter(t=>t.d.type==='gia'&&t.d.w[1]<=eea.d.extract.w[0]+1e-6&&t.d.w[0]>=2.3); ok(G.length===3,e.id+': odpalenia staplera poza brzuchem '+G.length);
      const zs=G.map(g=>g.d.at[2]); ok(zs.every(z=>z>5),e.id+': stapler zbiornika nie leży na powłokach (z '+zs.map(z=>z.toFixed(1)).join(',')+')');
      const L=an.marks.filter(m=>m.exPouchLine!=null); ok(L.length===3,e.id+': linie zszywek zbiornika poza brzuchem '+L.length);
      ok(fr.dur>=14,e.id+': kadr zbiornika J za krótki '+fr.dur); }
    if(!prox||!eea) continue;
    const end=m=>{ w.__sgTest.at(m); return prox.st.curve.getPointAt(1).clone(); };
    const pIn=end(1.5), pOut=end(2.5), pBack=end(5);
    ok(pOut.z-pIn.z>2.5,e.id+': koniec jelita nie wychodzi przed brzuch (z '+pIn.z.toFixed(2)+' → '+pOut.z.toFixed(2)+')');
    ok(pOut.z-pBack.z>2.5,e.id+': koniec jelita nie wraca do jamy brzusznej (z '+pOut.z.toFixed(2)+' → '+pBack.z.toFixed(2)+')');
    // szew kapciuchowy przed kowadełkiem, kowadełko na końcu okrężnicy po zawiązaniu, w zespoleniu kowadełko od brzucha, stapler od odbytu
    const k=M.tools.find(t=>t.d.type==='koag'); w.__sgTest.at((k.d.w[0]+k.d.w[1])/2); ok(k.grp.visible,e.id+': elektrokoagulacja niewidoczna w swoim oknie');
    w.__sgTest.at(eea.d.extract.w[0]+0.08); ok(eea.labels[0].alpha===1&&!eea.anchor2,e.id+': szew kapciuchowy przed kowadełkiem');
    w.__sgTest.at(eea.d.extract.w[0]+0.4); const a1=eea.anchor2, e1=prox.st.curve.getPointAt(1);
    ok(!!a1&&a1.distanceTo(e1)<3,e.id+': kowadełko nie siedzi na końcu jelita po zawiązaniu szwu'); ok(eea.labels[0].alpha===0,e.id+': szew kapciuchowy po zawiązaniu nadal opisany');
    w.__sgTest.at(3.6); ok(eea.grp.visible&&!!eea.anchor2,e.id+': kowadełko niewidoczne przy odkładaniu');
    w.__sgTest.at(eea.d.w[0]+(eea.d.w[1]-eea.d.w[0])*0.55); ok(eea.grp.visible&&!!eea.anchor,e.id+': stapler przez odbyt niewidoczny w zespoleniu');
    w.__sgTest.at(5.2); ok(!eea.grp.visible,e.id+': stapler okrężny po zespoleniu nadal widoczny');
  }

  console.log('wariantów z wydobyciem:',ex.length,'błędy JS:',errs.length?errs.slice(0,3):'brak');
  console.log('errors',JSON.stringify(fails.concat(errs))); process.exit(0);
})().catch(e=>{ console.log('errors',JSON.stringify(fails.concat(errs,[String(e&&e.stack||e)]))); process.exit(1); });
