// SURGITOME-STUDY — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// Lista pozycji ankiety (ST_IDS, schemat 3) a karty atlasu: te same karty, w kolejności widocznej w nawigacji (kategoria → podgrupa → karta),
// bez kategorii „Badania”; moduły dydaktyczne: liver, zakres. Po scaleniu nowej wersji atlasu ten test wskaże karty dodane lub usunięte —
// wtedy popraw ST_IDS (src/app/12-badanie.js), listy w tools/analiza_ankiety.py, panelu autora i automacie ankiet, liczby w tekstach.
const {boot,sleep}=require('./badanie_boot.js');
const fails=[]; function ok(c,m){ if(!c) fails.push(m); }
(async()=>{
  const b=boot({k:'TEST23'}); const {w}=b; await sleep(600);
  const A=w.ANAT, items=w.__sgStudy.items, procs=A.PROCS.map(p=>p.id);
  ok(items.length===42,'pozycji: '+items.length);
  const added=procs.filter(id=>items.indexOf(id)<0), removed=items.filter(id=>procs.indexOf(id)<0);
  ok(!added.length,'karty atlasu spoza ankiety (dopisz do ST_IDS): '+added.join(', '));
  ok(!removed.length,'pozycje ankiety bez karty w atlasie: '+removed.join(', '));
  ok(JSON.stringify(items)===JSON.stringify(procs),'kolejność pozycji ≠ kolejność kart: '+items.filter((id,k)=>procs[k]!==id).join(','));
  // kolejność kart = nawigacja: kategorie w kolejności ANAT.CATS, w kategorii — podgrupy ANAT.SUBS
  const catOrder=A.CATS.map(c=>c.id), seenCats=[]; A.PROCS.forEach(p=>{ if(seenCats[seenCats.length-1]!==p.cat) seenCats.push(p.cat); });
  ok(JSON.stringify(seenCats)===JSON.stringify(catOrder),'karty nie są pogrupowane jak kategorie: '+seenCats.join(','));
  Object.keys(A.SUBS||{}).forEach(cat=>{ const flat=[].concat(...A.SUBS[cat].map(g=>g.ids)).filter(id=>procs.indexOf(id)>=0), inCat=A.PROCS.filter(p=>p.cat===cat).map(p=>p.id);
    ok(JSON.stringify(inCat.slice(0,flat.length))===JSON.stringify(flat),'podgrupy '+cat+': '+inCat.join(',')+' ≠ '+flat.join(',')); });
  ok(!A.CATS.some(c=>c.id==='trials')&&!A.PROCS.some(p=>p.cat==='trials'||p.split),'badania w ankiecie');
  const mods=A.PROCS.filter(p=>['liver','zakres'].indexOf(p.id)>=0).map(p=>p.id); ok(mods.length===2,'moduły dydaktyczne: '+mods.join(','));
  // nagłówek pozycji w panelu: moduły oznaczone, numeracja 1…42
  const P=w.__sgStudy.payload(); ok(P&&P.schema===3&&P.items.length===42&&P.items.filter(x=>x.kind==='module').map(x=>x.id).join(',')==='liver,zakres','payload: '+(P&&P.schema));
  ok(P&&P.items.every((x,k)=>x.n===k+1&&x.id===items[k]),'numeracja pozycji w payloadzie');
  ok(P&&P.version.base==='v1.2.0','wersja: '+(P&&JSON.stringify(P.version)));
  console.log('pozycje ankiety = karty atlasu ('+items.length+'), kolejność nawigacji, moduły, schemat 3');
  console.log('errors',JSON.stringify(b.errs.concat(fails))); process.exit(0);
})();
