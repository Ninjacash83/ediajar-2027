import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Printer, Pencil, Mail, ArrowDownLeft, ArrowUpRight, Search } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { buildKopSuratHTML, KOP_CSS } from '@/components/utils/kopSuratHTML';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const today = format(new Date(), 'yyyy-MM-dd');

export default function BukuAgendaSurat() {
  const { isViewOnly } = usePageLock('buku_agenda_surat');
  const { schoolWord } = useSchoolTerminology();
  const [activeTab, setActiveTab] = useState('masuk');
  const [isOpen, setIsOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [search, setSearch] = useState('');
  const [formMasuk, setFormMasuk] = useState({ nomor_surat: '', tanggal_surat: today, tanggal_terima: today, pengirim: '', perihal: '', disposisi: '', keterangan: '' });
  const [formKeluar, setFormKeluar] = useState({ nomor_surat: '', tanggal_surat: today, tujuan: '', perihal: '', keterangan: '' });
  const qc = useQueryClient();

  const { data: incoming = [], isLoading: li } = useQuery({ queryKey: ['incomingMails'], queryFn: () => base44.entities.IncomingMail.list('-tanggal_terima') });
  const { data: outgoing = [], isLoading: lo } = useQuery({ queryKey: ['outgoingMails'], queryFn: () => base44.entities.OutgoingMail.list('-tanggal_surat') });
  const { data: school } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || {}; } });

  const mutIn = {
    create: useMutation({ mutationFn: d => base44.entities.IncomingMail.create(d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['incomingMails'] }); toast.success('Surat masuk ditambahkan'); setIsOpen(false); } }),
    update: useMutation({ mutationFn: ({ id, d }) => base44.entities.IncomingMail.update(id, d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['incomingMails'] }); toast.success('Diperbarui'); setIsOpen(false); } }),
  };
  const mutOut = {
    create: useMutation({ mutationFn: d => base44.entities.OutgoingMail.create(d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['outgoingMails'] }); toast.success('Surat keluar ditambahkan'); setIsOpen(false); } }),
    update: useMutation({ mutationFn: ({ id, d }) => base44.entities.OutgoingMail.update(id, d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['outgoingMails'] }); toast.success('Diperbarui'); setIsOpen(false); } }),
  };

  const openAdd = () => {
    setEditData(null);
    if (activeTab === 'masuk') setFormMasuk({ nomor_surat: '', tanggal_surat: today, tanggal_terima: today, pengirim: '', perihal: '', disposisi: '', keterangan: '' });
    else setFormKeluar({ nomor_surat: '', tanggal_surat: today, tujuan: '', perihal: '', keterangan: '' });
    setIsOpen(true);
  };
  const openEdit = (row) => {
    setEditData(row);
    if (activeTab === 'masuk') setFormMasuk(row);
    else setFormKeluar(row);
    setIsOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (activeTab === 'masuk') editData ? mutIn.update.mutate({ id: editData.id, d: formMasuk }) : mutIn.create.mutate(formMasuk);
    else editData ? mutOut.update.mutate({ id: editData.id, d: formKeluar }) : mutOut.create.mutate(formKeluar);
  };

  const print = () => {
    const data = activeTab === 'masuk' ? incoming : outgoing;
    const title = activeTab === 'masuk' ? 'BUKU AGENDA SURAT MASUK' : 'BUKU AGENDA SURAT KELUAR';
    const rows = data.map((m, i) => activeTab === 'masuk'
      ? `<tr><td>${i+1}</td><td>${m.nomor_surat||'-'}</td><td>${m.tanggal_surat ? format(new Date(m.tanggal_surat),'dd/MM/yyyy') : '-'}</td><td>${m.tanggal_terima ? format(new Date(m.tanggal_terima),'dd/MM/yyyy') : '-'}</td><td>${m.pengirim||'-'}</td><td>${m.perihal||'-'}</td><td>${m.disposisi||'-'}</td><td>${m.keterangan||'-'}</td></tr>`
      : `<tr><td>${i+1}</td><td>${m.nomor_surat||'-'}</td><td>${m.tanggal_surat ? format(new Date(m.tanggal_surat),'dd/MM/yyyy') : '-'}</td><td>${m.tujuan||'-'}</td><td>${m.perihal||'-'}</td><td>${m.keterangan||'-'}</td></tr>`
    ).join('');
    const headers = activeTab === 'masuk'
      ? '<th>No</th><th>No. Surat</th><th>Tgl Surat</th><th>Tgl Terima</th><th>Pengirim</th><th>Perihal</th><th>Disposisi</th><th>Ket</th>'
      : '<th>No</th><th>No. Surat</th><th>Tgl Surat</th><th>Tujuan</th><th>Perihal</th><th>Ket</th>';
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>${title}</title><style>${KOP_CSS}</style></head><body>
    ${buildKopSuratHTML(school)}
    <h2>${title}</h2>
    <p class="sub">Tahun Pelajaran: ${new Date().getFullYear()}/${new Date().getFullYear()+1}</p>
    <table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>
    <br/><p style="text-align:right;font-size:10px;">Dicetak: ${format(new Date(),'dd MMMM yyyy')}</p>
    </body></html>`);
    w.document.close(); w.print();
  };

  const dataMasuk = incoming.filter(m => !search || m.nomor_surat?.toLowerCase().includes(search.toLowerCase()) || m.pengirim?.toLowerCase().includes(search.toLowerCase()) || m.perihal?.toLowerCase().includes(search.toLowerCase()));
  const dataKeluar = outgoing.filter(m => !search || m.nomor_surat?.toLowerCase().includes(search.toLowerCase()) || m.tujuan?.toLowerCase().includes(search.toLowerCase()) || m.perihal?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Buku Agenda Surat</h1>
          <p className="text-gray-500 text-sm">Kelola surat masuk dan surat keluar {schoolWord.toLowerCase()}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={print}><Printer className="w-4 h-4 mr-2" />Cetak</Button>
          {!isViewOnly && <Button onClick={openAdd} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="w-4 h-4 mr-2" />Tambah</Button>}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-blue-200 bg-blue-50"><CardContent className="p-4 flex items-center gap-3">
          <ArrowDownLeft className="w-8 h-8 text-blue-600" />
          <div><p className="text-xs text-blue-500">Surat Masuk</p><p className="text-2xl font-bold text-blue-700">{incoming.length}</p></div>
        </CardContent></Card>
        <Card className="border-green-200 bg-green-50"><CardContent className="p-4 flex items-center gap-3">
          <ArrowUpRight className="w-8 h-8 text-green-600" />
          <div><p className="text-xs text-green-500">Surat Keluar</p><p className="text-2xl font-bold text-green-700">{outgoing.length}</p></div>
        </CardContent></Card>
      </div>

      {/* Tabs + Search */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex rounded-lg border overflow-hidden">
          <button onClick={() => setActiveTab('masuk')} className={`px-5 py-2 text-sm font-medium transition-colors ${activeTab==='masuk' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>Surat Masuk ({incoming.length})</button>
          <button onClick={() => setActiveTab('keluar')} className={`px-5 py-2 text-sm font-medium transition-colors ${activeTab==='keluar' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>Surat Keluar ({outgoing.length})</button>
        </div>
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input className="pl-9" placeholder="Cari nomor, pengirim/tujuan, perihal..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      <Card><CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader><TableRow className="bg-gray-50">
            <TableHead className="w-10">No</TableHead>
            <TableHead>No. Surat</TableHead>
            <TableHead>Tgl Surat</TableHead>
            {activeTab === 'masuk' ? <><TableHead>Tgl Terima</TableHead><TableHead>Pengirim</TableHead></> : <TableHead>Tujuan</TableHead>}
            <TableHead>Perihal</TableHead>
            {activeTab === 'masuk' && <TableHead>Disposisi</TableHead>}
            <TableHead>Keterangan</TableHead>
            <TableHead className="w-20">Aksi</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {(activeTab === 'masuk' ? li : lo) ? (
              <TableRow><TableCell colSpan={8} className="text-center py-10 text-gray-400">Loading...</TableCell></TableRow>
            ) : (activeTab === 'masuk' ? dataMasuk : dataKeluar).length === 0 ? (
              <TableRow><TableCell colSpan={8} className="text-center py-12">
                <Mail className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-400">Belum ada data {activeTab === 'masuk' ? 'surat masuk' : 'surat keluar'}</p>
              </TableCell></TableRow>
            ) : (activeTab === 'masuk' ? dataMasuk : dataKeluar).map((m, i) => (
              <TableRow key={m.id} className="hover:bg-gray-50">
                <TableCell className="text-center text-sm text-gray-500">{i+1}</TableCell>
                <TableCell className="font-medium text-sm">{m.nomor_surat || '-'}</TableCell>
                <TableCell className="text-sm">{m.tanggal_surat ? format(new Date(m.tanggal_surat), 'dd/MM/yyyy') : '-'}</TableCell>
                {activeTab === 'masuk' ? <>
                  <TableCell className="text-sm">{m.tanggal_terima ? format(new Date(m.tanggal_terima), 'dd/MM/yyyy') : '-'}</TableCell>
                  <TableCell className="text-sm">{m.pengirim || '-'}</TableCell>
                </> : <TableCell className="text-sm">{m.tujuan || '-'}</TableCell>}
                <TableCell className="text-sm max-w-xs truncate">{m.perihal || '-'}</TableCell>
                {activeTab === 'masuk' && <TableCell className="text-sm">{m.disposisi || '-'}</TableCell>}
                <TableCell className="text-sm">{m.keterangan || '-'}</TableCell>
                {!isViewOnly && <TableCell>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(m)}><Pencil className="w-3.5 h-3.5 text-blue-600" /></Button>
                </TableCell>}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>

      {/* Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editData ? 'Edit' : 'Tambah'} Surat {activeTab === 'masuk' ? 'Masuk' : 'Keluar'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            {activeTab === 'masuk' ? <>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>No. Surat *</Label><Input value={formMasuk.nomor_surat} onChange={e => setFormMasuk(f=>({...f, nomor_surat: e.target.value}))} required /></div>
                <div><Label>Tanggal Surat *</Label><Input type="date" value={formMasuk.tanggal_surat} onChange={e => setFormMasuk(f=>({...f, tanggal_surat: e.target.value}))} required /></div>
              </div>
              <div><Label>Tanggal Terima</Label><Input type="date" value={formMasuk.tanggal_terima} onChange={e => setFormMasuk(f=>({...f, tanggal_terima: e.target.value}))} /></div>
              <div><Label>Pengirim *</Label><Input value={formMasuk.pengirim} onChange={e => setFormMasuk(f=>({...f, pengirim: e.target.value}))} required /></div>
              <div><Label>Perihal *</Label><Input value={formMasuk.perihal} onChange={e => setFormMasuk(f=>({...f, perihal: e.target.value}))} required /></div>
              <div><Label>Disposisi</Label><Input value={formMasuk.disposisi} onChange={e => setFormMasuk(f=>({...f, disposisi: e.target.value}))} placeholder="Kepada siapa diteruskan..." /></div>
              <div><Label>Keterangan</Label><Input value={formMasuk.keterangan} onChange={e => setFormMasuk(f=>({...f, keterangan: e.target.value}))} /></div>
            </> : <>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>No. Surat *</Label><Input value={formKeluar.nomor_surat} onChange={e => setFormKeluar(f=>({...f, nomor_surat: e.target.value}))} required /></div>
                <div><Label>Tanggal Surat *</Label><Input type="date" value={formKeluar.tanggal_surat} onChange={e => setFormKeluar(f=>({...f, tanggal_surat: e.target.value}))} required /></div>
              </div>
              <div><Label>Tujuan *</Label><Input value={formKeluar.tujuan} onChange={e => setFormKeluar(f=>({...f, tujuan: e.target.value}))} required /></div>
              <div><Label>Perihal *</Label><Input value={formKeluar.perihal} onChange={e => setFormKeluar(f=>({...f, perihal: e.target.value}))} required /></div>
              <div><Label>Keterangan</Label><Input value={formKeluar.keterangan} onChange={e => setFormKeluar(f=>({...f, keterangan: e.target.value}))} /></div>
            </>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Batal</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">Simpan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}