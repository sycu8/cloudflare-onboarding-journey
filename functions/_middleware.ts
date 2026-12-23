/** Production hostname. Every other host (pages.dev, UAT, localhost) stays out of the index. */
const CANONICAL_HOST = 'onboarding.orangecloud.vn';

export const onRequest: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  if (url.pathname === '/best-practice' || url.pathname === '/best-practice/') {
    url.pathname = '/best-practices/';
    return Response.redirect(url.href, 301);
  }
  const response = await context.next();
  const host = url.hostname.toLowerCase();
  if (host === CANONICAL_HOST) return response;
  if (/noindex/i.test(response.headers.get('X-Robots-Tag') || '')) return response;

  try {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return response;
  } catch {
    const headers = new Headers(response.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }
};
