/**
 * Verified live human lifelines (CONF-01). The only helpline numbers the site
 * may render. Every entry is a real person on the other end; Cause Foundry
 * offers peer support only, never clinical therapy (Illinois HB 1806 /
 * California AB 489).
 */

export interface Lifeline {
  id: string;
  group: 'emergency' | 'crisis' | 'petloss';
  name: string;
  /** Compact label for tight grids. */
  shortName: string;
  display: string;
  /** tel: href, digits only after an optional leading +. */
  tel: string;
  hours: string;
  note?: string;
  extraLink?: { href: string; label: string };
}

export const LIFELINES: Lifeline[] = [
  {
    id: 'emergency-911',
    shortName: 'Emergency 911',
    group: 'emergency',
    name: 'Immediate Emergency',
    display: '911',
    tel: 'tel:911',
    hours: '24/7',
    note: 'Danger to life right now: call 911.',
  },
  {
    id: 'lifeline-988',
    shortName: '988 Lifeline (24/7 · Call/Text)',
    group: 'crisis',
    name: '988 Suicide & Crisis Lifeline',
    display: '988',
    tel: 'tel:988',
    hours: '24/7 · Call or text',
    extraLink: { href: 'https://988lifeline.org/chat/', label: 'Chat online at 988lifeline.org' },
  },
  {
    id: 'il-cares',
    shortName: 'Illinois CARES Crisis Line (24/7)',
    group: 'crisis',
    name: 'Illinois 24/7 Mental Health Crisis (CARES)',
    display: '1-800-345-9049',
    tel: 'tel:18003459049',
    hours: '24/7',
  },
  {
    id: 'il-warm-line',
    shortName: 'Illinois Warm Line',
    group: 'crisis',
    name: 'Illinois Warm Line (Peer Support)',
    display: '866-359-7953',
    tel: 'tel:8663597953',
    hours: 'Mon–Sat · Peer support',
  },
  {
    id: 'crisis-text-line',
    shortName: 'Crisis Text Line (24/7 · SMS)',
    group: 'crisis',
    name: 'Crisis Text Line (Text HOME to 741741)',
    display: 'Text HOME to 741741',
    tel: 'sms:741741?&body=HOME',
    hours: '24/7 · Free SMS',
  },
  {
    id: 'chicago-vma',
    shortName: 'Chicago VMA Pet Loss',
    group: 'petloss',
    name: 'Chicago VMA Pet Loss Support (Illinois)',
    display: '630-325-1600',
    tel: 'tel:6303251600',
    hours: 'Call for hours',
  },
  {
    id: 'cornell',
    shortName: 'Cornell Pet Loss',
    group: 'petloss',
    name: 'Cornell Pet Loss Support',
    display: '607-218-7457',
    tel: 'tel:6072187457',
    hours: 'Call for hours',
  },
  {
    id: 'tufts',
    shortName: 'Tufts Pet Loss',
    group: 'petloss',
    name: 'Tufts Pet Loss Support',
    display: '508-839-7966',
    tel: 'tel:5088397966',
    hours: 'Call for hours',
  },
  {
    id: 'lap-of-love',
    shortName: 'Lap of Love Pet Loss (24/7)',
    group: 'petloss',
    name: 'Lap of Love Pet Loss Support',
    display: '855-933-5683 / 855-352-5683',
    tel: 'tel:8559335683',
    hours: '24/7',
  },
];

export const NON_CLINICAL_DISCLOSURE =
  'Peer support — not clinical therapy. Cause Foundry volunteers and tools offer peer support and connection to the human lines above; they are never therapy, licensed counseling, or clinical diagnosis (Illinois HB 1806 / WOPR Act; California AB 489).';
