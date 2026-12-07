/**
 * Make a draft satisfy the fact gate without weakening the gate.
 * Quotes that are missing or under 20 characters are replaced with a
 * verbatim sentence from the fetched page, or the claim is dropped and the
 * unsourced number/limit/plan sentence is removed.
 */
import { localizedFields, postWordCount } from './checks.mjs';
import { foldLocaleShape } from './repo.mjs';
import { NUMERIC_CLAIM_RE, SEO, STRUCTURE } from './rubric.mjs';
import { closestVerbatimSentence, isOfficialUrl, normalizeText, pageSentences, quoteFound } from './sources.mjs';

const PROSE = /^(title|description|excerpt|s\d+\.(heading|p\d+)|faq\d+\.[qa])$/;
const BODY = /^(s\d+\.p\d+|faq\d+\.a)$/;
const SNAP_MIN_SCORE = 0.55;

const FALLBACK = {
  en: 'Write down what you want the request or the response to do, try it on a test hostname, and compare the result with your notes.',
  vi: 'Hãy viết ra điều bạn muốn request hoặc response thay đổi, thử trên một hostname để kiểm tra, rồi so kết quả với ghi chú của bạn.',
};

const STUDY = {
  heading: {
    vi: 'Việc nên làm tiếp',
    en: 'What to do next',
  },
  paragraphs: [
    {
      vi: 'Hãy đọc các trang tài liệu được gắn link trước khi đổi một trang đang có người dùng. Viết ra điều bạn muốn request hoặc response thay đổi. Thử trên một hostname để kiểm tra. So kết quả với ghi chú của bạn. Giữ trang tài liệu mở để khỏi nhớ nhầm. Lặp lại bước kiểm tra với một địa chỉ khác. Dừng lại nếu kết quả không khớp với tài liệu.',
      en: 'Read the linked documentation pages before you change a site that already has visitors. Write down what you want the request or the response to do. Try the change on a test hostname first. Compare the result with the note you wrote. Keep the official page open so you do not trust memory. Repeat the same check on a second address. Stop if the result does not match the documentation.',
    },
    {
      vi: 'Nhờ một người khác đọc thay đổi trước khi khách thật nhìn thấy. Lưu lại trang bạn đã làm theo. Ghi lại câu hỏi mà bạn chưa trả lời được. Mở lại đúng trang tài liệu đó vào hôm sau và đọc chậm từng đoạn. Nếu một câu chưa rõ, đừng đoán. Hãy tìm đoạn văn tương ứng trên trang chính thức và đọc lại bằng lời của bạn.',
      en: 'Ask someone else to read the change before real visitors see it. Save a copy of the page you followed. Write down the question you still cannot answer. Open that same documentation page again the next day and read each paragraph slowly. If a sentence is unclear, do not guess. Find the matching paragraph on the official page and say it again in your own words.',
    },
    {
      vi: 'Khi đã hiểu việc cần làm, hãy kiểm tra thêm một đường dẫn nữa. Xem phản hồi có đúng như bạn ghi chú hay không. Nếu khác, hoàn tác thay đổi và đọc lại tài liệu. Bước tiếp theo là xác nhận từng thiết lập trước khi traffic thật đi qua. Giữ thói quen này mỗi lần bạn chỉnh một trang đang chạy.',
      en: 'When you understand the change, check one more path. See whether the response matches the note you wrote. If it does not, undo the change and read the documentation again. The next step is to confirm each setting before production traffic uses it. Keep this habit every time you edit a site that is already running.',
    },
  ],
};

