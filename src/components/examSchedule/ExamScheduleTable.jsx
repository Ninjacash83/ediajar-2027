import React from 'react';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Eye } from 'lucide-react';
import { formatRange, getJamRows, getSesiNumber } from '@/lib/examScheduleUtils';

const ROW_COLORS = ['bg-white', 'bg-blue-50', 'bg-orange-50', 'bg-green-50', 'bg-yellow-50', 'bg-pink-50', 'bg-teal-50'];
const TH = 'border border-purple-500 px-3 py-2 font-bold text-center whitespace-nowrap';
const TD = 'border border-gray-300 px-2 py-2 text-center align-middle';

const STATUS_STYLE = {
  Terjadwal: 'bg-blue-100 text-blue-700',
  Berlangsung: 'bg-amber-100 text-amber-700',
  Selesai: 'bg-emerald-100 text-emerald-700',
  Dibatalkan: 'bg-red-100 text-red-700',
};

const TINGKAT_ORDER = ['X', 'XI', 'XII'];

const tingkatOf = (nama = '') => {
  const m = nama.trim().match(/^(XII|XI|X)\b/i);
  return m ? m[1].toUpperCase() : 'LAINNYA';
};

// Kolom kelas diambil dari kelas peserta pada jadwal yang sedang tampil
const buildClassColumns = (items, classes) => {
  const usedIds = new Set();
  items.forEach((it) => (it.kelas_ids || []).forEach((id) => usedIds.add(id)));
  const used = classes.filter((c) => usedIds.has(c.id));
  const source = used.length > 0 ? used : classes;
  return [...source].sort((a, b) => {
    const ta = TINGKAT_ORDER.indexOf(tingkatOf(a.nama_kelas));
    const tb = TINGKAT_ORDER.indexOf(tingkatOf(b.nama_kelas));
    const ra = ta === -1 ? 99 : ta;
    const rb = tb === -1 ? 99 : tb;
    if (ra !== rb) return ra - rb;
    return (a.nama_kelas || '').localeCompare(b.nama_kelas || '');
  });
};

// Mapel satu kelas pada satu jam
const mapelForClass = (jam, classId, colIndex) => {
  const per = jam?.mapel_per_kelas || {};
  if (per[classId]) return per[classId];
  if (Object.keys(per).length === 0 && colIndex === 0) return jam?.mapel || '';
  return '';
};

export default function ExamScheduleTable({ items, classes = [], canEdit, canDelete, onEdit, onDelete, onDetail }) {
  const classColumns = buildClassColumns(items, classes);
  const totalCols = 4 + classColumns.length + 4;

  return (
    <div className="bg-white rounded-2xl border-2 shadow-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-purple-700 text-white">
              <th rowSpan={2} className={`${TH} w-12`}>NO</th>
              <th rowSpan={2} className={TH}>HARI/TANGGAL</th>
              <th rowSpan={2} className={TH}>JAM KE</th>
              <th rowSpan={2} className={TH}>WAKTU</th>
              <th colSpan={Math.max(1, classColumns.length)} className={TH}>MATA PELAJARAN</th>
              <th rowSpan={2} className={TH}>RUANG</th>
              <th rowSpan={2} className={TH}>PENGAWAS</th>
              <th rowSpan={2} className={TH}>STATUS</th>
              <th rowSpan={2} className={TH}>AKSI</th>
            </tr>
            <tr className="bg-purple-700 text-white">
              {classColumns.length === 0 ? (
                <th className={TH}>-</th>
              ) : (
                classColumns.map((c) => (
                  <th key={c.id} className={TH}>KELAS {c.nama_kelas}</th>
                ))
              )}
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={totalCols} className="text-center py-10 text-gray-400">Belum ada jadwal ujian</td>
              </tr>
            ) : (
              items.flatMap((item, index) => {
                const jamRows = getJamRows(item);
                const span = jamRows.length;
                const bg = ROW_COLORS[(index + 1) % ROW_COLORS.length];
                const tanggalStr = item.tanggal
                  ? new Date(item.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })
                  : '';
                const status = item.status || 'Terjadwal';

                return jamRows.map((jam, i) => (
                  <tr key={`${item.id}-jam-${i}`} className={bg}>
                    {i === 0 && (
                      <>
                        <td rowSpan={span} className={`${TD} font-bold`}>{index + 1}</td>
                        <td rowSpan={span} className={TD}>
                          <div className="font-bold uppercase">{item.hari || '-'}</div>
                          {tanggalStr && <div className="text-xs text-gray-600">{tanggalStr}</div>}
                          <div className="text-[11px] text-purple-700 font-semibold mt-1">Sesi {getSesiNumber(item)}</div>
                        </td>
                      </>
                    )}
                    <td className={`${TD} font-bold`}>{jam.label}</td>
                    <td className={`${TD} whitespace-nowrap`}>{formatRange(jam.mulai, jam.selesai)}</td>
                    {classColumns.length === 0 ? (
                      <td className={TD}>{jam.mapel || '-'}</td>
                    ) : (
                      classColumns.map((c, ci) => (
                        <td key={c.id} className={TD}>{mapelForClass(jam, c.id, ci) || '-'}</td>
                      ))
                    )}
                    <td className={`${TD} font-semibold`}>{jam.ruangan || item.ruangan || '-'}</td>
                    <td className={`${TD} whitespace-pre-line text-left`}>{jam.pengawas || item.pengawas || '-'}</td>
                    {i === 0 && (
                      <>
                        <td rowSpan={span} className={TD}>
                          <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLE[status] || STATUS_STYLE.Terjadwal}`}>
                            {status}
                          </span>
                        </td>
                        <td rowSpan={span} className={`${TD} px-1`}>
                          <div className="flex flex-col gap-1 items-center">
                            <Button variant="ghost" size="icon" onClick={() => onDetail(item)} className="h-7 w-7 text-blue-600 hover:bg-blue-100" title="Detail">
                              <Eye className="h-3 w-3" />
                            </Button>
                            {canEdit && (
                              <Button variant="ghost" size="icon" onClick={() => onEdit(item)} className="h-7 w-7 text-purple-600 hover:bg-purple-100" title="Edit">
                                <Pencil className="h-3 w-3" />
                              </Button>
                            )}
                            {canDelete && (
                              <Button variant="ghost" size="icon" onClick={() => onDelete(item)} className="h-7 w-7 text-red-500 hover:bg-red-100" title="Hapus">
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ));
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}