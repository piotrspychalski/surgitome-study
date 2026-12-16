// SURGITOME — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// Bariatria — 3 karty (7.12.2026): „Rękawowa resekcja”, „Bypass żołądkowy” (oś Zespolenie: RYGB / OAGB), „Dywersja żółciowo-trzustkowa” (oś Rodzaj:
// Scopinaro / BPD-DS / SADI-S); identyfikatory wariantów i ścieżki statystyk bez zmian, dawne karty oagb i bpd w ANAT.ALIAS (ulubione), piśmiennictwo wariantu.
// Slajd „Dostęp” przy każdym wariancie (rękaw, RYGB, OAGB, przełączenie dwunastnicze, BPD Scopinaro): zestawy dostępów (laparoskopia wszędzie; robot poza BPD;
// otwarty tylko RYGB, przełączenie dwunastnicze i BPD), porty w obrębie powłok co ≥ 6 cm, optyka ok. 15 cm poniżej wyrostka mieczykowatego na lewo od linii
// pośrodkowej (pierwsza), retraktor wątroby pod wyrostkiem, 12 mm w obu liniach środkowo-obojczykowych, przełączenie dwunastnicze i BPD — 6 trokarów; robot: 4 porty
// w jednej linii ok. 18–20 cm poniżej wyrostka, co 6–10 cm, kamera nieco na lewo, stapler 12 mm po lewej, asystent ≥ 8 cm od portów; cięcie pośrodkowe; EN.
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
  w.THREE=T; w.eval(orbit); w.addEventListener('error',e=>errs.push(e.message||String(e.error))); w.eval(sc[0]); w.eval(sc[1]);
  { const ov=w.document.getElementById('stOv'); if (ov) ov.hidden=true; } // SURGITOME-STUDY: bez ekranu kodu ankiety (zasłania atlas i przejmuje klawisze)
  return w; }
