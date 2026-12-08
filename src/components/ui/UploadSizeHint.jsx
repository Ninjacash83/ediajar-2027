import React from 'react';
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { imageGuideText } from '@/lib/uploadGuidelines';

/**
 * Keterangan ukuran/format berkas di bawah kolom unggah.
 * guide: salah satu kunci di IMAGE_GUIDES, atau kirim text langsung.
 */
export default function UploadSizeHint({ guide, text, className }) {
  const content = text || imageGuideText(guide);
  if (!content) return null;

  return (
    <p className={cn('flex items-start gap-1 text-[11px] leading-relaxed text-gray-500', className)}>
      <Info className="mt-0.5 h-3 w-3 flex-shrink-0" />
      <span>{content}</span>
    </p>
  );
}