import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { X, BadgeDollarSign } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const STATUS_COLORS = {
  'Pencairan': 'bg-green-100 text-green-700',
  'Aktivasi': 'bg-blue-100 text-blue-700',
};

export default function PIPModal({ siswaId, onClose }) {
  const { data: pipList = [], isLoading } = useQuery({
    queryKey: ['pip', siswaId],
    queryFn: () => base44.entities.PIPRecipient.filter({ siswa_id: siswaId }),
    enabled: !!siswaId,
  });

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gray-50" onClick={onClose}>
      <div className="bg-white px-4 py-4 flex items-center gap-3 sticky top-0 shadow-sm" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-800 transition-colors">
          <X className="w-4 h-4" />
        </button>
        <p className="text-gray-800 font-bold text-base">Data PIP Saya</p>
      </div>

      <div className="overflow-y-auto flex-1 pb-8 px-4 pt-4" onClick={e => e.stopPropagation()}>
        {isLoading ? (
          <div className="flex justify-center py-12 text-gray-400 text-sm">Memuat data...</div>
        ) : pipList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center">
              <BadgeDollarSign className="w-8 h-8 text-orange-300" />
            </div>
            <p className="text-gray-500 text-sm text-center">Belum ada data PIP untuk kamu.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pipList.map((pip) => (
              <div key={pip.id} className="bg-white rounded-2xl shadow-sm p-4 border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center">
                      <BadgeDollarSign className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">PIP {pip.tahun || '-'}</p>
                      {pip.tahap && <p className="text-xs text-gray-400">{pip.tahap}</p>}
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${STATUS_COLORS[pip.status] || 'bg-gray-100 text-gray-600'}`}>
                    {pip.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                  {pip.nominal && (
                    <div>
                      <p className="text-gray-400">Nominal</p>
                      <p className="font-semibold text-gray-700">Rp {Number(pip.nominal).toLocaleString('id-ID')}</p>
                    </div>
                  )}
                  {pip.no_rekening && (
                    <div>
                      <p className="text-gray-400">No. Rekening</p>
                      <p className="font-semibold text-gray-700">{pip.no_rekening}</p>
                    </div>
                  )}
                  {pip.tanggal_pencairan && (
                    <div className="col-span-2">
                      <p className="text-gray-400">Tanggal Pencairan</p>
                      <p className="font-semibold text-gray-700">
                        {format(new Date(pip.tanggal_pencairan), 'dd MMMM yyyy', { locale: id })}
                      </p>
                    </div>
                  )}
                  {pip.keterangan && (
                    <div className="col-span-2">
                      <p className="text-gray-400">Keterangan</p>
                      <p className="font-semibold text-gray-700">{pip.keterangan}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}