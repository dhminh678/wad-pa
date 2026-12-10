// S5 — the type of an upload comes from its first bytes, never from the file name or the
// Content-Type the client declares (TN §2.9).
const JPEG = [0xff, 0xd8, 0xff]
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

const startsWith = (buffer, signature) =>
  buffer.length >= signature.length && signature.every((byte, index) => buffer[index] === byte)

// → 'jpeg' | 'png' | null
export function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer)) return null
  if (startsWith(buffer, JPEG)) return 'jpeg'
  if (startsWith(buffer, PNG)) return 'png'
  return null
}

export const CONTENT_TYPES = Object.freeze({ jpeg: 'image/jpeg', png: 'image/png' })
