import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function StatusCard({ result }) {
  const status = result.graduation?.status_kelulusan || (result.graduation ? 'LULUS' : null);
  const isTidakLulus = status === 'TIDAK LULUS';
  const isDitunda = status === 'DITUNDA';

  const bgColor = !result.graduation
    ? 'bg-gradient-to-r from-gray-400 to-gray-500'
    : isTidakLulus
    ? 'bg-gradient-to-r from-red-500 to-red-600'
    : isDitunda
    ? 'bg-gradient-to-r from-yellow-500 to-amber-500'
    : 'bg-gradient-to-r from-green-500 to-green-600';

  const Icon = !result.graduation || isTidakLulus ? XCircle : CheckCircle;
  const labelText = !result.graduation ? 'Belum Tercatat' : status;

  return (
    <Card className="shadow-xl border-0 overflow-hidden">
      <div className={`px-6 py-5 ${bgColor} text-white`}>
        <div className="flex items-center gap-3">
          <Icon className="w-10 h-10" />
          <div>
            <p className="text-white/80 text-sm">Status Kelulusan</p>
            <h2 className="text-2xl font-bold">{labelText}</h2>
          </div>
        </div>
      </div>
      <CardContent className="p-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Nama Siswa</p>
            <p className="font-semibold text-gray-800">{result.student.nama}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">NIS</p>
            <p className="font-semibold text-gray-800">{result.student.nis}</p>
          </div>
          {result.student.nisn && (
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">NISN</p>
              <p className="font-semibold text-gray-800">{result.student.nisn}</p>
            </div>
          )}
          {result.graduation && (
            <>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Tahun Ajaran</p>
                <p className="font-semibold text-gray-800">{result.graduation.tahun_ajaran}</p>
              </div>
              {result.graduation.tanggal_lulus && (
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Tanggal Lulus</p>
                  <p className="font-semibold text-gray-800">
                    {format(new Date(result.graduation.tanggal_lulus), 'dd MMMM yyyy', { locale: id })}
                  </p>
                </div>
              )}
              {result.graduation.predikat && (
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Predikat</p>
                  <Badge className="bg-green-100 text-green-800 font-semibold">{result.graduation.predikat}</Badge>
                </div>
              )}
              {result.graduation.rata_rata_nilai && (
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Rata-rata Nilai</p>
                  <p className="font-semibold text-gray-800">{result.graduation.rata_rata_nilai}</p>
                </div>
              )}
              {result.graduation.nomor_ijazah && (
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">No. Ijazah</p>
                  <p className="font-semibold text-gray-800">{result.graduation.nomor_ijazah}</p>
                </div>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}