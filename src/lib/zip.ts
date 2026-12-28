/** Small ZIP reader / writer on the browser's own deflate (no library). */

export interface ZipFile {
  path: string;
  data: Uint8Array;
}

const enc = new TextEncoder();
const dec = new TextDecoder();

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Runs bytes through a (de)compression stream; stops when the output passes `max`. */
async function pipe(data: Uint8Array, stream: CompressionStream | DecompressionStream, max = Infinity): Promise<Uint8Array> {
  const reader = new Blob([data as BlobPart]).stream().pipeThrough(stream as ReadableWritablePair<Uint8Array, Uint8Array>).getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      void reader.cancel();
      throw new Error("This ZIP file is too big when opened.");
    }
    chunks.push(value);
  }
  return concat(chunks, size);
}

export function concat(chunks: Uint8Array[], size = chunks.reduce((n, c) => n + c.length, 0)): Uint8Array {
  const out = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

/** 1 Jan 2026 for every file, so the same files always give the same ZIP. */
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;

export async function makeZip(files: ZipFile[]): Promise<Uint8Array> {
  const body: Uint8Array[] = [];
  const index: Uint8Array[] = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.path);
    const packed = await pipe(f.data, new CompressionStream("deflate-raw"));
    const deflated = packed.length < f.data.length;
    const data = deflated ? packed : f.data;
    const head = new DataView(new ArrayBuffer(26));
    head.setUint16(0, 20, true); // version needed
    head.setUint16(2, 0x0800, true); // UTF-8 names
    head.setUint16(4, deflated ? 8 : 0, true);
    head.setUint16(8, DOS_DATE, true);
    head.setUint32(10, crc32(f.data), true);
    head.setUint32(14, data.length, true);
    head.setUint32(18, f.data.length, true);
    head.setUint16(22, name.length, true);
    const common = new Uint8Array(head.buffer);
    body.push(new Uint8Array([0x50, 0x4b, 3, 4]), common, name, data);
    const tail = new DataView(new ArrayBuffer(14)); // comment, disk, attributes, offset
    tail.setUint32(10, offset, true);
    index.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0]), common, new Uint8Array(tail.buffer), name);
    offset += 30 + name.length + data.length;
  }
  const dir = concat(index);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, dir.length, true);
  end.setUint32(16, offset, true);
  return concat([...body, dir, new Uint8Array(end.buffer)]);
}

/** Files of a ZIP. `want` picks by name before anything is unpacked; `max` caps the unpacked total. */
export async function readZip(zip: Uint8Array, max: number, want: (path: string) => boolean = () => true): Promise<ZipFile[]> {
  const bad = () => new Error("This ZIP file could not be read. Please make it again and retry.");
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  let end = zip.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw bad();
  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  const out: ZipFile[] = [];
  let left = max;
  for (let i = 0; i < count; i++) {
    if (at + 46 > zip.length || view.getUint32(at, true) !== 0x02014b50) throw bad();
    const flags = view.getUint16(at + 8, true);
    const method = view.getUint16(at + 10, true);
    const packedSize = view.getUint32(at + 20, true);
    const nameLength = view.getUint16(at + 28, true);
    const local = view.getUint32(at + 42, true);
    const path = dec.decode(zip.subarray(at + 46, at + 46 + nameLength)).replace(/\\/g, "/");
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
    if (path.endsWith("/") || !want(path)) continue;
    if (flags & 1) throw new Error("This ZIP has a password. Please make one without a password.");
    if (local + 30 > zip.length) throw bad();
    const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    const packed = zip.subarray(start, start + packedSize);
    if (method !== 0 && method !== 8) throw bad();
    const data = method === 8 ? await pipe(packed, new DecompressionStream("deflate-raw"), left) : packed.slice();
    left -= data.length;
    if (left < 0) throw new Error("This ZIP file is too big when opened.");
    out.push({ path, data });
  }
  return out;
}
