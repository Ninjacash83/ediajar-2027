import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Wallet, TrendingUp, PiggyBank, HandCoins, Search, Printer, CreditCard, ChevronDown, ChevronUp, PlusCircle } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import PageHeader from '@/components/ui/PageHeader';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const defaultSimpanan = {
  jenis: 'Simpanan Pokok',
  tipe_anggota: 'Siswa',
  nama_anggota: '',
  kelas: '',
  tanggal: format(new Date(), 'yyyy-MM-dd'),
  nominal: 0,
  keterangan: '',
};

const defaultPinjaman = {
  tipe_anggota: 'Siswa',
  nama_anggota: '',
  kelas: '',
  tanggal_pinjam: format(new Date(), 'yyyy-MM-dd'),
  jumlah_pinjam: 0,
  cicilan_per_bulan: 0,
  bunga_persen: 0,
  total_bayar: 0,
  sisa_pinjaman: 0,
  status: 'Berjalan',
  keterangan: '',
};

function useMembersData() {
  const { data: students = [] } = useQuery({
    queryKey: ['studentsForCoop'],
    queryFn: () => base44.entities.Student.list('nama', 500),
  });
  const { data: teachers = [] } = useQuery({
    queryKey: ['teachersForCoop'],
    queryFn: () => base44.entities.Teacher.list('nama', 500),
  });
  return { students, teachers };
}

function MemberSelect({ tipeAnggota, value, onChange, students, teachers }) {
  const { studentWord, teacherWord } = useSchoolTerminology();
  const options = tipeAnggota === 'Guru' ? teachers : students;
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
      required
    >
      <option value="">-- Pilih {tipeAnggota === 'Guru' ? teacherWord : studentWord} --</option>
      {options.map(o => (
        <option key={o.id} value={o.nama}>{o.nama}</option>
      ))}
    </select>
  );
}

function printKartuSimpanan(anggota, jenis, riwayat) {
  const total = riwayat.reduce((s, i) => s + (i.nominal || 0), 0);
  const rows = riwayat
    .sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal))
    .map((r, idx) => `
    <tr>
      <td style="text-align:center">${idx + 1}</td>
      <td>${r.tanggal || '-'}</td>
      <td>Rp ${(r.nominal || 0).toLocaleString('id-ID')}</td>
      <td>${r.keterangan || '-'}</td>
    </tr>`).join('');
  const html = `
    <html><head><title>Kartu ${jenis}</title>
    <style>
      body { font-family: Arial, sans-serif; font-size: 12px; margin: 20px; }
      .header { border: 2px solid #333; padding: 12px 16px; margin-bottom: 16px; border-radius: 6px; }
      .header h2 { margin: 0 0 4px; font-size: 16px; text-align: center; }
      .header-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; margin-top: 10px; font-size: 12px; }
      .label { color: #666; font-size: 11px; }
      table { width: 100%; border-collapse: collapse; margin-top: 8px; }
      th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
      th { background: #f0f4ff; font-size: 11px; }
      .total-row { font-weight: bold; background: #e8f0fe; }
      @media print { body { margin: 10px; } }
    </style></head><body>
    <div class="header">
      <h2>KARTU ${jenis.toUpperCase()}</h2>
      <div class="header-grid">
        <div><span class="label">Nama Anggota</span><br/><strong>${anggota.nama_anggota}</strong></div>
        <div><span class="label">Kelas / Jabatan</span><br/><strong>${anggota.kelas || '-'}</strong></div>
        <div><span class="label">Tipe Anggota</span><br/><strong>${anggota.tipe_anggota || 'Siswa'}</strong></div>
        <div><span class="label">Total Simpanan</span><br/><strong style="color:#1a56db">Rp ${total.toLocaleString('id-ID')}</strong></div>
      </div>
    </div>
    <table>
      <thead><tr><th style="text-align:center">No</th><th>Tanggal</th><th>Nominal</th><th>Keterangan</th></tr></thead>
      <tbody>
        ${rows}
        <tr class="total-row"><td colspan="2" style="text-align:center">TOTAL</td><td>Rp ${total.toLocaleString('id-ID')}</td><td></td></tr>
      </tbody>
    </table>
    </body></html>`;
  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
  w.print();
}

