// Pad Care → which pad to choose, how to read the packet, and how long to wear it.
// Brand details are what the brands and their sellers state on the pack and
// product pages (checked 30 Nov 2026). Unnmegh earns nothing from any brand.

/** The one number to remember. */
export const PAD_HOURS = {
  ideal: '4–6 hours',
  title: 'Change your pad every 4–6 hours',
  points: [
    'The ideal time to use one sanitary pad is 4–6 hours — even on light days.',
    'Heavy flow: change sooner, as soon as it feels wet or full (often every 3–4 hours).',
    'Never wear one pad for more than 8 hours. At night, use a longer overnight pad and change it as soon as you wake up.',
    'A damp pad against the skin causes rashes, itching and bad smell, and lets germs grow.',
  ],
} as const;

export interface PadPick {
  id: string;
  name: string;
  /** What kind of pad it is. */
  kind: string;
  /** Why it is a good pick (from the brand / pack / seller listings). */
  points: string[];
  /** Good for whom. */
  goodFor: string;
  /** Words to search in each shop. */
  query: string;
  /** The brand's own shop, if it has one. */
  site?: { name: string; url: string };
}

/**
 * Pads we recommend: cotton or organic cotton next to the skin, unscented, from
 * brands that list what is inside. Details checked on 30 Nov 2026 against the
 * brands' and sellers' product pages. Whatever the pack says, change every 4–6 hours.
 */
export const RECOMMENDED_PADS: PadPick[] = [
  {
    id: 'peesafe',
    name: 'Pee Safe 100% Organic Cotton pads',
    kind: 'Organic cotton · bamboo core · biodegradable',
    points: [
      'Top sheet of 100% organic cotton, with a bamboo-fibre core.',
      'Biodegradable, and each pad comes in its own disposal bag.',
      'The brand says they are free from parabens and synthetic latex.',
      'Regular and Overnight sizes.',
    ],
    goodFor: 'Sensitive skin and girls who get rashes from plastic-feel pads.',
    query: 'pee safe organic cotton sanitary pads',
    site: { name: 'peesafe.com', url: 'https://www.peesafe.com' },
  },
  {
    id: 'plush',
    name: 'Plush 100% Pure Cotton pads',
    kind: '100% U.S. cotton · ultra-thin',
    points: [
      'Made from 100% U.S. cotton, with a soft cotton top sheet.',
      'The brand says they are free from chlorine, fragrance, added colours and parabens.',
      'Offers a money-back “rash-free guarantee”.',
      'XL and XXL for medium to heavy flow, plus panty liners; a 240 mm pad for teens.',
    ],
    goodFor: 'Girls who want pure cotton in a thin pad, and teens.',
    query: 'plush 100% pure cotton sanitary pads',
    site: { name: 'plushforher.com', url: 'https://plushforher.com' },
  },
  {
    id: 'flawsome',
    name: 'Flawsome 100% Organic Cotton pads',
    kind: 'Organic cotton top · chlorine-free core',
    points: [
      'Top layer of 100% organic cotton; the core is bleached without elemental chlorine (ECF).',
      'Hypoallergenic and toxin-free, says the brand.',
      'Each pad individually wrapped, with eco-friendly disposal bags.',
      'Sizes up to XXL for day and night.',
    ],
    goodFor: 'Rash-prone skin and long, heavy days.',
    query: 'flawsome organic cotton sanitary pads',
  },
  {
    id: 'nua',
    name: 'Nua Cotton pads',
    kind: 'Cotton range · fragrance-free',
    points: [
      'Unscented, with no prints or perfume on the top layer, to avoid rashes.',
      'Dermatologically tested; the brand says they are free of phthalates and VOCs.',
      'Wider back for leaks, and paper disposal covers in the pack.',
      'Sizes up to XXXL for nights.',
    ],
    goodFor: 'Everyday comfort and heavy-flow nights.',
    query: 'nua cotton sanitary pads',
    site: { name: 'nuawoman.com', url: 'https://nuawoman.com' },
  },
];

/** Where to buy a recommended pad: each shop's search for that pad (real links, nothing tracked). */
const plus = (q: string) => encodeURIComponent(q.trim()).replace(/%20/g, '+');
export const PAD_SHOPS: { id: string; name: string; url: (q: string) => string }[] = [
  { id: 'amazon', name: 'Amazon', url: (q) => `https://www.amazon.in/s?k=${plus(q)}&ref=nb_sb_noss` },
  { id: 'flipkart', name: 'Flipkart', url: (q) => `https://www.flipkart.com/search?q=${plus(q)}` },
  { id: 'nykaa', name: 'Nykaa', url: (q) => `https://www.nykaa.com/search/result/?q=${plus(q)}` },
  { id: 'onemg', name: 'Tata 1mg', url: (q) => `https://www.1mg.com/search/all?name=${encodeURIComponent(q.trim())}` },
];

/** Read the back of the packet: what each line tells you about quality. */
export const PACKET_CHECKS: { title: string; what: string }[] = [
  { title: 'ISI mark / IS 5405', what: 'India’s standard for sanitary pads. It shows the pad has been tested for absorbency, cleanliness and pH.' },
  { title: 'What it is made of', what: 'Good brands list the top sheet, the core and the back sheet. Prefer a cotton top sheet over a plastic “dry-weave” mesh.' },
  { title: '100% cotton or certified organic', what: '“100% cotton top sheet” or an organic certificate (like GOTS) means less plastic against your skin. “Cotton-like” or “cotton feel” is not cotton.' },
  { title: 'Fragrance-free / unscented', what: 'Perfume adds chemicals your skin does not need and is a common cause of itching and rashes.' },
  { title: 'Chlorine-free', what: 'Look for “chlorine-free”, “TCF” or “ECF” bleaching.' },
  { title: 'Size and flow', what: 'Length in mm (about 240 mm regular, 280–320 mm heavy or XL, 320 mm+ for nights) and the flow it is made for.' },
  { title: 'Wings and wrapper', what: 'Wings stop leaks at the sides. An individual wrapper or disposal bag keeps each pad clean.' },
  { title: 'Manufacturing and expiry date', what: 'Pads do expire. Do not buy a pack past its date or one that looks old or damp.' },
  { title: 'Sealed pack', what: 'Never use pads from a torn or opened pack.' },
  { title: 'Maker’s name, address and helpline', what: 'A real company that you can contact is accountable for its product. Avoid packs without these details.' },
];

export const PAD_GUIDE_NOTE =
  'Picked for cotton or organic cotton next to the skin, no fragrance and clear labels — from what the brands and sellers state, not paid ads. Unnmegh earns nothing from these links. No pad is proven 100% “chemical-free”, so read the packet, change every 4–6 hours and notice how your skin feels.';

/** Shown on every recommended pad. */
export const PAD_HOURS_BADGE = 'Change every 4–6 hours';
