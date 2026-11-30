import { HI } from './hi';
import { getRuntimeLanguage } from './lang';

/**
 * Whole-app translation without touching every screen: every piece of
 * text the app renders passes through `tr` (see jsx-runtime.ts), which
 * looks it up in the Hindi dictionary. Anything not in the dictionary —
 * names, numbers, her own notes — is shown exactly as it is.
 */
const MONTHS: Record<string, string> = {
  Jan: 'जन', Feb: 'फ़र', Mar: 'मार्च', Apr: 'अप्रैल', May: 'मई', Jun: 'जून', Jul: 'जुलाई', Aug: 'अग', Sep: 'सित', Sept: 'सित', Oct: 'अक्टू', Nov: 'नव', Dec: 'दिस',
  January: 'जनवरी', February: 'फ़रवरी', March: 'मार्च', April: 'अप्रैल', June: 'जून', July: 'जुलाई', August: 'अगस्त', September: 'सितंबर', October: 'अक्टूबर', November: 'नवंबर', December: 'दिसंबर',
};
const DAYS: Record<string, string> = {
  Mo: 'सो', Tu: 'मं', We: 'बु', Th: 'गु', Fr: 'शु', Sa: 'श', Su: 'र',
  Mon: 'सोम', Tue: 'मंगल', Wed: 'बुध', Thu: 'गुरु', Fri: 'शुक्र', Sat: 'शनि', Sun: 'रवि',
  Monday: 'सोमवार', Tuesday: 'मंगलवार', Wednesday: 'बुधवार', Thursday: 'गुरुवार', Friday: 'शुक्रवार', Saturday: 'शनिवार', Sunday: 'रविवार',
};
const MONTH_RE = Object.keys(MONTHS).join('|');

