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
  /** Why it is a good pick (from the brand / pack). */
  points: string[];
  /** Good for whom. */
  goodFor: string;
}

/** Pads we recommend: cotton or organic, unscented, from brands that list what is inside. */
export const RECOMMENDED_PADS: PadPick[] = [
  {
    id: 'peesafe',
    name: 'Pee Safe — 100% Organic Cotton pads',
    kind: 'Organic cotton · biodegradable',
    points: [
      'Top sheet of 100% organic cotton and a core of bamboo fibre.',
      'Biodegradable, and each pad comes in its own disposal bag.',
      'The brand says they are free from parabens and synthetic latex.',
      'Comes in Regular and Overnight sizes.',
    ],
    goodFor: 'Sensitive skin and girls who get rashes from plastic-feel pads.',
  },
  {
    id: 'nua',
    name: 'Nua — rash-free pads',
    kind: 'Ultra-thin · fragrance-free · cotton range',
    points: [
      'No perfume and no prints on the top layer, to avoid rashes.',
      'Dermatologically tested; the brand says they are free of phthalates and VOCs.',
      'Wider back for leak protection, and paper disposal covers in the pack.',
      'Light, medium and heavy (XL, XXXL night) sizes, and a cotton range.',
    ],
    goodFor: 'Everyday comfort and heavy-flow nights.',
  },
  {
    id: 'cotton',
    name: '100% cotton pads (any trusted brand)',
    kind: 'Cotton top sheet · breathable',
    points: [
      'A cotton top sheet lets air through and stays softer than a plastic mesh.',
      'Look for “100% cotton top sheet” written on the pack, not just “cotton feel”.',
      'Choose unscented ones in the right size for your flow.',
    ],
    goodFor: 'Hot weather, long college days and anyone who feels sweaty or itchy.',
  },
  {
    id: 'organic',
    name: 'Certified organic pads (any trusted brand)',
    kind: 'Organic cotton · chlorine-free',
    points: [
      'Made with organically grown cotton — look for a certificate such as GOTS on the pack.',
      'Usually bleached without chlorine (written as “chlorine-free”, TCF or ECF).',
      'Often biodegradable, with a paper or plant-based wrapper.',
    ],
    goodFor: 'Girls who want fewer chemicals and less plastic.',
  },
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
  'These are suggestions from what the brands state, not paid ads. No pad is proven completely “chemical-free”, so whichever you choose, read the packet, change on time and notice how your skin feels.';