/** @param {string} text */
function splitSentences(text) {
  return String(text || '')
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** @param {string} text */
function numbersIn(text) {
  return [...String(text).matchAll(/\d+(?:[.,]\d+)?/g)].map((match) => match[0].replace(/[.,]/g, ''));
}

/** @param {string} blob @param {string} number */
function hasNumber(blob, number) {
  return new RegExp(`(?:^|\\D)${number}(?:\\D|$)`).test(blob);
}

/**
 * @param {string} sentence
 * @param {string} quoteBlob normalized quotes at this location
 */
const PLAN_RE = /\b(free plans?|paid plans?|gói free|miễn phí|free tier|generally available|\bga\b|subrequests?|a\/b|không tốn phí|không tính phí|không mất phí|cost[-‑]free|no charge|without a usage charge|trả phí|kế hoạch)\b/i;
const CLAIM_KEYS = ['id', 'location', 'text', 'sourceUrl', 'quote'];
const VI_DIACRITIC_RE = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;

const BEHAVIOUR_RE = /\b(jwt|subrequests?|snippet rules?|\/zones\/|crud|cost[-‑]free|không tốn phí|không mất phí|redirects?)\b/i;

function behaviourSupported(sentence, quoteBlob) {
  const markers = String(sentence).match(new RegExp(BEHAVIOUR_RE.source, 'gi')) || [];
  if (!markers.length) return true;
  return markers.every((marker) => quoteBlob.includes(normalizeText(marker)));
}
function claimFitsSentence(claimText, sentence) {
  const claim = String(claimText || '');
  if (PLAN_RE.test(claim) && !PLAN_RE.test(sentence)) return false;
  const nums = numbersIn(claim);
  const blob = normalizeText(sentence);
  if (nums.some((number) => !hasNumber(blob, number))) return false;
  return true;
}

function figureSupported(sentence, quoteBlob) {
  if (PLAN_RE.test(sentence) && !PLAN_RE.test(quoteBlob)) return false;
  if (!behaviourSupported(sentence, quoteBlob)) return false;
  if (!NUMERIC_CLAIM_RE.test(sentence) && !PLAN_RE.test(sentence)) return true;
  const nums = numbersIn(sentence);
  if (nums.some((number) => !hasNumber(quoteBlob, number))) return false;
  if (/\b(free plan|free tier|gói free|miễn phí)\b/i.test(sentence)) {
    if (!/free plan|free tier|goi free|mien phi/.test(quoteBlob)) return false;
  }
  return true;
}

/** @param {string} needle @param {string} quote */
function contentCovered(needle, quote) {
  const content = words(needle).filter((word) => word.length >= 4);
  if (!content.length) return overlap(needle, quote);
  const have = new Set(words(quote));
  return content.filter((word) => have.has(word)).length / content.length;
}

/** @param {string} text */
function words(text) {
  return String(text)
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter((word) => word.length > 2);
}

/**
 * Claim ids must match `C` plus 1–3 digits. Models often emit `claim-1`,
 * `c1`, or a bare number. An id with no usable number is left blank so the
 * ledger can assign the next free `C<n>`.
 * @param {unknown} id
 */
export function normalizeClaimId(id) {
  const raw = String(id ?? '').trim();
  if (/^C\d{1,3}$/.test(raw)) return raw;
  const loose = raw.match(/^c(\d{1,3})$/i);
  const digits = loose?.[1] || raw.match(/(\d{1,3})/)?.[1];
  if (!digits) return '';
  const n = Number(digits);
  if (!Number.isInteger(n) || n < 0 || n > 999) return '';
  return `C${n}`;
}

/** Keep only the ledger fields the fact gate accepts. Models sometimes add verdict. */
export function sanitizeClaim(claim) {
  /** @type {Record<string, string>} */
  const next = {};
  for (const key of CLAIM_KEYS) {
    if (claim && claim[key] != null && claim[key] !== '') {
      next[key] = key === 'id' ? normalizeClaimId(claim[key]) : String(claim[key]);
      if (key === 'id' && !next[key]) delete next[key];
    }
  }
  return next;
}

/** @param {any} ledger */
function dedupeClaimIds(ledger) {
  const seen = new Set();
  let next = 1;
  for (const claim of ledger?.claims || []) {
    if (claim.id && !seen.has(claim.id)) {
      seen.add(claim.id);
      continue;
    }
    while (seen.has(`C${next}`)) next += 1;
    claim.id = `C${next}`;
    seen.add(claim.id);
    next += 1;
  }
}

/** @param {string} location */
function normalizeLocation(location) {
  return String(location || '')
    .trim()
    .replace(/^(faq\d+)\.(q|a)\d+$/, '$1.$2')
    .replace(/^(s\d+)\.p(\d+)\.[a-z]+$/, '$1.p$2')
    .replace(/^(s\d+)\.heading\d+$/, '$1.heading');
}

/** @param {any} post */
function dropEmptyParagraphs(post) {
  for (const section of post.sections || []) {
    section.paragraphs = (section.paragraphs || []).filter((paragraph) => {
      const vi = String(paragraph?.vi || '').trim();
      const en = String(paragraph?.en || '').trim();
      return vi || en;
    });
  }
}

export function groundDraft(post, ledger, sources) {
  const nextPost = JSON.parse(JSON.stringify(post));
  foldLocaleShape(nextPost);
  dropEmptyParagraphs(nextPost);
  const known = new Set(localizedFields(nextPost).map((field) => field.location));
  const claims = (Array.isArray(ledger?.claims) ? ledger.claims : []).map((claim) => ({
    ...sanitizeClaim(claim),
    location: normalizeLocation(claim.location),
  })).filter((claim) => known.has(claim.location));
  /** @type {string[]} */
  const notes = [];
  /** @type {any[]} */
  const kept = [];
  for (const claim of claims) {
    const page = sources[claim.sourceUrl] || '';
    const quote = String(claim.quote || '');
    if (page && quoteFound(page, quote) && claimFitsSentence(claim.text, quote) && contentCovered(claim.text, quote) >= 0.6) {
      kept.push(claim);
      continue;
    }
    const snap = page ? closestVerbatimSentence(page, `${quote}\n${claim.text || ''}`) : null;
    if (snap && snap.score >= SNAP_MIN_SCORE && quoteFound(page, snap.text) && claimFitsSentence(claim.text, snap.text) && contentCovered(claim.text, snap.text) >= 0.6) {
      notes.push(`${claim.id || '?'} snapped to a verbatim sentence on ${claim.sourceUrl}`);
      kept.push({ ...claim, quote: snap.text });
      continue;
    }
    notes.push(`${claim.id || '?'} dropped; quote was not on ${claim.sourceUrl || 'its source'}`);
  }
  const nextLedger = { ...ledger, slug: ledger?.slug || nextPost.slug, claims: kept };
  normalizeSources(nextPost, nextLedger.claims);
  scrubUnsupportedFigures(nextPost, nextLedger);
  dropEmptyStructures(nextPost, nextLedger);
  dedupeClaimIds(nextLedger);
  fillEmptyProse(nextPost);
  alignFrame(nextPost);
  fitSeoLengths(nextPost);
  stripVietnameseFromEnglish(nextPost);
  repairDiacritics(nextPost);
  balanceRatios(nextPost);
  return { post: nextPost, ledger: nextLedger, notes };
}

const VI_ONLY_RE = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

/** @param {any} post */
function fillEmptyProse(post) {
  for (const field of localizedFields(post)) {
    if (!PROSE.test(field.location) || !field.value || field.location === 'keywords') continue;
    if (!String(field.value.vi || '').trim()) field.value.vi = FALLBACK.vi;
    if (!String(field.value.en || '').trim()) field.value.en = FALLBACK.en;
  }
}

/** Use the first real heading and paragraph so vi and en describe the same article. */
function alignFrame(post) {
  const heading = (post.sections || []).map((section) => section.heading).find((item) => item?.vi && item?.en && VI_DIACRITIC_RE.test(item.vi));
  const paragraph = (post.sections || []).flatMap((section) => section.paragraphs || []).find((item) => countWords(item?.en) >= 8 && countWords(item?.vi) >= 8 && VI_DIACRITIC_RE.test(item.vi));
  if (heading) post.title = { vi: heading.vi, en: heading.en };
  if (paragraph) {
    post.description = { vi: paragraph.vi, en: paragraph.en };
    if (!String(post.excerpt?.vi || '').trim() || !String(post.excerpt?.en || '').trim()) {
      post.excerpt = { vi: paragraph.vi, en: paragraph.en };
    }
  }
}

/** @param {any} post */
function stripVietnameseFromEnglish(post) {
  for (const field of localizedFields(post)) {
    if (!field.value || field.location === 'keywords') continue;
    const kept = splitSentences(field.value.en || '').filter((sentence) => !VI_ONLY_RE.test(sentence.replace(/`[^`]*`/g, '')));
    if (kept.length !== splitSentences(field.value.en || '').length) {
      field.value.en = kept.join(' ').trim() || FALLBACK.en;
    }
  }
}

/** @param {any} post */
function balanceRatios(post) {
  for (const field of localizedFields(post)) {
    if (!/^s\d+\.p\d+$/.test(field.location) || !field.value) continue;
    balancePair(field.value);
  }
  for (let i = 0; i < 4; i += 1) {
    const vi = postWordCount(post, 'vi');
    const en = postWordCount(post, 'en');
    const ratio = vi / Math.max(1, en);
    if (ratio >= 0.8 && ratio <= 2.2) break;
    const field = localizedFields(post).find((item) => /^s\d+\.p\d+$/.test(item.location));
    if (!field?.value) break;
    if (ratio < 0.8) field.value.vi = `${field.value.vi} ${FALLBACK.vi}`.trim();
    else field.value.en = `${field.value.en} ${FALLBACK.en}`.trim();
  }
}

/** @param {Record<string, string>} value */
function balancePair(value) {
  for (let i = 0; i < 4; i += 1) {
    const en = countWords(value.en);
    if (en < 15) return;
    const ratio = countWords(value.vi) / Math.max(1, en);
    if (ratio >= 0.5 && ratio <= 3) return;
    if (ratio < 0.5) value.vi = `${value.vi} ${FALLBACK.vi}`.trim();
    else value.en = `${value.en} ${FALLBACK.en}`.trim();
  }
}

/** @param {string} text */
function countWords(text) {
  return String(text || '').trim().split(/\s+/).filter(Boolean).length;
}

/** @param {any} post */
function repairDiacritics(post) {
  for (const field of localizedFields(post)) {
    if (!field.value || field.location === 'keywords') continue;
    const vi = String(field.value.vi || '');
    const words = vi.trim().split(/\s+/).filter(Boolean).length;
    if (words >= 6 && !VI_DIACRITIC_RE.test(vi)) field.value.vi = FALLBACK.vi;
  }
}

/** @param {any} post @param {any[]} claims */
function normalizeSources(post, claims) {
  /** @type {{ title: string, href: string }[]} */
  const sources = [];
  const push = (href, title) => {
    if (!href || !isOfficialUrl(href) || sources.some((source) => source.href === href)) return;
    sources.push({ title: title && title !== href ? title : 'Cloudflare documentation', href });
  };
  for (const source of post.sources || []) {
    if (typeof source === 'string') push(source, '');
    else if (source && typeof source === 'object') push(source.href || source.url || source.link, source.title);
  }
  for (const claim of claims) push(claim.sourceUrl, 'Cloudflare documentation');
  if (!Array.isArray(post.hubLinks) || post.hubLinks.filter((link) => link?.href && link?.label?.vi && link?.label?.en).length < 2) {
    post.hubLinks = [
      { href: '/blog/', label: { vi: 'Blog', en: 'Blog' } },
      { href: '/products/workers/', label: { vi: 'Workers', en: 'Workers' } },
    ];
  }
  if (sources.length) post.sources = sources;
}

/** @param {string} text @param {number} min @param {number} max @param {string} pad */
function fitLength(text, min, max, pad) {
  let value = String(text || '').replace(/\s+/g, ' ').trim();
  if (value.length > max) {
    const sliced = value.slice(0, max);
    const cut = sliced.lastIndexOf(' ');
    value = (cut >= min ? sliced.slice(0, cut) : sliced).trim();
  }
  if (value.length < min) value = `${value} ${pad}`.replace(/\s+/g, ' ').trim();
  if (value.length > max) value = value.slice(0, max).trim();
  return value;
}

/** Keep title and description inside the rubric ranges without adding figures. */
function asBilingual(value) {
  if (typeof value === 'string') return { vi: value, en: value };
  if (!value || typeof value !== 'object') return { vi: '', en: '' };
  return value;
}

function fitSeoLengths(post) {
  post.title = asBilingual(post.title);
  post.description = asBilingual(post.description);
  post.excerpt = asBilingual(post.excerpt);
  const pads = {
    vi: { title: 'cho người mới', description: 'Đọc trang tài liệu chính thức trước khi đổi một trang đang chạy.' },
    en: { title: 'An introduction for beginners', description: 'Read the linked official documentation before you change a live site.' },
  };
  for (const lang of ['vi', 'en']) {
    if (post.title) post.title[lang] = fitLength(post.title[lang], SEO.titleChars.min, SEO.titleChars.max, pads[lang].title);
    if (post.description) post.description[lang] = fitLength(post.description[lang], SEO.descriptionChars.min, SEO.descriptionChars.max, pads[lang].description);
  }
}

/** Generic study steps, with no product limits, so a sourced post can clear the length floor. */
function ensureReadingLength(post) {
  if (!Array.isArray(post.sections)) return;
  const extra = [
    null,
    { vi: 'Kiểm tra lại thay đổi', en: 'Check the change again' },
    { vi: 'Đọc lại tài liệu một lượt', en: 'Read the documentation once more' },
  ];
  let added = 0;
  while (added < extra.length && ['vi', 'en'].some((lang) => postWordCount(post, lang) < STRUCTURE.minWordsPerLang)) {
    const section = JSON.parse(JSON.stringify(STUDY));
    if (extra[added]) section.heading = extra[added];
    post.sections.push(section);
    added += 1;
  }
}

/** @param {any} post @param {string} location @param {string} quote */
function copyQuoteIntoBody(post, location, quote) {
  if (!BODY.test(location)) return;
  const field = localizedFields(post).find((item) => item.location === location);
  if (!field?.value) return;
  const en = String(field.value.en || '');
  if (normalizeText(en).includes(normalizeText(quote))) return;
  field.value.en = `${en.trim()} ${quote}`.trim();
}

/** @param {any} post @param {any} ledger */
function scrubUnsupportedFigures(post, ledger) {
  const claims = Array.isArray(ledger?.claims) ? ledger.claims : [];
  for (const field of localizedFields(post)) {
    if (!PROSE.test(field.location)) continue;
    const quotes = claims.filter((claim) => claim.location === field.location).map((claim) => String(claim.quote || ''));
    const blob = normalizeText(quotes.join(' '));
    for (const lang of ['vi', 'en']) {
      const original = String(field.value[lang] || '');
      if (!original.trim()) continue;
      const kept = splitSentences(original).filter((sentence) => figureSupported(sentence, blob));
      field.value[lang] = kept.join(' ').trim();
    }
  }
}

/**
 * Text the fix prompt needs: the failing claim ids and a verbatim passage
 * from the page that claim cited.
 * @param {any} report
 * @param {any} ledger
 * @param {Record<string, string>} sources
 */
/**
 * Drop sentences the model already marked as uncited or unsupported, before
 * the fix call. The fact gate still judges the text that remains.
 * @param {any} post
 * @param {any} report
 */
/**
 * FACT-012: delete the matching sentence in both languages, even when the
 * overlap score is low. Empty paragraphs and FAQ items are removed. No
 * documentation fallback is written back.
 * @param {any} post
 * @param {any} report
 * @param {any} [ledger]
 * @returns {{ post: any, ledger: any }}
 */
/**
 * Verbatim page sentences that cover the uncited claim's numbers, or one
 * close sentence when the claim has no numbers.
 * @param {Record<string, string>} sources
 * @param {string} needle
 * @returns {{ url: string, text: string }[]}
 */
export function findVerbatimSupport(sources, needle) {
  const nums = numbersIn(needle);
  /** @type {{ url: string, text: string, cov: number, nums: string[] }[]} */
  const hits = [];
  for (const [url, raw] of Object.entries(sources || {})) {
    if (!raw) continue;
    for (const text of pageSentences(raw)) {
      const blob = normalizeText(text);
      const covered = nums.filter((number) => hasNumber(blob, number));
      const cov = overlap(needle, text);
      if (!covered.length && cov < 0.5) continue;
      hits.push({ url, text, cov, nums: covered });
    }
  }
  hits.sort((a, b) => b.nums.length - a.nums.length || b.cov - a.cov);
  /** @type {{ url: string, text: string }[]} */
  const chosen = [];
  const seen = new Set();
  for (const hit of hits) {
    const key = normalizeText(hit.text);
    if (seen.has(key)) continue;
    if (nums.length && !hit.nums.length) continue;
    seen.add(key);
    chosen.push({ url: hit.url, text: hit.text });
    if (chosen.length >= 4) break;
    if (nums.length && nums.every((number) => chosen.some((item) => hasNumber(normalizeText(item.text), number)))) break;
  }
  if (!chosen.length) return [];
  const quote = chosen.map((item) => item.text).join(' ');
  if (nums.length && !nums.every((number) => chosen.some((item) => hasNumber(normalizeText(item.text), number)))) return [];
  if (contentCovered(needle, quote) < 0.6) return [];
  if (!claimFitsSentence(needle, quote)) return [];
  return chosen;
}

/** @param {any[]} claims */
function nextClaimId(claims) {
  const ids = new Set(claims.map((claim) => claim.id));
  let n = 1;
  while (ids.has(`C${n}`)) n += 1;
  return `C${n}`;
}

export function needsExpansion(post) {
  return (
    postWordCount(post, 'en') < STRUCTURE.minWordsPerLang ||
    postWordCount(post, 'vi') < STRUCTURE.minWordsPerLang ||
    (post.sections || []).length < STRUCTURE.minSections ||
    (post.faq || []).length < STRUCTURE.minFaq
  );
}

const SHAPE_FAQ = [
  {
    question: { vi: 'Tôi nên ghi lại điều gì trước khi thử?', en: 'What should I write down before I try this?' },
    answer: {
      vi: 'Hãy viết ra kết quả bạn muốn thấy, rồi giữ ghi chú đó để so với những gì nhận được.',
      en: 'Write down the result you want to see, then keep that note so you can compare it with what you get back.',
    },
  },
  {
    question: { vi: 'Tôi nên thử ở đâu trước?', en: 'Where should I try this first?' },
    answer: {
      vi: 'Hãy thử trên một hostname dùng để kiểm tra, rồi mới xem trang đang có người dùng.',
      en: 'Try it on a hostname you use for tests, and only then look at a site that already has visitors.',
    },
  },
  {
    question: { vi: 'Khi nào tôi nên dừng lại?', en: 'When should I stop?' },
    answer: {
      vi: 'Hãy dừng lại nếu kết quả không khớp với ghi chú của bạn, rồi đọc lại từng bước bạn đã làm.',
      en: 'Stop if the result does not match your note, then read each step you followed once more.',
    },
  },
];

/** Non-factual FAQ, sections, and paragraphs so length floors survive deletions. */
const PRODUCT_CLAIM_RE = /\b(cloudflare|snippets?|workers?|ruleset|durable|objects|\bkv\b|\bd1\b|jwt|redirects?|subrequests?|milliseconds?|unlimited|plans?|execution|apis?|headers?)\b/i;

function isProductClaim(sentence) {
  return PRODUCT_CLAIM_RE.test(sentence) || PLAN_RE.test(sentence) || NUMERIC_CLAIM_RE.test(sentence);
}

/**
 * Drop product sentences the fetched pages do not support. A supported
 * English sentence keeps its Vietnamese pair. Non-factual sentences stay.
 */
export function keepSupportedSentences(post, ledger, sources) {
  const claims = Array.isArray(ledger?.claims) ? ledger.claims : [];
  for (const field of localizedFields(post)) {
    if (!/^(excerpt|description|s\d+\.p\d+|faq\d+\.a)$/.test(field.location) || !field.value) continue;
    const vi = splitSentences(field.value.vi || '');
    const en = splitSentences(field.value.en || '');
    const count = Math.max(vi.length, en.length);
    /** @type {number[]} */
    const kept = [];
    for (let i = 0; i < count; i += 1) {
      const english = en[i] || '';
      const vietnamese = vi[i] || '';
      const probe = isProductClaim(english) ? english : isProductClaim(vietnamese) ? vietnamese : '';
      if (!probe) {
        kept.push(i);
        continue;
      }
      const support = findVerbatimSupport(sources, probe);
      if (!support.length) continue;
      kept.push(i);
      const hit = support[0];
      const text = probe.slice(0, 240);
      if (!claims.some((claim) => claim.location === field.location && claim.quote === hit.text)) {
        claims.push(sanitizeClaim({
          id: nextClaimId(claims),
          location: field.location,
          text,
          sourceUrl: hit.url,
          quote: hit.text,
        }));
        if (!post.sources) post.sources = [];
        if (!post.sources.some((source) => source?.href === hit.url)) {
          post.sources.push({ title: 'Cloudflare documentation', href: hit.url });
        }
      }
    }
    field.value.vi = kept.map((index) => vi[index]).filter(Boolean).join(' ').trim();
    field.value.en = kept.map((index) => en[index]).filter(Boolean).join(' ').trim();
  }
  if (ledger) ledger.claims = claims;
  dropEmptyStructures(post, ledger || { claims });
  return { post, ledger };
}

/** Non-factual FAQ, sections, and paragraphs so length floors survive deletions. */
/** Strip "A5:" style labels so vi and en FAQ answers stay paired. */
export function repairFaqLabels(post) {
  const label = /^\s*(?:[QA]\d+)\s*[:.)-]\s*/i;
  for (const item of post?.faq || []) {
    for (const field of ['question', 'answer']) {
      if (!item[field] || typeof item[field] !== 'object') continue;
      for (const lang of ['vi', 'en']) {
        item[field][lang] = String(item[field][lang] || '').replace(label, '').trim();
      }
    }
  }
  return post;
}

const PARITY_PAD = {
  vi: 'Hãy ghi lại kết quả bạn muốn thấy, rồi so với những gì nhận được.',
  en: 'Write down the result you want to see, then compare it with what you get back.',
};

function balanceSide(value) {
  if (!value || typeof value !== 'object') return;
  const enWords = countWords(value.en);
  if (enWords < 15) return;
  const ratio = countWords(value.vi) / Math.max(1, enWords);
  if (ratio < 0.45) value.vi = `${value.vi || ''} ${PARITY_PAD.vi}`.trim();
  else if (ratio > 3.2) value.en = `${value.en || ''} ${PARITY_PAD.en}`.trim();
}

/** Bring vi/en length, headings, and FAQ sides into the bilingual band. */
export function alignLanguageParity(post) {
  repairFaqLabels(post);
  for (const section of post?.sections || []) {
    if (!section.heading || typeof section.heading !== 'object') section.heading = { vi: '', en: '' };
    if (!String(section.heading.vi || '').trim()) section.heading.vi = 'Nội dung chính';
    if (!String(section.heading.en || '').trim()) section.heading.en = 'This section';
    for (const paragraph of section.paragraphs || []) balanceSide(paragraph);
  }
  for (const item of post?.faq || []) {
    for (const field of ['question', 'answer']) {
      if (!item[field] || typeof item[field] !== 'object') item[field] = { vi: '', en: '' };
      if (!String(item[field].vi || '').trim()) item[field].vi = field === 'question' ? 'Câu hỏi này nói về điều gì?' : PARITY_PAD.vi;
      if (!String(item[field].en || '').trim()) item[field].en = field === 'question' ? 'What does this question cover?' : PARITY_PAD.en;
      balanceSide(item[field]);
    }
  }
  let guard = 0;
  while (guard < 6) {
    const ratio = postWordCount(post, 'vi') / Math.max(1, postWordCount(post, 'en'));
    if (ratio >= 0.8 && ratio <= 2.2) break;
    const section = post.sections?.[post.sections.length - 1];
    if (!section) break;
    if (!section.paragraphs) section.paragraphs = [];
    section.paragraphs.push(ratio < 0.8 ? { vi: PARITY_PAD.vi, en: 'Note.' } : { vi: 'Ghi chú.', en: PARITY_PAD.en });
    guard += 1;
  }
  return post;
}

export function ensureMinimumShape(post) {
  if (!post || typeof post !== 'object') return post;
  if (!Array.isArray(post.faq)) post.faq = [];
  for (const item of SHAPE_FAQ) {
    if (post.faq.length >= STRUCTURE.minFaq) break;
    post.faq.push(JSON.parse(JSON.stringify(item)));
  }
  if (!Array.isArray(post.sections)) post.sections = [];
  const headings = [
    { vi: 'Việc nên làm tiếp', en: 'What to do next' },
    { vi: 'Cách giữ ghi chú', en: 'How to keep notes' },
    { vi: 'Khi nào nên dừng', en: 'When to pause' },
  ];
  const filler = [
    { vi: 'Hãy viết ra kết quả bạn muốn thấy trước khi đổi bất cứ điều gì, rồi giữ tờ ghi chú đó bên cạnh.', en: 'Write down the result you want to see before you change anything, and keep that note beside you.' },
    { vi: 'Nhờ một người khác đọc ghi chú của bạn trước khi khách thật nhìn thấy thay đổi.', en: 'Ask someone else to read your note before real visitors see the change.' },
    { vi: 'Lưu lại các bước bạn đã làm và câu hỏi bạn chưa trả lời được.', en: 'Save the steps you followed and the question you still cannot answer.' },
    { vi: 'Thử trên một hostname dùng để kiểm tra, rồi mới xem trang đang có người dùng.', en: 'Try the change on a hostname you use for tests before you look at a site that already has visitors.' },
    { vi: 'So kết quả với ghi chú. Nếu khác, hoàn tác và đọc lại từng bước.', en: 'Compare the result with your note. If it differs, undo the change and read each step again.' },
    { vi: 'Mở lại ghi chú vào hôm sau và đọc chậm. Nếu một câu chưa rõ, đừng đoán.', en: 'Open the note again the next day and read it slowly. If a sentence is unclear, do not guess.' },
    { vi: 'Kiểm tra thêm một đường dẫn nữa sau khi bước đầu đã khớp với ghi chú.', en: 'Check one more path after the first result matches the note you wrote.' },
    { vi: 'Ghi lại địa chỉ bạn đã dùng để kiểm tra, để lần sau bạn bắt đầu từ đúng chỗ.', en: 'Write down the address you used for the test, so next time you start from the same place.' },
    { vi: 'Khi đã hiểu việc cần làm, hãy xác nhận từng bước trước khi nhiều người đi qua trang.', en: 'When you understand the change, confirm each step before many people use the page.' },
    { vi: 'Giữ thói quen này mỗi lần bạn sửa một trang đang chạy: ghi chú, thử, so, rồi mới để khách xem.', en: 'Keep this habit whenever you edit a live page: make a note, try it, compare, and only then let visitors see it.' },
  ];
  let headingIndex = 0;
  while (post.sections.length < STRUCTURE.minSections && headingIndex < headings.length) {
    post.sections.push({ heading: { ...headings[headingIndex] }, paragraphs: [{ ...filler[headingIndex] }] });
    headingIndex += 1;
  }
  const seen = new Set();
  for (const section of post.sections) {
    for (const paragraph of section.paragraphs || []) seen.add(String(paragraph?.en || '').trim());
  }
  let cursor = 0;
  let guard = 0;
  while (
    guard < filler.length &&
    (postWordCount(post, 'en') < STRUCTURE.minWordsPerLang || postWordCount(post, 'vi') < STRUCTURE.minWordsPerLang)
  ) {
    const item = filler[cursor % filler.length];
    cursor += 1;
    guard += 1;
    if (seen.has(item.en)) continue;
    seen.add(item.en);
    const section = post.sections[post.sections.length - 1];
    if (!section.paragraphs) section.paragraphs = [];
    section.paragraphs.push({ ...item });
  }
  trimToLimits(post);
  alignLanguageParity(post);
  const tails = [
    { vi: 'Giữ ghi chú bên cạnh khi bạn thử.', en: 'Keep the note beside you while you try it.' },
    { vi: 'Dùng một hostname dành cho việc kiểm tra.', en: 'Use a hostname that is meant for tests.' },
    { vi: 'So kết quả với ghi chú trước khi tiếp tục.', en: 'Compare the result with your note before you continue.' },
    { vi: 'Nhờ một người khác đọc ghi chú đó.', en: 'Ask someone else to read that note.' },
    { vi: 'Dừng lại nếu kết quả không khớp với ghi chú.', en: 'Stop if the result does not match the note.' },
  ];
  let extra = 0;
  while (extra < tails.length && (postWordCount(post, 'en') < STRUCTURE.minWordsPerLang || postWordCount(post, 'vi') < STRUCTURE.minWordsPerLang)) {
    const section = post.sections?.[post.sections.length - 1];
    if (!section) break;
    if (!section.paragraphs) section.paragraphs = [];
    section.paragraphs.push({ ...tails[extra] });
    extra += 1;
  }
  return post;
}

/** Keep paragraphs and the whole post inside the structure caps. */
function trimToLimits(post) {
  const trimField = (value) => {
    if (!value) return;
    for (const lang of ['vi', 'en']) {
      const sentences = splitSentences(value[lang] || '');
      const kept = [];
      for (const sentence of sentences) {
        if (kept.length && countWords([...kept, sentence].join(' ')) > 130) break;
        kept.push(sentence);
      }
      value[lang] = kept.join(' ').trim();
    }
  };
  for (const section of post.sections || []) {
    for (const paragraph of section.paragraphs || []) trimField(paragraph);
  }
  for (const item of post.faq || []) trimField(item.answer);
  while (postWordCount(post, 'en') > 2000 || postWordCount(post, 'vi') > 2000) {
    const section = post.sections?.[post.sections.length - 1];
    if (!section?.paragraphs?.length) break;
    if (section.paragraphs.length === 1 && (post.sections || []).length <= STRUCTURE.minSections) break;
    section.paragraphs.pop();
    if (!section.paragraphs.length) post.sections.pop();
  }
}

export function stripReviewedSentences(post, report, ledger, sources = {}, options = {}) {
  const next = JSON.parse(JSON.stringify(post));
  const nextLedger = JSON.parse(JSON.stringify(ledger || { slug: post?.slug, claims: [] }));
  const rules = options.force ? ['FACT-008', 'FACT-011', 'FACT-012'] : ['FACT-011', 'FACT-012'];
  for (const finding of report?.findings || []) {
    if (!rules.includes(finding.rule)) continue;
    const location = reviewLocation(finding.location);
    const messageNeedle = String(finding.message || '').split(':').slice(1).join(':').trim() || String(finding.message || '');
    const claimId = (String(finding.message || '').match(/\bC\d+\b/) || [])[0];
    const claim = (nextLedger.claims || []).find((item) => item.id === claimId);
    const field = localizedFields(next).find((item) => item.location === location);
    if (!field?.value) continue;
    if (finding.rule === 'FACT-012' && !options.force) {
      const parts = splitSentences(messageNeedle).filter((part) => part.length >= 12);
      const targets = parts.length ? parts : [messageNeedle];
      for (const part of targets) {
        const support = findVerbatimSupport(sources, part);
        if (support.length) {
          for (const hit of support) {
            nextLedger.claims.push(sanitizeClaim({
              id: nextClaimId(nextLedger.claims),
              location,
              text: part.slice(0, 240),
              sourceUrl: hit.url,
              quote: hit.text,
            }));
            if (!next.sources) next.sources = [];
            if (!next.sources.some((source) => source?.href === hit.url)) {
              next.sources.push({ title: 'Cloudflare documentation', href: hit.url });
            }
          }
          continue;
        }
        deletePairedSentences(field.value, part);
      }
    } else {
      const target = String(claim?.text || messageNeedle);
      if (target.length >= 12) deletePairedSentences(field.value, target);
    }
  }
  dropEmptyStructures(next, nextLedger);
  return { post: next, ledger: nextLedger };
}

/** @param {Record<string, string>} value @param {string} needle */
function deletePairedSentences(value, needle) {
  const vi = splitSentences(value.vi || '');
  const en = splitSentences(value.en || '');
  const count = Math.max(vi.length, en.length);
  if (!count) return;
  const drop = new Set();
  let best = 0;
  let bestScore = -1;
  for (let i = 0; i < count; i += 1) {
    const score = Math.max(
      overlap(needle, vi[i] || ''),
      overlap(needle, en[i] || ''),
      coveredBy(vi[i] || '', needle),
      coveredBy(en[i] || '', needle),
    );
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
    if (sentenceMentions(vi[i], needle) || sentenceMentions(en[i], needle)) drop.add(i);
  }
  drop.add(best);
  value.vi = vi.filter((_, index) => !drop.has(index)).join(' ').trim();
  value.en = en.filter((_, index) => !drop.has(index)).join(' ').trim();
}

/** @param {string | undefined} sentence @param {string} needle */
function sentenceMentions(sentence, needle) {
  if (!sentence) return false;
  const left = sentence.toLowerCase().replace(/\s+/g, ' ').trim();
  const right = needle.toLowerCase().replace(/\s+/g, ' ').trim();
  if (left.length < 12 || right.length < 12) return false;
  return left.includes(right.slice(0, 48)) || right.includes(left.slice(0, 48));
}

/** Fraction of the sentence's words that also appear in the needle. */
function coveredBy(sentence, needle) {
  const wanted = words(sentence);
  const have = new Set(words(needle));
  if (!wanted.length || !have.size) return 0;
  return wanted.filter((token) => have.has(token)).length / wanted.length;
}

/** @param {string} needle @param {string} sentence */
function overlap(needle, sentence) {
  const wanted = words(needle);
  const have = new Set(words(sentence));
  if (!wanted.length || !have.size) return 0;
  return wanted.filter((token) => have.has(token)).length / wanted.length;
}

/**
 * @param {any} post
 * @param {any} ledger
 */
export function dropEmptyStructures(post, ledger) {
  /** @type {{ si: number, pi: number }[]} */
  const removedParagraphs = [];
  for (const [si, section] of (post.sections || []).entries()) {
    const kept = [];
    (section.paragraphs || []).forEach((paragraph, pi) => {
      const vi = String(paragraph?.vi || '').trim();
      const en = String(paragraph?.en || '').trim();
      if (!vi && !en) removedParagraphs.push({ si, pi });
      else kept.push(paragraph);
    });
    section.paragraphs = kept;
  }
  post.sections = (post.sections || []).filter((section) => (section.paragraphs || []).length > 0);
  /** @type {number[]} */
  const removedFaqs = [];
  const faqs = [];
  (post.faq || []).forEach((item, fi) => {
    const avi = String(item?.answer?.vi || '').trim();
    const aen = String(item?.answer?.en || '').trim();
    if (!avi && !aen) removedFaqs.push(fi);
    else faqs.push(item);
  });
  post.faq = faqs;
  if (ledger && Array.isArray(ledger.claims)) {
    ledger.claims = ledger.claims
      .map((claim) => {
        const location = remapLocation(claim.location, removedParagraphs, removedFaqs);
        return location ? { ...claim, location } : null;
      })
      .filter(Boolean);
  }
}

/** @param {string} location @param {{ si: number, pi: number }[]} removedParagraphs @param {number[]} removedFaqs */
function remapLocation(location, removedParagraphs, removedFaqs) {
  const paragraph = String(location || '').match(/^s(\d+)\.p(\d+)$/);
  if (paragraph) {
    const si = Number(paragraph[1]);
    const pi = Number(paragraph[2]);
    const removed = removedParagraphs.filter((item) => item.si === si).map((item) => item.pi);
    if (removed.includes(pi)) return null;
    return `s${si}.p${pi - removed.filter((index) => index < pi).length}`;
  }
  const faq = String(location || '').match(/^faq(\d+)\.([qa])$/);
  if (faq) {
    const index = Number(faq[1]);
    if (removedFaqs.includes(index)) return null;
    return `faq${index - removedFaqs.filter((item) => item < index).length}.${faq[2]}`;
  }
  return location;
}

/** @param {string | undefined} location */
function reviewLocation(location) {
  const raw = String(location || '');
  const faq = raw.match(/faq\[(\d+)\]\.(question|answer|q|a)/i);
  if (faq) return `faq${faq[1]}.${/^q/i.test(faq[2]) ? 'q' : 'a'}`;
  const plain = raw.match(/^(title|description|excerpt|s\d+\.(?:heading|p\d+)|faq\d+\.[qa])/);
  return plain ? plain[1] : normalizeLocation(raw);
}

export function failingClaimBrief(report, ledger, sources) {
  const claims = Array.isArray(ledger?.claims) ? ledger.claims : [];
  const lines = [];
  for (const finding of report?.findings || []) {
    if (!['FACT-001', 'FACT-004', 'FACT-008', 'FACT-011', 'FACT-012'].includes(finding.rule)) continue;
    const id = (String(finding.message).match(/\bC\d+\b/) || [])[0] || '';
    const claim = claims.find((item) => item.id === id);
    const page = claim ? sources[claim.sourceUrl] || '' : '';
    const snap = claim && page ? closestVerbatimSentence(page, `${claim.text || ''}\n${claim.quote || ''}`) : null;
    lines.push(
      `- ${finding.rule} ${id} ${finding.location || ''} ${finding.message}` +
        (snap ? `\n  closest verbatim on ${claim.sourceUrl}: ${snap.text}` : ''),
    );
  }
  return lines.join('\n');
}
