export function isValidUrl(url: string): boolean {
  try {
    const urlObject = new URL(url);
    return urlObject.protocol === 'http:' || urlObject.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidShortUrl(shortUrl: string): boolean {
  return shortUrl.length >= 3 && shortUrl.length <= 50;
}