function printKartuPinjaman(item, riwayatCicilan) {
  const totalCicilan = riwayatCicilan.reduce((s, r) => s + (r.nominal || 0), 0);
  const cicilanRows = riwayatCicilan
    .sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal))
    .map((r, idx) => `
    <tr>
      <td style="text-align:center">${idx + 1}</td>
      <td>${r.tanggal || '-'}</td>
      <td>Rp ${(r.nominal || 0).toLocaleString('id-ID')}</td>
      <td>${r.keterangan || '-'}</td>
    </tr>`).join('');

  const html = `
    <html><head><title>Kartu Pinjaman</title>
    <style>
      body { font-family: Arial, sans-serif; font-size: 12px; margin: 20px; }
      .header { border: 2px solid #333; padding: 12px 16px; margin-bottom: 16px; border-radius: 6px; }
      .header h2 { margin: 0 0 4px; font-size: 16px; text-align: center; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; margin-top: 10px; }
      .label { color: #666; font-size: 11px; }
      table { width: 100%; border-collapse: collapse; margin-top: 8px; }
      th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
      th { background: #fff3e0; font-size: 11px; }
      .info-table td { border: none; padding: 3px 8px; }
      .total-row { font-weight: bold; background: #fff3e0; }
      .status-lunas { color: green; font-weight: bold; }
      .status-berjalan { color: orange; font-weight: bold; }
      .section-title { font-weight: bold; margin: 12px 0 4px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
      @media print { body { margin: 10px; } }
    </style></head><body>
    <div class="header">
      <h2>KARTU SIMPAN PINJAM</h2>
      <div class="grid">
        <div><span class="label">Nama Anggota</span><br/><strong>${item.nama_anggota}</strong></div>
        <div><span class="label">Kelas / Jabatan</span><br/><strong>${item.kelas || '-'}</strong></div>
        <div><span class="label">Tipe</span><br/><strong>${item.tipe_anggota || 'Siswa'}</strong></div>
        <div><span class="label">Tanggal Pinjam</span><br/><strong>${item.tanggal_pinjam || '-'}</strong></div>
      </div>
    </div>
    <div class="section-title">Informasi Pinjaman</div>
    <table class="info-table">
      <tbody>
        <tr><td>Jumlah Pinjaman</td><td>Rp ${(item.jumlah_pinjam || 0).toLocaleString('id-ID')}</td><td>Bunga (${item.bunga_persen || 0}%)</td><td>Rp ${((item.bunga_persen / 100) * (item.jumlah_pinjam || 0)).toLocaleString('id-ID')}</td></tr>
        <tr><td><strong>Total yang Harus Dibayar</strong></td><td><strong>Rp ${(item.total_bayar || 0).toLocaleString('id-ID')}</strong></td><td>Cicilan per Bulan</td><td>Rp ${(item.cicilan_per_bulan || 0).toLocaleString('id-ID')}</td></tr>
        <tr><td>Sisa Pinjaman</td><td>Rp ${(item.sisa_pinjaman || 0).toLocaleString('id-ID')}</td><td>Status</td><td class="${item.status === 'Lunas' ? 'status-lunas' : 'status-berjalan'}">${item.status || '-'}</td></tr>
      </tbody>
    </table>
    ${cicilanRows ? `
    <div class="section-title">Riwayat Pembayaran Cicilan</div>
    <table>
      <thead><tr><th style="text-align:center">No</th><th>Tanggal</th><th>Nominal</th><th>Keterangan</th></tr></thead>
      <tbody>
        ${cicilanRows}
        <tr class="total-row"><td colspan="2" style="text-align:center">TOTAL TERBAYAR</td><td>Rp ${totalCicilan.toLocaleString('id-ID')}</td><td></td></tr>
      </tbody>
    </table>` : ''}
    </body></html>`;
  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
  w.print();
}

