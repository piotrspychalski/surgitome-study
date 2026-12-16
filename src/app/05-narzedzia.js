  /* ---------- narzędzia: stapler liniowy, stapler okrężny, szew V-Loc ---------- */
  function metal(col, rough) { return track(new THREE.MeshStandardMaterial({ color: col, metalness: 0.75, roughness: rough || 0.32, transparent: true })); }
  function basisQ(X, Y) { var Z = new V3().crossVectors(X, Y).normalize(); var m4 = new THREE.Matrix4().makeBasis(X, Y, Z); return new THREE.Quaternion().setFromRotationMatrix(m4); }
  function cyl(r, len, mat, seg) { var g = track(new THREE.CylinderGeometry(r, r, len, seg || 20)); g.rotateZ(Math.PI / 2); return new THREE.Mesh(g, mat); } // oś X
  function makeGia(d) {
    var X = new V3().fromArray(d.j).normalize(), Y = new V3().fromArray(d.s).normalize(); Y.sub(X.clone().multiplyScalar(Y.dot(X))).normalize();
    var grp = new THREE.Group(), jaws = new THREE.Group(); grp.add(jaws);
    grp.quaternion.copy(basisQ(X, Y)); grp.position.fromArray(d.at);
    var L = d.len, mMetal = metal('#c3cad1'), mCart = track(new THREE.MeshStandardMaterial({ color: '#6b3f99', roughness: 0.5, transparent: true })), mShaft = metal('#3b4148', 0.4);
    var anvil = new THREE.Mesh(track(new THREE.BoxGeometry(L, 0.16, 0.44)), mMetal);
    var cart = new THREE.Mesh(track(new THREE.BoxGeometry(L, 0.3, 0.5)), mCart);
    var strip = new THREE.Mesh(track(new THREE.BoxGeometry(L * 0.94, 0.02, 0.12)), metal('#e5e9ec'));
    var up = new THREE.Group(), lo = new THREE.Group();
    up.add(anvil); lo.add(cart, strip); strip.position.y = 0.16;
    jaws.add(up, lo);
    var knife = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.36, 0.08)), track(new THREE.MeshStandardMaterial({ color: '#ff3b30', emissive: '#7a0d08', transparent: true })));
    jaws.add(knife);
    var joint = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 16, 12)), mShaft); joint.position.x = -L / 2 - 0.25;
    var shaft = cyl(0.3, 12, mShaft); shaft.position.x = -L / 2 - 6.4;
    grp.add(joint, shaft);
    var mats = [mMetal, mCart, mShaft, knife.material, strip.material];
    var el = mkLabel(d.side ? 'Stapler liniowy — zespolenie bok-do-boku' : 'Stapler liniowy (typu Endo GIA)', '', '#c3cad1', 'seg');
    return { d: d, grp: grp, overlay: true, X: X, up: up, lo: lo, knife: knife, mats: mats, el: el, base: new V3().fromArray(d.at), L: L, anvil: anvil, cart: cart,
      update: function (m) {
        var tau = (m - d.w[0]) / (d.w[1] - d.w[0]), on = tau > 0 && tau < 1;
        grp.visible = on; this.alpha = on ? 1 : 0; if (!on) return;
        var close = 0.1, gap, slide = 0, fade = 1, kn = -1;
        if (tau < 0.22) { gap = d.open; slide = 1 - sm(tau / 0.22); fade = sm(tau / 0.08); }
        else if (tau < 0.42) gap = d.open + (close - d.open) * sm((tau - 0.22) / 0.2);
        else if (tau < 0.6) { gap = close; kn = (tau - 0.42) / 0.18; }
        else if (tau < 0.72) gap = close + (d.open * 0.8 - close) * sm((tau - 0.6) / 0.12);
        else { gap = d.open * 0.8; slide = sm((tau - 0.72) / 0.28); fade = 1 - sm((tau - 0.85) / 0.15); }
        up.position.y = gap + 0.08; lo.position.y = -gap - 0.15;
        knife.visible = kn >= 0; knife.position.x = -L / 2 + L * Math.max(0, kn);
        grp.position.copy(this.base).addScaledVector(this.X, -slide * (L + 4));
        var flash = tau > 0.56 && tau < 0.64 ? 0.5 : 0;
        this.anvil.material.emissive.setScalar(flash); 
        mats.forEach(function (mm) { mm.opacity = fade; });
        this.anchor = grp.position.clone().addScaledVector(this.X, -L / 2 - 1.2);
        this.alpha = fade;
      } };
  }
  function makeEea(d) {
    var dir = new V3().fromArray(d.dir).normalize(), face = new V3().fromArray(d.face);
    var grp = new THREE.Group(), head = new THREE.Group(), anv = new THREE.Group();
    grp.add(head, anv);
    var mBody = metal('#aeb6be'), mDark = metal('#4a525a', 0.4), mFace = metal('#dfe4e8');
    var hq = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), dir);
    var hc = new THREE.Mesh(track(new THREE.CylinderGeometry(0.9, 0.78, 1.0, 32)), mBody); hc.position.y = -0.5;
    var ringF = new THREE.Mesh(track(new THREE.TorusGeometry(0.66, 0.08, 8, 40)), mFace); ringF.rotation.x = Math.PI / 2; ringF.position.y = 0.01;
    var troc = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.08, 1.0, 12)), mFace); troc.position.y = 0.5;
    var trocG = new THREE.Group(); trocG.add(troc);
    head.add(hc, ringF, trocG); head.quaternion.copy(hq); head.position.copy(face);
    var aDisk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.88, 0.88, 0.26, 32)), mDark); aDisk.position.y = 0.13;
    var aCone = new THREE.Mesh(track(new THREE.ConeGeometry(0.88, 0.45, 32)), mDark); aCone.position.y = 0.48;
    var aShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.1, 1.0, 12)), mBody); aShaft.position.y = -0.5;
    anv.add(aDisk, aCone, aShaft); anv.quaternion.copy(hq);
    var pts = [face.clone().addScaledVector(dir, -1.0)].concat(d.path.map(function (p) { return new V3().fromArray(p); }));
    // d.sc: skala staplera do średnicy narządów (e2sEea — przełyk 0,8, rura żołądkowa ~1: głowica 0,9 wystawałaby przez ścianę)
    var sc = d.sc || 1; if (sc !== 1) { head.scale.setScalar(sc); anv.scale.setScalar(sc); }
    var shaft = new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 80, 0.42 * sc, 12, false)), mDark);
    grp.add(shaft);
    var mats = [mBody, mDark, mFace];
    // d.extract (wydobycie, 04-jelito-grube colonExtract): przed zespoleniem kowadełko wchodzi do światła wydobytego końca okrężnicy na szwie kapciuchowym
    // i porusza się z nim przy odkładaniu do jamy brzusznej; w zespoleniu startuje z tego samego miejsca (koniec okrężnicy + kIn wzdłuż dir)
    var X = d.extract, kIn = X ? X.kIn : 0;
    var anvilStart = X ? new V3().fromArray(d.anvil).addScaledVector(dir, kIn) : face.clone().addScaledVector(dir, 1.5), anvilDock = face.clone().addScaledVector(dir, 0.28 * sc);
    var down = new V3().fromArray(d.path[d.path.length - 1]).sub(face).normalize();
    var el = mkLabel('Stapler okrężny (typu EEA)', '', '#aeb6be', 'seg'), el2 = mkLabel('Kowadełko', '', '#4a525a', 'seg');
    var pg = null, purse = null, knot = null, mPurse = null, labels = [], NP = 240, shaftL = 1, Y = new V3(0, 1, 0);
    if (X) {
      mPurse = track(new THREE.MeshStandardMaterial({ color: '#7b4fd0', roughness: 0.5, transparent: true }));
      var pp = []; for (var i = 0; i < NP; i++) { var th = i / NP * Math.PI * 2; pp.push(new V3(Math.cos(th), 0.14 * Math.sin(th * 12), Math.sin(th))); }
      purse = new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pp, true), NP, 0.05, 6, true)), mPurse);
      var kg = track(new THREE.TorusGeometry(0.3, 0.075, 8, 24)); kg.rotateX(Math.PI / 2);
      knot = new THREE.Mesh(kg, mPurse);
      pg = new THREE.Group(); pg.add(purse, knot); grp.add(pg);
      labels.push({ el: mkLabel('Szew kapciuchowy', '', '#7b4fd0', 'seg'), anchor: null, alpha: 0 });
    }
    function setShaft(L) { if (Math.abs(L - shaftL) < 1e-3) return; shaftL = L; aShaft.scale.y = L; aShaft.position.y = -L / 2; }
    return { d: d, grp: grp, overlay: true, mats: mats, el: el, el2: el2, labels: labels,
      update: function (m) {
        if (X && m > X.w[0] && m <= d.w[0]) { this.pre(m); return; }
        if (X) { head.visible = true; shaft.visible = true; pg.visible = false; labels[0].alpha = 0; }
        var tau = (m - d.w[0]) / (d.w[1] - d.w[0]), on = tau > 0 && tau < 1;
        grp.visible = on; this.alpha = on ? 1 : 0; if (!on) return;
        var ins = 0, tro = 0, dock = 0, out = 0, fade = 1;
        if (tau < 0.18) { ins = 1 - sm(tau / 0.18); fade = sm(tau / 0.06); }
        tro = sm((tau - 0.18) / 0.14);
        dock = sm((tau - 0.34) / 0.16);
        if (tau > 0.72) { out = sm((tau - 0.72) / 0.28); fade = 1 - sm((tau - 0.86) / 0.14); }
        var off = down.clone().multiplyScalar(4 * ins + 4 * out);
        head.position.copy(face).add(off); grp.children.forEach(function (ch) { if (ch !== head && ch !== anv && ch !== pg) ch.position.copy(off); });
        trocG.scale.set(1, Math.max(0.01, tro * (1 - dock * 0.7)), 1);
        var ap = anvilStart.clone().lerp(anvilDock, dock); if (tau > 0.72) ap = anvilDock.clone().add(off);
        anv.position.copy(ap); anv.visible = X ? true : tau > 0.12; anv.quaternion.copy(hq);
        if (X) setShaft(this.carryL + (1 - this.carryL) * dock);
        var flash = tau > 0.5 && tau < 0.6 ? 0.55 : 0; mBody.emissive.setScalar(flash);
        mats.forEach(function (mm) { mm.opacity = fade; });
        this.alpha = fade; this.anchor = face.clone().add(off).addScaledVector(down, 2.2); this.anchor2 = ap.clone().addScaledVector(dir, 1.0);
      },
      carryL: 1,
      // przed zespoleniem (d.extract): szew kapciuchowy na brzegu wydobytego końca, kowadełko do światła, zawiązanie; potem kowadełko na końcu okrężnicy
      pre: function (m) {
        var o = M.byId[X.obj], st = o && o.st;
        grp.visible = !!st; this.alpha = st ? 1 : 0; if (!st) return;
        head.visible = false; shaft.visible = false; pg.visible = true; mats.forEach(function (mm) { mm.opacity = 1; }); mBody.emissive.setScalar(0);
        var t0 = X.w[0], dd = X.d || [0.15, 0.13, 0.09], uS = clamp01((m - t0) / dd[0]), uA = sm((m - t0 - dd[0]) / dd[1]), uT = sm((m - t0 - dd[0] - dd[1]) / dd[2]);   // X.d — czasy: szew, kowadełko, zawiązanie
        var P = st.curve.getPointAt(1), T = st.curve.getTangentAt(1).normalize(), R = st.r(1), L = kIn + R * 0.95 + 0.45;
        this.carryL = L; setShaft(L);
        var q = new THREE.Quaternion().setFromUnitVectors(Y, T);
        pg.quaternion.copy(q); pg.position.copy(P).addScaledVector(T, -0.3 + (R * 0.92 + 0.3) * uT);
        var rr = (R + 0.1) * (1 - uT) + 0.3 * uT; purse.scale.set(rr, 1, rr);
        purse.visible = uS > 0 && uT < 0.9; purse.geometry.setDrawRange(0, Math.round(uS * NP) * 36); knot.visible = uT > 0.6;
        anv.visible = m > t0 + dd[0] * 0.8; anv.quaternion.setFromUnitVectors(Y, T.clone().negate());
        anv.position.copy(P).addScaledVector(T, 3.2 * (1 - uA) - kIn * uA);
        this.anchor = null; this.anchor2 = anv.visible ? anv.position.clone().addScaledVector(T, 1.4) : null;
        labels[0].anchor = pg.position.clone().addScaledVector(new V3(1, 0.4, 0.3).normalize(), R + 0.6); labels[0].alpha = uS > 0 && uT < 1 ? 1 : 0;
      } };
  }

  /* ---------- osłona rany (d.type 'oslona'): pierścień w cięciu Pfannenstiela, przez który wydobywa się koniec okrężnicy (colonExtract) ---------- */
  function makeOslona(d) {
    var n = new V3().fromArray(d.n).normalize(), c = new V3().fromArray(d.c);
    var mat = track(new THREE.MeshStandardMaterial({ color: '#4fa9c4', roughness: 0.35, transparent: true, opacity: 0.85 }));
    var ring = new THREE.Mesh(track(new THREE.TorusGeometry(1, 0.16, 10, 48)), mat); ring.scale.set(d.rx, d.ry, 1);
    var grp = new THREE.Group(); grp.add(ring); grp.position.copy(c).addScaledVector(n, 0.05);
    grp.quaternion.setFromUnitVectors(new V3(0, 0, 1), n);
    var el = mkLabel('Osłona rany', '', '#4fa9c4', 'seg');
    return { d: d, grp: grp, overlay: false, el: el,
      update: function (m) {
        var tau = (m - d.w[0]) / (d.w[1] - d.w[0]), on = tau > 0 && tau < 1, fade = on ? sm(tau / 0.05) * (1 - sm((tau - 0.9) / 0.1)) : 0;
        grp.visible = on; mat.opacity = 0.85 * fade; this.alpha = fade;
        this.anchor = on ? c.clone().add(new V3(-d.rx - 0.6, -0.4, 0.3)) : null;
      } };
  }

  /* ---------- przecięcie koagulacją (d.type 'koag'): elektroda obiega pierścień przecięcia na wydobytym końcu okrężnicy (zespolenia EEA, colonExtract) ---------- */
  function makeKoag(d) {
    var c = new V3().fromArray(d.c), T = new V3().fromArray(d.tan).normalize(), e1 = new V3(0, 0, 1);
    if (Math.abs(e1.dot(T)) > 0.9) e1.set(1, 0, 0);
    e1.sub(T.clone().multiplyScalar(e1.dot(T))).normalize(); var e2 = new V3().crossVectors(T, e1);
    var grp = new THREE.Group(), pen = new THREE.Group(); grp.add(pen);
    var mBody = track(new THREE.MeshStandardMaterial({ color: '#e9edf0', roughness: 0.45, transparent: true })), mTip = metal('#c3cad1');
    var body = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.17, 3.4, 16)), mBody); body.position.y = 2.25;
    var tip = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.05, 0.55, 8)), mTip); tip.position.y = 0.28;
    var mGlow = track(new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, depthWrite: false }));
    var glow = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 12, 10)), mGlow);
    pen.add(body, tip); grp.add(glow);
    var el = mkLabel('Elektrokoagulacja', '', '#e9edf0', 'seg');
    return { d: d, grp: grp, overlay: true, el: el,
      update: function (m) {
        var tau = (m - d.w[0]) / (d.w[1] - d.w[0]), on = tau > 0 && tau < 1;
        grp.visible = on; this.alpha = on ? 1 : 0; if (!on) return;
        var fade = sm(tau / 0.12) * (1 - sm((tau - 0.88) / 0.12)), a = sm((tau - 0.1) / 0.8) * Math.PI * 2;
        var rad = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)), P = c.clone().addScaledVector(rad, d.r);
        pen.position.copy(P); pen.quaternion.setFromUnitVectors(new V3(0, 1, 0), rad.clone().multiplyScalar(0.55).add(T).normalize());
        glow.position.copy(P); glow.visible = tau > 0.1 && tau < 0.9; glow.scale.setScalar(0.8 + 0.4 * Math.abs(Math.sin(m * 900)));
        mBody.opacity = mTip.opacity = mGlow.opacity = fade;
        this.alpha = fade; this.anchor = P.clone().addScaledVector(rad, 1.2).addScaledVector(T, 2.4);
      } };
  }
  function makeVloc(d) {
    var pts = [], k = d.stitches, N = 60 * k, line, center;
    if (d.ring) {
      var c = new V3().fromArray(d.ring.c), ax = new V3().fromArray(d.ring.axis).normalize(), e1 = new V3(0, 0, 1); e1.sub(ax.clone().multiplyScalar(e1.dot(ax))).normalize();
      var e2 = new V3().crossVectors(ax, e1);
      for (var i = 0; i <= N; i++) {
        var u = i / N, th = u * Math.PI * 2, rad = e1.clone().multiplyScalar(Math.cos(th)).addScaledVector(e2, Math.sin(th));
        var tng = e1.clone().multiplyScalar(-Math.sin(th)).addScaledVector(e2, Math.cos(th));
        var base = c.clone().addScaledVector(rad, d.ring.r), ph = u * k * Math.PI * 2, bb = new V3().crossVectors(tng, rad);
        pts.push(base.addScaledVector(rad, 0.2 * Math.cos(ph)).addScaledVector(bb, 0.2 * Math.sin(ph)));
      }
      center = c;
    } else {
      line = new THREE.CatmullRomCurve3(d.pts.map(function (p) { return new V3().fromArray(p); }), false, 'centripetal');
      var nn = new V3().fromArray(d.n).normalize();
      for (var i2 = 0; i2 <= N; i2++) {
        var u2 = i2 / N, p = line.getPointAt(u2), tg = line.getTangentAt(u2), nl = nn.clone().sub(tg.clone().multiplyScalar(nn.dot(tg))).normalize(), bl = new V3().crossVectors(tg, nl);
        var ph2 = u2 * k * Math.PI * 2;
        pts.push(p.clone().addScaledVector(nl, 0.05 + 0.22 * Math.cos(ph2)).addScaledVector(bl, 0.22 * Math.sin(ph2)));
      }
    }
    var curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), TS = N, RS = 6;
    var mThread = track(new THREE.MeshStandardMaterial({ color: '#7b4fd0', roughness: 0.5 }));
    var thread = new THREE.Mesh(track(new THREE.TubeGeometry(curve, TS, 0.045, RS, false)), mThread);
    var needle = new THREE.Mesh(track(new THREE.TorusGeometry(0.3, 0.028, 6, 24, Math.PI * 1.15)), metal('#dfe4e8'));
    var loop = new THREE.Mesh(track(new THREE.TorusGeometry(0.12, 0.035, 6, 16)), mThread); loop.position.copy(pts[0]);
    var grp = new THREE.Group(), ov = new THREE.Group(); grp.add(thread, loop); ov.add(needle);
    var hole = null;
    if (d.hole && line) {
      hole = new THREE.Mesh(track(new THREE.CircleGeometry(1, 32)), track(new THREE.MeshBasicMaterial({ color: '#2a0707' })));
      var nH = new V3().fromArray(d.n).normalize();
      hole.userData = { line: line, n: nH };
      grp.add(hole);
    }
    var el = mkLabel(VLOC, '', '#7b4fd0', 'seg');
    return { d: d, grp: grp, ov: ov, el: el,
      update: function (m) {
        var tau = (m - d.w[0]) / (d.w[1] - d.w[0]);
        if (tau <= 0) { grp.visible = false; ov.visible = false; this.alpha = 0; return; }
        grp.visible = true; ov.visible = tau < 1; var p = Math.min(1, tau);
        thread.geometry.setDrawRange(0, Math.round(p * TS) * RS * 6);
        needle.visible = tau < 1;
        if (tau < 1) {
          var tip = curve.getPointAt(p), tg = curve.getTangentAt(p);
          needle.position.copy(tip); needle.quaternion.setFromUnitVectors(new V3(0, 0, 1), tg);
        }
        if (hole) {
          var hL = hole.userData.line, rem = 1 - p;
          hole.visible = rem > 0.02;
          if (hole.visible) {
            var a0 = p, mid = hL.getPointAt(Math.min(1, a0 + rem / 2)), tgh = hL.getTangentAt(Math.min(1, a0 + rem / 2));
            var n0 = hole.userData.n.clone(); n0.sub(tgh.clone().multiplyScalar(n0.dot(tgh))).normalize();
            hole.position.copy(mid).addScaledVector(n0, 0.06);
            hole.quaternion.copy(basisQ(new V3().crossVectors(tgh, n0).normalize(), tgh));
            hole.scale.set(0.28, Math.max(0.01, rem * hL.getLength() / 2), 1);
          }
        }
        this.alpha = tau < 1 ? 1 : 0;
        this.anchor = needle.position.clone().add(new V3(0.6, 0.6, 0.4));
      } };
  }
  var VLOC = 'Szew ciągły nicią z zadziorami (typu V-Loc)';
  function buildTools(an) {
    var list = [];
    (an.cutTools || []).concat(an.anastTools || []).concat(an.extractTools || []).forEach(function (d) {
      list.push(d.type === 'gia' ? makeGia(d) : d.type === 'eea' ? makeEea(d) : d.type === 'koag' ? makeKoag(d) : d.type === 'oslona' ? makeOslona(d) : TOOL_EXT[d.type] ? TOOL_EXT[d.type](d) : makeVloc(d));
    });
    return list;
  }

