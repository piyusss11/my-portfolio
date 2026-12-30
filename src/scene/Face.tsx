import { RefObject, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Group, MathUtils, Plane, Raycaster, ShaderMaterial, Vector2, Vector3, Vector4 } from "three";
import { discColour } from "./blackHoleShader";
import type { FaceData } from "./faceData";
import {
  CAMERA_Z,
  FINISHED_AT,
  FOCAL,
  HALF_VIEW,
  IntroClock,
  RELEASE_AT,
  SWEEP_SECONDS,
  discTime,
  portraitLayout,
  poseAt,
} from "./introPose";
import { finalStar, screenPlane } from "./placement";

// How far the cloud still has to turn when it leaves the disc, in radians.
const SWIRL = 2.4;

const vertexShader = /* glsl */ `
  attribute vec3 aScatter;
  attribute float aTone;
  attribute float aSize;
  attribute float aSeed;
  attribute vec4 aOrbit; // disc radius, starting angle, release time, travel time
  uniform float uForm;
  uniform float uTime;
  uniform float uDotScale;
  uniform vec3 uPointer;
  uniform float uPointerForce;
  uniform float uElapsed;
  uniform float uSkippedAt;
  uniform float uDiscTime;
  uniform float uDistance;
  uniform float uRoll;
  uniform vec2 uShift;
  uniform vec2 uCentre;
  uniform float uShortSide;
  uniform vec4 uStar; // where the last star forms, and its radius
  uniform float uCollapse;
  varying vec3 vColour;
  varying float vAlpha;
  ${discColour}

  vec2 turn(vec2 p, float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
  }

  // Where a grain of the disc appears on screen, as a world position. Its light
  // is bent around the hole (Beloborodov's approximation, with a correction fitted
  // to the marched version), so grains follow the arch over the top.
  vec3 onDisc(float r, float phi) {
    const float TILT = 0.13;
    vec2 flat2 = vec2(cos(phi), sin(phi)) * r;
    float facing = flat2.y * cos(TILT) / r;
    float psi = acos(clamp(facing, -1.0, 1.0));
    vec2 heading = normalize(vec2(flat2.x, -flat2.y * sin(TILT)) + 1e-5);
    float b = 0.0;
    for (int i = 0; i < 2; i++) {
      float q = psi + asin(min(b / uDistance, 0.99));
      float bend = 1.0 - (1.0 - cos(q)) * (1.0 - 1.0 / r);
      b = r * sqrt(max(1.0 - bend * bend, 0.0) / (1.0 - 1.0 / r));
    }
    b *= 1.0 - 0.58 * r / uDistance * pow(max(-facing, 0.0), 5.0);
    float k = b / uDistance;
    vec2 uv = heading * ${FOCAL.toFixed(3)} * k / sqrt(max(1.0 - k * k, 0.01));
    uv = turn(uv, uRoll) + uShift;
    float z = clamp(facing * r * 0.25, -2.0, 2.0);
    return vec3(uv * ${(2 * HALF_VIEW).toFixed(5)} * (${CAMERA_Z.toFixed(1)} - z) * uShortSide, z);
  }

  void main() {
    // Scrolling away: each dot leaves at its own moment, so the figure dissolves.
    float delay = aSeed * 0.45;
    float form = smoothstep(delay, delay + 0.55, uForm);
    vec3 away = aScatter;
    away.xy = turn(away.xy, (1.0 - form) * 1.4);
    vec3 p = mix(away, position, form);

    // Every particle wanders on its own path, so the figure never sits still. The
    // small ones that draw the face stay closer to home to keep it recognisable.
    float calm = aSize * aSize * aSize;
    vec3 phase = vec3(aSeed * 40.0, aSeed * 71.0, aSeed * 113.0);
    vec3 pace = 0.35 + 0.5 * fract(phase.yzx);
    p += sin(uTime * pace + phase) * vec3(0.006, 0.006, 0.03) * calm * form;

    vec2 fromPointer = p.xy - uPointer.xy;
    float reach = length(fromPointer);
    float push = smoothstep(0.34, 0.0, reach) * uPointerForce * form;
    p.xy += fromPointer / max(reach, 0.001) * push * 0.03;
    p.z += push * (0.05 + 0.2 * aSeed);

    // Opening: the grain keeps orbiting while it blends towards its place in the
    // figure, so it leaves with the disc's own speed and lands at rest. The figure
    // unwinds the same way the disc turns.
    vec3 world = (modelMatrix * vec4(p, 1.0)).xyz;
    float release = min(aOrbit.z, uSkippedAt + 0.5 * (aOrbit.z - ${RELEASE_AT.toFixed(1)}));
    // After a skip the text is already showing, so everything hurries a little.
    float hurry = uSkippedAt < uElapsed ? 0.75 : 1.0;
    float travel = clamp((uElapsed - release) / (aOrbit.w * hurry), 0.0, 1.0);
    float landed = travel * travel * (3.0 - 2.0 * travel);
    if (landed < 1.0) {
      world.xy = turn(world.xy - uCentre, -${SWIRL.toFixed(1)} * (1.0 - landed)) + uCentre;
      float phi = aOrbit.y - 5.0 / pow(aOrbit.x, 1.5) * uDiscTime;
      world = mix(onDisc(aOrbit.x, phi), world, landed);
    }

    // The end of the page: the loose dust spirals in and becomes the last star. Most
    // of it packs into a ball, the rest hangs around it as a thinning corona.
    float lag = 0.45 * fract(aSeed * 47.0);
    float pull = smoothstep(lag, lag + 0.55, uCollapse);
    if (pull > 0.0) {
      // The scattered position doubles as three independent random numbers.
      vec3 dice = vec3(aScatter.x / 9.0 + 0.5, aScatter.y / 6.0 + 0.5, (1.0 - aScatter.z) / 6.0);
      float up = 1.0 - 2.0 * dice.y;
      float round = 6.2832 * dice.x + uTime * 0.12;
      vec3 out3 = vec3(sqrt(max(1.0 - up * up, 0.0)) * vec2(cos(round), sin(round)), up).xzy;
      float far = aSeed < 0.5 ? 0.92 + 0.12 * dice.z : 1.05 + 2.8 * pow(dice.z, 2.4);
      far *= 1.0 + 0.05 * sin(uTime * 1.1 + aSeed * 50.0);
      vec3 fall = world - uStar.xyz;
      fall.xy = turn(fall.xy, -2.6 * pull);
      world = uStar.xyz + fall * (1.0 - pull) + out3 * far * uStar.w * pull;
    }

    vec4 mv = viewMatrix * vec4(world, 1.0);
    gl_Position = projectionMatrix * mv;

    float size = mix(0.5, 0.45 + 0.55 * aTone, form) * aSize * (1.0 + (fract(aSeed * 17.0) - 0.5) * 0.5 * calm);
    size *= mix(1.5, 1.0, smoothstep(0.1, 0.7, travel));
    gl_PointSize = max(uDotScale * size / -mv.z, 1.0);

    vec3 grey = vec3(0.97, 0.98, 1.0) * mix(0.28, 0.92, mix(0.5, aTone, form));
    vec3 glow = 1.0 - exp(-1.25 * discColour(aOrbit.x));
    vColour = mix(glow, grey, smoothstep(0.1, 0.8, travel));

    float early = 0.5 * aSeed;
    float shown = max(
      smoothstep(1.7 + early, 2.1 + early, uElapsed),
      smoothstep(uSkippedAt, uSkippedAt + 0.3, uElapsed)
    );
    vAlpha = mix(mix(0.45, 1.0, form), 0.9, pull) * shown;
    vColour = mix(vColour, vec3(1.0, 0.95, 0.86), pull);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColour;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.36, d);
    if (disc * vAlpha < 0.01) discard;
    gl_FragColor = vec4(vColour, disc * vAlpha * uOpacity);
  }
`;

