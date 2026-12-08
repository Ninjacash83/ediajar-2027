import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Pause, RotateCcw, CheckCircle2, Info, Gamepad2 } from 'lucide-react';
import * as THREE from 'three';

const ECLIPSE_TYPES = [
  {
    id: 'solar_total',
    name: 'Gerhana Matahari Total',
    emoji: '🌑',
    description: 'Terjadi saat Bulan menutupi seluruh piringan Matahari. Langit menjadi gelap di siang hari selama beberapa menit.',
    conditions: ['Fase Bulan Baru', 'Bulan tepat di antara Bumi & Matahari', 'Umbra Bulan mengenai permukaan Bumi'],
    quiz: { q: 'Apa yang terjadi ketika Bulan sepenuhnya menutupi Matahari?', a: 'Gerhana Matahari Total', options: ['Gerhana Bulan Total', 'Gerhana Matahari Total', 'Gerhana Matahari Cincin', 'Supermoon'] }
  },
  {
    id: 'solar_annular',
    name: 'Gerhana Matahari Cincin',
    emoji: '💍',
    description: 'Terjadi saat Bulan berada di titik terjauh dari Bumi (apogee) sehingga tampak lebih kecil, membentuk cincin api di sekitarnya.',
    conditions: ['Fase Bulan Baru', 'Bulan di dekat apogee (jauh dari Bumi)', 'Bayangan umbra tidak mencapai Bumi'],
    quiz: { q: 'Mengapa terjadi Gerhana Matahari Cincin?', a: 'Bulan di dekat apogee (jauh dari Bumi)', options: ['Bumi berputar terlalu cepat', 'Bulan di dekat apogee (jauh dari Bumi)', 'Matahari lebih kecil dari biasanya', 'Bumi lebih dekat ke Matahari'] }
  },
  {
    id: 'lunar_total',
    name: 'Gerhana Bulan Total',
    emoji: '🔴',
    description: 'Terjadi saat Bulan masuk sepenuhnya ke umbra Bumi. Bulan tampak merah (Blood Moon) karena cahaya Matahari dibiaskan atmosfer Bumi.',
    conditions: ['Fase Bulan Purnama', 'Bulan masuk umbra Bumi', 'Bumi berada di antara Matahari & Bulan'],
    quiz: { q: 'Mengapa Bulan tampak merah saat Gerhana Bulan Total?', a: 'Cahaya Matahari dibiaskan atmosfer Bumi', options: ['Bulan terbakar', 'Cahaya Matahari dibiaskan atmosfer Bumi', 'Bayangan Mars mengenai Bulan', 'Bulan berubah warna sendiri'] }
  },
  {
    id: 'lunar_partial',
    name: 'Gerhana Bulan Sebagian',
    emoji: '🌒',
    description: 'Terjadi saat sebagian Bulan masuk umbra Bumi. Bagian yang terkena umbra tampak lebih gelap dari bagian lainnya.',
    conditions: ['Fase Bulan Purnama', 'Bulan hanya sebagian masuk umbra', 'Posisi tidak sejajar sempurna'],
    quiz: { q: 'Kapan Gerhana Bulan Sebagian terjadi?', a: 'Saat Bulan hanya sebagian masuk umbra Bumi', options: ['Saat Bulan Baru', 'Saat Bulan hanya sebagian masuk umbra Bumi', 'Setiap malam', 'Saat Matahari terbenam'] }
  },
];

// Build a dashed circle orbit line in XZ plane
function createDashedOrbit(radius, centerX = 0, centerZ = 0, segments = 128, dashRatio = 0.55) {
  const points = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(centerX + Math.cos(a) * radius, 0, centerZ + Math.sin(a) * radius));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const mat = new THREE.LineDashedMaterial({
    color: 0x4488BB,
    dashSize: 0.8,
    gapSize: 0.5,
    transparent: true,
    opacity: 0.6,
  });
  const line = new THREE.Line(geo, mat);
  line.computeLineDistances();
  return line;
}

