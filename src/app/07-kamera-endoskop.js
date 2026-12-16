  /* ---------- kamera ---------- */
  var tw = null, driftT = 0;
  // bx — opcjonalna bryła odniesienia [[x0, y0, z0], [x1, y1, z1]] zamiast M.box (kadr z camP.box: slajd „Dostęp” modeli o małej bryle — herniologia)
  function fitDist(aspect, bx) {
    var size = bx ? new V3().fromArray(bx[1]).sub(new V3().fromArray(bx[0])) : M.box.getSize(new V3()), vfov = orbitCam.fov * Math.PI / 180, a = Math.max(0.45, aspect);
    var hfov = 2 * Math.atan(Math.tan(vfov / 2) * a);
    return Math.max(size.y / 2 / Math.tan(vfov / 2), size.x / 2 / Math.tan(hfov / 2)) * 1.1 + size.z / 2;
  }
  function preset(name, aspect) {
    var c = M.box.getCenter(new V3()), D = fitDist(aspect || orbitCam.aspect);
    switch (name) {
      case 'upper': return { t: c.clone().add(new V3(0.8, 2.2, 0)), az: 16, el: 8, d: D * 0.85 };
      case 'focus': return { t: new V3().fromArray(M.an.focus.t), az: M.an.focus.az != null ? M.an.focus.az : 16, el: M.an.focus.el != null ? M.an.focus.el : 8, d: D * M.an.focus.k };
      case 'focusVar': return { t: new V3().fromArray(M.an.focusVar.t), az: 16, el: 8, d: D * M.an.focusVar.k };
      case 'stomach': return { t: new V3().fromArray(A.UPPER ? A.UPPER.stomachT : [1.8, 3.0, 0.5]), az: 18, el: 8, d: D * 0.55 };   // rękaw; ANAT.UPPER — poprawki globalne (08p)
      case 'full': return { t: c, az: 18, el: 8, d: D };
      case 'custom': var q = FR[S.frame] && FR[S.frame].camP, pv = (aspect || orbitCam.aspect) < 1; if (q) return { t: new V3().fromArray(pv && q.tp ? q.tp : q.t), az: q.az, el: q.el, d: (q.box ? fitDist(aspect || orbitCam.aspect, q.box) : D) * (pv && q.kp ? q.kp : q.k) }; // tp, kp — cel i odległość na ekranie pionowym return { t: c, az: 10, el: 5, d: D }; // kadr z własnym ujęciem (wątroba)
      case 'lao': return { t: c, az: 58, el: 12, d: D * 1.02 };
      case 'top': return { t: c, az: -35, el: 40, d: D * 1.02 };
      default: return { t: c, az: 10, el: 5, d: D };
    }
  }
  // ochrona kontekstu: kadr zbliżony (focus, focusVar, stomach, upper) jest odsuwany w stronę widoku całości (ten sam kąt ujęcia),
  // aż w kadrze znajdzie się ≥ CTX_MIN długości narządów widocznych na początku i na końcu animacji kadru oraz ≥ CTX_ORG dużych narządów
  // (co najmniej w 40%); ekran pionowy (telefon) — progi wyższe, bo boki kadru są wąskie. Bez tego np. „Usunięcie” w resekcji odbytnicy
  // pokazywało sam kikut i kątnicę. Audyt: tests/audyt_zoom.js.
  function ctxMin(aspect) { return aspect < 1 ? { pts: 0.72, org: 0.6 } : { pts: 0.6, org: 0.5 }; }
  var CTX_CAMS = { focus: 1, focusVar: 1, stomach: 1, upper: 1 }, ctxCam = new THREE.PerspectiveCamera(34, 1, 0.1, 800), ctxV = new V3();
  function ctxSample(m) {
    var out = [];
    M.objs.forEach(function (o) {
      if (kfNum(o.def.opacity, m, 1) <= 0.3) return;
      var st = stateAt(o, morphF(o, m)), off = kfVec(o.def.offset, m, new V3()), L = st.len, n = Math.max(4, Math.round(L / 0.5)), pts = [];
      for (var i = 0; i <= n; i++) pts.push(st.curve.getPointAt(i / n).add(off));
      out.push({ pts: pts, big: L >= 3 });
    });
    return out;
  }
  function ctxScore(sets, p, aspect) {
    ctxCam.aspect = aspect; ctxCam.fov = orbitCam.fov; ctxCam.updateProjectionMatrix(); placeCam(ctxCam, p.t, p.az, p.el, p.d); ctxCam.updateMatrixWorld();
    var worst = { pts: 1, objs: 1 };
    sets.forEach(function (objs) {
      var n = 0, tot = 0, nb = 0, ov = 0;
      objs.forEach(function (o) {
        var k = 0; o.pts.forEach(function (q) { ctxV.copy(q).project(ctxCam); if (Math.abs(ctxV.x) <= 1 && Math.abs(ctxV.y) <= 1 && ctxV.z < 1) k++; });
        tot += o.pts.length; n += k; if (o.big) { nb++; if (k / o.pts.length >= 0.4) ov++; }
      });
      var r = { pts: tot ? n / tot : 1, objs: nb ? ov / nb : 1 };
      if (r.pts < worst.pts) worst.pts = r.pts; if (r.objs < worst.objs) worst.objs = r.objs;
    });
    return worst;
  }
  function ctxPreset(fr, aspect) {
    var p = preset(fr.cam, aspect);
    if (!CTX_CAMS[fr.cam] || !(fr.m1 > fr.m0) || !M || !M.objs) return p;
    var th = ctxMin(aspect), sets = [ctxSample(fr.m0), ctxSample(fr.m1)], ok = function (q) { var r = ctxScore(sets, q, aspect); return r.pts >= th.pts && r.objs >= th.org; };
    if (ok(p)) return p;
    var full = preset('full', aspect), at = function (s) { return { t: p.t.clone().lerp(full.t, s), az: p.az, el: p.el, d: p.d + (Math.max(full.d, p.d) - p.d) * s }; };
    var lo = 0, hi = 1;
    if (!ok(at(1))) return at(1);
    for (var i = 0; i < 7; i++) { var mid = (lo + hi) / 2; if (ok(at(mid))) hi = mid; else lo = mid; }
    return at(hi);
  }
  // testy kadrów (tests/audyt_zoom.js): ujęcie kamery dla kadru i proporcji ekranu, wybór zabiegu/wariantu/kadru bez animacji
  window.__sgTest.preset = function (name, aspect) { return preset(name, aspect); };
  window.__sgTest.presetFor = function (fr, aspect) { return ctxPreset(fr, aspect); }; window.__sgTest.ctxMin = ctxMin;
  window.__sgTest.frames = function () { return FR; };
  window.__sgTest.model = function () { return M; };
  window.__sgTest.open = function (an, vi, fi) { S.an = an; S.vi = vi; FR = framesFor(A.PROCS[an], vi); S.frame = fi; applyFrame(fi, true); return FR[fi]; };
  window.__sgTest.at = function (m) { S.m = m; applyM(); };
  function placeCam(cam, t, az, el, d) {
    var a = az * Math.PI / 180, e = el * Math.PI / 180;
    cam.position.set(t.x + d * Math.cos(e) * Math.sin(a), t.y + d * Math.sin(e), t.z + d * Math.cos(e) * Math.cos(a));
    cam.lookAt(t);
  }
  function camTo(p, dur) {
    controls.autoRotate = false;
    if (!dur) { tw = null; placeCam(orbitCam, p.t, p.az, p.el, p.d); controls.target.copy(p.t); controls.update(); startDrift(); return; }
    var t0 = controls.target.clone(), off = orbitCam.position.clone().sub(t0), d0 = off.length();
    var el0 = Math.asin(Math.max(-1, Math.min(1, off.y / d0))) * 180 / Math.PI, az0 = Math.atan2(off.x, off.z) * 180 / Math.PI;
    tw = { t0: t0, az0: az0, el0: el0, d0: d0, p: p, daz: ((p.az - az0 + 540) % 360) - 180, time: 0, dur: dur };
    controls.enabled = false;
  }
  function camStep(dt) {
    tw.time += dt; var k = sm(tw.time / tw.dur);
    var t = tw.t0.clone().lerp(tw.p.t, k);
    placeCam(orbitCam, t, tw.az0 + tw.daz * k, tw.el0 + (tw.p.el - tw.el0) * k, tw.d0 + (tw.p.d - tw.d0) * k);
    controls.target.copy(t);
    if (k >= 1) { tw = null; controls.enabled = true; controls.update(); startDrift(); }
  }
  function startDrift() { driftT = 0; controls.autoRotate = S.drift && !reduced && !endo.active; }
  controls.addEventListener('start', function () { controls.autoRotate = false; viewport.classList.add('dragging'); });
  controls.addEventListener('end', function () { viewport.classList.remove('dragging'); });

  /* ---------- endoskop — GEM (General Endoscopy Model; opis: docs/TECHNICAL.md, rozdział „GEM”) ---------- */
  var tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), hudKey = null, scrubbing = false;
  function updateEndoCam(dt, snap) {
    var R = endo.route, u = clamp01(endo.s / R.total);
    var pos = R.curve.getPointAt(u), la = 1.8, ahead;
    var pend = endo.set && endo.set.branched && endo.choice === null;
    if (pend && endo.s + la > R.prefixS) ahead = pos.clone().add(R.curve.getTangentAt(u).multiplyScalar(la));
    else if (endo.s + la <= R.total) ahead = R.curve.getPointAt((endo.s + la) / R.total);
    else ahead = pos.clone().add(R.curve.getTangentAt(u).multiplyScalar(la));
    var target = endo.target ? ahead.clone().lerp(endo.target, sm(1 - (R.total - endo.s) / 3.2)) : ahead;
    tmpM.lookAt(pos, target, R.ups[Math.round(u * R.NF)]); tmpQ.setFromRotationMatrix(tmpM);
    endoCam.position.copy(pos);
    var turn = endo.ramp >= 0 && endo.ramp < 4 ? 0.8 + 5.2 * sm(endo.ramp / 4) : 6;
    if (snap) endoCam.quaternion.copy(tmpQ); else endoCam.quaternion.slerp(tmpQ, 1 - Math.exp(-dt * turn));
    M.scope.position.copy(pos); M.scope.quaternion.copy(endoCam.quaternion);
    var tt = R.curve.getUtoTmapping(u);
    R.range = Math.round(tt * R.TS) * R.per;
    var st = R.steps[R.stepOf[Math.min(R.n - 1, Math.round(tt * (R.n - 1)))]], seg = st.obj ? M.byId[st.obj] : null;
    if (hudKey !== st) {
      hudKey = st;
      if (seg) {
        var d = seg.def, name = (endo.which === 'post' && d.postName) ? d.postName : d.name;
        $('hudSw').style.background = seg.cols[endo.which === 'post' ? seg.cols.length - 1 : 0][1].getStyle();
        $('hudSeg').textContent = tr(name);
      } else { $('hudSw').style.background = '#e2b59c'; $('hudSeg').textContent = tr('Na zewnątrz — wejście przez stomię'); }
      $('hudNote').textContent = tr(st.note || '');
    }
    if (!scrubbing) $('scrub').value = Math.round(u * 1000);
    $('hudEnd').hidden = !endo.endText || endo.s < R.total - 0.8;
  }
  function buildEndoGroup(which) {
    if (M.endoG[which]) return M.endoG[which];
    var f = which === 'pre' ? 0 : 1, m = which === 'pre' ? 0 : M.an.mEnd, list = [], objs = [], cont = {};
    ((M.routes[which] || {}).list || []).forEach(function (R) { if (R.cont) cont[R.cont] = true; });
    M.objs.forEach(function (o) { if (o.def.solid || o.def.organ || o.def.noEndo || kfNum(o.def.opacity, m, 1) < 0.5) return; objs.push(o); var st0 = stateAt(o, o.def.morph ? f : 0), op0 = o.def.open || [false, false];
      list.push({ curve: st0.curve, r: st0.r, len: st0.len, caps: [!op0[0], !op0[1]], cont: !!cont[o.def.id] }); });
    list.forEach(function (it, i) { if (it.cont) extendTail(it, list, i); });
    var geos = A.endoGeometries(list), g = new THREE.Group();
    geos.forEach(function (geo, i) {
      var o = objs[i], im = o.inner.material, it = list[i];
      domeDetail(geo, it);
      if (it.ext) fadeTail(geo, it);
      var mat = new THREE.MeshStandardMaterial({ color: im.color, map: im.map, bumpMap: im.map, bumpScale: 0.05, roughness: 0.3, metalness: 0, side: THREE.DoubleSide, vertexColors: !!it.ext });
      mat.userData.mean = texMean(im.map); mat.onBeforeCompile = endoShader;
      g.add(new THREE.Mesh(geo, mat)); M.endoTrash.push(geo, mat);
    });
    g.visible = false; M.group.add(g);
    return (M.endoG[which] = g);
  }
  // koniec rury, za którym jelito biegnie dalej poza model (trasa z R.cont): światło przedłużone wzdłuż stycznej o EXT
  // (krócej, gdy po drodze jest inna rura), ściany przyciemniają się do czerni — zamiast białej kopuły tuż przed kamerą
  var EXT = 9;
  function extendTail(it, list, self) {
    var C = it.curve, L = it.len, P1 = C.getPointAt(1), T1 = C.getTangentAt(1), r1 = it.r(1), q = new V3(), ext = EXT;
    var others = list.map(function (o2, k) { if (k === self) return null; var n = Math.max(12, Math.round(o2.len / 0.25)), P = [], R = []; for (var i = 0; i <= n; i++) { P.push(o2.curve.getPointAt(i / n)); R.push(o2.r(i / n)); } return { P: P, R: R }; });
    for (var d = 0.4; d <= EXT; d += 0.2) {
      q.copy(P1).addScaledVector(T1, d);
      var hit = others.some(function (s2) { if (!s2) return false; for (var j = 0; j < s2.P.length; j++) if (q.distanceTo(s2.P[j]) < s2.R[j] + r1 + 0.15) return true; return false; });
      if (hit) { ext = Math.max(1.2, d - 0.6); break; }
    }
    var n0 = Math.max(8, Math.ceil(L / 0.25)), pts = [];
    for (var i = 0; i <= n0; i++) pts.push(C.getPointAt(i / n0));
    for (var k = 1, ne = Math.ceil(ext / 0.4); k <= ne; k++) pts.push(P1.clone().addScaledVector(T1, ext * k / ne));
    var C2 = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L2 = C2.getLength(), r0 = it.r;
    it.curve = C2; it.len = L2; it.r = function (t) { var sx = t * L2; return sx <= L ? r0(sx / L) : r1; };
    it.ext = { L: L, L2: L2, len: ext };
  }
  // kopuły (ślepe końce): u wychodzi poza 0–1 wzdłuż łuku kopuły (buildTube); przy biegunie wzór i wypukłości śluzówki gasną
  // do średniego koloru tekstury — gładki szczyt zamiast promienistej „gwiazdy” ze ściśniętej tekstury
  // to samo w stożku ślepego końca (promień na końcu < 30% zwykłego: kikut, szczyt J, koniec pętli): na całej długości stożka
  // wzór gaśnie wraz z promieniem; zwężenia w środku rury (np. węższa poprzecznica) bez zmian
  function domeDetail(geo, it) {
    var uv = geo.attributes.uv, n = uv.count, d = new Float32Array(n), r0 = it.r(0), r1 = it.r(1), L = it.len, rs = [], k;
    for (k = 0; k <= 40; k++) rs.push(it.r(k / 40)); rs.sort(function (a, b) { return a - b; }); var med = rs[20] || 1;
    var zone = [0, 1].map(function (e) {   // długość stożka (w parametrze u) od końca e
      if (it.r(e) >= 0.3 * med) return 0;
      var dt = 0.05 / L, t = 0; while (t < 4 / L && it.r(e ? 1 - t : t) < 0.75 * med) t += dt; return t;
    });
    for (var i = 0; i < n; i++) {
      var u = uv.getX(i), a = u < 0 ? -u * L / r0 : u > 1 ? (u - 1) * L / r1 : 0, v = sm((Math.cos(Math.min(a, Math.PI / 2)) - 0.1) / 0.9);
      if ((zone[0] && u < zone[0]) || (zone[1] && u > 1 - zone[1])) v = Math.min(v, sm((it.r(clamp01(u)) / med - 0.1) / 0.65));
      d[i] = v;
    }
    geo.setAttribute('detail', new THREE.Float32BufferAttribute(d, 1));
  }
  function texMean(t) {
    var c = new THREE.Color(1, 1, 1); if (!t || !t.image) return c;
    if (t.userData.mean) return t.userData.mean;
    try {
      var cv = document.createElement('canvas'); cv.width = cv.height = 64; var cx = cv.getContext('2d'); cx.drawImage(t.image, 0, 0, 64, 64);
      var px = cx.getImageData(0, 0, 64, 64).data, sr = 0, sg = 0, sb = 0, k = px.length / 4;
      for (var i = 0; i < px.length; i += 4) { sr += Math.pow(px[i] / 255, 2.2); sg += Math.pow(px[i + 1] / 255, 2.2); sb += Math.pow(px[i + 2] / 255, 2.2); }
      c.setRGB(sr / k, sg / k, sb / k);
    } catch (e) {}
    return (t.userData.mean = c);
  }
  function endoShader(sh) {
    sh.uniforms.uMean = { value: this.userData.mean || new THREE.Color(1, 1, 1) };
    sh.vertexShader = 'attribute float detail;\nvarying float vDetail;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvDetail = detail;');
    sh.fragmentShader = 'uniform vec3 uMean;\nvarying float vDetail;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\n\tdiffuseColor.rgb = mix(diffuse * uMean, diffuseColor.rgb, vDetail);')
      .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('dHdxy_fwd()', '(dHdxy_fwd() * vDetail)'));
  }
  // przedłużenie: współrzędne tekstury jak w rurze pierwotnej (bez rozciągnięcia wzoru śluzówki), kolor wierzchołków gaśnie do czerni
  function fadeTail(geo, it) {
    var uv = geo.attributes.uv, n = uv.count, col = new Float32Array(n * 3), E = it.ext;
    for (var i = 0; i < n; i++) {
      var sx = uv.getX(i) * E.L2; uv.setX(i, sx / E.L);
      var c = 1 - sm(clamp01((sx - E.L + 0.3) / (E.len * 0.85)));
      col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = c;
    }
    uv.needsUpdate = true; geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  }
  function applyBranchMeta() {
    var an = M.an, which = endo.which, RS = endo.set, et;
    if (RS.branched) {
      var b = endo.choice === null ? null : RS.meta[endo.choice];
      et = b && b.target ? (b.target === 'papilla' ? (M.pp ? M.pp.wall : null) : new V3().fromArray(b.target)) : null;
      endo.target = et; endo.endText = b && b.endText ? b.endText : '';
    } else {
      var t = an.endTarget && an.endTarget[which];
      endo.target = M.pp ? M.pp.wall : (t ? new V3().fromArray(t) : null);
      endo.endText = (an.endText && an.endText[which]) || (M.pp ? 'Brodawka Vatera w polu widzenia' : '');
    }
    $('hudEnd').textContent = tr(endo.endText);
    M.routeG.clear();
    RS.list.forEach(function (R, i) { if (!RS.branched || endo.choice === null || endo.choice === i) M.routeG.add(R.all); });
    M.routeG.add(endo.route.done);
    otherBtn();
  }
  // przycisk „Druga droga”: na trasie z rozwidleniem zajmuje miejsce od początku (przed wyborem niewidoczny, klasa wait),
  // żeby pasek nie zmieniał układu w chwili wyboru drogi; przed wyborem rezerwuje miejsce na dłuższą z nazw
  function otherBtn() {
    var ob = $('btnOther'), RS = endo.set;
    if (!endo.active || !RS || !RS.branched) { ob.hidden = true; ob.classList.remove('wait'); return; }
    var k = endo.choice !== null ? 1 - endo.choice : (tr(RS.meta[0].label).length >= tr(RS.meta[1].label).length ? 0 : 1);
    ob.hidden = false; ob.classList.toggle('wait', endo.choice === null); ob.disabled = endo.choice === null;
    ob.textContent = tr('Druga droga: ') + tr(RS.meta[k].label);
  }
  function showChoice(on) {
    var box = $('choice'); box.hidden = !on; if (!on) return;
    var RS = endo.set, list = $('choiceBtns'); list.innerHTML = '';
    RS.meta.forEach(function (b, i) {
      var bt = document.createElement('button'); bt.className = 'btn choicebtn' + (i === 0 ? ' primary' : '');
      bt.innerHTML = '<em>' + (i + 1) + '</em><span><b></b><small></small></span>';
      bt.querySelector('b').textContent = tr(b.label); bt.querySelector('small').textContent = tr(b.sub || '');
      bt.onclick = function () { choose(i); };
      list.appendChild(bt);
    });
    $('choiceTitle').textContent = tr(endo.set.list[0].prefixS > 0 ? 'Rozwidlenie — którą drogą dalej?' : 'Którędy wejść?');
  }
  function choose(i) {
    var RS = endo.set; if (!RS.branched) return;
    var fromStart = RS.list[i].prefixS === 0;
    endo.choice = i; endo.route = RS.list[i]; endo.s = RS.list[i].prefixS; hudKey = null;
    endo.ramp = fromStart ? -1 : 0; // po wyborze na rozwidleniu: bardzo powolny start i powolny zwrot kamery
    applyBranchMeta(); showChoice(false);
    endo.playing = true; updateEndoCam(0, fromStart); updateDock();
  }
  function resetEndo() {
    var RS = endo.set; endo.ramp = -1;
    endo.choice = RS.branched ? null : 0; endo.route = RS.list[0]; endo.s = 0; hudKey = null;
    applyBranchMeta(); updateEndoCam(0, true);
    if (RS.branched && RS.list[0].prefixS === 0) { endo.playing = false; showChoice(true); } else { endo.playing = true; showChoice(false); }
  }
  function setEndo(on, which) {
    endo.active = on; viewport.classList.remove('hidemap');
    if (M.endoG.pre) M.endoG.pre.visible = false; if (M.endoG.post) M.endoG.post.visible = false;
    $('hud').hidden = !on; $('inset').hidden = !on; $('vignette').hidden = !on;
    viewport.classList.toggle('endo', on);
    M.routeG.clear(); showChoice(false); $('btnOther').hidden = true;
    if (on) {
      endo.which = which; endo.set = buildRoutes(which); endo.g = buildEndoGroup(which);
      controls.autoRotate = false;
      resetEndo();
    }
    labelsEl.style.display = on ? 'none' : '';
  }

