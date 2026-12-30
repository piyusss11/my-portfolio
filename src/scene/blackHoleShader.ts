import { RELEASE_AT, SWEEP_SECONDS } from "./introPose";

// Shared with the particles, so a grain has the colour of the disc it left.
export const discColour = /* glsl */ `
  const float DISC_INNER = 2.7;
  const float DISC_OUTER = 9.0;
  const vec3 WHITE = vec3(0.96, 0.97, 1.0);
  const vec3 EMBER = vec3(0.94, 0.5, 0.14);

  vec3 discColour(float r) {
    float heat = pow(DISC_INNER / r, 1.4);
    return mix(EMBER * 0.75, WHITE, smoothstep(0.2, 0.6, heat)) * (0.2 + 1.35 * heat);
  }
`;

// Light paths around a non-rotating black hole, one ray per pixel. Lengths are
// in units of the event horizon's radius.
export const blackHoleFragment = /* glsl */ `
  precision highp float;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uDistance;
  uniform float uFocal;
  uniform float uRoll;
  uniform float uExposure;
  uniform float uElapsed;
  varying vec2 vUv;
  ${discColour}

  float hash(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
          mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
          mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }

  // Colour and opacity of the disc where a ray crosses it.
  vec4 disc(vec3 hit) {
    float r = length(hit.xz);
    if (r < DISC_INNER || r > DISC_OUTER) return vec4(0.0);
    float angle = atan(hit.z, hit.x) + uTime * 5.0 / pow(r, 1.5);
    vec2 around = vec2(cos(angle), sin(angle));
    // Low detail around the ring and high detail across it reads as streaks.
    float streaks = noise(vec3(around * 2.2, r * 3.2)) * 0.55
                  + noise(vec3(around * 5.0, r * 9.0 + 20.0)) * 0.3
                  + noise(vec3(around * 9.0, r * 22.0 + 50.0)) * 0.15;
    float body = smoothstep(DISC_INNER, DISC_INNER + 0.5, r)
               * (1.0 - smoothstep(DISC_INNER + 1.2, DISC_OUTER, r));
    float density = body * smoothstep(0.3, 0.85, streaks + 0.2 * body);

    // Real discs look brighter on the side turning towards us. Left out on
    // purpose: on the page it reads as a shadow over one half.
    // It dissolves from left to right, just as its grains let go.
    float leaves = ${RELEASE_AT.toFixed(1)} + ${SWEEP_SECONDS.toFixed(1)} * (hit.x / DISC_OUTER * 0.5 + 0.5);
    density *= 1.0 - smoothstep(leaves - 0.1, leaves + 0.6, uElapsed);
    return vec4(discColour(r), 1.0) * density;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * uResolution / min(uResolution.x, uResolution.y);
    float c = cos(uRoll);
    float s = sin(uRoll);
    uv = mat2(c, -s, s, c) * uv;

    float tilt = 0.13;
    vec3 pos = uDistance * vec3(0.0, sin(tilt), cos(tilt));
    vec3 forward = normalize(-pos);
    vec3 right = vec3(1.0, 0.0, 0.0);
    vec3 up = cross(right, forward);
    vec3 dir = normalize(forward * uFocal + right * uv.x + up * uv.y);

    vec3 spin = cross(pos, dir);
    float h2 = dot(spin, spin);
    vec3 light = vec3(0.0);
    float through = 1.0;
    bool captured = false;
    float nearest = 1e3;
    int crossings = 0;

    for (int i = 0; i < STEPS; i++) {
      float r = length(pos);
      nearest = min(nearest, r);
      if (r < 1.0) { captured = true; break; }
      if (r > uDistance + 6.0 && dot(pos, dir) > 0.0) break;
      float dt = clamp(r * 0.13, 0.05, 1.6);
      dir += -1.5 * h2 * pos / pow(r, 5.0) * dt;
      vec3 next = pos + dir * dt;
      // Later images of the disc are thinner than a pixel and only add noise.
      if (pos.y * next.y < 0.0 && crossings < 2) {
        crossings++;
        vec3 hit = mix(pos, next, pos.y / (pos.y - next.y));
        vec4 layer = disc(hit);
        light += through * layer.rgb;
        through *= 1.0 - 0.85 * layer.a;
      }
      pos = next;
    }

    if (!captured && length(pos) > 2.0) {
      // Light that skims the photon sphere piles up into a thin bright ring.
      light += through * WHITE * 0.55 * exp(-9.0 * max(nearest - 1.5, 0.0));
    }
    // Clear wherever nothing blocks the view, so the page's own stars show through
    // and stay put when the hole goes.
    float cover = captured ? 1.0 : 1.0 - through;
    gl_FragColor = vec4(1.0 - exp(-light * 1.25 * uExposure), cover * uExposure);
  }
`;

export const fullscreenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const compositeFragment = /* glsl */ `
  uniform sampler2D uImage;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    // A little grain hides banding in the darkest greys.
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    vec4 image = texture2D(uImage, vUv);
    image.rgb += grain / 160.0 * image.a;
    gl_FragColor = image * uOpacity;
  }
`;
