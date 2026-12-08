import React, { useMemo } from 'react';
import { renderMathInHtml } from '@/lib/cbt2/math';

/**
 * Menampilkan teks soal (HTML) dengan rumus KaTeX ikut dirender.
 * Rumus bisa berasal dari span terproteksi hasil editor atau penulisan $...$ / \(...\).
 */
export default function MathHtml({ html, className, dir, as = 'div' }) {
  const rendered = useMemo(() => renderMathInHtml(html), [html]);
  const Tag = as;
  return <Tag className={className} dir={dir} dangerouslySetInnerHTML={{ __html: rendered }} />;
}