// Gives every dot a place on the disc. Dots are matched by angle and roughly by
// radius to where they will stand, so their paths wind in without crossing.
const discOrbits = ({ count, positions }: FaceData, seeds: Float32Array) => {
  const rank = (measure: (x: number, y: number) => number) => {
    const values = Array.from({ length: count }, (_, i) =>
      measure(positions[i * 3], positions[i * 3 + 1]),
    );
    const ranks = new Float32Array(count);
    values
      .map((_, i) => i)
      .sort((a, b) => values[a] - values[b])
      .forEach((i, order) => (ranks[i] = order / count));
    return ranks;
  };
  const byAngle = rank((x, y) => Math.atan2(y, x));
  const byRadius = rank(Math.hypot);

  const orbits = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const outward = (0.45 * byRadius[i] + 0.55 * Math.random()) ** 1.5;
    const radius = 2.9 + 5.4 * outward;
    const angle = byAngle[i] * Math.PI * 2 - Math.PI + (Math.random() - 0.5) * 0.5 - SWIRL;
    // Grains let go from the left edge first and stream across to the right.
    const across = (radius * Math.cos(angle)) / 9 / 2 + 0.5;
    const release = RELEASE_AT + SWEEP_SECONDS * across + 0.15 * seeds[i];
    const phase = -angle + (5 / radius ** 1.5) * discTime(release);
    orbits.set([radius, phase, release, 2.5 + 0.5 * seeds[i]], i * 4);
  }
  return orbits;
};

interface FaceProps {
  data: FaceData;
  dotSize: number;
  paused: boolean;
  clock: RefObject<IntroClock>;
}

