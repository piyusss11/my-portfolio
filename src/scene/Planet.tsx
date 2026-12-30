import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Color, Group, MathUtils, Mesh, ShaderMaterial, Vector3, Vector4 } from "three";
import type { PlanetKind } from "../utils/projectsInfo";
import { Place, screenPlane } from "./placement";
import { buildPlanet } from "./planetData";

export const PLANET_DEPTH = -2;

// How far each planet's axis tips towards the viewer and sideways.
const LEANS: Record<PlanetKind, [number, number]> = {
  pair: [0.2, -0.25],
  ringed: [0.36, -0.42],
  moons: [0.3, 0.3],
  storm: [0.25, -0.35],
  banded: [0.2, 0.4],
  craters: [0.1, 0.1],
};

const vertexShader = /* glsl */ `
  attribute float aBody;
  attribute float aTone;
  attribute float aTint;
  attribute float aSeed;
  uniform float uForm;
  uniform float uDrift;
  uniform float uLight;
  uniform float uAmbient;
  uniform float uTime;
  uniform float uSpin;
  uniform float uDotSize;
  uniform float uSize;
  uniform vec4 uCompanion;
  uniform vec3 uAccent;
  uniform vec3 uText; // direction away from the copy, and where it ends
  varying vec3 vColour;
  varying float vAlpha;

  const vec3 LIGHT = vec3(-0.52, 0.62, 0.59);

  vec3 spinY(vec3 p, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
  }

  void main() {
    vec3 p;
    vec3 normal = vec3(0.0);
    if (aBody < 0.5) {
      p = normal = spinY(position, uSpin);
    } else if (aBody < 1.5) {
      normal = spinY(position, -uSpin * 1.3);
      p = uCompanion.xyz + normal * uCompanion.w;
    } else if (aBody < 2.5) {
      p = spinY(position, uSpin * 1.6 / pow(length(position.xz), 1.5));
    } else {
      // A stream of matter between the two bodies, thinnest halfway.
      float t = fract(position.x + uTime * 0.035);
      float width = mix(0.035, 0.16, pow(abs(t * 2.0 - 1.0), 2.0));
      vec3 bow = vec3(-0.12, 0.2, 0.25) * sin(t * 3.14159);
      p = uCompanion.xyz * mix(0.9, 1.0, t) * t + normalize(uCompanion.xyz) * 0.8 * (1.0 - t) + bow;
      p += vec3(position.y, position.z, position.y - position.z) * width;
    }

    mat3 lean = mat3(modelMatrix) / uSize;
    vec3 q = lean * p;
    vec3 n = lean * normal;

    float light;
    if (aBody < 1.5) {
      float facing = dot(n, LIGHT);
      float limb = pow(1.0 - clamp(n.z, 0.0, 1.0), 3.0);
      light = smoothstep(-0.2, 0.85, facing) * (0.85 + 0.6 * limb);
    } else {
      // Rings and streams glow evenly, except where the planet shades them.
      float along = dot(q, LIGHT);
      float aside = length(q - LIGHT * along);
      light = 0.8 * mix(1.0, smoothstep(0.92, 1.08, aside), step(along, 0.0));
    }

    light = max(light, uAmbient);

    // As a project moves off screen its planet comes apart, and the next gathers.
    float delay = aSeed * 0.4;
    float form = smoothstep(delay, delay + 0.6, uForm);
    float loose = (1.0 - form) * uDrift;
    float c = cos(loose * 1.3);
    float s = sin(loose * 1.3);
    q.xy = mat2(c, s, -s, c) * q.xy;
    q *= 1.0 + loose * (0.5 + 2.2 * fract(aSeed * 31.0));
    q.z -= loose * 1.5 * fract(aSeed * 57.0);

    vec4 mv = viewMatrix * vec4(modelMatrix[3].xyz + q * uSize, 1.0);
    gl_Position = projectionMatrix * mv;

    float tone = min(aTone * light * uLight, 1.15);
    gl_PointSize = max(uDotSize * (0.55 + 0.6 * tone) * (0.8 + 0.4 * fract(aSeed * 17.0)), 1.0);
    vColour = mix(vec3(0.9, 0.92, 0.97), uAccent, aTint) * (0.25 + 0.75 * tone);
    vAlpha = smoothstep(0.02, 0.28, tone) * smoothstep(0.0, 0.35, uForm) * mix(0.5, 1.0, form);
    // Stay faint behind the words.
    float clear = dot(gl_Position.xy / gl_Position.w, uText.xy) - uText.z;
    vAlpha *= mix(0.1, 1.0, smoothstep(-0.2, -0.06, clear));
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColour;
  varying float vAlpha;
  void main() {
    float disc = smoothstep(0.5, 0.34, length(gl_PointCoord - 0.5));
    if (disc * vAlpha < 0.01) discard;
    gl_FragColor = vec4(vColour, disc * vAlpha);
  }
`;

