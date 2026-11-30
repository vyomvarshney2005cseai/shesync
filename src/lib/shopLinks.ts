// Pad Care → shop links: what she can buy and each shop's search page. Pure, so it is unit-tested.
import type { PeriodProduct } from '@/constants/padCare';

export type ShopGroup = 'period' | 'comfort' | 'care' | 'tests';

export const SHOP_GROUPS: { id: ShopGroup; label: string }[] = [
  { id: 'period', label: 'Period products' },
  { id: 'comfort', label: 'Comfort & hygiene' },
  { id: 'care', label: 'Body care' },
  { id: 'tests', label: 'Tests' },
];

/** Things girls and women buy for themselves; the words sent to each shop's search. */
export const SHOP_ITEMS = [
  // Period products
  { id: 'pads', group: 'period', label: 'Sanitary pads', query: 'sanitary pads' },
  { id: 'night', group: 'period', label: 'Night pads (XL)', query: 'sanitary pads xl night' },
  { id: 'liners', group: 'period', label: 'Panty liners', query: 'panty liners' },
  { id: 'tampons', group: 'period', label: 'Tampons', query: 'tampons' },
  { id: 'cup', group: 'period', label: 'Menstrual cup', query: 'menstrual cup' },
  { id: 'underwear', group: 'period', label: 'Period underwear', query: 'period panties' },
  { id: 'cloth', group: 'period', label: 'Cloth pads', query: 'reusable cloth pads' },
  { id: 'teen', group: 'period', label: 'Pads for teens', query: 'sanitary pads for teens' },
  { id: 'disposal', group: 'period', label: 'Pad disposal bags', query: 'sanitary pad disposal bags' },
  // Comfort & hygiene
  { id: 'heat', group: 'comfort', label: 'Heat patches', query: 'period pain relief heat patch' },
  { id: 'bottle', group: 'comfort', label: 'Hot water bag', query: 'hot water bag' },
  { id: 'wash', group: 'comfort', label: 'Intimate wash', query: 'intimate wash for women ph balanced' },
  { id: 'panties', group: 'comfort', label: 'Cotton panties', query: 'cotton panties for women' },
  { id: 'cupwash', group: 'comfort', label: 'Cup sterilizer', query: 'menstrual cup sterilizer' },
  // Body care
  { id: 'sportsbra', group: 'care', label: 'Sports bra', query: 'sports bra for women' },
  { id: 'wax', group: 'care', label: 'Wax strips', query: 'wax strips for women' },
  { id: 'facerazor', group: 'care', label: 'Face razor', query: 'facial hair remover for women' },
  { id: 'acne', group: 'care', label: 'Pimple patches', query: 'pimple patches' },
  { id: 'scrunchies', group: 'care', label: 'Scrunchies', query: 'scrunchies for women' },
  // Tests
  { id: 'pregnancy', group: 'tests', label: 'Pregnancy test', query: 'pregnancy test kit' },
  { id: 'ovulation', group: 'tests', label: 'Ovulation test', query: 'ovulation test kit' },
] as const;

export type ShopItemId = (typeof SHOP_ITEMS)[number]['id'];

/** Her usual product (Pad Care) picks the first search. */
export const FROM_PRODUCT: Record<PeriodProduct, ShopItemId> = {
  pad: 'pads',
  cloth_pad: 'cloth',
  tampon: 'tampons',
  cup: 'cup',
  period_underwear: 'underwear',
};

/** Spaces as "+", the way the shops' own search boxes send them. */
const plus = (q: string) => encodeURIComponent(q.trim()).replace(/%20/g, '+');
const pct = (q: string) => encodeURIComponent(q.trim());

export type ShopKind = 'fast' | 'online' | 'pharmacy';

export const SHOP_KINDS: { id: ShopKind; label: string }[] = [
  { id: 'fast', label: 'Delivered in minutes' },
  { id: 'online', label: 'Online stores' },
  { id: 'pharmacy', label: 'Pharmacies' },
];

/** Shop search pages (each opens the shop's own site or app). */
export const SHOPS = [
  // Fast delivery
  { id: 'blinkit', kind: 'fast', name: 'Blinkit', note: 'In minutes', color: '#F8CB46', dark: true, url: (q: string) => `https://blinkit.com/s/?q=${pct(q)}` },
  { id: 'zepto', kind: 'fast', name: 'Zepto', note: 'In minutes', color: '#5A1E96', dark: false, url: (q: string) => `https://www.zepto.com/search?query=${pct(q)}` },
  { id: 'instamart', kind: 'fast', name: 'Swiggy Instamart', note: 'In minutes', color: '#FC8019', dark: true, url: (q: string) => `https://www.swiggy.com/instamart/search?custom_back=true&query=${pct(q)}` },
  { id: 'bigbasket', kind: 'fast', name: 'BigBasket', note: 'Same day', color: '#84C225', dark: true, url: (q: string) => `https://www.bigbasket.com/ps/?q=${plus(q)}` },
  { id: 'jiomart', kind: 'fast', name: 'JioMart', note: 'Quick delivery', color: '#0078AD', dark: false, url: (q: string) => `https://www.jiomart.com/search/${pct(q)}` },
  // Online stores
  // Amazon: the exact search address Amazon's own search box makes ("+" for spaces).
  { id: 'amazon', kind: 'online', name: 'Amazon', note: '1–2 days', color: '#FF9900', dark: true, url: (q: string) => `https://www.amazon.in/s?k=${plus(q)}&ref=nb_sb_noss` },
  { id: 'flipkart', kind: 'online', name: 'Flipkart', note: '1–3 days', color: '#2874F0', dark: false, url: (q: string) => `https://www.flipkart.com/search?q=${plus(q)}` },
  { id: 'nykaa', kind: 'online', name: 'Nykaa', note: 'Beauty & hygiene', color: '#FC2779', dark: false, url: (q: string) => `https://www.nykaa.com/search/result/?q=${plus(q)}` },
  { id: 'purplle', kind: 'online', name: 'Purplle', note: 'Beauty & hygiene', color: '#7B2CBF', dark: false, url: (q: string) => `https://www.purplle.com/search?q=${pct(q)}` },
  { id: 'meesho', kind: 'online', name: 'Meesho', note: 'Low prices', color: '#9F2089', dark: false, url: (q: string) => `https://www.meesho.com/search?q=${pct(q)}` },
  // Pharmacies
  { id: 'onemg', kind: 'pharmacy', name: 'Tata 1mg', note: 'Health store', color: '#FF6F61', dark: false, url: (q: string) => `https://www.1mg.com/search/all?name=${pct(q)}` },
  { id: 'pharmeasy', kind: 'pharmacy', name: 'PharmEasy', note: 'Health store', color: '#10847E', dark: false, url: (q: string) => `https://pharmeasy.in/search/all?name=${pct(q)}` },
] as const;

export type ShopId = (typeof SHOPS)[number]['id'];
