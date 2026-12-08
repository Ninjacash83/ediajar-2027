import React, { useState, useEffect, useRef } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, RotateCcw, Zap, Droplets, Flame, Wind } from 'lucide-react';

// Pendulum Simulation Component
function PendulumSimulation() {
  const canvasRef = useRef(null);
  const [isRunning, setIsRunning] = useState(false);
  const [length, setLength] = useState([200]);
  const [angle, setAngle] = useState([45]);
  const animationRef = useRef(null);
  const stateRef = useRef({ angle: 0, angularVelocity: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = 50;

    stateRef.current.angle = (angle[0] * Math.PI) / 180;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;
      const pendulumX = centerX + length[0] * Math.sin(state.angle);
      const pendulumY = centerY + length[0] * Math.cos(state.angle);

      // Draw rod
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(pendulumX, pendulumY);
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw pivot
      ctx.beginPath();
      ctx.arc(centerX, centerY, 5, 0, 2 * Math.PI);
      ctx.fillStyle = '#1f2937';
      ctx.fill();

      // Draw bob
      ctx.beginPath();
      ctx.arc(pendulumX, pendulumY, 15, 0, 2 * Math.PI);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
    };

    const update = () => {
      if (isRunning) {
        const state = stateRef.current;
        const g = 9.81;
        const l = length[0] / 100;
        const angularAcceleration = (-g / l) * Math.sin(state.angle);
        
        state.angularVelocity += angularAcceleration * 0.016;
        state.angle += state.angularVelocity * 0.016;
        state.angularVelocity *= 0.999; // damping
      }
      
      draw();
      animationRef.current = requestAnimationFrame(update);
    };

    update();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRunning, length, angle]);

  const reset = () => {
    setIsRunning(false);
    stateRef.current = { angle: (angle[0] * Math.PI) / 180, angularVelocity: 0 };
  };

  return (
    <div className="space-y-4">
      <canvas ref={canvasRef} width={600} height={400} className="border rounded-lg bg-white w-full" />
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium">Panjang Tali: {length[0]}px</label>
          <Slider value={length} onValueChange={setLength} min={100} max={250} step={10} />
        </div>
        <div>
          <label className="text-sm font-medium">Sudut Awal: {angle[0]}°</label>
          <Slider value={angle} onValueChange={setAngle} min={10} max={80} step={5} disabled={isRunning} />
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setIsRunning(!isRunning)} variant={isRunning ? "destructive" : "default"}>
            {isRunning ? <><Pause className="w-4 h-4 mr-2" /> Pause</> : <><Play className="w-4 h-4 mr-2" /> Start</>}
          </Button>
          <Button onClick={reset} variant="outline">
            <RotateCcw className="w-4 h-4 mr-2" /> Reset
          </Button>
        </div>
      </div>
    </div>
  );
}

