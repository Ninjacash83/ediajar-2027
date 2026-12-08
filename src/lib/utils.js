import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
} 


export const isIframe = window.self !== window.top;

/**
 * Konversi URL Google Drive menjadi direct image URL.
 * Mendukung berbagai format:
 *   https://drive.google.com/file/d/ABC123/view → https://drive.google.com/thumbnail?id=ABC123&sz=w500
 *   https://drive.google.com/d/ABC123/view
 *   https://drive.google.com/open?id=ABC123
 */
export function getDirectImageUrl(url) {
  if (!url) return url;
  if (typeof url !== 'string') return url;
  
  // Jika url sudah merupakan Google direct/thumbnail URL, kembalikan apa adanya
  if (url.includes('drive.google.com/uc?') || url.includes('drive.google.com/thumbnail?')) return url;
  
  // Google Drive: /file/d/FILE_ID/
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/);
  if (fileMatch) {
    return `https://drive.google.com/thumbnail?id=${fileMatch[1]}&sz=w500`;
  }
  
  // Google Drive: /d/FILE_ID/
  const dMatch = url.match(/drive\.google\.com\/d\/([^/?#]+)/);
  if (dMatch) {
    return `https://drive.google.com/thumbnail?id=${dMatch[1]}&sz=w500`;
  }
  
  // Google Drive: open?id=FILE_ID
  if (url.includes('drive.google.com/open')) {
    const openMatch = url.match(/[?&]id=([^&]+)/);
    if (openMatch) return `https://drive.google.com/thumbnail?id=${openMatch[1]}&sz=w500`;
  }
  
  return url;
}