function printLaporan(title, columns, rows, periode, tipeAnggota) {
  const periodeLabel = { semua: 'Semua Periode', mingguan: 'Minggu Ini', bulanan: 'Bulan Ini', tahunan: 'Tahun Ini' }[periode] || '';
  const html = `
    <html><head><title>${title}</title>
    <style>
      body { font-family: Arial, sans-serif; font-size: 12px; }
      h2 { text-align: center; margin-bottom: 4px; }
      p { text-align: center; margin: 0 0 12px; color: #555; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
      th { background: #f0f0f0; }
    </style></head><body>
    <h2>${title}</h2>
    <p>${periodeLabel} | Anggota: ${tipeAnggota || 'Semua'}</p>
    <table>
      <thead><tr>${columns.map(c => `<th>${c.header}</th>`).join('')}</tr></thead>
      <tbody>
        ${rows.map(r => `<tr>${columns.map(c => `<td>${c.render(r)}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>
    </body></html>`;
  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
  w.print();
}

// ---- SIMPANAN TAB ----
function SimpananTab({ jenis, canCreate, canEdit, canDelete }) {
  const queryClient = useQueryClient();
  const { students, teachers } = useMembersData();
  const { studentWord, teacherWord, classWord } = useSchoolTerminology();
  const [search, setSearch] = useState('');
  const [filterTipe, setFilterTipe] = useState('semua');
  const [expandedAnggota, setExpandedAnggota] = useState(null);

  // Dialog: tambah anggota baru
  const [showNewAnggotaForm, setShowNewAnggotaForm] = useState(false);
  const [newAnggotaData, setNewAnggotaData] = useState({ ...defaultSimpanan, jenis });

  // Dialog: tambah setoran ke anggota existing
  const [showSetoranForm, setShowSetoranForm] = useState(false);
  const [setoranTarget, setSetoranTarget] = useState(null); // {nama_anggota, kelas, tipe_anggota}
  const [setoranData, setSetoranData] = useState({ tanggal: format(new Date(), 'yyyy-MM-dd'), nominal: 0, keterangan: '' });

  // Dialog: edit transaksi
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [showDelete, setShowDelete] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['cooperativeSimpanan', jenis],
    queryFn: () => base44.entities.CooperativeSimpanan.filter({ jenis }),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CooperativeSimpanan.create(data),
    onSuccess: () => { queryClient.invalidateQueries(['cooperativeSimpanan', jenis]); toast.success('Data berhasil disimpan'); },
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CooperativeSimpanan.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries(['cooperativeSimpanan', jenis]); toast.success('Data berhasil diperbarui'); setShowEditForm(false); setEditingItem(null); },
  });
  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CooperativeSimpanan.delete(id),
    onSuccess: () => { queryClient.invalidateQueries(['cooperativeSimpanan', jenis]); toast.success('Data berhasil dihapus'); },
  });

  // Group items by anggota
  const grouped = useMemo(() => {
    const map = {};
    items.forEach(item => {
      const key = item.nama_anggota;
      if (!map[key]) map[key] = { nama_anggota: item.nama_anggota, kelas: item.kelas, tipe_anggota: item.tipe_anggota || 'Siswa', transaksi: [] };
      map[key].transaksi.push(item);
    });
    return Object.values(map);
  }, [items]);

  const filteredGrouped = useMemo(() => {
    let result = grouped;
    if (filterTipe !== 'semua') result = result.filter(g => g.tipe_anggota === filterTipe);
    if (search) result = result.filter(g => g.nama_anggota?.toLowerCase().includes(search.toLowerCase()) || g.kelas?.toLowerCase().includes(search.toLowerCase()));
    return result;
  }, [grouped, filterTipe, search]);

  const totalNominal = filteredGrouped.reduce((s, g) => s + g.transaksi.reduce((ss, t) => ss + (t.nominal || 0), 0), 0);

  const handleTambahAnggotaBaru = (e) => {
    e.preventDefault();
    createMutation.mutate(newAnggotaData);
    setShowNewAnggotaForm(false);
    setNewAnggotaData({ ...defaultSimpanan, jenis });
  };

  const handleTambahSetoran = (e) => {
    e.preventDefault();
    createMutation.mutate({
      jenis,
      tipe_anggota: setoranTarget.tipe_anggota,
      nama_anggota: setoranTarget.nama_anggota,
      kelas: setoranTarget.kelas,
      ...setoranData,
    });
    setShowSetoranForm(false);
    setSetoranData({ tanggal: format(new Date(), 'yyyy-MM-dd'), nominal: 0, keterangan: '' });
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate({ id: editingItem.id, data: editingItem });
  };

  const openSetoran = (anggota) => {
    setSetoranTarget(anggota);
    setSetoranData({ tanggal: format(new Date(), 'yyyy-MM-dd'), nominal: 0, keterangan: '' });
    setShowSetoranForm(true);
  };

  const openEdit = (item) => { setEditingItem({ ...item }); setShowEditForm(true); };

  const printCols = [
    { header: 'No', render: (_, idx) => idx + 1 },
    { header: 'Nama Anggota', render: (g) => g.nama_anggota },
    { header: classWord, render: (g) => g.kelas || '-' },
    { header: 'Tipe', render: (g) => g.tipe_anggota || 'Siswa' },
    { header: 'Jumlah Setoran', render: (g) => g.transaksi.length },
    { header: 'Total (Rp)', render: (g) => g.transaksi.reduce((s, t) => s + (t.nominal || 0), 0).toLocaleString('id-ID') },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[160px] max-w-xs">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <Input placeholder="Cari anggota..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <select value={filterTipe} onChange={e => setFilterTipe(e.target.value)} className="border border-input rounded-md px-3 py-2 text-sm bg-background">
          <option value="semua">Semua Anggota</option>
          <option value="Siswa">{studentWord}</option>
          <option value="Guru">{teacherWord}</option>
        </select>
        <Button variant="outline" onClick={() => printLaporan(`Laporan ${jenis}`, printCols.map((c, i) => ({ header: c.header, render: (r) => c.render(r, i) })), filteredGrouped, 'semua', filterTipe === 'semua' ? 'Semua' : filterTipe)}>
          <Printer className="w-4 h-4 mr-1" /> Cetak Laporan
        </Button>
        {canCreate && (
          <Button onClick={() => setShowNewAnggotaForm(true)} className="bg-blue-600">
            <Plus className="w-4 h-4 mr-1" /> Tambah Anggota
          </Button>
        )}
      </div>

      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-4">
          <p className="text-sm text-blue-600 font-medium">Total {jenis}</p>
          <p className="text-2xl font-bold text-blue-800">Rp {totalNominal.toLocaleString('id-ID')}</p>
          <p className="text-xs text-blue-500">{filteredGrouped.length} anggota</p>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="text-center py-8 text-gray-400">Memuat data...</div>
      ) : filteredGrouped.length === 0 ? (
        <div className="text-center py-8 text-gray-400">Belum ada data</div>
      ) : (
        <div className="space-y-2">
          {filteredGrouped.map((anggota) => {
            const totalAnggota = anggota.transaksi.reduce((s, t) => s + (t.nominal || 0), 0);
            const isExpanded = expandedAnggota === anggota.nama_anggota;
            return (
              <div key={anggota.nama_anggota} className="border rounded-lg bg-white overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50" onClick={() => setExpandedAnggota(isExpanded ? null : anggota.nama_anggota)}>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${anggota.tipe_anggota === 'Guru' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>{anggota.tipe_anggota}</span>
                    <div>
                      <p className="font-semibold text-gray-800">{anggota.nama_anggota}</p>
                      {anggota.kelas && <p className="text-xs text-gray-500">{anggota.kelas}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-bold text-blue-700">Rp {totalAnggota.toLocaleString('id-ID')}</p>
                      <p className="text-xs text-gray-500">{anggota.transaksi.length} setoran</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="outline" onClick={e => { e.stopPropagation(); printKartuSimpanan(anggota, jenis, anggota.transaksi); }}>
                        <CreditCard className="w-3 h-3 mr-1" /> Kartu
                      </Button>
                      {canCreate && (
                        <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={e => { e.stopPropagation(); openSetoran(anggota); }}>
                          <PlusCircle className="w-3 h-3 mr-1" /> Setoran
                        </Button>
                      )}
                    </div>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                  </div>
                </div>
                {isExpanded && (
                  <div className="border-t bg-gray-50 px-4 py-3">
                    <table className="w-full text-sm">
                      <thead><tr className="text-xs text-gray-500 border-b">
                        <th className="text-left py-1">Tanggal</th>
                        <th className="text-left py-1">Nominal</th>
                        <th className="text-left py-1">Keterangan</th>
                        <th className="text-left py-1">Aksi</th>
                      </tr></thead>
                      <tbody>
                        {anggota.transaksi.sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal)).map(t => (
                          <tr key={t.id} className="border-b last:border-0">
                            <td className="py-1.5">{t.tanggal || '-'}</td>
                            <td className="py-1.5 font-medium">Rp {(t.nominal || 0).toLocaleString('id-ID')}</td>
                            <td className="py-1.5 text-gray-500">{t.keterangan || '-'}</td>
                            <td className="py-1.5">
                              <div className="flex gap-1">
                                {canEdit && <Button size="sm" variant="outline" className="h-6 px-2 text-xs" onClick={() => openEdit(t)}>Edit</Button>}
                                {canDelete && <Button size="sm" variant="outline" className="h-6 px-2 text-xs text-red-600 hover:text-red-700" onClick={() => { setDeleteId(t.id); setShowDelete(true); }}>Hapus</Button>}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Dialog Tambah Anggota Baru */}
      <Dialog open={showNewAnggotaForm} onOpenChange={setShowNewAnggotaForm}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Tambah Anggota {jenis}</DialogTitle></DialogHeader>
          <form onSubmit={handleTambahAnggotaBaru} className="space-y-3">
            <div>
              <Label>Tipe Anggota</Label>
              <select value={newAnggotaData.tipe_anggota} onChange={e => setNewAnggotaData({ ...newAnggotaData, tipe_anggota: e.target.value, nama_anggota: '', kelas: '' })} className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background">
                <option value="Siswa">{studentWord}</option>
                <option value="Guru">{teacherWord}</option>
              </select>
            </div>
            <div>
              <Label>Nama Anggota</Label>
              <MemberSelect tipeAnggota={newAnggotaData.tipe_anggota} value={newAnggotaData.nama_anggota} onChange={v => setNewAnggotaData({ ...newAnggotaData, nama_anggota: v })} students={students} teachers={teachers} />
            </div>
            <div>
              <Label>{classWord} / Jabatan</Label>
              <Input value={newAnggotaData.kelas} onChange={e => setNewAnggotaData({ ...newAnggotaData, kelas: e.target.value })} placeholder={`${classWord} atau Jabatan (opsional)`} />
            </div>
            <div>
              <Label>Tanggal</Label>
              <Input type="date" value={newAnggotaData.tanggal} onChange={e => setNewAnggotaData({ ...newAnggotaData, tanggal: e.target.value })} required />
            </div>
            <div>
              <Label>Nominal Setoran Awal (Rp)</Label>
              <Input type="number" value={newAnggotaData.nominal === 0 ? '' : newAnggotaData.nominal} onChange={e => setNewAnggotaData({ ...newAnggotaData, nominal: e.target.value === '' ? 0 : parseFloat(e.target.value) })} placeholder="0" required />
            </div>
            <div>
              <Label>Keterangan</Label>
              <Input value={newAnggotaData.keterangan} onChange={e => setNewAnggotaData({ ...newAnggotaData, keterangan: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowNewAnggotaForm(false)}>Batal</Button>
              <Button type="submit" className="bg-blue-600">Simpan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Tambah Setoran */}
      <Dialog open={showSetoranForm} onOpenChange={setShowSetoranForm}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Tambah Setoran — {setoranTarget?.nama_anggota}</DialogTitle></DialogHeader>
          <form onSubmit={handleTambahSetoran} className="space-y-3">
            <div>
              <Label>Tanggal</Label>
              <Input type="date" value={setoranData.tanggal} onChange={e => setSetoranData({ ...setoranData, tanggal: e.target.value })} required />
            </div>
            <div>
              <Label>Nominal (Rp)</Label>
              <Input type="number" value={setoranData.nominal === 0 ? '' : setoranData.nominal} onChange={e => setSetoranData({ ...setoranData, nominal: e.target.value === '' ? 0 : parseFloat(e.target.value) })} placeholder="0" required min={1} />
            </div>
            <div>
              <Label>Keterangan</Label>
              <Input value={setoranData.keterangan} onChange={e => setSetoranData({ ...setoranData, keterangan: e.target.value })} placeholder="Opsional" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowSetoranForm(false)}>Batal</Button>
              <Button type="submit" className="bg-green-600">Simpan Setoran</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Edit Transaksi */}
      <Dialog open={showEditForm} onOpenChange={setShowEditForm}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Edit Transaksi</DialogTitle></DialogHeader>
          {editingItem && (
            <form onSubmit={handleEditSubmit} className="space-y-3">
              <div>
                <Label>Tanggal</Label>
                <Input type="date" value={editingItem.tanggal} onChange={e => setEditingItem({ ...editingItem, tanggal: e.target.value })} required />
              </div>
              <div>
                <Label>Nominal (Rp)</Label>
                <Input type="number" value={editingItem.nominal === 0 ? '' : editingItem.nominal} onChange={e => setEditingItem({ ...editingItem, nominal: e.target.value === '' ? 0 : parseFloat(e.target.value) })} placeholder="0" required />
              </div>
              <div>
                <Label>Keterangan</Label>
                <Input value={editingItem.keterangan} onChange={e => setEditingItem({ ...editingItem, keterangan: e.target.value })} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowEditForm(false)}>Batal</Button>
                <Button type="submit" className="bg-blue-600">Perbarui</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog open={showDelete} onOpenChange={setShowDelete} onConfirm={() => { if (deleteId) { deleteMutation.mutate(deleteId); setShowDelete(false); setDeleteId(null); } }} title={`Hapus Data ${jenis}`} description="Apakah Anda yakin ingin menghapus data ini?" />
    </div>
  );
}

// ---- PINJAMAN TAB ----
function PinjamanTab({ canCreate, canEdit, canDelete }) {
  const queryClient = useQueryClient();
  const { students, teachers } = useMembersData();
  const { studentWord, teacherWord, classWord } = useSchoolTerminology();
  const [search, setSearch] = useState('');
  const [filterTipe, setFilterTipe] = useState('semua');
  const [expandedItem, setExpandedItem] = useState(null);

  const [showNewForm, setShowNewForm] = useState(false);
  const [formData, setFormData] = useState({ ...defaultPinjaman });

  const [showCicilanForm, setShowCicilanForm] = useState(false);
  const [cicilanTarget, setCicilanTarget] = useState(null);
  const [cicilanData, setCicilanData] = useState({ tanggal: format(new Date(), 'yyyy-MM-dd'), nominal: 0, keterangan: '' });

  const [showEditForm, setShowEditForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [showDelete, setShowDelete] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const { data: pinjamanItems = [], isLoading: loadingPinjaman } = useQuery({
    queryKey: ['cooperativePinjaman'],
    queryFn: () => base44.entities.CooperativePinjaman.list('-tanggal_pinjam'),
  });
  // Riwayat cicilan disimpan di CooperativeSimpanan dengan jenis khusus
  const { data: cicilanItems = [] } = useQuery({
    queryKey: ['cooperativeCicilan'],
    queryFn: () => base44.entities.CooperativeSimpanan.filter({ jenis: 'Cicilan Pinjaman' }),
  });

  const createPinjamanMutation = useMutation({
    mutationFn: (data) => base44.entities.CooperativePinjaman.create(data),
    onSuccess: () => { queryClient.invalidateQueries(['cooperativePinjaman']); toast.success('Data berhasil disimpan'); setShowNewForm(false); setFormData({ ...defaultPinjaman }); },
  });
  const updatePinjamanMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CooperativePinjaman.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries(['cooperativePinjaman']); toast.success('Data berhasil diperbarui'); setShowEditForm(false); setEditingItem(null); },
  });
  const deletePinjamanMutation = useMutation({
    mutationFn: (id) => base44.entities.CooperativePinjaman.delete(id),
    onSuccess: () => { queryClient.invalidateQueries(['cooperativePinjaman']); toast.success('Data berhasil dihapus'); },
  });
  const createCicilanMutation = useMutation({
    mutationFn: async ({ pinjaman, cicilan }) => {
      // Simpan cicilan
      await base44.entities.CooperativeSimpanan.create({
        jenis: 'Cicilan Pinjaman',
        tipe_anggota: pinjaman.tipe_anggota,
        nama_anggota: pinjaman.nama_anggota,
        kelas: pinjaman.kelas,
        tanggal: cicilan.tanggal,
        nominal: cicilan.nominal,
        keterangan: cicilan.keterangan,
        siswa_id: pinjaman.id, // pakai siswa_id untuk link ke pinjaman
      });
      // Update sisa pinjaman
      const newSisa = Math.max(0, (pinjaman.sisa_pinjaman || 0) - cicilan.nominal);
      const newStatus = newSisa <= 0 ? 'Lunas' : 'Berjalan';
      return base44.entities.CooperativePinjaman.update(pinjaman.id, {
        sisa_pinjaman: newSisa,
        status: newStatus,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['cooperativePinjaman']);
      queryClient.invalidateQueries(['cooperativeCicilan']);
      toast.success('Cicilan berhasil dicatat');
      setShowCicilanForm(false);
      setCicilanData({ tanggal: format(new Date(), 'yyyy-MM-dd'), nominal: 0, keterangan: '' });
    },
  });

  const filtered = useMemo(() => {
    let result = pinjamanItems;
    if (filterTipe !== 'semua') result = result.filter(i => (i.tipe_anggota || 'Siswa') === filterTipe);
    if (search) result = result.filter(i => i.nama_anggota?.toLowerCase().includes(search.toLowerCase()) || i.kelas?.toLowerCase().includes(search.toLowerCase()));
    return result;
  }, [pinjamanItems, filterTipe, search]);

  const totalPinjaman = filtered.reduce((s, i) => s + (i.jumlah_pinjam || 0), 0);
  const totalSisa = filtered.filter(i => i.status === 'Berjalan').reduce((s, i) => s + (i.sisa_pinjaman || 0), 0);

  const handleNewSubmit = (e) => {
    e.preventDefault();
    const bunga = (formData.bunga_persen / 100) * formData.jumlah_pinjam;
    const total = formData.jumlah_pinjam + bunga;
    const sisa = total;
    createPinjamanMutation.mutate({ ...formData, total_bayar: total, sisa_pinjaman: sisa });
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    updatePinjamanMutation.mutate({ id: editingItem.id, data: editingItem });
  };

  const handleCicilanSubmit = (e) => {
    e.preventDefault();
    createCicilanMutation.mutate({ pinjaman: cicilanTarget, cicilan: cicilanData });
  };

  const openCicilan = (item) => {
    setCicilanTarget(item);
    setCicilanData({ tanggal: format(new Date(), 'yyyy-MM-dd'), nominal: item.cicilan_per_bulan || 0, keterangan: '' });
    setShowCicilanForm(true);
  };

  const printCols = [
    { header: 'No', render: (_, idx) => idx + 1 },
    { header: 'Nama', render: (i) => i.nama_anggota },
    { header: classWord, render: (i) => i.kelas || '-' },
    { header: 'Jumlah Pinjam (Rp)', render: (i) => (i.jumlah_pinjam || 0).toLocaleString('id-ID') },
    { header: 'Sisa (Rp)', render: (i) => (i.sisa_pinjaman || 0).toLocaleString('id-ID') },
    { header: 'Status', render: (i) => i.status || '-' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[160px] max-w-xs">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <Input placeholder="Cari anggota..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <select value={filterTipe} onChange={e => setFilterTipe(e.target.value)} className="border border-input rounded-md px-3 py-2 text-sm bg-background">
          <option value="semua">Semua Anggota</option>
          <option value="Siswa">{studentWord}</option>
          <option value="Guru">{teacherWord}</option>
        </select>
        <Button variant="outline" onClick={() => printLaporan('Laporan Simpan Pinjam', printCols.map((c, i) => ({ header: c.header, render: (r) => c.render(r, i) })), filtered, 'semua', filterTipe === 'semua' ? 'Semua' : filterTipe)}>
          <Printer className="w-4 h-4 mr-1" /> Cetak Laporan
        </Button>
        {canCreate && (
          <Button onClick={() => setShowNewForm(true)} className="bg-blue-600">
            <Plus className="w-4 h-4 mr-1" /> Tambah Pinjaman
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-orange-50 border-orange-200">
          <CardContent className="pt-4">
            <p className="text-sm text-orange-600 font-medium">Total Pinjaman</p>
            <p className="text-xl font-bold text-orange-800">Rp {totalPinjaman.toLocaleString('id-ID')}</p>
          </CardContent>
        </Card>
        <Card className="bg-red-50 border-red-200">
          <CardContent className="pt-4">
            <p className="text-sm text-red-600 font-medium">Sisa Belum Lunas</p>
            <p className="text-xl font-bold text-red-800">Rp {totalSisa.toLocaleString('id-ID')}</p>
          </CardContent>
        </Card>
      </div>

      {loadingPinjaman ? (
        <div className="text-center py-8 text-gray-400">Memuat data...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-gray-400">Belum ada data pinjaman</div>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => {
            const riwayat = cicilanItems.filter(c => c.siswa_id === item.id);
            const isExpanded = expandedItem === item.id;
            const totalCicilan = riwayat.reduce((s, r) => s + (r.nominal || 0), 0);
            return (
              <div key={item.id} className="border rounded-lg bg-white overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50" onClick={() => setExpandedItem(isExpanded ? null : item.id)}>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${item.tipe_anggota === 'Guru' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>{item.tipe_anggota || 'Siswa'}</span>
                    <div>
                      <p className="font-semibold text-gray-800">{item.nama_anggota}</p>
                      <p className="text-xs text-gray-500">{item.kelas || ''} · {item.tanggal_pinjam}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-medium">Pinjam: <span className="text-orange-700 font-bold">Rp {(item.jumlah_pinjam || 0).toLocaleString('id-ID')}</span></p>
                      <p className="text-sm">Sisa: <span className={`font-bold ${item.sisa_pinjaman > 0 ? 'text-red-600' : 'text-green-600'}`}>Rp {(item.sisa_pinjaman || 0).toLocaleString('id-ID')}</span></p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${item.status === 'Lunas' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{item.status}</span>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="outline" onClick={e => { e.stopPropagation(); printKartuPinjaman(item, riwayat); }}>
                        <CreditCard className="w-3 h-3 mr-1" /> Kartu
                      </Button>
                      {canCreate && item.status === 'Berjalan' && (
                        <Button size="sm" className="bg-orange-600 hover:bg-orange-700" onClick={e => { e.stopPropagation(); openCicilan(item); }}>
                          <PlusCircle className="w-3 h-3 mr-1" /> Cicilan
                        </Button>
                      )}
                      {canEdit && <Button size="sm" variant="outline" onClick={e => { e.stopPropagation(); setEditingItem({ ...item }); setShowEditForm(true); }}>Edit</Button>}
                      {canDelete && <Button size="sm" variant="outline" className="text-red-600" onClick={e => { e.stopPropagation(); setDeleteId(item.id); setShowDelete(true); }}>Hapus</Button>}
                    </div>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                  </div>
                </div>
                {isExpanded && (
                  <div className="border-t bg-gray-50 px-4 py-3">
                    <p className="text-xs font-semibold text-gray-500 mb-2">Riwayat Cicilan ({riwayat.length} pembayaran · Total: Rp {totalCicilan.toLocaleString('id-ID')})</p>
                    {riwayat.length === 0 ? (
                      <p className="text-sm text-gray-400">Belum ada cicilan</p>
                    ) : (
                      <table className="w-full text-sm">
                        <thead><tr className="text-xs text-gray-500 border-b">
                          <th className="text-left py-1">Tanggal</th>
                          <th className="text-left py-1">Nominal</th>
                          <th className="text-left py-1">Keterangan</th>
                        </tr></thead>
                        <tbody>
                          {riwayat.sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal)).map(r => (
                            <tr key={r.id} className="border-b last:border-0">
                              <td className="py-1.5">{r.tanggal || '-'}</td>
                              <td className="py-1.5 font-medium">Rp {(r.nominal || 0).toLocaleString('id-ID')}</td>
                              <td className="py-1.5 text-gray-500">{r.keterangan || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Dialog Pinjaman Baru */}
      <Dialog open={showNewForm} onOpenChange={setShowNewForm}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Tambah Pinjaman Baru</DialogTitle></DialogHeader>
          <form onSubmit={handleNewSubmit} className="space-y-3">
            <div>
              <Label>Tipe Anggota</Label>
              <select value={formData.tipe_anggota} onChange={e => setFormData({ ...formData, tipe_anggota: e.target.value, nama_anggota: '', kelas: '' })} className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background">
                <option value="Siswa">{studentWord}</option>
                <option value="Guru">{teacherWord}</option>
              </select>
            </div>
            <div>
              <Label>Nama Anggota</Label>
              <MemberSelect tipeAnggota={formData.tipe_anggota} value={formData.nama_anggota} onChange={v => setFormData({ ...formData, nama_anggota: v })} students={students} teachers={teachers} />
            </div>
            <div>
              <Label>{classWord} / Jabatan</Label>
              <Input value={formData.kelas} onChange={e => setFormData({ ...formData, kelas: e.target.value })} placeholder={`${classWord} atau jabatan (opsional)`} />
            </div>
            <div>
              <Label>Tanggal Pinjam</Label>
              <Input type="date" value={formData.tanggal_pinjam} onChange={e => setFormData({ ...formData, tanggal_pinjam: e.target.value })} required />
            </div>
            <div>
              <Label>Jumlah Pinjaman (Rp)</Label>
              <Input type="number" value={formData.jumlah_pinjam === 0 ? '' : formData.jumlah_pinjam} onChange={e => setFormData({ ...formData, jumlah_pinjam: e.target.value === '' ? 0 : parseFloat(e.target.value) })} placeholder="0" required />
            </div>
            <div>
              <Label>Cicilan per Bulan (Rp)</Label>
              <Input type="number" value={formData.cicilan_per_bulan === 0 ? '' : formData.cicilan_per_bulan} onChange={e => setFormData({ ...formData, cicilan_per_bulan: e.target.value === '' ? 0 : parseFloat(e.target.value) })} placeholder="0" />
            </div>
            <div>
              <Label>Bunga (%)</Label>
              <Input type="number" value={formData.bunga_persen === 0 ? '' : formData.bunga_persen} onChange={e => setFormData({ ...formData, bunga_persen: e.target.value === '' ? 0 : parseFloat(e.target.value) })} placeholder="0" />
            </div>
            <div>
              <Label>Keterangan</Label>
              <Input value={formData.keterangan} onChange={e => setFormData({ ...formData, keterangan: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowNewForm(false)}>Batal</Button>
              <Button type="submit" className="bg-blue-600">Simpan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Cicilan */}
      <Dialog open={showCicilanForm} onOpenChange={setShowCicilanForm}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Tambah Cicilan — {cicilanTarget?.nama_anggota}</DialogTitle></DialogHeader>
          {cicilanTarget && (
            <div className="mb-3 p-3 bg-orange-50 rounded-lg text-sm">
              <p>Sisa pinjaman: <strong>Rp {(cicilanTarget.sisa_pinjaman || 0).toLocaleString('id-ID')}</strong></p>
              <p>Cicilan per bulan: <strong>Rp {(cicilanTarget.cicilan_per_bulan || 0).toLocaleString('id-ID')}</strong></p>
            </div>
          )}
          <form onSubmit={handleCicilanSubmit} className="space-y-3">
            <div>
              <Label>Tanggal</Label>
              <Input type="date" value={cicilanData.tanggal} onChange={e => setCicilanData({ ...cicilanData, tanggal: e.target.value })} required />
            </div>
            <div>
              <Label>Nominal Cicilan (Rp)</Label>
              <Input type="number" value={cicilanData.nominal === 0 ? '' : cicilanData.nominal} onChange={e => setCicilanData({ ...cicilanData, nominal: e.target.value === '' ? 0 : parseFloat(e.target.value) })} placeholder="0" required min={1} />
            </div>
            <div>
              <Label>Keterangan</Label>
              <Input value={cicilanData.keterangan} onChange={e => setCicilanData({ ...cicilanData, keterangan: e.target.value })} placeholder="Opsional" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowCicilanForm(false)}>Batal</Button>
              <Button type="submit" className="bg-orange-600">Catat Cicilan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Edit Pinjaman */}
      <Dialog open={showEditForm} onOpenChange={setShowEditForm}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit Pinjaman</DialogTitle></DialogHeader>
          {editingItem && (
            <form onSubmit={handleEditSubmit} className="space-y-3">
              <div>
                <Label>Jumlah Pinjaman (Rp)</Label>
                <Input type="number" value={editingItem.jumlah_pinjam === 0 ? '' : editingItem.jumlah_pinjam} onChange={e => setEditingItem({ ...editingItem, jumlah_pinjam: e.target.value === '' ? 0 : parseFloat(e.target.value) })} placeholder="0" />
              </div>
              <div>
                <Label>Cicilan per Bulan (Rp)</Label>
                <Input type="number" value={editingItem.cicilan_per_bulan === 0 ? '' : editingItem.cicilan_per_bulan} onChange={e => setEditingItem({ ...editingItem, cicilan_per_bulan: e.target.value === '' ? 0 : parseFloat(e.target.value) })} placeholder="0" />
              </div>
              <div>
                <Label>Bunga (%)</Label>
                <Input type="number" value={editingItem.bunga_persen === 0 ? '' : editingItem.bunga_persen} onChange={e => setEditingItem({ ...editingItem, bunga_persen: e.target.value === '' ? 0 : parseFloat(e.target.value) })} placeholder="0" />
              </div>
              <div>
                <Label>Sisa Pinjaman (Rp)</Label>
                <Input type="number" value={editingItem.sisa_pinjaman === 0 ? '' : editingItem.sisa_pinjaman} onChange={e => setEditingItem({ ...editingItem, sisa_pinjaman: e.target.value === '' ? 0 : parseFloat(e.target.value) })} placeholder="0" />
              </div>
              <div>
                <Label>Status</Label>
                <select value={editingItem.status} onChange={e => setEditingItem({ ...editingItem, status: e.target.value })} className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background">
                  <option value="Berjalan">Berjalan</option>
                  <option value="Lunas">Lunas</option>
                </select>
              </div>
              <div>
                <Label>Keterangan</Label>
                <Input value={editingItem.keterangan} onChange={e => setEditingItem({ ...editingItem, keterangan: e.target.value })} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowEditForm(false)}>Batal</Button>
                <Button type="submit" className="bg-blue-600">Perbarui</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog open={showDelete} onOpenChange={setShowDelete} onConfirm={() => { if (deleteId) { deletePinjamanMutation.mutate(deleteId); setShowDelete(false); setDeleteId(null); } }} title="Hapus Data Pinjaman" description="Apakah Anda yakin ingin menghapus data ini?" />
    </div>
  );
}

export default function CooperativeSimpanan() {
  const { canCreate, canEdit, canDelete } = usePageLock('cooperative_simpanan');
  const { schoolWord } = useSchoolTerminology();
  return (
    <div>
      <PageHeader
        title="Simpanan Koperasi"
        description={`Kelola simpanan pokok, wajib, sukarela, dan simpan pinjam anggota koperasi ${schoolWord.toLowerCase()}`}
      />
      <Tabs defaultValue="pokok">
        <TabsList className="mb-6">
          <TabsTrigger value="pokok"><PiggyBank className="w-4 h-4 mr-1" />Simpanan Pokok</TabsTrigger>
          <TabsTrigger value="wajib"><Wallet className="w-4 h-4 mr-1" />Simpanan Wajib</TabsTrigger>
          <TabsTrigger value="sukarela"><TrendingUp className="w-4 h-4 mr-1" />Simpanan Sukarela</TabsTrigger>
          <TabsTrigger value="pinjam"><HandCoins className="w-4 h-4 mr-1" />Simpan Pinjam</TabsTrigger>
        </TabsList>
        <TabsContent value="pokok"><SimpananTab jenis="Simpanan Pokok" canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} /></TabsContent>
        <TabsContent value="wajib"><SimpananTab jenis="Simpanan Wajib" canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} /></TabsContent>
        <TabsContent value="sukarela"><SimpananTab jenis="Simpanan Sukarela" canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} /></TabsContent>
        <TabsContent value="pinjam"><PinjamanTab canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} /></TabsContent>
      </Tabs>
    </div>
  );
}