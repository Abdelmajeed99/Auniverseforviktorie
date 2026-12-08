import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import { useUniverseStore } from '../../state/useUniverseStore';
import { BotanicalFlower3D } from '../components/BotanicalFlower3D';
import { universeAudio } from '../../audio/UniverseAudio';
import type { GardenFlowerItem } from '../../config/universeConfig';

const GARDEN_POND_VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  void main() {
    vec3 p = position;
    p.z += sin(p.x * 2.1 + uTime * 1.4) * 0.015;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const GARDEN_POND_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  void main() {
    float ripple = sin(vWorldPos.x * 3.0 + uTime * 1.6) * cos(vWorldPos.z * 3.0 - uTime * 1.3);
    vec3 deep = vec3(0.04, 0.08, 0.18);
    vec3 highlight = vec3(0.75, 0.65, 0.48) * smoothstep(0.55, 1.0, ripple * 0.5 + 0.5) * 0.35;
    vec3 moonSpec = vec3(0.82, 0.78, 0.96) * 0.14;
    gl_FragColor = vec4(deep + highlight + moonSpec, 0.88);
  }
`;

export function EnchantedGarden3D() {
  const flowers = useUniverseStore((s) => s.config.garden.flowers);
  const theme = useUniverseStore((s) => s.config.theme);
  const quality = useUniverseStore((s) => s.qualityTier);
  const bloomedIds = useUniverseStore((s) => s.progress.bloomedFlowerIds);
  const activeFlowerId = useUniverseStore((s) => s.activeFlowerId);
  const gardenTargetPos = useUniverseStore((s) => s.gardenTargetPos);
  const bloomFlower = useUniverseStore((s) => s.bloomFlower);
  const setGardenTargetPos = useUniverseStore((s) => s.setGardenTargetPos);

  const controlsRef = useRef<OrbitControlsImpl>(null);
  const guideOrbRef = useRef<THREE.Group>(null);
  const grassMeshRef = useRef<THREE.InstancedMesh>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const { camera } = useThree();

  const orbPosRef = useRef(new THREE.Vector3(0, 0.65, 5.4));
  const targetPosRef = useRef<THREE.Vector3 | null>(null);
  const autoApproachedRef = useRef<Set<string>>(new Set());

  // Stepping stone path points connecting the flowers
  const steppingStones = useMemo(() => {
    const pts: Array<[number, number, number]> = [
      [0, 0.02, 5.5],
      [-1.2, 0.02, 4.1],
      [-2.8, 0.02, 3.0],
      [-4.2, 0.02, 2.5],
      [1.4, 0.02, 3.9],
      [3.1, 0.02, 2.9],
      [4.3, 0.02, 2.2],
      [0, 0.02, 2.4],
      [-0.4, 0.02, 0.2],
      [-1.9, 0.02, -1.8],
      [-3.1, 0.02, -3.7],
      [1.2, 0.02, -1.7],
      [2.8, 0.02, -3.6],
      [0.2, 0.02, -4.4],
      [-0.2, 0.02, -6.5],
    ];
    return pts;
  }, []);

  // Instanced swaying twilight grass & tiny blooms
  const grassCount = quality === 'cinematic' ? 900 : 420;
  const grassDummy = useMemo(() => new THREE.Object3D(), []);
  const grassData = useMemo(
    () =>
      Array.from({ length: grassCount }, (_, i) => {
        const angle = i * 2.39996;
        const rad = 1.6 + Math.sqrt(i / grassCount) * 14.5;
        return {
          x: Math.cos(angle) * rad,
          z: Math.sin(angle) * rad - 1.5,
          height: 0.22 + (i % 5) * 0.08,
          phase: i * 0.37,
        };
      }),
    [grassCount],
  );

  // Surrounding fairytale cypress / willow trees
  const perimeterTrees = useMemo(
    () => [
      [-11, -9, 1.3],
      [-13, -1, 1.1],
      [-10.5, 7, 1.2],
      [11.5, -8, 1.35],
      [13.5, 1, 1.1],
      [11, 7.5, 1.15],
      [-6.5, -13.5, 1.4],
      [6.8, -13.2, 1.35],
      [0, -15.5, 1.5],
    ],
    [],
  );

  // Brass lanterns along path
  const lanterns = useMemo<Array<[number, number]>>(
    () => [
      [-2.2, 4.8],
      [2.4, 4.6],
      [-5.2, -1.5],
      [5.3, -1.8],
      [-2.4, -8.5],
      [2.4, -8.5],
    ],
    [],
  );

  const pondMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        vertexShader: GARDEN_POND_VERTEX,
        fragmentShader: GARDEN_POND_FRAGMENT,
        uniforms: { uTime: { value: 0 } },
      }),
    [],
  );

  // Initialize camera framing when entering the garden
  useEffect(() => {
    const camPos = { x: camera.position.x, y: camera.position.y, z: camera.position.z };
    const tl = gsap.to(camPos, {
      x: 0,
      y: 4.9,
      z: 11.2,
      duration: 1.3,
      ease: 'power3.out',
      onUpdate: () => {
        camera.position.set(camPos.x, camPos.y, camPos.z);
        controlsRef.current?.target.set(0, 0.9, -1.2);
        controlsRef.current?.update();
      },
    });
    return () => {
      tl.kill();
    };
  }, [camera]);

  // Keyboard exploration support (WASD / Arrow keys)
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      keysRef.current[e.key.toLowerCase()] = true;
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  // Glide to selected flower / bookmark target
  useEffect(() => {
    if (!gardenTargetPos) return;
    targetPosRef.current = new THREE.Vector3(gardenTargetPos[0], 0.65, gardenTargetPos[1]);
    if (controlsRef.current) {
      const targetObj = {
        tx: controlsRef.current.target.x,
        ty: controlsRef.current.target.y,
        tz: controlsRef.current.target.z,
        cx: camera.position.x,
        cy: camera.position.y,
        cz: camera.position.z,
      };
      const desiredTarget = new THREE.Vector3(gardenTargetPos[0], 1.15, gardenTargetPos[1]);
      const desiredCam = new THREE.Vector3(
        gardenTargetPos[0] * 0.72,
        3.4,
        gardenTargetPos[1] + 5.2,
      );
      const tl = gsap.to(targetObj, {
        tx: desiredTarget.x,
        ty: desiredTarget.y,
        tz: desiredTarget.z,
        cx: desiredCam.x,
        cy: desiredCam.y,
        cz: desiredCam.z,
        duration: 1.25,
        ease: 'power2.inOut',
        onUpdate: () => {
          controlsRef.current?.target.set(targetObj.tx, targetObj.ty, targetObj.tz);
          camera.position.set(targetObj.cx, targetObj.cy, targetObj.cz);
          controlsRef.current?.update();
        },
        onComplete: () => {
          setGardenTargetPos(null);
        },
      });
      return () => {
        tl.kill();
      };
    }
  }, [gardenTargetPos, camera, setGardenTargetPos]);

  const handleSelectFlower = (flower: GardenFlowerItem) => {
    universeAudio.playFlowerBloom(flower.soundProfile);
    bloomFlower(flower.id, flower.soundProfile);
    setGardenTargetPos([flower.position[0], flower.position[1]]);
  };

  const handleGroundClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const pt = e.point;
    const clampedX = THREE.MathUtils.clamp(pt.x, -11, 11);
    const clampedZ = THREE.MathUtils.clamp(pt.z, -11, 8.5);
    targetPosRef.current = new THREE.Vector3(clampedX, 0.65, clampedZ);
  };

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    pondMat.uniforms.uTime.value = t;

    // Keyboard movement for lantern orb
    const moveDir = new THREE.Vector3();
    if (keysRef.current['w'] || keysRef.current['arrowup']) moveDir.z -= 1;
    if (keysRef.current['s'] || keysRef.current['arrowdown']) moveDir.z += 1;
    if (keysRef.current['a'] || keysRef.current['arrowleft']) moveDir.x -= 1;
    if (keysRef.current['d'] || keysRef.current['arrowright']) moveDir.x += 1;

    if (moveDir.lengthSq() > 0) {
      moveDir.normalize();
      targetPosRef.current = null;
      const step = moveDir.multiplyScalar(delta * 5.2);
      orbPosRef.current.x = THREE.MathUtils.clamp(orbPosRef.current.x + step.x, -11, 11);
      orbPosRef.current.z = THREE.MathUtils.clamp(orbPosRef.current.z + step.z, -11, 8.5);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(
          new THREE.Vector3(orbPosRef.current.x, 1.0, orbPosRef.current.z),
          0.08,
        );
        controlsRef.current.update();
      }
    } else if (targetPosRef.current) {
      orbPosRef.current.lerp(targetPosRef.current, Math.min(1, delta * 3.8));
      if (orbPosRef.current.distanceTo(targetPosRef.current) < 0.08) {
        targetPosRef.current = null;
      }
    }

    if (guideOrbRef.current) {
      guideOrbRef.current.position.set(
        orbPosRef.current.x,
        0.78 + Math.sin(t * 2.2) * 0.12,
        orbPosRef.current.z,
      );
    }

    // Approach detection: approaching close to a flower blooms it automatically!
    for (const f of flowers) {
      const dist = Math.hypot(
        orbPosRef.current.x - f.position[0],
        orbPosRef.current.z - f.position[1],
      );
      if (dist < 1.35 && !autoApproachedRef.current.has(f.id)) {
        autoApproachedRef.current.add(f.id);
        if (!bloomedIds.includes(f.id)) {
          universeAudio.playFlowerBloom(f.soundProfile);
          bloomFlower(f.id, f.soundProfile);
        }
      } else if (dist > 2.4) {
        autoApproachedRef.current.delete(f.id);
      }
    }

    // Sway meadow grass
    if (grassMeshRef.current) {
      for (let i = 0; i < grassData.length; i++) {
        const g = grassData[i];
        grassDummy.position.set(g.x, g.height * 0.45, g.z);
        grassDummy.rotation.set(
          Math.sin(t * 1.4 + g.phase) * 0.14,
          g.phase,
          Math.cos(t * 1.1 + g.phase) * 0.1,
        );
        grassDummy.scale.set(0.04, g.height, 0.025);
        grassDummy.updateMatrix();
        grassMeshRef.current.setMatrixAt(i, grassDummy.matrix);
      }
      grassMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.07}
        rotateSpeed={0.82}
        minDistance={3.0}
        maxDistance={18.5}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI * 0.44}
        enablePan={false}
        touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
      />

      {/* Enchanted Moonlit Meadow Ground (clickable to wander) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -1]}
        receiveShadow
        onClick={handleGroundClick}
      >
        <circleGeometry args={[20, 64]} />
        <meshStandardMaterial color="#121c22" roughness={0.94} metalness={0.05} />
      </mesh>

      {/* Soft burgundy-moss inner glade */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -2]} receiveShadow>
        <circleGeometry args={[10.5, 48]} />
        <meshStandardMaterial color="#182328" roughness={0.9} />
      </mesh>

      {/* Cobblestone Stepping Path */}
      {steppingStones.map(([x, y, z], idx) => (
        <mesh
          key={`stone-${idx}`}
          position={[x, y, z]}
          rotation={[0, idx * 0.7, 0]}
          receiveShadow
        >
          <cylinderGeometry args={[0.42 + (idx % 3) * 0.08, 0.48, 0.04, 8]} />
          <meshStandardMaterial color="#3c3748" roughness={0.85} />
        </mesh>
      ))}

      {/* Moonlit Reflective Garden Pond */}
      <mesh
        position={[8.2, 0.03, -4.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={pondMat}
      >
        <circleGeometry args={[3.1, 36]} />
      </mesh>
      <mesh position={[8.2, 0.015, -4.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.95, 3.35, 36]} />
        <meshStandardMaterial color="#322d3d" roughness={0.9} />
      </mesh>

      {/* Fairytale Wrought-Iron Archway behind Flower V */}
      <group position={[0, 0, -11.4]}>
        <mesh position={[-2.2, 1.9, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 3.8, 10]} />
          <meshStandardMaterial color="#1e1b26" metalness={0.65} roughness={0.4} />
        </mesh>
        <mesh position={[2.2, 1.9, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 3.8, 10]} />
          <meshStandardMaterial color="#1e1b26" metalness={0.65} roughness={0.4} />
        </mesh>
        <mesh position={[0, 3.8, 0]}>
          <torusGeometry args={[2.2, 0.07, 10, 40, Math.PI]} />
          <meshStandardMaterial color="#252130" metalness={0.65} roughness={0.38} />
        </mesh>
        {/* Archway glowing gold crest */}
        <mesh position={[0, 6.0, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshBasicMaterial color={theme.gold} toneMapped={false} />
        </mesh>
      </group>

      {/* Antique Brass Garden Lanterns */}
      {lanterns.map(([lx, lz], i) => (
        <group key={`lantern-${i}`} position={[lx, 0, lz]}>
          <mesh position={[0, 0.75, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.05, 1.5, 8]} />
            <meshStandardMaterial color="#231c24" metalness={0.6} roughness={0.45} />
          </mesh>
          <mesh position={[0, 1.58, 0]}>
            <cylinderGeometry args={[0.14, 0.11, 0.28, 6]} />
            <meshBasicMaterial color="#ffe2a3" toneMapped={false} />
          </mesh>
          <mesh position={[0, 1.76, 0]}>
            <coneGeometry args={[0.19, 0.16, 6]} />
            <meshStandardMaterial color="#2b212a" metalness={0.7} roughness={0.35} />
          </mesh>
          <pointLight position={[0, 1.6, 0]} color="#f5ca7a" intensity={1.15} distance={6.5} />
        </group>
      ))}

      {/* Perimeter Fairytale Trees */}
      {perimeterTrees.map(([tx, tz, scale], idx) => (
        <group key={`tree-${idx}`} position={[tx, 0, tz]} scale={scale}>
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.28, 2.5, 8]} />
            <meshStandardMaterial color="#241a20" roughness={0.92} />
          </mesh>
          <mesh position={[0, 3.6, 0]} castShadow>
            <coneGeometry args={[1.65, 4.4, 10]} />
            <meshStandardMaterial color="#13222b" roughness={0.88} />
          </mesh>
          <mesh position={[0, 5.2, 0]} castShadow>
            <coneGeometry args={[1.15, 3.0, 10]} />
            <meshStandardMaterial color="#182a34" roughness={0.86} />
          </mesh>
        </group>
      ))}

      {/* Swaying Twilight Meadow Grass */}
      <instancedMesh ref={grassMeshRef} args={[undefined, undefined, grassCount]}>
        <coneGeometry args={[0.5, 1, 4]} />
        <meshStandardMaterial color="#213837" roughness={0.85} />
      </instancedMesh>

      {/* Guiding Golden Orb (Viktorie's Lantern Companion) */}
      <group ref={guideOrbRef} position={[0, 0.78, 5.4]}>
        <mesh>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshBasicMaterial color="#ffe6a8" toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshBasicMaterial color={theme.gold} transparent opacity={0.22} toneMapped={false} />
        </mesh>
        <pointLight color="#ffd98c" intensity={1.7} distance={5.5} />
      </group>

      {/* All 5 Core Flowers + Any Custom Added Flowers */}
      {flowers.map((flower) => (
        <BotanicalFlower3D
          key={flower.id}
          flower={flower}
          isBloomed={bloomedIds.includes(flower.id)}
          isSelected={activeFlowerId === flower.id}
          onSelect={handleSelectFlower}
        />
      ))}
    </group>
  );
}
