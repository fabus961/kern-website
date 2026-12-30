// KERN binary envelope v1. The VM separately validates the decoded instructions.
// 00–7f unsigned integer, 80–bf UTF-8 byte length, c0–df list length, e0–ef
// object pair count. f0–f9 below, fa–ff reserved. Each object key is a string
// value. Lengths and integer payloads are minimal unsigned LEB128, at most 53 bits.
const kernImageCodec = (() => {
  const header = [0x4b, 0x45, 0x52, 0x4e, 1];
  const maxBytes = 4 * 1024 * 1024, maxEntries = 1_000_000, maxDepth = 160, maxText = 32768;
  const NIL = 0xf0, NO = 0xf1, YES = 0xf2, POS = 0xf3, NEG = 0xf4, FLOAT = 0xf5;
  const TEXT = 0xf6, LIST = 0xf7, OBJECT = 0xf8, RAW16 = 0xf9;
  // With the u flag a valid surrogate pair is a single code point outside this range.
  const unpaired = /[\uD800-\uDFFF]/u;
  const asInteger = n => Number.isSafeInteger(n) && !Object.is(n, -0);

  function reject(offset, message) {
    throw Object.assign(new Error(message), {
      name: 'KernError', code: 'BYTECODE', path: '/bytecode/' + offset
    });
  }

  // Reserve all children before traversing a container. Parents, sibling
  // containers and keys share the same budget, even in a deeply nested image.
  function budget() {
    let remaining = maxEntries - 1; // root
    return (count, depth, offset) => {
      if (depth >= maxDepth) reject(offset, 'Zu viele geschachtelte Container');
      if (count > remaining) reject(offset, 'Zu viele Werte im Bytecode');
      remaining -= count;
    };
  }

  function encode(image) {
    const utf8 = new TextEncoder(), reserve = budget(), active = new Set();
    let data = new Uint8Array(512), pos = 0;
    function space(n) {
      if (pos + n > maxBytes) reject(pos, 'Bytecode größer als 4 MiB');
      if (pos + n > data.length) {
        const next = new Uint8Array(Math.min(maxBytes, Math.max(pos + n, data.length * 2)));
        next.set(data);
        data = next;
      }
    }
    function byte(n) { space(1); data[pos++] = n; }
    function uint(n) {
      while (n >= 128) {
        byte((n % 128) + 128);
        n = Math.floor(n / 128);
      }
      byte(n);
    }
    function length(n, small, threshold, large) {
      if (n < threshold) byte(small + n);
      else { byte(large); uint(n); }
    }
    function text(s) {
      if (s.length > maxText) reject(pos, 'Text zu lang');
      // A TextEncoder silently replaces unpaired surrogates by U+FFFD.
      // Encode precisely these strings as UTF-16LE code units, without BOM.
      if (unpaired.test(s)) {
        byte(RAW16);
        uint(s.length);
        space(2 * s.length);
        for (let i = 0; i < s.length; i++) {
          const code = s.charCodeAt(i);
          data[pos++] = code & 255;
          data[pos++] = code >>> 8;
        }
      } else {
        const payload = utf8.encode(s);
        length(payload.length, 0x80, 64, TEXT);
        space(payload.length);
        data.set(payload, pos);
        pos += payload.length;
      }
    }
    function property(obj, key, depth) {
      const field = Object.getOwnPropertyDescriptor(obj, key);
      if (!field?.enumerable || !Object.hasOwn(field, 'value')) reject(pos, 'JSON-Datenfeld erwartet');
      write(field.value, depth + 1);
    }
    function write(value, depth) {
      if (value === null) return byte(NIL);
      if (typeof value === 'boolean') return byte(value ? YES : NO);
      if (typeof value === 'string') return text(value);
      if (typeof value === 'number') {
        if (!Number.isFinite(value)) reject(pos, 'Nicht endliche Zahl');
        if (asInteger(value)) {
          if (value < 0) { byte(NEG); uint(-1 - value); }
          else if (value < 128) byte(value);
          else { byte(POS); uint(value - 128); }
        } else {
          byte(FLOAT);
          space(8);
          new DataView(data.buffer).setFloat64(pos, value, true);
          pos += 8;
        }
        return;
      }
      if (typeof value !== 'object') reject(pos, 'Kein JSON-Wert');
      if (active.has(value)) reject(pos, 'Zyklischer Wert');
      active.add(value);
      if (Array.isArray(value)) {
        reserve(value.length, depth, pos);
        if (Reflect.ownKeys(value).length !== value.length + 1) reject(pos, 'Ungültige JSON-Liste');
        length(value.length, 0xc0, 32, LIST);
        for (let i = 0; i < value.length; i++) property(value, i, depth);
      } else {
        const proto = Object.getPrototypeOf(value);
        if (proto !== null && Object.getPrototypeOf(proto) !== null) reject(pos, 'JSON-Objekt erwartet');
        const keys = Reflect.ownKeys(value);
        reserve(2 * keys.length, depth, pos);
        length(keys.length, 0xe0, 16, OBJECT);
        for (const key of keys) {
          if (typeof key !== 'string') reject(pos, 'Textschlüssel erwartet');
          text(key);
          property(value, key, depth);
        }
      }
      active.delete(value);
    }
    for (const n of header) byte(n);
    write(image, 0);
    return data.slice(0, pos);
  }

  function decode(input) {
    const raw = input instanceof ArrayBuffer;
    if (!raw && !(input instanceof Uint8Array)) reject(0, 'Uint8Array oder ArrayBuffer erwartet');
    if (input.byteLength > maxBytes) reject(0, 'Bytecode größer als 4 MiB');
    if (input.byteLength <= header.length) reject(0, 'Bytecode unvollständig');
    // Keep an exact view of the supplied range, including for Node Buffer slices.
    const data = raw ? new Uint8Array(input) : new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
    const reserve = budget();
    let pos = 0;
    function need(n) {
      if (n > data.length - pos) reject(pos, 'Bytecode unvollständig');
    }
    function byte() { need(1); return data[pos++]; }
    function uint() {
      let n = 0;
      for (let shift = 0; shift <= 49; shift += 7) {
        const b = byte();
        n += (b & 127) * 2 ** shift;
        if (b < 128) {
          if (shift && !b) reject(pos - 1, 'Überlange Ganzzahl');
          if (!Number.isSafeInteger(n)) reject(pos - 1, 'Ganzzahl zu groß');
          return n;
        }
      }
      reject(pos - 1, 'Ganzzahl zu lang');
    }
    function long(min) {
      const n = uint();
      if (n < min) reject(pos, 'Nicht minimale Längenangabe');
      return n;
    }
    function text(tag) {
      if (tag === RAW16) {
        const n = uint();
        if (n > maxText) reject(pos, 'Text zu lang');
        need(2 * n);
        let s = '';
        for (let i = 0; i < n; i++, pos += 2) s += String.fromCharCode(view.getUint16(pos, true));
        if (!unpaired.test(s)) reject(pos, 'UTF-8 für regulären Text erwartet');
        return s;
      }
      if (tag !== TEXT && (tag < 0x80 || tag >= 0xc0)) reject(pos - 1, 'Textschlüssel erwartet');
      const n = tag === TEXT ? long(64) : tag - 0x80;
      if (n > 3 * maxText) reject(pos, 'Text zu lang');
      need(n);
      let s;
      try { s = utf8.decode(data.subarray(pos, pos + n)); }
      catch { reject(pos, 'Ungültiges UTF-8'); }
      if (s.length > maxText) reject(pos, 'Text zu lang');
      pos += n;
      return s;
    }
    function read(depth) {
      const tag = byte();
      if (tag < 0x80) return tag;
      if (tag < 0xc0 || tag === TEXT || tag === RAW16) return text(tag);
      if (tag < 0xe0 || tag === LIST) {
        const n = tag === LIST ? long(32) : tag - 0xc0;
        reserve(n, depth, pos);
        need(n);
        const array = [];
        for (let i = 0; i < n; i++) array.push(read(depth + 1));
        return array;
      }
      if (tag < 0xf0 || tag === OBJECT) {
        const n = tag === OBJECT ? long(16) : tag - 0xe0;
        reserve(2 * n, depth, pos);
        need(2 * n);
        const out = {};
        for (let i = 0; i < n; i++) {
          const key = text(byte());
          if (Object.hasOwn(out, key)) reject(pos, 'Doppelter Objektschlüssel');
          // Define own data properties, including "__proto__", without setters.
          Object.defineProperty(out, key, {
            value: read(depth + 1), enumerable: true, writable: true, configurable: true
          });
        }
        return out;
      }
      if (tag === NIL) return null;
      if (tag === NO || tag === YES) return tag === YES;
      if (tag === POS || tag === NEG) {
        const n = tag === POS ? uint() + 128 : -1 - uint();
        if (!Number.isSafeInteger(n)) reject(pos, 'Ganzzahl außerhalb des Wertebereichs');
        return n;
      }
      if (tag === FLOAT) {
        need(8);
        const n = view.getFloat64(pos, true);
        if (!Number.isFinite(n) || asInteger(n)) reject(pos, 'Ungültige Gleitkommazahl');
        pos += 8;
        return n;
      }
      reject(pos - 1, 'Unbekannter Datentyp');
    }
    for (const expected of header) if (byte() !== expected) reject(pos - 1, 'KERN-Kennung oder Version ungültig');
    const result = read(0);
    if (pos !== data.length) reject(pos, 'Zusätzliche Daten nach dem Bytecode');
    return result;
  }

  return { encode, decode };
})();

export function encodeImage(image) { return kernImageCodec.encode(image); }
export function decodeImage(bytes) { return kernImageCodec.decode(bytes); }
