/* =========================================================
   TORNEO DE MICRO ARENA SPORTS 2027 · app de una sola pantalla
   (copia de la app de la Faith Cup Navideña, sin la parte navideña)
   Vistas con barra inferior, escenas 3D (three.js) y GSAP
   ========================================================= */
(function () {
  'use strict';

  const C = window.FAITHCUP;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const hasGsap = typeof window.gsap !== 'undefined';
  const has3D = typeof window.THREE !== 'undefined';
  // Con "reducir movimiento" se suaviza todo, pero no se apaga: la nieve y el 3D siguen, más lentos.
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches && !/[?&]motion=1/.test(location.search);

  const money = n => '$' + Number(n).toLocaleString('es-CO');
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const NOMBRE = C.nombre + ' ' + C.anio;
  const short = n => n >= 1e6 ? '$' + String(+(n / 1e6).toFixed(1)).replace('.', ',') + ' M' : '$' + Math.round(n / 1e3) + ' mil';
  const waLink = msg => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;

  /* ---------------- Fase del torneo ---------------- */
  const F = {
    abre: new Date(C.fechas.abreInscripcion), cierra: new Date(C.fechas.cierraInscripcion),
    inicio: new Date(C.fechas.inicioTorneo), fin: new Date(C.fechas.finTorneo)
  };
  function fase(now = new Date()) {
    if (now < F.abre) return 'antes';
    if (now <= F.cierra) return 'abiertas';
    if (now < F.inicio) return 'cerradas';
    if (now <= F.fin) return 'enJuego';
    return 'terminado';
  }

  /* =========================================================
     3D (three.js)
     ========================================================= */
  // Mapa de reflejos: estudio oscuro con franjas de luz (da el brillo "premium" al metal)
  function envTexture(renderer) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 0, 512); bg.addColorStop(0, '#1a1f1f'); bg.addColorStop(1, '#020303');
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 512);
    const strip = (x, y, wd, ht, col, blur) => { g.filter = `blur(${blur}px)`; g.fillStyle = col; g.fillRect(x, y, wd, ht); };
    strip(80, 60, 260, 70, '#ffffff', 18); strip(600, 40, 340, 50, '#fff6dc', 22);
    strip(420, 300, 200, 160, '#c8f000', 50); strip(0, 340, 160, 120, '#8b5cf6', 50);
    strip(850, 260, 170, 200, '#f2c14e', 50); g.filter = 'none';
    const tex = new THREE.CanvasTexture(c); tex.mapping = THREE.EquirectangularReflectionMapping;
    const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromEquirectangular(tex).texture;
    tex.dispose(); pm.dispose(); return env;
  }
  function softSprite() {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  }
  // 12 pentágonos curvos sobre una esfera = balón de fútbol
  const ICO = (() => {
    const t = (1 + Math.sqrt(5)) / 2;
    return [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]]
      .map(v => new THREE.Vector3(...v).normalize());
  })();
  // Textura de balón: pentágonos oscuros + costuras de los hexágonos, calculada pixel a pixel
  const ballTexCache = {};
  function soccerTexture(base, patch) {
    const key = base + '-' + patch; if (ballTexCache[key]) return ballTexCache[key];
    const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), img = g.createImageData(W, H);
    const B = new THREE.Color(base), P = new THREE.Color(patch);
    const R = 0.36, k = Math.PI / 5, d = new THREE.Vector3();
    // marco tangente de cada vértice para medir el ángulo del pentágono
    const frames = ICO.map(n => {
      const a = Math.abs(n.y) < .9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      const u = new THREE.Vector3().crossVectors(a, n).normalize(); const v = new THREE.Vector3().crossVectors(n, u);
      return { n, u, v };
    });
    for (let y = 0; y < H; y++) {
      const th = y / H * Math.PI;
      for (let x = 0; x < W; x++) {
        const ph = x / W * Math.PI * 2;
        d.set(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
        let best = -2, bi = 0, second = -2;
        for (let i = 0; i < 12; i++) { const dt = frames[i].n.dot(d); if (dt > best) { second = best; best = dt; bi = i; } else if (dt > second) second = dt; }
        const f = frames[bi], ang = Math.acos(Math.min(1, best));
        const az = Math.atan2(d.dot(f.v), d.dot(f.u));
        const m = ((az % (2 * k)) + 2 * k) % (2 * k) - k;
        const edge = R * Math.cos(k) / Math.cos(m);       // borde del pentágono
        let col = B, shade = 1;
        if (ang < edge) col = P;
        else {
          // costuras: borde del pentágono y líneas entre hexágonos
          if (ang - edge < .018) shade = .45;
          const ratio = Math.acos(Math.min(1, second)) - ang;
          if (ratio < .03) shade = Math.min(shade, .55);
        }
        const o = (y * W + x) * 4;
        img.data[o] = col.r * 255 * shade; img.data[o + 1] = col.g * 255 * shade; img.data[o + 2] = col.b * 255 * shade; img.data[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    return (ballTexCache[key] = tex);
  }
  function soccerBall(r, base, patch, extra = {}) {
    return new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48),
      new THREE.MeshPhysicalMaterial(Object.assign({ map: soccerTexture(base, patch), metalness: .1, roughness: .28, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .8 }, extra)));
  }
  function makeRenderer(canvas) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    return r;
  }
  function fit(renderer, camera, canvas) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
  }
  const pointer = { x: 0, y: 0 };
  addEventListener('pointermove', e => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  addEventListener('deviceorientation', e => { if (e.gamma != null) { pointer.x = Math.max(-.5, Math.min(.5, e.gamma / 60)); pointer.y = Math.max(-.5, Math.min(.5, (e.beta - 45) / 90)); } }, { passive: true });

  // ---- Escena de inicio: balón gigante + bokeh + balones flotando
  function homeScene() {
    const canvas = $('#stage-home');
    const renderer = makeRenderer(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 9);
    scene.environment = envTexture(renderer);

    scene.add(new THREE.AmbientLight(0xffffff, 0.25));
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 4, 5); scene.add(key);
    const rimR = new THREE.PointLight(0xc8f000, 3, 14); rimR.position.set(-4, -1, 2); scene.add(rimR);
    const rimG = new THREE.PointLight(0xf2c14e, 2.5, 14); rimG.position.set(4, -2, 1); scene.add(rimG);

    // Esfera principal
    const orn = new THREE.Group();
    const ball = soccerBall(1, 0xc8f000, 0x0b0e02, { metalness: .25, roughness: .16, emissive: 0x1c2600, envMapIntensity: .7 });
    orn.add(ball);
    const pivot = new THREE.Group(); pivot.add(orn); orn.position.y = 0; pivot.position.set(2.2, 2.8, -1.5);
    scene.add(pivot);

    // Bolas pequeñas y balones flotando
    const minis = [];
    [[0x2b2f27, -2.6, 2.2, -2, .42], [0xf2c14e, -3.2, -2.4, -3, .36], [0x2b2f27, 1.4, -3.6, -4, .5], [0xc8f000, -1.4, 4, -5, .4]]
      .forEach(([col, x, y, z, s]) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(s, 48, 48), new THREE.MeshPhysicalMaterial({ color: col, metalness: .7, roughness: .15, clearcoat: 1, envMapIntensity: 1.3 }));
        m.position.set(x, y, z); m.userData = { y, ph: Math.random() * 6 }; scene.add(m); minis.push(m);
      });
    [[3.1, -2.6, -2.5, .38], [-2.2, -0.6, -4.5, .3]].forEach(([x, y, z, s]) => {
      const b = soccerBall(s, 0xf4f6f1, 0x111111); b.position.set(x, y, z); b.userData = { y, ph: Math.random() * 6 }; scene.add(b); minis.push(b);
    });

    // Bokeh: luces de estadio desenfocadas al fondo
    const N = 70, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    const palette = [new THREE.Color(0xc8f000), new THREE.Color(0x2b2f27), new THREE.Color(0xf2c14e), new THREE.Color(0xffffff)];
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - .5) * 18; pos[i * 3 + 1] = (Math.random() - .5) * 12; pos[i * 3 + 2] = -6 - Math.random() * 8;
      const c = palette[i % 4]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const bokeh = new THREE.Points(bg, new THREE.PointsMaterial({ size: 1.1, map: softSprite(), vertexColors: true, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(bokeh);

    // En pantallas angostas, la esfera arriba a la derecha y más pequeña
    function layout() {
      const narrow = canvas.clientWidth < 700;
      // en celular: arriba a la derecha, sin tapar el logo ni el chip de "2ª edición"
      pivot.position.set(narrow ? 1.55 : 3.2, narrow ? 3.55 : 1.6, narrow ? -2.6 : -1.2);
      pivot.scale.setScalar(narrow ? 0.62 : 1.25);
    }

    let on = true, t0 = performance.now(), entered = false, last = 0, slow = 0, lowered = false;
    const speed = calm ? 0.4 : 1;
    function frame(now) {
      if (!on) return;
      // Calidad adaptable: si el celular no da, baja la resolución del 3D
      if (last && !document.hidden) { const dt = now - last; if (dt > 45 && dt < 400) slow++; else if (slow > 0) slow -= 0.5; }
      last = now;
      if (!lowered && slow > 40) { lowered = true; renderer.setPixelRatio(1); }
      fit(renderer, camera, canvas); layout();
      const t = (now - t0) / 1000 * speed;
      pivot.rotation.z = Math.sin(t * 1.1) * 0.12;
      orn.rotation.y = t * 0.5;
      minis.forEach(m => { m.position.y = m.userData.y + Math.sin(t + m.userData.ph) * 0.25; m.rotation.y = t; });
      bokeh.rotation.z = t * 0.01;
      camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.05;
      camera.position.y += (-pointer.y * 0.8 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    if (hasGsap && !entered) { entered = true; gsap.from(pivot.position, { y: 9, duration: 2, ease: 'elastic.out(1, .5)', delay: 1.1 }); }
    requestAnimationFrame(frame);
    return { start() { if (!on) { on = true; requestAnimationFrame(frame); } }, stop() { on = false; } };
  }

  // ---- Escena de premios: copa dorada de campeón con balón y pedestal
  function trophyScene() {
    const canvas = $('#stage-trophy');
    const renderer = makeRenderer(canvas);
    renderer.toneMappingExposure = 1.1;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 1.5, 7.2);
    scene.environment = envTexture(renderer);
    scene.add(new THREE.AmbientLight(0xffffff, .25));
    const key = new THREE.SpotLight(0xfff4dc, 2.6, 30, .55, .6); key.position.set(3, 8, 5); scene.add(key);
    const fill = new THREE.DirectionalLight(0xffe3a8, .7); fill.position.set(-4, 3, 4); scene.add(fill);
    const rim = new THREE.PointLight(0xc8f000, 3, 14); rim.position.set(-3.2, 2.6, -2.4); scene.add(rim);
    const rim2 = new THREE.PointLight(0x2b2f27, 2.4, 14); rim2.position.set(3.2, 1, -2.4); scene.add(rim2);

    const lin = h => new THREE.Color(h).convertSRGBToLinear();
    const gold = new THREE.MeshPhysicalMaterial({ color: lin(0xf5c451), metalness: 1, roughness: .14, clearcoat: .8, clearcoatRoughness: .1, envMapIntensity: 2.2, side: THREE.DoubleSide });
    const goldSatin = new THREE.MeshPhysicalMaterial({ color: lin(0xd9a53a), metalness: 1, roughness: .32, envMapIntensity: 1.8 });
    const black = new THREE.MeshPhysicalMaterial({ color: 0x0a0a0a, metalness: .5, roughness: .18, clearcoat: 1, clearcoatRoughness: .05 });
    const lime = new THREE.MeshStandardMaterial({ color: 0xc8f000, emissive: 0x9fbf00, emissiveIntensity: .9 });

    const trophy = new THREE.Group();
    const V = (x, y) => new THREE.Vector2(x, y);
    // Copa: pared con grosor (exterior subiendo, borde y vuelta por dentro)
    const cupProf = [V(0, 1.42), V(.2, 1.43), V(.4, 1.5), V(.56, 1.66), V(.68, 1.9), V(.75, 2.2), V(.79, 2.5), V(.84, 2.62), V(.86, 2.66), V(.82, 2.68), V(.74, 2.56), V(.7, 2.22), V(.63, 1.94), V(.5, 1.72), V(.3, 1.58), V(0, 1.54)];
    trophy.add(new THREE.Mesh(new THREE.LatheGeometry(cupProf, 96), gold));
    // Aro decorativo verde en la copa
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.705, .022, 12, 96), lime); ring.rotation.x = Math.PI / 2; ring.position.y = 1.96; trophy.add(ring);
    // Tallo con nudo
    const stemProf = [V(.42, .42), V(.3, .5), V(.15, .62), V(.11, .8), V(.2, .9), V(.22, .97), V(.2, 1.04), V(.11, 1.12), V(.1, 1.3), V(.18, 1.4), V(.24, 1.46), V(0, 1.47)];
    trophy.add(new THREE.Mesh(new THREE.LatheGeometry([V(0, .42), ...stemProf], 64), goldSatin));
    // Asas curvas
    [-1, 1].forEach(s => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * .7, 2.42, 0), new THREE.Vector3(s * 1.08, 2.5, 0), new THREE.Vector3(s * 1.22, 2.22, 0),
        new THREE.Vector3(s * 1.06, 1.86, 0), new THREE.Vector3(s * .78, 1.66, 0), new THREE.Vector3(s * .56, 1.62, 0)
      ]);
      trophy.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, .05, 14, false), gold));
      const tip = new THREE.Mesh(new THREE.SphereGeometry(.07, 20, 14), gold); tip.position.set(s * 1.22, 2.22, 0); trophy.add(tip);
    });
    // Balón dorado sobre la copa
    const ball = soccerBall(.42, 0xf5c451, 0x6b4a10, { metalness: .9, roughness: .2, clearcoat: 1, envMapIntensity: 2 });
    ball.position.y = 2.86; trophy.add(ball);

    // Pedestal de dos niveles con placa
    const ped = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(.92, 1.02, .34, 72), black); b1.position.y = .17;
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(.62, .72, .14, 72), black); b2.position.y = .41;
    const band1 = new THREE.Mesh(new THREE.CylinderGeometry(.935, .945, .045, 72), lime); band1.position.y = .3;
    const band2 = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 1.03, .03, 72), goldSatin); band2.position.y = .015;
    ped.add(b1, b2, band1, band2);
    // Placa grabada
    const pc = document.createElement('canvas'); pc.width = 512; pc.height = 128;
    const pg = pc.getContext('2d');
    const grd = pg.createLinearGradient(0, 0, 0, 128); grd.addColorStop(0, '#ffe08a'); grd.addColorStop(1, '#b8862a');
    pg.fillStyle = grd; pg.fillRect(0, 0, 512, 128);
    pg.strokeStyle = '#7a5410'; pg.lineWidth = 6; pg.strokeRect(8, 8, 496, 112);
    pg.fillStyle = '#4a3208'; pg.textAlign = 'center'; pg.textBaseline = 'middle';
    pg.font = '900 ' + Math.min(50, Math.floor(820 / NOMBRE.length)) + 'px Arial, sans-serif'; pg.fillText(NOMBRE.toUpperCase(), 256, 56);
    pg.font = '700 22px Arial, sans-serif'; pg.fillText('CAMPEÓN', 256, 98);
    const ptex = new THREE.CanvasTexture(pc); ptex.encoding = THREE.sRGBEncoding; ptex.anisotropy = 4;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(.953, .953, .16, 48, 1, true, -.55, 1.1),
      new THREE.MeshStandardMaterial({ map: ptex, metalness: .7, roughness: .35 }));
    plate.position.y = .15; ped.add(plate);

    const all = new THREE.Group(); all.add(trophy, ped); all.position.y = -1.3; scene.add(all);

    // Disco de luz bajo el trofeo
    const glow = new THREE.Mesh(new THREE.CircleGeometry(2.1, 48), new THREE.MeshBasicMaterial({ map: softSprite(), color: 0xf2c14e, transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = -1.29; scene.add(glow);
    // Halo detrás
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softSprite(), color: 0xffd36b, transparent: true, opacity: .28, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.set(5, 5, 1); halo.position.set(0, .4, -1.5); scene.add(halo);

    // Chispas doradas
    const N = 80, p = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const a = Math.random() * 6.28, r = 1.3 + Math.random() * 1.6; p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = Math.random() * 3.6 - 1.4; p[i * 3 + 2] = Math.sin(a) * r; }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ size: .09, map: softSprite(), color: 0xffe39a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(sparks);

    const state = { spin: 0, pop: 1 };
    let on = false, t0 = performance.now();
    function frame(now) {
      if (!on) return;
      fit(renderer, camera, canvas);
      const t = (now - t0) / 1000 * (calm ? .4 : 1);
      all.rotation.y = Math.sin(t * .5) * .55 + state.spin;
      all.position.y = -1.3 + Math.sin(t * 1.3) * .04;
      all.scale.setScalar(state.pop);
      ball.rotation.y = t * .8;
      sparks.rotation.y = -t * .25;
      halo.material.opacity = .24 + Math.sin(t * 2) * .05;
      camera.position.x += (pointer.x * .8 - camera.position.x) * .05;
      camera.lookAt(0, .05, 0);
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    return {
      start() { if (!on) { on = true; requestAnimationFrame(frame); } },
      stop() { on = false; },
      // al cambiar de categoría: un giro y un pequeño salto
      set() {
        if (!hasGsap) return;
        gsap.fromTo(state, { spin: state.spin }, { spin: state.spin + Math.PI * 2, duration: 1.2, ease: 'power3.out' });
        gsap.fromTo(state, { pop: .9 }, { pop: 1, duration: .9, ease: 'elastic.out(1,.5)' });
      }
    };
  }

  /* =========================================================
     NAVEGACIÓN ENTRE VISTAS (tipo app)
     ========================================================= */
  const ORDER = ['inicio', 'categorias', 'premios', 'agenda', 'incluye', 'redes'];
  const LABEL = { inicio: 'Inicio', categorias: 'Categorías', premios: 'Premios', agenda: 'Agenda', incluye: 'Incluye', redes: 'Síguenos' };
  let current = 'inicio', busy = false;
  const scenes = {};

  function placePill(name, instant) {
    const i = ORDER.indexOf(name), pill = $('#dock-pill');
    const x = `calc(${i} * 100%)`;
    if (hasGsap && !instant) gsap.to(pill, { x: 0, xPercent: i * 100, duration: .55, ease: 'back.out(1.4)' });
    else pill.style.transform = `translateX(${i * 100}%)`;
    $$('.dock__btn').forEach(b => { const on = b.dataset.go === name; b.classList.toggle('is-active', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  }
  function updateChrome(name) {
    $('.top').classList.toggle('show-title', name !== 'inicio');
    $('#top-title').textContent = name === 'inicio' ? C.nombre : LABEL[name];
    // escenas 3D solo cuando se ven
    scenes.home && (name === 'inicio' ? scenes.home.start() : scenes.home.stop());
    scenes.trophy && (name === 'premios' ? scenes.trophy.start() : scenes.trophy.stop());
  }
  function go(name, opts = {}) {
    if (!ORDER.includes(name) || name === current || busy) return;
    const from = $(`#v-${current}`), to = $(`#v-${name}`);
    const dir = ORDER.indexOf(name) > ORDER.indexOf(current) ? 1 : -1;
    const prev = current; current = name;
    placePill(name);
    updateChrome(name);
    if (!opts.noHash) history.replaceState(null, '', name === 'inicio' ? location.pathname + location.search : '#' + name);
    to.scrollTop = 0;
    if (!hasGsap) { from.classList.remove('is-active'); to.classList.add('is-active'); return; }
    busy = true;
    to.classList.add('is-active');
    const tl = gsap.timeline({ onComplete: () => { from.classList.remove('is-active'); gsap.set([from, to], { clearProps: 'transform,opacity,filter' }); busy = false; } });
    if (calm) {
      tl.to(from, { opacity: 0, duration: .25 }).fromTo(to, { opacity: 0 }, { opacity: 1, duration: .3 }, 0.1);
    } else {
      tl.to(from, { rotationY: -28 * dir, xPercent: -45 * dir, z: -260, opacity: 0, filter: 'blur(6px)', duration: .6, ease: 'power3.inOut' }, 0)
        .fromTo(to, { rotationY: 28 * dir, xPercent: 45 * dir, z: -260, opacity: 0, filter: 'blur(6px)' },
          { rotationY: 0, xPercent: 0, z: 0, opacity: 1, filter: 'blur(0px)', duration: .7, ease: 'power3.out' }, .12);
    }
    enterAnim(name);
  }
  function enterAnim(name) {
    if (!hasGsap) return;
    const v = $(`#v-${name}`);
    const items = $$('.view__head > *, .days, .agenda > *, .pills, .result, .result__note, .format, .tiers, .inc__card, .inc__cta, .hint, .dots', v);
    gsap.fromTo(items, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'power3.out', stagger: .05, delay: .25 });
    if (name === 'categorias') coverflowUpdate();
    if (name === 'redes' && hasGsap) gsap.fromTo('.red', { y: 50, rotationX: -35, opacity: 0 }, { y: 0, rotationX: 0, opacity: 1, duration: .8, stagger: .1, ease: 'expo.out', delay: .3, clearProps: 'transform' });
  }
  function router() {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-go]'); if (b) { go(b.dataset.go); }
    });
    // Deslizar a izquierda/derecha para cambiar de sección
    let sx = 0, sy = 0, st = 0, ok = false;
    $('#views').addEventListener('touchstart', e => {
      ok = !e.target.closest('.coverflow, .pills, .days');
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
    }, { passive: true });
    $('#views').addEventListener('touchend', e => {
      if (!ok) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6 && Date.now() - st < 600) {
        const i = ORDER.indexOf(current) + (dx < 0 ? 1 : -1);
        if (ORDER[i]) go(ORDER[i]);
      }
    }, { passive: true });
    addEventListener('keydown', e => {
      if ($('#sheet').classList.contains('is-open')) return;
      if (e.key === 'ArrowRight') { const n = ORDER[ORDER.indexOf(current) + 1]; n && go(n); }
      if (e.key === 'ArrowLeft') { const p = ORDER[ORDER.indexOf(current) - 1]; p && go(p); }
    });
    addEventListener('hashchange', () => { const h = location.hash.slice(1); ORDER.includes(h) && go(h, { noHash: true }); });
    const h = location.hash.slice(1);
    if (ORDER.includes(h) && h !== 'inicio') {
      $('#v-inicio').classList.remove('is-active'); $(`#v-${h}`).classList.add('is-active'); current = h;
    }
    placePill(current, true); updateChrome(current);
  }

  /* =========================================================
     HOJAS INFERIORES
     ========================================================= */
  let lastFocus = null;
  function openSheet(html) {
    const s = $('#sheet');
    $('#sheet-body').innerHTML = html;
    lastFocus = document.activeElement;
    s.classList.add('is-open'); s.setAttribute('aria-hidden', 'false');
    $('#sheet-body').scrollTop = 0;
    $$('#sheet-body .js-wa').forEach(a => { a.href = waLink(a.dataset.msg); a.target = '_blank'; a.rel = 'noopener'; });
    if (hasGsap) gsap.fromTo('#sheet-body > *', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .04, ease: 'power3.out', delay: .12 });
    setTimeout(() => $('.sheet__close').focus(), 50);
  }
  function closeSheet() {
    const s = $('#sheet'); s.classList.remove('is-open'); s.setAttribute('aria-hidden', 'true');
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  const SHEETS = {
    inscripcion() {
      const t = {
        antes: `Las inscripciones abren el <b>${esc(C.textoFechas.abre)}</b>. Separa ya el cupo de tu equipo.`,
        abiertas: `¡Abiertas hasta el <b>${esc(C.textoFechas.cierra)}</b>!`,
        cerradas: 'Las inscripciones cerraron. Ven a ver los partidos.',
        enJuego: 'El torneo está en juego. Las inscripciones ya cerraron.',
        terminado: 'Esta edición terminó. ¡Gracias por jugar!'
      }[fase()];
      return `<h3 id="sheet-title">Inscribe tu equipo</h3><p class="sub">${t}</p>
        <ul class="list">
          <li data-i="⚽">Arma tu plantilla: 5 en cancha, hasta 10 jugadores.</li>
          <li data-i="🪪">Documento de cada jugador: 15 años o más.</li>
          <li data-i="📲">Tu equipo recibe su <b>Camerino</b> y el <b>resumen de cada partido</b>.</li>
          <li data-i="💳">Paga la inscripción para asegurar el cupo.</li>
        </ul>
        <a class="btn btn--wa js-wa" href="#" data-msg="Hola, quiero inscribir a mi equipo en ${esc(NOMBRE)}.">Separar cupo por WhatsApp</a>`;
    },
    incluye() {
      return `<h3 id="sheet-title">Tu inscripción <em>incluye</em></h3><p class="sub">Toda la inscripción va a premios. Esto viene con tu equipo:</p>
        <ul class="list">${C.incluye.map(x => `<li data-i="${x.icono}"><b>${esc(x.titulo)}</b> · ${esc(x.texto)}</li>`).join('')}</ul>
        <button class="btn btn--lime btn--block" type="button" data-reg="">Inscribir mi equipo</button>`;
    },
    categoria(id) {
      const c = C.categorias.find(x => x.id === id);
      const st = estadoCat(c), top = c.premio.escalas[0];
      const stat = (v, l, s2) => `<div class="stat"><b>${v}</b><span>${l}</span>${s2 ? `<small>${s2}</small>` : ''}</div>`;
      const row = (l, v) => `<div class="irow"><span>${l}</span><b>${v}</b></div>`;
      return `<div class="sheet-cat">
          <div class="sheet-cat__head"><span class="sheet-cat__sport">${esc(c.deporte)} · 5 vs 5</span><span class="badge badge--${st.cls}">${st.txt}</span></div>
          <h3 id="sheet-title" class="sheet-cat__name">${esc(c.nombre)}</h3>
          <p class="sheet-cat__age">${esc(c.edad)} · nacidos ${esc(c.nacimiento)}</p>
        </div>
        <div class="stats">
          ${stat(short(top.campeon), 'Campeón', 'en efectivo')}
          ${stat(short(c.inscripcion), 'Inscripción', 'por equipo')}
          ${stat(c.maxJugadores, 'Jugadores', 'máximo, 5 en cancha')}
          ${stat(c.minEquipos + '+', 'Equipos', esc(c.equiposTexto || ''))}
          ${c.arbitraje ? stat(short(c.arbitraje), 'Arbitraje', 'aprox., por partido') : ''}
          ${stat("2×20'", 'Partido', 'dos tiempos')}
        </div>
        <div class="irows">
          ${row('Cancha', esc(c.cancha))}
          ${row('Cuándo', esc(c.cuando))}
          ${row('Premios físicos', esc(c.premio.fisicos || 'Copas y medallas'))}
          ${c.premio.especial ? row('Extra', esc(c.premio.especial)) : ''}
        </div>
        <button class="btn btn--glass btn--block" type="button" data-go="premios" data-close data-cat="${c.id}" style="margin-bottom:8px">Ver premios</button>
        <button class="btn btn--lime btn--block" type="button" data-reg="${c.id}">Inscribir mi equipo</button>`;
    },
    formato() {
      const cat = prizeState.cat;
      const pasos = cat.formato || ['Fase de grupos', 'Semifinales', 'Final'];
      const grupo = L => `<div class="grp2"><b>Grupo ${L}</b>${[1, 2, 3, 4].map(i => `<span class="${i < 3 ? 'q' : ''}">${L}${i}</span>`).join('')}</div>`;
      return `<h3 id="sheet-title">Formato</h3><p class="sub">Con 12 equipos. Si se inscriben más o menos, ajustamos los grupos al cerrar inscripciones.</p>
        <div class="fmt2">
          <div class="fmt2__grps">${grupo('A')}${grupo('B')}${grupo('C')}</div>
          <p class="fmt2__note">Pasan los 2 primeros de cada grupo y los 2 mejores terceros</p>
          <div class="fmt2__ko">${pasos.slice(1).map((x, i, a) => `<div class="ko2 ${i === a.length - 1 ? 'ko2--final' : ''}"><span>${i + 1}</span><b>${esc(x)}</b></div>`).join('')}</div>
        </div>
        <div class="acc"><details><summary>Desempates y penales</summary><div class="body"><ul>
        <li>Ganado 3, empate 1, perdido 0.</li><li>Desempate: diferencia de gol, goles a favor, resultado entre ellos.</li>
        <li>Empate en eliminatoria: 3 penales por equipo; si sigue, muerte súbita.</li></ul></div></details></div>`;
    },
    redes() {
      return `<h3 id="sheet-title">Síguenos</h3><p class="sub">Ahí publicamos los grupos, los resultados, el resumen de cada partido y la carta del jugador de la fecha.</p>
        <div class="socials">${C.redes.map(r => `<a class="social social--${r.id}" href="${esc(r.url)}" target="_blank" rel="noopener">
          <span class="social__ico">${SOCIAL[r.id]}</span><span class="social__txt"><b>${esc(r.nombre)}</b><small>${esc(r.usuario)} · ${esc(r.texto)}</small></span><span class="social__go">Seguir</span></a>`).join('')}</div>`;
    },
    inscritos() {
      const total = C.categorias.reduce((n, c) => n + c.inscritos, 0);
      return `<h3 id="sheet-title">Inscritos</h3><p class="sub">${total ? `${total} ${total === 1 ? 'equipo ya está' : 'equipos ya están'} dentro. Se actualiza en vivo.` : 'Todavía no hay equipos. ¡Sé el primero!'}</p>
        ${C.categorias.map(c => `<div class="cupo-cat"><p class="cupo-cat__t"><b>${esc(c.nombre)}</b><span>${c.inscritos}/${c.maxEquipos}</span></p>${cuposBlock(c, true)}</div>`).join('')}
        <button class="btn btn--lime btn--block" type="button" data-reg="">Inscribir mi equipo</button>`;
    },
    mas() {
      return `<h3 id="sheet-title">Más</h3><p class="sub">Todo lo demás del torneo.</p>
        <div class="menu">
          <button type="button" data-sheet="redes"><span>📲</span>Síguenos<small>Instagram, TikTok, YouTube</small></button>
          <button type="button" data-sheet="reglamento"><span>📋</span>Reglamento<small>Las reglas claras</small></button>
          <button type="button" data-sheet="faq"><span>❓</span>Preguntas<small>Lo que siempre preguntan</small></button>
          <button type="button" data-sheet="incluye"><span>📲</span>Qué incluye<small>Camerino, resumen y más</small></button>
          <button type="button" data-sheet="patrocinar"><span>🤝</span>Patrocinar<small>Tu marca en la valla</small></button>
          ${C.linkEnVivo ? `<a href="${esc(C.linkEnVivo)}" target="_blank" rel="noopener"><span>📺</span>En vivo<small>Grupos y resultados</small></a>` : `<button type="button" disabled style="opacity:.55"><span>📺</span>En vivo<small>Se activa en febrero</small></button>`}
          <button type="button" data-sheet="whatsapp"><span>💬</span>WhatsApp<small>Escríbenos</small></button>
        </div>`;
    },
    reglamento() {
      return `<h3 id="sheet-title">Reglamento</h3><p class="sub">Reglas base. Pueden ajustarse antes del torneo.</p>
        <div class="acc">${C.reglamento.map((r, i) => `<details ${i === 0 ? 'open' : ''}><summary>${esc(r.titulo)}</summary><div class="body"><ul>${r.items.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></details>`).join('')}</div>`;
    },
    faq() {
      return `<h3 id="sheet-title">Preguntas</h3><p class="sub">Si no está aquí, escríbenos.</p>
        <div class="acc">${C.faq.map(f => `<details><summary>${esc(f.p)}</summary><div class="body">${esc(f.r)}</div></details>`).join('')}</div>`;
    },
    patrocinar() {
      const P = C.patrocinio || { paquetes: [] };
      const cards = P.paquetes.map(k => `<div class="pk ${k.id === 'principal' ? 'pk--main' : ''}">
          <div class="pk__top"><b>${esc(k.nombre)}</b>${P.mostrarPrecios ? `<span>${money(k.precio)}</span>` : ''}</div>
          ${k.cupos ? `<small class="pk__cupos">${k.cupos === 1 ? 'Cupo único' : k.cupos + ' cupos'}</small>` : ''}
          <ul>${k.items.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('');
      return `<h3 id="sheet-title">Patrocina</h3><p class="sub">Tu marca en ${esc(NOMBRE)}: en la cancha, en el Camerino y en el resumen de cada partido.${P.nota ? ' ' + esc(P.nota) : ''}</p>
        <div class="pks">${cards}</div>${P.premioEspecial ? `<p class="sub">🎁 ${esc(P.premioEspecial)}</p>` : ''}
        <a class="btn btn--wa js-wa" href="#" data-msg="Hola, quiero patrocinar ${esc(NOMBRE)}.">Quiero patrocinar</a>`;
    },
    whatsapp() {
      const q = ['¿Cómo inscribo a mi equipo?', '¿Cuáles son los medios de pago?', '¿Qué es el Camerino?', '¿Quedan cupos?', '¿Cuánto vale el arbitraje?', 'Quiero patrocinar el torneo'];
      return `<h3 id="sheet-title">Hablemos</h3>
        <div class="bubble">¡Hola! ⚽ Elige una pregunta y te llevamos al chat con el mensaje listo.</div>
        <div class="chips">${q.map(x => `<a target="_blank" rel="noopener" href="${waLink('Hola, sobre ' + NOMBRE + ': ' + x)}">${esc(x)}</a>`).join('')}</div>
        <a class="btn btn--wa js-wa" href="#" data-msg="Hola, quiero más información sobre ${esc(NOMBRE)}.">Abrir WhatsApp · +57 322 246 2392</a>`;
    }
  };
  function sheets() {
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-sheet]');
      if (t) { const fn = SHEETS[t.dataset.sheet]; fn && openSheet(fn(t.dataset.arg)); return; }
      const c = e.target.closest('[data-close]');
      if (c && c.closest('#sheet')) {
        if (c.dataset.cat) selectPrizeCat(c.dataset.cat);
        closeSheet();
      }
    });
    addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
    // Arrastrar la hoja hacia abajo para cerrarla
    const panel = $('.sheet__panel'); let y0 = null;
    panel.addEventListener('touchstart', e => { if ($('#sheet-body').scrollTop <= 0) y0 = e.touches[0].clientY; }, { passive: true });
    panel.addEventListener('touchmove', e => { if (y0 == null) return; const d = e.touches[0].clientY - y0; if (d > 0) panel.style.transform = `translateY(${d}px)`; }, { passive: true });
    panel.addEventListener('touchend', e => { if (y0 == null) return; const d = e.changedTouches[0].clientY - y0; panel.style.transform = ''; y0 = null; if (d > 110) closeSheet(); });
  }

  /* =========================================================
     INICIO: cuenta regresiva
     ========================================================= */
  function countdown() {
    const label = $('#cd-label'), u = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
    function target() {
      return ({ antes: [F.abre, 'Abren inscripciones en'], abiertas: [F.cierra, 'Cierran inscripciones en'], cerradas: [F.inicio, 'Arranca el torneo en'],
        enJuego: [null, '¡El torneo está en juego!'], terminado: [null, '¡Gracias por jugar!'] })[fase()];
    }
    let first = true;
    function set(el, v) {
      const s = String(v).padStart(2, '0'); if (el.textContent === s) return;
      el.textContent = s;
      if (hasGsap && !calm && !first && !document.getElementById('intro')) gsap.fromTo(el.parentElement, { rotationX: -90 }, { rotationX: 0, duration: .5, ease: 'back.out(2)', overwrite: 'auto' });
    }
    function tick() {
      const [t, txt] = target(); label.textContent = txt;
      if (!t) { $('.cd__row').style.display = 'none'; return; }
      let d = Math.max(0, t - new Date());
      const D = Math.floor(d / 864e5); d -= D * 864e5; const H = Math.floor(d / 36e5); d -= H * 36e5; const M = Math.floor(d / 6e4); d -= M * 6e4;
      set(u.d, D); set(u.h, H); set(u.m, M); set(u.s, Math.floor(d / 1000));
      first = false;
    }
    tick(); setInterval(tick, 1000);
  }

  /* =========================================================
     CATEGORÍAS: coverflow 3D
     ========================================================= */
  const ICON = {
    ball: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 4.5h-5L8 10z"/></svg>',
    volley: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3c-1 5 1 9 7.5 10.5M3.3 10C8 9 11.5 11 12 21M5 18c3-4 7-5 14-3.5"/></svg>'
  };
  function estadoCat(c) {
    const f = fase();
    if (c.inscritos >= c.maxEquipos) return { cls: 'full', txt: 'Llena' };
    if (f === 'antes') return C.inscripcion && C.inscripcion.preinscripcion
      ? { cls: 'open', txt: 'Abierta' } : { cls: 'soon', txt: 'Abre pronto' };
    if (f === 'abiertas') return { cls: 'open', txt: 'Abierta' };
    if (c.inscritos < c.minEquipos) return { cls: 'closed', txt: 'No abre' };
    return { cls: 'closed', txt: 'Cerrada' };
  }
  const THEME = { mini: 'c-mini', pre: 'c-pre', juvenil: 'c-juvenil', libre: 'c-libre', voley: 'c-voley' };
  // Barra de cupos + nombres de las iglesias inscritas
  function cuposBlock(c, compact) {
    const names = c.iglesias || [];
    const slots = Array.from({ length: c.maxEquipos }, (_, i) => `<i class="${i < c.inscritos ? 'on' : ''} ${i < c.minEquipos ? 'min' : ''}"></i>`).join('');
    return `<div class="cupos ${compact ? 'cupos--sm' : ''}">
      ${compact ? '' : `<p class="cupos__t">Equipos inscritos <b>${c.inscritos}/${c.maxEquipos}</b></p>`}
      <div class="cupos__slots" title="Las rayas marcadas son el mínimo para abrir">${slots}</div>
      ${names.length ? `<div class="cupos__names">${names.map(n => `<span>⛪ ${esc(n)}</span>`).join('')}</div>` : `<p class="cupos__empty">Aún no hay equipos. Faltan ${c.minEquipos} para abrir.</p>`}
    </div>`;
  }
  // El número de inscritos y sus nombres ya no se muestran al público
  function renderLive() {
    const el = $('#live'); if (el) el.remove();
    return;
    const total = C.categorias.reduce((n, c) => n + c.inscritos, 0);
    const names = C.categorias.flatMap(c => (c.iglesias || []).map(n => `${n} · ${c.nombre}`));
    el.innerHTML = total
      ? `<span class="live__dot"></span><b>${total}</b> ${total === 1 ? 'equipo inscrito' : 'equipos inscritos'}<span class="live__names"><span class="live__track">${names.concat(names).map(n => `<i>${esc(n)}</i>`).join('')}</span></span><span class="live__go">Ver ›</span>`
      : `<span class="live__dot"></span>Inscripciones abiertas · <b>sé el primer equipo</b><span class="live__go">Ver ›</span>`;
  }
  const SOCIAL = {
    instagram: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" class="f"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.8 2.3 4.5 5 4.8"/></svg>',
    youtube: '<svg viewBox="0 0 24 24"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" class="f"/></svg>',
    facebook: '<svg viewBox="0 0 24 24"><path d="M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H9v3h2.7V21"/></svg>'
  };
  function renderRedes() {
    const el = $('#redes'); if (!el || !C.redes) return;
    el.innerHTML = C.redes.map(r => `<a class="red social--${r.id}" href="${esc(r.url)}" target="_blank" rel="noopener">
      <span class="red__glow" aria-hidden="true"></span>
      <span class="red__ico">${SOCIAL[r.id]}</span>
      <span class="red__txt"><b>${esc(r.nombre)}</b><small>${esc(r.usuario)}</small><i>${esc(r.texto)}</i></span>
      <span class="red__go">Seguir</span>
    </a>`).join('');
    // inclinación 3D al pasar el dedo o el mouse
    $$('.red', el).forEach(card => {
      card.addEventListener('pointermove', e => {
        const b = card.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
        card.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(0)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }
  function renderFollow() {
    const el = $('#follow'); if (!el || !C.redes) return;
    el.innerHTML = `<span class="follow__lbl">Síguenos</span>${C.redes.map(r => `<a class="follow__btn social--${r.id}" href="${esc(r.url)}" target="_blank" rel="noopener" aria-label="${esc(r.nombre)} ${esc(r.usuario)}">${SOCIAL[r.id]}</a>`).join('')}`;
  }
  function categories(refresh) {
    const cf = $('#coverflow');
    cf.innerHTML = C.categorias.map(c => {
      const st = estadoCat(c);
      const premio = c.premio.tipo === 'dinero' ? money(c.premio.escalas[0].campeon) : 'Trofeo';
      return `<div class="ccard ${THEME[c.id] || 'c-libre'}">
        <button class="ccard__in" type="button" data-sheet="categoria" data-arg="${c.id}" aria-label="${esc(c.nombre)}: ver detalles">
          <div class="ccard__top"><span class="ccard__sport">${ICON[c.icono] || ''}${esc(c.deporte)}</span><span class="badge badge--${st.cls}">${st.txt}</span></div>
          <span class="ccard__big" aria-hidden="true">${esc(c.nombre.charAt(0))}</span>
          <h3 class="ccard__name">${esc(c.nombre)}</h3>
          <p class="ccard__age">${esc(c.edad)}</p>
          <div class="ccard__chips"><span>${esc(c.cancha)}</span><span>${esc(c.cuando.split(' + ')[0])}</span></div>
          <div class="ccard__foot">
            <div class="ccard__prize"><small>Campeón</small><b>${premio}</b></div>
            <span class="ccard__open" aria-hidden="true">+</span>
          </div>
        </button></div>`;
    }).join('');
    $('#cf-dots').innerHTML = C.categorias.map(() => '<span></span>').join('');
    if (refresh) return;
    cf.addEventListener('scroll', () => requestAnimationFrame(coverflowUpdate), { passive: true });
    addEventListener('resize', coverflowUpdate);
    // empieza en Libre
    requestAnimationFrame(() => {
      const i = Math.max(0, C.categorias.findIndex(c => c.destacada));
      const card = cf.children[i]; cf.scrollLeft = card.offsetLeft - (cf.clientWidth - card.clientWidth) / 2;
      coverflowUpdate();
    });
    // escritorio: arrastrar con el mouse y rueda horizontal
    let down = false, sx = 0, sl = 0, moved = false;
    cf.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = cf.scrollLeft; cf.style.scrollSnapType = 'none'; });
    addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 5) moved = true; cf.scrollLeft = sl - d; });
    addEventListener('pointerup', () => { if (!down) return; down = false; cf.style.scrollSnapType = ''; });
    cf.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    cf.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { cf.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  }
  function coverflowUpdate() {
    const cf = $('#coverflow'); if (!cf) return;
    const mid = cf.scrollLeft + cf.clientWidth / 2;
    let best = 0, bestD = Infinity;
    Array.from(cf.children).forEach((card, i) => {
      const c = card.offsetLeft + card.clientWidth / 2;
      const d = (c - mid) / card.clientWidth;               // -1..1 aprox
      if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
      const k = Math.max(-1.6, Math.min(1.6, d));
      card.style.transform = `translateX(${-k * 14}%) rotateY(${-k * 32}deg) translateZ(${-Math.abs(k) * 120}px) scale(${1 - Math.abs(k) * .08})`;
      card.style.zIndex = String(100 - Math.round(Math.abs(k) * 10));
      card.style.opacity = String(1 - Math.min(.55, Math.abs(k) * .4));
      card.firstElementChild.style.setProperty('--shine', `${k * 160}%`);
    });
    $$('#cf-dots span').forEach((s, i) => s.classList.toggle('on', i === best));
  }

  /* =========================================================
     PREMIOS
     ========================================================= */
  const prizeState = { cat: null, n: 8 };
  const MAX_PRIZE = Math.max(...C.categorias.filter(c => c.premio.tipo === 'dinero').map(c => c.premio.escalas[0].campeon));
  function prizeFor(cat, n) {
    if (n < cat.minEquipos) return null;
    if (cat.premio.tipo !== 'dinero') return { especie: true };
    return cat.premio.escalas.find(s => n >= s.min) || null;
  }
  function selectPrizeCat(id) {
    prizeState.cat = C.categorias.find(c => c.id === id) || prizeState.cat;
    $$('#pz-cats button').forEach(b => b.setAttribute('aria-checked', b.dataset.id === prizeState.cat.id));
    renderPrize(true);
  }
  function prizes() {
    prizeState.cat = C.categorias.find(c => c.destacada) || C.categorias[0];
    $('#pz-cats').innerHTML = C.categorias.map(c => `<button type="button" role="radio" aria-checked="${c === prizeState.cat}" data-id="${c.id}">${esc(c.nombre)}</button>`).join('');
    $('#pz-cats').addEventListener('click', e => { const b = e.target.closest('button'); if (b) selectPrizeCat(b.dataset.id); });
    renderPrize(false);
  }
  function countTo(el, to) {
    const from = Number(el.dataset.v || 0); el.dataset.v = to;
    if (!hasGsap) { el.textContent = money(to); return; }
    const o = { v: from };
    gsap.to(o, { v: to, duration: .9, ease: 'power3.out', onUpdate: () => { el.textContent = money(Math.round(o.v / 10000) * 10000); } });
  }
  function renderPrize(animate) {
    const cat = prizeState.cat, n = prizeState.n = cat.maxEquipos;
    $('#pz-fee').textContent = 'Inscripción ' + money(cat.inscripcion) + ' por equipo';
    const p = prizeFor(cat, n), camp = $('#pz-camp'), sub = $('#pz-sub');
    if (p.especie) {
      camp.textContent = 'Trofeo'; camp.dataset.v = 0; sub.textContent = 'Medallas'; sub.dataset.v = 0;
    } else { countTo(camp, p.campeon); countTo(sub, p.sub); }
    $('#pz-camp-x').hidden = $('#pz-sub-x').hidden = !!p.especie;
    const E = cat.premio.escalas || [];
    const tr = (k, a, b2) => `<div class="tier"><span>${k}</span><b>${a}</b><b>${b2}</b></div>`;
    const FT = cat.premio.fisicosTiers || [];
    $('#pz-note').innerHTML = p.especie ? '' :
      `<p class="tiers__t">Efectivo fijo</p>` +
      `<div class="tier tier--head"><span>Equipos</span><b>Campeón</b><b>Subcampeón</b></div>` +
      E.map((e, i) => tr(i === 0 ? e.min + ' o más' : e.min + ' a ' + (E[i - 1].min - 1), short(e.campeon), short(e.sub))).join('') +
      (FT.length ? `<p class="tiers__t">${esc(cat.premio.fisicos || 'Premios físicos')}</p>` + FT.map(f => `<div class="tier tier--low"><span>${esc(f.k)}</span><em>${esc(f.t)}</em></div>`).join('') : '') +
      (cat.premio.tercero ? `<p class="tiers__foot">3er puesto: ${esc(cat.premio.tercero.toLowerCase())}.</p>` : '');
    $('#pz-format-txt').textContent = (cat.formato || ['Grupos', 'Semis', 'Final']).map(x => /grupos/i.test(x) ? 'Grupos' : x.split(' ')[0]).join(' → ');
    $('#pz-cats').hidden = C.categorias.length < 2;
    scenes.trophy && scenes.trophy.set(1, 0);
    if (animate && hasGsap) gsap.fromTo('#pz-result', { scale: .96 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
  }

  /* =========================================================
     AGENDA
     ========================================================= */
  function agenda() {
    const days = $('#days'), box = $('#agenda');
    const short = { f1: ['Fecha 1-2', '12 – 14 feb'], f2: ['Fecha 3', '19 – 21 feb'], f3: ['Cuartos', '26 – 28 feb'], f4: ['Final', '5 – 7 mar'] };
    days.innerHTML = C.calendario.map((d, i) => `<button class="day" type="button" role="tab" aria-selected="${i === 0}" data-i="${i}"><b>${short[d.id] ? short[d.id][0] : esc(d.etiqueta)}</b><small>${short[d.id] ? short[d.id][1] : ''}</small></button>`).join('');
    function show(i, animate) {
      const d = C.calendario[i];
      $$('.day', days).forEach(b => b.setAttribute('aria-selected', Number(b.dataset.i) === i));
      box.innerHTML = `<p class="agenda__title"><b>${esc(d.titulo)}</b> · ${esc(d.horario)}</p>` + d.canchas.map(c => `
        <div class="court"><p class="court__name"><i></i>${esc(c.nombre)}</p>
          ${c.items.map(it => `<div class="match ${it.final ? 'match--final' : ''}">
            <span class="match__h">${esc(it.hora)}</span><span class="match__t">${it.final ? '🏆 ' : ''}${esc(it.texto)}</span>
            ${it.detalle ? `<button class="match__info" type="button" aria-label="Detalle" data-tip="${esc(it.detalle)}">i</button>` : '<span></span>'}
          </div>`).join('')}
        </div>`).join('') + (d.cierre ? `<div class="closing"><b>${esc(d.cierre.hora)}</b><p><strong>${esc(d.cierre.texto)}</strong> · ${esc(d.cierre.detalle)}</p></div>` : '');
      if (animate && hasGsap) gsap.fromTo('#agenda > *', { y: 18, opacity: 0, rotationX: -20 }, { y: 0, opacity: 1, rotationX: 0, duration: .55, stagger: .07, ease: 'power3.out' });
    }
    days.addEventListener('click', e => { const b = e.target.closest('.day'); if (b) show(Number(b.dataset.i), true); });
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-tip]'); if (!b) return;
      openSheet(`<h3 id="sheet-title">Detalle</h3><p class="sub">${b.dataset.tip}</p>`);
    });
    // por defecto, el día del torneo que toca (o el primero)
    const now = new Date(), day = now.getDate(), month = now.getMonth();
    show(0, false);
  }

  /* =========================================================
     INCLUYE: lo que trae la inscripción
     ========================================================= */
  const PREVIEW = {
    camerino: `<div class="pv pv-phone"><i class="pv-notch"></i><div class="pv-row"><span class="pv-shirt"></span><div><b>Tu equipo</b><small>Grupo A · 2º</small></div></div><div class="pv-table"><p><span>1</span>Galácticos<b>6</b></p><p class="me"><span>2</span>Tu equipo<b>4</b></p><p><span>3</span>Rayo FC<b>3</b></p></div><div class="pv-chips"><span>Plantilla</span><span>Tabla</span><span>Goles</span></div></div>`,
    resumen: `<div class="pv pv-video"><div class="pv-play"></div><div class="pv-bar"><i></i></div><p class="pv-score"><span>Tu equipo</span><b>3 – 2</b><span>Rayo FC</span></p></div>`,
    var: `<div class="pv pv-var"><div class="pv-screen"><span>VAR</span><i class="pv-line"></i></div><p>Revisando jugada…</p></div>`,
    arbitros: `<div class="pv pv-ref"><span class="pv-card y"></span><span class="pv-card r"></span><svg viewBox="0 0 48 48"><circle cx="18" cy="28" r="12"/><path d="M28 22h16v8H30"/></svg></div>`,
    petos: `<div class="pv pv-bib"><svg viewBox="0 0 80 80"><path d="M26 8l-16 8 6 16 8-4v44h32V28l8 4 6-16-16-8c-2 6-8 10-14 10s-12-4-14-10z"/><text x="40" y="56" text-anchor="middle">10</text></svg></div>`,
    carta: `<div class="pv pv-mvp"><div class="pv-mvp__card"><b>91</b><small>MVP</small><span class="pv-mvp__ph"></span><p>Figura de la fecha</p></div></div>`,
    foto: `<div class="pv pv-photo"><div class="pv-frame"><span></span><span></span><span></span><span></span><span></span></div><p>Foto oficial</p></div>`
  };
  function incluye() {
    const el = $('#incluye'); if (!el) return;
    el.innerHTML = C.incluye.map((x, i) => `<article class="inc__card ${x.destacado ? 'is-big' : ''}">
      <div class="inc__pv" aria-hidden="true">${PREVIEW[x.id] || ''}</div>
      <div class="inc__txt"><span class="inc__n">${String(i + 1).padStart(2, '0')}</span><small class="inc__tag">${esc(x.tag || '')}</small><b>${esc(x.titulo)}</b><p>${esc(x.texto)}</p></div>
    </article>`).join('');
    const dots = $('#inc-dots');
    if (dots) {
      dots.innerHTML = C.incluye.map(() => '<span></span>').join('');
      const upd = () => { const w = el.firstElementChild ? el.firstElementChild.offsetWidth + 12 : 1; const i = Math.round(el.scrollLeft / w); $$('span', dots).forEach((d, k) => d.classList.toggle('on', k === i)); };
      el.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true }); upd();
    }
  }
  // Nombre del torneo (sale de config.js)
  function nombre() {
    document.title = NOMBRE;
    const [a, b] = C.nombreCorto || [C.nombre, ''];
    const t1 = $('#home-t1');
    if (t1) { t1.textContent = a; if (a.length > 9) { const k = 9 / a.length; t1.style.fontSize = `clamp(${Math.round(56 * k)}px, ${(19 * k).toFixed(1)}vw, ${Math.round(150 * k)}px)`; } }
    $('#home-t2') && ($('#home-t2').textContent = b);
    $('#home-chip') && ($('#home-chip').textContent = C.edicion + ' · ' + C.subtitulo);
    $('#home-fechas') && ($('#home-fechas').textContent = C.fechasCorto);
    $$('[data-nombre]').forEach(e => { e.textContent = C.nombre; });
  }

  /* =========================================================
     INTRO
     ========================================================= */
  function intro() {
    if (!hasGsap) return;
    // Entrada sobria: el escudo aparece de una sola pieza, sin animaciones que bajen
    gsap.timeline()
      .from('.home__brand', { opacity: 0, scale: .94, duration: .8, ease: 'power3.out' })
      .from('.home__meta, .cd, .follow', { y: 12, opacity: 0, duration: .5, stagger: .08 }, '-=.4')
      .from('.dock', { y: 100, duration: .7, ease: 'expo.out' }, '-=.5')
      .from('.top, .wa', { opacity: 0, duration: .4 }, '-=.4');
  }

  /* =========================================================
     ARRANQUE
     ========================================================= */
  document.addEventListener('DOMContentLoaded', () => {
    // En equipos lentos, las animaciones siguen el tiempo real en vez de congelarse
    if (hasGsap) gsap.ticker.lagSmoothing(1200, 33);
    nombre(); categories(); prizes(); agenda(); incluye();
    sheets(); countdown();
    if (has3D) {
      try { scenes.home = homeScene(); scenes.trophy = trophyScene(); renderPrize(false); }
      catch (err) { console.warn('3D no disponible:', err); }
    }
    window.FCApp = {
      closeSheet,
      // la inscripción avisa cuando cambian los cupos
      refreshDonaciones() {},
      refreshCupos() {
        const cf = $('#coverflow'), x = cf.scrollLeft;
        categories(true); cf.scrollLeft = x; coverflowUpdate(); renderLive();
      }
    };
    renderLive(); renderFollow(); renderRedes();
    router();
    intro();
    if (current !== 'inicio') enterAnim(current);
    // Aviso una sola vez: dónde está "Más"
    let seen = false; try { seen = localStorage.getItem('fc-tip') === '1'; } catch (e) {}
    if (!seen) {
      setTimeout(() => { $('#tip').classList.add('show'); }, 4200);
      setTimeout(() => { $('#tip').classList.remove('show'); try { localStorage.setItem('fc-tip', '1'); } catch (e) {} }, 9500);
    }
  });
})();
