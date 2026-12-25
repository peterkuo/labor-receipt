// Original minimalist receipt + shield-check icon for labor-receipt.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}
function roundRect(px, py, x, y, w, h, r) {
  const dx = Math.max(x + r - px, 0, px - (x + w - r));
  const dy = Math.max(y + r - py, 0, py - (y + h - r));
  return Math.hypot(dx, dy) <= r;
}

mkdirSync('icons', { recursive: true });
const bg = 0x2f5241;      // cedar sage
const paper = 0xf6f4ef;   // warm stationery paper
const line = 0x9ab0a4;    // soft sage lines
const accent = 0x3f6e57;  // subtle stamp accent

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const rx = n * 0.24, ry = n * 0.16, rw = n * 0.52, rh = n * 0.68, rr = n * 0.045;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5, py = y + 0.5;
      let color = bg;
      if (roundRect(px, py, rx, ry, rw, rh, rr)) {
        color = paper;
        // Header bar
        if (py >= ry + rh * 0.12 && py <= ry + rh * 0.21 && px >= rx + rw * 0.16 && px <= rx + rw * 0.62) {
          color = bg;
        }
        // Horizontal form lines
        for (const ly of [0.34, 0.46, 0.58]) {
          if (py >= ry + rh * ly && py <= ry + rh * (ly + 0.045) && px >= rx + rw * 0.16 && px <= rx + rw * 0.84) {
            color = line;
          }
        }
        // Bottom amount / seal bar
        if (py >= ry + rh * 0.74 && py <= ry + rh * 0.83 && px >= rx + rw * 0.16 && px <= rx + rw * 0.52) {
          color = bg;
        }
        // Small circular privacy seal on bottom right
        const scx = rx + rw * 0.76, scy = ry + rh * 0.785, sr = rw * 0.11;
        const dist = Math.hypot(px - scx, py - scy);
        if (dist <= sr) {
          color = dist >= sr * 0.66 ? accent : paper;
        }
      }
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
console.log('Generated icons/app-180.png, app-192.png, app-512.png');