const PATTERNS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [new RegExp(`^(\\d{1,2}) (${MONTH_RE})$`), (m) => `${m[1]} ${MONTHS[m[2]]}`],
  [new RegExp(`^(${MONTH_RE}) (\\d{4})$`), (m) => `${MONTHS[m[1]]} ${m[2]}`],
  [new RegExp(`^(\\d{1,2}) (${MONTH_RE}) (\\d{4})$`), (m) => `${m[1]} ${MONTHS[m[2]]} ${m[3]}`],
  [new RegExp(`^(${MONTH_RE}) (\\d{1,2}), (\\d{4})$`), (m) => `${m[2]} ${MONTHS[m[1]]} ${m[3]}`],
  [/^(Mo|Tu|We|Th|Fr|Sa|Su|Mon|Tue|Wed|Thu|Fri|Sat|Sun|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)$/, (m) => DAYS[m[1]]],
  [/^(\d+) of (\d+) done$/, (m) => `${m[2]} में से ${m[1]} पूरे`],
  [/^Details for Sync, (\d+) of (\d+) done$/, (m) => `सिंक के लिए जानकारी, ${m[2]} में से ${m[1]} पूरे`],
  [/^Search “(.+)” on:$/, (m) => `“${trExact(m[1]) ?? m[1]}” यहाँ खोजें:`],
  [new RegExp(`^(${MONTH_RE}) (\\d{1,2}) – (${MONTH_RE}) (\\d{1,2})$`), (m) => `${m[2]} ${MONTHS[m[1]]} – ${m[4]} ${MONTHS[m[3]]}`],
  [new RegExp(`^(\\d{1,2}) (${MONTH_RE}), saved period(, approximate)?$`), (m) => `${m[1]} ${MONTHS[m[2]]}, सेव किया पीरियड${m[3] ? ', अंदाज़े से' : ''}`],
  [/^~(\d+)d left$/, (m) => `लगभग ${m[1]} दिन बाक़ी`],
  [/^(\d+)d overdue$/, (m) => `${m[1]} दिन देर`],
  [/^~(\d+)d left in phase$/, (m) => `इस चरण में लगभग ${m[1]} दिन बाक़ी`],
  [/^PMS days usually start in about (\d+) days?\. Plan lighter days and keep your sleep steady\.$/, (m) => `PMS के दिन आम तौर पर लगभग ${m[1]} दिन में शुरू होते हैं। हल्के दिन प्लान करें और नींद नियमित रखें।`],
  [/^Next period in about (\d+) days?\. (.+)$/, (m) => `अगला पीरियड लगभग ${m[1]} दिन में। ${trExact(m[2]) ?? m[2]}`],
  [/^Your cycles average (\d+) days \(±([\d.]+) days\) — (a steady rhythm|quite variable)\.( Some dates are approximate, so treat this as a rough guide\.)?$/, (m) => `आपके साइकल औसतन ${m[1]} दिन के हैं (±${m[2]} दिन) — ${m[3] === 'a steady rhythm' ? 'नियमित लय' : 'काफ़ी बदलते रहते हैं'}।${m[4] ? ' कुछ तारीख़ें अंदाज़े से हैं, इसलिए इसे मोटा अनुमान मानें।' : ''}`],
  [/^All (\d+) beliefs$/, (m) => `सभी ${m[1]} मान्यताएँ`],
  [/^Searching near (\d{6})\.$/, (m) => `${m[1]} के पास खोज रहे हैं।`],
  [/^Find (.+) near you on the map$/, (m) => `नक्शे पर अपने पास ${trExact(m[1]) ?? m[1]} खोजें`],
  [/^Buy (.+)$/, (m) => `${trExact(m[1]) ?? m[1]} ख़रीदें`],
  [/^(.+ pads) on (.+)$/, (m) => `${m[2]} पर ${trExact(m[1]) ?? m[1]}`],
  [/^Next: (.+)$/, (m) => `अगला: ${trExact(m[1]) ?? m[1]}`],
  [/^Start — fresh (.+) on$/, (m) => `शुरू करें — नया ${trExact(m[1]) ?? m[1]} लगाया`],
  [/^Daytime · up to (\d+) h for a (.+)$/, (m) => `दिन में · ${trExact(m[2]) ?? m[2]} के लिए ज़्यादा से ज़्यादा ${m[1]} घंटे`],
  [/^Start when you put on a fresh (.+)$/, (m) => `नया ${trExact(m[1]) ?? m[1]} लगाते ही शुरू करें`],
  [/^You moved (\d+) minutes this week — great, that helps hormones and insulin\.$/, (m) => `इस हफ़्ते आपने ${m[1]} मिनट व्यायाम किया — बढ़िया, इससे हार्मोन और इंसुलिन को मदद मिलती है।`],
  [/^You moved (\d+) of 150 minutes this week\. A brisk 20-minute walk a day gets you there\.$/, (m) => `इस हफ़्ते आपने 150 में से ${m[1]} मिनट व्यायाम किया। रोज़ 20 मिनट की तेज़ सैर से लक्ष्य पूरा हो जाएगा।`],
  [/^(\d+) of (\d+) today(.*)$/, (m) => `आज ${m[2]} में से ${m[1]}${m[3] ? ` ${trSentence(m[3].replace(/^\s*·\s*/, '· '))}` : ''}`],
  [/^(Watch|Open|Play) (.+) on YouTube$/, (m) => `YouTube पर ${m[1] === 'Play' ? 'चलाएँ' : m[1] === 'Open' ? 'खोलें' : 'देखें'}: ${m[2]}`],
  [/^(Yes|No): (.+)$/, (m) => `${m[1] === 'Yes' ? 'हाँ' : 'ना'}: ${trExact(m[2]) ?? m[2]}`],
  [/^Hidden card (\d+)$/, (m) => `छिपा कार्ड ${m[1]}`],
  [/^Card (.+)$/, (m) => `कार्ड ${m[1]}`],
  [/^Tile (\d+)$/, (m) => `टाइल ${m[1]}`],
  [/^Row (\d+) column (\d+), (.+)$/, (m) => `पंक्ति ${m[1]} कॉलम ${m[2]}, ${m[3].replace('empty', 'ख़ाली').replace('given', 'दिया हुआ')}`],
  [/^Why we ask question (\d+)$/, (m) => `हम सवाल ${m[1]} क्यों पूछते हैं`],
  [/^(Decrease|Increase) (.+)$/, (m) => `${trExact(m[2]) ?? m[2]} ${m[1] === 'Decrease' ? 'घटाएँ' : 'बढ़ाएँ'}`],
  [/^(\d+) messages?$/, (m) => `${m[1]} मैसेज`],
  [/^(\d+) logs?$/, (m) => `${m[1]} रिकॉर्ड`],
  [/^(\d+) blocks?$/, (m) => `${m[1]} ब्लॉक`],
  [/^(\d+) minutes left$/, (m) => `${m[1]} मिनट बाक़ी`],
  [/^(\d+) focus min today$/, (m) => `आज ${m[1]} फ़ोकस मिनट`],
  [/^(\d+) (games|played) this week$/, (m) => `इस हफ़्ते ${m[1]} ${m[2] === 'games' ? 'गेम' : 'खेले'}`],
  [/^(\d+)\/150 (active )?min this week$/, (m) => `इस हफ़्ते 150 में से ${m[1]} सक्रिय मिनट`],
  [/^Start (\d+)-min (focus|session)$/, (m) => `${m[1]} मिनट का ${m[2] === 'focus' ? 'फ़ोकस' : 'सेशन'} शुरू करें`],
  [/^Tap the numbers from 1 to (\d+) in order, as calmly as you can\.$/, (m) => `1 से ${m[1]} तक के अंक क्रम से टैप करें, जितना शांत रहकर हो सके।`],
  [/^Each row, column and box holds 1–(\d) once\.$/, (m) => `हर पंक्ति, कॉलम और बॉक्स में 1–${m[1]} एक-एक बार।`],
  [/^Day (\d+)$/, (m) => `दिन ${m[1]}`],
  [/^Day (\d+) · (.+)$/, (m) => `दिन ${m[1]} · ${trExact(m[2]) ?? m[2]}`],
  [/^(\d+) days?$/, (m) => `${m[1]} दिन`],
  [/^In about (\d+) days?$/, (m) => `लगभग ${m[1]} दिन में`],
  [/^(\d+) days? late$/, (m) => `${m[1]} दिन देर`],
  [/^(\d+) of (\d+)$/, (m) => `${m[2]} में से ${m[1]}`],
  [/^(\d+)\/(\d+) done$/, (m) => `${m[2]} में से ${m[1]} पूरे`],
  [/^(\d+) min$/, (m) => `${m[1]} मिनट`],
  [/^(\d+) min today$/, (m) => `आज ${m[1]} मिनट`],
  [/^Good (morning|afternoon|evening)(, (.+))?$/, (m) => `${{ morning: 'सुप्रभात', afternoon: 'नमस्ते', evening: 'शुभ संध्या' }[m[1] as 'morning']}${m[3] ? `, ${m[3]}` : ''}`],
  [/^Question (\d+) of (\d+)$/, (m) => `प्रश्न ${m[1]} / ${m[2]}`],
  [/^Step (\d+) of (\d+)$/, (m) => `चरण ${m[1]} / ${m[2]}`],
  [/^Next period in about (\d+) days$/, (m) => `अगला पीरियड लगभग ${m[1]} दिन में`],
  [/^Your period is (\d+) days? late$/, (m) => `आपका पीरियड ${m[1]} दिन देर से है`],
  [/^Period in about (\d+) days?$/, (m) => `लगभग ${m[1]} दिन में पीरियड`],
  [/^(\d+) of (\d+) steps done\. Each one makes predictions fit you better\.$/, (m) => `${m[2]} में से ${m[1]} चरण पूरे। हर चरण से अनुमान आपके हिसाब से ज़्यादा सही होते हैं।`],
  [/^Expected around (.+)\. Sleep, water and gentle walks help\.$/, (m) => `लगभग ${m[1]} के आसपास। नींद, पानी और हल्की सैर मदद करते हैं।`],
  [/^Notifications, (\d+) new$/, (m) => `सूचनाएँ, ${m[1]} नई`],
  [/^Show (\d+) more videos?$/, (m) => `${m[1]} और वीडियो देखें`],
  [/^Search (.+) on (Amazon|Blinkit|Zepto)$/, (m) => `${m[2]} पर ${trExact(m[1]) ?? m[1]} खोजें`],
  [/^Search YouTube for (.+)$/, (m) => `YouTube पर खोजें: ${trExact(m[1]) ?? m[1]}`],
  [/^Part (\d+) of (\d+): (.+)$/, (m) => `भाग ${m[1]} / ${m[2]}: ${trExact(m[3]) ?? m[3]}`],
  [/^Pain: (.+)$/, (m) => `दर्द: ${trExact(m[1]) ?? m[1]}`],
  [/^(\d+) moves? · (.+)$/, (m) => `${m[1]} चालें · ${m[2]}`],
  [/^(\d+) minutes?$/, (m) => `${m[1]} मिनट`],
  [/^(\d+) hours?$/, (m) => `${m[1]} घंटे`],
  [/^(\d+) hours? · (\d+) min$/, (m) => `${m[1]} घंटे · ${m[2]} मिनट`],
  [/^(\d+)% done$/, (m) => `${m[1]}% पूरा`],
];

