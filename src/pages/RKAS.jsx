import React, { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, ChevronDown, ChevronRight, Printer, FileText, LayoutGrid, Tag } from 'lucide-react';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolType from '@/hooks/useSchoolType';
import RKASImportExcel from '@/components/rkas/RKASImportExcel';

const BULAN_LIST = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const KATEGORI_LIST = ['Belanja Pegawai', 'Belanja Barang & Jasa', 'Belanja Modal', 'Belanja Pemeliharaan', 'Belanja Kegiatan Siswa', 'Belanja Lainnya'];
const SUMBER_DANA_LIST = [
  'BOSP Reguler', 'BOSP Kinerja', 'BOSP Afirmasi', 'BOSP Daerah (APBD)',
  'Silpa BOSP Reguler', 'Silpa BOSP Kinerja', 'Silpa BOSP Afirmasi', 'Silpa BOSP Daerah (APBD)',
  'Komite', 'Lainnya',
];

const formatRupiah = (n) => {
  if (!n && n !== 0) return '-';
  return 'Rp ' + Number(n).toLocaleString('id-ID');
};

const KATEGORI_COLOR = {
  'Belanja Pegawai': 'bg-blue-100 text-blue-800',
  'Belanja Barang & Jasa': 'bg-green-100 text-green-800',
  'Belanja Modal': 'bg-purple-100 text-purple-800',
  'Belanja Pemeliharaan': 'bg-orange-100 text-orange-800',
  'Belanja Kegiatan Siswa': 'bg-pink-100 text-pink-800',
  'Belanja Lainnya': 'bg-gray-100 text-gray-700',
};

const EMPTY_FORM = {
  tahun_ajaran: '',
  kategori_kegiatan: '',
  kategori_belanja: 'Belanja Barang & Jasa',
  kode_rekening: '',
  uraian_kegiatan: '',
  volume: '',
  satuan: '',
  harga_satuan: '',
  anggaran_total: 0,
  sumber_dana: 'BOSP Reguler',
  keterangan: '',
  detail_bulan: BULAN_LIST.map(b => ({ bulan: b, volume_anggaran: '', anggaran_bulan: '', volume_realisasi: '', realisasi_bulan: '' })),
};

