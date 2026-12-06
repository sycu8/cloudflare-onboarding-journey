/**
 * Last-round repairs for the three holds that kept posts unpublished:
 * an empty language on a paragraph, an uncited sentence, and an FAQ
 * answer that does not match across languages. Each step changes the
 * post; the caller re-scores before the next step.
 */
import { localizedFields } from './checks.mjs';
import { dropEmptyStructures, stripReviewedSentences } from './ground.mjs';

const VI_DIACRITIC_RE = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;

function words(text) {
  return String(text || '').toLowerCase().split(/\s+/).filter((word) => word.length > 2);
}

function overlap(a, b) {
  const wanted = words(a);
  const have = new Set(words(b));
  if (!wanted.length || !have.size) return 0;
  return wanted.filter((token) => have.has(token)).length / wanted.length;
}

function reviewLocation(location) {
  const raw = String(location || '');
  const faq = raw.match(/faq\[(\d+)\]\.(question|answer|q|a)/i);
  if (faq) return `faq${faq[1]}.${/^q/i.test(faq[2]) ? 'q' : 'a'}`;
  const plain = raw.match(/^(s\d+\.p\d+|faq\d+\.[qa])/);
  return plain ? plain[1] : '';
}

function fieldAt(post, location) {
  return localizedFields(post).find((field) => field.location === location)?.value || null;
}

function acceptable(text, lang) {
  const value = String(text || '').trim();
  if (value.length < 8) return false;
  if (lang === 'vi') return VI_DIACRITIC_RE.test(value);
  return !VI_DIACRITIC_RE.test(value);
}

async function fillEmptySide(value, translate) {
  const vi = String(value.vi || '').trim();
  const en = String(value.en || '').trim();
  if (vi && en) return 'kept';
  if (!vi && !en) return 'drop';
  const from = vi ? 'vi' : 'en';
  const to = vi ? 'en' : 'vi';
  const source = vi || en;
  let translated = '';
  if (translate) {
    try {
      translated = String(await translate({ text: source, from, to }) || '').trim();
    } catch {
      translated = '';
    }
  }
  if (!acceptable(translated, to)) return 'drop';
  value[to] = translated;
  return 'filled';
}

/**
 * @param {{ post: any, ledger: any, report: any, sources?: Record<string, string>, translate?: (input: { text: string, from: 'vi'|'en', to: 'vi'|'en' }) => Promise<string>, step: 'empty' | 'uncited' | 'faq' }} input
 */
export async function healStep(input) {
  const post = input.post;
  const ledger = input.ledger || { claims: [] };
  const findings = input.report?.findings || [];
  /** @type {{ rule: string, location: string }[]} */
  const cleared = [];
  if (input.step === 'empty') {
    const locations = findings
      .filter((finding) => finding.rule === 'I18N-001' && /^s\d+\.p\d+$/.test(reviewLocation(finding.location) || String(finding.message || '')))
      .map((finding) => reviewLocation(finding.location) || (String(finding.message).match(/s\d+\.p\d+/) || [])[0])
      .filter(Boolean);
    const schemaLocs = findings
      .filter((finding) => finding.rule === 'I18N-001' && /sections\.\d+\.paragraphs\.\d+/.test(finding.message || ''))
      .map((finding) => {
        const match = String(finding.message).match(/sections\.(\d+)\.paragraphs\.(\d+)/);
        return match ? `s${match[1]}.p${match[2]}` : '';
      })
      .filter(Boolean);
    for (const location of [...new Set([...locations, ...schemaLocs])].sort().reverse()) {
      const value = fieldAt(post, location);
      if (!value) continue;
      const outcome = await fillEmptySide(value, input.translate);
      if (outcome === 'drop') {
        value.vi = '';
        value.en = '';
      }
      if (outcome !== 'kept') cleared.push({ rule: 'I18N-001', location });
    }
    dropEmptyStructures(post, ledger);
  }
  if (input.step === 'uncited') {
    const uncited = findings.filter((finding) => finding.rule === 'FACT-012');
    if (uncited.length) {
      const stripped = stripReviewedSentences(post, { findings: uncited }, ledger, input.sources || {}, { force: true });
      Object.assign(post, stripped.post);
      if (ledger) ledger.claims = stripped.ledger.claims;
      for (const finding of uncited) cleared.push({ rule: 'FACT-012', location: reviewLocation(finding.location) });
      dropEmptyStructures(post, ledger);
    }
  }
  if (input.step === 'faq') {
    const mismatches = findings.filter((finding) => finding.rule === 'LLM-003' && /faq/i.test(`${finding.location || ''} ${finding.message || ''}`));
    for (const finding of mismatches) {
      const location = reviewLocation(finding.location) || (String(finding.message).match(/faq\d+\.[qa]/) || [])[0];
      const match = String(location).match(/^faq(\d+)\.a$/);
      if (!match) {
        cleared.push({ rule: 'LLM-003', location: location || '' });
        continue;
      }
      const item = post.faq?.[Number(match[1])];
      if (!item?.answer) continue;
      const claims = (ledger.claims || []).filter((claim) => claim.location === location);
      const enScore = Math.max(0, ...claims.map((claim) => overlap(claim.text, item.answer.en)));
      const viScore = Math.max(0, ...claims.map((claim) => overlap(claim.text, item.answer.vi)));
      const cited = enScore === 0 && viScore === 0 ? (String(item.answer.en || '').trim() ? 'en' : 'vi') : (enScore >= viScore ? 'en' : 'vi');
      const other = cited === 'en' ? 'vi' : 'en';
      const source = String(item.answer[cited] || '').trim();
      let translated = '';
      if (source && input.translate) {
        try {
          translated = String(await input.translate({ text: source, from: cited, to: other }) || '').trim();
        } catch {
          translated = '';
        }
      }
      if (source && acceptable(translated, other)) item.answer[other] = translated;
      else {
        item.answer.vi = '';
        item.answer.en = '';
      }
      cleared.push({ rule: 'LLM-003', location });
    }
    dropEmptyStructures(post, ledger);
  }
  return { post, ledger, cleared, changed: cleared.length > 0 };
}
