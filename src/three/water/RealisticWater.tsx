import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  getSunsetFactorAt,
  LAKE_WATER_Y,
  POND_CENTER,
  POND_RADIUS,
  POND_WATER_Y,
} from '../../config/gardenWorld';
import { useGameStore } from '../../state/useGameStore';
import { GRAPHICS_PRESETS } from '../../config/graphicsPresets';
import { inputState } from '../../state/useInputStore';

const WATER_VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float w1 = sin(pos.x * 1.4 + uTime * 1.35) * 0.018;
    float w2 = cos(pos.y * 1.8 - uTime * 1.1) * 0.014;
    pos.z += w1 + w2;
    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const WATER_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uSunset;
  uniform vec3 uRippleOrigin;
  uniform float uRippleAge;
  uniform float uAlpha;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    // Analytic normal perturbation for gentle water waves
    float nx = cos(vWorldPos.x * 2.2 + uTime * 1.6) * 0.08 + sin(vWorldPos.z * 3.1 - uTime * 1.2) * 0.05;
    float nz = sin(vWorldPos.z * 2.4 - uTime * 1.4) * 0.08 + cos(vWorldPos.x * 2.9 + uTime * 1.1) * 0.05;

    // Interactive touch ripple expanding outward
    float rippleRing = 0.0;
    if (uRippleAge >= 0.0 && uRippleAge < 5.0) {
      float dist = distance(vWorldPos.xz, uRippleOrigin.xz);
      float radius = uRippleAge * 2.3;
      float band = exp(-abs(dist - radius) * 3.2) * exp(-uRippleAge * 0.55);
      rippleRing = sin((dist - radius) * 14.0) * band;
      nx += rippleRing * 0.25;
      nz += rippleRing * 0.25;
    }

    vec3 normal = normalize(vec3(nx, 1.0, nz));
    float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.0);

    vec3 deepDay = vec3(0.14, 0.34, 0.35);
    vec3 skyDay = vec3(0.68, 0.83, 0.88);
    vec3 deepSunset = vec3(0.24, 0.22, 0.32);
    vec3 skySunset = vec3(0.98, 0.65, 0.38);

    vec3 deepCol = mix(deepDay, deepSunset, uSunset);
    vec3 reflCol = mix(skyDay, skySunset, uSunset);

    vec3 sunDir = normalize(vec3(0.22, mix(0.56, 0.14, uSunset), -0.84));
    vec3 halfVec = normalize(sunDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 96.0);
    vec3 sunGlow = mix(vec3(1.0, 0.96, 0.85), vec3(1.0, 0.72, 0.35), uSunset) * spec * (0.9 + uSunset * 1.2);

    vec3 col = mix(deepCol, reflCol, clamp(0.24 + fresnel * 0.78, 0.0, 1.0)) + sunGlow;
    col += vec3(0.75, 0.88, 0.92) * max(0.0, rippleRing) * 0.45;

    gl_FragColor = vec4(col, uAlpha);
  }
`;

export function RealisticWater() {
  const quality = useGameStore((s) => s.graphicsQuality);
  const phase = useGameStore((s) => s.phase);
  const pondRippleEvent = useGameStore((s) => s.pondRippleEvent);
  const preset = GRAPHICS_PRESETS[quality];

  const rippleStartRef = useRef<number>(-999);
  const rippleOriginRef = useRef(new THREE.Vector3(-23.8, POND_WATER_Y, -5.8));
  const lastNonceRef = useRef<number>(0);

  const pondMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: WATER_VERTEX,
        fragmentShader: WATER_FRAGMENT,
        transparent: true,
        uniforms: {
          uTime: { value: 0 },
          uSunset: { value: 0 },
          uRippleOrigin: { value: new THREE.Vector3(-23.8, POND_WATER_Y, -5.8) },
          uRippleAge: { value: 99 },
          uAlpha: { value: 0.84 },
        },
      }),
    [],
  );

  const lakeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: WATER_VERTEX,
        fragmentShader: WATER_FRAGMENT,
        transparent: true,
        uniforms: {
          uTime: { value: 0 },
          uSunset: { value: 0 },
          uRippleOrigin: { value: new THREE.Vector3(0, LAKE_WATER_Y, -70) },
          uRippleAge: { value: 99 },
          uAlpha: { value: 0.92 },
        },
      }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const sunset = getSunsetFactorAt(inputState.playerZ, phase === 'ending');

    if (pondRippleEvent && pondRippleEvent.nonce !== lastNonceRef.current) {
      lastNonceRef.current = pondRippleEvent.nonce;
      rippleStartRef.current = t;
      rippleOriginRef.current.set(pondRippleEvent.x, POND_WATER_Y, pondRippleEvent.z);
    }

    pondMat.uniforms.uTime.value = t;
    pondMat.uniforms.uSunset.value = THREE.MathUtils.lerp(pondMat.uniforms.uSunset.value, sunset, 0.04);
    pondMat.uniforms.uRippleOrigin.value.copy(rippleOriginRef.current);
    pondMat.uniforms.uRippleAge.value = rippleStartRef.current > 0 ? t - rippleStartRef.current : 99;

    lakeMat.uniforms.uTime.value = t * 0.85;
    lakeMat.uniforms.uSunset.value = THREE.MathUtils.lerp(lakeMat.uniforms.uSunset.value, sunset, 0.04);
  });

  return (
    <group>
      {/* Area D: The Little Pond */}
      <mesh
        position={[POND_CENTER[0], POND_WATER_Y, POND_CENTER[1]]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={pondMat}
      >
        <circleGeometry args={[POND_RADIUS + 1.2, preset.waterSegments]} />
      </mesh>

      {/* Area F: Vast Reflective Sunset Lake */}
      <mesh
        position={[0, LAKE_WATER_Y, -98]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={lakeMat}
      >
        <planeGeometry args={[240, 96, preset.waterSegments, preset.waterSegments]} />
      </mesh>
    </group>
  );
}
