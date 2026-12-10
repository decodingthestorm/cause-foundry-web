/**
 * BeaconPaw privacy & pricing policy (Pilot #04) — single source of truth.
 *
 * Invariants (ADR-0002):
 *   • Alerts are free forever: price is exactly $0.00, no card, no paywall.
 *   • Locations are only ever coarse H3 cells at resolution 6–7
 *     (≈36 km² / ≈5 km² hexagons). Finer resolutions would expose a home
 *     address and are rejected outright.
 *   • No background GPS tracking; owner phone numbers stay masked.
 */

export const BEACONPAW_POLICY = {
  alertPriceUsd: 0,
  h3MinResolution: 6,
  h3MaxResolution: 7,
  backgroundGps: false,
  ownerPhoneMasked: true,
} as const;

export const SHELTER_BRIDGE_PARITY = {
  illinoisIdoaEcviEffectiveDate: '2027-01-01',
  illinoisIdoaEcviRule:
    'January 1, 2027 Illinois IDOA mandatory electronic-only import CVI (eCVI) cutover',
  shadowPrintBridgeCostUsd: 20,
  shadowPrintTrigger: 'Ctrl+P',
} as const;

export class CoarseH3ResolutionError extends RangeError {
  constructor(resolution: number) {
    super(
      `BeaconPaw only accepts coarse H3 resolution ${BEACONPAW_POLICY.h3MinResolution}–${BEACONPAW_POLICY.h3MaxResolution}; got ${resolution}`,
    );
    this.name = 'CoarseH3ResolutionError';
  }
}

export function isCoarseH3Resolution(resolution: number): boolean {
  return (
    Number.isInteger(resolution) &&
    resolution >= BEACONPAW_POLICY.h3MinResolution &&
    resolution <= BEACONPAW_POLICY.h3MaxResolution
  );
}

/** Throws for any resolution finer (or coarser) than res 6–7. */
export function assertCoarseH3Resolution(resolution: number): number {
  if (!isCoarseH3Resolution(resolution)) throw new CoarseH3ResolutionError(resolution);
  return resolution;
}

/** Throws if anything other than exactly $0.00 is ever attached to an alert. */
export function assertZeroPaywall(priceUsd: number): void {
  if (priceUsd !== BEACONPAW_POLICY.alertPriceUsd) {
    throw new RangeError(`BeaconPaw alerts are $0.00 forever; refusing price ${priceUsd}`);
  }
}

export function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export const H3_RESOLUTION_LABEL = `res ${BEACONPAW_POLICY.h3MinResolution}–${BEACONPAW_POLICY.h3MaxResolution}`;

export interface AlertTelemetryInput {
  cellLabel?: string;
  species?: 'dog' | 'cat';
  resolution?: number;
  priceUsd?: number;
}

/** Builds the telemetry readout, enforcing the paywall and resolution guards. */
export function buildAlertTelemetry(input: AlertTelemetryInput = {}): string {
  const priceUsd = input.priceUsd ?? BEACONPAW_POLICY.alertPriceUsd;
  assertZeroPaywall(priceUsd);
  const resolution = assertCoarseH3Resolution(input.resolution ?? BEACONPAW_POLICY.h3MaxResolution);

  const parts: string[] = [];
  if (input.cellLabel) {
    const species = input.species === 'cat' ? 'Indoor Cat' : 'Lost Dog';
    parts.push(`Broadcast: ${input.cellLabel} (1->3->5->10 mi ${species})`);
  }
  parts.push(`Paywall: ${formatUsd(priceUsd)} LOCKED`);
  parts.push(`H3 Resolution: res ${resolution} (coarse ${H3_RESOLUTION_LABEL})`);
  parts.push(`Background GPS: ${BEACONPAW_POLICY.backgroundGps ? 'ENABLED' : 'DISABLED'}`);
  parts.push(`Owner Phone: ${BEACONPAW_POLICY.ownerPhoneMasked ? 'MASKED' : 'VISIBLE'}`);
  return parts.join(' | ');
}
