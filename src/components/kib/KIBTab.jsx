import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Printer, Download, Pencil, Trash2, FileSpreadsheet, Upload } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { useRef } from 'react';
import KIBFormModal from './KIBFormModal.jsx';
import KIBImportModal from './KIBImportModal.jsx';
import { printKIB } from './kibPrintUtils';
import { downloadKIBTemplate, parseKIBExcel } from './kibExcelUtils';

const KIB_INFO = {
  A: { title: 'KIB A - Tanah', color: 'bg-amber-100 text-amber-800', desc: 'Aset berupa bidang tanah' },
  B: { title: 'KIB B - Peralatan dan Mesin', color: 'bg-blue-100 text-blue-800', desc: 'Barang bergerak, elektronik, furnitur, kendaraan' },
  C: { title: 'KIB C - Gedung dan Bangunan', color: 'bg-green-100 text-green-800', desc: 'Bangunan fisik di lingkungan sekolah' },
  D: { title: 'KIB D - Jalan, Irigasi, dan Jaringan', color: 'bg-purple-100 text-purple-800', desc: 'Infrastruktur penunjang luar gedung' },
  E: { title: 'KIB E - Aset Tetap Lainnya', color: 'bg-pink-100 text-pink-800', desc: 'Koleksi perpustakaan, alat peraga, kesenian' },
  F: { title: 'KIB F - Konstruksi dalam Pengerjaan', color: 'bg-orange-100 text-orange-800', desc: 'Bangunan/infrastruktur yang belum selesai' },
};

const initialForm = {
  nama_barang: '', kode_barang: '', no_register: '', tahun_pengadaan: '',
  letak_lokasi: '', asal_usul: '', harga: '', kondisi: 'Baik', keterangan: '',
  hak_tanah: '', tgl_sertifikat: '', no_sertifikat: '', penggunaan: '',
  merk_tipe: '', ukuran_cc: '', bahan: '', no_pabrik: '', no_polisi: '',
  kondisi_fisik: '', tingkat: '', beton: '', tgl_dokumen: '', no_dokumen: '', status_tanah: '',
  konstruksi_spesifikasi: '', panjang: '', lebar: '', luas: '',
  judul_pengarang: '', kesenian_bahan_asal: '', hewan_tumbuhan_spesies: '', jumlah: '',
  fisik_bangunan: '', tgl_mulai_konstruksi: '', no_kode_tanah_kib_a: '', nilai_kontrak: '', persentase_fisik: '',
};

