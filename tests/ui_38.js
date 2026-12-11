// SURGITOME — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// Resekcje wątroby (bisegmentektomia II/III, prawa i lewa hemihepatektomia, ALPPS) i slajd „Guz w wątrobie”: kadry, kikuty, preparat, reguły zakresu, EN
// ALPPS: szypuły segmentu IV przecięte już w etapie I; guz: odsetek pozostającego miąższu (Abdalla 2004: prawa hemihepatektomia ~35%, lewa ~67%),
// lewa hemihepatektomia z podwiązaniem we wnęce, metastazektomia — naczynia w marginesie przecięte (pierścienie, etykiety kikutów, ostrzeżenie w podpisie)
// dostęp (kadr 1, decyzja autora 2026-11-25): otwarty — cięcie J (Makuuchiego), laparoskopia z wydobyciem przez cięcie Pfannenstiela, bez robota; ALPPS tylko otwarty;
// na slajdzie „Dostęp” bez etykiet preparatu i pozostałej wątroby
const {JSDOM}=require('jsdom'); const fs=require('fs'), path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../dist/surgitome.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const T=Object.assign({},require('three'));
T.WebGLRenderer=function(){return {clearDepth(){},setPixelRatio(){},setSize(){},capabilities:{getMaxAnisotropy:()=>8},setScissorTest(){},setViewport(){},setClearColor(){},clear(){},render(){},setScissor(){},getPixelRatio:()=>1}};
const orbit=fs.readFileSync(path.join(path.dirname(require.resolve('three')),'../examples/js/controls/OrbitControls.js'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]); const errs=[], fails=[], sleep=ms=>new Promise(r=>setTimeout(r,ms));
function ok(c,m){ if(!c) fails.push(m); }
const mobile=process.argv[2]==='mobile';
function boot(){ const dom=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'https://x.test/'}); Object.defineProperty(dom.window.navigator,'languages',{value:['pl-PL']}); Object.defineProperty(dom.window.navigator,'language',{value:'pl-PL'});  const w=dom.window;
  w.localStorage.setItem('surgitome-intro','1'); w.localStorage.setItem('surgitome-tour','1');
  w.matchMedia=q=>({matches:mobile&&/max-width/.test(q),addEventListener(){}});
  w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({},{get(_,k){ if(k==='createImageData') return (a,b)=>({data:new Uint8ClampedArray(a*b*4)}); if(k==='measureText') return ()=>({width:10}); return ()=>null; }, set(){return true}})};
  w.THREE=T; w.eval(orbit); w.addEventListener('error',e=>errs.push(e.message||String(e.error))); w.eval(sc[0]); w.eval(sc[1]); return w; }
