// مولّد QR محلي بالكامل (بدون أي مكتبة خارجية وبدون أي طلب شبكة).
// الوضع: بايت (UTF-8) — مستوى تصحيح الأخطاء: M — الإصدارات 1 حتى 10.
// الاستخدام: const { size, modules } = qrMatrix("https://...") حيث modules[row][col] = true يعني مربع أسود.

export type QrMatrix = { size: number; modules: boolean[][] };

type BlockGroup = { num: number; data: number };
type VersionSpec = { version: number; ecPerBlock: number; blocks: BlockGroup[] };

// جدول مستوى M: عدد كلمات التصحيح لكل بلوك + توزيع بلوكات البيانات.
const VERSIONS: VersionSpec[] = [
  { version: 1, ecPerBlock: 10, blocks: [{ num: 1, data: 16 }] },
  { version: 2, ecPerBlock: 16, blocks: [{ num: 1, data: 28 }] },
  { version: 3, ecPerBlock: 26, blocks: [{ num: 1, data: 44 }] },
  { version: 4, ecPerBlock: 18, blocks: [{ num: 2, data: 32 }] },
  { version: 5, ecPerBlock: 24, blocks: [{ num: 2, data: 43 }] },
  { version: 6, ecPerBlock: 16, blocks: [{ num: 4, data: 27 }] },
  { version: 7, ecPerBlock: 18, blocks: [{ num: 4, data: 31 }] },
  { version: 8, ecPerBlock: 22, blocks: [{ num: 2, data: 38 }, { num: 2, data: 39 }] },
  { version: 9, ecPerBlock: 22, blocks: [{ num: 3, data: 36 }, { num: 2, data: 37 }] },
  { version: 10, ecPerBlock: 26, blocks: [{ num: 4, data: 43 }, { num: 1, data: 44 }] },
];

const ALIGNMENT: number[][] = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
];

const GF_EXP = new Array<number>(512).fill(0);
const GF_LOG = new Array<number>(256).fill(0);
(function initGaloisField() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: number[], ecLength: number): number[] {
  const gen = rsGenerator(ecLength);
  const remainder = new Array<number>(ecLength).fill(0);
  for (const byte of data) {
    const factor = byte ^ remainder[0];
    remainder.shift();
    remainder.push(0);
    if (factor !== 0) {
      for (let i = 0; i < ecLength; i++) remainder[i] ^= gfMul(gen[i + 1], factor);
    }
  }
  return remainder;
}

function dataCodewordCount(spec: VersionSpec): number {
  return spec.blocks.reduce((sum, group) => sum + group.num * group.data, 0);
}

function pickVersion(byteLength: number): VersionSpec {
  for (const spec of VERSIONS) {
    const capacityBits = dataCodewordCount(spec) * 8;
    const countBits = spec.version < 10 ? 8 : 16;
    const neededBits = 4 + countBits + byteLength * 8;
    if (neededBits <= capacityBits) return spec;
  }
  throw new Error("النص أطول من سعة الكود المدعومة");
}

function buildCodewords(bytes: number[], spec: VersionSpec): number[] {
  const capacityBits = dataCodewordCount(spec) * 8;
  const bits: number[] = [];
  const pushBits = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(bytes.length, spec.version < 10 ? 8 : 16);
  for (const byte of bytes) pushBits(byte, 8);
  const terminator = Math.min(4, capacityBits - bits.length);
  for (let i = 0; i < terminator; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let value = 0;
    for (let j = 0; j < 8; j++) value = (value << 1) | bits[i + j];
    codewords.push(value);
  }
  const padBytes = [0xec, 0x11];
  let padIndex = 0;
  while (codewords.length < capacityBits / 8) {
    codewords.push(padBytes[padIndex % 2]);
    padIndex++;
  }
  return codewords;
}

function interleave(codewords: number[], spec: VersionSpec): number[] {
  const dataBlocks: number[][] = [];
  let offset = 0;
  for (const group of spec.blocks) {
    for (let i = 0; i < group.num; i++) {
      dataBlocks.push(codewords.slice(offset, offset + group.data));
      offset += group.data;
    }
  }
  const ecBlocks = dataBlocks.map((block) => rsRemainder(block, spec.ecPerBlock));
  const out: number[] = [];
  const maxData = Math.max(...dataBlocks.map((block) => block.length));
  for (let i = 0; i < maxData; i++) {
    for (const block of dataBlocks) {
      if (i < block.length) out.push(block[i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (const block of ecBlocks) out.push(block[i]);
  }
  return out;
}

function formatBits(mask: number): number {
  const data = (0b00 << 3) | mask; // مستوى M = 00
  let remainder = data;
  for (let i = 0; i < 10; i++) remainder = (remainder << 1) ^ ((remainder >>> 9) * 0x537);
  return ((data << 10) | remainder) ^ 0x5412;
}

function versionBits(version: number): number {
  let remainder = version;
  for (let i = 0; i < 12; i++) remainder = (remainder << 1) ^ ((remainder >>> 11) * 0x1f25);
  return (version << 12) | remainder;
}

const MASKS: Array<(row: number, col: number) => boolean> = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function penaltyScore(modules: boolean[][], size: number): number {
  let score = 0;

  // القاعدة 1: خمس خلايا متتالية بنفس اللون.
  for (let i = 0; i < size; i++) {
    let runRow = 1;
    let runCol = 1;
    for (let j = 1; j < size; j++) {
      runRow = modules[i][j] === modules[i][j - 1] ? runRow + 1 : 1;
      if (runRow === 5) score += 3;
      else if (runRow > 5) score += 1;
      runCol = modules[j][i] === modules[j - 1][i] ? runCol + 1 : 1;
      if (runCol === 5) score += 3;
      else if (runCol > 5) score += 1;
    }
  }

  // القاعدة 2: مربعات 2×2 بنفس اللون.
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) score += 3;
    }
  }

  // القاعدة 3: نمط يشبه علامات الزوايا.
  const patternA = [true, false, true, true, true, false, true, false, false, false, false];
  const patternB = [false, false, false, false, true, false, true, true, true, false, true];
  const matches = (cells: boolean[], start: number, pattern: boolean[]) => {
    for (let k = 0; k < pattern.length; k++) if (cells[start + k] !== pattern[k]) return false;
    return true;
  };
  for (let i = 0; i < size; i++) {
    const row = modules[i];
    const col = modules.map((line) => line[i]);
    for (let j = 0; j + 11 <= size; j++) {
      if (matches(row, j, patternA) || matches(row, j, patternB)) score += 40;
      if (matches(col, j, patternA) || matches(col, j, patternB)) score += 40;
    }
  }

  // القاعدة 4: نسبة الخلايا السوداء.
  let dark = 0;
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (modules[r][c]) dark++;
  const percent = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(percent - 50) / 5) * 10;
  return score;
}

