// علامة بدء الشغل على الأوردر: وقت البدء + موقع الفني لو المتصفح سمح.
// بتتخزن جوه technician_note بنفس أسلوب علامات المتابعة الموجودة.

const START = '[WORKSTART:';
const END = '[/WORKSTART]';

export type WorkStartInfo = { at: string; lat?: number; lng?: number; accuracy?: number };

export function stripWorkStartMarker(note?: string | null): string {
  const text = String(note || '');
  const startIndex = text.indexOf(START);
  if (startIndex === -1) return text;
  const endIndex = text.indexOf(END, startIndex);
  if (endIndex === -1) return text.slice(0, startIndex).trim();
  return `${text.slice(0, startIndex)}${text.slice(endIndex + END.length)}`.trim();
}

export function parseWorkStart(note?: string | null): WorkStartInfo | null {
  const text = String(note || '');
  const startIndex = text.indexOf(START);
  if (startIndex === -1) return null;
  const endIndex = text.indexOf(END, startIndex);
  if (endIndex === -1) return null;
  const raw = text.slice(startIndex + START.length, endIndex).trim();
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.at) return null;
    return {
      at: String(parsed.at),
      lat: typeof parsed.lat === 'number' ? parsed.lat : undefined,
      lng: typeof parsed.lng === 'number' ? parsed.lng : undefined,
      accuracy: typeof parsed.accuracy === 'number' ? parsed.accuracy : undefined,
    };
  } catch {
    return null;
  }
}

export function mergeWorkStartMarker(note: string | null | undefined, info: WorkStartInfo): string {
  const base = stripWorkStartMarker(note);
  const payload: Record<string, unknown> = { at: info.at };
  if (typeof info.lat === 'number' && typeof info.lng === 'number') {
    payload.lat = info.lat;
    payload.lng = info.lng;
    if (typeof info.accuracy === 'number') payload.accuracy = info.accuracy;
  }
  const marker = `${START}${JSON.stringify(payload)}${END}`;
  return base ? `${base}\n${marker}` : marker;
}

export function workStartLabel(info: WorkStartInfo | null): string {
  if (!info) return '';
  const time = new Date(info.at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  return `بدأ — ${time}`;
}