(async()=>{
  const w=boot(); await sleep(300); const $=id=>w.document.getElementById(id), D=w.document;
  [...D.querySelectorAll('#cats .cat')].find(b=>/Wątroba/.test(b.textContent)).click(); await sleep(500);
  if(!w.__sgTest.state().labels) $('btnLabels').click(); // na telefonie etykiety są domyślnie wyłączone
  const tabs=[...D.querySelectorAll('#tabs .tab')].map(b=>b.textContent.replace(/[☆★]/g,'').trim());
  ok(tabs.join('|')==='Anatomia wątroby|Guz: zakres resekcji|Resekcja wątroby','zakładki: '+tabs.join('|'));   // OLTx od 2026-11-25 w „Transplantologii”; resekcje w jednej karcie od 2026-12-08
  // karta „Resekcja wątroby” (id lv-rh): oś Zakres, otwiera się na prawej hemihepatektomii (vdef), dawne id kart w ANAT.ALIAS, piśmiennictwo tylko wariantu
  [...D.querySelectorAll('#tabs .tab')].find(b=>b.textContent.includes('Resekcja wątroby')).click(); await sleep(800);
  { const P=w.ANAT.PROCS.find(p=>p.id==='lv-rh'), axb=[...D.querySelectorAll('#variants .vbtn[data-ax="zakres"]')];
    ok(P&&P.variants.map(v=>v.id).join()==='lv-b23,lv-lh,lv-rh,lv-alpps','warianty karty: '+(P&&P.variants.map(v=>v.id).join()));
    ok(['lv-b23','lv-lh','lv-alpps'].every(id=>!w.ANAT.PROCS.some(p=>p.id===id)),'dawne karty nadal w PROCS');
    ok(axb.map(b=>b.textContent).join('|')==='Bisegmentektomia II/III|Lewa hemihepatektomia|Prawa hemihepatektomia|ALPPS','przyciski osi Zakres: '+axb.map(b=>b.textContent).join('|'));
    ok(D.querySelector('#variants .vaxis .vlabel')&&/Zakres/.test(D.querySelector('#variants .vaxis .vlabel').textContent),'brak podpisu osi „Zakres”');
    ok(axb.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.val).join()==='rh','po wejściu w kartę nie prawa hemihepatektomia');
    ok(['lv-b23','lv-lh','lv-alpps'].every(id=>String(w.ANAT.ALIAS[id])==='lv-rh,'+id),'ANAT.ALIAS: '+JSON.stringify(w.ANAT.ALIAS));
    ok(P.refsByVariant===true,'karta bez refsByVariant'); }
  // koniec bieżącego kadru bez czekania na animację (przy obciążonym komputerze animacja w jsdom nie zdąża w stałym czasie)
  const toEnd=async()=>{ const S=w.__sgTest.state(); S.playing=false; w.__sgTest.at(w.__sgTest.frames()[S.frame].m1); await sleep(300); };
  const lbl=()=>[...D.querySelectorAll('#labels .lbl')].filter(e=>e.style.display!=='none'&&+(e.style.opacity||1)>0.3).map(e=>e.querySelector('b').textContent);
  const WANT={'Bisegmentektomia II/III':['Szypuła segmentu II (podwiązana)','Szypuła segmentu III (podwiązana)','Żyła wątrobowa lewa (stapler)','Pozostała wątroba: I, IV–VIII'],
    'Prawa hemihepatektomia':['Tętnica wątrobowa prawa (podwiązana)','Prawa gałąź żyły wrotnej (podwiązana)','Przewód wątrobowy prawy (przecięty)','Żyła wątrobowa prawa (stapler)','Pozostała wątroba: I–IV'],
    'Lewa hemihepatektomia':['Tętnica wątrobowa lewa (podwiązana)','Lewa gałąź żyły wrotnej (podwiązana)','Przewód wątrobowy lewy (przecięty)','Żyła wątrobowa lewa (stapler)','Pozostała wątroba: I, V–VIII'],
    'ALPPS':['Prawa gałąź żyły wrotnej (podwiązana — etap I)','Żyła wątrobowa pośrodkowa (stapler)','Żyła wątrobowa prawa (stapler)','Szypuły segmentu IV (przecięte — etap I)','Przyszła pozostała wątroba (FLR): II, III (+ I)']};
  for(const name of Object.keys(WANT)){
    [...D.querySelectorAll('#variants .vbtn[data-ax="zakres"]')].find(b=>b.textContent===name).click(); await sleep(800);
    ok(D.querySelector('#variants .vbtn[aria-pressed="true"]').textContent===name,name+': przycisk osi nie wciśnięty');
    const st=[...D.querySelectorAll('.srow1 .step')]; ok(st.length===6,name+': kadrów '+st.length);
    // kadr 1 „Dostęp”: okno wyboru (bez robota; ALPPS — tylko otwarty), cięcie J albo trokary z cięciem Pfannenstiela
    ok(w.__sgTest.frames()[0].k==='access',name+': pierwszy kadr to nie „Dostęp”');
    st[0].click(); await sleep(300); ok(!$('acc').hidden,name+': brak okna wyboru dostępu');
    const vis=[...D.querySelectorAll('#acc .accopt')].filter(b=>!b.hidden).map(b=>b.dataset.acc).join(); ok(vis===(name==='ALPPS'?'open':'open,lap'),name+': przyciski dostępu '+vis);
    for(const kind of vis.split(',')){
      if($('acc').hidden) $('accChange').click(); await sleep(100);
      D.querySelector('#acc .accopt[data-acc="'+kind+'"]').click(); await sleep(200); const S=w.__sgTest.state(); S.playing=false; w.__sgTest.at(-0.02); await sleep(100);
      // etykiety narzędzia dostępu (alfa > 0) — w DOM część może być ukryta przy nakładaniu się etykiet
      const L=lbl(), LA=w.__sgTest.model().access.labels.filter(q=>q.alpha>0).map(q=>q.el.querySelector('b').textContent), want=kind==='open'?['Cięcie J (Makuuchiego)']:['Cięcie Pfannenstiela','12 mm — optyka (kamera)','12 mm — narzędzie, stapler'];
      want.forEach(x=>ok(LA.includes(x),name+' / '+kind+': brak „'+x+'”: '+LA.join('|')));
      ok(!L.some(x=>/^(Preparat|Pozostała wątroba|Przyszła pozostała)/.test(x)),name+' / '+kind+': etykieta preparatu na slajdzie „Dostęp”: '+L.join('|'));
      ok($('capTitle').textContent===(kind==='open'?'Dostęp otwarty: cięcie J (Makuuchiego)':'Dostęp laparoskopowy'),name+' / '+kind+': tytuł '+$('capTitle').textContent);
    }
    st[1].click(); await sleep(300); let L=lbl(); ok(L.some(x=>/^Preparat/.test(x)||/FLR/.test(x)),name+': brak etykiety preparatu w planie: '+L.join('|'));
    st[5].click(); await sleep(400); w.__sgTest.state(); L=lbl();
    WANT[name].forEach(x=>ok(L.includes(x),name+': brak „'+x+'” w stanie po'));
    ok(!L.some(x=>/^Preparat/.test(x)),name+': preparat widoczny po resekcji');
    console.log(name,'| etykiety po:',L.length);
  }
  // ALPPS, koniec etapu I: podwiązana prawa gałąź PV i przecięte szypuły segmentu IV; struktury etapu II jeszcze nietknięte
  { const st=[...D.querySelectorAll('.srow1 .step')]; st[2].click(); await sleep(300); await toEnd(); const L=lbl();
    ['Prawa gałąź żyły wrotnej (podwiązana — etap I)','Szypuły segmentu IV (przecięte — etap I)'].forEach(x=>ok(L.includes(x),'ALPPS etap I: brak „'+x+'”: '+L.join('|')));
    ['Tętnica wątrobowa prawa','Żyła wątrobowa pośrodkowa (stapler)'].forEach(x=>ok(!L.includes(x),'ALPPS etap I: „'+x+'” już przecięta: '+L.join('|'))); }
  // guz: wariant „Metastazektomia” — kadr 1 położenie, kadr 2 wycięcie z marginesem (preparat odjeżdża, zostaje loża)
  const tumTab=()=>[...D.querySelectorAll('#tabs .tab')].find(b=>b.textContent.includes('Guz:')).click();
  tumTab(); await sleep(800);
  const vb=[...D.querySelectorAll('#variants .vbtn')].map(b=>b.textContent); ok(vb.join('|')==='Metastazektomia|Resekcja anatomiczna','warianty guza: '+vb.join('|'));
  ok($('capTitle').textContent==='Położenie przerzutu','kadr 1 metastazektomii: '+$('capTitle').textContent);
  // przerzut daleko od szypuł i żył wątrobowych: nic nie jest przecinane, bez ostrzeżenia
  let G=w.__sgTest.lvTumor([-6,0,4.5]); await sleep(30); ok(!G.cut.length&&!/W marginesie leży szypuła/.test($('capText').textContent),'przerzut bez naczyń w marginesie: '+G.cut.join(',')+' | '+$('capText').textContent);
  G=w.__sgTest.lvTumor([-4.6,2.4,2.0]); await sleep(30); ok(/Guz z marginesem w segmentach: VIII/.test($('capText').textContent),'segment przerzutu: '+$('capText').textContent);
  // domyślne położenie (segment VIII): szypuła segmentu VIII w marginesie — przecięta, ostrzeżenie w podpisie
  ok(['p8','ha_p8','bd_p8'].every(x=>G.cut.includes(x)),'szypuła VIII nie w marginesie: '+G.cut.join(','));
  ok(/W marginesie leży szypuła lub żyła wątrobowa/.test($('capText').textContent),'brak ostrzeżenia o szypule w marginesie: '+$('capText').textContent);
  D.querySelectorAll('.srow1 .step')[1].click(); await sleep(300); await toEnd();
  ok($('capTitle').textContent==='Metastazektomia','kadr 2 metastazektomii: '+$('capTitle').textContent);
  let L=lbl(); ok(L.includes('Loża po metastazektomii'),'brak loży po metastazektomii: '+L.join('|'));
  G=w.__sgTest.lvTumor(); ok(G.res&&G.res.rings>=3,'za mało pierścieni podwiązań na kikutach: '+JSON.stringify(G.res));
  ok(L.includes('Szypuła segmentu VIII (podwiązana)'),'brak etykiety kikuta szypuły VIII: '+L.join('|'));
  ok(/W marginesie leży szypuła/.test($('capText').textContent),'brak ostrzeżenia w kadrze Resekcja: '+$('capText').textContent);
  // naczynia w kadrze Resekcja: kopia z przeciętymi odcinkami zamiast pełnego układu przechodzącego przez lożę
  ok(G.vesWhole===false,'pełny układ naczyń widoczny w kadrze Resekcja');
  // guz przy wnęce: pnie we wnęce (PV, CHA/PHA z GDA, CHD/CBD) i IVC nie są przecinane przy metastazektomii
  { const pv=w.ANAT.LIVER.vessels.pv.find(v=>v.id==='pv').pts, H=pv[pv.length-1]; const g=w.__sgTest.lvTumor(H); await sleep(30);
    ok(g.cut.length&&!['pv','cha','gda','pha','chd','cbd','ivc'].some(x=>g.cut.includes(x)),'guz przy wnęce: przecięte pnie we wnęce lub brak przecięć: '+g.cut.join(',')); }
  // wariant „Resekcja anatomiczna”: reguły zakresu, kadr 2 z podwiązaniem szypuł
  D.querySelectorAll('#variants .vbtn')[1].click(); await sleep(800); D.querySelectorAll('.srow1 .step')[0].click(); await sleep(300);
  const CASES=[[[5.5,1.2,0.6],'Bisegmentektomia II/III',['Szypuła segmentu II (podwiązana)','Szypuła segmentu III (podwiązana)','Żyła wątrobowa lewa (stapler)']],
    [[-4.6,2.4,2.0],'Segmentektomia VIII',['Szypuła segmentu VIII (podwiązana)']],
    [[-5.5,0.2,-1.6],'Prawa hemihepatektomia (V–VIII)',['Tętnica wątrobowa prawa (podwiązana)','Prawa gałąź żyły wrotnej (podwiązana)','Przewód wątrobowy prawy (przecięty)','Żyła wątrobowa prawa (stapler)'],35],
    [[2.8,1.0,0.4],'Lewa hemihepatektomia (II–IV)',['Tętnica wątrobowa lewa (podwiązana)','Lewa gałąź żyły wrotnej (podwiązana)','Przewód wątrobowy lewy (przecięty)','Żyła wątrobowa lewa (stapler)'],67],
    [[-7.2,-2,-1.5],'Bisegmentektomia V/VI',['Szypuła segmentu V (podwiązana)','Szypuła segmentu VI (podwiązana)']]];
  for(const [p,want,ligs,pct] of CASES){
    D.querySelectorAll('.srow1 .step')[0].click(); await sleep(300);
    w.__sgTest.lvTumor(p); await sleep(30); ok($('capTitle').textContent===want,'guz '+p+': '+$('capTitle').textContent+' (chciano '+want+')');
    ok(/Pozostaje ok\. \d+% miąższu/.test($('capText').textContent),'brak odsetka: '+$('capText').textContent);
    if(pct) ok(new RegExp('Pozostaje ok\\. '+pct+'% miąższu').test($('capText').textContent),want+': odsetek inny niż '+pct+'%: '+$('capText').textContent);
    D.querySelectorAll('.srow1 .step')[1].click(); await sleep(300); await toEnd(); L=lbl();
    ligs.forEach(x=>ok(L.includes(x),want+': brak „'+x+'”: '+L.join('|')));
    if(/hemihepatektomia/.test(want)) ok(!L.some(x=>/Szypuł/.test(x)),want+': szypuły segmentów podwiązywane obok podwiązania we wnęce: '+L.join('|'));
    ok(L.includes('Pozostała wątroba')&&!L.includes('Preparat'),want+': koniec resekcji: '+L.join('|'));
  }
  // EN
  $('btnLang').click(); await sleep(100);
  const txt=[$('capTitle').textContent,$('capText').textContent,$('pTitle').textContent,$('pSub').textContent,...[...D.querySelectorAll('#pNotes li,#labels .lbl,.srow1 .step,#tabs .tab')].filter(e=>e.style.display!=='none').map(e=>e.textContent)].join(' | ');
  const pl=txt.match(/[^|]*[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ][^|]*/g); ok(!pl,'polskie teksty w EN: '+(pl||[]).slice(0,4).join(' / '));
  ok(/Bisegmentectomy V\/VI/.test($('capTitle').textContent),'EN tytuł reguły: '+$('capTitle').textContent); ok(/Segment V pedicle \(ligated\)/.test(lbl().join('|')),'EN etykiety szypuł: '+lbl().join('|'));
  console.log('errors',JSON.stringify(errs.concat(fails))); process.exit(0);
})();
