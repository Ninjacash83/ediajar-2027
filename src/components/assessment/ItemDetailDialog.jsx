import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ratio } from '@/lib/assessment/analysis';

const stripHtml = (html) => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').trim();

const statusColor = (status) => {
  if (status === 'KUNCI') return 'bg-green-100 text-green-700 border-green-300';
  if (status === 'BAIK') return 'bg-slate-100 text-slate-600 border-slate-300';
  if (status === 'TIDAK BERFUNGSI') return 'bg-red-100 text-red-700 border-red-300';
  return 'bg-amber-100 text-amber-700 border-amber-300';
};

export default function ItemDetailDialog({ open, onOpenChange, item, exam }) {
  if (!item) return null;

  const info = [
    ['Jumlah benar', `${item.benar} siswa`],
    ['Jumlah salah', `${item.salah} siswa`],
    ['Indeks kesukaran (P)', `${ratio(item.p)} — ${item.kategoriKesukaran}`],
    ['Daya pembeda (D)', `${ratio(item.d)} — ${item.kategoriDayaPembeda}`],
    ['Kelompok atas benar', `${item.upperCorrect} dari ${item.groupSize} siswa`],
    ['Kelompok bawah benar', `${item.lowerCorrect} dari ${item.groupSize} siswa`],
    ['Korelasi validitas (r)', ratio(item.r)],
    ['t hitung', ratio(item.tValue, 2)],
    ['Status validitas', item.validity],
    ['Rekomendasi', item.recommendation],
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[720px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-emerald-700">
            Detail Analisis Soal No. {item.nomor} — {exam?.judul_ujian || ''}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div className="border rounded-lg p-3 bg-slate-50">
            <p className="text-xs font-semibold text-gray-500 mb-1">Teks Soal ({item.tipe})</p>
            <p className="whitespace-pre-line text-gray-800">{stripHtml(item.pertanyaan) || '-'}</p>
          </div>

          {item.options.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-gray-500">Pilihan Jawaban & Distribusi</p>
              {item.options.map((o) => (
                <div key={o.letter} className={`border rounded-lg p-2 ${o.isKey ? 'border-green-400 bg-green-50' : 'border-gray-200'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-gray-800"><b>{o.letter}.</b> {stripHtml(o.text)}</p>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-gray-600">{o.count} ({o.percent.toFixed(1)}%)</span>
                      <Badge variant="outline" className={`text-[10px] ${statusColor(o.status)}`}>{o.status}</Badge>
                    </div>
                  </div>
                  <div className="h-1.5 bg-gray-200 rounded mt-1 overflow-hidden">
                    <div className={`h-full ${o.isKey ? 'bg-green-500' : 'bg-slate-400'}`} style={{ width: `${Math.min(o.percent, 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          <table className="w-full text-xs border-collapse">
            <tbody>
              {info.map(([label, value]) => (
                <tr key={label} className="border-b last:border-0">
                  <td className="py-1.5 pr-3 text-gray-500 w-1/2">{label}</td>
                  <td className="py-1.5 font-semibold text-gray-800">{value}</td>
                </tr>
              ))}
              <tr className="border-b last:border-0">
                <td className="py-1.5 pr-3 text-gray-500">Kunci jawaban</td>
                <td className="py-1.5 font-semibold text-gray-800">{item.kunci || '-'}</td>
              </tr>
            </tbody>
          </table>

          <div className="border rounded-lg p-3 bg-blue-50 text-xs text-blue-800">
            <p className="font-semibold mb-1">Rekomendasi perbaikan</p>
            {item.recommendation === 'DIPERTAHANKAN' && <p>Butir soal berkualitas baik. Pertahankan dan simpan ke bank soal untuk digunakan kembali.</p>}
            {item.recommendation === 'DIREVISI' && <p>Tinjau kembali rumusan pertanyaan, pilihan pengecoh, atau tingkat kesukaran butir ini sebelum digunakan lagi.</p>}
            {item.recommendation === 'DIBUANG' && <p>Daya pembeda rendah/negatif. Ganti butir ini dengan soal baru yang lebih representatif.</p>}
            {item.recommendation === 'PERLU DITINJAU' && <p>Data jawaban belum memadai untuk menilai butir ini. Lakukan analisis ulang setelah ujian diikuti lebih banyak peserta.</p>}
            {item.recommendation === 'URAIAN' && <p>Soal uraian tidak dianalisis dengan rumus dikotomis. Lakukan penilaian rubrik secara manual.</p>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}