const Face = ({ data, dotSize, paused, clock }: FaceProps) => {
  const group = useRef<Group>(null);
  const material = useRef<ShaderMaterial>(null);
  const pointer = useRef({ x: 0, y: 0, active: false });
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const { scale, upright, x, y } = portraitLayout(width, height);

  const [scatter, seeds, orbits] = useMemo(() => {
    const scatter = new Float32Array(data.count * 3);
    const seeds = new Float32Array(data.count);
    for (let i = 0; i < data.count; i++) {
      scatter[i * 3] = (Math.random() - 0.5) * 9;
      scatter[i * 3 + 1] = (Math.random() - 0.5) * 6;
      scatter[i * 3 + 2] = -Math.random() * 6 + 1;
      seeds[i] = Math.random();
    }
    return [scatter, seeds, discOrbits(data, seeds)];
  }, [data]);

  const uniforms = useMemo(
    () => ({
      uForm: { value: 1 },
      uElapsed: { value: 0 },
      uSkippedAt: { value: FINISHED_AT },
      uDiscTime: { value: 0 },
      uDistance: { value: 20 },
      uRoll: { value: 0 },
      uShift: { value: new Vector2() },
      uCentre: { value: new Vector2() },
      uShortSide: { value: 1 },
      uTime: { value: 0 },
      uDotScale: { value: 1 },
      uPointer: { value: new Vector3(9, 9, 0) },
      uPointerForce: { value: 0 },
      uOpacity: { value: 1 },
      uStar: { value: new Vector4() },
      uCollapse: { value: 0 },
    }),
    [],
  );

  const tools = useMemo(
    () => ({
      ray: new Raycaster(),
      plane: new Plane(new Vector3(0, 0, 1), 0),
      ndc: new Vector2(),
      hit: new Vector3(),
    }),
    [],
  );

  // The canvas sits behind the page, so follow the pointer on window instead.
  useEffect(() => {
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: 1 - (event.clientY / window.innerHeight) * 2,
        active: true,
      };
    };
    const leave = () => {
      pointer.current.active = false;
    };
    window.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  useFrame(({ camera, gl }, rawDelta) => {
    const u = material.current?.uniforms;
    if (!u || !group.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const left = MathUtils.clamp(window.scrollY / window.innerHeight, 0, 1);

    const pixelsPerUnit = (height * gl.getPixelRatio()) / (2 * HALF_VIEW);
    u.uDotScale.value = dotSize * scale * pixelsPerUnit;

    const { elapsed, skippedAt } = clock.current;
    const pose = poseAt(clock.current, width, height);
    u.uElapsed.value = elapsed;
    u.uSkippedAt.value = skippedAt ?? FINISHED_AT;
    u.uDiscTime.value = pose.time;
    u.uDistance.value = pose.distance;
    u.uRoll.value = pose.roll;
    u.uShift.value.set(pose.shiftX, pose.shiftY);
    u.uCentre.value.set(x, y);
    u.uShortSide.value = Math.min(width, height) / height;

    const star = finalStar(height);
    const collapse = star?.collapse ?? 0;
    u.uCollapse.value = collapse;
    if (star) {
      const plane = screenPlane(width, height);
      u.uStar.value.set(plane.x(star.x), plane.y(star.y), 0, star.radius * plane.unit);
    }

    if (paused) {
      u.uForm.value = 1;
      u.uPointerForce.value = 0;
      u.uOpacity.value = 1 - MathUtils.smoothstep(left, 0.15, 0.7);
      if (star) {
        // Show the finished star, fading in, rather than the dust falling.
        u.uCollapse.value = 1;
        u.uOpacity.value = MathUtils.smoothstep(collapse, 0.3, 1);
      }
      group.current.rotation.set(0, upright ? 0 : -0.12, 0);
      return;
    }

    u.uTime.value += delta;
    u.uForm.value = 1 - MathUtils.smoothstep(left, 0.08, 0.85);
    u.uOpacity.value = 1 - 0.55 * MathUtils.smoothstep(left, 0.5, 1) * (1 - collapse);

    const { x: px, y: py, active } = pointer.current;
    const sway = Math.sin(u.uTime.value * 0.35) * 0.05;
    const turnY = (active ? px * 0.32 : 0) - (upright ? 0 : 0.12) + sway;
    const turnX = active ? -py * 0.16 : 0;
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, turnY, 3, delta);
    group.current.rotation.x = MathUtils.damp(group.current.rotation.x, turnX, 3, delta);

    tools.ray.setFromCamera(tools.ndc.set(px, py), camera);
    if (active && tools.ray.ray.intersectPlane(tools.plane, tools.hit)) {
      group.current.worldToLocal(tools.hit);
      u.uPointer.value.lerp(tools.hit, 1 - Math.exp(-10 * delta));
    }
    u.uPointerForce.value = MathUtils.damp(u.uPointerForce.value, active ? 1 : 0, 4, delta);
  });

  return (
    <group ref={group} position={[x, y, 0]} scale={scale}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
          <bufferAttribute attach="attributes-aScatter" args={[scatter, 3]} />
          <bufferAttribute attach="attributes-aTone" args={[data.tones, 1]} />
          <bufferAttribute attach="attributes-aSize" args={[data.sizes, 1]} />
          <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
          <bufferAttribute attach="attributes-aOrbit" args={[orbits, 4]} />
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

export default Face;
