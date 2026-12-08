import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Printer, Pencil, Users, Search, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { buildKopSuratHTML, KOP_CSS } from '@/components/utils/kopSuratHTML';

const today = format(new Date(), 'yyyy-MM-dd');
const INIT = { tanggal: today, judul: '', tempat: '', pimpinan_rapat: '', peserta: '', agenda: '', hasil_keputusan: '', tindak_lanjut: '', notulis: '' };

export default function BukuNotulenRapat() {
  const { isViewOnly } = usePageLock('buku_notulen_rapat');
  const [isOpen, setIsOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(INIT);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const qc = useQueryClient();

  const { data: items = [], isLoading } = useQuery({ queryKey: ['meetingMinutes'], queryFn: () => base44.entities.MeetingMinutes.list('-tanggal') });
  const { data: school } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || {}; } });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const create = useMutation({ mutationFn: d => base44.entities.MeetingMinutes.create(d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['meetingMinutes'] }); toast.success('Notulen ditambahkan'); setIsOpen(false); } });
  const update = useMutation({ mutationFn: ({ id, d }) => base44.entities.MeetingMinutes.update(id, d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['meetingMinutes'] }); toast.success('Notulen diperbarui'); setIsOpen(false); } });

  const openAdd = () => { setEditData(null); setForm(INIT); setIsOpen(true); };
  const openEdit = (row) => { setEditData(row); setForm({ ...INIT, ...row }); setIsOpen(true); };
  const handleSubmit = (e) => { e.preventDefault(); editData ? update.mutate({ id: editData.id, d: form }) : create.mutate(form); };

  const filtered = items.filter(m => !search || m.judul?.toLowerCase().includes(search.toLowerCase()) || m.tempat?.toLowerCase().includes(search.toLowerCase()) || m.pimpinan_rapat?.toLowerCase().includes(search.toLowerCase()));

  const printDetail = (m) => {
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Notulen Rapat</title><style>body{font-family:Arial;font-size:12px;margin:30px}h2,h3,p.center{text-align:center}table{width:100%;border-collapse:collapse;margin:10px 0}td{padding:5px;vertical-align:top}td:first-child{width:35%;font-weight:bold}hr{margin:10px 0}@media print{}</style></head><body>
    <h3>${school?.nama_sekolah || 'SEKOLAH'}</h3><p class="center">${school?.alamat || ''}</p><hr/>
    <h2>NOTULEN RAPAT</h2>
    <table>
      <tr><td>Judul Rapat</td><td>: ${m.judul || '-'}</td></tr>
      <tr><td>Hari / Tanggal</td><td>: ${m.tanggal ? format(new Date(m.tanggal),'dddd, DD MMMM YYYY') : '-'}</td></tr>
      <tr><td>Tempat</td><td>: ${m.tempat || '-'}</td></tr>
      <tr><td>Pimpinan Rapat</td><td>: ${m.pimpinan_rapat || '-'}</td></tr>
      <tr><td>Notulis</td><td>: ${m.notulis || '-'}</td></tr>
    </table>
    <hr/>
    <p><strong>Peserta Rapat:</strong></p><p>${(m.peserta || '-').replace(/\n/g,'<br/>')}</p>
    <hr/>
    <p><strong>Agenda Rapat:</strong></p><p>${(m.agenda || '-').replace(/\n/g,'<br/>')}</p>
    <hr/>
    <p><strong>Hasil Keputusan:</strong></p><p>${(m.hasil_keputusan || '-').replace(/\n/g,'<br/>')}</p>
    <hr/>
    <p><strong>Tindak Lanjut:</strong></p><p>${(m.tindak_lanjut || '-').replace(/\n/g,'<br/>')}</p>
    <br/><br/>
    <div style="display:flex;justify-content:space-between;margin-top:40px">
      <div style="text-align:center"><p>Notulis</p><br/><br/><br/><p><u>${m.notulis || '.............................'}</u></p></div>
      <div style="text-align:center"><p>Pimpinan Rapat</p><br/><br/><br/><p><u>${m.pimpinan_rapat || '.............................'}</u></p></div>
    </div>
    </body></html>`);
    w.document.close(); w.print();
  };

  const printAll = () => {
    const rows = filtered.map((m, i) => `<tr><td>${i+1}</td><td>${m.tanggal ? format(new Date(m.tanggal),'dd/MM/yyyy') : '-'}</td><td>${m.judul||'-'}</td><td>${m.tempat||'-'}</td><td>${m.pimpinan_rapat||'-'}</td><td>${m.notulis||'-'}</td></tr>`).join('');
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Daftar Notulen Rapat</title><style>${KOP_CSS}</style></head><body>
    ${buildKopSuratHTML(school)}
    <h2>BUKU NOTULEN RAPAT</h2>
    <table><thead><tr><th>No</th><th>Tanggal</th><th>Judul Rapat</th><th>Tempat</th><th>Pimpinan</th><th>Notulis</th></tr></thead><tbody>${rows}</tbody></table>
    </body></html>`);
    w.document.close(); w.print();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-800">Buku Notulen Rapat</h1><p className="text-gray-500 text-sm">{items.length} catatan notulen rapat</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={printAll}><Printer className="w-4 h-4 mr-2" />Cetak Semua</Button>
          {!isViewOnly && <Button onClick={openAdd} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="w-4 h-4 mr-2" />Tambah Notulen</Button>}
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input className="pl-9" placeholder="Cari judul, tempat, pimpinan rapat..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {isLoading ? <div className="text-center py-20 text-gray-400">Loading...</div>
      : filtered.length === 0 ? <div className="text-center py-20"><FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" /><p className="text-gray-400">Belum ada notulen rapat</p></div>
      : <div className="space-y-3">
          {filtered.map(m => (
            <Card key={m.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelected(m)}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className="bg-blue-100 text-blue-700 text-xs">{m.tanggal ? format(new Date(m.tanggal),'dd MMM yyyy') : '-'}</Badge>
                      {m.tempat && <Badge className="bg-gray-100 text-gray-600 text-xs">{m.tempat}</Badge>}
                    </div>
                    <h3 className="font-semibold text-gray-800">{m.judul || '-'}</h3>
                    <p className="text-sm text-gray-500 mt-1">Pimpinan: {m.pimpinan_rapat || '-'} | Notulis: {m.notulis || '-'}</p>
                    {m.hasil_keputusan && <p className="text-sm text-gray-600 mt-1 line-clamp-2"><span className="font-medium">Keputusan:</span> {m.hasil_keputusan}</p>}
                  </div>
                  <div className="flex gap-1 ml-3" onClick={e => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => printDetail(m)}><Printer className="w-4 h-4 text-gray-600" /></Button>
                    {!isViewOnly && <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(m)}><Pencil className="w-4 h-4 text-blue-600" /></Button>}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      }

      {/* Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{selected?.judul}</DialogTitle></DialogHeader>
          {selected && <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2 bg-gray-50 rounded-lg p-3">
              {[['Tanggal', selected.tanggal ? format(new Date(selected.tanggal),'dd MMMM yyyy') : '-'], ['Tempat', selected.tempat||'-'], ['Pimpinan', selected.pimpinan_rapat||'-'], ['Notulis', selected.notulis||'-']].map(([k,v]) => <div key={k}><span className="text-gray-500 text-xs">{k}</span><p className="font-medium">{v}</p></div>)}
            </div>
            {[['Peserta Rapat', selected.peserta], ['Agenda', selected.agenda], ['Hasil Keputusan', selected.hasil_keputusan], ['Tindak Lanjut', selected.tindak_lanjut]].map(([k,v]) => v ? <div key={k}><p className="font-semibold text-gray-700 mb-1">{k}:</p><p className="text-gray-600 whitespace-pre-line bg-gray-50 rounded p-2">{v}</p></div> : null)}
          </div>}
          <DialogFooter>
            <Button variant="outline" onClick={() => selected && printDetail(selected)}><Printer className="w-4 h-4 mr-2" />Cetak</Button>
            <Button onClick={() => setSelected(null)}>Tutup</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Form Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editData ? 'Edit' : 'Tambah'} Notulen Rapat</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div><Label>Judul Rapat *</Label><Input value={form.judul} onChange={e=>set('judul',e.target.value)} required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Tanggal *</Label><Input type="date" value={form.tanggal} onChange={e=>set('tanggal',e.target.value)} required /></div>
              <div><Label>Tempat</Label><Input value={form.tempat} onChange={e=>set('tempat',e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Pimpinan Rapat</Label><Input value={form.pimpinan_rapat} onChange={e=>set('pimpinan_rapat',e.target.value)} /></div>
              <div><Label>Notulis</Label><Input value={form.notulis} onChange={e=>set('notulis',e.target.value)} /></div>
            </div>
            <div><Label>Peserta Rapat</Label><Textarea rows={3} value={form.peserta} onChange={e=>set('peserta',e.target.value)} placeholder="Daftar peserta rapat..." /></div>
            <div><Label>Agenda Rapat</Label><Textarea rows={3} value={form.agenda} onChange={e=>set('agenda',e.target.value)} /></div>
            <div><Label>Hasil Keputusan</Label><Textarea rows={4} value={form.hasil_keputusan} onChange={e=>set('hasil_keputusan',e.target.value)} /></div>
            <div><Label>Tindak Lanjut</Label><Textarea rows={2} value={form.tindak_lanjut} onChange={e=>set('tindak_lanjut',e.target.value)} /></div>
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