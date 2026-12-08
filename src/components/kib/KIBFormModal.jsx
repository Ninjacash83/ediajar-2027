import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

const FIELDS_BY_TYPE = {
  A: [
    { key: 'nama_barang', label: 'Nama Barang', required: true },
    { key: 'kode_barang', label: 'Kode Barang' },
    { key: 'no_register', label: 'No. Register' },
    { key: 'luas', label: 'Luas (m²)' },
    { key: 'letak_lokasi', label: 'Letak/Lokasi' },
    { key: 'hak_tanah', label: 'Hak Tanah' },
    { key: 'tgl_sertifikat', label: 'Tgl Sertifikat' },
    { key: 'no_sertifikat', label: 'No. Sertifikat' },
    { key: 'penggunaan', label: 'Penggunaan' },
    { key: 'asal_usul', label: 'Asal Usul' },
    { key: 'tahun_pengadaan', label: 'Tahun Pengadaan' },
    { key: 'harga', label: 'Harga (Rp)', type: 'number' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
  ],
  B: [
    { key: 'nama_barang', label: 'Nama Barang', required: true },
    { key: 'kode_barang', label: 'Kode Barang' },
    { key: 'no_register', label: 'No. Register' },
    { key: 'merk_tipe', label: 'Merk/Tipe' },
    { key: 'ukuran_cc', label: 'Ukuran/CC' },
    { key: 'bahan', label: 'Bahan' },
    { key: 'tahun_pengadaan', label: 'Tahun Pengadaan' },
    { key: 'no_pabrik', label: 'No. Pabrik/Mesin' },
    { key: 'no_polisi', label: 'No. Polisi/BPKB' },
    { key: 'asal_usul', label: 'Asal Usul' },
    { key: 'letak_lokasi', label: 'Letak/Lokasi' },
    { key: 'harga', label: 'Harga (Rp)', type: 'number' },
    { key: 'kondisi', label: 'Kondisi', type: 'kondisi' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
  ],
  C: [
    { key: 'nama_barang', label: 'Nama Barang', required: true },
    { key: 'kode_barang', label: 'Kode Barang' },
    { key: 'no_register', label: 'No. Register' },
    { key: 'kondisi_fisik', label: 'Kondisi Fisik' },
    { key: 'luas', label: 'Luas (m²)' },
    { key: 'letak_lokasi', label: 'Letak/Lokasi' },
    { key: 'tingkat', label: 'Tingkat (Y/T)' },
    { key: 'beton', label: 'Beton (Y/T)' },
    { key: 'tgl_dokumen', label: 'Tgl Dokumen' },
    { key: 'no_dokumen', label: 'No. Dokumen' },
    { key: 'status_tanah', label: 'Status Tanah' },
    { key: 'asal_usul', label: 'Asal Usul' },
    { key: 'tahun_pengadaan', label: 'Tahun Pengadaan' },
    { key: 'harga', label: 'Harga (Rp)', type: 'number' },
    { key: 'kondisi', label: 'Kondisi', type: 'kondisi' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
  ],
  D: [
    { key: 'nama_barang', label: 'Nama Barang', required: true },
    { key: 'kode_barang', label: 'Kode Barang' },
    { key: 'no_register', label: 'No. Register' },
    { key: 'konstruksi_spesifikasi', label: 'Konstruksi/Spesifikasi' },
    { key: 'panjang', label: 'Panjang (m)' },
    { key: 'lebar', label: 'Lebar (m)' },
    { key: 'luas', label: 'Luas (m²)' },
    { key: 'letak_lokasi', label: 'Letak/Lokasi' },
    { key: 'tgl_dokumen', label: 'Tgl Dokumen' },
    { key: 'no_dokumen', label: 'No. Dokumen' },
    { key: 'asal_usul', label: 'Asal Usul' },
    { key: 'tahun_pengadaan', label: 'Tahun Pengadaan' },
    { key: 'harga', label: 'Harga (Rp)', type: 'number' },
    { key: 'kondisi', label: 'Kondisi', type: 'kondisi' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
  ],
  E: [
    { key: 'nama_barang', label: 'Nama Barang', required: true },
    { key: 'kode_barang', label: 'Kode Barang' },
    { key: 'no_register', label: 'No. Register' },
    { key: 'judul_pengarang', label: 'Judul/Pengarang (Buku)' },
    { key: 'kesenian_bahan_asal', label: 'Bahan/Asal (Kesenian)' },
    { key: 'hewan_tumbuhan_spesies', label: 'Spesies (Hewan/Tumbuhan)' },
    { key: 'jumlah', label: 'Jumlah' },
    { key: 'asal_usul', label: 'Asal Usul' },
    { key: 'tahun_pengadaan', label: 'Tahun Pengadaan' },
    { key: 'letak_lokasi', label: 'Letak/Lokasi' },
    { key: 'harga', label: 'Harga (Rp)', type: 'number' },
    { key: 'kondisi', label: 'Kondisi', type: 'kondisi' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
  ],
  F: [
    { key: 'nama_barang', label: 'Nama Barang', required: true },
    { key: 'kode_barang', label: 'Kode Barang' },
    { key: 'fisik_bangunan', label: 'Fisik Bangunan (Tingkat/Beton)' },
    { key: 'luas', label: 'Luas (m²)' },
    { key: 'letak_lokasi', label: 'Letak/Lokasi' },
    { key: 'status_tanah', label: 'Status Tanah' },
    { key: 'tgl_mulai_konstruksi', label: 'Tgl Mulai Konstruksi' },
    { key: 'no_kode_tanah_kib_a', label: 'No. Kode Tanah (KIB A)' },
    { key: 'nilai_kontrak', label: 'Nilai Kontrak (Rp)', type: 'number' },
    { key: 'persentase_fisik', label: '% Fisik' },
    { key: 'asal_usul', label: 'Asal Usul' },
    { key: 'harga', label: 'Harga (Rp)', type: 'number' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
  ],
};

export default function KIBFormModal({ open, onOpenChange, kibType, formData, setFormData, onSubmit, editingId, isProcessing }) {
  const fields = FIELDS_BY_TYPE[kibType] || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editingId ? 'Edit' : 'Tambah'} Data KIB {kibType}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid grid-cols-2 gap-3 mt-2">
          {fields.map(f => (
            <div key={f.key} className={f.type === 'textarea' ? 'col-span-2' : ''}>
              <Label className="text-xs mb-1 block">{f.label}{f.required && <span className="text-red-500">*</span>}</Label>
              {f.type === 'textarea' ? (
                <Textarea
                  value={formData[f.key] || ''}
                  onChange={e => setFormData(prev => ({ ...prev, [f.key]: e.target.value }))}
                  rows={2}
                  className="text-sm"
                />
              ) : f.type === 'kondisi' ? (
                <Select value={formData[f.key] || 'Baik'} onValueChange={v => setFormData(prev => ({ ...prev, [f.key]: v }))}>
                  <SelectTrigger className="text-sm h-8"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Baik">Baik</SelectItem>
                    <SelectItem value="Kurang Baik">Kurang Baik</SelectItem>
                    <SelectItem value="Rusak Berat">Rusak Berat</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  type={f.type || 'text'}
                  value={formData[f.key] || ''}
                  onChange={e => setFormData(prev => ({ ...prev, [f.key]: e.target.value }))}
                  required={f.required}
                  className="text-sm h-8"
                />
              )}
            </div>
          ))}
          <div className="col-span-2 flex justify-end gap-2 pt-2 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
            <Button type="submit" disabled={isProcessing} className="bg-blue-600 hover:bg-blue-700">
              {isProcessing ? 'Menyimpan...' : (editingId ? 'Perbarui' : 'Simpan')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}