function EclipseScene({ eclipseType, running, speed, onHoverInfo }) {
  const mountRef = useRef(null);
  const rendererRef = useRef(null);
  const animRef = useRef(null);
  const clockRef = useRef(new THREE.Clock());
  const timeRef = useRef(0);
  const runningRef = useRef(running);
  const speedRef = useRef(speed);
  const onHoverInfoRef = useRef(onHoverInfo);
  const sceneDataRef = useRef({});

  useEffect(() => { runningRef.current = running; }, [running]);
  useEffect(() => { speedRef.current = speed; }, [speed]);
  useEffect(() => { onHoverInfoRef.current = onHoverInfo; }, [onHoverInfo]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const W = mount.clientWidth || 800;
    const H = mount.clientHeight || 500;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000005);

    // Camera
    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 2000);
    camera.position.set(0, 8, 28);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.8;
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Stars
    const starGeo = new THREE.BufferGeometry();
    const starCount = 3000;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i++) {
      starPositions[i] = (Math.random() - 0.5) * 800;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.3, transparent: true, opacity: 0.8 });
    scene.add(new THREE.Points(starGeo, starMat));

    const isSolar = eclipseType === 'solar_total' || eclipseType === 'solar_annular';

    // --- SUN ---
    const sunGeo = new THREE.SphereGeometry(5, 64, 64);
    const sunMat = new THREE.MeshStandardMaterial({
      color: 0xFFA500,
      emissive: 0xFFCC00,
      emissiveIntensity: 3,
      roughness: 0.6,
    });
    const sun = new THREE.Mesh(sunGeo, sunMat);

    // Sun glow (sprite)
    const glowTexture = createGlowTexture();
    const glowMat = new THREE.SpriteMaterial({ map: glowTexture, color: 0xFFAA00, transparent: true, opacity: 0.5, depthWrite: false });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.set(28, 28, 1);

    // Sun light
    const sunLight = new THREE.PointLight(0xFFF0CC, 4, 500);
    const ambientLight = new THREE.AmbientLight(0x334466, 1.2);
    scene.add(ambientLight);
    scene.add(sunLight);

    // Corona (solar glow ring)
    const coronaGeo = new THREE.RingGeometry(5.1, 9, 64);
    const coronaMat = new THREE.MeshBasicMaterial({ color: 0xFFCC66, side: THREE.DoubleSide, transparent: true, opacity: 0.15 });
    const corona = new THREE.Mesh(coronaGeo, coronaMat);

    if (isSolar) {
      // Sun far right
      sun.position.set(18, 0, 0);
      glow.position.set(18, 0, 0);
      sunLight.position.set(18, 0, 0);
      corona.position.set(18, 0, 0);
      corona.lookAt(camera.position);
    } else {
      // Sun far left (smaller, representing far distance)
      sun.position.set(-22, 0, 0);
      glow.position.set(-22, 0, 0);
      sunLight.position.set(-22, 0, 0);
      sun.scale.setScalar(0.7);
      glow.scale.set(18, 18, 1);
    }
    scene.add(sun, glow, corona);

    // --- EARTH ---
    const earthGeo = new THREE.SphereGeometry(3.5, 64, 64);
    const earthMat = new THREE.MeshBasicMaterial({
      map: createEarthTexture(),
    });
    const earth = new THREE.Mesh(earthGeo, earthMat);

    // Atmosphere glow
    const atmGeo = new THREE.SphereGeometry(3.7, 64, 64);
    const atmMat = new THREE.MeshPhongMaterial({
      color: 0x55AAFF,
      transparent: true,
      opacity: 0.22,
      side: THREE.FrontSide,
    });
    const atmosphere = new THREE.Mesh(atmGeo, atmMat);

    if (isSolar) {
      earth.position.set(-8, 0, 0);
      atmosphere.position.set(-8, 0, 0);
    } else {
      earth.position.set(0, 0, 0);
      atmosphere.position.set(0, 0, 0);
    }
    scene.add(earth, atmosphere);

    // --- MOON ---
    const moonScale = eclipseType === 'solar_annular' ? 0.75 : 1.0;
    const moonGeo = new THREE.SphereGeometry(1.0 * moonScale, 64, 64);
    const moonMat = new THREE.MeshBasicMaterial({
      map: createMoonTexture(),
      color: 0xDDDDCC,
    });
    const moon = new THREE.Mesh(moonGeo, moonMat);
    scene.add(moon);

    // Umbra cone (shadow volume)
    const umbraGroup = new THREE.Group();
    if (isSolar) {
      // Moon shadow cone pointing toward earth
      const umbraGeo = new THREE.ConeGeometry(0.01, 18, 32, 1, true);
      const umbraMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.6, side: THREE.BackSide });
      const umbraCone = new THREE.Mesh(umbraGeo, umbraMat);
      umbraGroup.add(umbraCone);
    } else {
      // Earth shadow cone pointing toward moon
      const umbraGeo = new THREE.ConeGeometry(3.5, 30, 32, 1, true);
      const umbraMat = new THREE.MeshBasicMaterial({ color: 0x000011, transparent: true, opacity: 0.7, side: THREE.BackSide });
      const umbraCone = new THREE.Mesh(umbraGeo, umbraMat);
      umbraGroup.add(umbraCone);
    }
    scene.add(umbraGroup);

    // Dashed orbit paths
    const moonOrbitRadius = isSolar ? 10 : 6;
    const moonOrbitCenterX = isSolar ? -8 : 0;
    const moonOrbitLine = createDashedOrbit(moonOrbitRadius, moonOrbitCenterX, 0);
    scene.add(moonOrbitLine);

    // For solar: also show Earth's orbit reference (smaller ring around sun area)
    if (!isSolar) {
      // Earth orbit around sun (simplified visual)
      const earthOrbitLine = createDashedOrbit(22, 0, 0, 128);
      earthOrbitLine.material.color.set(0x334466);
      earthOrbitLine.material.opacity = 0.25;
      scene.add(earthOrbitLine);
    }

    // Store objects for raycasting
    sceneDataRef.current = { earth, moon, sun, isSolar };

    // Labels (using canvas textures)
    const labels = [];
    const labelData = isSolar
      ? [{ text: 'MATAHARI', pos: [18, -7, 0] }, { text: 'BULAN', pos: [0, -2.5, 0] }, { text: 'BUMI', pos: [-8, -5, 0] }]
      : [{ text: 'MATAHARI', pos: [-22, -5, 0] }, { text: 'BUMI', pos: [0, -5, 0] }, { text: 'BULAN', pos: [0, -2.5, 0] }];

    labelData.forEach(({ text, pos }) => {
      const sprite = makeTextSprite(text);
      sprite.position.set(...pos);
      scene.add(sprite);
      labels.push(sprite);
    });

    // Raycaster for hover
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2(-99, -99);
    let hoveredObject = null;

    const handleMouseMove = (e) => {
      const rect = mount.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    mount.addEventListener('mousemove', handleMouseMove);
    mount.addEventListener('mouseleave', () => {
      onHoverInfoRef.current(null);
      hoveredObject = null;
    });

    // Animate
    const animate = () => {
      animRef.current = requestAnimationFrame(animate);
      const delta = clockRef.current.getDelta();
      if (runningRef.current) timeRef.current += delta * speedRef.current;
      const t = timeRef.current;

      // Oscillate moon across
      const moonAngle = Math.sin(t * 0.3) * 1.1; // -1.1 to 1.1 (1 = fully covering)

      if (isSolar) {
        // Moon orbits Earth in a full circle (XZ plane), Earth is at (-8, 0, 0)
        const orbitRadius = 10;
        const orbitAngle = t * 0.3;
        const moonX = -8 + Math.cos(orbitAngle) * orbitRadius;
        const moonZ = Math.sin(orbitAngle) * orbitRadius;
        moon.position.set(moonX, 0, moonZ);

        // Rotate bodies
        earth.rotation.y += delta * 0.1;
        moon.rotation.y += delta * 0.05;
        sun.rotation.y += delta * 0.02;

        // Eclipse when moon is roughly between Sun (x=18) and Earth (x=-8)
        // i.e. moonX near -8 (orbiting toward Sun side: cos(angle) ~ +1 → moonX ≈ -8+10 = 2)
        // Sun is at x=18, Earth at x=-8. Moon is "between" when moonX > -8 and moonZ ≈ 0
        const dxToSunDir = moonX - (-8); // positive = toward sun side
        const inEclipse = dxToSunDir > 8 && Math.abs(moonZ) < 2.5;
        const coverage = inEclipse ? Math.max(0, 1 - Math.abs(moonZ) / 2.5) : 0;

        if (inEclipse) {
          umbraGroup.position.set(moonX, 0, moonZ);
          umbraGroup.rotation.z = Math.PI / 2;
          umbraGroup.children[0].material.opacity = coverage * 0.7;
        } else {
          umbraGroup.children[0].material.opacity = 0;
        }

        // Eclipse lighting
        ambientLight.intensity = 0.3 - coverage * 0.25;
        sunLight.intensity = 3 - coverage * 2;
        corona.material.opacity = coverage > 0.5 ? 0.5 : 0.15;
        moonMat.color.set(0xBBBBBB);

      } else {
        // Lunar eclipse: Moon orbits Earth in full circle (XZ plane), Earth at (0,0,0)
        // Sun at (-22, 0, 0) → shadow cone points toward +X direction
        const orbitRadius = 6;
        const orbitAngle = t * 0.25;
        const moonX = Math.cos(orbitAngle) * orbitRadius;
        const moonZ = Math.sin(orbitAngle) * orbitRadius;
        moon.position.set(moonX, 0, moonZ);

        earth.rotation.y += delta * 0.1;
        moon.rotation.y += delta * 0.05;

        // Shadow cone from earth pointing away from sun (+X direction)
        umbraGroup.position.set(0, 0, 0);
        umbraGroup.rotation.z = -Math.PI / 2;

        // Moon is in shadow when on the +X side (opposite sun) and near Z=0
        const inShadow = moonX > 2 && Math.abs(moonZ) < 3;
        const deepShadow = moonX > 3.5 && Math.abs(moonZ) < 1.5;

        if (eclipseType === 'lunar_total') {
          if (deepShadow) {
            moonMat.color.set(0xCC2200); // blood red
          } else if (inShadow) {
            moonMat.color.set(0x884400);
          } else {
            moonMat.color.set(0xDDDDCC);
          }
        } else {
          if (inShadow) {
            moonMat.color.set(0x666666);
          } else {
            moonMat.color.set(0xDDDDCC);
          }
        }

        ambientLight.intensity = 0.3;
        sunLight.intensity = 2;
      }

      // Subtle camera bob
      camera.position.y = 8 + Math.sin(t * 0.15) * 0.3;
      camera.lookAt(0, 0, 0);

      // Raycaster hover detection
      raycaster.setFromCamera(mouse, camera);
      const { earth: e3, moon: m3, sun: s3, isSolar: iS } = sceneDataRef.current;
      const targets = [e3, m3, s3].filter(Boolean);
      const intersects = raycaster.intersectObjects(targets);
      if (intersects.length > 0) {
        const hit = intersects[0].object;
        const earthDist = e3 && m3 ? e3.position.distanceTo(m3.position).toFixed(1) : '?';
        const sunEarthDist = s3 && e3 ? s3.position.distanceTo(e3.position).toFixed(1) : '?';
        let phase = 'Normal';
        if (iS) {
          const moonAngle = Math.sin(timeRef.current * 0.3) * 1.1;
          const cov = Math.max(0, 1 - Math.abs(moonAngle) * 4);
          if (cov > 0.7) phase = 'PUNCAK GERHANA ☀️';
          else if (cov > 0.2) phase = 'Menuju Gerhana';
          else phase = 'Pra/Pasca Gerhana';
        } else {
          const moonX = m3 ? m3.position.x : 0;
          const moonZ = m3 ? m3.position.z : 0;
          const inShadow = moonX > 1.5 && Math.abs(moonZ) < 2.5;
          const deepShadow = moonX > 3 && Math.abs(moonZ) < 1.5;
          if (deepShadow) phase = 'GERHANA TOTAL 🔴';
          else if (inShadow) phase = 'Memasuki Umbra';
          else phase = 'Di Luar Bayangan';
        }
        let label = 'Objek';
        let info = {};
        if (hit === e3) { label = '🌍 Bumi'; info = { 'Jarak ke Bulan': `${earthDist} unit`, 'Jarak ke Matahari': `${sunEarthDist} unit`, 'Fase Gerhana': phase }; }
        else if (hit === m3) { label = '🌕 Bulan'; info = { 'Jarak ke Bumi': `${earthDist} unit`, 'Fase Gerhana': phase, 'Mode': iS ? 'Gerhana Matahari' : 'Gerhana Bulan' }; }
        else if (hit === s3) { label = '☀️ Matahari'; info = { 'Jarak ke Bumi': `${sunEarthDist} unit`, 'Status': 'Sumber Cahaya Utama' }; }
        if (hit !== hoveredObject) { hoveredObject = hit; onHoverInfoRef.current({ label, info }); }
      } else {
        if (hoveredObject) { hoveredObject = null; onHoverInfoRef.current(null); }
      }

      renderer.render(scene, camera);
    };
    animate();

    // Resize
    const handleResize = () => {
      if (!mount) return;
      const rW = mount.clientWidth || 800;
      const rH = mount.clientHeight || 500;
      camera.aspect = rW / rH;
      camera.updateProjectionMatrix();
      renderer.setSize(rW, rH);
    };
    window.addEventListener('resize', handleResize);
    // Trigger once after mount settles
    setTimeout(handleResize, 100);

    return () => {
      window.removeEventListener('resize', handleResize);
      mount.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animRef.current);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, [eclipseType]);

  return <div ref={mountRef} className="w-full h-full" style={{ minHeight: 350 }} />;
}

