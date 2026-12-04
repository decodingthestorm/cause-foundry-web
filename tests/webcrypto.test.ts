import { describe, expect, it, vi } from 'vitest';

import {
  DidKeyIndependenceError,
  assertIndependentKeyMaterial,
  decodeBase58,
  decodeDidKey,
  encodeBase58,
  encodeDidKey,
  mintIndependentDidPair,
} from '../src/utils/didKey';
import { mountView, readRepoFile } from './helpers';

const enc = (s: string) => new TextEncoder().encode(s);

describe('base58btc encoding', () => {
  it('matches known Bitcoin base58 vectors', () => {
    expect(encodeBase58(enc('Hello World!'))).toBe('2NEpo7TZRRrLZSi2U');
    expect(encodeBase58(Uint8Array.of(0, 0, 1))).toBe('112');
    expect(encodeBase58(new Uint8Array())).toBe('');
  });

  it('round-trips arbitrary bytes, including leading zeros', () => {
    for (let n = 0; n < 50; n++) {
      const bytes = crypto.getRandomValues(new Uint8Array(1 + (n % 40)));
      if (n % 5 === 0) bytes[0] = 0;
      expect(Array.from(decodeBase58(encodeBase58(bytes)))).toEqual(Array.from(bytes));
    }
  });

  it('rejects characters outside the base58 alphabet', () => {
    expect(() => decodeBase58('0OIl')).toThrow();
  });
});

describe('did:key Ed25519 encoding', () => {
  it('produces canonical did:key:z6Mk… identifiers that decode back to the key', () => {
    const key = crypto.getRandomValues(new Uint8Array(32));
    const did = encodeDidKey(key);
    expect(did).toMatch(/^did:key:z6Mk[1-9A-HJ-NP-Za-km-z]{44}$/);
    expect(Array.from(decodeDidKey(did))).toEqual(Array.from(key));
  });

  it('refuses key material that is not exactly 32 bytes', () => {
    expect(() => encodeDidKey(new Uint8Array(24))).toThrow(RangeError);
  });
});

describe('recovery_did independence (two crypto.getRandomValues() calls)', () => {
  it('calls crypto.getRandomValues exactly twice, into two distinct 32-byte buffers', () => {
    const spy = vi.spyOn(globalThis.crypto, 'getRandomValues');
    const pair = mintIndependentDidPair();
    expect(spy).toHaveBeenCalledTimes(2);
    const [first] = spy.mock.calls[0]!;
    const [second] = spy.mock.calls[1]!;
    expect(first).not.toBe(second);
    expect((first as Uint8Array).buffer).not.toBe((second as Uint8Array).buffer);
    expect((first as Uint8Array).byteLength).toBe(32);
    expect((second as Uint8Array).byteLength).toBe(32);
    expect(pair.primaryBytes).toBe(first);
    expect(pair.recoveryBytes).toBe(second);
  });

  it('never yields a recovery key equal to the primary or its byte-reversal', () => {
    for (let i = 0; i < 200; i++) {
      const { primaryBytes, recoveryBytes, primaryDid, recoveryDid } = mintIndependentDidPair();
      expect(primaryDid).not.toBe(recoveryDid);
      expect(Array.from(recoveryBytes)).not.toEqual(Array.from(primaryBytes).reverse());
      expect(Array.from(recoveryBytes)).not.toEqual(Array.from(primaryBytes));
    }
  });

  it('rejects a recovery key derived by reversing the primary bytes', () => {
    const primary = crypto.getRandomValues(new Uint8Array(32));
    const reversed = Uint8Array.from(primary).reverse();
    expect(() => assertIndependentKeyMaterial(primary, reversed)).toThrow(DidKeyIndependenceError);
  });

  it('rejects a CSPRNG that replays the same bytes or a reversed stream', () => {
    const fixed = crypto.getRandomValues(new Uint8Array(32));
    expect(() => mintIndependentDidPair((b) => b.set(fixed))).toThrow(DidKeyIndependenceError);

    let calls = 0;
    const reversingRng = (b: Uint8Array<ArrayBuffer>) => {
      b.set(calls++ === 0 ? fixed : Uint8Array.from(fixed).reverse());
    };
    expect(() => mintIndependentDidPair(reversingRng)).toThrow(/revers/i);
  });

  it('rejects an unfilled (all-zero) buffer', () => {
    expect(() => mintIndependentDidPair(() => {})).toThrow(DidKeyIndependenceError);
  });

  it('JoinView source never derives recovery bytes from primary bytes', () => {
    const src = readRepoFile('src/views/JoinView.ts');
    expect(src).toContain('mintIndependentDidPair');
    expect(src).not.toMatch(/\.reverse\(\)/);
    expect(src).not.toMatch(/recovery\w*\s*=\s*[^;]*primary/i);
  });
});

describe('Boarding Pass mint in the rendered Join view', () => {
  it('renders independent, decodable primary_did and recovery_did', () => {
    const spy = vi.spyOn(globalThis.crypto, 'getRandomValues');
    const { cleanup } = mountView('/join');
    expect(spy).toHaveBeenCalledTimes(2);

    const primaryDid = document.getElementById('cardPrimaryDid')!.textContent!;
    const recoveryDid = document.getElementById('cardRecoveryDid')!.textContent!;
    expect(primaryDid).toMatch(/^did:key:z6Mk/);
    expect(recoveryDid).toMatch(/^did:key:z6Mk/);
    const p = decodeDidKey(primaryDid);
    const r = decodeDidKey(recoveryDid);
    expect(Array.from(r)).not.toEqual(Array.from(p).reverse());
    expect(Array.from(r)).not.toEqual(Array.from(p));

    document.getElementById('mintPassBtn')!.click();
    expect(spy).toHaveBeenCalledTimes(4);
    expect(document.getElementById('cardPrimaryDid')!.textContent).not.toBe(primaryDid);
    expect(document.getElementById('cardRecoveryDid')!.textContent).not.toBe(recoveryDid);
    cleanup();
  });

  it('renders the generative sigil as inline SVG with an accessible label', () => {
    const { cleanup } = mountView('/join');
    const svg = document.querySelector('#sigilBox svg');
    expect(svg).not.toBeNull();
    expect(svg!.getAttribute('aria-label')).toBeTruthy();
    cleanup();
  });
});