// "LOW", "MADE FOR YOU": capitals are styling, so look them up by their letters.
let upper: Map<string, string> | null = null;
function trUpper(s: string): string | undefined {
  if (s !== s.toUpperCase()) return undefined;
  if (!upper) {
    upper = new Map();
    for (const [k, v] of Object.entries(HI)) if (!upper.has(k.toUpperCase())) upper.set(k.toUpperCase(), v);
  }
  return upper.get(s);
}

function trExact(s: string): string | undefined {
  return HI[s] ?? trUpper(s);
}

/** One sentence or phrase: dictionary, then patterns. */
function trOne(key: string): string | undefined {
  const hit = trExact(key);
  if (hit !== undefined) return hit;
  for (const [re, fn] of PATTERNS) {
    const m = key.match(re);
    if (m) return fn(m);
  }
  const e = key.match(/^([^\p{L}\p{N}]+\s*)(\p{L}.*)$/u);
  const rest = e ? trExact(e[2]) : undefined;
  return e && rest !== undefined ? `${e[1]}${rest}` : undefined;
}

/** Longer text: sentence by sentence ("Title. Subtitle"), then "Label: value". */
function trSentence(key: string): string {
  return trOne(key) ?? key;
}
function trComposite(key: string): string | undefined {
  const parts = key.split(/(?<=[.!?])\s+(?=\S)/);
  if (parts.length > 1) {
    const out = parts.map((p) => {
      const whole = trOne(p);
      if (whole !== undefined) return whole;
      const bare = p.replace(/[.!?]$/, '');
      const t = bare !== p ? trOne(bare) : undefined;
      return t === undefined ? p : `${t}${p.endsWith('.') ? '।' : p.slice(bare.length)}`;
    });
    if (out.some((o, i) => o !== parts[i])) return out.join(' ');
  }
  if (key.includes(' · ')) {
    const bits = key.split(' · ');
    const out = bits.map((b) => trOne(b) ?? b);
    if (out.some((o, i) => o !== bits[i])) return out.join(' · ');
  }
  const kv = key.match(/^([^:]{2,60}): (.+)$/);
  if (kv) {
    const a = trOne(kv[1]);
    const b = trOne(kv[2]);
    if (a !== undefined || b !== undefined) return `${a ?? kv[1]}: ${b ?? kv[2]}`;
  }
  return undefined;
}

