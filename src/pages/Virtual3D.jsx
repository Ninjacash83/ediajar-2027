import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import PageHeader from '@/components/ui/PageHeader';
import { Box, Cylinder, Cone, Circle, RotateCcw, ZoomIn, ZoomOut, Layers } from 'lucide-react';
import * as THREE from 'three';

// Net (jaring-jaring) data: masing-masing face posisi akhir (unfolded) dan pivot-nya
const NETS = {
  cube: {
    faces: [
      // front
      { color: 0x3b82f6, finalPos: [0, 0, 0], finalRot: [0, 0, 0] },
      // back (unfold ke belakang → buka ke bawah)
      { color: 0x60a5fa, finalPos: [0, -2, -1], finalRot: [Math.PI / 2, 0, 0] },
      // top
      { color: 0x93c5fd, finalPos: [0, 2, -1], finalRot: [-Math.PI / 2, 0, 0] },
      // bottom
      { color: 0x2563eb, finalPos: [0, -4, -1], finalRot: [Math.PI, 0, 0] },
      // left
      { color: 0x1d4ed8, finalPos: [-2, 0, -1], finalRot: [0, Math.PI / 2, 0] },
      // right
      { color: 0x3b82f6, finalPos: [2, 0, -1], finalRot: [0, -Math.PI / 2, 0] },
    ],
    closedPos: [
      [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0], [-1, 0, 0], [1, 0, 0],
    ],
    closedRot: [
      [0, 0, 0], [Math.PI, 0, 0], [-Math.PI / 2, 0, 0], [Math.PI / 2, 0, 0],
      [0, Math.PI / 2, 0], [0, -Math.PI / 2, 0],
    ],
    faceSize: [2, 2],
  },
  pyramid: {
    faces: [
      { color: 0xf59e0b, finalPos: [0, -2.2, 0], finalRot: [0, 0, 0] },       // base
      { color: 0xfbbf24, finalPos: [0, -4.2, 0], finalRot: [0, 0, 0] },       // front face flat
      { color: 0xfcd34d, finalPos: [2.2, -2.2, 0], finalRot: [0, 0, 0] },     // right face flat
      { color: 0xf59e0b, finalPos: [0, -0.2, 0], finalRot: [0, 0, 0] },       // back face flat
      { color: 0xfbbf24, finalPos: [-2.2, -2.2, 0], finalRot: [0, 0, 0] },    // left face flat
    ],
  },
};

function buildCubeNet(scene, netMeshesRef, progress) {
  // progress: 0 = closed (3d), 1 = fully open (jaring2)
  if (netMeshesRef.current.length > 0) {
    netMeshesRef.current.forEach(m => scene.remove(m));
    netMeshesRef.current = [];
  }

  const faceSize = 2;
  const halfSize = faceSize / 2;

  // Definisi 6 sisi kubus dengan transformasi saat tertutup dan terbuka
  const faces = [
    // front face - tetap di tempatnya
    {
      color: 0x3b82f6,
      closed: { pos: new THREE.Vector3(0, 0, halfSize), rot: new THREE.Euler(0, 0, 0) },
      open:   { pos: new THREE.Vector3(0, 0, 0), rot: new THREE.Euler(0, 0, 0) },
    },
    // back face
    {
      color: 0x60a5fa,
      closed: { pos: new THREE.Vector3(0, 0, -halfSize), rot: new THREE.Euler(Math.PI, 0, 0) },
      open:   { pos: new THREE.Vector3(0, -faceSize * 2, 0), rot: new THREE.Euler(0, 0, 0) },
    },
    // top face
    {
      color: 0x93c5fd,
      closed: { pos: new THREE.Vector3(0, halfSize, 0), rot: new THREE.Euler(-Math.PI / 2, 0, 0) },
      open:   { pos: new THREE.Vector3(0, faceSize, 0), rot: new THREE.Euler(0, 0, 0) },
    },
    // bottom face
    {
      color: 0x2563eb,
      closed: { pos: new THREE.Vector3(0, -halfSize, 0), rot: new THREE.Euler(Math.PI / 2, 0, 0) },
      open:   { pos: new THREE.Vector3(0, -faceSize, 0), rot: new THREE.Euler(0, 0, 0) },
    },
    // left face
    {
      color: 0x1d4ed8,
      closed: { pos: new THREE.Vector3(-halfSize, 0, 0), rot: new THREE.Euler(0, Math.PI / 2, 0) },
      open:   { pos: new THREE.Vector3(-faceSize, 0, 0), rot: new THREE.Euler(0, 0, 0) },
    },
    // right face
    {
      color: 0x3b82f6,
      closed: { pos: new THREE.Vector3(halfSize, 0, 0), rot: new THREE.Euler(0, -Math.PI / 2, 0) },
      open:   { pos: new THREE.Vector3(faceSize, 0, 0), rot: new THREE.Euler(0, 0, 0) },
    },
  ];

  faces.forEach((f) => {
    const geo = new THREE.PlaneGeometry(faceSize, faceSize);
    const mat = new THREE.MeshPhongMaterial({
      color: f.color,
      side: THREE.DoubleSide,
      shininess: 80,
      transparent: true,
      opacity: 0.92,
    });
    const mesh = new THREE.Mesh(geo, mat);

    // Interpolasi posisi
    mesh.position.lerpVectors(f.closed.pos, f.open.pos, progress);

    // Interpolasi rotasi menggunakan quaternion slerp
    const qClosed = new THREE.Quaternion().setFromEuler(f.closed.rot);
    const qOpen = new THREE.Quaternion().setFromEuler(f.open.rot);
    mesh.quaternion.slerpQuaternions(qClosed, qOpen, progress);

    // Edge lines
    const edges = new THREE.EdgesGeometry(geo);
    const lineMat = new THREE.LineBasicMaterial({ color: 0x1e40af, linewidth: 2 });
    const lines = new THREE.LineSegments(edges, lineMat);
    mesh.add(lines);

    scene.add(mesh);
    netMeshesRef.current.push(mesh);
  });
}

