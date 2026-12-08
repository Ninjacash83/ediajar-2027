import { getDirectImageUrl } from './utils';

/**
 * Bungkus URL gambar dengan CORS proxy agar bisa di-capture oleh html2canvas.
 * images.weserv.nl adalah image proxy gratis yang mendukung CORS header.
 */
export function getCorsProxyUrl(url) {
  if (!url) return url;
  const direct = getDirectImageUrl(url);
  if (direct.startsWith('data:')) return direct;
  return `https://images.weserv.nl/?url=${encodeURIComponent(direct.replace(/^https?:\/\//, ''))}`;
}