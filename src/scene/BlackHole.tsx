import { RefObject, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Camera,
  CustomBlending,
  MathUtils,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
} from "three";
import { introStarted, openPage } from "../lib/intro";
import { blackHoleFragment, compositeFragment, fullscreenVertex } from "./blackHoleShader";
import { FOCAL, IntroClock, poseAt } from "./introPose";

const LOWEST_QUALITY = 0.3;

interface BlackHoleProps {
  small: boolean;
  clock: RefObject<IntroClock>;
  onGone: () => void;
}

// Drawn at reduced resolution into its own target, then stretched behind the
// particles.
const BlackHole = ({ small, clock, onGone }: BlackHoleProps) => {
  const gl = useThree((state) => state.gl);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const pace = useRef({ frames: 0, slow: 0 });
  const quality = useRef(small ? 0.8 : 0.75);

  const pass = useMemo(() => {
    const target = new WebGLRenderTarget(1, 1, { depthBuffer: false });
    const geometry = new PlaneGeometry(2, 2);
    const material = new ShaderMaterial({
      defines: { STEPS: small ? 90 : 130 },
      uniforms: {
        uResolution: { value: new Vector2(1, 1) },
        uTime: { value: 0 },
        uDistance: { value: 20 },
        uFocal: { value: FOCAL },
        uElapsed: { value: 0 },
        uRoll: { value: 0 },
        uExposure: { value: 0 },
      },
      vertexShader: fullscreenVertex,
      fragmentShader: blackHoleFragment,
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    const scene = new Scene();
    scene.add(mesh);
    const uniforms = { uImage: { value: target.texture }, uOpacity: { value: 1 } };
    return { target, geometry, material, scene, camera: new Camera(), uniforms };
  }, [small]);

  useEffect(() => {
    let current = true;
    // Compile off the main thread where the browser can, so the page stays responsive.
    gl.setRenderTarget(pass.target);
    const compiled = gl.compileAsync(pass.scene, pass.camera);
    gl.setRenderTarget(null);
    compiled.then(() => {
      if (!current) return;
      clock.current.running = true;
      clock.current.holeShown = true;
      introStarted();
    });
    return () => {
      current = false;
      pass.target.dispose();
      pass.geometry.dispose();
      pass.material.dispose();
    };
  }, [clock, gl, pass]);

  useFrame((_, delta) => {
    const { elapsed, running, skippedAt } = clock.current;
    let opacity = 1 - MathUtils.smoothstep(elapsed, 3, 3.8);
    if (skippedAt !== null) {
      opacity *= 1 - MathUtils.smoothstep(elapsed, skippedAt, skippedAt + 0.5);
    }
    pass.uniforms.uOpacity.value = opacity;
    if (opacity <= 0) {
      onGone();
      return;
    }
    if (!running) return;

    // Trade sharpness for smoothness if this device cannot keep up, and skip the
    // opening if even the lowest quality is too much for it.
    const p = pace.current;
    p.frames += 1;
    if (p.frames > 3 && delta > 0.034) p.slow += 1;
    if (p.slow >= 4 && skippedAt === null) {
      if (quality.current <= LOWEST_QUALITY) openPage();
      quality.current = Math.max(LOWEST_QUALITY, quality.current * 0.6);
      p.slow = 0;
    }

    const w = Math.max(1, Math.round(width * quality.current));
    const h = Math.max(1, Math.round(height * quality.current));
    if (pass.target.width !== w || pass.target.height !== h) pass.target.setSize(w, h);

    const pose = poseAt(clock.current, width, height);
    const u = pass.material.uniforms;
    u.uResolution.value.set(w, h);
    u.uTime.value = pose.time;
    u.uDistance.value = pose.distance;
    u.uRoll.value = pose.roll;
    u.uExposure.value = MathUtils.smoothstep(elapsed, 0, 0.7);
    u.uElapsed.value = elapsed;

    gl.setRenderTarget(pass.target);
    gl.render(pass.scene, pass.camera);
    gl.setRenderTarget(null);
  });

  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        uniforms={pass.uniforms}
        vertexShader={fullscreenVertex}
        fragmentShader={compositeFragment}
        transparent
        blending={CustomBlending}
        blendSrc={OneFactor}
        blendDst={OneMinusSrcAlphaFactor}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
};

export default BlackHole;
