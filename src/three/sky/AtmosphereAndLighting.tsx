import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { getSunsetFactorAt } from '../../config/gardenWorld';
import { useGameStore } from '../../state/useGameStore';
import { useInputStoreCompat } from './skyHelpers';
import { GRAPHICS_PRESETS } from '../../config/graphicsPresets';

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDirection;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDirection = normalize(worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform float uSunset;
  uniform vec3 uSunDir;
  varying vec3 vWorldDirection;

  void main() {
    vec3 dir = normalize(vWorldDirection);
    float h = clamp(dir.y, 0.0, 1.0);

    // Serene European afternoon -> Golden hour / sunset palette
    vec3 dayZenith = vec3(0.36, 0.59, 0.84);
    vec3 dayHorizon = vec3(0.86, 0.90, 0.84);

    vec3 sunsetZenith = vec3(0.28, 0.25, 0.46);
    vec3 sunsetMid = vec3(0.86, 0.46, 0.39);
    vec3 sunsetHorizon = vec3(0.99, 0.74, 0.43);

    vec3 daySky = mix(dayHorizon, dayZenith, pow(h, 0.55));
    vec3 sunsetSky = mix(sunsetHorizon, sunsetMid, smoothstep(0.0, 0.35, h));
    sunsetSky = mix(sunsetSky, sunsetZenith, smoothstep(0.28, 0.9, h));

    vec3 sky = mix(daySky, sunsetSky, uSunset);

    // Soft glowing sun disc & warm atmospheric halo
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float halo = pow(sunDot, 12.0) * (0.28 + 0.45 * uSunset);
    float core = smoothstep(0.9965, 0.9992, sunDot) * (1.1 + 0.4 * uSunset);
    vec3 sunTint = mix(vec3(1.0, 0.95, 0.82), vec3(1.0, 0.72, 0.38), uSunset);

    sky += sunTint * (halo + core);

    gl_FragColor = vec4(sky, 1.0);
  }
`;

export function AtmosphereAndLighting() {
  const phase = useGameStore((s) => s.phase);
  const quality = useGameStore((s) => s.graphicsQuality);
  const preset = GRAPHICS_PRESETS[quality];

  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const rayGroupRef = useRef<THREE.Group>(null);
  const sunsetRef = useRef(0);

  const skyMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERTEX_SHADER,
        fragmentShader: SKY_FRAGMENT_SHADER,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uSunset: { value: 0 },
          uSunDir: { value: new THREE.Vector3(0.32, 0.52, -0.78).normalize() },
        },
      }),
    [],
  );

  const daySunColor = useMemo(() => new THREE.Color('#fff1d4'), []);
  const sunsetSunColor = useMemo(() => new THREE.Color('#ff9d57'), []);
  const dayFogColor = useMemo(() => new THREE.Color('#d8e2d2'), []);
  const sunsetFogColor = useMemo(() => new THREE.Color('#e8ac7a'), []);

  useFrame(({ scene }, delta) => {
    const pos = useInputStoreCompat();
    const targetSunset = getSunsetFactorAt(pos.playerZ, phase === 'ending');
    sunsetRef.current = THREE.MathUtils.lerp(sunsetRef.current, targetSunset, Math.min(1, delta * 1.4));
    const s = sunsetRef.current;

    const sunElev = THREE.MathUtils.lerp(0.56, 0.14, s);
    const sunDir = new THREE.Vector3(
      THREE.MathUtils.lerp(0.32, 0.18, s),
      sunElev,
      -0.84,
    ).normalize();

    skyMaterial.uniforms.uSunset.value = s;
    skyMaterial.uniforms.uSunDir.value.copy(sunDir);

    if (dirLightRef.current) {
      dirLightRef.current.position.set(
        pos.playerX + sunDir.x * 55,
        sunDir.y * 65,
        pos.playerZ + sunDir.z * 55,
      );
      dirLightRef.current.target.position.set(pos.playerX, 0, pos.playerZ);
      dirLightRef.current.target.updateMatrixWorld();
      dirLightRef.current.color.copy(daySunColor).lerp(sunsetSunColor, s);
      dirLightRef.current.intensity = THREE.MathUtils.lerp(2.45, 2.85, s);
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.85, 0.62, s);
    }

    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(dayFogColor).lerp(sunsetFogColor, s);
      scene.fog.density = THREE.MathUtils.lerp(0.0052, 0.0072, s);
    }

    if (rayGroupRef.current) {
      rayGroupRef.current.rotation.z = Math.sin(performance.now() * 0.00025) * 0.05;
    }
  });

  return (
    <>
      <fogExp2 attach="fog" args={['#d8e2d2', 0.0052]} />

      {/* Sky Dome */}
      <mesh material={skyMaterial}>
        <sphereGeometry args={[210, 32, 24]} />
      </mesh>

      {/* Local HDR Environment Map via Lightformers (zero external network fetches) */}
      <Environment resolution={128}>
        <Lightformer
          form="circle"
          intensity={2.4}
          color="#ffe3b8"
          position={[18, 22, -45]}
          scale={18}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#a8c9e4"
          position={[0, 30, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[60, 60, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.75}
          color="#5f7c4b"
          position={[0, -15, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[80, 80, 1]}
        />
      </Environment>

      {/* Warm Natural Lighting */}
      <hemisphereLight
        ref={hemiLightRef}
        args={['#e7f0fa', '#5f7349', 0.85]}
      />
      <directionalLight
        ref={dirLightRef}
        castShadow={preset.shadows}
        position={[24, 38, -42]}
        intensity={2.45}
        color="#fff1d4"
        shadow-mapSize-width={preset.shadowMapSize}
        shadow-mapSize-height={preset.shadowMapSize}
        shadow-camera-near={4}
        shadow-camera-far={150}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={38}
        shadow-camera-bottom={-38}
        shadow-bias={-0.0006}
      />

      {/* Soft Volumetric Sunlight Beams slanting over Meadow & Sunset Overlook */}
      <group ref={rayGroupRef}>
        {[
          [-3, 13, 4],
          [16, 15, -45],
          [32, 14, 8],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[0.42, 0, -0.22]}>
            <coneGeometry args={[7.5, 28, 16, 1, true]} />
            <meshBasicMaterial
              color="#ffe4ad"
              transparent
              opacity={0.045}
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}
