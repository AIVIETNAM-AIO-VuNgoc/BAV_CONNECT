'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox, OrbitControls, ContactShadows } from '@react-three/drei';
import { useRef, useEffect, useState, type CSSProperties } from 'react';
import { Pause, Play, RotateCcw, MousePointer2 } from 'lucide-react';
import * as THREE from 'three';
const blue = '#4776fe',
  navy = '#183783',
  white = '#e9f2ff',
  mint = '#a3efdf';
function Block({
  position = [0, 0, 0],
  size,
  color,
  rotation = [0, 0, 0],
  radius = 0.06,
  metal = 0,
}: {
  position?: [number, number, number];
  size: [number, number, number];
  color: string;
  rotation?: [number, number, number];
  radius?: number;
  metal?: number;
}) {
  return (
    <RoundedBox
      args={size}
      radius={radius}
      smoothness={4}
      position={position}
      rotation={rotation}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial color={color} metalness={metal} roughness={0.36} />
    </RoundedBox>
  );
}
function Book({
  color = blue,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: {
  color?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation}>
      <Block size={[1.75, 0.22, 1.23]} color={color} position={[0, -0.02, 0]} />
      <Block size={[1.57, 0.15, 1.15]} color="#f5f2e8" position={[0.04, 0.04, 0]} />
      <Block size={[1.75, 0.09, 1.23]} color={color} position={[0, 0.15, 0]} />
      <Block size={[0.09, 0.27, 1.23]} color={color} position={[-0.84, 0.04, 0]} />
      <Block size={[0.87, 0.014, 0.11]} color={white} position={[0.13, 0.205, -0.21]} />
      <Block size={[0.55, 0.014, 0.04]} color={white} position={[-0.03, 0.205, -0.02]} />
    </group>
  );
}
function Laptop() {
  return (
    <group rotation={[0.08, -0.25, 0]}>
      <Block size={[2.12, 0.12, 1.37]} color="#b8c9ee" metal={0.3} />
      <Block size={[0.74, 0.018, 0.48]} color="#89a1cb" position={[0, 0.075, 0.37]} />
      <group position={[0, 0.075, -0.57]} rotation={[-0.18, 0, 0]}>
        <Block size={[2.08, 1.34, 0.12]} color="#b9c8ed" position={[0, 0.65, 0]} metal={0.15} />
        <Block size={[1.91, 1.16, 0.025]} color="#1e3e85" position={[0, 0.65, 0.073]} />
        <Block size={[0.9, 0.65, 0.03]} color="#6591ff" position={[-0.36, 0.67, 0.09]} />
        <Block size={[0.52, 0.19, 0.03]} color="#abeddf" position={[0.52, 0.9, 0.09]} />
        <Block size={[0.52, 0.38, 0.03]} color="#a1baff" position={[0.52, 0.49, 0.09]} />
      </group>
      {Array.from({ length: 4 }, (_, i) =>
        Array.from({ length: 9 }, (_, j) => (
          <Block
            key={i + '-' + j}
            position={[-0.81 + j * 0.2, 0.076, -0.42 + i * 0.135]}
            size={[0.155, 0.025, 0.09]}
            color="#50658b"
            radius={0.015}
          />
        )),
      )}
    </group>
  );
}
function Bag() {
  return (
    <group>
      <Block size={[1.25, 1.6, 0.65]} color="#f5d8af" radius={0.24} />
      <Block size={[1.13, 0.64, 0.25]} color="#eab780" position={[0, -0.35, 0.39]} radius={0.13} />
      <Block size={[0.85, 0.045, 0.03]} color="#bb8c58" position={[0, -0.08, 0.53]} />
      <Block size={[0.19, 0.13, 0.04]} color="#fef3de" position={[0, 0.35, 0.355]} />
      <mesh position={[0, 0.8, 0]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.23, 0.045, 12, 24, Math.PI]} />
        <meshStandardMaterial color="#b88a63" />
      </mesh>
    </group>
  );
}
function Headphones() {
  return (
    <group rotation={[0.05, 0, 0.14]}>
      <mesh position={[0, 0.12, 0]}>
        <torusGeometry args={[0.65, 0.105, 16, 40, Math.PI]} />
        <meshStandardMaterial color={navy} roughness={0.35} />
      </mesh>
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 0.65, -0.05, 0]}>
          <Block size={[0.28, 0.67, 0.48]} color={blue} radius={0.13} />
          <Block
            size={[0.14, 0.58, 0.44]}
            color="#152e5c"
            position={[-k * 0.16, 0, 0]}
            radius={0.07}
          />
        </group>
      ))}
    </group>
  );
}
function Calc() {
  return (
    <group rotation={[-0.18, 0, 0.05]}>
      <Block size={[0.76, 1.26, 0.12]} color="#e8f0ff" radius={0.1} />
      <Block size={[0.57, 0.27, 0.02]} color="#759b96" position={[0, 0.38, 0.077]} />
      {Array.from({ length: 5 }, (_, i) =>
        Array.from({ length: 4 }, (_, j) => (
          <Block
            key={i + '-' + j}
            size={[0.12, 0.08, 0.03]}
            color={i === 0 ? blue : '#8c9ebd'}
            position={[-0.23 + j * 0.151, 0.12 - i * 0.14, 0.078]}
            radius={0.02}
          />
        )),
      )}
    </group>
  );
}
function ObjectGroup({ animate }: { animate: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ pointer }) => {
    if (g.current && animate) {
      g.current.rotation.y = THREE.MathUtils.lerp(g.current.rotation.y, pointer.x * 0.18, 0.045);
      g.current.rotation.x = THREE.MathUtils.lerp(g.current.rotation.x, -pointer.y * 0.07, 0.045);
    }
  });
  return (
    <group ref={g}>
      <Float speed={animate ? 1.5 : 0} rotationIntensity={0.18} floatIntensity={0.35}>
        <group position={[-0.7, -0.4, 0.4]} rotation={[0, -0.36, 0]}>
          <Book color="#6f90fd" />
          <Book color={mint} position={[0.04, 0.3, 0]} rotation={[0, 0.13, 0]} />
          <Book color="#f1bb7c" position={[-0.05, 0.59, 0]} rotation={[0, -0.12, 0]} />
        </group>
      </Float>
      <Float speed={animate ? 1.4 : 0} rotationIntensity={0.22} floatIntensity={0.37}>
        <group position={[0.9, 0.22, -0.65]}>
          <Laptop />
        </group>
      </Float>
      <Float speed={animate ? 1.8 : 0} rotationIntensity={0.2} floatIntensity={0.42}>
        <group position={[-1.59, 0.95, -0.62]} rotation={[0.03, 0.37, -0.12]} scale={0.79}>
          <Bag />
        </group>
      </Float>
      <Float speed={animate ? 1.6 : 0} rotationIntensity={0.3} floatIntensity={0.5}>
        <group position={[1.55, -0.46, 0.85]} rotation={[0, -0.3, 0.15]} scale={0.85}>
          <Headphones />
        </group>
      </Float>
      <Float speed={animate ? 1.9 : 0} rotationIntensity={0.3} floatIntensity={0.5}>
        <group position={[0.25, 0.97, 0.65]} rotation={[0.15, 0.08, 0.3]} scale={0.68}>
          <Calc />
        </group>
      </Float>
      <mesh position={[0, -0.92, 0]} receiveShadow>
        <cylinderGeometry args={[2.25, 2.25, 0.12, 64]} />
        <meshStandardMaterial color="#182952" roughness={0.22} metalness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.83, 0]}>
        <ringGeometry args={[2.08, 2.11, 96]} />
        <meshBasicMaterial color="#72f0ff" transparent opacity={0.95} side={THREE.DoubleSide} />
      </mesh>
      {[2.17, 2.32, 2.55].map((r, i) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.85 - i * 0.02, 0]}>
          <torusGeometry args={[r, 0.017, 10, 120]} />
          <meshBasicMaterial
            color={i === 2 ? '#6858ff' : '#20cfff'}
            transparent
            opacity={i === 2 ? 0.48 : 0.9}
          />
        </mesh>
      ))}
      <mesh position={[0, -1.06, 0]}>
        <cylinderGeometry args={[2.12, 2.04, 0.16, 64]} />
        <meshStandardMaterial color="#111e3a" metalness={0.78} roughness={0.3} />
      </mesh>
      {Array.from({ length: 16 }, (_, i) => (
        <mesh
          key={i}
          position={[Math.cos((i * Math.PI) / 8) * 2.48, -0.84, Math.sin((i * Math.PI) / 8) * 2.48]}
        >
          <sphereGeometry args={[0.035, 10, 8]} />
          <meshBasicMaterial color="#86daff" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}
export default function Scene({ controls = true }: { controls?: boolean }) {
  const [enabled, setEnabled] = useState(false),
    [animate, setAnimate] = useState(true),
    [reset, setReset] = useState(0),
    [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const test = () => {
      setReduced(mq.matches);
      setAnimate(!mq.matches);
      try {
        const c = document.createElement('canvas');
        setEnabled(!mq.matches && !!(c.getContext('webgl2') || c.getContext('webgl')));
      } catch {
        setEnabled(false);
      }
    };
    test();
    mq.addEventListener('change', test);
    return () => mq.removeEventListener('change', test);
  }, []);
  return (
    <div className={'scene-shell ' + (!animate ? 'paused' : '')}>
      <div className="scene-render" key={reset}>
        {enabled ? (
          <Canvas
            camera={{ position: [4, 3.25, 6.5], fov: 42 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
            style={{ touchAction: 'pan-y' }}
          >
            <ambientLight intensity={1.9} />
            <directionalLight position={[4, 7, 5]} intensity={4} color="#cbe6ff" />
            <pointLight position={[-3, 2, 1]} intensity={25} color="#80bbff" />
            <pointLight position={[3, 0.3, -2]} intensity={19} color="#9174ff" />
            <ObjectGroup animate={animate} />
            <ContactShadows position={[0, -1.23, 0]} opacity={0.2} scale={8} blur={2.5} far={3} />
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              enableDamping
              autoRotate={animate}
              autoRotateSpeed={0.36}
              minPolarAngle={0.65}
              maxPolarAngle={1.55}
            />
          </Canvas>
        ) : (
          <CSSScene animate={animate} />
        )}
      </div>
      {controls && (
        <div className="scene-console">
          <span>
            <MousePointer2 size={14} /> Kéo để xoay
          </span>
          <div>
            <button
              type="button"
              aria-label={animate ? 'Tạm dừng chuyển động 3D' : 'Bật chuyển động 3D'}
              title={animate ? 'Tạm dừng' : 'Bật chuyển động'}
              disabled={reduced}
              onClick={() => setAnimate((x) => !x)}
            >
              {animate ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button
              type="button"
              aria-label="Đặt lại góc nhìn 3D"
              title="Đặt lại góc nhìn"
              onClick={() => setReset((x) => x + 1)}
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CSSScene({ animate }: { animate: boolean }) {
  const [rotation, setRotation] = useState({ x: -5, y: -12 });
  const drag = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);
  const style = {
    '--scene-rx': rotation.x + 'deg',
    '--scene-ry': rotation.y + 'deg',
  } as CSSProperties;
  return (
    <div
      className={'css-scene ' + (animate ? 'scene-animated' : '')}
      style={style}
      tabIndex={0}
      role="img"
      aria-label="Không gian vật phẩm 3D, kéo chuột hoặc dùng phím mũi tên để xoay"
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, y: e.clientY, rx: rotation.x, ry: rotation.y };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onPointerMove={(e) => {
        if (drag.current) {
          setRotation({
            x: Math.max(-32, Math.min(32, drag.current.rx + (drag.current.y - e.clientY) * 0.25)),
            y: Math.max(-50, Math.min(50, drag.current.ry + (e.clientX - drag.current.x) * 0.28)),
          });
        }
      }}
      onKeyDown={(e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
          e.preventDefault();
          setRotation((r) => ({
            x: Math.max(
              -32,
              Math.min(32, r.x + (e.key === 'ArrowUp' ? -5 : e.key === 'ArrowDown' ? 5 : 0)),
            ),
            y: Math.max(
              -50,
              Math.min(50, r.y + (e.key === 'ArrowLeft' ? -5 : e.key === 'ArrowRight' ? 5 : 0)),
            ),
          }));
        }
      }}
    >
      <div className="css-world">
        <div className="css-render-halo" />
        <div className="css-render-image" />
        <div className="css-render-orbit" />
        <div className="css-render-edge" />
        <div className="css-render-sphere" />
      </div>
    </div>
  );
}
