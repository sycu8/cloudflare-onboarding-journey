/**
 * New beginner topics when the unpublished backlog runs low.
 * Every accepted topic needs an official docs URL that returns HTTP 200,
 * and must not repeat a published slug, a backlog slug, or a near-duplicate
 * product or angle.
 */

export function isOfficialDocsUrl(url) {
  try {
    const parsed = new URL(String(url || ''));
    return parsed.protocol === 'https:' && parsed.hostname === 'developers.cloudflare.com' && parsed.pathname.length > 1;
  } catch {
    return false;
  }
}

function tokens(text) {
  return String(text || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').split(/[^a-z0-9]+/).filter((word) => word.length > 3);
}

export function isNearDuplicate(candidate, existing) {
  const slug = String(candidate?.slug || '');
  const product = String(candidate?.product || '').toLowerCase();
  const angle = tokens(candidate?.angle?.vi || candidate?.angle?.en || candidate?.angle);
  return (existing || []).some((item) => {
    if (slug && item.slug === slug) return true;
    const products = [item.product, item.topic, ...(item.relatedProductSlugs || [])].map((value) => String(value || '').toLowerCase()).filter(Boolean);
    if (product && products.includes(product)) return true;
    const other = tokens(item.angle?.vi || item.angle?.en || item.angle || '');
    if (angle.length < 3 || other.length < 3) return false;
    const shared = angle.filter((word) => other.includes(word)).length / angle.length;
    return shared >= 0.6;
  });
}

/**
 * @param {any[]} candidates
 * @param {any[]} existing
 * @param {(url: string) => Promise<{ status: number }>} fetchImpl
 */
export async function acceptCandidates(candidates, existing, fetchImpl) {
  const accepted = [];
  const seen = [...(existing || [])];
  for (const candidate of candidates || []) {
    if (!candidate?.slug || isNearDuplicate(candidate, seen)) continue;
    const urls = [...new Set((candidate.sources || candidate.sourceHints || []).filter(isOfficialDocsUrl))];
    let kept = '';
    for (const url of urls) {
      try {
        const response = await fetchImpl(url);
        if (response?.status === 200) {
          kept = url;
          break;
        }
      } catch {
        // Try the next official URL.
      }
    }
    if (!kept) continue;
    const row = { ...candidate, sources: [kept, ...urls.filter((url) => url !== kept)] };
    accepted.push(row);
    seen.push({ ...row, product: candidate.product, angle: candidate.angle });
  }
  return accepted;
}
