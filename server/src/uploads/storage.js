// S5 — stored uploads live in UPLOAD_DIR (outside server/src/) under a name the server makes
// up: a random UUID plus .jpg or .png from the DETECTED type. The client's file name is
// never used, so "../../index.js" can never become a path.
import { randomUUID } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { config } from '../config.js'

const KEY = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png)$/
const EXTENSIONS = Object.freeze({ jpeg: 'jpg', png: 'png' })

export function isStorageKey(key) {
  return typeof key === 'string' && KEY.test(key)
}

function fullPath(key) {
  if (!isStorageKey(key)) throw new Error('invalid storage key')
  return path.join(config.uploadDir, key)
}

// kind: 'jpeg' | 'png' (from detectImageType). Returns the storage key.
export async function saveUpload(buffer, kind) {
  const extension = EXTENSIONS[kind]
  if (!extension) throw new Error(`unsupported upload kind: ${kind}`)
  const key = `${randomUUID()}.${extension}`
  await fs.mkdir(config.uploadDir, { recursive: true })
  await fs.writeFile(fullPath(key), buffer, { flag: 'wx' })
  return key
}

// The stored bytes, or null when the key is not one of ours or the file is gone.
export async function readUpload(key) {
  if (!isStorageKey(key)) return null
  try {
    return await fs.readFile(fullPath(key))
  } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
}

export async function removeUpload(key) {
  if (!isStorageKey(key)) return
  await fs.rm(fullPath(key), { force: true })
}

export function kindOfKey(key) {
  return key.endsWith('.png') ? 'png' : 'jpeg'
}
