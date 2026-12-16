// SURGITOME — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// GCM (General CT Model, ogólny model TK) — wspólne narzędzie przekrojów (src/core/17-tk.js, ANAT.CT; rysowanie src/app/03-tk.js; docs/TECHNICAL.md „GCM — ogólny model TK”).
// Dla każdego zabiegu z kadrem TK (także przepukliny: M.ctCustom — ściana z modelu powłok, 12-przepukliny.js) na poziomach co 2,5 j. od góry do dołu zakresu:
//  · narządy modelu i narządy tła leżą w jamie ciała — wewnątrz mięśni ściany (poza stomią i drenem/rurką, które przechodzą przez powłoki),
//  · krążki narządów modelu wypełnione jego kodem (pokrycie ≥ 98% na poziomie, ≥ 99,5% w zabiegu) — tło nie wchodzi w narządy modelu,
//  · ściana ciągła: warstwa mięśni wokół całego obwodu, skóra na zewnątrz,
//  · zakres przewijania kończy się na kroczu (nie schodzi pod ciało),
//  · dno żołądka pod przeponą: nad najwyższym punktem obiektów żołądka modelu (P.dome.objs — bez przewodu w klatce po esofagektomii) nie ma płuca,
//  · przepukliny: przekrój ze wspólnego narzędzia, na poziomie środka ubytku worek z pętlami jelita (kontrast), powięź, uwypuklenie skóry.
// Do tego przewijanie przeciągnięciem: myszą (pointer) i palcem (touch) — ruch w dół obniża poziom, w górę podnosi.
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
  const w=boot(); await sleep(300); const A=w.ANAT, X=w.__sgTest, CT=A.CT, K=CT.K, LEG=CT.LEG;
  const isBg=new Uint8Array(256); LEG.forEach((L,c)=>{ if(L.kind==='bg') isBg[c]=1; });
  let nProc=0, nHw=0, nSl=0, tMax=0, nDome=0; const cov=[];
  A.PROCS.forEach((P,pi)=>{ if(P.split) return; P.variants.forEach((V,vi)=>{
    const id=P.id+'/'+V.id; let FR;
    try{ X.open(pi,vi,0); FR=X.frames(); }catch(e){ fails.push(id+': otwarcie '+e.message); return; }
    const fi=FR.findIndex(f=>f.kind==='ct'); if(fi<0) return;
    X.open(pi,vi,fi); const ct=X.ct(), cc=X.model().ctCustom;
    if(cc){ const L=w.document.getElementById('ctLevel'); L.value=String(-cc.y0); L.dispatchEvent(new w.Event('input')); }   // przepukliny: przekrój przygotowany przy rysowaniu
    const Pp=ct.P; if(!Pp){ fails.push(id+': brak przygotowanego TK'); return; }
    if(cc){ nHw++; ok(!!Pp.wall,id+': TK przepukliny bez ściany z modelu powłok');
      const sl=CT.slice(Pp,cc.y0), n={}; sl.lab.forEach(c=>{ const e=sl.codes[c]; if(e) n[e.id]=(n[e.id]||0)+1; });
      ok(n.hsac>200&&n.hbw>50&&n.hlum>50&&n.fasc>50,id+': na poziomie ubytku brak worka, pętli lub powięzi '+JSON.stringify({hsac:n.hsac,hbw:n.hbw,hlum:n.hlum,fasc:n.fasc}));
      const k=CT.NA/4, B0=w.ANAT.BODY.z(0,cc.y0); ok(sl.trunk.zc+sl.trunk.r0[k]>B0+0.3,id+': skóra bez uwypuklenia przepukliny '+(sl.trunk.zc+sl.trunk.r0[k]).toFixed(2)+' vs '+B0.toFixed(2)); }
    else nProc++;
    const xf=ct.xf||{s:1,d:[0,0,0]}; ok((ct.yMin-xf.d[1])/xf.s>=-20.7,id+': zakres TK schodzi pod ciało '+((ct.yMin-xf.d[1])/xf.s).toFixed(1));
    let cIn=0,cAll=0;
    for(let y=Pp.y1; y>=Pp.y0; y-=2.5){
      const t0=Date.now(), sl=CT.slice(Pp,y); tMax=Math.max(tMax,Date.now()-t0); nSl++;
      const Tr=sl.trunk, lab=sl.lab, W=sl.w, H=sl.h, D=CT.discs(Pp,y), thru=D.filter(d=>d.thru);
      const X0=i=>sl.x0+(i+0.5)*sl.cell, Z0=j=>sl.z1-(j+0.5)*sl.cell;
      // 1) narządy w jamie ciała
      let out=0, outEx='';
      for(let j=0;j<H;j++) for(let i=0;i<W;i++){ const c=lab[j*W+i]; if(c<CT.MODEL0&&!isBg[c]) continue;
        const x=X0(i), z=Z0(j); if(thru.some(d=>Math.hypot(x-d.x,z-d.z)<d.ro+0.4)) continue;
        const r=Math.hypot(x,z-Tr.zc), R2=CT.rAt(Tr.r2,Math.atan2(z-Tr.zc,x)); if(r>R2+sl.cell*1.5){ out++; if(!outEx) outEx=(LEG[c]?LEG[c].id:'model '+c)+' @'+x.toFixed(1)+','+z.toFixed(1); } }
      ok(out===0,id+' y '+y.toFixed(1)+': '+out+' komórek narządów poza jamą ciała ('+outEx+')');
      // 2) krążki narządów modelu wypełnione kodem modelu (bez wejścia tła)
      let a=0,b=0; D.forEach(d=>{ if(d.thru) return; const r=d.ro-0.12; if(r<0.1) return;
        for(let z=d.z-r; z<=d.z+r; z+=sl.cell) for(let x=d.x-r; x<=d.x+r; x+=sl.cell){ if(Math.hypot(x-d.x,z-d.z)>r) continue;
          const i=Math.floor((x-sl.x0)/sl.cell), j=Math.floor((sl.z1-z)/sl.cell); if(i<0||j<0||i>=W||j>=H) continue; b++; if(lab[j*W+i]>=CT.MODEL0) a++; } });
      if(b>50) ok(a/b>=0.98,id+' y '+y.toFixed(1)+': pokrycie narządów modelu '+(a/b).toFixed(3));
      cIn+=a; cAll+=b;
      // 3) ściana ciągła: na każdym promieniu mięśnie ściany i skóra
      let gaps=0; for(let k=0;k<CT.NA;k+=4){ if(Tr.r1[k]-Tr.r2[k]<0.2||Tr.r0[k]-Tr.r1[k]<0.15) gaps++; }
      ok(gaps===0,id+' y '+y.toFixed(1)+': ściana przerwana na '+gaps+' promieniach');
    }
    // 4) dno żołądka pod kopułą przepony: 0,2 j. nad najwyższym punktem żołądka i w promieniu 0,3 j. — bez płuca
    (Pp.dome&&Pp.dome.objs||[]).forEach(g=>{ nDome++; const t=g.top, sl=CT.slice(Pp,t[1]+0.2); let nl=0;
      for(let dz=-0.3;dz<=0.3;dz+=sl.cell) for(let dx=-0.3;dx<=0.3;dx+=sl.cell){ if(Math.hypot(dx,dz)>0.3) continue; const i=Math.floor((t[0]+dx-sl.x0)/sl.cell), j=Math.floor((sl.z1-t[2]-dz)/sl.cell); if(i>=0&&j>=0&&i<sl.w&&j<sl.h&&sl.lab[j*sl.w+i]===K.lung) nl++; }
      ok(nl===0,id+': płuco nad dnem żołądka ('+g.id+' y '+t[1].toFixed(2)+', '+nl+' komórek) — kopuła przepony pod żołądkiem'); });
    if(cAll) { cov.push(cIn/cAll); ok(cIn/cAll>=0.995,id+': pokrycie narządów modelu w zabiegu '+(cIn/cAll).toFixed(4)); }
  }); });
  ok(nProc>=50,'za mało zabiegów z TK: '+nProc);

  // przewijanie przeciągnięciem (Billroth II): w dół — niżej, w górę — wyżej; mysz i palec
  const pi=A.PROCS.findIndex(p=>p.id==='dg'); X.open(pi,1,0); const FR=X.frames(); X.open(pi,1,FR.findIndex(f=>f.kind==='ct')); X.state().playing=false;
  const ct=X.ct(), cv=w.document.getElementById('ctCv'); ct.y=(ct.yMax+ct.yMin)/2;
  function ev(type,y,extra){ const e=new w.Event(type,{bubbles:true,cancelable:true}); Object.assign(e,{clientY:y,clientX:50,pointerType:'mouse',pointerId:1,button:0},extra||{}); cv.dispatchEvent(e); }
  const y0=ct.y; ev('pointerdown',100); for(let k=1;k<=5;k++) ev('pointermove',100+10*k); ev('pointerup',150);
  const y1=ct.y; ok(y1<y0-0.3,'mysz: przeciągnięcie w dół nie obniża poziomu '+y0.toFixed(2)+' → '+y1.toFixed(2));
  ev('pointerdown',150); for(let k=1;k<=5;k++) ev('pointermove',150-10*k); ev('pointerup',100);
  ok(Math.abs(ct.y-y0)<0.05,'mysz: powrót w górę '+ct.y.toFixed(2)+' ≠ '+y0.toFixed(2));
  ev('pointermove',300); ok(Math.abs(ct.y-y0)<0.05,'mysz: ruch bez wciśnięcia przewija');
  function tch(type,y){ const e=new w.Event(type,{bubbles:true,cancelable:true}); const t=type==='touchend'?[]:[{clientX:50,clientY:y}]; Object.assign(e,{touches:t,changedTouches:t}); cv.dispatchEvent(e); }
  tch('touchstart',100); for(let k=1;k<=5;k++) tch('touchmove',100+10*k); tch('touchend',150);
  ok(ct.y<y0-0.3,'palec: przesunięcie w dół nie obniża poziomu '+ct.y.toFixed(2));
  ok(/poziom ≈ (C|Th|L|S)\d/.test(w.document.getElementById('ctLvlTxt').textContent),'podpis poziomu kręgu: '+w.document.getElementById('ctLvlTxt').textContent);

  cov.sort((a,b)=>a-b);
  ok(nHw>=3,'za mało przepuklin z TK: '+nHw);
  ok(nDome>=15,'za mało zabiegów z dnem żołądka pod kopułą przepony: '+nDome);
  console.log('zabiegów z TK:',nProc,'+ przepukliny:',nHw,'| przekrojów:',nSl,'| dno żołądka pod kopułą:',nDome,'| najdłuższy przekrój:',tMax,'ms | najmniejsze pokrycie narządów modelu:',cov.length?cov[0].toFixed(4):'-','| błędy JS:',errs.length?errs.slice(0,3):'brak');
  console.log('errors',JSON.stringify(fails.concat(errs).slice(0,40))); process.exit(0);
})().catch(e=>{ console.log('errors',JSON.stringify(fails.concat(errs,[String(e&&e.stack||e)]))); process.exit(1); });
