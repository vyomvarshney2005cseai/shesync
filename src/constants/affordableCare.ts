/**
 * Affordable care nearby — Jan Aushadhi Kendras, government clinics and free
 * helplines in India. Checked 30 Nov 2026.
 *
 * Sources:
 *  - PIB (Mar 2026): Jan Aushadhi Suvidha oxo-biodegradable sanitary pads at ₹1 per
 *    pad, sold at Jan Aushadhi Kendras; Jan Aushadhi Sugam app (2019, Android & iOS)
 *    locates Kendras and compares generic vs branded prices.
 *  - Lok Sabha / news (Jul 2026): 20,149 Jan Aushadhi Kendras as of 30 Jun 2026;
 *    PMBI toll-free helpline 1800-180-8080.
 *  - MoHFW: eSanjeevani — free online OPD with government doctors.
 *  - NHM: 104 health helpline (free medical advice, in many states); 108 / 102
 *    ambulance (free in most states; in Rajasthan 104 is the ambulance number).
 */

export type FinderId = 'jak' | 'govt' | 'phc' | 'gynae' | 'lab';

export interface Finder {
  id: FinderId;
  title: string;
  sub: string;
  /** What to search for on the map. */
  query: string;
}

/** One-tap map searches for care near her. */
export const FINDERS: Finder[] = [
  { id: 'jak', title: 'Jan Aushadhi Kendra', sub: 'Cheaper generic medicines and ₹1 pads', query: 'Jan Aushadhi Kendra' },
  { id: 'govt', title: 'Government hospital', sub: 'Free or low-cost OPD, gynaecology department', query: 'Government hospital' },
  { id: 'phc', title: 'Health centre (PHC / Ayushman Arogya Mandir)', sub: 'Free check-ups, Hb tests and iron tablets', query: 'Primary Health Centre' },
  { id: 'gynae', title: 'Gynaecologist', sub: 'Women’s doctors and clinics', query: 'Gynaecologist' },
  { id: 'lab', title: 'Blood test lab', sub: 'For Hb, thyroid and other tests your doctor asks for', query: 'Pathology lab' },
];

/** A 6-digit Indian PIN code, or null. */
export function cleanPin(pin: string): string | null {
  const d = pin.replace(/\D/g, '');
  return /^[1-9]\d{5}$/.test(d) ? d : null;
}

/** Google Maps search for a place near her PIN code, or near her current location. */
export function mapsUrl(query: string, pin?: string | null): string {
  const p = pin ? cleanPin(pin) : null;
  const q = p ? `${query} near ${p}` : `${query} near me`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export const JAN_AUSHADHI = {
  title: 'Jan Aushadhi Kendra',
  what: 'Government medicine shops (Pradhan Mantri Bhartiya Janaushadhi Kendras) that sell good-quality generic medicines for much less than branded ones. There are over 20,000 across India.',
  pads: 'Jan Aushadhi Suvidha sanitary pads cost just ₹1 per pad — ask for them at any Kendra.',
  helpline: '18001808080',
  helplineLabel: 'Call 1800-180-8080',
  site: 'https://janaushadhi.gov.in/',
  appSearch: {
    android: 'https://play.google.com/store/search?q=Jan%20Aushadhi%20Sugam&c=apps',
    ios: 'https://apps.apple.com/in/search?term=Jan%20Aushadhi%20Sugam',
  },
  tips: [
    'Ask your doctor to write the generic (salt) name of each medicine, not only the brand.',
    'Show the prescription at the Kendra — the pharmacist will give you the same salt.',
    'The free Jan Aushadhi Sugam app shows Kendras near you and compares prices.',
    'Check the expiry date and MRP before you pay.',
  ],
};

export interface FreeService {
  id: string;
  name: string;
  what: string;
  call?: string;
  callLabel?: string;
  url?: string;
  urlLabel?: string;
}

export const FREE_SERVICES: FreeService[] = [
  {
    id: 'esanjeevani',
    name: 'eSanjeevani — free online OPD',
    what: 'Video consultation with a government doctor from home. Free; you need a phone number to register.',
    url: 'https://esanjeevani.mohfw.gov.in/',
    urlLabel: 'Open eSanjeevani',
  },
  {
    id: '104',
    name: '104 — health helpline',
    what: 'Free medical advice on the phone, in many states. Ask about symptoms, medicines or the nearest government clinic.',
    call: '104',
    callLabel: 'Call 104',
  },
  {
    id: '108',
    name: '108 — ambulance',
    what: 'Free emergency ambulance to the nearest government hospital in most states (102 or 104 in some states).',
    call: '108',
    callLabel: 'Call 108',
  },
];

/** What a government clinic can do for period problems, often free. */
export const GOVT_CLINIC_HELPS = [
  'Check your haemoglobin (Hb) for anaemia and give iron-folic acid tablets',
  'See a doctor about painful, heavy or irregular periods',
  'Thyroid and other blood tests, and an ultrasound if needed',
  'Advice on PCOS, white discharge and infections',
];

export const AFFORDABLE_NOTE =
  'Checked in November 2026. Services and timings vary by state — if a number doesn’t connect, try the map or another service. In an emergency call 112.';