async function search(w, txt){ const q=w.document.getElementById('q'); q.value=txt; q.dispatchEvent(new w.Event('input')); const first=w.document.querySelector('#qres .qitem b'); const lbl=first?first.textContent:''; q.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter'})); await sleep(450); return lbl; }
const key=(w,k)=>w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:k,bubbles:true}));
(async()=>{
  let w=boot(); await sleep(300); const $=id=>w.document.getElementById(id), A=w.ANAT, B=A.BODY, CM=1/1.64, XI=B.LM.xiph[1], S=w.__sgTest.state();
  const card=()=>A.PROCS[S.an].id, vid=()=>A.PROCS[S.an].variants[S.vi||0].id, P=id=>A.PROCS.find(p=>p.id===id);
  const groups=()=>[...$('variants').querySelectorAll('.vaxis')], vbtn=(ax,val)=>$('variants').querySelector('.vbtn[data-ax="'+ax+'"][data-val="'+val+'"]');
  const pressed=()=>groups().map(g=>[...g.querySelectorAll('.vbtn')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.val).join('+')).join('|');
  async function click(b){ ok(!!b,'brak przycisku osi'); if(b) b.click(); await sleep(450); }
  async function toFrame(i){ const st=w.document.querySelector('.step[data-i="'+i+'"]'); if(st) st.click(); await sleep(450); }

  // --- karty: 3 zamiast 5, osie, identyfikatory wariantów, dawne id kart
  const BAR=A.PROCS.filter(p=>p.cat==='bar');
  ok(BAR.map(p=>p.id).join()==='sleeve,rygb,ds','kategoria Bariatria: '+BAR.map(p=>p.id));
  ok(BAR.map(p=>p.short).join('|')==='Rękawowa resekcja (sleeve)|Bypass|Dywersja żółciowo-trzustkowa','nazwy kart: '+BAR.map(p=>p.short).join('|'));
  ok(!P('oagb')&&!P('bpd'),'dawne karty oagb/bpd nadal są na liście');
  ok(JSON.stringify(A.ALIAS.oagb)==='["rygb","oagb"]'&&JSON.stringify(A.ALIAS.bpd)==='["ds","bpd"]','ANAT.ALIAS: '+JSON.stringify(A.ALIAS));
  const BY=P('rygb'), DY=P('ds');
  ok(!P('sleeve').axes&&P('sleeve').variants.length===1,'rękaw: karta bez zmian');
  ok(BY.axes.map(a=>a.id+':'+a.vals.map(q=>q.id).join('/')).join(' ')==='zesp:ry/oagb/sadis'&&BY.axes[0].name==='Zespolenie','bypass: oś '+JSON.stringify(BY.axes));
  ok(BY.variants.map(v=>v.id+'='+v.ax.zesp).join()==='rygb=ry,oagb=oagb,sadis=sadis'&&BY.refsByVariant,'bypass: warianty '+BY.variants.map(v=>v.id));
  ok(DY.axes.map(a=>a.id+':'+a.vals.map(q=>q.id).join('/')).join(' ')==='rodzaj:scop/bpdds'&&DY.axes[0].name==='Rodzaj','dywersja: oś '+JSON.stringify(DY.axes));
  ok(DY.variants.map(v=>v.id+'='+v.ax.rodzaj).join()==='bpd=scop,bpdds=bpdds','dywersja: warianty '+DY.variants.map(v=>v.id));
  // v.base: wspólne piśmiennictwo przełączenia dwunastniczego (BIB.P.ds) przy BPD-DS i SADI-S (od 16.12.2026 w karcie „Bypass”), Scopinaro — tylko własne (BIB.P.bpd)
  ok(BY.variants.find(v=>v.id==='sadis').base==='ds'&&!BY.variants.find(v=>v.id==='rygb').base,'bypass: v.base SADI-S '+BY.variants.map(v=>v.id+'='+v.base));
  ok(DY.refsByVariant&&DY.variants.map(v=>v.id+'='+(v.base||'-')).join()==='bpd=-,bpdds=ds','dywersja: v.base '+DY.variants.map(v=>v.id+'='+v.base));
  // dostęp: każdy wariant ma slajd „Dostęp” z własnym zestawem (przełączenie dwunastnicze — wspólny ACCESS.ds)
  const ACCV={sleeve:'sleeve',rygb:'rygb',oagb:'oagb',bpd:'bpd',bpdds:'ds',sadis:'ds'};
  BAR.forEach(p=>p.variants.forEach(v=>ok(v.access===ACCV[v.id],v.id+': klucz dostępu '+v.access)));

  // --- zestawy dostępów (dane ACCESS)
  const OPEN=['rygb','ds','bpd'], dist=(P,Q)=>Math.hypot(P.at[0]-Q.at[0],P.at[1]-Q.at[1]);
  ['sleeve','rygb','oagb','ds','bpd'].forEach(id=>{ const X=A.ACCESS[id]; ok(X&&X.lap,id+': brak dostępu laparoskopowego'); if(!X) return;
    ok(!!X.open===OPEN.includes(id),id+': dostęp otwarty '+(X.open?'oferowany':'nieoferowany'));
    ok(!!X.rob===(id!=='bpd'),id+': robot '+(X.rob?'oferowany':'nieoferowany'));
    ['open','lap','rob'].forEach(k=>{ const D=X[k]; if(!D) return;
      ok(D.title&&D.text&&D.short,id+'/'+k+': brak tytułu, opisu lub podpisu w oknie');
      (D.ports||[]).forEach((P,i)=>{ ok(Math.abs(P.at[0])<B.W(P.at[1])*0.92&&P.at[1]<XI&&P.at[1]>B.LM.pubis[1]+1.2,id+'/'+k+': port '+i+' poza powłokami brzucha');
        (D.ports||[]).forEach((Q,j)=>{ if(j>i) ok(dist(P,Q)>6*CM,id+'/'+k+': porty '+i+' i '+j+' bliżej niż 6 cm ('+(dist(P,Q)/CM).toFixed(1)+' cm)'); }); });
      const liver=(D.ports||[]).find(P=>/retraktor wątroby/.test(P.name));
      if(k!=='open') ok(liver&&Math.abs(liver.at[0])<0.5&&XI-liver.at[1]<3*CM,id+'/'+k+': retraktor wątroby nie pod wyrostkiem mieczykowatym'); });
    const L=X.lap, cam=L.ports[L.first], d15=(XI-cam.at[1])/CM;
    ok(cam&&/optyka/.test(cam.name)&&cam.mm===12&&cam.at[0]>0&&cam.at[0]<4*CM&&d15>12&&d15<18,id+': optyka nie ok. 15 cm poniżej wyrostka, na lewo ('+d15.toFixed(1)+' cm)');
    ok(L.ports.some(P=>P.mm===12&&Math.abs(P.at[0]-B.MCL)<1.5)&&L.ports.some(P=>P.mm===12&&Math.abs(P.at[0]+B.MCL)<1.5),id+': brak 12 mm w obu liniach środkowo-obojczykowych');
    ok(L.ports.length===(['ds','bpd'].includes(id)?6:5),id+': liczba trokarów '+L.ports.length);
    const R=X.rob; if(R){ const arms=R.ports.filter(P=>!P.assist).sort((a,b)=>a.at[0]-b.at[0]), rc=arms.find(P=>/kamera/.test(P.name)), as=R.ports.find(P=>P.assist&&/asystent/.test(P.name));
      ok(arms.length===4&&arms.every(P=>Math.abs(P.at[1]-arms[0].at[1])<0.05)&&R.line,id+': porty robota nie w jednej linii');
      arms.forEach((P,i)=>{ if(i){ const d=dist(P,arms[i-1])/CM; ok(d>=6&&d<=10.5,id+': odstęp portów robota '+d.toFixed(1)+' cm'); } });
      const d20=(XI-arms[0].at[1])/CM; ok(d20>16&&d20<21,id+': porty robota nie ok. 18–20 cm poniżej wyrostka ('+d20.toFixed(1)+' cm)');
      ok(rc&&rc.at[0]>0&&rc.at[0]<3*CM&&R.ports[R.first]===rc,id+': kamera robota nie nieco na lewo od linii pośrodkowej albo nie pierwsza');
      ok(arms.some(P=>P.mm===12&&/stapler/.test(P.name)&&P.at[0]>0),id+': brak portu 12 mm pod stapler po lewej');
      ok(as&&as.mm===12&&dist(as,rc)>8*CM&&arms.every(P=>dist(as,P)>8*CM),id+': port asystenta bliżej niż 8 cm od kamery lub ramienia'); }
    if(X.open){ const c=X.open.cuts[0]; ok(X.open.cuts.length===1&&c.pts.every(p=>Math.abs(p[0])<0.8)&&XI-c.pts[0][1]<1.5*CM,id+': cięcie nie pośrodkowe od wyrostka mieczykowatego'); }
  });

  // --- interfejs: rękaw — pierwszy kadr „Dostęp”, bez przycisku „Otwarty”; laparoskopia — 5 trokarów
  const btn=k=>w.document.querySelector('#acc .accopt[data-acc="'+k+'"]'), set=()=>[...'olr'].map((c,i)=>btn(['open','lap','rob'][i]).hidden?'-':c).join('');
  await search(w,'rękawowa resekcja');
  ok(w.__sgTest.frames()[0].k==='access'&&!$('acc').hidden,'rękaw: brak slajdu „Dostęp” albo okna wyboru');
  ok(set()==='-lr','rękaw: zły zestaw przycisków '+set());
  key(w,'1'); await sleep(200); w.__sgTest.at(-0.02);   // klawisze 1–4 — kolejne widoczne przyciski (w rękawie: 1 laparoskopia, 2 robot)
  const vis=st=>st.ports.filter(p=>p.g.visible).length, s1=w.__sgTest.model().access.sets;
  console.log('rękaw — laparoskopia, widoczne trokary:',vis(s1.lap),'| podpis:',$('capTitle').textContent);
  ok(s1.lap.g.visible&&vis(s1.lap)===5&&!s1.open,'rękaw: zły zestaw trokarów');
  $('accChange').click(); await sleep(100); key(w,'2'); await sleep(200); ok(w.localStorage.getItem('surgitome-dostep')==='rob','rękaw: klawisz 2 nie wybiera robota (drugiego widocznego przycisku)');
  key(w,'3'); await sleep(100); ok(w.localStorage.getItem('surgitome-dostep')==='rob','rękaw: klawisz 3 wybiera nieoferowany dostęp');

  // --- „Bypass” (16.12.2026 bez „żołądkowy”): jedna oś „Zespolenie”; zmiana osi zmienia wariant, kadr „Dostęp” — zestaw wariantu
  let lbl=await search(w,'Pomostowanie (bypass)'); ok(card()==='rygb'&&vid()==='rygb','wyszukanie „Pomostowanie (bypass)”: '+card()+'/'+vid()+' ('+lbl+')');
  ok(set()==='olr','RYGB: zły zestaw przycisków '+set());
  key(w,'1'); await sleep(300); await toFrame(4);
  ok($('variants').classList.contains('axes')&&groups().length===1&&groups()[0].querySelector('.vlabel').textContent==='Zespolenie','bypass: brak osi „Zespolenie”');
  ok(groups()[0].querySelectorAll('.vbtn').length===3&&pressed()==='ry','bypass: przyciski osi '+pressed());
  const gc=[]; w.goatcounter={count:o=>gc.push(o.path)};
  await click(vbtn('zesp','oagb')); ok(vid()==='oagb'&&pressed()==='oagb','bypass → OAGB: '+vid()+' '+pressed());
  await sleep(2200); ok(String(gc.pop()).replace(/^study\//,'')==='zabieg/rygb/oagb','ścieżka statystyk OAGB: '+gc);
  const refs=()=>$('pRefsList').textContent;
  ok(/Rutledge/.test(refs())&&!/Mason|Wittgrove/.test(refs()),'piśmiennictwo OAGB: '+refs().slice(0,200));
  await toFrame(0); ok(w.__sgTest.frames()[0].k==='access'&&!$('acc').hidden&&set()==='-lr','OAGB: kadr „Dostęp” '+set());
  key(w,'1'); await sleep(300); w.__sgTest.at(-0.02); const s4=w.__sgTest.model().access.sets;
  ok(s4.lap.g.visible&&vis(s4.lap)===5&&!s4.open,'OAGB: zły zestaw trokarów');
  for(const q of [['OAGB','oagb'],['jednozespoleniowy','oagb'],['RYGB','rygb']]){ lbl=await search(w,q[0]); ok(card()==='rygb'&&vid()===q[1],'wyszukanie „'+q[0]+'”: '+card()+'/'+vid()+' ('+lbl+')'); }
  ok(/Mason|Wittgrove/.test(refs())&&!/Rutledge/.test(refs()),'piśmiennictwo RYGB: '+refs().slice(0,200));

  // --- „Dywersja żółciowo-trzustkowa”: oś „Rodzaj”; Scopinaro bez robota, otwarty — cięcie; BPD-DS i SADI-S — robot 6 portów
  lbl=await search(w,'Scopinaro'); await sleep(300); ok(card()==='ds'&&vid()==='bpd','wyszukanie „Scopinaro”: '+card()+'/'+vid()+' ('+lbl+')');
  ok(set()==='ol-','BPD Scopinaro: zły zestaw przycisków '+set());
  const DS1993=/New Type of Gastrectomy/;   // marceau1993 — wspólna pozycja DS (BIB.P.ds)
  ok(/Scopinaro N/.test(refs())&&/Parrott/.test(refs())&&!DS1993.test(refs())&&!/Sánchez-Pernaute|Hess DS/.test(refs()),'piśmiennictwo Scopinaro (tylko własne): '+refs().slice(0,240));
  key(w,'1'); await sleep(300); w.__sgTest.at(-0.02); const s2=w.__sgTest.model().access.sets.open;
  ok(s2.g.visible&&s2.cuts.length===1&&s2.cuts[0].wm.visible,'BPD: brak cięcia pośrodkowego');
  await toFrame(4); ok(groups().length===1&&groups()[0].querySelector('.vlabel').textContent==='Rodzaj'&&groups()[0].querySelectorAll('.vbtn').length===2&&pressed()==='scop','dywersja: oś „Rodzaj” '+pressed());
  // SADI-S (16.12.2026) w karcie „Bypass”, oś „Zespolenie”
  lbl=await search(w,'SADI-S'); await sleep(300); ok(card()==='rygb'&&vid()==='sadis','wyszukanie „SADI-S”: '+card()+'/'+vid()+' ('+lbl+')');
  await toFrame(4); ok(pressed()==='sadis','bypass → SADI-S: '+pressed());
  ok(/Sánchez-Pernaute/.test(refs())&&/Parrott/.test(refs())&&DS1993.test(refs())&&!/Scopinaro N|Hess DS/.test(refs()),'piśmiennictwo SADI-S (wspólne DS + wariantu)');
  await toFrame(0); ok(set()==='olr','SADI-S: zły zestaw przycisków w kadrze „Dostęp” '+set());
  key(w,'3'); await sleep(300); w.__sgTest.at(-0.02); let s3=w.__sgTest.model().access.sets.rob;
  ok(s3.g.visible&&vis(s3)===6,'SADI-S: zły zestaw portów robota');
  lbl=await search(w,'BPD-DS'); await sleep(300); ok(card()==='ds'&&vid()==='bpdds','wyszukanie „BPD-DS”: '+card()+'/'+vid()+' ('+lbl+')');
  key(w,'3'); await sleep(300); w.__sgTest.at(-0.02); s3=w.__sgTest.model().access.sets.rob;
  console.log('BPD-DS — robot, widoczne porty:',vis(s3)); ok(s3.g.visible&&vis(s3)===6,'BPD-DS: zły zestaw portów robota');
  ok(/Hess DS/.test(refs())&&DS1993.test(refs())&&!/Scopinaro N|Sánchez-Pernaute/.test(refs()),'piśmiennictwo BPD-DS (wspólne DS + wariantu): '+refs().slice(0,240));
  // przełączenie z wariantu z robotem na Scopinaro (bez robota) — okno wyboru bez robota, bez błędów
  await toFrame(4); await click(vbtn('rodzaj','scop')); ok(vid()==='bpd','dywersja → Scopinaro: '+vid()); ok(!DS1993.test(refs()),'Scopinaro po zmianie osi: wspólna pozycja DS'); await toFrame(0); ok(set()==='ol-','Scopinaro po zmianie osi: '+set());

  // --- endoskopia (autor 11.12.2026): Scopinaro, BPD-DS i SADI-S — druga droga „Kanał wspólny” z napisem końcowym; w SADI-S ta sama nazwa
  //     w oknie wyboru i na pasku u góry (dawniej okno: „Pętla odprowadzająca”). Gastroenterostomia, OAGB, RYGB — inne kategorie, tu nie sprawdzane.
  { const find=id=>{ for(let i=0;i<A.PROCS.length;i++){ const j=A.PROCS[i].variants.findIndex(v=>v.id===id); if(j>=0) return [i,j]; } return [-1,-1]; };
    const CCE='Kanał wspólny — dalej poza zakresem modelu', frame=()=>sleep(60);
    for(const id of ['bpd','bpdds','sadis']){ const [i,j]=find(id), b=A.PROCS[i].variants[j].routePost.branches;
      ok(b.length===2&&b[1].label==='Kanał wspólny'&&b[1].endText===CCE&&b[0].endText==='Brodawka Vatera w polu widzenia',id+': drogi '+b.map(x=>x.label+' / '+x.endText).join(' | '));
      ok(b[1].steps.length===1&&b[1].steps[0].obj===(id==='sadis'?'eff':'cc')&&!('to' in b[1].steps[0]),id+': droga „dalej w dół” zmieniona: '+JSON.stringify(b[1].steps)); }
    const [i,j]=find('sadis'); w.__sgTest.open(i,j,0); const fe=w.__sgTest.frames().findIndex(f=>f.kind==='endo'); w.__sgTest.open(i,j,fe); await frame();
    const RS=w.__sgTest.model().routes.post, sc=$('scrub');
    sc.dispatchEvent(new w.Event('pointerdown')); sc.value=String(Math.round(RS.list[0].prefixS/RS.list[0].total*1000)-20); sc.dispatchEvent(new w.Event('input')); sc.dispatchEvent(new w.Event('change'));
    $('btnPlay').click(); for(let k=0;k<80&&$('choice').hidden;k++) await frame();
    const cb=[...$('choiceBtns').querySelectorAll('.choicebtn b')].map(x=>x.textContent);
    ok(!$('choice').hidden&&cb.join('|')==='Pętla doprowadzająca|Kanał wspólny','SADI-S: okno wyboru drogi „'+cb.join('|')+'”');
    const bt=$('choiceBtns').querySelectorAll('.choicebtn'); if(bt[1]) bt[1].click(); await frame();
    sc.dispatchEvent(new w.Event('pointerdown')); sc.value='998'; sc.dispatchEvent(new w.Event('input')); sc.dispatchEvent(new w.Event('change')); await frame(); await frame();
    ok($('hudSeg').textContent==='Kanał wspólny','SADI-S: pasek u góry na końcu drugiej drogi „'+$('hudSeg').textContent+'”');
    ok(!$('hudEnd').hidden&&$('hudEnd').textContent===CCE,'SADI-S: napis końcowy „'+$('hudEnd').textContent+'” (ukryty: '+$('hudEnd').hidden+')'); }

  // --- ulubione zapisane pod dawnym id
  w=boot({fav:['oagb','bpd','sleeve']}); await sleep(300);
  w.document.querySelector('#cats .catfav').click(); await sleep(450);
  const favTabs=[...w.document.querySelectorAll('#tabs .tab span:first-child')].map(s=>s.textContent);
  ok(favTabs.join('|')==='Bypass|Dywersja żółciowo-trzustkowa|Rękawowa resekcja (sleeve)','ulubione po scaleniu kart: '+favTabs.join('|'));

  // --- EN
  w=boot({lang:'en'}); await sleep(300); await search(w,'sleeve gastrectomy'); key(w,'1'); await sleep(200);
  const te=w.document.getElementById('capTitle').textContent, tx=w.document.getElementById('capText').textContent;
  console.log('EN:',te,'|',tx.slice(0,60)); ok(te==='Laparoscopic approach'&&!/[ąćęłńóśźż]/i.test(tx),'EN: opis dostępu nieprzetłumaczony');
  const tabsEn=[...w.document.querySelectorAll('#tabs .tab span:first-child')].map(s=>s.textContent);
  ok(tabsEn.includes('Bypass')&&tabsEn.includes('Biliopancreatic diversion'),'EN: nazwy kart '+tabsEn.join('|'));
  await search(w,'SADI-S'); { const st=w.document.querySelector('.step[data-i="4"]'); if(st) st.click(); await sleep(450); }
  const lab=[...w.document.querySelectorAll('#variants .vlabel')].map(x=>x.textContent).join('|'), vb=[...w.document.querySelectorAll('#variants .vbtn')].map(x=>x.textContent+(x.title?' ('+x.title+')':'')).join('|');
  console.log('EN oś:',lab,'|',vb); ok(lab==='Anastomosis'&&!/[ąćęłńóśźż]/i.test(vb),'EN: oś bypassu (SADI-S) nieprzetłumaczona: '+lab+' '+vb);
  console.log('errors',JSON.stringify(errs.concat(fails))); process.exit(0);
})();