function buildPrismNet(scene, netMeshesRef, progress) {
  if (netMeshesRef.current.length > 0) {
    netMeshesRef.current.forEach(m => scene.remove(m));
    netMeshesRef.current = [];
  }

  const r = 1, h = 2;
  // Jaring silinder = persegi panjang (selimut) + 2 lingkaran (atas & bawah)
  // Selimut: lebar = keliling = 2πr ≈ 6.28, tinggi = h = 2
  const circumference = 2 * Math.PI * r;

  // --- Selimut (persegi panjang) --- tetap di tengah sebagai anchor
  const bodyGeo = new THREE.PlaneGeometry(circumference, h);
  const bodyMat = new THREE.MeshPhongMaterial({ color: 0x93c5fd, side: THREE.DoubleSide, shininess: 80, transparent: true, opacity: 0.92 });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.position.set(0, 0, 0);
  const bodyEdges = new THREE.EdgesGeometry(bodyGeo);
  bodyMesh.add(new THREE.LineSegments(bodyEdges, new THREE.LineBasicMaterial({ color: 0x1e40af })));
  scene.add(bodyMesh);
  netMeshesRef.current.push(bodyMesh);

  // --- Lingkaran atas ---
  const topGeo = new THREE.CircleGeometry(r, 48);
  const topMat = new THREE.MeshPhongMaterial({ color: 0x3b82f6, side: THREE.DoubleSide, shininess: 80, transparent: true, opacity: 0.92 });
  const topMesh = new THREE.Mesh(topGeo, topMat);
  // Posisi closed: di atas selimut, tegak (sudut 90° ke bawah menjadi rata)
  const topClosed = new THREE.Vector3(0, h / 2, 0);
  const topOpen   = new THREE.Vector3(0, h / 2 + r + 0.2, 0);
  topMesh.position.lerpVectors(topClosed, topOpen, progress);
  const topQC = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const topQO = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0));
  topMesh.quaternion.slerpQuaternions(topQC, topQO, progress);
  const topEdges = new THREE.EdgesGeometry(topGeo);
  topMesh.add(new THREE.LineSegments(topEdges, new THREE.LineBasicMaterial({ color: 0x1e40af })));
  scene.add(topMesh);
  netMeshesRef.current.push(topMesh);

  // --- Lingkaran bawah ---
  const botGeo = new THREE.CircleGeometry(r, 48);
  const botMat = new THREE.MeshPhongMaterial({ color: 0x60a5fa, side: THREE.DoubleSide, shininess: 80, transparent: true, opacity: 0.92 });
  const botMesh = new THREE.Mesh(botGeo, botMat);
  const botClosed = new THREE.Vector3(0, -h / 2, 0);
  const botOpen   = new THREE.Vector3(0, -h / 2 - r - 0.2, 0);
  botMesh.position.lerpVectors(botClosed, botOpen, progress);
  const botQC = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
  const botQO = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0));
  botMesh.quaternion.slerpQuaternions(botQC, botQO, progress);
  const botEdges = new THREE.EdgesGeometry(botGeo);
  botMesh.add(new THREE.LineSegments(botEdges, new THREE.LineBasicMaterial({ color: 0x1e40af })));
  scene.add(botMesh);
  netMeshesRef.current.push(botMesh);
}

