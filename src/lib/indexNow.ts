const INDEXNOW_KEY = 'e09704671d6c4a35a2df317daf83f938';
const INDEXNOW_HOST = 'nochemadridpress.com';
const INDEXNOW_KEY_LOCATION = `https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`;

/**
 * Submits one or more public URLs to IndexNow (Bing, ChatGPT Search, Yandex, Seznam, Naver).
 */
export async function submitUrlsToIndexNow(urls: string[]): Promise<{ ok: boolean; status: number; submitted: number }> {
  const cleanUrls = Array.from(new Set(urls.filter((u) => typeof u === 'string' && u.startsWith(`https://${INDEXNOW_HOST}`))));
  if (cleanUrls.length === 0) {
    return { ok: false, status: 400, submitted: 0 };
  }

  try {
    const res = await fetch('https://api.indexnow.org/IndexNow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: INDEXNOW_HOST,
        key: INDEXNOW_KEY,
        keyLocation: INDEXNOW_KEY_LOCATION,
        urlList: cleanUrls.slice(0, 10000),
      }),
    });
    console.log(`[IndexNow] Submitted ${cleanUrls.length} URL(s) -> HTTP ${res.status}`);
    return { ok: res.ok, status: res.status, submitted: cleanUrls.length };
  } catch (err) {
    console.warn('[IndexNow] Error submitting URLs:', err);
    return { ok: false, status: 500, submitted: 0 };
  }
}
