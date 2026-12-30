import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Points, ShaderMaterial, Vector3 } from "three";
import { anchors } from "../lib/anchors";
import { PLANET_DEPTH } from "./Planet";
import { screenPlane } from "./placement";

const COUNT = 620;

const vertexShader = /* glsl */ `
  attribute float aAlong;
  attribute float aSeed;
  uniform vec3 uStops[3]; // planet centres and radii, newest role first
  uniform float uTime;
  uniform float uNarrow;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    vec3 a = uStops[0];
    vec3 b = uStops[1];
    vec3 c = uStops[2];
    float span = a.y - c.y;
    float along = fract(aAlong + uTime * 0.004);
    float y = mix(a.y + span * 0.4, c.y - span * 0.4, along);
    // The curve through all three planets.
    float x = a.x * (y - b.y) * (y - c.y) / ((a.y - b.y) * (a.y - c.y))
            + b.x * (y - a.y) * (y - c.y) / ((b.y - a.y) * (b.y - c.y))
            + c.x * (y - a.y) * (y - b.y) / ((c.y - a.y) * (c.y - b.y));
    vec2 p = vec2(x, y);
    p.x += (fract(aSeed * 29.0) - 0.5) * 0.025;
    vec4 clip = projectionMatrix * viewMatrix * vec4(p, ${PLANET_DEPTH.toFixed(1)}, 1.0);
    gl_Position = clip;

    float ends = smoothstep(0.0, 0.22, along) * smoothstep(1.0, 0.78, along);
    float level = abs(clip.y / clip.w);
    vAlpha = mix(0.45, 0.95, fract(aSeed * 17.0)) * ends * smoothstep(1.05, 0.7, level);
    // On phones the job text runs under the orbit, so only show it by the planets.
    float near = 9.0;
    for (int i = 0; i < 3; i++) near = min(near, distance(p, uStops[i].xy) / uStops[i].z);
    vAlpha *= mix(1.0, smoothstep(1.7, 1.2, near), uNarrow);
    gl_PointSize = (1.2 + 1.1 * fract(aSeed * 13.0)) * uPixelRatio;
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  void main() {
    float disc = smoothstep(0.5, 0.25, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(vec3(0.9, 0.91, 0.95), disc * vAlpha);
  }
`;

// The path that joins the planets of the experience section.
const Orbit = ({ paused }: { paused: boolean }) => {
  const points = useRef<Points>(null);
  const material = useRef<ShaderMaterial>(null);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);

  const [positions, along, seeds] = useMemo(() => {
    const along = Float32Array.from({ length: COUNT }, (_, i) => (i + Math.random() * 0.7) / COUNT);
    return [new Float32Array(COUNT * 3), along, Float32Array.from(along, () => Math.random())];
  }, []);
  const uniforms = useMemo(
    () => ({
      uStops: { value: [new Vector3(), new Vector3(), new Vector3()] },
      uTime: { value: 0 },
      uNarrow: { value: 0 },
      uPixelRatio: { value: 1 },
    }),
    [],
  );

  useFrame(({ gl }, delta) => {
    const u = material.current?.uniforms;
    if (!u || !points.current) return;
    const boxes = anchors.roles.map((role) => role?.getBoundingClientRect());
    const [first, , last] = boxes;
    points.current.visible = Boolean(
      first && last && first.top < height * 1.5 && last.bottom > -height * 0.5,
    );
    if (!points.current.visible) return;
    const plane = screenPlane(width, height, PLANET_DEPTH);
    boxes.forEach((box, i) => {
      if (!box) return;
      u.uStops.value[i].set(
        plane.x(box.left + box.width / 2),
        plane.y(box.top + box.height / 2),
        (box.width / 2) * plane.unit,
      );
    });
    if (!paused) u.uTime.value += Math.min(delta, 0.05);
    u.uNarrow.value = width < 768 ? 1 : 0;
    u.uPixelRatio.value = gl.getPixelRatio();
  });

  return (
    <points frustumCulled={false} ref={points} visible={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aAlong" args={[along, 1]} />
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

export default Orbit;
