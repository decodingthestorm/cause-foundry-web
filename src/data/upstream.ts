/**
 * Foundation Stone upstream registry — Private-Until-Consented display policy.
 *
 * Rules (ADR-0002):
 *   • Only SPDX license metadata, the repository slug and the bound subsystem
 *     are ever displayed. There are deliberately NO fields for personal
 *     names, handles, avatars, emails, or "unclaimed bounty" amounts, so a
 *     maintainer profile cannot be rendered by accident.
 *   • Repositories owned by an individual stay private (never rendered)
 *     until that maintainer has explicitly consented.
 *   • A `.cause-noindex` file in the upstream repo removes it everywhere.
 */

export type UpstreamOwnerKind = 'organization' | 'individual';

export interface UpstreamRepo {
  repo: string;
  spdx: string;
  sub: string;
  ownerKind: UpstreamOwnerKind;
  /** Explicit, recorded opt-in by the maintainer. Required for individual owners. */
  consented: boolean;
  /** True when the upstream repo carries a `.cause-noindex` opt-out file. */
  causeNoindex: boolean;
}

export const UPSTREAM_REPOS: readonly UpstreamRepo[] = [
  { repo: 'sigstore/rekor', spdx: 'Apache-2.0', sub: 'Stage 3 Transparency Log Anchoring', ownerKind: 'organization', consented: false, causeNoindex: false },
  { repo: 'w3c-ccg/did-key-spec', spdx: 'W3C-20150513', sub: 'cause-cli Ed25519 Identity', ownerKind: 'organization', consented: false, causeNoindex: false },
  { repo: 'HypothesisWorks/hypothesis', spdx: 'MPL-2.0', sub: 'Gate 3 Property-Based Fuzzing', ownerKind: 'organization', consented: false, causeNoindex: false },
  { repo: 'OpenZeppelin/openzeppelin-contracts', spdx: 'MIT', sub: 'MerkleProof L2 Escrow Verification', ownerKind: 'organization', consented: false, causeNoindex: false },
  { repo: 'actions/attest-build-provenance', spdx: 'MIT', sub: 'SLSA Build L3 OIDC Attestation', ownerKind: 'organization', consented: false, causeNoindex: false },
  { repo: 'pyca/cryptography', spdx: 'Apache-2.0 / BSD', sub: 'RFC 8032 Manifest Signing', ownerKind: 'organization', consented: false, causeNoindex: false },
];

/** Private-Until-Consented gate: individuals need consent; `.cause-noindex` always wins. */
export function isUpstreamDisplayable(r: UpstreamRepo): boolean {
  if (r.causeNoindex) return false;
  if (r.ownerKind === 'individual' && !r.consented) return false;
  return true;
}

/** The only fields the UI may render for an upstream entry. */
export interface UpstreamDisplayRow {
  repo: string;
  spdx: string;
  sub: string;
}

export function displayableUpstream(
  repos: readonly UpstreamRepo[],
  optedOut: ReadonlySet<string> = new Set(),
  query = '',
): UpstreamDisplayRow[] {
  const term = query.trim().toLowerCase();
  return repos
    .filter((r) => isUpstreamDisplayable(r) && !optedOut.has(r.repo))
    .filter((r) => (r.repo + r.spdx + r.sub).toLowerCase().includes(term))
    .map(({ repo, spdx, sub }) => ({ repo, spdx, sub }));
}