function buildConeNet(scene, netMeshesRef, progress) {
  if (netMeshesRef.current.length > 0) {
    netMeshesRef.current.forEach(m => scene.remove(m));
    netMeshesRef.current = [];
  }

  const r = 1, h = 2;
  // Slant height (garis pelukis)
  const slant = Math.sqrt(r * r + h * h);
  // Jaring kerucut = sektor lingkaran besar (selimut) + lingkaran kecil (alas)
  // Sudut sektor = (r / slant) * 2π
  const sectorAngle = (r / slant) * 2 * Math.PI;

  // --- Selimut kerucut (sektor lingkaran) ---
  // Buat dengan Shape
  const sectorShape = new THREE.Shape();
  sectorShape.moveTo(0, 0);
  const segments = 48;
  for (let i = 0; i <= segments; i++) {
    const angle = -sectorAngle / 2 + (sectorAngle * i) / segments;
    sectorShape.lineTo(Math.cos(angle) * slant, Math.sin(angle) * slant);
  }
  sectorShape.lineTo(0, 0);

  const sectorGeo = new THREE.ShapeGeometry(sectorShape);
  const sectorMat = new THREE.MeshPhongMaterial({ color: 0x60a5fa, side: THREE.DoubleSide, shininess: 80, transparent: true, opacity: 0.92 });
  const sectorMesh = new THREE.Mesh(sectorGeo, sectorMat);

  // Closed: selimut membentuk kerucut (tegak), Open: terbuka datar di tengah
  const sectorClosed = new THREE.Vector3(0, 0, 0);
  const sectorOpen   = new THREE.Vector3(0, 0.5, 0);
  sectorMesh.position.lerpVectors(sectorClosed, sectorOpen, progress);
  const sQC = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const sQO = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0));
  sectorMesh.quaternion.slerpQuaternions(sQC, sQO, progress);

  const sectorEdges = new THREE.EdgesGeometry(sectorGeo);
  sectorMesh.add(new THREE.LineSegments(sectorEdges, new THREE.LineBasicMaterial({ color: 0x1e40af })));
  scene.add(sectorMesh);
  netMeshesRef.current.push(sectorMesh);

  // --- Alas kerucut (lingkaran) ---
  const baseGeo = new THREE.CircleGeometry(r, 48);
  const baseMat = new THREE.MeshPhongMaterial({ color: 0x3b82f6, side: THREE.DoubleSide, shininess: 80, transparent: true, opacity: 0.92 });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);

  const baseClosed = new THREE.Vector3(0, -h / 2, 0);
  const baseOpen   = new THREE.Vector3(0, -slant - r - 0.3, 0);
  baseMesh.position.lerpVectors(baseClosed, baseOpen, progress);
  const bQC = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
  const bQO = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0));
  baseMesh.quaternion.slerpQuaternions(bQC, bQO, progress);

  const baseEdges = new THREE.EdgesGeometry(baseGeo);
  baseMesh.add(new THREE.LineSegments(baseEdges, new THREE.LineBasicMaterial({ color: 0x1e40af })));
  scene.add(baseMesh);
  netMeshesRef.current.push(baseMesh);
}

