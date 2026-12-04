/**
 * Local did:key Boarding Pass minting (ADR-0002 / CF-WEB-V2-HARDENING-03).
 *
 * Invariants:
 *   1. primary_did and recovery_did each come from their OWN
 *      crypto.getRandomValues() call. The recovery key is never derived from
 *      the primary key (no reversal, rotation, XOR, slice or hash of it).
 *   2. Encoding follows the did:key Ed25519 method: multicodec varint 0xed01
 *      followed by 32 key bytes, base58btc encoded with the multibase 'z'
 *      prefix, which yields the canonical `did:key:z6Mk…` form.
 *
 * Everything here is client-side only: no bytes ever leave the browser.
 */

export const ED25519_PUB_MULTICODEC = Uint8Array.of(0xed, 0x01);
export const DID_KEY_BYTE_LENGTH = 32;

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

export type RandomFill = (bytes: Uint8Array<ArrayBuffer>) => unknown;

export class DidKeyIndependenceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DidKeyIndependenceError';
  }
}

/** Bitcoin-style base58btc encoding (leading zero bytes become '1'). */
export function encodeBase58(bytes: Uint8Array): string {
  let zeros = 0;
  while (zeros < bytes.length && bytes[zeros] === 0) zeros++;

  const digits: number[] = [];
  for (let i = zeros; i < bytes.length; i++) {
    let carry = bytes[i]!;
    for (let j = 0; j < digits.length; j++) {
      carry += digits[j]! << 8;
      digits[j] = carry % 58;
      carry = (carry / 58) | 0;
    }
    while (carry > 0) {
      digits.push(carry % 58);
      carry = (carry / 58) | 0;
    }
  }

  let out = '1'.repeat(zeros);
  for (let k = digits.length - 1; k >= 0; k--) out += BASE58_ALPHABET[digits[k]!];
  return out;
}

/** Inverse of {@link encodeBase58}; throws on characters outside the alphabet. */
export function decodeBase58(text: string): Uint8Array {
  let zeros = 0;
  while (zeros < text.length && text[zeros] === '1') zeros++;

  const bytes: number[] = [];
  for (let i = zeros; i < text.length; i++) {
    const value = BASE58_ALPHABET.indexOf(text[i]!);
    if (value < 0) throw new Error(`Invalid base58 character "${text[i]}"`);
    let carry = value;
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j]! * 58;
      bytes[j] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }

  const out = new Uint8Array(zeros + bytes.length);
  for (let k = 0; k < bytes.length; k++) out[out.length - 1 - k] = bytes[k]!;
  return out;
}

export function encodeDidKey(keyBytes: Uint8Array): string {
  if (keyBytes.length !== DID_KEY_BYTE_LENGTH) {
    throw new RangeError(`did:key Ed25519 material must be ${DID_KEY_BYTE_LENGTH} bytes`);
  }
  const prefixed = new Uint8Array(ED25519_PUB_MULTICODEC.length + keyBytes.length);
  prefixed.set(ED25519_PUB_MULTICODEC, 0);
  prefixed.set(keyBytes, ED25519_PUB_MULTICODEC.length);
  return `did:key:z${encodeBase58(prefixed)}`;
}

export function decodeDidKey(did: string): Uint8Array {
  if (!did.startsWith('did:key:z')) throw new Error('Not a base58btc did:key');
  const raw = decodeBase58(did.slice('did:key:z'.length));
  if (raw[0] !== ED25519_PUB_MULTICODEC[0] || raw[1] !== ED25519_PUB_MULTICODEC[1]) {
    throw new Error('did:key is not an Ed25519 multicodec key');
  }
  return raw.slice(ED25519_PUB_MULTICODEC.length);
}

function bytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/**
 * Rejects a recovery key that is a trivial transform of the primary key.
 * With honest CSPRNG output this never fires (probability ~2^-256).
 */
export function assertIndependentKeyMaterial(primary: Uint8Array, recovery: Uint8Array): void {
  if (primary === recovery || primary.buffer === recovery.buffer) {
    throw new DidKeyIndependenceError('recovery_did shares a buffer with primary_did');
  }
  if (bytesEqual(primary, recovery)) {
    throw new DidKeyIndependenceError('recovery_did equals primary_did');
  }
  if (bytesEqual(Uint8Array.from(primary).reverse(), recovery)) {
    throw new DidKeyIndependenceError('recovery_did was derived by reversing primary_did bytes');
  }
  if (primary.every((b) => b === 0) || recovery.every((b) => b === 0)) {
    throw new DidKeyIndependenceError('key material is all zero (CSPRNG did not fill)');
  }
}

export interface DidKeyPair {
  primaryBytes: Uint8Array;
  recoveryBytes: Uint8Array;
  primaryDid: string;
  recoveryDid: string;
}

function defaultRandomFill(): RandomFill {
  const c = globalThis.crypto;
  if (!c || typeof c.getRandomValues !== 'function') {
    throw new Error('WebCrypto crypto.getRandomValues() is unavailable');
  }
  return (bytes) => {
    c.getRandomValues(bytes);
  };
}

/**
 * Mints primary + recovery did:key identifiers from two separate,
 * independent crypto.getRandomValues() calls into two separate buffers.
 */
export function mintIndependentDidPair(randomFill: RandomFill = defaultRandomFill()): DidKeyPair {
  const primaryBytes = new Uint8Array(DID_KEY_BYTE_LENGTH);
  const recoveryBytes = new Uint8Array(DID_KEY_BYTE_LENGTH);
  randomFill(primaryBytes);
  randomFill(recoveryBytes);
  assertIndependentKeyMaterial(primaryBytes, recoveryBytes);
  return {
    primaryBytes,
    recoveryBytes,
    primaryDid: encodeDidKey(primaryBytes),
    recoveryDid: encodeDidKey(recoveryBytes),
  };
}
