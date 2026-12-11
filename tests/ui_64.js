// SURGITOME — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// Osie wariantów (karta = jedna operacja, warianty wybierane w osiach „Zakres” × „Zespolenie”): dane kart (hemikolektomia prawa 2 × 2 z nowym wariantem
// „poszerzona + FEEA”, jedna karta „Kolektomia” zamiast ira/ipaa/tcei), rzędy przycisków z etykietą osi w pasku wariantów, kombinacja bez wariantu wyszarzona
// i niedostępna, najbliższa istniejąca po zmianie osi, karty bez osi bez zmian, „dalej/wstecz” przez warianty, wyszukiwarka (IPAA, IRA, zbiornik J),
// ulubione zapisane pod dawnym id, identyfikatory wariantów i ścieżki statystyk, piśmiennictwo wariantu w karcie scalonej, menu na telefonie, EN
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
  let w=boot(); await sleep(300); const $=id=>w.document.getElementById(id), A=w.ANAT, S=w.__sgTest.state();
  const card=()=>A.PROCS[S.an].id, vid=()=>A.PROCS[S.an].variants[S.vi||0].id;
  const groups=()=>[...$('variants').querySelectorAll('.vaxis')];
  const btn=(ax,val)=>$('variants').querySelector('.vbtn[data-ax="'+ax+'"][data-val="'+val+'"]');
  const pressed=()=>groups().map(g=>[...g.querySelectorAll('.vbtn')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.val).join('+')).join('|');
  const disabled=()=>[...$('variants').querySelectorAll('.vbtn:disabled')].map(b=>b.dataset.val).sort().join(',');
  async function click(b){ ok(!!b,'brak przycisku osi'); if(b) b.click(); await sleep(450); }
  // przejście z kadru „Dostęp” do kadru z animacją (pasek wariantów widoczny)
  async function toFrame(i){ const st=w.document.querySelector('.step[data-i="'+i+'"]'); if(st) st.click(); await sleep(450); }

  // --- dane: osie, identyfikatory wariantów, scalone karty
  const P=id=>A.PROCS.find(p=>p.id===id);
  ok(!P('ipaa')&&!P('tcei'),'dawne karty ipaa/tcei nadal są na liście');
  ok(JSON.stringify(A.ALIAS.ipaa)==='["ira","ipaa"]'&&JSON.stringify(A.ALIAS.tcei)==='["ira","stc"]','ANAT.ALIAS: '+JSON.stringify(A.ALIAS));   // inne karty scalone (np. bariatria) — ui_63
  const RH=P('rh'), KOL=P('ira');
  ok(RH&&RH.axes&&RH.variants.map(v=>v.id).join()==='rh-iso,rh-anti,rh-ext,rh-ext-anti','hemikolektomia prawa: warianty '+(RH&&RH.variants.map(v=>v.id)));
  ok(RH.axes.map(a=>a.id+':'+a.vals.map(q=>q.id).join('/')).join(' ')==='zakres:typ/posz zesp:izo/feea','hemikolektomia prawa: osie');
  ok(KOL&&KOL.short==='Kolektomia'&&KOL.cat==='colon'&&KOL.variants.map(v=>v.id).join()==='ira,stc,ipaa,pce','Kolektomia: warianty '+(KOL&&KOL.variants.map(v=>v.id)));
  ok(KOL.axes.map(a=>a.id+':'+a.vals.map(q=>q.id).join('/')).join(' ')==='zakres:sub/prokto zesp:ira/ipaa/endi','Kolektomia: osie');
  ok(KOL.variants.map(v=>v.ax.zakres+'+'+v.ax.zesp).join()==='sub+ira,sub+endi,prokto+ipaa,prokto+endi','Kolektomia: kombinacje');
  ok(A.SUBS.colon[0].ids.includes('ira')&&!A.SUBS.colon[1].ids.includes('ipaa'),'Kolektomia nie w podgrupie „Kolektomie”');
  // nowy wariant: poszerzona + FEEA — zamknięcie poprzeczne staplerem (TA), bez szwu otworu; dostęp, krezka, guz jak w poszerzonej
  const X=RH.variants[3]; ok(X.marks.some(m=>m.name==='Zamknięcie poprzeczne końców (TA)')&&!X.marks.some(m=>m.name==='Zamknięcie otworu po staplerze'),'poszerzona FEEA: brak zamknięcia TA');
  ok(X.anastTools.length===2&&X.anastTools.every(t=>t.type==='gia'),'poszerzona FEEA: narzędzia zespolenia '+X.anastTools.map(t=>t.type));
  ok(X.access==='rh-ext-anti'&&A.ACCESS['rh-ext-anti'].lap===A.ACCESS['rh-ext'].lap,'poszerzona FEEA: dostęp');
  ok(X.cutTools.some(t=>t.type==='meso'||t.mode==='ext'||/meso/i.test(t.type||''))&&typeof X.adapt==='function'&&X.tumour,'poszerzona FEEA: krezka/guz');
  const XA=X.adapt(0.36); ok(XA&&XA.id==='rh-ext-anti'&&XA.vshort===X.vshort,'poszerzona FEEA: linie cięcia dopasowane do guza');
  // dawny dostęp „tcei” należy teraz do wariantu stc; IRA/IPAA z krezką, ileostomie bez
  ok(KOL.variants.map(v=>v.access).join()==='ira,stc,ipaa,pce','Kolektomia: klucze dostępu '+KOL.variants.map(v=>v.access));

  // --- komputer: hemikolektomia prawa — dwa rzędy osi z etykietami, pełna siatka 2 × 2
  await search(w,'hemikolektomia prawa'); await toFrame(4);
  ok(card()==='rh'&&vid()==='rh-iso','wyszukanie hemikolektomii prawej: '+card()+'/'+vid());
  ok($('variants').classList.contains('axes')&&!$('variants').hidden&&!$('ctxRow').hidden,'pasek osi niewidoczny');
  ok(groups().map(g=>g.querySelector('.vlabel').textContent).join('|')==='Zakres|Zespolenie','etykiety osi: '+groups().map(g=>g.querySelector('.vlabel').textContent));
  ok(groups().map(g=>g.querySelectorAll('.vbtn').length).join()==='2,2','liczba przycisków w osiach');
  ok(pressed()==='typ|izo'&&disabled()==='','start: '+pressed()+' wyłączone: '+disabled());
  ok(!$('variants').textContent.includes('Wariant:'),'karta z osiami pokazuje płaską listę „Wariant:”');
  ok($('capNum').textContent.includes('Typowa, izoperystaltyczne'),'nagłówek kadru: '+$('capNum').textContent);
  const fr0=S.frame;
  await click(btn('zakres','posz')); ok(vid()==='rh-ext'&&pressed()==='posz|izo','Poszerzona: '+vid()+' '+pressed());
  ok(S.frame===fr0,'zmiana osi nie zostawia bieżącego kadru');
  await click(btn('zesp','feea')); ok(vid()==='rh-ext-anti'&&pressed()==='posz|feea','Poszerzona + FEEA: '+vid());
  await click(btn('zakres','typ')); ok(vid()==='rh-anti'&&pressed()==='typ|feea','Typowa + FEEA: '+vid());
  ok(btn('zakres','posz').title==='Z usunięciem ok. 2/3 poprzecznicy','podpowiedź wartości osi');

  // --- statystyki: ścieżka zabieg/<id karty>/<id wariantu> bez zmian
  const gc=[]; w.goatcounter={count:o=>gc.push(o.path)};
  await click(btn('zakres','posz')); await sleep(2200);
  ok(String(gc.pop()).replace(/^study\//,'')==='zabieg/rh/rh-ext-anti','ścieżka statystyk wariantu: '+gc);

  // --- Kolektomia: wyszukanie „IPAA” → karta Kolektomia z wariantem IPAA; IRA niedostępne przy proktokolektomii
  let lbl=await search(w,'IPAA'); await toFrame(4);
  ok(card()==='ira'&&vid()==='ipaa','„IPAA” nie otwiera Kolektomii z IPAA: '+card()+'/'+vid()+' ('+lbl+')');
  ok(lbl==='Kolektomia — Proktokolektomia, IPAA','etykieta wyniku „IPAA”: '+lbl);
  ok(pressed()==='prokto|ipaa'&&disabled()==='ira','Proktokolektomia: '+pressed()+' wyłączone: '+disabled());
  ok(btn('zesp','ira').disabled&&btn('zesp','ira').title==='Brak takiego połączenia','IRA przy proktokolektomii nie jest wyszarzone');
  btn('zesp','ira').click(); await sleep(300); ok(vid()==='ipaa','kliknięcie wyszarzonej wartości zmieniło wariant');
  await sleep(2200); ok(String(gc.pop()).replace(/^study\//,'')==='zabieg/ira/ipaa','ścieżka statystyk IPAA: '+gc);
  // zmiana zakresu: IPAA nie istnieje przy subtotalnej → najbliższa (IRA, remis z ileostomią — wcześniejsza na liście)
  await click(btn('zakres','sub')); ok(vid()==='ira'&&pressed()==='sub|ira'&&disabled()==='ipaa','Subtotalna po IPAA: '+vid()+' '+pressed()+' / '+disabled());
  await click(btn('zesp','endi')); ok(vid()==='stc'&&pressed()==='sub|endi','Subtotalna + ileostomia: '+vid());
  await click(btn('zakres','prokto')); ok(vid()==='pce'&&pressed()==='prokto|endi','Proktokolektomia + ileostomia (bez zmiany drugiej osi): '+vid());
  // piśmiennictwo: w karcie scalonej tylko pozycje wariantu (bez pozycji tylko o IRA, np. Alavi 2024, przy proktokolektomii)
  const refs=()=>$('pRefsList').textContent;
  ok(/Brooke/.test(refs())&&!/Alavi|Utsunomiya/.test(refs()),'piśmiennictwo proktokolektomii z ileostomią');
  await click(btn('zesp','ipaa')); ok(/Utsunomiya/.test(refs())&&!/Alavi/.test(refs()),'piśmiennictwo IPAA zawiera pozycje IRA: '+refs().slice(0,300));
  await click(btn('zakres','sub')); ok(vid()==='ira'&&/Alavi/.test(refs())&&!/Utsunomiya/.test(refs()),'piśmiennictwo IRA');

  // --- „dalej” / „wstecz” przez warianty jak dotąd (kolejność listy wariantów)
  const an=S.an, FRn=()=>w.__sgTest.frames().length;
  w.__sgTest.open(an,0,FRn()-1); await sleep(200); w.__sgTest.at(99);
  for (let k=0;k<4&&vid()==='ira';k++){ key(w,'ArrowRight'); await sleep(500); }   // ostatni kadr TK: pierwsze naciśnięcie uruchamia przejazd
  ok(S.an===an&&vid()==='stc','„dalej” po ostatnim kadrze IRA nie przechodzi do kolejnego wariantu: '+vid());
  ok(pressed()==='sub|endi','przyciski osi po „dalej”: '+pressed());
  w.__sgTest.open(an,1,1); await sleep(200); key(w,'ArrowLeft'); await sleep(500); key(w,'Escape'); await sleep(300);   // kadr 1 → „Dostęp” (okno wyboru: Esc)
  key(w,'ArrowLeft'); await sleep(500);
  ok(vid()==='ira'&&S.frame===FRn()-1,'„wstecz” z pierwszego kadru wariantu nie wraca do poprzedniego: '+vid()+' kadr '+S.frame);

  // --- wyszukiwarka: inne nazwy wariantów i dawnych kart
  for (const [q,v] of [['IRA','ira'],['zbiornik J','ipaa'],['subtotalna ileostomia','stc'],['proktokolektomia ileostomia','pce'],['poszerzona FEEA','rh-ext-anti']]) {
    lbl=await search(w,q); ok(vid()===v,'wyszukanie „'+q+'”: '+card()+'/'+vid()+' ('+lbl+')'); }

  // --- karty bez osi bez zmian (hemikolektomia lewa: płaska lista „Wariant:”)
  await search(w,'hemikolektomia lewa'); await toFrame(4);
  ok(!$('variants').classList.contains('axes')&&$('variants').querySelector('.vlabel').textContent==='Wariant:'&&$('variants').querySelectorAll('.vbtn').length===3,'karta bez osi zmieniła wygląd');

  // --- ulubione zapisane pod dawnym id → nowa karta (bez duplikatów)
  w=boot({fav:['ipaa','tcei','rh']}); await sleep(300);
  w.document.querySelector('#cats .catfav').click(); await sleep(450);
  const favTabs=[...w.document.querySelectorAll('#tabs .tab span:first-child')].map(s=>s.textContent);
  ok(favTabs.join('|')==='Kolektomia|Hemikolektomia prawa','ulubione po scaleniu kart: '+favTabs.join('|'));

  // --- EN: nazwy osi i wartości
  w=boot({lang:'en'}); await sleep(300); const $e=id=>w.document.getElementById(id);
  await search(w,'right hemicolectomy'); { const st=w.document.querySelector('.step[data-i="4"]'); if(st) st.click(); await sleep(450); }
  const ge=[...$e('variants').querySelectorAll('.vaxis')];
  ok(ge.map(g=>g.querySelector('.vlabel').textContent).join('|')==='Extent|Anastomosis','EN: etykiety osi '+ge.map(g=>g.querySelector('.vlabel').textContent));
  ok(ge.map(g=>[...g.querySelectorAll('.vbtn')].map(b=>b.textContent).join('/')).join('|')==='Standard/Extended|Isoperistaltic/Antiperistaltic (FEEA)','EN: wartości '+ge.map(g=>g.textContent));
  ok(w.document.getElementById('capNum').textContent.includes('Standard, isoperistaltic'),'EN: nagłówek kadru '+w.document.getElementById('capNum').textContent);

  // --- telefon: ten sam wybór w menu (sekcja na oś), menu zostaje otwarte
  w=boot({mobile:true}); await sleep(300); const $m=id=>w.document.getElementById(id), Sm=w.__sgTest.state(), vm=()=>w.ANAT.PROCS[Sm.an].variants[Sm.vi||0].id;
  $m('mMenuBtn').click(); await sleep(100);
  { const q=$m('mq'); q.value='IPAA'; q.dispatchEvent(new w.Event('input')); q.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter'})); await sleep(450); }   // wyszukiwarka w menu
  ok(vm()==='ipaa'&&$m('mMenu').hidden,'telefon: wyszukanie „IPAA” w menu '+vm());
  $m('mMenuBtn').click(); await sleep(100);
  const heads=[...$m('mMenuBody').querySelectorAll('h4')].map(h=>h.textContent);
  ok(heads.includes('Zakres')&&heads.includes('Zespolenie')&&!heads.includes('Wariant'),'telefon: sekcje osi w menu '+heads.join('|'));
  const mb=(ax,val)=>$m('mMenuBody').querySelector('.mchip[data-ax="'+ax+'"][data-val="'+val+'"]');
  ok(mb('zesp','ira')&&mb('zesp','ira').disabled&&mb('zakres','prokto').getAttribute('aria-pressed')==='true','telefon: IRA niedostępne przy proktokolektomii');
  mb('zakres','sub').click(); await sleep(450);
  ok(vm()==='ira'&&!$m('mMenu').hidden&&mb('zakres','sub').getAttribute('aria-pressed')==='true','telefon: zmiana zakresu w menu '+vm());
  mb('zesp','endi').click(); await sleep(450); ok(vm()==='stc','telefon: zmiana zespolenia w menu '+vm());
  ok($m('mProcName').textContent==='Kolektomia — Subtotalna, ileostomia końcowa','telefon: nagłówek '+$m('mProcName').textContent);

  // --- kształty osi z zatwierdzonego układu (7.12.2026): jedna oś; oś rzadka („nie dotyczy” — wiersz ukryty); oś z jedną dostępną wartością (widoczna, reszta wyszarzona)
  w=boot(); await sleep(300);
  { const A2=w.ANAT, thr=p=>{ try{ A2.checkAxes(p); return ''; }catch(e){ return e.message; } }, V=(id,ax)=>({id,ax});
    const OP={id:'op',name:'Operacja',vals:[{id:'il',name:'Ivor Lewis'},{id:'mck',name:'McKeown'},{id:'th',name:'Przezrozworowa'}]}, ZE={id:'zesp',name:'Zespolenie',vals:[{id:'eb',name:'Koniec-do-boku'},{id:'bb',name:'Bok-do-boku'}]};
    ok(thr({id:'t1',axes:[{id:'d',name:'D',vals:[{id:'a',name:'A'},{id:'b',name:'B'},{id:'c',name:'C'}]}],variants:[V('a',{d:'a'}),V('b',{d:'b'}),V('c',{d:'c'})]})==='','checkAxes: jedna oś odrzucona');
    ok(thr({id:'t2',axes:[OP,ZE],variants:[V('a',{op:'il',zesp:'eb'}),V('b',{op:'il',zesp:'bb'}),V('c',{op:'mck',zesp:'eb'}),V('d',{op:'th'})]})==='','checkAxes: oś rzadka odrzucona');
    ok(/pierwszej osi/.test(thr({id:'t3',axes:[OP,ZE],variants:[V('a',{zesp:'eb'})]})),'checkAxes: brak wartości pierwszej osi przepuszczony');
    ok(/nieznana wartość/.test(thr({id:'t4',axes:[OP],variants:[V('a',{op:'x'})]})),'checkAxes: nieznana wartość przepuszczona');
    ok(/nieznana oś/.test(thr({id:'t5',axes:[OP],variants:[V('a',{op:'il',zz:'x'})]})),'checkAxes: nieznana oś przepuszczona');
    ok(/powtórzone/.test(thr({id:'t6',axes:[OP,ZE],variants:[V('a',{op:'th'}),V('b',{op:'th'})]})),'checkAxes: powtórzone połączenie przepuszczone');
    ok(/bez wartości osi/.test(thr({id:'t7',axes:[OP,ZE],variants:[V('a',{op:'il',zesp:'eb'}),V('b',{op:'il'})]})),'checkAxes: wariant nieosiągalny przyciskami przepuszczony');
  }
  // osie dopisane w teście do kart „Resekcja odbytnicy” (2 osie: a+x, a+y, b — bez drugiej osi, c+x — jedna wartość) i „Hemikolektomia lewa” (jedna oś)
  const SHAPE=w=>{ const A2=w.ANAT, AR=A2.PROCS.find(p=>p.id==='ar'), LH=A2.PROCS.find(p=>p.id==='lh');
    AR.axes=[{id:'op',name:'Zakres',vals:[{id:'a',name:'Typowa'},{id:'b',name:'Poszerzona'},{id:'c',name:'Subtotalna'}]},{id:'z',name:'Zespolenie',vals:[{id:'x',name:'IRA'},{id:'y',name:'IPAA'}]}];
    [{op:'a',z:'x'},{op:'a',z:'y'},{op:'b'},{op:'c',z:'x'}].forEach((ax,k)=>AR.variants[k].ax=ax); A2.checkAxes(AR);
    LH.axes=[{id:'z',name:'Zespolenie',vals:[{id:'e',name:'IRA'},{id:'i',name:'IPAA'},{id:'f',name:'Ileostomia końcowa'}]}];
    ['e','i','f'].forEach((x,k)=>LH.variants[k].ax={z:x}); A2.checkAxes(LH); return [AR,LH]; };
  { const [AR,LH]=SHAPE(w), S2=w.__sgTest.state(), vk=()=>S2.vi||0;
    await search(w,'resekcja odbytnicy'); await toFrame(4);
    ok(w.ANAT.PROCS[S2.an]===AR&&vk()===0,'kształty: otwarcie resekcji odbytnicy');
    ok(groups().map(g=>g.querySelector('.vlabel').textContent).join('|')==='Zakres|Zespolenie'&&pressed()==='a|x'&&disabled()==='','kształty: start '+pressed()+' / '+disabled());
    await click(btn('op','b')); ok(vk()===2&&groups().length===1&&pressed()==='b','oś „nie dotyczy” nie ukryta: '+vk()+' '+groups().length+' '+pressed());
    await click(btn('op','c')); ok(vk()===3&&groups().length===2&&pressed()==='c|x'&&disabled()==='y','oś z jedną wartością: '+vk()+' '+pressed()+' / '+disabled());
    await click(btn('op','a')); ok(vk()===0,'powrót z jednej wartości: '+vk());
    await click(btn('z','y')); await click(btn('op','b')); await click(btn('op','a')); ok(vk()===0&&pressed()==='a|x','powrót z osi „nie dotyczy” — najbliższy pierwszy: '+vk()+' '+pressed());
    await search(w,'hemikolektomia lewa'); await toFrame(4);
    ok(w.ANAT.PROCS[S2.an]===LH&&groups().length===1&&groups()[0].querySelector('.vlabel').textContent==='Zespolenie'&&groups()[0].querySelectorAll('.vbtn').length===3,'jedna oś: '+groups().length);
    await click(btn('z','f')); ok(vk()===2&&pressed()==='f','jedna oś — kliknięcie: '+vk()+' '+pressed());
  }
  w=boot({mobile:true}); await sleep(300);
  { const [AR]=SHAPE(w), $m=id=>w.document.getElementById(id), S2=w.__sgTest.state(), vk=()=>S2.vi||0;
    $m('mMenuBtn').click(); await sleep(100);
    { const q=$m('mq'); q.value='resekcja odbytnicy'; q.dispatchEvent(new w.Event('input')); q.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter'})); await sleep(450); }
    $m('mMenuBtn').click(); await sleep(100);
    const heads=()=>[...$m('mMenuBody').querySelectorAll('h4')].map(h=>h.textContent), mb=(ax,val)=>$m('mMenuBody').querySelector('.mchip[data-ax="'+ax+'"][data-val="'+val+'"]');
    ok(w.ANAT.PROCS[S2.an]===AR&&heads().includes('Zakres')&&heads().includes('Zespolenie'),'telefon, kształty: sekcje '+heads().join('|'));
    mb('op','b').click(); await sleep(450); ok(vk()===2&&!$m('mMenu').hidden&&heads().includes('Zakres')&&!heads().includes('Zespolenie'),'telefon: oś „nie dotyczy” nie ukryta '+heads().join('|'));
    mb('op','c').click(); await sleep(450); ok(vk()===3&&heads().includes('Zespolenie')&&mb('z','y').disabled&&mb('z','x').getAttribute('aria-pressed')==='true','telefon: oś z jedną wartością');
  }

  console.log('błędy JS:',errs.length?errs.slice(0,3):'brak');
  console.log('errors',JSON.stringify(fails.concat(errs))); process.exit(0);
})().catch(e=>{ console.log('errors',JSON.stringify(fails.concat(errs,[String(e&&e.stack||e)]))); process.exit(1); });