// Hover tooltip overlay component
function HoverTooltip({ info }) {
  if (!info) return null;
  return (
    <div className="absolute top-14 right-3 z-20 pointer-events-none">
      <div className="bg-black/80 backdrop-blur-sm border border-cyan-400/30 rounded-xl px-4 py-3 min-w-44 shadow-xl">
        <p className="text-cyan-300 font-bold text-sm mb-2">{info.label}</p>
        <div className="space-y-1">
          {Object.entries(info.info).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3">
              <span className="text-white/50 text-xs">{k}</span>
              <span className="text-white text-xs font-medium">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Procedural Earth texture: blue ocean + green/brown continents
function createEarthTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Ocean base
  ctx.fillStyle = '#1155AA';
  ctx.fillRect(0, 0, size, size);

  // Continents as irregular blobs
  const continents = [
    { x: 0.18, y: 0.35, rx: 0.09, ry: 0.13, color: '#2E8B2E' },
    { x: 0.30, y: 0.45, rx: 0.07, ry: 0.10, color: '#3A7A20' },
    { x: 0.55, y: 0.30, rx: 0.13, ry: 0.12, color: '#4A8C30' },
    { x: 0.68, y: 0.50, rx: 0.06, ry: 0.09, color: '#3B7A25' },
    { x: 0.75, y: 0.35, rx: 0.08, ry: 0.07, color: '#6B8C50' },
    { x: 0.45, y: 0.60, rx: 0.05, ry: 0.06, color: '#8B7A50' },
    { x: 0.85, y: 0.65, rx: 0.07, ry: 0.08, color: '#5A8040' },
    { x: 0.10, y: 0.60, rx: 0.06, ry: 0.08, color: '#4A7A30' },
  ];

  continents.forEach(({ x, y, rx, ry, color }) => {
    const gx = x * size, gy = y * size;
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, rx * size);
    grad.addColorStop(0, color);
    grad.addColorStop(0.6, color + 'CC');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(gx, gy, rx * size, ry * size, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  });

  // Polar ice caps
  ctx.fillStyle = 'rgba(220,235,255,0.8)';
  ctx.beginPath(); ctx.ellipse(size/2, 0, size*0.35, size*0.07, 0, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(size/2, size, size*0.30, size*0.06, 0, 0, Math.PI*2); ctx.fill();

  return new THREE.CanvasTexture(canvas);
}

// Procedural Earth bump map: lighter = higher elevation
function createEarthBumpMap() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#222';
  ctx.fillRect(0, 0, size, size);

  // Mountain ridges and continent edges
  const ridges = [
    { x: 0.18, y: 0.35, rx: 0.07, ry: 0.11 },
    { x: 0.55, y: 0.30, rx: 0.11, ry: 0.10 },
    { x: 0.75, y: 0.35, rx: 0.06, ry: 0.05 },
    { x: 0.30, y: 0.45, rx: 0.05, ry: 0.08 },
    { x: 0.68, y: 0.50, rx: 0.05, ry: 0.07 },
    { x: 0.10, y: 0.60, rx: 0.04, ry: 0.06 },
    { x: 0.85, y: 0.65, rx: 0.06, ry: 0.07 },
  ];

  ridges.forEach(({ x, y, rx, ry }) => {
    const gx = x * size, gy = y * size;
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, rx * size);
    grad.addColorStop(0, 'rgba(255,255,255,0.9)');
    grad.addColorStop(0.5, 'rgba(180,180,180,0.4)');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(gx, gy, rx * size, ry * size, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  return new THREE.CanvasTexture(canvas);
}

// Procedural Moon texture: grey with darker maria (seas)
function createMoonTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Base grey
  ctx.fillStyle = '#AAAAAA';
  ctx.fillRect(0, 0, size, size);

  // Dark mare regions
  const maria = [
    { x: 0.38, y: 0.38, r: 0.12, color: '#777777' },
    { x: 0.55, y: 0.45, r: 0.09, color: '#888888' },
    { x: 0.25, y: 0.55, r: 0.07, color: '#808080' },
    { x: 0.65, y: 0.30, r: 0.08, color: '#848484' },
    { x: 0.48, y: 0.65, r: 0.06, color: '#7A7A7A' },
  ];

  maria.forEach(({ x, y, r, color }) => {
    const gx = x * size, gy = y * size;
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, r * size);
    grad.addColorStop(0, color);
    grad.addColorStop(0.7, color + 'BB');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(gx, gy, r * size, 0, Math.PI * 2);
    ctx.fill();
  });

  return new THREE.CanvasTexture(canvas);
}

// Procedural Moon bump map: craters as dark pits with bright rims
function createMoonBumpMap() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#666';
  ctx.fillRect(0, 0, size, size);

  const craters = [
    { x: 0.25, y: 0.30, r: 0.08 }, { x: 0.55, y: 0.20, r: 0.06 },
    { x: 0.70, y: 0.55, r: 0.07 }, { x: 0.40, y: 0.65, r: 0.05 },
    { x: 0.15, y: 0.60, r: 0.06 }, { x: 0.80, y: 0.30, r: 0.04 },
    { x: 0.60, y: 0.75, r: 0.05 }, { x: 0.35, y: 0.45, r: 0.04 },
    { x: 0.50, y: 0.50, r: 0.09 }, { x: 0.20, y: 0.75, r: 0.04 },
    { x: 0.75, y: 0.70, r: 0.03 }, { x: 0.88, y: 0.50, r: 0.05 },
    { x: 0.10, y: 0.20, r: 0.04 }, { x: 0.65, y: 0.40, r: 0.03 },
  ];

  craters.forEach(({ x, y, r }) => {
    const gx = x * size, gy = y * size, radius = r * size;
    // Bright rim
    const rimGrad = ctx.createRadialGradient(gx, gy, radius * 0.7, gx, gy, radius * 1.2);
    rimGrad.addColorStop(0, 'rgba(255,255,255,0)');
    rimGrad.addColorStop(0.5, 'rgba(220,220,220,0.8)');
    rimGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = rimGrad;
    ctx.beginPath(); ctx.arc(gx, gy, radius * 1.2, 0, Math.PI * 2); ctx.fill();

    // Dark pit
    const pitGrad = ctx.createRadialGradient(gx, gy, 0, gx, gy, radius * 0.7);
    pitGrad.addColorStop(0, 'rgba(20,20,20,0.9)');
    pitGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = pitGrad;
    ctx.beginPath(); ctx.arc(gx, gy, radius * 0.7, 0, Math.PI * 2); ctx.fill();
  });

  return new THREE.CanvasTexture(canvas);
}

function createGlowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,200,50,1)');
  gradient.addColorStop(0.3, 'rgba(255,150,0,0.5)');
  gradient.addColorStop(1, 'rgba(255,100,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function makeTextSprite(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.font = 'bold 28px Arial';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.textAlign = 'center';
  ctx.fillText(text, 128, 42);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(6, 1.5, 1);
  return sprite;
}

