
import React, { useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { Box, Layers, Home, Eye } from 'lucide-react';

const Group = 'group' as any;
const Mesh = 'mesh' as any;
const MeshStandardMaterial = 'meshStandardMaterial' as any;
const AmbientLight = 'ambientLight' as any;
const DirectionalLight = 'directionalLight' as any;
const BoxGeometry = 'boxGeometry' as any;
const CylinderGeometry = 'cylinderGeometry' as any;

interface ThreeDViewProps {
  dimensions: { 
    b: number; 
    d: number; 
    bj: number; 
    dj: number; 
    height: number;
    nj: number;
    dia_j: number;
    Jsp: number;
    ds_j: number;
    djr: number;
  };
}

const ColumnMesh: React.FC<ThreeDViewProps> = ({ dimensions }) => {
  const scale = 0.001; 
  const h = dimensions.height * scale;
  const b = dimensions.b * scale;
  const d = dimensions.d * scale;
  const bj = dimensions.bj * scale;
  const dj = dimensions.dj * scale;
  const djr = dimensions.djr * scale;
  const r_bar = (dimensions.dia_j / 2) * scale;
  const r_stirrup = (dimensions.ds_j / 2) * scale;
  const r_dowel = 0.006; // 12mm dia dowel scale

  const getRebarPositions = () => {
    const positions: [number, number][] = [];
    const cover = 40 * scale;
    const innerW = bj - 2 * cover;
    const innerD = dj - 2 * cover;
    
    positions.push([-innerW/2, -innerD/2]);
    positions.push([innerW/2, -innerD/2]);
    positions.push([innerW/2, innerD/2]);
    positions.push([-innerW/2, innerD/2]);
    
    const remaining = dimensions.nj - 4;
    if (remaining > 0) {
      const barsPerSide = Math.floor(remaining / 4);
      for (let i = 1; i <= barsPerSide; i++) {
        const factor = i / (barsPerSide + 1);
        positions.push([-innerW/2, -innerD/2 + factor * innerD]);
        positions.push([innerW/2, -innerD/2 + factor * innerD]);
        positions.push([-innerW/2 + factor * innerW, -innerD/2]);
        positions.push([-innerW/2 + factor * innerW, innerD/2]);
      }
    }
    return positions;
  };

  const rebarPositions = useMemo(() => getRebarPositions(), [bj, dj, dimensions.nj]);

  // Shear Connectors (Dowels)
  const shearConnectors = useMemo(() => {
    const connectors = [];
    const levels = 5;
    const spacing = h / (levels + 1);
    const dowelLength = djr + 0.05; // Extend into jacket
    
    for (let i = 1; i <= levels; i++) {
      const y = -h/2 + i * spacing;
      // 4 dowels per level (one per face)
      connectors.push({ pos: [b/2, y, 0], rot: [0, 0, Math.PI/2] });
      connectors.push({ pos: [-b/2, y, 0], rot: [0, 0, -Math.PI/2] });
      connectors.push({ pos: [0, y, d/2], rot: [Math.PI/2, 0, 0] });
      connectors.push({ pos: [0, y, -d/2], rot: [-Math.PI/2, 0, 0] });
    }
    return connectors;
  }, [b, d, h, djr]);

  return (
    <Group position={[0, h/2, 0]}>
      {/* Original Column */}
      <Mesh castShadow receiveShadow>
        <BoxGeometry args={[b, h, d]} />
        <MeshStandardMaterial color="#334155" roughness={0.8} />
      </Mesh>

      {/* Jacket */}
      <Mesh receiveShadow>
        <BoxGeometry args={[bj, h, dj]} />
        <MeshStandardMaterial color="#cbd5e1" transparent opacity={0.4} roughness={0.9} />
      </Mesh>

      {/* Main Rebars in Jacket */}
      {rebarPositions.map((pos, idx) => (
        <Mesh key={idx} position={[pos[0], 0, pos[1]]}>
          <CylinderGeometry args={[r_bar, r_bar, h, 8]} />
          <MeshStandardMaterial color="#111827" metalness={0.7} />
        </Mesh>
      ))}

      {/* Shear Connectors (Dowels) */}
      {shearConnectors.map((sc, i) => (
        <Group key={i} position={sc.pos} rotation={sc.rot}>
          {/* L-part 1: Protrusion */}
          <Mesh position={[0, djr/2, 0]}>
            <CylinderGeometry args={[r_dowel, r_dowel, djr + 0.04, 8]} />
            <MeshStandardMaterial color="#facc15" metalness={0.5} />
          </Mesh>
          {/* L-part 2: Hook (visual hint) */}
          <Mesh position={[0.02, djr + 0.02, 0]} rotation={[0, 0, Math.PI/2]}>
            <CylinderGeometry args={[r_dowel, r_dowel, 0.04, 8]} />
            <MeshStandardMaterial color="#facc15" metalness={0.5} />
          </Mesh>
        </Group>
      ))}

      {/* Lateral Ties / Stirrups */}
      {Array.from({ length: Math.floor(dimensions.height / dimensions.Jsp) }).map((_, i) => (
        <Group key={i} position={[0, -h/2 + (i * dimensions.Jsp * scale), 0]}>
          <Mesh position={[0, 0, (dj/2 - 40*scale)]} rotation={[0, 0, Math.PI/2]}>
            <CylinderGeometry args={[r_stirrup, r_stirrup, bj - 80*scale, 8]} />
            <MeshStandardMaterial color="#991b1b" />
          </Mesh>
          <Mesh position={[0, 0, -(dj/2 - 40*scale)]} rotation={[0, 0, Math.PI/2]}>
            <CylinderGeometry args={[r_stirrup, r_stirrup, bj - 80*scale, 8]} />
            <MeshStandardMaterial color="#991b1b" />
          </Mesh>
          <Mesh position={[(bj/2 - 40*scale), 0, 0]} rotation={[Math.PI/2, 0, 0]}>
            <CylinderGeometry args={[r_stirrup, r_stirrup, dj - 80*scale, 8]} />
            <MeshStandardMaterial color="#991b1b" />
          </Mesh>
          <Mesh position={[-(bj/2 - 40*scale), 0, 0]} rotation={[Math.PI/2, 0, 0]}>
            <CylinderGeometry args={[r_stirrup, r_stirrup, dj - 80*scale, 8]} />
            <MeshStandardMaterial color="#991b1b" />
          </Mesh>
        </Group>
      ))}
    </Group>
  );
};

const ThreeDView: React.FC<{ dimensions: any }> = ({ dimensions }) => {
  const orbitRef = useRef<any>(null);
  const homePos: [number, number, number] = [4, 3, 4];

  return (
    <div className="w-full h-[600px] rounded-2xl overflow-hidden relative border-4 border-white shadow-2xl bg-slate-50 print:h-[550px]">
      <div className="absolute top-6 left-6 z-10 p-5 rounded-2xl shadow-2xl bg-white/95 backdrop-blur-md border border-slate-100 flex flex-col gap-2 pointer-events-none min-w-[200px] print:opacity-100 print:visible">
        <div className="text-[10px] font-black uppercase tracking-widest text-blue-600 flex items-center gap-2">
           <Box size={12} /> Jacketing View
        </div>
        <div className="text-sm font-black text-slate-900">
          {dimensions.bj}x{dimensions.dj}mm Jacket
        </div>
        <div className="text-[10px] font-bold text-slate-500">
          Grade: M{dimensions.fck_micro} (Microconcrete)
        </div>
        <div className="flex items-center gap-2 mt-1">
          <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
          <span className="text-[9px] font-bold text-slate-600 uppercase">Shear Dowels Visible</span>
        </div>
      </div>
      
      <div className="absolute top-6 right-6 z-10 flex flex-col gap-2 no-print">
        <button onClick={() => orbitRef.current?.object.position.set(...homePos)} className="p-3 bg-white/90 backdrop-blur shadow-lg rounded-xl border border-slate-100 text-slate-600 hover:text-blue-600 pointer-events-auto">
          <Home size={18} />
        </button>
      </div>

      <Canvas shadows gl={{ antialias: true, alpha: true }}>
        <PerspectiveCamera makeDefault position={homePos} fov={40} />
        <OrbitControls ref={orbitRef} enableDamping target={[0, 1.5, 0]} />
        <AmbientLight intensity={0.6} />
        <DirectionalLight position={[10, 15, 10]} intensity={1.5} castShadow />
        <Environment preset="city" />
        <ColumnMesh dimensions={dimensions} />
        <ContactShadows position={[0, 0, 0]} opacity={0.4} scale={10} blur={2.5} far={10} color="#000000" />
        <Grid infiniteGrid fadeDistance={30} sectionSize={1} cellColor="#e2e8f0" position={[0, 0, 0]} />
      </Canvas>
    </div>
  );
};

export default ThreeDView;