interface PlanetProps {
  place: Place;
  kind: PlanetKind;
  colour: string;
  // Share of the full particle count, and how strongly it is lit.
  density: number;
  light?: number;
  // Light on the shaded side.
  ambient?: number;
  looseness?: number;
  small: boolean;
  paused: boolean;
}

const Planet = ({ place, kind, colour, density, light = 1, ambient = 0, looseness = 1.6, small, paused }: PlanetProps) => {
  const group = useRef<Group>(null);
  const core = useRef<Mesh>(null);
  const moon = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const lean = LEANS[kind];

  const data = useMemo(() => buildPlanet(kind, density, looseness), [kind, density, looseness]);
  const uniforms = useMemo(() => {
    // The canvas writes display colours directly, so skip linear conversion.
    const accent = new Color().setStyle(colour, "srgb-linear");
    return {
      uForm: { value: 0 },
      uDrift: { value: 1 },
      uTime: { value: 0 },
      uSpin: { value: 0 },
      uDotSize: { value: 1 },
      uSize: { value: 1 },
      uLight: { value: 1 },
      uAmbient: { value: 0 },
      uCompanion: { value: new Vector4() },
      uAccent: { value: accent },
      uText: { value: new Vector3() },
    };
  }, [colour]);

  useFrame(({ gl }, delta) => {
    const u = material.current?.uniforms;
    if (!group.current || !core.current || !moon.current || !u) return;
    const spot = place(width, height);
    group.current.visible = spot !== null && spot.form > 0.001;
    if (!spot || !group.current.visible) return;

    if (!paused) u.uTime.value += Math.min(delta, 0.05);
    const time = u.uTime.value;
    const plane = screenPlane(width, height, PLANET_DEPTH);
    const size = spot.radius * plane.unit;
    group.current.position.set(plane.x(spot.x), plane.y(spot.y), PLANET_DEPTH);
    group.current.scale.setScalar(size);
    group.current.rotation.set(lean[0], 0, lean[1]);

    u.uForm.value = spot.form;
    // With motion paused the planet fades in place instead of coming apart.
    u.uDrift.value = paused ? 0 : 1;
    u.uSize.value = size;
    u.uLight.value = light;
    u.uAmbient.value = ambient;
    u.uSpin.value = time * 0.09;
    u.uDotSize.value = (small ? 2.3 : 2.7) * gl.getPixelRatio();
    u.uText.value.set(...spot.text);

    if (kind === "pair") {
      const a = 0.85 + Math.sin(time * 0.25) * 0.14;
      u.uCompanion.value.set(Math.cos(a) * 1.42, Math.sin(a) * 1.2, 0.35, 0.36);
    } else {
      const a = 2.3 + time * 0.16;
      u.uCompanion.value.set(Math.cos(a) * 1.36, 0, Math.sin(a) * 1.36, 0.1);
    }

    // Solid cores hide the stars and the far side once the planet has gathered.
    const solid = MathUtils.smoothstep(spot.form, 0.7, 1);
    core.current.scale.setScalar(Math.max(0.001, 0.97 * solid));
    const { x, y, z, w } = u.uCompanion.value;
    moon.current.visible = kind === "pair" || kind === "moons";
    moon.current.position.set(x, y, z);
    moon.current.scale.setScalar(Math.max(0.001, 0.95 * w * solid));
  });

  return (
    <group ref={group} visible={false}>
      <mesh ref={core}>
        <sphereGeometry args={[1, 48, 32]} />
        <meshBasicMaterial color="#050506" />
      </mesh>
      <mesh ref={moon}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial color="#050506" />
      </mesh>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
          <bufferAttribute attach="attributes-aBody" args={[data.bodies, 1]} />
          <bufferAttribute attach="attributes-aTone" args={[data.tones, 1]} />
          <bufferAttribute attach="attributes-aTint" args={[data.tints, 1]} />
          <bufferAttribute attach="attributes-aSeed" args={[data.seeds, 1]} />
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
    </group>
  );
};

export default Planet;
