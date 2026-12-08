import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { AlertTriangle, Calendar, FileText, Shield, User } from 'lucide-react';

const typeColors = {
  'Ringan': 'bg-yellow-100 text-yellow-700 border-yellow-300',
  'Sedang': 'bg-orange-100 text-orange-700 border-orange-300',
  'Berat': 'bg-red-100 text-red-700 border-red-300',
};

const typeLineColors = {
  'Ringan': 'border-yellow-400 bg-yellow-400',
  'Sedang': 'border-orange-400 bg-orange-400',
  'Berat': 'border-red-500 bg-red-500',
};

export default function StudentViolationHistory({ open, onClose, student, violations = [], teachers = [] }) {
  if (!student) return null;

  const sorted = [...violations]
    .filter(v => v.siswa_id === student.id)
    .sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));

  const totalPoin = sorted.reduce((sum, v) => sum + (v.poin || 0), 0);
  const ringan = sorted.filter(v => v.jenis_pelanggaran === 'Ringan').length;
  const sedang = sorted.filter(v => v.jenis_pelanggaran === 'Sedang').length;
  const berat = sorted.filter(v => v.jenis_pelanggaran === 'Berat').length;

  const getTeacher = (id) => teachers.find(t => t.id === id)?.nama || '-';

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Riwayat Pelanggaran — {student.nama}
          </DialogTitle>
        </DialogHeader>

        {/* Ringkasan */}
        <div className="grid grid-cols-4 gap-3 p-4 bg-slate-50 rounded-xl mb-2">
          <div className="text-center">
            <p className="text-2xl font-bold text-slate-700">{sorted.length}</p>
            <p className="text-xs text-slate-500 mt-0.5">Total Catatan</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-yellow-600">{ringan}</p>
            <p className="text-xs text-slate-500 mt-0.5">Ringan</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">{sedang}</p>
            <p className="text-xs text-slate-500 mt-0.5">Sedang</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{berat}</p>
            <p className="text-xs text-slate-500 mt-0.5">Berat</p>
          </div>
        </div>

        <div className="text-center py-2 mb-4">
          <span className="text-sm text-slate-500">Total Akumulasi Poin: </span>
          <span className="text-xl font-bold text-red-600">{totalPoin} poin</span>
        </div>

        {sorted.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Shield className="w-12 h-12 mx-auto mb-3 text-green-300" />
            <p className="font-medium">Tidak ada catatan pelanggaran</p>
          </div>
        ) : (
          <div className="relative pl-6">
            {/* Garis vertikal timeline */}
            <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-slate-200" />

            <div className="space-y-4">
              {sorted.map((v, idx) => (
                <div key={v.id} className="relative">
                  {/* Dot timeline */}
                  <div className={`absolute -left-3.5 top-3 w-3 h-3 rounded-full border-2 border-white ${typeLineColors[v.jenis_pelanggaran] || 'bg-slate-400'}`} />

                  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm ml-2">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-400">#{idx + 1}</span>
                        <Badge className={`text-xs border ${typeColors[v.jenis_pelanggaran] || 'bg-slate-100 text-slate-700'}`}>
                          {v.jenis_pelanggaran}
                        </Badge>
                        <Badge variant="outline" className="text-xs">{v.kategori}</Badge>
                      </div>
                      <Badge className="bg-slate-700 text-white text-xs flex-shrink-0">
                        {v.poin || 0} poin
                      </Badge>
                    </div>

                    <p className="text-sm font-semibold text-slate-800 mb-2">{v.deskripsi}</p>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(v.tanggal), 'dd MMMM yyyy', { locale: localeId })}
                      </span>
                      {v.pelapor_id && (
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {getTeacher(v.pelapor_id)}
                        </span>
                      )}
                      {v.sanksi && (
                        <span className="flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          Sanksi: {v.sanksi}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}