// Projectile Motion Simulation
function ProjectileMotion() {
  const canvasRef = useRef(null);
  const [isRunning, setIsRunning] = useState(false);
  const [velocity, setVelocity] = useState([50]);
  const [angle, setAngle] = useState([45]);
  const animationRef = useRef(null);
  const stateRef = useRef({ x: 0, y: 0, vx: 0, vy: 0, time: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const ground = canvas.height - 50;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw ground
      ctx.fillStyle = '#10b981';
      ctx.fillRect(0, ground, canvas.width, canvas.height - ground);

      // Draw trajectory path
      const angleRad = (angle[0] * Math.PI) / 180;
      const v = velocity[0];
      const vx = v * Math.cos(angleRad);
      const vy = v * Math.sin(angleRad);
      
      ctx.beginPath();
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 2;
      for (let t = 0; t < 5; t += 0.1) {
        const x = 50 + vx * t * 10;
        const y = ground - (vy * t * 10 - 0.5 * 9.81 * t * t * 10);
        if (y > ground) break;
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Draw projectile
      const state = stateRef.current;
      if (state.y <= ground && state.x < canvas.width) {
        ctx.beginPath();
        ctx.arc(state.x, state.y, 8, 0, 2 * Math.PI);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
      }
    };

    const update = () => {
      if (isRunning) {
        const state = stateRef.current;
        state.time += 0.016;
        
        const angleRad = (angle[0] * Math.PI) / 180;
        const v = velocity[0];
        state.vx = v * Math.cos(angleRad);
        state.vy = v * Math.sin(angleRad);
        
        state.x = 50 + state.vx * state.time * 10;
        state.y = ground - (state.vy * state.time * 10 - 0.5 * 9.81 * state.time * state.time * 10);

        if (state.y >= ground || state.x >= canvas.width) {
          setIsRunning(false);
        }
      }
      
      draw();
      animationRef.current = requestAnimationFrame(update);
    };

    update();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRunning, velocity, angle]);

  const reset = () => {
    setIsRunning(false);
    stateRef.current = { x: 50, y: canvasRef.current.height - 50, vx: 0, vy: 0, time: 0 };
  };

  return (
    <div className="space-y-4">
      <canvas ref={canvasRef} width={600} height={400} className="border rounded-lg bg-sky-100 w-full" />
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium">Kecepatan Awal: {velocity[0]} m/s</label>
          <Slider value={velocity} onValueChange={setVelocity} min={20} max={80} step={5} disabled={isRunning} />
        </div>
        <div>
          <label className="text-sm font-medium">Sudut Peluncuran: {angle[0]}°</label>
          <Slider value={angle} onValueChange={setAngle} min={15} max={75} step={5} disabled={isRunning} />
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setIsRunning(true)} disabled={isRunning}>
            <Play className="w-4 h-4 mr-2" /> Launch
          </Button>
          <Button onClick={reset} variant="outline">
            <RotateCcw className="w-4 h-4 mr-2" /> Reset
          </Button>
        </div>
      </div>
    </div>
  );
}

