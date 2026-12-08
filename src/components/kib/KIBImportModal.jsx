import React, { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckSquare, Square } from 'lucide-react';

export default function KIBImportModal({ open, onOpenChange, kibType, facilities, inventoryItems, onImport }) {
  const [selected, setSelected] = useState([]);

  // Map source data to KIB fields based on type
  const sourceData = React.useMemo(() => {
    if (kibType === 'C') {
      return facilities.map(f => ({
        _id: f.id,
        _label: `${f.nama_ruangan || f.nama || '-'} (Sarana)`,
        nama_barang: f.nama_ruangan || f.nama || '',
        luas: f.luas ? String(f.luas) : '',
        kondisi: f.kondisi || 'Baik',
        letak_lokasi: f.lokasi || '',
        kode_barang: f.kode || '',
        tahun_pengadaan: f.tahun_pengadaan || '',
        kib_type: 'C',
      }));
    }
    if (kibType === 'D') {
      return facilities.filter(f => f.kategori === 'Infrastruktur' || f.jenis === 'infrastruktur').map(f => ({
        _id: f.id,
        _label: `${f.nama_ruangan || f.nama || '-'} (Infrastruktur)`,
        nama_barang: f.nama_ruangan || f.nama || '',
        luas: f.luas ? String(f.luas) : '',
        kondisi: f.kondisi || 'Baik',
        letak_lokasi: f.lokasi || '',
        kode_barang: f.kode || '',
        tahun_pengadaan: f.tahun_pengadaan || '',
        kib_type: 'D',
      }));
    }
    // B and E: from inventory items
    return inventoryItems.map(item => ({
      _id: item.id,
      _label: `${item.nama_barang || item.nama || '-'} (Inventaris)`,
      nama_barang: item.nama_barang || item.nama || '',
      kode_barang: item.kode_barang || item.kode || '',
      no_register: item.no_register || '',
      merk_tipe: item.merk_tipe || item.merk || '',
      bahan: item.bahan || '',
      tahun_pengadaan: item.tahun_pengadaan || item.tahun || '',
      asal_usul: item.asal_usul || item.asal || '',
      letak_lokasi: item.lokasi || item.letak_lokasi || '',
      kondisi: item.kondisi || 'Baik',
      harga: item.harga || 0,
      judul_pengarang: item.judul_pengarang || '',
      jumlah: item.jumlah ? String(item.jumlah) : '',
      kib_type: kibType,
    }));
  }, [kibType, facilities, inventoryItems]);

  const toggleSelect = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const toggleAll = () => {
    if (selected.length === sourceData.length) setSelected([]);
    else setSelected(sourceData.map(d => d._id));
  };

  const handleImport = () => {
    const toImport = sourceData
      .filter(d => selected.includes(d._id))
      .map(({ _id, _label, ...rest }) => rest);
    onImport(toImport);
    setSelected([]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import Data ke KIB {kibType}</DialogTitle>
        </DialogHeader>
        <p className="text-xs text-gray-500 mb-3">
          Pilih data dari {['B', 'E'].includes(kibType) ? 'Inventaris Barang' : 'Sarana Prasarana'} yang akan diimpor.
        </p>

        {sourceData.length === 0 ? (
          <p className="text-center text-gray-400 py-8 text-sm">Tidak ada data sumber tersedia.</p>
        ) : (
          <>
            <div className="flex items-center justify-between mb-2">
              <button onClick={toggleAll} className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline">
                {selected.length === sourceData.length ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                Pilih Semua ({sourceData.length})
              </button>
              <Badge className="bg-blue-100 text-blue-700 text-xs">{selected.length} dipilih</Badge>
            </div>
            <div className="space-y-1 max-h-64 overflow-y-auto border rounded-lg p-2">
              {sourceData.map(d => (
                <div
                  key={d._id}
                  onClick={() => toggleSelect(d._id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded cursor-pointer text-sm transition-colors ${selected.includes(d._id) ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50'}`}
                >
                  {selected.includes(d._id) ? <CheckSquare className="w-4 h-4 text-blue-600 flex-shrink-0" /> : <Square className="w-4 h-4 text-gray-400 flex-shrink-0" />}
                  <span className="truncate">{d._label}</span>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="flex justify-end gap-2 pt-3 border-t mt-3">
          <Button variant="outline" onClick={() => { setSelected([]); onOpenChange(false); }}>Batal</Button>
          <Button onClick={handleImport} disabled={selected.length === 0} className="bg-green-600 hover:bg-green-700">
            Import {selected.length > 0 ? `(${selected.length})` : ''}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}