export default function RKAS() {
  const queryClient = useQueryClient();
  const { canCreate, canEdit, canDelete } = usePageLock('rkas');
  const { rkasWord, rkasFullWord } = useSchoolType();

  const [selectedTahun, setSelectedTahun] = useState('');
  const [selectedKategori, setSelectedKategori] = useState('all');
  const [selectedSumber, setSelectedSumber] = useState('all');
  const [selectedBulan, setSelectedBulan] = useState('all');
  const [selectedKegiatanFilter, setSelectedKegiatanFilter] = useState('all');
  const [groupMode, setGroupMode] = useState('kegiatan'); // 'kegiatan' | 'belanja'

  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [expandedRows, setExpandedRows] = useState({});
  const [expandedGroups, setExpandedGroups] = useState({});
  const [newKegiatanMode, setNewKegiatanMode] = useState(false);
  const [newKegiatanName, setNewKegiatanName] = useState('');

  const { data: rkasList = [], isLoading } = useQuery({
    queryKey: ['rkas'],
    queryFn: () => base44.entities.RKAS.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  const tahunOptions = useMemo(() => {
    const set = new Set(rkasList.map(r => r.tahun_ajaran).filter(Boolean));
    return [...set].sort().reverse();
  }, [rkasList]);

  // Daftar kategori kegiatan unik dari data
  const kegiatanOptions = useMemo(() => {
    const set = new Set(rkasList.map(r => r.kategori_kegiatan).filter(Boolean));
    return [...set].sort();
  }, [rkasList]);

  const getAnggaranTotal = (r) => (r.detail_bulan || []).reduce((s, d) => s + (d.anggaran_bulan || 0), 0) || (r.anggaran_total || 0);
  const getVolumeTotal = (r) => (r.detail_bulan || []).reduce((s, d) => s + (d.volume_anggaran || 0), 0) || (r.volume || 0);

  // Hitung anggaran bulan tertentu untuk satu record
  const getAnggaranBulan = (r, bulan) => {
    if (bulan === 'all') return getAnggaranTotal(r);
    const d = (r.detail_bulan || []).find(x => x.bulan === bulan);
    return d?.anggaran_bulan || 0;
  };
  const getRealisasiBulan = (r, bulan) => {
    if (bulan === 'all') return (r.detail_bulan || []).reduce((s, d) => s + (d.realisasi_bulan || 0), 0);
    const d = (r.detail_bulan || []).find(x => x.bulan === bulan);
    return d?.realisasi_bulan || 0;
  };

  const filtered = useMemo(() => {
    return rkasList.filter(r => {
      const matchTahun = !selectedTahun || r.tahun_ajaran === selectedTahun;
      const matchKat = selectedKategori === 'all' || r.kategori_belanja === selectedKategori;
      const matchSumber = selectedSumber === 'all' || r.sumber_dana === selectedSumber;
      const matchKegiatan = selectedKegiatanFilter === 'all' || r.kategori_kegiatan === selectedKegiatanFilter;
      // Filter bulan: hanya tampilkan record yang punya anggaran di bulan itu
      const matchBulan = selectedBulan === 'all' || getAnggaranBulan(r, selectedBulan) > 0;
      return matchTahun && matchKat && matchSumber && matchKegiatan && matchBulan;
    });
  }, [rkasList, selectedTahun, selectedKategori, selectedSumber, selectedBulan, selectedKegiatanFilter]);

  // Total keseluruhan (sesuai filter bulan)
  const totalAnggaran = filtered.reduce((s, r) => s + getAnggaranBulan(r, selectedBulan), 0);
  const totalRealisasi = filtered.reduce((s, r) => s + getRealisasiBulan(r, selectedBulan), 0);

  // Kelompokkan per kategori kegiatan
  const byKegiatan = useMemo(() => {
    const map = {};
    filtered.forEach(r => {
      const k = r.kategori_kegiatan || '(Tanpa Kategori Kegiatan)';
      if (!map[k]) map[k] = [];
      map[k].push(r);
    });
    return map;
  }, [filtered]);

  // Kelompokkan per kategori belanja
  const byBelanja = useMemo(() => {
    const map = {};
    KATEGORI_LIST.forEach(k => { map[k] = []; });
    filtered.forEach(r => {
      const k = r.kategori_belanja || 'Belanja Lainnya';
      if (!map[k]) map[k] = [];
      map[k].push(r);
    });
    return map;
  }, [filtered]);

  // Rekap per bulan (keseluruhan filtered)
  const rekapBulan = useMemo(() => {
    return BULAN_LIST.map(b => {
      const anggaran = filtered.reduce((acc, r) => {
        const d = (r.detail_bulan || []).find(x => x.bulan === b);
        return acc + (d?.anggaran_bulan || 0);
      }, 0);
      const realisasi = filtered.reduce((acc, r) => {
        const d = (r.detail_bulan || []).find(x => x.bulan === b);
        return acc + (d?.realisasi_bulan || 0);
      }, 0);
      return { bulan: b, anggaran, realisasi };
    });
  }, [filtered]);

  const handleOpen = (item = null) => {
    if (item) {
      setEditingId(item.id);
      setFormData({
        tahun_ajaran: item.tahun_ajaran || '',
        kategori_kegiatan: item.kategori_kegiatan || '',
        kategori_belanja: item.kategori_belanja || 'Belanja Barang & Jasa',
        kode_rekening: item.kode_rekening || '',
        uraian_kegiatan: item.uraian_kegiatan || '',
        volume: item.volume || '',
        satuan: item.satuan || '',
        harga_satuan: item.harga_satuan || '',
        anggaran_total: item.anggaran_total || 0,
        sumber_dana: item.sumber_dana || 'BOSP Reguler',
        keterangan: item.keterangan || '',
        detail_bulan: BULAN_LIST.map(b => {
          const existing = (item.detail_bulan || []).find(x => x.bulan === b);
          const harga = parseFloat(item.harga_satuan) || 0;
          const va = existing?.volume_anggaran != null ? existing.volume_anggaran : (harga > 0 && existing?.anggaran_bulan ? existing.anggaran_bulan / harga : '');
          const vr = existing?.volume_realisasi != null ? existing.volume_realisasi : (harga > 0 && existing?.realisasi_bulan ? existing.realisasi_bulan / harga : '');
          return {
            bulan: b,
            volume_anggaran: va !== '' && va != null ? String(va) : '',
            anggaran_bulan: existing?.anggaran_bulan != null ? String(existing.anggaran_bulan) : '',
            volume_realisasi: vr !== '' && vr != null ? String(vr) : '',
            realisasi_bulan: existing?.realisasi_bulan != null ? String(existing.realisasi_bulan) : '',
          };
        }),
      });
    } else {
      setEditingId(null);
      setFormData({ ...EMPTY_FORM, tahun_ajaran: selectedTahun || '' });
    }
    setNewKegiatanMode(false);
    setNewKegiatanName('');
    setIsOpen(true);
  };

  const handleFormChange = (field, value) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'volume' || field === 'harga_satuan') {
        updated.anggaran_total = (parseFloat(field === 'volume' ? value : prev.volume) || 0) * (parseFloat(field === 'harga_satuan' ? value : prev.harga_satuan) || 0);
      }
      return updated;
    });
  };

  const handleBulanChange = (idx, field, value) => {
    setFormData(prev => {
      const detail = [...prev.detail_bulan];
      const harga = parseFloat(prev.harga_satuan) || 0;
      const updated = { ...detail[idx], [field]: value };
      if (field === 'volume_anggaran') updated.anggaran_bulan = value === '' ? '' : (parseFloat(value) || 0) * harga;
      if (field === 'volume_realisasi') updated.realisasi_bulan = value === '' ? '' : (parseFloat(value) || 0) * harga;
      detail[idx] = updated;
      return { ...prev, detail_bulan: detail };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const kegiatanFinal = newKegiatanMode ? newKegiatanName.trim() : formData.kategori_kegiatan;
    const totalVolume = formData.detail_bulan.reduce((s, d) => s + (parseFloat(d.volume_anggaran) || 0), 0);
    const totalAnggaranBulan = formData.detail_bulan.reduce((s, d) => s + (parseFloat(d.anggaran_bulan) || 0), 0);
    const payload = {
      ...formData,
      kategori_kegiatan: kegiatanFinal,
      volume: totalVolume,
      harga_satuan: parseFloat(formData.harga_satuan) || 0,
      anggaran_total: totalAnggaranBulan,
      detail_bulan: formData.detail_bulan.map(d => ({
        bulan: d.bulan,
        volume_anggaran: parseFloat(d.volume_anggaran) || 0,
        anggaran_bulan: parseFloat(d.anggaran_bulan) || 0,
        volume_realisasi: parseFloat(d.volume_realisasi) || 0,
        realisasi_bulan: parseFloat(d.realisasi_bulan) || 0,
      })),
    };
    if (editingId) {
      await base44.entities.RKAS.update(editingId, payload);
      toast.success(`Data ${rkasWord} berhasil diperbarui`);
    } else {
      await base44.entities.RKAS.create(payload);
      toast.success(`Data ${rkasWord} berhasil ditambahkan`);
    }
    queryClient.invalidateQueries({ queryKey: ['rkas'] });
    setIsOpen(false);
  };

  const handleDelete = async () => {
    await base44.entities.RKAS.delete(deleteItem.id);
    toast.success(`Data ${rkasWord} berhasil dihapus`);
    queryClient.invalidateQueries({ queryKey: ['rkas'] });
    setDeleteItem(null);
  };

  const toggleRow = (id) => setExpandedRows(p => ({ ...p, [id]: !p[id] }));
  const toggleGroup = (k) => setExpandedGroups(p => ({ ...p, [k]: !p[k] }));

  // Render tabel item dalam satu grup
  const renderItems = (items, groupLabel) => (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-xs" style={{ minWidth: 900 }}>
        <thead>
          <tr className="bg-blue-50">
            <th className="border border-blue-200 px-2 py-2 text-center w-8">No</th>
            <th className="border border-blue-200 px-2 py-2 text-center w-20">Kode</th>
            <th className="border border-blue-200 px-2 py-2 text-left">Uraian Kegiatan</th>
            {groupMode === 'kegiatan' && <th className="border border-blue-200 px-2 py-2 text-center w-28">Kategori Belanja</th>}
            {groupMode === 'belanja' && <th className="border border-blue-200 px-2 py-2 text-center w-28">Kategori Kegiatan</th>}
            <th className="border border-blue-200 px-2 py-2 text-center w-14">Volume</th>
            <th className="border border-blue-200 px-2 py-2 text-center w-14">Satuan</th>
            <th className="border border-blue-200 px-2 py-2 text-right w-28">Harga Satuan</th>
            <th className="border border-blue-200 px-2 py-2 text-right w-28">
              {selectedBulan === 'all' ? 'Total Anggaran' : `Anggaran ${selectedBulan}`}
            </th>
            <th className="border border-blue-200 px-2 py-2 text-right w-28">
              {selectedBulan === 'all' ? 'Total Realisasi' : `Realisasi ${selectedBulan}`}
            </th>
            <th className="border border-blue-200 px-2 py-2 text-center w-20">Sumber Dana</th>
            <th className="border border-blue-200 px-2 py-2 text-center w-16">Detail</th>
            <th className="border border-blue-200 px-2 py-2 text-center w-16">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {items.map((r, idx) => (
            <React.Fragment key={r.id}>
              <tr className={idx % 2 === 0 ? 'bg-white' : 'bg-blue-50/30'}>
                <td className="border border-gray-200 px-2 py-2 text-center font-bold text-gray-500">{idx + 1}</td>
                <td className="border border-gray-200 px-2 py-2 text-center text-gray-500">{r.kode_rekening || '-'}</td>
                <td className="border border-gray-200 px-2 py-2 font-medium text-gray-800">{r.uraian_kegiatan}</td>
                {groupMode === 'kegiatan' && (
                  <td className="border border-gray-200 px-2 py-2 text-center">
                    <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${KATEGORI_COLOR[r.kategori_belanja] || 'bg-gray-100 text-gray-700'}`}>
                      {r.kategori_belanja || '-'}
                    </span>
                  </td>
                )}
                {groupMode === 'belanja' && (
                  <td className="border border-gray-200 px-2 py-2 text-center text-xs text-gray-600">
                    {r.kategori_kegiatan || <span className="text-gray-400 italic">-</span>}
                  </td>
                )}
                <td className="border border-gray-200 px-2 py-2 text-center">{getVolumeTotal(r) || '-'}</td>
                <td className="border border-gray-200 px-2 py-2 text-center text-gray-500">{r.satuan || '-'}</td>
                <td className="border border-gray-200 px-2 py-2 text-right">{formatRupiah(r.harga_satuan)}</td>
                <td className="border border-gray-200 px-2 py-2 text-right font-semibold text-blue-700">
                  {formatRupiah(getAnggaranBulan(r, selectedBulan))}
                </td>
                <td className="border border-gray-200 px-2 py-2 text-right font-semibold text-green-700">
                  {formatRupiah(getRealisasiBulan(r, selectedBulan))}
                </td>
                <td className="border border-gray-200 px-2 py-2 text-center">
                  <span className="px-1.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                    {r.sumber_dana || '-'}
                  </span>
                </td>
                <td className="border border-gray-200 px-2 py-2 text-center">
                  <button onClick={() => toggleRow(r.id)} className="text-blue-600 hover:text-blue-800 flex items-center gap-1 mx-auto">
                    {expandedRows[r.id] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                    <span>Bulan</span>
                  </button>
                </td>
                <td className="border border-gray-200 px-2 py-2 text-center">
                  <div className="flex gap-1 justify-center">
                    {canEdit && <button onClick={() => handleOpen(r)} className="w-6 h-6 rounded text-blue-600 hover:bg-blue-100 flex items-center justify-center"><Pencil className="w-3 h-3" /></button>}
                    {canDelete && <button onClick={() => setDeleteItem(r)} className="w-6 h-6 rounded text-red-500 hover:bg-red-100 flex items-center justify-center"><Trash2 className="w-3 h-3" /></button>}
                  </div>
                </td>
              </tr>
              {expandedRows[r.id] && (
                <tr>
                  <td colSpan={13} className="border border-gray-200 bg-blue-50/60 px-4 py-3">
                    <p className="text-xs font-semibold text-blue-700 mb-2">📅 Rincian Anggaran Bulanan — {r.uraian_kegiatan}</p>
                    <div className="overflow-x-auto">
                      <table className="border-collapse text-xs w-full">
                        <thead>
                          <tr className="bg-blue-200">
                            <th className="border border-blue-300 px-2 py-1 w-24">Bulan</th>
                            {BULAN_LIST.map(b => (
                              <th key={b} className={`border border-blue-300 px-2 py-1 text-center whitespace-nowrap ${selectedBulan === b ? 'bg-blue-400 text-white' : ''}`}>{b}</th>
                            ))}
                            <th className="border border-blue-300 px-2 py-1">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="bg-white">
                            <td className="border border-gray-200 px-2 py-1 font-semibold text-blue-700">Anggaran</td>
                            {BULAN_LIST.map(b => {
                              const d = (r.detail_bulan || []).find(x => x.bulan === b);
                              return (
                                <td key={b} className={`border border-gray-200 px-2 py-1 text-right ${selectedBulan === b ? 'bg-blue-50 font-bold text-blue-700' : ''}`}>
                                  {d?.anggaran_bulan ? Number(d.anggaran_bulan).toLocaleString('id-ID') : '-'}
                                </td>
                              );
                            })}
                            <td className="border border-gray-200 px-2 py-1 text-right font-bold text-blue-700">{Number(getAnggaranTotal(r)).toLocaleString('id-ID')}</td>
                          </tr>
                          <tr className="bg-green-50">
                            <td className="border border-gray-200 px-2 py-1 font-semibold text-green-700">Realisasi</td>
                            {BULAN_LIST.map(b => {
                              const d = (r.detail_bulan || []).find(x => x.bulan === b);
                              return (
                                <td key={b} className={`border border-gray-200 px-2 py-1 text-right text-green-700 ${selectedBulan === b ? 'bg-green-100 font-bold' : ''}`}>
                                  {d?.realisasi_bulan ? Number(d.realisasi_bulan).toLocaleString('id-ID') : '-'}
                                </td>
                              );
                            })}
                            <td className="border border-gray-200 px-2 py-1 text-right font-bold text-green-700">
                              {Number((r.detail_bulan || []).reduce((s, d) => s + (d.realisasi_bulan || 0), 0)).toLocaleString('id-ID')}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
          {/* Subtotal */}
          <tr className="bg-blue-100 font-bold">
            <td colSpan={groupMode === 'kegiatan' ? 7 : 7} className="border border-blue-200 px-3 py-2 text-right text-blue-800">
              Subtotal {groupLabel}
            </td>
            <td className="border border-blue-200 px-2 py-2 text-right text-blue-800">
              {formatRupiah(items.reduce((s, r) => s + getAnggaranBulan(r, selectedBulan), 0))}
            </td>
            <td className="border border-blue-200 px-2 py-2 text-right text-green-700">
              {formatRupiah(items.reduce((s, r) => s + getRealisasiBulan(r, selectedBulan), 0))}
            </td>
            <td colSpan={4} className="border border-blue-200" />
          </tr>
        </tbody>
      </table>
    </div>
  );

  // Render grup (baik per kegiatan maupun per belanja)
  const renderGroups = () => {
    const groupMap = groupMode === 'kegiatan' ? byKegiatan : byBelanja;
    const groupKeys = groupMode === 'kegiatan'
      ? Object.keys(groupMap).sort()
      : KATEGORI_LIST;

    return groupKeys.map((groupKey, idx) => {
      const items = groupMap[groupKey] || [];
      if (items.length === 0) return null;
      const isExpanded = expandedGroups[groupKey] !== false;
      const groupAnggaran = items.reduce((s, r) => s + getAnggaranBulan(r, selectedBulan), 0);
      const groupRealisasi = items.reduce((s, r) => s + getRealisasiBulan(r, selectedBulan), 0);

      const headerBg = groupMode === 'kegiatan'
        ? 'bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-800 hover:to-emerald-700'
        : 'bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-800 hover:to-blue-700';

      return (
        <div key={groupKey} className="bg-white rounded-2xl border-2 shadow-xl overflow-hidden">
          <button
            onClick={() => toggleGroup(groupKey)}
            className={`w-full flex items-center justify-between px-5 py-3 text-white transition-all ${headerBg}`}
          >
            <div className="flex items-center gap-3">
              {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
              <span className="font-bold text-sm">
                {groupMode === 'kegiatan' ? '🎯' : String.fromCharCode(65 + idx) + '.'} {groupKey}
              </span>
              <span className="bg-white/20 rounded-full px-2 py-0.5 text-xs">{items.length} item</span>
            </div>
            <div className="flex gap-4 text-sm">
              <span>Anggaran: <strong>{formatRupiah(groupAnggaran)}</strong></span>
              <span>Realisasi: <strong>{formatRupiah(groupRealisasi)}</strong></span>
            </div>
          </button>
          {isExpanded && renderItems(items, groupKey)}
        </div>
      );
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-full mx-auto">
        <PageHeader
          title={`📊 ${rkasFullWord} (${rkasWord})`}
          description={`Kelola rencana anggaran belanja sekolah secara terperinci per kegiatan dan per bulan`}
          actions={
            <div className="flex gap-2 flex-wrap">
              <Button variant="outline" onClick={() => {
                const school = schoolProfile || {};
                const logoHtml = school.logo_url ? `<img src="${school.logo_url}" style="width:56px;height:56px;object-fit:contain;" />` : '';
                let bodyHtml = '';
                let noUrut = 0;
                // Cetak selalu dikelompokkan per Kategori Belanja, kolom Kategori Kegiatan tampil di tiap baris
                KATEGORI_LIST.forEach((kat, katIdx) => {
                  const items = (byBelanja[kat] || []);
                  if (items.length === 0) return;
                  const gTotal = items.reduce((s, r) => s + getAnggaranBulan(r, selectedBulan), 0);
                  bodyHtml += `<tr><td colspan="9" style="background:#1d4ed8;color:#fff;font-weight:bold;padding:5px 8px;font-size:10px;">${String.fromCharCode(65 + katIdx)}. ${kat}</td></tr>`;
                  items.forEach(r => {
                    noUrut++;
                    bodyHtml += `<tr>
                      <td style="text-align:center">${noUrut}</td>
                      <td>${r.kode_rekening || '-'}</td>
                      <td>${r.uraian_kegiatan}</td>
                      <td style="text-align:center;font-size:8px">${r.kategori_kegiatan || '-'}</td>
                      <td style="text-align:center">${r.volume}</td>
                      <td style="text-align:center">${r.satuan || '-'}</td>
                      <td style="text-align:right">${Number(r.harga_satuan || 0).toLocaleString('id-ID')}</td>
                      <td style="text-align:right;font-weight:bold">${Number(getAnggaranBulan(r, selectedBulan)).toLocaleString('id-ID')}</td>
                      <td style="text-align:center">${r.sumber_dana || '-'}</td>
                    </tr>`;
                  });
                  bodyHtml += `<tr style="background:#dbeafe;font-weight:bold"><td colspan="7" style="text-align:right;padding:4px 8px">Subtotal ${kat}</td><td style="text-align:right">${Number(gTotal).toLocaleString('id-ID')}</td><td></td></tr>`;
                });
                bodyHtml += `<tr style="background:#1e3a8a;color:#fff;font-weight:bold"><td colspan="7" style="text-align:right;padding:5px 8px">TOTAL KESELURUHAN</td><td style="text-align:right">${Number(totalAnggaran).toLocaleString('id-ID')}</td><td></td></tr>`;
                const html = `<!DOCTYPE html><html><head><title>RKAS</title>
                <style>
                  @page { margin: 8mm 10mm; size: landscape; }
                  body { font-family: Arial, sans-serif; font-size: 9px; margin: 0; }
                  .kop { display:flex; align-items:center; gap:10px; padding-bottom:6px; border-bottom:3px double #1d4ed8; margin-bottom:6px; }
                  .kop-info { flex:1; text-align:center; }
                  .kop-info .sn { font-size:13px; font-weight:bold; color:#1d4ed8; text-transform:uppercase; }
                  table { width:100%; border-collapse:collapse; }
                  th { background:#1d4ed8; color:#fff; padding:4px 3px; border:1px solid #3b82f6; text-align:center; font-size:8px; }
                  td { border:1px solid #ccc; padding:3px 4px; vertical-align:middle; }
                  @media print { body { print-color-adjust:exact; -webkit-print-color-adjust:exact; } }
                </style></head><body>
                <div class="kop">
                  <div>${logoHtml}</div>
                  <div class="kop-info">
                    ${school.naungan ? `<div class="sn" style="font-size:11px;font-weight:bold;color:#1d4ed8;margin:0 0 2px;">${school.naungan}</div>` : ''}
                    <div class="sn">${school.nama_sekolah || ''}</div>
                    ${school.jalan ? `<div style="font-size:8px;color:#444;">${school.jalan}</div>` : ''}
                  </div>
                </div>
                <div style="text-align:center;margin:4px 0 6px;">
                  <h2 style="margin:0;font-size:11px;font-weight:bold;text-decoration:underline;text-transform:uppercase;">${rkasFullWord} (${rkasWord})</h2>
                  <div style="font-size:9px">Tahun: ${selectedTahun || 'Semua'} | Periode: ${selectedBulan === 'all' ? 'Seluruh Bulan' : selectedBulan}</div>
                </div>
                <table><thead><tr>
                  <th style="width:28px">No</th><th style="width:55px">Kode</th><th>Uraian Kegiatan</th>
                  <th style="width:80px">Kat. Kegiatan</th><th style="width:32px">Vol</th><th style="width:35px">Sat</th>
                  <th style="width:75px">Harga Satuan</th><th style="width:80px">Anggaran</th><th style="width:55px">Sumber Dana</th>
                </tr></thead><tbody>${bodyHtml}</tbody></table>
                <div style="margin-top:6px;font-size:7px;color:#666;text-align:right">Dicetak: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                </body></html>`;
                const w = window.open('', '_blank');
                w.document.write(html);
                w.document.close();
                w.onload = () => w.print();
              }} className="border-2">
                <Printer className="w-4 h-4 mr-2" />Cetak RKAS
              </Button>
              {canCreate && (
                <RKASImportExcel
                  defaultTahun={selectedTahun}
                  onImported={() => queryClient.invalidateQueries({ queryKey: ['rkas'] })}
                />
              )}
              {canCreate && (
                <Button onClick={() => handleOpen()} className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800">
                  <Plus className="w-4 h-4 mr-2" />Tambah Kegiatan
                </Button>
              )}
            </div>
          }
        />

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border-2 shadow p-4 mb-4">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="min-w-36">
              <Label className="text-xs font-semibold text-gray-600 mb-1 block">Tahun Anggaran</Label>
              <Select value={selectedTahun} onValueChange={setSelectedTahun}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Semua Tahun" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Semua Tahun</SelectItem>
                  {tahunOptions.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="min-w-36">
              <Label className="text-xs font-semibold text-gray-600 mb-1 block">Filter Bulan</Label>
              <Select value={selectedBulan} onValueChange={setSelectedBulan}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Bulan</SelectItem>
                  {BULAN_LIST.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="min-w-44">
              <Label className="text-xs font-semibold text-gray-600 mb-1 block">Kategori Kegiatan</Label>
              <Select value={selectedKegiatanFilter} onValueChange={setSelectedKegiatanFilter}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Kegiatan</SelectItem>
                  {kegiatanOptions.map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="min-w-44">
              <Label className="text-xs font-semibold text-gray-600 mb-1 block">Kategori Belanja</Label>
              <Select value={selectedKategori} onValueChange={setSelectedKategori}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Kategori</SelectItem>
                  {KATEGORI_LIST.map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="min-w-36">
              <Label className="text-xs font-semibold text-gray-600 mb-1 block">Sumber Dana</Label>
              <Select value={selectedSumber} onValueChange={setSelectedSumber}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Sumber</SelectItem>
                  {SUMBER_DANA_LIST.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {/* Tombol mode pengelompokan */}
            <div className="ml-auto flex items-end gap-2">
              <div>
                <Label className="text-xs font-semibold text-gray-600 mb-1 block">Kelompokkan Per</Label>
                <div className="flex rounded-lg border-2 border-gray-200 overflow-hidden">
                  <button
                    onClick={() => setGroupMode('kegiatan')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all ${groupMode === 'kegiatan' ? 'bg-emerald-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                  >
                    <Tag className="w-3 h-3" />Kegiatan
                  </button>
                  <button
                    onClick={() => setGroupMode('belanja')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all ${groupMode === 'belanja' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                  >
                    <LayoutGrid className="w-3 h-3" />Belanja
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="flex gap-3 mt-3 pt-3 border-t border-gray-100">
            {selectedBulan !== 'all' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-1.5 flex items-center gap-2">
                <span className="text-xs text-yellow-700 font-medium">📅 Periode: <strong>{selectedBulan}</strong></span>
              </div>
            )}
            <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-2 text-center">
              <p className="text-xs text-blue-500 font-medium">Total Anggaran</p>
              <p className="text-sm font-bold text-blue-700">{formatRupiah(totalAnggaran)}</p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-2 text-center">
              <p className="text-xs text-green-500 font-medium">Total Realisasi</p>
              <p className="text-sm font-bold text-green-700">{formatRupiah(totalRealisasi)}</p>
            </div>
            <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-2 text-center">
              <p className="text-xs text-orange-500 font-medium">Sisa Anggaran</p>
              <p className="text-sm font-bold text-orange-700">{formatRupiah(totalAnggaran - totalRealisasi)}</p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="bg-white rounded-2xl border-2 shadow p-12 text-center text-gray-400">Memuat data...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 shadow p-12 text-center text-gray-400">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Belum ada data {rkasWord}</p>
            <p className="text-xs mt-1">Klik "Tambah Kegiatan" untuk memulai</p>
          </div>
        ) : (
          <div className="space-y-4">
            {renderGroups()}

            {/* Rekap Total Per Bulan - hanya tampil jika filter semua bulan */}
            {selectedBulan === 'all' && (
              <div className="bg-white rounded-2xl border-2 border-blue-300 shadow-xl overflow-hidden">
                <div className="px-5 py-3 bg-gradient-to-r from-green-700 to-green-600 text-white">
                  <h3 className="font-bold text-sm">📅 Rekap Anggaran Per Bulan</h3>
                </div>
                <div className="overflow-x-auto p-1">
                  <table className="w-full border-collapse text-xs" style={{ minWidth: 900 }}>
                    <thead>
                      <tr className="bg-green-50">
                        <th className="border border-green-200 px-3 py-2 text-left w-28">Keterangan</th>
                        {BULAN_LIST.map(b => (
                          <th key={b} className="border border-green-200 px-2 py-2 text-center">{b}</th>
                        ))}
                        <th className="border border-green-200 px-3 py-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="bg-white">
                        <td className="border border-gray-200 px-3 py-2 font-semibold text-blue-700">Anggaran</td>
                        {rekapBulan.map(rb => (
                          <td key={rb.bulan} className="border border-gray-200 px-2 py-2 text-right">
                            {rb.anggaran ? Number(rb.anggaran).toLocaleString('id-ID') : '-'}
                          </td>
                        ))}
                        <td className="border border-gray-200 px-3 py-2 text-right font-bold text-blue-700">{Number(totalAnggaran).toLocaleString('id-ID')}</td>
                      </tr>
                      <tr className="bg-green-50">
                        <td className="border border-gray-200 px-3 py-2 font-semibold text-green-700">Realisasi</td>
                        {rekapBulan.map(rb => (
                          <td key={rb.bulan} className="border border-gray-200 px-2 py-2 text-right text-green-700">
                            {rb.realisasi ? Number(rb.realisasi).toLocaleString('id-ID') : '-'}
                          </td>
                        ))}
                        <td className="border border-gray-200 px-3 py-2 text-right font-bold text-green-700">{Number(totalRealisasi).toLocaleString('id-ID')}</td>
                      </tr>
                      <tr className="bg-orange-50">
                        <td className="border border-gray-200 px-3 py-2 font-semibold text-orange-700">Sisa</td>
                        {rekapBulan.map(rb => {
                          const sisa = rb.anggaran - rb.realisasi;
                          return (
                            <td key={rb.bulan} className="border border-gray-200 px-2 py-2 text-right text-orange-700">
                              {rb.anggaran ? Number(sisa).toLocaleString('id-ID') : '-'}
                            </td>
                          );
                        })}
                        <td className="border border-gray-200 px-3 py-2 text-right font-bold text-orange-700">{Number(totalAnggaran - totalRealisasi).toLocaleString('id-ID')}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Form Dialog */}
      <Dialog open={isOpen} onOpenChange={v => { if (!v) setIsOpen(false); }}>
        <DialogContent className="sm:max-w-[720px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-blue-700">
              {editingId ? `✏️ Edit Kegiatan ${rkasWord}` : `➕ Tambah Kegiatan ${rkasWord}`}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Tahun Anggaran *</Label>
                <Input value={formData.tahun_ajaran} onChange={e => handleFormChange('tahun_ajaran', e.target.value)} placeholder="2025" required />
              </div>
              <div>
                <Label>Sumber Dana *</Label>
                <Select value={formData.sumber_dana} onValueChange={v => handleFormChange('sumber_dana', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{SUMBER_DANA_LIST.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            {/* Kategori Kegiatan */}
            <div>
              <Label>Kategori Kegiatan <span className="text-gray-400 font-normal">(pengelompokan kegiatan besar)</span></Label>
              {!newKegiatanMode ? (
                <div className="flex gap-2 mt-1">
                  <Select value={formData.kategori_kegiatan} onValueChange={v => handleFormChange('kategori_kegiatan', v)}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="-- Pilih atau buat baru --" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>-- Tanpa Kategori Kegiatan --</SelectItem>
                      {kegiatanOptions.map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button type="button" variant="outline" size="sm" onClick={() => setNewKegiatanMode(true)} className="whitespace-nowrap text-xs">
                    <Plus className="w-3 h-3 mr-1" />Buat Baru
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2 mt-1">
                  <Input
                    value={newKegiatanName}
                    onChange={e => setNewKegiatanName(e.target.value)}
                    placeholder="Nama kategori kegiatan baru (mis: Ujian Semester Ganjil)"
                    autoFocus
                  />
                  <Button type="button" variant="outline" size="sm" onClick={() => setNewKegiatanMode(false)} className="text-xs whitespace-nowrap">
                    Pilih Ada
                  </Button>
                </div>
              )}
              <p className="text-xs text-gray-400 mt-0.5">Contoh: Penerimaan Siswa Baru, Ujian Semester, Kegiatan OSIS, Pemeliharaan Gedung</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Kategori Belanja *</Label>
                <Select value={formData.kategori_belanja} onValueChange={v => handleFormChange('kategori_belanja', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{KATEGORI_LIST.map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Kode Rekening</Label>
                <Input value={formData.kode_rekening} onChange={e => handleFormChange('kode_rekening', e.target.value)} placeholder="misal: 5.2.2.01" />
              </div>
            </div>

            <div>
              <Label>Uraian Kegiatan *</Label>
              <Input value={formData.uraian_kegiatan} onChange={e => handleFormChange('uraian_kegiatan', e.target.value)} placeholder="Deskripsi kegiatan/item belanja" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Satuan</Label>
                <Input value={formData.satuan} onChange={e => handleFormChange('satuan', e.target.value)} placeholder="buah, paket, dll" />
              </div>
              <div>
                <Label>Harga Satuan (Rp) *</Label>
                <Input type="number" value={formData.harga_satuan} onChange={e => handleFormChange('harga_satuan', e.target.value)} placeholder="0" required />
              </div>
            </div>
            <div>
              <Label>Keterangan</Label>
              <Input value={formData.keterangan} onChange={e => handleFormChange('keterangan', e.target.value)} placeholder="Keterangan tambahan (opsional)" />
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-600 font-medium mb-1">Total Anggaran (jumlah dari alokasi per bulan)</p>
              <p className="text-lg font-bold text-blue-800">{formatRupiah(formData.detail_bulan.reduce((s, d) => s + (parseFloat(d.anggaran_bulan) || 0), 0))}</p>
            </div>

            {/* Rincian Per Bulan */}
            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">📅 Alokasi Anggaran Per Bulan</Label>
              <div className="border rounded-xl overflow-hidden overflow-x-auto">
                <table className="w-full border-collapse text-xs" style={{ minWidth: 560 }}>
                  <thead>
                    <tr className="bg-blue-100">
                      <th className="border border-blue-200 px-2 py-2 text-left" rowSpan={2}>Bulan</th>
                      <th className="border border-blue-200 px-2 py-1 text-center" colSpan={2}>Anggaran</th>
                      <th className="border border-blue-200 px-2 py-1 text-center" colSpan={2}>Realisasi</th>
                    </tr>
                    <tr className="bg-blue-100">
                      <th className="border border-blue-200 px-2 py-1 text-center">Volume</th>
                      <th className="border border-blue-200 px-2 py-1 text-center">Jumlah (Rp)</th>
                      <th className="border border-blue-200 px-2 py-1 text-center">Volume</th>
                      <th className="border border-blue-200 px-2 py-1 text-center">Jumlah (Rp)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.detail_bulan.map((db, idx) => (
                      <tr key={db.bulan} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="border border-gray-200 px-2 py-1.5 font-medium text-gray-700 whitespace-nowrap">{db.bulan}</td>
                        <td className="border border-gray-200 px-1 py-1 w-20">
                          <input type="number" value={db.volume_anggaran} onChange={e => handleBulanChange(idx, 'volume_anggaran', e.target.value)} className="w-full px-2 py-1 border rounded text-right text-xs focus:outline-none focus:ring-1 focus:ring-blue-400" placeholder="0" />
                        </td>
                        <td className="border border-gray-200 px-1 py-1">
                          <input type="number" value={db.anggaran_bulan} onChange={e => handleBulanChange(idx, 'anggaran_bulan', e.target.value)} className="w-full px-2 py-1 border rounded text-right text-xs focus:outline-none focus:ring-1 focus:ring-blue-400" placeholder="0" />
                        </td>
                        <td className="border border-gray-200 px-1 py-1 w-20">
                          <input type="number" value={db.volume_realisasi} onChange={e => handleBulanChange(idx, 'volume_realisasi', e.target.value)} className="w-full px-2 py-1 border rounded text-right text-xs focus:outline-none focus:ring-1 focus:ring-green-400" placeholder="0" />
                        </td>
                        <td className="border border-gray-200 px-1 py-1">
                          <input type="number" value={db.realisasi_bulan} onChange={e => handleBulanChange(idx, 'realisasi_bulan', e.target.value)} className="w-full px-2 py-1 border rounded text-right text-xs focus:outline-none focus:ring-1 focus:ring-green-400" placeholder="0" />
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-blue-100 font-bold">
                      <td className="border border-blue-200 px-2 py-1.5 text-blue-800">TOTAL</td>
                      <td className="border border-blue-200 px-2 py-1.5 text-right text-blue-600">{formData.detail_bulan.reduce((s, d) => s + (parseFloat(d.volume_anggaran) || 0), 0).toLocaleString('id-ID')}</td>
                      <td className="border border-blue-200 px-2 py-1.5 text-right text-blue-800">{formData.detail_bulan.reduce((s, d) => s + (parseFloat(d.anggaran_bulan) || 0), 0).toLocaleString('id-ID')}</td>
                      <td className="border border-blue-200 px-2 py-1.5 text-right text-green-600">{formData.detail_bulan.reduce((s, d) => s + (parseFloat(d.volume_realisasi) || 0), 0).toLocaleString('id-ID')}</td>
                      <td className="border border-blue-200 px-2 py-1.5 text-right text-green-700">{formData.detail_bulan.reduce((s, d) => s + (parseFloat(d.realisasi_bulan) || 0), 0).toLocaleString('id-ID')}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Batal</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editingId ? '💾 Simpan' : '➕ Tambah'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={v => { if (!v) setDeleteItem(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>🗑️ Hapus Kegiatan {rkasWord}?</AlertDialogTitle>
            <AlertDialogDescription>Anda yakin ingin menghapus <strong>"{deleteItem?.uraian_kegiatan}"</strong> dari {rkasWord}?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}