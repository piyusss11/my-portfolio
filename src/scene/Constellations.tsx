import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils, Points, ShaderMaterial, Vector4 } from "three";
import { anchors } from "../lib/anchors";
import { skillGroups } from "../utils/skillsInfo";
import { screenPlane } from "./placement";

const vertexShader = /* glsl */ `
  attribute vec4 aLine;   // start and end, as shares of the group's box
  attribute float aAlong;
  attribute float aGroup;
  attribute float aStar;  // brightness of a star, 0 for the dust between them
  attribute float aSeed;
  uniform vec4 uBox[${skillGroups.length}];
  uniform float uForm[${skillGroups.length}];
  uniform float uTime;
  uniform float uDrift;
  uniform float uUnit;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying float vStar;

  void main() {
    int group = int(aGroup + 0.5);
    vec4 box = uBox[group];
    float delay = aSeed * 0.45;
    float form = smoothstep(delay, delay + 0.55, uForm[group]);

    // The dust creeps along each line and stops short of the stars.
    float along = aStar > 0.0 ? 0.0 : mix(0.09, 0.91, fract(aAlong + uTime * 0.012));
    vec2 at = mix(aLine.xy, aLine.zw, along);
    vec3 p = vec3(box.x + at.x * box.z, box.y - at.y * box.w, 0.0);
    p += position * uUnit;

    float loose = (1.0 - form) * uDrift;
    float angle = aSeed * 251.0;
    p.xy += vec2(cos(angle), sin(angle)) * loose * (0.4 + 2.2 * fract(aSeed * 37.0));
    p.z -= loose * 2.5 * fract(aSeed * 71.0);

    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
    float twinkle = 0.85 + 0.15 * sin(uTime * (0.6 + aSeed) + aSeed * 60.0);
    float ends = smoothstep(0.09, 0.16, along) * smoothstep(0.91, 0.84, along);
    vStar = aStar;
    vAlpha = aStar > 0.0 ? form * twinkle : ends * mix(0.35, 0.8, fract(aSeed * 19.0)) * mix(0.3, 1.0, form);
    vAlpha *= smoothstep(0.0, 0.25, uForm[group]);
    gl_PointSize = (aStar > 0.0 ? 16.0 + 26.0 * aStar : 1.2 + 1.1 * fract(aSeed * 13.0)) * uPixelRatio;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uPixelRatio;
  varying float vAlpha;
  varying float vStar;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float shape;
    if (vStar > 0.0) {
      float pixels = d * (16.0 + 26.0 * vStar);
      float radius = 1.5 + 1.9 * vStar;
      float glow = exp(-pixels / (2.0 + 3.0 * vStar)) * 0.75 * smoothstep(0.5, 0.25, d);
      shape = max(smoothstep(radius + 0.7, radius - 0.7, pixels), glow);
    } else {
      shape = smoothstep(0.5, 0.25, d);
    }
    if (shape * vAlpha < 0.004) discard;
    gl_FragColor = vec4(vec3(0.95, 0.96, 1.0), shape * vAlpha);
  }
`;

// One particle for each star, and a line of dust for each connection.
const buildDust = (small: boolean) => {
  const rows: number[][] = [];
  const spread = () => (Math.random() + Math.random() - 1) * 2.2;
  skillGroups.forEach(({ skills, lines }, group) => {
    for (const { x, y, bright } of skills) {
      rows.push([0, 0, 0, x / 100, y / 100, x / 100, y / 100, 0, group, bright, Math.random()]);
    }
    for (const [a, b] of lines) {
      const [from, to] = [skills[a], skills[b]];
      const count = Math.round(Math.hypot(from.x - to.x, from.y - to.y) * (small ? 1.1 : 1.5));
      for (let i = 0; i < count; i++) {
        const along = (i + Math.random() * 0.8) / count;
        rows.push([
          spread(), spread(), 0,
          from.x / 100, from.y / 100, to.x / 100, to.y / 100,
          along, group, 0, Math.random(),
        ]);
      }
    }
  });
  const pick = (start: number, size: number) =>
    new Float32Array(rows.flatMap((row) => row.slice(start, start + size)));
  return {
    offsets: pick(0, 3),
    lines: pick(3, 4),
    along: pick(7, 1),
    groups: pick(8, 1),
    stars: pick(9, 1),
    seeds: pick(10, 1),
  };
};

const Constellations = ({ paused, small }: { paused: boolean; small: boolean }) => {
  const points = useRef<Points>(null);
  const material = useRef<ShaderMaterial>(null);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const dust = useMemo(() => buildDust(small), [small]);
  const uniforms = useMemo(
    () => ({
      uBox: { value: skillGroups.map(() => new Vector4()) },
      uForm: { value: skillGroups.map(() => 0) },
      uTime: { value: 0 },
      uDrift: { value: 1 },
      uUnit: { value: 1 },
      uPixelRatio: { value: 1 },
    }),
    [],
  );

  useFrame(({ gl }, delta) => {
    const u = material.current?.uniforms;
    if (!u || !points.current) return;
    const plane = screenPlane(width, height);
    let shown = false;
    skillGroups.forEach((_, group) => {
      const box = anchors.skills[group]?.getBoundingClientRect();
      const form = box
        ? MathUtils.smoothstep(1 - box.top / height, 0.02, 0.42) *
          MathUtils.smoothstep(box.bottom / height, 0.02, 0.3)
        : 0;
      u.uForm.value[group] = form;
      if (!box || form === 0) return;
      shown = true;
      u.uBox.value[group].set(
        plane.x(box.left),
        plane.y(box.top),
        box.width * plane.unit,
        box.height * plane.unit,
      );
    });
    points.current.visible = shown;
    if (!shown) return;
    if (!paused) u.uTime.value += Math.min(delta, 0.05);
    u.uDrift.value = paused ? 0 : 1;
    u.uUnit.value = plane.unit;
    u.uPixelRatio.value = gl.getPixelRatio();
  });

  return (
    <points frustumCulled={false} ref={points} visible={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[dust.offsets, 3]} />
        <bufferAttribute attach="attributes-aLine" args={[dust.lines, 4]} />
        <bufferAttribute attach="attributes-aAlong" args={[dust.along, 1]} />
        <bufferAttribute attach="attributes-aGroup" args={[dust.groups, 1]} />
        <bufferAttribute attach="attributes-aStar" args={[dust.stars, 1]} />
        <bufferAttribute attach="attributes-aSeed" args={[dust.seeds, 1]} />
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

export default Constellations;
