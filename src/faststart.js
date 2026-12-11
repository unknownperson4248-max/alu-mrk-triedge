// Moves the "moov" index of an MP4 in front of the media data ("fast start"), like qt-faststart.
// Phone exports (CapCut, ViCut, many cameras) put it at the end, so a browser has to fetch the whole file
// before the first frame; with it at the front the video starts while the rest is still loading.
// Returns the original bytes when nothing needs to change or the file is not understood.

const CONTAINERS = new Set(['moov', 'trak', 'mdia', 'minf', 'stbl', 'edts', 'dinf', 'mvex', 'udta']);

function readBoxes(dv, start, end) {
  const out = [];
  let p = start;
  while (p + 8 <= end) {
    let size = dv.getUint32(p);
    const type = String.fromCharCode(dv.getUint8(p + 4), dv.getUint8(p + 5), dv.getUint8(p + 6), dv.getUint8(p + 7));
    let head = 8;
    if (size === 1) {
      if (p + 16 > end) return null;
      const hi = dv.getUint32(p + 8), lo = dv.getUint32(p + 12);
      size = hi * 2 ** 32 + lo;
      head = 16;
    } else if (size === 0) size = end - p;
    if (size < head || p + size > end) return null;
    out.push({ type, start: p, size, head });
    p += size;
  }
  return p === end ? out : null;
}

// adds `shift` to every chunk offset (stco / co64) inside the moov copy; false if a 32-bit offset would overflow
function patchOffsets(dv, start, end, shift) {
  const boxes = readBoxes(dv, start, end);
  if (!boxes) return false;
  for (const b of boxes) {
    const body = b.start + b.head;
    if (CONTAINERS.has(b.type)) {
      if (!patchOffsets(dv, body, b.start + b.size, shift)) return false;
    } else if (b.type === 'stco') {
      const n = dv.getUint32(body + 4);
      if (body + 8 + n * 4 > b.start + b.size) return false;
      for (let i = 0; i < n; i++) {
        const o = dv.getUint32(body + 8 + i * 4) + shift;
        if (o > 0xffffffff) return false;
        dv.setUint32(body + 8 + i * 4, o);
      }
    } else if (b.type === 'co64') {
      const n = dv.getUint32(body + 4);
      if (body + 8 + n * 8 > b.start + b.size) return false;
      for (let i = 0; i < n; i++) {
        const at = body + 8 + i * 8;
        const v = dv.getUint32(at) * 2 ** 32 + dv.getUint32(at + 4) + shift;
        dv.setUint32(at, Math.floor(v / 2 ** 32));
        dv.setUint32(at + 4, v % 2 ** 32);
      }
    }
  }
  return true;
}

export function fastStart(buf) {
  try {
    const all = new Uint8Array(buf);
    const top = readBoxes(new DataView(buf), 0, all.byteLength);
    if (!top) return buf;
    const mi = top.findIndex((b) => b.type === 'moov'), di = top.findIndex((b) => b.type === 'mdat');
    if (mi < 0 || di < 0 || mi < di) return buf; // already fast start (or not a normal MP4)
    if (top.some((b) => b.type === 'cmov')) return buf;
    const moov = top[mi];
    const copy = all.slice(moov.start, moov.start + moov.size);
    const dv = new DataView(copy.buffer);
    // moov goes right before the first media box, so every media byte after it moves by the size of moov
    if (!patchOffsets(dv, moov.head, moov.size, moov.size)) return buf;
    const out = new Uint8Array(all.byteLength);
    let p = 0;
    top.forEach((b, i) => {
      if (i === mi) return;
      if (i === di) { out.set(copy, p); p += copy.byteLength; }
      out.set(all.subarray(b.start, b.start + b.size), p);
      p += b.size;
    });
    return p === out.byteLength ? out.buffer : buf;
  } catch (e) {
    return buf;
  }
}
