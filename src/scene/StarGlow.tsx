import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CustomBlending, MathUtils, OneFactor, Mesh, ShaderMaterial } from "three";
import { finalStar, screenPlane } from "./placement";

// How far the light reaches, in star radii.
const REACH = 9;

const vertexShader = /* glsl */ `
  varying vec2 vAt;
  void main() {
    vAt = position.xy * 2.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uPower;
  uniform float uTime;
  varying vec2 vAt;

  void main() {
    float d = length(vAt);
    float r = d * ${REACH.toFixed(1)};
    float breath = 1.0 + 0.04 * sin(uTime * 0.9);
    float core = exp(-r * r * 1.6);
    float halo = 0.34 * exp(-r * 0.95) * breath;
    float veil = 0.085 * exp(-r * 0.42);
    vec3 light = vec3(1.0, 0.985, 0.95) * core
               + vec3(1.0, 0.86, 0.68) * halo
               + vec3(0.94, 0.57, 0.24) * veil;
    light *= uPower * smoothstep(1.0, 0.55, d);
    // A little noise keeps the faint outer light from showing steps.
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    light += (grain - 0.5) / 255.0 * step(0.002, light.r);
    // No alpha: the light adds to the page behind the canvas instead of covering it.
    gl_FragColor = vec4(max(light, 0.0), 0.0);
  }
`;

// The light of the last star. Its grains are the portrait's own, drawn by Face.
const StarGlow = ({ paused }: { paused: boolean }) => {
  const mesh = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const uniforms = useMemo(() => ({ uPower: { value: 0 }, uTime: { value: 0 } }), []);

  useFrame((_, delta) => {
    const u = material.current?.uniforms;
    if (!u || !mesh.current) return;
    const star = finalStar(height);
    const power = star ? MathUtils.smoothstep(star.collapse, 0.45, 1) : 0;
    mesh.current.visible = power > 0;
    if (!star || !mesh.current.visible) return;
    const plane = screenPlane(width, height);
    mesh.current.position.set(plane.x(star.x), plane.y(star.y), 0);
    mesh.current.scale.setScalar(2 * REACH * star.radius * plane.unit);
    u.uPower.value = power;
    if (!paused) u.uTime.value += Math.min(delta, 0.05);
  });

  return (
    <mesh ref={mesh} visible={false}>
      <planeGeometry />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        blending={CustomBlending}
        blendSrc={OneFactor}
        blendDst={OneFactor}
        depthTest={false}
        depthWrite={false}
        transparent
      />
    </mesh>
  );
};

export default StarGlow;
