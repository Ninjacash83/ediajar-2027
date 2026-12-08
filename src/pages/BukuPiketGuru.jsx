import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Printer, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { buildKopSuratHTML, KOP_CSS } from '@/components/utils/kopSuratHTML';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const INIT = { guru_id: '', hari: 'Senin', jam_mulai: '07:00', jam_selesai: '14:00', tugas: '', keterangan: '' };

export default function BukuPiketGuru() {
  const { isViewOnly } = usePageLock('buku_piket_guru');
  const { teacherWord } = useSchoolTerminology();
  const [isOpen, setIsOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(INIT);
  const [activeDay, setActiveDay] = useState('Semua');
  const qc = useQueryClient();

  const { data: duties = [], isLoading } = useQuery({ queryKey: ['teacherDuty'], queryFn: () => base44.entities.TeacherDuty.list() });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });
  const { data: school } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || {}; } });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const create = useMutation({ mutationFn: d => base44.entities.TeacherDuty.create(d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['teacherDuty'] }); toast.success('Jadwal piket ditambahkan'); setIsOpen(false); } });
  const update = useMutation({ mutationFn: ({ id, d }) => base44.entities.TeacherDuty.update(id, d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['teacherDuty'] }); toast.success('Diperbarui'); setIsOpen(false); } });

  const openAdd = () => { setEditData(null); setForm(INIT); setIsOpen(true); };
  const openEdit = (row) => { setEditData(row); setForm({ ...INIT, ...row }); setIsOpen(true); };
  const handleSubmit = (e) => { e.preventDefault(); editData ? update.mutate({ id: editData.id, d: form }) : create.mutate(form); };

  const byDay = DAYS.reduce((acc, d) => { acc[d] = duties.filter(du => du.hari === d); return acc; }, {});
  const filtered = activeDay === 'Semua' ? duties : duties.filter(d => d.hari === activeDay);

  const print = () => {
    const rows = duties.map((d, i) => {
      const g = teachers.find(t => t.id === d.guru_id);
      return `<tr><td>${i+1}</td><td>${d.hari||'-'}</td><td>${g?.nama||'-'}</td><td>${d.jam_mulai||'-'} - ${d.jam_selesai||'-'}</td><td>${d.tugas||'-'}</td><td>${d.keterangan||'-'}</td></tr>`;
    }).join('');
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Piket ${teacherWord}</title><style>${KOP_CSS}</style></head><body>
    ${buildKopSuratHTML(school)}
    <h2>BUKU PIKET HARIAN ${teacherWord.toUpperCase()}</h2>
    <table><thead><tr><th>No</th><th>Hari</th><th>Nama ${teacherWord}</th><th>Jam</th><th>Tugas</th><th>Keterangan</th></tr></thead><tbody>${rows}</tbody></table>
    </body></html>`);
    w.document.close(); w.print();
  };

  const sortedTeachers = [...teachers].sort((a, b) => a.nama?.localeCompare(b.nama));
  const dayColors = { 'Senin': 'border-l-blue-500', 'Selasa': 'border-l-green-500', 'Rabu': 'border-l-yellow-500', 'Kamis': 'border-l-purple-500', 'Jumat': 'border-l-red-500', 'Sabtu': 'border-l-orange-500' };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-800">Buku Piket Harian {teacherWord}</h1><p className="text-gray-500 text-sm">{duties.length} jadwal piket</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={print}><Printer className="w-4 h-4 mr-2" />Cetak</Button>
          {!isViewOnly && <Button onClick={openAdd} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="w-4 h-4 mr-2" />Tambah</Button>}
        </div>
      </div>

      {/* Day filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {['Semua', ...DAYS].map(day => (
          <button key={day} onClick={() => setActiveDay(day)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeDay===day ? 'bg-blue-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}>
            {day} {day !== 'Semua' && `(${byDay[day]?.length||0})`}
          </button>
        ))}
      </div>

      {/* Grid by day (when Semua selected) */}
      {activeDay === 'Semua' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {DAYS.map(day => (
            <Card key={day} className={`border-l-4 ${dayColors[day]}`}>
              <CardHeader className="pb-2 pt-3 px-4"><CardTitle className="text-sm font-semibold text-gray-700">{day} <span className="text-gray-400 font-normal">({byDay[day]?.length||0} {teacherWord.toLowerCase()})</span></CardTitle></CardHeader>
              <CardContent className="px-4 pb-3">
                {byDay[day]?.length === 0 ? <p className="text-xs text-gray-400 italic">Belum ada jadwal</p> :
                  byDay[day].map(d => {
                    const g = teachers.find(t => t.id === d.guru_id);
                    return <div key={d.id} className="flex items-center justify-between py-1.5 border-b last:border-0">
                      <div>
                        <p className="text-sm font-medium">{g?.nama || '-'}</p>
                        <p className="text-xs text-gray-500">{d.jam_mulai} – {d.jam_selesai}</p>
                        {d.tugas && <p className="text-xs text-blue-600">{d.tugas}</p>}
                      </div>
                      {!isViewOnly && <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openEdit(d)}><Pencil className="w-3 h-3 text-blue-600" /></Button>
                      </div>}
                    </div>;
                  })
                }
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="divide-y p-0">
          {filtered.length === 0 ? <p className="text-center py-10 text-gray-400">Belum ada jadwal piket hari {activeDay}</p> :
            filtered.map(d => {
              const g = teachers.find(t => t.id === d.guru_id);
              return <div key={d.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                <div>
                  <p className="font-medium">{g?.nama || '-'}</p>
                  <p className="text-sm text-gray-500">{d.jam_mulai} – {d.jam_selesai} {d.tugas ? `| ${d.tugas}` : ''}</p>
                  {d.keterangan && <p className="text-xs text-gray-400">{d.keterangan}</p>}
                </div>
                {!isViewOnly && <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(d)}><Pencil className="w-4 h-4 text-blue-600" /></Button>
                </div>}
              </div>;
            })
          }
        </CardContent></Card>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent><DialogHeader><DialogTitle>{editData ? 'Edit' : 'Tambah'} Jadwal Piket</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div><Label>{teacherWord} *</Label>
              <Select value={form.guru_id} onValueChange={v=>set('guru_id',v)}>
                <SelectTrigger><SelectValue placeholder={`Pilih ${teacherWord.toLowerCase()}...`} /></SelectTrigger>
                <SelectContent>{sortedTeachers.map(t=><SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Hari</Label>
              <Select value={form.hari} onValueChange={v=>set('hari',v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{DAYS.map(d=><SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Jam Mulai</Label><Input type="time" value={form.jam_mulai} onChange={e=>set('jam_mulai',e.target.value)} /></div>
              <div><Label>Jam Selesai</Label><Input type="time" value={form.jam_selesai} onChange={e=>set('jam_selesai',e.target.value)} /></div>
            </div>
            <div><Label>Tugas / Deskripsi</Label><Input value={form.tugas} onChange={e=>set('tugas',e.target.value)} placeholder="mis. Jaga gerbang, Mengisi absensi..." /></div>
            <div><Label>Keterangan</Label><Input value={form.keterangan} onChange={e=>set('keterangan',e.target.value)} /></div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={()=>setIsOpen(false)}>Batal</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">Simpan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}