/** Test and screenshot runs set this to list text that has no Hindi yet. */
type Collector = { __TR_COLLECT__?: Set<string> };

/** The text in the current language (unchanged in English or when unknown). */
export function tr(s: string): string {
  if (getRuntimeLanguage() === 'en' || !s) return s;
  const key = s.trim();
  if (!key || !/[A-Za-z]/.test(key)) return s;
  const hit = trOne(key) ?? trComposite(key);
  if (hit === undefined) {
    (globalThis as Collector).__TR_COLLECT__?.add(key);
    return s;
  }
  // Keep the spaces around a piece of text inside a sentence.
  const lead = s.length - s.trimStart().length;
  const trail = s.length - s.trimEnd().length;
  return `${s.slice(0, lead)}${hit}${trail ? s.slice(s.length - trail) : ''}`;
}

/** Props that are read aloud or shown but never become a <Text> child. */
const TEXT_PROPS = ['placeholder', 'accessibilityLabel', 'accessibilityHint', 'aria-label', 'title'] as const;

type Props = Record<string, unknown> | null | undefined;

/** Called for every element the app creates (Hindi only): translates text children and text props. */
export function translateProps(props: Props): Props {
  if (!props || getRuntimeLanguage() === 'en') return props;
  let out: Record<string, unknown> | null = null;
  const c = props.children;
  if (typeof c === 'string') {
    const t = tr(c);
    if (t !== c) (out ??= { ...props }).children = t;
  } else if (Array.isArray(c) && c.some((x) => typeof x === 'string')) {
    let changed = false;
    const next = c.map((x) => {
      if (typeof x !== 'string') return x;
      const t = tr(x);
      if (t !== x) changed = true;
      return t;
    });
    if (changed) (out ??= { ...props }).children = next;
  }
  for (const k of TEXT_PROPS) {
    const v = props[k];
    if (typeof v === 'string') {
      const t = tr(v);
      if (t !== v) (out ??= { ...props })[k] = t;
    }
  }
  return out ?? props;
}