export function qrMatrix(text: string): QrMatrix {
  const bytes = Array.from(new TextEncoder().encode(text));
  const spec = pickVersion(bytes.length);
  const codewords = interleave(buildCodewords(bytes, spec), spec);
  const size = spec.version * 4 + 17;

  const modules: boolean[][] = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const reserved: boolean[][] = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const set = (row: number, col: number, dark: boolean) => {
    if (row < 0 || col < 0 || row >= size || col >= size) return;
    modules[row][col] = dark;
    reserved[row][col] = true;
  };

  // علامات الزوايا (Finder patterns) + فواصلها.
  const drawFinder = (top: number, left: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const row = top + r;
        const col = left + c;
        if (row < 0 || col < 0 || row >= size || col >= size) continue;
        const onBorder = (r >= 0 && r <= 6 && (c === 0 || c === 6)) || (c >= 0 && c <= 6 && (r === 0 || r === 6));
        const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        set(row, col, onBorder || inCenter);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // خطوط التوقيت.
  for (let i = 8; i < size - 8; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }

  // أنماط المحاذاة.
  const positions = ALIGNMENT[spec.version - 1];
  for (const row of positions) {
    for (const col of positions) {
      const nearFinder =
        (row === 6 && col === 6) || (row === 6 && col === size - 7) || (row === size - 7 && col === 6);
      if (nearFinder) continue;
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          set(row + r, col + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
        }
      }
    }
  }

  // الخلية الداكنة الثابتة.
  set(size - 8, 8, true);

  // حجز مساحات معلومات التنسيق (تُكتب لاحقًا بعد اختيار القناع).
  const formatCoords: Array<[number, number]> = [];
  for (let i = 0; i <= 5; i++) formatCoords.push([i, 8]);
  formatCoords.push([7, 8], [8, 8], [8, 7]);
  for (let i = 9; i < 15; i++) formatCoords.push([8, 14 - i]);
  for (let i = 0; i < 8; i++) formatCoords.push([8, size - 1 - i]);
  for (let i = 8; i < 15; i++) formatCoords.push([size - 15 + i, 8]);
  for (const [row, col] of formatCoords) set(row, col, false);

  // معلومات الإصدار للإصدارات 7 وما فوق.
  if (spec.version >= 7) {
    const bits = versionBits(spec.version);
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) === 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      set(b, a, dark);
      set(a, b, dark);
    }
  }

  // وضع بيانات الكود في المصفوفة (زجزاج).
  let bitIndex = 0;
  let upward = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const row = upward ? size - 1 - step : step;
      for (let k = 0; k < 2; k++) {
        const c = col - k;
        if (reserved[row][c]) continue;
        if (bitIndex < codewords.length * 8) {
          const byte = codewords[bitIndex >>> 3];
          modules[row][c] = ((byte >>> (7 - (bitIndex & 7))) & 1) === 1;
          bitIndex++;
        }
      }
    }
    upward = !upward;
  }

  // اختيار أفضل قناع.
  const base = modules.map((line) => line.slice());
  let bestMask = 0;
  let bestScore = Number.POSITIVE_INFINITY;
  for (let mask = 0; mask < 8; mask++) {
    const candidate = base.map((line) => line.slice());
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!reserved[r][c] && MASKS[mask](r, c)) candidate[r][c] = !candidate[r][c];
      }
    }
    const bits = formatBits(mask);
    for (let i = 0; i < 15; i++) {
      const dark = ((bits >>> i) & 1) === 1;
      const [r1, c1] = formatCoords[i];
      candidate[r1][c1] = dark;
    }
    const score = penaltyScore(candidate, size);
    if (score < bestScore) {
      bestScore = score;
      bestMask = mask;
    }
  }

  const result = base.map((line) => line.slice());
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!reserved[r][c] && MASKS[bestMask](r, c)) result[r][c] = !result[r][c];
    }
  }
  const bits = formatBits(bestMask);
  for (let i = 0; i < 15; i++) {
    const dark = ((bits >>> i) & 1) === 1;
    const [r1, c1] = formatCoords[i];
    result[r1][c1] = dark;
  }

  return { size, modules: result };
}

// مسار SVG جاهز للرسم (مربعات متصلة) مع هامش أبيض.
export function qrSvgPath(matrix: QrMatrix, quietZone = 4): string {
  const parts: string[] = [];
  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (matrix.modules[r][c]) parts.push(`M${c + quietZone} ${r + quietZone}h1v1h-1z`);
    }
  }
  return parts.join("");
}
