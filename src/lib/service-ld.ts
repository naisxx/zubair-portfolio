// Service JSON-LD with one or several priced Offers, built from settings.ts prices (never typed twice).
// Wraps service() from jsonld.ts, which stays untouched.
import { prices, type Price } from '../settings';
import { abs, ids, service } from './jsonld';

type Node = Record<string, unknown>;
const unitCode = (per?: string) => (per === '/week' ? 'WEE' : per ? 'MON' : undefined);

/** One Offer. `hi` is the top of the range (same unit as `lo`). */
export function offer(name: string, path: string, lo: keyof typeof prices, hi?: keyof typeof prices): Node {
  const a: Price = prices[lo]; const b: Price | undefined = hi ? prices[hi] : undefined;
  const u = unitCode(a.per);
  const priceSpecification = u
    ? { '@type': 'UnitPriceSpecification', priceCurrency: 'EUR', price: a.eur, ...(b ? { minPrice: a.eur, maxPrice: b.eur } : {}), unitCode: u, valueAddedTaxIncluded: false }
    : { '@type': 'PriceSpecification', priceCurrency: 'EUR', minPrice: a.eur, ...(b ? { maxPrice: b.eur } : {}), valueAddedTaxIncluded: false };
  return { '@type': 'Offer', name, url: abs(path), priceCurrency: 'EUR', priceSpecification };
}

/** A Service node whose @id is `<path>#<fragment>` so one page can carry several Services. */
export function serviceWith(o: { name: string; type: string; path: string; description: string; fragment?: string; modified?: string; offers: Node[] }): Node {
  const base = service({ name: o.name, type: o.type, path: o.path, description: o.description, modified: o.modified });
  return { ...base, '@id': abs(o.path) + '#' + (o.fragment ?? 'service'), offers: o.offers.length === 1 ? o.offers[0] : o.offers };
}

/** ItemList of Service @ids (the Services hub). */
export function itemList(name: string, refs: { id: string; name: string; url: string }[]): Node {
  return { '@type': 'ItemList', name, itemListElement: refs.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.name, url: r.url, item: { '@type': 'Service', '@id': r.id, name: r.name, url: r.url } })) };
}
export { ids };
