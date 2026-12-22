import 'server-only';
import { clearCache, db } from './db';

/**
 * External sources. Each one turns an outside record into a draft article, and nothing is published without review.
 * To add a source (journal feed, agency RSS), write another Source and register it in SOURCES. `origin` and `external_id`
 * are unique together in the database, so the same record is never imported twice.
 */
export type Draft = { external_id: string; slug: string; title_en: string; body_en: string; author: string; source_name: string; source_url: string; published_at: string };
export interface Source { id: string; fetch(ids: string[]): Promise<Draft[]> }

const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
const europePmc: Source = {
  id: 'PubMed',
  async fetch(ids) {
    const q = `(${ids.map((i) => `EXT_ID:${i}`).join(' OR ')}) AND SRC:MED`;
    const r = await fetch(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=core&pageSize=25&query=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(15000), cache: 'no-store' });
    if (!r.ok) throw new Error(`Europe PMC ${r.status}`);
    const d = (await r.json()) as { resultList: { result: Record<string, any>[] } };
    return d.resultList.result.map((x) => ({
      external_id: x.pmid, slug: `${slugify(x.title)}-${x.pmid}`, title_en: String(x.title).replace(/<[^>]+>/g, '').replace(/\.$/, ''),
      body_en: String(x.abstractText ?? '').replace(/<h4>(.*?)<\/h4>/g, '\n\n$1: ').replace(/<[^>]+>/g, '').trim(), author: x.authorString ?? '',
      source_name: [x.journalInfo?.journal?.isoabbreviation, x.pubYear].filter(Boolean).join(', ') + ' (via PubMed)',
      source_url: x.doi ? `https://doi.org/${x.doi}` : `https://pubmed.ncbi.nlm.nih.gov/${x.pmid}/`, published_at: x.firstPublicationDate ?? `${x.pubYear}-01-01`,
    }));
  },
};
export const SOURCES: Record<string, Source> = { pubmed: europePmc };

export async function importDrafts(source: Source, ids: string[], category: string) {
  const drafts = await source.fetch(ids);
  let added = 0, repeated = 0;
  for (const d of drafts) {
    const seen = await db.select('articles', `origin=eq.${source.id}&external_id=eq.${encodeURIComponent(d.external_id)}&select=id`);
    if (seen.length) { repeated++; continue; }
    await db.insert('articles', { ...d, origin: source.id, kind: 'article', category, status: 'draft' });
    added++;
  }
  clearCache();
  return { added, repeated, missing: ids.length - drafts.length };
}