// Electric Circuit Simulation
function ElectricCircuit() {
  const [voltage, setVoltage] = useState([9]);
  const [resistance, setResistance] = useState([100]);
  const [isOn, setIsOn] = useState(false);

  const current = isOn ? (voltage[0] / resistance[0]).toFixed(3) : 0;
  const power = isOn ? (voltage[0] * current).toFixed(2) : 0;

  return (
    <div className="space-y-6">
      <div className="border-4 border-gray-800 rounded-lg p-8 bg-white">
        <svg width="100%" height="300" viewBox="0 0 600 300">
          {/* Wire */}
          <path d="M 100 150 L 250 150 L 250 80 L 350 80 L 350 150 L 500 150 L 500 220 L 350 220 L 350 290 L 250 290 L 250 220 L 100 220 Z" 
                fill="none" stroke={isOn ? "#3b82f6" : "#6b7280"} strokeWidth="4" />
          
          {/* Battery */}
          <g transform="translate(100, 150)">
            <line x1="0" y1="-30" x2="0" y2="30" stroke="#1f2937" strokeWidth="8" />
            <line x1="10" y1="-15" x2="10" y2="15" stroke="#1f2937" strokeWidth="4" />
            <text x="-40" y="5" fontSize="14" fill="#1f2937">{voltage[0]}V</text>
          </g>

          {/* Resistor */}
          <g transform="translate(300, 80)">
            <rect x="-30" y="-10" width="60" height="20" fill="none" stroke="#1f2937" strokeWidth="2" />
            <line x1="-40" y1="0" x2="-30" y2="0" stroke="#1f2937" strokeWidth="2" />
            <line x1="30" y1="0" x2="40" y2="0" stroke="#1f2937" strokeWidth="2" />
            <text x="-20" y="-20" fontSize="14" fill="#1f2937">{resistance[0]}Ω</text>
          </g>

          {/* Bulb */}
          <g transform="translate(500, 185)">
            <circle cx="0" cy="0" r="25" fill={isOn ? "#fbbf24" : "#e5e7eb"} stroke="#1f2937" strokeWidth="2" />
            {isOn && (
              <>
                <line x1="-15" y1="-15" x2="15" y2="15" stroke="#f59e0b" strokeWidth="2" />
                <line x1="15" y1="-15" x2="-15" y2="15" stroke="#f59e0b" strokeWidth="2" />
              </>
            )}
          </g>

          {/* Switch */}
          <g transform="translate(300, 255)">
            <circle cx="-25" cy="0" r="5" fill="#1f2937" />
            <circle cx="25" cy="0" r="5" fill="#1f2937" />
            <line x1="-20" y1="0" x2={isOn ? "20" : "15"} y2={isOn ? "0" : "-15"} stroke="#1f2937" strokeWidth="3" />
          </g>

          {/* Current flow animation */}
          {isOn && (
            <>
              <circle cx="150" cy="150" r="4" fill="#ef4444">
                <animateMotion dur="2s" repeatCount="indefinite" 
                  path="M 0 0 L 100 0 L 100 -70 L 200 -70 L 200 0 L 350 0 L 350 70 L 200 70 L 200 140 L 100 140 L 100 70 Z" />
              </circle>
              <circle cx="300" cy="150" r="4" fill="#ef4444">
                <animateMotion dur="2s" repeatCount="indefinite" 
                  path="M 0 0 L 100 0 L 100 -70 L 200 -70 L 200 0 L 350 0 L 350 70 L 200 70 L 200 140 L 100 140 L 100 70 Z" />
              </circle>
            </>
          )}
        </svg>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Kontrol</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Tegangan: {voltage[0]}V</label>
              <Slider value={voltage} onValueChange={setVoltage} min={1} max={24} step={1} />
            </div>
            <div>
              <label className="text-sm font-medium">Resistansi: {resistance[0]}Ω</label>
              <Slider value={resistance} onValueChange={setResistance} min={10} max={500} step={10} />
            </div>
            <Button onClick={() => setIsOn(!isOn)} className="w-full" variant={isOn ? "destructive" : "default"}>
              <Zap className="w-4 h-4 mr-2" />
              {isOn ? 'Matikan Sakelar' : 'Nyalakan Sakelar'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Hasil Pengukuran</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="font-medium">Arus (I):</span>
              <span className="text-lg font-bold text-blue-600">{current} A</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="font-medium">Daya (P):</span>
              <span className="text-lg font-bold text-green-600">{power} W</span>
            </div>
            <div className="text-xs text-gray-600 mt-2">
              <p>Hukum Ohm: V = I × R</p>
              <p>Daya: P = V × I</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Archimedes Principle Simulation
function ArchimedesPrinciple() {
  const [density, setDensity] = useState([500]);
  const [volume, setVolume] = useState([100]);
  const waterDensity = 1000;
  const objectMass = (density[0] * volume[0]) / 1000;
  const buoyantForce = (waterDensity * volume[0]) / 1000 * 9.81;
  const weight = objectMass * 9.81;
  const netForce = weight - buoyantForce;
  const position = Math.max(50, Math.min(250, 150 + netForce * 5));

  return (
    <div className="space-y-6">
      <div className="border-4 border-blue-800 rounded-lg p-4 bg-gradient-to-b from-sky-100 to-blue-200">
        <svg width="100%" height="350" viewBox="0 0 600 350">
          {/* Water */}
          <rect x="50" y="100" width="500" height="200" fill="#3b82f680" />
          <line x1="50" y1="100" x2="550" y2="100" stroke="#1e40af" strokeWidth="2" strokeDasharray="5,5" />
          
          {/* Water level markers */}
          <text x="560" y="105" fontSize="12" fill="#1f2937">0m</text>
          <text x="560" y="205" fontSize="12" fill="#1f2937">1m</text>
          <text x="560" y="305" fontSize="12" fill="#1f2937">2m</text>

          {/* Object */}
          <rect x="275" y={position} width="50" height="50" 
                fill={density[0] < waterDensity ? "#fbbf24" : "#6b7280"} 
                stroke="#1f2937" strokeWidth="2" />
          
          {/* Forces */}
          {/* Weight arrow (down) */}
          <g transform={`translate(300, ${position + 50})`}>
            <line x1="0" y1="0" x2="0" y2="60" stroke="#ef4444" strokeWidth="3" markerEnd="url(#arrowRed)" />
            <text x="10" y="30" fontSize="12" fill="#ef4444" fontWeight="bold">W</text>
          </g>

          {/* Buoyant force arrow (up) */}
          <g transform={`translate(300, ${position})`}>
            <line x1="0" y1="0" x2="0" y2="-60" stroke="#10b981" strokeWidth="3" markerEnd="url(#arrowGreen)" />
            <text x="10" y="-30" fontSize="12" fill="#10b981" fontWeight="bold">Fb</text>
          </g>

          {/* Arrow markers */}
          <defs>
            <marker id="arrowRed" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
              <polygon points="0,0 10,5 0,10" fill="#ef4444" />
            </marker>
            <marker id="arrowGreen" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
              <polygon points="0,0 10,5 0,10" fill="#10b981" />
            </marker>
          </defs>

          {/* Status text */}
          <text x="300" y="30" fontSize="16" fontWeight="bold" textAnchor="middle" fill="#1f2937">
            {density[0] < waterDensity ? '🎈 Mengapung' : density[0] === waterDensity ? '⚖️ Melayang' : '⚓ Tenggelam'}
          </text>
        </svg>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Droplets className="w-5 h-5" />
              Pengaturan Objek
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Massa Jenis: {density[0]} kg/m³</label>
              <Slider value={density} onValueChange={setDensity} min={100} max={2000} step={50} />
            </div>
            <div>
              <label className="text-sm font-medium">Volume: {volume[0]} cm³</label>
              <Slider value={volume} onValueChange={setVolume} min={50} max={200} step={10} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Perhitungan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between p-2 bg-gray-50 rounded">
              <span>Massa Objek:</span>
              <span className="font-bold">{objectMass.toFixed(2)} kg</span>
            </div>
            <div className="flex justify-between p-2 bg-red-50 rounded">
              <span>Berat (W):</span>
              <span className="font-bold text-red-600">{weight.toFixed(2)} N ↓</span>
            </div>
            <div className="flex justify-between p-2 bg-green-50 rounded">
              <span>Gaya Apung (Fb):</span>
              <span className="font-bold text-green-600">{buoyantForce.toFixed(2)} N ↑</span>
            </div>
            <div className="flex justify-between p-2 bg-blue-50 rounded">
              <span>Gaya Resultan:</span>
              <span className="font-bold text-blue-600">{Math.abs(netForce).toFixed(2)} N {netForce > 0 ? '↓' : '↑'}</span>
            </div>
            <div className="text-xs text-gray-600 mt-3 p-2 bg-yellow-50 rounded">
              <p>💡 Massa jenis air: 1000 kg/m³</p>
              <p>💡 Fb = ρ × V × g</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Chemical Reaction Simulation
function ChemicalReaction() {
  const [reaction, setReaction] = useState('combustion');
  const [isReacting, setIsReacting] = useState(false);
  const [progress, setProgress] = useState(0);

  const reactions = {
    combustion: {
      name: 'Pembakaran Metana',
      equation: 'CH₄ + 2O₂ → CO₂ + 2H₂O',
      color: '#f59e0b',
      icon: Flame,
      description: 'Reaksi eksoterm yang menghasilkan energi panas'
    },
    photosynthesis: {
      name: 'Fotosintesis',
      equation: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂',
      color: '#10b981',
      icon: Wind,
      description: 'Reaksi endoterm yang membutuhkan cahaya matahari'
    },
    neutralization: {
      name: 'Netralisasi Asam-Basa',
      equation: 'HCl + NaOH → NaCl + H₂O',
      color: '#3b82f6',
      icon: Droplets,
      description: 'Reaksi yang menghasilkan garam dan air'
    }
  };

  useEffect(() => {
    let interval;
    if (isReacting && progress < 100) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setIsReacting(false);
            return 100;
          }
          return prev + 2;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isReacting, progress]);

  const startReaction = () => {
    setProgress(0);
    setIsReacting(true);
  };

  const reset = () => {
    setIsReacting(false);
    setProgress(0);
  };

  const currentReaction = reactions[reaction];
  const Icon = currentReaction.icon;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icon className="w-5 h-5" style={{ color: currentReaction.color }} />
            {currentReaction.name}
          </CardTitle>
          <CardDescription>{currentReaction.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="text-2xl font-mono font-bold mb-4">
              {currentReaction.equation}
            </div>
            <div className="relative h-6 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="absolute top-0 left-0 h-full transition-all duration-300"
                style={{ 
                  width: `${progress}%`, 
                  backgroundColor: currentReaction.color 
                }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white mix-blend-difference">
                {progress}%
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-4">
        {Object.entries(reactions).map(([key, r]) => {
          const RIcon = r.icon;
          return (
            <Card 
              key={key} 
              className={`cursor-pointer transition-all ${reaction === key ? 'ring-2 ring-offset-2' : ''}`}
              style={{ ringColor: r.color }}
              onClick={() => {
                setReaction(key);
                reset();
              }}
            >
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <RIcon className="w-4 h-4" style={{ color: r.color }} />
                  {r.name}
                </CardTitle>
              </CardHeader>
            </Card>
          );
        })}
      </div>

      <div className="flex gap-2">
        <Button onClick={startReaction} disabled={isReacting || progress === 100} className="flex-1">
          <Play className="w-4 h-4 mr-2" />
          Mulai Reaksi
        </Button>
        <Button onClick={reset} variant="outline">
          <RotateCcw className="w-4 h-4 mr-2" />
          Reset
        </Button>
      </div>
    </div>
  );
}

export default function VirtualLab() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Virtual Lab"
        description="Laboratorium virtual untuk eksperimen fisika dan kimia interaktif"
      />

      <Tabs defaultValue="pendulum" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="pendulum">Pendulum</TabsTrigger>
          <TabsTrigger value="projectile">Gerak Parabola</TabsTrigger>
          <TabsTrigger value="circuit">Rangkaian Listrik</TabsTrigger>
          <TabsTrigger value="archimedes">Hukum Archimedes</TabsTrigger>
          <TabsTrigger value="chemistry">Reaksi Kimia</TabsTrigger>
        </TabsList>

        <TabsContent value="pendulum" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Simulasi Pendulum Sederhana</CardTitle>
              <CardDescription>
                Amati gerak harmonik pendulum dengan mengubah panjang tali dan sudut awal
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PendulumSimulation />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="projectile" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Simulasi Gerak Parabola</CardTitle>
              <CardDescription>
                Pelajari gerak proyektil dengan mengubah kecepatan dan sudut peluncuran
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProjectileMotion />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="circuit" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Simulasi Rangkaian Listrik Sederhana</CardTitle>
              <CardDescription>
                Pelajari hubungan antara tegangan, arus, dan resistansi (Hukum Ohm)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ElectricCircuit />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="archimedes" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Simulasi Hukum Archimedes</CardTitle>
              <CardDescription>
                Pelajari mengapa benda mengapung, melayang, atau tenggelam berdasarkan massa jenisnya
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ArchimedesPrinciple />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chemistry" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Simulasi Reaksi Kimia</CardTitle>
              <CardDescription>
                Amati berbagai jenis reaksi kimia dan persamaan reaksinya
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChemicalReaction />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}