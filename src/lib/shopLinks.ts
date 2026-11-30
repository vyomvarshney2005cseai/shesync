// Pad Care → shop links: what she can buy and each shop's search page. Pure, so it is unit-tested.
import type { PeriodProduct } from '@/constants/padCare';

/** What she can shop for; the search words sent to each shop. */
export const SHOP_ITEMS = [
  { id: 'pads', label: 'Sanitary pads', query: 'sanitary pads' },
  { id: 'night', label: 'Night pads (XL)', query: 'sanitary pads xl night' },
  { id: 'liners', label: 'Panty liners', query: 'panty liners' },
  { id: 'tampons', label: 'Tampons', query: 'tampons' },
  { id: 'cup', label: 'Menstrual cup', query: 'menstrual cup' },
  { id: 'underwear', label: 'Period underwear', query: 'period panties' },
  { id: 'cloth', label: 'Cloth pads', query: 'reusable cloth pads' },
  { id: 'heat', label: 'Heat patches', query: 'period pain relief heat patch' },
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

/** Shop search pages (each opens the shop's own site or app). */
export const SHOPS = [
  { id: 'amazon', name: 'Amazon', note: 'Delivered in 1–2 days', color: '#FF9900', url: (q: string) => `https://www.amazon.in/s?k=${encodeURIComponent(q)}` },
  { id: 'blinkit', name: 'Blinkit', note: 'In minutes, in many cities', color: '#F8CB46', url: (q: string) => `https://blinkit.com/s/?q=${encodeURIComponent(q)}` },
  { id: 'zepto', name: 'Zepto', note: 'In minutes, in many cities', color: '#5A1E96', url: (q: string) => `https://www.zepto.com/search?query=${encodeURIComponent(q)}` },
] as const;