export default function KIBTab({ kibType, facilities, inventoryItems, schoolProfile, canCreate = true, canEdit = true, canDelete = true }) {
  const queryClient = useQueryClient();
  const excelInputRef = useRef(null);
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: kibItems = [], isLoading } = useQuery({
    queryKey: ['kibItems', kibType],
    queryFn: () => base44.entities.KIBItem.filter({ kib_type: kibType }),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    const payload = { ...formData, kib_type: kibType, harga: parseFloat(formData.harga) || 0, nilai_kontrak: parseFloat(formData.nilai_kontrak) || 0 };
    if (editingId) {
      await base44.entities.KIBItem.update(editingId, payload);
      toast.success('Data KIB berhasil diperbarui');
    } else {
      await base44.entities.KIBItem.create(payload);
      toast.success('Data KIB berhasil ditambahkan');
    }
    queryClient.invalidateQueries({ queryKey: ['kibItems', kibType] });
    setFormOpen(false);
    setFormData(initialForm);
    setEditingId(null);
    setIsProcessing(false);
  };

  const handleEdit = (item) => {
    setFormData({ ...initialForm, ...item });
    setEditingId(item.id);
    setFormOpen(true);
  };

  const handleDelete = async () => {
    await base44.entities.KIBItem.delete(selectedItem.id);
    toast.success('Data KIB berhasil dihapus');
    queryClient.invalidateQueries({ queryKey: ['kibItems', kibType] });
    setDeleteOpen(false);
  };

  const handleExcelImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setIsProcessing(true);
    try {
      const dataList = await parseKIBExcel(kibType, file);
      if (dataList.length === 0) { toast.error('Tidak ada data valid di file Excel'); setIsProcessing(false); return; }
      for (const d of dataList) await base44.entities.KIBItem.create(d);
      queryClient.invalidateQueries({ queryKey: ['kibItems', kibType] });
      toast.success(`${dataList.length} data berhasil diimpor dari Excel ke KIB ${kibType}`);
    } catch (err) {
      toast.error('Gagal membaca file Excel');
    }
    setIsProcessing(false);
  };

  const handleImport = async (dataList) => {
    setIsProcessing(true);
    for (const d of dataList) {
      await base44.entities.KIBItem.create(d);
    }
    queryClient.invalidateQueries({ queryKey: ['kibItems', kibType] });
    toast.success(`${dataList.length} data berhasil diimpor ke KIB ${kibType}`);
    setIsProcessing(false);
  };

  const info = KIB_INFO[kibType];

  const getPreviewCols = () => {
    if (kibType === 'A') return ['nama_barang', 'kode_barang', 'no_register', 'luas', 'letak_lokasi', 'hak_tanah', 'asal_usul'];
    if (kibType === 'B') return ['nama_barang', 'kode_barang', 'merk_tipe', 'bahan', 'tahun_pengadaan', 'asal_usul', 'kondisi'];
    if (kibType === 'C') return ['nama_barang', 'kode_barang', 'kondisi_fisik', 'luas', 'letak_lokasi', 'status_tanah', 'asal_usul'];
    if (kibType === 'D') return ['nama_barang', 'kode_barang', 'konstruksi_spesifikasi', 'panjang', 'lebar', 'luas', 'kondisi'];
    if (kibType === 'E') return ['nama_barang', 'kode_barang', 'judul_pengarang', 'jumlah', 'tahun_pengadaan', 'asal_usul', 'kondisi'];
    if (kibType === 'F') return ['nama_barang', 'fisik_bangunan', 'luas', 'letak_lokasi', 'tgl_mulai_konstruksi', 'persentase_fisik'];
    return [];
  };

  const colLabels = {
    nama_barang: 'Nama Barang', kode_barang: 'Kode', no_register: 'No.Reg', luas: 'Luas (m²)',
    letak_lokasi: 'Lokasi', hak_tanah: 'Hak Tanah', asal_usul: 'Asal Usul', kondisi: 'Kondisi',
    merk_tipe: 'Merk/Tipe', bahan: 'Bahan', tahun_pengadaan: 'Thn', no_pabrik: 'No.Pabrik',
    kondisi_fisik: 'Kondisi Fisik', status_tanah: 'Status Tanah', tingkat: 'Tingkat', beton: 'Beton',
    konstruksi_spesifikasi: 'Konstruksi', panjang: 'Panjang', lebar: 'Lebar',
    judul_pengarang: 'Judul/Pengarang', jumlah: 'Jumlah',
    fisik_bangunan: 'Fisik Bangunan', tgl_mulai_konstruksi: 'Tgl Mulai', persentase_fisik: '% Fisik',
  };

  const cols = getPreviewCols();

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <Badge className={info.color}>{info.title}</Badge>
          <p className="text-xs text-gray-500 mt-1">{info.desc} — {kibItems.length} data</p>
        </div>
        <div className="flex gap-2 flex-wrap justify-end">
          {canCreate && ['B', 'C', 'D', 'E'].includes(kibType) && (
            <Button variant="outline" size="sm" onClick={() => setImportOpen(true)} className="border-green-600 text-green-700 hover:bg-green-50">
              <Download className="w-4 h-4 mr-1" /> Import Data
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => downloadKIBTemplate(kibType)} className="border-emerald-600 text-emerald-700 hover:bg-emerald-50">
            <FileSpreadsheet className="w-4 h-4 mr-1" /> Unduh Template Excel
          </Button>
          {canCreate && (
            <>
              <input ref={excelInputRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleExcelImport} />
              <Button variant="outline" size="sm" onClick={() => excelInputRef.current?.click()} disabled={isProcessing} className="border-teal-600 text-teal-700 hover:bg-teal-50">
                <Upload className="w-4 h-4 mr-1" /> Import Excel
              </Button>
            </>
          )}
          <Button variant="outline" size="sm" onClick={() => printKIB(kibType, kibItems, schoolProfile)} className="border-blue-600 text-blue-700 hover:bg-blue-50">
            <Printer className="w-4 h-4 mr-1" /> Cetak KIB {kibType}
          </Button>
          {canCreate && (
            <Button size="sm" onClick={() => { setFormData(initialForm); setEditingId(null); setFormOpen(true); }} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-1" /> Tambah
            </Button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-xs">
          <thead className="bg-blue-600 text-white">
            <tr>
              <th className="px-2 py-2 text-left w-8">No</th>
              {cols.map(c => <th key={c} className="px-2 py-2 text-left whitespace-nowrap">{colLabels[c] || c}</th>)}
              <th className="px-2 py-2 text-left">Harga (Rp)</th>
              <th className="px-2 py-2 text-center w-20">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={cols.length + 3} className="text-center py-8 text-gray-400">Memuat data...</td></tr>
            ) : kibItems.length === 0 ? (
              <tr><td colSpan={cols.length + 3} className="text-center py-8 text-gray-400">Belum ada data KIB {kibType}</td></tr>
            ) : (
              kibItems.map((item, idx) => (
                <tr key={item.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-blue-50'}>
                  <td className="px-2 py-1.5 text-gray-500">{idx + 1}</td>
                  {cols.map(c => (
                    <td key={c} className="px-2 py-1.5 max-w-[140px] truncate" title={item[c] || ''}>
                      {c === 'kondisi' ? (
                        <Badge className={item[c] === 'Baik' ? 'bg-green-100 text-green-700 text-xs' : item[c] === 'Kurang Baik' ? 'bg-yellow-100 text-yellow-700 text-xs' : 'bg-red-100 text-red-700 text-xs'}>
                          {item[c] || '-'}
                        </Badge>
                      ) : (item[c] || '-')}
                    </td>
                  ))}
                  <td className="px-2 py-1.5">{item.harga ? `Rp ${Number(item.harga).toLocaleString('id-ID')}` : '-'}</td>
                  <td className="px-2 py-1.5">
                    <div className="flex gap-1 justify-center">
                      {canEdit && <button onClick={() => handleEdit(item)} className="p-1 hover:bg-blue-100 rounded text-blue-600"><Pencil className="w-3.5 h-3.5" /></button>}
                      {canDelete && <button onClick={() => { setSelectedItem(item); setDeleteOpen(true); }} className="p-1 hover:bg-red-100 rounded text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {kibItems.length > 0 && (
            <tfoot className="bg-gray-100 font-semibold text-xs">
              <tr>
                <td colSpan={cols.length + 1} className="px-2 py-1.5 text-right">Total:</td>
                <td className="px-2 py-1.5 text-blue-700">
                  Rp {kibItems.reduce((s, i) => s + (Number(i.harga) || 0), 0).toLocaleString('id-ID')}
                </td>
                <td></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      <KIBFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        kibType={kibType}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
        editingId={editingId}
        isProcessing={isProcessing}
      />

      <KIBImportModal
        open={importOpen}
        onOpenChange={setImportOpen}
        kibType={kibType}
        facilities={facilities}
        inventoryItems={inventoryItems}
        onImport={handleImport}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus data KIB?</AlertDialogTitle>
            <AlertDialogDescription>Data "{selectedItem?.nama_barang}" akan dihapus permanen.</AlertDialogDescription>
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