export default function SimGerhana() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(ECLIPSE_TYPES[0]);
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [mode, setMode] = useState('info');
  const [quizAnswered, setQuizAnswered] = useState({});
  const [score, setScore] = useState(0);
  const [hoverInfo, setHoverInfo] = useState(null);

  const handleAnswer = (eclipseId, answer) => {
    if (quizAnswered[eclipseId]) return;
    const eclipse = ECLIPSE_TYPES.find(e => e.id === eclipseId);
    const correct = answer === eclipse.quiz.a;
    setQuizAnswered(prev => ({ ...prev, [eclipseId]: { answer, correct } }));
    if (correct) setScore(s => s + 10);
  };

  return (
    <div className="min-h-screen bg-[#000010] text-white flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 p-3 bg-black/70 border-b border-white/10 z-10">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold">🌑 Simulasi Gerhana 3D</h1>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => setRunning(r => !r)} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all">
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button onClick={() => { }} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all">
            <RotateCcw className="w-4 h-4" />
          </button>
          <select value={speed} onChange={e => setSpeed(Number(e.target.value))} className="bg-white/10 rounded-lg px-2 py-1.5 text-sm border border-white/20">
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={2}>2x</option>
            <option value={4}>4x</option>
          </select>
          <button onClick={() => setMode(m => m === 'info' ? 'quiz' : 'info')}
            className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${mode === 'quiz' ? 'bg-yellow-400 text-black' : 'bg-white/10'}`}>
            <Gamepad2 className="w-4 h-4 inline mr-1" />Kuis {score > 0 && `(${score})`}
          </button>
        </div>
      </div>

      {/* Eclipse type tabs */}
      <div className="flex gap-1.5 p-2 bg-black/50 border-b border-white/10 overflow-x-auto">
        {ECLIPSE_TYPES.map(e => (
          <button key={e.id} onClick={() => setSelected(e)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all border ${selected.id === e.id ? 'bg-white/20 border-white/40 text-white' : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'}`}>
            <span>{e.emoji}</span> <span className="hidden sm:inline">{e.name}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-1 flex-col lg:flex-row" style={{ minHeight: 400 }}>
        {/* 3D Canvas */}
        <div className="flex-1 relative" style={{ minHeight: 400, height: '100%' }}>
          <EclipseScene key={selected.id} eclipseType={selected.id} running={running} speed={speed} onHoverInfo={setHoverInfo} />
          <div className="absolute top-3 left-3 bg-black/60 rounded-xl px-3 py-2 text-sm font-bold border border-white/10">
            {selected.emoji} {selected.name}
          </div>
          <HoverTooltip info={hoverInfo} />
          <div className="absolute bottom-3 left-3 text-white/30 text-xs">Simulasi 3D Real-time • Arahkan kursor ke objek untuk info</div>
        </div>

        {/* Side panel */}
        <div className="w-full lg:w-80 bg-black/70 border-t lg:border-t-0 lg:border-l border-white/10 overflow-y-auto">
          {mode === 'info' ? (
            <div className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-4xl">{selected.emoji}</span>
                <div>
                  <h2 className="font-bold text-base">{selected.name}</h2>
                  <span className="text-xs text-white/40">Simulasi Astronomi</span>
                </div>
              </div>

              <p className="text-white/70 text-sm leading-relaxed mb-5">{selected.description}</p>

              <div className="mb-5">
                <p className="text-white/40 text-xs uppercase tracking-wider mb-2">Syarat Terjadinya</p>
                <div className="space-y-2">
                  {selected.conditions.map((c, i) => (
                    <div key={i} className="flex items-start gap-2 p-2.5 bg-white/5 rounded-xl border border-white/10">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-white/70">{c}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-400/20">
                <p className="text-xs text-blue-300 font-semibold mb-1 flex items-center gap-1"><Info className="w-3 h-3" /> Petunjuk 3D</p>
                <p className="text-xs text-white/50">Perhatikan pergerakan Bulan dan bayangan yang terbentuk. Warna Bulan berubah saat memasuki zona bayangan Bumi.</p>
              </div>

              {/* All eclipse types list */}
              <div className="mt-4">
                <p className="text-white/40 text-xs uppercase tracking-wider mb-2">Jenis Gerhana</p>
                <div className="space-y-1">
                  {ECLIPSE_TYPES.map(e => (
                    <button key={e.id} onClick={() => setSelected(e)}
                      className={`w-full text-left p-2.5 rounded-xl flex items-center gap-2 transition-all border text-sm ${selected.id === e.id ? 'bg-white/15 border-white/30' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                      <span>{e.emoji}</span>
                      <span className={selected.id === e.id ? 'font-semibold' : 'text-white/60'}>{e.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-bold text-yellow-400 flex items-center gap-2">
                  <Gamepad2 className="w-4 h-4" /> Kuis Gerhana
                </h2>
                <span className="text-yellow-400 font-bold">{score} poin</span>
              </div>
              {ECLIPSE_TYPES.map(e => {
                const ans = quizAnswered[e.id];
                return (
                  <div key={e.id} className="p-3 bg-white/5 rounded-xl border border-white/10">
                    <div className="flex items-center gap-2 mb-2">
                      <span>{e.emoji}</span>
                      <p className="text-xs font-semibold text-white/80">{e.quiz.q}</p>
                    </div>
                    <div className="space-y-1.5">
                      {e.quiz.options.map(opt => {
                        let cls = 'bg-white/10 hover:bg-white/20 border-white/20';
                        if (ans) {
                          if (opt === e.quiz.a) cls = 'bg-green-500/30 border-green-500 text-green-300';
                          else if (opt === ans.answer && !ans.correct) cls = 'bg-red-500/30 border-red-500 text-red-300';
                          else cls = 'bg-white/5 border-white/10 opacity-40';
                        }
                        return (
                          <button key={opt} onClick={() => handleAnswer(e.id, opt)}
                            className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-all ${cls}`}>
                            {opt}
                            {ans && opt === e.quiz.a && <span className="ml-1">✓</span>}
                          </button>
                        );
                      })}
                    </div>
                    {ans && (
                      <p className={`text-xs mt-1.5 font-semibold ${ans.correct ? 'text-green-400' : 'text-red-400'}`}>
                        {ans.correct ? '✓ Benar! +10 poin' : '✗ Salah'}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}