import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ShaderMaterial } from "three";

const vertexShader = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uScroll;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    // Nearer stars drift further as the page scrolls, wrapping top to bottom.
    float nearness = smoothstep(-22.0, -2.0, p.z);
    p.y = mod(p.y + uScroll * mix(0.35, 1.5, nearness) + 10.0, 20.0) - 10.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float bright = pow(aSeed, 7.0);
    gl_PointSize = (1.1 + 1.8 * bright) * uPixelRatio;
    float twinkle = 0.8 + 0.2 * sin(uTime * (0.4 + aSeed) + aSeed * 90.0);
    vAlpha = mix(0.28, 0.95, bright) * twinkle;
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(vec3(0.86, 0.87, 0.9), vAlpha * smoothstep(0.5, 0.2, d));
  }
`;

const Stars = ({ count, paused }: { count: number; paused: boolean }) => {
  const material = useRef<ShaderMaterial>(null);

  const [positions, seeds] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 38;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = -2 - Math.random() * 20;
      seeds[i] = Math.random();
    }
    return [positions, seeds];
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPixelRatio: { value: 1 },
    }),
    [],
  );

  useFrame(({ gl }, delta) => {
    const u = material.current?.uniforms;
    if (!u) return;
    if (!paused) u.uTime.value += Math.min(delta, 0.05);
    u.uScroll.value = paused ? 0 : window.scrollY / window.innerHeight;
    u.uPixelRatio.value = gl.getPixelRatio();
  });

  return (
    <points frustumCulled={false} renderOrder={-2}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
      />
    </points>
  );
};

export default Stars;