export default function Virtual3D() {
  const [selectedShape, setSelectedShape] = useState('cube');
  const [showNet, setShowNet] = useState(false);
  const [netProgress, setNetProgress] = useState(0);

  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const meshRef = useRef(null);
  const netMeshesRef = useRef([]);
  const animationRef = useRef(null);
  const rotationRef = useRef({ x: 0, y: 0 });
  const scaleRef = useRef(1);
  const netProgressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const animatingNetRef = useRef(false);
  const selectedShapeRef = useRef('cube');

  useEffect(() => {
    if (!canvasRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f4f8);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(75, canvasRef.current.clientWidth / canvasRef.current.clientHeight, 0.1, 1000);
    camera.position.z = 6;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, antialias: true });
    renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
    rendererRef.current = renderer;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    createShape(selectedShape);

    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);

      // Animasi halus untuk net progress
      if (Math.abs(netProgressRef.current - targetProgressRef.current) > 0.005) {
        netProgressRef.current += (targetProgressRef.current - netProgressRef.current) * 0.08;
        rebuildNet(netProgressRef.current);
        setNetProgress(netProgressRef.current);
      }

      if (meshRef.current) {
        meshRef.current.rotation.x = rotationRef.current.x;
        meshRef.current.rotation.y = rotationRef.current.y;
        meshRef.current.scale.set(scaleRef.current, scaleRef.current, scaleRef.current);
      }

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (canvasRef.current) {
        camera.aspect = canvasRef.current.clientWidth / canvasRef.current.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationRef.current);
      renderer.dispose();
    };
  }, []);

  const rebuildNet = (progress) => {
    if (!sceneRef.current) return;
    const shape = selectedShapeRef.current;
    if (shape === 'cube') buildCubeNet(sceneRef.current, netMeshesRef, progress);
    else if (shape === 'cylinder') buildPrismNet(sceneRef.current, netMeshesRef, progress);
    else if (shape === 'cone') buildConeNet(sceneRef.current, netMeshesRef, progress);
  };

  useEffect(() => {
    if (!sceneRef.current) return;
    selectedShapeRef.current = selectedShape;
    // Reset
    netMeshesRef.current.forEach(m => sceneRef.current.remove(m));
    netMeshesRef.current = [];
    netProgressRef.current = 0;
    setNetProgress(0);
    createShape(selectedShape);
  }, [selectedShape]);

  useEffect(() => {
    if (!sceneRef.current) return;
    if (showNet) {
      // Sembunyikan mesh solid
      if (meshRef.current) meshRef.current.visible = false;
      targetProgressRef.current = 1;
      rebuildNet(netProgressRef.current);
    } else {
      // Animasikan balik ke tutup
      targetProgressRef.current = 0;
      setTimeout(() => {
        if (meshRef.current) meshRef.current.visible = true;
        netMeshesRef.current.forEach(m => sceneRef.current?.remove(m));
        netMeshesRef.current = [];
        netProgressRef.current = 0;
      }, 800);
    }
  }, [showNet]);

  const createShape = (shape) => {
    if (!sceneRef.current) return;

    if (meshRef.current) {
      sceneRef.current.remove(meshRef.current);
      meshRef.current.geometry.dispose();
      if (Array.isArray(meshRef.current.material)) {
        meshRef.current.material.forEach(m => m.dispose());
      } else {
        meshRef.current.material.dispose();
      }
    }

    let geometry;
    const material = new THREE.MeshPhongMaterial({ color: 0x3b82f6, shininess: 100 });

    switch (shape) {
      case 'cube': geometry = new THREE.BoxGeometry(2, 2, 2); break;
      case 'sphere': geometry = new THREE.SphereGeometry(1.5, 32, 32); break;
      case 'cylinder': geometry = new THREE.CylinderGeometry(1, 1, 2, 32); break;
      case 'cone': geometry = new THREE.ConeGeometry(1, 2, 32); break;
      case 'pyramid': geometry = new THREE.ConeGeometry(1.5, 2, 4); break;
      case 'torus': geometry = new THREE.TorusGeometry(1, 0.4, 16, 100); break;
      default: geometry = new THREE.BoxGeometry(2, 2, 2);
    }

    const mesh = new THREE.Mesh(geometry, material);
    mesh.visible = !showNet;
    meshRef.current = mesh;
    sceneRef.current.add(mesh);
  };

  const resetView = () => {
    rotationRef.current = { x: 0, y: 0 };
    scaleRef.current = 1;
  };

  const netSupportedShapes = ['cube', 'cylinder', 'cone'];

  const shapes = [
    { id: 'cube', name: 'Kubus', icon: Box },
    { id: 'sphere', name: 'Bola', icon: Circle },
    { id: 'cylinder', name: 'Silinder', icon: Cylinder },
    { id: 'cone', name: 'Kerucut', icon: Cone },
    { id: 'pyramid', name: 'Limas', icon: Cone },
    { id: 'torus', name: 'Torus', icon: Circle },
  ];

  const netSupported = netSupportedShapes.includes(selectedShape);

  return (
    <div className="container mx-auto max-w-6xl">
      <PageHeader
        title="Alat Peraga Virtual 3D"
        description="Jelajahi bentuk geometri 3D secara interaktif — termasuk animasi jaring-jaring bangun"
      />

      <div className="grid lg:grid-cols-4 gap-6">
        {/* 3D Canvas */}
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Tampilan 3D</CardTitle>

            {/* Toggle Jaring-jaring */}
            <div className={`flex items-center gap-3 px-4 py-2 rounded-xl border-2 transition-all duration-300 ${showNet && netSupported ? 'border-blue-400 bg-blue-50' : 'border-gray-200 bg-gray-50'}`}>
              <Layers className={`w-4 h-4 ${showNet && netSupported ? 'text-blue-600' : 'text-gray-400'}`} />
              <span className={`text-sm font-medium ${netSupported ? 'text-gray-700' : 'text-gray-400'}`}>
                Jaring-jaring
              </span>
              <Switch
                checked={showNet}
                onCheckedChange={(val) => {
                  if (!netSupported) return;
                  setShowNet(val);
                }}
                disabled={!netSupported}
                className={netSupported ? '' : 'opacity-40 cursor-not-allowed'}
              />
            </div>
          </CardHeader>
          <CardContent>
            {!netSupported && showNet === false && (
              <div className="mb-3 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-700">
                ⚠️ Jaring-jaring belum tersedia untuk bentuk ini. Coba pilih <strong>Kubus</strong>, <strong>Silinder</strong>, atau <strong>Kerucut</strong>.
              </div>
            )}

            {showNet && netSupported && (
              <div className="mb-3 px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-blue-700">Animasi Jaring-jaring</span>
                  <span className="text-xs text-blue-500">{Math.round(netProgress * 100)}%</span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-100"
                    style={{ width: `${netProgress * 100}%` }}
                  />
                </div>
              </div>
            )}

            <canvas
              ref={canvasRef}
              className="w-full h-[480px] rounded-lg border-2 border-gray-200"
            />

            {/* Controls */}
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium min-w-24">Rotasi X:</label>
                <input
                  type="range" min="0" max={Math.PI * 2} step="0.01" defaultValue={0}
                  onChange={(e) => { rotationRef.current.x = parseFloat(e.target.value); }}
                  className="flex-1"
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium min-w-24">Rotasi Y:</label>
                <input
                  type="range" min="0" max={Math.PI * 2} step="0.01" defaultValue={0}
                  onChange={(e) => { rotationRef.current.y = parseFloat(e.target.value); }}
                  className="flex-1"
                />
              </div>
              <div className="flex gap-3 flex-wrap">
                <Button onClick={() => { scaleRef.current = Math.min(scaleRef.current + 0.2, 3); }} variant="outline">
                  <ZoomIn className="w-4 h-4 mr-2" /> Perbesar
                </Button>
                <Button onClick={() => { scaleRef.current = Math.max(scaleRef.current - 0.2, 0.5); }} variant="outline">
                  <ZoomOut className="w-4 h-4 mr-2" /> Perkecil
                </Button>
                <Button onClick={resetView} variant="outline">
                  <RotateCcw className="w-4 h-4 mr-2" /> Reset
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Shape Selector */}
        <Card>
          <CardHeader>
            <CardTitle>Pilih Bentuk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {shapes.map((shape) => {
                const Icon = shape.icon;
                const supported = netSupportedShapes.includes(shape.id);
                return (
                  <Button
                    key={shape.id}
                    onClick={() => { setSelectedShape(shape.id); setShowNet(false); }}
                    variant={selectedShape === shape.id ? 'default' : 'outline'}
                    className="w-full justify-start"
                  >
                    <Icon className="w-4 h-4 mr-3" />
                    <span className="flex-1 text-left">{shape.name}</span>
                    {supported && (
                      <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded ml-1">JJ</span>
                    )}
                  </Button>
                );
              })}
            </div>

            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Layers className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-semibold text-blue-700">Jaring-Jaring</span>
              </div>
              <p className="text-xs text-gray-600">
                Aktifkan toggle <strong>Jaring-jaring</strong> di atas untuk melihat bangun terbuka menjadi jaring-jaringnya secara animasi.
              </p>
              <p className="text-xs text-gray-400 mt-1">Label <span className="bg-blue-100 text-blue-600 px-1 rounded">JJ</span> = mendukung jaring-jaring</p>
            </div>

            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-2 text-xs">Tips:</h4>
              <ul className="text-xs text-gray-600 space-y-1">
                <li>• Slider untuk memutar objek</li>
                <li>• Perbesar/perkecil untuk detail</li>
                <li>• Pilih bentuk lain untuk eksplorasi</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}