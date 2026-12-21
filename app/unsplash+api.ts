const API_URL = 'https://api.unsplash.com/search/photos';

export async function GET(request: Request) {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY;
  if (!accessKey) {
    return Response.json({ error: 'Image search is not configured on the server.' }, { status: 503 });
  }

  const query = new URL(request.url).searchParams.get('query')?.trim();
  if (!query || query.length > 120) {
    return Response.json({ error: 'A product name query is required.' }, { status: 400 });
  }

  try {
    const response = await fetch(`${API_URL}?query=${encodeURIComponent(query)}&per_page=10&orientation=squarish`, {
      headers: { Authorization: `Client-ID ${accessKey}`, 'Accept-Version': 'v1' },
    });
    if (!response.ok) {
      const retryAfter = response.headers.get('retry-after');
      return Response.json(
        { error: response.status === 429 ? 'Image search rate limit reached.' : 'Image search is temporarily unavailable.' },
        { status: response.status === 429 ? 429 : response.status >= 500 ? 502 : response.status, headers: retryAfter ? { 'Retry-After': retryAfter } : undefined },
      );
    }

    const payload = await response.json();
    const normalized = query.toLocaleLowerCase();
    const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const exactPattern = new RegExp(`(^|[^a-z])${escaped}(s)?($|[^a-z])`, 'i');
    const corePattern = new RegExp(`(^|[^a-z])${coreFor(normalized)}(s)?($|[^a-z])`, 'i');
    const exact = (payload.results || []).find((photo: any) => {
      const tags = (photo.tags || []).map((tag: any) => String(tag.title || '').toLocaleLowerCase());
      const description = `${photo.alt_description || ''} ${photo.description || ''}`.toLocaleLowerCase();
      return tags.some((tag: string) => exactPattern.test(tag) || corePattern.test(tag)) || exactPattern.test(description) || corePattern.test(description);
    });
    if (!exact?.urls?.regular || !exact?.user?.name || !exact?.user?.links?.html) {
      return Response.json({ error: 'No confidently matching product photo was found.' }, { status: 404 });
    }

    return Response.json({
      imageUrl: exact.urls.regular,
      photoPage: exact.links?.html || null,
      photographer: exact.user.name,
      photographerUrl: exact.user.links.html,
      unsplashUrl: 'https://unsplash.com',
    }, { headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800' } });
  } catch {
    return Response.json({ error: 'Unable to reach Unsplash right now.' }, { status: 502 });
  }
}

function coreFor(query: string) {
  return query.replace(/^(fresh|organic|classic|premium|local|everyday|farmhouse)\s+/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
