export interface FaceData {
  count: number;
  positions: Float32Array;
  tones: Float32Array;
  sizes: Float32Array;
}

// Layout written by scripts/build-face.mjs: N * int16 xyz, N * uint8 tone, N * uint8 size.
export const loadFace = async (density: "lg" | "sm"): Promise<FaceData> => {
  const response = await fetch(`/face/${density}.bin`);
  if (!response.ok) throw new Error(`Face data failed: ${response.status}`);
  const buffer = await response.arrayBuffer();
  const count = buffer.byteLength / 8;
  if (!Number.isInteger(count)) throw new Error("Face data is malformed");
  const bytes = (offset: number) =>
    Float32Array.from(new Uint8Array(buffer, offset, count), (v) => v / 255);
  return {
    count,
    positions: Float32Array.from(
      new Int16Array(buffer, 0, count * 3),
      (v) => v / 32767,
    ),
    tones: bytes(count * 6),
    sizes: bytes(count * 7),
  };
};
